// assetlib3d.ts - Benda Perang, tes 3 paling video 4, gaya baru
// 26 Des 2026: TANPA karakter, TANPA teks di layar (tidak ada
// papan, plat, label, angka), hanya objek dan dunia 3D dari kode
// plus subtitle Full Ricks. Geometri three.js saja, tanpa GLB,
// tanpa gambar AI, tanpa PNG. Realism otomatis: presetMaterial
// noise dirt roughness di semua material padat, tekstur canvas
// prosedural, contact shadow. Min 3 gerakan per shot dan objek
// hero selalu bergerak: lakban terurai menyegel kotak amunisi,
// lem melar menempel, pintu dan piringan microwave berputar,
// cokelat meleleh, popcorn meletup, gelombang magnetron.
import * as THREE from "three";
import { makeContactShadow, presetMaterial } from "./realism";

export type Asset3D = {
  g: THREE.Group;
  update: (t: number, u?: number) => void;
  frame: { w: number; h: number; d: number };
};
type Updater = (t: number, u?: number) => void;
const asset = (g: THREE.Group, update: Updater = () => {}): Asset3D =>
  ({ g, update, frame: { w: 5, h: 8, d: 6 } });
const rng = (seed: number) => {
  let s = (seed * 9301 + 49297) % 233280 || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
};
const frac = (v: number) => v - Math.floor(v);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const win = (u: number, a: number, b: number) => clamp01((u - a) / (b - a));
const smooth = (u: number) => { const k = clamp01(u); return k * k * (3 - 2 * k); };
const combine = (ups: Updater[]): Updater => (t, u) => { for (const f of ups) f(t, u); };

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
const woodTex = (dark = false) => ctex("bpWood" + dark, 384, 256, (g, r) => {
  g.fillStyle = dark ? "#5E4026" : "#8A6844"; g.fillRect(0, 0, 384, 256);
  for (let i = 0; i < 90; i++) {
    g.strokeStyle = `rgba(${40 + r() * 40},${26 + r() * 26},14,${0.16 + r() * 0.26})`;
    g.lineWidth = 1 + r() * 3;
    const y = r() * 256;
    g.beginPath(); g.moveTo(0, y);
    g.bezierCurveTo(120, y + (r() - 0.5) * 14, 260, y + (r() - 0.5) * 14, 384, y); g.stroke();
  }
  for (let x = 0; x < 384; x += 64) { g.fillStyle = "rgba(30,20,10,0.55)"; g.fillRect(x, 0, 4, 256); }
});
const tileTex = (base: string, grout: string) => ctex("bpTile" + base, 384, 384, (g, r) => {
  g.fillStyle = grout; g.fillRect(0, 0, 384, 384);
  for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) {
    const v = (r() - 0.5) * 18;
    g.fillStyle = base; g.globalAlpha = 0.92;
    g.fillRect(col * 96 + 3, row * 96 + 3, 90, 90);
    g.fillStyle = v > 0 ? `rgba(255,255,255,${v / 160})` : `rgba(0,0,0,${-v / 160})`;
    g.fillRect(col * 96 + 3, row * 96 + 3, 90, 90);
    g.globalAlpha = 1;
  }
  noiseOver(g, r, 384, 384, 300);
});
const concreteTex = () => ctex("bpConcrete", 384, 384, (g, r) => {
  g.fillStyle = "#8E8A80"; g.fillRect(0, 0, 384, 384);
  noiseOver(g, r, 384, 384, 900);
  g.strokeStyle = "rgba(40,36,30,0.5)"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(0, 192); g.lineTo(384, 192); g.moveTo(192, 0); g.lineTo(192, 384); g.stroke();
});
const plasterTex = (base: string) => ctex("bpPlaster" + base, 384, 384, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 384, 384);
  noiseOver(g, r, 384, 384, 650);
});
const fabricTex = (base: string) => ctex("bpFabric" + base, 256, 256, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 5) {
    g.strokeStyle = `rgba(20,26,14,${0.14 + r() * 0.18})`; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke();
  }
  for (let x = 0; x < 256; x += 5) {
    g.strokeStyle = `rgba(240,238,210,${0.05 + r() * 0.1})`; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke();
  }
  noiseOver(g, r, 256, 256, 260);
});
const meshDoorTex = () => ctex("bpMeshDoor", 256, 256, (g) => {
  g.fillStyle = "#20242A"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#454E58";
  for (let y = 6; y < 256; y += 14) for (let x = 6; x < 256; x += 14) {
    g.beginPath(); g.arc(x, y, 3.2, 0, Math.PI * 2); g.fill();
  }
});

// ---------------------------------------------------------------- materials
const matCache = new Map<string, THREE.MeshStandardMaterial>();
const cached = (key: string, make: () => THREE.MeshStandardMaterial) => {
  let m = matCache.get(key);
  if (!m) { m = make(); matCache.set(key, m); }
  return m;
};
const plainMat = (color: string, rough = 0.88, seed = 5) => cached(`plain${color}${rough}${seed}`, () =>
  presetMaterial("wall", { color: new THREE.Color(color).getHex(), seed, roughness: rough, dirt: 0.34, repeat: [2, 2] }));
const metalMat = (color = "#3A3E46", rough = 0.42, seed = 9) => cached(`metal${color}${rough}${seed}`, () =>
  presetMaterial("paintedMetal", { color: new THREE.Color(color).getHex(), seed, roughness: rough, dirt: 0.3, metalness: 0.55, repeat: [1, 1] }));
const woodMat = (dark = false) => cached(`wood${dark}`, () => {
  const tex = woodTex(dark).clone(); tex.needsUpdate = true;
  const m = presetMaterial("wood", { color: dark ? 0x6A4A2E : 0x9A764E, seed: dark ? 21 : 22, repeat: [1.6, 1.2], dirt: 0.4, roughness: 0.82 });
  m.map = tex; m.bumpMap = tex; m.bumpScale = 0.35;
  return m;
});
const wallMat = (base: string, seed = 3) => cached(`wall${base}${seed}`, () => {
  const tex = plasterTex(base).clone(); tex.needsUpdate = true; tex.repeat.set(3, 2);
  const m = presetMaterial("wall", { color: new THREE.Color(base).getHex(), seed, repeat: [3, 2], dirt: 0.36, roughness: 0.94 });
  m.map = tex; m.bumpMap = tex; m.bumpScale = 0.3;
  return m;
});
const floorMat = (kind: "tileWarm" | "tileCool" | "concrete" | "woodFloor") => cached(`floor${kind}`, () => {
  const tex = (kind === "concrete" ? concreteTex()
    : kind === "woodFloor" ? woodTex(false)
    : tileTex(kind === "tileWarm" ? "#C8B294" : "#9FB4B2", "#6E6258")).clone();
  tex.needsUpdate = true; tex.repeat.set(kind === "woodFloor" ? 4 : 5, 5);
  return new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.3, roughness: 0.9 });
});
const fabricMat = (base: string) => cached(`fabric${base}`, () => {
  const tex = fabricTex(base).clone(); tex.needsUpdate = true; tex.repeat.set(3, 1);
  const m = presetMaterial("foliage", { color: new THREE.Color(base).getHex(), seed: 31, repeat: [3, 1], dirt: 0.42, roughness: 0.96 });
  m.map = tex; m.bumpMap = tex; m.bumpScale = 0.45;
  return m;
});
const glassMat = (color = "#BFD8DE", opacity = 0.5) =>
  new THREE.MeshStandardMaterial({
    color, roughness: 0.14, metalness: 0.05, transparent: true, opacity,
    emissive: color, emissiveIntensity: 0.14, side: THREE.DoubleSide,
  });
const glowMat = (color: string, intensity = 1.4) =>
  new THREE.MeshStandardMaterial({
    color, emissive: color, emissiveIntensity: intensity, roughness: 0.4,
  });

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
const cyl = (g: THREE.Group, rt: number, rb: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 20) =>
  mesh(g, new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z);
const cone = (g: THREE.Group, r: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 18) =>
  mesh(g, new THREE.ConeGeometry(r, h, seg), mat, x, y, z);
const sph = (g: THREE.Group, r: number, mat: THREE.Material, x = 0, y = 0, z = 0, sy = 1) => {
  const m = mesh(g, new THREE.SphereGeometry(r, 18, 14), mat, x, y, z); m.scale.y = sy; return m;
};
const torus = (g: THREE.Group, r: number, tube: number, mat: THREE.Material, x = 0, y = 0, z = 0) =>
  mesh(g, new THREE.TorusGeometry(r, tube, 12, 36), mat, x, y, z);
const contact = (g: THREE.Group, x: number, y: number, z: number, radius: number, opacity = 0.34) => {
  const s = makeContactShadow(radius, opacity); s.position.set(x, y + 0.012, z); g.add(s); return s;
};
const grp = (g: THREE.Group, x = 0, y = 0, z = 0, ry = 0) => {
  const p = new THREE.Group(); p.position.set(x, y, z); p.rotation.y = ry; g.add(p); return p;
};

// ---------------------------------------------------------------- room life
function dustMotes(g: THREE.Group, count: number, seed: number): Updater {
  const r = rng(seed);
  const mat = new THREE.MeshBasicMaterial({ color: "#F2E3BC", transparent: true, opacity: 0.45 });
  const pts: Array<{ m: THREE.Mesh; x: number; y: number; z: number; ph: number }> = [];
  for (let i = 0; i < count; i++) {
    const mm = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), mat);
    const x = (r() - 0.5) * 7, y = 0.6 + r() * 5.6, z = -2.4 + r() * 5.4;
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
function steam(g: THREE.Group, x: number, y: number, z: number, seed: number, scale = 1): Updater {
  const puffs: Array<{ m: THREE.Mesh; ph: number }> = [];
  const r = rng(seed);
  for (let i = 0; i < 7; i++) {
    const mm = new THREE.Mesh(new THREE.SphereGeometry(0.3 * scale, 12, 10),
      new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.32 }));
    mm.castShadow = false; g.add(mm);
    puffs.push({ m: mm, ph: r() });
  }
  return (t) => {
    for (const p of puffs) {
      const k = frac(t * 0.22 + p.ph);
      p.m.position.set(x + Math.sin((k * 5 + p.ph * 9)) * 0.16 * scale,
        y + k * 1.5 * scale, z);
      const s = (0.5 + k * 1.1) * scale;
      p.m.scale.set(s, s * 0.8, s);
      (p.m.material as THREE.MeshBasicMaterial).opacity = 0.34 * (1 - k);
    }
  };
}
function hangingLamp(g: THREE.Group, x: number, z: number, shade: string, seed: number): Updater {
  const pivot = grp(g, x, 7.6, z);
  cyl(pivot, 0.03, 0.03, 1.7, metalMat("#2E2A24"), 0, -0.85, 0, 8);
  cone(pivot, 0.62, 0.55, plainMat(shade, 0.55, seed), 0, -1.85, 0, 24);
  const bulb = sph(pivot, 0.17, glowMat("#FFE9B0", 2.2), 0, -2.08, 0);
  bulb.castShadow = false;
  return (t) => { pivot.rotation.z = Math.sin(t * 0.9 + seed) * 0.045; pivot.rotation.x = Math.cos(t * 0.7 + seed) * 0.03; };
}
function wallFan(g: THREE.Group, x: number, y: number, z: number, seed: number): Updater {
  const p = grp(g, x, y, z);
  torus(p, 0.78, 0.05, metalMat("#4A4E54"), 0, 0, 0);
  const blades = grp(p, 0, 0, 0.04);
  for (let i = 0; i < 4; i++) {
    const b = box(blades, 0.34, 0.66, 0.04, plainMat("#7A8288", 0.6, seed + i), 0, 0.38, 0);
    const holder = grp(blades, 0, 0, 0); holder.rotation.z = i * Math.PI / 2; holder.add(b);
    b.position.set(0, 0.38, 0); b.rotation.y = 0.5;
  }
  sph(p, 0.16, metalMat("#2E3238"), 0, 0, 0.1);
  box(p, 0.18, 0.9, 0.18, metalMat("#3A3E46"), 0, -1.1, -0.15);
  return (t) => { blades.rotation.z = t * 7.5 + seed; };
}
type RoomKind = "kitchen" | "factory" | "lab" | "radar";
function room(g: THREE.Group, kind: RoomKind, seed: number): Updater[] {
  const pal = {
    kitchen: { wall: "#E4D6BC", floor: "tileWarm" as const, trim: "#7A5A3E", win: "#FFF0C8" },
    factory: { wall: "#9A8E74", floor: "concrete" as const, trim: "#4E4A3A", win: "#FFE2A8" },
    lab: { wall: "#B8C4BC", floor: "tileCool" as const, trim: "#3E5248", win: "#E4F2E8" },
    radar: { wall: "#6E7268", floor: "concrete" as const, trim: "#33382E", win: "#F2D9A0" },
  }[kind];
  const floor = mesh(g, new THREE.PlaneGeometry(26, 22), floorMat(pal.floor), 0, 0, 2);
  floor.rotation.x = -Math.PI / 2; floor.castShadow = false;
  box(g, 16, 9.5, 0.4, wallMat(pal.wall, seed), 0, 4.75, -3.7);
  const lw = box(g, 0.4, 9.5, 12, wallMat(pal.wall, seed + 1), -4.6, 4.75, 1.4);
  const rw = box(g, 0.4, 9.5, 12, wallMat(pal.wall, seed + 2), 4.6, 4.75, 1.4);
  lw.castShadow = rw.castShadow = false;
  box(g, 16, 0.5, 0.5, plainMat(pal.trim, 0.8, seed), 0, 0.25, -3.42);
  // jendela tinggi berkisi, cahaya masuk, tanpa tulisan apa pun
  for (const wx of [-2.9, 2.9]) {
    const wg = grp(g, wx, 5.9, -3.46);
    const pane = box(wg, 2.0, 2.7, 0.08, glowMat(pal.win, 0.85), 0, 0, 0);
    pane.castShadow = false;
    box(wg, 2.2, 0.16, 0.16, plainMat(pal.trim, 0.7, seed), 0, 1.42, 0.05);
    box(wg, 2.2, 0.16, 0.16, plainMat(pal.trim, 0.7, seed), 0, -1.42, 0.05);
    box(wg, 0.16, 2.9, 0.16, plainMat(pal.trim, 0.7, seed), -1.08, 0, 0.05);
    box(wg, 0.16, 2.9, 0.16, plainMat(pal.trim, 0.7, seed), 1.08, 0, 0.05);
    box(wg, 0.09, 2.7, 0.12, plainMat(pal.trim, 0.7, seed), 0, 0, 0.05);
    box(wg, 2.0, 0.09, 0.12, plainMat(pal.trim, 0.7, seed), 0, 0.45, 0.05);
    box(wg, 2.0, 0.09, 0.12, plainMat(pal.trim, 0.7, seed), 0, -0.45, 0.05);
  }
  // balok langit-langit
  for (const bx of [-3.2, 0, 3.2]) box(g, 0.34, 0.4, 11, plainMat(pal.trim, 0.85, seed + 3), bx, 7.85, 1.2);
  // Lapisan foreground dekat kamera di tepi frame: lampu gantung
  // dan daun tanaman. Saat kamera orbit, lapisan ini menyapu
  // berlawanan dengan dinding belakang, parallax langsung terbaca.
  for (const fx of [-3.45, 3.45]) {
    const fg = grp(g, fx, 0, 3.4);
    cyl(fg, 0.025, 0.025, 2.4, metalMat("#241F18"), 0, 7.4, 0, 8);
    cone(fg, 0.52, 0.48, plainMat("#2E2620", 0.7, seed + 21), 0, 6.45, 0, 24);
    const fbulb = sph(fg, 0.13, glowMat("#FFE9B0", 2.0), 0, 6.22, 0);
    fbulb.castShadow = false;
    cyl(fg, 0.32, 0.24, 0.55, plainMat("#4A3428", 0.85, seed + 22), 0, 0.28, 0, 16);
    for (let i = 0; i < 6; i++) {
      const lf = cone(fg, 0.14, 1.05, plainMat("#33482C", 0.92, seed + 23 + i),
        Math.cos(i * 1.05) * 0.22, 1.0, Math.sin(i * 1.05) * 0.22, 8);
      lf.rotation.z = Math.cos(i * 1.05) * 0.55;
      lf.rotation.x = Math.sin(i * 1.05) * 0.4;
    }
  }
  const ups: Updater[] = [dustMotes(g, 26, seed + 7)];
  ups.push(hangingLamp(g, -1.7, 0.6, kind === "kitchen" ? "#B84A32" : "#3E5248", seed + 11));
  ups.push(hangingLamp(g, 1.9, -0.8, kind === "kitchen" ? "#2E6E6A" : "#5A4A32", seed + 13));
  if (kind === "factory" || kind === "lab") ups.push(wallFan(g, 3.35, 5.5, -3.3, seed + 17));
  return ups;
}
function counter(g: THREE.Group, w: number, topY: number, z: number, body: string, top: string, seed: number) {
  const p = grp(g, 0, 0, z);
  box(p, w, topY - 0.18, 1.7, plainMat(body, 0.8, seed), 0, (topY - 0.18) / 2, 0);
  box(p, w + 0.3, 0.18, 1.95, plainMat(top, 0.5, seed + 1), 0, topY - 0.09, 0);
  const doors = Math.max(2, Math.round(w / 1.6));
  for (let i = 0; i < doors; i++) {
    const dx = -w / 2 + (i + 0.5) * (w / doors);
    box(p, w / doors - 0.22, topY - 0.75, 0.07, plainMat(body, 0.72, seed + 2 + i), dx, (topY - 0.4) / 2, 0.88);
    const knob = sph(p, 0.07, metalMat("#8A7A52", 0.35), dx + w / doors / 2 - 0.3, topY - 0.62, 0.96);
    knob.castShadow = false;
  }
  return p;
}
function shelfJars(g: THREE.Group, x: number, y: number, z: number, seed: number, colors: string[]) {
  const p = grp(g, x, y, z);
  box(p, 3.4, 0.12, 0.8, woodMat(true), 0, 0, 0);
  box(p, 0.12, 0.5, 0.7, metalMat("#3A3E46"), -1.5, -0.3, 0);
  box(p, 0.12, 0.5, 0.7, metalMat("#3A3E46"), 1.5, -0.3, 0);
  const r = rng(seed);
  for (let i = 0; i < 6; i++) {
    const jx = -1.45 + i * 0.58, jh = 0.5 + r() * 0.45;
    cyl(p, 0.21, 0.23, jh, plainMat(colors[i % colors.length], 0.55, seed + i), jx, 0.06 + jh / 2, (r() - 0.5) * 0.2, 16);
    cyl(p, 0.23, 0.23, 0.09, metalMat("#6E6258", 0.4), jx, 0.1 + jh, (r() - 0.5) * 0.2, 16);
  }
  return p;
}
function crateStack(g: THREE.Group, x: number, z: number, seed: number, n = 3) {
  const p = grp(g, x, 0, z);
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const c = grp(p, (r() - 0.5) * 0.24, i * 0.92, (r() - 0.5) * 0.2, (r() - 0.5) * 0.22);
    box(c, 1.7, 0.86, 1.15, woodMat(i % 2 === 0), 0, 0.43, 0);
    box(c, 1.76, 0.14, 1.21, woodMat(true), 0, 0.8, 0);
    box(c, 1.76, 0.14, 1.21, woodMat(true), 0, 0.08, 0);
    box(c, 0.5, 0.3, 0.04, plainMat("#5A6442", 0.9, seed + i), 0, 0.45, 0.6);
  }
  contact(g, x, 0, z, 1.25);
  return p;
}

// ---------------------------------------------------------------- hero props
// Microwave dapur: pintu berengsel membuka, piringan berputar,
// lampu dalam menyala, mangkuk popcorn di dalam. Tanpa angka
// atau tulisan di panel, hanya kenop dan titik lampu.
function microwave(g: THREE.Group, x: number, y: number, z: number, s: number,
  bodyColor: string, seed: number): { p: THREE.Group; update: Updater } {
  const p = grp(g, x, y, z);
  p.scale.setScalar(s);
  const body = plainMat(bodyColor, 0.42, seed);
  box(p, 3.1, 1.95, 2.0, body, 0, 0.98, 0);
  box(p, 3.16, 0.14, 2.06, metalMat("#2E3238", 0.4), 0, 1.99, 0);
  for (const fx of [-1.3, 1.3]) cyl(p, 0.11, 0.13, 0.12, metalMat("#22262C"), fx, 0.02, 0.8, 10);
  // rongga dalam
  const cavityBack = box(p, 2.05, 1.5, 0.1, glowMat("#FFD98A", 0.85), -0.38, 1.0, -0.55);
  cavityBack.castShadow = false;
  box(p, 2.05, 1.5, 0.06, plainMat("#F4ECD8", 0.55, seed + 1), -0.38, 1.0, -0.48);
  for (let i = 0; i < 6; i++) {
    box(p, 0.5, 0.05, 0.06, metalMat("#3A3E46", 0.45), 1.56, 1.62 - i * 0.17, 0.45);
    box(p, 0.06, 0.05, 0.9, metalMat("#3A3E46", 0.45), -0.9 + i * 0.34, 2.03, 0.35);
  }
  box(p, 3.12, 0.16, 0.06, plainMat("#D84A32", 0.5, seed + 8), 0, 0.18, 1.01);
  box(p, 2.05, 0.1, 1.5, plainMat("#D8D0BC", 0.6, seed + 2), -0.38, 0.28, 0);
  box(p, 2.05, 0.1, 1.5, plainMat("#D8D0BC", 0.6, seed + 3), -0.38, 1.72, 0);
  box(p, 0.1, 1.5, 1.5, plainMat("#D8D0BC", 0.6, seed + 4), -1.42, 1.0, 0);
  const innerLight = box(p, 0.5, 0.08, 0.3, glowMat("#FFD98A", 2.4), -0.38, 1.64, 0.3);
  innerLight.castShadow = false;
  // piringan putar plus mangkuk
  const turn = grp(p, -0.38, 0.36, 0.12);
  cyl(turn, 0.78, 0.78, 0.07, glassMat("#D8E4E2", 0.65), 0, 0, 0, 28);
  cyl(turn, 0.2, 0.26, 0.12, plainMat("#B8B0A0", 0.6, seed), 0, -0.08, 0, 14);
  const bowl = grp(turn, 0.18, 0.04, 0);
  cyl(bowl, 0.52, 0.34, 0.34, plainMat("#B84A32", 0.5, seed + 5), 0, 0.17, 0, 24);
  const r = rng(seed + 9);
  for (let i = 0; i < 14; i++) {
    const a = r() * 6.28, rr = r() * 0.36;
    sph(bowl, 0.13 + r() * 0.06, plainMat("#F6EED8", 0.95, seed + i),
      Math.cos(a) * rr, 0.36 + r() * 0.14, Math.sin(a) * rr, 0.85);
  }
  // pintu berengsel kiri
  const hinge = grp(p, -1.48, 1.0, 1.02);
  const door = grp(hinge, 1.1, 0, 0);
  const doorFrame = metalMat("#22262C", 0.38, seed + 7);
  box(door, 2.2, 0.24, 0.14, doorFrame, 0, 0.74, 0);
  box(door, 2.2, 0.24, 0.14, doorFrame, 0, -0.74, 0);
  box(door, 0.24, 1.66, 0.14, doorFrame, -0.99, 0, 0);
  box(door, 0.24, 1.66, 0.14, doorFrame, 0.99, 0, 0);
  const winTex = meshDoorTex().clone(); winTex.needsUpdate = true;
  const winMesh = mesh(door, new THREE.PlaneGeometry(1.78, 1.28),
    new THREE.MeshStandardMaterial({ map: winTex, roughness: 0.25, metalness: 0.25,
      transparent: true, opacity: 0.62, emissive: "#FFC46A", emissiveIntensity: 0.38,
      side: THREE.DoubleSide }), 0, 0, 0.02);
  winMesh.castShadow = false;
  const doorGlow = box(door, 1.7, 1.2, 0.03, glowMat("#FFD98A", 0.55), 0, 0, -0.06);
  doorGlow.castShadow = false;
  (doorGlow.material as THREE.MeshStandardMaterial).transparent = true;
  (doorGlow.material as THREE.MeshStandardMaterial).opacity = 0.22;
  const handle = cyl(door, 0.055, 0.055, 1.3, metalMat("#8A929A", 0.3), 1.02, 0, 0.22, 12);
  handle.rotation.x = 0;
  box(door, 0.1, 0.12, 0.22, metalMat("#8A929A", 0.3), 1.02, 0.62, 0.1);
  box(door, 0.1, 0.12, 0.22, metalMat("#8A929A", 0.3), 1.02, -0.62, 0.1);
  // panel kanan: kenop dan titik lampu, tanpa angka
  box(p, 0.72, 1.66, 0.08, plainMat("#2A2E34", 0.45, seed + 6), 1.14, 1.0, 1.0);
  const knob1 = cyl(p, 0.21, 0.21, 0.14, metalMat("#C8CCD2", 0.3), 1.14, 0.52, 1.08, 22);
  knob1.rotation.x = Math.PI / 2;
  const knob2 = cyl(p, 0.15, 0.15, 0.12, metalMat("#8A929A", 0.3), 1.14, 1.02, 1.08, 20);
  knob2.rotation.x = Math.PI / 2;
  const dots: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const d = sph(p, 0.045, glowMat(i % 2 ? "#7AD8A8" : "#FFB84A", 1.8), 0.94 + i * 0.14, 1.5, 1.06);
    d.castShadow = false; dots.push(d);
  }
  box(p, 0.5, 0.1, 0.05, glowMat("#3E7A6A", 0.9), 1.14, 1.3, 1.05);
  contact(g, x, y, z + 0.4 * s, 1.9 * s, 0.3);
  const update: Updater = (t, u = 0.5) => {
    const open = smooth(win(u, 0.12, 0.55)) - smooth(win(u, 0.86, 1)) * 0.55;
    hinge.rotation.y = -open * 0.72 + Math.sin(t * 1.4 + seed) * 0.03;
    turn.rotation.y = t * 1.9;
    knob1.rotation.z = t * 0.5;
    dots.forEach((d, i) => {
      const m = d.material as THREE.MeshStandardMaterial;
      m.emissiveIntensity = 1.2 + Math.sin(t * 4 + i * 1.7) * 0.9;
    });
    p.position.y = y + Math.abs(Math.sin(t * 2.2 + seed)) * 0.015;
  };
  return { p, update };
}
// Gulungan lakban kain hijau zaitun plus strip yang terurai.
function tapeRoll(g: THREE.Group, x: number, y: number, z: number, s: number, seed: number) {
  const p = grp(g, x, y, z);
  p.scale.setScalar(s);
  const roll = grp(p, 0, 0, 0);
  const outer = cyl(roll, 0.72, 0.72, 0.62, fabricMat("#5A6442"), 0, 0, 0, 36);
  outer.rotation.x = Math.PI / 2;
  const core = cyl(roll, 0.4, 0.4, 0.66, plainMat("#C8B294", 0.9, seed), 0, 0, 0, 28);
  core.rotation.x = Math.PI / 2;
  const hole = cyl(roll, 0.3, 0.3, 0.7, plainMat("#3A3428", 0.95, seed + 1), 0, 0, 0, 24);
  hole.rotation.x = Math.PI / 2;
  for (const zz of [-0.33, 0.33]) {
    const ring = torus(roll, 0.56, 0.045, fabricMat("#6E7A52"), 0, 0, zz);
    ring.castShadow = false;
  }
  return { p, roll };
}
// Kotak amunisi kayu: tutup berengsel, peluru kuningan di dalam,
// strip lakban menyegel melintasi tutup.
function ammoCrate(g: THREE.Group, x: number, y: number, z: number, s: number, seed: number) {
  const p = grp(g, x, y, z);
  p.scale.setScalar(s);
  box(p, 2.6, 1.15, 1.6, woodMat(false), 0, 0.58, 0);
  for (const yy of [0.16, 0.58, 1.0]) box(p, 2.68, 0.16, 1.68, woodMat(true), 0, yy, 0);
  for (const xx of [-1.24, 1.24]) box(p, 0.16, 1.2, 1.68, woodMat(true), xx, 0.6, 0);
  box(p, 0.9, 0.42, 0.04, plainMat("#5A6442", 0.9, seed), 0, 0.58, 0.83);
  for (const xx of [-0.85, 0.85]) {
    const latch = box(p, 0.22, 0.34, 0.08, metalMat("#4A4E54", 0.35), xx, 1.08, 0.84);
    latch.rotation.x = 0.15;
  }
  // peluru di dalam, terlihat saat tutup terbuka
  const r = rng(seed + 4);
  for (let i = 0; i < 9; i++) {
    const sx = -0.95 + (i % 5) * 0.46, sz = -0.38 + Math.floor(i / 5) * 0.72;
    cyl(p, 0.11, 0.13, 0.62, metalMat("#B8923E", 0.32), sx + (r() - 0.5) * 0.06, 1.32, sz, 12);
    cone(p, 0.11, 0.34, metalMat("#8A6A42", 0.35), sx, 1.8, sz, 12);
  }
  const lidHinge = grp(p, 0, 1.18, -0.8);
  const lid = grp(lidHinge, 0, 0, 0.8);
  box(lid, 2.68, 0.16, 1.68, woodMat(true), 0, 0.08, 0);
  box(lid, 2.68, 0.1, 0.3, woodMat(false), 0, 0.2, -0.6);
  box(lid, 2.68, 0.1, 0.3, woodMat(false), 0, 0.2, 0.6);
  // strip lakban melintasi tutup, skala x tumbuh saat menyegel
  const strip = box(p, 1, 0.05, 0.52, fabricMat("#5A6442"), 0, 1.42, 0);
  strip.scale.x = 0.001;
  const stripFront = box(p, 0.52, 1, 0.05, fabricMat("#646E4A"), 0, 0.95, 0.86);
  stripFront.scale.y = 0.001;
  contact(g, x, y, z + 0.3 * s, 1.7 * s, 0.32);
  return { p, lidHinge, strip, stripFront };
}
// Botol lem super modern, hanya untuk hook dan penutup.
function glueBottle(g: THREE.Group, x: number, y: number, z: number, s: number, seed: number) {
  const p = grp(g, x, y, z);
  p.scale.setScalar(s);
  cyl(p, 0.42, 0.48, 1.25, plainMat("#F2EEE2", 0.45, seed), 0, 0.63, 0, 24);
  cyl(p, 0.44, 0.44, 0.5, plainMat("#D84A32", 0.55, seed + 1), 0, 0.58, 0, 24);
  cyl(p, 0.44, 0.44, 0.14, plainMat("#F2B83E", 0.55, seed + 2), 0, 0.9, 0, 24);
  cyl(p, 0.3, 0.4, 0.34, plainMat("#F2EEE2", 0.45, seed + 3), 0, 1.42, 0, 20);
  cone(p, 0.24, 0.72, plainMat("#D84A32", 0.5, seed + 4), 0, 1.95, 0, 20);
  cyl(p, 0.05, 0.09, 0.3, plainMat("#F2B83E", 0.5, seed + 5), 0, 2.42, 0, 12);
  const drop = sph(p, 0.09, glassMat("#D8ECF2", 0.75), 0, 2.62, 0, 1.35);
  contact(g, x, y, z + 0.2 * s, 0.62 * s, 0.3);
  const update: Updater = (t) => {
    p.rotation.z = Math.sin(t * 2.4 + seed) * 0.035;
    drop.position.y = 2.6 + Math.sin(t * 3.1 + seed) * 0.05;
    const ds = 1 + Math.sin(t * 3.1 + seed) * 0.22;
    drop.scale.set(ds, ds * 1.35, ds);
  };
  return { p, update };
}
// Cetakan plastik bening bidikan senjata: rangka akrilik, cincin,
// garis silang di dalam cincin, di atas dudukan lab.
function sightPiece(g: THREE.Group, x: number, y: number, z: number, s: number, seed: number) {
  const p = grp(g, x, y, z);
  p.scale.setScalar(s);
  const acrylic = metalMat("#1F5A56", 0.38, seed + 3);
  const paneMat = glassMat("#A8D8E8", 0.3);
  box(p, 1.7, 0.14, 0.9, metalMat("#3A3E46", 0.4), 0, 0.07, 0);
  box(p, 0.14, 0.85, 0.14, metalMat("#4A4E54", 0.4), -0.62, 0.55, 0);
  box(p, 0.14, 0.85, 0.14, metalMat("#4A4E54", 0.4), 0.62, 0.55, 0);
  const frame = grp(p, 0, 1.45, 0);
  const pane = box(frame, 1.55, 1.5, 0.05, paneMat, 0, 0, -0.05);
  pane.castShadow = false;
  box(frame, 1.85, 0.17, 0.22, acrylic, 0, 0.82, 0);
  box(frame, 1.85, 0.17, 0.22, acrylic, 0, -0.82, 0);
  box(frame, 0.17, 1.85, 0.22, acrylic, -0.84, 0, 0);
  box(frame, 0.17, 1.85, 0.22, acrylic, 0.84, 0, 0);
  const ring = torus(frame, 0.54, 0.07, metalMat("#22262C", 0.35, seed + 4), 0, 0, 0.03);
  ring.castShadow = false;
  const crossMat = plainMat("#2E3238", 0.5, seed);
  box(frame, 1.08, 0.05, 0.07, crossMat, 0, 0, 0.05);
  box(frame, 0.05, 1.08, 0.07, crossMat, 0, 0, 0.05);
  sph(frame, 0.08, glowMat("#D84A32", 1.6), 0, 0, 0.08);
  const scopeTube = cyl(frame, 0.34, 0.38, 1.15, metalMat("#22262C", 0.35, seed + 12), 0, 0, -0.62, 24);
  scopeTube.rotation.x = Math.PI / 2;
  const scopeLens = cyl(frame, 0.3, 0.3, 0.06, glassMat("#7AB8D8", 0.75), 0, 0, -0.12, 24);
  scopeLens.rotation.x = Math.PI / 2;
  cyl(frame, 0.16, 0.16, 0.22, metalMat("#3A3E46", 0.35), 0, 1.02, -0.35, 16);
  const sideKnob = cyl(frame, 0.16, 0.16, 0.22, metalMat("#3A3E46", 0.35), 1.02, 0.25, -0.35, 16);
  sideKnob.rotation.z = Math.PI / 2;
  const glueDrop = sph(frame, 0.17, glassMat("#D8F2FA", 0.9), 0.42, -0.62, 0.16, 1.4);
  glueDrop.castShadow = false;
  const glueStrand = cyl(frame, 0.035, 0.055, 0.72, glassMat("#D8F2FA", 0.85), 0.42, -0.28, 0.16, 8);
  glueStrand.castShadow = false;
  for (const [cx, cy] of [[-0.8, 0.78], [0.8, 0.78], [-0.8, -0.78], [0.8, -0.78]] as Array<[number, number]>) {
    const bolt = cyl(frame, 0.09, 0.09, 0.22, metalMat("#8A929A", 0.3), cx, cy, 0, 12);
    bolt.rotation.x = Math.PI / 2;
  }
  contact(g, x, y, z + 0.2 * s, 1.05 * s, 0.3);
  return { p, frame };
}
// Magnetron radar: tabung tembaga bersirip di kabinet, inti
// menyala, cincin gelombang mengembang.
function magnetron(g: THREE.Group, x: number, y: number, z: number, s: number, seed: number) {
  const p = grp(g, x, y, z);
  p.scale.setScalar(s);
  box(p, 2.5, 1.5, 1.7, plainMat("#4A5244", 0.6, seed), 0, 0.75, 0);
  box(p, 2.56, 0.14, 1.76, metalMat("#33382E", 0.45), 0, 1.55, 0);
  for (let i = 0; i < 4; i++) {
    const d = sph(p, 0.055, glowMat(i % 2 ? "#FFB84A" : "#7AD8A8", 1.7), -0.85 + i * 0.3, 1.28, 0.88);
    d.castShadow = false;
  }
  const dial = cyl(p, 0.3, 0.3, 0.12, metalMat("#C8CCD2", 0.3), 0.82, 0.72, 0.88, 22);
  dial.rotation.x = Math.PI / 2;
  box(p, 0.05, 0.26, 0.05, plainMat("#D84A32", 0.5, seed), 0.82, 0.86, 0.96);
  const tube = grp(p, -0.15, 1.62, 0);
  cyl(tube, 0.62, 0.68, 1.7, metalMat("#A86A3E", 0.34), 0, 0.85, 0, 28);
  for (let i = 0; i < 7; i++) {
    cyl(tube, 0.88, 0.88, 0.07, metalMat("#8A5632", 0.4, seed + i), 0, 0.28 + i * 0.2, 0, 30);
  }
  box(tube, 0.85, 0.55, 0.7, metalMat("#6E6258", 0.38), 0.95, 0.75, 0);
  cyl(tube, 0.4, 0.55, 0.34, metalMat("#6E6258", 0.35), 0, 1.86, 0, 22);
  cyl(tube, 0.07, 0.07, 0.85, metalMat("#C8CCD2", 0.28), 0, 2.42, 0, 10);
  sph(tube, 0.15, glowMat("#FFD98A", 2.4), 0, 2.9, 0);
  const core = sph(tube, 0.24, glowMat("#FF9A3E", 1.9), 0, 0.9, 0.68, 1.25);
  core.castShadow = false;
  // kabel melengkung ke kabinet
  const cablePts = [new THREE.Vector3(0.55, 1.2, 0.3), new THREE.Vector3(1.25, 0.7, 0.55),
    new THREE.Vector3(1.15, -0.5, 0.6), new THREE.Vector3(0.8, -1.1, 0.5)];
  const cable = mesh(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cablePts), 20, 0.06, 8),
    plainMat("#22262C", 0.7, seed + 2), -0.15, 1.62, 0);
  cable.castShadow = false;
  // cincin gelombang
  const waves: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const w = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 44),
      new THREE.MeshBasicMaterial({ color: "#FFC46A", transparent: true, opacity: 0.7 }));
    w.position.set(-0.15, 2.55, 0.4); w.castShadow = false;
    p.add(w); waves.push(w);
  }
  contact(g, x, y, z + 0.3 * s, 1.7 * s, 0.32);
  const update: Updater = (t) => {
    tube.rotation.y = Math.sin(t * 0.8 + seed) * 0.14;
    const pulse = 1 + Math.sin(t * 6 + seed) * 0.16;
    core.scale.set(pulse, pulse * 1.25, pulse);
    waves.forEach((w, i) => {
      const k = frac(t * 0.42 + i * 0.25);
      const sc = 0.55 + k * 2.5;
      w.scale.set(sc, sc, 1);
      w.position.z = 0.4 + k * 1.5;
      (w.material as THREE.MeshBasicMaterial).opacity = 0.75 * (1 - k);
    });
  };
  return { p, update };
}
// Batang cokelat beruas, bungkus foil terbuka, lelehan menetes.
function chocolate(g: THREE.Group, x: number, y: number, z: number, s: number, seed: number) {
  const p = grp(g, x, y, z);
  p.scale.setScalar(s);
  p.rotation.x = -0.32;
  const choc = plainMat("#4A2A18", 0.42, seed);
  const bar = grp(p, 0, 0, 0);
  box(bar, 1.15, 2.1, 0.24, choc, 0, 1.05, 0);
  for (let row = 0; row < 5; row++) for (let col = 0; col < 2; col++) {
    box(bar, 0.46, 0.34, 0.1, plainMat("#5A3620", 0.38, seed + row * 2 + col),
      -0.27 + col * 0.54, 0.28 + row * 0.4, 0.15);
  }
  // bungkus foil di bawah, terlipat terbuka
  const foil = metalMat("#C8CCD2", 0.28);
  box(p, 1.3, 0.75, 0.3, foil, 0, 0.28, -0.04);
  const flapL = box(p, 0.55, 0.7, 0.05, foil, -0.85, 0.35, 0.12); flapL.rotation.z = 0.7;
  const flapR = box(p, 0.55, 0.7, 0.05, foil, 0.85, 0.35, 0.12); flapR.rotation.z = -0.7;
  box(p, 1.34, 0.3, 0.34, plainMat("#8A2E3E", 0.55, seed + 3), 0, 0.62, -0.02);
  // lelehan: genangan plus tetes memanjang di sisi batang
  const pool = cyl(p, 0.85, 0.95, 0.09, plainMat("#3E2212", 0.3, seed + 4), 0, -0.28, 0.35, 26);
  const drips: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const d = sph(p, 0.11, plainMat("#4A2A18", 0.3, seed + i), -0.45 + i * 0.23, 1.9 - i * 0.22, 0.2, 1.6);
    drips.push(d);
  }
  const update: Updater = (t, u = 0.5) => {
    const melt = 0.35 + smooth(u) * 0.85;
    pool.scale.set(melt, 1, melt);
    bar.scale.y = 1 - smooth(u) * 0.13;
    bar.rotation.z = Math.sin(t * 1.6 + seed) * 0.03 + smooth(u) * 0.06;
    drips.forEach((d, i) => {
      const k = frac(t * 0.3 + i * 0.21);
      d.position.y = 2.0 - i * 0.18 - k * (0.7 + smooth(u) * 0.9);
      d.scale.set(1 - k * 0.3, 1.6 + k * 1.6, 1 - k * 0.3);
    });
    p.position.y = y + Math.sin(t * 2 + seed) * 0.03;
  };
  return { p, update };
}
// Mangkuk popcorn: biji meletup jadi puffs bergantian.
function popcornBowl(g: THREE.Group, x: number, y: number, z: number, s: number, seed: number) {
  const p = grp(g, x, y, z);
  p.scale.setScalar(s);
  cyl(p, 0.95, 0.55, 0.62, plainMat("#2E6E6A", 0.5, seed), 0, 0.31, 0, 26);
  cyl(p, 0.98, 0.98, 0.1, plainMat("#F2B83E", 0.55, seed + 1), 0, 0.62, 0, 26);
  const r = rng(seed + 6);
  const kernels: Array<{ m: THREE.Mesh; x: number; z: number; ph: number }> = [];
  for (let i = 0; i < 16; i++) {
    const a = r() * 6.28, rr = r() * 0.62;
    const kx = Math.cos(a) * rr, kz = Math.sin(a) * rr;
    const m = sph(p, 0.17, plainMat("#F6EED8", 0.95, seed + i), kx, 0.72, kz, 0.85);
    kernels.push({ m, x: kx, z: kz, ph: r() });
  }
  contact(g, x, y, z + 0.2 * s, 1.05 * s, 0.3);
  const update: Updater = (t) => {
    for (const k of kernels) {
      const cyc = frac(t * 0.45 + k.ph);
      const pop = cyc < 0.18 ? Math.sin(cyc / 0.18 * Math.PI) : 0;
      k.m.position.y = 0.72 + pop * 0.55;
      const sc = cyc < 0.1 ? 0.45 + cyc * 5.5 : 1;
      k.m.scale.set(sc, sc * 0.85, sc);
      k.m.rotation.y = t * (1 + k.ph) + k.ph * 9;
    }
    p.rotation.z = Math.sin(t * 3 + seed) * 0.02;
  };
  return { p, update };
}

// ---------------------------------------------------------------- scenes
// S01 hook: dapur rumah, microwave besar terbuka cokelat meleleh
// di depannya, gulungan lakban dan botol lem foreground.
export function makeEnvHook(): Asset3D {
  const g = new THREE.Group();
  const ups = room(g, "kitchen", 101);
  counter(g, 7.6, 1.55, -1.15, "#8A6844", "#E8DCC2", 102);
  shelfJars(g, -2.5, 4.6, -3.15, 103, ["#B84A32", "#2E6E6A", "#F2B83E", "#7A4A6E"]);
  shelfJars(g, 2.6, 4.6, -3.15, 104, ["#2E6E6A", "#F2B83E", "#B84A32", "#4A6E8A"]);
  const mw = microwave(g, 0, 1.55, -0.9, 1.05, "#E8E0CC", 105);
  ups.push(mw.update);
  const choc = chocolate(g, -1.95, 1.85, 0.55, 0.78, 106);
  ups.push(choc.update);
  const tape = tapeRoll(g, 1.85, 2.1, 0.65, 0.85, 107);
  const glue = glueBottle(g, 1.95, 1.55, -0.15, 0.78, 108);
  ups.push(glue.update);
  const kettle = grp(g, -2.55, 1.55, -1.0);
  cyl(kettle, 0.42, 0.52, 0.85, metalMat("#8A929A", 0.3), 0, 0.43, 0, 20);
  cone(kettle, 0.3, 0.3, metalMat("#6E767E", 0.3), 0, 1.0, 0, 18);
  const spout = cyl(kettle, 0.09, 0.14, 0.6, metalMat("#8A929A", 0.3), 0.55, 0.72, 0, 10);
  spout.rotation.z = -0.8;
  ups.push(steam(g, -2.0, 2.75, -1.0, 109, 0.8));
  const plant = grp(g, 2.85, 1.55, -1.2);
  cyl(plant, 0.34, 0.26, 0.55, plainMat("#B85A3E", 0.8, 110), 0, 0.28, 0, 16);
  const leaves: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const lf = cone(plant, 0.16, 0.95, plainMat("#4E7A3E", 0.9, 111 + i),
      Math.cos(i * 0.9) * 0.22, 0.95, Math.sin(i * 0.9) * 0.22, 8);
    lf.rotation.z = Math.cos(i * 0.9) * 0.45; leaves.push(lf);
  }
  ups.push((t, u = 0.5) => {
    tape.roll.rotation.z = t * 1.6;
    tape.p.position.y = 2.1 + Math.abs(Math.sin(t * 2.6)) * 0.12;
    tape.p.rotation.y = Math.sin(t * 1.1) * 0.3;
    leaves.forEach((lf, i) => { lf.rotation.x = Math.sin(t * 1.8 + i) * 0.12; });
    void u;
  });
  return asset(g, combine(ups));
}
// S02 nomor tiga: pabrik amunisi, gulungan lakban raksasa
// menggelinding masuk, kotak amunisi menunggu di meja.
export function makeEnvTapeIntro(): Asset3D {
  const g = new THREE.Group();
  const ups = room(g, "factory", 201);
  counter(g, 7.8, 1.5, -1.3, "#5A5244", "#8A7A5E", 202);
  crateStack(g, -3.0, -2.2, 203, 3);
  crateStack(g, 3.05, -2.3, 204, 2);
  const crate = ammoCrate(g, -0.95, 1.5, -0.75, 1.0, 205);
  crate.lidHinge.rotation.x = -0.5;
  const tape = tapeRoll(g, 1.35, 2.65, 0.45, 1.3, 206);
  // strip longgar menjuntai dari gulungan
  const strip = box(g, 0.62, 1.5, 0.05, fabricMat("#646E4A"), 0.72, 1.95, 0.62);
  strip.rotation.z = 0.35;
  const shells = grp(g, 2.5, 1.5, -1.15);
  for (let i = 0; i < 4; i++) {
    cyl(shells, 0.13, 0.15, 0.8, metalMat("#B8923E", 0.32), -0.4 + i * 0.28, 0.4, 0, 12);
    cone(shells, 0.13, 0.4, metalMat("#8A6A42", 0.35), -0.4 + i * 0.28, 1.0, 0, 12);
  }
  ups.push((t, u = 0.5) => {
    const enter = smooth(win(u, 0, 0.7));
    tape.p.position.x = 2.6 - enter * 1.25;
    tape.p.position.y = 2.65 + Math.abs(Math.sin(t * 3.2)) * 0.1;
    tape.roll.rotation.z = -t * 2.4;
    tape.p.rotation.y = Math.sin(t * 1.3) * 0.22;
    strip.rotation.z = 0.35 + Math.sin(t * 2.8) * 0.14;
    strip.position.x = tape.p.position.x - 0.63;
    crate.lidHinge.rotation.x = -0.5 + Math.sin(t * 2.2) * 0.05;
  });
  return asset(g, combine(ups));
}
// S03 menyegel: gulungan berjalan melintasi kotak, strip lakban
// tumbuh menutup tutup, tutup menutup rapat.
export function makeEnvTapeSeal(): Asset3D {
  const g = new THREE.Group();
  const ups = room(g, "factory", 301);
  counter(g, 7.8, 1.45, -1.25, "#5A5244", "#8A7A5E", 302);
  crateStack(g, -3.05, -2.25, 303, 2);
  crateStack(g, 3.1, -2.2, 304, 3);
  const crate = ammoCrate(g, -0.15, 1.45, -0.55, 1.15, 305);
  const tape = tapeRoll(g, -1.9, 3.85, 0.15, 1.0, 306);
  // strip penghubung gulungan ke tutup kotak
  const link = box(g, 1, 0.05, 0.52, fabricMat("#646E4A"), 0, 3.6, 0.1);
  link.scale.x = 0.001;
  const roll2 = tapeRoll(g, 2.35, 2.2, 0.7, 0.8, 307);
  const lampArm = grp(g, -2.7, 1.45, -1.1);
  cyl(lampArm, 0.3, 0.38, 0.16, metalMat("#33382E"), 0, 0.08, 0, 16);
  const arm = cyl(lampArm, 0.05, 0.05, 1.7, metalMat("#4A4E54"), 0.35, 0.85, 0, 8);
  arm.rotation.z = -0.42;
  cone(lampArm, 0.42, 0.5, plainMat("#3E5248", 0.55, 308), 0.78, 1.72, 0, 20);
  sph(lampArm, 0.13, glowMat("#FFE9B0", 2.0), 0.82, 1.5, 0);
  ups.push((t, u = 0.5) => {
    const close = smooth(win(u, 0.05, 0.35));
    crate.lidHinge.rotation.x = -0.85 * (1 - close) + Math.sin(t * 9) * 0.012 * close;
    const seal = smooth(win(u, 0.3, 0.9));
    crate.strip.scale.x = Math.max(0.001, seal * 2.85);
    crate.strip.position.x = -1.42 + seal * 1.42;
    const front = smooth(win(u, 0.82, 1));
    crate.stripFront.scale.y = Math.max(0.001, front * 1.15);
    crate.stripFront.position.y = 1.42 - front * 0.57;
    const travel = smooth(win(u, 0.28, 0.92));
    tape.p.position.x = -1.65 + travel * 3.1;
    tape.p.position.y = 3.95 + Math.sin(travel * Math.PI) * 0.22 + Math.abs(Math.sin(t * 4)) * 0.04;
    tape.roll.rotation.z = -travel * 7.5 - t * 0.4;
    const linkLen = Math.max(0.001, tape.p.position.x + 1.6);
    link.scale.x = linkLen;
    link.position.x = tape.p.position.x - linkLen / 2 + 0.1;
    link.position.y = tape.p.position.y - 0.55;
    link.rotation.z = Math.sin(t * 3.4) * 0.03;
    roll2.roll.rotation.z = t * 1.8;
    roll2.p.position.y = 2.2 + Math.abs(Math.sin(t * 2.8 + 2)) * 0.09;
    lampArm.rotation.z = Math.sin(t * 1.5) * 0.03;
  });
  return asset(g, combine(ups));
}
// S04 tab kertas robek: tab kertas besar di atas kotak robek
// jadi dua, serpihan beterbangan, tutup kotak bergetar.
export function makeEnvPaperTear(): Asset3D {
  const g = new THREE.Group();
  const ups = room(g, "factory", 401);
  counter(g, 7.8, 1.45, -1.25, "#5A5244", "#8A7A5E", 402);
  crateStack(g, 3.05, -2.25, 403, 3);
  crateStack(g, -3.1, -2.3, 404, 2);
  const crate = ammoCrate(g, 0.2, 1.45, -0.7, 1.08, 405);
  const paperMat = plainMat("#E8DCC0", 0.95, 406);
  const tabL = grp(g, -0.15, 4.35, 0.35);
  const pl = box(tabL, 1.5, 1.05, 0.05, paperMat, -0.75, 0, 0);
  pl.rotation.y = 0.12;
  box(tabL, 1.5, 0.22, 0.06, plainMat("#C8B294", 0.95, 407), -0.75, -0.4, 0.01);
  const tabR = grp(g, -0.05, 4.35, 0.35);
  const pr = box(tabR, 1.5, 1.05, 0.05, paperMat, 0.75, 0, 0);
  pr.rotation.y = -0.12;
  box(tabR, 1.5, 0.22, 0.06, plainMat("#C8B294", 0.95, 408), 0.75, -0.4, 0.01);
  // gigi robekan di tengah
  for (let i = 0; i < 6; i++) {
    const tooth = cone(tabL, 0.09, 0.3, paperMat, 0.02, -0.42 + i * 0.17, 0, 4);
    tooth.rotation.z = -Math.PI / 2;
    const tooth2 = cone(tabR, 0.09, 0.3, paperMat, -0.02, -0.34 + i * 0.17, 0, 4);
    tooth2.rotation.z = Math.PI / 2;
  }
  const scraps: Array<{ m: THREE.Mesh; x: number; ph: number }> = [];
  const r = rng(409);
  for (let i = 0; i < 12; i++) {
    const m = box(g, 0.34, 0.24, 0.03, paperMat, 0, 4, 0.6);
    scraps.push({ m, x: -1.6 + r() * 3.2, ph: r() });
  }
  const tape = tapeRoll(g, -2.15, 2.3, 0.65, 0.85, 410);
  ups.push((t, u = 0.5) => {
    const tear = smooth(win(u, 0.18, 0.62));
    tabL.position.x = -0.15 - tear * 0.65;
    tabL.position.y = 4.35 - tear * 0.35 + Math.sin(t * 2.6) * 0.05;
    tabL.rotation.z = tear * 0.5;
    tabR.position.x = -0.05 + tear * 0.65;
    tabR.position.y = 4.35 - tear * 0.2 + Math.cos(t * 2.3) * 0.05;
    tabR.rotation.z = -tear * 0.42;
    crate.lidHinge.rotation.x = -0.28 + Math.sin(t * 11) * 0.045;
    crate.p.rotation.z = Math.sin(t * 11 + 1) * 0.008;
    for (const s of scraps) {
      const k = frac(t * 0.24 + s.ph);
      s.m.position.set(s.x + Math.sin(t * 1.7 + s.ph * 9) * 0.4, 4.6 - k * 2.6, 0.6 + Math.cos(t + s.ph * 7) * 0.2);
      s.m.rotation.set(t * (1 + s.ph), t * 1.3 + s.ph * 6, t * 0.8);
    }
    tape.roll.rotation.z = t * 2.0;
    tape.p.position.y = 2.3 + Math.abs(Math.sin(t * 3 + 1)) * 0.1;
  });
  return asset(g, combine(ups));
}
// S05 nomor dua: lab 1942, cetakan bidikan bening hero,
// tabung reaksi dan botol lab di belakang, tanpa botol modern.
export function makeEnvGlueIntro(): Asset3D {
  const g = new THREE.Group();
  const ups = room(g, "lab", 501);
  counter(g, 7.8, 1.5, -1.25, "#3E5248", "#D8DCC8", 502);
  shelfJars(g, -2.55, 4.7, -3.15, 503, ["#7AB8C8", "#A8D8A8", "#E8C86A", "#C88AA8"]);
  shelfJars(g, 2.6, 4.7, -3.15, 504, ["#A8D8A8", "#E8C86A", "#7AB8C8", "#8AA8D8"]);
  const sight = sightPiece(g, -0.55, 1.5, -0.1, 1.32, 505);
  const glueFg = glueBottle(g, 1.85, 1.5, 0.55, 0.85, 509);
  ups.push(glueFg.update);
  const flask = grp(g, 2.15, 1.5, -0.9);
  cone(flask, 0.55, 1.0, glassMat("#BFE0D8", 0.55), 0, 0.5, 0, 22);
  cyl(flask, 0.16, 0.16, 0.7, glassMat("#BFE0D8", 0.55), 0, 1.25, 0, 14);
  cone(flask, 0.42, 0.62, plainMat("#3E9A7A", 0.4, 506), 0, 0.32, 0, 20);
  const bubbles: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) bubbles.push(sph(flask, 0.07, glassMat("#E8FFF2", 0.8), 0, 0.2, 0));
  ups.push(steam(g, 2.15, 3.25, -0.9, 507, 0.65));
  const rack = grp(g, -2.5, 1.5, -0.85);
  box(rack, 1.5, 0.14, 0.55, woodMat(true), 0, 0.75, 0);
  box(rack, 1.5, 0.14, 0.55, woodMat(true), 0, 0.07, 0);
  const tubeCols = ["#D84A32", "#F2B83E", "#3E9A7A", "#4A7AB8"];
  for (let i = 0; i < 4; i++) {
    cyl(rack, 0.13, 0.13, 1.15, glassMat("#D8ECF2", 0.5), -0.55 + i * 0.37, 0.72, 0, 14);
    cyl(rack, 0.11, 0.11, 0.55 + i * 0.1, plainMat(tubeCols[i], 0.4, 508 + i), -0.55 + i * 0.37, 0.42, 0, 12);
  }
  ups.push((t, u = 0.5) => {
    const enter = smooth(win(u, 0, 0.6));
    sight.p.position.y = 1.5 + (1 - enter) * 0.7 + Math.sin(t * 2.2) * 0.04;
    sight.frame.rotation.y = Math.sin(t * 1.15) * 0.34;
    sight.frame.rotation.z = Math.sin(t * 1.7) * 0.04;
    bubbles.forEach((b, i) => {
      const k = frac(t * 0.5 + i * 0.17);
      b.position.set(Math.sin(i * 7 + t * 2) * 0.2, 0.15 + k * 0.75, Math.cos(i * 5) * 0.15);
      const sc = 0.6 + k * 0.8; b.scale.set(sc, sc, sc);
    });
    flask.rotation.z = Math.sin(t * 2.6) * 0.025;
  });
  return asset(g, combine(ups));
}

// S06 lab bidikan: cetakan bening di meja, laras bidikan dan
// cincin target di belakang, alat lab bergerak.
export function makeEnvGlueLab(): Asset3D {
  const g = new THREE.Group();
  const ups = room(g, "lab", 601);
  counter(g, 7.8, 1.5, -1.25, "#3E5248", "#D8DCC8", 602);
  shelfJars(g, 2.6, 4.7, -3.15, 603, ["#7AB8C8", "#E8C86A", "#A8D8A8", "#C88AA8"]);
  // laras panjang horizontal di dudukan belakang
  const barrel = grp(g, -1.15, 3.6, -2.2);
  const tube = cyl(barrel, 0.3, 0.36, 4.4, metalMat("#3A3E46", 0.38), 0, 0, 0, 22);
  tube.rotation.z = Math.PI / 2 - 0.1;
  const muzzle = cyl(barrel, 0.42, 0.42, 0.5, metalMat("#2A2E34", 0.4), 2.15, 0.22, 0, 22);
  muzzle.rotation.z = Math.PI / 2 - 0.1;
  box(barrel, 0.24, 1.5, 0.5, woodMat(true), -1.3, -0.95, 0);
  box(barrel, 0.24, 1.5, 0.5, woodMat(true), 1.2, -0.85, 0);
  const target = grp(g, 2.75, 3.35, -2.35);
  cyl(target, 0.95, 0.95, 0.12, plainMat("#F2EEE2", 0.8, 604), 0, 0, 0, 30).rotation.x = Math.PI / 2;
  cyl(target, 0.66, 0.66, 0.14, plainMat("#D84A32", 0.7, 605), 0, 0, 0.02, 30).rotation.x = Math.PI / 2;
  cyl(target, 0.38, 0.38, 0.16, plainMat("#F2EEE2", 0.8, 606), 0, 0, 0.04, 26).rotation.x = Math.PI / 2;
  cyl(target, 0.16, 0.16, 0.18, plainMat("#D84A32", 0.7, 607), 0, 0, 0.06, 20).rotation.x = Math.PI / 2;
  box(target, 0.16, 1.9, 0.16, woodMat(true), 0, -1.55, -0.1);
  const sight = sightPiece(g, -0.45, 1.5, 0.05, 1.3, 608);
  const glueFg = glueBottle(g, -2.15, 1.5, 0.6, 0.82, 610);
  ups.push(glueFg.update);
  // gelas ukur menuang cairan bening ke cetakan
  const beaker = grp(g, 1.85, 3.5, 0.35);
  cyl(beaker, 0.42, 0.36, 0.95, glassMat("#D8ECF2", 0.5), 0, 0, 0, 20);
  cyl(beaker, 0.38, 0.33, 0.55, plainMat("#BFE0EA", 0.3, 609), 0, -0.14, 0, 18);
  const pour = cyl(g, 0.045, 0.07, 1.5, glassMat("#D8F2FA", 0.75), 1.28, 2.85, 0.35, 10);
  pour.rotation.z = 0.32;
  const microscope = grp(g, -2.7, 1.5, -0.9);
  box(microscope, 0.85, 0.16, 0.6, metalMat("#2A2E34"), 0, 0.08, 0);
  const mTube = cyl(microscope, 0.16, 0.2, 1.5, metalMat("#4A4E54", 0.35), 0.1, 1.05, 0, 16);
  mTube.rotation.z = 0.38;
  box(microscope, 0.7, 0.08, 0.55, metalMat("#6E767E", 0.35), 0, 0.55, 0);
  ups.push((t, u = 0.5) => {
    sight.frame.rotation.y = Math.sin(t * 1.05) * 0.4;
    sight.p.position.y = 1.5 + Math.sin(t * 2.1) * 0.045;
    const tilt = 0.55 + Math.sin(t * 1.4) * 0.14 + smooth(u) * 0.2;
    beaker.rotation.z = tilt;
    beaker.position.y = 3.5 + Math.sin(t * 1.9) * 0.07;
    pour.scale.y = 0.75 + Math.sin(t * 5) * 0.12;
    pour.position.x = 1.28 - Math.sin(t * 1.4) * 0.06;
    barrel.rotation.y = Math.sin(t * 0.8) * 0.05;
    target.rotation.z = Math.sin(t * 1.6) * 0.05;
    microscope.rotation.y = Math.sin(t * 0.9) * 0.16;
  });
  return asset(g, combine(ups));
}
// S07 nempel ke semua: cetakan terangkat dari meja, untaian lem
// melar, penggaris gelas dan kunci ikut terangkat menempel,
// tanda silang merah besar turun, ditolak.
export function makeEnvGlueStuck(): Asset3D {
  const g = new THREE.Group();
  const ups = room(g, "lab", 701);
  counter(g, 7.8, 1.5, -1.25, "#3E5248", "#D8DCC8", 702);
  shelfJars(g, -2.55, 4.7, -3.15, 703, ["#E8C86A", "#7AB8C8", "#C88AA8", "#A8D8A8"]);
  const sight = sightPiece(g, -0.55, 2.6, 0.05, 1.18, 704);
  const glueFg = glueBottle(g, 2.2, 1.5, 0.6, 0.82, 707);
  ups.push(glueFg.update);
  // untaian lem dari cetakan ke meja
  const strandMat = glassMat("#E4F4FA", 0.8);
  const strands: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const st = cyl(g, 0.035, 0.06, 1, strandMat, -1.25 + i * 0.24, 2.1, 0.05 + (i % 3) * 0.12, 8);
    strands.push(st);
  }
  const blobs: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    blobs.push(sph(g, 0.13, strandMat, -1.2 + i * 0.28, 1.56, 0.1 + (i % 2) * 0.25, 0.55));
  }
  // benda ikut menempel terangkat: penggaris, gelas, kunci pas
  const ruler = box(g, 1.7, 0.09, 0.3, woodMat(false), 1.35, 2.75, 0.35);
  ruler.rotation.z = 0.5;
  const stuckBeaker = grp(g, 1.95, 3.35, 0.1);
  cyl(stuckBeaker, 0.36, 0.3, 0.8, glassMat("#D8ECF2", 0.5), 0, 0, 0, 18);
  cyl(stuckBeaker, 0.32, 0.27, 0.4, plainMat("#F2B83E", 0.4, 705), 0, -0.14, 0, 16);
  const wrench = grp(g, -2.15, 3.15, 0.3);
  box(wrench, 0.18, 1.25, 0.09, metalMat("#8A929A", 0.3), 0, 0, 0);
  torus(wrench, 0.24, 0.09, metalMat("#8A929A", 0.3), 0, 0.72, 0);
  const cross = grp(g, 0.95, 5.9, -0.9);
  const barMat = plainMat("#C83A2A", 0.55, 706);
  const b1 = box(cross, 2.1, 0.42, 0.24, barMat, 0, 0, 0); b1.rotation.z = 0.72;
  const b2 = box(cross, 2.1, 0.42, 0.24, barMat, 0, 0, 0); b2.rotation.z = -0.72;
  ups.push((t, u = 0.5) => {
    const lift = smooth(win(u, 0.05, 0.55));
    const stretch = Math.sin(Math.min(1, lift) * Math.PI * 0.5);
    sight.p.position.y = 1.95 + stretch * 1.05 + Math.sin(t * 2.7) * 0.05;
    sight.p.rotation.z = Math.sin(t * 2.3) * 0.05;
    sight.frame.rotation.y = Math.sin(t * 1.2) * 0.3;
    strands.forEach((st, i) => {
      const len = 0.35 + stretch * (0.95 + (i % 3) * 0.22) + Math.sin(t * 4 + i * 1.4) * 0.05;
      st.scale.y = len;
      st.position.y = 1.55 + len / 2;
      st.position.x = -1.25 + i * 0.24 + Math.sin(t * 3 + i) * 0.03;
    });
    blobs.forEach((b, i) => {
      const sc = 1 + Math.sin(t * 3.6 + i * 1.2) * 0.18;
      b.scale.set(sc, sc * 0.55, sc);
    });
    ruler.position.y = 2.15 + stretch * 0.75 + Math.sin(t * 2.9 + 1) * 0.06;
    ruler.rotation.z = 0.5 + Math.sin(t * 2.2) * 0.09;
    stuckBeaker.position.y = 2.6 + stretch * 0.85 + Math.cos(t * 2.5) * 0.06;
    stuckBeaker.rotation.z = 0.6 + Math.sin(t * 2.8) * 0.1;
    wrench.position.y = 2.45 + stretch * 0.8 + Math.sin(t * 3.1 + 2) * 0.06;
    wrench.rotation.z = -0.7 + Math.cos(t * 2.4) * 0.1;
    const drop = smooth(win(u, 0.62, 0.9));
    cross.position.y = 7.6 - drop * 1.7 + Math.sin(t * 2.4) * 0.05 * drop;
    cross.rotation.z = Math.sin(t * 1.8) * 0.05;
    const cs = 0.6 + drop * 0.4;
    cross.scale.set(cs, cs, cs);
  });
  return asset(g, combine(ups));
}
// S08 nomor satu: microwave dapur modern hero, pintu membuka,
// popcorn di dalam, dapur terang.
export function makeEnvMicrowaveIntro(): Asset3D {
  const g = new THREE.Group();
  const ups = room(g, "kitchen", 801);
  counter(g, 7.6, 1.55, -1.15, "#8A6844", "#E8DCC2", 802);
  shelfJars(g, -2.5, 4.6, -3.15, 803, ["#2E6E6A", "#B84A32", "#F2B83E", "#4A6E8A"]);
  shelfJars(g, 2.6, 4.6, -3.15, 804, ["#F2B83E", "#2E6E6A", "#B84A32", "#7A4A6E"]);
  const mw = microwave(g, -0.35, 1.55, -0.75, 1.18, "#C9CDD2", 805);
  ups.push(mw.update);
  const pop = popcornBowl(g, 2.25, 1.55, 0.4, 0.82, 806);
  ups.push(pop.update);
  ups.push(steam(g, 2.15, 2.6, 0.55, 807, 0.85));
  const mug = grp(g, -2.45, 1.55, 0.35);
  cyl(mug, 0.36, 0.3, 0.75, plainMat("#F2B83E", 0.5, 808), 0, 0.38, 0, 20);
  const ear = torus(mug, 0.24, 0.06, plainMat("#F2B83E", 0.5, 809), 0.4, 0.4, 0);
  ear.rotation.y = 0;
  ups.push(steam(g, -2.45, 2.45, 0.35, 810, 0.6));
  ups.push((t) => { mug.rotation.y = Math.sin(t * 1.6) * 0.2; });
  return asset(g, combine(ups));
}
// S09 ruang radar: magnetron besar bergelombang, piringan radar
// berputar di belakang, panel kendali berkedip.
export function makeEnvRadarRoom(): Asset3D {
  const g = new THREE.Group();
  const ups = room(g, "radar", 901);
  counter(g, 7.8, 1.35, -1.5, "#33382E", "#5A6052", 902);
  const mag = magnetron(g, -0.65, 1.35, -0.65, 0.98, 903);
  ups.push(mag.update);
  // piringan radar di belakang kanan
  const dish = grp(g, 2.55, 3.9, -2.5);
  const bowlDish = mesh(dish, new THREE.SphereGeometry(1.35, 26, 14, 0, Math.PI * 2, 0, 0.95),
    plainMat("#8A9282", 0.55, 904), 0, 0, 0);
  bowlDish.rotation.x = Math.PI / 2 + 0.5;
  bowlDish.material = (bowlDish.material as THREE.MeshStandardMaterial).clone();
  (bowlDish.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  cyl(dish, 0.05, 0.05, 1.1, metalMat("#4A4E54"), 0, 0.25, 0.45, 8).rotation.x = 1.1;
  sph(dish, 0.13, glowMat("#FFB84A", 1.8), 0, 0.48, 0.85);
  box(dish, 0.22, 2.2, 0.22, metalMat("#33382E"), 0, -1.7, -0.2);
  // panel kendali kiri berkedip
  const panel = grp(g, -3.0, 3.3, -2.2);
  box(panel, 1.7, 2.5, 0.5, plainMat("#3E463A", 0.6, 905), 0, 0, 0);
  const screen = box(panel, 1.25, 1.0, 0.08, glowMat("#2E7A4E", 1.1), 0, 0.55, 0.28);
  screen.castShadow = false;
  const sweep = box(panel, 0.06, 0.85, 0.05, glowMat("#A8F2C2", 2.0), 0, 0.55, 0.34);
  const panelDots: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const d = sph(panel, 0.07, glowMat(i % 2 ? "#FFB84A" : "#7AD8A8", 1.7),
      -0.55 + (i % 3) * 0.55, -0.45 - Math.floor(i / 3) * 0.45, 0.28);
    d.castShadow = false; panelDots.push(d);
  }
  const choc = chocolate(g, 1.95, 1.7, 0.5, 0.72, 906);
  ups.push(choc.update);
  ups.push((t) => {
    dish.rotation.y = Math.sin(t * 0.65) * 0.55;
    sweep.rotation.z = t * 2.6;
    sweep.position.x = Math.sin(t * 2.6) * 0.3;
    panelDots.forEach((d, i) => {
      (d.material as THREE.MeshStandardMaterial).emissiveIntensity =
        1.1 + Math.sin(t * 5 + i * 1.9) * 1.0;
    });
  });
  return asset(g, combine(ups));
}
// S10 cokelat meleleh dekat magnetron, popcorn meletup,
// gelombang menyapu cokelat.
export function makeEnvChocolateMelt(): Asset3D {
  const g = new THREE.Group();
  const ups = room(g, "radar", 1001);
  counter(g, 7.8, 1.35, -1.5, "#33382E", "#5A6052", 1002);
  const mag = magnetron(g, -1.95, 1.35, -1.05, 0.88, 1003);
  ups.push(mag.update);
  const choc = chocolate(g, 0.65, 1.95, 0.45, 1.08, 1004);
  ups.push(choc.update);
  const pop = popcornBowl(g, 2.35, 1.35, 0.25, 0.85, 1005);
  ups.push(pop.update);
  ups.push(steam(g, 0.75, 4.6, 0.55, 1006, 0.9));
  ups.push(steam(g, 2.3, 2.5, 0.35, 1007, 0.8));
  // kantong kain terbuka di bawah cokelat, sumber cokelatnya
  const pocket = grp(g, 0.75, 1.35, 0.55);
  box(pocket, 1.7, 0.75, 0.9, fabricMat("#6E7A52"), 0, 0.38, 0);
  box(pocket, 1.76, 0.18, 0.96, fabricMat("#5A6442"), 0, 0.78, 0);
  const flap = box(pocket, 1.7, 0.6, 0.08, fabricMat("#7A865E"), 0, 0.95, 0.52);
  flap.rotation.x = 0.85;
  ups.push((t, u = 0.5) => {
    pocket.rotation.z = Math.sin(t * 2.2) * 0.025;
    flap.rotation.x = 0.85 + Math.sin(t * 2.8) * 0.08;
    void u;
  });
  return asset(g, combine(ups));
}
// S11 penutup: dapur rumah sekarang, tiga benda sejajar di meja,
// lakban, botol lem, microwave, bergantian memantul.
export function makeEnvFinale(): Asset3D {
  const g = new THREE.Group();
  const ups = room(g, "kitchen", 1101);
  counter(g, 8.0, 1.5, -1.2, "#8A6844", "#E8DCC2", 1102);
  shelfJars(g, -2.5, 4.6, -3.15, 1103, ["#B84A32", "#F2B83E", "#2E6E6A", "#7A4A6E"]);
  shelfJars(g, 2.6, 4.6, -3.15, 1104, ["#2E6E6A", "#B84A32", "#F2B83E", "#4A6E8A"]);
  const tape = tapeRoll(g, -2.05, 2.3, 0.25, 1.0, 1105);
  const glue = glueBottle(g, -0.55, 1.5, 0.1, 0.88, 1106);
  ups.push(glue.update);
  const mw = microwave(g, 1.35, 1.5, -0.85, 0.9, "#E8E0CC", 1107);
  ups.push(mw.update);
  const pop = popcornBowl(g, 2.55, 1.5, 0.55, 0.7, 1108);
  ups.push(pop.update);
  const plant = grp(g, -3.0, 1.5, -0.9);
  cyl(plant, 0.34, 0.26, 0.55, plainMat("#B85A3E", 0.8, 1109), 0, 0.28, 0, 16);
  const leaves: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const lf = cone(plant, 0.16, 0.95, plainMat("#4E7A3E", 0.9, 1110 + i),
      Math.cos(i * 0.9) * 0.22, 0.95, Math.sin(i * 0.9) * 0.22, 8);
    lf.rotation.z = Math.cos(i * 0.9) * 0.45; leaves.push(lf);
  }
  ups.push((t, u = 0.5) => {
    const bounce = (ph: number) => Math.abs(Math.sin(t * 3.4 + ph)) * 0.14;
    tape.p.position.y = 2.3 + bounce(0);
    tape.roll.rotation.z = t * 2.2;
    glue.p.position.y = 1.5 + bounce(2.1);
    mw.p.position.y = 1.5 + bounce(4.2) * 0.55;
    leaves.forEach((lf, i) => { lf.rotation.x = Math.sin(t * 1.9 + i) * 0.13; });
    void u;
  });
  return asset(g, combine(ups));
}
