// assetlib3d.ts - Hewan Perang gaya lama INFOIN AJA 1080x1920.
// Tes 3 paling video 1: Reckless kuda Korea, Wojtek beruang Monte
// Cassino, Simon kucing HMS Amethyst. Geometri three.js dari kode
// saja, tanpa GLB, tanpa gambar AI. Realism otomatis: presetMaterial
// noise dirt roughness semua material padat, tekstur canvas
// prosedural, contact shadow. Papan teks selalu bertiang sampai
// lantai atau dek, tidak terbang. Min 3 gerakan per shot: awan,
// burung, asap cerobong, bendera, ombak sungai, debu, meriam.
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
const riverTex = (dark = false) => ctex("hpRiver" + dark, 512, 512, (g, r) => {
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, dark ? "#2A4A52" : "#3E7A7E");
  grad.addColorStop(1, dark ? "#18303A" : "#26565E");
  g.fillStyle = grad; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 240; i++) {
    g.strokeStyle = `rgba(220,244,240,${0.08 + r() * 0.26})`;
    g.lineWidth = 1.5 + r() * 2.5;
    const x = r() * 512, y = r() * 512, len = 16 + r() * 52;
    g.beginPath(); g.moveTo(x, y);
    g.quadraticCurveTo(x + len / 2, y - 4 - r() * 5, x + len, y); g.stroke();
  }
  noiseOver(g, r, 512, 512, 240);
});
const dirtTex = (dry = false) => ctex("hpDirt" + dry, 384, 384, (g, r) => {
  g.fillStyle = dry ? "#A8906A" : "#7A6A4E"; g.fillRect(0, 0, 384, 384);
  noiseOver(g, r, 384, 384, 850);
  for (let i = 0; i < 420; i++) {
    g.fillStyle = `rgba(${70 + r() * 60},${56 + r() * 44},34,${0.2 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 384, r() * 384, 1.5 + r() * 3.4, 1 + r() * 2, 0, 0, Math.PI * 2); g.fill();
  }
});
const woodTex = (dark = false) => ctex("hpWood" + dark, 384, 256, (g, r) => {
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
const rockTex = () => ctex("hpRock", 384, 384, (g, r) => {
  g.fillStyle = "#6A5E50"; g.fillRect(0, 0, 384, 384);
  for (let i = 0; i < 140; i++) {
    const x = r() * 384, y = r() * 384, s = 12 + r() * 44;
    g.fillStyle = r() < 0.5 ? `rgba(38,32,26,${0.2 + r() * 0.3})` : `rgba(164,148,124,${0.16 + r() * 0.26})`;
    g.beginPath();
    g.moveTo(x, y); g.lineTo(x + s, y + s * 0.3); g.lineTo(x + s * 0.4, y + s);
    g.closePath(); g.fill();
  }
  noiseOver(g, r, 384, 384, 500);
});
const boardTex = (key: string, lines: string[], bg: string, fg: string, sub?: string) =>
  ctex(key, 1024, 384, (g, r) => {
    g.fillStyle = bg; g.fillRect(0, 0, 1024, 384);
    noiseOver(g, r, 1024, 384, 220);
    g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(22, 22, 980, 340);
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
    lines.forEach((line, i) => {
      const size = line.length > 14 ? 82 : line.length > 11 ? 100
        : line.length > 8 ? 124 : sub ? 150 : 180;
      g.font = `800 ${size}px Poppins, sans-serif`;
      g.fillText(line, 512, sub ? 104 + i * 106 : 192 + (i - (lines.length - 1) / 2) * 150);
    });
    if (sub) { g.font = "800 54px Poppins, sans-serif"; g.fillText(sub, 512, 318); }
  });
const skyTex = (top: string, mid: string, bot: string) =>
  ctex("hpSky" + top + mid + bot, 64, 512, (g) => {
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
const riverMat = (dark = false) => cached(`river${dark}`, () => {
  const tex = riverTex(dark).clone(); tex.needsUpdate = true; tex.repeat.set(6, 6);
  return new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.5, roughness: 0.42, metalness: 0.08 });
});
const dirtMat = (dry = false) => cached(`dirt${dry}`, () => {
  const tex = dirtTex(dry).clone(); tex.needsUpdate = true; tex.repeat.set(7, 7);
  return new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.4, roughness: 0.97 });
});
const woodMat = (dark = false) => cached(`wood${dark}`, () => {
  const tex = woodTex(dark).clone(); tex.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.35, roughness: 0.84 });
});
const rockMat = (seed: number, color = 0x75685A) => cached(`rock${seed}${color}`, () => {
  const tex = rockTex().clone(); tex.needsUpdate = true; tex.repeat.set(3, 3);
  const m = presetMaterial("concrete", { color, seed, repeat: [3, 3], dirt: 0.62, roughness: 0.97, noiseScale: 9 });
  m.bumpMap = tex; m.bumpScale = 0.9;
  return m;
});
const leafMat = (seed: number, color = 0x4E6E38) => cached(`leaf${seed}${color}`, () =>
  presetMaterial("foliage", { color, seed, repeat: [2, 2], dirt: 0.3, variation: 0.85 }));
const plainMat = (color: string, rough = 0.9, seed = 5) => cached(`plain${color}${rough}${seed}`, () =>
  presetMaterial("wall", { color: new THREE.Color(color).getHex(), seed, roughness: rough, dirt: 0.36, repeat: [2, 2] }));
const metalMat = (color = "#3A3E46", seed = 9) => cached(`metal${color}${seed}`, () =>
  presetMaterial("paintedMetal", { color: new THREE.Color(color).getHex(), seed, roughness: 0.46, dirt: 0.3, repeat: [1, 1] }));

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
function birds(g: THREE.Group, seed: number, flee = false): Updater {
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
      const speed = flee ? 0.05 : 0.022;
      const x = -9 + frac(t * speed + b.ph * 0.13) * 18;
      b.grp.position.set(x, b.y + Math.sin(t * 1.6 + b.ph) * 0.22, -8 - i * 0.7);
      b.grp.children.forEach((w, wi) => {
        (w as THREE.Mesh).rotation.z = (wi ? 1 : -1) * (0.25 + Math.abs(Math.sin(t * (flee ? 11 : 7) + b.ph)) * 0.55);
      });
    });
  };
}
function dustMotes(g: THREE.Group, count: number, seed: number, ash = false): Updater {
  const r = rng(seed);
  const mat = new THREE.MeshBasicMaterial({ color: ash ? "#8A8078" : "#F2E3BC", transparent: true, opacity: 0.5 });
  const pts: Array<{ m: THREE.Mesh; x: number; y: number; z: number; ph: number }> = [];
  for (let i = 0; i < count; i++) {
    const mm = new THREE.Mesh(new THREE.SphereGeometry(ash ? 0.05 : 0.035, 6, 5), mat);
    const x = (r() - 0.5) * 9, y = 0.4 + r() * 5.2, z = -2 + r() * 6;
    mm.position.set(x, y, z); g.add(mm);
    pts.push({ m: mm, x, y, z, ph: r() * 6.28 });
  }
  return (t) => {
    for (const p of pts) {
      const fall = ash ? -frac(t * 0.05 + p.ph) * 2.2 : Math.sin(t * 0.55 + p.ph * 2) * 0.28;
      p.m.position.set(p.x + Math.sin(t * 0.4 + p.ph) * 0.4, p.y + fall, p.z);
    }
  };
}
// Asap naik dari cerobong atau reruntuhan, membesar lalu hilang.
function smokeColumn(g: THREE.Group, x: number, y: number, z: number,
  seed: number, scale = 1, dark = false): Updater {
  const mat = new THREE.MeshBasicMaterial({
    color: dark ? "#4A4440" : "#CFC8BC", transparent: true, opacity: 0.5, fog: false,
  });
  const puffs: Array<{ m: THREE.Mesh; ph: number }> = [];
  const r = rng(seed);
  for (let i = 0; i < 7; i++) {
    const mm = new THREE.Mesh(new THREE.SphereGeometry(0.42 * scale, 12, 10), mat.clone());
    mm.position.set(x, y, z);
    g.add(mm);
    puffs.push({ m: mm, ph: i / 7 + r() * 0.05 });
  }
  return (t) => {
    for (const p of puffs) {
      const k = frac(t * 0.16 + p.ph);
      p.m.position.set(x + k * 1.15 * scale + Math.sin(t * 0.8 + p.ph * 9) * 0.12,
        y + k * 3.1 * scale, z);
      const s = (0.55 + k * 1.7) * scale;
      p.m.scale.set(s, s * 0.78, s);
      (p.m.material as THREE.MeshBasicMaterial).opacity = 0.52 * (1 - k) * Math.min(1, k * 6);
    }
  };
}
// Ombak buih sungai jalan menuju kamera.
function foamWaves(g: THREE.Group, seed: number, zFrom = -7, zTo = 1): Updater {
  const mat = new THREE.MeshBasicMaterial({ color: "#EAF6F4", transparent: true, opacity: 0.5 });
  const strips: Array<{ m: THREE.Mesh; ph: number; x: number }> = [];
  const r = rng(seed);
  for (let i = 0; i < 14; i++) {
    const w = 1.2 + r() * 2.6;
    const mm = new THREE.Mesh(new THREE.BoxGeometry(w, 0.045, 0.16), mat);
    mm.position.set((r() - 0.5) * 12, 0.05, zFrom + r() * (zTo - zFrom));
    g.add(mm);
    strips.push({ m: mm, ph: r(), x: mm.position.x });
  }
  return (t) => {
    for (const s of strips) {
      const k = frac(t * 0.055 + s.ph);
      s.m.position.z = zFrom + k * (zTo - zFrom);
      s.m.position.x = s.x + Math.sin(t * 0.7 + s.ph * 9) * 0.3;
      s.m.scale.x = 0.7 + k * 0.9;
    }
  };
}
function flagWave(g: THREE.Group, x: number, y: number, z: number, w: number, h: number,
  cols: string[], ups: Updater[], cross = false) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); g.add(grp);
  const stripes: THREE.Mesh[] = [];
  cols.forEach((col, i) => {
    const geo = new THREE.PlaneGeometry(w, h / cols.length, 12, 2);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      color: col, side: THREE.DoubleSide, roughness: 0.9, emissive: col, emissiveIntensity: 0.16,
    }));
    m.position.set(w / 2, h / 2 - (i + 0.5) * h / cols.length, 0);
    m.castShadow = true;
    grp.add(m); stripes.push(m);
  });
  if (cross) {
    const cm = new THREE.MeshStandardMaterial({ color: "#B82A2A", side: THREE.DoubleSide, roughness: 0.9, emissive: "#B82A2A", emissiveIntensity: 0.16 });
    const v = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.2, h, 4, 4), cm);
    v.position.set(w / 2, 0, 0.015); grp.add(v); stripes.push(v);
    const hz = new THREE.Mesh(new THREE.PlaneGeometry(w, h * 0.2, 12, 2), cm);
    hz.position.set(w / 2, 0, 0.02); grp.add(hz); stripes.push(hz);
  }
  const bases = stripes.map((m) => m.geometry.attributes.position.array.slice());
  ups.push((t) => {
    stripes.forEach((m, si) => {
      const pos = m.geometry.attributes.position;
      const base = bases[si];
      for (let i = 0; i < pos.count; i++) {
        const bx = base[i * 3];
        const k = clamp01((bx + w / 2) / w);
        pos.setZ(i, Math.sin(t * 5.2 + bx * 4.5 + si) * 0.11 * k);
      }
      pos.needsUpdate = true;
    });
  });
  return grp;
}

// ---------------------------------------------------------------- props 3D
function textBoard(g: THREE.Group, lines: string[], sub: string | undefined,
  x: number, y: number, z: number, w = 3.5, bg = "#2E1C10", fg = "#F5D98A") {
  const h = w * 384 / 1024;
  const tex = boardTex("hpBoard" + lines.join("|") + (sub ?? ""), lines, bg, fg, sub);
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
function barrelProp(g: THREE.Group, x: number, z: number, s = 1, y = 0) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); g.add(grp);
  const b = cyl(grp, 0.34, 0.38, 0.92, metalMat("#4E5A4A"), 0, 0.46 * s, 0, 16);
  b.scale.setScalar(s);
  for (const yy of [0.18, 0.5, 0.82]) {
    const ring = mesh(grp, new THREE.TorusGeometry(0.37 * s, 0.035 * s, 8, 22), metalMat("#2E2E36"), 0, yy * s, 0);
    ring.rotation.x = Math.PI / 2;
  }
  contact(g, x, z, 0.55 * s, 0.34, y + 0.02);
  return grp;
}
// Karung pasir bertumpuk, dinding parit atau bunker.
function sandbagWall(g: THREE.Group, x: number, z: number, len: number,
  rows: number, seed: number, ry = 0, y0 = 0) {
  const grp = new THREE.Group(); grp.position.set(x, y0, z); grp.rotation.y = ry; g.add(grp);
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
  contact(g, x, z, len * 0.42, 0.3, y0 + 0.02);
  return grp;
}
function rubble(g: THREE.Group, x: number, z: number, s: number, seed: number, y = 0) {
  const r = rng(seed);
  for (let i = 0; i < 9; i++) {
    const rock = sph(g, s * (0.16 + r() * 0.22), rockMat(seed + i, 0x7A6E5E),
      x + (r() - 0.5) * s * 1.7, y + s * 0.1 + r() * s * 0.16, z + (r() - 0.5) * s * 0.8, 0.72);
    rock.rotation.set(r() * 0.6, r() * 3, r() * 0.6);
  }
  contact(g, x, z, s * 0.95, 0.3, y + 0.02);
}
function bush(g: THREE.Group, x: number, z: number, s: number, seed: number, y = 0) {
  const r = rng(seed);
  for (let i = 0; i < 5; i++) {
    sph(g, s * (0.42 + r() * 0.3), leafMat(seed + i, i % 2 ? 0x527E3A : 0x40682E),
      x + (r() - 0.5) * s * 1.1, y + s * (0.3 + r() * 0.28), z + (r() - 0.5) * s * 0.6, 0.78);
  }
  contact(g, x, z, s * 0.85, 0.28, y + 0.02);
}
function pineTree(g: THREE.Group, x: number, z: number, h: number, seed: number,
  ups: Updater[], y = 0, broken = false) {
  const trunk = cyl(g, 0.09, 0.16, h * 0.5, plainMat("#5E4630", 0.95, seed), x, y + h * 0.25, z, 9);
  if (broken) trunk.rotation.z = 0.16;
  const top = new THREE.Group(); top.position.set(x, y + h * 0.42, z); g.add(top);
  if (!broken) {
    for (let i = 0; i < 3; i++) {
      cone(top, h * (0.3 - i * 0.07), h * 0.42, leafMat(seed + i, 0x3E5E34),
        0, h * (0.18 + i * 0.2), 0, 12);
    }
  } else {
    cone(top, h * 0.2, h * 0.3, leafMat(seed, 0x4E5E3A), 0.1, h * 0.12, 0, 10);
  }
  contact(g, x, z, h * 0.24, 0.3, y + 0.02);
  ups.push((t) => { top.rotation.z = Math.sin(t * 0.8 + seed) * 0.03; });
  return top;
}
// Meriam artileri: laras, roda, perisai, peluru bertumpuk.
function artillery(g: THREE.Group, x: number, z: number, ry: number,
  ups: Updater[], y = 0) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = ry; g.add(grp);
  for (const sx of [-0.52, 0.52]) {
    const wheel = mesh(grp, new THREE.TorusGeometry(0.5, 0.1, 10, 24), metalMat("#33383F"), sx, 0.52, 0);
    wheel.rotation.y = Math.PI / 2;
    for (let i = 0; i < 4; i++) {
      const spoke = box(grp, 0.07, 0.92, 0.07, metalMat("#454B54"), sx, 0.52, 0);
      spoke.rotation.x = i * Math.PI / 4;
    }
  }
  const shield = box(grp, 1.5, 1.05, 0.1, metalMat("#4E5A4A"), 0, 0.95, 0.28);
  shield.rotation.x = -0.12;
  const barrelGrp = new THREE.Group(); barrelGrp.position.set(0, 1.08, 0.1); grp.add(barrelGrp);
  const tube = cyl(barrelGrp, 0.11, 0.16, 2.1, metalMat("#2E333B"), 0, 0, 0.75, 14);
  tube.rotation.x = Math.PI / 2 - 0.22;
  cyl(barrelGrp, 0.17, 0.17, 0.34, metalMat("#24282F"), 0, 0.22, 1.72, 12).rotation.x = Math.PI / 2 - 0.22;
  box(grp, 0.34, 0.3, 1.5, metalMat("#3E463E"), 0, 0.42, -0.85);
  for (const sx of [-0.3, 0.3]) {
    const leg = box(grp, 0.14, 0.14, 1.7, metalMat("#3E463E"), sx, 0.22, -1.15);
    leg.rotation.y = sx * 0.5;
  }
  // peluru artileri bertumpuk di samping
  for (const [sx, sy] of [[0.95, 0.16], [1.3, 0.16], [1.12, 0.46]] as Array<[number, number]>) {
    const shell = cyl(grp, 0.13, 0.15, 0.62, metalMat("#6E5A2E"), sx, sy + 0.2, -0.4, 12);
    shell.rotation.z = Math.PI / 2;
    cone(grp, 0.13, 0.3, metalMat("#8A6E38"), sx + 0.44, sy + 0.2, -0.4, 12).rotation.z = -Math.PI / 2;
  }
  contact(g, x, z, 1.25, 0.36, y + 0.02);
  // recoil dan kilatan asap berkala dari mulut laras
  const flash = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10),
    new THREE.MeshBasicMaterial({ color: "#FFC46A", transparent: true, opacity: 0, fog: false }));
  flash.position.set(0, 1.42, 2.05); grp.add(flash);
  ups.push((t) => {
    const k = frac(t * 0.22 + 0.35);
    const kick = k < 0.1 ? Math.sin(k / 0.1 * Math.PI) : 0;
    barrelGrp.position.z = 0.1 - kick * 0.22;
    grp.position.x = x - Math.sin(ry) * kick * 0.06;
    flash.scale.setScalar(0.6 + kick * 1.5);
    (flash.material as THREE.MeshBasicMaterial).opacity = kick * 0.85;
  });
  return grp;
}

// ---------------------------------------------------------------- bases
function groundBase(seed: number, sky: SkyKind, dry = false): { g: THREE.Group; ups: Updater[] } {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  skyDome(g, sky);
  ups.push(cloudPuffs(g, seed, sky === "grey" || sky === "dusk"));
  ups.push(birds(g, seed, sky === "grey"));
  const ground = mesh(g, new THREE.CircleGeometry(26, 36), dirtMat(dry), 0, 0, -3);
  ground.rotation.x = -Math.PI / 2; ground.castShadow = false;
  return { g, ups };
}
function riverBase(seed: number, sky: SkyKind, dark = false): { g: THREE.Group; ups: Updater[] } {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  skyDome(g, sky);
  ups.push(cloudPuffs(g, seed, sky === "dusk"));
  ups.push(birds(g, seed, true));
  const river = mesh(g, new THREE.CircleGeometry(30, 36), riverMat(dark), 0, -0.35, -6);
  river.rotation.x = -Math.PI / 2; river.castShadow = false;
  ups.push(foamWaves(g, seed + 5));
  return { g, ups };
}
// Dek kapal foreground tempat cast berdiri, rel dan tiang bendera.
function deckForeground(g: THREE.Group, ups: Updater[]) {
  const deck = box(g, 13, 0.24, 5.2, metalMat("#5A6068"), 0, -0.12, 3.1);
  deck.castShadow = false;
  for (let i = 0; i < 9; i++) {
    box(g, 0.08, 0.03, 5.0, metalMat("#454B54"), -4.8 + i * 1.2, 0.015, 3.1);
  }
  // rel dek belakang cast, sungai terlihat di atasnya
  for (let i = 0; i < 11; i++) {
    cyl(g, 0.035, 0.035, 1.0, metalMat("#33383F"), -5 + i, 0.5, 0.62, 8);
  }
  const rail = cyl(g, 0.045, 0.045, 10.4, metalMat("#33383F"), 0, 1.02, 0.62, 8);
  rail.rotation.z = Math.PI / 2;
  const rail2 = cyl(g, 0.03, 0.03, 10.4, metalMat("#33383F"), 0, 0.55, 0.62, 8);
  rail2.rotation.z = Math.PI / 2;
  crate3d(g, -2.85, 0.02, 3.3, 0.95, 0.2);
  barrelProp(g, 2.95, 3.2, 0.95, 0.02);
  barrelProp(g, 3.6, 2.7, 0.85, 0.02);
  ups.push((t) => { deck.position.y = -0.12 + Math.sin(t * 0.7) * 0.014; });
}
// Kapal perang sungai: lambung, anjungan, cerobong berasap, turret.
function warship(g: THREE.Group, x: number, z: number, s: number,
  ups: Updater[], seed: number) {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.scale.setScalar(s); g.add(grp);
  const hullMat = metalMat("#4A525E", seed);
  box(grp, 9.5, 1.5, 2.1, hullMat, 0, 0.45, 0);
  const bow = cone(grp, 1.1, 2.6, hullMat, 5.6, 0.55, 0, 4);
  bow.rotation.z = -Math.PI / 2; bow.scale.z = 0.95;
  box(grp, 9.6, 0.28, 2.25, metalMat("#33383F", seed + 1), 0, 1.3, 0);
  box(grp, 9.55, 0.3, 2.14, plainMat("#7A2E2E", 0.8, seed + 2), 0, -0.18, 0);
  for (let i = 0; i < 9; i++) {
    const port = new THREE.Mesh(new THREE.CircleGeometry(0.14, 12),
      new THREE.MeshBasicMaterial({ color: "#FFD98A", fog: false }));
    port.position.set(-4 + i, 0.62, 1.06); grp.add(port);
  }
  // anjungan bertingkat dan jendela
  box(grp, 2.6, 1.15, 1.8, metalMat("#5E6874", seed + 3), -0.6, 2.0, 0);
  box(grp, 2.0, 1.0, 1.6, metalMat("#687482", seed + 4), -0.6, 3.05, 0);
  for (let i = 0; i < 4; i++) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.42),
      new THREE.MeshBasicMaterial({ color: "#BFE0EA", fog: false }));
    win.position.set(-1.35 + i * 0.5, 3.18, 0.82); grp.add(win);
  }
  // cerobong dan asap
  cyl(grp, 0.42, 0.5, 1.9, metalMat("#33383F", seed + 5), -2.5, 3.1, 0, 16);
  cyl(grp, 0.46, 0.46, 0.34, plainMat("#22262C", 0.7, seed + 6), -2.5, 4.05, 0, 16);
  ups.push(smokeColumn(grp, -2.5, 4.25, 0, seed + 7, 0.9, true));
  // tiang utama dan bendera
  cyl(grp, 0.05, 0.09, 4.6, metalMat("#2E333B", seed + 8), 0.9, 4.2, 0, 9);
  const yard = cyl(grp, 0.035, 0.035, 2.2, metalMat("#2E333B", seed + 9), 0.9, 5.9, 0, 8);
  yard.rotation.z = Math.PI / 2;
  flagWave(grp, 0.95, 6.35, 0, 1.5, 0.92, ["#26355E"], ups, true);
  // dua turret meriam
  for (const tx of [3.1, -4.0]) {
    cyl(grp, 0.85, 0.95, 0.62, metalMat("#525C68", seed + 10), tx, 1.72, 0, 16);
    for (const bz of [-0.34, 0.34]) {
      const barrel = cyl(grp, 0.09, 0.12, 2.3, metalMat("#2E333B", seed + 11),
        tx + (tx > 0 ? 1.35 : -1.35), 2.05, bz, 12);
      barrel.rotation.z = (tx > 0 ? -1 : 1) * (Math.PI / 2 - 0.14);
    }
  }
  contact(g, x, z, 5.4 * s, 0.26, -0.3);
  ups.push((t) => {
    grp.position.y = Math.sin(t * 0.6 + seed) * 0.07;
    grp.rotation.z = Math.sin(t * 0.45 + seed) * 0.008;
  });
  return grp;
}
// Bukit berlapis latar, pohon pinus dan kabut asap jauh.
function hillsBackdrop(g: THREE.Group, seed: number, ups: Updater[], dry = false) {
  const cols = dry ? [0x6E7A4E, 0x5E6E42, 0x7A8458] : [0x54684A, 0x465C3E, 0x617552];
  const hill1 = sph(g, 7.5, leafMat(seed, cols[0]), -5.5, -1.6, -9, 0.62);
  hill1.scale.x = 1.25;
  const hill2 = sph(g, 8.5, leafMat(seed + 1, cols[1]), 5.8, -1.9, -10.5, 0.66);
  hill2.scale.x = 1.2;
  const hill3 = sph(g, 6.0, leafMat(seed + 2, cols[2]), 0.4, -2.2, -12, 0.7);
  hill3.scale.x = 1.4;
  pineTree(g, -4.4, -3.4, 2.6, seed + 3, ups);
  pineTree(g, 4.6, -3.8, 3.0, seed + 5, ups);
  pineTree(g, -5.6, -1.8, 2.0, seed + 7, ups, 0, true);
  pineTree(g, 5.8, -1.6, 2.2, seed + 9, ups);
}
// Reruntuhan biara Monte Cassino di bukit: dinding jebol, jendela
// lengkung gelap, menara patah, puing.
function abbeyRuins(g: THREE.Group, x: number, z: number, s: number,
  seed: number, ups: Updater[]) {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.scale.setScalar(s); g.add(grp);
  const hill = sph(grp, 4.6, leafMat(seed, 0x5E6E42), 0, -1.5, -0.8, 0.6);
  hill.scale.x = 1.3;
  const wallMat = rockMat(seed + 1, 0x9A8A76);
  // dinding utama dengan puncak tidak rata
  box(grp, 5.6, 3.1, 0.7, wallMat, 0, 2.55, 0);
  box(grp, 1.5, 1.0, 0.7, wallMat, -2.0, 4.45, 0);
  box(grp, 1.1, 0.62, 0.7, wallMat, 0.7, 4.35, 0);
  const brokenTop = box(grp, 1.3, 0.8, 0.7, wallMat, 2.35, 4.2, 0);
  brokenTop.rotation.z = -0.18;
  // jendela lengkung gelap
  for (const wx of [-1.9, -0.65, 0.65, 1.9]) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 1.7),
      new THREE.MeshBasicMaterial({ color: "#241E18", fog: false }));
    win.position.set(wx, 2.9, 0.37); grp.add(win);
    const arch = new THREE.Mesh(new THREE.CircleGeometry(0.36, 16, 0, Math.PI),
      new THREE.MeshBasicMaterial({ color: "#241E18", fog: false }));
    arch.position.set(wx, 3.75, 0.37); grp.add(arch);
    box(grp, 0.9, 0.16, 0.1, rockMat(seed + 2, 0x7A6E5E), wx, 2.0, 0.38);
  }
  // menara patah kiri
  box(grp, 1.25, 5.0, 1.25, rockMat(seed + 3, 0x8E7E68), -3.6, 3.4, 0.1);
  const towerTop = box(grp, 1.25, 0.7, 1.25, rockMat(seed + 4, 0x8E7E68), -3.45, 6.1, 0.1);
  towerTop.rotation.z = 0.14;
  const towerWin = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.1),
    new THREE.MeshBasicMaterial({ color: "#241E18", fog: false }));
  towerWin.position.set(-3.6, 5.2, 0.74); grp.add(towerWin);
  // sayap kanan runtuh miring
  const wing = box(grp, 2.2, 2.0, 0.65, wallMat, 3.7, 1.9, 0.2);
  wing.rotation.z = -0.1;
  rubble(grp, -1.6, 1.15, 1.5, seed + 5, 0.85);
  rubble(grp, 1.9, 1.2, 1.3, seed + 7, 0.85);
  rubble(grp, 3.9, 1.0, 1.1, seed + 9, 0.8);
  ups.push(smokeColumn(grp, 2.6, 4.6, -0.4, seed + 11, 0.85, true));
  ups.push(smokeColumn(grp, -4.6, 2.2, -1.2, seed + 13, 0.7, false));
  contact(g, x, z, 4.6 * s, 0.28);
  return grp;
}

// ---------------------------------------------------------------- envs
// S01 frame 1: kapal perang sungai senja, papan 3 HEWAN PERANG,
// Simon besar dan pelaut di dek foreground.
export const makeEnvFrame1 = (): Asset3D => {
  const { g, ups } = riverBase(101, "dusk", true);
  warship(g, -0.4, -5.2, 0.92, ups, 103);
  const bankL = sph(g, 5.5, leafMat(107, 0x465C3E), -8.5, -1.8, -8, 0.6);
  bankL.scale.x = 1.2;
  const bankR = sph(g, 5.5, leafMat(109, 0x54684A), 8.5, -1.8, -8.5, 0.6);
  bankR.scale.x = 1.2;
  textBoard(g, ["3 HEWAN", "PERANG"], "BUKAN MASKOT", 0, 6.05, -1.15, 3.7);
  deckForeground(g, ups);
  ups.push(dustMotes(g, 30, 111));
  return asset(g, 13, 9, 14, combine(ups));
};
// S02 nomor 3 Reckless: bukit Korea fajar, parit karung pasir,
// kawat berduri, papan NOMOR 3 RECKLESS 51 KALI.
export const makeEnvKoreaIntro = (): Asset3D => {
  const { g, ups } = groundBase(201, "dawn", true);
  hillsBackdrop(g, 203, ups, true);
  const slope = sph(g, 6.5, dirtMat(true), 0, -3.4, -4.5, 0.72);
  slope.scale.x = 1.35; slope.castShadow = false;
  sandbagWall(g, -2.6, 0.7, 3.4, 3, 207, 0.12);
  sandbagWall(g, 2.7, 0.55, 3.2, 3, 209, -0.1);
  sandbagWall(g, 0, -1.5, 5.2, 2, 211, 0);
  // tiang kawat berduri
  for (const wx of [-3.9, -2.6, 2.7, 4.0]) {
    const post = cyl(g, 0.045, 0.06, 1.5, woodMat(true), wx, 0.75, -0.6, 8);
    post.rotation.z = wx < 0 ? 0.12 : -0.12;
    for (const wy of [0.7, 1.15]) {
      const wire = mesh(g, new THREE.TorusGeometry(0.34, 0.022, 6, 20),
        metalMat("#3A3A42"), wx, wy, -0.6);
      wire.rotation.y = Math.PI / 2.4;
      wire.castShadow = false;
    }
  }
  crate3d(g, -3.1, 0.02, 2.3, 0.95, 0.25);
  crate3d(g, -3.05, 0.72, 2.35, 0.8, -0.15);
  barrelProp(g, 3.3, 2.4, 0.95, 0.02);
  ups.push(smokeColumn(g, 4.2, 1.6, -4.6, 213, 0.95, true));
  ups.push(dustMotes(g, 36, 215));
  textBoard(g, ["NOMOR 3", "RECKLESS"], "51 KALI", 0, 6.05, -1.15, 3.7);
  return asset(g, 13, 9, 14, combine(ups));
};
// S03 aksi Reckless: jalan tanah zigzag naik bukit, bunker karung
// pasir di atas, tumpukan kotak amunisi di bawah, papan 51 KALI.
export const makeEnvKoreaClimb = (): Asset3D => {
  const { g, ups } = groundBase(301, "day", true);
  hillsBackdrop(g, 303, ups, true);
  const slope = sph(g, 7.0, dirtMat(true), 0.4, -3.1, -3.6, 0.78);
  slope.scale.x = 1.3; slope.castShadow = false;
  // jalan zigzag terang menanjak ke kanan atas
  const pathMat = plainMat("#C9B088", 0.97, 307);
  const pathSegs: Array<[number, number, number, number]> = [
    [-2.2, 0.16, 1.9, 0.5], [-0.7, 0.42, 1.15, -0.42], [0.85, 0.72, 0.5, 0.45],
    [2.0, 1.05, -0.25, -0.4],
  ];
  for (const [px, py, pz, rz] of pathSegs) {
    const seg = box(g, 2.6, 0.09, 1.05, pathMat, px, py, pz);
    seg.rotation.z = rz * 0.32;
    seg.rotation.y = rz * 0.5;
    seg.castShadow = false;
  }
  sandbagWall(g, 2.55, -1.15, 3.0, 3, 309, -0.15, 1.12);
  sandbagWall(g, -3.0, 0.9, 2.8, 2, 311, 0.2);
  crate3d(g, -3.2, 0.02, 2.7, 1.0, 0.2);
  crate3d(g, -2.25, 0.02, 2.95, 0.9, -0.2);
  crate3d(g, -2.8, 0.74, 2.8, 0.82, 0.1);
  barrelProp(g, 3.45, 2.6, 0.95, 0.02);
  // bendera garis merah putih di bunker atas
  cyl(g, 0.04, 0.055, 3.0, woodMat(true), 3.7, 2.6, -1.3, 8);
  flagWave(g, 3.74, 3.95, -1.3, 1.35, 0.82,
    ["#B82A2A", "#FFFFFF", "#B82A2A", "#FFFFFF", "#B82A2A"], ups);
  ups.push(smokeColumn(g, -4.4, 1.4, -4.2, 313, 0.9, true));
  ups.push(dustMotes(g, 44, 315));
  textBoard(g, ["51 KALI"], "SEHARI DI KOREA", -0.7, 6.15, -1.2, 3.7);
  return asset(g, 13, 9, 14, combine(ups));
};
// S04 nomor 2 Wojtek: reruntuhan biara Monte Cassino, papan
// NOMOR 2 WOJTEK 45 KG, bendera Polandia putih merah.
export const makeEnvMonteIntro = (): Asset3D => {
  const { g, ups } = groundBase(401, "grey", true);
  hillsBackdrop(g, 403, ups, true);
  abbeyRuins(g, 0.3, -4.6, 1.02, 405, ups);
  sandbagWall(g, -3.1, 0.8, 2.9, 2, 409, 0.15);
  rubble(g, 3.3, 1.1, 1.35, 411);
  rubble(g, -3.7, 2.4, 1.0, 413);
  crate3d(g, 3.0, 0.02, 2.8, 0.95, -0.2);
  barrelProp(g, -3.4, 3.0, 0.9, 0.02);
  cyl(g, 0.04, 0.055, 3.4, woodMat(true), -3.85, 1.7, -0.9, 8);
  flagWave(g, -3.81, 3.15, -0.9, 1.45, 0.9, ["#FFFFFF", "#C8102E"], ups);
  ups.push(dustMotes(g, 40, 415, true));
  textBoard(g, ["NOMOR 2", "WOJTEK"], "45 KG", 0, 6.1, -1.15, 3.7);
  return asset(g, 13, 9, 14, combine(ups));
};
// S05 aksi Wojtek: meriam artileri menembak berkala, reruntuhan
// dekat, tumpukan kotak peluru, papan 45 KG.
export const makeEnvMonteLift = (): Asset3D => {
  const { g, ups } = groundBase(501, "day", true);
  hillsBackdrop(g, 503, ups, true);
  abbeyRuins(g, 2.9, -5.2, 0.86, 505, ups);
  artillery(g, -2.75, 0.35, 0.5, ups);
  sandbagWall(g, -3.2, 1.9, 3.0, 2, 509, 0.18);
  crate3d(g, 3.15, 0.02, 2.2, 1.0, 0.15);
  crate3d(g, 3.2, 0.74, 2.25, 0.88, -0.12);
  crate3d(g, 2.25, 0.02, 2.75, 0.9, 0.3);
  rubble(g, -3.8, 3.0, 1.05, 511);
  cyl(g, 0.04, 0.055, 3.2, woodMat(true), 4.05, 1.6, -0.8, 8);
  flagWave(g, 4.09, 2.95, -0.8, 1.4, 0.86, ["#FFFFFF", "#C8102E"], ups);
  ups.push(smokeColumn(g, -4.5, 1.8, -4.4, 513, 0.95, true));
  ups.push(dustMotes(g, 42, 515));
  textBoard(g, ["45 KG"], "KOTAK PELURU ARTILERI", -0.55, 6.15, -1.2, 3.8);
  return asset(g, 13, 9, 14, combine(ups));
};
// S06 nomor 1 Simon: dek HMS Amethyst di sungai Yangtze, tebing
// hijau dua sisi, papan NOMOR 1 SIMON 101 HARI.
export const makeEnvAmethystIntro = (): Asset3D => {
  const { g, ups } = riverBase(601, "day");
  warship(g, 0.5, -5.6, 0.98, ups, 603);
  const bankL = sph(g, 6.0, leafMat(607, 0x4E7A44), -8.2, -1.6, -7.5, 0.62);
  bankL.scale.x = 1.15;
  const bankR = sph(g, 6.0, leafMat(609, 0x5E8A4E), 8.4, -1.6, -8, 0.62);
  bankR.scale.x = 1.15;
  pineTree(g, -5.2, -2.6, 2.4, 611, ups, -0.3);
  pineTree(g, 5.6, -2.9, 2.7, 613, ups, -0.3);
  textBoard(g, ["NOMOR 1", "SIMON"], "101 HARI", 0, 6.05, -1.15, 3.7);
  deckForeground(g, ups);
  ups.push(dustMotes(g, 26, 615));
  return asset(g, 13, 9, 14, combine(ups));
};
// S07 aksi Simon: dek dengan kotak dan tong tempat tikus sembunyi,
// papan 101 HARI DICKIN MEDAL, asap dan ombak sungai.
export const makeEnvAmethystHunt = (): Asset3D => {
  const { g, ups } = riverBase(701, "dawn");
  warship(g, -1.1, -6.0, 0.9, ups, 703);
  const bankR = sph(g, 6.0, leafMat(707, 0x54684A), 8.4, -1.7, -8, 0.62);
  bankR.scale.x = 1.15;
  const bankL = sph(g, 5.2, leafMat(709, 0x465C3E), -8.4, -1.8, -8.4, 0.6);
  bankL.scale.x = 1.15;
  textBoard(g, ["101 HARI"], "DICKIN MEDAL", 0.45, 6.15, -1.2, 3.8);
  deckForeground(g, ups);
  crate3d(g, 2.55, 0.02, 1.75, 0.9, -0.18);
  crate3d(g, -2.6, 0.74, 3.35, 0.8, 0.3);
  barrelProp(g, -3.55, 2.5, 0.9, 0.02);
  ups.push(dustMotes(g, 30, 711));
  return asset(g, 13, 9, 14, combine(ups));
};
// S08 penutup: lapangan parade senja, tiga bendera, siluet bukit
// dan kapal, papan SIAPA PALING BERANI, tiga hewan sejajar.
export const makeEnvFinale = (): Asset3D => {
  const { g, ups } = groundBase(801, "dusk", true);
  hillsBackdrop(g, 803, ups, true);
  warship(g, 4.9, -7.4, 0.62, ups, 807);
  abbeyRuins(g, -4.7, -6.4, 0.66, 809, ups);
  const carpet = box(g, 7.6, 0.07, 3.4, plainMat("#7A2E3A", 0.95, 811), 0, 0.035, 2.2);
  carpet.castShadow = false;
  box(g, 7.6, 0.075, 0.22, plainMat("#F5D98A", 0.9, 813), 0, 0.04, 3.8).castShadow = false;
  box(g, 7.6, 0.075, 0.22, plainMat("#F5D98A", 0.9, 814), 0, 0.04, 0.6).castShadow = false;
  // tiga tiang bendera: Marinir, Polandia, HMS
  const flagSets: Array<[number, string[], boolean]> = [
    [-3.3, ["#B82A2A", "#FFFFFF", "#B82A2A", "#FFFFFF", "#B82A2A"], false],
    [0, ["#FFFFFF", "#C8102E"], false],
    [3.3, ["#26355E"], true],
  ];
  for (const [fx, cols, cross] of flagSets) {
    cyl(g, 0.045, 0.06, 4.6, woodMat(true), fx, 2.3, -1.35, 9);
    sph(g, 0.11, plainMat("#F5D98A", 0.55, 815), fx, 4.68, -1.35);
    flagWave(g, fx + 0.04, 4.25, -1.35, 1.5, 0.92, cols, ups, cross);
    contact(g, fx, -1.35, 0.3, 0.32);
  }
  sandbagWall(g, -3.6, 1.0, 2.4, 2, 817, 0.2);
  crate3d(g, 3.65, 0.02, 1.2, 0.9, -0.2);
  bush(g, -4.3, 2.8, 0.95, 819);
  bush(g, 4.35, 2.9, 0.9, 821);
  ups.push(dustMotes(g, 48, 823));
  textBoard(g, ["SIAPA PALING", "BERANI?"], undefined, 0, 6.2, -1.2, 3.9);
  return asset(g, 13, 9, 14, combine(ups));
};
