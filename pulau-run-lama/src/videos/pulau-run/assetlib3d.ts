// assetlib3d.ts - Pulau Run gaya lama INFOIN AJA 1080x1920.
// Pulau pala Banda lawan Manhattan, kapal abad 17, gudang VOC,
// New Amsterdam 1664, meja Breda, dua peta status quo. Geometri
// three.js dari kode saja, tanpa GLB, tanpa gambar AI. Realism
// otomatis: presetMaterial noise dirt roughness semua material
// padat, tekstur canvas prosedural, contact shadow. Papan teks
// selalu bertiang sampai lantai atau dermaga, tidak terbang.
// Min 3 gerakan per shot: awan, burung, ombak, layar, bendera,
// daun pala, kincir, lilin, cincin peta, fuli berputar.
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
const seaTex = (dark = false) => ctex("prSea" + dark, 512, 512, (g, r) => {
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, dark ? "#1E4A5E" : "#2E7A96");
  grad.addColorStop(1, dark ? "#12303E" : "#1E5A74");
  g.fillStyle = grad; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { // riak buih pendek
    g.strokeStyle = `rgba(220,244,246,${0.1 + r() * 0.3})`;
    g.lineWidth = 1.5 + r() * 2.5;
    const x = r() * 512, y = r() * 512, len = 14 + r() * 46;
    g.beginPath(); g.moveTo(x, y);
    g.quadraticCurveTo(x + len / 2, y - 4 - r() * 5, x + len, y); g.stroke();
  }
  noiseOver(g, r, 512, 512, 260);
});
const sandTex = (grey = false) => ctex("prSand" + grey, 384, 384, (g, r) => {
  g.fillStyle = grey ? "#9A8E7A" : "#D9BE8A"; g.fillRect(0, 0, 384, 384);
  noiseOver(g, r, 384, 384, 800);
  for (let i = 0; i < 500; i++) {
    g.fillStyle = `rgba(${90 + r() * 60},${70 + r() * 44},40,${0.2 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 384, r() * 384, 1.5 + r() * 3, 1 + r() * 2, 0, 0, Math.PI * 2); g.fill();
  }
});
const woodTex = (dark = false) => ctex("prWood" + dark, 384, 256, (g, r) => {
  g.fillStyle = dark ? "#5E4026" : "#8A6844"; g.fillRect(0, 0, 384, 256);
  for (let i = 0; i < 90; i++) {
    g.strokeStyle = `rgba(${40 + r() * 40},${26 + r() * 26},14,${0.16 + r() * 0.26})`;
    g.lineWidth = 1 + r() * 3;
    const y = r() * 256;
    g.beginPath(); g.moveTo(0, y);
    g.bezierCurveTo(120, y + (r() - 0.5) * 14, 260, y + (r() - 0.5) * 14, 384, y); g.stroke();
  }
  for (let x = 0; x < 384; x += 64) { // sambungan papan dek
    g.fillStyle = "rgba(30,20,10,0.55)"; g.fillRect(x, 0, 4, 256);
  }
});
const rockTex = () => ctex("prRock", 384, 384, (g, r) => {
  g.fillStyle = "#5E5248"; g.fillRect(0, 0, 384, 384);
  for (let i = 0; i < 130; i++) {
    const x = r() * 384, y = r() * 384, s = 12 + r() * 44;
    g.fillStyle = r() < 0.5 ? `rgba(38,32,26,${0.2 + r() * 0.3})` : `rgba(150,134,112,${0.16 + r() * 0.26})`;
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
  ctex("prSky" + top + mid + bot, 64, 512, (g) => {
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
const seaMat = (dark = false) => cached(`sea${dark}`, () => {
  const tex = seaTex(dark).clone(); tex.needsUpdate = true; tex.repeat.set(6, 6);
  return new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.5, roughness: 0.42, metalness: 0.08 });
});
const sandMat = (grey = false) => cached(`sand${grey}`, () => {
  const tex = sandTex(grey).clone(); tex.needsUpdate = true; tex.repeat.set(7, 7);
  return new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.4, roughness: 0.97 });
});
const woodMat = (dark = false) => cached(`wood${dark}`, () => {
  const tex = woodTex(dark).clone(); tex.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.35, roughness: 0.84 });
});
const rockMat = (seed: number, color = 0x6E5E4E) => cached(`rock${seed}${color}`, () => {
  const tex = rockTex().clone(); tex.needsUpdate = true; tex.repeat.set(3, 3);
  const m = presetMaterial("concrete", { color, seed, repeat: [3, 3], dirt: 0.62, roughness: 0.97, noiseScale: 9 });
  m.bumpMap = tex; m.bumpScale = 0.9;
  return m;
});
const leafMat = (seed: number, color = 0x4E7A38) => cached(`leaf${seed}${color}`, () =>
  presetMaterial("foliage", { color, seed, repeat: [2, 2], dirt: 0.22, variation: 0.85 }));
const trunkMat = (seed: number) => cached(`trunk${seed}`, () =>
  presetMaterial("wood", { color: 0x6E4E30, seed, repeat: [1, 3], dirt: 0.5, grimeBottom: true }));
const plainMat = (color: string, rough = 0.9, seed = 5) => cached(`plain${color}${rough}${seed}`, () =>
  presetMaterial("wall", { color: new THREE.Color(color).getHex(), seed, roughness: rough, dirt: 0.34, repeat: [2, 2] }));
const metalMat = (color = "#3A3A42", seed = 9) => cached(`metal${color}${seed}`, () =>
  presetMaterial("paintedMetal", { color: new THREE.Color(color).getHex(), seed, roughness: 0.42, dirt: 0.26, repeat: [1, 1] }));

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
type SkyKind = "day" | "dusk" | "dark" | "grey" | "space";
function skyDome(g: THREE.Group, kind: SkyKind) {
  const cols: Record<SkyKind, [string, string, string]> = {
    day: ["#5E9CC4", "#BCD8D2", "#F2E3BC"],
    dusk: ["#3E4A6E", "#C97A4A", "#F2C98A"],
    dark: ["#1A2030", "#4A3428", "#8A4A2A"],
    grey: ["#4E5A62", "#8A9494", "#B8AE9A"],
    space: ["#060A18", "#0E1830", "#1A2A4A"],
  };
  const m = new THREE.Mesh(new THREE.SphereGeometry(70, 24, 16),
    new THREE.MeshBasicMaterial({ map: skyTex(...cols[kind]), side: THREE.BackSide, fog: false }));
  m.position.y = 6; g.add(m);
  if (kind === "space" || kind === "dark") {
    const r = rng(77);
    const starMat = new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.85, fog: false });
    for (let i = 0; i < 110; i++) {
      const st = new THREE.Mesh(new THREE.CircleGeometry(0.06 + r() * 0.1, 6), starMat);
      st.position.set((r() - 0.5) * 56, 6 + r() * 22, -44 - r() * 8);
      g.add(st);
    }
  } else if (kind !== "grey") {
    const sun = new THREE.Mesh(new THREE.CircleGeometry(3.0, 28),
      new THREE.MeshBasicMaterial({ color: kind === "dusk" ? "#FFD9A0" : "#FFF3C4", transparent: true, opacity: 0.92, fog: false }));
    sun.position.set(kind === "dusk" ? -13 : 14, kind === "dusk" ? 8 : 17, -42); g.add(sun);
  }
  return m;
}
function cloudPuffs(g: THREE.Group, seed: number, dark = false): Updater {
  const r = rng(seed);
  const mat = new THREE.MeshBasicMaterial({
    color: dark ? "#5E554C" : "#FFFFFF", transparent: true, opacity: dark ? 0.72 : 0.95, fog: false,
  });
  const shadeMat = new THREE.MeshBasicMaterial({
    color: dark ? "#453E36" : "#A8C4CE", transparent: true, opacity: dark ? 0.6 : 0.75, fog: false,
  });
  const clouds: Array<{ grp: THREE.Group; x: number; ph: number }> = [];
  for (const [cx, cy, cz, cs] of [[-4.6, 6.4, -10, 1.45], [0.4, 7.0, -11.5, 1.65], [4.9, 6.2, -9.5, 1.3], [-1.4, 5.8, -8.5, 1.05], [3.2, 6.7, -12, 1.2]] as Array<[number, number, number, number]>) {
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
    flock.push({ grp, ph: i * 0.9 + seed, y: 4.55 + (i % 3) * 0.55 });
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
function palm(g: THREE.Group, x: number, z: number, h: number, seed: number, ups?: Updater[], lean = 0) {
  for (let i = 0; i < 5; i++) {
    const seg = cyl(g, 0.11, 0.15, h / 5, trunkMat(seed), x + i * i * 0.03 + lean * i * 0.12, (i + 0.5) * h / 5, z, 9);
    seg.rotation.z = -0.06 * i - lean * 0.22;
  }
  const top = new THREE.Group(); top.position.set(x + 0.62 + lean * 0.6, h, z); g.add(top);
  const r = rng(seed);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 + r() * 0.3;
    const frond = mesh(top, new THREE.BoxGeometry(1.7, 0.06, 0.34), leafMat(seed + i, 0x4E8A3E),
      Math.cos(a) * 0.8, 0.12 - Math.abs(Math.sin(a)) * 0.1, Math.sin(a) * 0.8);
    frond.rotation.y = -a; frond.rotation.z = -0.38;
  }
  sph(top, 0.17, plainMat("#6E4E26", 0.9, seed), 0.12, -0.16, 0.1);
  sph(top, 0.15, plainMat("#6E4E26", 0.9, seed + 1), -0.14, -0.18, -0.08);
  contact(g, x, z, 0.55, 0.3);
  ups?.push((t) => { top.rotation.z = Math.sin(t * 0.8 + seed) * 0.04 + lean * 0.12; });
}
function bush(g: THREE.Group, x: number, z: number, s: number, seed: number, y = 0) {
  const r = rng(seed);
  for (let i = 0; i < 5; i++) {
    sph(g, s * (0.42 + r() * 0.3), leafMat(seed + i, i % 2 ? 0x527E3A : 0x40682E),
      x + (r() - 0.5) * s * 1.1, y + s * (0.3 + r() * 0.28), z + (r() - 0.5) * s * 0.6, 0.78);
  }
  contact(g, x, z, s * 0.85, 0.28, y + 0.02);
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
// Ombak buih jalan menuju kamera di permukaan laut.
function foamWaves(g: THREE.Group, seed: number, zFrom = -6, zTo = 3): Updater {
  const mat = new THREE.MeshBasicMaterial({ color: "#EAF6F4", transparent: true, opacity: 0.55 });
  const strips: Array<{ m: THREE.Mesh; ph: number; x: number }> = [];
  const r = rng(seed);
  for (let i = 0; i < 14; i++) {
    const w = 1.2 + r() * 2.6;
    const mm = new THREE.Mesh(new THREE.BoxGeometry(w, 0.045, 0.16), mat);
    mm.position.set((r() - 0.5) * 11, 0.05, zFrom + r() * (zTo - zFrom));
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
// Cincin gelombang suara menyebar dari titik pusat ke kamera.
function soundRings(g: THREE.Group, cx: number, cy: number, cz: number,
  maxR: number, color = "#FFF3C4", count = 3, flat = false): Updater {
  const rings: THREE.Mesh[] = [];
  for (let i = 0; i < count; i++) {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, fog: false, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 56), mat);
    ring.position.set(cx, cy, cz);
    if (flat) ring.rotation.x = Math.PI / 2;
    g.add(ring);
    rings.push(ring);
  }
  return (t) => {
    rings.forEach((ring, i) => {
      const k = frac(t * 0.24 + i / count);
      const rad = 0.4 + k * maxR;
      ring.scale.set(rad, rad * (flat ? 0.62 : 0.92), 1);
      (ring.material as THREE.MeshBasicMaterial).opacity = 0.85 * (1 - k);
      if (!flat) ring.position.z = cz + k * 2.6;
    });
  };
}

// ---------------------------------------------------------------- props 3D
function textBoard(g: THREE.Group, lines: string[], sub: string | undefined,
  x: number, y: number, z: number, w = 3.3, bg = "#2E1C10", fg = "#F5D98A") {
  const h = w * 384 / 1024;
  const tex = boardTex("prBoard" + lines.join("|") + (sub ?? ""), lines, bg, fg, sub);
  box(g, w + 0.18, h + 0.18, 0.12, woodMat(true), x, y, z - 0.05);
  const mm = mesh(g, new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, emissive: "#FFFFFF", emissiveMap: tex, emissiveIntensity: 0.16 }),
    x, y, z + 0.02);
  mm.castShadow = false;
  for (const sx of [-w / 2 + 0.25, w / 2 - 0.25]) {
    // tiang panjang sampai lantai y=0: papan tidak pernah terbang
    const postH = Math.max(0.4, y - h / 2);
    cyl(g, 0.06, 0.08, postH, woodMat(true), x + sx, postH / 2, z - 0.08, 9);
    contact(g, x + sx, z - 0.08, 0.22, 0.3);
  }
  return mm;
}
function barrelProp(g: THREE.Group, x: number, z: number, s = 1, y = 0, tilt = 0) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.z = tilt; g.add(grp);
  const b = cyl(grp, 0.34, 0.38, 0.92, woodMat(), 0, 0.46 * s, 0, 16);
  b.scale.setScalar(s);
  for (const yy of [0.18, 0.5, 0.82]) {
    const ring = mesh(grp, new THREE.TorusGeometry(0.37 * s, 0.035 * s, 8, 22), metalMat("#2E2E36"), 0, yy * s, 0);
    ring.rotation.x = Math.PI / 2;
  }
  contact(g, x, z, 0.55 * s, 0.34, y + 0.02);
  return grp;
}
function crate(g: THREE.Group, x: number, y: number, z: number, s = 1, ry = 0) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = ry; grp.scale.setScalar(s);
  g.add(grp);
  box(grp, 1.05, 0.72, 0.72, woodMat(), 0, 0.36, 0);
  for (const yy of [0.08, 0.64]) box(grp, 1.12, 0.1, 0.78, woodMat(true), 0, yy, 0);
  for (const sx of [-0.48, 0.48]) box(grp, 0.1, 0.74, 0.78, woodMat(true), sx, 0.36, 0);
  contact(g, x, z, 0.78 * s, 0.32, y + 0.02);
  return grp;
}
function cannon(g: THREE.Group, x: number, z: number, ry: number, y = 0) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = ry; g.add(grp);
  for (const sx of [-0.42, 0.42]) {
    const wheel = mesh(grp, new THREE.TorusGeometry(0.42, 0.09, 10, 22), woodMat(true), sx, 0.44, 0);
    wheel.rotation.y = Math.PI / 2;
    for (let i = 0; i < 4; i++) {
      const spoke = box(grp, 0.06, 0.78, 0.06, woodMat(), sx, 0.44, 0);
      spoke.rotation.x = i * Math.PI / 4;
    }
  }
  const tube = cyl(grp, 0.17, 0.24, 1.7, metalMat("#24242C"), 0, 0.78, 0.25, 16);
  tube.rotation.x = Math.PI / 2 - 0.16;
  sph(grp, 0.2, metalMat("#1E1E24"), 0, 0.66, -0.62);
  box(grp, 0.5, 0.34, 0.9, woodMat(true), 0, 0.42, -0.35);
  sph(grp, 0.21, metalMat("#1E1E24"), 0.62, 0.21, -0.5);
  sph(grp, 0.21, metalMat("#1E1E24"), 0.95, 0.21, -0.28);
  sph(grp, 0.21, metalMat("#1E1E24"), 0.78, 0.55, -0.4);
  contact(g, x, z, 0.95, 0.36, y + 0.02);
  return grp;
}
function house(g: THREE.Group, x: number, z: number, s: number, wall: string,
  roof: string, seed: number, broken = false) {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.scale.setScalar(s); g.add(grp);
  box(grp, 1.9, 1.5, 1.5, plainMat(wall, 0.92, seed), 0, 0.75, 0);
  const roofM = cone(grp, 1.65, 1.0, plainMat(roof, 0.92, seed + 1), 0, 2.0, 0, 4);
  roofM.rotation.y = Math.PI / 4; roofM.scale.z = 0.78;
  if (broken) { roofM.rotation.z = 0.22; roofM.position.x = 0.35; }
  box(grp, 0.5, 0.95, 0.08, woodMat(true), -0.4, 0.48, 0.78);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.5),
    new THREE.MeshBasicMaterial({ color: broken ? "#2E3440" : "#FFC46A", fog: false }));
  win.position.set(0.48, 0.92, 0.77); grp.add(win);
  box(grp, 0.56, 0.62, 0.06, woodMat(true), 0.48, 0.92, 0.74);
  contact(g, x, z, 1.35 * s, 0.32);
  return grp;
}

// ---------------------------------------------------------------- bases
function seaBase(seed: number, sky: SkyKind, dark = false): { g: THREE.Group; ups: Updater[] } {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  skyDome(g, sky);
  ups.push(cloudPuffs(g, seed, sky === "dark" || sky === "grey"));
  if (sky !== "dark" && sky !== "space") ups.push(birds(g, seed));
  const sea = mesh(g, new THREE.CircleGeometry(30, 36), seaMat(dark), 0, 0, -4);
  sea.rotation.x = -Math.PI / 2; sea.castShadow = false;
  ups.push(foamWaves(g, seed + 5));
  return { g, ups };
}
function beachBase(seed: number, sky: SkyKind, grey = false): { g: THREE.Group; ups: Updater[] } {
  const { g, ups } = seaBase(seed, sky, grey);
  const sand = mesh(g, new THREE.CircleGeometry(15, 32), sandMat(grey), 0, 0.04, 5.5);
  sand.rotation.x = -Math.PI / 2; sand.scale.y = 0.62; sand.castShadow = false;
  // garis buih tepi pantai jalan maju mundur
  const foamMat = new THREE.MeshBasicMaterial({ color: "#F4FAF6", transparent: true, opacity: 0.8 });
  const foam = new THREE.Mesh(new THREE.BoxGeometry(13, 0.05, 0.34), foamMat);
  foam.position.set(0, 0.07, -0.6); g.add(foam);
  ups.push((t) => {
    foam.position.z = -0.6 + Math.sin(t * 0.55 + seed) * 0.55;
    foamMat.opacity = 0.55 + Math.sin(t * 0.55 + seed) * 0.25;
  });
  return { g, ups };
}

// ---------------------------------------------------------------- peta
const mapLabel = (g: CanvasRenderingContext2D, txt: string, x: number, y: number, size: number, rot = 0) => {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.font = `800 ${size}px Poppins, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 12; g.strokeStyle = "rgba(14,38,50,0.94)";
  g.strokeText(txt, 0, 0); g.fillStyle = "#FFFFFF"; g.fillText(txt, 0, 0);
  g.restore();
};
const mapBase = (g: CanvasRenderingContext2D, w: number, h: number) => {
  const sea = g.createLinearGradient(0, 0, w, h);
  sea.addColorStop(0, "#2E7A96"); sea.addColorStop(1, "#174A63");
  g.fillStyle = sea; g.fillRect(0, 0, w, h);
  g.strokeStyle = "rgba(220,244,246,0.22)"; g.lineWidth = 2;
  for (let i = 1; i < 8; i++) {
    g.beginPath(); g.moveTo(i * w / 8, 0); g.lineTo(i * w / 8, h); g.stroke();
    g.beginPath(); g.moveTo(0, i * h / 8); g.lineTo(w, i * h / 8); g.stroke();
  }
};
const mapLand = (g: CanvasRenderingContext2D, pts: Array<[number, number]>, fill: string) => {
  g.beginPath();
  pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
  g.closePath(); g.fillStyle = fill; g.fill();
  g.strokeStyle = "#23401E"; g.lineWidth = 9; g.stroke();
  g.strokeStyle = "rgba(246,232,190,0.9)"; g.lineWidth = 4; g.stroke();
};
const mapPin = (g: CanvasRenderingContext2D, x: number, y: number) => {
  g.fillStyle = "#E83A2E"; g.strokeStyle = "#FFFFFF"; g.lineWidth = 8;
  g.beginPath(); g.ellipse(x, y, 28, 28, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = "#FFFFFF";
  g.beginPath(); g.ellipse(x, y, 10, 10, 0, 0, Math.PI * 2); g.fill();
};
const mapCompass = (g: CanvasRenderingContext2D, x: number, y: number) => {
  g.fillStyle = "#FFFFFF";
  g.beginPath(); g.moveTo(x, y - 52); g.lineTo(x + 24, y + 14); g.lineTo(x, y - 4);
  g.lineTo(x - 24, y + 14); g.closePath(); g.fill();
  g.font = "800 44px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("U", x, y - 78);
};
// Peta Banda: Seram besar di utara, gugus Banda di tengah dengan
// Run memanjang di barat, Ai, Banda Neira sabit, Gunung Api kerucut.
const mapBandaTex = () => ctex("prMapBanda", 1024, 1024, (g, r) => {
  mapBase(g, 1024, 1024);
  mapLand(g, [[60, 120], [300, 60], [560, 90], [820, 60], [1024, 130], [1024, 250],
    [760, 300], [520, 260], [300, 310], [90, 260], [0, 210], [0, 140]], "#5E9A44");
  mapLabel(g, "SERAM", 512, 168, 64);
  // Run memanjang barat, bentuk pulau kecil 3 km
  mapLand(g, [[120, 560], [240, 520], [380, 535], [430, 585], [360, 640],
    [210, 645], [125, 615]], "#6EA84E");
  mapLand(g, [[520, 545], [600, 520], [655, 560], [610, 615], [535, 605]], "#5E9A44");
  // Banda Neira sabit mengelilingi teluk
  mapLand(g, [[720, 500], [820, 470], [905, 540], [890, 650], [800, 700],
    [735, 640], [790, 590], [760, 540]], "#6EA84E");
  // Gunung Api kerucut di tengah teluk
  g.fillStyle = "#7A6A54"; g.strokeStyle = "#23401E"; g.lineWidth = 8;
  g.beginPath(); g.moveTo(735, 640); g.lineTo(800, 520); g.lineTo(862, 640);
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#E86A1C";
  g.beginPath(); g.ellipse(800, 528, 20, 10, 0, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 46; i++) {
    g.fillStyle = `rgba(30,80,30,${0.25 + r() * 0.3})`;
    g.beginPath();
    g.ellipse(130 + r() * 760, 500 + r() * 180, 8 + r() * 18, 5 + r() * 10, r() * 3, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = "#F5D98A"; g.lineWidth = 10; g.setLineDash([24, 18]); g.lineCap = "round";
  g.beginPath(); g.moveTo(280, 585);
  g.quadraticCurveTo(520, 470, 800, 585); g.stroke(); g.setLineDash([]);
  mapPin(g, 280, 585);
  mapLabel(g, "PULAU RUN", 280, 438, 78);
  mapLabel(g, "3 KM", 280, 724, 68);
  mapLabel(g, "AI", 588, 676, 56);
  mapLabel(g, "BANDA NEIRA", 812, 778, 56);
  mapLabel(g, "GUNUNG API", 800, 424, 50);
  mapLabel(g, "LAUT BANDA", 400, 872, 62, -0.06);
  mapLabel(g, "MALUKU", 512, 362, 58);
  mapCompass(g, 946, 392);
  g.strokeStyle = "#17384A"; g.lineWidth = 14; g.strokeRect(8, 8, 1008, 1008);
});
// Peta duo status quo: kiri New Netherland dan Manhattan di muara
// Hudson, kanan Run dan pantai Suriname.
const mapDuoTex = () => ctex("prMapDuo", 1024, 768, (g) => {
  mapBase(g, 1024, 768);
  // daratan Amerika timur kiri, sungai Hudson turun ke Manhattan
  mapLand(g, [[0, 0], [430, 0], [400, 180], [330, 300], [350, 470], [300, 768],
    [0, 768]], "#7AA854");
  g.strokeStyle = "#2E7A96"; g.lineWidth = 34; g.lineCap = "round";
  g.beginPath(); g.moveTo(360, 40); g.quadraticCurveTo(320, 280, 372, 520); g.stroke();
  mapLand(g, [[352, 500], [388, 495], [398, 590], [372, 660], [348, 590]], "#C9A85C");
  mapPin(g, 374, 578);
  mapLabel(g, "NEW", 170, 150, 54);
  mapLabel(g, "NETHERLAND", 170, 214, 50);
  mapLabel(g, "MANHATTAN", 190, 620, 46);
  mapLabel(g, "INGGRIS", 170, 700, 48);
  g.strokeStyle = "#F5D98A"; g.lineWidth = 8;
  g.beginPath(); g.moveTo(512, 20); g.lineTo(512, 748); g.stroke();
  // kanan atas Run, kanan bawah Suriname
  mapLand(g, [[600, 210], [730, 175], [880, 190], [930, 245], [830, 300],
    [660, 295], [595, 255]], "#6EA84E");
  mapPin(g, 765, 238);
  mapLabel(g, "PULAU RUN", 765, 122, 54);
  mapLand(g, [[560, 560], [700, 500], [880, 520], [1024, 480], [1024, 768],
    [560, 768]], "#5E9A44");
  g.strokeStyle = "#2E7A96"; g.lineWidth = 22;
  g.beginPath(); g.moveTo(700, 768); g.quadraticCurveTo(720, 620, 800, 545); g.stroke();
  mapLabel(g, "SURINAME", 800, 660, 52);
  mapLabel(g, "BELANDA", 765, 390, 48);
  mapCompass(g, 950, 110);
  g.strokeStyle = "#17384A"; g.lineWidth = 14; g.strokeRect(8, 8, 1008, 752);
});
const mapBoard = (g: THREE.Group, tex: THREE.Texture, w: number, h: number,
  x: number, y: number, z: number) => {
  box(g, w + 0.2, h + 0.2, 0.14, woodMat(true), x, y, z - 0.06);
  const mm = mesh(g, new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, emissive: "#FFFFFF", emissiveMap: tex, emissiveIntensity: 0.22 }),
    x, y, z + 0.03);
  mm.castShadow = false;
  for (const sx of [-w / 2 + 0.3, w / 2 - 0.3]) {
    const postH = Math.max(0.4, y - h / 2);
    cyl(g, 0.07, 0.09, postH, woodMat(true), x + sx, postH / 2, z - 0.1, 9);
    contact(g, x + sx, z - 0.1, 0.26, 0.32);
  }
  return mm;
};

// ---------------------------------------------------------------- props dunia
function dockForeground(g: THREE.Group, ups: Updater[], dark = false) {
  const deck = box(g, 13, 0.22, 4.6, woodMat(dark), 0, -0.11, 3.0);
  deck.castShadow = false;
  for (let i = 0; i < 7; i++) {
    cyl(g, 0.11, 0.13, 1.5, woodMat(true), -4.5 + i * 1.5, -0.55, 0.95, 9);
  }
  for (const sx of [-2.9, 2.9]) {
    cyl(g, 0.09, 0.11, 1.05, woodMat(true), sx, 0.5, 2.05, 9);
    const rope = mesh(g, new THREE.TorusGeometry(0.34, 0.07, 8, 20), plainMat("#C9B48A", 0.95, 31), sx, 0.06, 2.7);
    rope.rotation.x = Math.PI / 2;
  }
  crate(g, -2.7, 0.02, 3.2, 0.9, 0.2);
  barrelProp(g, 2.8, 3.1, 0.9, 0.02);
  ups.push((t) => { deck.position.y = -0.11 + Math.sin(t * 0.8) * 0.012; });
}
function sack(g: THREE.Group, x: number, y: number, z: number, s = 1) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); grp.scale.setScalar(s); g.add(grp);
  const body = sph(grp, 0.42, plainMat("#B89A68", 0.97, 41), 0, 0.42, 0, 1.18);
  body.scale.x = 0.88;
  cyl(grp, 0.16, 0.24, 0.34, plainMat("#9A7E54", 0.97, 42), 0, 0.98, 0, 12);
  const tie = mesh(grp, new THREE.TorusGeometry(0.2, 0.045, 8, 18), plainMat("#6A4423", 0.95, 43), 0, 0.86, 0);
  tie.rotation.x = Math.PI / 2;
  for (const [nx, ny] of [[-0.16, 0.5], [0.14, 0.66], [0, 0.3]] as Array<[number, number]>) {
    sph(grp, 0.09, plainMat("#6E4A2E", 0.9, 44), nx, ny, 0.36, 1.2);
  }
  contact(g, x, z, 0.52 * s, 0.34, y + 0.02);
  return grp;
}
function nutmegFruit(g: THREE.Group, x: number, y: number, z: number, s: number,
  ups: Updater[], split = false) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); grp.scale.setScalar(s); g.add(grp);
  const seedM = sph(grp, 0.62, plainMat("#7A4E2E", 0.82, 51), 0, 0, 0, 1.28);
  seedM.scale.x = 0.86;
  const mace = new THREE.Group(); grp.add(mace);
  for (let i = 0; i < 6; i++) {
    const ring = mesh(mace, new THREE.TorusGeometry(0.56 - Math.abs(i - 2.5) * 0.045, 0.075, 8, 26),
      plainMat(i % 2 ? "#D93A2E" : "#B82A2A", 0.75, 52 + i), 0, -0.52 + i * 0.21, 0);
    ring.rotation.x = Math.PI / 2 + (i - 2.5) * 0.1;
    ring.scale.y = 0.9;
  }
  const halves: THREE.Mesh[] = [];
  if (split) {
    for (const sx of [-1, 1]) {
      const half = sph(grp, 0.72, plainMat("#E8C86A", 0.85, 58), sx * 0.34, 0.05, -0.12, 1.3);
      half.scale.x = 0.52;
      halves.push(half);
    }
  }
  cyl(grp, 0.05, 0.08, 0.42, trunkMat(59), 0, 0.95, 0, 8);
  ups.push((t, u) => {
    grp.rotation.y = Math.sin(t * 0.55) * 0.32;
    grp.position.y = y + Math.sin(t * 1.1) * 0.05;
    mace.rotation.y = t * 0.35;
    if (split) {
      const open = 0.25 + clamp01((u ?? 0.5) * 1.3) * 0.85;
      halves[0].position.x = -0.34 * open - 0.12;
      halves[0].rotation.z = 0.42 * open;
      halves[1].position.x = 0.34 * open + 0.12;
      halves[1].rotation.z = -0.42 * open;
    }
  });
  return grp;
}
function nutmegTree(g: THREE.Group, x: number, z: number, h: number, seed: number, ups: Updater[]) {
  const trunk = cyl(g, 0.14, 0.24, h * 0.62, trunkMat(seed), x, h * 0.31, z, 10);
  trunk.rotation.z = 0.05;
  const top = new THREE.Group(); top.position.set(x + 0.12, h * 0.72, z); g.add(top);
  const r = rng(seed);
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2 + r() * 0.4;
    sph(top, h * (0.17 + r() * 0.07), leafMat(seed + i, i % 2 ? 0x3E7A34 : 0x527E3A),
      Math.cos(a) * h * 0.2, (r() - 0.3) * h * 0.2, Math.sin(a) * h * 0.16, 0.82);
  }
  sph(top, h * 0.26, leafMat(seed + 20, 0x466E32), 0, h * 0.14, 0, 0.85);
  for (let i = 0; i < 7; i++) {
    const fx = (r() - 0.5) * h * 0.55, fy = -h * 0.05 - r() * h * 0.16;
    sph(top, 0.13, plainMat("#E8C86A", 0.85, seed + 30 + i), fx, fy, h * 0.2, 1.25);
    sph(top, 0.07, plainMat("#D93A2E", 0.8, seed + 40 + i), fx, fy - 0.05, h * 0.24, 1.1);
  }
  contact(g, x, z, h * 0.3, 0.32);
  ups.push((t) => {
    top.rotation.z = Math.sin(t * 0.75 + seed) * 0.035;
    top.rotation.x = Math.cos(t * 0.6 + seed) * 0.025;
  });
  return top;
}
function runIsland(g: THREE.Group, x: number, z: number, s: number, seed: number, ups: Updater[]) {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.scale.setScalar(s); g.add(grp);
  const beach = mesh(grp, new THREE.CircleGeometry(3.4, 30), sandMat(), 0, 0.05, 0.4);
  beach.rotation.x = -Math.PI / 2; beach.scale.y = 0.55; beach.castShadow = false;
  const hill = sph(grp, 2.7, leafMat(seed, 0x466E32), 0, 0.1, -0.5, 0.52);
  hill.scale.x = 1.35;
  const hill2 = sph(grp, 1.9, leafMat(seed + 1, 0x527E3A), -1.5, 0.05, -0.2, 0.5);
  hill2.scale.x = 1.2;
  nutmegTree(grp, -1.4, 0.5, 2.6, seed + 3, ups);
  nutmegTree(grp, 0.5, 0.2, 3.1, seed + 5, ups);
  nutmegTree(grp, 1.9, 0.6, 2.3, seed + 7, ups);
  palm(grp, -2.7, 1.0, 2.2, seed + 9, ups, -0.4);
  palm(grp, 2.9, 1.0, 2.0, seed + 11, ups, 0.4);
  house(grp, 0.9, 1.15, 0.62, "#F4EDDC", "#8A4A2E", seed + 13);
  contact(g, x, z, 3.6 * s, 0.26, 0.03);
  return grp;
}
function manhattan(g: THREE.Group, x: number, z: number, s: number, seed: number,
  ups: Updater[], modern = true) {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.scale.setScalar(s); g.add(grp);
  const r = rng(seed);
  const base = box(grp, 5.6, 0.5, 2.4, rockMat(seed, 0x6E6258), 0, 0.25, 0);
  base.castShadow = false;
  const winMat = new THREE.MeshBasicMaterial({ color: modern ? "#FFD98A" : "#FFC46A", fog: false });
  const towers: Array<[number, number, number, string]> = modern
    ? [[-2.2, 3.4, 0.9, "#8AA4B4"], [-1.35, 5.2, 1.0, "#6E8AA0"], [-0.4, 6.6, 1.05, "#9AB4C4"],
       [0.55, 4.6, 0.95, "#7A96AC"], [1.45, 5.8, 0.9, "#8AA4B4"], [2.3, 3.8, 0.85, "#6E8AA0"]]
    : [[-2.0, 2.2, 1.1, "#B89A78"], [-0.8, 2.9, 1.2, "#A88868"], [0.5, 2.4, 1.1, "#B89A78"],
       [1.8, 3.1, 1.15, "#9A7E5E"]];
  const winMeshes: THREE.Mesh[] = [];
  for (const [tx, th, tw, col] of towers) {
    box(grp, tw, th, tw * 0.95, plainMat(col, modern ? 0.45 : 0.92, seed + Math.round(tx * 10)), tx, 0.5 + th / 2, (r() - 0.5) * 0.5);
    if (modern) {
      cone(grp, tw * 0.42, 0.9, plainMat("#4E6A7E", 0.5, seed + 3), tx, 0.5 + th + 0.45, 0, 4).rotation.y = Math.PI / 4;
      cyl(grp, 0.025, 0.025, 0.9, metalMat("#3A3A42"), tx, 0.5 + th + 1.15, 0, 6);
    } else {
      const roof = cone(grp, tw * 0.78, 0.85, plainMat("#6E3A2A", 0.92, seed + 4), tx, 0.5 + th + 0.42, 0, 4);
      roof.rotation.y = Math.PI / 4;
    }
    const rows = Math.floor(th / 0.55);
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < 3; j++) {
        if (r() < 0.35) continue;
        const win = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.24), winMat);
        win.position.set(tx - tw / 3 + j * tw / 3, 0.95 + i * 0.55, tw * 0.48 + 0.02);
        grp.add(win); winMeshes.push(win);
      }
    }
  }
  ups.push((t) => {
    winMat.color.setHSL(0.11, 0.85, 0.68 + Math.sin(t * 2.4 + seed) * 0.07);
    grp.position.y = Math.sin(t * 0.5 + seed) * 0.015;
  });
  contact(g, x, z, 3.1 * s, 0.28, 0.03);
  return grp;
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
function ship17(g: THREE.Group, x: number, z: number, s: number, ry: number,
  ups: Updater[], flagCols: string[], cross = false) {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = ry;
  grp.scale.setScalar(s); g.add(grp);
  box(grp, 4.8, 0.95, 1.3, woodMat(true), 0, 0.62, 0);
  const bow = cone(grp, 0.7, 1.9, woodMat(true), 3.1, 0.85, 0, 4);
  bow.rotation.z = -Math.PI / 2 + 0.2; bow.scale.z = 0.85;
  box(grp, 0.95, 1.5, 1.35, woodMat(), -2.6, 1.05, 0);
  box(grp, 4.9, 0.16, 1.45, woodMat(), 0, 1.18, 0);
  box(grp, 4.85, 0.22, 1.36, plainMat("#8A2E22", 0.85, 61), 0, 1.0, 0);
  for (let i = 0; i < 6; i++) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.32),
      new THREE.MeshBasicMaterial({ color: "#FFC46A", fog: false }));
    win.position.set(-2.0 + i * 0.76, 0.7, 0.67); grp.add(win);
  }
  for (let i = 0; i < 4; i++) {
    const port = cyl(grp, 0.11, 0.11, 0.3, metalMat("#24242C"), -1.2 + i * 0.9, 0.92, 0.68, 10);
    port.rotation.x = Math.PI / 2;
  }
  const sailMat = plainMat("#F4EDDC", 0.92, 62);
  const sails: THREE.Mesh[] = [];
  for (const mx of [-1.5, 0.2, 1.7]) {
    cyl(grp, 0.06, 0.1, 4.9, woodMat(true), mx, 3.5, 0, 9);
    for (let lvl = 0; lvl < 2; lvl++) {
      const w = 2.0 - lvl * 0.5, h = 1.35 - lvl * 0.22;
      const geo = new THREE.PlaneGeometry(w, h, 10, 5);
      const sm = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
        map: sailMat.map, roughness: 0.92, side: THREE.DoubleSide,
        emissive: "#FFFFFF", emissiveMap: sailMat.map, emissiveIntensity: 0.1,
      }));
      sm.position.set(mx, 2.9 + lvl * 1.6, 0.07);
      sm.castShadow = true;
      grp.add(sm); sails.push(sm);
      cyl(grp, 0.035, 0.035, w + 0.3, woodMat(true), mx, 2.9 + lvl * 1.6 + h / 2, 0, 8)
        .rotation.z = Math.PI / 2;
    }
  }
  flagWave(grp, 0.2, 5.75, 0, 1.25, 0.78, flagCols, ups, cross);
  const sailBases = sails.map((sm) => sm.geometry.attributes.position.array.slice());
  ups.push((t) => {
    grp.position.y = Math.sin(t * 0.85 + x) * 0.09;
    grp.rotation.z = Math.sin(t * 0.65 + x) * 0.022;
    sails.forEach((sm, si) => {
      const pos = sm.geometry.attributes.position;
      const base = sailBases[si];
      for (let i = 0; i < pos.count; i++) {
        const bx = base[i * 3], by = base[i * 3 + 1];
        pos.setZ(i, Math.cos(bx * 1.4) * Math.cos(by * 1.8) * (0.26 + Math.sin(t * 2.1 + si) * 0.05));
      }
      pos.needsUpdate = true;
      sm.geometry.computeVertexNormals();
    });
  });
  contact(g, x, z, 3.1 * s, 0.3, 0.03);
  return grp;
}
function fort(g: THREE.Group, x: number, z: number, s: number, seed: number) {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.scale.setScalar(s); g.add(grp);
  box(grp, 4.6, 1.7, 0.7, rockMat(seed, 0x8A7E6E), 0, 0.85, 0);
  for (let i = 0; i < 7; i++) box(grp, 0.5, 0.5, 0.72, rockMat(seed + i, 0x7A6E5E), -2.0 + i * 0.67, 1.92, 0);
  for (const sx of [-2.3, 2.3]) {
    cyl(grp, 0.72, 0.85, 2.7, rockMat(seed + 9, 0x8A7E6E), sx, 1.35, 0.1, 14);
    cone(grp, 0.95, 0.9, plainMat("#6E3A2A", 0.92, seed), sx, 3.15, 0.1, 14);
  }
  box(grp, 1.0, 1.35, 0.12, woodMat(true), 0, 0.68, 0.38);
  contact(g, x, z, 2.9 * s, 0.32);
  return grp;
}
function interior(g: THREE.Group, wall: string, seed: number, ups: Updater[]) {
  skyDome(g, "day");
  const floor = box(g, 16, 0.22, 12, woodMat(true), 0, -0.11, 0.5);
  floor.castShadow = false;
  box(g, 16, 9, 0.4, plainMat(wall, 0.95, seed), 0, 4.5, -4.6);
  box(g, 0.4, 9, 12, plainMat(wall, 0.95, seed + 1), -6.4, 4.5, 0.5);
  box(g, 0.4, 9, 12, plainMat(wall, 0.95, seed + 2), 6.4, 4.5, 0.5);
  for (let i = 0; i < 4; i++) box(g, 13, 0.34, 0.4, woodMat(true), 0, 7.4 - i * 0.02, -3.6 + i * 2.1);
  for (const sx of [-4.6, 4.6]) box(g, 0.42, 7.6, 0.42, woodMat(true), sx, 3.8, -1.6);
  ups.push(dustMotes(g, 42, seed));
}
function candle(g: THREE.Group, x: number, y: number, z: number, ups: Updater[]) {
  cyl(g, 0.09, 0.11, 0.55, plainMat("#F4EDDC", 0.8, 71), x, y + 0.28, z, 12);
  const flame = sph(g, 0.11, new THREE.MeshBasicMaterial({ color: "#FFB03A", fog: false }), x, y + 0.72, z, 1.7);
  flame.castShadow = false;
  const light = new THREE.PointLight("#FFB03A", 7, 6, 1.8);
  light.position.set(x, y + 0.85, z + 0.3); g.add(light);
  ups.push((t) => {
    flame.scale.set(1 + Math.sin(t * 11 + x * 7) * 0.18, 1.7 + Math.cos(t * 13 + x) * 0.22, 1);
    flame.position.x = x + Math.sin(t * 7 + x) * 0.03;
    light.intensity = 6.4 + Math.sin(t * 11 + x * 5) * 1.5;
  });
}

// ---------------------------------------------------------------- envs
export const makeEnvFrame1 = (): Asset3D => {
  const { g, ups } = seaBase(101, "dark", true);
  runIsland(g, -3.1, -3.4, 0.92, 103, ups);
  manhattan(g, 3.2, -3.8, 0.88, 107, ups, true);
  const rock = sph(g, 0.95, rockMat(109, 0x5E5248), 0, 0.05, -1.7, 0.55);
  rock.scale.x = 1.35;
  nutmegFruit(g, 0, 1.65, -1.7, 1.25, ups, true);
  ups.push(soundRings(g, 0, 1.7, -1.6, 2.6, "#F5D98A", 3));
  ship17(g, -4.4, -6.5, 0.55, 0.35, ups, ["#AE1C28", "#FFFFFF", "#21468B"]);
  dockForeground(g, ups, true);
  return asset(g, 13, 9, 14, combine(ups));
};
export const makeEnvLautRun = (): Asset3D => {
  const { g, ups } = seaBase(201, "day");
  runIsland(g, 0.4, -4.2, 1.18, 203, ups);
  ship17(g, -3.9, -5.6, 0.72, 0.3, ups, ["#AE1C28", "#FFFFFF", "#21468B"]);
  ship17(g, 4.4, -7.2, 0.55, -0.25, ups, ["#FFFFFF"], true);
  textBoard(g, ["PULAU RUN"], "BANDA, MALUKU", 0, 5.55, -1.15, 3.6);
  dockForeground(g, ups);
  sack(g, -2.15, 0.02, 2.75, 0.95);
  sack(g, 2.2, 0.02, 2.8, 0.85);
  return asset(g, 13, 9, 14, combine(ups));
};
export const makeEnvPetaBanda = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  interior(g, "#C9BFA4", 301, ups);
  mapBoard(g, mapBandaTex(), 4.7, 4.7, 0, 4.55, -1.5);
  ups.push(soundRings(g, -1.07, 4.27, -1.2, 0.85, "#F5D98A", 2));
  sack(g, -3.0, 0.02, 1.4, 1.05);
  sack(g, 3.05, 0.02, 1.3, 0.95);
  barrelProp(g, -3.7, 0.4, 1.0, 0.02);
  candle(g, 3.6, 0.9, 0.6, ups);
  box(g, 0.8, 0.9, 0.8, woodMat(true), 3.6, 0.45, 0.6);
  return asset(g, 13, 9, 12, combine(ups));
};
export const makeEnvPohonPala = (): Asset3D => {
  const { g, ups } = beachBase(401, "day");
  const ground = mesh(g, new THREE.CircleGeometry(11, 30), plainMat("#5E7A3E", 0.97, 403), 0, 0.07, 1.5);
  ground.rotation.x = -Math.PI / 2; ground.scale.y = 0.7; ground.castShadow = false;
  nutmegTree(g, -0.6, -2.6, 5.6, 405, ups);
  nutmegTree(g, -3.6, -1.2, 3.8, 409, ups);
  nutmegTree(g, 3.1, -1.6, 4.1, 411, ups);
  nutmegTree(g, 4.6, 0.6, 2.9, 413, ups);
  bush(g, -3.2, 1.6, 1.0, 415);
  bush(g, 3.4, 1.8, 0.9, 417);
  nutmegFruit(g, 1.15, 2.15, 0.4, 1.05, ups, true);
  textBoard(g, ["PALA + FULI"], "SATU POHON, DUA REMPAH", 0, 6.15, -1.3, 3.7);
  sack(g, -2.5, 0.08, 2.6, 0.95);
  return asset(g, 13, 9, 13, combine(ups));
};
export const makeEnvDermagaMuat = (): Asset3D => {
  const { g, ups } = seaBase(501, "day");
  runIsland(g, -4.3, -5.2, 0.8, 503, ups);
  ship17(g, 2.7, -4.6, 0.95, -0.18, ups, ["#AE1C28", "#FFFFFF", "#21468B"]);
  dockForeground(g, ups);
  sack(g, -1.9, 0.02, 2.2, 1.05);
  sack(g, -1.05, 0.02, 2.5, 0.92);
  sack(g, -1.5, 0.82, 2.35, 0.85);
  crate(g, 2.35, 0.02, 2.45, 1.0, -0.18);
  const crane = new THREE.Group(); crane.position.set(1.6, 0, 1.5); g.add(crane);
  cyl(crane, 0.11, 0.15, 4.6, woodMat(true), 0, 2.3, 0, 10);
  const arm = cyl(crane, 0.07, 0.09, 3.4, woodMat(true), 0.85, 4.35, 0, 9);
  arm.rotation.z = 1.15;
  const hookSack = sack(crane, 2.15, 2.0, 0, 0.9);
  const rope = cyl(crane, 0.025, 0.025, 1.7, plainMat("#3A2E20", 0.95, 419), 2.15, 3.6, 0, 6);
  ups.push((t) => {
    const sway = Math.sin(t * 0.9) * 0.14;
    hookSack.position.x = 2.15 + sway;
    hookSack.position.y = 2.0 + Math.cos(t * 0.9) * 0.06;
    rope.rotation.z = sway * 0.35;
    crane.rotation.y = Math.sin(t * 0.35) * 0.1;
  });
  textBoard(g, ["VOC"], "MAU MENGUASAI SEMUANYA", -0.9, 5.9, -1.2, 3.6);
  return asset(g, 13, 9, 14, combine(ups));
};
export const makeEnvGudang = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  interior(g, "#B8A888", 601, ups);
  mapBoard(g, mapBandaTex(), 3.5, 3.5, 0.4, 4.6, -2.2);
  ups.push(soundRings(g, -0.39, 4.35, -1.85, 0.95, "#FF5A3A", 3));
  for (const [x, z, s] of [[-3.4, 0.8, 1.1], [-2.5, 1.3, 0.95], [3.3, 0.9, 1.05], [2.5, 1.5, 0.9], [-3.9, -0.6, 0.95], [4.0, -0.5, 1.0]] as Array<[number, number, number]>) {
    sack(g, x, 0.02, z, s);
  }
  barrelProp(g, -4.4, 1.8, 1.05, 0.02);
  barrelProp(g, 4.45, 1.9, 0.95, 0.02);
  candle(g, -2.9, 1.15, -0.9, ups);
  box(g, 0.7, 1.15, 0.7, woodMat(true), -2.9, 0.58, -0.9);
  textBoard(g, ["SATU PULAU LEPAS"], "MONOPOLI BISA RUSAK", -0.2, 7.15, -2.0, 3.7);
  return asset(g, 13, 9, 12, combine(ups));
};
export const makeEnvTukarTanya = (): Asset3D => {
  const { g, ups } = seaBase(701, "dusk", true);
  runIsland(g, -3.3, -3.6, 0.9, 703, ups);
  manhattan(g, 3.3, -3.9, 0.82, 707, ups, false);
  const rock = sph(g, 0.9, rockMat(709, 0x5E5248), 0, 0.02, -1.8, 0.55);
  rock.scale.x = 1.3;
  textBoard(g, ["TUKAR PULAU?"], "TIDAK SESDERHANA ITU", 0, 5.9, -1.25, 3.7);
  const arrows: THREE.Mesh[] = [];
  for (const dir of [-1, 1]) {
    const arc = mesh(g, new THREE.TorusGeometry(2.15, 0.09, 8, 40, Math.PI * 0.82),
      new THREE.MeshBasicMaterial({ color: dir < 0 ? "#F5D98A" : "#7FB6D9", fog: false }), 0, 3.35, -2.4);
    arc.rotation.z = dir < 0 ? 0.25 : Math.PI + 0.25;
    arc.castShadow = false;
    arrows.push(arc);
    const head = cone(g, 0.3, 0.72, plainMat(dir < 0 ? "#F5D98A" : "#7FB6D9", 0.7, 711), dir * 2.15, 3.35 + (dir < 0 ? 1.35 : -1.35), -2.4, 10);
    head.rotation.z = dir < 0 ? -0.7 : Math.PI - 0.7;
    arrows.push(head);
  }
  ups.push((t) => {
    arrows.forEach((a, i) => { a.position.y += Math.sin(t * 2 + i) * 0.0018; });
  });
  dockForeground(g, ups, true);
  return asset(g, 13, 9, 14, combine(ups));
};
export const makeEnvNewAmsterdam = (): Asset3D => {
  const { g, ups } = seaBase(801, "day");
  const land = mesh(g, new THREE.CircleGeometry(12, 30), sandMat(), 0, 0.05, -2.5);
  land.rotation.x = -Math.PI / 2; land.scale.y = 0.62; land.castShadow = false;
  house(g, -3.4, -2.5, 1.35, "#C9A878", "#6E3A2A", 803);
  house(g, -1.35, -3.1, 1.55, "#B88A68", "#5E2E22", 805);
  house(g, 1.05, -2.9, 1.45, "#D9BE96", "#6E3A2A", 807);
  house(g, 3.15, -2.45, 1.25, "#C9A878", "#4E3A4E", 809);
  fort(g, -0.15, -1.15, 1.05, 811);
  const mill = new THREE.Group(); mill.position.set(3.85, 0, -1.7); mill.scale.setScalar(1.18); g.add(mill);
  cyl(mill, 0.55, 0.85, 3.6, rockMat(813, 0x9A8A76), 0, 1.8, 0, 12);
  cone(mill, 0.85, 1.0, plainMat("#6E3A2A", 0.92, 814), 0, 4.05, 0, 12);
  const blades = new THREE.Group(); blades.position.set(0, 3.55, 0.72); mill.add(blades);
  for (let i = 0; i < 4; i++) {
    const blade = box(blades, 0.42, 2.15, 0.06, plainMat("#F4EDDC", 0.92, 815 + i), 0, 1.08, 0);
    const holder = new THREE.Group(); holder.rotation.z = i * Math.PI / 2 + 0.4;
    blades.remove(blade); holder.add(blade); blades.add(holder);
  }
  ups.push((t) => { blades.rotation.z = t * 0.55; });
  cyl(g, 0.07, 0.1, 6.4, woodMat(true), -2.55, 3.2, -0.7, 10);
  const flag = flagWave(g, -2.55, 1.4, -0.7, 1.85, 1.15, ["#FFFFFF"], ups, true);
  ups.push((_t, u) => { flag.position.y = 1.4 + clamp01((u ?? 0) * 1.25) * 4.35; });
  ship17(g, 4.7, -6.4, 0.62, -0.3, ups, ["#FFFFFF"], true);
  textBoard(g, ["NEW AMSTERDAM"], "1664, INGGRIS MEREBUT", 0.55, 5.95, -1.15, 3.7);
  cannon(g, -2.45, 0.9, 0.45, 0.02);
  sack(g, 2.5, 0.02, 1.15, 1.05);
  barrelProp(g, 3.25, 0.75, 0.95, 0.02);
  dockForeground(g, ups);
  return asset(g, 13, 9, 14, combine(ups));
};
export const makeEnvRunBelanda = (): Asset3D => {
  const { g, ups } = seaBase(901, "day");
  runIsland(g, -2.9, -4.0, 1.0, 903, ups);
  fort(g, 1.55, -2.35, 0.98, 905);
  cyl(g, 0.07, 0.1, 6.8, woodMat(true), 1.55, 3.4, -2.0, 10);
  flagWave(g, 1.55, 6.05, -2.0, 1.9, 1.18, ["#E86A1C", "#FFFFFF", "#21468B"], ups);
  cannon(g, -1.5, 0.4, 0.5, 0.02);
  cannon(g, 3.4, 0.2, -0.45, 0.02);
  ship17(g, -4.6, -6.6, 0.66, 0.32, ups, ["#AE1C28", "#FFFFFF", "#21468B"]);
  textBoard(g, ["RUN"], "DI TANGAN BELANDA", -0.5, 6.15, -1.2, 3.5);
  dockForeground(g, ups);
  sack(g, -2.4, 0.02, 2.6, 0.95);
  return asset(g, 13, 9, 14, combine(ups));
};
export const makeEnvMejaBreda = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  interior(g, "#A89878", 1001, ups);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 3.4),
    new THREE.MeshBasicMaterial({ color: "#DCE8D8", fog: false }));
  win.position.set(-3.4, 4.7, -4.35); g.add(win);
  box(g, 2.7, 3.6, 0.12, woodMat(true), -3.4, 4.7, -4.42);
  box(g, 0.12, 3.4, 0.06, woodMat(true), -3.4, 4.7, -4.3);
  box(g, 2.5, 0.12, 0.06, woodMat(true), -3.4, 4.7, -4.3);
  textBoard(g, ["PERJANJIAN BREDA"], "31 JULI 1667", 1.15, 6.55, -2.6, 3.8);
  // meja panjang di depan cast, cast berdiri di belakang meja
  box(g, 4.7, 0.2, 1.25, woodMat(true), 0, 0.92, 1.9);
  box(g, 4.35, 0.58, 0.1, plainMat("#5E1E2E", 0.92, 1003), 0, 0.55, 2.49);
  for (const sx of [-2.05, 2.05]) {
    box(g, 0.24, 0.85, 1.0, woodMat(true), sx, 0.43, 1.9);
    contact(g, sx, 1.9, 0.62, 0.34);
  }
  const doc = box(g, 1.55, 0.05, 1.0, plainMat("#F4EDDC", 0.92, 1005), 0, 1.05, 1.9);
  doc.rotation.y = 0.06;
  for (let i = 0; i < 4; i++) box(g, 1.2, 0.02, 0.06, plainMat("#8A7A5E", 0.92, 1007 + i), 0, 1.09, 1.63 + i * 0.18);
  const seal = cyl(g, 0.2, 0.2, 0.06, plainMat("#B82A2A", 0.7, 1011), 0.48, 1.1, 2.23, 18);
  seal.castShadow = false;
  candle(g, -1.75, 1.02, 1.8, ups);
  candle(g, 1.78, 1.02, 1.85, ups);
  nutmegFruit(g, -1.05, 1.39, 2.05, 0.42, ups, false);
  const globe = sph(g, 0.62, plainMat("#2E7A96", 0.6, 1013), 3.35, 1.75, -0.9, 1);
  sph(g, 0.34, plainMat("#5E9A44", 0.9, 1015), 3.12, 1.95, -0.38, 0.8);
  cyl(g, 0.09, 0.16, 1.05, woodMat(true), 3.35, 0.55, -0.9, 10);
  ups.push((t) => { globe.rotation.y = t * 0.22; });
  return asset(g, 13, 9, 12, combine(ups));
};
export const makeEnvPetaDuo = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  interior(g, "#C9BFA4", 1101, ups);
  mapBoard(g, mapDuoTex(), 5.0, 3.75, 0, 4.2, -1.7);
  textBoard(g, ["STATUS QUO"], "MASING MASING PEGANG PUNYANYA", 0, 6.72, -1.9, 3.6);
  ups.push(soundRings(g, -0.68, 3.25, -1.35, 0.7, "#7FB6D9", 2));
  ups.push(soundRings(g, 1.23, 4.91, -1.35, 0.7, "#F5D98A", 2));
  sack(g, -3.2, 0.02, 1.2, 1.0);
  barrelProp(g, 3.35, 1.1, 1.0, 0.02);
  candle(g, -3.8, 0.9, -0.2, ups);
  box(g, 0.8, 0.9, 0.8, woodMat(true), -3.8, 0.45, -0.2);
  return asset(g, 13, 9, 12, combine(ups));
};
export const makeEnvManhattanRun = (coret = false): Asset3D => {
  const { g, ups } = seaBase(1201, coret ? "dusk" : "day", coret);
  runIsland(g, -3.2, -3.7, 0.95, 1203, ups);
  manhattan(g, 3.25, -4.0, 0.92, 1207, ups, true);
  const rock = sph(g, 0.85, rockMat(1209, 0x6E6258), 0, 0.02, -1.9, 0.55);
  rock.scale.x = 1.3;
  nutmegFruit(g, 0, 1.45, -1.9, 1.0, ups, true);
  if (coret) {
    textBoard(g, ["TIDAK ADA PASAL"], "TUKAR RUN DENGAN MANHATTAN", 0, 6.05, -1.3, 3.8);
    for (const dir of [-1, 1]) {
      const slash = box(g, 3.6, 0.24, 0.1, plainMat("#E83A2E", 0.7, 1211), 0, 3.55, -1.15);
      slash.rotation.z = dir * 0.52;
      slash.castShadow = false;
    }
  } else {
    textBoard(g, ["DUA KLAIM BESAR"], "DIKUNCI SATU PERJANJIAN", 0, 6.05, -1.3, 3.8);
  }
  dockForeground(g, ups, coret);
  return asset(g, 13, 9, 14, combine(ups));
};
