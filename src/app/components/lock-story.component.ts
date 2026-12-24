import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, NgZone, afterNextRender, inject, signal, viewChild,
} from '@angular/core';
import gsap from 'gsap';
import { GROUNDS, PIN_STEPS, SITE_CONTACT } from '../data/portfolio.data';
import type { LockScene } from '../scene/lock-scene';
import { clamp01, colourAt, follow, prefersReducedMotion, smooth, span } from '../scene/scroll';

@Component({
  selector: 'app-lock-story',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div #track class="track" [class.no-lock]="failed()">
      <div class="shaft" aria-hidden="true">
        <div #stage class="stage"><canvas #canvas></canvas></div>
      </div>

      <section class="step hero" id="top">
        <div class="hold">
          <div class="copy">
            <h1>I break into web apps, then lock the door behind me.</h1>
            <p class="lead">
              I’m {{ contact.name }}, a team lead, application security researcher and AI agent builder. I’m open for
              security testing, AI/MCP work and Angular audits.
            </p>
            <p class="actions">
              <a class="btn" [href]="'mailto:' + contact.email + '?subject=Portfolio%20Inquiry'">Email me</a>
              <a class="btn quiet" [href]="contact.pdfReport" [attr.download]="contact.pdfReport">Download the audit report</a>
            </p>
            <p class="cue">Scroll to push the key in</p>
          </div>
        </div>
      </section>

      @for (step of steps; track step.id) {
        <section class="step pin" [id]="step.id">
          <div class="hold">
            <div class="copy">
              <h2>{{ step.title }}</h2>
              <p class="lead">{{ step.summary }}</p>
              <ul>
                @for (point of step.points; track point) {
                  <li>{{ point }}</li>
                }
              </ul>
              <p class="actions">
                @for (link of step.links; track link.href; let first = $first) {
                  <a
                    class="btn"
                    [class.quiet]="!first"
                    [href]="link.href"
                    [attr.target]="link.external ? '_blank' : null"
                    [attr.rel]="link.external ? 'noopener noreferrer' : null"
                    [attr.download]="link.download ?? null"
                    >{{ link.label }}</a
                  >
                }
              </p>
            </div>
          </div>
        </section>
      }

      <section class="step turn" id="turn">
        <div class="hold">
          <div class="copy">
            <h2>Every pin in line</h2>
            <p class="lead">
              A lock only turns when all of its pins line up. I build the app, try to break it, then automate the test
              that keeps it fixed.
            </p>
            <p class="actions"><a class="btn" href="#work">See what I’ve built</a></p>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: `
    :host { display: block; }
    .track { --ground: #c3c6ff; position: relative; background: var(--ground); }
    .shaft { position: absolute; inset: 0; pointer-events: none; }
    .stage { position: sticky; top: 0; height: 100vh; height: 100lvh; background: var(--ground); overflow: hidden; pointer-events: none; }
    canvas { display: block; width: 100%; height: 100%; opacity: 0; transition: opacity 0.7s ease; }
    .stage.ready canvas { opacity: 1; }

    .step { position: relative; height: 175vh; pointer-events: none; }
    .hero { height: 150vh; }
    .turn { height: 320vh; }
    .hold { position: sticky; top: 0; height: 100vh; height: 100svh; display: flex; align-items: center; padding: 5rem var(--gutter) 2rem; }
    .copy { width: min(35rem, 44vw); pointer-events: auto; }
    .hero .copy { width: min(41rem, 50vw); }

    h1 { font-size: clamp(2.6rem, 5.1vw, 5.1rem); line-height: 0.98; font-stretch: 96%; margin: 0 0 1.5rem; }
    h2 { --w: 118; font-size: clamp(2.5rem, 4.6vw, 4.5rem); line-height: 0.95; font-stretch: calc(var(--w) * 1%); margin: 0 0 1.25rem; }
    .lead { font-size: clamp(1.1rem, 1.45vw, 1.35rem); line-height: 1.45; margin: 0 0 1.4rem; max-width: 33rem; }
    ul { list-style: none; margin: 0 0 1.7rem; padding: 0; max-width: 31rem; }
    li { padding: 0.5rem 0; border-top: 2px solid var(--ink); font-weight: 600; }
    li:last-child { border-bottom: 2px solid var(--ink); }
    .actions { display: flex; flex-wrap: wrap; gap: 0.75rem 1.5rem; align-items: center; margin: 0; }
    .cue { margin: 2.5rem 0 0; font-weight: 600; }

    .no-lock .stage, .no-lock .cue { display: none; }

    /* Portrait screens: the lock gets a window of its own and the copy slides out from under it. */
    @media (max-aspect-ratio: 9/10) {
      .shaft { z-index: 2; }
      .stage { height: 41vh; height: 41svh; }
      .hold { align-items: flex-start; padding: calc(41svh + 1.1rem) var(--gutter) 1rem; }
      .copy, .hero .copy { width: 100%; max-width: 40rem; }
      h1 { font-size: clamp(2rem, 9.2vw, 4.4rem); margin-bottom: 0.8rem; }
      h2 { font-size: clamp(1.8rem, 8.2vw, 4rem); margin-bottom: 0.5rem; }
      .lead { font-size: 1.05rem; line-height: 1.38; margin-bottom: 0.8rem; }
      ul { margin-bottom: 0.9rem; }
      li { padding: 0.26rem 0; font-size: 0.95rem; line-height: 1.35; border-width: 1px; }
      li:last-child { border-width: 1px; }
      .actions { gap: 0.5rem 1.2rem; }
      .actions .btn { font-size: 0.95rem; }
      .actions .btn:not(.quiet) { min-height: 2.7rem; padding: 0.3rem 1.1rem; }
      .cue { display: none; }
    }
    @media (max-aspect-ratio: 9/10) and (max-height: 760px) {
      .pin li:nth-child(n + 4) { display: none; }
      .pin li:nth-child(3) { border-bottom: 1px solid var(--ink); }
    }
    @media (min-aspect-ratio: 9/10) and (max-height: 640px) {
      h2 { font-size: 2.4rem; }
      ul { margin-bottom: 1rem; }
      li { padding: 0.25rem 0; }
    }
  `,
})
export class LockStoryComponent {
  readonly contact = SITE_CONTACT;
  readonly steps = PIN_STEPS;
  readonly failed = signal(false);

  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);
  private readonly grounds = [GROUNDS.hero, ...PIN_STEPS.map((s) => s.ground), GROUNDS.turn];

  constructor() {
    afterNextRender(() => this.zone.runOutsideAngular(() => void this.start()));
  }

  private async start(): Promise<void> {
    const track = this.track().nativeElement;
    const stage = this.stage().nativeElement;
    const sections = Array.from(track.querySelectorAll<HTMLElement>('.step'));
    const headings = sections.map((s) => s.querySelector<HTMLElement>('h2'));
    const calm = prefersReducedMotion();
    const portrait = matchMedia('(max-aspect-ratio: 9/10)');

    // The scroll position, eased, expressed as "which section has arrived".
    const goal = { step: 0, drift: 0, finish: 0 };
    const now = { step: 0, drift: 0, finish: 0 };
    let scene: LockScene | null = null;
    let dirty = true;
    let onScreen = true;

    const measure = () => {
      const vh = window.innerHeight;
      const tops = sections.map((s) => s.getBoundingClientRect().top);
      onScreen = track.getBoundingClientRect().bottom > -50;
      let step = 0;
      for (let i = 1; i < tops.length; i++) step += span(vh - tops[i], vh * 0.08, vh);
      goal.step = calm ? Math.round(step) : step;
      goal.drift = calm ? 0 : clamp01(-tops[0] / (vh * 0.5));
      const last = sections.length - 1;
      goal.finish = clamp01(-tops[last] / (sections[last].offsetHeight - vh));
      if (calm) goal.finish = goal.finish > 0.12 ? 1 : 0;
      dirty = true;
    };

    const paint = () => {
      track.style.setProperty('--ground', colourAt(this.grounds, now.step));
      headings.forEach((h, i) => {
        // Each heading springs open to full width as its pin is lifted.
        if (h && !calm) h.style.setProperty('--w', (56 + 62 * smooth(clamp01(now.step - i + 1))).toFixed(1));
      });
      if (!scene) return;
      const arrived = Math.min(now.step, 5);
      scene.state.key = arrived < 1 ? -1.7 + 0.45 * now.drift * (1 - arrived) + 1.7 * smooth(arrived) : arrived - 1;
      scene.state.close = span(now.finish, 0.02, 0.38);
      scene.state.face = span(now.finish, 0.12, 0.6);
      scene.state.turn = span(now.finish, 0.62, 0.92);
      scene.render();
    };

    const tick = () => {
      if (!onScreen) return;
      let moving = false;
      for (const k of ['step', 'drift', 'finish'] as const) {
        const gap = goal[k] - now[k];
        if (Math.abs(gap) < 0.0004) now[k] = goal[k];
        else {
          now[k] += calm ? gap : gap * follow(0.13, gsap.ticker.deltaRatio());
          moving = true;
        }
      }
      if (moving || dirty) {
        dirty = false;
        paint();
      }
    };

    const resize = () => {
      scene?.resize(stage.clientWidth, stage.clientHeight, portrait.matches);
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
      scene?.dispose();
    });
    measure();
    Object.assign(now, goal);

    try {
      // three.js loads after first paint so the headline never waits for it.
      const [{ LockScene: Scene }] = await Promise.all([
        import('../scene/lock-scene'),
        document.fonts?.load("800 40px 'Anybody'").catch(() => []),
      ]);
      if (this.destroyRef.destroyed) return;
      scene = new Scene(this.canvas().nativeElement);
      resize();
      paint();
      stage.classList.add('ready');
    } catch {
      this.zone.run(() => this.failed.set(true));
    }
  }
}
