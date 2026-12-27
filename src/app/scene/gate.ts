import * as THREE from 'three';
import { CHARCOAL, Kit, Paints, WHITE, drawing, FONT, lettering } from './kit';

const HALF = 4.4;
/** Underside of the roof, and how far right the spire stands. */
const ROOF = 6.1;
const SPIRE = 8.7;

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

/** The company gate: a swept white roof, a finned spire, and two leaves held by one lock. */
export class Gate extends THREE.Group {
  private readonly left = new THREE.Group();
  private readonly right = new THREE.Group();
  private readonly barrel = new THREE.Group();
  private readonly key: THREE.Group;

  constructor(paints: Paints) {
    super();
    const white = paints.matte(WHITE, 0.55);
    const groove = paints.matte(0xb9bec8);
    const dark = paints.matte(CHARCOAL, 0.5);

    const still = new Kit(paints);
    this.roof(still, white, paints.matte(0xc9cdd6, 0.8));
    this.cabins(still, white, groove, dark);
    this.spire(still, white, groove);

    // The name stands on the roof
    const letters = lettering('KANAN GANDHI', 1.4, 0.2);
    letters.computeBoundingBox();
    const bb = letters.boundingBox!;
    letters.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, 0);
    letters.scale(Math.min(1, 12 / (bb.max.x - bb.min.x)), 1, 1);
    still.put(letters, dark, [-7.4, ROOF + 0.98, 2.1]);
    still.box(12.6, 0.09, 0.22, dark, [-7.4, ROOF + 0.92, 2.2]);
    for (let i = 0; i < 8; i++) still.box(0.08, 0.4, 0.1, dark, [-13.35 + i * 1.7, ROOF + 0.72, 2.2]);

    for (const s of [-1, 1]) {
      // Posts the leaves hang from, and boundary walls
      still.box(0.2, 4.9, 0.2, dark, [s * (HALF + 0.12), 2.45, 0]);
      const from = s < 0 ? 15.6 : 17;
      still.box(26, 2.5, 0.6, white, [s * (from + 13), 1.25, 0]);
      still.box(26, 0.2, 0.9, white, [s * (from + 13), 2.6, 0]);
      for (const y of [0.85, 1.65]) still.box(26, 0.07, 0.66, groove, [s * (from + 13), y, 0]);
      // Bollards
      still.rod(0.16, 0.85, dark, [s * 5.2, 0.42, 5.6]);
      still.rod(0.165, 0.12, paints.brass, [s * 5.2, 0.7, 5.6]);
      still.tree([s * 20, 0, -6], 1.75, 0x4d8440);
      still.tree([s * 26, 0, -4.5], 1.4, 0x6a9c4a);
    }
    still.tree([-13.5, 0, -8], 1.6, 0x4d8440);
    this.details(still, white, groove, dark);
    // Fixed railings either side of the leaves
    for (const [a, b] of [[-6.5, -HALF - 0.2], [12.7, 17]]) {
      for (let x = a; x < b; x += 0.3) still.box(0.07, 2.6, 0.07, dark, [x, 1.4, 0]);
      for (const y of [0.3, 2.45]) still.box(b - a, 0.1, 0.1, dark, [(a + b) / 2, y, 0]);
    }
    still.person(0x2459ff, [-5.6, 0, 3.2], 0.15, false);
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

  /** A swept slab: narrow over the cabins, opening into a full circle around the spire. */
  private roof(k: Kit, white: THREE.Material, under: THREE.Material): void {
    const plan = new THREE.Shape();
    plan.moveTo(-15.6, -2.7);
    plan.lineTo(-15.6, 2.4);
    plan.bezierCurveTo(-8, 3, 1, 4.6, SPIRE, 4.7);
    plan.absarc(SPIRE, 0, 4.7, Math.PI / 2, -Math.PI / 2, true);
    plan.bezierCurveTo(1, -4.6, -8, -3.2, -15.6, -2.7);
    const hole = new THREE.Path();
    hole.absarc(SPIRE, 0, 2.5, 0, Math.PI * 2, true);
    plan.holes.push(hole);
    const slab = (depth: number, bevel: number) => {
      const g = new THREE.ExtrudeGeometry(plan, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 40 });
      g.rotateX(-Math.PI / 2);
      return g;
    };
    k.put(slab(0.5, 0.1), white, [0, ROOF, 0]);
    k.put(slab(0.06, 0.01), under, [0, ROOF - 0.2, 0]);
    // The roof folds down into a leaning end wall
    const wall = new THREE.Shape();
    wall.moveTo(-14.6, 0);
    wall.lineTo(-13.5, 0);
    wall.lineTo(-14.5, ROOF);
    wall.lineTo(-15.7, ROOF + 0.55);
    wall.closePath();
    k.put(new THREE.ExtrudeGeometry(wall, { depth: 5, bevelEnabled: false }), white, [0, 0, -2.4]);
  }

  /** The small things: soffit lights, roof rail and floodlights, cameras, louvres, planting and kerbs. */
  private details(k: Kit, white: THREE.Material, groove: THREE.Material, dark: THREE.Material): void {
    const p = k.paints;
    const lamp = p.lamp(0xfff1d2, 0.8, 2.6);
    // Recessed lights and panel joints under the roof
    for (let x = -5.6; x < 5.6; x += 1.6) for (const z of [-1.5, 1.5]) {
      k.rod(0.17, 0.05, dark, [x, ROOF - 0.21, z]);
      k.rod(0.12, 0.06, lamp, [x, ROOF - 0.225, z]);
    }
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      k.rod(0.1, 0.06, lamp, [SPIRE + Math.cos(a) * 3.5, ROOF - 0.225, Math.sin(a) * 3.5]);
    }
    // Pipe rail with floodlights along the roof, beside the name
    for (const y of [0.95, 1.3]) k.rod(0.045, 5.2, dark, [2.2, ROOF + y, 1.2], [0, 0, Math.PI / 2], 0.045, 10);
    for (let i = 0; i < 6; i++) k.box(0.06, 0.8, 0.06, dark, [-0.35 + i * 1.02, ROOF + 0.92, 1.2]);
    for (const x of [0.6, 2.2, 3.8]) {
      k.soft(0.62, 0.34, 0.36, dark, [x, ROOF + 1.55, 1.3], [0.35, 0, 0], 0.05);
      k.box(0.5, 0.24, 0.03, lamp, [x, ROOF + 1.49, 1.49], [0.35, 0, 0]);
    }
    // Cabins: window frames, door, vent, camera, sign plate and the glass link
    for (const x of [-12.05, -11.5, -10.95]) k.box(0.05, 1.2, 0.05, dark, [x, 2.4, 2.18]);
    k.box(2.5, 0.1, 0.4, groove, [-11.5, 1.66, 2.24]);
    k.box(1.02, 2.3, 0.06, dark, [-7.75, 1.2, 1.22]);
    k.box(0.72, 1.5, 0.04, p.lamp(0xbfd9ee, 0.25, 0.9), [-7.75, 1.45, 1.26]);
    k.box(0.05, 0.5, 0.08, p.brass, [-7.36, 1.15, 1.29]);
    for (let i = 0; i < 5; i++) k.box(0.9, 0.06, 0.06, groove, [-7.75, 3.2 + i * 0.13, 1.23]);
    k.box(0.75, 3.9, 1.3, p.matte(0x8fb2cf, 0.15), [-9.3, 1.95, 0.1]);
    for (const y of [1.3, 2.6]) k.box(0.77, 0.06, 1.34, dark, [-9.3, y, 0.1]);
    k.soft(0.5, 0.2, 0.2, white, [-6.5, 4.1, 1.5], [0.25, 0.5, 0], 0.05);
    k.rod(0.07, 0.08, dark, [-6.36, 4.04, 1.74], [Math.PI / 2, 0, 0]);
    const plate = drawing(256, 128, (g) => {
      g.fillStyle = '#2b2e36';
      g.fillRect(0, 0, 256, 128);
      g.fillStyle = '#ffd46a';
      g.font = `800 34px ${FONT}`;
      g.textAlign = 'center';
      g.fillText('Security', 128, 56, 220);
      g.fillText('first', 128, 96, 220);
    });
    k.put(new THREE.PlaneGeometry(0.9, 0.45), p.picture(plate, 0.4, 0.8), [-9.98, 2.55, 2.125]);
    // Lit column by the railings
    for (let i = 0; i < 9; i++) k.rod(0.2, 0.2, i % 2 ? lamp : dark, [14.6, 1.9 + i * 0.2, 1.4], undefined, 0.2, 18);
    k.rod(0.17, 1.8, dark, [14.6, 0.9, 1.4]);
    // Louvres, lights and beds along the walls
    for (const s of [-1, 1]) {
      const from = s < 0 ? 15.6 : 17;
      for (let c = 0; c < 3; c++) for (let i = 0; i < 6; i++) k.box(2.2, 0.06, 0.08, p.matte(0x8d929c), [s * (from + 3 + c * 7), 1.0 + i * 0.12, 0.35], [0.5, 0, 0]);
      for (let c = 0; c < 4; c++) k.box(0.5, 0.09, 0.12, lamp, [s * (from + 1 + c * 6.4), 2.2, 0.38]);
      k.box(24, 0.24, 1.5, p.surface('stone', 0xc9cbd0, 2), [s * (from + 12.4), 0.12, 1.35]);
      k.shrubs(23, [s * (from + 12.4), 0.36, 1.35], 1, s > 0 ? 0xffd566 : 0xff9ab0);
    }
    k.shrubs(3, [-11.4, 0.1, 3], 0.7, 0xff9ab0);
    // Kerbs, a stop line, arrows and a crossing in front of the leaves
    const paint = p.matte(0xf8f8f4);
    for (const s of [-1, 1]) k.box(0.28, 0.2, 12, p.surface('stone', 0xe4e5e8, 1), [s * 4.85, 0.1, 9.4]);
    k.box(9, 0.02, 0.3, paint, [0, 0.02, 6.4]);
    for (let i = 0; i < 9; i++) k.box(0.55, 0.02, 2.4, paint, [-4.1 + i * 1.03, 0.02, 10]);
    k.box(0.16, 0.02, 1.8, paint, [2.2, 0.02, 4.2]);
    for (const s of [-1, 1]) k.box(0.16, 0.02, 0.8, paint, [2.2 + s * 0.24, 0.02, 3.6], [0, s * 0.7, 0]);
  }

  /** Two watchman's cabins, coursed like stone, holding the roof up on steel drums. */
  private cabins(k: Kit, white: THREE.Material, groove: THREE.Material, dark: THREE.Material): void {
    for (const [x, w, z, d] of [[-11.45, 3.5, 0.25, 3.7], [-7.75, 2.3, -0.45, 3.3]]) {
      for (let i = 0; i < 7; i++) k.box(w, 0.56, d, white, [x, 0.43 + i * 0.62, z]);
      k.box(w - 0.14, 4.45, d - 0.14, groove, [x, 2.22, z]);
      k.rod(0.85, ROOF - 4.3, k.paints.steel, [x, (ROOF + 4.5) / 2, z], undefined, 0.85, 32);
    }
    k.box(2.2, 1.4, 0.06, dark, [-11.5, 2.4, 2.12]);
    k.box(1.9, 1.16, 0.04, k.paints.lamp(0xfff1c9, 0.25, 1.1), [-11.5, 2.4, 2.15]);
  }

  /** Flared concave ribs around a core, then blades of rising height through the hole in the roof. */
  private spire(k: Kit, white: THREE.Material, groove: THREE.Material): void {
    const reach = (y: number) => 1.35 + 2.25 * Math.pow(Math.max(0, 1 - y / 5.6), 2.3);
    const rib = new THREE.Shape();
    const core: THREE.Vector2[] = [];
    rib.moveTo(0.9, 0);
    for (let i = 0; i <= 20; i++) {
      const y = i * 0.28;
      rib.lineTo(reach(y), y);
      core.push(new THREE.Vector2(reach(y) - 0.28, y));
    }
    rib.closePath();
    for (let i = 0; i < 22; i++) {
      const g = new THREE.ExtrudeGeometry(rib, { depth: 0.2, bevelEnabled: false });
      g.translate(0, 0, -0.1);
      k.put(g, white, [SPIRE, 0, 0], [0, (i / 22) * Math.PI * 2, 0]);
    }
    k.put(new THREE.LatheGeometry(core, 44), groove, [SPIRE, 0, 0]);
    k.rod(4.1, 0.16, white, [SPIRE, 0.08, 0], undefined, 4, 48);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const tall = 9.5 + 11.5 * Math.pow((1 + Math.cos(a - 0.5)) / 2, 1.6) + (i % 3) * 0.9;
      const g = new THREE.BoxGeometry(0.42, tall, 0.13);
      g.translate(1.32, tall / 2, 0);
      k.put(g, i % 2 ? k.paints.steel : white, [SPIRE, 1.2, 0], [0, a, 0]);
    }
    for (const y of [8.5, 11]) k.put(new THREE.TorusGeometry(1.2, 0.05, 8, 40), k.paints.steel, [SPIRE, y, 0], [Math.PI / 2, 0, 0]);
  }

  private leaf(group: THREE.Group, side: number, paints: Paints): void {
    group.position.set(side * HALF, 0, 0);
    const k = new Kit(paints);
    const dark = paints.matte(CHARCOAL, 0.45);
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
    k.soft(w - 0.4, 1.35, 0.06, paints.matte(0x4b4e56, 0.5), [mid, 1.12, 0], undefined, 0.02);
    k.put(new THREE.TorusGeometry(0.62, 0.05, 10, 48), paints.brass, [mid, 3.05, 0]);
    group.add(k.bake());
  }
}
