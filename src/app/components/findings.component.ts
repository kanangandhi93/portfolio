import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, NgZone, afterNextRender, inject, signal, viewChild,
} from '@angular/core';
import gsap from 'gsap';
import { FINDINGS } from '../data/portfolio.data';
import { clamp01, follow, prefersReducedMotion } from '../scene/scroll';

// Key geometry, in the drawing's own units.
const FIRST = 352;
const PITCH = 84;
const TOP = 92;
const ROOT = 10;
const TIP = 1168;

/** The worse the finding, the deeper the cut. Unscored findings get a token nick. */
const depthOf = (score: number | null): number => (score === null ? 10 : 16 + (score - 5) * 21);

@Component({
  selector: 'app-findings',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div #section class="findings">
      <svg class="key" viewBox="20 30 1160 270" aria-hidden="true">
        <defs>
          <linearGradient id="brass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#ffe08a" />
            <stop offset="0.5" stop-color="#e9b949" />
            <stop offset="1" stop-color="#b98125" />
          </linearGradient>
        </defs>
        <path #blade fill="url(#brass)" fill-rule="evenodd" [attr.d]="fullPath" />
        <path class="groove" d="M318 226 H1108" />
        <circle class="rim" cx="166" cy="177" r="104" />
        <text class="stamp" x="186" y="196" text-anchor="middle">KG</text>
        <g #wheel class="wheel">
          <circle r="34" />
          <path d="M0 -34 V34 M-34 0 H34 M-24 -24 L24 24 M24 -24 L-24 24" />
        </g>
      </svg>

      <div class="filters" role="group" aria-label="Filter findings by severity">
        @for (f of filters; track f.name) {
          <button type="button" [attr.aria-pressed]="filter() === f.name" (click)="filter.set(f.name)">{{ f.name }} {{ f.count }}</button>
        }
      </div>

      <ol>
        @for (f of findings; track f.slug; let i = $index) {
          @if (filter() === 'All' || filter() === f.severity) {
            <li [class.on]="scrolled() === i">
              <a [href]="'cases/' + f.slug + '.html'">
                <span class="score">{{ f.score === null ? 'CWE' : f.score.toFixed(1) }}</span>
                <span>
                  <strong>{{ f.title }}</strong>
                  <span class="sum">{{ f.summary }}</span>
                </span>
              </a>
            </li>
          }
        }
      </ol>
    </div>
  `,
  styles: `
    :host { display: block; }
    /* The key stays in view while its ten cuts are made. */
    .key { display: block; width: calc(100% + 2 * var(--pad)); margin: 0 calc(-1 * var(--pad)); padding: 3.6rem var(--pad) 1rem; position: sticky; top: 0; z-index: 1; background: var(--board); overflow: visible; }
    .groove { stroke: #8a5d17; stroke-width: 10; stroke-linecap: round; opacity: 0.55; }
    .rim { fill: none; stroke: #8a5d17; stroke-width: 4; opacity: 0.6; }
    .stamp { font-family: var(--display); font-weight: 800; font-size: 58px; fill: #6d4710; }
    .wheel circle { fill: var(--ink); }
    .wheel path { stroke: #fff; stroke-width: 4; fill: none; }
    .filters { display: flex; flex-wrap: wrap; gap: 0.45rem; margin: 0.6rem 0 1.2rem; }
    .filters button { min-height: 2.5rem; padding: 0.2rem 0.95rem; border: 2px solid var(--ink); border-radius: 99px; background: none; font-weight: 700; font-size: 0.95rem; cursor: pointer; }
    .filters button[aria-pressed='true'], .filters button:hover { background: var(--ink); color: #fff; }
    ol { list-style: none; margin: 0; padding: 0; }
    li { border-top: 2px solid var(--ink); }
    li a { display: grid; grid-template-columns: 4.4rem 1fr; gap: 0.4rem; padding: 0.9rem 0 1rem; text-decoration: none; }
    .score { font-family: var(--display); font-weight: 800; font-size: 1.5rem; line-height: 1.15; font-stretch: 80%; transition: font-stretch 0.25s ease; }
    li.on .score { font-stretch: 125%; }
    strong { display: block; font-size: 1.1rem; line-height: 1.3; }
    a:hover strong { text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: 4px; }
    .sum { display: block; font-size: 0.97rem; line-height: 1.45; margin-top: 0.25rem; }
  `,
})
export class FindingsComponent {
  readonly findings = FINDINGS;
  readonly scrolled = signal(0);
  readonly filter = signal('All');
  readonly filters = ['All', 'Critical', 'High', 'Medium', 'Low'].map((name) => ({
    name,
    count: name === 'All' ? FINDINGS.length : FINDINGS.filter((f) => f.severity === name).length,
  }));
  readonly fullPath = this.path(FINDINGS.length);

  private readonly section = viewChild.required<ElementRef<HTMLElement>>('section');
  private readonly blade = viewChild.required<ElementRef<SVGPathElement>>('blade');
  private readonly wheel = viewChild.required<ElementRef<SVGGElement>>('wheel');
  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => this.zone.runOutsideAngular(() => this.start()));
  }

  /** Outline of the key once `cuts` of the ten have been made; fractions are part-way down. */
  private path(cuts: number): string {
    let d = `M300 ${TOP}`;
    this.findings.forEach((f, i) => {
      const x = FIRST + i * PITCH;
      const depth = depthOf(f.score) * clamp01(cuts - i);
      const slope = Math.min(PITCH / 2 - ROOT, depth * 0.5);
      d += ` L${x - ROOT - slope} ${TOP} L${x - ROOT} ${TOP + depth} L${x + ROOT} ${TOP + depth} L${x + ROOT + slope} ${TOP}`;
    });
    d += ` L${TIP - 26} ${TOP} L${TIP} 202 L${TIP - 40} 262 H300 V268 Q300 276 292 276 H254`;
    d += ' A132 132 0 1 1 254 78 H292 Q300 78 300 86 Z M58 177 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0 Z';
    return d;
  }

  private start(): void {
    const section = this.section().nativeElement;
    const blade = this.blade().nativeElement;
    const wheel = this.wheel().nativeElement;
    const n = this.findings.length;
    const calm = prefersReducedMotion();
    if (calm) wheel.style.display = 'none';
    let target = 0;
    let cuts = 0;
    let first = true;

    const read = () => {
      const r = section.getBoundingClientRect();
      const vh = window.innerHeight;
      target = clamp01((vh * 0.55 - r.top) / (r.height * 0.85)) * n;
    };
    const tick = () => {
      const gap = target - cuts;
      if (!first && Math.abs(gap) < 0.002) return;
      first = false;
      cuts = calm || Math.abs(gap) < 0.002 ? target : cuts + gap * follow(0.15, gsap.ticker.deltaRatio());
      const i = Math.min(n - 1, Math.floor(cuts));
      const within = clamp01(cuts - i);
      if (!calm) {
        blade.setAttribute('d', this.path(cuts));
        // The wheel dips to make each cut, lifts, then moves along to the next.
        const along = Math.min(n - 1, i + gsap.parseEase('power2.in')(clamp01((within - 0.65) / 0.35)));
        const dip = depthOf(this.findings[i].score) * Math.min(1, within / 0.5) * (1 - clamp01((within - 0.6) / 0.2));
        wheel.setAttribute('transform', `translate(${FIRST + along * PITCH} ${TOP - 40 + dip}) rotate(${cuts * 220})`);
      }
      if (this.scrolled() !== i) this.zone.run(() => this.scrolled.set(i));
    };

    window.addEventListener('scroll', read, { passive: true });
    window.addEventListener('resize', read);
    gsap.ticker.add(tick);
    read();
    this.destroyRef.onDestroy(() => {
      window.removeEventListener('scroll', read);
      window.removeEventListener('resize', read);
      gsap.ticker.remove(tick);
    });
  }
}
