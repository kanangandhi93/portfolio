import * as THREE from 'three';

/**
 * A cutaway pin-tumbler lock.
 *
 * Everything is modelled in "lock space": `a` runs along the keyway (into the
 * lock), `p` runs outwards along the pins, `z` faces the viewer. `world` turns
 * that so the key drops in from the top of the screen and the pins point left.
 *
 * Nothing here is keyframed per pin. Pins rest on whatever part of the key is
 * underneath them, so they ride the cuts exactly as the real thing does.
 */
export interface LockState {
  /** How many pins the key has reached. -1.7 is fully out, 4 is fully home. */
  key: number;
  /** 0 = cutaway open, 1 = front half closed over the pins. */
  close: number;
  /** 0 = locked, 1 = plug turned a quarter turn. */
  turn: number;
  /** 0 = side view of the cutaway, 1 = looking down at the lock face. */
  face: number;
}

interface PinParts {
  key: THREE.Group;
  driver: THREE.Mesh;
  spring: THREE.Mesh;
  length: number;
}

const PINS = 5;
const BORE = 0.3;
const PIN_R = 0.25;
const PLUG_R = 1.1;
const SHEAR = 1.115;
const CHAMBER_TOP = 3.15;
const SHELL_TOP = 3.4;
const A0 = -0.9;
const A1 = 4.95;
const KEY_TIP = 4.75;
const SHOULDER = -1.35;
const DRIVER = 0.72;
/** Depth of the cut under each pin, measured from the plug's axis. */
const CUTS = [0.12, -0.22, 0.24, -0.06, 0.14];

export const PIN_COLOURS = ['#e2352b', '#2459ff', '#d41f86', '#0c8f58', '#ef8200'];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);

/** Height of the key's top edge at distance `u` along the blade. */
function keyEdge(u: number): number {
  if (u > KEY_TIP) return -9;
  let h = 0.44;
  CUTS.forEach((c, i) => {
    h = Math.min(h, c + Math.max(0, Math.abs(u - i) - 0.14) * 1.05);
  });
  return Math.min(h, -0.45 + (KEY_TIP - u) * 1.3);
}

/** Where a pin's rounded tip comes to rest on the key. */
function pinRest(u: number): number {
  let h = -0.34;
  for (let s = -0.09; s <= 0.091; s += 0.03) h = Math.max(h, keyEdge(u + s));
  return h;
}

/** A small photo studio: soft boxes on every side so flat metal always has something to reflect. */
function studio(): THREE.Scene {
  const s = new THREE.Scene();
  s.background = new THREE.Color(0x6f6a94);
  const box = (w: number, h: number, at: [number, number, number], power: number, tint = 0xffffff) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(power), side: THREE.DoubleSide }),
    );
    m.position.set(...at);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  box(5, 9, [-6, 3, 7], 5);
  box(2.2, 10, [2.5, 0, 9], 2.6);
  box(3, 8, [8, 2, 3], 4);
  box(9, 5, [0, 9, 2], 5, 0xfff4e0);
  box(6, 3, [3, 8, -6], 3);
  box(9, 3, [0, -8, 4], 0.8, 0xc3c6ff);
  return s;
}

/** Fine directional scratches, used as bump and roughness so the metal looks machined. */
function brushed(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#a0a0a0';
  g.fillRect(0, 0, 256, 256);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1500; i++) {
    const v = 110 + Math.floor(rnd() * 130);
    g.fillStyle = `rgba(${v},${v},${v},0.35)`;
    const y = Math.floor(rnd() * 256);
    const x = rnd() * 256;
    const w = 40 + rnd() * 200;
    g.fillRect(x, y, w, 1);
    g.fillRect(x - 256, y, w, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(0.55, 0.85);
  t.anisotropy = 8;
  return t;
}

export class LockScene {
  readonly state: LockState = { key: -1.7, close: 0, turn: 0, face: 0 };

  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(26, 1, 0.1, 120);
  private readonly world = new THREE.Group();
  private readonly rotor = new THREE.Group();
  private readonly key = new THREE.Group();
  private readonly cover = new THREE.Group();
  private readonly pins: PinParts[] = [];
  private readonly grain = brushed();
  private readonly brass = new THREE.MeshStandardMaterial({
    color: 0xe9b949, metalness: 1, roughness: 0.42, roughnessMap: this.grain, bumpMap: this.grain, bumpScale: 0.25,
  });
  private readonly brassDeep = new THREE.MeshStandardMaterial({ color: 0xb98430, metalness: 1, roughness: 0.4 });
  private readonly steel = new THREE.MeshStandardMaterial({ color: 0xe6e8f2, metalness: 1, roughness: 0.22 });
  private readonly nickel = new THREE.MeshStandardMaterial({
    color: 0xc9c7d6, metalness: 1, roughness: 0.4, roughnessMap: this.grain, bumpMap: this.grain, bumpScale: 0.3,
  });
  private frontEnd!: THREE.Mesh;
  private engraving!: THREE.Mesh;
  private readonly wallMat = new THREE.ShadowMaterial({ color: 0x1b1440, opacity: 0.2 });
  private readonly sun = new THREE.DirectionalLight(0xffffff, 2.4);
  private readonly target = new THREE.Vector3();
  private width = 1;
  private height = 1;
  private compact = false;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(studio(), 0.02).texture;
    this.scene.environmentIntensity = 1;
    pmrem.dispose();

    this.world.rotation.z = -Math.PI / 2;
    this.world.scale.y = -1;
    this.scene.add(this.world);
    this.world.add(this.rotor, this.cover);

    this.buildLights();
    this.buildBody();
    this.buildPins();
    this.buildKey();
    this.buildFace();
  }

  /** `compact` centres the lock in its own small window instead of keeping it right of the copy. */
  resize(width: number, height: number, compact = false): void {
    this.compact = compact;
    this.width = width;
    this.height = height;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 768 ? 2 : 1.75));
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
  }

  render(): void {
    const { key, close, turn } = this.state;
    const travel = 4 - key;

    this.key.position.x = -travel;
    this.pins.forEach((pin, i) => {
      const bottom = pinRest(i + travel);
      const top = bottom + pin.length;
      pin.key.position.y = bottom;
      pin.driver.position.y = top + DRIVER / 2 + 0.012;
      const springFrom = top + DRIVER;
      pin.spring.position.y = springFrom;
      pin.spring.scale.y = CHAMBER_TOP - springFrom;
    });

    this.cover.visible = close > 0.001;
    this.cover.position.z = mix(7, 0, ease(clamp01(close)));
    this.engraving.visible = close > 0.995;
    this.frontEnd.visible = this.cover.visible;
    this.frontEnd.position.z = this.cover.position.z;
    this.rotor.rotation.x = -ease(clamp01(turn)) * (Math.PI / 2);
    this.placeCamera();
    this.renderer.render(this.scene, this.camera);
  }

  dispose(): void {
    this.scene.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        (Array.isArray(o.material) ? o.material : [o.material]).forEach((m: THREE.Material) => m.dispose());
      }
    });
    this.scene.environment?.dispose();
    this.renderer.dispose();
  }

  private placeCamera(): void {
    const { key, face } = this.state;
    const small = this.compact;
    const intro = ease(clamp01((key + 1.7) / 1.7));
    const f = ease(clamp01(face));

    // Side view: start wide with the key in the air, then follow it down pin by pin.
    const pin = Math.min(4, Math.max(0, key));
    const followY = small ? -pin * 0.86 - 0.1 : -pin * 0.72 - 0.55;
    const sideY = mix(small ? 0.9 : 1.9, followY, intro);
    const sideX = mix(-0.75, -1.1, intro);
    const span = mix(small ? 6.6 : 10.6, small ? 5.2 : 7.3, intro);
    const azimuth = mix(-0.5, -0.24, intro);
    const elevation = mix(0.2, 0.1, intro);

    this.target.set(mix(sideX, 0, f), mix(sideY, 1.5, f), 0);
    const view = mix(span, small ? 8.4 : 10.4, f);
    const az = mix(azimuth, 0.0, f);
    const el = mix(elevation, 1.02, f);

    const fov = THREE.MathUtils.degToRad(this.camera.fov);
    const dist = view / 2 / Math.tan(fov / 2);
    this.camera.position.set(
      this.target.x + dist * Math.sin(az) * Math.cos(el),
      this.target.y + dist * Math.sin(el),
      this.target.z + dist * Math.cos(az) * Math.cos(el),
    );
    this.camera.lookAt(this.target);

    // On wide screens, push the lock right so it stays clear of the copy.
    const dx = small ? 0 : -this.width * mix(0.215, 0.2, f);
    this.camera.setViewOffset(this.width, this.height, dx, 0, this.width, this.height);

    this.wallMat.opacity = 0.2 * (1 - f);
    this.sun.position.set(this.target.x - 5, this.target.y + 7, 9);
    this.sun.target.position.copy(this.target);
    this.sun.target.updateMatrixWorld();
  }

  private buildLights(): void {
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.02;
    this.sun.shadow.radius = 7;
    const cam = this.sun.shadow.camera;
    cam.left = cam.bottom = -10;
    cam.right = cam.top = 10;
    cam.far = 40;
    this.scene.add(this.sun, this.sun.target);

    const wall = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), this.wallMat);
    wall.position.z = -3.4;
    wall.receiveShadow = true;
    this.scene.add(wall);
  }

  private readonly shellPaint = new THREE.MeshStandardMaterial({ color: 0x1b1440, roughness: 0.55 });
  private readonly plugPaint = new THREE.MeshStandardMaterial({ color: 0xf6f4ff, roughness: 0.6 });

  private add(geo: THREE.BufferGeometry, mat: THREE.Material, parent: THREE.Object3D): THREE.Mesh {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  /** A solid slab behind the cut plane, optionally with half-round pin bores in its face. */
  private slab(p0: number, p1: number, back: number, front = 0, bored = false): THREE.BufferGeometry {
    const s = new THREE.Shape();
    s.moveTo(A0, front);
    if (bored) {
      for (let i = 0; i < PINS; i++) {
        s.lineTo(i - BORE, front);
        s.absarc(i, front, BORE, Math.PI, Math.PI * 2, false);
      }
    }
    s.lineTo(A1, front);
    s.lineTo(A1, back);
    s.lineTo(A0, back);
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: p1 - p0, bevelEnabled: false, curveSegments: 20 });
    geo.rotateX(Math.PI / 2);
    geo.translate(0, p1, 0);
    return geo;
  }

  /** The painted face of a cut, as a thin plate with slots where the pins run. */
  private paint(p0: number, p1: number, slotTo: number | null): THREE.BufferGeometry {
    const s = new THREE.Shape();
    s.moveTo(A0, p0);
    if (slotTo !== null) {
      for (let i = 0; i < PINS; i++) {
        s.lineTo(i - BORE, p0);
        s.lineTo(i - BORE, slotTo);
        s.lineTo(i + BORE, slotTo);
        s.lineTo(i + BORE, p0);
      }
    }
    s.lineTo(A1, p0);
    s.lineTo(A1, p1);
    s.lineTo(A0, p1);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false });
  }

  private buildBody(): void {
    // Shell: the fixed part of the lock.
    this.add(this.slab(SHEAR + 0.02, CHAMBER_TOP, -1.5, 0, true), this.brass, this.world);
    this.add(this.slab(CHAMBER_TOP, SHELL_TOP, -1.5), this.brass, this.world);
    this.add(this.slab(-1.75, -SHEAR - 0.02, -1.5), this.brass, this.world);
    this.add(this.paint(SHEAR + 0.02, SHELL_TOP, CHAMBER_TOP), this.shellPaint, this.world);
    this.add(this.paint(-1.75, -SHEAR - 0.02, null), this.shellPaint, this.world);

    // Plug: the part that turns once every pin clears the shear line.
    this.add(this.slab(0.46, PLUG_R - 0.02, -1.06, 0, true), this.brassDeep, this.world);
    this.add(this.slab(-0.78, 0.46, -1.06, -0.2), this.brassDeep, this.world);
    this.add(this.slab(-PLUG_R + 0.02, -0.78, -1.06), this.brassDeep, this.world);
    for (let i = 0; i <= PINS; i++) {
      const from = i === 0 ? A0 : i - 1 + BORE;
      const to = i === PINS ? A1 : i - BORE;
      const land = new THREE.BoxGeometry(to - from, PLUG_R - 0.48, 0.02);
      land.translate((from + to) / 2, (0.46 + PLUG_R - 0.02) / 2, 0.01);
      this.add(land, this.plugPaint, this.world);
    }
    this.add(this.paint(-PLUG_R + 0.02, -0.78, null), this.plugPaint, this.world);
  }

  private buildPins(): void {
    const coil = new THREE.CatmullRomCurve3(
      Array.from({ length: 121 }, (_, i) => {
        const t = i / 120;
        const w = t * Math.PI * 2 * 7;
        return new THREE.Vector3(Math.cos(w) * 0.19, t, Math.sin(w) * 0.19);
      }),
    );
    const springGeo = new THREE.TubeGeometry(coil, 220, 0.028, 7);
    const driverGeo = new THREE.LatheGeometry(
      [
        [0, -DRIVER / 2], [PIN_R - 0.03, -DRIVER / 2], [PIN_R, -DRIVER / 2 + 0.03], [PIN_R, -0.14],
        [PIN_R - 0.06, -0.1], [PIN_R - 0.06, 0.1], [PIN_R, 0.14], [PIN_R, DRIVER / 2 - 0.03],
        [PIN_R - 0.03, DRIVER / 2], [0, DRIVER / 2],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
      36,
    );

    CUTS.forEach((cut, i) => {
      const length = SHEAR - cut;
      const geo = new THREE.LatheGeometry(
        [
          [0, 0], [0.09, 0.005], [0.13, 0.04], [PIN_R, 0.2], [PIN_R, length - 0.03], [PIN_R - 0.03, length], [0, length],
        ].map(([x, y]) => new THREE.Vector2(x, y)),
        36,
      );
      const colour = new THREE.MeshPhysicalMaterial({
        color: PIN_COLOURS[i],
        metalness: 0.35,
        roughness: 0.32,
        clearcoat: 1,
        clearcoatRoughness: 0.15,
      });
      const group = new THREE.Group();
      group.position.x = i;
      this.add(geo, colour, group);
      this.world.add(group);

      const driver = this.add(driverGeo, this.steel, this.world);
      driver.position.x = i;
      const spring = this.add(springGeo, this.steel, this.world);
      spring.position.x = i;
      this.pins.push({ key: group, driver, spring, length });
    });
  }

  private buildKey(): void {
    const blade = new THREE.Shape();
    blade.moveTo(SHOULDER - 0.5, -0.66);
    blade.lineTo(4.45, -0.66);
    blade.lineTo(KEY_TIP, -0.45);
    for (let u = KEY_TIP; u >= SHOULDER + 0.1; u -= 0.02) blade.lineTo(u, keyEdge(u));
    blade.lineTo(SHOULDER, 0.5);
    blade.lineTo(SHOULDER - 0.5, 0.5);
    blade.closePath();
    const bladeGeo = new THREE.ExtrudeGeometry(blade, {
      depth: 0.13, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.025, bevelSegments: 2, curveSegments: 4,
    });
    bladeGeo.translate(0, 0, -0.09);
    this.add(bladeGeo, this.nickel, this.key);

    const groove = new THREE.BoxGeometry(5.6, 0.13, 0.012);
    groove.translate(1.55, -0.36, 0.066);
    this.add(groove, new THREE.MeshStandardMaterial({ color: 0x8088a6, metalness: 1, roughness: 0.5 }), this.key);

    // Bow: a flat-shouldered round head with a ring hole.
    const c = -2.95;
    const bow = new THREE.Shape();
    bow.moveTo(SHOULDER - 0.05, -0.8);
    bow.lineTo(SHOULDER - 0.05, 0.64);
    bow.lineTo(-1.75, 0.64);
    bow.absarc(c, -0.08, 1.42, 0.55, Math.PI * 2 - 0.55, false);
    bow.lineTo(-1.75, -0.8);
    bow.closePath();
    const hole = new THREE.Path();
    hole.absarc(-3.85, -0.08, 0.27, 0, Math.PI * 2, true);
    bow.holes.push(hole);
    const bowGeo = new THREE.ExtrudeGeometry(bow, {
      depth: 0.18, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.045, bevelSegments: 4, curveSegments: 48,
    });
    bowGeo.translate(0, 0, -0.11);
    this.add(bowGeo, this.nickel, this.key);

    const stamp = this.add(
      new THREE.PlaneGeometry(1.5, 1.5),
      new THREE.MeshStandardMaterial({ map: this.stampTexture(), transparent: true, roughness: 0.7, metalness: 0.2, side: THREE.DoubleSide }),
      this.key,
    );
    stamp.position.set(-2.75, -0.08, 0.121);
    stamp.castShadow = false;
    this.rotor.add(this.key);
  }

  /** Initials stamped on the bow. The world group is mirrored, so the drawing is too. */
  private stampTexture(): THREE.Texture {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d')!;
    g.translate(128, 128);
    g.rotate(Math.PI / 2);
    g.scale(1, -1);
    g.fillStyle = '#1b1440';
    g.font = "800 128px Anybody, 'Arial Black', sans-serif";
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('KG', 0, 0, 236);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }

  private engravingTexture(): THREE.Texture {
    const c = document.createElement('canvas');
    c.width = c.height = 1024;
    const g = c.getContext('2d')!;
    g.translate(512, 512);
    g.scale(-1, 1);
    g.rotate(Math.PI / 2);
    g.strokeStyle = g.fillStyle = '#1b1440';
    g.lineWidth = 5;
    for (const r of [196, 482]) {
      g.beginPath();
      g.arc(0, 0, r, 0, Math.PI * 2);
      g.stroke();
    }
    g.font = "700 82px Anybody, 'Arial Black', sans-serif";
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const ring = (text: string, middle: number, flip: boolean) => {
      const step = 0.165 * (flip ? -1 : 1);
      [...text].forEach((ch, i) => {
        g.save();
        g.rotate(middle + (i - (text.length - 1) / 2) * step);
        g.translate(0, flip ? 340 : -340);
        g.fillText(ch, 0, 0);
        g.restore();
      });
    };
    ring('BUILD BREAK VERIFY', 0, false);
    ring('KANAN GANDHI', 0, true);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }

  /** The round face plate and the plug end, each in two halves so the front can close. */
  private buildFace(): void {
    const toLock = new THREE.Matrix4().makeBasis(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(0, 0, 1),
      new THREE.Vector3(1, 0, 0),
    );
    const plate = new THREE.Shape();
    plate.absarc(0, 0, 3.6, Math.PI, Math.PI * 2, false);
    plate.lineTo(PLUG_R + 0.06, 0);
    plate.absarc(0, 0, PLUG_R + 0.06, Math.PI * 2, Math.PI, true);
    plate.closePath();
    const plateGeo = new THREE.ExtrudeGeometry(plate, {
      depth: 0.24, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 72,
    });
    plateGeo.applyMatrix4(toLock);
    plateGeo.translate(-1.2, 0, 0);

    const end = new THREE.Shape();
    end.absarc(0, 0, PLUG_R, Math.PI, Math.PI * 2, false);
    end.lineTo(0.56, 0);
    end.lineTo(0.56, -0.16);
    end.lineTo(-0.76, -0.16);
    end.lineTo(-0.76, 0);
    end.closePath();
    const endGeo = new THREE.ExtrudeGeometry(end, { depth: 0.3, bevelEnabled: false, curveSegments: 48 });
    endGeo.applyMatrix4(toLock);
    endGeo.translate(-1.26, 0, 0);

    this.add(plateGeo, this.brass, this.world);
    this.add(endGeo, this.plugPaint, this.rotor);

    const front = new THREE.Group();
    front.scale.z = -1;
    this.add(plateGeo, this.brass, front);
    const body = new THREE.BoxGeometry(A1 - A0, SHELL_TOP + 1.75, 1.48);
    body.translate((A0 + A1) / 2, (SHELL_TOP - 1.75) / 2, -0.78);
    this.add(body, this.brass, front);
    this.cover.add(front);

    // Maker's name around the plate, only seen once the lock is closed.
    this.engraving = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 7.2),
      new THREE.MeshStandardMaterial({ map: this.engravingTexture(), transparent: true, roughness: 0.7, side: THREE.DoubleSide }),
    );
    this.engraving.rotation.y = -Math.PI / 2;
    this.engraving.position.x = -1.262;
    this.world.add(this.engraving);

    // The plug's front half belongs to the rotor, but arrives with the cover.
    const frontEnd = this.add(endGeo, this.plugPaint, this.rotor);
    frontEnd.scale.z = -1;
    this.frontEnd = frontEnd;
  }
}
