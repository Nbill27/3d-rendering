// assetlib3d.ts - Pulau Terbesar gaya normal INFOIN AJA 1080x1920.
// Tes 3 paling slot 31 Des: Tempe, Towuti, Toba plus Samosir.
// Geometri three.js dari kode saja, tanpa GLB, tanpa gambar AI.
// Realism otomatis: presetMaterial noise dirt roughness semua
// material padat, tekstur canvas prosedural, contact shadow.
// Papan label bertiang sampai lantai atau tanah, tidak terbang.
// Min 3 gerakan per shot: air beriak, ilalang, burung, daun
// jatuh, perahu bergoyang, ikan melompat, asap kaldera.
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
const sandTex = (pale = false) => ctex("dtSand" + pale, 384, 384, (g, r) => {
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
const cobbleTex = () => ctex("dtCobble", 384, 384, (g, r) => {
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
const grassTex = () => ctex("dtGrass", 384, 384, (g, r) => {
  g.fillStyle = "#5E7E42"; g.fillRect(0, 0, 384, 384);
  noiseOver(g, r, 384, 384, 420);
  for (let i = 0; i < 900; i++) {
    g.strokeStyle = `rgba(${52 + r() * 60},${104 + r() * 60},44,${0.35 + r() * 0.4})`;
    g.lineWidth = 1.6;
    const x = r() * 384, y = r() * 384;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 7, y - 6 - r() * 9); g.stroke();
  }
});
const woodTex = (dark = false) => ctex("dtWood" + dark, 384, 256, (g, r) => {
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
// Papan hero frame 1: angka 3 raksasa plus PULAU TERBESAR.
const heroTex = () => ctex("dtHero", 1024, 512, (g, r) => {
  g.fillStyle = "#173F3A"; g.fillRect(0, 0, 1024, 512);
  noiseOver(g, r, 1024, 512, 200);
  g.strokeStyle = "#F5D98A"; g.lineWidth = 12; g.strokeRect(24, 24, 976, 464);
  g.fillStyle = "#F5D98A"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "800 400px Poppins, sans-serif";
  g.fillText("3", 196, 266);
  g.fillStyle = "#FFFFFF";
  g.font = "800 100px Poppins, sans-serif";
  g.fillText("PULAU", 648, 168);
  g.fillText("TERBESAR", 648, 308);
  g.fillStyle = "#F5D98A";
  g.font = "800 56px Poppins, sans-serif";
  g.fillText("DI INDONESIA", 648, 424);
});
const skyTex = (top: string, mid: string, bot: string) =>
  ctex("dtSky" + top + mid + bot, 64, 512, (g) => {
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
  const tex = boardTex("dtBoard" + lines.join("|") + (sub ?? ""), lines, bg, fg, sub);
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
  const tex = boardTex("dtPlate" + text + bg, [text], bg, fg);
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
  ctex("dtLabel" + text + bg, 1024, 256, (g, r) => {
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

// ---------------------------------------------------------------- perahu danau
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

// ---------------------------------------------------------------- danau 3D
function pineTree(g: THREE.Group, ups: Updater[], x: number, z: number,
  s: number, seed: number) {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); g.add(grp);
  cyl(grp, 0.09 * s, 0.14 * s, 1.15 * s, woodMat(true), 0, 0.57 * s, 0, 9);
  const crown = new THREE.Group(); crown.position.y = 1.05 * s; grp.add(crown);
  for (let i = 0; i < 3; i++) {
    cone(crown, (0.78 - i * 0.19) * s, 1.15 * s,
      leafMat(seed + i, i % 2 ? 0x2E5A38 : 0x3A6E42), 0, (0.5 + i * 0.52) * s, 0, 12);
  }
  contact(g, x, z, 0.72 * s, 0.3);
  ups.push((t) => { crown.rotation.z = Math.sin(t * 0.95 + seed) * 0.032; });
  return grp;
}
function hillRing(g: THREE.Group, ups: Updater[], seed: number, pine = true) {
  const hills: Array<[number, number, number, number]> = [
    [-4.4, -4.6, 2.6, 1.55], [-1.8, -5.4, 3.1, 1.9], [1.2, -5.6, 3.3, 2.05],
    [4.3, -4.7, 2.7, 1.6], [-5.4, -2.2, 2.1, 1.25], [5.5, -2.3, 2.2, 1.3],
  ];
  hills.forEach(([x, z, r, h], i) => {
    const hill = sph(g, r, leafMat(seed + i * 3, i % 2 ? 0x4A7434 : 0x3E6830),
      x, h * 0.32, z, h / r);
    hill.castShadow = false;
    if (pine) {
      pineTree(g, ups, x - r * 0.35, z + r * 0.42, 0.72, seed + i * 7 + 1);
      pineTree(g, ups, x + r * 0.3, z + r * 0.5, 0.58, seed + i * 7 + 2);
    } else {
      treeRound(g, x - r * 0.3, z + r * 0.45, 0.8, ups, seed + i * 7 + 1);
    }
  });
}
function shoreStrip(g: THREE.Group, seed: number, z = 4.15) {
  const strip = box(g, 17, 0.22, 2.7, groundMat("sand"), 0, 0.1, z);
  strip.castShadow = false;
  for (const [x, s] of [[-2.6, 0.42], [2.75, 0.5], [-1.7, 0.3]] as Array<[number, number]>) {
    sph(g, s, rockMat(seed + Math.round(x * 10), 0x7A6E5E), x, s * 0.38, z - 0.85, 0.7);
    contact(g, x, z - 0.85, s * 1.15, 0.3, 0.22);
  }
}
function tinyHouse(g: THREE.Group, x: number, y: number, z: number,
  s: number, seed: number, roof = "#8A3A2E") {
  const grp = new THREE.Group(); grp.position.set(x, y, z); grp.scale.setScalar(s); g.add(grp);
  box(grp, 0.72, 0.52, 0.6, plainMat("#E4D6B8", 0.95, seed), 0, 0.26, 0);
  const rf = cone(grp, 0.62, 0.5, plainMat(roof, 0.92, seed + 1), 0, 0.76, 0, 4);
  rf.rotation.y = Math.PI / 4; rf.scale.set(1.25, 1, 0.95);
  box(grp, 0.16, 0.3, 0.05, woodMat(true), 0, 0.16, 0.32);
  return grp;
}
// Pulau Samosir terbaca sekilas: gundukan hijau memanjang di tengah
// air biru, tepi pasir, pinus, rumah kecil, plat SAMOSIR bertiang.
function samosirIsland(g: THREE.Group, ups: Updater[], x: number, z: number,
  s: number, seed: number, label = true) {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.scale.setScalar(s);
  grp.rotation.y = -0.32; g.add(grp);
  const rim = sph(grp, 1.55, groundMat("sandPale"), 0, 0.1, 0, 0.16);
  rim.scale.x = 1.65; rim.castShadow = false;
  const mound = sph(grp, 1.42, leafMat(seed, 0x527E3A), 0, 0.34, 0, 0.34);
  mound.scale.x = 1.62;
  const peak = sph(grp, 0.95, leafMat(seed + 1, 0x40682E), -0.35, 0.62, -0.12, 0.42);
  peak.scale.x = 1.5;
  for (const [px, pz, ps] of [[-1.55, 0.18, 0.5], [-0.7, -0.42, 0.62], [0.15, 0.34, 0.55],
    [0.95, -0.3, 0.6], [1.65, 0.22, 0.46]] as Array<[number, number, number]>) {
    pineTree(grp, ups, px, pz, ps, seed + Math.round(px * 13) + 4);
  }
  tinyHouse(grp, -0.25, 0.72, 0.42, 0.72, seed + 21);
  tinyHouse(grp, 0.78, 0.6, 0.38, 0.6, seed + 23, "#5E4026");
  tinyHouse(grp, -1.15, 0.5, 0.4, 0.55, seed + 25, "#5E4026");
  if (label) {
    wallPlate(grp, "SAMOSIR", 0.1, 1.28, 0.72, 1.55, "#F4ECD6", "#8A2432");
    for (const sx of [-0.55, 0.75]) {
      cyl(grp, 0.035, 0.045, 0.85, woodMat(true), sx, 0.72, 0.66, 8);
    }
  }
  ups.push((t) => { grp.position.y = Math.sin(t * 0.8 + seed) * 0.012; });
  return grp;
}
export function stiltHouse(g: THREE.Group, x: number, z: number, s: number,
  seed: number, bolon = false) {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.scale.setScalar(s); g.add(grp);
  for (const sx of [-0.75, 0.75]) for (const sz of [-0.5, 0.5]) {
    cyl(grp, 0.07, 0.09, 1.15, woodMat(true), sx, 0.57, sz, 9);
  }
  box(grp, 1.95, 1.05, 1.35, woodMat(), 0, 1.68, 0);
  box(grp, 0.42, 0.72, 0.06, woodMat(true), 0, 1.55, 0.7);
  for (const sx of [-0.62, 0.62]) {
    box(grp, 0.4, 0.42, 0.06, plainMat("#F2D98A", 0.7, seed), sx, 1.82, 0.7);
  }
  if (bolon) {
    // atap pelana tinggi rumah bolon Batak, ujung menjulang
    for (const sx of [-1, 1]) {
      const slab = box(grp, 1.55, 0.12, 1.75, plainMat("#6E3428", 0.94, seed + 2),
        sx * 0.62, 2.78, 0);
      slab.rotation.z = sx * -0.72;
    }
    box(grp, 0.18, 0.5, 1.8, plainMat("#8A2432", 0.92, seed + 3), 0, 3.28, 0);
    flatLabel(grp, "RUMAH BOLON", 0, 2.32, 0.72, 1.5, 0.34, "#F4ECD6", "#8A2432");
  } else {
    const rf = cone(grp, 1.55, 0.95, plainMat("#7A5A34", 0.96, seed + 2), 0, 2.68, 0, 4);
    rf.rotation.y = Math.PI / 4; rf.scale.set(1.3, 1, 1.0);
  }
  contact(g, x, z, 1.45 * s, 0.32);
  return grp;
}
export function lilyPads(g: THREE.Group, ups: Updater[], seed: number, n = 14) {
  const r = rng(seed);
  const pads: Array<{ m: THREE.Mesh; y: number; ph: number }> = [];
  for (let i = 0; i < n; i++) {
    const x = (r() - 0.5) * 7.6, z = -1.9 + r() * 4.6;
    if (Math.abs(x) < 1.35 && z > 1.4) continue;
    const pad = mesh(g, new THREE.CircleGeometry(0.24 + r() * 0.2, 18),
      leafMat(seed + i, i % 2 ? 0x4E8A44 : 0x3E7438), x, 0.2, z);
    pad.rotation.x = -Math.PI / 2; pad.castShadow = false;
    pads.push({ m: pad, y: 0.2, ph: r() * 6.28 });
    if (i % 4 === 0) {
      const flower = sph(g, 0.1, plainMat("#E88AB0", 0.8, seed + i), x + 0.12, 0.3, z, 0.8);
      pads.push({ m: flower, y: 0.3, ph: r() * 6.28 });
    }
  }
  ups.push((t) => {
    for (const p of pads) p.m.position.y = p.y + Math.sin(t * 1.5 + p.ph) * 0.022;
  });
}
function fishJump(g: THREE.Group, ups: Updater[], x: number, z: number, seed: number) {
  const grp = new THREE.Group(); g.add(grp);
  const body = sph(grp, 0.3, plainMat("#B8C8CE", 0.5, seed), 0, 0, 0, 0.62);
  body.scale.x = 1.7;
  const tail = cone(grp, 0.2, 0.42, plainMat("#7A9AA8", 0.6, seed + 1), -0.58, 0, 0, 8);
  tail.rotation.z = Math.PI / 2; tail.scale.z = 0.35;
  sph(grp, 0.055, plainMat("#20242A", 0.6, seed + 2), 0.36, 0.08, 0.15, 1);
  ups.push((t) => {
    const k = frac(t * 0.24 + seed * 0.07);
    grp.position.set(x - 0.9 + k * 1.8, 0.22 + Math.sin(k * Math.PI) * 0.95, z);
    grp.rotation.z = (0.5 - k) * 1.15;
    grp.visible = k < 0.92;
  });
}
export function depthGauge(g: THREE.Group, ups: Updater[], x: number, z: number, seed: number) {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); g.add(grp);
  for (let i = 0; i < 6; i++) {
    cyl(grp, 0.11, 0.11, 0.52, plainMat(i % 2 ? "#F4ECD6" : "#C03A32", 0.85, seed + i),
      0, 0.26 + i * 0.52, 0, 12);
  }
  wallPlate(grp, "5 M", 0, 3.55, 0.1, 0.95, "#F4ECD6", "#8A2432");
  cyl(grp, 0.16, 0.16, 0.14, metalMat("#8A9AA4", seed), 0, 3.18, 0, 14);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.025, 6, 32),
    new THREE.MeshBasicMaterial({ color: "#EAF4EC", transparent: true, opacity: 0.65 }));
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.2; grp.add(ring);
  ups.push((t) => {
    const k = frac(t * 0.3 + seed * 0.03);
    ring.scale.setScalar(0.6 + k * 2.2);
    (ring.material as THREE.MeshBasicMaterial).opacity = 0.65 * (1 - k);
    grp.rotation.z = Math.sin(t * 0.9 + seed) * 0.016;
  });
}
function labelOnPosts(g: THREE.Group, text: string, x: number, y: number,
  z: number, w: number, bg: string, fg: string) {
  flatLabel(g, text, x, y, z, w, w * 0.27, bg, fg);
  for (const sx of [-w / 2 + 0.22, w / 2 - 0.22]) {
    const postH = Math.max(0.4, y - w * 0.14);
    cyl(g, 0.055, 0.075, postH, woodMat(true), x + sx, postH / 2, z - 0.08, 9);
    contact(g, x + sx, z - 0.08, 0.2, 0.3, 0.2);
  }
}
function lakeBase(seed: number, sky: SkyKind, water = "#2E7E96",
  ground: "sand" | "sandPale" | "grass" = "grass"): { g: THREE.Group; ups: Updater[] } {
  const { g, ups } = outdoorBase(seed, sky, ground);
  waterPlane(g, ups, seed + 3, 0.16, -0.55, water);
  shoreStrip(g, seed + 5);
  ups.push(dustMotes(g, 22, seed + 9));
  return { g, ups };
}
function forestLakeBase(seed: number): { g: THREE.Group; ups: Updater[] } {
  const { g, ups } = lakeBase(seed, "day", "#2E6E72");
  hillRing(g, ups, seed + 11, false);
  for (const [x, z, s] of [[-3.5, -1.5, 1.25], [3.6, -1.7, 1.35], [-2.9, 0.4, 0.95],
    [3.0, 0.2, 1.0]] as Array<[number, number, number]>) {
    treeRound(g, x, z, s, ups, seed + Math.round(x * 13));
  }
  bush(g, -2.75, 1.15, 0.8, seed + 29);
  bush(g, 2.8, 1.0, 0.85, seed + 30);
  palmTree(g, -3.3, 1.7, 0.9, ups, seed + 31, 0.15);
  palmTree(g, 3.35, 1.55, 0.85, ups, seed + 37, -0.14);
  fallingLeaves(g, ups, seed + 41);
  ups.push(steamColumn(g, -2.2, 0.5, -2.6, seed + 43, 0.85));
  ups.push(steamColumn(g, 2.4, 0.5, -2.9, seed + 47, 0.7));
  return { g, ups };
}
export function aerialLake(seed: number, islandScale: number): { g: THREE.Group; ups: Updater[] } {
  const { g, ups } = outdoorBase(seed, "day", "grass");
  const lake = mesh(g, new THREE.CircleGeometry(5.6, 44),
    new THREE.MeshStandardMaterial({
      color: "#2E7E96", roughness: 0.22, metalness: 0.1,
      emissive: "#2E7E96", emissiveIntensity: 0.14,
    }), 0, 0.14, -0.7);
  lake.rotation.x = -Math.PI / 2; lake.scale.set(1.18, 0.92, 1); lake.castShadow = false;
  const rim = mesh(g, new THREE.TorusGeometry(5.62, 0.3, 10, 48),
    leafMat(seed + 2, 0x40682E), 0, 0.16, -0.7);
  rim.rotation.x = Math.PI / 2; rim.scale.set(1.18, 0.92, 0.55); rim.castShadow = false;
  samosirIsland(g, ups, -0.15, -0.75, islandScale, seed + 7);
  hillRing(g, ups, seed + 11, true);
  for (const [x, z, s] of [[-4.6, 1.9, 0.85], [4.7, 1.7, 0.9], [-3.9, 3.1, 0.65],
    [4.0, 3.2, 0.7]] as Array<[number, number, number]>) {
    pineTree(g, ups, x, z, s, seed + Math.round(x * 11));
  }
  shoreStrip(g, seed + 13, 4.5);
  ups.push(dustMotes(g, 18, seed + 17));
  return { g, ups };
}


// Peta pulau poligon kode di papan easel bertiang, bentuk terbaca.
const ISLAND_SHAPES: Record<string, Array<[number, number]>> = {
  sumatera: [[-1.7,1.25],[-1.25,1.45],[-0.75,1.05],[-0.15,0.55],[0.45,0.05],[1.05,-0.5],[1.65,-1.05],[1.45,-1.35],[0.85,-0.95],[0.2,-0.45],[-0.45,0.05],[-1.05,0.55],[-1.55,0.85]],
  kalimantan: [[-1.5,0.75],[-1.05,1.25],[-0.25,1.45],[0.65,1.25],[1.45,1.5],[1.7,1.05],[1.25,0.65],[1.55,0.05],[1.15,-0.75],[0.45,-1.3],[-0.45,-1.35],[-1.25,-0.85],[-1.65,-0.1]],
  papua: [[-2.05,0.75],[-1.75,1.25],[-1.25,1.15],[-1.05,0.7],[-0.55,0.85],[0.25,0.75],[1.05,0.45],[1.95,-0.25],[2.15,-0.65],[1.35,-0.55],[0.45,-0.45],[-0.45,-0.35],[-1.15,-0.15],[-1.65,0.25]],
  jawa: [[-1.8,0.25],[-1.2,0.5],[-0.3,0.42],[0.7,0.48],[1.8,0.2],[1.65,-0.25],[0.6,-0.42],[-0.7,-0.4],[-1.7,-0.2]],
};
function islandMap(g: THREE.Group, ups: Updater[], kind: string, x: number, y: number, z: number, s: number, seed: number, color = 0x527E3A) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); grp.scale.setScalar(s); g.add(grp);
  box(grp, 4.7, 3.35, 0.14, woodMat(true), 0, 0, -0.1);
  const sea = mesh(grp, new THREE.PlaneGeometry(4.45, 3.1), new THREE.MeshStandardMaterial({ color: "#2E7E96", roughness: 0.35, emissive: "#2E7E96", emissiveIntensity: 0.16 }), 0, 0, 0.0);
  sea.castShadow = false;
  const pts = ISLAND_SHAPES[kind];
  for (const [scale, mat, zz] of [[1.08, plainMat("#D9BE8E", 0.95, seed), 0.03], [1.0, leafMat(seed + 2, color), 0.09]] as Array<[number, THREE.Material, number]>) {
    const shape = new THREE.Shape();
    pts.forEach(([px, py], i) => { if (i === 0) shape.moveTo(px * scale, py * scale); else shape.lineTo(px * scale, py * scale); });
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 });
    mesh(grp, geo, mat, 0, 0, zz);
  }
  for (const [px, py] of [[-0.9, 0.45], [0.1, -0.1], [0.95, 0.35]] as Array<[number, number]>) {
    cone(grp, 0.22, 0.55, leafMat(seed + 5, 0x2E5A38), px, py, 0.32, 10).rotation.x = Math.PI / 2;
  }
  for (const sx of [-1.75, 1.75]) {
    cyl(g, 0.07, 0.09, Math.max(0.5, y - 1.55 * s), woodMat(true), x + sx * s, Math.max(0.25, (y - 1.55 * s) / 2), z - 0.18, 9);
  }
  ups.push((t) => { grp.rotation.z = Math.sin(t * 0.7 + seed) * 0.008; });
  return grp;
}

// ---------------------------------------------------------------- envs
export const makeEnvFrame1 = (): Asset3D => {
  const { g, ups } = lakeBase(101, "day");
  hillRing(g, ups, 111, false);
  heroBoard(g, 0, 6.05, -2.5, 4.55);
  islandMap(g, ups, "papua", -0.75, 2.65, -1.15, 0.82, 117);
  labelOnPosts(g, "PULAU PAPUA", -1.28, 1.15, 2.05, 2.25, "#173F3A", "#F5D98A");
  palmTree(g, -3.15, 1.9, 0.95, ups, 121, 0.14);
  palmTree(g, 3.25, 1.65, 0.88, ups, 123, -0.13);
  reeds(g, ups, 127, 14);
  fishJump(g, ups, 1.55, 0.7, 129);
  return asset(g, 9, 8, 8, combine(ups));
};
export const makeEnvCaldera = (): Asset3D => {
  const { g, ups } = lakeBase(201, "dawn", "#3A7E8E");
  hillRing(g, ups, 217, false);
  textBoard(g, ["BUKAN"], "JAWA", 0.55, 5.5, -2.5, 3.8, "#5E2A22", "#F5D98A");
  islandMap(g, ups, "jawa", -0.85, 2.55, -1.1, 0.78, 219, 0x6E8A3A);
  labelOnPosts(g, "PULAU JAWA", -1.25, 1.1, 2.0, 2.1, "#5E2A22", "#F5D98A");
  palmTree(g, 3.1, 1.7, 0.92, ups, 221, -0.12);
  reeds(g, ups, 223, 14);
  return asset(g, 9, 8, 8, combine(ups));
};
export const makeEnvTempeIntro = (): Asset3D => {
  const { g, ups } = lakeBase(301, "hot", "#4E8A72");
  hillRing(g, ups, 311, false);
  textBoard(g, ["3"], "SUMATERA", 1.68, 4.65, -2.0, 2.3, "#2E5A38", "#F5D98A");
  islandMap(g, ups, "sumatera", -0.95, 2.65, -1.1, 0.82, 313);
  reeds(g, ups, 317, 22);
  boat(g, ups, -0.85, 2.9, 321);
  fishJump(g, ups, 1.35, 0.55, 323);
  return asset(g, 9, 8, 8, combine(ups));
};
export const makeEnvTempeWide = (): Asset3D => {
  const { g, ups } = lakeBase(401, "hot", "#4E8A72");
  hillRing(g, ups, 411, false);
  textBoard(g, ["SUMATERA"], "473 RIBU KM2", 0, 5.45, -2.4, 4.05, "#2E5A38", "#F5D98A");
  islandMap(g, ups, "sumatera", -0.65, 2.55, -1.15, 0.88, 413);
  reeds(g, ups, 417, 24);
  boat(g, ups, 1.02, 2.95, 421);
  fishJump(g, ups, -1.5, 0.7, 423);
  return asset(g, 9, 8, 8, combine(ups));
};
export const makeEnvTempeShallow = (): Asset3D => {
  const { g, ups } = lakeBase(501, "hot", "#5E9A7E");
  hillRing(g, ups, 511, false);
  textBoard(g, ["SELURUHNYA"], "MILIK INDONESIA", 0.35, 5.45, -2.45, 4.0, "#2E5A38", "#F5D98A");
  islandMap(g, ups, "sumatera", -0.85, 2.6, -1.1, 0.85, 513);
  labelOnPosts(g, "SUMATERA", -1.35, 1.05, 2.0, 1.95, "#173F3A", "#F5D98A");
  reeds(g, ups, 517, 20);
  boat(g, ups, 1.08, 3.0, 521);
  fishJump(g, ups, 0.15, 0.35, 523);
  return asset(g, 9, 8, 8, combine(ups));
};
export const makeEnvTowutiIntro = (): Asset3D => {
  const { g, ups } = forestLakeBase(601);
  textBoard(g, ["JAWA 128 RIBU"], "SUMATERA 4X JAWA", 0, 5.5, -2.45, 4.15, "#5E2A22", "#F5D98A");
  islandMap(g, ups, "sumatera", -1.05, 2.75, -1.1, 0.72, 613);
  islandMap(g, ups, "jawa", 1.35, 1.65, -0.55, 0.42, 615, 0x6E8A3A);
  reeds(g, ups, 617, 18);
  boat(g, ups, -0.9, 2.9, 621);
  fishJump(g, ups, 1.45, 0.6, 623);
  return asset(g, 9, 8, 8, combine(ups));
};
export const makeEnvTowutiWide = (): Asset3D => {
  const { g, ups } = forestLakeBase(701);
  textBoard(g, ["2"], "KALIMANTAN", 1.68, 4.65, -2.0, 2.35, "#173F3A", "#F5D98A");
  islandMap(g, ups, "kalimantan", -0.95, 2.65, -1.1, 0.82, 713);
  reeds(g, ups, 717, 20);
  boat(g, ups, -0.55, 1.15, 721);
  fishJump(g, ups, 1.6, 0.45, 725);
  return asset(g, 9, 8, 8, combine(ups));
};
export const makeEnvTobaIntro = (): Asset3D => {
  const { g, ups } = lakeBase(801, "day");
  hillRing(g, ups, 811, false);
  textBoard(g, ["KALIMANTAN"], "743 RIBU KM2", 0, 5.5, -2.45, 4.1, "#173F3A", "#F5D98A");
  islandMap(g, ups, "kalimantan", -0.75, 2.6, -1.15, 0.86, 813);
  labelOnPosts(g, "MALAYSIA BRUNEI", -1.3, 1.05, 2.0, 2.35, "#173F3A", "#F5D98A");
  palmTree(g, 3.2, 1.75, 0.92, ups, 821, -0.12);
  reeds(g, ups, 827, 14);
  return asset(g, 9, 8, 8, combine(ups));
};
export const makeEnvTobaAerial = (): Asset3D => {
  const { g, ups } = lakeBase(901, "day");
  hillRing(g, ups, 911, false);
  textBoard(g, ["1"], "PAPUA", 1.68, 4.65, -2.0, 2.2, "#8A2432", "#F8F2DC");
  islandMap(g, ups, "papua", -0.95, 2.65, -1.1, 0.82, 913);
  palmTree(g, -3.2, 1.85, 0.95, ups, 921, 0.13);
  palmTree(g, 3.25, 1.7, 0.9, ups, 923, -0.12);
  reeds(g, ups, 927, 14);
  fishJump(g, ups, 1.5, 0.6, 929);
  return asset(g, 9, 8, 8, combine(ups));
};
export const makeEnvSamosirAerial = (): Asset3D => {
  const { g, ups } = lakeBase(1001, "day");
  hillRing(g, ups, 1011, false);
  textBoard(g, ["PAPUA"], "786 RIBU KM2", 0, 5.5, -2.45, 4.1, "#8A2432", "#F8F2DC");
  islandMap(g, ups, "papua", -0.7, 2.6, -1.15, 0.88, 1013);
  labelOnPosts(g, "PAPUA NUGINI", -1.3, 1.05, 2.0, 2.2, "#8A2432", "#F8F2DC");
  palmTree(g, 3.2, 1.75, 0.92, ups, 1021, -0.12);
  reeds(g, ups, 1027, 14);
  fishJump(g, ups, 1.55, 0.6, 1029);
  return asset(g, 9, 8, 8, combine(ups));
};
export const makeEnvFinale = (): Asset3D => {
  const { g, ups } = lakeBase(1101, "day");
  hillRing(g, ups, 1111, false);
  textBoard(g, ["KAMU TINGGAL"], "DI PULAU MANA?", 0, 5.85, -2.55, 4.1, "#173F3A", "#F5D98A");
  islandMap(g, ups, "papua", -0.65, 2.65, -1.15, 0.84, 1117);
  labelOnPosts(g, "PULAU PAPUA", -1.55, 1.1, 2.0, 2.05, "#173F3A", "#F5D98A");
  palmTree(g, -3.2, 1.85, 0.95, ups, 1121, 0.13);
  palmTree(g, 3.25, 1.7, 0.9, ups, 1123, -0.12);
  reeds(g, ups, 1127, 14);
  fishJump(g, ups, 1.7, 0.65, 1129);
  return asset(g, 9, 8, 8, combine(ups));
};
