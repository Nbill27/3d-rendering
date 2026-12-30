// assetlib3d.ts - Hewan Mematikan gaya normal INFOIN AJA 1080x1920.
// Tes 3 paling video 5: buaya muara, king cobra, nyamuk. Geometri
// three.js dari kode saja, tanpa GLB, tanpa gambar AI. Realism
// otomatis: presetMaterial noise dirt roughness semua material
// padat, tekstur canvas prosedural, contact shadow. Hewan 3D baru
// dari kode: buaya setengah terendam ekor menyapu rahang membuka,
// king cobra tudung melebar badan bergoyang lidah menjulur, nyamuk
// sayap mengepak terbang melintasi cahaya. Papan label bertiang
// sampai lantai atau menempel dinding, tidak terbang. Min 3
// gerakan per shot: air beriak, ilalang, burung, daun jatuh,
// kipas berputar, kelambu bergoyang, lampu berdenyut.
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
const sandTex = (pale = false) => ctex("hmSand" + pale, 384, 384, (g, r) => {
  g.fillStyle = pale ? "#D9BE8E" : "#C9A86E"; g.fillRect(0, 0, 384, 384);
  noiseOver(g, r, 384, 384, 520);
  for (let y = 8; y < 384; y += 26) {
    g.strokeStyle = `rgba(150,116,66,${0.18 + r() * 0.16})`;
    g.lineWidth = 2 + r() * 2;
    g.beginPath();
    for (let x = 0; x <= 384; x += 24) {
      const yy = y + Math.sin(x * 0.045 + y) * 5;
      if (x === 0) g.moveTo(x, yy); else g.lineTo(x, yy);
    }
    g.stroke();
  }
});
const cobbleTex = () => ctex("hmCobble", 384, 384, (g, r) => {
  g.fillStyle = "#6E6258"; g.fillRect(0, 0, 384, 384);
  for (let row = 0; row < 8; row++) {
    for (let col = -1; col < 7; col++) {
      const x = col * 64 + (row % 2) * 32, y = row * 48;
      const v = 118 + r() * 42;
      g.fillStyle = `rgb(${v},${v * 0.92},${v * 0.82})`;
      g.beginPath();
      g.roundRect(x + 3, y + 3, 58, 42, 12);
      g.fill();
    }
  }
  noiseOver(g, r, 384, 384, 380);
});
const grassTex = () => ctex("hmGrass", 384, 384, (g, r) => {
  g.fillStyle = "#5E7E42"; g.fillRect(0, 0, 384, 384);
  noiseOver(g, r, 384, 384, 420);
  for (let i = 0; i < 900; i++) {
    g.strokeStyle = `rgba(${52 + r() * 60},${104 + r() * 60},44,${0.35 + r() * 0.4})`;
    g.lineWidth = 1.6;
    const x = r() * 384, y = r() * 384;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 7, y - 6 - r() * 9); g.stroke();
  }
});
const woodTex = (dark = false) => ctex("hmWood" + dark, 384, 256, (g, r) => {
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
const plasterTex = (base: string) => ctex("hmPlaster" + base, 384, 384, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 384, 384);
  noiseOver(g, r, 384, 384, 650);
  for (let i = 0; i < 26; i++) {
    g.strokeStyle = `rgba(90,70,44,${0.1 + r() * 0.14})`;
    g.lineWidth = 1 + r() * 2;
    const x = r() * 384, y = r() * 384;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 60, y + 30 + r() * 70); g.stroke();
  }
});
const boardTex = (key: string, lines: string[], bg: string, fg: string, sub?: string) =>
  ctex(key, 1024, 384, (g, r) => {
    g.fillStyle = bg; g.fillRect(0, 0, 1024, 384);
    noiseOver(g, r, 1024, 384, 220);
    g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(22, 22, 980, 340);
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
    lines.forEach((line, i) => {
      const size = line.length <= 1 ? 250 : line.length > 16 ? 72 : line.length > 13 ? 88
        : line.length > 11 ? 104 : line.length > 8 ? 126 : sub ? 150 : 180;
      g.font = `800 ${size}px Poppins, sans-serif`;
      g.fillText(line, 512, sub ? 98 + i * 106 : 192 + (i - (lines.length - 1) / 2) * 148);
    });
    if (sub) { g.font = "800 54px Poppins, sans-serif"; g.fillText(sub, 512, 320); }
  });
// Papan hero frame 1: angka 3 raksasa plus HEWAN PALING MEMATIKAN.
const heroTex = () => ctex("hmHero", 1024, 512, (g, r) => {
  g.fillStyle = "#173F3A"; g.fillRect(0, 0, 1024, 512);
  noiseOver(g, r, 1024, 512, 200);
  g.strokeStyle = "#F5D98A"; g.lineWidth = 12; g.strokeRect(24, 24, 976, 464);
  g.fillStyle = "#F5D98A"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "800 400px Poppins, sans-serif";
  g.fillText("3", 196, 266);
  g.fillStyle = "#FFFFFF";
  g.font = "800 100px Poppins, sans-serif";
  g.fillText("HEWAN PALING", 648, 168);
  g.fillText("MEMATIKAN", 648, 308);
  g.fillStyle = "#F5D98A";
  g.font = "800 56px Poppins, sans-serif";
  g.fillText("DI INDONESIA", 648, 424);
});
const skyTex = (top: string, mid: string, bot: string) =>
  ctex("hmSky" + top + mid + bot, 64, 512, (g) => {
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
const groundMat = (kind: "sand" | "sandPale" | "cobble" | "grass") => cached(`ground${kind}`, () => {
  const tex = (kind === "cobble" ? cobbleTex() : kind === "grass" ? grassTex()
    : sandTex(kind === "sandPale")).clone();
  tex.needsUpdate = true; tex.repeat.set(7, 7);
  return new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.4, roughness: 0.97 });
});
const woodMat = (dark = false) => cached(`wood${dark}`, () => {
  const tex = woodTex(dark).clone(); tex.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.35, roughness: 0.84 });
});
const plasterMat = (base: string, seed = 3) => cached(`plaster${base}${seed}`, () => {
  const tex = plasterTex(base).clone(); tex.needsUpdate = true; tex.repeat.set(3, 2);
  const m = presetMaterial("wall", {
    color: new THREE.Color(base).getHex(), seed, repeat: [3, 2], dirt: 0.34, roughness: 0.94,
  });
  m.map = tex; m.bumpMap = tex; m.bumpScale = 0.3;
  return m;
});
const leafMat = (seed: number, color = 0x4E6E38) => cached(`leaf${seed}${color}`, () =>
  presetMaterial("foliage", { color, seed, repeat: [2, 2], dirt: 0.3, variation: 0.85 }));
const rockMat = (seed: number, color = 0x8A7A68) => cached(`rock${seed}${color}`, () =>
  presetMaterial("wall", { color, seed, repeat: [3, 3], dirt: 0.55, roughness: 0.98, variation: 0.9 }));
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
type SkyKind = "day" | "dawn" | "dusk" | "hot";
function skyDome(g: THREE.Group, kind: SkyKind) {
  const cols: Record<SkyKind, [string, string, string]> = {
    day: ["#5E9CC4", "#BCD8D2", "#F2E3BC"],
    dawn: ["#4A5A7E", "#D99A6A", "#F2D9A8"],
    dusk: ["#3E4A6E", "#C97A4A", "#F2C98A"],
    hot: ["#6FA8C8", "#D8DCC2", "#F6E3B0"],
  };
  const m = new THREE.Mesh(new THREE.SphereGeometry(70, 24, 16),
    new THREE.MeshBasicMaterial({ map: skyTex(...cols[kind]), side: THREE.BackSide, fog: false }));
  m.position.y = 6; g.add(m);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(3.0, 28),
    new THREE.MeshBasicMaterial({
      color: kind === "day" || kind === "hot" ? "#FFF3C4" : "#FFD9A0",
      transparent: true, opacity: 0.92, fog: false,
    }));
  sun.position.set(kind === "dawn" ? -13 : 14, kind === "dawn" ? 8.5 : 17, -42);
  g.add(sun);
  return m;
}
function cloudPuffs(g: THREE.Group, seed: number): Updater {
  const r = rng(seed);
  const mat = new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.95, fog: false });
  const shadeMat = new THREE.MeshBasicMaterial({ color: "#A8C4CE", transparent: true, opacity: 0.75, fog: false });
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
function steamColumn(g: THREE.Group, x: number, y: number, z: number,
  seed: number, scale = 1): Updater {
  const puffs: Array<{ m: THREE.Mesh; ph: number }> = [];
  const r = rng(seed);
  for (let i = 0; i < 7; i++) {
    const mm = new THREE.Mesh(new THREE.SphereGeometry(0.42 * scale, 12, 10),
      new THREE.MeshBasicMaterial({ color: "#EFE9DC", transparent: true, opacity: 0.5, fog: false }));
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

// ---------------------------------------------------------------- props 3D
function textBoard(g: THREE.Group, lines: string[], sub: string | undefined,
  x: number, y: number, z: number, w = 3.7, bg = "#173F3A", fg = "#F5D98A") {
  const h = w * 384 / 1024;
  const tex = boardTex("hmBoard" + lines.join("|") + (sub ?? ""), lines, bg, fg, sub);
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
function heroBoard(g: THREE.Group, x: number, y: number, z: number, w = 4.6) {
  const h = w / 2;
  const tex = heroTex();
  box(g, w + 0.18, h + 0.18, 0.12, woodMat(true), x, y, z - 0.05);
  const mm = mesh(g, new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, emissive: "#FFFFFF", emissiveMap: tex, emissiveIntensity: 0.18 }),
    x, y, z + 0.02);
  mm.castShadow = false;
  for (const sx of [-w / 2 + 0.3, w / 2 - 0.3]) {
    const postH = Math.max(0.4, y - h / 2);
    cyl(g, 0.07, 0.09, postH, woodMat(true), x + sx, postH / 2, z - 0.08, 9);
    contact(g, x + sx, z - 0.08, 0.24, 0.3);
  }
  return mm;
}
// Plat teks kecil menempel dinding atau tiang pendek.
function wallPlate(g: THREE.Group, text: string, x: number, y: number, z: number,
  w = 1.15, bg = "#F4ECD6", fg = "#26355E") {
  const h = w * 0.42;
  const tex = boardTex("hmPlate" + text + bg, [text], bg, fg);
  box(g, w + 0.08, h + 0.08, 0.06, woodMat(true), x, y, z - 0.02);
  const mm = mesh(g, new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, emissive: "#FFFFFF", emissiveMap: tex, emissiveIntensity: 0.14 }),
    x, y, z + 0.02);
  mm.castShadow = false;
  return mm;
}
// Label teks datar proporsi bebas, font menyesuaikan panjang
// kata supaya teks utuh tidak kepotong dan tidak gepeng.
const labelTex = (text: string, bg: string, fg: string) =>
  ctex("hmLabel" + text + bg, 1024, 256, (g, r) => {
    g.fillStyle = bg; g.fillRect(0, 0, 1024, 256);
    noiseOver(g, r, 1024, 256, 90);
    g.strokeStyle = fg; g.lineWidth = 9; g.strokeRect(16, 16, 992, 224);
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
    const size = Math.min(158, Math.floor(920 / (text.length * 0.64)));
    g.font = `800 ${size}px Poppins, sans-serif`;
    g.fillText(text, 512, 134);
  });
function flatLabel(g: THREE.Group, text: string, x: number, y: number, z: number,
  w: number, h: number, bg: string, fg: string) {
  const tex = labelTex(text, bg, fg);
  box(g, w + 0.07, h + 0.07, 0.05, woodMat(true), x, y, z - 0.02);
  const mm = mesh(g, new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, emissive: "#FFFFFF", emissiveMap: tex, emissiveIntensity: 0.16 }),
    x, y, z + 0.02);
  mm.castShadow = false;
  return mm;
}
function bush(g: THREE.Group, x: number, z: number, s: number, seed: number) {
  const r = rng(seed);
  for (let i = 0; i < 5; i++) {
    sph(g, s * (0.42 + r() * 0.3), leafMat(seed + i, i % 2 ? 0x527E3A : 0x40682E),
      x + (r() - 0.5) * s * 1.1, s * (0.3 + r() * 0.28), z + (r() - 0.5) * s * 0.6, 0.78);
  }
  contact(g, x, z, s * 0.85, 0.28);
}
function treeRound(g: THREE.Group, x: number, z: number, s: number,
  ups: Updater[], seed: number) {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); g.add(grp);
  const trunk = cyl(grp, 0.13 * s, 0.2 * s, 1.9 * s, woodMat(true), 0, 0.95 * s, 0, 10);
  trunk.rotation.z = 0.05;
  const crown = new THREE.Group(); crown.position.set(0, 2.15 * s, 0); grp.add(crown);
  const r = rng(seed);
  for (let i = 0; i < 7; i++) {
    sph(crown, s * (0.62 + r() * 0.34), leafMat(seed + i, i % 2 ? 0x527E3A : 0x40682E),
      (r() - 0.5) * 1.5 * s, (r() - 0.3) * 0.9 * s, (r() - 0.5) * 0.8 * s, 0.86);
  }
  contact(g, x, z, 0.95 * s, 0.3);
  ups.push((t) => {
    crown.rotation.z = Math.sin(t * 0.9 + seed) * 0.028;
    crown.position.x = Math.sin(t * 0.7 + seed) * 0.05 * s;
  });
  return grp;
}
// Palem kurma: batang melengkung bersegmen, pelepah bergoyang, kurma.
function palmTree(g: THREE.Group, x: number, z: number, s: number,
  ups: Updater[], seed: number, lean = 0.12) {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); g.add(grp);
  let px = 0, py = 0;
  for (let i = 0; i < 6; i++) {
    const segH = 0.62 * s;
    const seg = cyl(grp, 0.13 * s, 0.16 * s, segH, woodMat(), px, py + segH / 2, 0, 9);
    seg.rotation.z = lean * (0.5 + i * 0.16);
    px += Math.sin(lean * (0.5 + i * 0.16)) * segH;
    py += Math.cos(lean * (0.5 + i * 0.16)) * segH * 0.98;
  }
  const crown = new THREE.Group(); crown.position.set(px, py + 0.1 * s, 0); grp.add(crown);
  for (let i = 0; i < 9; i++) {
    const frond = cone(crown, 0.16 * s, 1.9 * s, leafMat(seed + i, i % 2 ? 0x5E8A3E : 0x4A7434),
      0, 0.3 * s, 0, 6);
    frond.scale.z = 0.32;
    const holder = new THREE.Group();
    holder.rotation.y = (i / 9) * Math.PI * 2 + seed;
    frond.position.set(0.85 * s, 0.42 * s, 0);
    frond.rotation.z = -1.12;
    holder.add(frond);
    crown.add(holder);
  }
  for (let i = 0; i < 8; i++) {
    sph(crown, 0.09 * s, plainMat("#D9822E", 0.8, seed + i),
      (rng(seed + i)() - 0.5) * 0.5 * s, -0.28 * s - rng(seed + i + 9)() * 0.3 * s,
      (rng(seed + i + 4)() - 0.5) * 0.5 * s, 1.15);
  }
  contact(g, x, z, 0.8 * s, 0.3);
  ups.push((t) => {
    crown.rotation.z = Math.sin(t * 1.05 + seed) * 0.045;
    crown.rotation.x = Math.cos(t * 0.85 + seed) * 0.03;
  });
  return grp;
}
// Rumah bata Belanda/Belgia: atap pelana, pintu, jendela berbingkai.

// ---------------------------------------------------------------- bases
function outdoorBase(seed: number, sky: SkyKind,
  ground: "sand" | "sandPale" | "cobble" | "grass"): { g: THREE.Group; ups: Updater[] } {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  skyDome(g, sky);
  ups.push(cloudPuffs(g, seed));
  ups.push(birds(g, seed));
  const floor = mesh(g, new THREE.CircleGeometry(26, 36), groundMat(ground), 0, 0, -3);
  floor.rotation.x = -Math.PI / 2; floor.castShadow = false;
  return { g, ups };
}
function reeds(g: THREE.Group, ups: Updater[], seed: number, n = 26) {
  const r = rng(seed);
  const grp = new THREE.Group(); g.add(grp);
  for (let i = 0; i < n; i++) {
    const x = (r() - 0.5) * 9.5, z = -1.6 + r() * 4.6;
    if (Math.abs(x) < 1.5 && z > 0.6) continue;
    const h = 0.9 + r() * 1.15;
    const blade = cone(grp, 0.05, h, leafMat(seed + i, i % 2 ? 0x5E8A3E : 0x466E30),
      x, h / 2, z, 6);
    blade.scale.z = 0.4;
    blade.rotation.z = (r() - 0.5) * 0.22;
  }
  ups.push((t) => { grp.rotation.z = Math.sin(t * 1.1 + seed) * 0.012; });
}
function waterPlane(g: THREE.Group, ups: Updater[], seed: number,
  y = 0.16, zc = 0.4, color = "#2E6E72") {
  const mat = new THREE.MeshStandardMaterial({
    color, roughness: 0.22, metalness: 0.12, transparent: true, opacity: 0.94,
    emissive: color, emissiveIntensity: 0.12,
  });
  const w = mesh(g, new THREE.PlaneGeometry(17, 8.5), mat, 0, y, zc);
  w.rotation.x = -Math.PI / 2; w.castShadow = false;
  const rings: THREE.Mesh[] = [];
  const r = rng(seed);
  for (let i = 0; i < 9; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.016, 6, 36),
      new THREE.MeshBasicMaterial({ color: "#CFE8DC", transparent: true, opacity: 0.5 }));
    ring.rotation.x = Math.PI / 2;
    ring.position.set((r() - 0.5) * 7.5, y + 0.02, zc + (r() - 0.5) * 4.5);
    g.add(ring); rings.push(ring);
  }
  ups.push((t) => {
    rings.forEach((ring, i) => {
      const k = frac(t * 0.22 + i * 0.17 + seed * 0.01);
      ring.scale.setScalar(0.5 + k * 2.6);
      (ring.material as THREE.MeshBasicMaterial).opacity = 0.5 * (1 - k);
    });
    mat.emissiveIntensity = 0.1 + Math.sin(t * 1.7 + seed) * 0.035;
  });
  return w;
}
function mangroves(g: THREE.Group, ups: Updater[], seed: number) {
  for (const [x, z, s] of [[-3.6, -2.6, 1.25], [3.7, -2.8, 1.35], [-2.4, -3.6, 1.0],
    [2.5, -3.8, 1.05], [0.2, -4.4, 1.2]] as Array<[number, number, number]>) {
    treeRound(g, x, z, s, ups, seed + Math.round(x * 10));
    for (let i = 0; i < 5; i++) {
      const root = cyl(g, 0.035, 0.05, 0.85, woodMat(true),
        x + (i - 2) * 0.24, 0.32, z + 0.45, 7);
      root.rotation.z = (i - 2) * 0.34;
    }
  }
}
function boat(g: THREE.Group, ups: Updater[], x: number, z: number, seed: number) {
  const grp = new THREE.Group(); grp.position.set(x, 0.18, z); g.add(grp);
  const hull = box(grp, 2.5, 0.42, 0.86, woodMat(true), 0, 0.21, 0);
  hull.scale.set(1, 1, 1);
  for (const sx of [-1, 1]) {
    const prow = cone(grp, 0.42, 0.85, woodMat(true), sx * 1.55, 0.42, 0, 4);
    prow.rotation.z = sx * -1.15; prow.scale.z = 0.9;
    box(grp, 2.56, 0.1, 0.12, woodMat(), 0, 0.46, sx * 0.4);
  }
  for (let i = 0; i < 4; i++) box(grp, 0.5, 0.07, 0.78, woodMat(), -0.85 + i * 0.57, 0.45, 0);
  const oar = cyl(grp, 0.035, 0.035, 1.7, woodMat(), 0.95, 0.55, 0.62, 8);
  oar.rotation.z = 0.7; oar.rotation.x = 0.35;
  const basket = cyl(grp, 0.3, 0.22, 0.42, plainMat("#B08A4E", 0.95, seed), -0.95, 0.66, 0, 12);
  basket.castShadow = true;
  sph(grp, 0.17, plainMat("#C8D4D2", 0.55, seed + 1), -0.95, 0.92, 0, 0.6);
  contact(g, x, z, 1.5, 0.3, 0.19);
  ups.push((t) => {
    grp.position.y = 0.18 + Math.sin(t * 1.25 + seed) * 0.045;
    grp.rotation.z = Math.sin(t * 0.95 + seed) * 0.028;
    grp.rotation.x = Math.cos(t * 0.8 + seed) * 0.02;
  });
  return grp;
}

// ---------------------------------------------------------------- hewan 3D
const scaleMat = (seed: number, color = 0x4A5A3A) => cached(`scale${seed}${color}`, () =>
  presetMaterial("foliage", { color, seed, repeat: [3, 3], dirt: 0.5, roughness: 0.72, variation: 0.9 }));
function crocodile(g: THREE.Group, ups: Updater[], x: number, y: number, z: number,
  s: number, seed: number, flip = 1, wake = false, side = false) {
  // Rev4: buaya foreground diagonal, kepala besar menghadap kamera,
  // badan memendek ke belakang supaya utuh di frame portrait.
  // Gundukan pasir terang di bawahnya memisahkan siluet gelap dari
  // rumput dan air hijau, pelajaran rev3 buaya nyatu latar.
  const bank = sph(g, 1, plainMat("#E6CD96", 0.98, seed + 70), x, 0.05, z, 0.16);
  bank.scale.set(1.9 * s, 0.16, 0.92 * s);
  bank.rotation.y = side ? 0.14 : flip > 0 ? -0.72 : 0.72;
  bank.castShadow = false;
  const grp = new THREE.Group(); grp.position.set(x, y, z);
  grp.scale.set(s * 0.52, s * 1.22, s * 1.08);
  grp.rotation.y = side ? 0.14 : flip > 0 ? -0.78 : Math.PI + 0.78;
  g.add(grp);
  const skin = scaleMat(seed, 0x3F4E30);
  const belly = plainMat("#EAD9A8", 0.85, seed + 1);
  if (wake) {
    for (const [wr, wo] of [[2.5, 0.75], [1.9, 0.95]] as Array<[number, number]>) {
      const foam = mesh(grp, new THREE.TorusGeometry(wr, 0.07, 6, 44),
        new THREE.MeshBasicMaterial({ color: "#EAF6E8", transparent: true, opacity: wo }),
        -0.15, 0.035, 0);
      foam.rotation.x = Math.PI / 2;
      foam.scale.set(1.25, 0.42, 1);
      foam.castShadow = false;
    }
  }
  const body = sph(grp, 0.7, skin, 0, 0.66, 0, 0.82);
  body.scale.x = 2.0;
  const chest = sph(grp, 0.6, belly, 0.55, 0.5, 0.2, 0.7);
  chest.scale.x = 1.5;
  const neck = sph(grp, 0.48, skin, 1.02, 0.84, 0, 0.86);
  neck.scale.x = 1.25;
  // Bercak terang di sisi badan yang menghadap kamera.
  for (let i = 0; i < 7; i++) {
    const spot = sph(grp, 0.16, plainMat("#D6C87E", 0.85, seed + 60 + i),
      0.78 - i * 0.3, 0.68 + (i % 2) * 0.16, 0.58, 0.74);
    spot.scale.x = 1.35; spot.castShadow = false;
  }
  // punggung bergerigi dua baris
  for (let i = 0; i < 9; i++) {
    for (const sz of [-1, 1]) {
      const scute = cone(grp, 0.2, 0.55, scaleMat(seed + i, 0xC9B96A),
        0.85 - i * 0.24, 1.12 - Math.abs(i - 3) * 0.02, sz * 0.2, 6);
      scute.rotation.x = sz * 0.25;
    }
  }
  // ekor bersegmen menyapu
  const tailSegs: THREE.Group[] = [];
  let parent: THREE.Group = grp;
  let px = -1.15;
  for (let i = 0; i < 5; i++) {
    const seg = new THREE.Group(); seg.position.set(px, 0.56 - i * 0.01, 0);
    parent.add(seg); tailSegs.push(seg);
    const m = sph(seg, 0.34 - i * 0.05, skin, -0.26, 0, 0, 0.72);
    m.scale.x = 1.7;
    const fin = cone(seg, 0.18, 0.52 - i * 0.03, scaleMat(seed + 20 + i, 0xC9B96A), -0.26, 0.42, 0, 6);
    fin.scale.z = 0.45;
    parent = seg; px = -0.52;
  }
  // kepala: moncong lebar, mata menonjol, rahang bergigi
  const head = new THREE.Group(); head.position.set(1.3, 1.0, 0.08); head.scale.setScalar(1.38);
  head.rotation.y = -0.18; grp.add(head);
  const skull = sph(head, 0.42, skin, 0, 0.05, 0, 0.72); skull.scale.x = 1.35;
  const snout = box(head, 0.95, 0.3, 0.62, skin, 0.62, -0.02, 0);
  snout.rotation.y = 0.0;
  const nose = sph(head, 0.2, skin, 1.08, 0.08, 0, 0.7); nose.scale.x = 1.2;
  for (const sz of [-1, 1]) {
    sph(head, 0.15, scaleMat(seed + 30, 0x46543A), 0.08, 0.36, sz * 0.25, 0.9);
    const eye = sph(head, 0.16, plainMat("#F2B01E", 0.3, seed + 31), 0.1, 0.48, sz * 0.3, 1);
    eye.castShadow = false;
    const pupil = sph(head, 0.07, plainMat("#181410", 0.35, seed + 33), 0.16, 0.48, sz * 0.37, 1.25);
    pupil.castShadow = false;
    sph(head, 0.05, plainMat("#2A2A20", 0.6, seed + 32), 1.12, 0.2, sz * 0.13, 0.8);
  }
  const mouth = box(head, 0.95, 0.1, 0.46, plainMat("#8E2F38", 0.7, seed + 35), 0.55, -0.2, 0);
  mouth.castShadow = false;
  const jaw = new THREE.Group(); jaw.position.set(0.05, -0.16, 0); head.add(jaw);
  box(jaw, 1.05, 0.16, 0.54, belly, 0.55, -0.05, 0);
  for (let i = 0; i < 7; i++) {
    for (const sz of [-1, 1]) {
      const toothU = cone(head, 0.078, 0.38, plainMat("#FFF6DC", 0.45, seed + 40),
        0.22 + i * 0.15, -0.27, sz * 0.29, 6);
      toothU.rotation.x = Math.PI;
      cone(jaw, 0.07, 0.3, plainMat("#FFF6DC", 0.45, seed + 41),
        0.18 + i * 0.15, 0.12, sz * 0.25, 6);
    }
  }
  // kaki pendek bercakar
  for (const [lx, lz] of [[0.75, 0.52], [0.75, -0.52], [-0.8, 0.52], [-0.8, -0.52]] as Array<[number, number]>) {
    const leg = cyl(grp, 0.13, 0.16, 0.55, skin, lx, 0.12, lz, 9);
    leg.rotation.x = lz > 0 ? 0.65 : -0.65;
    for (let c = 0; c < 3; c++) {
      const claw = cone(grp, 0.035, 0.16, plainMat("#E8E0C8", 0.55, seed + 50),
        lx + 0.16, -0.06, lz + (lz > 0 ? 0.3 : -0.3) + (c - 1) * 0.09, 6);
      claw.rotation.z = -1.35;
    }
  }
  contact(g, x, z, 2.0 * s, 0.42, Math.max(0.03, y + 0.02));
  ups.push((t, u = 0) => {
    tailSegs.forEach((seg, i) => {
      seg.rotation.y = Math.sin(t * 1.5 - i * 0.65 + seed) * (0.1 + i * 0.055);
    });
    head.rotation.z = Math.sin(t * 0.8 + seed) * 0.045;
    head.position.y = 1.0 + Math.sin(t * 1.1 + seed) * 0.035;
    jaw.rotation.z = -(0.3 + Math.max(0, Math.sin(t * 0.55 + seed + u * 2.2)) * 0.16);
    grp.position.y = y + Math.sin(t * 0.9 + seed) * 0.025 * s;
    grp.rotation.z = Math.sin(t * 0.7 + seed) * 0.012;
  });
  return grp;
}
function kingCobra(g: THREE.Group, ups: Updater[], x: number, y: number, z: number,
  s: number, seed: number) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); grp.scale.setScalar(s);
  g.add(grp);
  const skin = scaleMat(seed, 0x5A5E42);
  const skinDark = scaleMat(seed + 1, 0x454A34);
  const bellyMat = plainMat("#CFC49A", 0.82, seed + 2);
  // lilitan badan di tanah
  for (let i = 0; i < 3; i++) {
    const coil = mesh(grp, new THREE.TorusGeometry(0.72 - i * 0.13, 0.17 - i * 0.02, 10, 30),
      i % 2 ? skinDark : skin, 0, 0.16 + i * 0.17, 0);
    coil.rotation.x = Math.PI / 2;
    coil.scale.set(1.15, 1, 0.92);
  }
  const tailTip = cone(grp, 0.09, 0.8, skinDark, 0.95, 0.14, 0.35, 8);
  tailTip.rotation.z = 1.35; tailTip.rotation.y = -0.5;
  // badan tegak melengkung
  const upper = new THREE.Group(); upper.position.set(0, 0.42, 0); grp.add(upper);
  let py = 0;
  for (let i = 0; i < 6; i++) {
    const seg = sph(upper, 0.21 - i * 0.012, i % 2 ? skinDark : skin,
      Math.sin(i * 0.55) * 0.07, py + 0.16, 0, 1.25);
    seg.scale.z = 0.82;
    py += 0.27;
  }
  // tudung lebar: elips pipih plus perut terang bergaris
  const hood = sph(upper, 0.62, skin, 0, 1.72, -0.1, 1.28);
  hood.scale.set(1.02, 1.28, 0.34);
  const hoodFace = sph(upper, 0.5, bellyMat, 0, 1.66, 0.06, 1.22);
  hoodFace.scale.set(0.82, 1.22, 0.3);
  for (let i = 0; i < 5; i++) {
    const stripe = box(upper, 0.62 - i * 0.05, 0.045, 0.03, skinDark, 0, 1.28 + i * 0.21, 0.2);
    stripe.castShadow = false;
  }
  // kepala di puncak tudung
  const head = new THREE.Group(); head.position.set(0, 2.42, 0.08); upper.add(head);
  const skull = sph(head, 0.24, skinDark, 0, 0, 0, 0.88); skull.scale.x = 1.05;
  const snout = sph(head, 0.16, skin, 0, -0.05, 0.16, 0.75); snout.scale.z = 1.25;
  for (const sx of [-1, 1]) {
    const eye = sph(head, 0.055, plainMat("#14120E", 0.3, seed + 10), sx * 0.13, 0.07, 0.17, 1);
    eye.castShadow = false;
    sph(head, 0.028, plainMat("#2A2A20", 0.6, seed + 11), sx * 0.06, -0.03, 0.34, 0.8);
  }
  const tongue = new THREE.Group(); tongue.position.set(0, -0.1, 0.34); head.add(tongue);
  const tongueMat = plainMat("#B83A4A", 0.55, seed + 12);
  const tBase = box(tongue, 0.035, 0.02, 0.3, tongueMat, 0, 0, 0.15);
  tBase.castShadow = false;
  for (const sx of [-1, 1]) {
    const fork = box(tongue, 0.025, 0.018, 0.2, tongueMat, sx * 0.055, 0, 0.38);
    fork.rotation.y = sx * 0.42; fork.castShadow = false;
  }
  contact(g, x, z, 1.05 * s, 0.36, Math.max(0.03, y + 0.02));
  ups.push((t, u = 0) => {
    const sway = Math.sin(t * 1.35 + seed) * 0.085;
    upper.rotation.z = sway;
    upper.rotation.x = Math.sin(t * 0.9 + seed) * 0.04 - u * 0.05;
    upper.position.x = Math.sin(t * 1.35 + seed) * 0.07;
    const flare = 1 + Math.sin(t * 1.8 + seed) * 0.045 + u * 0.1;
    hood.scale.set(1.02 * flare, 1.28, 0.34);
    hoodFace.scale.set(0.82 * flare, 1.22, 0.3);
    head.rotation.y = Math.sin(t * 1.1 + seed) * 0.22;
    head.rotation.z = -sway * 0.7;
    const flick = Math.max(0, Math.sin(t * 2.6 + seed)) ** 3;
    tongue.scale.z = 0.25 + flick * 1.05;
    tongue.visible = flick > 0.04;
  });
  return grp;
}
function mosquito(g: THREE.Group, ups: Updater[], cx: number, cy: number, cz: number,
  s: number, seed: number, radius = 0.55) {
  const grp = new THREE.Group(); grp.scale.setScalar(s); g.add(grp);
  const bodyMat = plainMat("#241D1A", 0.65, seed);
  const stripeMat = plainMat("#F0D98A", 0.7, seed + 1);
  // perut bersegmen bergaris miring ke belakang bawah
  const abdomen = new THREE.Group(); abdomen.position.set(-0.12, 0, 0);
  abdomen.rotation.z = 0.5; grp.add(abdomen);
  for (let i = 0; i < 6; i++) {
    const seg = sph(abdomen, 0.16 - i * 0.014, i % 2 ? stripeMat : bodyMat,
      -0.16 - i * 0.17, 0, 0, 0.92);
    seg.scale.x = 1.25;
  }
  const thorax = sph(grp, 0.24, plainMat("#4A3A30", 0.72, seed + 2), 0.08, 0.1, 0, 1.05);
  thorax.scale.x = 1.3;
  sph(grp, 0.1, stripeMat, 0.02, 0.3, 0, 0.7);
  const head = sph(grp, 0.17, bodyMat, 0.44, 0.16, 0, 0.95);
  head.scale.x = 1.1;
  for (const sz of [-1, 1]) {
    const eye = sph(grp, 0.12, plainMat("#C02030", 0.3, seed + 3), 0.5, 0.24, sz * 0.13, 1);
    eye.castShadow = false;
    const ant = cyl(grp, 0.012, 0.008, 0.42, bodyMat, 0.58, 0.42, sz * 0.12, 6);
    ant.rotation.z = -0.65; ant.rotation.x = sz * 0.4; ant.castShadow = false;
  }
  const prob = cyl(grp, 0.016, 0.006, 0.62, bodyMat, 0.82, 0.02, 0, 6);
  prob.rotation.z = 1.25; prob.castShadow = false;
  // sayap transparan mengepak
  const wings: THREE.Group[] = [];
  for (const sz of [-1, 1]) {
    const wingGrp = new THREE.Group(); wingGrp.position.set(0.05, 0.3, sz * 0.08);
    grp.add(wingGrp); wings.push(wingGrp);
    const wing = sph(wingGrp, 0.42, new THREE.MeshStandardMaterial({
      color: "#F4FBF8", transparent: true, opacity: 0.62, roughness: 0.2,
      emissive: "#FFFFFF", emissiveIntensity: 0.38, side: THREE.DoubleSide,
    }), -0.18, 0.1, sz * 0.42, 0.16);
    wing.scale.set(1.5, 0.16, 0.62);
    wing.rotation.y = sz * 0.5;
    wing.castShadow = false;
  }
  // enam kaki panjang menjuntai
  for (let i = 0; i < 3; i++) {
    for (const sz of [-1, 1]) {
      const hipX = 0.24 - i * 0.2;
      const upperLeg = cyl(grp, 0.018, 0.014, 0.62, bodyMat,
        hipX - 0.08, -0.24, sz * 0.3, 6);
      upperLeg.rotation.x = sz * 0.85; upperLeg.rotation.z = 0.35 - i * 0.3;
      upperLeg.castShadow = false;
      const lowerLeg = cyl(grp, 0.012, 0.008, 0.66, bodyMat,
        hipX - 0.3 + i * 0.12, -0.68, sz * 0.58, 6);
      lowerLeg.rotation.x = sz * 0.3; lowerLeg.rotation.z = -0.25 + i * 0.22;
      lowerLeg.castShadow = false;
    }
  }
  ups.push((t) => {
    const a = t * 0.85 + seed;
    grp.position.set(
      cx + Math.sin(a) * radius,
      cy + Math.sin(t * 2.3 + seed) * 0.16 + Math.sin(a * 2) * 0.1,
      cz + Math.cos(a * 0.8) * radius * 0.45,
    );
    grp.rotation.y = -Math.cos(a) * 0.85;
    grp.rotation.z = Math.sin(t * 3.1 + seed) * 0.09;
    grp.rotation.x = Math.sin(t * 2.2 + seed) * 0.06;
    wings.forEach((w, i) => {
      w.rotation.x = (i ? -1 : 1) * (0.35 + Math.abs(Math.sin(t * 34 + seed)) * 0.85);
    });
  });
  return grp;
}
function fallingLeaves(g: THREE.Group, ups: Updater[], seed: number, n = 16) {
  const r = rng(seed);
  const leaves: Array<{ m: THREE.Mesh; x: number; z: number; ph: number }> = [];
  for (let i = 0; i < n; i++) {
    const m = sph(g, 0.13, leafMat(seed + i, i % 2 ? 0x6E8A3A : 0x8A7A34),
      0, 0, 0, 0.25);
    m.scale.x = 1.6; m.castShadow = false;
    leaves.push({ m, x: (r() - 0.5) * 8, z: -2 + r() * 5, ph: r() });
  }
  ups.push((t) => {
    for (const leaf of leaves) {
      const k = frac(t * 0.09 + leaf.ph);
      leaf.m.position.set(leaf.x + Math.sin(t * 1.3 + leaf.ph * 9) * 0.5,
        6.2 - k * 6.0, leaf.z);
      leaf.m.rotation.set(t * 1.7 + leaf.ph * 7, t * 1.2, t * 0.9);
    }
  });
}
function forestBase(seed: number): { g: THREE.Group; ups: Updater[] } {
  const { g, ups } = outdoorBase(seed, "day", "grass");
  for (const [x, z, s] of [[-3.8, -3.2, 1.5], [3.9, -3.4, 1.6], [-2.2, -4.6, 1.3],
    [2.3, -4.8, 1.4], [0, -5.6, 1.7]] as Array<[number, number, number]>) {
    treeRound(g, x, z, s, ups, seed + Math.round(x * 13));
  }
  palmTree(g, -3.4, -1.4, 1.05, ups, seed + 31, 0.16);
  palmTree(g, 3.5, -1.2, 0.95, ups, seed + 37, -0.14);
  for (const [x, z, s] of [[-2.7, 0.6, 0.85], [2.8, 0.4, 0.95], [-1.9, -1.8, 0.7],
    [2.0, -2.0, 0.75]] as Array<[number, number, number]>) {
    bush(g, x, z, s, seed + Math.round(x * 17));
  }
  const log = cyl(g, 0.3, 0.34, 3.4, woodMat(true), -1.7, 0.3, -0.9, 12);
  log.rotation.z = Math.PI / 2; log.rotation.y = 0.35;
  contact(g, -1.7, -0.9, 1.5, 0.3);
  fallingLeaves(g, ups, seed + 41);
  ups.push(dustMotes(g, 26, seed + 43));
  return { g, ups };
}
function riverBase(seed: number): { g: THREE.Group; ups: Updater[] } {
  const { g, ups } = outdoorBase(seed, "dawn", "sand");
  const mud = box(g, 17, 0.14, 3.4, plainMat("#6E5A40", 0.98, seed), 0, 0.07, -2.6);
  mud.castShadow = false;
  waterPlane(g, ups, seed + 3, 0.16, 1.1);
  mangroves(g, ups, seed + 7);
  reeds(g, ups, seed + 11);
  for (const [x, z, s] of [[-2.9, -1.1, 0.5], [3.0, -1.3, 0.62], [2.2, 2.9, 0.4],
    [-3.1, 2.6, 0.44]] as Array<[number, number, number]>) {
    sph(g, s, rockMat(seed + Math.round(x * 10), 0x7A6E5E), x, s * 0.4, z, 0.72);
    contact(g, x, z, s * 1.15, 0.3);
  }
  ups.push(steamColumn(g, -2.6, 0.4, -2.2, seed + 13, 0.7));
  return { g, ups };
}

// ---------------------------------------------------------------- envs
// S01 frame 1: papan 3 HEWAN PALING MEMATIKAN DI INDONESIA, nyamuk
// raksasa tengah depan, buaya kiri bawah, tudung king cobra kanan.
export const makeEnvFrame1 = (): Asset3D => {
  const { g, ups } = forestBase(101);
  heroBoard(g, 0, 6.05, -2.2, 4.7);
  crocodile(g, ups, -0.78, 0.16, 2.5, 0.84, 111, 1);
  kingCobra(g, ups, 1.62, 0.02, 0.45, 1.0, 113);
  mosquito(g, ups, -0.42, 2.72, 2.95, 1.42, 117, 0.1);
  reeds(g, ups, 119, 16);
  return asset(g, 9, 8, 8, combine(ups));
};
// S02 nomor tiga: muara fajar, buaya muncul, perahu nelayan depan.
export const makeEnvRiverIntro = (): Asset3D => {
  const { g, ups } = riverBase(201);
  textBoard(g, ["3"], "BUAYA MUARA", -1.72, 4.35, -1.9, 2.1, "#173F3A", "#F5D98A");
  crocodile(g, ups, 0.68, 0.14, 2.65, 1.02, 211, -1, true);
  boat(g, ups, -1.42, 3.25, 213);
  return asset(g, 9, 8, 8, combine(ups));
};
// S03 reptil terbesar: buaya utuh setengah terendam, label ukuran.
export const makeEnvRiverWide = (): Asset3D => {
  const { g, ups } = riverBase(301);
  textBoard(g, ["BUAYA MUARA"], "LEWAT 6 METER", 0, 5.15, -2.3, 3.9);
  crocodile(g, ups, -0.62, 0.14, 2.7, 1.08, 311, 1, true);
  boat(g, ups, 1.48, 3.3, 313);
  return asset(g, 9, 8, 8, combine(ups));
};
// S04 menunggu tepi sungai: kepala buaya besar dekat kamera.
export const makeEnvRiverClose = (): Asset3D => {
  const { g, ups } = riverBase(401);
  crocodile(g, ups, -0.58, 0.12, 2.85, 1.24, 411, 1, true);
  boat(g, ups, 1.5, 3.35, 413);
  mosquito(g, ups, 1.35, 3.6, 1.4, 0.34, 417, 0.5);
  return asset(g, 9, 8, 8, combine(ups));
};
// S05 nomor dua: lantai hutan, king cobra menegak pertama kali.
export const makeEnvCobraIntro = (): Asset3D => {
  const { g, ups } = forestBase(501);
  textBoard(g, ["2"], "KING COBRA", 1.78, 4.35, -1.9, 2.1, "#3A3418", "#F5D98A");
  kingCobra(g, ups, -0.62, 0.02, 0.15, 1.08, 511);
  return asset(g, 9, 8, 8, combine(ups));
};
// S06 ular berbisa terpanjang rekor: label papan, cobra tengah.
export const makeEnvCobraWide = (): Asset3D => {
  const { g, ups } = forestBase(601);
  textBoard(g, ["KING COBRA"], "REKOR 5,85 METER", 0, 5.2, -2.35, 4.05, "#3A3418", "#F5D98A");
  kingCobra(g, ups, -0.45, 0.02, 0.3, 1.12, 611);
  return asset(g, 9, 8, 8, combine(ups));
};
// S07 menegakkan badan melebarkan tudung: cobra dekat, daun depan.
export const makeEnvCobraHood = (): Asset3D => {
  const { g, ups } = forestBase(701);
  kingCobra(g, ups, -0.55, 0.02, 0.85, 1.32, 711);
  for (const sx of [-1, 1]) {
    const leaf = sph(g, 0.72, leafMat(720 + sx, 0x4A7434), sx * 2.45, 1.0, 3.6, 0.32);
    leaf.scale.x = 1.7; leaf.rotation.z = sx * -0.5;
    const leaf2 = sph(g, 0.52, leafMat(724 + sx, 0x5E8A3E), sx * 2.4, 3.55, 3.7, 0.3);
    leaf2.scale.x = 1.6; leaf2.rotation.z = sx * 0.45;
  }
  ups.push((t) => {
    g.children.forEach((child, i) => {
      if (i > g.children.length - 5) child.rotation.y = Math.sin(t * 1.2 + i) * 0.05;
    });
  });
  return asset(g, 9, 8, 8, combine(ups));
};
// Kamar tidur malam ruangan asli: dinding, jendela bulan, ranjang
// kelambu, lampu meja, kipas berdiri, lemari, karpet.
function bedroomBase(seed: number, plate: boolean): { g: THREE.Group; ups: Updater[] } {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  const floor = box(g, 15, 0.18, 11, woodMat(), 0, -0.09, 1.2);
  floor.castShadow = false;
  for (let i = 0; i < 11; i++) {
    box(g, 0.06, 0.025, 10.6, woodMat(true), -6 + i * 1.2, 0.012, 1.2).castShadow = false;
  }
  const back = box(g, 15, 8.6, 0.3, plasterMat("#5A6A86", seed), 0, 4.3, -3.4);
  back.castShadow = false;
  for (const sx of [-1, 1]) {
    const side = box(g, 0.3, 8.6, 11, plasterMat("#4E5E7A", seed + sx + 2), sx * 6.4, 4.3, 1.2);
    side.castShadow = false;
    box(g, 0.34, 0.5, 11, woodMat(true), sx * 6.35, 0.25, 1.2);
  }
  box(g, 15, 0.5, 0.34, woodMat(true), 0, 0.25, -3.35);
  for (let i = 0; i < 4; i++) box(g, 13.2, 0.34, 0.4, woodMat(true), 0, 7.6, -2.6 + i * 2.1);
  const rug = box(g, 4.6, 0.05, 2.6, plainMat("#7A3A44", 0.98, seed + 3), 0.2, 0.03, 2.7);
  rug.castShadow = false;
  box(g, 4.1, 0.055, 2.1, plainMat("#9A5A52", 0.98, seed + 4), 0.2, 0.035, 2.7).castShadow = false;
  // jendela bulan kiri belakang plus tirai bergoyang
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.5),
    new THREE.MeshBasicMaterial({ color: "#24304E", fog: false }));
  pane.position.set(-2.85, 4.55, -3.22); g.add(pane);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(0.34, 24),
    new THREE.MeshBasicMaterial({ color: "#F2E8C8", fog: false }));
  moon.position.set(-2.45, 5.25, -3.2); g.add(moon);
  for (let i = 0; i < 14; i++) {
    const star = new THREE.Mesh(new THREE.CircleGeometry(0.035, 8),
      new THREE.MeshBasicMaterial({ color: "#F8F4DC", fog: false }));
    star.position.set(-3.65 + (i % 5) * 0.4, 3.7 + Math.floor(i / 5) * 0.75, -3.2);
    g.add(star);
  }
  box(g, 2.12, 0.16, 0.12, woodMat(true), -2.85, 5.88, -3.18);
  box(g, 2.12, 0.16, 0.12, woodMat(true), -2.85, 3.22, -3.18);
  for (const sx of [-1, 1]) box(g, 0.16, 2.8, 0.12, woodMat(true), -2.85 + sx * 1.0, 4.55, -3.18);
  box(g, 0.09, 2.5, 0.08, woodMat(true), -2.85, 4.55, -3.16);
  const curtains: THREE.Mesh[] = [];
  for (const sx of [-1, 1]) {
    const cur = box(g, 0.5, 2.95, 0.08, plainMat("#3E6E8A", 0.95, seed + sx),
      -2.85 + sx * 1.28, 4.5, -3.05);
    curtains.push(cur);
  }
  ups.push((t) => {
    curtains.forEach((c, i) => { c.rotation.z = Math.sin(t * 0.85 + seed + i * 2) * 0.04; });
    moon.position.x = -2.45 + Math.sin(t * 0.12) * 0.08;
  });
  // lemari kanan belakang
  box(g, 1.7, 3.6, 0.65, woodMat(true), 3.15, 1.8, -2.9);
  for (const sx of [-1, 1]) {
    box(g, 0.74, 3.3, 0.06, woodMat(), 3.15 + sx * 0.4, 1.8, -2.55);
    sph(g, 0.055, metalMat("#C8A84E", seed), 3.15 + sx * 0.1, 1.8, -2.48, 1);
  }
  contact(g, 3.15, -2.7, 1.0, 0.32);
  // ranjang plus kelambu empat tiang
  const bedX = -0.55, bedZ = 0.35;
  box(g, 3.3, 0.42, 2.1, woodMat(true), bedX, 0.42, bedZ);
  box(g, 3.15, 0.34, 1.95, plainMat("#E8E2D2", 0.95, seed + 5), bedX, 0.78, bedZ);
  box(g, 2.15, 0.22, 1.98, plainMat("#3E7A8A", 0.96, seed + 6), bedX + 0.45, 0.92, bedZ);
  box(g, 0.85, 0.24, 1.25, plainMat("#F4EFE0", 0.95, seed + 7), bedX - 1.05, 1.02, bedZ);
  box(g, 0.22, 1.5, 2.1, woodMat(true), bedX - 1.72, 0.95, bedZ);
  contact(g, bedX, bedZ, 1.9, 0.34);
  const netMat = new THREE.MeshStandardMaterial({
    color: "#F6F2E4", transparent: true, opacity: 0.3, roughness: 0.9,
    side: THREE.DoubleSide, depthWrite: false,
    emissive: "#FFFFFF", emissiveIntensity: 0.08,
  });
  const netFront = mesh(g, new THREE.PlaneGeometry(3.35, 2.7), netMat, bedX, 2.35, bedZ + 1.08);
  netFront.castShadow = false;
  const netTop = mesh(g, new THREE.PlaneGeometry(3.35, 2.2), netMat, bedX, 3.72, bedZ);
  netTop.rotation.x = Math.PI / 2; netTop.castShadow = false;
  for (const sx of [-1, 1]) {
    const netSide = mesh(g, new THREE.PlaneGeometry(2.2, 2.7), netMat,
      bedX + sx * 1.68, 2.35, bedZ);
    netSide.rotation.y = Math.PI / 2; netSide.castShadow = false;
    for (const sz of [-1, 1]) {
      cyl(g, 0.045, 0.055, 3.75, woodMat(true), bedX + sx * 1.68, 1.87, bedZ + sz * 1.08, 9);
    }
  }
  ups.push((t) => {
    netFront.rotation.x = Math.sin(t * 1.6 + seed) * 0.035;
    netFront.position.z = bedZ + 1.08 + Math.sin(t * 1.6 + seed) * 0.06;
    netMat.opacity = 0.27 + Math.sin(t * 2.1 + seed) * 0.045;
  });
  // meja lampu kanan ranjang, cahaya hangat berdenyut
  box(g, 0.95, 0.95, 0.8, woodMat(true), 1.85, 0.48, -0.55);
  box(g, 0.8, 0.3, 0.05, woodMat(), 1.85, 0.68, -0.13);
  cyl(g, 0.05, 0.07, 0.62, metalMat("#3A3E46", seed), 1.85, 1.28, -0.55, 10);
  const shade = cone(g, 0.42, 0.5, plainMat("#E8A84E", 0.85, seed + 8), 1.85, 1.78, -0.55, 18);
  shade.castShadow = false;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10),
    new THREE.MeshBasicMaterial({ color: "#FFD98A", fog: false }));
  bulb.position.set(1.85, 1.62, -0.55); g.add(bulb);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 12),
    new THREE.MeshBasicMaterial({ color: "#FFD98A", transparent: true, opacity: 0.18, fog: false }));
  glow.position.copy(bulb.position); g.add(glow);
  contact(g, 1.85, -0.55, 0.62, 0.32);
  ups.push((t) => {
    glow.scale.setScalar(1 + Math.sin(t * 6.5 + seed) * 0.07);
    (glow.material as THREE.MeshBasicMaterial).opacity = 0.16 + Math.sin(t * 6.5 + seed) * 0.035;
  });
  // kipas berdiri kiri depan, baling berputar, kepala menggeleng
  const fan = new THREE.Group(); fan.position.set(-2.35, 0, 2.55); g.add(fan);
  cyl(fan, 0.34, 0.42, 0.14, metalMat("#4A5A66", seed), 0, 0.07, 0, 16);
  cyl(fan, 0.05, 0.05, 1.65, metalMat("#4A5A66", seed), 0, 0.95, 0, 10);
  const fanHead = new THREE.Group(); fanHead.position.set(0, 1.95, 0); fan.add(fanHead);
  const cage = mesh(fanHead, new THREE.TorusGeometry(0.62, 0.035, 8, 36),
    metalMat("#8A9AA4", seed), 0, 0, 0.06);
  cage.castShadow = false;
  const blades = new THREE.Group(); blades.position.z = 0.02; fanHead.add(blades);
  for (let i = 0; i < 3; i++) {
    const blade = sph(blades, 0.34, plainMat("#B8C8CE", 0.6, seed + i), 0, 0.3, 0, 1.25);
    blade.scale.set(0.72, 1.25, 0.14);
    const holder = new THREE.Group(); holder.rotation.z = (i / 3) * Math.PI * 2;
    blades.remove(blade); holder.add(blade); blades.add(holder);
  }
  sph(fanHead, 0.13, metalMat("#4A5A66", seed), 0, 0, 0.1, 0.8);
  contact(g, -2.35, 2.55, 0.55, 0.32);
  ups.push((t) => {
    blades.rotation.z = t * 17 + seed;
    fanHead.rotation.y = Math.sin(t * 0.75 + seed) * 0.55;
  });
  if (plate) {
    // plate angka wajib tertulis DUNIA, menempel dinding belakang
    flatLabel(g, "610 RIBU", 0.65, 5.55, -3.2, 3.1, 0.95, "#F4ECD6", "#8A2432");
    flatLabel(g, "KEMATIAN DUNIA 2024", 0.65, 4.62, -3.2, 3.5, 0.78, "#173F3A", "#F5D98A");
    wallPlate(g, "WHO", 0.65, 3.85, -3.2, 1.25, "#F4ECD6", "#26355E");
  } else {
    flatLabel(g, "NOMOR 1", 0.65, 5.35, -3.2, 2.5, 0.85, "#8A2432", "#F8F2DC");
  }
  ups.push(dustMotes(g, 30, seed + 21));
  return { g, ups };
}
// S08 nomor satu nyamuk: kamar malam, nyamuk melintasi lampu.
export const makeEnvBedroomIntro = (): Asset3D => {
  const { g, ups } = bedroomBase(801, false);
  mosquito(g, ups, 0.42, 3.25, 1.55, 0.98, 811, 0.5);
  return asset(g, 9, 8, 8, combine(ups));
};
// S09 lewat malaria saja: nyamuk lebih dekat kelambu.
export const makeEnvBedroomMalaria = (): Asset3D => {
  const { g, ups } = bedroomBase(901, false);
  mosquito(g, ups, 0.15, 3.35, 1.7, 0.95, 911, 0.7);
  mosquito(g, ups, -1.7, 4.3, 0.6, 0.4, 913, 0.6);
  return asset(g, 9, 8, 8, combine(ups));
};
// S10 WHO 610 ribu dunia 2024: plate dinding, nyamuk depan lampu.
export const makeEnvBedroomPlate = (): Asset3D => {
  const { g, ups } = bedroomBase(1001, true);
  mosquito(g, ups, 0.95, 3.0, 1.85, 1.05, 1011, 0.62);
  return asset(g, 9, 8, 8, combine(ups));
};
// S11 penutup: tiga hewan sejajar, nyamuk paling depan paling
// besar di atas karakter tengah, buaya kiri, king cobra kanan.
export const makeEnvFinale = (): Asset3D => {
  const { g, ups } = forestBase(1101);
  textBoard(g, ["YANG MANA"], "PALING KAMU TAKUTI?", 0, 6.2, -2.6, 4.15, "#173F3A", "#F5D98A");
  crocodile(g, ups, -1.02, 0.16, 2.55, 0.72, 1111, 1, false, true);
  kingCobra(g, ups, 1.58, 0.02, 0.55, 0.96, 1113);
  mosquito(g, ups, -0.58, 3.42, 2.95, 1.24, 1117, 0.14);
  reeds(g, ups, 1119, 14);
  return asset(g, 9, 8, 8, combine(ups));
};
