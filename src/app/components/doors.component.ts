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
          <h2 id="doors-heading" class="section-title">Choose Your Floor</h2>
          <p class="section-sub">
            Hover or focus any elevator bay to open its doors.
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
                <span class="overlay-hint mono">Hover to open</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .lift-section { position: relative; z-index: 31; padding: 6rem 0; background: var(--card); border-block: 2px solid var(--ink); }
      .section-head { margin-bottom: 2.5rem; max-width: 640px; }
      .section-title { font-size: clamp(2rem, 4vw, 3.2rem); line-height: 1.05; margin: 0 0 0.6rem; }
      .section-sub { margin: 0; color: var(--ink-soft); font-size: 1.1rem; }
      .lift-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1.25rem; }
      .lift-bay { display: flex; flex-direction: column; }
      .floor-display { display: flex; align-items: center; justify-content: center; gap: 0.6rem; padding: 0.4rem; background: var(--ink); color: #fff; font-family: var(--font-display); border-radius: 4px 4px 0 0; }
      .display-arrow { font-size: 0.7rem; }
      .display-dot { width: 9px; height: 9px; border-radius: 50%; background: var(--bay-accent); box-shadow: 0 0 0 2px #fff; }
      .door-shaft { position: relative; height: 370px; overflow: hidden; border: 2px solid var(--ink); border-top: 0; background: var(--card); }
      .shaft-interior { position: absolute; inset: 0; padding: 1.2rem; display: flex; flex-direction: column; border-bottom: 8px solid var(--bay-accent); overflow-y: auto; }
      .interior-title { font-size: 1.1rem; line-height: 1.2; margin: 0 0 0.75rem; }
      .interior-list { list-style: none; padding: 0; margin: 0 0 auto; font-size: 0.92rem; line-height: 1.4; }
      .interior-list li { padding: 0.4rem 0; border-top: 1px solid var(--line); }
      .interior-cta { align-self: flex-start; margin-top: 0.9rem; }
      .lift-door { position: absolute; top: 0; bottom: 0; width: 50%; z-index: 2; background: linear-gradient(100deg, #cfd7df, #eef1f4 45%, #c5ced8); transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1); }
      .door-left { left: 0; border-right: 1px solid var(--ink); }
      .door-right { right: 0; border-left: 1px solid var(--ink); }
      .brushed-seam { position: absolute; inset: 14px 10px; border: 1px solid #aab5c2; }
      .door-overlay { position: absolute; inset: 0; z-index: 3; padding: 1.2rem; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; gap: 0.6rem; pointer-events: none; transition: opacity 0.25s ease; }
      .overlay-title { font-family: var(--font-display); font-size: 1.2rem; line-height: 1.15; background: var(--card); border: 2px solid var(--ink); padding: 0.7rem 0.8rem; }
      .overlay-sub { font-size: 0.92rem; font-weight: 600; line-height: 1.4; }
      .overlay-hint { font-size: 0.85rem; font-weight: 700; color: var(--bay-accent); }
      .lift-bay:hover .door-left, .lift-bay:focus-within .door-left { transform: translateX(-102%); }
      .lift-bay:hover .door-right, .lift-bay:focus-within .door-right { transform: translateX(102%); }
      .lift-bay:hover .door-overlay, .lift-bay:focus-within .door-overlay { opacity: 0; }
      @media (max-width: 1120px) { .lift-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
      @media (hover: none), (max-width: 640px) {
        .door-shaft { height: auto; min-height: 260px; }
        .shaft-interior { position: static; min-height: 260px; }
        .lift-door, .door-overlay { display: none; }
      }
      @media (max-width: 640px) { .lift-grid { grid-template-columns: 1fr; } }
    `,
  ],
})
export class DoorsComponent {
  readonly doors: VaultDoor[] = VAULT_DOORS;
}
