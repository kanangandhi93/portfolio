import * as THREE from 'three';
import { furnish } from './props';
import { CHARCOAL, FONT, INK, Kit, PAPER, Paints, STONE, drawing } from './kit';

export const LEVEL = 3.7;
export const BASE = 0.35;
const W = 9;
const D = 6.6;
const TOP = BASE + LEVEL * 6;
/** Wall colour of each level, ground floor first. Matches the boards beside them. */
export const WALLS = [0xc3c6ff, 0xff9a85, 0xa5e3bd, 0xffd566, 0x9ed3ff, 0xffb8dc];

type Ctx = CanvasRenderingContext2D;
const text = (g: Ctx, s: string, x: number, y: number, size: number, color: string, align: CanvasTextAlign = 'left', max?: number) => {
  g.fillStyle = color;
  g.font = `800 ${size}px ${FONT}`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(s, x, y, max);
};
const fill = (g: Ctx, color: string, w = 512, h = 320) => {
  g.fillStyle = color;
  g.fillRect(0, 0, w, h);
};

const codeScreen = (bg: string, a: string, b: string) =>
  drawing(512, 320, (g) => {
    fill(g, bg);
    for (let i = 0; i < 9; i++) {
      g.fillStyle = i % 3 === 1 ? b : a;
      g.fillRect(36 + (i % 4) * 28, 30 + i * 30, 130 + ((i * 97) % 220), 12);
    }
  });

/** How far floor `n` has swung open, 0 to 1. Each starts only once the reader has left the floor below. */
const opened = (level: number, n: number): number => {
  const t = Math.min(1, Math.max(0, (level - n - 0.2) / 0.75));
  return t * t * (3 - 2 * t);
};

const facadeGlass = () =>
  new THREE.MeshStandardMaterial({ color: 0x7fa3c4, metalness: 0.6, roughness: 0.08, transparent: true, opacity: 0.4, depthWrite: false });

/** Glass is drawn last and lets the sun through. */
function clear(kit: Kit, glass: THREE.Material): Kit {
  kit.traverse((o) => {
    if (o instanceof THREE.Mesh && o.material === glass) {
      o.castShadow = o.receiveShadow = false;
      o.renderOrder = 2;
    }
  });
  return kit;
}

/** Six furnished levels, a terrace with a hoarding, and a front that opens like a doll's house. */
export class Building extends THREE.Group {
  /** Ground floor leaves, left then right, and the instanced leaves of the floors above. */
  private readonly entrance: THREE.Group[] = [];
  private readonly leaves: THREE.InstancedMesh[][] = [];
  private readonly extras: ReturnType<typeof furnish>[] = [];
  private readonly swing = new THREE.Object3D();
  private readonly car = new THREE.Group();
  private readonly wheel = new THREE.Group();
  private readonly belt = new THREE.Group();
  private readonly fan = new THREE.Group();
  private readonly arm = new THREE.Group();

  constructor(private readonly paints: Paints) {
    super();
    const shell = new Kit(paints);
    const slab = paints.matte(PAPER);
    const dark = paints.matte(INK, 0.5);
    shell.soft(W + 3.6, BASE, D + 2.6, slab, [0.7, BASE / 2, -D / 2 + 0.3], undefined, 0.05);
    WALLS.forEach((color, i) => {
      const y = BASE + i * LEVEL;
      const wall = paints.lit(color, 0.62, 0.08);
      shell.box(W, LEVEL, 0.16, wall, [0, y + LEVEL / 2, -D]);
      for (const s of [-1, 1]) {
        shell.box(0.16, LEVEL, D, wall, [s * (W / 2 - 0.08), y + LEVEL / 2, -D / 2]);
        shell.box(0.06, LEVEL, D + 0.1, dark, [s * (W / 2 + 0.03), y + LEVEL / 2, -D / 2]);
      }
      shell.box(W, 0.1, D, paints.lit(i % 2 ? 0xe9d3b0 : 0xe4e0f7, 0.4), [0, y + 0.05, -D / 2]);
      shell.box(W + 0.12, 0.26, D + 0.16, slab, [0, y + LEVEL - 0.05, -D / 2]);
      // Ceiling light strips
      for (const x of [-2.4, 0, 2.4]) shell.box(1.5, 0.05, 0.16, paints.lamp(0xfff3d6, 0.5, 2.2), [x, y + LEVEL - 0.2, -2.6]);
    });
    this.add(shell.bake());

    [this.lobby, this.security, this.quality, this.hackathon, this.workshop, this.study].forEach((room, i) => {
      const kit = new Kit(paints);
      room.call(this, kit);
      kit.bake();
      kit.position.y = BASE + 0.1 + i * LEVEL;
      this.add(kit);
    });
    for (let floor = 0; floor <= WALLS.length; floor++) {
      const extra = furnish(paints, floor);
      extra.group.position.y = floor < WALLS.length ? BASE + 0.1 + floor * LEVEL : TOP;
      this.extras.push(extra);
      this.add(extra.group);
    }
    this.movers();
    this.terrace();
    this.front();
    this.surround();
    this.lift();
  }

  /**
   * @param level where the reader is: floor `n` is reached at `n + 1`, and its front opens on the way there
   * @param at level the lift is passing, 0 = ground, 6 = terrace
   */
  pose(level: number, at: number, scroll: number): void {
    [-1, 1].forEach((s, side) => {
      this.entrance[side].rotation.y = s * opened(level, 0) * 2.85;
      for (let floor = 1; floor < WALLS.length; floor++) {
        this.swing.position.set((s * W) / 2, BASE + floor * LEVEL, 0.14);
        this.swing.rotation.y = s * opened(level, floor) * 2.85;
        this.swing.updateMatrix();
        for (const part of this.leaves[side]) part.setMatrixAt(floor - 1, this.swing.matrix);
      }
      for (const part of this.leaves[side]) part.instanceMatrix.needsUpdate = true;
    });
    this.car.position.y = BASE + 0.15 + Math.min(6, Math.max(0, at)) * LEVEL;
    // Only the floors in view need to move
    this.extras.forEach((extra, floor) => {
      if (level < 1 || Math.abs(level - 1 - floor) < 1.8) extra.step(scroll);
    });
    this.wheel.rotation.z = -scroll * 5;
    this.fan.rotation.y = scroll * 16;
    this.arm.rotation.z = Math.sin(scroll * 7) * 0.28;
    this.belt.children.forEach((box, i) => {
      const t = (i / this.belt.children.length + scroll * 0.55) % 1;
      box.position.x = -3.1 + t * 6;
      box.visible = t > 0.02 && t < 0.98;
    });
  }

  private lobby(k: Kit): void {
    const p = this.paints;
    k.soft(3.1, 1.05, 0.8, p.lit(INK, 0.35), [-0.6, 0.53, -3.4]);
    k.soft(3.3, 0.09, 1, p.brass, [-0.6, 1.1, -3.4], undefined, 0.03);
    k.person(0xff7a5f, [-0.6, 0.15, -4.1], 0, false);
    const sign = drawing(1024, 320, (g) => {
      fill(g, '#1b1440', 1024, 320);
      text(g, 'KG', 512, 170, 230, '#ffd46a', 'center');
    });
    k.screen(3, 0.94, p.picture(sign, 0.5, 1), [-0.6, 2.62, -6.45], 0, false);
    k.soft(2, 0.42, 0.85, p.lit(0x2459ff), [2.7, 0.3, -5.2], undefined, 0.14);
    k.soft(2, 0.75, 0.26, p.lit(0x2459ff), [2.7, 0.7, -5.62], undefined, 0.12);
    k.rod(0.42, 0.06, p.brass, [2.6, 0.42, -3.7]);
    k.rod(0.05, 0.4, p.lit(INK), [2.6, 0.2, -3.7]);
    k.plant([-3.8, 0, -5.6], 1.7);
    k.plant([3.9, 0, -2.2], 1.35, 0xffd566);
    k.box(3.4, 0.03, 2.1, p.lit(0xff7a5f, 0.4), [-0.6, 0.015, -1.5]);
  }

  private security(k: Kit): void {
    const p = this.paints;
    const map = drawing(1024, 512, (g) => {
      fill(g, '#1b1440', 1024, 512);
      text(g, '10 findings', 50, 80, 62, '#ffffff');
      const scores = [9.3, 9.1, 8.5, 8.2, 8, 7.5, 7.5, 6.5, 5.3, 1.2];
      scores.forEach((s, i) => {
        g.fillStyle = s > 9 ? '#ff5a47' : s >= 7 ? '#ff9d6b' : s > 6 ? '#ffd566' : '#7fb8ff';
        g.fillRect(56 + i * 94, 460 - s * 33, 62, s * 33);
      });
    });
    k.screen(4.1, 2.05, p.picture(map, 0.6, 1.05), [-1.4, 2.12, -6.42], 0, false);
    const code = p.picture(codeScreen('#241a55', '#ff9a85', '#ffd566'), 0.6, 1.05);
    k.desk(3.9, [-1.5, 0, -3.5]);
    for (const x of [-2.75, -1.95, -1, -0.2]) k.screen(0.72, 0.46, code, [x, 1.32, -3.7], 0);
    k.chair(INK, [-2.4, 0, -2.55], Math.PI);
    k.person(0x1b9a68, [-2.4, 0, -2.6], Math.PI);
    k.chair(INK, [-0.6, 0, -2.55], Math.PI);
    k.person(0xe2352b, [-0.6, 0, -2.6], Math.PI, true, 0x8a5636);
    // Vault: frame here, the wheel turns separately
    k.rod(1.34, 0.3, p.lit(INK, 0.3), [2.75, 1.62, -6.3], [Math.PI / 2, 0, 0], 1.34, 56);
    k.rod(1.16, 0.4, p.steel, [2.75, 1.62, -6.2], [Math.PI / 2, 0, 0], 1.16, 56);
    for (let i = 0; i < 12; i++) k.rod(0.07, 0.12, p.brass, [2.75 + Math.cos(i * 0.5236) * 0.98, 1.62 + Math.sin(i * 0.5236) * 0.98, -5.98], [Math.PI / 2, 0, 0]);
    // Server rack
    k.soft(0.95, 2.4, 0.8, p.lit(INK, 0.25), [3.75, 1.2, -4.1]);
    for (let i = 0; i < 9; i++) {
      k.box(0.78, 0.17, 0.02, p.lit(0x3a3175, 0.4), [3.75, 0.36 + i * 0.24, -3.69]);
      k.box(0.05, 0.05, 0.03, p.lamp(i % 4 ? 0x46e29a : 0xff5a47, 1, 2.2), [3.46, 0.36 + i * 0.24, -3.68]);
    }
  }

  private quality(k: Kit): void {
    const p = this.paints;
    // Conveyor with a scanner arch
    k.soft(7, 0.16, 1, p.lit(INK, 0.35), [-0.2, 0.95, -3.4], undefined, 0.07);
    for (let i = 0; i < 6; i++) k.box(0.1, 0.9, 0.75, p.steel, [-3.4 + i * 1.28, 0.45, -3.4]);
    for (let i = 0; i < 15; i++) k.rod(0.055, 0.9, p.steel, [-3.45 + i * 0.465, 1.05, -3.4], [Math.PI / 2, 0, 0], 0.055, 10);
    for (const s of [-1, 1]) k.soft(0.3, 1.75, 0.22, p.lit(0x0c8f58), [0.1, 1.7, -3.4 + s * 0.72]);
    k.soft(0.34, 0.3, 1.7, p.lit(0x0c8f58), [0.1, 2.6, -3.4]);
    k.box(0.05, 1.3, 1.2, p.lamp(0xbfffdc, 0.7, 1.6), [0.1, 1.75, -3.4]);
    const board = drawing(900, 520, (g) => {
      fill(g, '#ffffff', 900, 520);
      text(g, 'Test run', 50, 76, 58, '#1b1440');
      for (let i = 0; i < 5; i++) {
        g.fillStyle = i === 3 ? '#e2352b' : '#0c8f58';
        g.beginPath();
        g.arc(82, 170 + i * 72, 24, 0, 7);
        g.fill();
        g.strokeStyle = '#fff';
        g.lineWidth = 8;
        g.beginPath();
        if (i === 3) {
          g.moveTo(73, 161 + i * 72); g.lineTo(91, 179 + i * 72); g.moveTo(91, 161 + i * 72); g.lineTo(73, 179 + i * 72);
        } else {
          g.moveTo(71, 171 + i * 72); g.lineTo(79, 180 + i * 72); g.lineTo(94, 161 + i * 72);
        }
        g.stroke();
        g.fillStyle = '#cdc9ee';
        g.fillRect(136, 160 + i * 72, 380 + ((i * 131) % 270), 20);
      }
    });
    k.screen(3.3, 1.9, p.picture(board, 0.5, 0.85), [-2.2, 2.25, -6.42], 0, false);
    // Reject bin
    k.soft(1.1, 0.8, 0.9, p.lit(0xe2352b), [3.75, 0.4, -4.7]);
    k.soft(0.5, 0.5, 0.5, p.lit(0xffd566), [3.7, 0.95, -4.7], [0.3, 0.4, 0.2]);
    k.person(0x2459ff, [2.1, 0, -4.9], 0, false, 0x9b6240);
    k.desk(1.7, [1.9, 0, -6]);
    k.screen(0.8, 0.5, p.picture(codeScreen('#0b3d2a', '#8df0bd', '#ffffff'), 0.6, 1.05), [1.9, 1.35, -6.1]);
    k.plant([-3.95, 0, -5.4], 1.2, 0xffd566);
  }

  private hackathon(k: Kit): void {
    const p = this.paints;
    // Bean bags
    const bag = new THREE.SphereGeometry(0.55, 24, 16);
    bag.scale(1, 0.72, 1);
    k.put(bag, p.lit(0xd41f86), [3.75, 0.36, -0.95]);
    k.put(bag.clone(), p.lit(0x2459ff), [-3.65, 0.36, -0.9]);
  }

  private workshop(k: Kit): void {
    const p = this.paints;
    const chart = drawing(1024, 520, (g) => {
      fill(g, '#ffffff', 1024, 520);
      [120, 170, 140, 210, 180, 250, 220, 290, 250, 330].forEach((h, i) => {
        g.fillStyle = '#c3c6ff';
        g.fillRect(50 + i * 62, 480 - h, 40, h);
      });
      g.strokeStyle = '#1b1440';
      g.lineWidth = 14;
      g.lineJoin = g.lineCap = 'round';
      g.beginPath();
      [330, 290, 310, 240, 262, 190, 214, 140, 170, 110].forEach((y, i) => (i ? g.lineTo(70 + i * 62, y) : g.moveTo(70, y)));
      g.stroke();
      g.setLineDash([2, 30]);
      g.beginPath();
      g.moveTo(628, 110); g.lineTo(760, 130); g.lineTo(860, 80); g.lineTo(980, 60);
      g.stroke();
    });
    k.screen(3.6, 1.85, p.picture(chart, 0.5, 0.85), [-2, 2.2, -6.42], 0, false);
    // Peg board with a giant key tag
    k.soft(2.9, 1.9, 0.08, p.lit(0xe9c79a, 0.45), [2.35, 2.2, -6.44], undefined, 0.03);
    const tag = drawing(720, 300, (g) => {
      fill(g, '#ffffff', 720, 300);
      text(g, 'GHSA', 360, 100, 92, '#1b1440', 'center');
      text(g, 'jr3p-8j9x-v449', 360, 205, 66, '#e2352b', 'center', 640);
    });
    k.screen(1.75, 0.73, p.picture(tag, 0.5, 0.85), [2.35, 2, -6.32], 0, false);
    k.put(new THREE.TorusGeometry(0.15, 0.03, 8, 28), p.brass, [2.35, 2.55, -6.32]);
    k.desk(4.4, [-1.2, 0, -3.6], 0xe9c79a, 1.1);
    k.screen(0.95, 0.6, p.picture(codeScreen('#1b1440', '#ffb8dc', '#ffffff'), 0.6, 1.05), [-2.4, 1.4, -3.8], 0);
    k.screen(0.95, 0.6, p.picture(codeScreen('#1b1440', '#9ed3ff', '#ffd566'), 0.6, 1.05), [-1.3, 1.4, -3.8], 0);
    k.chair(0xd41f86, [-1.9, 0, -2.5], Math.PI);
    k.person(0xffd566, [-1.9, 0, -2.55], Math.PI, true, 0x9b6240);
    k.soft(0.7, 0.5, 0.5, p.lit(0xe2352b), [0.35, 1.08, -3.7]);
    k.put(new THREE.TorusGeometry(0.16, 0.03, 8, 20, Math.PI), p.steel, [0.35, 1.33, -3.7]);
    // Shelves of parts
    k.soft(1.7, 2.5, 0.55, p.lit(INK, 0.25), [3.4, 1.25, -4.2], undefined, 0.03);
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 3; c++) k.soft(0.44, 0.46, 0.5, p.lit([0xff7a5f, 0xffd566, 0x2459ff, 0xa5e3bd, 0xffffff][(r * 2 + c) % 5]), [2.9 + c * 0.5, 0.38 + r * 0.59, -4.12], undefined, 0.04);
  }

  private study(k: Kit): void {
    const p = this.paints;
    ['Build', 'Break', 'Verify'].forEach((word, i) => {
      const art = drawing(420, 300, (g) => {
        fill(g, ['#2459ff', '#e2352b', '#0c8f58'][i], 420, 300);
        text(g, word, 210, 156, 96, '#ffffff', 'center', 360);
      });
      k.screen(1.4, 1, p.picture(art, 0.45, 0.8), [-0.95 + i * 1.65, 2.35, -6.42], 0, false);
    });
    // Bookcase
    k.soft(1.9, 3, 0.5, p.lit(0x8a5636, 0.35), [-3.35, 1.5, -6.1], undefined, 0.03);
    for (let r = 0; r < 4; r++) {
      k.box(1.7, 0.62, 0.02, p.lit(INK, 0.2), [-3.35, 0.45 + r * 0.72, -5.84]);
      for (let b = 0; b < 9; b++) {
        const h = 0.4 + ((b * 7 + r * 3) % 5) * 0.035;
        k.box(0.13, h, 0.24, p.lit([0xe2352b, 0xffd566, 0x2459ff, 0xffffff, 0x0c8f58, 0xff7a5f][(b + r * 2) % 6]), [-4.05 + b * 0.172, 0.16 + r * 0.72 + h / 2, -5.78]);
      }
    }
    k.box(4.6, 0.03, 2.7, p.lit(0x2459ff, 0.35), [0.5, 0.016, -3.1]);
    k.box(4.2, 0.03, 2.3, p.lit(PAPER, 0.4), [0.5, 0.022, -3.1]);
    k.desk(2.5, [0.7, 0, -4.4], 0x8a5636, 0.95);
    k.screen(1.05, 0.62, p.picture(codeScreen('#1b1440', '#9ed3ff', '#ffd566'), 0.6, 1.05), [1.15, 1.4, -4.3], Math.PI + 0.35);
    k.chair(INK, [0.6, 0, -5.4], 0);
    k.person(0x2459ff, [0.6, 0, -5.35], 0);
    k.rod(0.06, 0.15, p.lit(0xe2352b), [-0.15, 0.9, -4.2], undefined, 0.07, 14);
    // Reading chair, lamp, plants
    k.soft(1.05, 0.45, 0.95, p.lit(0xff7a5f), [3.35, 0.36, -3.6], [0, -0.5, 0], 0.16);
    k.soft(1.05, 1, 0.28, p.lit(0xff7a5f), [3.6, 0.8, -4.02], [0, -0.5, 0], 0.13);
    k.rod(0.03, 2, p.brass, [4.05, 1, -5.2]);
    k.rod(0.36, 0.4, p.lamp(0xffe3a1, 0.7, 2.2), [4.05, 2.1, -5.2], undefined, 0.2);
    k.plant([-1.75, 0, -5.9], 1.25, 0xffffff);
  }

  private movers(): void {
    const p = this.paints;
    const at = (level: number) => BASE + 0.1 + level * LEVEL;
    // Vault wheel, floor 1
    const w = new Kit(p);
    w.put(new THREE.TorusGeometry(0.5, 0.055, 12, 44), p.brass);
    for (let i = 0; i < 3; i++) w.rod(0.04, 1, p.brass, [0, 0, 0], [0, 0, (i * Math.PI) / 3]);
    w.rod(0.15, 0.22, p.brass, [0, 0, 0], [Math.PI / 2, 0, 0]);
    this.wheel.add(w.bake());
    this.wheel.position.set(2.75, at(1) + 1.62, -5.82);
    // Boxes on the belt, floor 2
    [0xffd566, 0xff7a5f, 0x2459ff, 0xffffff, 0xffd566].forEach((c) => {
      const b = new Kit(p);
      b.soft(0.62, 0.56, 0.62, p.lit(c), [0, 0.28, 0], undefined, 0.05);
      b.box(0.63, 0.57, 0.12, p.lit(INK, 0.3), [0, 0.28, 0]);
      this.belt.add(b.bake());
    });
    this.belt.position.set(0, at(2) + 1.12, -3.4);
    // Robot arm, floor 2
    const a = new Kit(p);
    a.soft(0.22, 1.1, 0.22, p.lit(0xef8200), [0, 0.5, 0]);
    a.ball(0.17, p.steel, [0, 1.05, 0]);
    a.soft(0.95, 0.18, 0.18, p.lit(0xef8200), [-0.42, 1.15, 0]);
    a.rod(0.09, 0.3, p.steel, [-0.86, 0.98, 0]);
    this.arm.add(a.bake());
    this.arm.position.set(3.55, at(2) + 0.75, -3.2);
    // Ceiling fan, floor 5
    const f = new Kit(p);
    f.rod(0.03, 0.5, p.brass, [0, 0.2, 0]);
    f.rod(0.14, 0.12, p.brass, [0, -0.08, 0]);
    for (let i = 0; i < 4; i++) {
      const blade = new THREE.BoxGeometry(1.05, 0.025, 0.2);
      blade.translate(0.62, 0, 0);
      f.put(blade, p.lit(0x8a5636), [0, -0.08, 0], [0.12, (i * Math.PI) / 2, 0]);
    }
    this.fan.add(f.bake());
    this.fan.position.set(0.5, at(5) + 3.05, -3);
    this.add(this.wheel, this.belt, this.arm, this.fan);
  }

  private terrace(): void {
    const p = this.paints;
    const k = new Kit(p);
    const dark = p.matte(INK, 0.5);
    k.box(W, 0.12, D, p.matte(0xd8d2ef), [0, 0.06, -D / 2]);
    // Parapet and railing
    for (const s of [-1, 1]) k.soft(0.18, 0.75, D, p.matte(PAPER), [s * (W / 2 - 0.09), 0.38, -D / 2]);
    k.box(W, 0.06, 0.06, p.brass, [0, 1, -0.1]);
    for (let i = 0; i <= 18; i++) k.rod(0.025, 0.95, p.brass, [-W / 2 + (i * W) / 18, 0.5, -0.1], undefined, 0.025, 8);
    // Hoarding
    for (const x of [-3.2, -1.1, 1.1, 3.2]) {
      k.box(0.16, 6.9, 0.16, dark, [x, 3.45, -3.3]);
      k.box(0.1, 4.6, 0.1, dark, [x, 1.9, -4.3], [0.5, 0, 0]);
    }
    k.soft(8.9, 4.7, 0.24, dark, [0, 4.75, -3.05], undefined, 0.04);
    const poster = drawing(2048, 1040, (g) => {
      fill(g, '#ffd566', 2048, 1040);
      g.fillStyle = '#ff9a85';
      g.beginPath();
      g.arc(1810, 950, 430, 0, 7);
      g.fill();
      text(g, 'What should I', 96, 200, 206, '#1b1440', 'left', 1840);
      text(g, 'try to open first?', 96, 420, 206, '#1b1440', 'left', 1840);
      g.fillStyle = '#1b1440';
      g.fillRect(96, 660, 1500, 12);
      text(g, 'Kanan Gandhi', 96, 780, 110, '#1b1440', 'left', 1500);
      g.font = `600 78px 'Hanken Grotesk', sans-serif`;
      g.fillText('Security, QA, AI agents and Angular', 96, 905, 1500);
    });
    k.put(new THREE.PlaneGeometry(8.6, 4.37), p.picture(poster, 0.42, 0.92), [0, 4.75, -2.92]);
    for (const x of [-3, -1, 1, 3]) {
      k.box(0.05, 0.05, 1.1, dark, [x, 2.25, -2.5]);
      k.soft(0.36, 0.16, 0.22, p.lamp(0xfff3d6, 0.6, 3), [x, 2.32, -1.95], [-0.7, 0, 0], 0.03);
    }
    // Water tank, dish, plants, chairs and string lights
    k.rod(0.72, 1.35, p.matte(0x1b1440, 0.7), [-3.4, 1.35, -5.6], undefined, 0.66, 30);
    k.box(1.3, 0.6, 1.3, p.matte(PAPER), [-3.4, 0.4, -5.6]);
    k.plant([-3.9, 0.1, -0.9], 1.1);
    k.plant([3.9, 0.1, -0.9], 1.3, 0x2459ff);
    k.plant([3.2, 0.1, -0.7], 0.8, 0xffd566);
    k.soft(1.5, 0.12, 0.5, p.matte(0x8a5636), [-1.5, 0.5, -1.2]);
    k.box(0.1, 0.4, 0.4, dark, [-2, 0.25, -1.2]);
    k.box(0.1, 0.4, 0.4, dark, [-1, 0.25, -1.2]);
    for (const s of [-1, 1]) k.rod(0.04, 2, dark, [s * 4.3, 1.1, -0.3]);
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      k.ball(0.075, p.lamp(0xffe3a1, 0.6, 3.4), [-4.3 + t * 8.6, 2.05 - Math.sin(t * Math.PI) * 0.7, -0.3]);
    }
    k.bake();
    k.position.y = TOP;
    this.add(k);
  }

  /**
   * The facade. Every floor has its own pair of leaves hinged at the building's edges, so the rooms open one at a time.
   * The ground floor carries the entrance canopy. The five floors above are alike, so they are drawn as instances.
   */
  private front(): void {
    const glass = facadeGlass();
    for (const s of [-1, 1]) {
      const ground = new THREE.Group();
      ground.position.set((s * W) / 2, BASE, 0.14);
      ground.add(clear(this.leaf(s, true, glass), glass));
      this.entrance.push(ground);
      this.add(ground);
      const upper: THREE.InstancedMesh[] = [];
      clear(this.leaf(s, false, glass), glass).children.forEach((o) => {
        const part = o as THREE.Mesh;
        const many = new THREE.InstancedMesh(part.geometry, part.material as THREE.Material, WALLS.length - 1);
        many.castShadow = part.castShadow;
        many.receiveShadow = part.receiveShadow;
        many.renderOrder = part.renderOrder;
        many.frustumCulled = false;
        upper.push(many);
        this.add(many);
      });
      this.leaves.push(upper);
    }
  }

  /** One half of one floor's front, with its hinge at the origin. */
  private leaf(s: number, ground: boolean, glass: THREE.Material): Kit {
    const p = this.paints;
    const k = new Kit(p);
    const dark = p.matte(CHARCOAL, 0.5);
    const trim = p.matte(0x6a6e78, 0.4);
    const stone = p.surface('stone', STONE, 3.7);
    const slot = p.lamp(0xfff1d2, 0.7, 2.6);
    // Portal pier, measured from the middle: outer edge, inner edge.
    const [outer, inner] = s < 0 ? [3, 2.05] : [2, 0.9];
    const w = W / 2 - 0.02;
    const h = LEVEL - 0.01;
    /** Box from `a` to `b` out from the middle, `y0` to `y1` up, `z0` to `z1` forward. */
    const block = (m: THREE.Material, a: number, b: number, y0: number, y1: number, z0: number, z1: number) =>
      k.box(Math.abs(b - a), y1 - y0, z1 - z0, m, [s * ((a + b) / 2 - W / 2), (y0 + y1) / 2, (z0 + z1) / 2]);
    block(glass, 0.01, w, 0, h, -0.02, 0.02);
    // Mullions with bright caps, closer together inside the portal
    for (let i = 1; i <= 3; i++) {
      const x = outer + ((w - outer) * i) / 3;
      block(dark, x - 0.04, x + 0.04, 0, h, -0.05, 0.08);
      block(trim, x - 0.015, x + 0.015, 0.2, h - 0.4, 0.08, 0.1);
    }
    for (let x = 0.01; x < inner; x += 0.68) block(dark, x, x + 0.05, 0, h, -0.05, 0.08);
    block(dark, 0.01, inner, h - 0.12, h, -0.05, 0.1);
    block(dark, 0.01, inner, 0, 0.12, -0.05, 0.1);
    if (!ground) block(dark, 0.01, inner, LEVEL / 2 - 0.03, LEVEL / 2 + 0.03, -0.05, 0.08);
    block(dark, outer, w, 0.95, 1, -0.05, 0.08);
    // Charcoal band, with a drip line and a strip of light tucked beneath it
    const reach = s > 0 ? 0.5 : 0.36;
    block(dark, outer, W / 2 + 0.3, h - 0.42, h, -0.05, reach);
    block(trim, outer, W / 2 + 0.31, h - 0.45, h - 0.42, -0.05, reach + 0.015);
    block(slot, outer + 0.1, w - 0.1, h - 0.47, h - 0.45, 0.14, 0.2);
    block(dark, outer, W / 2 + 0.3, 0, 0.2, -0.05, reach);
    // Stone pier
    block(stone, inner, outer, 0, h, -0.05, 0.95);
    if (s > 0) block(slot, 1.38, 1.5, ground ? 0.4 : 0, ground ? 2.7 : h, 0.9, 0.98);
    if (!ground) return k.bake();

    // Entrance canopy: charcoal slab, timber soffit, downlights and a stone-clad pier at the corner
    const edge = s < 0 ? 4.1 : 3.1;
    block(dark, 0, edge, h - 0.7, h, 0.1, 2.9);
    block(trim, 0, edge + 0.01, h - 0.4, h - 0.37, 0.1, 2.915);
    block(p.surface('planks', 0xb8743f, 2.4, 0.7), 0, edge - 0.12, h - 0.76, h - 0.7, 0.1, 2.8);
    for (let x = 0.45; x < edge - 0.3; x += 0.9) for (const z of [0.7, 1.45, 2.2]) {
      block(dark, x - 0.04, x + 0.2, h - 0.78, h - 0.76, z - 0.04, z + 0.2);
      block(slot, x, x + 0.16, h - 0.79, h - 0.77, z, z + 0.16);
    }
    block(p.surface('stone', 0x5b5e67, 1.9), edge - 0.8, edge, -0.05, h - 0.7, 1.75, 2.7);
    block(slot, edge - 0.84, edge - 0.79, 0.4, h - 1, 2.18, 2.27);
    // Doors with pull bars and a kick plate
    for (const x of [0.02, 0.84]) block(p.brass, x, x + 0.05, 0.05, 2.45, 0.02, 0.14);
    block(p.brass, 0.02, 0.89, 2.4, 2.48, 0.02, 0.14);
    block(p.brass, 0.07, 0.84, 0.05, 0.25, 0.02, 0.1);
    block(p.steel, 0.16, 0.2, 0.75, 1.75, 0.14, 0.2);
    return k.bake();
  }

  /** What stays put when the front opens: roof edge, side walls and planting. */
  private surround(): void {
    const p = this.paints;
    const k = new Kit(p);
    const dark = p.matte(CHARCOAL, 0.5);
    const stone = p.surface('stone', STONE, 3.7);
    const glass = facadeGlass();
    // Overhanging roof, with the head of the portal in front of it
    k.box(0.75, 0.4, D + 0.9, dark, [W / 2 + 0.3, TOP + 0.22, -D / 2 + 0.3]);
    k.box(0.75, 0.4, D + 0.9, dark, [-W / 2 - 0.3, TOP + 0.22, -D / 2 + 0.3]);
    k.box(W + 1.3, 0.36, 0.75, dark, [0, TOP + 0.21, 0.55]);
    k.box(5, 0.5, 1.12, stone, [-0.5, TOP + 0.28, 0.56]);
    for (const s of [-1, 1]) {
      this.wing(k, s, glass);
      // Planters clear of the swinging front
      k.box(5.4, 0.55, 1.5, dark, [s * 8, 0.27, 3.9]);
      k.box(5.5, 0.06, 1.6, p.surface('stone', 0xc9cbd0, 2), [s * 8, 0.57, 3.9]);
      k.shrubs(5, [s * 8, 0.7, 3.9], 1, s > 0 ? 0xffd566 : 0xffffff);
      // Handrails and slim bollard lights by the steps
      for (const z of [2.5, 3.6]) k.rod(0.025, 0.95, p.steel, [s * 4.15 - 0.5, 0.55, z], undefined, 0.025, 8);
      k.rod(0.03, 1.4, p.steel, [s * 4.15 - 0.5, 1.02, 3.05], [Math.PI / 2, 0, 0], 0.03, 8);
      for (const z of [6.2, 9]) {
        k.rod(0.08, 0.8, dark, [s * 5.4, 0.4, z]);
        k.rod(0.085, 0.14, p.lamp(0xffe3a1, 0.8, 3), [s * 5.4, 0.82, z]);
      }
      for (const x of [6, 8, 10]) k.ball(0.1, p.lamp(0xffe3a1, 0.6, 3), [s * x, 0.4, 4.7]);
    }
    for (let i = 0; i < 3; i++) {
      k.box(8.2 + i * 0.4, 0.1, 0.5, p.surface('stone', 0xd9dade, 2), [-0.5, 0.25 - i * 0.1, 2.2 + i * 0.45]);
      k.box(8.2 + i * 0.4, 0.02, 0.05, p.brass, [-0.5, 0.305 - i * 0.1, 2.42 + i * 0.45]);
    }
    k.box(2.2, 0.03, 1.2, p.matte(0x3a3d46, 1), [0, 0.365, 1.1]);
    this.add(clear(k.bake(), glass));
  }

  /** An office wing beside the rooms, set back so the open front and the lift stand clear of it. */
  private wing(k: Kit, s: number, glass: THREE.Material): void {
    const p = this.paints;
    const dark = p.matte(CHARCOAL, 0.5);
    const stone = p.surface('stone', STONE, 3.7);
    const trim = p.matte(0x6a6e78, 0.4);
    const floors = 5;
    const front = s > 0 ? -2.8 : -1.9;
    const back = -9;
    const wide = 5.4;
    const deep = front - back;
    const x = s * (W / 2 + 0.05 + wide / 2);
    const z = (front + back) / 2;
    const side = s * (W / 2 + 0.05 + wide);
    const top = BASE + floors * LEVEL;
    // Furniture behind the glass throws no shadows, which keeps it cheap
    const inside = new Kit(p);
    for (let i = 0; i < floors; i++) {
      const y = BASE + i * LEVEL;
      inside.box(wide - 0.3, LEVEL, 0.1, p.lit(0xe8cfa4, 0.75, 0.16), [x, y + LEVEL / 2, back + 1.2]);
      inside.box(wide - 0.3, 0.12, deep - 0.3, p.lit(0xe4e0d6, 0.4), [x, y + 0.06, z]);
      for (const d of [0.9, 2.6]) for (const c of [-1.6, 0, 1.6]) inside.box(1, 0.05, 0.14, p.lamp(0xfff3d6, 0.6, 2.2), [x + c, y + LEVEL - 0.5, front - d]);
      [-1.7, 0, 1.7].forEach((c, n) => {
        inside.desk(1.3, [x + c, y + 0.1, front - 1.5], 0xd9c3a0, 0.7);
        inside.box(0.55, 0.36, 0.05, p.lit(INK, 0.2), [x + c, y + 1.2, front - 1.62]);
        if ((i + n) % 2) inside.person([0x2459ff, 0xff7a5f, 0x1b9a68][(i * 2 + n) % 3], [x + c, y + 0.05, front - 2.3], 0, true, 0xb9784f, false);
        else inside.chair([0xff7a5f, 0x2459ff, 0xffd566][n], [x + c, y + 0.05, front - 2.3], 0);
      });
      inside.plant([x - s * 2.2, y + 0.1, front - 0.7], 1, 0xf6f4ff);
      // Pictures and a cupboard along the back wall
      for (const c of [-1.5, 0.4]) inside.box(1.1, 0.75, 0.05, p.lit([0x9ed3ff, 0xffb8dc, 0xa5e3bd, 0xffd566, 0xff9a85][(i + (c > 0 ? 2 : 0)) % 5], 0.6), [x + c, y + 2, back + 1.28]);
      inside.box(1, 1.7, 0.4, p.lit(0x8a5636, 0.4), [x + 1.8, y + 0.95, back + 1.45]);
      if (i) k.box(wide + 0.45, 0.66, deep + 0.4, dark, [x + s * 0.2, y - 0.09, z + 0.2]);
      if (i) k.box(wide + 0.47, 0.03, deep + 0.42, trim, [x + s * 0.2, y - 0.43, z + 0.2]);
      k.box(wide, 0.05, 0.1, dark, [x, y + 1.05, front]);
    }
    k.box(wide + 0.9, 0.5, deep + 1, dark, [x + s * 0.4, top + 0.1, z + 0.4]);
    inside.bake().children.forEach((o) => (o.castShadow = false));
    this.add(inside);
    this.roofPlant(k, x, top + 0.35, front);
    k.box(wide, top - BASE, 0.03, glass, [x, (top + BASE) / 2, front]);
    k.box(0.03, top - BASE, deep, glass, [side, (top + BASE) / 2, z]);
    for (let i = 0; i <= 4; i++) k.box(0.08, top - BASE, 0.1, dark, [x - wide / 2 + (i * wide) / 4, (top + BASE) / 2, front]);
    for (let d = 0.6; d < deep; d += 2) k.box(0.7, top - BASE, 0.5, stone, [side + s * 0.2, (top + BASE) / 2, front - d - 0.4]);
  }

  /** Plant on top of a wing: air handlers, a duct, solar panels and a guard rail. */
  private roofPlant(k: Kit, x: number, y: number, front: number): void {
    const p = this.paints;
    const metal = p.matte(0xc6cad2, 0.5);
    const dark = p.matte(CHARCOAL, 0.5);
    for (const c of [-1.5, 0.1]) {
      k.box(1.25, 0.85, 1.1, metal, [x + c, y + 0.5, front - 4.6]);
      k.rod(0.4, 0.06, dark, [x + c, y + 0.95, front - 4.6], undefined, 0.4, 24);
      for (let i = 0; i < 5; i++) k.box(1.05, 0.04, 0.04, dark, [x + c, y + 0.25 + i * 0.13, front - 4.03]);
    }
    k.box(3.6, 0.32, 0.4, metal, [x - 0.3, y + 0.25, front - 5.5]);
    for (const c of [-1.6, -0.3, 1]) {
      k.box(1.15, 0.05, 1.5, p.matte(0x24406e, 0.2), [x + c, y + 0.5, front - 2.2], [0.45, 0, 0]);
      for (const d of [-0.3, 0, 0.3]) k.box(0.02, 0.06, 1.5, metal, [x + c + d, y + 0.505, front - 2.2], [0.45, 0, 0]);
    }
    for (let i = 0; i <= 6; i++) k.rod(0.025, 0.9, p.steel, [x - 2.6 + i * 0.87, y + 0.45, front - 0.1], undefined, 0.025, 8);
    for (const r of [0.5, 0.9]) k.rod(0.025, 5.2, p.steel, [x, y + r, front - 0.1], [0, 0, Math.PI / 2], 0.025, 8);
  }

  /** Outside lift. Its car follows the reader up the building. */
  private lift(): void {
    const p = this.paints;
    const x = W / 2 + 0.95;
    const k = new Kit(p);
    const dark = p.matte(CHARCOAL, 0.5);
    for (const [dx, dz] of [[-0.75, 0], [0.75, 0], [-0.75, -1.5], [0.75, -1.5]]) k.box(0.1, TOP + 1.6, 0.1, dark, [x + dx, (TOP + 1.6) / 2, -1 + dz]);
    for (let i = 0; i <= 6; i++) k.box(1.6, 0.1, 1.6, dark, [x, BASE + i * LEVEL, -1.75]);
    k.soft(1.9, 0.25, 1.9, p.matte(PAPER), [x, TOP + 1.65, -1.75]);
    this.add(k.bake());
    const car = new Kit(p);
    car.box(1.3, 0.1, 1.3, p.brass, [0, 0.05, 0]);
    car.box(1.3, 0.12, 1.3, p.brass, [0, 2.4, 0]);
    car.box(1.2, 2.3, 0.06, p.lit(0xffe9b8, 1), [0, 1.2, -0.6]);
    for (const s of [-1, 1]) for (const z of [-0.6, 0.6]) car.box(0.07, 2.3, 0.07, p.brass, [s * 0.6, 1.2, z]);
    car.box(1.2, 0.05, 0.05, p.brass, [0, 1, 0.6]);
    car.person(0xe2352b, [0, 0.1, 0], 0, false);
    this.car.add(car.bake());
    this.car.position.set(x, 0, -1.75);
    this.add(this.car);
  }
}
