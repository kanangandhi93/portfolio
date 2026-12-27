import * as THREE from 'three';
import { CHARCOAL, FONT, INK, Kit, PAPER, Paints, drawing } from './kit';

/** Things that move with the page. `t` is the scroll distance in screens, so everything runs backwards too. */
type Step = (part: THREE.Group, t: number) => void;
type Build = (k: Kit) => void;

const wave = (t: number, speed = 1, shift = 0) => Math.sin(t * speed + shift);
/** 0 to 1 and round again. */
const loop = (t: number) => t - Math.floor(t);
const clamp = (v: number) => Math.min(1, Math.max(0, v));

type Ctx = CanvasRenderingContext2D;
const write = (g: Ctx, s: string, x: number, y: number, size: number, color: string, max: number, align: CanvasTextAlign = 'left') => {
  g.fillStyle = color;
  g.font = `800 ${size}px ${FONT}`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(s, x, y, max);
};

/** The furniture and moving parts of one floor, on top of what the room already has. */
class Furnishing {
  readonly group = new THREE.Group();
  readonly still: Kit;
  private readonly moving: { part: THREE.Group; step: Step }[] = [];

  constructor(readonly p: Paints) {
    this.still = new Kit(p);
  }

  /** A part with its own motion. */
  mover(build: Build, step: Step, parent: THREE.Object3D = this.group): THREE.Group {
    const kit = new Kit(this.p);
    build(kit);
    const part = new THREE.Group();
    part.add(kit.bake());
    parent.add(part);
    this.moving.push({ part, step });
    return part;
  }

  close(): this {
    this.group.add(this.still.bake());
    this.step(0);
    return this;
  }

  step(t: number): void {
    for (const m of this.moving) m.step(m.part, t);
  }

  clock(at: [number, number, number]): void {
    const { p, still: k } = this;
    k.rod(0.36, 0.07, p.lit(INK, 0.3), at, [Math.PI / 2, 0, 0], 0.36, 36);
    k.rod(0.31, 0.02, p.lit(PAPER, 0.8), [at[0], at[1], at[2] + 0.04], [Math.PI / 2, 0, 0], 0.31, 36);
    for (let i = 0; i < 12; i++) k.box(0.02, 0.05, 0.01, p.lit(INK, 0.3), [at[0] + Math.sin(i * 0.5236) * 0.26, at[1] + Math.cos(i * 0.5236) * 0.26, at[2] + 0.055], [0, 0, -i * 0.5236]);
    for (const [len, w, speed] of [[0.23, 0.022, 6.283], [0.15, 0.03, 0.5236]])
      this.mover(
        (m) => m.box(w, len, 0.012, p.lit(0xe2352b, 0.6), [0, len / 2, 0]),
        (g, t) => {
          g.position.set(at[0], at[1], at[2] + 0.07);
          g.rotation.z = -t * speed;
        },
      );
  }

  /** A small helper robot. */
  robot(color: number, step: Step): void {
    const { p } = this;
    this.mover((m) => {
      m.soft(0.5, 0.52, 0.42, p.lit(color), [0, 0.45, 0], undefined, 0.12);
      m.soft(0.44, 0.32, 0.36, p.lit(PAPER, 0.7), [0, 0.92, 0], undefined, 0.12);
      m.soft(0.34, 0.16, 0.04, p.lit(INK, 0.2), [0, 0.92, 0.18], undefined, 0.02);
      for (const s of [-1, 1]) {
        m.ball(0.035, p.lamp(0x7fffd0, 1, 2.4), [s * 0.08, 0.92, 0.205]);
        m.rod(0.12, 0.1, p.lit(INK, 0.3), [s * 0.24, 0.13, 0], [0, 0, Math.PI / 2], 0.12, 18);
        m.soft(0.09, 0.34, 0.1, p.lit(color), [s * 0.31, 0.48, 0.04], [-0.35, 0, 0], 0.04);
      }
      m.rod(0.015, 0.2, p.steel, [0, 1.17, 0], undefined, 0.015, 8);
      m.ball(0.045, p.lamp(0xff5a47, 1, 2.4), [0, 1.29, 0]);
    }, step);
  }

  mug(at: [number, number, number], color: number): void {
    this.still.rod(0.05, 0.12, this.p.lit(color), at, undefined, 0.058, 14);
    this.still.put(new THREE.TorusGeometry(0.035, 0.01, 6, 12), this.p.lit(color), [at[0] + 0.065, at[1], at[2]]);
  }

  picture(w: number, h: number, at: [number, number, number], turn: number, paint: (g: Ctx) => void, px = 300): void {
    this.still.screen(w, h, this.p.picture(drawing(Math.round(px * w), Math.round(px * h), paint), 0.5, 0.85), at, turn, false);
  }
}

// ---------------------------------------------------------------- Ground floor
function lobby(s: Furnishing): void {
  const { p, still: k } = s;
  s.clock([-3.3, 2.72, -6.42]);
  s.picture(1.7, 1.45, [2.7, 2.35, -6.42], 0, (g) => {
    g.fillStyle = '#1b1440';
    g.fillRect(0, 0, 510, 435);
    ['5  About', '4  Other work', '3  Hackathons', '2  QA', '1  Security', 'G  You are here'].forEach((line, i) => write(g, line, 36, 50 + i * 68, 44, i === 5 ? '#ffd46a' : '#ffffff', 440));
  });
  // On the desk: screen, visitor book, flowers, bell
  k.screen(0.62, 0.4, p.lit(0x9ed3ff, 0.8), [0.35, 1.52, -3.55], Math.PI);
  k.soft(0.4, 0.04, 0.3, p.lit(0xe2352b), [-1.45, 1.17, -3.2], [0, 0.15, 0], 0.01);
  k.rod(0.07, 0.24, p.lit(0x9ed3ff), [-1.9, 1.27, -3.4], undefined, 0.1, 14);
  for (let i = 0; i < 7; i++) k.ball(0.075, p.lit([0xff7a5f, 0xffd566, 0xffffff][i % 3]), [-1.9 + Math.cos(i * 0.9) * 0.13, 1.5 + (i % 3) * 0.06, -3.4 + Math.sin(i * 0.9) * 0.13]);
  k.rod(0.07, 0.05, p.brass, [-0.65, 1.18, -3.15], undefined, 0.02, 18);
  for (let i = 0; i < 9; i++) k.box(0.03, 0.85, 0.02, p.brass, [-1.95 + i * 0.34, 0.55, -2.99]);
  // Water cooler, umbrella stand, magazines, wall lights, floor inlay
  k.soft(0.42, 1, 0.42, p.lit(PAPER, 0.6), [-3.9, 0.5, -4.1], undefined, 0.05);
  k.rod(0.17, 0.42, p.lit(0x8fd0ff, 0.6), [-3.9, 1.22, -4.1]);
  k.rod(0.16, 0.55, p.brass, [-3.85, 0.28, -2.7], undefined, 0.18, 18);
  for (const x of [-0.05, 0.05]) k.rod(0.03, 0.8, p.lit(x > 0 ? 0xe2352b : 0x2459ff), [-3.85 + x, 0.65, -2.7], [0, 0, x * 3], 0.05, 10);
  k.soft(0.3, 0.02, 0.22, p.lit(0xffd566), [2.55, 0.46, -3.65], [0, 0.4, 0], 0.005);
  for (const x of [1.35, 4.05]) k.rod(0.1, 0.4, p.lamp(0xffe3a1, 0.7, 2.2), [x, 2.2, -6.38], undefined, 0.14, 16);
  // Pendant lamps sway either side of the desk
  [-2.45, 1].forEach((x, i) =>
    s.mover(
      (m) => {
        m.rod(0.012, 0.7, p.lit(INK), [0, -0.35, 0], undefined, 0.012, 6);
        m.rod(0.22, 0.2, p.brass, [0, -0.78, 0], undefined, 0.06, 24);
        m.ball(0.09, p.lamp(0xffe3a1, 1, 2.6), [0, -0.88, 0]);
      },
      (g, t) => {
        g.position.set(x, 3.4, -3.3);
        g.rotation.z = wave(t, 5, i * 0.8) * 0.12;
      },
    ),
  );
  // Turnstiles that swing, and a visitor who walks up to them
  for (const x of [-3.1, -1.9]) {
    k.soft(0.26, 0.95, 0.75, p.lit(INK, 0.3), [x, 0.48, -1.7], undefined, 0.08);
    k.box(0.16, 0.03, 0.3, p.lamp(0x46e29a, 1, 2.2), [x, 0.97, -1.6]);
  }
  s.mover((m) => m.box(0.92, 0.5, 0.03, p.lit(0x9ed3ff, 0.7), [0.46, 0, 0]), (g, t) => {
    g.position.set(-2.97, 0.65, -1.7);
    g.rotation.y = clamp(wave(t, 4)) * 1.4;
  });
  s.mover((m) => {
    m.person(0x0c8f58, [0, 0, 0], 0, false, 0xd09a6e);
    m.soft(0.34, 0.26, 0.1, p.lit(0x8a5636), [0.34, 0.62, 0.05], undefined, 0.03);
  }, (g, t) => {
    g.position.set(1.6 + wave(t, 2.4) * 1.3, Math.abs(wave(t, 14)) * 0.04, -1.6);
    g.rotation.y = Math.cos(t * 2.4) > 0 ? Math.PI / 2 : -Math.PI / 2;
  });
  camera(s, [4, 3.2, -5.9]);
}

/** A ceiling camera that keeps looking round. */
function camera(s: Furnishing, at: [number, number, number]): void {
  const { p } = s;
  s.still.rod(0.09, 0.14, p.lit(PAPER), [at[0], at[1] + 0.12, at[2]]);
  s.mover((m) => {
    m.soft(0.2, 0.18, 0.42, p.lit(PAPER, 0.7), [0, 0, 0.1], undefined, 0.05);
    m.rod(0.065, 0.06, p.lit(INK), [0, 0, 0.33], [Math.PI / 2, 0, 0]);
    m.ball(0.02, p.lamp(0xff5a47, 1, 2.6), [0.07, 0.06, 0.31]);
  }, (g, t) => {
    g.position.set(...at);
    g.rotation.set(0.35, -0.5 + wave(t, 3) * 0.8, 0, 'YXZ');
  });
}

// ---------------------------------------------------------------- Security
function security(s: Furnishing): void {
  const { p, still: k } = s;
  // Radar table with a turning sweep
  k.rod(0.72, 0.1, p.lit(INK, 0.3), [1.3, 0.86, -2.1], undefined, 0.72, 40);
  k.rod(0.12, 0.8, p.lit(INK, 0.3), [1.3, 0.42, -2.1], undefined, 0.2);
  k.rod(0.64, 0.02, p.lit(0x0b3d2a, 0.9), [1.3, 0.92, -2.1], undefined, 0.64, 40);
  for (const r of [0.2, 0.4, 0.6]) k.put(new THREE.TorusGeometry(r, 0.008, 6, 40), p.lamp(0x46e29a, 0.9, 2), [1.3, 0.935, -2.1], [Math.PI / 2, 0, 0]);
  for (const [x, z] of [[0.3, 0.1], [-0.2, 0.35], [-0.35, -0.2]]) k.ball(0.035, p.lamp(0xff5a47, 1, 2.6), [1.3 + x, 0.95, -2.1 + z]);
  s.mover((m) => {
    const wedge = new THREE.CircleGeometry(0.6, 16, 0, 0.8);
    m.put(wedge, p.lamp(0x46e29a, 0.9, 2), [0, 0, 0], [-Math.PI / 2, 0, 0]);
  }, (g, t) => {
    g.position.set(1.3, 0.94, -2.1);
    g.rotation.y = -t * 6;
  });
  // Beacon over the vault and beams that sweep in front of it
  k.rod(0.16, 0.08, p.lit(INK), [2.75, 3.12, -6.2]);
  s.mover((m) => {
    m.rod(0.12, 0.2, p.lamp(0xff5a47, 0.8, 2.4), [0, 0.1, 0]);
    m.box(0.25, 0.12, 0.03, p.lamp(0xffd566, 1, 3), [0, 0.1, 0]);
  }, (g, t) => {
    g.position.set(2.75, 3.16, -6.2);
    g.rotation.y = t * 11;
  });
  [0, 1, 2].forEach((i) =>
    s.mover((m) => m.box(2.9, 0.018, 0.018, p.lamp(0xff3b30, 1.2, 3), [0, 0, 0]).castShadow = false, (g, t) => {
      g.position.set(2.85, 1.6 + wave(t, 3, i * 2.1) * 1.1, -5.3 + i * 0.12);
      g.rotation.z = wave(t, 2, i) * 0.12;
    }),
  );
  for (const x of [1.4, 4.28]) k.box(0.07, 2.9, 0.1, p.lit(INK, 0.3), [x, 1.5, -5.2]);
  // Server lights that blink by turns
  [0, 1].forEach((n) =>
    s.mover((m) => {
      for (let i = 0; i < 9; i++) for (let c = 0; c < 4; c++) if ((i + c) % 2 === n) m.box(0.045, 0.045, 0.02, p.lamp(c === 3 ? 0xffd566 : 0x7fb8ff, 1, 2.4), [3.62 + c * 0.13, 0.36 + i * 0.24, -3.67]);
    }, (g, t) => (g.visible = Math.floor(t * 9) % 2 === n)),
  );
  // Key rack on the wall, a padlock on the desk, mugs, router, notes
  k.box(0.06, 1.1, 1.7, p.lit(0x8a5636, 0.4), [4.27, 2.1, -1.9]);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
    k.put(new THREE.TorusGeometry(0.08, 0.02, 6, 18), p.brass, [4.2, 2.42 - r * 0.5, -2.5 + c * 0.4], [0, Math.PI / 2, 0]);
    k.box(0.025, 0.2, 0.04, p.brass, [4.2, 2.25 - r * 0.5, -2.5 + c * 0.4]);
  }
  k.soft(0.3, 0.26, 0.14, p.brass, [0.25, 0.97, -3.35], undefined, 0.04);
  k.put(new THREE.TorusGeometry(0.1, 0.025, 8, 18, Math.PI), p.steel, [0.25, 1.09, -3.35]);
  s.mug([-3.2, 0.9, -3.3], 0xffd566);
  s.mug([-1.45, 0.9, -3.25], 0xffffff);
  k.soft(0.4, 0.07, 0.24, p.lit(INK), [-3.3, 3.05, -6.3], undefined, 0.02);
  for (const x of [-0.12, 0.12]) k.box(0.02, 0.26, 0.02, p.lit(INK), [-3.3 + x, 3.2, -6.3]);
  k.plant([-4, 0, -5.8], 1.3, 0xffd566);
  k.rod(0.2, 0.5, p.lit(INK, 0.3), [-3.95, 0.25, -2.6], undefined, 0.24);
  for (let i = 0; i < 5; i++) k.box(0.02, 0.28, 0.02, p.lit(PAPER), [-4.05 + i * 0.05, 0.55, -2.6], [0.2 * i, 0, 0.3 - i * 0.15]);
  k.box(3.6, 0.03, 1.5, p.lit(0x2b1f66, 0.4), [-1.5, 0.016, -2.3]);
  // A hovering patrol camera
  s.mover((m) => {
    m.ball(0.2, p.lit(PAPER, 0.7), [0, 0, 0]);
    m.rod(0.09, 0.05, p.lit(INK), [0, 0, 0.19], [Math.PI / 2, 0, 0]);
    m.ball(0.04, p.lamp(0x7fffd0, 1, 2.8), [0, 0, 0.215]);
    m.put(new THREE.TorusGeometry(0.27, 0.025, 8, 28), p.steel, [0, 0, 0], [Math.PI / 2, 0, 0]);
  }, (g, t) => {
    g.position.set(-0.4 + wave(t, 1.9) * 2.6, 2.75 + wave(t, 5) * 0.14, -1.7);
    g.rotation.y = wave(t, 1.9, 1.2) * 0.8;
  });
}

// ---------------------------------------------------------------- QA
function quality(s: Furnishing): void {
  const { p, still: k } = s;
  // Devices on a bench, all running the same test
  k.desk(2.6, [-2.4, 0, -1.7], 0xe9c79a, 0.6);
  for (const [x, w, h] of [[-3.3, 0.24, 0.46], [-2.65, 0.5, 0.64], [-1.75, 0.86, 0.54]]) {
    k.screen(w, h, p.lit(0xffffff, 0.8), [x, 0.88 + h / 2 + 0.1, -1.7], 0);
    k.box(w * 0.8, 0.05, 0.01, p.lit(0x2459ff, 0.7), [x, 0.93 + h, -1.665]);
    for (let i = 0; i < 3; i++) k.box(w * (0.75 - i * 0.12), 0.025, 0.01, p.lit(0xcdc9ee, 0.6), [x - w * 0.02 * i, 0.93 + h * (0.72 - i * 0.14), -1.665]);
    s.mover((m) => m.box(1, 0.055, 0.012, p.lamp(0x0c8f58, 0.8, 1.8), [0.5, 0, 0]), (g, t) => {
      g.position.set(x - w * 0.4, 1.06, -1.66);
      g.scale.x = Math.max(0.02, w * 0.8 * loop(t * 1.4 + x));
    });
  }
  // A press that checks each box
  k.box(0.14, 2.1, 0.14, p.lit(INK, 0.3), [-2.1, 2, -4.15]);
  k.box(0.14, 0.14, 0.9, p.lit(INK, 0.3), [-2.1, 3, -3.75]);
  s.mover((m) => {
    m.rod(0.045, 0.8, p.steel, [0, 0.4, 0]);
    m.rod(0.26, 0.12, p.lit(0xef8200), [0, 0, 0], undefined, 0.2, 24);
  }, (g, t) => g.position.set(-2.1, 2.05 + Math.abs(wave(t, 5.2)) * 0.35, -3.4));
  // Pass and fail lamps
  k.rod(0.05, 1.5, p.lit(INK, 0.3), [4, 0.75, -2]);
  k.soft(0.34, 0.86, 0.26, p.lit(INK, 0.3), [4, 1.85, -2], undefined, 0.08);
  [[0xff5a47, 2.1], [0xffd566, 1.85], [0x46e29a, 1.6]].forEach(([c, y], i) => {
    k.ball(0.085, p.lit(c, 0.25), [4, y, -1.88]);
    s.mover((m) => m.ball(0.1, p.lamp(c, 1.6, 3.4), [4, y, -1.87]), (g, t) => (g.visible = [3, 1, 0, 2, 2, 2][Math.floor(loop(t * 0.7) * 6)] === i));
  });
  // Dial on the wall
  k.rod(0.5, 0.06, p.lit(PAPER, 0.7), [3.3, 2.5, -6.4], [Math.PI / 2, 0, 0], 0.5, 40);
  k.put(new THREE.TorusGeometry(0.5, 0.045, 8, 40), p.lit(INK, 0.3), [3.3, 2.5, -6.37]);
  for (let i = 0; i <= 8; i++) {
    const a = -2.2 + i * 0.55;
    k.box(0.03, 0.1, 0.01, p.lit(i > 5 ? 0x0c8f58 : i > 2 ? 0xffd566 : 0xe2352b, 0.7), [3.3 + Math.sin(a) * 0.38, 2.5 + Math.cos(a) * 0.38, -6.35], [0, 0, -a]);
  }
  s.mover((m) => m.box(0.03, 0.36, 0.02, p.lit(INK, 0.4), [0, 0.15, 0]), (g, t) => {
    g.position.set(3.3, 2.5, -6.33);
    g.rotation.z = 0.4 - wave(t, 3) * 1.5;
  });
  // Shelf of passed boxes, trolley, toolbox, cones
  for (const y of [1, 1.75]) k.box(1, 0.05, 0.5, p.steel, [-3.9, y, -4.6]);
  for (let i = 0; i < 4; i++) k.soft(0.4, 0.36, 0.4, p.lit([0xffd566, 0xff7a5f, 0x9ed3ff, 0xffffff][i]), [-4.1 + (i % 2) * 0.44, 1.21 + (i > 1 ? 0.75 : 0), -4.6], undefined, 0.03);
  k.box(1, 0.06, 0.7, p.steel, [1.4, 0.24, -1.6]);
  for (const x of [0.98, 1.82]) for (const z of [-1.85, -1.35]) k.rod(0.09, 0.06, p.lit(INK), [x, 0.1, z], [Math.PI / 2, 0, 0]);
  k.rod(0.02, 0.9, p.steel, [1.92, 0.65, -1.6], [0, 0, -0.15], 0.02, 8);
  k.soft(0.5, 0.42, 0.5, p.lit(0xff7a5f), [1.15, 0.48, -1.6], undefined, 0.03);
  k.soft(0.4, 0.32, 0.4, p.lit(0x2459ff), [1.62, 0.43, -1.6], [0, 0.3, 0], 0.03);
  k.soft(0.34, 0.28, 0.34, p.lit(0xffd566), [1.2, 0.83, -1.6], [0, 0.5, 0], 0.03);
  for (const x of [2.7, 3.2]) {
    k.rod(0.16, 0.42, p.lit(0xef8200), [x, 0.22, -1.3], undefined, 0.02, 18);
    k.rod(0.115, 0.08, p.lit(PAPER), [x, 0.24, -1.3], undefined, 0.09, 18);
  }
  k.box(7, 0.012, 0.09, p.lit(0xffd566), [-0.2, 0.012, -2.5]);
}

// ---------------------------------------------------------------- Hackathons
interface Booth {
  name: string;
  event: [string, string];
  built: string;
  color: string;
  shirt: number;
  skin: number;
}

/** Names and dates match the project cards beside the scene. */
const BOOTHS: Booth[] = [
  { name: 'SentinelMCP', event: ['Codegeist 2026', 'Atlassian'], built: 'December 2026', color: '#9ed3ff', shirt: 0xffffff, skin: 0xb9784f },
  { name: 'VeriChain Agent', event: ['Open Agentic Web', 'Challenge, Cognizant'], built: 'December 2026', color: '#ffb8dc', shirt: 0x2459ff, skin: 0x8a5636 },
  { name: 'ClauseGuard AI', event: ['Homingo', 'Hack Days 2026'], built: 'December 2026', color: '#ff9a85', shirt: 0x0c8f58, skin: 0xd09a6e },
  { name: 'PromptPay Guard', event: ['PayPal AI', 'Hackathon 2026'], built: 'October 2026', color: '#a5e3bd', shirt: 0xd41f86, skin: 0x9b6240 },
];

function hackathons(s: Furnishing): void {
  const { p, still: k } = s;
  BOOTHS.forEach((b, i) => {
    const x = -3.15 + i * 2.08;
    const tone = new THREE.Color(b.color).getHex();
    s.picture(1.86, 1.2, [x, 2.62, -6.42], 0, (g) => {
      g.fillStyle = b.color;
      g.fillRect(0, 0, 558, 360);
      write(g, b.event[0], 30, 70, 58, '#1b1440', 500);
      write(g, b.event[1], 30, 142, 58, '#1b1440', 500);
      g.fillStyle = '#1b1440';
      g.fillRect(30, 208, 498, 8);
      write(g, b.built, 30, 282, 54, '#1b1440', 500);
    });
    // Counter with the project's name on the front
    k.soft(1.78, 0.98, 0.8, p.lit(INK, 0.35), [x, 0.49, -3.9], undefined, 0.05);
    k.soft(1.88, 0.07, 0.92, p.lit(tone, 0.6), [x, 1, -3.9], undefined, 0.03);
    s.picture(1.62, 0.42, [x, 0.6, -3.47], 0, (g) => {
      g.fillStyle = b.color;
      g.fillRect(0, 0, 486, 126);
      write(g, b.name, 243, 66, 66, '#1b1440', 450, 'center');
    });
    k.box(1.5, 0.03, 0.03, p.lamp(tone, 1, 2.4), [x, 0.16, -3.48]);
    k.person(b.shirt, [x + 0.55, 0.12, -5], 0, false, b.skin);
    const stand = new THREE.Group();
    stand.position.set(x, 1.04, -3.85);
    s.group.add(stand);
    [ticketStamp, limitBars, clauseScanner, paymentGates][i](s, stand);
  });

  // The rest of a hackathon: beanbag, late-night pizza, cables, whiteboard notes, lights and a helper
  k.soft(1.5, 0.08, 0.7, p.lit(0xe9c79a), [-2.2, 0.42, -0.75], undefined, 0.03);
  for (const dx of [-0.65, 0.65]) for (const dz of [-0.25, 0.25]) k.box(0.06, 0.4, 0.06, p.lit(INK, 0.3), [-2.2 + dx, 0.2, -0.75 + dz]);
  k.soft(0.56, 0.05, 0.56, p.lit(0xf1dcc0), [-2.55, 0.49, -0.75], [0, 0.3, 0], 0.01);
  k.rod(0.23, 0.03, p.lit(0xffd566), [-2.55, 0.53, -0.75], undefined, 0.23, 24);
  for (let i = 0; i < 6; i++) k.rod(0.035, 0.012, p.lit(0xe2352b), [-2.55 + Math.cos(i * 1.05) * 0.13, 0.55, -0.75 + Math.sin(i * 1.05) * 0.13], undefined, 0.035, 10);
  k.soft(0.5, 0.03, 0.34, p.steel, [-1.85, 0.48, -0.7], undefined, 0.01);
  k.soft(0.5, 0.32, 0.03, p.steel, [-1.85, 0.65, -0.9], [-0.2, 0, 0], 0.01);
  k.box(0.44, 0.26, 0.01, p.lit(0x9ed3ff, 0.9), [-1.85, 0.65, -0.877], [-0.2, 0, 0]);
  for (const [x, c] of [[-1.4, 0xe2352b], [-1.28, 0x0c8f58], [-2.95, 0x2459ff]]) k.rod(0.045, 0.16, p.lit(c), [x, 0.54, -0.65], undefined, 0.045, 14);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) if ((r * 3 + c) % 5) k.box(0.015, 0.24, 0.24, p.lit([0xffffff, 0xff9a85, 0x9ed3ff, 0xa5e3bd][(r + c) % 4], 0.6), [4.25, 2.75 - r * 0.32, -4.6 + c * 0.36], [(c % 3) * 0.06 - 0.06, 0, 0]);
  s.robot(0x2459ff, (g, t) => {
    g.position.set(1 + wave(t, 1.7) * 1.35, Math.abs(wave(t, 9)) * 0.03, -0.9);
    g.rotation.y = Math.cos(t * 1.7) * 1.1;
  });
  for (let i = 0; i < 17; i++) k.ball(0.05, p.lamp([0xffe3a1, 0xff9a85, 0x9ed3ff][i % 3], 1, 3), [-4.1 + i * 0.51, 3.3 - Math.abs(Math.sin(i * 0.78)) * 0.16, -2.8]);
}

/** SentinelMCP: a risky ticket goes in, the test expects a 403, and it gets stamped. */
function ticketStamp(s: Furnishing, at: THREE.Group): void {
  const { p } = s;
  const paper = drawing(300, 240, (g) => {
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, 300, 240);
    write(g, 'Jira ticket', 18, 34, 36, '#1b1440', 260);
    g.fillStyle = '#cdc9ee';
    [230, 190].forEach((w, i) => g.fillRect(18, 64 + i * 24, w, 11));
    g.fillStyle = '#e2352b';
    g.fillRect(18, 124, 160, 44);
    write(g, 'BOLA risk', 98, 147, 28, '#ffffff', 146, 'center');
    write(g, 'expect 403', 18, 204, 34, '#1b1440', 200);
  });
  s.mover((m) => {
    m.box(1, 0.05, 0.5, p.lit(0x8a5636, 0.4), [-0.2, 0.02, 0]);
    m.put(new THREE.BoxGeometry(0.88, 0.7, 0.03), p.lit(PAPER), [-0.2, 0.4, -0.1], [-0.18, 0, 0]);
    m.put(new THREE.PlaneGeometry(0.86, 0.68), p.picture(paper, 0.6, 0.95), [-0.2, 0.403, -0.082], [-0.18, 0, 0]);
  }, () => undefined, at);
  // Seal shows once the stamp has landed
  s.mover((m) => {
    m.rod(0.15, 0.02, p.lit(0x0c8f58, 0.9), [0, 0, 0], [Math.PI / 2, 0, 0], 0.15, 28);
    m.box(0.05, 0.11, 0.02, p.lit(PAPER, 0.9), [-0.045, -0.02, 0.015], [0, 0, 0.7]);
    m.box(0.05, 0.19, 0.02, p.lit(PAPER, 0.9), [0.04, 0.01, 0.015], [0, 0, -0.6]);
  }, (g, t) => {
    g.position.set(0.09, 0.35, -0.05);
    g.visible = loop(t * 0.9) > 0.42;
  }, at);
  s.mover((m) => {
    m.rod(0.17, 0.07, p.lit(0xe2352b), [0, 0, 0], [Math.PI / 2, 0, 0], 0.17, 24);
    m.rod(0.045, 0.24, p.lit(0x8a5636), [0, 0, 0.15], [Math.PI / 2, 0, 0]);
    m.ball(0.085, p.lit(0x8a5636), [0, 0, 0.3]);
  }, (g, t) => {
    const c = loop(t * 0.9);
    const press = c < 0.42 ? clamp(c / 0.42) ** 2 : 1 - clamp((c - 0.42) / 0.3);
    g.position.set(0.09 + (1 - press) * 0.45, 0.35 + (1 - press) * 0.35, 0.02 + (1 - press) * 0.2);
  }, at);
}

/** VeriChain: limits only ever shrink, drawn to scale, and a $1,200 request is stopped at the lid. */
function limitBars(s: Furnishing, at: THREE.Group): void {
  const { p } = s;
  const tall = (dollars: number) => dollars * 0.0014;
  const tag = (word: string, ink: string, paper: string) => p.picture(drawing(160, 80, (g) => {
    g.fillStyle = paper;
    g.fillRect(0, 0, 160, 80);
    write(g, word, 80, 43, 46, ink, 146, 'center');
  }), 0.6, 0.95);
  s.mover((m) => {
    ([[500, 0xd41f86], [400, 0xf062ad], [250, 0xffb8dc]] as const).forEach(([v, c], i) => {
      const x = -0.68 + i * 0.36;
      m.soft(0.28, tall(v), 0.28, p.lit(c), [x, tall(v) / 2, 0], undefined, 0.02);
      m.put(new THREE.PlaneGeometry(0.27, 0.135), tag(`$${v}`, '#1b1440', '#ffffff'), [x, 0.12, 0.145]);
    });
    // Lid that holds the bad request down
    for (const z of [-0.17, 0.17]) m.box(0.03, 0.46, 0.03, p.steel, [0.62, 0.23, z]);
    m.box(0.42, 0.05, 0.42, p.steel, [0.44, tall(250) + 0.08, 0]);
    m.put(new THREE.PlaneGeometry(0.36, 0.18), tag('$1,200', '#ffffff', '#e2352b'), [0.44, 0.62, 0]);
  }, () => undefined, at);
  s.mover((m) => m.box(0.26, 1, 0.26, p.lit(0xe2352b, 0.8), [0, 0.5, 0]), (g, t) => {
    g.position.set(0.44, 0, 0);
    // Pushes up, hits the lid, trembles, falls back
    const c = loop(t * 0.8);
    g.scale.y = Math.max(0.02, Math.min(tall(250) + 0.05, c * 1.1) * (c > 0.8 ? (1 - c) * 5 : 1) + (c > 0.35 && c < 0.8 ? wave(t, 90) * 0.008 : 0));
  }, at);
  s.mover((m) => {
    for (let i = 0; i < 3; i++) m.put(new THREE.TorusGeometry(0.1 - i * 0.018, 0.026, 8, 22), p.brass, [0, -i * 0.13, 0], [0, i % 2 ? Math.PI / 2 : 0, 0]);
  }, (g, t) => {
    g.position.set(-0.14, 0.86, -0.1);
    g.rotation.y = t * 4;
  }, at);
}

/** ClauseGuard: a light runs over four policy pages and the needle climbs with every trap it finds. */
function clauseScanner(s: Furnishing, at: THREE.Group): void {
  const { p } = s;
  s.mover((m) => {
    ['Terms', 'Price', 'Refund', 'Cancel'].forEach((word, i) => {
      const page = p.picture(drawing(180, 250, (g) => {
        g.fillStyle = '#ffffff';
        g.fillRect(0, 0, 180, 250);
        write(g, word, 14, 30, 36, '#1b1440', 152);
        for (let n = 0; n < 7; n++) {
          g.fillStyle = (n + i * 2) % 4 === 1 ? '#ff5a47' : '#cdc9ee';
          g.fillRect(14, 62 + n * 26, 150 - ((n * 37 + i * 19) % 50), 13);
        }
      }), 0.6, 0.95);
      const x = -0.62 + i * 0.4;
      m.box(0.35, 0.49, 0.02, p.lit(PAPER), [x, 0.27, 0], [-0.12, 0, 0]);
      m.put(new THREE.PlaneGeometry(0.34, 0.47), page, [x, 0.272, 0.012], [-0.12, 0, 0]);
    });
    m.box(1.7, 0.04, 0.3, p.lit(INK, 0.3), [0, 0.01, 0]);
    // Risk dial
    m.rod(0.02, 0.62, p.steel, [0, 0.32, -0.2]);
    for (let i = 0; i < 9; i++) {
      const a = -1.4 + i * 0.35;
      m.box(0.08, 0.05, 0.03, p.lit(i > 5 ? 0xe2352b : i > 2 ? 0xffd566 : 0x0c8f58, 0.8), [Math.sin(a) * 0.24, 0.68 + Math.cos(a) * 0.24, -0.2], [0, 0, -a]);
    }
  }, () => undefined, at);
  const sweep = (t: number) => 0.5 - 0.5 * Math.cos(loop(t * 0.45) * Math.PI * 2);
  s.mover((m) => {
    m.box(0.05, 0.56, 0.05, p.lamp(0x7fffd0, 1.2, 3), [0, 0.3, 0.1]);
    m.soft(0.16, 0.08, 0.16, p.lit(INK, 0.3), [0, 0.6, 0.08], undefined, 0.02);
  }, (g, t) => g.position.set(-0.8 + sweep(t) * 1.6, 0, 0), at);
  s.mover((m) => m.box(0.025, 0.21, 0.02, p.lit(INK, 0.3), [0, 0.1, 0]), (g, t) => {
    g.position.set(0, 0.68, -0.17);
    g.rotation.z = 1.35 - sweep(t) * 2.5;
  }, at);
}

/** PromptPay Guard: payments roll in, the first gate drops the bad ones, the second checks the rest. */
function paymentGates(s: Furnishing, at: THREE.Group): void {
  const { p } = s;
  s.mover((m) => {
    m.box(1.7, 0.05, 0.3, p.lit(INK, 0.3), [0, 0.14, 0]);
    for (const x of [-0.75, 0.75]) m.box(0.06, 0.14, 0.26, p.steel, [x, 0.06, 0]);
    ([[-0.25, 0xe2352b], [0.3, 0x2459ff]] as const).forEach(([x, c]) => {
      for (const z of [-0.17, 0.17]) m.box(0.07, 0.5, 0.05, p.lit(c), [x, 0.38, z]);
      m.soft(0.1, 0.14, 0.42, p.lit(c), [x, 0.66, 0], undefined, 0.03);
      m.ball(0.035, p.lamp(0x46e29a, 1, 2.6), [x, 0.66, 0.22]);
    });
    m.soft(0.34, 0.1, 0.26, p.lit(0xe2352b, 0.4), [-0.12, 0.05, 0.27], undefined, 0.02);
  }, () => undefined, at);
  // Five of every thirteen are stopped, about 38 in a hundred
  const bad = [1, 4, 6, 9, 11];
  for (let i = 0; i < 13; i++) {
    const stopped = bad.includes(i);
    s.mover((m) => m.ball(0.052, p.lit(stopped ? 0xe2352b : 0x1b9a68, 0.8), [0, 0, 0]), (g, t) => {
      const x = -0.85 + loop(t * 0.35 + i / 13) * 1.75;
      const fall = stopped ? clamp((x + 0.25) / 0.16) : 0;
      g.position.set(stopped ? Math.min(x, -0.12) : x, 0.22 - fall * fall * 0.12, fall * 0.27);
      g.visible = !stopped || x < 0.3;
    }, at);
  }
  s.mover((m) => m.rod(0.13, 0.03, p.brass, [0, 0, 0], [Math.PI / 2, 0, 0], 0.13, 28), (g, t) => {
    g.position.set(0.72, 0.55 + wave(t, 4) * 0.04, 0);
    g.rotation.y = t * 7;
  }, at);
}

// ---------------------------------------------------------------- Other work
function workshop(s: Furnishing): void {
  const { p, still: k } = s;
  // Race track: the stale request is cancelled halfway, the new one gets home
  k.desk(3, [1.5, 0, -1.7], INK, 0.8);
  for (const z of [-1.9, -1.5]) k.box(2.7, 0.03, 0.28, p.lit(0x3a3175, 0.5), [1.5, 0.84, z]);
  for (let i = 0; i < 6; i++) k.box(0.07, 0.035, 0.07, p.lit(i % 2 ? PAPER : INK), [2.72 + (i % 2) * 0.07, 0.85, -1.98 + i * 0.12]);
  [0, 1].forEach((n) =>
    s.mover((m) => {
      m.soft(0.3, 0.1, 0.16, p.lit(n ? 0x46e29a : 0xff5a47, 0.8), [0, 0.07, 0], undefined, 0.04);
      m.soft(0.14, 0.08, 0.13, p.lit(INK, 0.3), [-0.02, 0.14, 0], undefined, 0.03);
      for (const x of [-0.1, 0.1]) m.rod(0.04, 0.18, p.lit(INK), [x, 0.035, 0], [Math.PI / 2, 0, 0], 0.04, 12);
    }, (g, t) => {
      const c = loop(t * 0.6);
      const run = n ? clamp((c - 0.2) / 0.55) : Math.min(c, 0.36) * 1.2;
      g.position.set(0.3 + run * 2.45, 0.86, n ? -1.5 : -1.9);
      g.visible = n === 1 || c < 0.4;
      g.rotation.z = n === 0 && c > 0.34 ? (c - 0.34) * 9 : 0;
    }),
  );
  // Gears on the wall
  ([[0.62, 2.95, 0.3, 1], [1.02, 2.62, 0.2, -1.5], [0.42, 2.45, 0.17, -1.76]] as const).forEach(([x, y, r, speed], i) =>
    s.mover((m) => {
      const c = p.lit([0xef8200, 0x2459ff, 0xd41f86][i]);
      m.rod(r, 0.07, c, [0, 0, 0], [Math.PI / 2, 0, 0], r, 28);
      const teeth = Math.round(r * 40);
      for (let n = 0; n < teeth; n++) {
        const a = (n / teeth) * Math.PI * 2;
        m.box(0.06, 0.07, 0.07, c, [Math.cos(a) * (r + 0.02), Math.sin(a) * (r + 0.02), 0], [0, 0, a]);
      }
      m.rod(r * 0.3, 0.09, p.lit(PAPER), [0, 0, 0], [Math.PI / 2, 0, 0], r * 0.3, 18);
    }, (g, t) => {
      g.position.set(x, y, -6.36);
      g.rotation.z = t * speed * 2.4;
    }),
  );
  // 3D printer at work
  k.soft(0.9, 0.08, 0.8, p.lit(INK, 0.3), [-3.6, 0.8, -1.9], undefined, 0.03);
  k.box(0.7, 0.76, 0.6, p.lit(0x8a5636, 0.4), [-3.6, 0.38, -1.9]);
  for (const x of [-3.98, -3.22]) k.box(0.06, 0.9, 0.06, p.lit(0xef8200), [x, 1.25, -2.05]);
  k.box(0.82, 0.06, 0.06, p.lit(0xef8200), [-3.6, 1.7, -2.05]);
  s.mover((m) => m.box(0.34, 1, 0.34, p.lit(0x9ed3ff, 0.8), [0, 0.5, 0], [0, 0.4, 0]), (g, t) => {
    g.position.set(-3.6, 0.84, -1.95);
    g.scale.y = 0.05 + loop(t * 0.35) * 0.45;
  });
  s.mover((m) => {
    m.box(0.76, 0.04, 0.04, p.steel, [0, 0.1, 0]);
    m.soft(0.16, 0.16, 0.16, p.lit(INK, 0.3), [0, 0.09, 0.06], undefined, 0.03);
    m.rod(0.012, 0.1, p.brass, [0, -0.02, 0.1], undefined, 0.03, 10);
  }, (g, t) => g.position.set(-3.6 + wave(t, 26) * 0.05, 0.97 + loop(t * 0.35) * 0.45, -2.05));
  // Globe, desk lamp, mugs, stool, pegboard of tools, crate
  k.rod(0.12, 0.04, p.brass, [0.8, 0.86, -3.3]);
  k.rod(0.015, 0.2, p.brass, [0.8, 0.95, -3.3], undefined, 0.015, 8);
  s.mover((m) => {
    m.ball(0.2, p.lit(0x2459ff, 0.7), [0, 0, 0]);
    for (let i = 0; i < 6; i++) m.put(new THREE.IcosahedronGeometry(0.085, 1), p.lit(0x46c48a, 0.7), [Math.cos(i * 1.1) * 0.145, wave(i, 2.3) * 0.1, Math.sin(i * 1.1) * 0.145]);
  }, (g, t) => {
    g.position.set(0.8, 1.22, -3.3);
    g.rotation.set(0, t * 3, 0.4);
  });
  s.mug([-0.5, 0.9, -3.3], 0xe2352b);
  s.mug([-3.1, 0.9, -3.4], 0x2459ff);
  k.rod(0.2, 0.06, p.lit(0xffd566), [2.4, 0.6, -2.5]);
  for (const a of [0, 2.1, 4.2]) k.rod(0.02, 0.6, p.steel, [2.4 + Math.cos(a) * 0.12, 0.3, -2.5 + Math.sin(a) * 0.12], undefined, 0.02, 8);
  k.box(0.05, 1.2, 1.5, p.lit(0xe9c79a, 0.5), [4.27, 2.1, -1.9]);
  for (let i = 0; i < 5; i++) {
    k.box(0.05, 0.42, 0.05, p.lit([0xe2352b, 0x2459ff, 0xef8200, 0x0c8f58, 0xd41f86][i]), [4.21, 1.95, -2.45 + i * 0.27]);
    k.box(0.05, 0.12, i % 2 ? 0.2 : 0.09, p.steel, [4.21, 2.24, -2.45 + i * 0.27]);
  }
  k.box(4, 0.03, 1.6, p.lit(0x2459ff, 0.35), [-1.4, 0.016, -2.2]);
  k.plant([-4, 0, -5.8], 1.35, 0xffffff);
  s.robot(0xef8200, (g, t) => {
    g.position.set(-1.5 + wave(t, 1.5) * 1, 0, -1.3);
    g.rotation.y = Math.cos(t * 1.5) * 1.2;
  });
}

// ---------------------------------------------------------------- About
function study(s: Furnishing): void {
  const { p, still: k } = s;
  s.clock([3.95, 2.75, -6.42]);
  // Record player on a sideboard
  k.soft(1.5, 0.7, 0.5, p.lit(0x8a5636, 0.45), [2.75, 0.4, -6.1], undefined, 0.04);
  for (const x of [2.4, 3.1]) k.box(0.62, 0.5, 0.02, p.lit(0xa56a45, 0.45), [x, 0.42, -5.84]);
  k.soft(0.7, 0.12, 0.42, p.lit(INK, 0.3), [2.5, 0.82, -6.08], undefined, 0.03);
  s.mover((m) => {
    m.rod(0.18, 0.02, p.lit(0x111018, 0.2), [0, 0, 0], undefined, 0.18, 32);
    m.rod(0.06, 0.025, p.lit(0xe2352b), [0, 0, 0], undefined, 0.06, 20);
    m.box(0.02, 0.026, 0.05, p.lit(PAPER), [0.035, 0.002, 0]);
  }, (g, t) => {
    g.position.set(2.42, 0.9, -6.05);
    g.rotation.y = -t * 9;
  });
  k.box(0.02, 0.02, 0.26, p.steel, [2.74, 0.93, -6.02], [0, 0.5, 0]);
  for (let i = 0; i < 3; i++) k.box(0.05, 0.3, 0.3, p.lit([0xffd566, 0x2459ff, 0x0c8f58][i]), [3.05 + i * 0.07, 0.9, -6.1], [0, 0, 0.08]);
  // Guitar
  const body = new THREE.SphereGeometry(0.27, 20, 14);
  body.scale(1, 1.05, 0.3);
  k.put(body, p.lit(0xc9702c, 0.5), [-3.9, 0.42, -4.6], [-0.15, 0.7, 0]);
  const waist = new THREE.SphereGeometry(0.2, 20, 14);
  waist.scale(1, 1, 0.32);
  k.put(waist, p.lit(0xc9702c, 0.5), [-3.9, 0.78, -4.66], [-0.15, 0.7, 0]);
  k.box(0.06, 0.85, 0.04, p.lit(0x4a2c1c, 0.4), [-3.9, 1.32, -4.74], [-0.15, 0.7, 0]);
  k.rod(0.07, 0.02, p.lit(INK), [-3.84, 0.66, -4.57], [Math.PI / 2 - 0.15, 0, -0.7]);
  // The cat, whose tail never quite stops
  k.soft(0.62, 0.26, 0.34, p.lit(0xef8200, 0.6), [-1.6, 0.17, -2.3], [0, 0.3, 0], 0.13);
  k.ball(0.16, p.lit(0xef8200, 0.6), [-1.28, 0.3, -2.32]);
  for (const z of [-0.07, 0.07]) k.rod(0.05, 0.1, p.lit(0xef8200, 0.6), [-1.28, 0.46, -2.32 + z], undefined, 0.005, 8);
  s.mover((m) => {
    for (let i = 0; i < 6; i++) m.ball(0.05 - i * 0.004, p.lit(i > 3 ? PAPER : 0xef8200, 0.6), [-i * 0.075, i * i * 0.008, 0]);
  }, (g, t) => {
    g.position.set(-1.9, 0.14, -2.22);
    g.rotation.set(0, wave(t, 8) * 0.55, 0.2 + wave(t, 5) * 0.2);
  });
  // Desk lamp, mugs, books, framed drawings, football, dumbbells, floor cushion
  k.rod(0.1, 0.03, p.brass, [1.7, 0.84, -4.55]);
  k.rod(0.015, 0.45, p.brass, [1.7, 1.06, -4.55], [0, 0, 0.25], 0.015, 8);
  k.rod(0.13, 0.14, p.lamp(0xffe3a1, 0.9, 2.4), [1.58, 1.28, -4.55], undefined, 0.06, 18);
  k.soft(0.36, 0.06, 0.26, p.lit(0x0c8f58), [0.05, 0.86, -4.5], [0, 0.2, 0], 0.01);
  k.soft(0.32, 0.05, 0.24, p.lit(0xffd566), [0.05, 0.915, -4.5], [0, -0.1, 0], 0.01);
  s.mover((m) => {
    for (let i = 0; i < 3; i++) m.ball(0.028 - i * 0.005, p.lit(PAPER, 0.8), [0, i * 0.09, 0]);
  }, (g, t) => {
    g.position.set(-0.15 + wave(t, 7) * 0.015, 1.04 + loop(t * 1.3) * 0.12, -4.2);
    g.scale.setScalar(1 - loop(t * 1.3) * 0.7);
  });
  k.put(new THREE.IcosahedronGeometry(0.17, 1), p.lit(PAPER, 0.6), [2.3, 0.18, -1.9]);
  for (const z of [-1.5, -1.25]) {
    k.rod(0.025, 0.36, p.steel, [-3.4, 0.1, z], [0, 0, Math.PI / 2], 0.025, 8);
    for (const x of [-0.16, 0.16]) k.rod(0.09, 0.09, p.lit(INK, 0.3), [-3.4 + x, 0.1, z], [0, 0, Math.PI / 2], 0.09, 12);
  }
  ([[0x9ed3ff, 0xef8200, 2.55], [0xa5e3bd, 0xd41f86, 1.7]] as const).forEach(([bg, fg, y]) => {
    k.box(0.04, 0.7, 0.9, p.lit(INK, 0.3), [4.27, y, -2.2]);
    k.box(0.03, 0.6, 0.8, p.lit(bg, 0.6), [4.25, y, -2.2]);
    k.put(new THREE.CircleGeometry(0.18, 24), p.lit(fg, 0.7), [4.23, y, -2.25], [0, -Math.PI / 2, 0]);
  });
  k.plant([4, 0, -4.9], 1.1, 0x2459ff);
}

// ---------------------------------------------------------------- Terrace
function terrace(s: Furnishing): void {
  const { p, still: k } = s;
  const dark = p.matte(CHARCOAL, 0.5);
  // Telescope that scans the sky, with someone beside it
  for (const a of [0.4, 2.5, 4.6]) k.rod(0.025, 1.05, dark, [1.9 + Math.cos(a) * 0.2, 0.6, -1.3 + Math.sin(a) * 0.2], [Math.sin(a) * 0.35, 0, -Math.cos(a) * -0.35], 0.025, 8);
  s.mover((m) => {
    m.rod(0.09, 0.95, p.lit(PAPER, 0.7), [0, 0.15, 0], undefined, 0.12, 20);
    m.rod(0.125, 0.08, p.brass, [0, 0.62, 0]);
    m.rod(0.05, 0.16, dark, [0, -0.4, 0]);
  }, (g, t) => {
    g.position.set(1.9, 1.25, -1.3);
    g.rotation.set(0.7, wave(t, 1.6) * 0.7, -0.5, 'YXZ');
  });
  k.person(0xffd566, [2.55, 0.1, -1.5], -0.9, false, 0x9b6240);
  // Grill, side table and drinks
  k.rod(0.3, 0.26, p.lit(0xe2352b, 0.6), [-0.1, 0.85, -1.4], undefined, 0.34, 24);
  k.rod(0.33, 0.03, p.steel, [-0.1, 0.99, -1.4], undefined, 0.33, 24);
  for (const a of [0.5, 2.6, 4.7]) k.rod(0.02, 0.7, dark, [-0.1 + Math.cos(a) * 0.18, 0.42, -1.4 + Math.sin(a) * 0.18], undefined, 0.02, 8);
  for (const x of [-0.12, 0.02]) k.soft(0.09, 0.05, 0.24, p.lit(0x8a4a24, 0.6), [-0.1 + x, 1.03, -1.4], undefined, 0.02);
  s.mover((m) => {
    for (let i = 0; i < 4; i++) m.put(new THREE.IcosahedronGeometry(0.06 + i * 0.022, 1), p.lit(0xcfcbe6, 0.5), [wave(i, 2) * 0.05, i * 0.17, 0]).castShadow = false;
  }, (g, t) => g.position.set(-0.1 + wave(t, 5) * 0.03, 1.16 + loop(t * 1.5) * 0.12, -1.4));
  // Delivery drone with spinning rotors, off to one side of the hoarding
  const drone = s.mover((m) => {
    m.soft(0.5, 0.16, 0.36, p.lit(PAPER, 0.8), [0, 0, 0], undefined, 0.07);
    for (const x of [-1, 1]) for (const z of [-1, 1]) m.box(0.42, 0.03, 0.03, dark, [x * 0.32, 0.03, z * 0.22], [0, -x * z * 0.6, 0]);
    m.ball(0.05, p.lamp(0xff5a47, 1, 3), [-0.22, -0.06, 0.18]);
    m.ball(0.05, p.lamp(0x46e29a, 1, 3), [0.22, -0.06, 0.18]);
    m.soft(0.3, 0.24, 0.26, p.lit(0xe9c79a, 0.7), [0, -0.24, 0], undefined, 0.02);
  }, (g, t) => {
    g.position.set(-5.9 + wave(t, 1.3) * 0.6, 3.9 + wave(t, 2.6) * 0.5, -1.5);
    g.rotation.z = -Math.cos(t * 1.3) * 0.16;
  });
  for (const x of [-1, 1]) for (const z of [-1, 1])
    s.mover((m) => m.box(0.42, 0.012, 0.04, p.lit(0x9ed3ff, 0.8), [0, 0, 0]), (g, t) => {
      g.position.set(x * 0.49, 0.08, z * 0.33);
      g.rotation.y = t * 40 * x * z;
    }, drone);
}

const FLOORS = [lobby, security, quality, hackathons, workshop, study, terrace];

/** Everything extra on floor `n`, where 6 is the terrace. */
export function furnish(paints: Paints, n: number): { group: THREE.Group; step: (t: number) => void } {
  const set = new Furnishing(paints);
  FLOORS[n](set);
  return set.close();
}
