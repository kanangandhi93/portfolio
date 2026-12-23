import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { VAULT_DOORS, VaultDoor } from '../data/portfolio.data';

@Component({
  selector: 'app-doors',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section id="vault-doors" class="doors-section" aria-labelledby="doors-heading">
      <div class="container-wide">
        <div class="section-head">
          <span class="eyebrow mono">INTERACTIVE ACCESS // 04 DISCIPLINES</span>
          <h2 id="doors-heading" class="section-title">Choose Your Vault Door</h2>
          <p class="section-sub">
            Hover or focus any vault door to swing open its blast panel and inspect capabilities.
          </p>
        </div>

        <div class="doors-grid">
          <div
            *ngFor="let door of doors"
            class="door-frame"
            [style.--door-accent]="door.accent"
            tabindex="0"
          >
            <!-- Interior Chamber (Revealed as door swings open) -->
            <div class="door-chamber">
              <span class="chamber-code mono">{{ door.code }} // UNLOCKED</span>
              <h3 class="chamber-title">{{ door.title }}</h3>
              <ul class="chamber-list">
                <li *ngFor="let cap of door.capabilities">{{ cap }}</li>
              </ul>
              <a
                class="pill-btn primary chamber-cta"
                [href]="door.ctaHref"
                [attr.target]="door.external ? '_blank' : null"
                [attr.rel]="door.external ? 'noopener noreferrer' : null"
              >
                {{ door.ctaLabel }}
                <span *ngIf="door.external" aria-hidden="true">↗</span>
              </a>
            </div>

            <!-- 3D Perspective Hinged Vault Door -->
            <div class="door-leaf" aria-hidden="true">
              <div class="door-grid-lines"></div>
              <div class="door-top">
                <span class="door-code mono">{{ door.code }}</span>
                <span class="door-led"></span>
              </div>
              <div class="door-emblem">
                <div class="lock-ring">
                  <div class="lock-core"></div>
                </div>
              </div>
              <div class="door-bottom">
                <h3 class="door-title">{{ door.title }}</h3>
                <p class="door-subtitle">{{ door.subtitle }}</p>
                <span class="door-hint mono">HOVER TO UNLOCK →</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .doors-section {
        position: relative;
        z-index: 15;
        padding: 6rem 0 4.5rem;
        background: linear-gradient(180deg, rgba(15, 23, 42, 0.96) 0%, #070d1c 100%);
        border-top: 1px solid rgba(148, 163, 184, 0.14);
      }

      .section-head {
        margin-bottom: 2.75rem;
        max-width: 660px;
      }

      .eyebrow {
        display: inline-block;
        font-size: 0.72rem;
        letter-spacing: 0.14em;
        color: #00f0ff;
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

      .doors-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 1.35rem;
      }

      .door-frame {
        position: relative;
        height: 360px;
        perspective: 1200px;
        border-radius: 16px;
        outline: none;
      }

      .door-chamber {
        position: absolute;
        inset: 0;
        border-radius: 16px;
        padding: 1.45rem;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        background: linear-gradient(160deg, rgba(15, 23, 42, 0.95), rgba(5, 8, 17, 0.98));
        border: 1px solid color-mix(in srgb, var(--door-accent) 45%, transparent);
        box-shadow: inset 0 0 36px color-mix(in srgb, var(--door-accent) 16%, transparent);
      }

      .chamber-code {
        font-size: 0.68rem;
        letter-spacing: 0.12em;
        color: var(--door-accent);
      }

      .chamber-title {
        font-size: 1.15rem;
        margin: 0.4rem 0 0.75rem;
        color: #f8fafc;
      }

      .chamber-list {
        list-style: none;
        padding: 0;
        margin: 0 0 auto;
        display: grid;
        gap: 0.5rem;
        font-size: 0.84rem;
        color: #cbd5e1;
      }

      .chamber-list li {
        padding-left: 0.9rem;
        position: relative;
      }

      .chamber-list li::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0.52em;
        width: 5px;
        height: 5px;
        border-radius: 50%;
        background: var(--door-accent);
      }

      .chamber-cta {
        align-self: flex-start;
        margin-top: 1rem;
        font-size: 0.8rem;
      }

      /* Hinged 3D Door Leaf */
      .door-leaf {
        position: absolute;
        inset: 0;
        border-radius: 16px;
        padding: 1.45rem;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        background: linear-gradient(150deg, #0f172a 0%, #091020 60%, #060a14 100%);
        border: 1px solid color-mix(in srgb, var(--door-accent) 36%, rgba(148, 163, 184, 0.16));
        box-shadow: 0 22px 45px rgba(0, 0, 0, 0.55),
          inset 0 1px 0 rgba(255, 255, 255, 0.08);
        transform-origin: left center;
        transform: rotateY(0deg);
        backface-visibility: hidden;
        transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease;
        overflow: hidden;
      }

      .door-frame:hover .door-leaf,
      .door-frame:focus-within .door-leaf {
        transform: rotateY(-102deg);
        opacity: 0.18;
        pointer-events: none;
      }

      .door-grid-lines {
        position: absolute;
        inset: 0;
        background-image: linear-gradient(rgba(148, 163, 184, 0.06) 1px, transparent 1px),
          linear-gradient(90deg, rgba(148, 163, 184, 0.06) 1px, transparent 1px);
        background-size: 24px 24px;
        pointer-events: none;
      }

      .door-top,
      .door-bottom,
      .door-emblem {
        position: relative;
        z-index: 1;
      }

      .door-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .door-code {
        font-size: 0.72rem;
        letter-spacing: 0.14em;
        color: var(--door-accent);
      }

      .door-led {
        width: 9px;
        height: 9px;
        border-radius: 50%;
        background: var(--door-accent);
        box-shadow: 0 0 12px var(--door-accent);
      }

      .door-emblem {
        display: flex;
        justify-content: center;
        align-items: center;
        margin: 0.5rem 0;
      }

      .lock-ring {
        width: 72px;
        height: 72px;
        border-radius: 50%;
        border: 2px dashed color-mix(in srgb, var(--door-accent) 70%, transparent);
        display: grid;
        place-items: center;
        box-shadow: 0 0 24px color-mix(in srgb, var(--door-accent) 18%, transparent);
      }

      .lock-core {
        width: 24px;
        height: 24px;
        border-radius: 6px;
        transform: rotate(45deg);
        background: color-mix(in srgb, var(--door-accent) 28%, transparent);
        border: 1.5px solid var(--door-accent);
      }

      .door-title {
        font-size: 1.18rem;
        margin: 0 0 0.45rem;
        color: #f8fafc;
      }

      .door-subtitle {
        font-size: 0.84rem;
        color: #94a3b8;
        margin: 0 0 0.9rem;
        line-height: 1.5;
      }

      .door-hint {
        font-size: 0.68rem;
        letter-spacing: 0.12em;
        color: var(--door-accent);
      }

      @media (max-width: 1120px) {
        .doors-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }

      @media (max-width: 640px) {
        .doors-grid {
          grid-template-columns: 1fr;
        }
        .door-frame {
          height: auto;
          min-height: 280px;
        }
        /* Keep doors open & readable by default on touch phones */
        .door-leaf {
          display: none;
        }
      }
    `,
  ],
})
export class DoorsComponent {
  readonly doors: VaultDoor[] = VAULT_DOORS;
}
