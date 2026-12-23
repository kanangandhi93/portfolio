import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  ViewChild,
  inject,
} from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BENTO_PROJECTS, BentoProject } from '../data/portfolio.data';

@Component({
  selector: 'app-projects-grid',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section
      #hoardingSection
      id="projects"
      class="hoardings-section"
      aria-labelledby="projects-heading"
    >
      <div class="container-wide">
        <div class="section-head">
          <span class="eyebrow mono">BUILDING HOARDINGS // VERIFIED ARCHIVE</span>
          <h2 id="projects-heading" class="section-title">Featured Builds, Audits &amp; Demos</h2>
          <p class="section-sub">
            Illuminated billboards mounted along the HQ district — linking to every live repo, hackathon build, and VAPT advisory.
          </p>
        </div>

        <div class="hoardings-grid">
          <article
            *ngFor="let proj of projects"
            class="hoarding-unit"
            [style.--board-accent]="proj.accent"
          >
            <!-- Glowing Outdoor Billboard Frame -->
            <div class="billboard">
              <div class="billboard-top mono">
                <span class="led-strip"></span>
                <span>{{ proj.badge }}</span>
              </div>
              <h3 class="proj-title">{{ proj.title }}</h3>
              <p class="proj-desc">{{ proj.description }}</p>

              <div class="tag-row">
                <span *ngFor="let tag of proj.tags" class="tag mono">{{ tag }}</span>
              </div>

              <div class="link-row">
                <a
                  *ngFor="let link of proj.links"
                  class="pill-btn"
                  [class.primary]="link.primary"
                  [href]="link.href"
                  [attr.target]="link.external ? '_blank' : null"
                  [attr.rel]="link.external ? 'noopener noreferrer' : null"
                  [attr.download]="link.download ?? null"
                >
                  {{ link.label }}
                  <span *ngIf="link.external" aria-hidden="true">↗</span>
                </a>
              </div>
            </div>

            <!-- Building Frame Support Trusses -->
            <div class="support-legs" aria-hidden="true">
              <span class="leg"></span>
              <span class="leg"></span>
            </div>
          </article>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .hoardings-section {
        position: relative;
        z-index: 15;
        padding: 4.5rem 0 6rem;
        background: #050a16;
      }

      .section-head {
        margin-bottom: 2.6rem;
        max-width: 680px;
      }

      .eyebrow {
        display: inline-block;
        font-size: 0.72rem;
        letter-spacing: 0.14em;
        color: #00f0ff;
        margin-bottom: 0.6rem;
      }

      .section-title {
        font-size: clamp(1.85rem, 3.2vw, 2.55rem);
        margin: 0 0 0.55rem;
        color: #f8fafc;
        letter-spacing: -0.02em;
      }

      .section-sub {
        margin: 0;
        color: #94a3b8;
        font-size: 0.96rem;
      }

      .hoardings-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 1.65rem;
      }

      .hoarding-unit {
        display: flex;
        flex-direction: column;
      }

      .billboard {
        flex: 1;
        display: flex;
        flex-direction: column;
        padding: 1.55rem 1.65rem;
        border-radius: 12px;
        background: linear-gradient(160deg, rgba(13, 22, 42, 0.96), rgba(6, 11, 24, 0.98));
        border: 2px solid color-mix(in srgb, var(--board-accent) 44%, rgba(148, 163, 184, 0.2));
        box-shadow: 0 18px 42px rgba(0, 0, 0, 0.5),
          0 0 24px color-mix(in srgb, var(--board-accent) 14%, transparent);
        transition: border-color 0.25s ease, box-shadow 0.25s ease, transform 0.25s ease;
      }

      .hoarding-unit:hover .billboard {
        transform: translateY(-3px);
        border-color: var(--board-accent);
        box-shadow: 0 22px 48px rgba(0, 0, 0, 0.55),
          0 0 32px color-mix(in srgb, var(--board-accent) 26%, transparent);
      }

      .billboard-top {
        display: flex;
        align-items: center;
        gap: 0.55rem;
        font-size: 0.68rem;
        letter-spacing: 0.09em;
        text-transform: uppercase;
        color: var(--board-accent);
        margin-bottom: 0.85rem;
      }

      .led-strip {
        width: 10px;
        height: 10px;
        border-radius: 2px;
        background: var(--board-accent);
        box-shadow: 0 0 10px var(--board-accent);
      }

      .proj-title {
        font-size: 1.28rem;
        margin: 0 0 0.55rem;
        color: #f8fafc;
      }

      .proj-desc {
        margin: 0 0 1.1rem;
        color: #cbd5e1;
        font-size: 0.9rem;
        line-height: 1.55;
      }

      .tag-row {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
        margin-bottom: 1.2rem;
        margin-top: auto;
      }

      .tag {
        font-size: 0.68rem;
        padding: 0.2rem 0.55rem;
        border-radius: 5px;
        background: rgba(30, 41, 59, 0.72);
        border: 1px solid rgba(148, 163, 184, 0.14);
        color: #94a3b8;
      }

      .link-row {
        display: flex;
        flex-wrap: wrap;
        gap: 0.55rem;
      }

      /* Steel Support Trusses under each hoarding */
      .support-legs {
        display: flex;
        justify-content: space-around;
        height: 18px;
        padding: 0 18%;
      }

      .leg {
        width: 6px;
        height: 100%;
        background: linear-gradient(180deg, #334155, #0f172a);
        border-left: 1px solid rgba(148, 163, 184, 0.22);
        border-right: 1px solid rgba(148, 163, 184, 0.22);
      }

      @media (max-width: 820px) {
        .hoardings-grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class ProjectsGridComponent implements AfterViewInit, OnDestroy {
  @ViewChild('hoardingSection', { static: true }) private sectionRef!: ElementRef<HTMLElement>;

  private readonly ngZone = inject(NgZone);
  readonly projects: BentoProject[] = BENTO_PROJECTS;
  private triggers: ScrollTrigger[] = [];

  ngAfterViewInit(): void {
    this.ngZone.runOutsideAngular(() => {
      gsap.registerPlugin(ScrollTrigger);
      const cards = this.sectionRef.nativeElement.querySelectorAll('.hoarding-unit');
      cards.forEach((card, i) => {
        const tween = gsap.fromTo(
          card,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            delay: (i % 2) * 0.08,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 88%',
              once: true,
            },
          }
        );
        if (tween.scrollTrigger) {
          this.triggers.push(tween.scrollTrigger);
        }
      });
    });
  }

  ngOnDestroy(): void {
    this.triggers.forEach((st) => st.kill());
    this.triggers = [];
  }
}
