import * as THREE from 'three';
import { INK, Kit, PAPER, Paints, drawing, FONT, lettering } from './kit';

const HALF = 4.4;

const KEY_TIP = 4.75;
const CUTS = [0.12, -0.22, 0.24, -0.06, 0.14];

/** Height of the key's top edge at distance `u` along the blade. */
function keyEdge(u: number): number {
  let h = 0.44;
  CUTS.forEach((c, i) => {
    h = Math.min(h, c + Math.max(0, Math.abs(u - i) - 0.14) * 1.05);
  });
  return Math.min(h, -0.45 + (KEY_TIP - u) * 1.3);
}

function buildKey(paints: Paints): THREE.Group {
  const kit = new Kit(paints);
  const blade = new THREE.Shape();
  blade.moveTo(-1.9, -0.66);
  blade.lineTo(4.45, -0.66);
  blade.lineTo(KEY_TIP, -0.45);
  for (let u = KEY_TIP; u >= -1.2; u -= 0.04) blade.lineTo(u, keyEdge(u));
  blade.lineTo(-1.9, 0.5);
  blade.closePath();
  const bow = new THREE.Shape();
  bow.moveTo(-1.4, -0.8);
  bow.lineTo(-1.4, 0.64);
  bow.lineTo(-1.75, 0.64);
  bow.absarc(-2.95, -0.08, 1.42, 0.55, Math.PI * 2 - 0.55, false);
  bow.lineTo(-1.75, -0.8);
  bow.closePath();
  const hole = new THREE.Path();
  hole.absarc(-3.85, -0.08, 0.27, 0, Math.PI * 2, true);
  bow.holes.push(hole);
  const make = (s: THREE.Shape, depth: number, bevel: number) => {
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 32 });
    g.translate(0, 0, -depth / 2);
    return g;
  };
  kit.put(make(blade, 0.14, 0.02), paints.steel);
  kit.put(make(bow, 0.2, 0.05), paints.brass);
  for (const side of [1, -1]) {
    const stamp = new THREE.MeshStandardMaterial({
      map: drawing(256, 256, (g) => {
        g.fillStyle = '#1b1440';
        g.font = `800 130px ${FONT}`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('KG', 128, 134, 230);
      }),
      transparent: true,
    });
    const m = kit.put(new THREE.PlaneGeometry(1.5, 1.5), stamp, [-2.75, -0.08, side * 0.155], [0, side > 0 ? 0 : Math.PI, 0]);
    m.castShadow = false;
  }
  // Point the blade away from the viewer, cuts up.
  kit.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0)));
  const holder = new THREE.Group();
  holder.add(kit);
  holder.scale.setScalar(0.17);
  return holder;
}

/** The company gate: two pillars, a sign with the name, and two leaves held by one lock. */
export class Gate extends THREE.Group {
  private readonly left = new THREE.Group();
  private readonly right = new THREE.Group();
  private readonly barrel = new THREE.Group();
  private readonly key: THREE.Group;

  constructor(paints: Paints) {
    super();
    const wall = paints.matte(0xff8f78);
    const dark = paints.matte(INK, 0.5);
    const cap = paints.matte(PAPER);

    const still = new Kit(paints);
    for (const s of [-1, 1]) {
      // Pillar
      still.soft(1.5, 5.4, 1.5, wall, [s * (HALF + 0.85), 2.7, 0], undefined, 0.05);
      still.soft(1.8, 0.3, 1.8, cap, [s * (HALF + 0.85), 5.5, 0]);
      still.soft(1.75, 0.5, 1.75, dark, [s * (HALF + 0.85), 0.25, 0]);
      for (let i = 0; i < 6; i++) still.box(1.52, 0.045, 1.52, cap, [s * (HALF + 0.85), 1.1 + i * 0.72, 0]);
      still.soft(0.42, 0.72, 0.3, dark, [s * (HALF + 0.85), 3.75, 0.86]);
      still.soft(0.3, 0.56, 0.3, paints.lamp(0xffe3a1, 0.8, 2.4), [s * (HALF + 0.85), 3.75, 0.92]);
      // Boundary wall with a hedge along the top
      still.soft(16, 2.3, 0.7, wall, [s * (HALF + 9.5), 1.15, 0], undefined, 0.05);
      still.soft(16, 0.2, 0.95, cap, [s * (HALF + 9.5), 2.4, 0]);
      const hedge = paints.matte(0x2f9b6a, 0.95);
      for (let i = 0; i < 13; i++) still.soft(1.35, 1 + (i % 3) * 0.14, 0.95, hedge, [s * (HALF + 2.4 + i * 1.2), 2.95, -0.75], undefined, 0.38);
      // Bollards
      still.rod(0.16, 0.85, dark, [s * 5.2, 0.42, 4.2]);
      still.rod(0.165, 0.12, paints.brass, [s * 5.2, 0.7, 4.2]);
      still.tree([s * 13.5, 0, -4.5], 1.55, 0x268a5c);
      still.tree([s * 19, 0, -3], 1.2, 0x3fae78);
    }
    // Sign: two posts, a dark board and solid brass letters
    for (const s of [-1, 1]) still.box(0.34, 2.4, 0.34, dark, [s * (HALF + 0.85), 6.8, 0]);
    still.soft(15, 2.3, 0.5, dark, [0, 7.75, 0], undefined, 0.1);
    still.soft(15.3, 0.16, 0.7, paints.brass, [0, 8.95, 0], undefined, 0.05);
    still.soft(15.3, 0.16, 0.7, paints.brass, [0, 6.55, 0], undefined, 0.05);
    for (let i = -2; i <= 2; i++) {
      still.box(0.05, 0.05, 0.9, dark, [i * 3.1, 9.2, 0.5]);
      still.rod(0.16, 0.2, dark, [i * 3.1, 9.12, 0.98], [0.9, 0, 0], 0.07);
    }
    const letters = lettering('KANAN GANDHI', 1.62, 0.22);
    letters.computeBoundingBox();
    const bb = letters.boundingBox!;
    letters.translate(-(bb.min.x + bb.max.x) / 2, -(bb.min.y + bb.max.y) / 2, 0);
    letters.scale(Math.min(1, 13.9 / (bb.max.x - bb.min.x)), 1, 1);
    still.put(letters, paints.lamp(0xffd46a, 0.32, 1.1), [0, 7.75, 0.26]);

    // Watchman's cabin
    still.soft(2.5, 2.7, 2.3, paints.matte(0x9ed3ff), [8.6, 1.35, 2.6]);
    still.soft(3, 0.22, 2.9, dark, [8.6, 2.8, 2.7]);
    still.soft(1.5, 1.05, 0.08, paints.lamp(0xfff1c9, 0.25, 1.1), [8.6, 1.75, 3.76]);
    still.box(1.7, 0.09, 0.4, cap, [8.6, 1.17, 3.85]);
    still.person(0x2459ff, [6.85, 0, 3.6], 0.15, false);
    this.add(still.bake());

    this.leaf(this.left, -1, paints);
    this.leaf(this.right, 1, paints);

    // The lock sits where the leaves meet and swings away with the right one.
    const lock = new THREE.Group();
    lock.position.set(-HALF, 2, 0.1);
    const plate = new Kit(paints);
    plate.rod(0.78, 0.16, paints.brass, [0, 0, 0.03], [Math.PI / 2, 0, 0], 0.78, 56);
    plate.rod(0.66, 0.05, dark, [0, 0, 0.12], [Math.PI / 2, 0, 0], 0.66, 56);
    for (let i = 0; i < 8; i++) plate.ball(0.045, paints.steel, [Math.cos((i * Math.PI) / 4 + 0.39) * 0.72, Math.sin((i * Math.PI) / 4 + 0.39) * 0.72, 0.11]);
    lock.add(plate.bake());
    const plug = new Kit(paints);
    plug.rod(0.34, 0.1, paints.brass, [0, 0, 0.16], [Math.PI / 2, 0, 0], 0.34, 40);
    plug.box(0.05, 0.24, 0.02, dark, [0, -0.02, 0.215]);
    this.barrel.add(plug.bake());
    this.key = buildKey(paints);
    this.barrel.add(this.key);
    lock.add(this.barrel);
    this.right.add(lock);
    this.add(this.left, this.right);
  }

  /** @param key 0 = key in the air, 1 = fully home */
  pose(key: number, turn: number, open: number): void {
    this.key.visible = key > 0.001;
    this.key.position.z = 0.42 + (1 - key) * 3.2;
    this.key.position.y = 0.01 + (1 - key) * (1 - key) * 0.35;
    this.barrel.rotation.z = (-Math.PI / 2) * turn;
    this.left.rotation.y = open * 1.75;
    this.right.rotation.y = -open * 1.75;
  }

  private leaf(group: THREE.Group, side: number, paints: Paints): void {
    group.position.set(side * HALF, 0, 0);
    const k = new Kit(paints);
    const dark = paints.matte(INK, 0.45);
    const w = HALF - 0.04;
    const mid = (-side * w) / 2;
    k.box(w, 0.16, 0.14, dark, [mid, 0.3, 0]);
    k.box(w, 0.14, 0.14, dark, [mid, 2, 0]);
    k.box(w, 0.14, 0.14, dark, [mid, 4.1, 0]);
    k.box(0.16, 4.2, 0.16, dark, [-side * 0.1, 2.25, 0]);
    k.box(0.16, 4.2, 0.16, dark, [-side * (w - 0.08), 2.25, 0]);
    for (let i = 1; i < 11; i++) {
      const x = (-side * (w * i)) / 11;
      const top = 4.55 + Math.sin((i / 11) * Math.PI) * 0.35;
      k.rod(0.045, top - 0.3, dark, [x, (top + 0.3) / 2, 0], undefined, 0.045, 10);
      k.rod(0.085, 0.26, paints.brass, [x, top + 0.1, 0], undefined, 0.005, 12);
    }
    // Lower panel, as on most factory gates
    k.soft(w - 0.4, 1.35, 0.06, paints.matte(0x2459ff, 0.5), [mid, 1.12, 0], undefined, 0.02);
    k.put(new THREE.TorusGeometry(0.62, 0.05, 10, 48), paints.brass, [mid, 3.05, 0]);
    group.add(k.bake());
  }
}
