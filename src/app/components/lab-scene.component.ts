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
import { SITE_CONTACT, ZONES, ZoneCard } from '../data/portfolio.data';

interface DataPacket {
  mesh: THREE.Mesh;
  start: THREE.Vector3;
  end: THREE.Vector3;
  speed: number;
  offset: number;
}

interface OrbitNode {
  mesh: THREE.Mesh;
  angle: number;
  radius: number;
  speed: number;
  yOffset: number;
  beam: THREE.Line;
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
      aria-label="Interactive 3D Command Center"
    >
      <!-- Desktop WebGL Canvas -->
      <div *ngIf="!isMobile" class="canvas-stage" aria-hidden="true">
        <canvas #webglCanvas class="webgl-canvas"></canvas>
        <div class="sunrise-veil" #sunriseVeil></div>
        <div class="vignette-overlay"></div>
      </div>

      <!-- Mobile <768px Clean 2D Fallback Backdrop -->
      <div *ngIf="isMobile" class="mobile-fallback-bg" aria-hidden="true">
        <div class="fallback-grid"></div>
        <div class="fallback-orb orb-cyan"></div>
        <div class="fallback-orb orb-emerald"></div>
        <div class="fallback-orb orb-amber"></div>
      </div>

      <!-- Minimal Right-Edge Vertical Scroll Progress HUD -->
      <aside class="progress-hud" *ngIf="!isMobile" aria-label="Scene navigation">
        <div class="hud-track">
          <div class="hud-fill" [style.height.%]="scrollProgress * 100"></div>
        </div>
        <button
          *ngFor="let zone of zones; let i = index"
          type="button"
          class="hud-dot-btn"
          [class.active]="activeZoneIndex === i"
          [style.--dot-color]="zone.accent"
          (click)="scrollToZone(zone.id)"
          [attr.aria-label]="'Jump to ' + zone.index + ' ' + zone.hudLabel"
        >
          <span class="hud-label mono">{{ zone.index }} {{ zone.hudLabel }}</span>
          <span class="hud-dot"></span>
        </button>
      </aside>

      <!-- Hero Section -->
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
              Enter Command Center ↓
            </a>
            <a
              class="pill-btn"
              [href]="contact.pdfReport"
              [attr.download]="contact.pdfReport"
            >
              Audit Report (PDF)
            </a>
            <a class="pill-btn" [href]="contact.github" target="_blank" rel="noopener noreferrer">
              GitHub ↗
            </a>
          </div>
        </div>
        <div class="scroll-cue mono" *ngIf="!isMobile">
          <span>SCROLL TO EXPLORE</span>
          <span class="cue-line"></span>
        </div>
      </div>

      <!-- Zones 01 to 05 -->
      <div
        *ngFor="let zone of zones; let i = index"
        [id]="zone.id"
        class="story-step zone-step"
        [class.align-right]="i % 2 === 1 && zone.accentName !== 'sunrise'"
        [class.finale-step]="zone.accentName === 'sunrise'"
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
    </section>
  `,
  styles: [
    `
      .scene-track {
        position: relative;
        width: 100%;
        background: #050811;
      }

      /* Fixed WebGL Stage */
      .canvas-stage {
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100vh;
        z-index: 0;
        pointer-events: none;
      }

      .webgl-canvas {
        display: block;
        width: 100%;
        height: 100%;
      }

      .sunrise-veil {
        position: absolute;
        inset: 0;
        background: radial-gradient(
            circle at 50% 85%,
            rgba(245, 158, 11, 0.24),
            rgba(30, 41, 59, 0.35) 45%,
            rgba(15, 23, 42, 0.15) 75%
          ),
          linear-gradient(180deg, rgba(15, 23, 42, 0.18) 0%, rgba(30, 41, 59, 0.42) 100%);
        opacity: 0;
        pointer-events: none;
      }

      .vignette-overlay {
        position: absolute;
        inset: 0;
        background: radial-gradient(circle at center, transparent 48%, rgba(5, 8, 17, 0.62) 100%);
        pointer-events: none;
      }

      /* Clean 2D Fallback for <768px */
      .mobile-fallback-bg {
        position: fixed;
        inset: 0;
        z-index: 0;
        pointer-events: none;
        background: linear-gradient(180deg, #050811 0%, #091124 55%, #111c33 100%);
        overflow: hidden;
      }

      .fallback-grid {
        position: absolute;
        inset: 0;
        background-image: linear-gradient(rgba(0, 240, 255, 0.06) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0, 240, 255, 0.06) 1px, transparent 1px);
        background-size: 36px 36px;
        transform: perspective(600px) rotateX(45deg) scale(1.8);
        transform-origin: center top;
        opacity: 0.7;
      }

      .fallback-orb {
        position: absolute;
        border-radius: 50%;
        filter: blur(72px);
        opacity: 0.28;
      }

      .orb-cyan {
        width: 240px;
        height: 240px;
        background: #00f0ff;
        top: 8%;
        right: -60px;
      }

      .orb-emerald {
        width: 220px;
        height: 220px;
        background: #10b981;
        top: 42%;
        left: -70px;
      }

      .orb-amber {
        width: 240px;
        height: 240px;
        background: #f59e0b;
        bottom: 6%;
        right: -50px;
      }

      /* Right-edge Scroll Progress HUD */
      .progress-hud {
        position: fixed;
        right: 1.5rem;
        top: 50%;
        transform: translateY(-50%);
        z-index: 30;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 1.15rem;
        padding: 0.75rem 0;
      }

      .hud-track {
        position: absolute;
        right: 5px;
        top: 16px;
        bottom: 16px;
        width: 2px;
        background: rgba(148, 163, 184, 0.22);
        border-radius: 999px;
        overflow: hidden;
      }

      .hud-fill {
        width: 100%;
        background: linear-gradient(180deg, #10b981, #00f0ff, #3b82f6, #f59e0b);
        transition: height 0.12s linear;
      }

      .hud-dot-btn {
        position: relative;
        display: flex;
        align-items: center;
        gap: 0.6rem;
        background: transparent;
        border: none;
        padding: 0;
        cursor: pointer;
        color: rgba(148, 163, 184, 0.65);
        transition: color 0.2s ease;
      }

      .hud-dot-btn:hover,
      .hud-dot-btn.active {
        color: #f8fafc;
      }

      .hud-label {
        font-size: 0.68rem;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        opacity: 0;
        transform: translateX(6px);
        transition: opacity 0.2s ease, transform 0.2s ease;
        text-shadow: 0 2px 10px rgba(0, 0, 0, 0.8);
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
        transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease, background 0.25s ease;
      }

      .hud-dot-btn.active .hud-dot {
        border-color: var(--dot-color);
        background: var(--dot-color);
        transform: scale(1.25);
        box-shadow: 0 0 14px var(--dot-color);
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
        padding: 1.5rem 0;
      }

      .status-badge {
        display: inline-flex;
        align-items: center;
        gap: 0.55rem;
        padding: 0.4rem 0.85rem;
        border-radius: 999px;
        background: rgba(16, 185, 129, 0.12);
        border: 1px solid rgba(16, 185, 129, 0.4);
        color: #6ee7b7;
        font-size: 0.72rem;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        margin-bottom: 1.25rem;
      }

      .live-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #10b981;
        box-shadow: 0 0 10px #10b981;
        animation: pulseGlow 2s infinite;
      }

      @keyframes pulseGlow {
        0%,
        100% {
          opacity: 1;
          transform: scale(1);
        }
        50% {
          opacity: 0.55;
          transform: scale(0.85);
        }
      }

      .hero-title {
        font-size: clamp(2.4rem, 5.4vw, 4.4rem);
        line-height: 1.06;
        letter-spacing: -0.03em;
        margin: 0 0 1rem;
        background: linear-gradient(135deg, #f8fafc 0%, #bae6fd 55%, #00f0ff 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        text-shadow: 0 10px 40px rgba(0, 240, 255, 0.12);
      }

      .hero-subtitle {
        font-size: clamp(1rem, 1.6vw, 1.2rem);
        color: #cbd5e1;
        margin: 0 0 1.75rem;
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
        font-size: 0.7rem;
        letter-spacing: 0.16em;
        color: rgba(148, 163, 184, 0.8);
      }

      .cue-line {
        width: 48px;
        height: 1px;
        background: linear-gradient(90deg, #00f0ff, transparent);
      }

      /* Zone Cards */
      .zone-step {
        justify-content: flex-start;
      }

      .zone-step.align-right {
        justify-content: flex-end;
      }

      .zone-step.finale-step {
        justify-content: center;
        min-height: 92vh;
      }

      .zone-card {
        width: min(460px, 100%);
        padding: 1.75rem 1.85rem;
        border-color: color-mix(in srgb, var(--accent) 32%, transparent);
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55),
          0 0 36px color-mix(in srgb, var(--accent) 12%, transparent),
          inset 0 1px 0 rgba(255, 255, 255, 0.08);
        transition: transform 0.3s ease, border-color 0.3s ease;
      }

      .finale-step .zone-card {
        width: min(640px, 100%);
        text-align: center;
      }

      .finale-step .zone-header,
      .finale-step .zone-links {
        justify-content: center;
      }

      .finale-step .zone-list {
        text-align: left;
        display: inline-block;
      }

      .zone-card:hover {
        transform: translateY(-3px);
        border-color: color-mix(in srgb, var(--accent) 60%, transparent);
      }

      .zone-header {
        display: flex;
        align-items: center;
        gap: 0.7rem;
        margin-bottom: 0.65rem;
      }

      .zone-index {
        font-size: 0.76rem;
        font-weight: 700;
        color: #050811;
        background: var(--accent);
        padding: 0.16rem 0.5rem;
        border-radius: 6px;
      }

      .zone-eyebrow {
        font-size: 0.7rem;
        letter-spacing: 0.12em;
        color: var(--accent);
      }

      .zone-title {
        font-size: clamp(1.45rem, 2.5vw, 1.9rem);
        line-height: 1.18;
        margin: 0 0 0.65rem;
        color: #f8fafc;
      }

      .zone-desc {
        margin: 0 0 1.1rem;
        color: #cbd5e1;
        font-size: 0.94rem;
      }

      .zone-list {
        list-style: none;
        padding: 0;
        margin: 0 0 1.35rem;
        display: grid;
        gap: 0.55rem;
      }

      .zone-list li {
        display: flex;
        align-items: flex-start;
        gap: 0.6rem;
        font-size: 0.87rem;
        color: #e2e8f0;
      }

      .bullet {
        flex-shrink: 0;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: var(--accent);
        margin-top: 0.48rem;
        box-shadow: 0 0 8px var(--accent);
      }

      .zone-links {
        display: flex;
        flex-wrap: wrap;
        gap: 0.55rem;
      }

      /* Mobile Layout Adjustments */
      .mobile-mode .story-step {
        min-height: auto;
        padding: 2.5rem 0;
        width: min(100% - 1.5rem, 640px);
      }

      .mobile-mode .hero-step {
        padding-top: 5.5rem;
        padding-bottom: 2rem;
      }

      .mobile-mode .zone-step.align-right {
        justify-content: flex-start;
      }

      .mobile-mode .zone-card {
        width: 100%;
      }

      @media (max-width: 1024px) {
        .progress-hud {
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
  @ViewChild('sunriseVeil') private sunriseVeilRef?: ElementRef<HTMLElement>;

  private readonly ngZone = inject(NgZone);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly contact = SITE_CONTACT;
  readonly zones: ZoneCard[] = ZONES;

  isMobile = typeof window !== 'undefined' ? window.innerWidth < 768 : false;
  activeZoneIndex = 0;
  scrollProgress = 0;

  private renderer?: THREE.WebGLRenderer;
  private scene?: THREE.Scene;
  private camera?: THREE.PerspectiveCamera;
  private hubGroup?: THREE.Group;
  private rafId: number | null = null;
  private clock = new THREE.Clock();

  private shieldDome?: THREE.Mesh;
  private scanLaser?: THREE.Mesh;
  private aiCore?: THREE.Mesh;
  private orbitNodes: OrbitNode[] = [];
  private ciBlocks: THREE.Mesh[] = [];
  private candles: { mesh: THREE.Mesh; baseScale: number; phase: number }[] = [];
  private packets: DataPacket[] = [];
  private particles?: THREE.Points;
  private rimLights: { cyan?: THREE.PointLight; emerald?: THREE.PointLight; amber?: THREE.PointLight } = {};

  private pointerTarget = { x: 0, y: 0 };
  private pointerCurrent = { x: 0, y: 0 };

  private cameraRig = {
    x: 10.5,
    y: 8.5,
    z: 12.5,
    lx: 0,
    ly: 0.4,
    lz: 0,
    sunrise: 0,
  };

  private scrollTriggers: ScrollTrigger[] = [];
  private timeline?: gsap.core.Timeline;
  private readonly bgVoid = new THREE.Color(0x050811);
  private readonly bgSunrise = new THREE.Color(0x162238);
  private readonly bgCurrent = new THREE.Color(0x050811);

  private readonly handleResize = (): void => {
    const mobileNow = window.innerWidth < 768;
    if (mobileNow !== this.isMobile) {
      this.ngZone.run(() => {
        this.isMobile = mobileNow;
        this.cdr.detectChanges();
        if (mobileNow) {
          this.disposeScene();
        } else {
          this.initSceneOutsideAngular();
        }
      });
      return;
    }

    if (!this.renderer || !this.camera) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height, false);
  };

  private readonly handlePointerMove = (e: PointerEvent): void => {
    this.pointerTarget.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.pointerTarget.y = (e.clientY / window.innerHeight) * 2 - 1;
  };

  ngAfterViewInit(): void {
    window.addEventListener('resize', this.handleResize, { passive: true });
    if (!this.isMobile) {
      this.initSceneOutsideAngular();
    }
  }

  onAnchorJump(event: Event, targetId: string): void {
    event.preventDefault();
    this.scrollToZone(targetId);
  }

  scrollToZone(id: string): void {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  private initSceneOutsideAngular(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;

    this.ngZone.runOutsideAngular(() => {
      gsap.registerPlugin(ScrollTrigger);
      this.buildScene(canvas);
      this.setupScrollChoreography();
      window.addEventListener('pointermove', this.handlePointerMove, { passive: true });
      this.clock.start();
      this.animate();
    });
  }

  private buildScene(canvas: HTMLCanvasElement): void {
    const width = window.innerWidth;
    const height = window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    this.renderer = renderer;

    const scene = new THREE.Scene();
    scene.background = this.bgVoid.clone();
    scene.fog = new THREE.FogExp2(0x050811, 0.022);
    this.scene = scene;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);
    camera.position.set(this.cameraRig.x, this.cameraRig.y, this.cameraRig.z);
    camera.lookAt(this.cameraRig.lx, this.cameraRig.ly, this.cameraRig.lz);
    this.camera = camera;

    // Lighting — Ambient + Cyan / Emerald / Amber Rim Lights
    scene.add(new THREE.HemisphereLight(0x94a3b8, 0x050811, 0.65));

    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 1.0);
    keyLight.position.set(8, 14, 10);
    scene.add(keyLight);

    const emeraldRim = new THREE.PointLight(0x10b981, 16, 22, 1.6);
    emeraldRim.position.set(-5.5, 4.2, -3.5);
    scene.add(emeraldRim);

    const cyanRim = new THREE.PointLight(0x00f0ff, 22, 26, 1.5);
    cyanRim.position.set(0, 5.5, 0);
    scene.add(cyanRim);

    const blueRim = new THREE.PointLight(0x3b82f6, 14, 20, 1.6);
    blueRim.position.set(-4.8, 3.8, 4.5);
    scene.add(blueRim);

    const amberRim = new THREE.PointLight(0xf59e0b, 16, 22, 1.6);
    amberRim.position.set(5.5, 4.2, 3.5);
    scene.add(amberRim);

    this.rimLights = { cyan: cyanRim, emerald: emeraldRim, amber: amberRim };

    // Root floating hub
    const hub = new THREE.Group();
    this.hubGroup = hub;
    scene.add(hub);

    // Base glassmorphic command deck platform
    const deckGeo = new THREE.CylinderGeometry(8.6, 9.2, 0.35, 8);
    const deckMat = new THREE.MeshStandardMaterial({
      color: 0x0b1224,
      metalness: 0.72,
      roughness: 0.28,
      transparent: true,
      opacity: 0.86,
    });
    const deck = new THREE.Mesh(deckGeo, deckMat);
    deck.position.y = -0.5;
    hub.add(deck);

    // Subtle neon wireframe trim around main deck
    const deckEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(deckGeo),
      new THREE.LineBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.32 })
    );
    deckEdges.position.copy(deck.position);
    hub.add(deckEdges);

    // Subtle grid on top
    const grid = new THREE.GridHelper(15, 20, 0x00f0ff, 0x1e293b);
    grid.position.y = -0.31;
    const gridMats = Array.isArray(grid.material) ? grid.material : [grid.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.22;
    });
    hub.add(grid);

    // Build Zones
    this.buildVaultZone(hub, new THREE.Vector3(-4.2, 0, -2.6));
    this.buildAiCoreZone(hub, new THREE.Vector3(0, 0.3, 0));
    this.buildBridgeZone(hub, new THREE.Vector3(-3.8, 0, 3.2));
    this.buildQuantZone(hub, new THREE.Vector3(4.2, 0, 2.2));
    this.buildPackets(hub);
    this.buildParticles(scene);
  }

  private createPlatform(parent: THREE.Group, pos: THREE.Vector3, color: number, size = 3.1): void {
    const geo = new THREE.BoxGeometry(size, 0.24, size);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.68,
      roughness: 0.25,
      transparent: true,
      opacity: 0.82,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos.x, pos.y - 0.12, pos.z);
    parent.add(mesh);

    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(geo),
      new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.78 })
    );
    edges.position.copy(mesh.position);
    parent.add(edges);
  }

  // Zone 01: Security & VAPT Vault (Emerald Neon)
  private buildVaultZone(hub: THREE.Group, pos: THREE.Vector3): void {
    const group = new THREE.Group();
    group.position.copy(pos);
    this.createPlatform(hub, pos, 0x10b981, 3.2);

    // Holographic geodesic shield dome
    const domeGeo = new THREE.IcosahedronGeometry(1.35, 1);
    const domeMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      wireframe: true,
      transparent: true,
      opacity: 0.42,
    });
    const dome = new THREE.Mesh(domeGeo, domeMat);
    dome.position.y = 1.25;
    group.add(dome);
    this.shieldDome = dome;

    // Terminal desk inside dome
    const desk = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.55, 0.6),
      new THREE.MeshStandardMaterial({ color: 0x064e3b, metalness: 0.6, roughness: 0.3 })
    );
    desk.position.y = 0.28;
    group.add(desk);

    // Holographic screen
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.52, 0.05),
      new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.65 })
    );
    screen.position.set(0, 0.9, -0.15);
    group.add(screen);

    // Scanning laser ring
    const laser = new THREE.Mesh(
      new THREE.TorusGeometry(1.42, 0.03, 8, 36),
      new THREE.MeshBasicMaterial({ color: 0x6ee7b7, transparent: true, opacity: 0.85 })
    );
    laser.rotation.x = Math.PI / 2;
    laser.position.y = 0.6;
    group.add(laser);
    this.scanLaser = laser;

    hub.add(group);
  }

  // Zone 02: Agentic AI & MCP Neural Core (Cyan Neon)
  private buildAiCoreZone(hub: THREE.Group, pos: THREE.Vector3): void {
    const group = new THREE.Group();
    group.position.copy(pos);
    this.createPlatform(hub, pos, 0x00f0ff, 2.8);

    // Pulsing octahedron core
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.95, 0),
      new THREE.MeshStandardMaterial({
        color: 0x00f0ff,
        emissive: 0x00f0ff,
        emissiveIntensity: 0.85,
        metalness: 0.4,
        roughness: 0.15,
        transparent: true,
        opacity: 0.9,
      })
    );
    core.position.y = 1.95;
    group.add(core);
    this.aiCore = core;

    // Outer halo ring
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(1.55, 0.035, 10, 48),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.55 })
    );
    halo.rotation.x = Math.PI / 2.6;
    halo.position.y = 1.95;
    group.add(halo);

    // Orbiting satellite nodes + laser beams
    const nodeGeo = new THREE.SphereGeometry(0.16, 12, 12);
    const nodeMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9 });
    const count = 4;
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(nodeGeo, nodeMat);
      group.add(mesh);

      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 1.95, 0),
        new THREE.Vector3(1.8, 1.95, 0),
      ]);
      const beam = new THREE.Line(
        lineGeo,
        new THREE.LineBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.5 })
      );
      group.add(beam);

      this.orbitNodes.push({
        mesh,
        beam,
        angle: (i / count) * Math.PI * 2,
        radius: 1.95,
        speed: 0.65 + (i % 2) * 0.25,
        yOffset: (i % 2 === 0 ? 1 : -1) * 0.35,
      });
    }

    hub.add(group);
  }

  // Zone 03: Full-Stack & DevOps Bridge (Electric Blue)
  private buildBridgeZone(hub: THREE.Group, pos: THREE.Vector3): void {
    const group = new THREE.Group();
    group.position.copy(pos);
    this.createPlatform(hub, pos, 0x3b82f6, 3.2);

    // Curved triple-monitor workstation
    const monitorMat = new THREE.MeshBasicMaterial({
      color: 0x60a5fa,
      transparent: true,
      opacity: 0.72,
    });
    const monitorGeo = new THREE.BoxGeometry(0.75, 0.48, 0.05);
    [-0.82, 0, 0.82].forEach((offsetX, idx) => {
      const mon = new THREE.Mesh(monitorGeo, monitorMat);
      mon.position.set(offsetX, 1.05, idx === 1 ? -0.15 : 0.05);
      mon.rotation.y = idx === 0 ? 0.35 : idx === 2 ? -0.35 : 0;
      group.add(mon);
    });

    // Desk
    const desk = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.12, 0.85),
      new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.6, roughness: 0.3 })
    );
    desk.position.set(0, 0.6, 0.1);
    group.add(desk);

    // CI/CD pipeline rail
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 0.06, 0.12),
      new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.55 })
    );
    rail.position.set(0, 0.2, 0.95);
    group.add(rail);

    // Moving CI/CD blocks
    const blockGeo = new THREE.BoxGeometry(0.28, 0.24, 0.24);
    const blockColors = [0x3b82f6, 0x38bdf8, 0x10b981, 0x60a5fa];
    for (let i = 0; i < 4; i++) {
      const block = new THREE.Mesh(
        blockGeo,
        new THREE.MeshStandardMaterial({
          color: blockColors[i],
          emissive: blockColors[i],
          emissiveIntensity: 0.35,
        })
      );
      block.position.set(-1.1 + i * 0.72, 0.35, 0.95);
      group.add(block);
      this.ciBlocks.push(block);
    }

    hub.add(group);
  }

  // Zone 04: FinTech & Quant Deck (Amber Gold)
  private buildQuantZone(hub: THREE.Group, pos: THREE.Vector3): void {
    const group = new THREE.Group();
    group.position.copy(pos);
    this.createPlatform(hub, pos, 0xf59e0b, 3.2);

    const heights = [0.65, 1.05, 0.82, 1.45, 1.18, 1.75, 1.52];
    const linePoints: THREE.Vector3[] = [];
    heights.forEach((h, i) => {
      const x = -1.05 + i * 0.35;
      const isUp = i === 0 || h >= heights[i - 1];
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 1, 0.2),
        new THREE.MeshStandardMaterial({
          color: isUp ? 0xf59e0b : 0xf43f5e,
          emissive: isUp ? 0xd97706 : 0xe11d48,
          emissiveIntensity: 0.4,
          metalness: 0.5,
          roughness: 0.25,
        })
      );
      bar.scale.y = h;
      bar.position.set(x, h / 2, 0);
      group.add(bar);
      this.candles.push({ mesh: bar, baseScale: h, phase: i * 0.7 });
      linePoints.push(new THREE.Vector3(x, h + 0.25, 0));
    });

    const trendLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(linePoints),
      new THREE.LineBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.9 })
    );
    group.add(trendLine);

    hub.add(group);
  }

  // Animated Data Packets between Core & Outer Zones
  private buildPackets(hub: THREE.Group): void {
    const coreTop = new THREE.Vector3(0, 1.5, 0);
    const targets = [
      { pos: new THREE.Vector3(-4.2, 0.9, -2.6), color: 0x10b981 },
      { pos: new THREE.Vector3(-3.8, 0.9, 3.2), color: 0x3b82f6 },
      { pos: new THREE.Vector3(4.2, 0.9, 2.2), color: 0xf59e0b },
    ];

    const packetGeo = new THREE.SphereGeometry(0.08, 8, 8);
    targets.forEach((t, idx) => {
      // Static guide line
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([coreTop, t.pos]),
        new THREE.LineBasicMaterial({ color: t.color, transparent: true, opacity: 0.26 })
      );
      hub.add(line);

      // Two moving packets per link
      for (let j = 0; j < 2; j++) {
        const mesh = new THREE.Mesh(packetGeo, new THREE.MeshBasicMaterial({ color: t.color }));
        hub.add(mesh);
        this.packets.push({
          mesh,
          start: j === 0 ? coreTop.clone() : t.pos.clone(),
          end: j === 0 ? t.pos.clone() : coreTop.clone(),
          speed: 0.35 + idx * 0.08,
          offset: j * 0.5 + idx * 0.17,
        });
      }
    });
  }

  // Ambient low-poly star/data dust particles
  private buildParticles(scene: THREE.Scene): void {
    const count = 260;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 44;
      positions[i * 3 + 1] = Math.random() * 18 - 2;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 44;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0x7dd3fc,
      size: 0.09,
      transparent: true,
      opacity: 0.55,
      sizeAttenuation: true,
    });
    const pts = new THREE.Points(geo, mat);
    this.particles = pts;
    scene.add(pts);
  }

  private setupScrollChoreography(): void {
    const container = this.containerRef.nativeElement;

    // Master timeline scrubbed across entire 3D track
    const tl = gsap.timeline({
      defaults: { ease: 'power1.inOut' },
      scrollTrigger: {
        trigger: container,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1.15,
        onUpdate: (self) => {
          const p = self.progress;
          const idx = Math.min(this.zones.length - 1, Math.floor(p * this.zones.length));
          if (idx !== this.activeZoneIndex || Math.abs(p - this.scrollProgress) > 0.01) {
            this.ngZone.run(() => {
              this.scrollProgress = p;
              this.activeZoneIndex = idx;
              this.cdr.markForCheck();
            });
          }
        },
      },
    });

    // Hero -> Zone 1 (Vault)
    tl.to(this.cameraRig, { x: -1.2, y: 4.1, z: 3.4, lx: -4.2, ly: 0.85, lz: -2.6, duration: 1 })
      // Zone 1 -> Zone 2 (AI Core)
      .to(this.cameraRig, { x: 4.4, y: 4.6, z: 4.8, lx: 0, ly: 1.65, lz: 0, duration: 1 })
      // Zone 2 -> Zone 3 (Bridge)
      .to(this.cameraRig, { x: -0.6, y: 3.9, z: 9.2, lx: -3.8, ly: 0.8, lz: 3.2, duration: 1 })
      // Zone 3 -> Zone 4 (Quant)
      .to(this.cameraRig, { x: 8.6, y: 4.1, z: 6.8, lx: 4.2, ly: 0.9, lz: 2.2, duration: 1 })
      // Zone 4 -> Finale Zoom-Out + Sunrise Shift
      .to(this.cameraRig, {
        x: 11.5,
        y: 9.5,
        z: 14.5,
        lx: 0,
        ly: 0.4,
        lz: 0,
        sunrise: 1,
        duration: 1.2,
      });

    this.timeline = tl;
    if (tl.scrollTrigger) {
      this.scrollTriggers.push(tl.scrollTrigger);
    }
  }

  private readonly animate = (): void => {
    this.rafId = requestAnimationFrame(this.animate);
    if (!this.renderer || !this.scene || !this.camera || !this.hubGroup) return;

    const elapsed = this.clock.getElapsedTime();

    // Smooth mouse parallax tilt
    this.pointerCurrent.x += (this.pointerTarget.x - this.pointerCurrent.x) * 0.05;
    this.pointerCurrent.y += (this.pointerTarget.y - this.pointerCurrent.y) * 0.05;

    // Gentle levitation of entire Command Center
    this.hubGroup.position.y = Math.sin(elapsed * 0.85) * 0.14;
    this.hubGroup.rotation.y = this.pointerCurrent.x * 0.06;
    this.hubGroup.rotation.x = this.pointerCurrent.y * 0.035;

    // Zone 01: Shield dome + scanning laser
    if (this.shieldDome) {
      this.shieldDome.rotation.y = elapsed * 0.35;
      this.shieldDome.rotation.x = Math.sin(elapsed * 0.4) * 0.1;
    }
    if (this.scanLaser) {
      this.scanLaser.position.y = 1.1 + Math.sin(elapsed * 1.9) * 0.85;
    }

    // Zone 02: AI Core pulse + orbiting satellite nodes & laser beams
    if (this.aiCore) {
      this.aiCore.rotation.y = elapsed * 0.6;
      this.aiCore.rotation.z = elapsed * 0.35;
      const pulse = 1 + Math.sin(elapsed * 2.6) * 0.08;
      this.aiCore.scale.setScalar(pulse);
    }
    this.orbitNodes.forEach((node) => {
      const a = node.angle + elapsed * node.speed;
      const nx = Math.cos(a) * node.radius;
      const nz = Math.sin(a) * node.radius;
      const ny = 1.95 + Math.sin(elapsed * 1.5 + node.angle) * node.yOffset;
      node.mesh.position.set(nx, ny, nz);

      const posAttr = node.beam.geometry.getAttribute('position') as THREE.BufferAttribute;
      posAttr.setXYZ(1, nx, ny, nz);
      posAttr.needsUpdate = true;
    });

    // Zone 03: CI/CD pipeline blocks flowing
    this.ciBlocks.forEach((block, idx) => {
      const t = ((elapsed * 0.38 + idx * 0.25) % 1) * 2.2 - 1.1;
      block.position.x = t;
    });

    // Zone 04: Candlestick pulse animation
    this.candles.forEach((c) => {
      const s = c.baseScale * (0.88 + Math.sin(elapsed * 1.7 + c.phase) * 0.18);
      c.mesh.scale.y = s;
      c.mesh.position.y = s / 2;
    });

    // Animated data packets
    this.packets.forEach((p) => {
      const t = (elapsed * p.speed + p.offset) % 1;
      p.mesh.position.lerpVectors(p.start, p.end, t);
      p.mesh.position.y += Math.sin(t * Math.PI) * 0.55;
    });

    // Ambient particle drift
    if (this.particles) {
      this.particles.rotation.y = elapsed * 0.018;
    }

    // Apply camera rig from GSAP ScrollTrigger
    this.camera.position.set(this.cameraRig.x, this.cameraRig.y, this.cameraRig.z);
    this.camera.lookAt(this.cameraRig.lx, this.cameraRig.ly, this.cameraRig.lz);

    // Sunrise background transition (#050811 -> #0f172a / #1e293b)
    this.bgCurrent.lerpColors(this.bgVoid, this.bgSunrise, this.cameraRig.sunrise);
    this.scene.background = this.bgCurrent;
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.copy(this.bgCurrent);
    }
    if (this.sunriseVeilRef?.nativeElement) {
      this.sunriseVeilRef.nativeElement.style.opacity = String(this.cameraRig.sunrise);
    }
    if (this.rimLights.amber) {
      this.rimLights.amber.intensity = 16 + this.cameraRig.sunrise * 14;
    }

    this.renderer.render(this.scene, this.camera);
  };

  private disposeScene(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('pointermove', this.handlePointerMove);

    this.timeline?.kill();
    this.timeline = undefined;
    this.scrollTriggers.forEach((st) => st.kill());
    this.scrollTriggers = [];

    if (this.scene) {
      this.scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Points) {
          obj.geometry?.dispose();
          const mat = obj.material;
          if (Array.isArray(mat)) {
            mat.forEach((m) => m.dispose());
          } else {
            mat?.dispose();
          }
        }
      });
      this.scene.clear();
      this.scene = undefined;
    }

    this.renderer?.dispose();
    this.renderer = undefined;
    this.camera = undefined;
    this.hubGroup = undefined;
    this.orbitNodes = [];
    this.ciBlocks = [];
    this.candles = [];
    this.packets = [];
  }

  ngOnDestroy(): void {
    window.removeEventListener('resize', this.handleResize);
    this.disposeScene();
  }
}
