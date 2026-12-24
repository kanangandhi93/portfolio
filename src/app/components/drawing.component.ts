import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, NgZone, afterNextRender, inject, input } from '@angular/core';
import gsap from 'gsap';
import { ProjectVisual } from '../data/portfolio.data';
import { clamp01, prefersReducedMotion } from '../scene/scroll';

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

/** A small diagram of how a project works. It plays forwards and backwards as it crosses the screen. */
@Component({
  selector: 'app-drawing',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg viewBox="0 0 720 330" role="img" [attr.aria-label]="label()">
      @switch (visual()) {
        @case ('signoff') { <ng-container [ngTemplateOutlet]="signoff" /> }
        @case ('limits') { <ng-container [ngTemplateOutlet]="limits" /> }
        @case ('clauses') { <ng-container [ngTemplateOutlet]="clauses" /> }
        @case ('gates') { <ng-container [ngTemplateOutlet]="gates" /> }
        @case ('tag') { <ng-container [ngTemplateOutlet]="tag" /> }
        @case ('race') { <ng-container [ngTemplateOutlet]="race" /> }
        @case ('forecast') { <ng-container [ngTemplateOutlet]="forecast" /> }
      }
    </svg>

    <ng-template #signoff>
      <svg:rect class="paper" x="6" y="24" width="196" height="222" rx="8" />
      <svg:text class="big" x="26" y="62">Jira ticket</svg:text>
      @for (w of [150, 128, 156, 96]; track $index) {
        <svg:rect class="line" x="26" [attr.y]="84 + $index * 22" [attr.width]="w" height="8" rx="4" />
      }
      <svg:rect class="flag mark" x="18" y="182" width="172" height="42" rx="6" />
      <svg:text class="flagtext" x="104" y="209" text-anchor="middle">BOLA risk</svg:text>
      <svg:path class="flow one" pathLength="1" d="M208 135 H252" />

      <svg:g class="spec">
        <svg:rect class="ink" x="258" y="24" width="212" height="222" rx="8" />
        <svg:text class="code" x="278" y="66">as tenant beta</svg:text>
        <svg:text class="code" x="278" y="98">GET alpha’s report</svg:text>
        <svg:text class="code" x="278" y="146">expect</svg:text>
        <svg:text class="big answer" x="278" y="212">403</svg:text>
      </svg:g>
      <svg:path class="flow two" pathLength="1" d="M476 135 H520" />

      <svg:g class="seal">
        <svg:circle class="rim" cx="618" cy="135" r="88" />
        <svg:circle class="rim thin" cx="618" cy="135" r="72" />
        <svg:text class="big" x="618" y="138" text-anchor="middle">Verified</svg:text>
        <svg:text x="618" y="163" text-anchor="middle">SHA-256</svg:text>
      </svg:g>
      <svg:text x="104" y="284" text-anchor="middle">Reads the ticket</svg:text>
      <svg:text x="364" y="284" text-anchor="middle">Writes the test</svg:text>
      <svg:text x="618" y="284" text-anchor="middle">Signs it off</svg:text>
    </ng-template>

    <ng-template #limits>
      <!-- Heights are the real demo limits at a quarter of a unit per dollar. -->
      @for (hop of hops; track hop.who; let i = $index) {
        <svg:g class="hop">
          <svg:rect class="ink" [attr.x]="4 + i * 146" [attr.y]="160 - hop.limit / 8" width="136" [attr.height]="hop.limit / 4" rx="6" />
          <svg:text class="big onink" [attr.x]="72 + i * 146" y="169" text-anchor="middle">{{ '$' + hop.limit }}</svg:text>
          <svg:text [attr.x]="72 + i * 146" y="256" text-anchor="middle">{{ hop.who }}</svg:text>
        </svg:g>
      }
      <svg:g class="attack">
        <svg:rect class="red" x="500" y="10" width="190" height="300" rx="6" />
        <svg:text class="big onink" x="595" y="140" text-anchor="middle">$1,200</svg:text>
        <svg:text class="onink" x="595" y="170" text-anchor="middle">hidden in a page</svg:text>
        <svg:text class="big onink verdict" x="595" y="232" text-anchor="middle">Blocked</svg:text>
      </svg:g>
      <svg:rect class="wall" x="462" y="0" width="12" height="320" rx="6" />
    </ng-template>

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
          <svg:rect class="paper" width="156" height="250" rx="6" />
          @for (line of page.lines; track $index) {
            <svg:rect class="line" x="16" [attr.y]="26 + $index * 24" [attr.width]="line" height="8" rx="4" />
          }
          @for (row of page.risky; track row) {
            <svg:rect class="mark" x="10" [attr.y]="19 + row * 24" [attr.width]="page.lines[row] + 12" height="22" rx="4" />
          }
          <svg:text x="78" y="288" text-anchor="middle">{{ page.name }}</svg:text>
        </svg:g>
      }
      <svg:rect class="scanner" x="0" y="8" width="8" height="274" rx="4" />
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
    :host { display: block; overflow-x: clip; }
    svg { display: block; width: 100%; overflow: visible; }
    text { font-family: var(--body); font-size: 19px; font-weight: 600; fill: var(--ink); }
    .onink { fill: #fff; }
    text.big { font-family: var(--display); font-size: 25px; font-weight: 800; }
    .ink, .dot { fill: var(--ink); }
    .dot.stopped { fill: #c4201a; }
    .paper { fill: #fff; }
    .line { fill: #b9b5d6; }
    .mark { fill: #ff7a5f; mix-blend-mode: multiply; }
    .scanner { fill: var(--ink); }
    .flow { fill: none; stroke: var(--ink); stroke-width: 7; stroke-linecap: round; }
    .code { fill: #cdc9ee; font-size: 18px; }
    text.answer { fill: #fff; font-size: 62px; }
    .rim { fill: none; stroke: #0a5233; stroke-width: 9; }
    .rim.thin { stroke-width: 3; }
    .seal text { fill: #0a5233; }
    .red { fill: #c4201a; }
    .wall { fill: #fff; }
    .wire { fill: none; stroke: var(--ink); stroke-width: 7; }
    text.id { font-size: 34px; font-stretch: 90%; }
    .lane { fill: none; stroke: var(--ink); stroke-width: 3; stroke-dasharray: 2 9; stroke-linecap: round; }
    .req { fill: var(--ink); }
    .req.one { fill: #fff; stroke: var(--ink); stroke-width: 3; }
    .cut { stroke: #b3170f; stroke-width: 9; stroke-linecap: round; }
    .bar { fill: #fff; }
    .price { fill: none; stroke: var(--ink); stroke-width: 7; stroke-linejoin: round; stroke-linecap: round; }
    .cone { fill: #fff; opacity: 0.55; }
    .next { fill: none; stroke: var(--ink); stroke-width: 7; stroke-dasharray: 1 16; stroke-linecap: round; }

    @media (max-width: 620px) {
      text { font-size: 27px; }
      text.big { font-size: 33px; }
      text.id { font-size: 40px; }
      text.code { font-size: 22px; }
      text.answer { font-size: 66px; }
      .seal text { font-size: 24px; }
      .seal text.big { font-size: 28px; }
      .page text { font-size: 28px; }
      .hop text:not(.big), .attack text:not(.big) { font-size: 22px; }
      .paper + text.big { font-size: 26px; }
    }
  `,
})
export class DrawingComponent {
  readonly visual = input.required<ProjectVisual>();
  readonly label = input.required<string>();

  readonly dots = DOTS;
  readonly bars = [44, 66, 52, 80, 60, 92, 74, 104, 70, 96, 112, 84, 118, 100];
  readonly pages = [
    { name: '/terms', x: 4, lines: [122, 108, 118, 74, 124, 112, 96, 122, 58], risky: [4, 5] },
    { name: '/pricing', x: 189, lines: [116, 124, 90, 120, 66, 124, 104, 118, 84], risky: [3] },
    { name: '/refund', x: 374, lines: [114, 122, 70, 120, 110, 124, 90, 116, 78], risky: [1, 6] },
    { name: '/cancel', x: 559, lines: [122, 98, 124, 116, 64, 122, 110, 102, 124], risky: [2, 3, 7] },
  ];
  readonly hops = [
    { who: 'You sign for', limit: 500 },
    { who: 'Orchestrator', limit: 400 },
    { who: 'Helper', limit: 250 },
  ];

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => this.zone.runOutsideAngular(() => this.start()));
  }

  private start(): void {
    const tl = this.timeline(this.host);
    this.destroyRef.onDestroy(() => tl.kill());
    if (prefersReducedMotion()) {
      tl.progress(1);
      return;
    }
    const scrub = () => {
      const r = this.host.getBoundingClientRect();
      const vh = window.innerHeight;
      if (r.bottom < -vh || r.top > vh * 2) return;
      tl.progress(clamp01((vh * 0.88 - r.top) / (vh * 0.6)));
    };
    window.addEventListener('scroll', scrub, { passive: true });
    window.addEventListener('resize', scrub);
    scrub();
    this.destroyRef.onDestroy(() => {
      window.removeEventListener('scroll', scrub);
      window.removeEventListener('resize', scrub);
    });
  }

  /** Each drawing is one paused timeline, scrubbed by where its panel sits on screen. */
  private timeline(host: HTMLElement): gsap.core.Timeline {
    const $ = gsap.utils.selector(host);
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
    switch (this.visual()) {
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
          tl.from(gsap.utils.selector(page)('.mark'), { scaleX: 0, transformOrigin: 'left center', duration: 0.18 }, 0.03 + i * 0.26);
        });
        break;
      case 'signoff':
        tl.from($('.flag'), { scaleX: 0, transformOrigin: 'left center', duration: 0.16 }, 0.05)
          .from($('.flagtext'), { opacity: 0, duration: 0.05 }, 0.16)
          .fromTo($('.one'), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.1 }, 0.24)
          .from($('.spec'), { y: 26, opacity: 0, duration: 0.16, ease: 'power2.out' }, 0.32)
          .from($('.answer'), { opacity: 0, duration: 0.06 }, 0.54)
          .fromTo($('.two'), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.1 }, 0.62)
          .fromTo(
            $('.seal'),
            { scale: 1.7, rotation: 14, opacity: 0, svgOrigin: '618 135' },
            { scale: 1, rotation: -11, opacity: 1, duration: 0.2, ease: 'power3.in' },
            0.76,
          );
        break;
      case 'limits':
        $('.hop').forEach((hop, i) => tl.from(hop, { x: i === 0 ? 0 : -146, opacity: i === 0 ? 1 : 0, duration: 0.2, ease: 'power2.out' }, 0.04 + i * 0.18));
        tl.fromTo($('.attack'), { x: 330 }, { x: -18, duration: 0.26, ease: 'power2.in' }, 0.52)
          .from($('.wall'), { scaleY: 0, svgOrigin: '468 160', duration: 0.1 }, 0.62)
          .to($('.attack'), { x: 26, duration: 0.18, ease: 'power2.out' }, 0.78)
          .from($('.verdict'), { opacity: 0, duration: 0.06 }, 0.8);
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
