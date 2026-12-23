import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { DoorsComponent } from './components/doors.component';
import { LabSceneComponent } from './components/lab-scene.component';
import { ProjectsGridComponent } from './components/projects-grid.component';
import { SITE_CONTACT } from './data/portfolio.data';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, LabSceneComponent, DoorsComponent, ProjectsGridComponent],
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
          <a href="#projects">Projects</a>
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
      <app-projects-grid></app-projects-grid>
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
      .top-nav {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        z-index: 50;
        padding: 0.85rem 1.25rem;
        pointer-events: none;
      }

      .nav-inner {
        width: min(1240px, 100%);
        margin: 0 auto;
        padding: 0.65rem 1.15rem;
        border-radius: 999px;
        background: rgba(5, 8, 17, 0.72);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        border: 1px solid rgba(148, 163, 184, 0.16);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        pointer-events: auto;
      }

      .brand {
        display: inline-flex;
        align-items: center;
        gap: 0.45rem;
        font-weight: 700;
        font-size: 0.96rem;
        color: #f8fafc;
        white-space: nowrap;
      }

      .brand-mark {
        color: #00f0ff;
        font-size: 0.82rem;
      }

      .dot {
        color: #10b981;
      }

      .nav-links {
        display: flex;
        align-items: center;
        gap: 1.15rem;
        font-size: 0.84rem;
        color: #cbd5e1;
      }

      .nav-links a:hover {
        color: #00f0ff;
      }

      .nav-cta {
        padding: 0.38rem 0.85rem;
        border-radius: 999px;
        border: 1px solid rgba(0, 240, 255, 0.48);
        color: #00f0ff;
        font-size: 0.75rem;
        letter-spacing: 0.04em;
        transition: background 0.2s ease, box-shadow 0.2s ease;
      }

      .nav-cta:hover {
        background: rgba(0, 240, 255, 0.16);
        box-shadow: 0 0 16px rgba(0, 240, 255, 0.22);
      }

      .site-footer {
        position: relative;
        z-index: 15;
        background: #050811;
        border-top: 1px solid rgba(148, 163, 184, 0.14);
        padding: 3rem 0 3.5rem;
      }

      .footer-inner {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 1.5rem;
      }

      .footer-heading {
        font-size: clamp(1.2rem, 2vw, 1.55rem);
        margin: 0 0 0.4rem;
        color: #f8fafc;
      }

      .footer-copy {
        margin: 0;
        color: #94a3b8;
        font-size: 0.92rem;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.6rem;
      }

      .footer-copy a {
        color: #00f0ff;
      }

      .copy-btn {
        font-size: 0.7rem;
        padding: 0.2rem 0.55rem;
        border-radius: 6px;
        border: 1px solid rgba(148, 163, 184, 0.3);
        background: rgba(15, 23, 42, 0.8);
        color: #e2e8f0;
        cursor: pointer;
      }

      .copy-btn:hover {
        border-color: #10b981;
        color: #6ee7b7;
      }

      .footer-links {
        display: flex;
        flex-wrap: wrap;
        gap: 0.6rem;
      }

      @media (max-width: 767px) {
        .nav-links a:not(.nav-cta) {
          display: none;
        }
      }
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
