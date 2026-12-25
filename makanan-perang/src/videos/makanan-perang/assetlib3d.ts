// assetlib3d.ts - Makanan Perang gaya lama INFOIN AJA 1080x1920.
// Tes 3 paling video 2: Spam dapur lapangan Sekutu, Giandujot toko
// roti Alba 1946, Fanta pabrik Jerman 1940. Geometri three.js dari
// kode saja, tanpa GLB, tanpa gambar AI. Realism otomatis:
// presetMaterial noise dirt roughness semua material padat, tekstur
// canvas prosedural, contact shadow. Papan teks selalu bertiang
// sampai lantai, tidak terbang. Min 3 gerakan per shot: uap, lampu
// gantung goyang, api kompor, debu cahaya, awan, burung, conveyor
// botol, pisau mengiris, palang gerbang.
import * as THREE from "three";
import { makeContactShadow, presetMaterial } from "./realism";

export type Asset3D = {
  g: THREE.Group;
  update: (t: number, u?: number) => void;
  frame: { w: number; h: number; d: number };
};
type Updater = (t: number, u?: number) => void;
const asset = (g: THREE.Group, w: number, h: number, d: number,
  update: Updater = () => {}): Asset3D => ({ g, update, frame: { w, h, d } });
const rng = (seed: number) => {
  let s = (seed * 9301 + 49297) % 233280 || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
};
const frac = (v: number) => v - Math.floor(v);
const combine = (ups: Updater[]): Updater => (t, u) => { for (const f of ups) f(t, u); };
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

// ---------------------------------------------------------------- textures
const texCache = new Map<string, THREE.CanvasTexture>();
const ctex = (key: string, w: number, h: number,
  draw: (g: CanvasRenderingContext2D, r: () => number) => void) => {
  let t = texCache.get(key);
  if (!t) {
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    draw(cv.getContext("2d")!, rng(key.length * 131 + key.charCodeAt(0) * 17 + 11));
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    texCache.set(key, t);
  }
  return t;
};
const noiseOver = (g: CanvasRenderingContext2D, r: () => number, w: number, h: number, n = 700) => {
  for (let i = 0; i < n; i++) {
    g.fillStyle = r() < 0.5 ? `rgba(30,22,14,${0.05 + r() * 0.16})`
      : `rgba(240,228,196,${0.04 + r() * 0.12})`;
    g.beginPath();
    g.ellipse(r() * w, r() * h, 3 + r() * 26, 2 + r() * 14, r() * 3, 0, Math.PI * 2);
    g.fill();
  }
};
const dirtTex = (dry = false) => ctex("mpDirt" + dry, 384, 384, (g, r) => {
  g.fillStyle = dry ? "#A8906A" : "#7A6A4E"; g.fillRect(0, 0, 384, 384);
  noiseOver(g, r, 384, 384, 850);
  for (let i = 0; i < 420; i++) {
    g.fillStyle = `rgba(${70 + r() * 60},${56 + r() * 44},34,${0.2 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 384, r() * 384, 1.5 + r() * 3.4, 1 + r() * 2, 0, 0, Math.PI * 2); g.fill();
  }
});
const woodTex = (dark = false) => ctex("mpWood" + dark, 384, 256, (g, r) => {
  g.fillStyle = dark ? "#5E4026" : "#8A6844"; g.fillRect(0, 0, 384, 256);
  for (let i = 0; i < 90; i++) {
    g.strokeStyle = `rgba(${40 + r() * 40},${26 + r() * 26},14,${0.16 + r() * 0.26})`;
    g.lineWidth = 1 + r() * 3;
    const y = r() * 256;
    g.beginPath(); g.moveTo(0, y);
    g.bezierCurveTo(120, y + (r() - 0.5) * 14, 260, y + (r() - 0.5) * 14, 384, y); g.stroke();
  }
  for (let x = 0; x < 384; x += 64) {
    g.fillStyle = "rgba(30,20,10,0.55)"; g.fillRect(x, 0, 4, 256);
  }
});
const plasterTex = (warm = true) => ctex("mpPlaster" + warm, 384, 384, (g, r) => {
  g.fillStyle = warm ? "#D9BE96" : "#B9B4A4"; g.fillRect(0, 0, 384, 384);
  noiseOver(g, r, 384, 384, 650);
  for (let i = 0; i < 26; i++) {
    g.strokeStyle = `rgba(90,70,44,${0.1 + r() * 0.14})`;
    g.lineWidth = 1 + r() * 2;
    const x = r() * 384, y = r() * 384;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 60, y + 30 + r() * 70); g.stroke();
  }
});
const brickTex = () => ctex("mpBrick", 512, 384, (g, r) => {
  g.fillStyle = "#8A7A68"; g.fillRect(0, 0, 512, 384);
  const bh = 42, bw = 118;
  for (let row = 0; row < 384 / bh; row++) {
    for (let col = -1; col < 512 / bw + 1; col++) {
      const x = col * bw + (row % 2) * bw / 2, y = row * bh;
      const red = 128 + r() * 44;
      g.fillStyle = `rgb(${red},${62 + r() * 22},${48 + r() * 16})`;
      g.fillRect(x + 3, y + 3, bw - 6, bh - 6);
    }
  }
  noiseOver(g, r, 512, 384, 520);
});
const canvasTex = () => ctex("mpCanvas", 384, 384, (g, r) => {
  g.fillStyle = "#7A7A58"; g.fillRect(0, 0, 384, 384);
  for (let x = 0; x < 384; x += 6) {
    g.fillStyle = x % 12 ? "rgba(40,42,26,0.16)" : "rgba(220,216,180,0.12)";
    g.fillRect(x, 0, 3, 384);
  }
  noiseOver(g, r, 384, 384, 420);
});
const boardTex = (key: string, lines: string[], bg: string, fg: string, sub?: string) =>
  ctex(key, 1024, 384, (g, r) => {
    g.fillStyle = bg; g.fillRect(0, 0, 1024, 384);
    noiseOver(g, r, 1024, 384, 220);
    g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(22, 22, 980, 340);
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
    lines.forEach((line, i) => {
      const size = line.length <= 1 ? 250 : line.length > 14 ? 80 : line.length > 11 ? 98
        : line.length > 8 ? 122 : sub ? 148 : 178;
      g.font = `800 ${size}px Poppins, sans-serif`;
      g.fillText(line, 512, sub ? 100 + i * 108 : 192 + (i - (lines.length - 1) / 2) * 150);
    });
    if (sub) { g.font = "800 54px Poppins, sans-serif"; g.fillText(sub, 512, 320); }
  });
const skyTex = (top: string, mid: string, bot: string) =>
  ctex("mpSky" + top + mid + bot, 64, 512, (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, top); grad.addColorStop(0.55, mid); grad.addColorStop(1, bot);
    g.fillStyle = grad; g.fillRect(0, 0, 64, 512);
  });

// ---------------------------------------------------------------- materials
const matCache = new Map<string, THREE.MeshStandardMaterial>();
const cached = (key: string, make: () => THREE.MeshStandardMaterial) => {
  let m = matCache.get(key);
  if (!m) { m = make(); matCache.set(key, m); }
  return m;
};
const dirtMat = (dry = false) => cached(`dirt${dry}`, () => {
  const tex = dirtTex(dry).clone(); tex.needsUpdate = true; tex.repeat.set(7, 7);
  return new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.4, roughness: 0.97 });
});
const woodMat = (dark = false) => cached(`wood${dark}`, () => {
  const tex = woodTex(dark).clone(); tex.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.35, roughness: 0.84 });
});
const plasterMat = (warm = true, seed = 3) => cached(`plaster${warm}${seed}`, () => {
  const tex = plasterTex(warm).clone(); tex.needsUpdate = true; tex.repeat.set(3, 2);
  const m = presetMaterial("wall", { color: warm ? 0xD9BE96 : 0xB9B4A4, seed, repeat: [3, 2], dirt: 0.34, roughness: 0.94 });
  m.map = tex; m.bumpMap = tex; m.bumpScale = 0.3;
  return m;
});
const brickMat = (seed = 5) => cached(`brick${seed}`, () => {
  const tex = brickTex().clone(); tex.needsUpdate = true; tex.repeat.set(2.4, 1.8);
  const m = presetMaterial("brick", { color: 0x9A6A52, seed, repeat: [2.4, 1.8], dirt: 0.5, roughness: 0.96 });
  m.map = tex; m.bumpMap = tex; m.bumpScale = 0.7;
  return m;
});
const canvasMat = () => cached("canvas", () => {
  const tex = canvasTex().clone(); tex.needsUpdate = true; tex.repeat.set(2, 2);
  return new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.25, roughness: 0.96, side: THREE.DoubleSide });
});
const leafMat = (seed: number, color = 0x4E6E38) => cached(`leaf${seed}${color}`, () =>
  presetMaterial("foliage", { color, seed, repeat: [2, 2], dirt: 0.3, variation: 0.85 }));
const plainMat = (color: string, rough = 0.9, seed = 5) => cached(`plain${color}${rough}${seed}`, () =>
  presetMaterial("wall", { color: new THREE.Color(color).getHex(), seed, roughness: rough, dirt: 0.36, repeat: [2, 2] }));
const metalMat = (color = "#3A3E46", seed = 9) => cached(`metal${color}${seed}`, () =>
  presetMaterial("paintedMetal", { color: new THREE.Color(color).getHex(), seed, roughness: 0.46, dirt: 0.3, repeat: [1, 1] }));
const glassMat = (color = "#D8C69A") => cached(`glass${color}`, () =>
  new THREE.MeshStandardMaterial({
    color, roughness: 0.18, metalness: 0.05, transparent: true, opacity: 0.82,
    emissive: color, emissiveIntensity: 0.14,
  }));

// ---------------------------------------------------------------- primitives
function mesh(g: THREE.Group, geo: THREE.BufferGeometry,
  mat: THREE.Material | THREE.Material[], x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  g.add(m);
  return m;
}
const box = (g: THREE.Group, w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0, ry = 0) => {
  const m = mesh(g, new THREE.BoxGeometry(w, h, d), mat, x, y, z); m.rotation.y = ry; return m;
};
const cyl = (g: THREE.Group, rt: number, rb: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 18) =>
  mesh(g, new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z);
const cone = (g: THREE.Group, r: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 16) =>
  mesh(g, new THREE.ConeGeometry(r, h, seg), mat, x, y, z);
const sph = (g: THREE.Group, r: number, mat: THREE.Material, x = 0, y = 0, z = 0, sy = 1) => {
  const m = mesh(g, new THREE.SphereGeometry(r, 18, 14), mat, x, y, z); m.scale.y = sy; return m;
};
const contact = (g: THREE.Group, x: number, z: number, radius: number, opacity = 0.34, y = 0.02) => {
  const s = makeContactShadow(radius, opacity); s.position.set(x, y, z); g.add(s); return s;
};

// ---------------------------------------------------------------- sky/life
type SkyKind = "day" | "dawn" | "dusk" | "grey";
function skyDome(g: THREE.Group, kind: SkyKind) {
  const cols: Record<SkyKind, [string, string, string]> = {
    day: ["#5E9CC4", "#BCD8D2", "#F2E3BC"],
    dawn: ["#4A5A7E", "#D99A6A", "#F2D9A8"],
    dusk: ["#3E4A6E", "#C97A4A", "#F2C98A"],
    grey: ["#54626C", "#96A0A0", "#C2B69E"],
  };
  const m = new THREE.Mesh(new THREE.SphereGeometry(70, 24, 16),
    new THREE.MeshBasicMaterial({ map: skyTex(...cols[kind]), side: THREE.BackSide, fog: false }));
  m.position.y = 6; g.add(m);
  if (kind !== "grey") {
    const sun = new THREE.Mesh(new THREE.CircleGeometry(3.0, 28),
      new THREE.MeshBasicMaterial({
        color: kind === "day" ? "#FFF3C4" : "#FFD9A0",
        transparent: true, opacity: 0.92, fog: false,
      }));
    sun.position.set(kind === "day" ? 14 : -13, kind === "day" ? 17 : 8.5, -42);
    g.add(sun);
  }
  return m;
}
function cloudPuffs(g: THREE.Group, seed: number, dark = false): Updater {
  const r = rng(seed);
  const mat = new THREE.MeshBasicMaterial({
    color: dark ? "#6A6058" : "#FFFFFF", transparent: true, opacity: dark ? 0.74 : 0.95, fog: false,
  });
  const shadeMat = new THREE.MeshBasicMaterial({
    color: dark ? "#4E463E" : "#A8C4CE", transparent: true, opacity: dark ? 0.62 : 0.75, fog: false,
  });
  const clouds: Array<{ grp: THREE.Group; x: number; ph: number }> = [];
  for (const [cx, cy, cz, cs] of [[-4.6, 6.6, -10, 1.45], [0.4, 7.2, -11.5, 1.65], [4.9, 6.4, -9.5, 1.3], [-1.4, 6.0, -8.5, 1.05], [3.2, 6.9, -12, 1.2]] as Array<[number, number, number, number]>) {
    const grp = new THREE.Group(); grp.position.set(cx, cy, cz);
    for (let i = 0; i < 5; i++) {
      const px = (i - 2) * 0.95 * cs, py = (r() - 0.5) * 0.35, pr = (0.85 + r() * 0.55) * cs;
      const sh = sph(grp, pr, shadeMat, px + 0.14, py - 0.3 * cs, -0.12, 0.5);
      sh.castShadow = false; sh.receiveShadow = false;
      const mm = sph(grp, pr, mat, px, py, (r() - 0.5) * 0.4, 0.55);
      mm.castShadow = false; mm.receiveShadow = false;
    }
    g.add(grp);
    clouds.push({ grp, x: cx, ph: r() * 6.28 });
  }
  return (t) => {
    for (const c of clouds) c.grp.position.x = c.x + Math.sin(t * 0.07 + c.ph) * 1.1 + t * 0.02;
  };
}
function birds(g: THREE.Group, seed: number): Updater {
  const mat = new THREE.MeshBasicMaterial({ color: "#2E2A24", fog: false });
  const flock: Array<{ grp: THREE.Group; ph: number; y: number }> = [];
  for (let i = 0; i < 6; i++) {
    const grp = new THREE.Group();
    for (const sx of [-1, 1]) {
      const wing = mesh(grp, new THREE.BoxGeometry(0.58, 0.06, 0.14), mat, sx * 0.3, 0, 0);
      wing.castShadow = false;
      wing.rotation.z = sx * 0.5;
    }
    g.add(grp);
    flock.push({ grp, ph: i * 0.9 + seed, y: 4.7 + (i % 3) * 0.55 });
  }
  return (t) => {
    flock.forEach((b, i) => {
      const x = -9 + frac(t * 0.022 + b.ph * 0.13) * 18;
      b.grp.position.set(x, b.y + Math.sin(t * 1.6 + b.ph) * 0.22, -8 - i * 0.7);
      b.grp.children.forEach((w, wi) => {
        (w as THREE.Mesh).rotation.z = (wi ? 1 : -1) * (0.25 + Math.abs(Math.sin(t * 7 + b.ph)) * 0.55);
      });
    });
  };
}
function dustMotes(g: THREE.Group, count: number, seed: number): Updater {
  const r = rng(seed);
  const mat = new THREE.MeshBasicMaterial({ color: "#F2E3BC", transparent: true, opacity: 0.5 });
  const pts: Array<{ m: THREE.Mesh; x: number; y: number; z: number; ph: number }> = [];
  for (let i = 0; i < count; i++) {
    const mm = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), mat);
    const x = (r() - 0.5) * 9, y = 0.4 + r() * 5.2, z = -2 + r() * 6;
    mm.position.set(x, y, z); g.add(mm);
    pts.push({ m: mm, x, y, z, ph: r() * 6.28 });
  }
  return (t) => {
    for (const p of pts) {
      p.m.position.set(p.x + Math.sin(t * 0.4 + p.ph) * 0.4,
        p.y + Math.sin(t * 0.55 + p.ph * 2) * 0.28, p.z);
    }
  };
}
// Uap masakan atau asap cerobong, naik dan membesar.
function steamColumn(g: THREE.Group, x: number, y: number, z: number,
  seed: number, scale = 1, dark = false): Updater {
  const puffs: Array<{ m: THREE.Mesh; ph: number }> = [];
  const r = rng(seed);
  for (let i = 0; i < 7; i++) {
    const mm = new THREE.Mesh(new THREE.SphereGeometry(0.42 * scale, 12, 10),
      new THREE.MeshBasicMaterial({
        color: dark ? "#4A4440" : "#EFE9DC", transparent: true, opacity: 0.5, fog: false,
      }));
    mm.position.set(x, y, z);
    g.add(mm);
    puffs.push({ m: mm, ph: i / 7 + r() * 0.05 });
  }
  return (t) => {
    for (const p of puffs) {
      const k = frac(t * 0.16 + p.ph);
      p.m.position.set(x + k * 0.9 * scale + Math.sin(t * 0.8 + p.ph * 9) * 0.12,
        y + k * 2.9 * scale, z);
      const s = (0.5 + k * 1.6) * scale;
      p.m.scale.set(s, s * 0.78, s);
      (p.m.material as THREE.MeshBasicMaterial).opacity = 0.5 * (1 - k) * Math.min(1, k * 6);
    }
  };
}
function flagWave(g: THREE.Group, x: number, y: number, z: number, w: number, h: number,
  cols: string[], ups: Updater[], vertical = false) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); g.add(grp);
  const stripes: THREE.Mesh[] = [];
  cols.forEach((col, i) => {
    const geo = vertical
      ? new THREE.PlaneGeometry(w / cols.length, h, 4, 6)
      : new THREE.PlaneGeometry(w, h / cols.length, 12, 2);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      color: col, side: THREE.DoubleSide, roughness: 0.9, emissive: col, emissiveIntensity: 0.16,
    }));
    if (vertical) m.position.set((i + 0.5) * w / cols.length, 0, 0);
    else m.position.set(w / 2, h / 2 - (i + 0.5) * h / cols.length, 0);
    m.castShadow = true;
    grp.add(m); stripes.push(m);
  });
  const bases = stripes.map((m) => m.geometry.attributes.position.array.slice());
  ups.push((t) => {
    stripes.forEach((m, si) => {
      const pos = m.geometry.attributes.position;
      const base = bases[si];
      for (let i = 0; i < pos.count; i++) {
        const bx = base[i * 3] + m.position.x;
        const k = clamp01(bx / w);
        pos.setZ(i, Math.sin(t * 5.2 + bx * 4.5 + si) * 0.11 * k);
      }
      pos.needsUpdate = true;
    });
  });
  return grp;
}

// ---------------------------------------------------------------- props 3D
function textBoard(g: THREE.Group, lines: string[], sub: string | undefined,
  x: number, y: number, z: number, w = 3.7, bg = "#2E1C10", fg = "#F5D98A") {
  const h = w * 384 / 1024;
  const tex = boardTex("mpBoard" + lines.join("|") + (sub ?? ""), lines, bg, fg, sub);
  box(g, w + 0.18, h + 0.18, 0.12, woodMat(true), x, y, z - 0.05);
  const mm = mesh(g, new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, emissive: "#FFFFFF", emissiveMap: tex, emissiveIntensity: 0.16 }),
    x, y, z + 0.02);
  mm.castShadow = false;
  for (const sx of [-w / 2 + 0.25, w / 2 - 0.25]) {
    const postH = Math.max(0.4, y - h / 2);
    cyl(g, 0.06, 0.08, postH, woodMat(true), x + sx, postH / 2, z - 0.08, 9);
    contact(g, x + sx, z - 0.08, 0.22, 0.3);
  }
  return mm;
}
function crate3d(g: THREE.Group, x: number, y: number, z: number, s = 1, ry = 0) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = ry; grp.scale.setScalar(s);
  g.add(grp);
  box(grp, 1.05, 0.72, 0.72, woodMat(), 0, 0.36, 0);
  for (const yy of [0.08, 0.64]) box(grp, 1.12, 0.1, 0.78, woodMat(true), 0, yy, 0);
  for (const sx of [-0.48, 0.48]) box(grp, 0.1, 0.74, 0.78, woodMat(true), sx, 0.36, 0);
  contact(g, x, z, 0.78 * s, 0.32, y + 0.02);
  return grp;
}
function barrelProp(g: THREE.Group, x: number, z: number, s = 1, y = 0, color = "#4E5A4A") {
  const grp = new THREE.Group(); grp.position.set(x, y, z); g.add(grp);
  const b = cyl(grp, 0.34, 0.38, 0.92, metalMat(color), 0, 0.46 * s, 0, 16);
  b.scale.setScalar(s);
  for (const yy of [0.18, 0.5, 0.82]) {
    const ring = mesh(grp, new THREE.TorusGeometry(0.37 * s, 0.035 * s, 8, 22), metalMat("#2E2E36"), 0, yy * s, 0);
    ring.rotation.x = Math.PI / 2;
  }
  contact(g, x, z, 0.55 * s, 0.34, y + 0.02);
  return grp;
}
function sandbagWall(g: THREE.Group, x: number, z: number, len: number,
  rows: number, seed: number, ry = 0) {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = ry; g.add(grp);
  const r = rng(seed);
  const cols = ["#8A7E5E", "#7A6E52", "#96886A"];
  for (let row = 0; row < rows; row++) {
    const n = Math.floor(len / 0.62);
    for (let i = 0; i < n; i++) {
      const bag = sph(grp, 0.34, plainMat(cols[(i + row) % 3], 0.97, seed + i + row * 7),
        -len / 2 + 0.32 + i * 0.62 + (row % 2) * 0.3 + (r() - 0.5) * 0.05,
        0.2 + row * 0.34, (r() - 0.5) * 0.08, 0.62);
      bag.scale.x = 1.05;
      bag.rotation.y = (r() - 0.5) * 0.35;
    }
  }
  contact(g, x, z, len * 0.42, 0.3);
  return grp;
}
function bush(g: THREE.Group, x: number, z: number, s: number, seed: number) {
  const r = rng(seed);
  for (let i = 0; i < 5; i++) {
    sph(g, s * (0.42 + r() * 0.3), leafMat(seed + i, i % 2 ? 0x527E3A : 0x40682E),
      x + (r() - 0.5) * s * 1.1, s * (0.3 + r() * 0.28), z + (r() - 0.5) * s * 0.6, 0.78);
  }
  contact(g, x, z, s * 0.85, 0.28);
}
// Kaleng kecil 3D buat tumpukan: badan biru, label krem, tutup perak.
function can3d(g: THREE.Group, x: number, y: number, z: number, s = 1) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); grp.scale.setScalar(s); g.add(grp);
  cyl(grp, 0.21, 0.21, 0.52, metalMat("#24406E", 31), 0, 0.26, 0, 18);
  cyl(grp, 0.215, 0.215, 0.26, plainMat("#F4ECD6", 0.85, 32), 0, 0.26, 0, 18);
  cyl(grp, 0.2, 0.21, 0.05, metalMat("#B9BEC4", 33), 0, 0.545, 0, 18);
  return grp;
}
function canStack(g: THREE.Group, x: number, z: number, rows: number, s = 1) {
  for (let row = 0; row < rows; row++) {
    const n = rows - row;
    for (let i = 0; i < n; i++) {
      can3d(g, x + (i - (n - 1) / 2) * 0.46 * s, row * 0.57 * s, z, s);
    }
  }
  contact(g, x, z, 0.75 * s, 0.32);
}
// Botol kaca pucat 3D buat barisan botol kosong dan conveyor.
function bottle3d(g: THREE.Group, x: number, y: number, z: number, s = 1, filled = false) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); grp.scale.setScalar(s); g.add(grp);
  cyl(grp, 0.13, 0.145, 0.62, glassMat(filled ? "#C9A86A" : "#D8C69A"), 0, 0.31, 0, 14);
  cyl(grp, 0.05, 0.12, 0.24, glassMat(filled ? "#C9A86A" : "#D8C69A"), 0, 0.74, 0, 12);
  cyl(grp, 0.055, 0.055, 0.07, metalMat("#AA342C", 41), 0, 0.89, 0, 12);
  cyl(grp, 0.148, 0.148, 0.2, plainMat("#F8F2E2", 0.85, 42), 0, 0.32, 0, 14);
  return grp;
}
// Kompor lapangan: kotak besi, tungku, wajan, irisan daging, api.
function fieldStove(g: THREE.Group, x: number, z: number, s: number,
  ups: Updater[], seed: number) {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.scale.setScalar(s); g.add(grp);
  box(grp, 1.7, 0.95, 1.05, metalMat("#3E463E", seed), 0, 0.62, 0);
  box(grp, 1.8, 0.12, 1.15, metalMat("#2E333B", seed + 1), 0, 1.15, 0);
  for (const sx of [-0.7, 0.7]) for (const sz of [-0.4, 0.4]) {
    cyl(grp, 0.05, 0.06, 0.35, metalMat("#2E333B", seed + 2), sx, 0.17, sz, 8);
  }
  // lubang api menyala di depan
  const fireGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.42),
    new THREE.MeshBasicMaterial({ color: "#FF8A3A", fog: false }));
  fireGlow.position.set(0, 0.58, 0.535); grp.add(fireGlow);
  for (let i = 0; i < 4; i++) {
    const log = cyl(grp, 0.06, 0.07, 0.7, plainMat("#4A3220", 0.95, seed + i),
      -0.24 + i * 0.16, 0.44, 0.55, 8);
    log.rotation.z = Math.PI / 2.3;
  }
  // cerobong kecil
  cyl(grp, 0.11, 0.13, 1.15, metalMat("#33383F", seed + 3), -0.62, 1.75, -0.3, 12);
  // wajan besar plus irisan Spam digoreng
  const pan = cyl(grp, 0.62, 0.5, 0.14, metalMat("#24282F", seed + 4), 0.18, 1.28, 0.05, 22);
  pan.castShadow = true;
  const handle = box(grp, 0.72, 0.06, 0.11, metalMat("#24282F", seed + 5), 0.95, 1.3, 0.05);
  handle.rotation.z = 0.08;
  const slices: THREE.Mesh[] = [];
  const r = rng(seed + 6);
  for (let i = 0; i < 6; i++) {
    const sl = box(grp, 0.3, 0.07, 0.24, plainMat(i % 2 ? "#D98A7A" : "#C9766A", 0.75, seed + i),
      0.18 + (r() - 0.5) * 0.62, 1.39, 0.05 + (r() - 0.5) * 0.5, r() * 0.9);
    slices.push(sl);
  }
  // panci kedua
  cyl(grp, 0.34, 0.3, 0.42, metalMat("#5A6068", seed + 7), -0.55, 1.42, 0.22, 18);
  cyl(grp, 0.36, 0.36, 0.06, metalMat("#454B54", seed + 8), -0.55, 1.66, 0.22, 18);
  contact(g, x, z, 1.15 * s, 0.36);
  ups.push(steamColumn(g, x + 0.18 * s, 1.5 * s, z + 0.05, seed + 9, 0.62 * s));
  ups.push(steamColumn(g, x - 0.62 * s, 2.4 * s, z - 0.3 * s, seed + 10, 0.5 * s, true));
  ups.push((t) => {
    const flick = 0.82 + Math.sin(t * 11 + seed) * 0.1 + Math.sin(t * 23) * 0.08;
    fireGlow.scale.set(1, flick, 1);
    (fireGlow.material as THREE.MeshBasicMaterial).color.setHSL(0.07, 0.95, 0.5 + flick * 0.1);
    slices.forEach((sl, i) => {
      sl.position.y = 1.39 + Math.abs(Math.sin(t * 6 + i * 1.7)) * 0.022;
      sl.rotation.y += Math.sin(t * 2 + i) * 0.0006;
    });
  });
  return grp;
}
// Tenda kanvas dapur lapangan.
function tent(g: THREE.Group, x: number, z: number, s: number, ry = 0) {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = ry; grp.scale.setScalar(s); g.add(grp);
  for (const sx of [-1, 1]) {
    const side = box(grp, 2.9, 0.08, 3.4, canvasMat(), sx * 1.05, 1.55, 0);
    side.rotation.z = sx * -0.72;
  }
  const back = mesh(grp, new THREE.CylinderGeometry(1.72, 1.72, 0.08, 3, 1),
    canvasMat(), 0, 1.18, -1.66);
  back.rotation.x = Math.PI / 2; back.rotation.z = Math.PI;
  back.scale.set(1, 1, 1.35);
  for (const sx of [-1.55, 1.55]) cyl(grp, 0.05, 0.06, 1.5, woodMat(true), sx, 0.75, 1.62, 8);
  cyl(grp, 0.05, 0.06, 2.45, woodMat(true), 0, 1.22, 1.62, 8);
  contact(g, x, z, 2.2 * s, 0.3);
  return grp;
}
// Lampu gantung goyang.
function hangingLamp(g: THREE.Group, x: number, y: number, z: number,
  ups: Updater[], seed: number, warm = "#FFD98A") {
  const grp = new THREE.Group(); grp.position.set(x, y, z); g.add(grp);
  cyl(grp, 0.025, 0.025, 1.1, metalMat("#2E2A24", seed), 0, -0.55, 0, 7);
  cone(grp, 0.42, 0.36, metalMat("#3E5E4A", seed + 1), 0, -1.22, 0, 18);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10),
    new THREE.MeshBasicMaterial({ color: warm, fog: false }));
  bulb.position.set(0, -1.42, 0); grp.add(bulb);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10),
    new THREE.MeshBasicMaterial({ color: warm, transparent: true, opacity: 0.22, fog: false }));
  glow.position.copy(bulb.position); grp.add(glow);
  ups.push((t) => {
    grp.rotation.z = Math.sin(t * 1.15 + seed) * 0.07;
    grp.rotation.x = Math.cos(t * 0.9 + seed) * 0.045;
    glow.scale.setScalar(1 + Math.sin(t * 7 + seed) * 0.06);
  });
  return grp;
}
// Rak dinding dengan stoples dan kaleng kecil.
function shelfRow(g: THREE.Group, x: number, y: number, z: number, w: number, seed: number) {
  box(g, w, 0.09, 0.5, woodMat(true), x, y, z);
  const r = rng(seed);
  const cols = ["#C9766A", "#D9A84E", "#7A9A5E", "#8A5A3A", "#B85A4A", "#E0C98A"];
  const n = Math.floor(w / 0.52);
  for (let i = 0; i < n; i++) {
    const jx = x - w / 2 + 0.32 + i * 0.52;
    const jh = 0.42 + r() * 0.24;
    cyl(g, 0.17, 0.18, jh, glassMat(cols[i % cols.length]), jx, y + 0.05 + jh / 2, z, 13);
    cyl(g, 0.18, 0.18, 0.07, metalMat("#8A6E4A", seed + i), jx, y + 0.09 + jh, z, 13);
  }
}
// Roti loaf kecil di rak atau meja.
function breadLoaf(g: THREE.Group, x: number, y: number, z: number, s = 1, ry = 0) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = ry; grp.scale.setScalar(s); g.add(grp);
  const body = sph(grp, 0.42, plainMat("#C98E4E", 0.92, 61), 0, 0.24, 0, 0.72);
  body.scale.x = 1.45;
  for (let i = 0; i < 3; i++) {
    const cut = box(grp, 0.07, 0.05, 0.4, plainMat("#E8C88A", 0.9, 62 + i), -0.3 + i * 0.3, 0.5, 0);
    cut.rotation.z = 0.4;
  }
  return grp;
}
// Karung bahan: badan membulat, mulut terlipat, isi terlihat.
function sack(g: THREE.Group, x: number, z: number, s: number,
  fillColor: string, seed: number, full = 1) {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.scale.setScalar(s); g.add(grp);
  const body = sph(grp, 0.62, plainMat("#B09A72", 0.97, seed), 0, 0.52 * full, 0, 0.95 * full);
  body.scale.x = 1.08;
  const rim = mesh(grp, new THREE.TorusGeometry(0.4, 0.11, 9, 20),
    plainMat("#9A845E", 0.97, seed + 1), 0, 1.02 * full, 0);
  rim.rotation.x = Math.PI / 2;
  const fill = sph(grp, 0.38, plainMat(fillColor, 0.95, seed + 2), 0, 1.0 * full, 0, 0.42);
  fill.castShadow = false;
  const r = rng(seed + 3);
  for (let i = 0; i < Math.floor(16 * full); i++) {
    sph(grp, 0.07 + r() * 0.04, plainMat(fillColor, 0.9, seed + i),
      (r() - 0.5) * 0.62, 1.1 * full + r() * 0.08, (r() - 0.5) * 0.62, 0.85);
  }
  contact(g, x, z, 0.78 * s, 0.34);
  return grp;
}
// Meja kayu panjang foreground, kaki terlihat, bukan melayang.
function table(g: THREE.Group, x: number, z: number, w: number, topY = 1.02, d = 1.5) {
  box(g, w, 0.14, d, woodMat(), x, topY, z);
  box(g, w - 0.2, 0.1, d - 0.24, woodMat(true), x, topY - 0.14, z);
  for (const sx of [-w / 2 + 0.28, w / 2 - 0.28]) {
    for (const sz of [-d / 2 + 0.22, d / 2 - 0.22]) {
      box(g, 0.16, topY - 0.1, 0.16, woodMat(true), x + sx, (topY - 0.1) / 2, z + sz);
    }
  }
  contact(g, x, z, w * 0.46, 0.3);
  return topY + 0.07;
}

// ---------------------------------------------------------------- bases
function outdoorBase(seed: number, sky: SkyKind, dry = false): { g: THREE.Group; ups: Updater[] } {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  skyDome(g, sky);
  ups.push(cloudPuffs(g, seed, sky === "grey" || sky === "dusk"));
  ups.push(birds(g, seed));
  const ground = mesh(g, new THREE.CircleGeometry(26, 36), dirtMat(dry), 0, 0, -3);
  ground.rotation.x = -Math.PI / 2; ground.castShadow = false;
  return { g, ups };
}
function hillsBackdrop(g: THREE.Group, seed: number) {
  const cols = [0x54684A, 0x465C3E, 0x617552];
  const hill1 = sph(g, 7.5, leafMat(seed, cols[0]), -5.5, -1.6, -9, 0.62);
  hill1.scale.x = 1.25;
  const hill2 = sph(g, 8.5, leafMat(seed + 1, cols[1]), 5.8, -1.9, -10.5, 0.66);
  hill2.scale.x = 1.2;
  const hill3 = sph(g, 6.0, leafMat(seed + 2, cols[2]), 0.4, -2.2, -12, 0.7);
  hill3.scale.x = 1.4;
}
// Interior sungguhan: lantai papan, dinding belakang dan samping
// memenuhi frame, balok langit-langit, jendela bercahaya.
function interiorBase(seed: number, warm = true): { g: THREE.Group; ups: Updater[] } {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  const floor = box(g, 15, 0.18, 11, woodMat(), 0, -0.09, 1.2);
  floor.castShadow = false;
  for (let i = 0; i < 11; i++) {
    box(g, 0.06, 0.025, 10.6, woodMat(true), -6 + i * 1.2, 0.012, 1.2).castShadow = false;
  }
  const back = box(g, 15, 8.6, 0.3, plasterMat(warm, seed), 0, 4.3, -3.4);
  back.castShadow = false;
  for (const sx of [-1, 1]) {
    const side = box(g, 0.3, 8.6, 11, plasterMat(warm, seed + sx + 2), sx * 6.4, 4.3, 1.2);
    side.castShadow = false;
    box(g, 0.34, 0.5, 11, woodMat(true), sx * 6.35, 0.25, 1.2);
  }
  box(g, 15, 0.5, 0.34, woodMat(true), 0, 0.25, -3.35);
  for (let i = 0; i < 4; i++) {
    box(g, 13.2, 0.34, 0.4, woodMat(true), 0, 7.6, -2.6 + i * 2.1);
  }
  ups.push(dustMotes(g, 34, seed + 9));
  return { g, ups };
}
function windowGlow(g: THREE.Group, x: number, y: number, z: number, w: number, h: number, ups: Updater[], seed: number) {
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ color: "#FFE9B8", fog: false }));
  pane.position.set(x, y, z); g.add(pane);
  box(g, w + 0.22, 0.16, 0.12, woodMat(true), x, y + h / 2 + 0.05, z + 0.03);
  box(g, w + 0.22, 0.16, 0.12, woodMat(true), x, y - h / 2 - 0.05, z + 0.03);
  for (const sx of [-w / 2 - 0.05, w / 2 + 0.05]) {
    box(g, 0.16, h + 0.2, 0.12, woodMat(true), x + sx, y, z + 0.03);
  }
  box(g, 0.09, h, 0.08, woodMat(true), x, y, z + 0.04);
  box(g, w, 0.09, 0.08, woodMat(true), x, y, z + 0.04);
  // tirai samping bergoyang pelan
  const curtains: THREE.Mesh[] = [];
  for (const sx of [-1, 1]) {
    const cur = box(g, 0.42, h + 0.3, 0.07, plainMat("#A84A3E", 0.95, seed + sx), x + sx * (w / 2 + 0.28), y, z + 0.1);
    curtains.push(cur);
  }
  ups.push((t) => {
    curtains.forEach((c, i) => { c.rotation.z = Math.sin(t * 0.9 + seed + i * 2) * 0.035; });
    (pane.material as THREE.MeshBasicMaterial).color.setHSL(0.11, 0.85, 0.84 + Math.sin(t * 0.6 + seed) * 0.03);
  });
}

// ---------------------------------------------------------------- envs
// S01 frame 1: meja dapur hangat, papan angka 3 raksasa, rak stoples,
// lampu gantung, uap. Produk sprite besar di atas meja.
export const makeEnvFrame1 = (): Asset3D => {
  const { g, ups } = interiorBase(101, true);
  windowGlow(g, -3.6, 4.5, -3.22, 2.3, 2.9, ups, 103);
  shelfRow(g, 3.1, 3.5, -3.05, 3.6, 105);
  shelfRow(g, 3.1, 4.75, -3.05, 3.6, 107);
  shelfRow(g, -3.7, 2.15, -3.05, 2.6, 109);
  table(g, 0, 2.55, 7.6, 1.0, 2.1);
  // taplak kotak merah di meja
  const cloth = box(g, 5.6, 0.05, 1.7, plainMat("#B84A42", 0.95, 111), 0, 1.1, 2.55);
  cloth.castShadow = false;
  for (let i = 0; i < 7; i++) {
    box(g, 0.1, 0.055, 1.7, plainMat("#F4ECD6", 0.95, 112), -2.4 + i * 0.8, 1.105, 2.55).castShadow = false;
  }
  hangingLamp(g, -2.4, 7.5, 1.4, ups, 113);
  hangingLamp(g, 2.4, 7.5, 1.4, ups, 115);
  // cangkir beruap di meja
  cyl(g, 0.2, 0.15, 0.3, plainMat("#EFE6D2", 0.7, 117), 2.75, 1.28, 3.1, 16);
  ups.push(steamColumn(g, 2.75, 1.5, 3.1, 119, 0.34));
  crate3d(g, -3.5, 0.02, 3.3, 0.95, 0.2);
  canStack(g, 3.55, 3.35, 3, 0.95);
  textBoard(g, ["3", "MAKANAN DIUBAH"], "PERANG DUNIA", 0, 6.15, -1.15, 4.0);
  return asset(g, 13, 9, 14, combine(ups));
};
// S02 nomor 3 Spam: dapur lapangan Sekutu fajar, tenda, kompor,
// tumpukan kaleng, bendera Sekutu, papan NOMOR 3 SPAM 1937.
export const makeEnvSpamIntro = (): Asset3D => {
  const { g, ups } = outdoorBase(201, "dawn", true);
  hillsBackdrop(g, 203);
  tent(g, -3.1, -1.7, 1.05, 0.16);
  tent(g, 3.6, -2.3, 0.88, -0.14);
  fieldStove(g, -1.55, 0.85, 1.0, ups, 205);
  canStack(g, 2.55, 1.55, 4, 1.0);
  canStack(g, 3.35, 2.5, 3, 0.9);
  crate3d(g, -3.3, 0.02, 2.5, 0.98, 0.22);
  crate3d(g, -3.2, 0.74, 2.55, 0.84, -0.14);
  barrelProp(g, 3.75, 0.6, 0.95);
  sandbagWall(g, 0, -1.15, 5.4, 2, 207);
  bush(g, -4.5, 2.9, 0.95, 209);
  bush(g, 4.55, 3.0, 0.9, 211);
  cyl(g, 0.045, 0.06, 4.3, woodMat(true), -4.05, 2.15, -0.7, 9);
  flagWave(g, -4.0, 3.95, -0.7, 1.55, 0.95,
    ["#B82A2A", "#FFFFFF", "#B82A2A", "#FFFFFF", "#B82A2A"], ups);
  box(g, 0.62, 0.5, 0.03, plainMat("#26355E", 0.9, 213), -3.68, 4.18, -0.68);
  textBoard(g, ["NOMOR 3", "SPAM"], "SEJAK 1937", 0.35, 6.1, -1.15, 3.8);
  return asset(g, 13, 9, 14, combine(ups));
};
// S03 aksi Spam: kompor besar irisan digoreng beruap, piramida kaleng
// tanpa kulkas, papan 100 JUTA PON LEBIH.
export const makeEnvSpamFry = (): Asset3D => {
  const { g, ups } = outdoorBase(301, "day", true);
  hillsBackdrop(g, 303);
  tent(g, 3.4, -2.0, 0.95, -0.18);
  fieldStove(g, -0.9, 1.15, 1.22, ups, 305);
  canStack(g, 2.7, 1.3, 5, 1.02);
  canStack(g, -3.15, 2.2, 3, 0.92);
  crate3d(g, 3.55, 0.02, 2.85, 0.95, -0.2);
  crate3d(g, -3.7, 0.02, 3.15, 0.9, 0.18);
  barrelProp(g, -3.9, 0.7, 0.92);
  sandbagWall(g, -2.9, -0.9, 3.2, 2, 307, 0.14);
  sandbagWall(g, 2.95, -1.05, 3.0, 2, 309, -0.12);
  bush(g, 4.5, 3.1, 0.9, 311);
  cyl(g, 0.045, 0.06, 4.1, woodMat(true), 4.1, 2.05, -0.6, 9);
  flagWave(g, 4.15, 3.75, -0.6, 1.5, 0.92,
    ["#B82A2A", "#FFFFFF", "#B82A2A", "#FFFFFF", "#B82A2A"], ups);
  box(g, 0.6, 0.48, 0.03, plainMat("#26355E", 0.9, 313), 4.47, 3.98, -0.58);
  ups.push(steamColumn(g, -0.68, 1.95, 1.3, 315, 0.8));
  textBoard(g, ["100 JUTA PON", "LEBIH"], "TENTARA SEKUTU", -0.3, 6.15, -1.2, 3.9);
  return asset(g, 13, 9, 14, combine(ups));
};
// S04 nomor 2 leluhur Nutella: interior toko roti Alba sesudah
// perang, rak roti, karung hazelnut besar, kantong kakao kecil
// hampir kosong, papan NOMOR 2 LELUHUR NUTELLA.
export const makeEnvAlbaIntro = (): Asset3D => {
  const { g, ups } = interiorBase(401, true);
  windowGlow(g, 3.7, 4.6, -3.22, 2.2, 2.8, ups, 403);
  shelfRow(g, -3.0, 4.6, -3.05, 3.8, 405);
  // rak roti dua tingkat kiri
  for (const ry of [2.5, 3.45]) {
    box(g, 3.9, 0.1, 0.72, woodMat(true), -3.0, ry, -2.95);
    for (let i = 0; i < 4; i++) breadLoaf(g, -4.35 + i * 0.95, ry + 0.05, -2.95, 0.92, i * 0.24);
  }
  table(g, 0.2, 2.35, 6.8, 1.0, 1.9);
  breadLoaf(g, -2.5, 1.1, 2.5, 1.05, 0.3);
  breadLoaf(g, 2.65, 1.1, 2.3, 0.95, -0.25);
  sack(g, -3.15, 1.35, 1.25, "#8A5A34", 407, 1);
  sack(g, 3.35, 1.5, 0.78, "#4A3220", 409, 0.42);
  hangingLamp(g, -1.9, 7.5, 1.2, ups, 411);
  hangingLamp(g, 2.0, 7.5, 1.2, ups, 413);
  // bendera Italia kecil di dinding
  cyl(g, 0.035, 0.045, 2.2, woodMat(true), -5.15, 4.4, -3.05, 8);
  flagWave(g, -5.1, 5.25, -3.02, 1.35, 0.85, ["#3E7A4A", "#FFFFFF", "#C0392B"], ups, true);
  ups.push(steamColumn(g, 2.65, 1.75, 2.3, 415, 0.36));
  textBoard(g, ["NOMOR 2", "LELUHUR NUTELLA"], "ALBA 1946", 0.15, 6.15, -1.15, 3.9);
  return asset(g, 13, 9, 14, combine(ups));
};
// S05 aksi Giandujot: meja iris, loaf sprite di meja, pisau 3D
// bergerak mengiris, irisan roti, karung hazelnut, papan GIANDUJOT
// 1946 sub NUTELLA 1964.
export const makeEnvAlbaSlice = (): Asset3D => {
  const { g, ups } = interiorBase(501, true);
  windowGlow(g, -3.8, 4.6, -3.22, 2.2, 2.8, ups, 503);
  shelfRow(g, 3.15, 4.55, -3.05, 3.5, 505);
  shelfRow(g, 3.15, 3.4, -3.05, 3.5, 507);
  for (let i = 0; i < 3; i++) breadLoaf(g, -4.3 + i * 1.0, 2.35, -2.95, 0.9, i * 0.3);
  box(g, 3.4, 0.1, 0.72, woodMat(true), -3.3, 2.3, -2.95);
  const topY = table(g, 0, 2.45, 7.0, 1.02, 2.0);
  // papan iris plus irisan roti bertumpuk
  box(g, 2.5, 0.09, 1.25, woodMat(), -0.35, topY + 0.05, 2.5);
  // peti kayu di atas meja menopang loaf Giandujot sprite
  // (x -0.72, alas loaf y 1.67) supaya label loaf di atas
  // zona subtitle, bukan melayang.
  box(g, 1.75, 0.42, 1.05, woodMat(true), -0.72, 1.39, 2.55);
  box(g, 1.9, 0.09, 1.15, woodMat(), -0.72, 1.625, 2.55);
  box(g, 1.78, 0.09, 0.05, woodMat(), -0.72, 1.28, 3.09);
  box(g, 1.78, 0.09, 0.05, woodMat(), -0.72, 1.5, 3.09);
  for (let i = 0; i < 3; i++) {
    const slice = box(g, 0.62, 0.1, 0.72, plainMat("#EFD9A8", 0.92, 509 + i),
      1.75 + i * 0.16, topY + 0.1 + i * 0.1, 2.65, i * 0.22);
    slice.rotation.z = 0.06 * i;
  }
  breadLoaf(g, -2.7, topY + 0.02, 2.35, 1.0, 0.35);
  sack(g, 3.25, 1.45, 1.18, "#8A5A34", 511, 1);
  sack(g, -3.45, 1.6, 0.72, "#4A3220", 513, 0.4);
  hangingLamp(g, 0, 7.5, 1.5, ups, 515);
  hangingLamp(g, -3.0, 7.5, 0.9, ups, 517);
  // pisau mengiris naik turun di atas papan
  const knife = new THREE.Group(); knife.position.set(-0.02, 2.78, 2.62); g.add(knife);
  const blade = box(knife, 0.95, 0.2, 0.045, metalMat("#C9CED4", 519), -0.28, 0, 0);
  blade.rotation.z = -0.1;
  const grip = cyl(knife, 0.07, 0.08, 0.62, woodMat(true), 0.52, 0.04, 0, 10);
  grip.rotation.z = Math.PI / 2 - 0.1;
  ups.push((t) => {
    const k = Math.abs(Math.sin(t * 2.6));
    knife.position.y = 2.62 + k * 0.32;
    knife.position.x = -0.02 + Math.sin(t * 2.6) * 0.07;
    knife.rotation.z = -0.08 + Math.sin(t * 2.6) * 0.07;
  });
  ups.push(steamColumn(g, -2.7, topY + 0.72, 2.35, 521, 0.38));
  textBoard(g, ["GIANDUJOT", "1946"], "NUTELLA 1964", 0.1, 6.15, -1.15, 3.9);
  return asset(g, 13, 9, 14, combine(ups));
};
// S06 nomor 1 Fanta: pabrik bata Jerman 1940, gerbang tertutup,
// peti sirup berhenti di gerbang, botol kosong menunggu, cerobong
// berasap, papan NOMOR 1 FANTA.
export const makeEnvFactoryGate = (): Asset3D => {
  const { g, ups } = outdoorBase(601, "grey", true);
  hillsBackdrop(g, 603);
  // gedung pabrik bata
  const factory = new THREE.Group(); factory.position.set(-0.6, 0, -4.6); g.add(factory);
  box(factory, 9.6, 4.6, 1.4, brickMat(605), 0, 2.3, 0);
  const roof = box(factory, 10.0, 0.5, 1.9, plainMat("#4A4038", 0.95, 607), 0, 4.85, 0);
  roof.rotation.z = 0.02;
  for (let i = 0; i < 6; i++) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.5),
      new THREE.MeshBasicMaterial({ color: i % 2 ? "#FFE9B8" : "#9AB4BC", fog: false }));
    win.position.set(-3.9 + i * 1.56, 2.9, 0.72); factory.add(win);
    box(factory, 1.0, 0.14, 0.1, woodMat(true), -3.9 + i * 1.56, 3.72, 0.74);
    box(factory, 1.0, 0.14, 0.1, woodMat(true), -3.9 + i * 1.56, 2.08, 0.74);
  }
  box(factory, 1.7, 2.6, 0.16, metalMat("#33383F", 609), 0.4, 1.3, 0.74);
  // cerobong bata berasap
  cyl(factory, 0.52, 0.72, 4.6, brickMat(611), -3.9, 6.4, -0.2, 16);
  cyl(factory, 0.6, 0.6, 0.4, plainMat("#3A3230", 0.9, 613), -3.9, 8.8, -0.2, 16);
  ups.push(steamColumn(g, -4.5, 9.1, -4.8, 615, 1.15, true));
  cyl(factory, 0.4, 0.55, 3.4, brickMat(617), 3.6, 5.9, -0.2, 14);
  ups.push(steamColumn(g, 3.0, 7.8, -4.8, 619, 0.85, true));
  // gerbang: dua tiang bata, palang merah putih tertutup
  for (const gx of [-2.5, 2.5]) {
    box(g, 0.62, 2.5, 0.62, brickMat(621), gx, 1.25, 0.35);
    sph(g, 0.34, plainMat("#8A7A68", 0.9, 623), gx, 2.68, 0.35, 0.8);
    contact(g, gx, 0.35, 0.55, 0.34);
  }
  const barrier = new THREE.Group(); barrier.position.set(-2.5, 1.95, 0.42); g.add(barrier);
  for (let i = 0; i < 6; i++) {
    box(barrier, 0.84, 0.2, 0.09, plainMat(i % 2 ? "#F4ECD6" : "#B83A32", 0.85, 625 + i),
      0.45 + i * 0.84, 0, 0);
  }
  cyl(barrier, 0.3, 0.3, 0.34, metalMat("#33383F", 627), 0, -0.35, 0, 14);
  ups.push((t) => { barrier.rotation.z = Math.sin(t * 0.8) * 0.012; });
  // pagar besi dua sisi
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      cyl(g, 0.04, 0.05, 1.7, metalMat("#2E333B", 629), side * (3.0 + i * 0.72), 0.85, 0.35, 8);
    }
    const rail = cyl(g, 0.035, 0.035, 4.2, metalMat("#2E333B", 631), side * 4.8, 1.55, 0.35, 8);
    rail.rotation.z = Math.PI / 2;
  }
  // peti sirup berhenti di depan gerbang plus papan kecil bertiang
  crate3d(g, -3.35, 0.02, 2.35, 1.05, 0.18);
  crate3d(g, -3.3, 0.78, 2.4, 0.92, -0.1);
  barrelProp(g, -2.25, 2.75, 0.95, 0.02, "#6E3A2E");
  barrelProp(g, -1.55, 2.35, 0.88, 0.02, "#6E3A2E");
  textBoard(g, ["SIRUP"], "COCA-COLA", -2.85, 2.15, 1.55, 1.7, "#3A1410", "#F8F2E2");
  // barisan botol kosong menunggu di kanan
  crate3d(g, 3.3, 0.02, 2.5, 1.0, -0.16);
  for (let i = 0; i < 4; i++) bottle3d(g, 2.85 + i * 0.34, 0.78, 2.45, 0.92);
  for (let i = 0; i < 3; i++) bottle3d(g, 3.0 + i * 0.36, 0.02, 3.35, 1.0);
  bush(g, -4.6, 3.2, 0.9, 633);
  bush(g, 4.65, 3.25, 0.85, 635);
  textBoard(g, ["NOMOR 1", "FANTA"], "JERMAN 1940", 0.3, 6.2, -1.2, 3.8);
  return asset(g, 13, 9, 14, combine(ups));
};
// S07 aksi Fanta: interior pabrik, tangki besar berpipa, conveyor
// botol berjalan, bit gula, wadah whey, ampas apel, papan SISA BAHAN.
export const makeEnvFactoryTank = (): Asset3D => {
  const { g, ups } = interiorBase(701, false);
  windowGlow(g, 3.9, 5.0, -3.22, 2.4, 2.2, ups, 703);
  windowGlow(g, -4.0, 5.0, -3.22, 2.4, 2.2, ups, 705);
  // tangki baja besar kiri belakang
  const tank = new THREE.Group(); tank.position.set(-2.85, 0, -1.5); g.add(tank);
  cyl(tank, 1.35, 1.35, 3.6, metalMat("#7A8288", 707), 0, 2.15, 0, 24);
  sph(tank, 1.35, metalMat("#8A9298", 709), 0, 3.95, 0, 0.42);
  for (const ry of [0.9, 2.15, 3.4]) {
    const ring = mesh(tank, new THREE.TorusGeometry(1.37, 0.055, 8, 30), metalMat("#4A5058", 711), 0, ry, 0);
    ring.rotation.x = Math.PI / 2;
  }
  for (const sx of [-0.95, 0.95]) box(tank, 0.22, 0.85, 0.22, metalMat("#33383F", 713), sx, 0.42, 0.5);
  const pipe = cyl(tank, 0.17, 0.17, 3.4, metalMat("#5A646C", 715), 1.85, 3.6, 0, 14);
  pipe.rotation.z = Math.PI / 2;
  cyl(tank, 0.17, 0.17, 1.5, metalMat("#5A646C", 717), 3.5, 2.9, 0, 14);
  // roda katup berputar
  const valve = new THREE.Group(); valve.position.set(1.42, 1.7, 0.35); tank.add(valve);
  const wheel = mesh(valve, new THREE.TorusGeometry(0.34, 0.05, 8, 22), metalMat("#B83A32", 719), 0, 0, 0);
  wheel.rotation.y = Math.PI / 2;
  for (let i = 0; i < 3; i++) {
    const spoke = box(valve, 0.05, 0.64, 0.05, metalMat("#B83A32", 721), 0, 0, 0);
    spoke.rotation.x = i * Math.PI / 3;
  }
  contact(g, -2.85, -1.5, 1.7, 0.34);
  ups.push((t) => { valve.rotation.x = t * 0.9; });
  ups.push(steamColumn(g, -2.85, 4.65, -1.5, 723, 0.66));
  // conveyor botol berjalan ke kanan
  const beltY = 1.06;
  box(g, 6.4, 0.16, 0.85, metalMat("#33383F", 725), 0.7, beltY, 2.75);
  for (const lx of [-2.2, 0.7, 3.6]) box(g, 0.18, beltY, 0.7, metalMat("#454B54", 727), lx, beltY / 2, 2.75);
  const rollers: THREE.Mesh[] = [];
  for (let i = 0; i < 9; i++) {
    const rol = cyl(g, 0.09, 0.09, 0.8, metalMat("#8A9298", 729), -2.2 + i * 0.72, beltY + 0.1, 2.75, 12);
    rol.rotation.x = Math.PI / 2;
    rollers.push(rol);
  }
  const beltBottles: THREE.Group[] = [];
  for (let i = 0; i < 6; i++) {
    beltBottles.push(bottle3d(g, -2.4 + i * 1.05, beltY + 0.18, 2.75, 0.94, i > 2));
  }
  ups.push((t) => {
    rollers.forEach((rol) => { rol.rotation.y = t * 4.2; });
    beltBottles.forEach((b, i) => {
      const k = frac(t * 0.085 + i / 6);
      b.position.x = -2.6 + k * 6.6;
      b.position.y = beltY + 0.18 + Math.abs(Math.sin(t * 9 + i * 2)) * 0.012;
    });
  });
  // bahan: peti bit gula, churn whey, peti ampas apel
  crate3d(g, 3.55, 0.02, 0.9, 1.02, -0.15);
  const r = rng(731);
  for (let i = 0; i < 9; i++) {
    const beet = sph(g, 0.17, plainMat("#7A4A52", 0.9, 733 + i),
      3.25 + (r() - 0.5) * 0.7, 0.82 + r() * 0.16, 0.9 + (r() - 0.5) * 0.45, 1.15);
    cone(g, 0.09, 0.3, leafMat(735 + i, 0x4E7A3A), beet.position.x, beet.position.y + 0.26, beet.position.z, 8);
  }
  const churn = cyl(g, 0.34, 0.42, 1.05, metalMat("#B9BEC4", 737), 2.35, 0.53, 1.35, 18);
  churn.castShadow = true;
  cone(g, 0.36, 0.34, metalMat("#9AA0A6", 739), 2.35, 1.22, 1.35, 18);
  contact(g, 2.35, 1.35, 0.58, 0.34);
  crate3d(g, -3.6, 0.02, 1.15, 1.0, 0.2);
  for (let i = 0; i < 10; i++) {
    sph(g, 0.14, plainMat(i % 2 ? "#C0392B" : "#9AB84E", 0.8, 741 + i),
      -3.6 + (r() - 0.5) * 0.75, 0.8 + r() * 0.18, 1.15 + (r() - 0.5) * 0.45, 0.92);
  }
  hangingLamp(g, -1.6, 7.5, 1.3, ups, 743, "#FFE9B8");
  hangingLamp(g, 2.2, 7.5, 1.3, ups, 745, "#FFE9B8");
  textBoard(g, ["SISA BAHAN"], "BIT GULA, WHEY, APEL", 0.45, 6.2, -1.2, 3.9);
  return asset(g, 13, 9, 14, combine(ups));
};
// S08 penutup: meja dapur masa kini, tiga produk sejajar sprite,
// papan YANG PALING MENGEJUTKAN, lampu hangat, uap cangkir.
export const makeEnvFinale = (): Asset3D => {
  const { g, ups } = interiorBase(801, true);
  windowGlow(g, 0, 4.9, -3.22, 3.0, 2.6, ups, 803);
  shelfRow(g, -3.9, 3.6, -3.05, 2.9, 805);
  shelfRow(g, 3.9, 3.6, -3.05, 2.9, 807);
  shelfRow(g, -3.9, 4.85, -3.05, 2.9, 809);
  shelfRow(g, 3.9, 4.85, -3.05, 2.9, 811);
  table(g, 0, 2.5, 7.8, 1.0, 2.15);
  // rak display di atas meja menopang tiga produk sprite
  // (alas y 1.84, z 2.55) supaya label produk terbaca di
  // atas kepala tiga cast di depan meja.
  box(g, 5.2, 0.12, 1.0, woodMat(), 0, 1.78, 2.55);
  for (const sx of [-1.9, 0, 1.9]) {
    box(g, 0.18, 0.62, 0.85, woodMat(true), sx, 1.41, 2.55);
  }
  const cloth = box(g, 6.2, 0.05, 1.8, plainMat("#3E6E8A", 0.95, 813), 0, 1.1, 2.5);
  cloth.castShadow = false;
  for (let i = 0; i < 8; i++) {
    box(g, 0.1, 0.055, 1.8, plainMat("#F4ECD6", 0.95, 814), -2.8 + i * 0.8, 1.105, 2.5).castShadow = false;
  }
  hangingLamp(g, -2.5, 7.5, 1.4, ups, 815);
  hangingLamp(g, 0, 7.5, 1.7, ups, 817);
  hangingLamp(g, 2.5, 7.5, 1.4, ups, 819);
  cyl(g, 0.2, 0.15, 0.3, plainMat("#B84A42", 0.7, 821), -3.15, 1.28, 3.15, 16);
  ups.push(steamColumn(g, -3.15, 1.5, 3.15, 823, 0.34));
  breadLoaf(g, 3.2, 1.12, 3.05, 0.92, -0.3);
  crate3d(g, -3.7, 0.02, 3.4, 0.9, 0.2);
  canStack(g, 3.8, 3.45, 2, 0.9);
  textBoard(g, ["YANG PALING", "MENGEJUTKAN?"], undefined, 0, 6.35, -1.2, 3.9);
  return asset(g, 13, 9, 14, combine(ups));
};
