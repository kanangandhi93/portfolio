import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, NgZone, afterNextRender, computed, inject, signal, viewChild,
} from '@angular/core';
import gsap from 'gsap';
import { FINDINGS, SITE_CONTACT } from '../data/portfolio.data';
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
    <section #section class="findings" id="findings" aria-labelledby="findings-title">
      <div class="hold">
        <header>
          <h2 id="findings-title">Ten ways in, cut into one key</h2>
          <p>
            Each cut is a real vulnerability I reported, sanitized for publication. The deeper the cut, the higher its
            CVSS score.
          </p>
        </header>

        <div class="cutting">
          <svg class="key" viewBox="0 0 1200 300" aria-hidden="true">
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

        <ol>
          @for (f of findings; track f.slug; let i = $index) {
            <li>
              <a
                [href]="'cases/' + f.slug + '.html'"
                [class.on]="active() === i"
                [class.cut]="i <= active()"
                (mouseenter)="hovered.set(i)"
                (mouseleave)="hovered.set(null)"
                (focus)="hovered.set(i)"
                (blur)="hovered.set(null)"
              >
                <span class="score">{{ f.score === null ? 'CWE' : f.score.toFixed(1) }}</span>
                <span class="short">{{ f.short }}</span>
              </a>
            </li>
          }
        </ol>
        </div>

        <div class="detail">
          <div>
            <h3>{{ current().title }}</h3>
            <p class="sev">{{ current().severity }}{{ current().score === null ? ', no CVSS score' : ', CVSS ' + current().score!.toFixed(1) }}</p>
          </div>
          <div>
            <p>{{ current().summary }}</p>
            <a class="more" [href]="'cases/' + current().slug + '.html'">Read the case study</a>
          </div>
        </div>
        <p class="all">
          <a href="security/index.html">Search all ten findings</a>
          <a [href]="report" [attr.download]="report">Download the full report (PDF)</a>
        </p>
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }
    .findings { background: var(--ink); color: #fff; height: 420vh; }
    .hold { position: sticky; top: 0; min-height: 100vh; padding: 5rem var(--gutter) 1.6rem; display: flex; flex-direction: column; justify-content: space-between; gap: 1.1rem; }
    header { display: grid; grid-template-columns: 7fr 4fr; gap: 1rem 3rem; align-items: end; }
    h2 { font-size: clamp(2.3rem, 4.6vw, 4.6rem); line-height: 0.95; font-stretch: 112%; margin: 0; }
    header p { margin: 0; max-width: 28rem; }
    /* One width drives both the key and its labels, so every label stays under its own cut. */
    .cutting { width: min(100%, 144vh); margin: 0 auto; }
    .key { display: block; width: 100%; overflow: visible; }
    .rim { fill: none; stroke: #8a5d17; stroke-width: 4; opacity: 0.6; }
    .stamp { font-family: var(--display); font-weight: 800; font-size: 58px; fill: #6d4710; }
    .groove { stroke: #8a5d17; stroke-width: 10; stroke-linecap: round; opacity: 0.55; }
    .wheel circle { fill: #c3c6ff; }
    .wheel path { stroke: var(--ink); stroke-width: 4; fill: none; }

    /* The labels sit directly beneath their cuts. */
    ol { list-style: none; margin: 0 0 0 25.83%; width: 70%; padding: 0; display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); }
    ol a { display: block; height: 100%; padding: 0.5rem 0.25rem 0.4rem; text-align: center; text-decoration: none; border-top: 3px solid #554d85; color: #b9b3e6; transition: color 0.2s, border-color 0.2s; }
    ol a.cut { color: #fff; }
    ol a.on, ol a:hover { border-top-color: var(--brass); color: var(--brass); }
    .score { display: block; font-family: var(--display); font-weight: 800; font-size: clamp(1.1rem, 1.7vw, 1.6rem); font-stretch: 80%; }
    .short { display: block; font-size: 0.85rem; line-height: 1.2; font-weight: 600; }

    .detail { display: grid; grid-template-columns: 7fr 4fr; gap: 0.5rem 3rem; min-height: 8.4rem; align-items: start; }
    h3 { font-size: clamp(1.5rem, 2.5vw, 2.4rem); line-height: 1.02; margin: 0 0 0.6rem; max-width: 20em; }
    .detail p { margin: 0 0 0.6rem; }
    .sev { font-weight: 700; color: var(--brass); }
    .more, .all a { font-weight: 700; text-decoration-thickness: 2px; text-underline-offset: 5px; }
    .more:hover, .all a:hover { text-decoration-thickness: 5px; }
    .all { display: flex; flex-wrap: wrap; gap: 0.5rem 2rem; margin: 0; }

    @media (max-aspect-ratio: 9/10), (max-width: 760px) {
      .findings { height: auto; }
      .hold { position: static; padding: 6rem var(--gutter) 5rem; gap: 0; }
      .all { margin-top: 2.5rem; }
      header, .detail { grid-template-columns: 1fr; }
      .cutting { width: 100%; }
      .key { position: sticky; top: 0; z-index: 1; background: var(--ink); padding: 5rem 0 1.4rem; }
      ol { grid-template-columns: 1fr; margin: 0; width: 100%; }
      ol a { display: grid; grid-template-columns: 4.5rem 1fr; align-items: baseline; padding: 0.95rem 0; text-align: left; border-top-width: 2px; }
      ol a.on { border-top-color: #554d85; }
      .short { font-size: 1.1rem; }
      .detail { display: none; }
    }
    @media (min-aspect-ratio: 9/10) and (max-height: 700px) {
      .hold { padding-top: 4.4rem; gap: 0.6rem; }
      .cutting { width: min(100%, 118vh); }
      h2 { font-size: 2.4rem; }
      .detail { min-height: 8rem; }
    }
  `,
})
export class FindingsComponent {
  readonly findings = FINDINGS;
  readonly report = SITE_CONTACT.pdfReport;
  readonly scrolled = signal(0);
  readonly hovered = signal<number | null>(null);
  readonly active = computed(() => this.hovered() ?? this.scrolled());
  readonly current = computed(() => this.findings[this.active()]);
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
      const room = r.height - window.innerHeight;
      const p = room > window.innerHeight ? -r.top / room : (window.innerHeight * 0.6 - r.top) / (r.height * 0.7);
      target = clamp01(p * 1.06) * n;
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
