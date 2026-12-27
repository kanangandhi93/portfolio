import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { LETTERS } from './letters';

export const INK = 0x1b1440;
export const PAPER = 0xf6f4ff;
/** The architecture: gate, facade and frames. */
export const WHITE = 0xf3f4f6;
export const CHARCOAL = 0x2b2e36;
export const STONE = 0xa9abb0;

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

  /** A matte material with a drawn grain, repeated at real size on every box. `size` is the width of one repeat in metres. */
  surface(kind: Grain, color: number, size: number, night = 0): THREE.MeshStandardMaterial {
    const key = `${kind}${color}/${size}/${night}`;
    let mat = this.solid.get(key);
    if (!mat) {
      const map = grain(kind);
      mat = new THREE.MeshStandardMaterial({ color, map, roughness: kind === 'planks' ? 0.55 : 0.9 });
      mat.userData = { tile: size };
      if (night) {
        mat.emissive.set(color);
        mat.emissiveMap = map;
        this.glowing.push({ mat, day: 0.08, night });
      }
      this.solid.set(key, mat);
    }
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
    const geo = new THREE.BoxGeometry(w, h, d);
    const tile = mat.userData['tile'] as number | undefined;
    if (tile) {
      // Box faces come in the order +x, -x, +y, -y, +z, -z, four corners each.
      const uv = geo.attributes['uv'] as THREE.BufferAttribute;
      const faces = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
      for (let i = 0; i < 24; i++) uv.setXY(i, (uv.getX(i) * faces[i >> 2][0]) / tile, (uv.getY(i) * faces[i >> 2][1]) / tile);
    }
    return this.put(geo, mat, at, turn);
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

  /** @param fine false for people only ever seen from afar */
  person(shirt: number, at: At, facing = 0, seated = true, skin = 0xb9784f, fine = true): void {
    const f = fine ? 1 : 0.5;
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
    m(new THREE.CapsuleGeometry(0.2, 0.42, 6 * f, 16 * f), top, [0, hip + 0.38, 0]);
    m(new THREE.SphereGeometry(0.17, 24 * f, 18 * f), face, [0, hip + 1.0, 0]);
    m(new THREE.SphereGeometry(0.185, 24 * f, 12 * f, 0, Math.PI * 2, 0, 1.55), leg, [0, hip + 1.03, -0.02], [-0.25, 0, 0]);
    for (const s of [-1, 1]) {
      m(new THREE.CapsuleGeometry(0.065, 0.36, 4 * f, fine ? 10 : 6), top, [s * 0.24, hip + 0.4, 0.14], [seated ? -0.9 : -0.15, 0, s * 0.14]);
      if (seated) {
        m(new THREE.CapsuleGeometry(0.09, 0.32, 4 * f, fine ? 10 : 6), leg, [s * 0.11, hip, 0.22], [Math.PI / 2, 0, 0]);
        m(new THREE.CapsuleGeometry(0.08, 0.36, 4 * f, fine ? 10 : 6), leg, [s * 0.11, hip - 0.3, 0.42]);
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
    const bark = this.paints.matte(0x6b4a3a);
    this.rod(0.17 * size, 2.3 * size, bark, [x, y + 1.15 * size, z], undefined, 0.09 * size, 10);
    for (const s of [-1, 1]) this.rod(0.07 * size, 1.1 * size, bark, [x + s * 0.32 * size, y + 2.2 * size, z], [0, 0, -s * 0.6], 0.04 * size, 8);
    const light = new THREE.Color(color).lerp(new THREE.Color(0xc6dc6a), 0.22).getHex();
    const shade = new THREE.Color(color).lerp(new THREE.Color(0x1d3b26), 0.25).getHex();
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4 + x;
      const out = 1.12 * Math.sin(((i + 1.2) / 14) * Math.PI) * size;
      const r = (0.62 + ((i * 7) % 5) * 0.07) * size;
      const tone = i < 4 ? shade : i % 3 === 0 ? light : color;
      this.put(new THREE.IcosahedronGeometry(r, 2), this.paints.matte(tone, 0.95), [x + Math.cos(a) * out, y + (2.25 + i * 0.165) * size, z + Math.sin(a) * out], [i, i * 2, 0]);
    }
  }

  /** A bed of clipped shrubs with a few flowers, `w` wide. */
  shrubs(w: number, at: At, d = 1, flower = 0xffffff): void {
    const [x, y, z] = at;
    const n = Math.max(2, Math.round(w / 0.62));
    for (let i = 0; i < n; i++) {
      const px = x - w / 2 + ((i + 0.5) * w) / n;
      for (const row of [0, 1]) {
        const r = 0.36 + ((i * 5 + row * 3) % 4) * 0.045;
        const pz = z + (row ? 0.28 : -0.25) * d;
        this.put(new THREE.IcosahedronGeometry(r, 1), this.paints.matte([0x3f6f36, 0x4d8440, 0x6a9c4a][(i + row) % 3], 1), [px, y + (row ? 0.16 : 0.34), pz], [i, row, i]);
        if (row && i % 2 === 0) for (let f = 0; f < 3; f++) this.put(new THREE.IcosahedronGeometry(0.06, 0), this.paints.matte(flower), [px + (f - 1) * 0.16, y + 0.16 + r * 0.8, pz + r * 0.55]);
      }
    }
  }

  car(color: number, at: At, facing = 0): void {
    const g = new Kit(this.paints);
    const body = this.paints.matte(color, 0.3);
    const dark = this.paints.matte(CHARCOAL, 0.35);
    g.soft(1.8, 0.62, 4.3, body, [0, 0.62, 0], undefined, 0.2);
    g.soft(1.56, 0.6, 2.3, dark, [0, 1.12, -0.15], undefined, 0.24);
    g.soft(1.5, 0.08, 1.7, body, [0, 1.42, -0.15], undefined, 0.04);
    for (const s of [-1, 1]) {
      for (const z of [-1.35, 1.35]) {
        g.rod(0.34, 0.22, dark, [s * 0.83, 0.34, z], [0, 0, Math.PI / 2]);
        g.rod(0.19, 0.24, this.paints.steel, [s * 0.83, 0.34, z], [0, 0, Math.PI / 2]);
      }
      g.soft(0.38, 0.14, 0.08, this.paints.lamp(0xfff6e0, 0.6, 2.4), [s * 0.6, 0.7, 2.13], undefined, 0.03);
      g.soft(0.38, 0.12, 0.08, this.paints.lamp(0xe2352b, 0.5, 1.8), [s * 0.6, 0.74, -2.13], undefined, 0.03);
    }
    g.position.set(...at);
    g.rotation.y = facing;
    this.add(g);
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

export type Grain = 'stone' | 'paving' | 'planks' | 'grass' | 'asphalt';
const grains = new Map<Grain, THREE.CanvasTexture>();

/** Small repeating surface drawings. They are near white, so the material's own colour does the tinting. */
function grain(kind: Grain): THREE.CanvasTexture {
  const known = grains.get(kind);
  if (known) return known;
  const n = 256;
  const t = drawing(n, n, (g) => {
    let seed = 5;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    g.fillStyle = '#f2f2f2';
    g.fillRect(0, 0, n, n);
    const fleck = (count: number, w: number, h: number, strength: number) => {
      for (let i = 0; i < count; i++) {
        g.fillStyle = `rgb(${rnd() > 0.5 ? '255 255 255' : '40 40 50'} / ${rnd() * strength})`;
        g.fillRect(rnd() * n, rnd() * n, w * (0.5 + rnd()), h * (0.5 + rnd()));
      }
    };
    if (kind === 'stone') {
      // Two courses of large panels, staggered
      fleck(6000, 1.2, 1, 0.07);
      g.fillStyle = 'rgb(40 40 50 / 0.05)';
      g.fillRect(0, 0, n, n / 2);
      g.fillStyle = 'rgb(40 40 50 / 0.5)';
      for (const y of [0, n / 2]) g.fillRect(0, y, n, 2);
      g.fillRect(n * 0.25, 0, 2, n / 2);
      g.fillRect(n * 0.75, n / 2, 2, n / 2);
    } else if (kind === 'paving') {
      for (let r = 0; r < 4; r++)
        for (let c = 0; c < 4; c++) {
          g.fillStyle = `rgb(40 40 60 / ${0.02 + rnd() * 0.07})`;
          g.fillRect(c * 64, r * 64, 64, 64);
        }
      fleck(1500, 2, 2, 0.12);
      g.fillStyle = 'rgb(40 40 60 / 0.28)';
      for (let i = 0; i < 4; i++) {
        g.fillRect(0, i * 64, n, 1.5);
        g.fillRect(i * 64, 0, 1.5, n);
      }
    } else if (kind === 'planks') {
      for (let i = 0; i < 8; i++) {
        g.fillStyle = `rgb(70 30 10 / ${rnd() * 0.28})`;
        g.fillRect(0, i * 32, n, 32);
      }
      fleck(500, 60, 1, 0.16);
      g.fillStyle = 'rgb(40 20 10 / 0.75)';
      for (let i = 0; i < 8; i++) g.fillRect(0, i * 32, n, 2);
    } else fleck(kind === 'grass' ? 5200 : 4200, 2, kind === 'grass' ? 5 : 2, kind === 'grass' ? 0.3 : 0.22);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  grains.set(kind, t);
  return t;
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
