// assetlib3d.ts - Perbatasan Aneh gaya lama INFOIN AJA 1080x1920.
// Tes 3 paling video 3: Nahwa di dalam Madha di dalam Uni Emirat
// Arab, Baarle Belgia di dalam Belanda, Bir Tawil tidak diklaim
// Mesir dan Sudan. Geometri three.js dari kode saja, tanpa GLB,
// tanpa gambar AI. Realism otomatis: presetMaterial noise dirt
// roughness semua material padat, tekstur canvas prosedural,
// contact shadow. Papan teks selalu bertiang sampai lantai atau
// menempel dinding, tidak terbang. Min 3 gerakan per shot: awan,
// burung, palem bergoyang, kambing, air falaj, kucing jalan,
// mobil lewat, kipas langit-langit, jam bandul, uap ketel,
// semak guling, pusaran debu, burung nasar melingkar, semut
// garis batas di peta.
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
const sandTex = (pale = false) => ctex("paSand" + pale, 384, 384, (g, r) => {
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
const cobbleTex = () => ctex("paCobble", 384, 384, (g, r) => {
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
const grassTex = () => ctex("paGrass", 384, 384, (g, r) => {
  g.fillStyle = "#5E7E42"; g.fillRect(0, 0, 384, 384);
  noiseOver(g, r, 384, 384, 420);
  for (let i = 0; i < 900; i++) {
    g.strokeStyle = `rgba(${52 + r() * 60},${104 + r() * 60},44,${0.35 + r() * 0.4})`;
    g.lineWidth = 1.6;
    const x = r() * 384, y = r() * 384;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 7, y - 6 - r() * 9); g.stroke();
  }
});
const woodTex = (dark = false) => ctex("paWood" + dark, 384, 256, (g, r) => {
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
const plasterTex = (base: string) => ctex("paPlaster" + base, 384, 384, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 384, 384);
  noiseOver(g, r, 384, 384, 650);
  for (let i = 0; i < 26; i++) {
    g.strokeStyle = `rgba(90,70,44,${0.1 + r() * 0.14})`;
    g.lineWidth = 1 + r() * 2;
    const x = r() * 384, y = r() * 384;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 60, y + 30 + r() * 70); g.stroke();
  }
});
const brickTex = (tone = 0) => ctex("paBrick" + tone, 512, 384, (g, r) => {
  g.fillStyle = "#8A7A68"; g.fillRect(0, 0, 512, 384);
  const bh = 42, bw = 118;
  for (let row = 0; row < 384 / bh; row++) {
    for (let col = -1; col < 512 / bw + 1; col++) {
      const x = col * bw + (row % 2) * bw / 2, y = row * bh;
      const red = 128 + tone * 22 + r() * 44;
      g.fillStyle = `rgb(${red},${62 + tone * 14 + r() * 22},${48 + r() * 16})`;
      g.fillRect(x + 3, y + 3, bw - 6, bh - 6);
    }
  }
  noiseOver(g, r, 512, 384, 520);
});
const roofTex = () => ctex("paRoof", 384, 256, (g, r) => {
  g.fillStyle = "#4A4038"; g.fillRect(0, 0, 384, 256);
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 10; col++) {
      const v = 66 + r() * 30;
      g.fillStyle = `rgb(${v + 14},${v},${v * 0.86})`;
      g.beginPath();
      g.roundRect(col * 40 + (row % 2) * 20 - 18, row * 32, 38, 34, 9);
      g.fill();
    }
  }
  noiseOver(g, r, 384, 256, 260);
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
// Papan hero frame 1: angka 3 raksasa plus PERBATASAN PALING ANEH.
const heroTex = () => ctex("paHero", 1024, 512, (g, r) => {
  g.fillStyle = "#173F3A"; g.fillRect(0, 0, 1024, 512);
  noiseOver(g, r, 1024, 512, 200);
  g.strokeStyle = "#F5D98A"; g.lineWidth = 12; g.strokeRect(24, 24, 976, 464);
  g.fillStyle = "#F5D98A"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "800 400px Poppins, sans-serif";
  g.fillText("3", 196, 266);
  g.fillStyle = "#FFFFFF";
  g.font = "800 104px Poppins, sans-serif";
  g.fillText("PERBATASAN", 648, 168);
  g.fillText("PALING ANEH", 648, 308);
  g.fillStyle = "#F5D98A";
  g.font = "800 56px Poppins, sans-serif";
  g.fillText("DI DUNIA", 648, 424);
});
const skyTex = (top: string, mid: string, bot: string) =>
  ctex("paSky" + top + mid + bot, 64, 512, (g) => {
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
const brickMat = (tone = 0, seed = 5) => cached(`brick${tone}${seed}`, () => {
  const tex = brickTex(tone).clone(); tex.needsUpdate = true; tex.repeat.set(2.4, 1.8);
  const m = presetMaterial("brick", { color: 0x9A6A52, seed, repeat: [2.4, 1.8], dirt: 0.5, roughness: 0.96 });
  m.map = tex; m.bumpMap = tex; m.bumpScale = 0.7;
  return m;
});
const roofMat = () => cached("roof", () => {
  const tex = roofTex().clone(); tex.needsUpdate = true; tex.repeat.set(3, 2);
  const m = presetMaterial("wall", { color: 0x55483E, seed: 7, repeat: [3, 2], dirt: 0.44, roughness: 0.95 });
  m.map = tex; m.bumpMap = tex; m.bumpScale = 0.6;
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
const glassMat = (color = "#BFD8DE") => cached(`glass${color}`, () =>
  new THREE.MeshStandardMaterial({
    color, roughness: 0.18, metalness: 0.05, transparent: true, opacity: 0.85,
    emissive: color, emissiveIntensity: 0.16,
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
  const tex = boardTex("paBoard" + lines.join("|") + (sub ?? ""), lines, bg, fg, sub);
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
  const tex = boardTex("paPlate" + text + bg, [text], bg, fg);
  box(g, w + 0.08, h + 0.08, 0.06, woodMat(true), x, y, z - 0.02);
  const mm = mesh(g, new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, emissive: "#FFFFFF", emissiveMap: tex, emissiveIntensity: 0.14 }),
    x, y, z + 0.02);
  mm.castShadow = false;
  return mm;
}
// Garis batas putih di tanah, dari z0 ke z1 pada x tetap.
function borderLineGround(g: THREE.Group, x: number, z0: number, z1: number, w = 0.17) {
  const len = Math.abs(z1 - z0);
  const line = box(g, w, 0.035, len, plainMat("#F8F6EE", 0.82, 31), x, 0.035, (z0 + z1) / 2);
  line.castShadow = false;
  for (let z = Math.min(z0, z1) + 0.35; z < Math.max(z0, z1); z += 0.72) {
    const dot = cyl(g, 0.075, 0.075, 0.045, plainMat("#C8102E", 0.8, 32), x, 0.045, z, 12);
    dot.castShadow = false;
  }
  return line;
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
function brickHouse(g: THREE.Group, x: number, z: number, w: number, h: number,
  tone: number, seed: number, doorColor = "#2E5E4A") {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); g.add(grp);
  box(grp, w, h, 0.9, brickMat(tone, seed), 0, h / 2, 0);
  // atap pelana dua sisi
  for (const sx of [-1, 1]) {
    const slope = box(grp, w * 0.62, 0.16, 1.35, roofMat(), sx * w * 0.24, h + w * 0.21, 0.05);
    slope.rotation.z = sx * -0.72;
  }
  box(grp, w * 0.14, 0.2, 1.3, roofMat(), 0, h + w * 0.42, 0.05);
  // segitiga gable depan
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-w / 2, 0); gableShape.lineTo(w / 2, 0); gableShape.lineTo(0, w * 0.42);
  gableShape.closePath();
  const gable = mesh(grp, new THREE.ExtrudeGeometry(gableShape, { depth: 0.24, bevelEnabled: false }),
    brickMat(tone, seed + 1), 0, h, 0.28);
  gable.castShadow = true;
  // cerobong
  box(grp, 0.42, 1.0, 0.42, brickMat(tone, seed + 2), w * 0.3, h + w * 0.42, -0.1);
  // pintu depan tengah plus tangga kecil
  box(grp, 0.92, 1.95, 0.12, woodMat(true), 0, 1.02, 0.48);
  box(grp, 0.78, 1.82, 0.1, plainMat(doorColor, 0.72, seed + 3), 0, 0.98, 0.52);
  box(grp, 0.56, 0.62, 0.05, glassMat("#FFE9B8"), 0, 1.48, 0.58);
  sph(grp, 0.055, metalMat("#C9A23E", seed + 4), 0.28, 0.98, 0.6, 1);
  box(grp, 1.3, 0.14, 0.62, plainMat("#9A9284", 0.95, seed + 5), 0, 0.07, 0.78);
  // jendela dua sisi, dua lantai
  for (const wx of [-w * 0.3, w * 0.3]) {
    for (const wy of [1.35, h - 0.85]) {
      box(grp, 0.86, 1.16, 0.1, plainMat("#F4ECD6", 0.85, seed + 6), wx, wy, 0.47);
      box(grp, 0.7, 1.0, 0.08, glassMat("#CFE4DA"), wx, wy, 0.5);
      box(grp, 0.07, 1.0, 0.06, plainMat("#F4ECD6", 0.85, seed + 7), wx, wy, 0.55);
      box(grp, 0.7, 0.07, 0.06, plainMat("#F4ECD6", 0.85, seed + 8), wx, wy, 0.55);
      box(grp, 1.0, 0.12, 0.3, woodMat(true), wx, wy - 0.66, 0.55);
      for (let i = 0; i < 3; i++) {
        sph(grp, 0.11, plainMat(i % 2 ? "#C0392B" : "#E88AA0", 0.85, seed + i),
          wx - 0.3 + i * 0.3, wy - 0.52, 0.62, 0.85);
      }
    }
  }
  contact(g, x, z + 0.4, w * 0.55, 0.3);
  return grp;
}
// Rumah pasir atap datar khas desa Hajar: parapet, tangki air, AC.
function sandHouse(g: THREE.Group, x: number, z: number, w: number, h: number,
  seed: number, base = "#D9BE96") {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); g.add(grp);
  box(grp, w, h, 1.1, plasterMat(base, seed), 0, h / 2, 0);
  box(grp, w + 0.22, 0.3, 1.32, plasterMat("#C9A87E", seed + 1), 0, h + 0.1, 0);
  cyl(grp, 0.34, 0.34, 0.72, plainMat("#E8E2D2", 0.8, seed + 2), -w * 0.3, h + 0.6, -0.1, 14);
  box(grp, 0.62, 0.5, 0.34, metalMat("#B9BEC4", seed + 3), w * 0.32, h + 0.48, 0.1);
  box(grp, 0.8, 1.7, 0.1, woodMat(true), -w * 0.22, 0.85, 0.58);
  box(grp, 0.66, 1.56, 0.08, plainMat("#5E4026", 0.8, seed + 4), -w * 0.22, 0.82, 0.62);
  for (const wx of [w * 0.24, w * 0.4]) {
    box(grp, 0.52, 0.72, 0.08, woodMat(true), wx - w * 0.12, h * 0.62, 0.57);
    box(grp, 0.4, 0.6, 0.06, glassMat("#FFE9B8"), wx - w * 0.12, h * 0.62, 0.6);
  }
  box(grp, 1.1, 0.12, 0.5, plainMat("#B09A72", 0.95, seed + 5), -w * 0.22, 0.06, 0.85);
  contact(g, x, z + 0.4, w * 0.55, 0.3);
  return grp;
}
// Pegunungan Hajar: kerucut batu berfaset berlapis.
function hajarMountains(g: THREE.Group, seed: number) {
  const cols = [0x8A7460, 0x7A6452, 0x96826A, 0x6E5A48];
  const peaks: Array<[number, number, number, number]> = [
    [-6.5, -9.5, 4.6, 6.4], [-3.2, -10.5, 5.4, 7.6], [0.4, -11, 6.0, 8.4],
    [3.8, -10.2, 5.2, 7.2], [6.8, -9.2, 4.4, 6.0], [-1.6, -8.2, 3.6, 5.2],
    [2.2, -8.0, 3.4, 4.8],
  ];
  peaks.forEach(([x, z, r, h], i) => {
    const peak = cone(g, r, h, rockMat(seed + i, cols[i % cols.length]), x, h / 2 - 0.7, z, 7);
    peak.rotation.y = seed + i * 0.7;
    peak.scale.z = 0.72;
    const cap = cone(g, r * 0.42, h * 0.4, rockMat(seed + i + 20, 0xA89478),
      x + r * 0.1, h * 0.78 - 0.7, z + 0.2, 7);
    cap.rotation.y = seed + i * 1.1;
    cap.scale.z = 0.72;
  });
}
function duneField(g: THREE.Group, seed: number) {
  const dunes: Array<[number, number, number, number]> = [
    [-6.2, -6.5, 5.2, 0.34], [0.2, -8.0, 6.4, 0.4], [6.4, -6.2, 5.0, 0.32],
    [-4.8, -3.4, 3.4, 0.3], [5.0, -3.2, 3.6, 0.3], [-7.2, 0.5, 3.2, 0.26],
    [7.4, 0.8, 3.4, 0.26],
  ];
  dunes.forEach(([x, z, r, sy], i) => {
    const dune = sph(g, r, groundMat(i % 2 ? "sand" : "sandPale"), x, -r * sy * 0.62, z, sy);
    dune.castShadow = false;
    dune.scale.x = 1.35;
    dune.rotation.y = seed + i * 0.8;
  });
  // batu dan semak kering tersebar, tidak ada permukiman
  const r = rng(seed + 3);
  for (let i = 0; i < 16; i++) {
    const x = (r() - 0.5) * 13, z = -4.5 + r() * 8;
    if (Math.abs(x) < 1.9 && z > -1) continue;
    const rock = sph(g, 0.14 + r() * 0.3, rockMat(seed + i, 0x9A8468), x, 0.08, z, 0.66);
    rock.rotation.y = r() * 3;
  }
  for (let i = 0; i < 10; i++) {
    const x = (r() - 0.5) * 12, z = -3.5 + r() * 7;
    if (Math.abs(x) < 1.8 && z > -0.5) continue;
    bush(g, x, z, 0.42 + r() * 0.3, seed + 40 + i);
  }
}
// Kucing jalan melintasi trotoar, ekor bergoyang.
function catWalker(g: THREE.Group, z: number, ups: Updater[], seed: number, color = "#3A3A42") {
  const grp = new THREE.Group(); g.add(grp);
  const body = sph(grp, 0.3, plainMat(color, 0.92, seed), 0, 0.34, 0, 0.78);
  body.scale.x = 1.5;
  sph(grp, 0.21, plainMat(color, 0.92, seed + 1), 0.48, 0.48, 0, 0.95);
  for (const ez of [-0.11, 0.11]) cone(grp, 0.08, 0.18, plainMat(color, 0.92, seed + 2), 0.44, 0.7, ez, 6);
  const legs: THREE.Mesh[] = [];
  for (const lx of [-0.3, 0.3]) for (const lz of [-0.14, 0.14]) {
    legs.push(cyl(grp, 0.05, 0.045, 0.32, plainMat(color, 0.92, seed + 3), lx, 0.16, lz, 8));
  }
  const tail = cyl(grp, 0.04, 0.05, 0.55, plainMat(color, 0.92, seed + 4), -0.52, 0.55, 0, 8);
  tail.rotation.z = 0.7;
  ups.push((t) => {
    const k = frac(t * 0.055 + seed * 0.13);
    const dir = k < 0.5 ? 1 : -1;
    const u = k < 0.5 ? k * 2 : (1 - k) * 2;
    grp.position.set(-4.6 + u * 9.2, Math.abs(Math.sin(t * 7 + seed)) * 0.03, z);
    grp.scale.x = dir;
    tail.rotation.x = Math.sin(t * 3.2 + seed) * 0.4;
    legs.forEach((leg, i) => { leg.rotation.z = Math.sin(t * 7 + i * 1.7) * 0.4; });
  });
  return grp;
}
// Kambing desa: badan, kepala menunduk merumput, telinga goyang.
function goat(g: THREE.Group, x: number, z: number, ups: Updater[], seed: number,
  color = "#E8E0CC") {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); g.add(grp);
  const body = sph(grp, 0.42, plainMat(color, 0.95, seed), 0, 0.62, 0, 0.82);
  body.scale.x = 1.45;
  const headGrp = new THREE.Group(); headGrp.position.set(0.58, 0.78, 0); grp.add(headGrp);
  const head = sph(headGrp, 0.24, plainMat(color, 0.95, seed + 1), 0.16, 0.08, 0, 0.9);
  head.scale.x = 1.25;
  for (const ez of [-0.2, 0.2]) {
    const ear = sph(headGrp, 0.13, plainMat(color, 0.95, seed + 2), 0.02, 0.16, ez, 0.5);
    ear.scale.x = 1.4;
  }
  for (const ez of [-0.1, 0.1]) {
    const horn = cone(headGrp, 0.05, 0.34, plainMat("#9A8468", 0.9, seed + 3), -0.02, 0.36, ez, 7);
    horn.rotation.z = 0.55;
  }
  for (const lx of [-0.38, 0.38]) for (const lz of [-0.16, 0.16]) {
    cyl(grp, 0.055, 0.05, 0.52, plainMat(color, 0.95, seed + 4), lx, 0.26, lz, 8);
  }
  const tail = cyl(grp, 0.04, 0.05, 0.4, plainMat(color, 0.95, seed + 5), -0.66, 0.82, 0, 8);
  tail.rotation.z = -0.8;
  contact(g, x, z, 0.72, 0.3);
  ups.push((t) => {
    headGrp.rotation.z = -0.18 + Math.sin(t * 0.7 + seed) * 0.34;
    tail.rotation.x = Math.sin(t * 4.4 + seed) * 0.45;
    grp.position.y = Math.abs(Math.sin(t * 1.4 + seed)) * 0.015;
  });
  return grp;
}
// Sepeda bersandar: dua roda, rangka, setang, keranjang.
function bicycle(g: THREE.Group, x: number, z: number, ry: number, seed: number) {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = ry; g.add(grp);
  for (const wx of [-0.55, 0.55]) {
    const wheel = mesh(grp, new THREE.TorusGeometry(0.42, 0.035, 8, 26), metalMat("#2E2E36", seed), wx, 0.44, 0);
    wheel.castShadow = true;
    for (let i = 0; i < 3; i++) {
      const spoke = box(grp, 0.03, 0.8, 0.03, metalMat("#8A9298", seed + 1), wx, 0.44, 0);
      spoke.rotation.z = i * Math.PI / 3;
    }
  }
  const frameMat = metalMat("#B83A32", seed + 2);
  const bar1 = cyl(grp, 0.035, 0.035, 1.05, frameMat, 0, 0.78, 0, 8);
  bar1.rotation.z = Math.PI / 2 - 0.12;
  const bar2 = cyl(grp, 0.035, 0.035, 0.85, frameMat, -0.28, 0.62, 0, 8);
  bar2.rotation.z = 0.62;
  const bar3 = cyl(grp, 0.035, 0.035, 0.8, frameMat, 0.34, 0.66, 0, 8);
  bar3.rotation.z = -0.5;
  box(grp, 0.42, 0.09, 0.3, woodMat(true), -0.42, 1.06, 0);
  const handle = cyl(grp, 0.03, 0.03, 0.56, metalMat("#33383F", seed + 3), 0.58, 1.12, 0, 8);
  handle.rotation.x = Math.PI / 2;
  box(grp, 0.44, 0.34, 0.4, woodMat(), 0.72, 0.82, 0);
  contact(g, x, z, 0.85, 0.3);
  return grp;
}
// Mobil kecil lewat di jalan belakang.
function carPass(g: THREE.Group, z: number, ups: Updater[], seed: number, color = "#3E6E8A") {
  const grp = new THREE.Group(); g.add(grp);
  const body = box(grp, 2.2, 0.55, 1.0, metalMat(color, seed), 0, 0.55, 0);
  body.castShadow = true;
  box(grp, 1.25, 0.52, 0.92, metalMat(color, seed + 1), -0.08, 1.05, 0);
  box(grp, 1.1, 0.4, 0.96, glassMat("#CFE4DA"), -0.08, 1.06, 0);
  const wheels: THREE.Mesh[] = [];
  for (const wx of [-0.75, 0.75]) for (const wz of [-0.5, 0.5]) {
    const wheel = cyl(grp, 0.3, 0.3, 0.16, metalMat("#24242A", seed + 2), wx, 0.3, wz, 16);
    wheel.rotation.x = Math.PI / 2;
    wheels.push(wheel);
  }
  for (const hz of [-0.32, 0.32]) {
    sph(grp, 0.1, glassMat("#FFE9B8"), 1.12, 0.58, hz, 0.8);
  }
  ups.push((t) => {
    const k = frac(t * 0.045 + seed * 0.21);
    grp.position.set(-8.5 + k * 17, Math.abs(Math.sin(t * 9 + seed)) * 0.012, z);
    wheels.forEach((w) => { w.rotation.y = t * 6; });
  });
  return grp;
}
// Semak guling dan pusaran debu gurun.
function tumbleweed(g: THREE.Group, z: number, ups: Updater[], seed: number) {
  const grp = new THREE.Group(); g.add(grp);
  const r = rng(seed);
  for (let i = 0; i < 14; i++) {
    const twig = mesh(grp, new THREE.TorusGeometry(0.3 + r() * 0.16, 0.022, 6, 18),
      plainMat("#B09A62", 0.97, seed + i), (r() - 0.5) * 0.2, (r() - 0.5) * 0.2, (r() - 0.5) * 0.2);
    twig.rotation.set(r() * 3, r() * 3, r() * 3);
    twig.castShadow = true;
  }
  ups.push((t) => {
    const k = frac(t * 0.07 + seed * 0.17);
    grp.position.set(-6.5 + k * 13, 0.42 + Math.abs(Math.sin(t * 2.6 + seed)) * 0.34, z + Math.sin(t * 0.8 + seed) * 0.4);
    grp.rotation.z = -t * 2.4;
    grp.rotation.x = Math.sin(t * 1.3 + seed) * 0.4;
  });
  return grp;
}
function dustDevil(g: THREE.Group, x: number, z: number, ups: Updater[], seed: number) {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); g.add(grp);
  const rings: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const ring = mesh(grp, new THREE.TorusGeometry(0.32 + i * 0.17, 0.13 + i * 0.02, 8, 20),
      new THREE.MeshBasicMaterial({ color: "#D9BE8E", transparent: true, opacity: 0.34 - i * 0.03, fog: false }),
      0, 0.4 + i * 0.52, 0);
    ring.rotation.x = Math.PI / 2;
    ring.castShadow = false;
    rings.push(ring);
  }
  ups.push((t) => {
    grp.position.x = x + Math.sin(t * 0.32 + seed) * 1.1;
    rings.forEach((ring, i) => {
      ring.rotation.z = t * (2.6 - i * 0.2) + seed;
      ring.position.x = Math.sin(t * 1.8 + i * 0.9 + seed) * 0.14 * (1 + i * 0.22);
    });
  });
  return grp;
}
// Burung nasar melingkar jauh di atas gurun.
function vulture(g: THREE.Group, ups: Updater[], seed: number) {
  const grp = new THREE.Group(); g.add(grp);
  const mat = new THREE.MeshBasicMaterial({ color: "#3A322A", fog: false });
  const body = mesh(grp, new THREE.SphereGeometry(0.32, 12, 10), mat, 0, 0, 0);
  body.scale.set(1.5, 0.72, 0.8);
  body.castShadow = false;
  const wings: THREE.Mesh[] = [];
  for (const sx of [-1, 1]) {
    const wing = mesh(grp, new THREE.BoxGeometry(1.7, 0.07, 0.5), mat, sx * 1.05, 0.08, 0);
    wing.castShadow = false;
    wings.push(wing);
  }
  ups.push((t) => {
    const a = t * 0.24 + seed;
    grp.position.set(Math.cos(a) * 4.6, 6.1 + Math.sin(t * 0.5 + seed) * 0.35, -5.5 + Math.sin(a) * 2.2);
    grp.rotation.y = -a;
    wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (0.14 + Math.sin(t * 1.7 + seed) * 0.1); });
  });
  return grp;
}
// Lampu jalan Baarle.
function streetLamp(g: THREE.Group, x: number, z: number, ups: Updater[], seed: number) {
  cyl(g, 0.05, 0.07, 3.1, metalMat("#2E4638", seed), x, 1.55, z, 10);
  const arm = cyl(g, 0.04, 0.04, 0.85, metalMat("#2E4638", seed + 1), x + 0.36, 3.12, z, 8);
  arm.rotation.z = Math.PI / 2 - 0.18;
  cone(g, 0.3, 0.3, metalMat("#2E4638", seed + 2), x + 0.78, 3.22, z, 14);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10),
    new THREE.MeshBasicMaterial({ color: "#FFE9B8", fog: false }));
  bulb.position.set(x + 0.78, 3.02, z); g.add(bulb);
  contact(g, x, z, 0.34, 0.3);
  ups.push((t) => {
    (bulb.material as THREE.MeshBasicMaterial).color.setHSL(0.11, 0.85, 0.82 + Math.sin(t * 2.2 + seed) * 0.05);
  });
}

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
function interiorBase(seed: number): { g: THREE.Group; ups: Updater[] } {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  const floor = box(g, 15, 0.18, 11, woodMat(), 0, -0.09, 1.2);
  floor.castShadow = false;
  for (let i = 0; i < 11; i++) {
    box(g, 0.06, 0.025, 10.6, woodMat(true), -6 + i * 1.2, 0.012, 1.2).castShadow = false;
  }
  const back = box(g, 15, 8.6, 0.3, plasterMat("#E4D6BC", seed), 0, 4.3, -3.4);
  back.castShadow = false;
  for (const sx of [-1, 1]) {
    const side = box(g, 0.3, 8.6, 11, plasterMat("#DCC9A8", seed + sx + 2), sx * 6.4, 4.3, 1.2);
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
function windowGlow(g: THREE.Group, x: number, y: number, z: number, w: number, h: number,
  ups: Updater[], seed: number) {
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
  const curtains: THREE.Mesh[] = [];
  for (const sx of [-1, 1]) {
    const cur = box(g, 0.42, h + 0.3, 0.07, plainMat("#3E6E8A", 0.95, seed + sx),
      x + sx * (w / 2 + 0.28), y, z + 0.1);
    curtains.push(cur);
  }
  ups.push((t) => {
    curtains.forEach((c, i) => { c.rotation.z = Math.sin(t * 0.9 + seed + i * 2) * 0.035; });
    (pane.material as THREE.MeshBasicMaterial).color.setHSL(0.11, 0.85, 0.84 + Math.sin(t * 0.6 + seed) * 0.03);
  });
}
function hangingLamp(g: THREE.Group, x: number, y: number, z: number,
  ups: Updater[], seed: number) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); g.add(grp);
  cyl(grp, 0.025, 0.025, 1.1, metalMat("#2E2A24", seed), 0, -0.55, 0, 7);
  cone(grp, 0.42, 0.36, metalMat("#3E5E4A", seed + 1), 0, -1.22, 0, 18);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10),
    new THREE.MeshBasicMaterial({ color: "#FFD98A", fog: false }));
  bulb.position.set(0, -1.42, 0); grp.add(bulb);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10),
    new THREE.MeshBasicMaterial({ color: "#FFD98A", transparent: true, opacity: 0.22, fog: false }));
  glow.position.copy(bulb.position); grp.add(glow);
  ups.push((t) => {
    grp.rotation.z = Math.sin(t * 1.15 + seed) * 0.07;
    grp.rotation.x = Math.cos(t * 0.9 + seed) * 0.045;
    glow.scale.setScalar(1 + Math.sin(t * 7 + seed) * 0.06);
  });
  return grp;
}
// Jalan Baarle: trotoar ubin, jalan aspal bergaris, rumput tepi.
function baarleStreetGround(g: THREE.Group) {
  const road = box(g, 16, 0.06, 2.6, plainMat("#4A4A50", 0.96, 41), 0, 0.03, 2.9);
  road.castShadow = false;
  for (let x = -7; x <= 7; x += 1.6) {
    box(g, 0.85, 0.025, 0.14, plainMat("#F4ECD6", 0.9, 42), x, 0.075, 2.9).castShadow = false;
  }
  const walk = box(g, 16, 0.1, 2.2, groundMat("cobble"), 0, 0.05, 0.55);
  walk.castShadow = false;
  const grass = box(g, 16, 0.08, 1.7, groundMat("grass"), 0, 0.04, -1.15);
  grass.castShadow = false;
  for (let x = -7.2; x <= 7.2; x += 1.2) {
    box(g, 0.05, 0.03, 2.2, plainMat("#5E544A", 0.95, 43), x, 0.11, 0.55).castShadow = false;
  }
}

// ---------------------------------------------------------------- envs
// S01 frame 1: rumah Baarle besar dibelah garis putih dari atap
// sampai trotoar, papan hero angka 3 PERBATASAN PALING ANEH,
// plat BELANDA dan BELGIA di dua sisi pintu depan.
export const makeEnvFrame1 = (): Asset3D => {
  const { g, ups } = outdoorBase(101, "day", "cobble");
  baarleStreetGround(g);
  brickHouse(g, -0.35, -2.35, 5.4, 3.9, 0, 103, "#2E5E4A");
  brickHouse(g, -4.9, -2.7, 3.6, 3.3, 1, 105, "#7A3A32");
  brickHouse(g, 4.35, -2.7, 3.8, 3.45, 0, 107, "#26355E");
  // garis batas putih membelah fasad dan turun ke trotoar
  const facade = box(g, 0.17, 4.6, 0.06, plainMat("#F8F6EE", 0.82, 109), -0.35, 2.3, -1.82);
  facade.castShadow = false;
  for (let y = 0.5; y < 4.4; y += 0.72) {
    const dot = sph(g, 0.075, plainMat("#C8102E", 0.8, 110), -0.35, y, -1.78, 1);
    dot.castShadow = false;
  }
  borderLineGround(g, -0.35, -1.8, 4.4);
  wallPlate(g, "BELANDA", -1.62, 2.62, -1.86, 1.3, "#F4ECD6", "#1C3C82");
  wallPlate(g, "BELGIA", 0.92, 2.62, -1.86, 1.3, "#2A2A2A", "#FAC828");
  // pagar tanaman dan pot bunga terbelah garis
  for (const hx of [-2.5, 1.85]) bush(g, hx, -1.15, 1.05, 111 + hx * 10);
  for (const px of [-1.15, 0.45]) {
    cyl(g, 0.3, 0.24, 0.5, plainMat("#A85A3E", 0.92, 113), px, 0.25, -1.25, 13);
    bush(g, px, -1.25, 0.55, 115 + px * 10);
  }
  treeRound(g, -3.9, 0.7, 1.15, ups, 117);
  treeRound(g, 3.75, 0.55, 1.05, ups, 119);
  streetLamp(g, -3.1, 1.65, ups, 121);
  bicycle(g, 2.95, -0.55, 0.22, 123);
  catWalker(g, 1.35, ups, 125, "#D9822E");
  heroBoard(g, 0, 6.05, -1.05, 4.6);
  return asset(g, 13, 9, 14, combine(ups));
};
// S02 nomor 3 Nahwa: desa pegunungan Hajar, rumah pasir atap
// datar, palem kurma, saluran falaj, kambing, papan NOMOR 3.
export const makeEnvNahwaVillage = (): Asset3D => {
  const { g, ups } = outdoorBase(201, "dawn", "sand");
  hajarMountains(g, 203);
  sandHouse(g, -0.5, -2.5, 4.4, 3.1, 205, "#D9BE96");
  sandHouse(g, -4.3, -2.8, 3.2, 2.6, 207, "#E0C8A2");
  sandHouse(g, 3.6, -2.8, 3.4, 2.75, 209, "#D2B088");
  sandHouse(g, 5.6, -1.6, 2.6, 2.2, 211, "#D9BE96");
  palmTree(g, -3.15, -0.7, 1.12, ups, 213, 0.1);
  palmTree(g, 2.85, -0.9, 1.02, ups, 215, -0.13);
  palmTree(g, -5.2, 0.9, 0.9, ups, 217, 0.16);
  palmTree(g, 4.9, 0.7, 0.95, ups, 219, -0.1);
  // dinding batu dan gerbang kayu desa
  for (let i = 0; i < 9; i++) {
    const stone = sph(g, 0.34, rockMat(221 + i, 0x9A8468), -3.6 + i * 0.72, 0.3, -1.35, 0.78);
    stone.scale.x = 1.15;
    if (i % 2) sph(g, 0.3, rockMat(231 + i, 0x8A7460), -3.25 + i * 0.72, 0.72, -1.35, 0.74);
  }
  // saluran falaj: air biru mengalir di parit batu foreground
  box(g, 9.5, 0.22, 0.85, rockMat(241, 0x8A7460), 0, 0.11, 2.55);
  const water = box(g, 9.3, 0.08, 0.58, glassMat("#4A9AC4"), 0, 0.24, 2.55);
  water.castShadow = false;
  const flowMarks: THREE.Mesh[] = [];
  for (let i = 0; i < 9; i++) {
    const mark = box(g, 0.55, 0.03, 0.12, plainMat("#DFF2F8", 0.6, 243), -4 + i, 0.3, 2.55);
    mark.castShadow = false;
    flowMarks.push(mark);
  }
  ups.push((t) => {
    flowMarks.forEach((mark, i) => {
      mark.position.x = -4.5 + frac(t * 0.14 + i / 9) * 9;
      mark.position.z = 2.55 + Math.sin(t * 2.4 + i * 2) * 0.1;
    });
  });
  goat(g, -2.35, 1.35, ups, 245, "#E8E0CC");
  goat(g, 3.15, 1.55, ups, 247, "#8A6A4E");
  bush(g, -4.6, 2.6, 0.8, 249);
  bush(g, 4.7, 2.7, 0.75, 251);
  ups.push(dustMotes(g, 22, 253));
  textBoard(g, ["NOMOR 3", "NAHWA"], "UNI EMIRAT ARAB", 0.15, 6.15, -1.15, 3.9);
  return asset(g, 13, 9, 14, combine(ups));
};
// S03 peta lapis bersarang: relief peta di meja tanah, Nahwa di
// dalam Madha di dalam Uni Emirat Arab, label berplat bertiang
// dengan garis penunjuk, kompas berputar, semut garis batas.
export const makeEnvNestedMap = (): Asset3D => {
  const { g, ups } = outdoorBase(301, "day", "sand");
  hajarMountains(g, 303);
  palmTree(g, -4.9, -0.6, 1.0, ups, 305, 0.12);
  palmTree(g, 5.0, -0.8, 0.95, ups, 307, -0.12);
  // alas peta relief miring ringan ke kamera
  const mapGrp = new THREE.Group();
  mapGrp.position.set(-0.25, 0.32, -0.35);
  mapGrp.rotation.x = -0.1;
  g.add(mapGrp);
  box(mapGrp, 6.9, 0.34, 5.0, woodMat(true), 0, -0.17, 0);
  const mapTop = box(mapGrp, 6.6, 0.1, 4.7, plainMat("#E8D9B0", 0.94, 309), 0, 0.05, 0);
  mapTop.castShadow = false;
  for (const sx of [-3.1, 3.1]) for (const sz of [-2.1, 2.1]) {
    box(g, 0.24, 0.42, 0.24, woodMat(true), -0.25 + sx, 0.21, -0.35 + sz);
  }
  const layer = (pts: Array<[number, number]>, y: number, color: string, seed: number) => {
    const shape = new THREE.Shape();
    pts.forEach(([x, z], i) => { if (i === 0) shape.moveTo(x, z); else shape.lineTo(x, z); });
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: false });
    const m = mesh(mapGrp, geo, plainMat(color, 0.92, seed), 0, y, 0);
    m.rotation.x = Math.PI / 2;
    return m;
  };
  // lapis luar Uni Emirat Arab, tengah Madha Oman, dalam Nahwa
  layer([[-2.9, -1.9], [-1.2, -2.05], [0.9, -1.75], [2.75, -2.0], [3.05, -0.7],
    [2.45, 0.55], [2.9, 1.65], [1.1, 2.0], [-0.9, 1.8], [-2.7, 2.05], [-3.05, 0.6],
    [-2.5, -0.8]], 0.26, "#7FA85E", 311);
  layer([[-1.85, -1.25], [-0.4, -1.45], [1.35, -1.2], [1.95, -0.25], [1.45, 0.85],
    [1.8, 1.45], [0.2, 1.62], [-1.35, 1.4], [-1.95, 0.45], [-1.55, -0.55]], 0.44, "#D9822E", 313);
  const nahwaPts: Array<[number, number]> = [[-0.85, -0.62], [0.25, -0.78], [0.95, -0.3],
    [0.72, 0.52], [0.95, 0.95], [-0.05, 1.05], [-0.8, 0.72], [-1.0, 0.05]];
  layer(nahwaPts, 0.62, "#2E7A4A", 315);
  // rumah kecil dan palem mini di lapis Nahwa
  const miniHouse = sandHouse(mapGrp, -0.15, 0.15, 0.85, 0.62, 317, "#E8D9B0");
  miniHouse.position.y = 0.62;
  // garis penunjuk label ke tiap lapis
  const leader = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => {
    const from = new THREE.Vector3(x0, y0, z0);
    const to = new THREE.Vector3(x1, y1, z1);
    const len = from.distanceTo(to);
    const line = cyl(g, 0.028, 0.028, len, plainMat("#F8F6EE", 0.7, 319),
      (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 7);
    line.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0),
      to.clone().sub(from).normalize());
    line.castShadow = false;
    sph(g, 0.09, plainMat("#C8102E", 0.7, 320), x1, y1, z1, 1).castShadow = false;
  };
  textBoard(g, ["NAHWA"], undefined, -2.55, 2.55, 1.95, 1.85, "#14532D", "#FFFFFF");
  leader(-1.9, 2.35, 1.95, -0.75, 0.95, 0.35);
  textBoard(g, ["MADHA"], "OMAN", 2.35, 2.95, 1.75, 1.85, "#8A4A16", "#FFFFFF");
  leader(1.85, 2.7, 1.75, 1.35, 0.8, 0.75);
  textBoard(g, ["UNI EMIRAT", "ARAB"], undefined, -2.7, 4.35, 0.9, 2.1, "#1C4A2E", "#F5D98A");
  leader(-2.15, 4.05, 0.9, -2.5, 0.62, -1.15);
  // pin merah bobbing di Nahwa
  const pin = new THREE.Group(); pin.position.set(-0.2, 1.35, 0.1); g.add(pin);
  sph(pin, 0.24, plainMat("#C8102E", 0.55, 321), 0, 0.3, 0, 1);
  const pinTip = cone(pin, 0.16, 0.55, plainMat("#C8102E", 0.55, 322), 0, -0.12, 0, 14);
  pinTip.rotation.x = Math.PI;
  sph(pin, 0.1, plainMat("#FFFFFF", 0.6, 323), 0, 0.32, 0.17, 1);
  // kompas di sudut peta berputar pelan
  const compass = new THREE.Group(); compass.position.set(2.55, 0.47, -1.85); g.add(compass);
  cyl(compass, 0.42, 0.42, 0.08, plainMat("#F4ECD6", 0.8, 325), 0, 0, 0, 22);
  const needle = box(compass, 0.09, 0.05, 0.72, plainMat("#C8102E", 0.6, 326), 0, 0.07, 0);
  needle.castShadow = false;
  box(compass, 0.09, 0.05, 0.4, plainMat("#26355E", 0.6, 327), 0, 0.07, 0.18).castShadow = false;
  // semut garis batas: titik putih jalan mengelilingi Nahwa
  const ants: THREE.Mesh[] = [];
  for (let i = 0; i < 14; i++) {
    const ant = sph(g, 0.07, plainMat("#FFFFFF", 0.6, 329), 0, 1.02, 0, 1);
    ant.castShadow = false;
    ants.push(ant);
  }
  const perim: Array<[number, number]> = [];
  nahwaPts.forEach(([x, z], i) => {
    const [nx, nz] = nahwaPts[(i + 1) % nahwaPts.length];
    for (let k = 0; k < 4; k++) perim.push([x + (nx - x) * k / 4, z + (nz - z) * k / 4]);
  });
  ups.push((t) => {
    pin.position.y = 1.35 + Math.abs(Math.sin(t * 2.2)) * 0.22;
    compass.rotation.y = Math.sin(t * 0.7) * 0.7;
    ants.forEach((ant, i) => {
      const idx = Math.floor(frac(t * 0.06 + i / ants.length) * perim.length) % perim.length;
      const [px, pz] = perim[idx];
      ant.position.set(-0.25 + px, 1.02, -0.35 - pz);
    });
  });
  goat(g, 3.6, 2.2, ups, 331, "#E8E0CC");
  textBoard(g, ["DI DALAM,", "DI DALAM LAGI"], "NAHWA - MADHA - UNI EMIRAT ARAB", 0.1, 6.2, -1.2, 4.0);
  return asset(g, 13, 9, 14, combine(ups));
};
// S04 nomor 2 Baarle: jalan rumah bata, garis batas zigzag di
// trotoar, ubin warna Belgia, mobil lewat, kucing, sepeda.
export const makeEnvBaarleStreet = (): Asset3D => {
  const { g, ups } = outdoorBase(401, "day", "cobble");
  baarleStreetGround(g);
  brickHouse(g, -3.6, -2.6, 3.9, 3.5, 0, 403, "#26355E");
  brickHouse(g, 0.1, -2.75, 4.1, 3.75, 1, 405, "#7A3A32");
  brickHouse(g, 3.85, -2.6, 3.8, 3.4, 0, 407, "#2E5E4A");
  // garis batas zigzag melintasi trotoar dan jalan
  const zig: Array<[number, number]> = [[-4.6, -1.5], [-3.4, 0.2], [-2.2, -0.7],
    [-1.0, 0.9], [0.2, 0.1], [1.4, 1.5], [2.6, 0.6], [3.8, 2.2], [4.9, 1.4]];
  zig.forEach(([x, z], i) => {
    if (i === zig.length - 1) return;
    const [nx, nz] = zig[i + 1];
    const len = Math.hypot(nx - x, nz - z);
    const seg = box(g, 0.17, 0.04, len, plainMat("#F8F6EE", 0.82, 409),
      (x + nx) / 2, 0.14, (z + nz) / 2);
    seg.rotation.y = Math.atan2(nx - x, nz - z);
    seg.castShadow = false;
    sph(g, 0.09, plainMat("#C8102E", 0.8, 410), x, 0.16, z, 0.7).castShadow = false;
  });
  // petak ubin hitam kuning merah penanda potong Belgia
  for (const [px, pz] of [[-2.8, 1.15], [0.85, -0.55], [3.2, 1.3]] as Array<[number, number]>) {
    ["#2A2A2A", "#FAC828", "#C8102E"].forEach((col, i) => {
      box(g, 0.34, 0.045, 0.5, plainMat(col, 0.85, 411 + i), px - 0.36 + i * 0.36, 0.13, pz)
        .castShadow = false;
    });
  }
  wallPlate(g, "BAARLE", 0.1, 3.15, -2.26, 1.35, "#173F3A", "#F5D98A");
  treeRound(g, -4.7, 0.8, 1.1, ups, 413);
  treeRound(g, 4.8, 0.7, 1.0, ups, 415);
  streetLamp(g, 2.9, 1.7, ups, 417);
  bicycle(g, -3.15, -0.7, -0.18, 419);
  carPass(g, 3.35, ups, 421, "#3E6E8A");
  catWalker(g, 1.15, ups, 423, "#3A3A42");
  bush(g, -1.9, -1.25, 0.9, 425);
  bush(g, 2.2, -1.25, 0.85, 427);
  textBoard(g, ["NOMOR 2", "BAARLE"], "BELGIA DI DALAM BELANDA", 0.1, 6.15, -1.15, 3.9);
  return asset(g, 13, 9, 14, combine(ups));
};
// S05 aksi Baarle: garis putih dari jalan masuk taman depan
// menembus pintu rumah, plat nomor dua negara, papan 22 POTONG.
export const makeEnvBaarleLine = (): Asset3D => {
  const { g, ups } = outdoorBase(501, "day", "cobble");
  baarleStreetGround(g);
  brickHouse(g, 0, -2.45, 5.2, 3.85, 1, 503, "#7A3A32");
  brickHouse(g, -4.75, -2.75, 3.5, 3.25, 0, 505, "#26355E");
  brickHouse(g, 4.75, -2.75, 3.5, 3.25, 0, 507, "#2E5E4A");
  const facade = box(g, 0.17, 4.5, 0.06, plainMat("#F8F6EE", 0.82, 509), 0, 2.25, -1.92);
  facade.castShadow = false;
  borderLineGround(g, 0, -1.9, 4.4);
  wallPlate(g, "BELANDA 12", -1.45, 2.7, -1.96, 1.55, "#F4ECD6", "#1C3C82");
  wallPlate(g, "BELGIA 12", 1.45, 2.7, -1.96, 1.55, "#2A2A2A", "#FAC828");
  // kotak surat dua warna di dua sisi garis
  for (const [mx, col] of [[-0.85, "#C8102E"], [0.85, "#FAC828"]] as Array<[number, string]>) {
    cyl(g, 0.045, 0.055, 0.95, woodMat(true), mx, 0.48, -0.75, 8);
    box(g, 0.52, 0.42, 0.34, metalMat(col, 511), mx, 1.12, -0.75);
    box(g, 0.4, 0.06, 0.05, metalMat("#2E2E36", 512), mx, 1.24, -0.56);
    contact(g, mx, -0.75, 0.36, 0.3);
  }
  for (const hx of [-2.35, 2.35]) bush(g, hx, -1.2, 1.0, 513 + hx * 10);
  for (const px of [-1.5, 1.5]) {
    cyl(g, 0.32, 0.25, 0.55, plainMat("#A85A3E", 0.92, 515), px, 0.28, -1.35, 13);
    bush(g, px, -1.35, 0.58, 517 + px * 10);
  }
  treeRound(g, -3.85, 0.65, 1.12, ups, 519);
  treeRound(g, 3.9, 0.6, 1.05, ups, 521);
  streetLamp(g, -2.95, 1.7, ups, 523);
  bicycle(g, 3.1, -0.6, 0.2, 525);
  carPass(g, 3.4, ups, 527, "#B83A32");
  catWalker(g, 1.3, ups, 529, "#E8E0CC");
  textBoard(g, ["22 POTONG", "BELGIA"], "DI DALAM BELANDA", 0.05, 6.15, -1.15, 3.9);
  return asset(g, 13, 9, 14, combine(ups));
};
// S06 interior Baarle terbelah: ruang tamu Belanda kiri, dapur
// Belgia kanan, garis putih di lantai, pintu depan tengah
// belakang dengan plat dua negara, papan PINTU DEPAN.
export const makeEnvBaarleInterior = (): Asset3D => {
  const { g, ups } = interiorBase(601);
  windowGlow(g, -4.1, 4.7, -3.22, 2.1, 2.6, ups, 603);
  windowGlow(g, 4.1, 4.7, -3.22, 2.1, 2.6, ups, 605);
  // pintu depan tengah di dinding belakang, terbelah garis
  box(g, 1.35, 2.9, 0.16, woodMat(true), 0, 1.45, -3.22);
  box(g, 0.56, 2.72, 0.12, plainMat("#2E5E4A", 0.72, 607), -0.29, 1.4, -3.14);
  box(g, 0.56, 2.72, 0.12, plainMat("#7A3A32", 0.72, 609), 0.29, 1.4, -3.14);
  box(g, 0.08, 2.72, 0.06, plainMat("#F8F6EE", 0.82, 610), 0, 1.4, -3.06).castShadow = false;
  sph(g, 0.06, metalMat("#C9A23E", 611), -0.12, 1.4, -3.04, 1);
  sph(g, 0.06, metalMat("#C9A23E", 612), 0.12, 1.4, -3.04, 1);
  wallPlate(g, "BELANDA", -1.55, 3.25, -3.2, 1.45, "#F4ECD6", "#1C3C82");
  wallPlate(g, "BELGIA", 1.55, 3.25, -3.2, 1.45, "#2A2A2A", "#FAC828");
  // keset terbelah dua warna
  box(g, 0.85, 0.04, 0.7, plainMat("#1C3C82", 0.95, 613), -0.44, 0.03, -2.55).castShadow = false;
  box(g, 0.85, 0.04, 0.7, plainMat("#FAC828", 0.95, 614), 0.44, 0.03, -2.55).castShadow = false;
  // garis putih di lantai dari pintu ke kamera
  borderLineGround(g, 0, -2.9, 4.6);
  // ruang tamu kiri: sofa, karpet, lampu lantai, rak buku
  const rug = box(g, 3.4, 0.04, 2.6, plainMat("#8A3A3A", 0.96, 615), -3.1, 0.03, 0.6);
  rug.castShadow = false;
  box(g, 2.7, 0.65, 1.05, plainMat("#3E6E8A", 0.92, 617), -3.3, 0.55, -1.15);
  box(g, 2.7, 0.95, 0.32, plainMat("#355E78", 0.92, 618), -3.3, 1.05, -1.55);
  for (const ax of [-4.55, -2.05]) box(g, 0.4, 0.85, 1.05, plainMat("#355E78", 0.92, 619), ax, 0.72, -1.15);
  for (const cx of [-3.95, -2.65]) box(g, 1.1, 0.22, 0.85, plainMat("#4A7E9E", 0.92, 620), cx, 0.95, -1.1);
  box(g, 0.55, 0.55, 0.16, plainMat("#FAC828", 0.92, 621), -3.95, 1.2, -1.32);
  contact(g, -3.3, -1.15, 1.6, 0.3);
  cyl(g, 0.05, 0.07, 1.9, metalMat("#33383F", 623), -5.15, 0.95, -0.5, 9);
  cone(g, 0.42, 0.5, plainMat("#F2D9A8", 0.9, 624), -5.15, 2.1, -0.5, 16);
  for (let i = 0; i < 3; i++) {
    box(g, 1.9, 0.09, 0.45, woodMat(true), -4.6, 2.6 + i * 0.75, -3.05);
    for (let b = 0; b < 6; b++) {
      box(g, 0.16, 0.52, 0.34,
        plainMat(["#B83A32", "#2E5E4A", "#26355E", "#C9A23E", "#7A4A6E", "#3E6E8A"][b], 0.9, 625 + b),
        -5.35 + b * 0.3, 2.92 + i * 0.75, -3.05);
    }
  }
  // dapur kanan: kabinet, kompor ketel beruap, kulkas, meja makan
  box(g, 3.6, 1.05, 0.95, plainMat("#E8E2D2", 0.85, 631), 3.6, 0.53, -2.75);
  box(g, 3.7, 0.12, 1.05, woodMat(), 3.6, 1.12, -2.75);
  for (let i = 0; i < 4; i++) {
    box(g, 0.72, 0.8, 0.05, plainMat("#D8CFB8", 0.88, 632), 2.35 + i * 0.85, 0.55, -2.25);
    sph(g, 0.045, metalMat("#8A9298", 633), 2.35 + i * 0.85, 0.85, -2.2, 1);
  }
  box(g, 1.15, 0.95, 0.9, metalMat("#454B54", 635), 4.85, 0.48, -1.35);
  for (const bx of [4.6, 5.1]) cyl(g, 0.17, 0.17, 0.05, metalMat("#24282F", 636), bx, 0.98, -1.35, 14);
  const kettle = sph(g, 0.3, metalMat("#B9BEC4", 637), 4.85, 1.22, -1.35, 0.85);
  kettle.castShadow = true;
  cone(g, 0.09, 0.3, metalMat("#9AA0A6", 638), 5.14, 1.32, -1.35, 10).rotation.z = -0.9;
  ups.push(steamColumn(g, 5.3, 1.55, -1.35, 639, 0.42));
  box(g, 1.05, 2.5, 0.95, plainMat("#DDE4E6", 0.6, 641), 5.55, 1.25, 0.35);
  box(g, 1.07, 0.06, 0.97, metalMat("#9AA0A6", 642), 5.55, 1.78, 0.35);
  for (let i = 0; i < 4; i++) {
    box(g, 0.2, 0.26, 0.04, plainMat(["#FAC828", "#B83A32", "#2E7A4A", "#3E6E8A"][i], 0.85, 643 + i),
      5.3 + (i % 2) * 0.45, 2.05 - Math.floor(i / 2) * 0.45, 0.85);
  }
  contact(g, 5.55, 0.35, 0.8, 0.3);
  // meja makan kanan depan plus kursi dan mangkuk buah
  box(g, 2.3, 0.13, 1.25, woodMat(), 3.15, 1.0, 1.15);
  for (const lx of [2.25, 4.05]) for (const lz of [0.7, 1.6]) {
    box(g, 0.14, 0.95, 0.14, woodMat(true), lx, 0.48, lz);
  }
  for (const cx of [2.55, 3.75]) {
    box(g, 0.62, 0.09, 0.58, woodMat(), cx, 0.58, 2.15);
    box(g, 0.62, 0.85, 0.09, woodMat(), cx, 1.05, 2.42);
    for (const lx of [cx - 0.24, cx + 0.24]) box(g, 0.09, 0.58, 0.09, woodMat(true), lx, 0.29, 2.15);
  }
  cyl(g, 0.42, 0.26, 0.22, plainMat("#B83A32", 0.8, 645), 3.15, 1.18, 1.15, 16);
  for (let i = 0; i < 5; i++) {
    sph(g, 0.13, plainMat(i % 2 ? "#D9822E" : "#C0392B", 0.8, 646 + i),
      2.95 + (i % 3) * 0.22, 1.34 + Math.floor(i / 3) * 0.16, 1.08 + (i % 2) * 0.16, 0.95);
  }
  contact(g, 3.15, 1.15, 1.35, 0.3);
  // jam bandul dinding dan kipas langit-langit
  cyl(g, 0.52, 0.52, 0.1, woodMat(true), -2.6, 4.6, -3.18, 22).rotation.x = Math.PI / 2;
  cyl(g, 0.44, 0.44, 0.06, plainMat("#F8F2E2", 0.85, 647), -2.6, 4.6, -3.12, 22).rotation.x = Math.PI / 2;
  const hourHand = box(g, 0.06, 0.3, 0.04, plainMat("#2E2A24", 0.8, 648), -2.6, 4.72, -3.06);
  hourHand.rotation.z = -0.7;
  const pendulum = new THREE.Group(); pendulum.position.set(-2.6, 4.15, -3.12); g.add(pendulum);
  cyl(pendulum, 0.03, 0.03, 0.85, metalMat("#C9A23E", 649), 0, -0.42, 0, 8);
  sph(pendulum, 0.17, metalMat("#C9A23E", 650), 0, -0.9, 0, 0.5);
  const fan = new THREE.Group(); fan.position.set(0, 7.15, 1.6); g.add(fan);
  cyl(fan, 0.05, 0.05, 0.55, metalMat("#33383F", 651), 0, 0.3, 0, 8);
  const blades = new THREE.Group(); fan.add(blades);
  for (let i = 0; i < 4; i++) {
    const blade = box(blades, 1.7, 0.05, 0.42, woodMat(), 0.95, 0, 0);
    const holder = new THREE.Group();
    holder.rotation.y = i * Math.PI / 2;
    blades.remove(blade);
    holder.add(blade);
    blades.add(holder);
  }
  sph(fan, 0.2, metalMat("#454B54", 652), 0, -0.05, 0, 0.8);
  hangingLamp(g, -3.2, 7.5, 1.3, ups, 653);
  hangingLamp(g, 3.2, 7.5, 1.3, ups, 655);
  catWalker(g, 2.9, ups, 657, "#D9822E");
  ups.push((t) => {
    pendulum.rotation.z = Math.sin(t * 2.1) * 0.32;
    blades.rotation.y = t * 5.2;
  });
  textBoard(g, ["PINTU DEPAN", "MENENTUKAN"], "NEGARA RUMAHNYA", 0.05, 6.25, -1.2, 4.0);
  return asset(g, 13, 9, 14, combine(ups));
};
// S07 nomor 1 Bir Tawil: gurun kosong luas, bukit pasir, batu,
// jejak ban lama, tumpukan batu, papan NOMOR 1 sub 2.060 KM2.
// Tanpa kota, tanpa pos perbatasan, tanpa permukiman tetap.
export const makeEnvBirTawilWide = (): Asset3D => {
  const { g, ups } = outdoorBase(701, "hot", "sandPale");
  duneField(g, 703);
  const farPeaks: Array<[number, number, number, number]> = [
    [-7.5, -11, 4.2, 4.6], [7.6, -11, 4.4, 4.9], [0.5, -12.5, 5.4, 5.2],
  ];
  farPeaks.forEach(([x, z, r, h], i) => {
    const peak = cone(g, r, h, rockMat(705 + i, 0xA08A6E), x, h / 2 - 0.8, z, 7);
    peak.scale.z = 0.7;
    peak.rotation.y = i * 0.9;
  });
  // jejak ban lama melengkung hilang di pasir
  for (let i = 0; i < 12; i++) {
    const x = -3.4 + i * 0.55, z = 3.9 - i * 0.42 + Math.sin(i * 0.7) * 0.3;
    for (const off of [-0.34, 0.34]) {
      const mark = box(g, 0.2, 0.03, 0.52, plainMat("#B39668", 0.97, 711), x + off, 0.03, z);
      mark.rotation.y = 0.65;
      mark.castShadow = false;
    }
  }
  // tumpukan batu penanda kecil, satu-satunya tanda manusia
  for (let i = 0; i < 7; i++) {
    const stone = sph(g, 0.34 - i * 0.03, rockMat(713 + i, 0x9A8468),
      -2.6 + Math.sin(i * 2.1) * 0.16, 0.22 + i * 0.3, -0.9, 0.72);
    stone.scale.x = 1.2;
  }
  contact(g, -2.6, -0.9, 0.62, 0.32);
  // tong karat lama setengah terkubur
  const barrel = cyl(g, 0.36, 0.38, 0.95, metalMat("#8A5A3E", 721), 3.15, 0.34, 0.9, 16);
  barrel.rotation.z = 1.25;
  contact(g, 3.15, 0.9, 0.62, 0.3);
  tumbleweed(g, 1.7, ups, 723);
  dustDevil(g, -4.3, -2.6, ups, 725);
  vulture(g, ups, 727);
  ups.push(dustMotes(g, 26, 729));
  textBoard(g, ["NOMOR 1", "BIR TAWIL"], "2.060 KM2", 0.1, 6.15, -1.15, 3.9);
  return asset(g, 13, 9, 14, combine(ups));
};
// Papan arah panah di tiang, teks negara, menunjuk menjauh.
function arrowSign(g: THREE.Group, text: string, x: number, z: number, dir: 1 | -1,
  ups: Updater[], seed: number, bg = "#2E1C10", fg = "#F5D98A") {
  cyl(g, 0.07, 0.09, 2.5, woodMat(true), x, 1.25, z, 10);
  contact(g, x, z, 0.34, 0.32);
  const grp = new THREE.Group(); grp.position.set(x, 2.28, z); g.add(grp);
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.34);
  shape.lineTo(dir * 1.55, -0.34);
  shape.lineTo(dir * 1.95, 0);
  shape.lineTo(dir * 1.55, 0.34);
  shape.lineTo(0, 0.34);
  shape.closePath();
  const board = mesh(grp, new THREE.ExtrudeGeometry(shape, { depth: 0.09, bevelEnabled: false }),
    woodMat(), 0, 0, -0.045);
  board.castShadow = true;
  const tex = boardTex("paArrow" + text, [text], bg, fg);
  const label = mesh(grp, new THREE.PlaneGeometry(1.45, 0.54),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88, emissive: "#FFFFFF", emissiveMap: tex, emissiveIntensity: 0.15 }),
    dir * 0.82, 0, 0.06);
  label.castShadow = false;
  ups.push((t) => { grp.rotation.z = Math.sin(t * 1.3 + seed) * 0.022; });
  return grp;
}
// S08 aksi Bir Tawil: dua papan arah Mesir dan Sudan sama-sama
// menunjuk menjauh dari tengah, papan TIDAK DIKLAIM SIAPA PUN.
export const makeEnvBirTawilSigns = (): Asset3D => {
  const { g, ups } = outdoorBase(801, "hot", "sandPale");
  duneField(g, 803);
  arrowSign(g, "MESIR", -0.55, 0.55, -1, ups, 805, "#7A1410", "#FFFFFF");
  arrowSign(g, "SUDAN", 0.55, 0.55, 1, ups, 807, "#14532D", "#FFFFFF");
  // batu batas retak di tengah, tidak ada yang merawat
  const stone = box(g, 0.72, 1.05, 0.5, rockMat(809, 0xA89478), 0, 0.5, -0.55);
  stone.rotation.z = 0.09;
  box(g, 0.74, 0.14, 0.52, rockMat(810, 0x96826A), 0, 1.06, -0.55).rotation.z = 0.09;
  contact(g, 0, -0.55, 0.66, 0.32);
  bush(g, -3.4, 1.6, 0.7, 811);
  bush(g, 3.5, 1.5, 0.65, 813);
  tumbleweed(g, 2.3, ups, 815);
  dustDevil(g, 4.4, -2.4, ups, 817);
  vulture(g, ups, 819);
  ups.push(dustMotes(g, 26, 821));
  textBoard(g, ["TIDAK DIKLAIM", "SIAPA PUN"], "MESIR DAN SUDAN MENOLAK", 0.05, 6.15, -1.15, 4.0);
  return asset(g, 13, 9, 14, combine(ups));
};
// S09 penutup: tiga lokasi sejajar, rumah Nahwa dan palem kiri,
// rumah Baarle terbelah tengah, gurun dan papan arah kanan.
export const makeEnvFinale = (): Asset3D => {
  const { g, ups } = outdoorBase(901, "day", "grass");
  // tiga zona tanah: pasir, ubin, pasir gurun
  const zoneL = box(g, 5.4, 0.09, 7.5, groundMat("sand"), -4.1, 0.045, 0.4);
  zoneL.castShadow = false;
  const zoneC = box(g, 5.2, 0.09, 7.5, groundMat("cobble"), 0, 0.045, 0.4);
  zoneC.castShadow = false;
  const zoneR = box(g, 5.4, 0.09, 7.5, groundMat("sandPale"), 4.1, 0.045, 0.4);
  zoneR.castShadow = false;
  for (const dx of [-1.95, 1.95]) {
    box(g, 0.14, 0.05, 7.5, plainMat("#F8F6EE", 0.85, 903), dx, 0.11, 0.4).castShadow = false;
  }
  hajarMountains(g, 905);
  sandHouse(g, -3.55, -2.35, 3.1, 2.55, 907, "#D9BE96");
  palmTree(g, -5.15, -0.8, 0.98, ups, 909, 0.12);
  goat(g, -2.75, 0.9, ups, 911, "#E8E0CC");
  brickHouse(g, 0, -2.5, 3.7, 3.15, 1, 913, "#7A3A32");
  const facade = box(g, 0.15, 3.7, 0.06, plainMat("#F8F6EE", 0.82, 915), 0, 1.85, -2.02);
  facade.castShadow = false;
  borderLineGround(g, 0, -2.0, 3.6);
  wallPlate(g, "BELANDA", -1.05, 2.35, -2.06, 1.05, "#F4ECD6", "#1C3C82");
  wallPlate(g, "BELGIA", 1.05, 2.35, -2.06, 1.05, "#2A2A2A", "#FAC828");
  treeRound(g, -2.15, -0.7, 0.92, ups, 917);
  // zona gurun kanan: gundukan, papan arah kecil, semak guling
  const dune = sph(g, 2.7, groundMat("sandPale"), 4.7, -0.72, -2.5, 0.36);
  dune.castShadow = false;
  dune.scale.x = 1.3;
  arrowSign(g, "MESIR", 3.35, -0.85, -1, ups, 919, "#7A1410", "#FFFFFF");
  arrowSign(g, "SUDAN", 4.55, -0.85, 1, ups, 921, "#14532D", "#FFFFFF");
  bush(g, 5.5, 0.9, 0.62, 923);
  tumbleweed(g, 2.5, ups, 925);
  catWalker(g, 1.55, ups, 927, "#3A3A42");
  textBoard(g, ["MAU TINGGAL", "DI MANA?"], undefined, 0, 6.3, -1.2, 3.9);
  return asset(g, 13, 9, 14, combine(ups));
};
