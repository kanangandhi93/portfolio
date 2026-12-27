import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, NgZone, afterNextRender, inject, output, viewChild } from '@angular/core';
import gsap from 'gsap';
import { clamp01, follow, prefersReducedMotion, span } from '../scene/scroll';
import type { World } from '../scene/world';

/**
 * The 3D world behind the page. It reads where the sections are and moves the camera to match:
 * #gate drives the arrival, then each [data-stop] section is one stop of the lift.
 */
@Component({
  selector: 'app-world-stage',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div #stage class="stage" aria-hidden="true"><canvas #canvas></canvas></div>`,
  styles: `
    .stage { position: fixed; inset: 0; height: 100vh; height: 100lvh; background: linear-gradient(var(--sky-top, #4f97e6), var(--sky-low, #e3effb)); }
    canvas { display: block; width: 100%; height: 100%; opacity: 0; transition: opacity 0.8s ease; }
    .ready canvas { opacity: 1; }
  `,
})
export class WorldStageComponent {
  /** Which stop the reader is at: -1 on the street, 0 in the lobby, 6 on the terrace. */
  readonly stop = output<number>();
  readonly failed = output<void>();

  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => this.zone.runOutsideAngular(() => void this.start()));
  }

  private async start(): Promise<void> {
    const stage = this.stage().nativeElement;
    const gate = document.getElementById('gate')!;
    const stops = Array.from(document.querySelectorAll<HTMLElement>('[data-stop]'));
    const calm = prefersReducedMotion();
    const goal = { arrival: 0, level: 0, drift: 0, scroll: 0 };
    const now = { ...goal };
    let world: World | null = null;
    let dirty = true;
    let current = -2;

    const measure = () => {
      const vh = window.innerHeight;
      const g = gate.getBoundingClientRect();
      goal.arrival = clamp01(-g.top / (g.height - vh));
      goal.scroll = calm ? 0 : window.scrollY / vh;
      let level = 0;
      goal.drift = 0;
      stops.forEach((s) => {
        const r = s.getBoundingClientRect();
        level += span(vh - r.top, 0, vh);
        if (r.top <= 0 && r.bottom > 0 && !calm) goal.drift = Math.sin(clamp01(-r.top / Math.max(1, r.height - vh)) * Math.PI * 2);
      });
      goal.level = level;
      if (calm) {
        goal.level = Math.round(level);
        goal.arrival = goal.arrival > 0.25 ? 1 : 0;
      }
      const stop = Math.round(level) - 1;
      if (stop !== current) {
        current = stop;
        this.zone.run(() => this.stop.emit(stop));
      }
      dirty = true;
    };

    // Average time between frames while the camera is moving. Weak machines get a lighter picture.
    let pace = 16;
    let counted = 0;
    let last = 0;
    const watch = (moving: boolean) => {
      const t = performance.now();
      const gap = t - last;
      last = t;
      if (!moving || document.hidden || gap > 1000) return;
      pace += (gap - pace) * 0.08;
      if (++counted > 30 && pace > 38 && world?.lighten()) {
        counted = 0;
        pace = 16;
      }
    };

    const tick = () => {
      let moving = false;
      for (const k of ['arrival', 'level', 'drift', 'scroll'] as const) {
        const gap = goal[k] - now[k];
        if (Math.abs(gap) < 0.0004) now[k] = goal[k];
        else {
          now[k] += calm ? gap : gap * follow(k === 'drift' ? 0.05 : 0.12, gsap.ticker.deltaRatio());
          moving = true;
        }
      }
      if (world) watch(moving);
      if (!world || !(moving || dirty)) return;
      dirty = false;
      Object.assign(world.state, now);
      world.render();
      stage.style.setProperty('--sky-top', world.sky.top);
      stage.style.setProperty('--sky-low', world.sky.low);
    };

    const resize = () => {
      world?.resize(stage.clientWidth, stage.clientHeight);
      measure();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    window.addEventListener('scroll', measure, { passive: true });
    gsap.ticker.add(tick);
    this.destroyRef.onDestroy(() => {
      observer.disconnect();
      window.removeEventListener('scroll', measure);
      gsap.ticker.remove(tick);
      world?.dispose();
    });

    // The router isn't involved, so links that arrive with a #floor are honoured here.
    const goToHash = () => {
      if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    };
    goToHash();
    measure();
    Object.assign(now, goal);

    try {
      // three.js loads after first paint, once the lettering is ready to be drawn onto signs.
      const [{ World: Scene }] = await Promise.all([
        import('../scene/world'),
        document.fonts?.load("800 40px 'Anybody'").catch(() => []),
        document.fonts?.load("600 40px 'Hanken Grotesk'").catch(() => []),
      ]);
      if (this.destroyRef.destroyed) return;
      world = new Scene(this.canvas().nativeElement);
      resize();
      tick();
      stage.classList.add('ready');
    } catch {
      this.zone.run(() => this.failed.emit());
      // The page without the building is much shorter, so find the requested floor again once it has settled.
      requestAnimationFrame(() => requestAnimationFrame(goToHash));
    }
  }
}
