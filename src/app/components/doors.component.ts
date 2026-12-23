import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { VAULT_DOORS, VaultDoor } from '../data/portfolio.data';

@Component({
  selector: 'app-doors',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section id="vault-doors" class="lift-section" aria-labelledby="doors-heading">
      <div class="container-wide">
        <div class="section-head">
          <span class="eyebrow mono">HQ ELEVATOR BANK // SELECT FLOOR</span>
          <h2 id="doors-heading" class="section-title">Choose Your Floor</h2>
          <p class="section-sub">
            Hover or focus any elevator bay to slide open the twin metallic lift doors.
          </p>
        </div>

        <div class="lift-grid">
          <div
            *ngFor="let door of doors"
            class="lift-bay"
            [style.--bay-accent]="door.accent"
            tabindex="0"
          >
            <!-- Floor Indicator Display Above Doors -->
            <div class="floor-display mono">
              <span class="display-arrow">▲</span>
              <span class="display-num">{{ door.code }}</span>
              <span class="display-dot"></span>
            </div>

            <!-- Door Frame -->
            <div class="door-shaft">
              <!-- Interior Revealed on Slide Open -->
              <div class="shaft-interior">
                <h3 class="interior-title">{{ door.title }}</h3>
                <ul class="interior-list">
                  <li *ngFor="let cap of door.capabilities">{{ cap }}</li>
                </ul>
                <a
                  class="pill-btn primary interior-cta"
                  [href]="door.ctaHref"
                  [attr.target]="door.external ? '_blank' : null"
                  [attr.rel]="door.external ? 'noopener noreferrer' : null"
                >
                  {{ door.ctaLabel }}
                  <span *ngIf="door.external" aria-hidden="true">↗</span>
                </a>
              </div>

              <!-- Twin Horizontally Sliding Metallic Doors -->
              <div class="lift-door door-left" aria-hidden="true">
                <div class="brushed-seam"></div>
              </div>
              <div class="lift-door door-right" aria-hidden="true">
                <div class="brushed-seam"></div>
              </div>

              <!-- Center Floor Label Painted Across Doors -->
              <div class="door-overlay" aria-hidden="true">
                <span class="overlay-title">{{ door.title }}</span>
                <span class="overlay-sub">{{ door.subtitle }}</span>
                <span class="overlay-hint mono">HOVER TO OPEN →</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .lift-section {
        position: relative;
        z-index: 15;
        padding: 5.5rem 0 4.5rem;
        background: linear-gradient(180deg, #070d1c 0%, #050a16 100%);
        border-top: 1px solid rgba(148, 163, 184, 0.14);
      }

      .section-head {
        margin-bottom: 2.5rem;
        max-width: 640px;
      }

      .eyebrow {
        display: inline-block;
        font-size: 0.72rem;
        letter-spacing: 0.14em;
        color: #10b981;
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

      .lift-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 1.35rem;
      }

      .lift-bay {
        display: flex;
        flex-direction: column;
        gap: 0.65rem;
        outline: none;
      }

      .floor-display {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.6rem;
        padding: 0.45rem 0.9rem;
        border-radius: 8px;
        background: #0a1224;
        border: 1px solid color-mix(in srgb, var(--bay-accent) 42%, transparent);
        color: var(--bay-accent);
        font-size: 0.92rem;
        font-weight: 700;
        letter-spacing: 0.14em;
      }

      .display-arrow {
        font-size: 0.68rem;
      }

      .display-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: var(--bay-accent);
        box-shadow: 0 0 10px var(--bay-accent);
      }

      .door-shaft {
        position: relative;
        height: 330px;
        border-radius: 14px;
        overflow: hidden;
        border: 2px solid rgba(148, 163, 184, 0.24);
        background: #060b16;
      }

      .shaft-interior {
        position: absolute;
        inset: 0;
        padding: 1.3rem;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        background: radial-gradient(
            circle at 50% 0%,
            color-mix(in srgb, var(--bay-accent) 18%, transparent),
            transparent 65%
          ),
          #070f20;
      }

      .interior-title {
        font-size: 1.08rem;
        margin: 0 0 0.65rem;
        color: #f8fafc;
      }

      .interior-list {
        list-style: none;
        padding: 0;
        margin: 0 0 auto;
        display: grid;
        gap: 0.48rem;
        font-size: 0.82rem;
        color: #cbd5e1;
      }

      .interior-list li {
        padding-left: 0.85rem;
        position: relative;
      }

      .interior-list li::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0.52em;
        width: 5px;
        height: 5px;
        border-radius: 50%;
        background: var(--bay-accent);
      }

      .interior-cta {
        align-self: flex-start;
        margin-top: 0.9rem;
        font-size: 0.8rem;
      }

      /* Twin Sliding Metallic Lift Doors */
      .lift-door {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 50%;
        background: linear-gradient(180deg, #1e293b 0%, #0f172a 55%, #0b1220 100%);
        transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
        z-index: 2;
      }

      .door-left {
        left: 0;
        border-right: 1px solid color-mix(in srgb, var(--bay-accent) 45%, rgba(148, 163, 184, 0.3));
      }

      .door-right {
        right: 0;
        border-left: 1px solid color-mix(in srgb, var(--bay-accent) 45%, rgba(148, 163, 184, 0.3));
      }

      .brushed-seam {
        position: absolute;
        inset: 14px 10px;
        border: 1px solid rgba(148, 163, 184, 0.12);
        border-radius: 4px;
      }

      .door-overlay {
        position: absolute;
        inset: 0;
        z-index: 3;
        padding: 1.35rem;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        text-align: center;
        gap: 0.55rem;
        pointer-events: none;
        transition: opacity 0.25s ease;
      }

      .overlay-title {
        font-size: 1.12rem;
        font-weight: 700;
        color: #f8fafc;
      }

      .overlay-sub {
        font-size: 0.8rem;
        color: #94a3b8;
        line-height: 1.45;
      }

      .overlay-hint {
        margin-top: 0.5rem;
        font-size: 0.66rem;
        letter-spacing: 0.12em;
        color: var(--bay-accent);
      }

      /* Part Horizontally on Hover / Focus */
      .lift-bay:hover .door-left,
      .lift-bay:focus-within .door-left {
        transform: translateX(-102%);
      }

      .lift-bay:hover .door-right,
      .lift-bay:focus-within .door-right {
        transform: translateX(102%);
      }

      .lift-bay:hover .door-overlay,
      .lift-bay:focus-within .door-overlay {
        opacity: 0;
      }

      @media (max-width: 1120px) {
        .lift-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }

      @media (max-width: 640px) {
        .lift-grid {
          grid-template-columns: 1fr;
        }
        .door-shaft {
          height: auto;
          min-height: 260px;
        }
        /* Keep lift bays open on touch devices */
        .lift-door,
        .door-overlay {
          display: none;
        }
      }
    `,
  ],
})
export class DoorsComponent {
  readonly doors: VaultDoor[] = VAULT_DOORS;
}
