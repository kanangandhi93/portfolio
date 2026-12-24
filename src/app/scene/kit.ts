import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { LETTERS } from './letters';

export const INK = 0x1b1440;
export const PAPER = 0xf6f4ff;

/** Shared materials. Anything made with `lit` glows from within once the sun goes down. */
export class Paints {
  private readonly solid = new Map<string, THREE.MeshStandardMaterial>();
  private readonly glowing: { mat: THREE.MeshStandardMaterial; day: number; night: number }[] = [];

  readonly brass = new THREE.MeshStandardMaterial({ color: 0xe9b949, metalness: 1, roughness: 0.32 });
  readonly steel = new THREE.MeshStandardMaterial({ color: 0xd9dbe8, metalness: 1, roughness: 0.3 });

  matte(color: number, roughness = 0.75): THREE.MeshStandardMaterial {
    const key = `${color}/${roughness}`;
    let mat = this.solid.get(key);
    if (!mat) this.solid.set(key, (mat = new THREE.MeshStandardMaterial({ color, roughness })));
    return mat;
  }

  /** Indoor surface: picks up room light at night. */
  lit(color: number, night = 0.5, day = 0.06): THREE.MeshStandardMaterial {
    const key = `lit${color}/${night}/${day}`;
    let mat = this.solid.get(key);
    if (!mat) {
      mat = new THREE.MeshStandardMaterial({ color, roughness: 0.8, emissive: color, emissiveIntensity: day });
      this.solid.set(key, mat);
      this.glowing.push({ mat, day, night });
    }
    return mat;
  }

  /** A lamp, screen or sign: dim by day, bright by night. */
  lamp(color: number, day = 0.35, night = 1.6): THREE.MeshStandardMaterial {
    return this.lit(color, night, day);
  }

  picture(map: THREE.Texture, day = 0.55, night = 0.95): THREE.MeshStandardMaterial {
    const mat = new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: day, roughness: 0.7 });
    this.glowing.push({ mat, day, night });
    return mat;
  }

  setNight(n: number): void {
    for (const g of this.glowing) g.mat.emissiveIntensity = g.day + (g.night - g.day) * n;
  }
}

type At = [number, number, number];

/** A set of parts that can be placed with one line each, then baked into one mesh per material. */
export class Kit extends THREE.Group {
  constructor(readonly paints: Paints) {
    super();
  }

  put(geo: THREE.BufferGeometry, mat: THREE.Material, at: At = [0, 0, 0], turn: At = [0, 0, 0]): THREE.Mesh {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...at);
    mesh.rotation.set(...turn);
    mesh.castShadow = mesh.receiveShadow = true;
    this.add(mesh);
    return mesh;
  }

  box(w: number, h: number, d: number, mat: THREE.Material, at: At, turn?: At): THREE.Mesh {
    return this.put(new THREE.BoxGeometry(w, h, d), mat, at, turn);
  }

  soft(w: number, h: number, d: number, mat: THREE.Material, at: At, turn?: At, r = 0.08): THREE.Mesh {
    return this.put(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), mat, at, turn);
  }

  rod(r: number, h: number, mat: THREE.Material, at: At, turn?: At, r2 = r, seg = 20): THREE.Mesh {
    return this.put(new THREE.CylinderGeometry(r2, r, h, seg), mat, at, turn);
  }

  ball(r: number, mat: THREE.Material, at: At): THREE.Mesh {
    return this.put(new THREE.SphereGeometry(r, 24, 16), mat, at);
  }

  person(shirt: number, at: At, facing = 0, seated = true, skin = 0xb9784f): void {
    const g = new THREE.Group();
    const m = (geo: THREE.BufferGeometry, mat: THREE.Material, p: At, t: At = [0, 0, 0]) => {
      const x = new THREE.Mesh(geo, mat);
      x.position.set(...p);
      x.rotation.set(...t);
      x.castShadow = true;
      g.add(x);
    };
    const top = this.paints.lit(shirt);
    const leg = this.paints.lit(INK, 0.35);
    const face = this.paints.lit(skin, 0.4);
    const hip = seated ? 0.62 : 0.95;
    m(new THREE.CapsuleGeometry(0.2, 0.42, 6, 16), top, [0, hip + 0.38, 0]);
    m(new THREE.SphereGeometry(0.17, 24, 18), face, [0, hip + 1.0, 0]);
    m(new THREE.SphereGeometry(0.185, 24, 12, 0, Math.PI * 2, 0, 1.55), leg, [0, hip + 1.03, -0.02], [-0.25, 0, 0]);
    for (const s of [-1, 1]) {
      m(new THREE.CapsuleGeometry(0.065, 0.36, 4, 10), top, [s * 0.24, hip + 0.4, 0.14], [seated ? -0.9 : -0.15, 0, s * 0.14]);
      if (seated) {
        m(new THREE.CapsuleGeometry(0.09, 0.32, 4, 10), leg, [s * 0.11, hip, 0.22], [Math.PI / 2, 0, 0]);
        m(new THREE.CapsuleGeometry(0.08, 0.36, 4, 10), leg, [s * 0.11, hip - 0.3, 0.42]);
      } else m(new THREE.CapsuleGeometry(0.09, 0.66, 4, 10), leg, [s * 0.11, 0.48, 0]);
    }
    g.position.set(...at);
    g.rotation.y = facing;
    this.add(g);
  }

  chair(color: number, at: At, facing = 0): void {
    const g = new Kit(this.paints);
    const c = this.paints.lit(color);
    g.soft(0.52, 0.1, 0.5, c, [0, 0.5, 0]);
    g.soft(0.5, 0.62, 0.09, c, [0, 0.92, -0.25], [-0.1, 0, 0]);
    g.rod(0.035, 0.42, this.paints.steel, [0, 0.26, 0]);
    g.rod(0.26, 0.05, this.paints.steel, [0, 0.03, 0], undefined, 0.2);
    g.position.set(...at);
    g.rotation.y = facing;
    this.add(g);
  }

  desk(w: number, at: At, top = PAPER, d = 0.85): void {
    const [x, y, z] = at;
    this.soft(w, 0.08, d, this.paints.lit(top), [x, y + 0.78, z], undefined, 0.03);
    for (const s of [-1, 1]) this.box(0.07, 0.76, d - 0.15, this.paints.lit(INK, 0.3), [x + s * (w / 2 - 0.12), y + 0.38, z]);
  }

  /** A monitor facing +z by default. */
  screen(w: number, h: number, mat: THREE.Material, at: At, turn = 0, stand = true): void {
    const g = new Kit(this.paints);
    g.soft(w + 0.07, h + 0.07, 0.05, this.paints.lit(INK, 0.2), [0, 0, 0], undefined, 0.025);
    g.put(new THREE.PlaneGeometry(w, h), mat, [0, 0, 0.028]);
    if (stand) {
      g.box(0.06, 0.24, 0.05, this.paints.lit(INK, 0.2), [0, -h / 2 - 0.1, -0.03]);
      g.box(0.3, 0.025, 0.2, this.paints.lit(INK, 0.2), [0, -h / 2 - 0.22, -0.02]);
    }
    g.position.set(...at);
    g.rotation.y = turn;
    this.add(g);
  }

  plant(at: At, size = 1, pot = 0xff7a5f): void {
    const g = new Kit(this.paints);
    g.rod(0.17, 0.34, this.paints.lit(pot), [0, 0.17, 0], undefined, 0.23);
    const leaf = this.paints.lit(0x1f8f5c, 0.35);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4;
      const l = 0.55 + (i % 3) * 0.16;
      const blade = new THREE.SphereGeometry(1, 10, 8);
      blade.scale(0.09, l / 2, 0.03);
      blade.translate(0, l / 2, 0);
      g.put(blade, leaf, [0, 0.32, 0], [Math.sin(a) * 0.55, a, Math.cos(a) * 0.55]);
    }
    g.position.set(...at);
    g.scale.setScalar(size);
    this.add(g);
  }

  tree(at: At, size = 1, color = 0x2f9b6a): void {
    const [x, y, z] = at;
    this.rod(0.16 * size, 1.9 * size, this.paints.matte(0x6b4a3a), [x, y + 0.95 * size, z], undefined, 0.11 * size, 10);
    const crown = new THREE.IcosahedronGeometry(1.25 * size, 3);
    crown.scale(1, 1.25, 1);
    this.put(crown, this.paints.matte(color, 0.9), [x, y + 3.1 * size, z]);
  }

  /** Replace every still part with one merged mesh per material. */
  bake(): this {
    this.updateMatrixWorld(true);
    const inverse = this.matrixWorld.clone().invert();
    const bins = new Map<THREE.Material, THREE.BufferGeometry[]>();
    this.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const geo = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()) as THREE.BufferGeometry;
      for (const name of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(name)) geo.deleteAttribute(name);
      geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse, o.matrixWorld));
      geo.clearGroups();
      const list = bins.get(o.material as THREE.Material) ?? [];
      list.push(geo);
      bins.set(o.material as THREE.Material, list);
    });
    this.clear();
    bins.forEach((list, mat) => {
      const merged = mergeGeometries(list);
      list.forEach((g) => g.dispose());
      const mesh = new THREE.Mesh(merged, mat);
      mesh.castShadow = mesh.receiveShadow = true;
      this.add(mesh);
    });
    return this;
  }
}

/** Solid letters for the gate sign, centred on x with their feet at y = 0. */
export function lettering(text: string, size: number, depth: number): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  let x = 0;
  for (const ch of text) {
    const glyph = LETTERS[ch];
    if (!glyph) {
      x += 0.34;
      continue;
    }
    const path = new THREE.ShapePath();
    for (const [, op, args] of glyph.d.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
      const n = args.trim().split(/\s+/).map(Number);
      if (op === 'M') path.moveTo(n[0], n[1]);
      if (op === 'L') path.lineTo(n[0], n[1]);
      if (op === 'Q') path.quadraticCurveTo(n[0], n[1], n[2], n[3]);
      if (op === 'C') path.bezierCurveTo(n[0], n[1], n[2], n[3], n[4], n[5]);
    }
    // The biggest outline is the letter, any others are its counters.
    const rings = path.subPaths.map((r) => r.getPoints(10)).sort((a, b) => Math.abs(THREE.ShapeUtils.area(b)) - Math.abs(THREE.ShapeUtils.area(a)));
    const shape = new THREE.Shape(rings[0]);
    shape.holes.push(...rings.slice(1).map((r) => new THREE.Path(r)));
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth / size, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 10,
    });
    geo.translate(x, 0, 0);
    parts.push(geo);
    x += glyph.w;
  }
  const all = mergeGeometries(parts);
  all.translate(-x / 2, 0, 0);
  all.scale(size, size, size);
  return all;
}

/** Draws onto a canvas and hands it back as a texture. */
export function drawing(w: number, h: number, paint: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export const FONT = "Anybody, 'Arial Black', sans-serif";
