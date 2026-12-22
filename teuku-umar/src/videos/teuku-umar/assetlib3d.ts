// assetlib3d.ts - Teuku Umar INFOIN AJA Short 1080x1920.
// Benteng Belanda Aceh, legiun, tumpukan senapan, gerbang malam,
// hutan perlawanan, peta Aceh Besar. Geometri three.js dari kode
// saja, tanpa GLB, tanpa gambar AI. Realism: presetMaterial noise
// dirt roughness, contact shadow, tekstur canvas prosedural seed
// tetap. Update deterministik, min 3 gerakan bertujuan per shot:
// bendera berkibar, awan jalan, daun jatuh, api obor, burung, debu.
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
const brickTex = (dark = false) => ctex("tuBrick" + dark, 512, 512, (g, r) => {
  g.fillStyle = dark ? "#6E5A48" : "#9A7E5E"; g.fillRect(0, 0, 512, 512);
  const bh = 42, bw = 104;
  for (let row = 0; row * bh < 512; row++) {
    const off = row % 2 ? -bw / 2 : 0;
    for (let x = off; x < 512; x += bw) {
      const v = r();
      g.fillStyle = dark
        ? (v < 0.5 ? "#7A4A3A" : "#8A5A44")
        : (v < 0.5 ? "#A85E42" : "#B87050");
      g.fillRect(x + 3, row * bh + 3, bw - 6, bh - 6);
      g.fillStyle = "rgba(255,236,200,0.14)";
      g.fillRect(x + 3, row * bh + 3, bw - 6, 6);
    }
  }
  noiseOver(g, r, 512, 512, 800);
  for (let i = 0; i < 26; i++) { // lumut dan rembesan bawah
    g.fillStyle = `rgba(52,74,40,${0.12 + r() * 0.25})`;
    g.beginPath();
    g.ellipse(r() * 512, 380 + r() * 132, 16 + r() * 60, 8 + r() * 26, 0, 0, Math.PI * 2);
    g.fill();
  }
});
const groundTex = (kind: "dirt" | "grass" | "night") => ctex("tuGround" + kind, 384, 384, (g, r) => {
  g.fillStyle = kind === "grass" ? "#4E7A38" : kind === "night" ? "#3E4A3A" : "#8A6E4A";
  g.fillRect(0, 0, 384, 384);
  noiseOver(g, r, 384, 384, 650);
  if (kind !== "dirt") for (let i = 0; i < 750; i++) {
    g.strokeStyle = `rgba(${36 + r() * 44},${100 + r() * 66},42,${0.32 + r() * 0.4})`;
    g.lineWidth = 1.6;
    const x = r() * 384, y = r() * 384;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 7, y - 5 - r() * 9); g.stroke();
  }
});
const woodTex = (dark = false) => ctex("tuWood" + dark, 384, 256, (g, r) => {
  g.fillStyle = dark ? "#5E4026" : "#8A6844"; g.fillRect(0, 0, 384, 256);
  for (let i = 0; i < 90; i++) {
    g.strokeStyle = `rgba(${40 + r() * 40},${26 + r() * 26},14,${0.16 + r() * 0.26})`;
    g.lineWidth = 1 + r() * 3;
    const y = r() * 256;
    g.beginPath(); g.moveTo(0, y);
    g.bezierCurveTo(120, y + (r() - 0.5) * 14, 260, y + (r() - 0.5) * 14, 384, y); g.stroke();
  }
});
const boardTex = (key: string, lines: string[], bg: string, fg: string, sub?: string) =>
  ctex(key, 1024, 384, (g, r) => {
    g.fillStyle = bg; g.fillRect(0, 0, 1024, 384);
    noiseOver(g, r, 1024, 384, 220);
    g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(22, 22, 980, 340);
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
    lines.forEach((line, i) => {
      const size = line.length > 12 ? 96 : line.length > 8 ? 124 : sub ? 140 : 168;
      g.font = `800 ${size}px Poppins, sans-serif`;
      g.fillText(line, 512, sub ? 98 + i * 106 : 192 + (i - (lines.length - 1) / 2) * 140);
    });
    if (sub) { g.font = "800 50px Poppins, sans-serif"; g.fillText(sub, 512, 318); }
  });
// Peta Aceh Besar: ujung utara Sumatera diagonal NW ke SE, Selat
// Malaka di timur laut, Samudera Hindia di barat daya, pin Kutaraja.
const mapAcehTex = () => ctex("tuMapAcehRev2", 768, 768, (g, r) => {
  const sea = g.createLinearGradient(0, 0, 768, 768);
  sea.addColorStop(0, "#2E7A96"); sea.addColorStop(1, "#1E5A74");
  g.fillStyle = sea; g.fillRect(0, 0, 768, 768);
  g.strokeStyle = "rgba(220,244,246,0.26)"; g.lineWidth = 2;
  for (let i = 1; i < 6; i++) {
    g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 768); g.stroke();
    g.beginPath(); g.moveTo(0, i * 128); g.lineTo(768, i * 128); g.stroke();
  }
  // Semenanjung Malaya di seberang Selat Malaka, kanan atas, bentuk
  // daratan menjorok ke selatan, terpisah jelas oleh selat diagonal.
  g.beginPath();
  const malaya: Array<[number, number]> = [
    [768, 0], [768, 300], [700, 392], [648, 330], [640, 210],
    [668, 96], [716, 0],
  ];
  malaya.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
  g.closePath();
  g.fillStyle = "#C9B183"; g.fill();
  g.strokeStyle = "#5E4A26"; g.lineWidth = 7; g.stroke();
  // Sumatera utara: ujung Aceh melengkung di kiri atas, pantai barat
  // cekung menghadap Samudera Hindia, pantai timur landai ke Selat
  // Malaka, badan pulau melebar lalu menurun ke kanan bawah.
  const sum: Array<[number, number]> = [
    [118, 252], [112, 196], [148, 138], [214, 96], [296, 78],
    [376, 96], [440, 140], [492, 208], [548, 300], [610, 410],
    [672, 532], [716, 656], [730, 768], [430, 768], [392, 668],
    [348, 556], [306, 452], [262, 360], [214, 292], [158, 262],
  ];
  g.beginPath();
  sum.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
  g.closePath();
  g.fillStyle = "#5E9A44"; g.fill();
  g.strokeStyle = "#23401E"; g.lineWidth = 10; g.stroke();
  // garis pantai terang supaya bentuk pulau terbaca sekilas
  g.strokeStyle = "rgba(246,232,190,0.85)"; g.lineWidth = 4; g.stroke();
  // Bukit Barisan sejajar pantai barat
  g.strokeStyle = "rgba(70,52,30,0.6)"; g.lineWidth = 8; g.lineCap = "round";
  g.beginPath();
  g.moveTo(238, 196); g.lineTo(300, 322); g.lineTo(362, 462); g.lineTo(416, 606);
  g.stroke();
  for (let i = 0; i < 90; i++) {
    g.fillStyle = `rgba(30,70,26,${0.13 + r() * 0.2})`;
    g.beginPath();
    g.ellipse(180 + r() * 430, 130 + r() * 540, 5 + r() * 17, 3 + r() * 9, r() * 3, 0, Math.PI * 2);
    g.fill();
  }
  // Provinsi Aceh di ujung utara, oranye, mengikuti lengkung ujung.
  g.beginPath();
  const aceh: Array<[number, number]> = [
    [118, 252], [112, 196], [148, 138], [214, 96], [296, 78],
    [376, 96], [440, 140], [474, 182], [398, 226], [300, 238],
    [208, 252], [158, 262],
  ];
  aceh.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
  g.closePath();
  g.fillStyle = "rgba(232,134,28,0.88)"; g.fill();
  g.strokeStyle = "#7A3A10"; g.lineWidth = 7; g.stroke();
  // pin Kutaraja di pantai utara Aceh Besar
  const px = 300, py = 150;
  g.fillStyle = "#E83A2E"; g.strokeStyle = "#FFFFFF"; g.lineWidth = 8;
  g.beginPath(); g.ellipse(px, py, 27, 27, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = "#FFFFFF";
  g.beginPath(); g.ellipse(px, py, 10, 10, 0, 0, Math.PI * 2); g.fill();
  g.textAlign = "center"; g.textBaseline = "middle";
  const label = (txt: string, x: number, y: number, size: number, rot = 0) => {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.font = `800 ${size}px Poppins, sans-serif`;
    g.lineWidth = 11; g.strokeStyle = "rgba(14,38,50,0.92)";
    g.strokeText(txt, 0, 0); g.fillStyle = "#FFFFFF"; g.fillText(txt, 0, 0);
    g.restore();
  };
  // Semua teks di paruh atas/tengah peta, jauh dari tepi bawah yang
  // tertutup cast di shot.
  label("KUTARAJA", 300, 102, 42);
  label("ACEH BESAR", 292, 288, 54);
  label("SUMATERA", 470, 520, 50, 0.72);
  label("SELAT MALAKA", 596, 250, 38, 0.85);
  label("SAMUDERA", 104, 430, 36, -1.25);
  label("HINDIA", 132, 430, 36, -1.25);
  g.fillStyle = "#FFFFFF";
  g.beginPath(); g.moveTo(700, 636); g.lineTo(724, 696); g.lineTo(700, 680); g.lineTo(676, 696); g.closePath(); g.fill();
  g.font = "800 38px Poppins, sans-serif"; g.fillText("U", 700, 618);
  g.strokeStyle = "#17384A"; g.lineWidth = 12; g.strokeRect(8, 8, 752, 752);
});
const skyTex = (top: string, mid: string, bot: string) =>
  ctex("tuSky" + top + mid + bot, 64, 512, (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, top); grad.addColorStop(0.55, mid); grad.addColorStop(1, bot);
    g.fillStyle = grad; g.fillRect(0, 0, 64, 512);
  });
const flagTex = (kind: "dutch" | "white" | "aceh") => ctex("tuFlag" + kind, 384, 256, (g, r) => {
  if (kind === "dutch") {
    g.fillStyle = "#AE1C28"; g.fillRect(0, 0, 384, 86);
    g.fillStyle = "#F4F0E4"; g.fillRect(0, 86, 384, 84);
    g.fillStyle = "#21468B"; g.fillRect(0, 170, 384, 86);
  } else if (kind === "aceh") {
    g.fillStyle = "#8A2E22"; g.fillRect(0, 0, 384, 256);
    g.fillStyle = "#F4EDDC"; g.fillRect(0, 52, 384, 26); g.fillRect(0, 178, 384, 26);
    g.beginPath(); g.ellipse(192, 128, 52, 52, 0, 0, Math.PI * 2);
    g.fillStyle = "#F4EDDC"; g.fill();
    g.beginPath(); g.ellipse(212, 118, 44, 44, 0, 0, Math.PI * 2);
    g.fillStyle = "#8A2E22"; g.fill();
  } else {
    g.fillStyle = "#F4F0E4"; g.fillRect(0, 0, 384, 256);
  }
  noiseOver(g, r, 384, 256, kind === "white" ? 36 : 160);
});

// ---------------------------------------------------------------- materials
const matCache = new Map<string, THREE.MeshStandardMaterial>();
const cached = (key: string, make: () => THREE.MeshStandardMaterial) => {
  let m = matCache.get(key);
  if (!m) { m = make(); matCache.set(key, m); }
  return m;
};
const brickMat = (dark = false, rx = 4, ry = 2) => cached(`brick${dark}${rx}x${ry}`, () => {
  const tex = brickTex(dark).clone(); tex.needsUpdate = true; tex.repeat.set(rx, ry);
  return new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.7, roughness: 0.96 });
});
const groundMat = (kind: "dirt" | "grass" | "night", rx = 7, ry = 7) =>
  cached(`ground${kind}${rx}x${ry}`, () => {
    const tex = groundTex(kind).clone(); tex.needsUpdate = true; tex.repeat.set(rx, ry);
    return new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.45, roughness: 0.97 });
  });
const woodMat = (dark = false) => cached(`wood${dark}`, () => {
  const tex = woodTex(dark).clone(); tex.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.35, roughness: 0.84 });
});
const leafMat = (seed: number, color = 0x4E7A38) => cached(`leaf${seed}${color}`, () =>
  presetMaterial("foliage", { color, seed, repeat: [2, 2], dirt: 0.22, variation: 0.85 }));
const trunkMat = (seed: number) => cached(`trunk${seed}`, () =>
  presetMaterial("wood", { color: 0x6E4E30, seed, repeat: [1, 3], dirt: 0.5, grimeBottom: true }));
const stoneMat = (seed: number, color = 0x8E7A62) => cached(`stone${seed}${color}`, () =>
  presetMaterial("concrete", { color, seed, repeat: [2, 2], dirt: 0.55, roughness: 0.96 }));
const plainMat = (color: string, rough = 0.9, seed = 5) => cached(`plain${color}${rough}${seed}`, () =>
  presetMaterial("wall", { color: new THREE.Color(color).getHex(), seed, roughness: rough, dirt: 0.32, repeat: [2, 2] }));
const metalMat = (color = "#3A3A42", seed = 9) => cached(`metal${color}${seed}`, () =>
  presetMaterial("paintedMetal", { color: new THREE.Color(color).getHex(), seed, roughness: 0.42, dirt: 0.24, repeat: [1, 1] }));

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
function skyDome(g: THREE.Group, night = false, dusk = false) {
  const cols: [string, string, string] = night
    ? ["#101A33", "#24304F", "#3E4A5E"]
    : dusk ? ["#4A5E8A", "#C97A4A", "#F2C98A"] : ["#7FB6D9", "#CFE4DA", "#F2E3BC"];
  const m = new THREE.Mesh(new THREE.SphereGeometry(70, 24, 16),
    new THREE.MeshBasicMaterial({ map: skyTex(...cols), side: THREE.BackSide, fog: false }));
  m.position.y = 6; g.add(m);
  if (night) {
    const moon = new THREE.Mesh(new THREE.CircleGeometry(2.2, 28),
      new THREE.MeshBasicMaterial({ color: "#F4EDDC", fog: false }));
    moon.position.set(9, 15, -42); g.add(moon);
    const bite = new THREE.Mesh(new THREE.CircleGeometry(1.9, 28),
      new THREE.MeshBasicMaterial({ color: "#1A2745", fog: false }));
    bite.position.set(10.1, 15.5, -41.8); g.add(bite);
    const r = rng(77);
    const starMat = new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.85, fog: false });
    for (let i = 0; i < 90; i++) {
      const st = new THREE.Mesh(new THREE.CircleGeometry(0.07 + r() * 0.09, 6), starMat);
      st.position.set((r() - 0.5) * 52, 7 + r() * 20, -44 - r() * 8);
      g.add(st);
    }
  } else {
    const sun = new THREE.Mesh(new THREE.CircleGeometry(3.2, 28),
      new THREE.MeshBasicMaterial({ color: dusk ? "#FFD9A0" : "#FFF3C4", transparent: true, opacity: 0.92, fog: false }));
    sun.position.set(dusk ? -13 : 14, dusk ? 8 : 17, -42); g.add(sun);
  }
  return m;
}
function cloudPuffs(g: THREE.Group, seed: number, night = false): Updater {
  const r = rng(seed);
  const mat = new THREE.MeshBasicMaterial({
    color: night ? "#5E6E8E" : "#FFFFFF", transparent: true, opacity: night ? 0.55 : 0.88, fog: false,
  });
  const clouds: Array<{ grp: THREE.Group; x: number; ph: number }> = [];
  for (const [cx, cy, cz, cs] of [[-4.6, 6.1, -10, 1.45], [0.4, 6.7, -11.5, 1.65], [4.9, 5.9, -9.5, 1.3], [-1.4, 5.5, -8.5, 1.05], [3.2, 6.4, -12, 1.2]] as Array<[number, number, number, number]>) {
    const grp = new THREE.Group(); grp.position.set(cx, cy, cz);
    for (let i = 0; i < 5; i++) {
      const m = sph(grp, (0.85 + r() * 0.55) * cs, mat, (i - 2) * 0.95 * cs, (r() - 0.5) * 0.35, (r() - 0.5) * 0.4, 0.52);
      m.castShadow = false; m.receiveShadow = false;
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
  for (let i = 0; i < 5; i++) {
    const grp = new THREE.Group();
    for (const sx of [-1, 1]) {
      const wing = mesh(grp, new THREE.BoxGeometry(0.42, 0.05, 0.12), mat, sx * 0.22, 0, 0);
      wing.castShadow = false;
      wing.rotation.z = sx * 0.5;
    }
    g.add(grp);
    flock.push({ grp, ph: i * 0.9 + seed, y: 5.5 + (i % 3) * 0.45 });
  }
  return (t) => {
    flock.forEach((b, i) => {
      const x = -9 + frac(t * 0.022 + b.ph * 0.13) * 18;
      b.grp.position.set(x, b.y + Math.sin(t * 1.6 + b.ph) * 0.22, -9 - i * 0.7);
      b.grp.children.forEach((w, wi) => {
        (w as THREE.Mesh).rotation.z = (wi ? 1 : -1) * (0.25 + Math.abs(Math.sin(t * 7 + b.ph)) * 0.55);
      });
    });
  };
}
function rainTree(g: THREE.Group, x: number, z: number, h: number, seed: number, ups?: Updater[], dark = false) {
  const r = rng(seed);
  const trunk = cyl(g, 0.15, 0.3, h * 0.62, trunkMat(seed), x, h * 0.31, z, 10);
  trunk.rotation.z = (r() - 0.5) * 0.08;
  for (let i = 0; i < 4; i++) { // akar papan di pangkal batang
    const root = box(g, 0.09, h * 0.16, 0.34, trunkMat(seed + 2),
      x + Math.cos(i * 1.7 + seed) * 0.3, h * 0.07, z + Math.sin(i * 1.7 + seed) * 0.3);
    root.rotation.y = -i * 1.7;
  }
  for (let i = 0; i < 5; i++) {
    const br = cyl(g, 0.045, 0.11, h * 0.38, trunkMat(seed + 1),
      x + (i - 2) * h * 0.11, h * 0.7, z + (r() - 0.5) * 0.35, 8);
    br.rotation.z = (i - 2) * 0.55;
    br.rotation.x = (r() - 0.5) * 0.4;
  }
  const crown = new THREE.Group(); crown.position.set(x, h * 0.86, z); g.add(crown);
  const cols = dark ? [0x2E4E2A, 0x3A5E32, 0x274226, 0x44683A] : [0x4E7A38, 0x5E8A42, 0x3E6A30, 0x6E9A4A];
  // tajuk berlapis: gumpalan kecil banyak, tiga lapis ketinggian,
  // bukan satu blob besar
  for (let layer = 0; layer < 3; layer++) {
    const n = 7 - layer;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + layer * 0.7 + r() * 0.5;
      const rad = h * (0.3 - layer * 0.085) * (0.55 + r() * 0.55);
      sph(crown, h * (0.115 + r() * 0.07), leafMat(seed + layer * 7 + i, cols[(i + layer) % 4]),
        Math.cos(a) * rad, (layer - 1) * h * 0.13 + (r() - 0.5) * h * 0.07,
        Math.sin(a) * rad * 0.62, 0.8);
    }
  }
  sph(crown, h * 0.17, leafMat(seed + 30, cols[1]), 0, h * 0.16, 0, 0.82);
  contact(g, x, z, h * 0.34, 0.3);
  ups?.push((t) => { crown.rotation.z = Math.sin(t * 0.7 + seed) * 0.02; crown.position.x = x + Math.sin(t * 0.5 + seed) * 0.05; });
  return crown;
}
function palm(g: THREE.Group, x: number, z: number, h: number, seed: number, ups?: Updater[]) {
  const r = rng(seed);
  for (let i = 0; i < 5; i++) {
    const seg = cyl(g, 0.11, 0.15, h / 5, trunkMat(seed), x + i * i * 0.03, (i + 0.5) * h / 5, z, 9);
    seg.rotation.z = -0.06 * i;
  }
  const top = new THREE.Group(); top.position.set(x + 0.62, h, z); g.add(top);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 + r() * 0.3;
    const frond = mesh(top, new THREE.BoxGeometry(1.7, 0.06, 0.34), leafMat(seed + i, 0x4E8A3E),
      Math.cos(a) * 0.8, 0.12 - Math.abs(Math.sin(a)) * 0.1, Math.sin(a) * 0.8);
    frond.rotation.y = -a; frond.rotation.z = -0.38;
  }
  sph(top, 0.17, plainMat("#6E4E26", 0.9, seed), 0.12, -0.16, 0.1);
  sph(top, 0.15, plainMat("#6E4E26", 0.9, seed + 1), -0.14, -0.18, -0.08);
  contact(g, x, z, 0.55, 0.3);
  ups?.push((t) => { top.rotation.z = Math.sin(t * 0.8 + seed) * 0.035; });
}
function bush(g: THREE.Group, x: number, z: number, s: number, seed: number, y = 0) {
  const r = rng(seed);
  for (let i = 0; i < 5; i++) {
    sph(g, s * (0.42 + r() * 0.3), leafMat(seed + i, i % 2 ? 0x527E3A : 0x40682E),
      x + (r() - 0.5) * s * 1.1, y + s * (0.3 + r() * 0.28), z + (r() - 0.5) * s * 0.6, 0.78);
  }
  contact(g, x, z, s * 0.85, 0.28, y + 0.02);
}
function grassTufts(g: THREE.Group, count: number, seed: number, cz = 0) {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = (r() - 0.5) * 13, z = cz + (r() - 0.5) * 7;
    if (Math.abs(x) < 1.7 && z > 0.6) continue;
    cone(g, 0.09 + r() * 0.08, 0.34 + r() * 0.3, leafMat(seed + (i % 5), 0x5E8A42), x, 0.18, z, 7);
  }
}
function fallingLeaves(g: THREE.Group, count: number, seed: number, warm = false): Updater {
  const r = rng(seed);
  const mat = new THREE.MeshBasicMaterial({ color: warm ? "#E8A83A" : "#7AA84E", side: THREE.DoubleSide });
  const leaves: Array<{ m: THREE.Mesh; x: number; z: number; ph: number; sp: number }> = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.11), mat);
    const x = (r() - 0.5) * 10, z = -2 + r() * 6;
    m.position.set(x, r() * 6, z); g.add(m);
    leaves.push({ m, x, z, ph: r() * 6.28, sp: 0.24 + r() * 0.3 });
  }
  return (t) => {
    for (const l of leaves) {
      const y = 6.2 - frac(t * l.sp * 0.16 + l.ph) * 6.2;
      l.m.position.set(l.x + Math.sin(t * 1.3 + l.ph) * 0.5, Math.max(0.12, y), l.z);
      l.m.rotation.set(t * 1.7 + l.ph, t * 2.3 + l.ph, l.ph);
    }
  };
}
function dustMotes(g: THREE.Group, count: number, seed: number): Updater {
  const r = rng(seed);
  const mat = new THREE.MeshBasicMaterial({ color: "#F2E3BC", transparent: true, opacity: 0.5 });
  const pts: Array<{ m: THREE.Mesh; x: number; y: number; z: number; ph: number }> = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), mat);
    const x = (r() - 0.5) * 9, y = 0.4 + r() * 4.6, z = -2 + r() * 6;
    m.position.set(x, y, z); g.add(m);
    pts.push({ m, x, y, z, ph: r() * 6.28 });
  }
  return (t) => {
    for (const p of pts) {
      p.m.position.set(p.x + Math.sin(t * 0.4 + p.ph) * 0.4,
        p.y + Math.sin(t * 0.55 + p.ph * 2) * 0.28, p.z);
    }
  };
}
function torchFlames(g: THREE.Group, positions: Array<[number, number, number]>): Updater {
  const flames: Array<{ outer: THREE.Mesh; inner: THREE.Mesh; ph: number }> = [];
  positions.forEach(([x, y, z], i) => {
    cyl(g, 0.05, 0.07, 0.85, woodMat(true), x, y - 0.55, z, 9);
    cyl(g, 0.11, 0.08, 0.22, plainMat("#4A3420", 0.9, i + 3), x, y - 0.08, z, 10);
    const outer = cone(g, 0.21, 0.62,
      new THREE.MeshBasicMaterial({ color: "#E8861C", transparent: true, opacity: 0.92 }), x, y + 0.3, z, 12);
    const inner = cone(g, 0.11, 0.4,
      new THREE.MeshBasicMaterial({ color: "#FFF3C4", transparent: true, opacity: 0.95 }), x, y + 0.24, z, 10);
    outer.castShadow = inner.castShadow = false;
    const glow = new THREE.PointLight("#FF9A3A", 14, 7, 1.8);
    glow.position.set(x, y + 0.35, z + 0.4); g.add(glow);
    flames.push({ outer, inner, ph: i * 1.7 });
  });
  return (t) => {
    for (const f of flames) {
      const k = 1 + Math.sin(t * 11 + f.ph) * 0.14 + Math.sin(t * 23 + f.ph * 2) * 0.07;
      f.outer.scale.set(2 - k, k, 2 - k);
      f.inner.scale.set(2 - k, k * 1.05, 2 - k);
      f.outer.rotation.z = Math.sin(t * 6 + f.ph) * 0.09;
    }
  };
}

// ---------------------------------------------------------------- props 3D
function rifle3d(g: THREE.Group, x: number, y: number, z: number, ry: number, rz: number, s = 1) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.set(0, ry, rz); grp.scale.setScalar(s);
  g.add(grp);
  const stock = box(grp, 0.62, 0.13, 0.09, woodMat(true), -0.42, -0.05, 0);
  stock.rotation.z = 0.16;
  box(grp, 0.34, 0.1, 0.08, metalMat("#2E2E36"), -0.02, 0.02, 0);
  const barrel = cyl(grp, 0.032, 0.032, 0.95, metalMat("#24242C"), 0.58, 0.05, 0, 10);
  barrel.rotation.z = Math.PI / 2;
  box(grp, 0.05, 0.12, 0.05, metalMat("#1E1E24"), 0.98, 0.1, 0);
  box(grp, 0.1, 0.18, 0.07, plainMat("#4A4238", 0.8, 4), 0.12, -0.12, 0);
  return grp;
}
function rifleStack(g: THREE.Group, x: number, z: number, s = 1, ry = 0) {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = ry; grp.scale.setScalar(s);
  g.add(grp);
  // rak kayu segitiga plus senapan berbaris miring dua lapis
  for (const sx of [-0.85, 0.85]) {
    const legA = box(grp, 0.09, 1.15, 0.09, woodMat(true), sx, 0.52, -0.28); legA.rotation.x = 0.42;
    const legB = box(grp, 0.09, 1.15, 0.09, woodMat(true), sx, 0.52, 0.28); legB.rotation.x = -0.42;
  }
  box(grp, 1.9, 0.09, 0.09, woodMat(), 0, 0.98, 0);
  box(grp, 1.9, 0.09, 0.7, woodMat(true), 0, 0.1, 0);
  for (let i = 0; i < 5; i++) {
    rifle3d(grp, -0.72 + i * 0.36, 0.62, 0.3, Math.PI / 2, 0.5, 0.92);
    rifle3d(grp, -0.54 + i * 0.36, 0.5, -0.3, -Math.PI / 2, -0.5, 0.92);
  }
  contact(g, x, z, 1.25 * s, 0.36);
  return grp;
}
function crate(g: THREE.Group, x: number, y: number, z: number, s = 1, ry = 0, label?: string) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = ry; grp.scale.setScalar(s);
  g.add(grp);
  box(grp, 1.05, 0.72, 0.72, woodMat(), 0, 0.36, 0);
  for (const yy of [0.08, 0.64]) box(grp, 1.12, 0.1, 0.78, woodMat(true), 0, yy, 0);
  for (const sx of [-0.48, 0.48]) box(grp, 0.1, 0.74, 0.78, woodMat(true), sx, 0.36, 0);
  if (label) {
    const tex = boardTex("tuCrate" + label, [label], "#6E4E2E", "#F5D98A");
    const m = mesh(grp, new THREE.PlaneGeometry(0.86, 0.32),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, emissive: "#FFFFFF", emissiveMap: tex, emissiveIntensity: 0.12 }),
      0, 0.38, 0.375);
    m.castShadow = false;
  }
  contact(g, x, z, 0.78 * s, 0.32, 0.02);
  return grp;
}
function barrelProp(g: THREE.Group, x: number, z: number, s = 1) {
  const b = cyl(g, 0.34, 0.38, 0.92, woodMat(), x, 0.46 * s, z, 16);
  b.scale.setScalar(s);
  for (const yy of [0.18, 0.5, 0.82]) {
    const ring = mesh(g, new THREE.TorusGeometry(0.37 * s, 0.035 * s, 8, 22), metalMat("#2E2E36"), x, yy * s, z);
    ring.rotation.x = Math.PI / 2;
  }
  contact(g, x, z, 0.55 * s, 0.34);
}
function coinSack(g: THREE.Group, x: number, z: number, s = 1) {
  sph(g, 0.42 * s, plainMat("#9A7E52", 0.95, 6), x, 0.34 * s, z, 0.88);
  cyl(g, 0.17 * s, 0.24 * s, 0.24 * s, plainMat("#7A623E", 0.95, 7), x, 0.72 * s, z, 12);
  const tie = mesh(g, new THREE.TorusGeometry(0.19 * s, 0.04 * s, 8, 18), plainMat("#8A2E22", 0.9, 8), x, 0.64 * s, z);
  tie.rotation.x = Math.PI / 2;
  for (let i = 0; i < 7; i++) {
    const coin = cyl(g, 0.11, 0.11, 0.035, metalMat("#C9A227", 12),
      x + Math.cos(i * 2.4) * 0.42 * s, 0.05, z + Math.sin(i * 2.4) * 0.3 * s, 16);
    coin.rotation.set(0.2, i, 0.12);
  }
  contact(g, x, z, 0.62 * s, 0.34);
}
function cannon(g: THREE.Group, x: number, z: number, ry: number) {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = ry; g.add(grp);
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
  contact(g, x, z, 0.95, 0.36);
}
function flagPole(g: THREE.Group, x: number, z: number, h: number,
  kind: "dutch" | "white" | "aceh", ups: Updater[], flagScale = 1) {
  cyl(g, 0.05, 0.08, h, woodMat(true), x, h / 2, z, 10);
  sph(g, 0.11, metalMat("#C9A227", 3), x, h + 0.08, z);
  const fw = 1.55 * flagScale, fh = 1.0 * flagScale;
  const geo = new THREE.PlaneGeometry(fw, fh, 16, 7);
  const flag = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    map: flagTex(kind), side: THREE.DoubleSide, roughness: 0.92,
    emissive: "#FFFFFF", emissiveMap: flagTex(kind),
    emissiveIntensity: kind === "white" ? 0.34 : 0.1,
  }));
  flag.position.set(x + fw / 2 + 0.05, h - fh / 2 - 0.12, z);
  flag.castShadow = true;
  g.add(flag);
  const base = geo.attributes.position.array.slice();
  ups.push((t) => {
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const bx = base[i * 3], by = base[i * 3 + 1];
      const k = (bx + fw / 2) / fw;
      pos.setZ(i, Math.sin(t * 5.2 + bx * 3.4 + by * 1.6) * 0.2 * k);
      pos.setY(i, by + Math.sin(t * 4.1 + bx * 2.6) * 0.05 * k);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  });
  contact(g, x, z, 0.4, 0.3);
}
function textBoard(g: THREE.Group, lines: string[], sub: string | undefined,
  x: number, y: number, z: number, w = 3.3, bg = "#2E1C10", fg = "#F5D98A") {
  const h = w * 384 / 1024;
  const tex = boardTex("tuBoard" + lines.join("|") + (sub ?? ""), lines, bg, fg, sub);
  box(g, w + 0.18, h + 0.18, 0.12, woodMat(true), x, y, z - 0.05);
  const m = mesh(g, new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, emissive: "#FFFFFF", emissiveMap: tex, emissiveIntensity: 0.16 }),
    x, y, z + 0.02);
  m.castShadow = false;
  for (const sx of [-w / 2 + 0.25, w / 2 - 0.25]) {
    cyl(g, 0.06, 0.08, y - h / 2, woodMat(true), x + sx, (y - h / 2) / 2, z - 0.08, 9);
  }
  return m;
}


function fortSmoke(g: THREE.Group, seed: number): Updater {
  const mat = new THREE.MeshBasicMaterial({ color: "#E8E2D4", transparent: true, opacity: 0.34, fog: false });
  const puffs: Array<{ m: THREE.Mesh; x: number; ph: number }> = [];
  for (const sx of [-3.6, 3.8]) {
    cyl(g, 0.16, 0.2, 1.1, stoneMat(seed + 3, 0x8E7A62), sx, 5.15, -3.5, 10);
    for (let i = 0; i < 5; i++) {
      const m = sph(g, 0.34, mat, sx, 5.9, -3.6, 0.78);
      m.castShadow = false; m.receiveShadow = false;
      puffs.push({ m, x: sx, ph: i / 5 + (sx > 0 ? 0.37 : 0) });
    }
  }
  return (t) => {
    for (const p of puffs) {
      const k = frac(t * 0.07 + p.ph);
      p.m.position.set(p.x + k * 1.15, 5.85 + k * 1.9, -3.6);
      const sc = 0.65 + k * 1.5;
      p.m.scale.set(sc, sc * 0.72, sc);
    }
  };
}

// ---------------------------------------------------------------- fort
function fortWall(g: THREE.Group, night = false) {
  const wall = brickMat(night, 7, 2);
  // dinding utama kiri kanan gerbang tengah
  box(g, 6.4, 4.5, 0.9, wall, -4.55, 2.25, -3.4);
  box(g, 6.4, 4.5, 0.9, wall, 4.55, 2.25, -3.4);
  box(g, 3.1, 1.7, 0.9, wall, 0, 3.85, -3.4); // lintel di atas gerbang
  // gerbang gelap + lengkung
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 3.1),
    new THREE.MeshBasicMaterial({ color: night ? "#0C1220" : "#241A12" }));
  dark.position.set(0, 1.55, -3.92); g.add(dark);
  const arch = mesh(g, new THREE.TorusGeometry(1.48, 0.24, 10, 24, Math.PI), stoneMat(4, 0x9A8468), 0, 3.02, -2.92);
  arch.castShadow = false;
  for (const sx of [-1.62, 1.62]) box(g, 0.42, 3.1, 0.5, stoneMat(5, 0x9A8468), sx, 1.55, -2.95);
  // merlon crenellation
  for (let i = 0; i < 15; i++) {
    const x = -7.4 + i * 1.06;
    if (Math.abs(x) < 1.7) continue;
    box(g, 0.62, 0.55, 0.95, wall, x, 4.78, -3.4);
  }
  box(g, 3.2, 0.4, 0.95, wall, 0, 4.9, -3.4);
  // menara sudut
  for (const sx of [-6.9, 6.9]) {
    cyl(g, 1.25, 1.45, 6.1, brickMat(night, 3, 3), sx, 3.05, -3.3, 18);
    cone(g, 1.75, 1.7, plainMat(night ? "#3A2E3E" : "#6E3A2E", 0.92, 6), sx, 6.95, -3.3, 18);
    cyl(g, 0.035, 0.035, 1.1, woodMat(true), sx, 8.25, -3.3, 8);
    // jendela menara menyala malam
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.72),
      new THREE.MeshBasicMaterial({ color: night ? "#FFC46A" : "#2E3440" }));
    win.position.set(sx, 4.7, -1.98); g.add(win);
    box(g, 0.56, 0.86, 0.08, stoneMat(7, 0x9A8468), sx, 4.7, -2.04);
  }
  // jendela dinding + celah tembak
  for (const x of [-5.6, -3.4, 3.4, 5.6]) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.9),
      new THREE.MeshBasicMaterial({ color: night ? "#FFC46A" : "#2E3440" }));
    win.position.set(x, 3.1, -2.93); g.add(win);
    box(g, 0.66, 1.06, 0.07, stoneMat(8, 0x9A8468), x, 3.1, -2.97);
  }
  // parit dan jembatan tanah di depan gerbang
  box(g, 15.5, 0.16, 1.1, plainMat(night ? "#24303E" : "#3E6E7E", 0.55, 11), 0, 0.06, -1.85);
  box(g, 2.7, 0.2, 1.5, woodMat(), 0, 0.1, -1.85);
}
function fortBase(seed: number, night = false, dusk = false): { g: THREE.Group; ups: Updater[] } {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  skyDome(g, night, dusk);
  ups.push(cloudPuffs(g, seed, night));
  if (!night) ups.push(birds(g, seed));
  const ground = mesh(g, new THREE.CircleGeometry(26, 36),
    groundMat(night ? "night" : "dirt", 9, 9), 0, 0, -2);
  ground.rotation.x = -Math.PI / 2; ground.castShadow = false;
  // jalan tanah ke gerbang
  const path = box(g, 2.9, 0.06, 9.5, plainMat(night ? "#5E5244" : "#B89A6E", 0.97, seed), 0, 0.03, 1.4);
  path.castShadow = false;
  fortWall(g, night);
  ups.push(fortSmoke(g, seed));
  flagPole(g, 0, -3.35, 7.6, "dutch", ups);
  rainTree(g, -5.9, -0.6, 5.4, seed + 21, ups, night);
  rainTree(g, 6.1, -1.1, 4.8, seed + 22, ups, night);
  palm(g, -4.4, 1.9, 4.6, seed + 23, ups);
  palm(g, 4.7, 1.5, 5.1, seed + 24, ups);
  bush(g, -3.1, -1.4, 0.95, seed + 25);
  bush(g, 3.3, -1.5, 1.05, seed + 26);
  bush(g, -2.5, 3.4, 0.8, seed + 27);
  bush(g, 2.7, 3.6, 0.85, seed + 28);
  grassTufts(g, 42, seed + 29, 1.6);
  ups.push(fallingLeaves(g, 16, seed + 30, dusk));
  ups.push(dustMotes(g, 22, seed + 31));
  return { g, ups };
}
function forestBase(seed: number, night = false): { g: THREE.Group; ups: Updater[] } {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  skyDome(g, night);
  ups.push(cloudPuffs(g, seed, night));
  if (!night) ups.push(birds(g, seed));
  const ground = mesh(g, new THREE.CircleGeometry(26, 36), groundMat(night ? "night" : "grass", 9, 9), 0, 0, -2);
  ground.rotation.x = -Math.PI / 2; ground.castShadow = false;
  const path = box(g, 2.4, 0.06, 11, plainMat("#8A6E4A", 0.97, seed), 0.3, 0.03, 0.8);
  path.rotation.y = 0.14; path.castShadow = false;
  // lapisan hutan: jauh, tengah, dekat tepi frame
  rainTree(g, -6.4, -5.5, 7.2, seed + 41, ups, night);
  rainTree(g, -2.8, -6.2, 7.8, seed + 42, ups, night);
  rainTree(g, 1.4, -6.0, 7.0, seed + 43, ups, night);
  rainTree(g, 5.2, -5.6, 7.6, seed + 44, ups, night);
  rainTree(g, -5.2, -2.6, 5.8, seed + 45, ups, night);
  rainTree(g, 5.6, -2.4, 6.2, seed + 46, ups, night);
  palm(g, -3.9, -1.2, 5.2, seed + 47, ups);
  palm(g, 4.1, -0.9, 4.7, seed + 48, ups);
  rainTree(g, -3.4, 2.8, 4.6, seed + 49, ups, night);
  rainTree(g, 3.7, 3.1, 4.9, seed + 50, ups, night);
  bush(g, -2.2, -0.8, 1.15, seed + 51);
  bush(g, 2.4, -0.6, 1.25, seed + 52);
  bush(g, -2.6, 2.2, 0.95, seed + 53);
  bush(g, 2.8, 2.5, 1.0, seed + 54);
  bush(g, 0.2, -3.4, 1.35, seed + 55);
  grassTufts(g, 70, seed + 56, 0.8);
  // batu dan tunggul
  sph(g, 0.55, stoneMat(seed + 57, 0x7A7468), -1.9, 0.28, 1.1, 0.72);
  sph(g, 0.42, stoneMat(seed + 58, 0x8A8474), 2.1, 0.22, 0.4, 0.7);
  cyl(g, 0.4, 0.48, 0.55, trunkMat(seed + 59), 1.8, 0.27, 2.6, 12);
  // ranting pembingkai atas kiri kanan plus sulur gantung
  for (const sx of [-1, 1]) {
    const br = cyl(g, 0.05, 0.1, 3.4, trunkMat(seed + 70), sx * 3.1, 6.15, 1.8, 8);
    br.rotation.z = sx * 1.18;
    for (let i = 0; i < 6; i++) {
      sph(g, 0.42 + (i % 3) * 0.1, leafMat(seed + 71 + i, i % 2 ? 0x527E3A : 0x40682E),
        sx * (2.1 + i * 0.42), 6.35 - Math.abs(i - 2) * 0.14, 1.8 + (i % 2) * 0.3, 0.78);
    }
    for (let i = 0; i < 3; i++) {
      cyl(g, 0.025, 0.035, 1.15 + i * 0.3, leafMat(seed + 78 + i, 0x4E7A38),
        sx * (2.5 + i * 0.55), 5.55 - i * 0.16, 1.9, 6);
    }
  }
  ups.push(fallingLeaves(g, 26, seed + 60));
  ups.push(dustMotes(g, 26, seed + 61));
  return { g, ups };
}

// ---------------------------------------------------------------- envs
// S01 frame1: benteng gelap senja, tumpukan senapan kiri, peti kanan.
export const makeEnvFrame1 = (): Asset3D => {
  const { g, ups } = fortBase(101, false, true);
  rifleStack(g, -1.82, 2.8, 1.42, 0.22);
  rifleStack(g, -2.55, 0.55, 1.05, -0.3);
  // senapan bersandar peti kiri depan, laras terbaca sekilas
  crate(g, -2.35, 0, 3.15, 0.92, 0.3, "800");
  for (let i = 0; i < 4; i++) {
    rifle3d(g, -1.95 + i * 0.3, 0.78, 3.32, Math.PI / 2, 0.62, 1.3);
  }
  crate(g, 2.15, 0, 0.9, 1.05, -0.25, "800");
  crate(g, 2.3, 0.76, 0.75, 0.9, 0.18);
  barrelProp(g, 3.05, 1.9, 1.0);
  cannon(g, -3.3, -0.9, 0.5);
  ups.push(torchFlames(g, [[-2.05, 1.65, -1.15], [2.05, 1.65, -1.15]]));
  return asset(g, 15, 9, 12, combine(ups));
};
// S02 Kutaraja 1893: halaman benteng terang, papan nama utuh.
export const makeEnvKutaraja = (): Asset3D => {
  const { g, ups } = fortBase(202);
  textBoard(g, ["KUTARAJA"], "1893", 0, 5.55, -2.2, 3.5);
  cannon(g, -3.4, 0.4, 0.55);
  cannon(g, 3.4, 0.4, -0.55);
  crate(g, -2.5, 0, 2.2, 0.95, 0.3);
  barrelProp(g, 2.6, 2.3, 1.0);
  barrelProp(g, 3.25, 1.7, 0.9);
  return asset(g, 15, 9, 12, combine(ups));
};
// S03 gelar Johan Pahlawan, legiun berbaris di halaman.
export const makeEnvLegiun = (): Asset3D => {
  const { g, ups } = fortBase(303);
  textBoard(g, ["JOHAN", "PAHLAWAN"], "250 ORANG", 0, 5.5, -2.2, 3.6);
  rifleStack(g, -2.9, 0.9, 1.0, 0.3);
  rifleStack(g, 2.9, 0.9, 1.0, -0.3);
  crate(g, -2.2, 0, 2.6, 0.9, 0.2, "250");
  barrelProp(g, 2.4, 2.6, 0.95);
  return asset(g, 15, 9, 12, combine(ups));
};
// S04 kelihatannya menyerah: bendera putih, gerbang, papan tanya.
export const makeEnvMenyerah = (): Asset3D => {
  const { g, ups } = fortBase(404, false, true);
  flagPole(g, -2.35, -0.55, 4.35, "white", ups, 0.72);
  textBoard(g, ["MENYERAH?"], undefined, 0.55, 5.35, -2.2, 3.7, "#3A2A18", "#FFFFFF");
  rifleStack(g, 2.55, 1.2, 1.0, -0.35);
  crate(g, -2.7, 0, 2.4, 0.9, 0.25);
  ups.push(torchFlames(g, [[2.05, 1.65, -1.15]]));
  return asset(g, 15, 9, 12, combine(ups));
};
// S05 operasi kolonial: patroli keluar benteng ke arah hutan tepi.
export const makeEnvOperasi = (): Asset3D => {
  const { g, ups } = fortBase(505);
  textBoard(g, ["2,5 TAHUN"], "OPERASI KOLONIAL", 0, 5.5, -2.2, 3.7);
  cannon(g, 3.35, 0.2, -0.5);
  rifleStack(g, -2.85, 1.1, 1.0, 0.3);
  crate(g, 2.45, 0, 2.5, 0.95, -0.2);
  barrelProp(g, -2.5, 2.7, 0.95);
  return asset(g, 15, 9, 12, combine(ups));
};
// S06 peta Aceh Besar di papan besar, benteng jauh di belakang.
export const makePropPetaAceh = (): Asset3D => {
  const g = new THREE.Group();
  const tex = mapAcehTex();
  box(g, 4.75, 4.75, 0.16, woodMat(true), 0, 2.62, -0.1);
  const m = mesh(g, new THREE.PlaneGeometry(4.5, 4.5),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88, emissive: "#FFFFFF", emissiveMap: tex, emissiveIntensity: 0.18 }),
    0, 2.62, 0.0);
  m.castShadow = false;
  for (const sx of [-1.9, 1.9]) cyl(g, 0.09, 0.11, 0.6, woodMat(true), sx, 0.3, -0.12, 10);
  contact(g, 0, 0, 2.3, 0.3);
  return asset(g, 4.8, 5.1, 0.4);
};
export const makeEnvPeta = (): Asset3D => {
  const { g, ups } = fortBase(606);
  crate(g, -2.9, 0, 2.3, 0.9, 0.25);
  barrelProp(g, 3.0, 2.4, 0.95);
  return asset(g, 15, 9, 12, combine(ups));
};
// S07 dua bayangan niat: dua papan SIASAT dan BERUBAH, senja.
export const makeEnvDuaBayangan = (): Asset3D => {
  const { g, ups } = fortBase(707, false, true);
  textBoard(g, ["SIASAT?"], "SEJAK AWAL", -1.62, 5.15, -2.0, 2.9, "#1E3A2E", "#F5D98A");
  textBoard(g, ["BERUBAH?"], "DI TENGAH JALAN", 1.62, 5.15, -2.0, 2.9, "#3A2A4A", "#FFFFFF");
  rifleStack(g, 0, 0.35, 0.9, 0);
  ups.push(torchFlames(g, [[-2.05, 1.65, -1.15], [2.05, 1.65, -1.15]]));
  return asset(g, 15, 9, 12, combine(ups));
};
// S08 tanda tanya besar di atas benteng.
export const makeEnvTanya = (): Asset3D => {
  const { g, ups } = fortBase(808, false, true);
  textBoard(g, ["?"], "NIAT AWALNYA", 0, 5.45, -2.2, 3.1, "#2E1C10", "#F5D98A");
  cannon(g, -3.35, 0.5, 0.55);
  rifleStack(g, 2.8, 1.0, 1.0, -0.3);
  crate(g, -2.45, 0, 2.5, 0.9, 0.2);
  ups.push(torchFlames(g, [[-2.05, 1.65, -1.15], [2.05, 1.65, -1.15]]));
  return asset(g, 15, 9, 12, combine(ups));
};
// S09 malam akhir Maret 1896: gerbang membuka, obor, bintang.
export const makeEnvGerbangMalam = (): Asset3D => {
  const { g, ups } = fortBase(909, true);
  textBoard(g, ["MARET 1896"], "AKHIR DINAS", 0, 5.5, -2.2, 3.7, "#14203A", "#F5D98A");
  // daun pintu gerbang kayu membuka mengikuti u shot
  const doors: THREE.Group[] = [];
  for (const sx of [-1, 1]) {
    const hinge = new THREE.Group();
    hinge.position.set(sx * 1.45, 0, -3.15);
    g.add(hinge);
    const door = box(hinge, 1.42, 3.0, 0.14, woodMat(true), -sx * 0.71, 1.5, 0);
    door.castShadow = true;
    for (const yy of [0.5, 1.5, 2.5]) box(hinge, 1.42, 0.16, 0.06, metalMat("#2E2E36"), -sx * 0.71, yy, 0.1);
    doors.push(hinge);
  }
  ups.push((_t, u) => {
    const k = clamp01((u ?? 0) * 1.25);
    doors[0].rotation.y = -k * 1.85;
    doors[1].rotation.y = k * 1.85;
  });
  ups.push(torchFlames(g, [[-2.15, 1.85, -1.0], [2.15, 1.85, -1.0], [-3.2, 1.6, 1.6], [3.2, 1.6, 1.6]]));
  rifleStack(g, -2.9, 2.2, 0.95, 0.4);
  crate(g, 2.7, 0, 2.4, 0.95, -0.25, "1896");
  return asset(g, 15, 9, 12, combine(ups));
};
// S10 muat senapan, counter 800.
export const makeEnvMuatSenapan = (): Asset3D => {
  const { g, ups } = fortBase(1010, true);
  textBoard(g, ["800"], "SENJATA DIBAWA", 0, 5.45, -2.2, 3.6, "#14203A", "#F5D98A");
  rifleStack(g, -1.85, 1.35, 1.22, 0.35);
  rifleStack(g, 2.35, 0.55, 1.02, -0.4);
  crate(g, 2.2, 0, 2.3, 1.0, -0.2, "800");
  crate(g, -2.75, 0, 2.7, 0.9, 0.3);
  ups.push(torchFlames(g, [[-2.15, 1.85, -1.0], [2.15, 1.85, -1.0]]));
  return asset(g, 15, 9, 12, combine(ups));
};
// S11 peluru dan dolar, counter angka.
export const makeEnvMuatPeluru = (): Asset3D => {
  const { g, ups } = fortBase(1111, true);
  textBoard(g, ["25.000 PELURU"], "18.000 DOLAR", 0, 5.45, -2.2, 4.1, "#14203A", "#F5D98A");
  crate(g, -2.15, 0, 1.5, 1.12, 0.25, "PELURU");
  crate(g, -2.3, 0.82, 1.35, 0.95, -0.12, "25.000");
  coinSack(g, 2.15, 1.7, 1.25);
  coinSack(g, 2.95, 0.8, 1.0);
  coinSack(g, 1.55, 2.75, 0.9);
  barrelProp(g, -3.15, 2.6, 0.95);
  ups.push(torchFlames(g, [[-2.15, 1.85, -1.0], [2.15, 1.85, -1.0]]));
  return asset(g, 15, 9, 12, combine(ups));
};
// S12 senapan berbalik menghadap benteng, fajar.
export const makeEnvBerbalik = (): Asset3D => {
  const { g, ups } = fortBase(1212, false, true);
  textBoard(g, ["BERBALIK"], "MENGHADAP BENTENG", 0, 5.5, -2.2, 3.8, "#3A1E14", "#F5D98A");
  // barisan senapan 3D laras ke gerbang
  for (let i = 0; i < 5; i++) {
    rifle3d(g, -1.55 + i * 0.78, 0.72, 2.15, Math.PI / 2, 0.32, 1.25);
    cyl(g, 0.05, 0.07, 0.72, woodMat(true), -1.55 + i * 0.78, 0.36, 2.35, 8);
  }
  rifleStack(g, -2.95, 0.7, 0.95, 0.35);
  flagPole(g, 2.55, 0.9, 4.4, "aceh", ups);
  ups.push(torchFlames(g, [[-2.05, 1.65, -1.15]]));
  return asset(g, 15, 9, 12, combine(ups));
};
// S13 perlawanan Aceh di hutan.
export const makeEnvHutan = (): Asset3D => {
  const { g, ups } = forestBase(1313);
  flagPole(g, 0, -2.9, 5.6, "aceh", ups);
  rifleStack(g, -2.55, 1.15, 1.05, 0.4);
  crate(g, 2.5, 0, 1.9, 0.95, -0.25, "800");
  coinSack(g, 3.1, 0.7, 0.95);
  ups.push(torchFlames(g, [[-2.0, 1.55, -0.7], [2.05, 1.55, -0.8]]));
  return asset(g, 15, 9, 12, combine(ups));
};
