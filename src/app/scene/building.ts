import * as THREE from 'three';
import { FONT, INK, Kit, PAPER, Paints, drawing } from './kit';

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

/** Six furnished levels, a terrace with a hoarding, and a front that opens like a doll's house. */
export class Building extends THREE.Group {
  private readonly doors: THREE.Group[] = [];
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
    this.movers();
    this.terrace();
    this.front();
    this.lift();
  }

  /** @param at level the lift is passing, 0 = ground, 6 = terrace */
  pose(open: number, at: number, scroll: number): void {
    this.doors.forEach((d, i) => (d.rotation.y = (i ? 1 : -1) * open * 2.85));
    this.car.position.y = BASE + 0.15 + Math.min(6, Math.max(0, at)) * LEVEL;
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
    const names: [string, string, string][] = [
      ['Sentinel', 'MCP', '#9ed3ff'], ['VeriChain', 'Agent', '#ffb8dc'], ['ClauseGuard', 'AI', '#ff9a85'], ['PromptPay', 'Guard', '#a5e3bd'],
    ];
    names.forEach(([a, b, c], i) => {
      const poster = drawing(420, 560, (g) => {
        fill(g, c, 420, 560);
        text(g, a, 34, 86, 62, '#1b1440', 'left', 352);
        text(g, b, 34, 154, 62, '#1b1440', 'left', 352);
        g.fillStyle = '#1b1440';
        g.strokeStyle = '#1b1440';
        g.lineWidth = 16;
        if (i === 0) { g.beginPath(); g.arc(210, 370, 104, 0, 7); g.stroke(); g.lineWidth = 26; g.beginPath(); g.moveTo(160, 372); g.lineTo(198, 410); g.lineTo(264, 332); g.stroke(); }
        if (i === 1) [0, 1, 2].forEach((n) => g.fillRect(50 + n * 112, 370 - (100 - n * 28), 98, (100 - n * 28) * 2));
        if (i === 2) { g.fillStyle = '#fff'; g.fillRect(100, 240, 220, 270); [0, 1, 2, 3, 4].forEach((n) => { g.fillStyle = n % 2 ? '#e2352b' : '#b9b5d6'; g.fillRect(126, 272 + n * 46, 168 - n * 14, 20); }); }
        if (i === 3) { g.fillRect(250, 230, 26, 280); for (let n = 0; n < 15; n++) { g.fillStyle = n % 3 ? '#1b1440' : '#e2352b'; g.beginPath(); g.arc(80 + (n % 5) * 34, 290 + Math.floor(n / 5) * 70, 14, 0, 7); g.fill(); } g.beginPath(); g.fillStyle = '#1b1440'; g.arc(338, 370, 24, 0, 7); g.fill(); }
      });
      k.screen(1.5, 2, p.picture(poster, 0.45, 0.8), [-3.15 + i * 1.82, 2.05, -6.42], 0, false);
    });
    // One long table, four laptops, four people
    k.desk(6.4, [-0.3, 0, -3.7], 0xffffff, 1.3);
    [0xe2352b, 0x2459ff, 0x0c8f58, 0xd41f86].forEach((c, i) => {
      const x = -2.7 + i * 1.6;
      k.chair(i % 2 ? 0xff7a5f : 0x2459ff, [x, 0, -4.7], 0);
      k.person(c, [x, 0, -4.65], 0, true, [0xb9784f, 0x8a5636, 0xd09a6e, 0x9b6240][i]);
      k.soft(0.56, 0.03, 0.4, p.steel, [x, 0.85, -3.75], undefined, 0.01);
      k.soft(0.56, 0.38, 0.03, p.steel, [x, 1.03, -3.54], [0.25, 0, 0], 0.01);
      k.rod(0.055, 0.14, p.lit(0xffffff), [x + 0.5, 0.9, -3.5], undefined, 0.065, 14);
    });
    k.soft(0.7, 0.07, 0.7, p.lit(0xe9c79a), [-0.3, 0.86, -3.4], [0, 0.4, 0], 0.02);
    // Bean bags and bunting
    const bag = new THREE.SphereGeometry(0.55, 24, 16);
    bag.scale(1, 0.72, 1);
    k.put(bag, p.lit(0xd41f86), [3.55, 0.36, -2]);
    k.put(bag.clone(), p.lit(0x2459ff), [2.4, 0.36, -1.4]);
    for (let i = 0; i < 14; i++) {
      const t = i / 13;
      const flag = new THREE.CylinderGeometry(0.17, 0, 0.36, 3, 1);
      flag.scale(1, 1, 0.15);
      k.put(flag, p.lit([0xe2352b, 0x2459ff, 0xffffff, 0x0c8f58][i % 4]), [-4 + t * 8, 3.22 - Math.sin(t * Math.PI * 2) ** 2 * 0.24, -1.1]);
    }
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

  /** The glass front, in two halves hinged at the building's edges. */
  private front(): void {
    const p = this.paints;
    const glass = new THREE.MeshStandardMaterial({ color: 0x7fb0ff, metalness: 0.75, roughness: 0.16 });
    const h = TOP - BASE - 0.1;
    for (const s of [-1, 1]) {
      const hinge = new THREE.Group();
      hinge.position.set((s * W) / 2, BASE, 0.14);
      const k = new Kit(p);
      const w = W / 2 - 0.02;
      const x = (-s * w) / 2;
      k.box(w, h, 0.07, glass, [x, h / 2, 0]);
      for (let i = 0; i <= 6; i++) k.box(w, i === 0 || i === 6 ? 0.3 : 0.42, 0.16, p.matte(PAPER), [x, Math.min(h - 0.15, Math.max(0.15, i * LEVEL)), 0]);
      for (let i = 0; i <= 4; i++) k.box(0.1, h, 0.14, p.matte(INK, 0.5), [-s * Math.min(w - 0.05, Math.max(0.05, (w * i) / 4)), h / 2, 0]);
      for (let i = 0; i < 6; i++) k.box(w, 0.05, 0.12, p.matte(INK, 0.5), [x, i * LEVEL + 1.25, 0]);
      WALLS.forEach((c, i) => k.box(w - 0.3, 0.13, 0.18, p.matte(c), [x, i * LEVEL + LEVEL - 0.02, 0.02]));
      // Entrance
      k.box(1.2, 2.5, 0.12, p.brass, [-s * (w - 0.62), 1.35, 0.03]);
      k.box(1.02, 2.3, 0.14, glass, [-s * (w - 0.62), 1.3, 0.04]);
      hinge.add(k.bake());
      this.doors.push(hinge);
      this.add(hinge);
    }
    this.doors.reverse();
  }

  /** Outside lift. Its car follows the reader up the building. */
  private lift(): void {
    const p = this.paints;
    const x = W / 2 + 0.95;
    const k = new Kit(p);
    const dark = p.matte(INK, 0.5);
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
