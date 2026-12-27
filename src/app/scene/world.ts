import * as THREE from 'three';
import { BASE, Building, LEVEL } from './building';
import { Gate } from './gate';
import { INK, Kit, PAPER, Paints, drawing } from './kit';

const FRONT = -74;
const PAVING = 0xb9bdc6;

export interface WorldState {
  /** Progress through the arrival: far view, key, gate swinging, walk in, front opening. 0 to 1. */
  arrival: number;
  /** Where the reader is in the building. 0 = whole building, 1 = ground floor, 2..6 = floors 1 to 5, 7 = terrace. */
  level: number;
  /** Position within the current floor, -1 to 1. Lets the camera drift as you read. */
  drift: number;
  /** Raw scroll distance in screens. Drives everything that keeps moving. */
  scroll: number;
}

interface Shot {
  at: [number, number, number];
  look: [number, number, number];
  /** Share of the screen width the scene is pushed to the right, to clear the boards. */
  shift: number;
}

interface Hour {
  top: string;
  low: string;
  sun: string;
  power: number;
  fill: number;
  night: number;
}

/** Clear morning at the gate, night on the terrace. */
const HOURS: Hour[] = [
  { top: '#4f97e6', low: '#e3effb', sun: '#fff1dc', power: 2.5, fill: 0.8, night: 0 },
  { top: '#62a8f0', low: '#e6f2ff', sun: '#fff1dc', power: 2.7, fill: 0.9, night: 0 },
  { top: '#7fc6ff', low: '#dff1ff', sun: '#fff3dd', power: 3, fill: 1.05, night: 0 },
  { top: '#74bdff', low: '#e9f5ff', sun: '#fff6e6', power: 3.1, fill: 1.1, night: 0 },
  { top: '#79b4ff', low: '#ffe9b8', sun: '#ffe3a6', power: 2.9, fill: 1, night: 0.05 },
  { top: '#7f86ea', low: '#ffb27c', sun: '#ffab6b', power: 2.4, fill: 0.8, night: 0.35 },
  { top: '#40348f', low: '#e8697f', sun: '#ff7f7a', power: 1.4, fill: 0.5, night: 0.75 },
  { top: '#0e0a2e', low: '#43328a', sun: '#8f94ff', power: 0.7, fill: 0.28, night: 1 },
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const span = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** A photo studio's worth of soft boxes, so brass and steel have something to reflect. */
function studio(): THREE.Scene {
  const s = new THREE.Scene();
  s.background = new THREE.Color(0x8f8ab8);
  const box = (w: number, h: number, at: [number, number, number], power: number, tint = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(...at);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  box(5, 9, [-6, 3, 7], 4.5);
  box(2.2, 10, [2.5, 0, 9], 2.6);
  box(3, 8, [8, 2, 3], 3.6);
  box(9, 5, [0, 9, 2], 4.5, 0xfff4e0);
  box(9, 3, [0, -8, 4], 0.8, 0xc3c6ff);
  return s;
}

/** Soft streaky cloud, drawn once from layered noise and fading out at the edges. */
function cloudCover(): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  return drawing(w, h, (g) => {
    let seed = 7;
    const table = Array.from({ length: 4096 }, () => (seed = (seed * 16807) % 2147483647) / 2147483647);
    const at = (x: number, y: number) => table[(y & 63) * 64 + (x & 63)];
    const noise = (x: number, y: number) => {
      const i = Math.floor(x);
      const j = Math.floor(y);
      const u = ease(x - i);
      return mix(mix(at(i, j), at(i + 1, j), u), mix(at(i, j + 1), at(i + 1, j + 1), u), ease(y - j));
    };
    const image = g.createImageData(w, h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let sum = 0;
        for (let o = 0, k = 0.5, f = 1; o < 6; o++, k /= 2, f *= 2.03) sum += noise((x / 95 + y / 190) * f + 9 * o, (y / 34) * f + 5 * o) * k;
        const edge = ease(clamp(Math.min(x / 90, (w - x) / 90, y / 50, (h - y) / 70)));
        image.data.set([255, 255, 255, 255 * clamp((sum - 0.5) * 3.6) * edge], (y * w + x) * 4);
      }
    g.putImageData(image, 0, 0);
  });
}

export class World {
  readonly state: WorldState = { arrival: 0, level: 0, drift: 0, scroll: 0 };
  /** Sky colours for the page to paint behind the canvas. */
  sky = { top: HOURS[0].top, low: HOURS[0].low };

  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(30, 1, 0.1, 400);
  private readonly paints = new Paints();
  private readonly gate: Gate;
  private readonly building: Building;
  private readonly sun = new THREE.DirectionalLight(0xffffff, 3);
  private readonly fill = new THREE.HemisphereLight(0xffffff, 0xd9c8e8, 1);
  private readonly room = new THREE.PointLight(0xffe2b0, 0, 14, 1.4);
  private readonly fog = new THREE.Fog(0xffd3bd, 20, 120);
  private readonly stars: THREE.Points;
  private readonly disc: THREE.Mesh<THREE.CircleGeometry, THREE.MeshBasicMaterial>;
  private readonly clouds = new THREE.Group();
  private readonly cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, fog: false, depthWrite: false });
  private readonly eye = new THREE.Vector3();
  private readonly aim = new THREE.Vector3();
  private readonly tint = new THREE.Color();
  private width = 1;
  private height = 1;
  private shadowMark = '';
  private saving = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(studio(), 0.03).texture;
    pmrem.dispose();
    this.scene.fog = this.fog;

    this.sun.castShadow = true;
    const detail = window.innerWidth < 768 ? 1024 : 2048;
    this.sun.shadow.mapSize.set(detail, detail);
    this.sun.shadow.bias = -0.0005;
    this.sun.shadow.normalBias = 0.04;
    this.sun.shadow.radius = 4;
    this.scene.add(this.sun, this.sun.target, this.fill, this.room);

    this.gate = new Gate(this.paints);
    this.building = new Building(this.paints);
    this.building.position.z = FRONT;
    this.scene.add(this.gate, this.building, this.grounds());

    const dots = new Float32Array(900);
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 300; i++) dots.set([(rnd() - 0.5) * 260, 8 + rnd() * 110, FRONT - 130], i * 3);
    this.stars = new THREE.Points(
      new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(dots, 3)),
      new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false, transparent: true, opacity: 0, fog: false }),
    );
    this.disc = new THREE.Mesh(new THREE.CircleGeometry(6, 64), new THREE.MeshBasicMaterial({ color: 0xfff0c9, fog: false, transparent: true }));
    this.scene.add(this.stars, this.disc);
    this.cloudMat.map = cloudCover();
    for (const [x, y, w] of [[-78, 58, 150], [72, 50, 140], [-4, 84, 190]]) {
      const sheet = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.42), this.cloudMat);
      sheet.position.set(x, y, FRONT - 125);
      this.clouds.add(sheet);
    }
    this.scene.add(this.clouds);
  }

  resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, [1.75, 1, 0.75][this.saving]));
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
  }

  /** Called when frames are arriving slowly: first a coarser picture, then no shadows either. False once there is nothing left to give up. */
  lighten(): boolean {
    if (this.saving >= 2) return false;
    this.saving++;
    if (this.saving === 2) this.sun.castShadow = false;
    this.resize(this.width, this.height);
    return true;
  }

  render(): void {
    const { arrival: a, level, scroll } = this.state;
    this.gate.pose(ease(span(a, 0.24, 0.42)), ease(span(a, 0.44, 0.52)), ease(span(a, 0.54, 0.7)));
    this.gate.visible = level < 1;
    this.building.pose(level, level - 1, scroll);
    this.clouds.position.x = scroll * 0.35 - 3;
    this.paintSky(level > 0 ? level : a * 0.6);
    this.placeCamera(a, level);
    // Redrawing shadows is the heaviest part of a frame, so it only happens once things have moved enough to notice.
    const mark = `${Math.round(a * 70)}/${Math.round(level * 34)}/${Math.round(scroll * 7)}`;
    if (mark !== this.shadowMark) {
      this.shadowMark = mark;
      this.renderer.shadowMap.needsUpdate = true;
    }
    this.renderer.render(this.scene, this.camera);
  }

  dispose(): void {
    this.scene.traverse((o) => {
      if (o instanceof THREE.Mesh || o instanceof THREE.Points) {
        o.geometry.dispose();
        (Array.isArray(o.material) ? o.material : [o.material]).forEach((m: THREE.Material) => m.dispose());
      }
    });
    this.scene.environment?.dispose();
    this.renderer.dispose();
  }

  private paintSky(hour: number): void {
    const i = Math.min(HOURS.length - 2, Math.floor(hour));
    const t = clamp(hour - i);
    const a = HOURS[i];
    const b = HOURS[i + 1];
    const blend = (x: string, y: string) => this.tint.set(x).lerp(new THREE.Color(y), t);
    this.sky = { top: `#${blend(a.top, b.top).getHexString()}`, low: `#${blend(a.low, b.low).getHexString()}` };
    this.fog.color.set(this.sky.low);
    const n = mix(a.night, b.night, t);
    this.sun.color.copy(blend(a.sun, b.sun));
    this.sun.intensity = mix(a.power, b.power, t);
    const f = mix(a.fill, b.fill, t);
    this.fill.intensity = f * 1.3;
    this.scene.environmentIntensity = f * 0.75;
    this.paints.setNight(n);
    this.room.intensity = n * 34;
    (this.stars.material as THREE.PointsMaterial).opacity = span(n, 0.6, 1);
    this.cloudMat.opacity = 0.85 * (1 - span(n, 0.2, 0.8));
    // One disc plays both sun and moon: it sets low at dusk, then rises pale.
    const moon = span(hour, 6, 7);
    this.disc.position.set(mix(26, 58, hour / 7), moon > 0 ? mix(-8, 50, moon) : mix(16, 58, Math.sin(clamp(hour / 6) * Math.PI)), FRONT - 100);
    this.disc.material.color.set(moon > 0 ? 0xf4f1ff : hour > 4 ? 0xffd08a : 0xfff0c9);
    this.disc.scale.setScalar(moon > 0 ? 0.8 : 1.2);
  }

  private shots(): { gate: Shot; lock: Shot; way: Shot; whole: Shot; floor: (n: number) => Shot; roof: Shot } {
    const tall = this.width / this.height < 0.9;
    const d = (view: number) => view / 2 / Math.tan(THREE.MathUtils.degToRad(15));
    const side = tall ? 0 : 0.235;
    return {
      // Wide screens see the whole gate, tall ones the spire and the way in.
      gate: tall
        ? { at: [4.4, 5, Math.max(30, 9 / Math.tan(THREE.MathUtils.degToRad(15)) / (this.width / this.height))], look: [4.4, 1.4, 0], shift: 0 }
        : { at: [3, 3.2, Math.max(36, 16 / Math.tan(THREE.MathUtils.degToRad(15)) / (this.width / this.height))], look: [-1, 2.6, 0], shift: 0 },
      lock: { at: [1.9, 2.9, 5.4], look: [0, 1.95, 0.5], shift: 0 },
      way: { at: [0, 3.2, -9], look: [0, 8, FRONT], shift: 0 },
      // From the corner, so the front and the side both show.
      whole: { at: [tall ? 17 : 24, 7.5, FRONT + d(31)], look: [0, 12.6, FRONT - 2], shift: tall ? 0 : 0.12 },
      floor: (n) => {
        const y = BASE + n * LEVEL + 1.75;
        return { at: [tall ? -1.2 : -3.6, y + 1.2, FRONT + d(tall ? 11 : 8.9)], look: [tall ? 0 : 0.25, y, FRONT - 2.5], shift: side };
      },
      roof: { at: [-3, BASE + LEVEL * 6 + 2.1, FRONT + d(tall ? 21 : 14.5)], look: [0, BASE + LEVEL * 6 + (tall ? 0.5 : 1.9), FRONT - 3], shift: 0 },
    };
  }

  private placeCamera(a: number, level: number): void {
    const s = this.shots();
    let from: Shot;
    let to: Shot;
    let t: number;
    if (level <= 0) {
      if (a < 0.24) [from, to, t] = [s.gate, s.lock, span(a, 0.02, 0.24)];
      else if (a < 0.56) [from, to, t] = [s.lock, s.lock, 0];
      else if (a < 0.8) [from, to, t] = [s.lock, s.way, span(a, 0.56, 0.8)];
      else [from, to, t] = [s.way, s.whole, span(a, 0.8, 1)];
    } else {
      const i = Math.min(6, Math.floor(level));
      const at = (n: number) => (n === 0 ? s.whole : n === 7 ? s.roof : s.floor(n - 1));
      [from, to, t] = [at(i), at(Math.min(7, i + 1)), level - i];
    }
    const e = ease(clamp(t));
    this.eye.set(...from.at).lerp(this.aim.set(...to.at), e);
    // Walking through the gate, swing back to the centre line before passing the leaves.
    if (from === s.lock && to === s.way) this.eye.x = mix(1.9, 0, ease(span(t, 0, 0.35)));
    this.eye.x += this.state.drift * 0.75;
    this.eye.y -= this.state.drift * 0.25;
    this.camera.position.copy(this.eye);
    this.aim.set(...from.look).lerp(new THREE.Vector3(...to.look), e);
    this.camera.lookAt(this.aim);
    const shift = mix(from.shift, to.shift, e);
    this.camera.setViewOffset(this.width, this.height, -this.width * shift, 0, this.width, this.height);

    // Shadows and room light travel with the reader.
    const near = level > 0 ? new THREE.Vector3(0, this.aim.y, FRONT - 3) : new THREE.Vector3(0, 3, a > 0.8 ? FRONT : -4);
    const reach = level > 0.6 ? 11 : a > 0.8 ? 34 : 20;
    const cam = this.sun.shadow.camera;
    if (cam.right !== reach) {
      cam.left = cam.bottom = -reach;
      cam.right = cam.top = reach;
      cam.far = 120;
      cam.updateProjectionMatrix();
    }
    this.sun.target.position.copy(near);
    if (level > 0 || a > 0.8) this.sun.position.set(near.x - 16, near.y + 17, near.z + 30);
    else this.sun.position.set(16, 24, 20);
    this.room.position.set(0.6, this.aim.y + 1, FRONT - 1.6);
    const back = Math.max(0, s.gate.at[2] - 28) * (1 - span(a, 0.1, 0.24));
    this.fog.near = back + mix(55, 70, span(a, 0.55, 0.95));
    this.fog.far = back + mix(200, 230, span(a, 0.55, 0.95));
  }

  private grounds(): Kit {
    const k = new Kit(this.paints);
    const p = this.paints;
    k.box(420, 0.1, 420, p.surface('grass', 0x7dad62, 3), [0, -0.12, -120]);
    k.box(120, 0.1, 90, p.surface('paving', PAVING, 6), [0, -0.08, 44.6]);
    k.box(9, 0.1, 82, p.surface('asphalt', 0x9da2ad, 3), [0, -0.06, -36]);
    for (const s of [-1, 1]) k.box(0.3, 0.2, 72, p.matte(PAPER), [s * 4.6, 0, -37]);
    for (let i = 0; i < 9; i++) k.box(0.18, 0.02, 2.4, p.matte(0xffffff), [0, 0, -5 - i * 7]);
    k.rod(9.5, 0.12, p.matte(PAVING, 1), [0, -0.02, -46], undefined, 9.5, 64);
    // Fountain in the forecourt
    k.rod(2.5, 0.5, p.matte(PAPER), [0, 0.25, -46], undefined, 2.5, 48);
    k.rod(2.2, 0.08, p.matte(0x6fb6ff, 0.15), [0, 0.5, -46], undefined, 2.2, 48);
    k.rod(0.24, 1.3, p.brass, [0, 1, -46], undefined, 0.12);
    k.rod(0.4, 0.1, p.brass, [0, 1.65, -46], undefined, 0.85, 32);
    // Water, forecourt parking and beds by the drive
    for (let i = 0; i < 8; i++) {
      const t = (i / 8) * Math.PI * 2;
      k.rod(0.03, 0.9, p.matte(0xd8ecff, 0.2), [Math.cos(t) * 1.15, 0.95, -46 + Math.sin(t) * 1.15], [Math.sin(t) * 0.55, 0, -Math.cos(t) * 0.55], 0.015, 6);
    }
    k.box(8, 0.1, 13, p.surface('asphalt', 0x9da2ad, 3), [13.4, -0.05, -56]);
    for (let i = 0; i < 5; i++) k.box(5, 0.02, 0.12, p.matte(0xffffff), [14.6, 0.02, -61.6 + i * 2.8]);
    k.car(0x2459ff, [14.4, 0, -60.2], -Math.PI / 2);
    k.car(0xf3f4f6, [14.4, 0, -54.6], -Math.PI / 2);
    k.car(0xe2352b, [-6.9 + 9.1, 0, -30], Math.PI);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.shrubs(3.6, [s * (13 + i * 5), 0.15, -68.5], 1, 0xff9ab0);
    for (let i = 0; i < 7; i++)
      for (const s of [-1, 1]) {
        // The right side stays low so the building can be seen from its corner.
        if (s < 0) k.tree([-7.6, 0, -9 - i * 8], 1.1 + (i % 3) * 0.12, i % 2 ? 0x4d8440 : 0x6a9c4a);
        else k.soft(1, 0.8, 5.6, p.matte(0x4d8440, 1), [7, 0.4, -9 - i * 8], undefined, 0.3);
        k.rod(0.05, 3, p.matte(INK), [s * 5.3, 1.5, -13 - i * 8]);
        k.ball(0.22, p.lamp(0xffe3a1, 0.7, 3), [s * 5.3, 3.1, -13 - i * 8]);
      }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.tree([s * (14.5 + i * 3.6), 0, FRONT - 3 - (i % 2) * 5], 1.3 + (i % 2) * 0.3, 0x268a5c);
    // The rest of the city
    const tones = [0xb3c3d8, 0xa3b6cf, 0xc3d0e0];
    for (let i = 0; i < 26; i++) {
      const x = -98 + i * 7.9 + ((i * 13) % 5);
      const h = 9 + ((i * 37) % 23);
      const z = FRONT - 40 - ((i * 29) % 34);
      if (Math.abs(x) < 7) continue;
      const w = 5.5 + (i % 3);
      k.box(w, h, 6, p.matte(tones[i % 3]), [x, h / 2, z]);
      for (let r = 0; r < Math.floor(h / 2.6); r++)
        for (let c = 0; c < 3; c++)
          if ((r * 5 + c * 3 + i) % 4) k.box(0.95, 1.1, 0.1, p.lamp(0xffe0a0, 0.12, 1.5), [x - w / 3.2 + (c * w) / 3.2, 2 + r * 2.5, z + 3.02]);
    }
    return k.bake();
  }
}
