import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FindingsComponent } from './components/findings.component';
import { LockStoryComponent } from './components/lock-story.component';
import { WorkComponent } from './components/work.component';
import { SITE_CONTACT } from './data/portfolio.data';

@Component({
  selector: 'app-root',
  imports: [LockStoryComponent, WorkComponent, FindingsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="skip" href="#work">Skip to projects</a>
    <header class="bar" [class.open]="menuOpen()">
      <a class="name" href="#top" (click)="menuOpen.set(false)">{{ contact.name }}</a>
      <button type="button" class="menu" [attr.aria-expanded]="menuOpen()" aria-controls="nav" (click)="menuOpen.set(!menuOpen())">
        {{ menuOpen() ? 'Close' : 'Menu' }}
      </button>
      <nav id="nav" aria-label="Main">
        <a href="security/index.html">Security</a>
        <a href="qa/index.html">QA</a>
        <a href="angular/index.html">Angular</a>
        <a href="projects/index.html">Projects</a>
        <a href="about/index.html">About</a>
        <a href="contact/index.html">Contact</a>
      </nav>
    </header>

    <main>
      <app-lock-story />
      <app-work />
      <app-findings />
    </main>

    <footer id="contact">
      <h2>What should I try to open first?</h2>
      <p class="lead">Tell me about the app, the API or the bug. I work with teams anywhere, remotely.</p>
      <p class="mail">
        <a [href]="'mailto:' + contact.email + '?subject=Portfolio%20Inquiry'">{{ contact.email }}</a>
      </p>
      <div class="foot">
        <button type="button" class="btn" (click)="copyEmail()">{{ copied() ? 'Email copied' : 'Copy email' }}</button>
        <a [href]="contact.github" target="_blank" rel="noopener noreferrer">GitHub</a>
        <a [href]="contact.linkedin" target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a [href]="contact.hackerone" target="_blank" rel="noopener noreferrer">HackerOne</a>
        <a href="about/index.html">About me</a>
      </div>
    </footer>
  `,
  styles: `
    .skip { position: fixed; left: 1rem; top: -5rem; z-index: 60; background: var(--ink); color: #fff; padding: 0.7rem 1.1rem; }
    .skip:focus { top: 1rem; }
    /* Two dark tabs, so the menu stays readable over the lock and every ground colour. */
    .bar { position: fixed; inset: 0.9rem var(--gutter) auto; z-index: 50; display: flex; align-items: center; justify-content: space-between; color: #fff; pointer-events: none; }
    .name, nav, .menu { pointer-events: auto; background: var(--ink); border-radius: 99px; min-height: 2.8rem; }
    .name { display: inline-flex; align-items: center; margin-left: -1.2rem; padding: 0 1.2rem; font-family: var(--display); font-weight: 800; font-size: 1.05rem; text-decoration: none; }
    nav { display: flex; align-items: center; gap: 1.6rem; margin-right: -1.4rem; padding: 0 1.4rem; }
    nav a { font-weight: 600; text-decoration: none; padding: 0.4rem 0; }
    nav a:hover { text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: 7px; }
    .menu { display: none; border: 0; font-weight: 700; padding: 0 1.2rem; cursor: pointer; }

    footer { background: #ffd566; padding: 9rem var(--gutter) 3rem; min-height: 92vh; display: flex; flex-direction: column; }
    h2 { font-size: clamp(2.7rem, 7.6vw, 8rem); line-height: 0.93; font-stretch: 112%; margin: 0 0 1.8rem; max-width: 12em; }
    .lead { font-size: clamp(1.1rem, 1.45vw, 1.35rem); margin: 0; max-width: 32rem; }
    .mail { margin: auto 0 1.6rem; padding-top: 4rem; font-family: var(--display); font-weight: 700; font-size: clamp(1.18rem, 4.3vw, 4.6rem); font-stretch: 78%; letter-spacing: -0.01em; }
    .mail a { text-decoration-thickness: 0.06em; text-underline-offset: 0.18em; transition: font-stretch 0.35s ease; }
    .mail a:hover { font-stretch: 100%; }
    .foot { display: flex; flex-wrap: wrap; gap: 0.8rem 1.8rem; align-items: center; font-weight: 700; }
    .foot a { text-decoration-thickness: 2px; text-underline-offset: 5px; }
    .foot button { min-width: 9.5rem; justify-content: center; }

    @media (max-width: 860px) {
      .menu { display: block; margin-right: -0.4rem; }
      .name { margin-left: -0.4rem; }
      nav { display: none; position: absolute; inset: calc(100% + 0.5rem) -0.4rem auto; margin: 0; flex-direction: column; align-items: flex-start; gap: 0; padding: 1rem 1.4rem 1.4rem; border-radius: 1.6rem; }
      nav a { font-family: var(--display); font-size: 1.7rem; padding: 0.55rem 0; }
      .bar.open nav { display: flex; }
    }
  `,
})
export class AppComponent {
  readonly contact = SITE_CONTACT;
  readonly copied = signal(false);
  readonly menuOpen = signal(false);

  copyEmail(): void {
    navigator.clipboard?.writeText(this.contact.email).then(() => {
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2200);
    });
  }
}
