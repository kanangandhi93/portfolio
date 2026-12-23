import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { BENTO_PROJECTS, BentoProject } from '../data/portfolio.data';

@Component({
  selector: 'app-projects-grid',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section id="projects" class="projects-section" aria-labelledby="projects-heading">
      <div class="container-wide">
        <div class="section-head">
          <span class="eyebrow mono">VERIFIED ARTIFACTS // BENTO ARCHIVE</span>
          <h2 id="projects-heading" class="section-title">Featured Builds, Audits &amp; Demos</h2>
          <p class="section-sub">
            Every live repository, hackathon build, sanitized CVSS advisory, and interactive Angular sandbox.
          </p>
        </div>

        <div class="bento-grid">
          <article
            *ngFor="let proj of projects"
            class="glass-panel bento-card"
            [class.span-wide]="proj.span === 'wide'"
            [style.--card-accent]="proj.accent"
            (pointermove)="onCardMove($event)"
            (pointerleave)="onCardLeave($event)"
          >
            <div class="card-glow" aria-hidden="true"></div>
            <div class="card-inner">
              <span class="proj-badge mono">{{ proj.badge }}</span>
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
          </article>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .projects-section {
        position: relative;
        z-index: 15;
        padding: 4.5rem 0 6rem;
        background: #070d1c;
      }

      .section-head {
        margin-bottom: 2.5rem;
        max-width: 680px;
      }

      .eyebrow {
        display: inline-block;
        font-size: 0.72rem;
        letter-spacing: 0.14em;
        color: #10b981;
        margin-bottom: 0.65rem;
      }

      .section-title {
        font-size: clamp(1.85rem, 3.2vw, 2.6rem);
        margin: 0 0 0.6rem;
        color: #f8fafc;
        letter-spacing: -0.02em;
      }

      .section-sub {
        margin: 0;
        color: #94a3b8;
        font-size: 0.98rem;
      }

      .bento-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 1.25rem;
      }

      .bento-card {
        --rx: 0deg;
        --ry: 0deg;
        --mx: 50%;
        --my: 50%;
        position: relative;
        grid-column: span 2;
        padding: 1.65rem;
        overflow: hidden;
        transform: perspective(900px) rotateX(var(--rx)) rotateY(var(--ry));
        transition: transform 0.22s ease, border-color 0.25s ease, box-shadow 0.25s ease;
        border-color: rgba(148, 163, 184, 0.16);
      }

      .bento-card:hover {
        border-color: color-mix(in srgb, var(--card-accent) 55%, transparent);
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55),
          0 0 30px color-mix(in srgb, var(--card-accent) 16%, transparent);
      }

      .card-glow {
        position: absolute;
        inset: 0;
        background: radial-gradient(
          280px circle at var(--mx) var(--my),
          color-mix(in srgb, var(--card-accent) 16%, transparent),
          transparent 70%
        );
        opacity: 0;
        transition: opacity 0.25s ease;
        pointer-events: none;
      }

      .bento-card:hover .card-glow {
        opacity: 1;
      }

      .card-inner {
        position: relative;
        z-index: 1;
        display: flex;
        flex-direction: column;
        height: 100%;
      }

      .proj-badge {
        align-self: flex-start;
        font-size: 0.68rem;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--card-accent);
        background: color-mix(in srgb, var(--card-accent) 12%, transparent);
        border: 1px solid color-mix(in srgb, var(--card-accent) 32%, transparent);
        padding: 0.22rem 0.6rem;
        border-radius: 999px;
        margin-bottom: 0.9rem;
      }

      .proj-title {
        font-size: 1.32rem;
        margin: 0 0 0.55rem;
        color: #f8fafc;
        letter-spacing: -0.01em;
      }

      .proj-desc {
        margin: 0 0 1.15rem;
        color: #cbd5e1;
        font-size: 0.9rem;
        line-height: 1.55;
      }

      .tag-row {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
        margin-bottom: 1.25rem;
        margin-top: auto;
      }

      .tag {
        font-size: 0.68rem;
        padding: 0.2rem 0.55rem;
        border-radius: 6px;
        background: rgba(30, 41, 59, 0.72);
        border: 1px solid rgba(148, 163, 184, 0.14);
        color: #94a3b8;
      }

      .link-row {
        display: flex;
        flex-wrap: wrap;
        gap: 0.55rem;
      }

      @media (max-width: 900px) {
        .bento-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .bento-card {
          grid-column: span 2;
        }
      }

      @media (max-width: 640px) {
        .bento-card {
          padding: 1.35rem;
        }
      }
    `,
  ],
})
export class ProjectsGridComponent {
  readonly projects: BentoProject[] = BENTO_PROJECTS;

  onCardMove(event: PointerEvent): void {
    const card = event.currentTarget as HTMLElement | null;
    if (!card || window.innerWidth < 768) return;
    const rect = card.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * 5;
    const ry = (px - 0.5) * 6;
    card.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
    card.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
    card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
  }

  onCardLeave(event: PointerEvent): void {
    const card = event.currentTarget as HTMLElement | null;
    if (!card) return;
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
  }
}
