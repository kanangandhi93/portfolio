import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  ViewChild,
  inject,
} from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { BENTO_PROJECTS, BentoProject, SITE_CONTACT, ZONES, ZoneCard } from '../data/portfolio.data';

interface SharedOfficeKit {
  chairBaseGeo: THREE.CylinderGeometry;
  chairStemGeo: THREE.CylinderGeometry;
  chairSeatGeo: THREE.BoxGeometry;
  chairBackGeo: THREE.BoxGeometry;
  torsoGeo: THREE.BoxGeometry;
  headGeo: THREE.BoxGeometry;
  armGeo: THREE.BoxGeometry;
  monitorGeo: THREE.BoxGeometry;
  potGeo: THREE.CylinderGeometry;
  foliageGeo: THREE.IcosahedronGeometry;
  ledDotGeo: THREE.BoxGeometry;

  concreteMat: THREE.MeshLambertMaterial;
  wallMat: THREE.MeshLambertMaterial;
  deskMat: THREE.MeshLambertMaterial;
  chairMat: THREE.MeshLambertMaterial;
  devShirtMat: THREE.MeshLambertMaterial;
  skinMat: THREE.MeshLambertMaterial;
  glassRailMat: THREE.MeshBasicMaterial;
  partitionGlassMat: THREE.MeshBasicMaterial;
  ceilingLedMat: THREE.MeshBasicMaterial;
  potMat: THREE.MeshLambertMaterial;
  plantMat: THREE.MeshLambertMaterial;
}

interface RooftopHoarding {
  project: BentoProject;
  faceMat: THREE.MeshBasicMaterial;
  edgeMat: THREE.LineBasicMaterial;
  boardPos: THREE.Vector3;
  camPos: THREE.Vector3;
}

@Component({
  selector: 'app-lab-scene',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section
      #scrollContainer
      class="scene-track"
      [class.mobile-mode]="isMobile"
      aria-label="Interactive 3D 4-Floor Corporate HQ Tower with Rooftop Terrace Hoardings"
    >
      <!-- Desktop WebGL Canvas -->
      <div *ngIf="!isMobile" class="canvas-stage" aria-hidden="true">
        <canvas #webglCanvas class="webgl-canvas"></canvas>
        <div class="vignette-overlay"></div>
      </div>

      <!-- Mobile <768px Lightweight CSS Fallback (Zero WebGL) -->
      <div *ngIf="isMobile" class="mobile-fallback-bg" aria-hidden="true">
        <div class="fallback-grid"></div>
        <div class="fallback-glow glow-emerald"></div>
        <div class="fallback-glow glow-cyan"></div>
        <div class="fallback-glow glow-amber"></div>
      </div>

      <!-- Minimal Right-Edge Vertical Floor HUD -->
      <aside class="floor-hud" *ngIf="!isMobile" aria-label="Floor navigation">
        <div class="hud-track">
          <div class="hud-fill" [style.height.%]="scrollProgress * 100"></div>
        </div>
        <button
          *ngFor="let zone of zones.slice(0, 4); let i = index"
          type="button"
          class="hud-dot-btn"
          [class.active]="activeHudIndex === i"
          [style.--dot-color]="zone.accent"
          (click)="scrollToZone(zone.id)"
          [attr.aria-label]="'Jump to ' + zone.index + ' ' + zone.hudLabel"
        >
          <span class="hud-label mono">{{ zone.index }} {{ zone.hudLabel }}</span>
          <span class="hud-dot"></span>
        </button>
        <button
          type="button"
          class="hud-dot-btn"
          [class.active]="activeHudIndex === 4"
          style="--dot-color: #00f0ff"
          (click)="scrollToZone('rooftop-hoarding-0')"
          aria-label="Jump to Rooftop Terrace Hoardings"
        >
          <span class="hud-label mono">ROOF BUILDS</span>
          <span class="hud-dot"></span>
        </button>
        <button
          type="button"
          class="hud-dot-btn"
          [class.active]="activeHudIndex === 5"
          style="--dot-color: #10b981"
          (click)="scrollToZone('zone-finale')"
          aria-label="Jump to Security Lock Finale"
        >
          <span class="hud-label mono">LOCK Secured</span>
          <span class="hud-dot"></span>
        </button>
      </aside>

      <!-- Hero (Skyline View) -->
      <div id="hero" class="story-step hero-step">
        <div class="hero-content">
          <div class="status-badge mono">
            <span class="live-dot"></span>
            {{ contact.availability }}
          </div>
          <h1 class="hero-title">{{ contact.headline }}</h1>
          <p class="hero-subtitle">
            <strong>{{ contact.name }}</strong>
            <span class="sep">|</span>
            {{ contact.role }}
          </p>
          <div class="hero-actions">
            <a class="pill-btn primary" href="#zone-vault" (click)="onAnchorJump($event, 'zone-vault')">
              Enter Floor 04 ↓
            </a>
            <a class="pill-btn" href="#rooftop-hoarding-0" (click)="onAnchorJump($event, 'rooftop-hoarding-0')">
              Rooftop Builds
            </a>
            <a class="pill-btn" [href]="contact.pdfReport" [attr.download]="contact.pdfReport">
              Audit Report (PDF)
            </a>
          </div>
        </div>
        <div class="scroll-cue mono" *ngIf="!isMobile">
          <span>FLOORS 04 → 01 → ROOFTOP HOARDINGS → LOCK</span>
          <span class="cue-line"></span>
        </div>
      </div>

      <!-- Floors 04 -> 01 -->
      <div
        *ngFor="let zone of zones.slice(0, 4); let i = index"
        [id]="zone.id"
        class="story-step zone-step"
        [class.align-right]="i % 2 === 1"
      >
        <article class="glass-panel zone-card" [style.--accent]="zone.accent">
          <div class="zone-header">
            <span class="zone-index mono">{{ zone.index }}</span>
            <span class="zone-eyebrow mono">{{ zone.eyebrow }}</span>
          </div>
          <h2 class="zone-title">{{ zone.title }}</h2>
          <p class="zone-desc">{{ zone.subtitle }}</p>
          <ul class="zone-list">
            <li *ngFor="let item of zone.highlights">
              <span class="bullet" aria-hidden="true"></span>
              <span>{{ item }}</span>
            </li>
          </ul>
          <div class="zone-links">
            <a
              *ngFor="let link of zone.links"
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
        </article>
      </div>

      <!-- Rooftop Terrace Hoardings Phase (One-by-One Zoom on Desktop / Vertical Cards on Mobile) -->
      <div
        class="story-step hoarding-step"
        *ngFor="let proj of projects; let i = index"
        [attr.id]="'rooftop-hoarding-' + i"
      >
        <article
          class="glass-panel hoarding-overlay-card"
          [class.is-active]="activeHoardingIndex === i || isMobile"
          [style.--accent]="proj.accent"
        >
          <div class="zone-header">
            <span class="zone-index mono">0{{ i + 1 }}</span>
            <span class="zone-eyebrow mono">ROOFTOP HOARDING // {{ proj.badge }}</span>
          </div>
          <h2 class="zone-title">{{ proj.title }}</h2>
          <p class="zone-desc">{{ proj.description }}</p>
          <div class="tag-row">
            <span *ngFor="let tag of proj.tags" class="tag mono">{{ tag }}</span>
          </div>
          <div class="zone-links">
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
        </article>
      </div>

      <!-- Finale Security Lock Step -->
      <div id="zone-finale" class="story-step zone-step finale-step">
        <article class="glass-panel zone-card" style="--accent: #10b981">
          <div class="zone-header">
            <span class="zone-index mono">{{ finaleZone.index }}</span>
            <span class="zone-eyebrow mono">{{ finaleZone.eyebrow }}</span>
          </div>
          <h2 class="zone-title">{{ finaleZone.title }}</h2>
          <p class="zone-desc">{{ finaleZone.subtitle }}</p>
          <ul class="zone-list">
            <li *ngFor="let item of finaleZone.highlights">
              <span class="bullet" aria-hidden="true"></span>
              <span>{{ item }}</span>
            </li>
          </ul>
          <div class="zone-links">
            <a
              *ngFor="let link of finaleZone.links"
              class="pill-btn"
              [class.primary]="link.primary"
              [href]="link.href"
              [attr.target]="link.external ? '_blank' : null"
              [attr.rel]="link.external ? 'noopener noreferrer' : null"
            >
              {{ link.label }}
              <span *ngIf="link.external" aria-hidden="true">↗</span>
            </a>
          </div>
        </article>
      </div>
    </section>
  `,
  styles: [
    `
      .scene-track {
        position: relative;
        width: 100%;
        background: #050811;
      }

      .canvas-stage {
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100vh;
        min-height: 100vh;
        z-index: 0;
        pointer-events: none;
      }

      .webgl-canvas {
        display: block;
        width: 100%;
        height: 100%;
      }

      .vignette-overlay {
        position: absolute;
        inset: 0;
        background: radial-gradient(circle at center, transparent 54%, rgba(5, 8, 17, 0.56) 100%);
      }

      .mobile-fallback-bg {
        position: fixed;
        inset: 0;
        z-index: 0;
        pointer-events: none;
        background: linear-gradient(180deg, #050811 0%, #091225 60%, #0f1b32 100%);
        overflow: hidden;
      }

      .fallback-grid {
        position: absolute;
        inset: 0;
        background-image: linear-gradient(rgba(16, 185, 129, 0.06) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0, 240, 255, 0.06) 1px, transparent 1px);
        background-size: 38px 38px;
      }

      .fallback-glow {
        position: absolute;
        border-radius: 50%;
        filter: blur(68px);
        opacity: 0.24;
      }

      .glow-emerald {
        width: 220px;
        height: 220px;
        background: #10b981;
        top: 10%;
        left: -60px;
      }

      .glow-cyan {
        width: 220px;
        height: 220px;
        background: #00f0ff;
        top: 46%;
        right: -60px;
      }

      .glow-amber {
        width: 220px;
        height: 220px;
        background: #f59e0b;
        bottom: 6%;
        left: 20%;
      }

      /* Right-edge Floor HUD */
      .floor-hud {
        position: fixed;
        right: 1.4rem;
        top: 50%;
        transform: translateY(-50%);
        z-index: 30;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 1.05rem;
        padding: 0.75rem 0;
      }

      .hud-track {
        position: absolute;
        right: 5px;
        top: 16px;
        bottom: 16px;
        width: 2px;
        background: rgba(148, 163, 184, 0.2);
        border-radius: 999px;
        overflow: hidden;
      }

      .hud-fill {
        width: 100%;
        background: linear-gradient(180deg, #10b981, #00f0ff, #3b82f6, #f59e0b, #00f0ff, #10b981);
        transition: height 0.12s linear;
      }

      .hud-dot-btn {
        position: relative;
        display: flex;
        align-items: center;
        gap: 0.55rem;
        background: transparent;
        border: none;
        padding: 0;
        cursor: pointer;
        color: rgba(148, 163, 184, 0.65);
      }

      .hud-dot-btn.active {
        color: #f8fafc;
      }

      .hud-label {
        font-size: 0.65rem;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        opacity: 0;
        transform: translateX(5px);
        transition: opacity 0.2s ease, transform 0.2s ease;
        text-shadow: 0 2px 8px rgba(0, 0, 0, 0.85);
      }

      .hud-dot-btn:hover .hud-label,
      .hud-dot-btn.active .hud-label {
        opacity: 1;
        transform: translateX(0);
      }

      .hud-dot {
        width: 12px;
        height: 12px;
        border-radius: 50%;
        border: 2px solid rgba(148, 163, 184, 0.5);
        background: #050811;
        transition: transform 0.2s ease, border-color 0.2s ease, background 0.2s ease;
      }

      .hud-dot-btn.active .hud-dot {
        border-color: var(--dot-color);
        background: var(--dot-color);
        transform: scale(1.25);
        box-shadow: 0 0 12px var(--dot-color);
      }

      /* Story Steps */
      .story-step {
        position: relative;
        z-index: 10;
        min-height: 100vh;
        width: min(1240px, 100% - 2.5rem);
        margin: 0 auto;
        display: flex;
        align-items: center;
        padding: 5.5rem 0;
      }

      .hero-step {
        flex-direction: column;
        justify-content: center;
        align-items: flex-start;
        padding-top: 6rem;
      }

      .hero-content {
        max-width: 680px;
      }

      .status-badge {
        display: inline-flex;
        align-items: center;
        gap: 0.55rem;
        padding: 0.38rem 0.85rem;
        border-radius: 999px;
        background: rgba(16, 185, 129, 0.14);
        border: 1px solid rgba(16, 185, 129, 0.42);
        color: #6ee7b7;
        font-size: 0.72rem;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        margin-bottom: 1.2rem;
      }

      .live-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #10b981;
      }

      .hero-title {
        font-size: clamp(2.35rem, 5.2vw, 4.3rem);
        line-height: 1.06;
        letter-spacing: -0.03em;
        margin: 0 0 1rem;
        background: linear-gradient(135deg, #f8fafc 0%, #bae6fd 55%, #00f0ff 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
      }

      .hero-subtitle {
        font-size: clamp(1rem, 1.6vw, 1.18rem);
        color: #cbd5e1;
        margin: 0 0 1.7rem;
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        align-items: center;
      }

      .sep {
        color: #00f0ff;
      }

      .hero-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem;
      }

      .scroll-cue {
        position: absolute;
        bottom: 2rem;
        left: 0;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        font-size: 0.68rem;
        letter-spacing: 0.14em;
        color: rgba(148, 163, 184, 0.85);
      }

      .cue-line {
        width: 44px;
        height: 1px;
        background: linear-gradient(90deg, #10b981, transparent);
      }

      .zone-step {
        justify-content: flex-start;
      }

      .zone-step.align-right {
        justify-content: flex-end;
      }

      .hoarding-step {
        justify-content: center;
        align-items: flex-end;
        padding-bottom: 4rem;
        min-height: 88vh;
      }

      .zone-step.finale-step {
        justify-content: center;
        min-height: 92vh;
      }

      .zone-card,
      .hoarding-overlay-card {
        width: min(440px, 100%);
        padding: 1.55rem 1.65rem;
        border-color: color-mix(in srgb, var(--accent) 42%, transparent);
        box-shadow: 0 18px 46px rgba(0, 0, 0, 0.56),
          0 0 26px color-mix(in srgb, var(--accent) 16%, transparent);
      }

      .hoarding-overlay-card {
        width: min(560px, 100%);
        opacity: 0.72;
        transform: translateY(10px);
        transition: opacity 0.35s ease, transform 0.35s ease, border-color 0.35s ease;
      }

      .hoarding-overlay-card.is-active {
        opacity: 1;
        transform: translateY(0);
        border-color: var(--accent);
      }

      .finale-step .zone-card {
        width: min(620px, 100%);
        text-align: center;
        border-color: rgba(16, 185, 129, 0.56);
      }

      .finale-step .zone-header,
      .finale-step .zone-links {
        justify-content: center;
      }

      .finale-step .zone-list {
        text-align: left;
        display: inline-block;
      }

      .zone-header {
        display: flex;
        align-items: center;
        gap: 0.65rem;
        margin-bottom: 0.55rem;
      }

      .zone-index {
        font-size: 0.72rem;
        font-weight: 700;
        color: #050811;
        background: var(--accent);
        padding: 0.14rem 0.48rem;
        border-radius: 6px;
      }

      .zone-eyebrow {
        font-size: 0.66rem;
        letter-spacing: 0.1em;
        color: var(--accent);
      }

      .zone-title {
        font-size: clamp(1.32rem, 2.2vw, 1.72rem);
        line-height: 1.18;
        margin: 0 0 0.55rem;
        color: #f8fafc;
      }

      .zone-desc {
        margin: 0 0 0.9rem;
        color: #cbd5e1;
        font-size: 0.89rem;
      }

      .zone-list {
        list-style: none;
        padding: 0;
        margin: 0 0 1.2rem;
        display: grid;
        gap: 0.46rem;
      }

      .zone-list li {
        display: flex;
        align-items: flex-start;
        gap: 0.55rem;
        font-size: 0.84rem;
        color: #e2e8f0;
      }

      .bullet {
        flex-shrink: 0;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: var(--accent);
        margin-top: 0.48rem;
      }

      .tag-row {
        display: flex;
        flex-wrap: wrap;
        gap: 0.38rem;
        margin-bottom: 1.05rem;
      }

      .tag {
        font-size: 0.66rem;
        padding: 0.18rem 0.52rem;
        border-radius: 5px;
        background: rgba(30, 41, 59, 0.78);
        border: 1px solid rgba(148, 163, 184, 0.16);
        color: #94a3b8;
      }

      .zone-links {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
      }

      .mobile-mode .story-step,
      .mobile-mode .hoarding-step {
        min-height: auto;
        padding: 1.6rem 0;
        width: min(100% - 1.5rem, 640px);
        align-items: stretch;
      }

      .mobile-mode .hero-step {
        padding-top: 5.5rem;
        padding-bottom: 1.5rem;
      }

      .mobile-mode .zone-step.align-right {
        justify-content: flex-start;
      }

      .mobile-mode .zone-card,
      .mobile-mode .hoarding-overlay-card {
        width: 100%;
        opacity: 1;
        transform: none;
      }

      @media (max-width: 1024px) {
        .floor-hud {
          right: 0.85rem;
        }
        .hud-label {
          display: none;
        }
      }
    `,
  ],
})
export class LabSceneComponent implements AfterViewInit, OnDestroy {
  @ViewChild('webglCanvas') private canvasRef?: ElementRef<HTMLCanvasElement>;
  @ViewChild('scrollContainer', { static: true }) private containerRef!: ElementRef<HTMLElement>;

  private readonly ngZone = inject(NgZone);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly contact = SITE_CONTACT;
  readonly zones: ZoneCard[] = ZONES;
  readonly finaleZone: ZoneCard = ZONES[ZONES.length - 1];
  readonly projects: BentoProject[] = BENTO_PROJECTS;

  isMobile = typeof window !== 'undefined' ? window.innerWidth < 768 : false;
  activeHudIndex = 0;
  activeHoardingIndex = -1;
  scrollProgress = 0;

  private renderer?: THREE.WebGLRenderer;
  private scene?: THREE.Scene;
  private camera?: THREE.PerspectiveCamera;
  private rafId: number | null = null;
  private clock = new THREE.Clock();

  private socLedMats: THREE.MeshBasicMaterial[] = [];
  private radarSweep?: THREE.Mesh;
  private hubRing?: THREE.Mesh;
  private lockLeft?: THREE.Group;
  private lockRight?: THREE.Group;
  private lockTrimMats: THREE.MeshBasicMaterial[] = [];
  private hoardings: RooftopHoarding[] = [];
  private canvasTextures: THREE.CanvasTexture[] = [];

  private readonly towerW = 9.0;
  private readonly towerD = 6.2;
  private readonly floorH = 3.5;
  private readonly slabThickness = 0.35;

  private readonly floorY = {
    f1: 0.2,
    f2: 3.7,
    f3: 7.2,
    f4: 10.7,
    roof: 14.2,
  };

  private readonly cameraRig = {
    x: 14.5,
    y: 13.8,
    z: 22.0,
    lx: 0,
    ly: 7.0,
    lz: 0,
    lockProgress: 0,
  };

  private timeline?: gsap.core.Timeline;
  private scrollTrigger?: ScrollTrigger;

  private readonly handleResize = (): void => {
    const mobileNow = window.innerWidth < 768;
    if (mobileNow !== this.isMobile) {
      this.ngZone.run(() => {
        this.isMobile = mobileNow;
        this.cdr.detectChanges();
        if (mobileNow) this.disposeScene();
        else this.initSceneOutsideAngular();
      });
      return;
    }

    if (!this.renderer || !this.camera) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.setSize(w, h, false);
  };

  ngAfterViewInit(): void {
    window.addEventListener('resize', this.handleResize, { passive: true });
    if (!this.isMobile) this.initSceneOutsideAngular();
  }

  onAnchorJump(event: Event, id: string): void {
    event.preventDefault();
    this.scrollToZone(id);
  }

  scrollToZone(id: string): void {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  private initSceneOutsideAngular(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;

    this.ngZone.runOutsideAngular(() => {
      gsap.registerPlugin(ScrollTrigger);
      this.buildScene(canvas);
      this.setupScrollChoreography();
      this.clock.start();
      this.animate();
    });
  }

  private createSharedKit(): SharedOfficeKit {
    return {
      chairBaseGeo: new THREE.CylinderGeometry(0.24, 0.28, 0.06, 6),
      chairStemGeo: new THREE.CylinderGeometry(0.04, 0.04, 0.34, 6),
      chairSeatGeo: new THREE.BoxGeometry(0.42, 0.07, 0.42),
      chairBackGeo: new THREE.BoxGeometry(0.4, 0.48, 0.07),
      torsoGeo: new THREE.BoxGeometry(0.36, 0.5, 0.22),
      headGeo: new THREE.BoxGeometry(0.2, 0.22, 0.2),
      armGeo: new THREE.BoxGeometry(0.1, 0.1, 0.38),
      monitorGeo: new THREE.BoxGeometry(0.48, 0.3, 0.04),
      potGeo: new THREE.CylinderGeometry(0.22, 0.17, 0.4, 8),
      foliageGeo: new THREE.IcosahedronGeometry(0.38, 0),
      ledDotGeo: new THREE.BoxGeometry(0.14, 0.08, 0.04),

      concreteMat: new THREE.MeshLambertMaterial({ color: 0x1e293b }),
      wallMat: new THREE.MeshLambertMaterial({ color: 0x0f172a }),
      deskMat: new THREE.MeshLambertMaterial({ color: 0x334155 }),
      chairMat: new THREE.MeshLambertMaterial({ color: 0x0f172a }),
      devShirtMat: new THREE.MeshLambertMaterial({ color: 0x475569 }),
      skinMat: new THREE.MeshLambertMaterial({ color: 0x94a3b8 }),
      glassRailMat: new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.15,
        side: THREE.DoubleSide,
      }),
      partitionGlassMat: new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.2,
        side: THREE.DoubleSide,
      }),
      ceilingLedMat: new THREE.MeshBasicMaterial({ color: 0xf8fafc }),
      potMat: new THREE.MeshLambertMaterial({ color: 0x475569 }),
      plantMat: new THREE.MeshLambertMaterial({ color: 0x15803d }),
    };
  }

  private buildScene(canvas: HTMLCanvasElement): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = window.devicePixelRatio || 1;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: dpr > 1.25,
      alpha: false,
      powerPreference: 'default',
    });
    renderer.setPixelRatio(Math.min(dpr, 1.5));
    renderer.setSize(w, h, false);
    renderer.shadowMap.enabled = false;
    this.renderer = renderer;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050811);
    scene.fog = new THREE.FogExp2(0x050811, 0.016);
    this.scene = scene;

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 500);
    camera.position.set(this.cameraRig.x, this.cameraRig.y, this.cameraRig.z);
    camera.lookAt(this.cameraRig.lx, this.cameraRig.ly, this.cameraRig.lz);
    this.camera = camera;

    scene.add(new THREE.AmbientLight(0xcbd5e1, 0.92));
    const keyLight = new THREE.DirectionalLight(0xf8fafc, 0.85);
    keyLight.position.set(14, 24, 18);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0x94a3b8, 0.45);
    fillLight.position.set(-14, 10, 12);
    scene.add(fillLight);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(130, 130),
      new THREE.MeshBasicMaterial({ color: 0x050914 })
    );
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);
    scene.add(new THREE.GridHelper(96, 30, 0x0e3446, 0x0b1526));

    this.buildCityBoxes(scene);

    const kit = this.createSharedKit();
    this.buildCorporateHqTower(scene, kit);
    this.buildSecurityLockHalves(scene);
  }

  private buildCityBoxes(scene: THREE.Scene): void {
    const count = 28;
    const instanced = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshLambertMaterial({ color: 0x0a1120 }),
      count
    );
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const radius = 16 + (i % 3) * 6.5;
      const w = 2.0 + (i % 4) * 0.6;
      const d = 2.0 + ((i + 1) % 4) * 0.55;
      const h = 4 + ((i * 5) % 15);
      dummy.position.set(Math.cos(angle) * radius, h / 2, Math.sin(angle) * radius);
      dummy.scale.set(w, h, d);
      dummy.updateMatrix();
      instanced.setMatrixAt(i, dummy.matrix);
    }
    instanced.instanceMatrix.needsUpdate = true;
    scene.add(instanced);
  }

  private buildCorporateHqTower(scene: THREE.Scene, kit: SharedOfficeKit): void {
    const tower = new THREE.Group();
    const tw = this.towerW;
    const td = this.towerD;
    const totalH = this.floorY.roof + 0.35;

    // 4 Corner Structural Columns
    const colGeo = new THREE.BoxGeometry(0.32, totalH, 0.32);
    [
      [-tw / 2, -td / 2],
      [tw / 2, -td / 2],
      [-tw / 2, td / 2],
      [tw / 2, td / 2],
    ].forEach(([cx, cz]) => {
      const col = new THREE.Mesh(colGeo, kit.wallMat);
      col.position.set(cx, totalH / 2, cz);
      tower.add(col);
    });

    const slabGeo = new THREE.BoxGeometry(tw, this.slabThickness, td);
    const backWallGeo = new THREE.BoxGeometry(tw, this.floorH - this.slabThickness, 0.2);
    const frontRailGeo = new THREE.BoxGeometry(tw, 0.92, 0.06);
    const ledStripGeo = new THREE.BoxGeometry(tw - 1.6, 0.06, 0.16);

    [
      { y: this.floorY.f1, accent: 0xf59e0b },
      { y: this.floorY.f2, accent: 0x3b82f6 },
      { y: this.floorY.f3, accent: 0x00f0ff },
      { y: this.floorY.f4, accent: 0x10b981 },
    ].forEach((f) => {
      const slab = new THREE.Mesh(slabGeo, kit.concreteMat);
      slab.position.y = f.y;
      tower.add(slab);

      const edge = new THREE.LineSegments(
        new THREE.EdgesGeometry(slabGeo),
        new THREE.LineBasicMaterial({ color: f.accent })
      );
      edge.position.y = f.y;
      tower.add(edge);

      const backWall = new THREE.Mesh(backWallGeo, kit.wallMat);
      backWall.position.set(0, f.y + this.floorH / 2, -td / 2 + 0.1);
      tower.add(backWall);

      const rail = new THREE.Mesh(frontRailGeo, kit.glassRailMat);
      rail.position.set(0, f.y + this.slabThickness / 2 + 0.46, td / 2 - 0.05);
      tower.add(rail);

      [-1.1, 1.3].forEach((lz) => {
        const strip = new THREE.Mesh(ledStripGeo, kit.ceilingLedMat);
        strip.position.set(0, f.y + this.floorH - 0.22, lz);
        tower.add(strip);
      });
    });

    // Roof Terrace Slab
    const roof = new THREE.Mesh(slabGeo, kit.concreteMat);
    roof.position.y = this.floorY.roof;
    tower.add(roof);
    const roofTrim = new THREE.LineSegments(
      new THREE.EdgesGeometry(slabGeo),
      new THREE.LineBasicMaterial({ color: 0x00f0ff })
    );
    roofTrim.position.y = this.floorY.roof;
    tower.add(roofTrim);

    const topOf = (y: number) => y + this.slabThickness / 2;
    this.buildSocOffice(tower, kit, topOf(this.floorY.f4));
    this.buildAiInnovationFloor(tower, kit, topOf(this.floorY.f3));
    this.buildDevWarRoom(tower, kit, topOf(this.floorY.f2));
    this.buildFinTechFloor(tower, kit, topOf(this.floorY.f1));

    // Rooftop Terrace Parapet & Semicircle Billboard Hoardings
    this.buildRooftopHoardings(tower, kit, topOf(this.floorY.roof));

    tower.visible = true;
    scene.add(tower);

    const box = new THREE.Box3().setFromObject(tower);
    console.log('[HQ Tower]', {
      sceneChildren: scene.children.length,
      towerBoundsMin: box.min.toArray(),
      towerBoundsMax: box.max.toArray(),
      cameraPos: [this.cameraRig.x, this.cameraRig.y, this.cameraRig.z],
    });
  }

  private createHoardingTexture(project: BentoProject): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      // Dark metallic billboard backing
      ctx.fillStyle = '#070e1d';
      ctx.fillRect(0, 0, 512, 256);

      // Glowing border
      ctx.strokeStyle = project.accent;
      ctx.lineWidth = 8;
      ctx.strokeRect(10, 10, 492, 236);

      // Badge pill
      ctx.fillStyle = project.accent;
      ctx.font = 'bold 18px ui-monospace, monospace';
      ctx.fillText(project.badge.toUpperCase().slice(0, 34), 34, 62);

      // Project title wrapped cleanly
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 34px "Inter", system-ui, sans-serif';
      const words = project.title.split(' ');
      let line = '';
      let y = 122;
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > 438 && line) {
          ctx.fillText(line, 34, y);
          line = word;
          y += 42;
        } else {
          line = test;
        }
      }
      if (line) ctx.fillText(line, 34, y);

      // Bottom tags bar
      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 17px ui-monospace, monospace';
      ctx.fillText(project.tags.slice(0, 3).join('  •  '), 34, 218);
    }

    const tex = new THREE.CanvasTexture(c);
    this.canvasTextures.push(tex);
    return tex;
  }

  private buildRooftopHoardings(tower: THREE.Group, kit: SharedOfficeKit, roofY: number): void {
    const terrace = new THREE.Group();
    terrace.position.y = roofY;

    // Clean low parapet walls around terrace
    const parapetH = 0.42;
    const frontParapet = new THREE.Mesh(
      new THREE.BoxGeometry(this.towerW, parapetH, 0.2),
      kit.wallMat
    );
    frontParapet.position.set(0, parapetH / 2, this.towerD / 2 - 0.1);
    terrace.add(frontParapet);

    const backParapet = new THREE.Mesh(
      new THREE.BoxGeometry(this.towerW, parapetH, 0.2),
      kit.wallMat
    );
    backParapet.position.set(0, parapetH / 2, -this.towerD / 2 + 0.1);
    terrace.add(backParapet);

    // Reused truss & billboard frame geometries
    const boardW = 2.8;
    const boardH = 1.4;
    const boardGeo = new THREE.PlaneGeometry(boardW, boardH);
    const frameGeo = new THREE.BoxGeometry(boardW + 0.12, boardH + 0.12, 0.12);
    const frameEdgesGeo = new THREE.EdgesGeometry(frameGeo);
    const trussGeo = new THREE.BoxGeometry(0.1, 1.3, 0.1);

    const count = this.projects.length;
    const arcRadius = 4.6;
    // Wide semicircle facing outward (+Z) across the city skyline
    const startAng = -Math.PI * 0.42;
    const endAng = Math.PI * 0.42;

    this.projects.forEach((proj, i) => {
      const frac = count > 1 ? i / (count - 1) : 0.5;
      const ang = THREE.MathUtils.lerp(startAng, endAng, frac);

      const bx = Math.sin(ang) * arcRadius;
      const bz = Math.cos(ang) * (arcRadius * 0.65) - 1.35;
      const by = 1.75;

      const unit = new THREE.Group();
      unit.position.set(bx, 0, bz);
      // Face outward along the semicircle
      unit.rotation.y = ang * 0.85;

      // Support truss legs
      [-0.85, 0.85].forEach((tx) => {
        const leg = new THREE.Mesh(trussGeo, kit.deskMat);
        leg.position.set(tx, 0.65, -0.05);
        unit.add(leg);
      });

      // Metallic billboard backing frame
      const frame = new THREE.Mesh(frameGeo, kit.wallMat);
      frame.position.set(0, by, 0);
      unit.add(frame);

      // Glowing neon edge border
      const edgeMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(proj.accent),
        transparent: true,
        opacity: 0.45,
      });
      const edges = new THREE.LineSegments(frameEdgesGeo, edgeMat);
      edges.position.set(0, by, 0);
      unit.add(edges);

      // Lightweight 512x256 CanvasTexture billboard face
      const tex = this.createHoardingTexture(proj);
      const faceMat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0.5,
      });
      const face = new THREE.Mesh(boardGeo, faceMat);
      face.position.set(0, by, 0.08);
      unit.add(face);

      terrace.add(unit);

      // World-space board center & camera vantage straight in front of it
      const worldBoardPos = new THREE.Vector3(bx, roofY + by, bz);
      const normalDir = new THREE.Vector3(Math.sin(ang * 0.85), 0, Math.cos(ang * 0.85)).normalize();
      const camPos = worldBoardPos.clone().addScaledVector(normalDir, 4.9);
      camPos.y = roofY + by + 0.25;

      this.hoardings.push({
        project: proj,
        faceMat,
        edgeMat,
        boardPos: worldBoardPos,
        camPos,
      });
    });

    tower.add(terrace);
  }

  private createSeatedWorker(kit: SharedOfficeKit, x: number, z: number, rotY = 0): THREE.Group {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;

    const base = new THREE.Mesh(kit.chairBaseGeo, kit.chairMat);
    base.position.y = 0.03;
    g.add(base);

    const stem = new THREE.Mesh(kit.chairStemGeo, kit.chairMat);
    stem.position.y = 0.22;
    g.add(stem);

    const seat = new THREE.Mesh(kit.chairSeatGeo, kit.chairMat);
    seat.position.y = 0.42;
    g.add(seat);

    const back = new THREE.Mesh(kit.chairBackGeo, kit.chairMat);
    back.position.set(0, 0.7, 0.18);
    g.add(back);

    const torso = new THREE.Mesh(kit.torsoGeo, kit.devShirtMat);
    torso.position.set(0, 0.72, 0.02);
    g.add(torso);

    const head = new THREE.Mesh(kit.headGeo, kit.skinMat);
    head.position.set(0, 1.12, 0.0);
    g.add(head);

    [-0.18, 0.18].forEach((ax) => {
      const arm = new THREE.Mesh(kit.armGeo, kit.devShirtMat);
      arm.position.set(ax, 0.74, -0.2);
      g.add(arm);
    });

    return g;
  }

  private createPottedPlant(kit: SharedOfficeKit, x: number, z: number): THREE.Group {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const pot = new THREE.Mesh(kit.potGeo, kit.potMat);
    pot.position.y = 0.2;
    g.add(pot);
    const foliage = new THREE.Mesh(kit.foliageGeo, kit.plantMat);
    foliage.position.y = 0.65;
    g.add(foliage);
    return g;
  }

  private buildSocOffice(tower: THREE.Group, kit: SharedOfficeKit, floorY: number): void {
    const g = new THREE.Group();
    g.position.y = floorY;

    const rackGeo = new THREE.BoxGeometry(0.75, 2.35, 0.68);
    for (let i = 0; i < 3; i++) {
      const rx = -3.6 + i * 0.92;
      const rack = new THREE.Mesh(rackGeo, kit.wallMat);
      rack.position.set(rx, 1.18, -2.15);
      g.add(rack);
      for (let r = 0; r < 4; r++) {
        const dotMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
        this.socLedMats.push(dotMat);
        const dot = new THREE.Mesh(kit.ledDotGeo, dotMat);
        dot.position.set(rx - 0.14, 0.55 + r * 0.45, -1.79);
        g.add(dot);
      }
    }

    const threatScreen = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 3.2, 1.55, 18, 1, true, Math.PI * 0.72, Math.PI * 0.56),
      new THREE.MeshBasicMaterial({
        color: 0x10b981,
        wireframe: true,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
      })
    );
    threatScreen.position.set(0.85, 1.55, 0.35);
    g.add(threatScreen);

    const sweep = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 1.4, 0.05),
      new THREE.MeshBasicMaterial({ color: 0x6ee7b7 })
    );
    sweep.position.set(0.85, 1.55, -2.55);
    g.add(sweep);
    this.radarSweep = sweep;

    const deskFront = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.1, 0.75), kit.deskMat);
    deskFront.position.set(0.65, 0.74, -0.35);
    g.add(deskFront);
    [-0.95, 2.25].forEach((sx) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.1, 1.35), kit.deskMat);
      wing.position.set(sx, 0.74, 0.3);
      g.add(wing);
    });

    const emeraldMonMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
    [-0.3, 1.55].forEach((ax) => {
      g.add(this.createSeatedWorker(kit, ax, 0.45, 0));
      [-0.5, 0, 0.5].forEach((mx, idx) => {
        const mon = new THREE.Mesh(kit.monitorGeo, emeraldMonMat);
        mon.position.set(ax + mx, 1.04, -0.58 + (idx === 1 ? 0 : 0.08));
        mon.rotation.y = idx === 0 ? 0.3 : idx === 2 ? -0.3 : 0;
        g.add(mon);
      });
    });

    const partFront = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.2, 0.05), kit.partitionGlassMat);
    partFront.position.set(3.45, 1.1, -0.4);
    g.add(partFront);
    const partSide = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.2, 2.4), kit.partitionGlassMat);
    partSide.position.set(2.55, 1.1, -1.6);
    g.add(partSide);

    tower.add(g);
  }

  private buildAiInnovationFloor(tower: THREE.Group, kit: SharedOfficeKit, floorY: number): void {
    const g = new THREE.Group();
    g.position.y = floorY;

    const hubBase = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.8, 0.74, 14), kit.deskMat);
    hubBase.position.set(0, 0.37, 0.15);
    g.add(hubBase);

    const hubTop = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.09, 18), kit.deskMat);
    hubTop.position.set(0, 0.78, 0.15);
    g.add(hubTop);

    const hubRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.92, 0.05, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff })
    );
    hubRing.rotation.x = Math.PI / 2;
    hubRing.position.set(0, 0.88, 0.15);
    g.add(hubRing);
    this.hubRing = hubRing;

    const cyanMonMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    [Math.PI * 0.2, Math.PI * 0.8, Math.PI * 1.2, Math.PI * 1.8].forEach((ang) => {
      const dx = Math.cos(ang) * 2.05;
      const dz = Math.sin(ang) * 2.05 * 0.78 + 0.15;
      const ex = Math.cos(ang) * 2.85;
      const ez = Math.sin(ang) * 2.85 * 0.78 + 0.15;

      const desk = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.58), kit.deskMat);
      desk.position.set(dx, 0.74, dz);
      desk.rotation.y = -ang + Math.PI / 2;
      g.add(desk);

      const mon = new THREE.Mesh(kit.monitorGeo, cyanMonMat);
      mon.position.set(dx, 1.04, dz);
      mon.rotation.y = -ang + Math.PI / 2;
      g.add(mon);

      g.add(this.createSeatedWorker(kit, ex, ez, Math.atan2(ex, ez)));
    });

    const board = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.65, 0.06), kit.partitionGlassMat);
    board.position.set(0, 1.65, -2.72);
    g.add(board);

    const nodes = [
      new THREE.Vector3(-1.3, 1.35, -2.66),
      new THREE.Vector3(-0.3, 2.05, -2.66),
      new THREE.Vector3(0.7, 1.4, -2.66),
      new THREE.Vector3(1.4, 2.0, -2.66),
    ];
    g.add(
      new THREE.LineSegments(
        new THREE.BufferGeometry().setFromPoints([
          nodes[0],
          nodes[1],
          nodes[1],
          nodes[2],
          nodes[2],
          nodes[3],
          nodes[0],
          nodes[2],
        ]),
        new THREE.LineBasicMaterial({ color: 0x00f0ff })
      )
    );

    tower.add(g);
  }

  private buildDevWarRoom(tower: THREE.Group, kit: SharedOfficeKit, floorY: number): void {
    const g = new THREE.Group();
    g.position.y = floorY;

    const blueMonMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
    const bayDeskGeo = new THREE.BoxGeometry(1.65, 0.09, 0.72);
    const dividerGeo = new THREE.BoxGeometry(1.55, 0.48, 0.05);

    [
      { zDesk: -1.35, zWorker: -0.65 },
      { zDesk: 0.95, zWorker: 1.65 },
    ].forEach((row) => {
      [-2.5, -0.5].forEach((bx) => {
        const desk = new THREE.Mesh(bayDeskGeo, kit.deskMat);
        desk.position.set(bx, 0.74, row.zDesk);
        g.add(desk);

        const div = new THREE.Mesh(dividerGeo, kit.partitionGlassMat);
        div.position.set(bx, 1.02, row.zDesk - 0.34);
        g.add(div);

        [-0.27, 0.27].forEach((mx) => {
          const mon = new THREE.Mesh(kit.monitorGeo, blueMonMat);
          mon.position.set(bx + mx, 1.04, row.zDesk - 0.14);
          g.add(mon);
        });

        g.add(this.createSeatedWorker(kit, bx, row.zWorker, 0));
      });
    });

    const mrFront = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.3, 0.05), kit.partitionGlassMat);
    mrFront.position.set(2.85, 1.15, -0.15);
    g.add(mrFront);
    const mrSide = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.3, 2.7), kit.partitionGlassMat);
    mrSide.position.set(1.45, 1.15, -1.5);
    g.add(mrSide);

    const meetingTable = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.09, 0.9), kit.deskMat);
    meetingTable.position.set(2.85, 0.74, -1.5);
    g.add(meetingTable);

    g.add(this.createPottedPlant(kit, -3.95, 2.0));
    g.add(this.createPottedPlant(kit, 3.85, 2.0));

    tower.add(g);
  }

  private buildFinTechFloor(tower: THREE.Group, kit: SharedOfficeKit, floorY: number): void {
    const g = new THREE.Group();
    g.position.y = floorY;

    const board = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.85, 0.08), kit.wallMat);
    board.position.set(-0.9, 1.7, -2.72);
    g.add(board);

    const greenMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
    [0.4, 0.68, 0.98, 1.32].forEach((bh, i) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.32, bh, 0.06), greenMat);
      bar.position.set(-2.95 + i * 0.48, 0.9 + bh / 2, -2.64);
      g.add(bar);
    });

    const redMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
    [1.35, 1.0, 0.72, 0.42].forEach((bh, i) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.32, bh, 0.06), redMat);
      bar.position.set(-0.4 + i * 0.48, 0.9 + bh / 2, -2.64);
      g.add(bar);
    });

    const amberMonMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    [
      { z: -0.95, tierY: 0 },
      { z: 0.75, tierY: 0.2 },
    ].forEach((tier) => {
      [-2.4, -0.3].forEach((tx) => {
        if (tier.tierY > 0) {
          const riser = new THREE.Mesh(new THREE.BoxGeometry(1.9, tier.tierY, 1.1), kit.concreteMat);
          riser.position.set(tx, tier.tierY / 2, tier.z + 0.3);
          g.add(riser);
        }
        const desk = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.09, 0.72), kit.deskMat);
        desk.position.set(tx, 0.74 + tier.tierY, tier.z);
        g.add(desk);

        [-0.27, 0.27].forEach((mx) => {
          const mon = new THREE.Mesh(kit.monitorGeo, amberMonMat);
          mon.position.set(tx + mx, 1.04 + tier.tierY, tier.z - 0.14);
          g.add(mon);
        });

        const trader = this.createSeatedWorker(kit, tx, tier.z + 0.65, 0);
        trader.position.y = tier.tierY;
        g.add(trader);
      });
    });

    const execGlassTop = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.08, 1.25),
      kit.partitionGlassMat
    );
    execGlassTop.position.set(2.9, 0.78, 0.3);
    g.add(execGlassTop);
    const execBase = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.72, 0.45), kit.deskMat);
    execBase.position.set(2.9, 0.36, 0.3);
    g.add(execBase);

    tower.add(g);
  }

  private buildSecurityLockHalves(scene: THREE.Scene): void {
    const shellMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const trimMatL = new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.25 });
    const trimMatR = new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.25 });
    this.lockTrimMats.push(trimMatL, trimMatR);

    const buildHalf = (side: -1 | 1, trimMat: THREE.MeshBasicMaterial): THREE.Group => {
      const half = new THREE.Group();
      const plateGeo = new THREE.BoxGeometry(5.1, 17.6, 7.6);
      const plate = new THREE.Mesh(plateGeo, shellMat);
      plate.position.set(side * 2.58, 8.6, 0);
      half.add(plate);

      const trim = new THREE.LineSegments(
        new THREE.EdgesGeometry(plateGeo),
        new THREE.LineBasicMaterial({ color: 0x10b981 })
      );
      trim.position.copy(plate.position);
      half.add(trim);

      const glowBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 13.8, 0.3), trimMat);
      glowBar.position.set(side * 0.28, 8.6, 3.92);
      half.add(glowBar);

      half.position.x = side * 20;
      return half;
    };

    this.lockLeft = buildHalf(-1, trimMatL);
    this.lockRight = buildHalf(1, trimMatR);
    scene.add(this.lockLeft);
    scene.add(this.lockRight);
  }

  private setupScrollChoreography(): void {
    const container = this.containerRef.nativeElement;
    const totalHoardings = this.hoardings.length;
    const totalSegments = 4 + totalHoardings + 1;

    const tl = gsap.timeline({
      defaults: { ease: 'power1.inOut' },
      scrollTrigger: {
        trigger: container,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1.0,
        onUpdate: (self) => {
          const p = self.progress;
          const seg = p * totalSegments;

          let nextHud = 0;
          let nextHoarding = -1;
          if (seg < 4) {
            nextHud = Math.min(3, Math.floor(seg));
          } else if (seg < 4 + totalHoardings) {
            nextHud = 4;
            nextHoarding = Math.min(totalHoardings - 1, Math.floor(seg - 4));
          } else {
            nextHud = 5;
          }

          if (
            nextHud !== this.activeHudIndex ||
            nextHoarding !== this.activeHoardingIndex ||
            Math.abs(p - this.scrollProgress) > 0.012
          ) {
            this.ngZone.run(() => {
              this.scrollProgress = p;
              this.activeHudIndex = nextHud;
              this.activeHoardingIndex = nextHoarding;
              this.cdr.markForCheck();
            });
          }
        },
      },
    });

    // Skyline -> Floor 04 -> Floor 03 -> Floor 02 -> Floor 01
    tl.to(this.cameraRig, {
      x: 1.6,
      y: this.floorY.f4 + 2.0,
      z: 10.6,
      lx: 0,
      ly: this.floorY.f4 + 1.4,
      lz: -0.4,
      duration: 1,
    })
      .to(this.cameraRig, {
        x: -1.8,
        y: this.floorY.f3 + 2.0,
        z: 10.4,
        lx: 0,
        ly: this.floorY.f3 + 1.35,
        lz: -0.2,
        duration: 1,
      })
      .to(this.cameraRig, {
        x: 1.8,
        y: this.floorY.f2 + 2.0,
        z: 10.6,
        lx: 0,
        ly: this.floorY.f2 + 1.15,
        lz: -0.2,
        duration: 1,
      })
      .to(this.cameraRig, {
        x: -1.5,
        y: this.floorY.f1 + 2.0,
        z: 10.6,
        lx: 0,
        ly: this.floorY.f1 + 1.25,
        lz: -0.3,
        duration: 1,
      });

    // Sweep UP onto Rooftop Terrace & Zoom into Each Hoarding One by One
    this.hoardings.forEach((h) => {
      tl.to(this.cameraRig, {
        x: h.camPos.x,
        y: h.camPos.y,
        z: h.camPos.z,
        lx: h.boardPos.x,
        ly: h.boardPos.y - 0.15,
        lz: h.boardPos.z,
        duration: 1,
      });
    });

    // Finale Zoom-Out + Security Lock Halves Slide Shut
    tl.to(this.cameraRig, {
      x: 14.5,
      y: 13.8,
      z: 27.0,
      lx: 0,
      ly: 8.4,
      lz: 0,
      lockProgress: 1,
      duration: 1.2,
    });

    this.timeline = tl;
    this.scrollTrigger = tl.scrollTrigger;
  }

  private readonly animate = (): void => {
    this.rafId = requestAnimationFrame(this.animate);
    if (!this.renderer || !this.scene || !this.camera) return;

    const t = this.clock.getElapsedTime();

    this.socLedMats.forEach((mat, i) => {
      mat.color.setHex(Math.sin(t * 3.1 + i * 0.9) > 0.25 ? 0x10b981 : 0x064e3b);
    });
    if (this.radarSweep) {
      this.radarSweep.position.x = 0.85 + Math.sin(t * 1.4) * 1.8;
    }
    if (this.hubRing) {
      this.hubRing.rotation.z = t * 0.8;
    }

    // Illuminate active rooftop hoarding & dim inactive ones
    this.hoardings.forEach((h, i) => {
      const targetFace = this.activeHoardingIndex === -1 ? 0.82 : i === this.activeHoardingIndex ? 1.0 : 0.34;
      const targetEdge = this.activeHoardingIndex === -1 ? 0.6 : i === this.activeHoardingIndex ? 1.0 : 0.25;
      h.faceMat.opacity += (targetFace - h.faceMat.opacity) * 0.12;
      h.edgeMat.opacity += (targetEdge - h.edgeMat.opacity) * 0.12;
    });

    const lp = this.cameraRig.lockProgress;
    if (this.lockLeft && this.lockRight) {
      const openX = THREE.MathUtils.lerp(20, 0, lp);
      this.lockLeft.position.x = -openX;
      this.lockRight.position.x = openX;
      this.lockTrimMats.forEach((m) => {
        m.opacity = 0.25 + lp * 0.75;
      });
    }

    this.camera.position.set(this.cameraRig.x, this.cameraRig.y, this.cameraRig.z);
    this.camera.lookAt(this.cameraRig.lx, this.cameraRig.ly, this.cameraRig.lz);

    this.renderer.render(this.scene, this.camera);
  };

  private disposeScene(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.timeline?.kill();
    this.timeline = undefined;
    this.scrollTrigger?.kill();
    this.scrollTrigger = undefined;

    this.canvasTextures.forEach((tex) => tex.dispose());
    this.canvasTextures = [];

    if (this.scene) {
      const disposedGeos = new Set<THREE.BufferGeometry>();
      const disposedMats = new Set<THREE.Material>();
      this.scene.traverse((obj) => {
        if (
          obj instanceof THREE.Mesh ||
          obj instanceof THREE.InstancedMesh ||
          obj instanceof THREE.Line ||
          obj instanceof THREE.LineSegments
        ) {
          if (obj.geometry && !disposedGeos.has(obj.geometry)) {
            disposedGeos.add(obj.geometry);
            obj.geometry.dispose();
          }
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (m && !disposedMats.has(m)) {
              disposedMats.add(m);
              m.dispose();
            }
          });
        }
      });
      this.scene.clear();
      this.scene = undefined;
    }

    this.renderer?.dispose();
    this.renderer = undefined;
    this.camera = undefined;
    this.socLedMats = [];
    this.lockTrimMats = [];
    this.hoardings = [];
  }

  ngOnDestroy(): void {
    window.removeEventListener('resize', this.handleResize);
    this.disposeScene();
  }
}
