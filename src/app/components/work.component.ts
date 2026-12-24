import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, NgZone, afterNextRender, inject, viewChild,
} from '@angular/core';
import gsap from 'gsap';
import { PROJECTS } from '../data/portfolio.data';
import { clamp01, follow, prefersReducedMotion } from '../scene/scroll';

interface Dot {
  x: number;
  y: number;
  tx: number;
  ty: number;
  stopped: boolean;
}

/** One hundred payloads. The first gate stops 38 of them, spread evenly through the crowd. */
const DOTS: Dot[] = (() => {
  let stopped = 0;
  let passed = 0;
  return Array.from({ length: 100 }, (_, i) => {
    const isStopped = Math.floor(((i + 1) * 38) / 100) > Math.floor((i * 38) / 100);
    const n = isStopped ? stopped++ : passed++;
    return {
      x: 22 + (i % 10) * 19,
      y: 78 + Math.floor(i / 10) * 19,
      tx: isStopped ? 353 - Math.floor(n / 10) * 19 : 616 - Math.floor(n / 10) * 19,
      ty: 78 + (n % 10) * 19,
      stopped: isStopped,
    };
  });
})();

@Component({
  selector: 'app-work',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section #section class="work" id="work" aria-labelledby="work-title">
      <div class="window">
        <div #rail class="rail">
          <header class="opener">
            <h2 id="work-title">Things I’ve built and taken apart</h2>
            <p>Two hackathon builds, a signed agent, an open-source advisory, two sandboxes and a forecaster.</p>
          </header>

          @for (project of projects; track project.id) {
            <article class="panel" [id]="project.id" [attr.data-visual]="project.visual" [style.background-color]="project.ground">
              <svg viewBox="0 0 720 330" role="img" [attr.aria-label]="project.visualLabel">
                @switch (project.visual) {
                  @case ('gates') { <ng-container [ngTemplateOutlet]="gates" /> }
                  @case ('clauses') { <ng-container [ngTemplateOutlet]="clauses" /> }
                  @case ('chain') { <ng-container [ngTemplateOutlet]="chain" /> }
                  @case ('tag') { <ng-container [ngTemplateOutlet]="tag" /> }
                  @case ('race') { <ng-container [ngTemplateOutlet]="race" /> }
                  @case ('forecast') { <ng-container [ngTemplateOutlet]="forecast" /> }
                }
              </svg>
              <div class="text">
                <div>
                  <h3>{{ project.title }}</h3>
                  <p class="context">{{ project.context }}</p>
                </div>
                <div>
                  <p>{{ project.description }}</p>
                  <p class="links">
                    @for (link of project.links; track link.href) {
                      <a
                        [href]="link.href"
                        [attr.target]="link.external ? '_blank' : null"
                        [attr.rel]="link.external ? 'noopener noreferrer' : null"
                        >{{ link.label }}</a
                      >
                    }
                  </p>
                </div>
              </div>
            </article>
          }
        </div>
      </div>
    </section>

    <ng-template #gates>
      <svg:g>
        <svg:rect class="ink" x="372" y="40" width="14" height="250" rx="7" />
        <svg:rect class="ink" x="634" y="40" width="14" height="250" rx="7" />
        @for (dot of dots; track $index) {
          <svg:circle class="dot" [class.stopped]="dot.stopped" [attr.cx]="dot.x" [attr.cy]="dot.y" r="7" />
        }
        <svg:text x="386" y="24" text-anchor="end">Fast rules, under 0.5 ms</svg:text>
        <svg:text x="648" y="24" text-anchor="end">Gemini 1.5 check</svg:text>
        <svg:text class="big count" x="22" y="316">100 payloads</svg:text>
        <svg:text class="big caught" x="386" y="316" text-anchor="end">38 stopped</svg:text>
      </svg:g>
    </ng-template>

    <ng-template #clauses>
      @for (page of pages; track page.name) {
        <svg:g class="page" [attr.transform]="'translate(' + page.x + ' 20)'">
          <svg:rect class="paper" width="190" height="250" rx="6" />
          @for (line of page.lines; track $index) {
            <svg:rect class="line" x="20" [attr.y]="26 + $index * 24" [attr.width]="line" height="8" rx="4" />
          }
          @for (row of page.risky; track row) {
            <svg:rect class="mark" x="14" [attr.y]="19 + row * 24" [attr.width]="page.lines[row] + 12" height="22" rx="4" />
          }
          <svg:text x="95" y="288" text-anchor="middle">{{ page.name }}</svg:text>
        </svg:g>
      }
      <svg:rect class="scanner" x="0" y="8" width="8" height="274" rx="4" />
    </ng-template>

    <ng-template #chain>
      @for (link of chainLinks; track link.label; let i = $index) {
        <svg:g class="link" [attr.data-i]="i">
          <svg:rect class="ring" [attr.x]="26 + i * 158" y="92" width="194" height="104" rx="52" />
          <svg:text class="big" [attr.x]="123 + i * 158" y="244" text-anchor="middle">{{ link.label }}</svg:text>
          <svg:text [attr.x]="123 + i * 158" y="270" text-anchor="middle">{{ link.note }}</svg:text>
        </svg:g>
      }
    </ng-template>

    <ng-template #tag>
      <svg:g class="swing">
        <svg:circle class="wire" cx="360" cy="30" r="24" />
        <svg:path class="paper" fill-rule="evenodd" d="M296 74 h128 l186 66 v136 a22 22 0 0 1 -22 22 h-456 a22 22 0 0 1 -22 -22 v-136 z M360 84 a14 14 0 1 0 0.1 0 z" />
        <svg:text class="big id" x="360" y="196" text-anchor="middle">GHSA-jr3p-8j9x-v449</svg:text>
        <svg:text x="360" y="236" text-anchor="middle">angular/angular-cli</svg:text>
        <svg:path class="wire" d="M360 6 V-60" />
      </svg:g>
    </ng-template>

    <ng-template #race>
      <svg:text class="big" x="10" y="36">“ang”</svg:text>
      <svg:rect class="lane" x="10" y="54" width="620" height="44" rx="22" />
      <svg:rect class="req one" x="10" y="54" width="300" height="44" rx="22" />
      <svg:path class="cut" d="M330 60 l32 32 m0 -32 l-32 32" />
      <svg:text class="cutlabel" x="384" y="83">cancelled</svg:text>
      <svg:text class="big" x="310" y="148">“angular”</svg:text>
      <svg:rect class="lane" x="310" y="166" width="320" height="44" rx="22" />
      <svg:rect class="req two" x="310" y="166" width="210" height="44" rx="22" />
      <svg:g class="shown">
        <svg:rect class="ink" x="310" y="246" width="400" height="66" rx="10" />
        <svg:text class="big onink" x="334" y="289">Shows “angular”</svg:text>
      </svg:g>
    </ng-template>

    <ng-template #forecast>
      @for (h of bars; track $index) {
        <svg:rect class="bar" [attr.x]="14 + $index * 30" [attr.y]="318 - h" width="18" [attr.height]="h" rx="3" />
      }
      <svg:path class="price" pathLength="1" d="M22 196 L52 170 L82 182 L112 140 L142 156 L172 118 L202 132 L232 96 L262 120 L292 88 L322 104 L352 70 L382 92 L412 74" />
      <svg:path class="cone" d="M412 74 L706 6 L706 128 Z" />
      <svg:path class="next" d="M412 74 L470 82 L528 58 L586 66 L644 44 L706 52" />
      <svg:circle class="ink today" cx="412" cy="74" r="11" />
      <svg:text class="big nextlabel" x="706" y="164" text-anchor="end">Tomorrow</svg:text>
    </ng-template>
  `,
  styles: `
    :host { display: block; background: #eceaff; }
    .window { position: sticky; top: 0; height: 100vh; overflow: hidden; }
    .rail { display: flex; height: 100%; width: max-content; will-change: transform; }
    .opener { width: 62vw; padding: 5rem var(--gutter) 3rem; display: flex; flex-direction: column; justify-content: flex-end; }
    .opener h2 { font-size: clamp(2.6rem, 6.2vw, 6.4rem); line-height: 0.95; font-stretch: 112%; margin: 0 0 1.5rem; }
    .opener p { font-size: clamp(1.1rem, 1.45vw, 1.35rem); max-width: 30rem; margin: 0; }

    .panel { width: 76vw; padding: 5.5rem 4vw 3rem; display: flex; flex-direction: column; gap: 2rem; }
    .panel svg { flex: 1; min-height: 0; width: 100%; overflow: visible; }
    .text { display: grid; grid-template-columns: 5fr 6fr; gap: 2rem 3.5rem; align-items: start; }
    h3 { font-size: clamp(1.9rem, 3.3vw, 3.3rem); line-height: 0.98; font-stretch: 104%; margin: 0 0 0.6rem; }
    .text p { margin: 0; max-width: 36rem; }
    .context { font-weight: 600; }
    .links { display: flex; flex-wrap: wrap; gap: 0.4rem 1.6rem; padding-top: 1rem; }
    .links a { font-weight: 700; padding: 0.35rem 0; text-decoration-thickness: 2px; text-underline-offset: 5px; }
    .links a:hover { text-decoration-thickness: 5px; }

    text { font-family: var(--body); font-size: 17px; font-weight: 600; fill: var(--ink); }
    text.big { font-family: var(--display); font-size: 25px; font-weight: 800; }
    .ink, .dot { fill: var(--ink); }
    .dot.stopped { fill: #c4201a; }
    .paper { fill: #fff; }
    .line { fill: #b9b5d6; }
    .mark { fill: #ff7a5f; mix-blend-mode: multiply; }
    .scanner { fill: var(--ink); }
    .ring { fill: none; stroke: var(--ink); stroke-width: 22; }
    .link:nth-of-type(even) .ring { stroke: #fff; }
    .wire { fill: none; stroke: var(--ink); stroke-width: 7; }
    text.id { font-size: 34px; font-stretch: 90%; }
    .lane { fill: none; stroke: var(--ink); stroke-width: 3; stroke-dasharray: 2 9; stroke-linecap: round; }
    .req { fill: var(--ink); }
    .req.one { fill: #fff; stroke: var(--ink); stroke-width: 3; }
    .cut { stroke: #b3170f; stroke-width: 9; stroke-linecap: round; }
    .onink { fill: #fff; }
    .bar { fill: #fff; }
    .price { fill: none; stroke: var(--ink); stroke-width: 7; stroke-linejoin: round; stroke-linecap: round; }
    .cone { fill: #fff; opacity: 0.55; }
    .next { fill: none; stroke: var(--ink); stroke-width: 7; stroke-dasharray: 1 16; stroke-linecap: round; }

    @media (max-aspect-ratio: 9/10), (max-width: 760px) {
      .window { position: static; height: auto; overflow: visible; }
      .rail { flex-direction: column; width: auto; height: auto; }
      .opener { width: auto; min-height: 60vh; }
      .panel { width: auto; padding: 5.5rem var(--gutter) 3.5rem; }
      .panel svg { flex: none; }
      .text { grid-template-columns: 1fr; gap: 1.2rem; }
      text { font-size: 27px; }
      text.big { font-size: 33px; }
      text.id { font-size: 40px; }
      .link text:not(.big) { display: none; }
    }
    @media (min-aspect-ratio: 9/10) and (max-height: 640px) {
      .panel { padding: 4.5rem 4vw 1.5rem; gap: 1rem; }
      .text { font-size: 0.92rem; }
    }
  `,
})
export class WorkComponent {
  readonly projects = PROJECTS;
  readonly dots = DOTS;
  readonly bars = [44, 66, 52, 80, 60, 92, 74, 104, 70, 96, 112, 84, 118, 100];
  readonly pages = [
    { name: '/terms', x: 10, lines: [150, 132, 146, 90, 150, 138, 118, 150, 70], risky: [4, 5] },
    { name: '/refund', x: 265, lines: [140, 150, 84, 148, 136, 150, 110, 142, 96], risky: [1, 6] },
    { name: '/cancellation', x: 520, lines: [150, 120, 150, 142, 78, 150, 134, 126, 150], risky: [2, 3, 7] },
  ];
  readonly chainLinks = [
    { label: 'Ask', note: 'agent wants a tool' },
    { label: 'Sign', note: 'ECDSA P-256' },
    { label: 'Verify', note: 'or refuse' },
    { label: 'Run', note: 'tool executes' },
  ];

  private readonly section = viewChild.required<ElementRef<HTMLElement>>('section');
  private readonly rail = viewChild.required<ElementRef<HTMLElement>>('rail');
  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => this.zone.runOutsideAngular(() => this.start()));
  }

  private start(): void {
    const section = this.section().nativeElement;
    const rail = this.rail().nativeElement;
    const panels = Array.from(rail.querySelectorAll<HTMLElement>('.panel'));
    const timelines = panels.map((p) => this.timeline(p));
    const calm = prefersReducedMotion();
    const sideways = matchMedia('(min-aspect-ratio: 9/10) and (min-width: 761px)');
    if (calm) timelines.forEach((t) => t.progress(1));

    let travel = 0;
    let x = 0;
    let target = 0;
    let dirty = true;

    const layout = () => {
      travel = sideways.matches ? Math.max(0, rail.scrollWidth - window.innerWidth) : 0;
      section.style.height = travel ? `${travel + window.innerHeight}px` : '';
      read();
    };
    const read = () => {
      target = travel ? clamp01(-section.getBoundingClientRect().top / travel) * travel : 0;
      dirty = true;
    };
    const paint = () => {
      rail.style.transform = travel ? `translate3d(${-x}px, 0, 0)` : '';
      if (calm) return;
      panels.forEach((panel, i) => {
        const r = panel.getBoundingClientRect();
        // Sideways: play while the panel crosses from the right edge to the middle. Stacked: while it rises.
        const t = travel
          ? (window.innerWidth * 0.8 - r.left) / (window.innerWidth * 0.72)
          : (window.innerHeight * 0.75 - r.top) / (window.innerHeight * 0.62);
        timelines[i].progress(clamp01(t));
      });
    };
    const tick = () => {
      const gap = target - x;
      if (Math.abs(gap) < 0.2 && !dirty) return;
      x = calm || Math.abs(gap) < 0.2 ? target : x + gap * follow(0.16, gsap.ticker.deltaRatio());
      dirty = false;
      paint();
    };
    // Tabbing to a link in an off-screen panel scrolls the page to where that panel is in view.
    const reveal = (e: FocusEvent) => {
      const panel = (e.target as HTMLElement).closest<HTMLElement>('.panel');
      if (!panel || !travel) return;
      (rail.parentElement as HTMLElement).scrollLeft = 0;
      const r = panel.getBoundingClientRect();
      if (r.left >= 0 && r.right <= window.innerWidth) return;
      const left = panel.offsetLeft - (window.innerWidth - panel.offsetWidth) / 2;
      window.scrollTo({ top: section.offsetTop + Math.min(travel, Math.max(0, left)) });
    };

    const observer = new ResizeObserver(layout);
    observer.observe(rail);
    window.addEventListener('resize', layout);
    window.addEventListener('scroll', read, { passive: true });
    rail.addEventListener('focusin', reveal);
    gsap.ticker.add(tick);
    layout();
    this.destroyRef.onDestroy(() => {
      observer.disconnect();
      window.removeEventListener('resize', layout);
      window.removeEventListener('scroll', read);
      rail.removeEventListener('focusin', reveal);
      gsap.ticker.remove(tick);
      timelines.forEach((t) => t.kill());
    });
  }

  /** Each drawing is one paused timeline, scrubbed by where its panel sits on screen. */
  private timeline(panel: HTMLElement): gsap.core.Timeline {
    const $ = gsap.utils.selector(panel);
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
    switch (panel.dataset['visual']) {
      case 'gates':
        tl.to($('.dot'), {
          attr: { cx: (i: number) => DOTS[i].tx, cy: (i: number) => DOTS[i].ty },
          duration: 0.5,
          ease: 'power2.inOut',
          stagger: { amount: 0.5, from: 'end' },
        }).to($('.count'), { opacity: 0, duration: 0.15 }, 0.45).from($('.caught'), { opacity: 0, duration: 0.15 }, 0.7);
        break;
      case 'clauses':
        tl.fromTo($('.scanner'), { x: 0 }, { x: 712, duration: 1 }, 0);
        $('.page').forEach((page, i) => {
          tl.from(gsap.utils.selector(page)('.mark'), { scaleX: 0, transformOrigin: 'left center', duration: 0.24 }, 0.04 + i * 0.35);
        });
        break;
      case 'chain':
        tl.from($('.link'), { x: (i: number) => 60 + i * 130, duration: 1, ease: 'power2.out' }, 0);
        break;
      case 'tag':
        tl.fromTo($('.swing'), { rotation: 24, svgOrigin: '360 -60' }, { rotation: -9, duration: 0.5, ease: 'sine.inOut' })
          .to($('.swing'), { rotation: 4, duration: 0.3, ease: 'sine.inOut' })
          .to($('.swing'), { rotation: 0, duration: 0.2, ease: 'sine.inOut' });
        break;
      case 'race':
        tl.from($('.one'), { attr: { width: 44 }, duration: 0.4 }, 0)
          .from($('.two'), { attr: { width: 44 }, opacity: 0, duration: 0.4 }, 0.4)
          .from($('.cut, .cutlabel'), { opacity: 0, duration: 0.05 }, 0.42)
          .from($('.shown'), { opacity: 0, y: 14, duration: 0.12 }, 0.84);
        break;
      case 'forecast':
        tl.from($('.bar'), { scaleY: 0, transformOrigin: 'center bottom', stagger: 0.035, duration: 0.15 }, 0)
          .fromTo($('.price'), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6 }, 0)
          .from($('.cone, .next, .nextlabel'), { opacity: 0, duration: 0.25 }, 0.68);
        break;
    }
    return tl;
  }
}
