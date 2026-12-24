import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { DoorsComponent } from './components/doors.component';
import { LabSceneComponent } from './components/lab-scene.component';
import { SITE_CONTACT } from './data/portfolio.data';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, LabSceneComponent, DoorsComponent],
  template: `
    <!-- Minimal Floating Navigation -->
    <header class="top-nav">
      <div class="nav-inner">
        <a class="brand" href="#hero">
          <span class="brand-mark mono">&lt;/&gt;</span>
          <span>{{ contact.name }}</span>
          <span class="dot">.</span>
        </a>
        <nav class="nav-links" aria-label="Primary navigation">
          <a href="#zone-vault">Lab</a>
          <a href="#vault-doors">Doors</a>
          <a href="#rooftop-hoarding-0">Projects</a>
          <a href="security/index.html">VAPT</a>
          <a class="nav-cta mono" [href]="'mailto:' + contact.email + '?subject=Portfolio%20Inquiry'">
            Contact
          </a>
        </nav>
      </div>
    </header>

    <main>
      <app-lab-scene></app-lab-scene>
      <app-doors></app-doors>
    </main>

    <!-- Contact Footer -->
    <footer class="site-footer">
      <div class="container-wide footer-inner">
        <div>
          <h2 class="footer-heading">Ready to build &amp; secure your next system.</h2>
          <p class="footer-copy">
            Direct email:
            <a [href]="'mailto:' + contact.email">{{ contact.email }}</a>
            <button type="button" class="copy-btn mono" (click)="copyEmail()">
              {{ copied ? 'Copied ✓' : 'Copy' }}
            </button>
          </p>
        </div>
        <div class="footer-links">
          <a class="pill-btn" [href]="contact.github" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
          <a class="pill-btn" [href]="contact.linkedin" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
          <a class="pill-btn" [href]="contact.hackerone" target="_blank" rel="noopener noreferrer">HackerOne ↗</a>
          <a class="pill-btn" href="about/index.html">About</a>
          <a class="pill-btn" href="contact/index.html">Contact Page</a>
        </div>
      </div>
    </footer>
  `,
  styles: [
    `
      .top-nav { position: fixed; inset: 0 0 auto; z-index: 50; background: var(--card); border-bottom: 2px solid var(--ink); }
      .nav-inner { width: min(1240px, 100% - 2rem); margin: 0 auto; min-height: 60px; display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
      .brand { display: inline-flex; align-items: center; gap: 0.5rem; font-family: var(--font-display); font-size: 1rem; white-space: nowrap; }
      .brand-mark { color: var(--blue); }
      .dot { display: none; }
      .nav-links { display: flex; align-items: center; gap: 1.5rem; font-weight: 600; }
      .nav-links a:not(.nav-cta):hover { text-decoration: underline 2px; text-underline-offset: 6px; }
      .nav-cta { padding: 0.35rem 1rem; border-radius: 4px; background: var(--blue); color: #fff; }
      .nav-cta:hover { background: var(--ink); }
      .site-footer { position: relative; z-index: 31; background: var(--ink); color: #fff; padding: 4rem 0; }
      .footer-inner { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 2rem; }
      .footer-heading { font-size: clamp(1.7rem, 3.4vw, 2.6rem); line-height: 1.1; max-width: 18ch; margin: 0 0 1rem; }
      .footer-copy { margin: 0; color: #c9d3e6; display: flex; flex-wrap: wrap; align-items: center; gap: 0.6rem; }
      .footer-copy a { color: #fff; text-decoration: underline; text-underline-offset: 4px; }
      .copy-btn { font-size: 0.85rem; font-weight: 700; padding: 0.2rem 0.7rem; border: 1px solid #c9d3e6; border-radius: 4px; background: transparent; color: #fff; cursor: pointer; }
      .footer-links { display: flex; flex-wrap: wrap; gap: 0.6rem; }
      .site-footer :focus-visible { outline-color: #fff; }
      @media (max-width: 767px) { .nav-links a:not(.nav-cta) { display: none; } }
    `,
  ],
})
export class AppComponent {
  readonly contact = SITE_CONTACT;
  copied = false;

  copyEmail(): void {
    navigator.clipboard?.writeText(this.contact.email).then(() => {
      this.copied = true;
      setTimeout(() => (this.copied = false), 2200);
    });
  }
}
