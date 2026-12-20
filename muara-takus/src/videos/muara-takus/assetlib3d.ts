// assetlib3d.ts - Muara Takus INFOIN AJA Short 1080x1920.
// Stupa Mahligai bata silindrik teratai, kompleks bata Kampar,
// Sungai Kampar dan perahu, hutan pedalaman, papan abad ke-7 lawan
// ke-11, garis waktu 400 tahun, hutan menelan, pencatatan 1860.
// Geometri three.js dari kode saja: tanpa GLB, tanpa gambar AI.
// Tekstur canvas prosedural: bata berlumut, tanah, air, kayu, daun.
// Realism otomatis: material lingkungan/prop memakai presetMaterial
// dari realism.ts (noise, dirt, roughness variation, seed tetap),
// bata memakai canvas bata dengan lumut plus bump, contact shadow
// di bawah stupa, pohon dan prop besar. Matahari, hemisphere dan
// bounce light ada di scene rig komposisi.
// Kontrak: builder mengembalikan { g, update, frame }, origin di
// lantai y=0, update(t, u) fungsi murni deterministik, t detik
// global, u progres shot 0..1. Min 3 gerakan lingkungan per env
// sejak detik pertama: air mengalir, daun jatuh, burung melingkar,
// bendera/umbul berkibar, kabut bergeser, pohon bergoyang.
import * as THREE from "three";
import { makeContactShadow, presetMaterial } from "./realism";

export type Asset3D = {
  g: THREE.Group;
  update: (t: number, u?: number) => void;
  frame: { w: number; h: number; d: number };
};
type Updater = (t: number, u?: number) => void;
const asset = (
  g: THREE.Group, w: number, h: number, d: number,
  update: Updater = () => {},
): Asset3D => ({ g, update, frame: { w, h, d } });
const rng = (seed: number) => {
  let s = (seed * 9301 + 49297) % 233280 || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
};
const frac = (v: number) => v - Math.floor(v);
const combine = (ups: Updater[]): Updater => (t, u) => { for (const f of ups) f(t, u); };
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

// ---------------------------------------------------------------- textures
const texCache = new Map<string, THREE.CanvasTexture>();
const ctex = (
  key: string, w: number, h: number,
  draw: (g: CanvasRenderingContext2D, r: () => number) => void,
) => {
  let t = texCache.get(key);
  if (!t) {
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    draw(cv.getContext("2d")!, rng(key.length * 131 + key.charCodeAt(0) * 17 + 7));
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    texCache.set(key, t);
  }
  return t;
};

// Bata kuno Muara Takus: bata merah besar, mortar gelap, lumut hijau,
// bercak tanah dan garis air. Dipakai sebagai map dan bumpMap.
const brickTex = (tone: "mid" | "dark" | "pale" = "mid") => ctex("mtBrick" + tone, 512, 512, (g, r) => {
  const base = tone === "dark" ? "#7E3B26" : tone === "pale" ? "#B06A44" : "#9A4E30";
  g.fillStyle = "#4E3226"; g.fillRect(0, 0, 512, 512);
  const bh = 42, bw = 118;
  for (let row = 0; row * bh < 512; row++) {
    const off = row % 2 ? -bw / 2 : 0;
    for (let col = -1; col * bw < 512 + bw; col++) {
      const x = col * bw + off, y = row * bh;
      const v = (r() - 0.5) * 34;
      g.fillStyle = base;
      g.globalAlpha = 0.88 + r() * 0.12;
      g.fillRect(x + 3, y + 3, bw - 6, bh - 6);
      g.globalAlpha = 1;
      g.fillStyle = v > 0 ? `rgba(255,214,170,${v / 160})` : `rgba(40,16,8,${-v / 130})`;
      g.fillRect(x + 3, y + 3, bw - 6, bh - 6);
      for (let i = 0; i < 26; i++) {
        g.fillStyle = `rgba(${60 + r() * 60},${34 + r() * 30},20,${0.10 + r() * 0.16})`;
        g.fillRect(x + 5 + r() * (bw - 12), y + 5 + r() * (bh - 12), 2 + r() * 7, 1 + r() * 4);
      }
      if (r() < 0.42) { // lumut
        g.fillStyle = `rgba(74,110,52,${0.18 + r() * 0.30})`;
        g.beginPath();
        g.ellipse(x + r() * bw, y + bh - 4 - r() * 10, 10 + r() * 30, 4 + r() * 8, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
  }
  for (let i = 0; i < 46; i++) { // garis kotor menurun
    g.fillStyle = `rgba(52,40,26,${0.05 + r() * 0.10})`;
    g.fillRect(r() * 512, r() * 380, 2 + r() * 6, 40 + r() * 110);
  }
});
const groundTex = (kind: "grass" | "dirt" | "sand" | "paving") =>
  ctex("mtGround" + kind, 384, 384, (g, r) => {
    const base = kind === "grass" ? "#4E7A38" : kind === "dirt" ? "#7A5A3A"
      : kind === "sand" ? "#C8A96E" : "#8E7A5E";
    g.fillStyle = base; g.fillRect(0, 0, 384, 384);
    for (let i = 0; i < 520; i++) {
      const dark = r() < 0.5;
      g.fillStyle = dark ? `rgba(30,42,18,${0.10 + r() * 0.20})` : `rgba(238,226,180,${0.06 + r() * 0.14})`;
      g.beginPath();
      g.ellipse(r() * 384, r() * 384, 3 + r() * 22, 2 + r() * 12, r() * 3.14, 0, Math.PI * 2);
      g.fill();
    }
    if (kind === "grass") {
      for (let i = 0; i < 900; i++) {
        g.strokeStyle = `rgba(${40 + r() * 50},${110 + r() * 70},44,${0.35 + r() * 0.4})`;
        g.lineWidth = 1.6;
        const x = r() * 384, y = r() * 384;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 7, y - 5 - r() * 9); g.stroke();
      }
    }
    if (kind === "paving") {
      g.strokeStyle = "rgba(58,44,30,0.65)"; g.lineWidth = 5;
      for (let i = 0; i <= 4; i++) {
        g.beginPath(); g.moveTo(i * 96, 0); g.lineTo(i * 96, 384); g.stroke();
        g.beginPath(); g.moveTo(0, i * 96); g.lineTo(384, i * 96); g.stroke();
      }
    }
  });
const woodTex = (dark = false) => ctex(dark ? "mtWoodDark" : "mtWood", 384, 256, (g, r) => {
  g.fillStyle = dark ? "#5E4026" : "#8A6844"; g.fillRect(0, 0, 384, 256);
  for (let i = 0; i < 90; i++) {
    g.strokeStyle = `rgba(${40 + r() * 40},${26 + r() * 26},14,${0.16 + r() * 0.26})`;
    g.lineWidth = 1 + r() * 3;
    const y = r() * 256;
    g.beginPath(); g.moveTo(0, y);
    g.bezierCurveTo(120, y + (r() - 0.5) * 14, 260, y + (r() - 0.5) * 14, 384, y);
    g.stroke();
  }
  for (let i = 0; i < 12; i++) {
    g.fillStyle = `rgba(46,30,16,${0.25 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 384, r() * 256, 4 + r() * 8, 3 + r() * 5, 0, 0, Math.PI * 2); g.fill();
  }
});
const waterTex = () => ctex("mtWater", 256, 512, (g, r) => {
  const grad = g.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, "#2E6E7E"); grad.addColorStop(0.5, "#3E8A96"); grad.addColorStop(1, "#2A6474");
  g.fillStyle = grad; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 130; i++) {
    g.strokeStyle = `rgba(214,244,246,${0.12 + r() * 0.30})`;
    g.lineWidth = 1.5 + r() * 2.5;
    const x = r() * 256, y = r() * 512, len = 18 + r() * 60;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 12, y + len); g.stroke();
  }
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(20,52,58,${0.10 + r() * 0.16})`;
    g.beginPath(); g.ellipse(r() * 256, r() * 512, 8 + r() * 30, 4 + r() * 12, 0, 0, Math.PI * 2); g.fill();
  }
});
const clothTex = (a: string, b: string) => ctex("mtCloth" + a + b, 256, 256, (g, r) => {
  g.fillStyle = a; g.fillRect(0, 0, 256, 256);
  g.fillStyle = b;
  for (let i = 0; i < 8; i++) if (i % 2 === 0) g.fillRect(0, i * 32, 256, 16);
  for (let i = 0; i < 300; i++) {
    g.fillStyle = `rgba(30,20,10,${0.04 + r() * 0.08})`;
    g.fillRect(r() * 256, r() * 256, 3 + r() * 9, 2 + r() * 5);
  }
});
// Papan teks lebar: canvas 1024x384 supaya huruf tidak gepeng di portrait.
const boardTex = (key: string, lines: string[], bg: string, fg: string, sub?: string) =>
  ctex(key, 1024, 384, (g, r) => {
    g.fillStyle = bg; g.fillRect(0, 0, 1024, 384);
    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgba(30,20,10,${0.04 + r() * 0.09})`;
      g.fillRect(r() * 1024, r() * 384, 4 + r() * 26, 2 + r() * 7);
    }
    g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(22, 22, 980, 340);
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
    const n = lines.length;
    lines.forEach((line, i) => {
      const size = line.length > 12 ? 104 : line.length > 8 ? 132 : sub ? 148 : 168;
      g.font = `800 ${size}px Poppins, sans-serif`;
      g.fillText(line, 512, sub ? 102 + i * 112 : 192 + (i - (n - 1) / 2) * 140);
    });
    if (sub) {
      g.font = "800 52px Poppins, sans-serif";
      g.fillText(sub, 512, 322);
    }
  });
// Peta Sumatra dari poligon kode: pulau memanjang barat laut ke
// tenggara, titik Kampar di pesisir timur tengah. Harus terbaca peta.
const mapTex = () => ctex("mtMapSumatra2", 768, 768, (g, r) => {
  // Laut biru dalam supaya pulau hijau kontras sekilas.
  const sea = g.createLinearGradient(0, 0, 768, 768);
  sea.addColorStop(0, "#6FA8C4"); sea.addColorStop(1, "#4E86A8");
  g.fillStyle = sea; g.fillRect(0, 0, 768, 768);
  // Garis lintang bujur peta.
  g.strokeStyle = "rgba(255,255,255,0.28)"; g.lineWidth = 2;
  for (let i = 1; i < 6; i++) {
    g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 768); g.stroke();
    g.beginPath(); g.moveTo(0, i * 128); g.lineTo(768, i * 128); g.stroke();
  }
  for (let i = 0; i < 70; i++) {
    g.strokeStyle = `rgba(255,255,255,${0.12 + r() * 0.18})`; g.lineWidth = 3;
    const x = r() * 768, y = r() * 768;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 22 + r() * 36, y); g.stroke();
  }
  // Semenanjung Malaya pucat di kanan atas sebagai konteks peta.
  g.beginPath();
  const malaya: Array<[number, number]> = [[520, 0], [768, 0], [768, 150], [660, 205], [575, 150], [535, 70]];
  malaya.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y)));
  g.closePath(); g.fillStyle = "#C9C39A"; g.fill();
  g.strokeStyle = "#7A744E"; g.lineWidth = 5; g.stroke();
  // Sumatra: ujung Aceh kiri atas, pantai timur berlekuk cembung
  // ke Riau Jambi Palembang, ujung Lampung kanan bawah, pantai
  // barat daya lebih lurus mengikuti Bukit Barisan.
  const pts: Array<[number, number]> = [
    [96, 58], [150, 96], [205, 142], [252, 196], [318, 252], [372, 318],
    [428, 386], [492, 456], [552, 528], [610, 602], [652, 668],
    [588, 690], [528, 628], [462, 558], [398, 490], [336, 424],
    [278, 362], [224, 304], [176, 248], [136, 192], [104, 132], [82, 88],
  ];
  g.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y)));
  g.closePath();
  g.fillStyle = "#4E7D3A"; g.fill();
  g.strokeStyle = "#23401E"; g.lineWidth = 9; g.lineJoin = "round"; g.stroke();
  // Dataran rendah timur lebih terang.
  g.beginPath();
  const low: Array<[number, number]> = [
    [205, 142], [252, 196], [318, 252], [372, 318], [428, 386],
    [492, 456], [552, 528], [610, 602], [560, 596], [492, 512],
    [424, 432], [360, 360], [300, 292], [242, 228], [196, 176],
  ];
  low.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y)));
  g.closePath(); g.fillStyle = "#79A854"; g.fill();
  // Bukit Barisan: segitiga gunung berderet di sisi barat daya.
  g.fillStyle = "#6E5636";
  for (let i = 0; i < 9; i++) {
    const x = 150 + i * 52, y = 205 + i * 56;
    g.beginPath();
    g.moveTo(x - 24, y + 18); g.lineTo(x, y - 26); g.lineTo(x + 24, y + 18);
    g.closePath(); g.fill();
  }
  // Pulau pulau kecil barat dan timur.
  g.fillStyle = "#5E8F46"; g.strokeStyle = "#23401E"; g.lineWidth = 5;
  for (const [x, y, w, h, a] of [[118, 318, 26, 74, 0.7], [196, 452, 22, 96, 0.72], [292, 574, 20, 84, 0.72], [668, 560, 58, 44, 0.4], [716, 640, 42, 32, 0.4]] as Array<[number, number, number, number, number]>) {
    g.save(); g.translate(x, y); g.rotate(a);
    g.beginPath(); g.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.restore();
  }
  // Sungai Kampar dari pedalaman Riau ke pantai timur.
  g.strokeStyle = "#BFE6F2"; g.lineWidth = 13; g.lineCap = "round";
  g.beginPath(); g.moveTo(300, 330); g.quadraticCurveTo(380, 300, 470, 322); g.stroke();
  g.strokeStyle = "#2E7EA6"; g.lineWidth = 8;
  g.beginPath(); g.moveTo(300, 330); g.quadraticCurveTo(380, 300, 470, 322); g.stroke();
  // Titik Muara Takus besar dengan cincin putih dan garis penunjuk.
  g.strokeStyle = "#FFFFFF"; g.lineWidth = 6;
  g.beginPath(); g.moveTo(356, 318); g.lineTo(438, 286); g.stroke();
  g.fillStyle = "#D63A2A";
  g.beginPath(); g.arc(342, 322, 27, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#FFFFFF"; g.lineWidth = 8; g.stroke();
  g.fillStyle = "#FFFFFF";
  g.beginPath(); g.arc(342, 322, 9, 0, Math.PI * 2); g.fill();
  // Label besar berhalo, semua utuh di dalam kanvas.
  g.textAlign = "left"; g.textBaseline = "middle";
  g.font = "800 50px Poppins, sans-serif";
  g.strokeStyle = "rgba(255,255,255,0.95)"; g.lineWidth = 11; g.lineJoin = "round";
  g.strokeText("MUARA TAKUS", 446, 272);
  g.fillStyle = "#17301E"; g.fillText("MUARA TAKUS", 446, 272);
  g.font = "800 42px Poppins, sans-serif";
  g.strokeText("KAMPAR, RIAU", 446, 330);
  g.fillText("KAMPAR, RIAU", 446, 330);
  g.font = "800 74px Poppins, sans-serif";
  g.strokeText("SUMATERA", 42, 716);
  g.fillText("SUMATERA", 42, 716);
  // Panah utara dan bingkai peta.
  g.fillStyle = "#17301E";
  g.beginPath(); g.moveTo(706, 238); g.lineTo(688, 292); g.lineTo(724, 292); g.closePath(); g.fill();
  g.font = "800 44px Poppins, sans-serif"; g.textAlign = "center";
  g.strokeText("U", 706, 326); g.fillText("U", 706, 326);
  g.strokeStyle = "#23401E"; g.lineWidth = 10; g.strokeRect(8, 8, 752, 752);
});
const skyTex = (top: string, mid: string, bot: string) =>
  ctex("mtSky" + top + mid + bot, 64, 512, (g) => {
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
const brickMat = (tone: "mid" | "dark" | "pale" = "mid", rx = 2, ry = 2) =>
  cached(`brick${tone}${rx}x${ry}`, () => {
    const tex = brickTex(tone).clone();
    tex.needsUpdate = true; tex.repeat.set(rx, ry);
    return new THREE.MeshStandardMaterial({
      map: tex, bumpMap: tex, bumpScale: 0.7, roughness: 0.96, metalness: 0.0,
    });
  });
const groundMat = (kind: "grass" | "dirt" | "sand" | "paving", rx = 6, ry = 6) =>
  cached(`ground${kind}${rx}x${ry}`, () => {
    const tex = groundTex(kind).clone();
    tex.needsUpdate = true; tex.repeat.set(rx, ry);
    return new THREE.MeshStandardMaterial({
      map: tex, bumpMap: tex, bumpScale: 0.45, roughness: 0.97, metalness: 0.0,
    });
  });
const woodMat = (dark = false, rx = 1, ry = 1) =>
  cached(`wood${dark}${rx}x${ry}`, () => {
    const tex = woodTex(dark).clone();
    tex.needsUpdate = true; tex.repeat.set(rx, ry);
    return new THREE.MeshStandardMaterial({
      map: tex, bumpMap: tex, bumpScale: 0.35, roughness: 0.82, metalness: 0.0,
    });
  });
const leafMat = (seed: number, color = 0x4E7A38) =>
  cached(`leaf${seed}${color}`, () =>
    presetMaterial("foliage", { color, seed, repeat: [2, 2], dirt: 0.22, variation: 0.85 }));
const trunkMat = (seed: number) =>
  cached(`trunk${seed}`, () =>
    presetMaterial("wood", { color: 0x6E4E30, seed, repeat: [1, 3], dirt: 0.5, grimeBottom: true }));
const stoneMat = (seed: number, color = 0x8E8578) =>
  cached(`stone${seed}${color}`, () =>
    presetMaterial("concrete", { color, seed, repeat: [2, 2], dirt: 0.55, roughness: 0.95 }));
const clothMat = (a: string, b: string) =>
  cached(`cloth${a}${b}`, () => new THREE.MeshStandardMaterial({
    map: clothTex(a, b), roughness: 0.94, metalness: 0.0,
  }));
const plainMat = (color: string, rough = 0.9, seed = 5) =>
  cached(`plain${color}${rough}${seed}`, () =>
    presetMaterial("wall", { color: new THREE.Color(color).getHex(), seed, roughness: rough, dirt: 0.32, repeat: [2, 2] }));

// ---------------------------------------------------------------- primitives
function mesh(
  g: THREE.Group, geo: THREE.BufferGeometry,
  mat: THREE.Material | THREE.Material[],
  x = 0, y = 0, z = 0,
): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  g.add(m);
  return m;
}
const box = (g: THREE.Group, w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0, ry = 0) => {
  const m = mesh(g, new THREE.BoxGeometry(w, h, d), mat, x, y, z);
  m.rotation.y = ry; return m;
};
const cyl = (g: THREE.Group, rt: number, rb: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 22) =>
  mesh(g, new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z);
const cone = (g: THREE.Group, r: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 20) =>
  mesh(g, new THREE.ConeGeometry(r, h, seg), mat, x, y, z);
const sph = (g: THREE.Group, r: number, mat: THREE.Material, x = 0, y = 0, z = 0, sy = 1) => {
  const m = mesh(g, new THREE.SphereGeometry(r, 20, 16), mat, x, y, z);
  m.scale.y = sy; return m;
};
const contact = (g: THREE.Group, x: number, z: number, radius: number, opacity = 0.34, y = 0.02) => {
  const s = makeContactShadow(radius, opacity);
  s.position.set(x, y, z);
  g.add(s);
  return s;
};

// ---------------------------------------------------------------- nature
function skyDome(g: THREE.Group, top = "#7FB6D9", mid = "#CFE4DA", bot = "#F2E3BC") {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(70, 24, 16),
    new THREE.MeshBasicMaterial({ map: skyTex(top, mid, bot), side: THREE.BackSide, fog: false }),
  );
  m.position.y = 6;
  g.add(m);
  // Matahari berkabut di langit, bukan bidang polos.
  const sun = new THREE.Mesh(
    new THREE.CircleGeometry(3.4, 28),
    new THREE.MeshBasicMaterial({ color: "#FFF3C4", transparent: true, opacity: 0.9, fog: false }),
  );
  sun.position.set(14, 17, -42);
  g.add(sun);
  const halo = new THREE.Mesh(
    new THREE.CircleGeometry(6.2, 28),
    new THREE.MeshBasicMaterial({ color: "#FFE9A8", transparent: true, opacity: 0.28, fog: false }),
  );
  halo.position.set(14, 17, -42.5);
  g.add(halo);
  return m;
}
function cloudPuffs(g: THREE.Group, seed: number): Updater {
  const r = rng(seed);
  const mat = new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.88, fog: false });
  const clouds: Array<{ grp: THREE.Group; x: number; ph: number }> = [];
  for (const [cx, cy, cz, cs] of [[-5.2, 6.9, -11, 1.25], [0.4, 7.8, -13, 1.45], [5.6, 6.6, -10.5, 1.1], [-1.8, 6.1, -9.5, 0.95], [3.2, 5.7, -9, 0.8]] as Array<[number, number, number, number]>) {
    const grp = new THREE.Group();
    grp.position.set(cx, cy, cz);
    for (let i = 0; i < 5; i++) {
      const m = sph(grp, (0.85 + r() * 0.55) * cs, mat, (i - 2) * 0.95 * cs, (r() - 0.5) * 0.35, (r() - 0.5) * 0.4, 0.52);
      m.castShadow = false; m.receiveShadow = false;
    }
    g.add(grp);
    clouds.push({ grp, x: cx, ph: r() * 6.28 });
  }
  return (t) => {
    for (const c of clouds) c.grp.position.x = c.x + Math.sin(t * 0.11 + c.ph) * 0.9;
  };
}
function distantTreeline(g: THREE.Group, seed: number, zBack = -17) {
  const r = rng(seed);
  for (let i = 0; i < 26; i++) {
    const x = -19 + i * 1.55 + (r() - 0.5) * 0.8;
    const h = 3.4 + r() * 3.4;
    const m = cone(g, 1.15 + r() * 0.9, h, leafMat(40 + (i % 5), i % 3 ? 0x3E6634 : 0x2F572C), x, h / 2 - 0.2, zBack - r() * 4, 12);
    m.castShadow = false;
  }
  for (let i = 0; i < 14; i++) {
    const x = -17 + i * 2.6 + (r() - 0.5);
    sph(g, 1.5 + r() * 1.1, leafMat(50 + (i % 4), 0x466F38), x, 2.4 + r() * 1.4, zBack + 2.2, 0.78).castShadow = false;
  }
}
function rainTree(g: THREE.Group, x: number, z: number, h: number, seed: number, ups?: Updater[]) {
  const r = rng(seed);
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);
  g.add(tree);
  const trunk = cyl(tree, 0.14 * h * 0.32, 0.24 * h * 0.32, h * 0.58, trunkMat(seed % 7), 0, h * 0.29, 0, 12);
  trunk.rotation.z = (r() - 0.5) * 0.09;
  for (let i = 0; i < 4; i++) {
    const br = cyl(tree, 0.05, 0.09, h * 0.34, trunkMat(seed % 7), (r() - 0.5) * 0.9, h * 0.62, (r() - 0.5) * 0.7, 8);
    br.rotation.z = (r() - 0.5) * 1.15;
    br.rotation.x = (r() - 0.5) * 0.7;
  }
  const crown = new THREE.Group();
  crown.position.y = h * 0.78;
  tree.add(crown);
  const blobs = 6;
  for (let i = 0; i < blobs; i++) {
    const a = (i / blobs) * Math.PI * 2 + r();
    const rad = h * (0.16 + r() * 0.10);
    sph(crown, rad, leafMat(seed + i, i % 3 ? 0x4E7A38 : 0x63904A),
      Math.cos(a) * h * 0.17, (r() - 0.5) * h * 0.16, Math.sin(a) * h * 0.15, 0.8);
  }
  sph(crown, h * 0.24, leafMat(seed + 9, 0x557F3E), 0, h * 0.10, 0, 0.82);
  contact(g, x, z, h * 0.34, 0.30);
  if (ups) {
    const ph = r() * 6.28;
    ups.push((t) => {
      crown.rotation.z = Math.sin(t * 0.9 + ph) * 0.022;
      crown.rotation.x = Math.cos(t * 0.7 + ph) * 0.016;
      crown.position.y = h * 0.78 + Math.sin(t * 1.3 + ph) * 0.03;
    });
  }
  return tree;
}
function palmTree(g: THREE.Group, x: number, z: number, h: number, seed: number, ups?: Updater[]) {
  const r = rng(seed);
  const palm = new THREE.Group();
  palm.position.set(x, 0, z);
  g.add(palm);
  const lean = (r() - 0.5) * 0.22;
  let px = 0, py = 0;
  for (let i = 0; i < 5; i++) {
    const segH = h / 5;
    const seg = cyl(palm, 0.10 - i * 0.012, 0.13 - i * 0.012, segH + 0.06, trunkMat(3), px, py + segH / 2, 0, 10);
    seg.rotation.z = lean * (i + 1) * 0.55;
    px += Math.sin(lean) * segH * (i + 1) * 0.5;
    py += segH;
  }
  const crown = new THREE.Group();
  crown.position.set(px, py + 0.08, 0);
  palm.add(crown);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + r() * 0.4;
    const frond = cone(crown, 0.16, h * 0.42, leafMat(seed + i, 0x5C8A3E),
      Math.cos(a) * h * 0.17, 0.10, Math.sin(a) * h * 0.17, 7);
    frond.scale.z = 0.32;
    frond.rotation.z = Math.PI / 2.35;
    frond.rotation.y = -a;
  }
  for (let i = 0; i < 4; i++) sph(crown, 0.13, plainMat("#7A5A2E", 0.8, 8), (r() - 0.5) * 0.4, -0.16, (r() - 0.5) * 0.4);
  contact(g, x, z, h * 0.24, 0.28);
  if (ups) {
    const ph = r() * 6.28;
    ups.push((t) => { crown.rotation.z = Math.sin(t * 1.15 + ph) * 0.045; crown.rotation.x = Math.cos(t * 0.9 + ph) * 0.03; });
  }
  return palm;
}
function bush(g: THREE.Group, x: number, z: number, s: number, seed: number, y = 0) {
  const r = rng(seed);
  for (let i = 0; i < 4; i++) {
    sph(g, s * (0.42 + r() * 0.3), leafMat(seed + i, i % 2 ? 0x527E3A : 0x3F6B32),
      x + (r() - 0.5) * s * 0.9, y + s * 0.34, z + (r() - 0.5) * s * 0.7, 0.72);
  }
  contact(g, x, z, s * 0.75, 0.26, y + 0.02);
}
function grassTufts(g: THREE.Group, count: number, seed: number, cx = 0, cz = 0, ax = 5.5, az = 4.5, y = 0) {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = cx + (r() - 0.5) * 2 * ax, z = cz + (r() - 0.5) * 2 * az;
    const h = 0.15 + r() * 0.22;
    const blade = cone(g, 0.045 + r() * 0.04, h, leafMat(70 + (i % 6), 0x5E9040), x, y + h / 2, z, 6);
    blade.rotation.z = (r() - 0.5) * 0.35;
    blade.castShadow = false;
  }
}
function rock(g: THREE.Group, x: number, z: number, s: number, seed: number, y = 0) {
  const r = rng(seed);
  const m = mesh(g, new THREE.DodecahedronGeometry(s, 0), stoneMat(seed % 9), x, y + s * 0.55, z);
  m.rotation.set(r() * 3, r() * 3, r() * 3);
  m.scale.y = 0.72;
  contact(g, x, z, s * 1.15, 0.3, y + 0.02);
  return m;
}
function fallingLeaves(g: THREE.Group, count: number, seed: number, top = 6.5): Updater {
  const r = rng(seed);
  const leaves: Array<{ m: THREE.Mesh; x: number; z: number; ph: number; sp: number }> = [];
  const geo = new THREE.PlaneGeometry(0.11, 0.08);
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      color: i % 3 ? "#7FA84E" : "#C9A84C", roughness: 0.9, side: THREE.DoubleSide,
    }));
    m.castShadow = false;
    g.add(m);
    leaves.push({ m, x: (r() - 0.5) * 9, z: -2.5 + r() * 4.5, ph: r(), sp: 0.10 + r() * 0.10 });
  }
  return (t) => {
    for (const L of leaves) {
      const u = frac(L.ph + t * L.sp);
      L.m.position.set(
        L.x + Math.sin(t * 1.7 + L.ph * 20) * 0.55,
        top * (1 - u) + 0.15,
        L.z + Math.cos(t * 1.3 + L.ph * 14) * 0.3,
      );
      L.m.rotation.set(t * 2.1 + L.ph * 9, t * 1.6 + L.ph * 7, t * 1.2);
    }
  };
}
function circlingBirds(g: THREE.Group, count: number, seed: number, height = 11, radius = 9): Updater {
  const r = rng(seed);
  const birds: Array<{ grp: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh; ph: number; rad: number; h: number }> = [];
  const mat = plainMat("#4A5A62", 0.85, 12);
  for (let i = 0; i < count; i++) {
    const grp = new THREE.Group();
    const body = sph(grp, 0.09, mat, 0, 0, 0, 0.8);
    body.scale.z = 1.7;
    const wl = box(grp, 0.44, 0.03, 0.16, mat, -0.26, 0.04, 0);
    const wr = box(grp, 0.44, 0.03, 0.16, mat, 0.26, 0.04, 0);
    grp.traverse((o) => { o.castShadow = false; });
    g.add(grp);
    birds.push({ grp, wl, wr, ph: r() * 6.28, rad: radius * (0.75 + r() * 0.5), h: height + (r() - 0.5) * 2.2 });
  }
  return (t) => {
    for (const b of birds) {
      const a = b.ph + t * 0.24;
      b.grp.position.set(Math.cos(a) * b.rad, b.h + Math.sin(t * 0.9 + b.ph) * 0.35, -4 + Math.sin(a) * b.rad * 0.55);
      b.grp.rotation.y = -a;
      const flap = Math.sin(t * 9 + b.ph * 5) * 0.55;
      b.wl.rotation.z = flap; b.wr.rotation.z = -flap;
    }
  };
}
function mistSheets(g: THREE.Group, count: number, seed: number, baseY = 0.8): Updater {
  const r = rng(seed);
  const sheets: Array<{ m: THREE.Mesh; x: number; ph: number; sp: number }> = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(7 + r() * 5, 0.9 + r() * 0.7),
      new THREE.MeshBasicMaterial({
        color: "#EAF2E8", transparent: true, opacity: 0.10 + r() * 0.08, depthWrite: false,
      }),
    );
    m.position.set((r() - 0.5) * 7, baseY + r() * 1.1, -3.5 - r() * 4);
    m.renderOrder = 3;
    g.add(m);
    sheets.push({ m, x: m.position.x, ph: r() * 6.28, sp: 0.14 + r() * 0.18 });
  }
  return (t) => {
    for (const s of sheets) s.m.position.x = s.x + Math.sin(t * s.sp + s.ph) * 1.5;
  };
}
function bannerPole(
  g: THREE.Group, x: number, z: number, h: number,
  stripes: string[], seed: number, ups?: Updater[],
) {
  cyl(g, 0.045, 0.06, h, woodMat(true), x, h / 2, z, 10);
  sph(g, 0.09, plainMat("#C9A84C", 0.5, 6), x, h + 0.08, z);
  const flag = new THREE.Group();
  flag.position.set(x, h - 0.12, z);
  g.add(flag);
  const segH = (h * 0.52) / stripes.length;
  stripes.forEach((c, i) => {
    const m = box(flag, 0.52, segH, 0.03, clothMat(c, c), 0.28, -segH * (i + 0.5), 0);
    m.castShadow = true;
  });
  contact(g, x, z, 0.4, 0.3);
  if (ups) {
    const ph = seed * 1.37;
    ups.push((t) => {
      flag.rotation.y = Math.sin(t * 1.6 + ph) * 0.38;
      flag.rotation.z = Math.sin(t * 2.3 + ph) * 0.07;
      flag.scale.x = 1 + Math.sin(t * 3.1 + ph) * 0.06;
    });
  }
}
function groundBase(
  g: THREE.Group, kind: "grass" | "dirt" | "sand" | "paving" = "grass",
  w = 30, d = 26, cz = -3,
) {
  const m = mesh(g, new THREE.PlaneGeometry(w, d), groundMat(kind, 7, 7), 0, 0, cz);
  m.rotation.x = -Math.PI / 2;
  m.castShadow = false;
  return m;
}
function riverBand(
  g: THREE.Group, x: number, z: number, w: number, d: number, ry = 0, y = 0.03,
): Updater {
  const tex = waterTex().clone();
  tex.needsUpdate = true;
  tex.repeat.set(Math.max(1, w / 3), Math.max(1, d / 3));
  const mat = new THREE.MeshStandardMaterial({
    map: tex, roughness: 0.32, metalness: 0.05,
    emissive: "#1E4A54", emissiveIntensity: 0.25,
  });
  const m = mesh(g, new THREE.PlaneGeometry(w, d), mat, x, y, z);
  m.rotation.x = -Math.PI / 2;
  m.rotation.z = ry;
  m.castShadow = false;
  // Tepi berbusa: garis putih tipis berdenyut di kedua sisi.
  const foamMat = new THREE.MeshBasicMaterial({ color: "#EAF6F2", transparent: true, opacity: 0.5 });
  const foams: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.22, d * 0.96), foamMat);
    f.rotation.x = -Math.PI / 2;
    f.rotation.z = ry;
    const off = new THREE.Vector3(side * (w / 2 - 0.14), 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), -ry);
    f.position.set(x + off.x, y + 0.015, z + off.z);
    g.add(f);
    foams.push(f);
  }
  return (t) => {
    tex.offset.y = -frac(t * 0.055);
    tex.offset.x = Math.sin(t * 0.4) * 0.012;
    foamMat.opacity = 0.36 + Math.sin(t * 2.2) * 0.16;
  };
}

// Kayu hanyut dan daun teratai di air depan, mengisi foreground sungai.
function riverProps(g: THREE.Group, seed: number): Updater {
  const r = rng(seed);
  const items: Array<{ o: THREE.Object3D; y: number; ph: number }> = [];
  for (const [x, z, ry] of [[-1.9, 4.9, 0.5], [2.1, 5.4, -0.4], [-2.6, 3.6, 1.1]] as Array<[number, number, number]>) {
    const log = cyl(g, 0.13, 0.16, 1.7, woodMat(true, 2, 1), x, 0.1, z, 10);
    log.rotation.z = Math.PI / 2; log.rotation.y = ry;
    items.push({ o: log, y: 0.1, ph: r() * 6.28 });
  }
  for (let i = 0; i < 9; i++) {
    const x = (i % 2 ? 1 : -1) * (1.25 + r() * 1.5);
    const z = 3.4 + r() * 2.6;
    const pad = mesh(g, new THREE.CircleGeometry(0.24 + r() * 0.2, 14),
      plainMat(i % 3 ? "#4E7D3A" : "#63904A", 0.8, 7), x, 0.085, z);
    pad.rotation.x = -Math.PI / 2;
    pad.castShadow = false;
    items.push({ o: pad, y: 0.085, ph: r() * 6.28 });
    if (i % 3 === 0) sph(g, 0.09, plainMat("#E88BB0", 0.6, 8), x, 0.17, z, 0.8);
  }
  return (t) => {
    for (const it of items) it.o.position.y = it.y + Math.sin(t * 1.7 + it.ph) * 0.03;
  };
}

// ---------------------------------------------------------------- stupa
// Stupa Mahligai: alas persegi bertingkat, badan silindrik bata,
// cincin kelopak teratai, kubah dan puncak kecil. Skala bebas,
// h total kira-kira 7.6 unit sebelum diskala pemanggil.
function mahligaiStupa(g: THREE.Group, x: number, z: number, s = 1, seed = 31): THREE.Group {
  const st = new THREE.Group();
  st.position.set(x, 0, z);
  st.scale.setScalar(s);
  g.add(st);
  const r = rng(seed);
  // Alas bertingkat.
  box(st, 5.6, 0.55, 5.6, brickMat("dark", 3, 1), 0, 0.28, 0);
  box(st, 4.8, 0.55, 4.8, brickMat("mid", 3, 1), 0, 0.82, 0);
  box(st, 4.0, 0.5, 4.0, brickMat("mid", 2, 1), 0, 1.34, 0);
  // Tangga depan.
  for (let i = 0; i < 4; i++) {
    box(st, 1.5 - i * 0.14, 0.30, 0.52, brickMat("pale", 1, 1), 0, 0.16 + i * 0.34, 2.95 - i * 0.42);
  }
  // Badan silindrik.
  cyl(st, 1.62, 1.86, 2.5, brickMat("mid", 5, 2), 0, 2.84, 0, 36);
  // Pita bata menonjol di badan.
  for (const [ry, rr] of [[1.95, 1.94], [2.85, 1.82], [3.72, 1.72]] as Array<[number, number]>) {
    const band = mesh(st, new THREE.TorusGeometry(rr, 0.10, 10, 40), brickMat("dark", 6, 1), 0, ry, 0);
    band.rotation.x = Math.PI / 2;
  }
  // Cincin kelopak teratai: kelopak pipih mengelilingi bahu stupa.
  const petals = 18;
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    const petal = cone(st, 0.30, 1.05, brickMat(i % 2 ? "pale" : "mid", 1, 1),
      Math.cos(a) * 1.58, 4.42, Math.sin(a) * 1.58, 8);
    petal.scale.z = 0.42;
    petal.rotation.y = -a + Math.PI / 2;
    petal.rotation.x = Math.sin(a) * 0.30;
    petal.rotation.z = -Math.cos(a) * 0.30;
  }
  // Kubah dan puncak.
  cyl(st, 1.34, 1.56, 0.55, brickMat("mid", 4, 1), 0, 4.72, 0, 32);
  const dome = sph(st, 1.34, brickMat("pale", 4, 2), 0, 5.28, 0, 0.92);
  dome.scale.x = 1; dome.scale.z = 1;
  cyl(st, 0.42, 0.62, 0.5, brickMat("dark", 2, 1), 0, 6.42, 0, 20);
  cone(st, 0.40, 1.05, brickMat("mid", 2, 1), 0, 7.16, 0, 20);
  sph(st, 0.16, plainMat("#C9A84C", 0.45, 6), 0, 7.78, 0);
  // Relung kecil di empat sisi badan.
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const niche = box(st, 0.52, 0.85, 0.16, brickMat("dark", 1, 1),
      Math.cos(a) * 1.78, 2.9, Math.sin(a) * 1.78);
    niche.rotation.y = -a + Math.PI / 2;
    const inner = box(st, 0.34, 0.62, 0.10, plainMat("#3A2A1E", 0.95, 9),
      Math.cos(a) * 1.86, 2.88, Math.sin(a) * 1.86);
    inner.rotation.y = -a + Math.PI / 2;
  }
  // Lumut dan semak di kaki alas, bata lepas berserakan.
  for (let i = 0; i < 7; i++) {
    const a = r() * Math.PI * 2;
    bush(st, Math.cos(a) * 2.75, Math.sin(a) * 2.75, 0.55 + r() * 0.4, seed + i, 0.02);
  }
  for (let i = 0; i < 9; i++) {
    const bx = (r() - 0.5) * 6.4, bz = 2.4 + r() * 1.8;
    const b = box(st, 0.52, 0.24, 0.34, brickMat(i % 2 ? "dark" : "pale", 1, 1), bx, 0.13, bz, r() * 3);
    b.rotation.z = (r() - 0.5) * 0.24;
  }
  contact(g, x, z, 3.4 * s, 0.36);
  return st;
}
// Stupa kecil pendamping kompleks (Bungsu dan kawan-kawan).
function smallStupa(g: THREE.Group, x: number, z: number, s = 1, seed = 41) {
  const st = new THREE.Group();
  st.position.set(x, 0, z);
  st.scale.setScalar(s);
  g.add(st);
  box(st, 2.5, 0.5, 2.5, brickMat("dark", 2, 1), 0, 0.25, 0);
  box(st, 2.0, 0.45, 2.0, brickMat("mid", 2, 1), 0, 0.72, 0);
  cyl(st, 0.82, 0.98, 1.25, brickMat("mid", 3, 1), 0, 1.56, 0, 28);
  const petals = 12;
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    const petal = cone(st, 0.19, 0.66, brickMat("pale", 1, 1),
      Math.cos(a) * 0.84, 2.42, Math.sin(a) * 0.84, 7);
    petal.scale.z = 0.42;
    petal.rotation.y = -a + Math.PI / 2;
    petal.rotation.x = Math.sin(a) * 0.3;
    petal.rotation.z = -Math.cos(a) * 0.3;
  }
  sph(st, 0.74, brickMat("pale", 3, 1), 0, 2.86, 0, 0.92);
  cone(st, 0.26, 0.72, brickMat("mid", 1, 1), 0, 3.72, 0, 16);
  bush(st, 1.25, 0.9, 0.5, seed, 0.02);
  contact(g, x, z, 1.7 * s, 0.32);
  return st;
}
// Siluet stupa jauh gaya Thailand/Myanmar buat pembanding sekilas.
function distantStupa(g: THREE.Group, x: number, z: number, s: number, tint: string) {
  const st = new THREE.Group();
  st.position.set(x, 0, z);
  st.scale.setScalar(s);
  g.add(st);
  const mat = plainMat(tint, 0.92, 14);
  const accent = plainMat("#7E5226", 0.85, 10);
  box(st, 2.6, 0.6, 2.6, accent, 0, 0.3, 0);
  box(st, 2.15, 0.42, 2.15, mat, 0, 0.8, 0);
  cyl(st, 0.95, 1.25, 1.5, mat, 0, 1.72, 0, 24);
  const ring = mesh(st, new THREE.TorusGeometry(1.02, 0.1, 8, 28), accent, 0, 2.42, 0);
  ring.rotation.x = Math.PI / 2;
  sph(st, 1.02, mat, 0, 2.72, 0, 1.05);
  cyl(st, 0.30, 0.48, 0.55, accent, 0, 3.8, 0, 16);
  cone(st, 0.30, 1.45, mat, 0, 4.78, 0, 16);
  sph(st, 0.14, plainMat("#E8B84B", 0.4, 8), 0, 5.58, 0);
  st.traverse((o) => { o.castShadow = false; });
  return st;
}
function brickWallRun(g: THREE.Group, x: number, z: number, len: number, ry: number, h = 1.15) {
  const wall = new THREE.Group();
  wall.position.set(x, 0, z);
  wall.rotation.y = ry;
  g.add(wall);
  box(wall, len, h, 0.42, brickMat("dark", Math.max(2, Math.round(len / 1.6)), 1), 0, h / 2, 0);
  box(wall, len, 0.18, 0.56, brickMat("pale", Math.max(2, Math.round(len / 1.6)), 1), 0, h + 0.09, 0);
  const posts = Math.max(2, Math.round(len / 2.2));
  for (let i = 0; i <= posts; i++) {
    box(wall, 0.5, h + 0.42, 0.58, brickMat("mid", 1, 1), -len / 2 + (i / posts) * len, (h + 0.42) / 2, 0);
    cone(wall, 0.42, 0.4, brickMat("dark", 1, 1), -len / 2 + (i / posts) * len, h + 0.62, 0, 4)
      .rotation.y = Math.PI / 4;
  }
  return wall;
}
function brickGate(g: THREE.Group, x: number, z: number, ry = 0, s = 1) {
  const gate = new THREE.Group();
  gate.position.set(x, 0, z);
  gate.rotation.y = ry;
  gate.scale.setScalar(s);
  g.add(gate);
  for (const side of [-1, 1]) {
    box(gate, 0.85, 3.1, 0.9, brickMat("mid", 1, 2), side * 1.25, 1.55, 0);
    box(gate, 1.05, 0.4, 1.05, brickMat("dark", 1, 1), side * 1.25, 3.3, 0);
    cone(gate, 0.72, 0.95, brickMat("pale", 1, 1), side * 1.25, 3.95, 0, 4).rotation.y = Math.PI / 4;
  }
  box(gate, 3.6, 0.5, 0.95, brickMat("dark", 2, 1), 0, 3.05, 0);
  contact(g, x, z, 2.0 * s, 0.32);
  return gate;
}
// Papan tahun abad: tiang kayu, papan lebar teks besar, bendera kecil.
function yearBoard(
  g: THREE.Group, x: number, z: number, lines: string[], sub: string,
  bg: string, fg: string, ry = 0, s = 1, ups?: Updater[],
) {
  const bd = new THREE.Group();
  bd.position.set(x, 0, z);
  bd.rotation.y = ry;
  bd.scale.setScalar(s);
  g.add(bd);
  cyl(bd, 0.07, 0.09, 4.65, woodMat(true), -0.75, 2.32, 0, 10);
  cyl(bd, 0.07, 0.09, 4.65, woodMat(true), 0.75, 2.32, 0, 10);
  const tex = boardTex("mtBoard" + lines.join("_") + sub, lines, bg, fg, sub);
  const board = mesh(bd, new THREE.BoxGeometry(2.05, 1.05, 0.12),
    [woodMat(true), woodMat(true), woodMat(true), woodMat(true),
     new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }), woodMat(true)],
    0, 4.08, 0);
  board.castShadow = true;
  box(bd, 2.25, 0.14, 0.3, woodMat(true), 0, 4.68, 0);
  contact(g, x, z, 1.5 * s, 0.3);
  if (ups) {
    const ph = x * 1.3 + z;
    ups.push((t) => { bd.rotation.z = Math.sin(t * 1.1 + ph) * 0.012; });
  }
  return bd;
}
function mapBoard(g: THREE.Group, x: number, z: number, ry = 0, s = 1) {
  const bd = new THREE.Group();
  bd.position.set(x, 0, z);
  bd.rotation.y = ry;
  bd.scale.setScalar(s);
  g.add(bd);
  // Tiang di belakang papan supaya tidak menutup teks peta.
  cyl(bd, 0.07, 0.09, 4.3, woodMat(true), -0.82, 2.15, -0.24, 10);
  cyl(bd, 0.07, 0.09, 4.3, woodMat(true), 0.82, 2.15, -0.24, 10);
  box(bd, 1.8, 0.12, 0.1, woodMat(true), 0, 2.72, -0.2);
  const tex = mapTex();
  mesh(bd, new THREE.BoxGeometry(1.9, 1.9, 0.12),
    [woodMat(true), woodMat(true), woodMat(true), woodMat(true),
     new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }), woodMat(true)],
    0, 3.55, 0);
  box(bd, 2.1, 0.14, 0.3, woodMat(true), 0, 4.58, 0);
  contact(g, x, z, 1.4 * s, 0.3);
  return bd;
}
// Perahu sungai Kampar: lambung kayu melengkung, atap anyaman,
// tiang bendera. Origin di garis air, haluan ke +x.
function boatGroup(s = 1, seed = 71): { grp: THREE.Group; update: Updater } {
  const grp = new THREE.Group();
  grp.scale.setScalar(s);
  const r = rng(seed);
  const hullMat = woodMat(true, 3, 1);
  // Lambung setengah silinder sumbu memanjang x, lengkung ke bawah.
  const hull = mesh(grp, new THREE.CylinderGeometry(0.92, 0.92, 4.5, 18, 1, false, Math.PI, Math.PI), hullMat, 0, 0.58, 0);
  hull.rotation.z = Math.PI / 2;
  hull.scale.set(0.72, 1, 0.78);
  // Papan lambung berlapis di sisi depan dan belakang.
  for (const side of [-1, 1]) {
    for (const [py, pz, len] of [[0.62, 0.66, 4.45], [0.42, 0.70, 4.3], [0.22, 0.62, 3.95]] as Array<[number, number, number]>) {
      box(grp, len, 0.13, 0.07, woodMat(false, 3, 1), 0, py, side * pz);
    }
    const rail = box(grp, 4.55, 0.15, 0.13, woodMat(true), 0, 0.80, side * 0.68);
    rail.rotation.z = 0.0;
    // Haluan dan buritan naik melengkung.
    const bow = cone(grp, 0.34, 1.25, hullMat, side * 2.42, 0.92, 0, 10);
    bow.rotation.z = side * -1.05;
    bow.scale.z = 0.6;
    box(grp, 0.12, 0.55, 0.5, woodMat(false), side * 2.28, 0.95, 0);
  }
  box(grp, 4.35, 0.16, 1.3, woodMat(false, 3, 1), 0, 0.60, 0);
  // Atap anyaman, tiang di sudut jauh dari wajah penumpang.
  for (const px of [-1.48, 1.48]) for (const pz of [-0.58, 0.58]) {
    cyl(grp, 0.045, 0.045, 2.3, woodMat(true), px, 1.78, pz, 8);
  }
  const roof = box(grp, 3.3, 0.12, 1.72, clothMat("#B98A4E", "#8A6234"), 0, 2.98, 0);
  roof.rotation.z = 0.03;
  const roof2 = box(grp, 3.3, 0.10, 1.0, clothMat("#A67C42", "#7E5A2C"), 0, 3.14, 0);
  roof2.rotation.x = 0.0;
  for (let i = 0; i < 7; i++) {
    box(grp, 0.09, 0.06, 1.78, woodMat(true), -1.5 + i * 0.5, 3.06, 0);
  }
  // Muatan di buritan dan haluan, tidak di tengah penumpang.
  for (let i = 0; i < 3; i++) {
    sph(grp, 0.27, clothMat("#C8B088", "#A8905E"), -2.0 + i * 0.34, 0.84, (r() - 0.5) * 0.55, 0.82);
  }
  for (let i = 0; i < 3; i++) {
    cyl(grp, 0.16, 0.23, 0.5, plainMat("#8A4E34", 0.85, 7), 1.72 + i * 0.4, 0.92, (r() - 0.5) * 0.45, 14);
  }
  // Tiang bendera di haluan belakang, jauh dari wajah.
  cyl(grp, 0.04, 0.05, 2.2, woodMat(true), 2.12, 1.75, -0.38, 8);
  const flag = box(grp, 0.72, 0.4, 0.03, clothMat("#E07B2A", "#C45E18"), 2.5, 2.66, -0.38);
  // Busa dan riak elips di garis air, berdenyut mengikuti perahu.
  const foamMat = new THREE.MeshBasicMaterial({ color: "#EAF6F2", transparent: true, opacity: 0.42, depthWrite: false });
  const ripples: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 6, 40), foamMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.045 + i * 0.012;
    ring.scale.set(2.45 + i * 0.42, 0.92 + i * 0.24, 1);
    ring.castShadow = false; ring.receiveShadow = false;
    grp.add(ring);
    ripples.push(ring);
  }
  const wake = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.15),
    new THREE.MeshBasicMaterial({ color: "#DFF2EE", transparent: true, opacity: 0.28, depthWrite: false }));
  wake.rotation.x = -Math.PI / 2;
  wake.position.set(-3.4, 0.04, 0);
  grp.add(wake);
  const update: Updater = (t) => {
    grp.position.y = Math.sin(t * 1.5 + seed) * 0.055;
    grp.rotation.z = Math.sin(t * 1.15 + seed) * 0.022;
    grp.rotation.x = Math.cos(t * 0.95 + seed) * 0.016;
    flag.rotation.y = Math.sin(t * 3.2 + seed) * 0.4;
    flag.scale.x = 1 + Math.sin(t * 4.4 + seed) * 0.08;
    foamMat.opacity = 0.3 + Math.sin(t * 2.6 + seed) * 0.14;
    ripples.forEach((ring, i) => {
      const k = 1 + Math.sin(t * 1.9 + seed + i * 1.1) * 0.045;
      ring.scale.set((2.45 + i * 0.42) * k, (0.92 + i * 0.24) * k, 1);
    });
  };
  return { grp, update };
}
export const makePropMapBoard = (): Asset3D => {
  const g = new THREE.Group();
  mapBoard(g, 0, 0, 0, 1);
  return asset(g, 2.1, 4.7, 0.4, fallingLeaves(g, 6, 99, 4.6));
};
export const makePropPerahu = (): Asset3D => {
  const { grp, update } = boatGroup(1, 73);
  return asset(grp, 5.4, 3.0, 1.6, update);
};
export const makePropTumpukanBata = (): Asset3D => {
  const g = new THREE.Group();
  const r = rng(97);
  for (let layer = 0; layer < 4; layer++) {
    const n = 5 - layer;
    for (let i = 0; i < n; i++) {
      const b = box(g, 0.62, 0.26, 0.40, brickMat(i % 2 ? "dark" : "mid", 1, 1),
        (i - (n - 1) / 2) * 0.66 + (r() - 0.5) * 0.08, 0.14 + layer * 0.28, (r() - 0.5) * 0.3, (r() - 0.5) * 0.35);
      b.rotation.z = (r() - 0.5) * 0.08;
    }
  }
  bush(g, 0.9, 0.5, 0.5, 98);
  contact(g, 0, 0, 1.5, 0.32);
  return asset(g, 3.2, 1.3, 1.2, fallingLeaves(g, 7, 99, 3.2));
};
export const makePropTripod = (): Asset3D => {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = cyl(g, 0.035, 0.045, 1.7, woodMat(true), Math.cos(a) * 0.34, 0.82, Math.sin(a) * 0.34, 8);
    leg.rotation.z = Math.cos(a) * 0.42;
    leg.rotation.x = -Math.sin(a) * 0.42;
  }
  box(g, 0.62, 0.34, 0.5, woodMat(false), 0, 1.78, 0);
  const scope = cyl(g, 0.09, 0.11, 0.85, plainMat("#8A6E34", 0.4, 6), 0, 2.06, 0, 14);
  scope.rotation.z = Math.PI / 2 - 0.22;
  sph(g, 0.10, plainMat("#3E5A6E", 0.25, 6), 0.42, 2.15, 0);
  contact(g, 0, 0, 0.8, 0.3);
  const glint = sph(g, 0.05, new THREE.MeshBasicMaterial({ color: "#FFF6C8" }), 0.48, 2.22, 0.06);
  glint.castShadow = false;
  return asset(g, 1.4, 2.3, 1.2, (t) => {
    const k = 0.6 + Math.max(0, Math.sin(t * 2.6)) * 0.9;
    glint.scale.setScalar(k);
  });
};

// ---------------------------------------------------------------- envs
// S01/S14 loop: stupa Mahligai besar di tepi sungai, frame 1 hook.
// Gerak: air mengalir, daun jatuh, burung, umbul berkibar, kabut.
export const makeEnvStupaTepiSungai = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  skyDome(g);
  distantTreeline(g, 101);
  groundBase(g, "grass");
  // Teras bata tempat stupa dan karakter berdiri.
  box(g, 9.5, 0.34, 7.5, groundMat("paving", 5, 4), 0, 0.17, -0.6);
  box(g, 10.1, 0.20, 8.1, brickMat("dark", 5, 1), 0, 0.10, -0.6);
  mahligaiStupa(g, -0.4, -3.1, 1.06, 31);
  smallStupa(g, 3.15, -2.2, 0.72, 42);
  // Sungai di sisi kanan depan, karakter tetap di darat.
  ups.push(riverBand(g, 4.9, 2.6, 4.6, 13, 0.34, 0.05));
  box(g, 3.4, 0.3, 10, groundMat("sand", 3, 6), 2.9, 0.12, 2.4).rotation.y = 0.34;
  rainTree(g, -3.9, -1.6, 6.4, 111, ups);
  rainTree(g, 4.1, -4.6, 7.2, 112, ups);
  palmTree(g, -4.4, 1.8, 5.6, 113, ups);
  palmTree(g, 3.8, 0.4, 4.8, 114, ups);
  bush(g, -2.9, 2.6, 1.0, 115);
  bush(g, 2.2, 3.4, 0.85, 116);
  grassTufts(g, 46, 117, 0, 1.8, 5.2, 3.4, 0.34);
  rock(g, -3.3, 3.6, 0.42, 118, 0.3);
  rock(g, 1.9, -0.6, 0.34, 119, 0.34);
  bannerPole(g, -3.2, -0.6, 3.9, ["#E07B2A", "#F2C14E", "#E07B2A"], 121, ups);
  bannerPole(g, 3.2, -0.6, 3.9, ["#C93A2A", "#F2C14E", "#C93A2A"], 122, ups);
  ups.push(fallingLeaves(g, 22, 123, 7.5));
  ups.push(circlingBirds(g, 5, 124, 9.2, 7.5));
  ups.push(mistSheets(g, 4, 125, 1.0));
  return asset(g, 13, 9.5, 14, combine(ups));
};
// S02 debat ahli: dua papan abad berhadapan, tali galian, peti alat.
export const makeEnvDebatAhli = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  skyDome(g, "#8FC0DC", "#D8E8DC", "#F4E6BE");
  distantTreeline(g, 131);
  groundBase(g, "grass");
  box(g, 10, 0.3, 7.6, groundMat("dirt", 6, 5), 0, 0.15, -0.4);
  mahligaiStupa(g, 0.2, -4.4, 0.92, 32);
  yearBoard(g, -1.08, -0.7, ["ABAD", "KE-7"], "KARBON 2022", "#3E5A3A", "#F6EBC8", 0.08, 1, ups);
  yearBoard(g, 1.08, -0.7, ["ABAD", "KE-11"], "AHLI LAIN", "#7E3B26", "#F6EBC8", -0.08, 1, ups);
  // Tali galian dan patok oranye.
  const ropeMat = plainMat("#E07B2A", 0.8, 8);
  for (const [x, z] of [[-3.4, 0.9], [3.4, 0.9]] as Array<[number, number]>) {
    cyl(g, 0.04, 0.05, 0.85, woodMat(true), x, 0.72, z, 8);
    sph(g, 0.09, ropeMat, x, 1.18, z);
  }
  for (const z of [0.9]) {
    const rope = cyl(g, 0.028, 0.028, 6.8, ropeMat, 0, 1.14, z, 8);
    rope.rotation.z = Math.PI / 2;
  }
  // Peti alat, bata contoh, ember.
  box(g, 1.15, 0.62, 0.72, woodMat(false), -3.1, 0.62, 2.7, 0.3);
  box(g, 1.2, 0.14, 0.78, woodMat(true), -3.1, 0.99, 2.7, 0.3);
  box(g, 0.95, 0.55, 0.66, woodMat(true), 3.2, 0.58, 2.8, -0.25);
  cyl(g, 0.30, 0.24, 0.55, plainMat("#5E7A8A", 0.5, 6), 2.35, 0.58, 3.3, 16);
  const pile = makePropTumpukanBata();
  pile.g.position.set(-2.7, 0.3, 2.1); pile.g.scale.setScalar(0.65);
  g.add(pile.g); ups.push(pile.update);
  rainTree(g, -4.5, -2.4, 6.8, 132, ups);
  rainTree(g, 4.6, -2.8, 6.2, 133, ups);
  palmTree(g, -4.7, 1.2, 5.2, 134, ups);
  bush(g, 4.2, 1.6, 1.0, 135);
  grassTufts(g, 40, 136, 0, 2.4, 5.4, 2.6, 0.3);
  ups.push(fallingLeaves(g, 18, 137, 7));
  ups.push(circlingBirds(g, 4, 138, 9, 7));
  ups.push(mistSheets(g, 3, 139, 0.9));
  return asset(g, 13, 9, 13, combine(ups));
};
// S03 kompleks: tembok keliling, gerbang, stupa utama dan pendamping,
// papan peta Sumatra di sisi kiri.
export const makeEnvKompleks = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  skyDome(g);
  distantTreeline(g, 141);
  groundBase(g, "grass");
  box(g, 11, 0.32, 8.4, groundMat("paving", 6, 5), 0, 0.16, -0.8);
  mahligaiStupa(g, 0.7, -3.6, 0.98, 33);
  smallStupa(g, -2.9, -2.4, 0.78, 43);
  smallStupa(g, 3.6, -1.9, 0.62, 44);
  brickWallRun(g, -3.4, 1.15, 4.6, 0.06);
  brickWallRun(g, 3.7, 1.15, 4.2, -0.06);
  brickGate(g, 0.15, 1.25, 0, 0.92);
  rainTree(g, -4.8, -3.4, 7.4, 142, ups);
  rainTree(g, 4.9, -3.8, 6.6, 143, ups);
  palmTree(g, 4.6, 1.9, 5.4, 144, ups);
  bush(g, -1.8, 3.2, 0.9, 145);
  bush(g, 2.6, 3.5, 0.8, 146);
  grassTufts(g, 42, 147, 0, 2.8, 5.6, 2.4, 0.32);
  bannerPole(g, -3.1, -0.7, 4.1, ["#E07B2A", "#F2C14E"], 148, ups);
  bannerPole(g, 3.1, -0.7, 4.1, ["#C93A2A", "#F2C14E"], 149, ups);
  ups.push(fallingLeaves(g, 20, 150, 7.5));
  ups.push(circlingBirds(g, 5, 151, 9.4, 8));
  ups.push(mistSheets(g, 3, 152, 1.1));
  return asset(g, 13, 9.5, 13, combine(ups));
};
// S04 stupa 14 meter: stupa menjulang, tiang pengukur bertanda,
// siluet stupa Thailand dan Myanmar jauh di belakang.
export const makeEnvStupa14 = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  skyDome(g, "#6FA8CC", "#C8E2E2", "#F2E0B4");
  distantTreeline(g, 161, -19);
  groundBase(g, "grass");
  box(g, 10, 0.32, 8, groundMat("paving", 6, 5), 0, 0.16, -0.6);
  mahligaiStupa(g, -0.5, -2.9, 1.22, 34);
  distantStupa(g, -2.72, -6.6, 1.12, "#C8A15E");
  distantStupa(g, 2.62, -7.0, 1.0, "#B98A52");
  distantStupa(g, 4.9, -8.2, 0.72, "#C8A15E");
  // Tiang pengukur 14 meter dengan tanda tiap 2 meter.
  const ruler = new THREE.Group();
  ruler.position.set(1.58, 0.32, 0.6);
  g.add(ruler);
  cyl(ruler, 0.06, 0.08, 8.6, woodMat(true), 0, 4.3, 0, 10);
  // Pita merah putih dan tanda tengah: terbaca tiang pengukur.
  for (let i = 0; i <= 7; i++) {
    const y = 0.5 + i * 1.13;
    cyl(ruler, 0.1, 0.1, 0.34, plainMat(i % 2 ? "#D63A2A" : "#F6EBC8", 0.7, 8), 0, y, 0, 12);
    box(ruler, i % 2 ? 0.4 : 0.58, 0.08, 0.08,
      plainMat("#3A2E1E", 0.7, 8), 0, y + 0.24, 0);
  }
  const flagTop = box(ruler, 0.85, 0.4, 0.03, clothMat("#D63A2A", "#A82A1E"), -0.48, 8.42, 0);
  ups.push((t) => { flagTop.rotation.y = Math.sin(t * 3.4) * 0.42; });
  contact(g, 1.58, 0.6, 0.5, 0.3, 0.34);
  rainTree(g, -4.4, -1.2, 6.2, 162, ups);
  palmTree(g, 4.7, 1.4, 5.8, 163, ups);
  palmTree(g, -4.8, 2.2, 5.0, 164, ups);
  bush(g, -3.1, 3.1, 1.0, 165);
  bush(g, 3.9, 3.4, 0.85, 166);
  grassTufts(g, 44, 167, 0, 2.6, 5.4, 2.8, 0.32);
  rock(g, -2.4, 3.8, 0.4, 168, 0.3);
  bannerPole(g, -3.25, -0.5, 4.0, ["#E07B2A", "#F2C14E", "#E07B2A"], 169, ups);
  ups.push(fallingLeaves(g, 22, 170, 8.5));
  ups.push(circlingBirds(g, 6, 171, 10.4, 8));
  ups.push(mistSheets(g, 4, 172, 1.2));
  return asset(g, 13, 11, 14, combine(ups));
};
// S05/S06 perahu di Kampar: sungai lebar, tebing hutan dua sisi,
// stupa jauh di tepi. Perahu terpisah sebagai extra dari komposisi.
export const makeEnvPerahuKampar = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  skyDome(g, "#7FB6D9", "#D4E8DC", "#F2E3BC");
  distantTreeline(g, 181, -18);
  groundBase(g, "grass", 34, 30, -4);
  ups.push(riverBand(g, 0, 1.6, 7.6, 22, 0.05, 0.06));
  // Tebing pasir dan tanah di dua sisi sungai.
  box(g, 4.6, 0.55, 20, groundMat("sand", 3, 8), -5.6, 0.28, 0.6).rotation.y = 0.05;
  box(g, 4.6, 0.55, 20, groundMat("sand", 3, 8), 5.7, 0.28, 0.4).rotation.y = 0.05;
  box(g, 5.2, 0.9, 20, groundMat("grass", 4, 8), -8.6, 0.45, -0.6);
  box(g, 5.2, 0.9, 20, groundMat("grass", 4, 8), 8.7, 0.45, -0.8);
  mahligaiStupa(g, -2.85, -7.4, 0.88, 35);
  smallStupa(g, 3.1, -6.4, 0.72, 46);
  ups.push(cloudPuffs(g, 180));
  ups.push(riverProps(g, 188));
  rainTree(g, -3.5, -4.4, 10.6, 182, ups);
  rainTree(g, 3.7, -4.8, 11.0, 183, ups);
  rainTree(g, -4.4, -1.2, 8.6, 189, ups);
  rainTree(g, 4.6, -1.6, 8.8, 190, ups);
  bannerPole(g, -3.9, 0.8, 4.6, ["#E07B2A", "#F2C14E", "#C93A2A"], 197, ups);
  bannerPole(g, 4.1, 0.6, 4.6, ["#C93A2A", "#F2C14E", "#E07B2A"], 198, ups);
  rainTree(g, -6.1, 2.8, 5.8, 184, ups);
  rainTree(g, 6.2, 2.2, 6.0, 185, ups);
  palmTree(g, -4.9, 4.6, 5.4, 186, ups);
  palmTree(g, 5.0, 5.0, 5.0, 187, ups);
  bush(g, -4.3, 0.6, 1.1, 188, 0.5);
  bush(g, 4.4, -0.8, 1.0, 189, 0.5);
  grassTufts(g, 36, 190, -5.6, 2.4, 1.8, 4.5, 0.56);
  grassTufts(g, 36, 191, 5.7, 2.2, 1.8, 4.5, 0.56);
  rock(g, -3.9, 3.4, 0.5, 192, 0.1);
  rock(g, 4.0, 4.2, 0.42, 193, 0.1);
  // Tonggak dermaga kayu di tepi.
  for (let i = 0; i < 4; i++) {
    cyl(g, 0.09, 0.11, 1.5, woodMat(true), -3.55, 0.55, -0.6 + i * 1.15, 10);
  }
  box(g, 1.5, 0.14, 4.4, woodMat(false, 1, 3), -3.7, 1.28, 1.1);
  ups.push(fallingLeaves(g, 20, 194, 7.5));
  ups.push(circlingBirds(g, 5, 195, 9.4, 8.5));
  ups.push(mistSheets(g, 5, 196, 0.7));
  return asset(g, 16, 10, 22, combine(ups));
};
// S07 sungai Sriwijaya: armada perahu kecil jauh, umbul, stupa tepi.
export const makeEnvSungaiSriwijaya = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  skyDome(g, "#86BCD6", "#DCEAD8", "#F6E4B0");
  distantTreeline(g, 201, -18);
  groundBase(g, "grass", 34, 30, -4);
  ups.push(riverBand(g, 0.6, 1.2, 8.4, 22, -0.06, 0.06));
  box(g, 5.0, 0.6, 20, groundMat("sand", 3, 8), -5.9, 0.3, 0.2);
  box(g, 5.0, 0.6, 20, groundMat("grass", 4, 8), 6.4, 0.3, -0.4);
  mahligaiStupa(g, 2.95, -7.2, 0.92, 36);
  smallStupa(g, -3.05, -6.2, 0.8, 45);
  ups.push(cloudPuffs(g, 200));
  ups.push(riverProps(g, 218));
  const far1 = boatGroup(0.72, 202);
  far1.grp.position.set(-2.5, 0.10, -5.4); far1.grp.rotation.y = 0.5;
  g.add(far1.grp); ups.push(far1.update);
  const far2 = boatGroup(0.58, 203);
  far2.grp.position.set(2.9, 0.10, -7.2); far2.grp.rotation.y = -0.4;
  g.add(far2.grp); ups.push(far2.update);
  rainTree(g, -3.6, -4.2, 10.8, 204, ups);
  rainTree(g, 3.9, -4.6, 10.4, 205, ups);
  rainTree(g, -4.6, -1.0, 8.4, 219, ups);
  rainTree(g, 4.9, -1.4, 8.6, 220, ups);
  palmTree(g, -5.1, 3.4, 5.6, 206, ups);
  palmTree(g, 5.5, 3.8, 5.2, 207, ups);
  bannerPole(g, -4.35, 1.6, 4.3, ["#E07B2A", "#F2C14E", "#C93A2A"], 208, ups);
  bannerPole(g, 4.85, 1.4, 4.3, ["#C93A2A", "#F2C14E", "#E07B2A"], 209, ups);
  bush(g, -4.5, -0.4, 1.05, 210, 0.55);
  bush(g, 5.0, -0.2, 0.95, 211, 0.55);
  grassTufts(g, 34, 212, -5.9, 2.6, 1.9, 4.2, 0.6);
  grassTufts(g, 34, 213, 6.4, 2.4, 1.9, 4.2, 0.6);
  rock(g, -4.1, 4.4, 0.46, 214, 0.1);
  ups.push(fallingLeaves(g, 20, 215, 7.5));
  ups.push(circlingBirds(g, 6, 216, 9.6, 8.5));
  ups.push(mistSheets(g, 5, 217, 0.7));
  return asset(g, 16, 10, 22, combine(ups));
};
// S08/S09 garis waktu: balok waktu meregang antara papan ke-7 dan
// ke-11 mengikuti progres shot, penanda tahun bergerak.
export const makeEnvGarisWaktu = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  skyDome(g, "#8FC0DC", "#D8E8DC", "#F4E6BE");
  distantTreeline(g, 221);
  groundBase(g, "grass");
  box(g, 10.5, 0.3, 8, groundMat("dirt", 6, 5), 0, 0.15, -0.5);
  mahligaiStupa(g, 0.1, -4.8, 0.9, 37);
  yearBoard(g, -1.08, -0.85, ["ABAD", "KE-7"], "KARBON 2022", "#3E5A3A", "#F6EBC8", 0.08, 1, ups);
  yearBoard(g, 1.08, -0.85, ["ABAD", "KE-11"], "AHLI LAIN", "#7E3B26", "#F6EBC8", -0.08, 1, ups);
  // Balok garis waktu di tanah depan papan.
  const beamMat = plainMat("#C9A84C", 0.45, 6);
  const beam = box(g, 1, 0.16, 0.28, beamMat, 0, 0.48, 0.55);
  const marker = sph(g, 0.15, plainMat("#D63A2A", 0.5, 8), 0, 0.72, 0.55);
  const postL = cyl(g, 0.06, 0.08, 0.62, woodMat(true), -0.4, 0.31, 0.55, 10);
  const postR = cyl(g, 0.06, 0.08, 0.62, woodMat(true), 0.4, 0.31, 0.55, 10);
  const tickMat = plainMat("#F6EBC8", 0.7, 8);
  const ticks: THREE.Mesh[] = [];
  for (let i = 0; i < 9; i++) ticks.push(box(g, 0.08, 0.30, 0.08, tickMat, 0, 0.48, 0.55));
  ups.push((_t, u = 0.5) => {
    const k = 0.16 + clamp01(u) * 0.84;
    const len = 0.8 + k * 2.9;
    beam.scale.x = len;
    postL.position.x = -len / 2;
    postR.position.x = len / 2;
    marker.position.x = -len / 2 + k * len;
    marker.position.y = 0.72 + Math.sin(clamp01(u) * Math.PI) * 0.12;
    ticks.forEach((tick, i) => {
      tick.position.x = -len / 2 + (i / 8) * len;
      tick.visible = i / 8 <= k + 0.02;
    });
  });
  rainTree(g, -4.7, -2.8, 6.6, 222, ups);
  rainTree(g, 4.8, -3.0, 6.2, 223, ups);
  palmTree(g, -4.9, 1.6, 5.2, 224, ups);
  bush(g, 4.4, 2.2, 0.95, 225);
  bush(g, -4.2, 3.0, 0.85, 226);
  grassTufts(g, 40, 227, 0, 3.0, 5.4, 2.4, 0.3);
  const pile = makePropTumpukanBata();
  pile.g.position.set(2.9, 0.3, 2.3); pile.g.scale.setScalar(0.6);
  g.add(pile.g); ups.push(pile.update);
  ups.push(fallingLeaves(g, 18, 228, 7));
  ups.push(circlingBirds(g, 4, 229, 9.2, 7.5));
  ups.push(mistSheets(g, 3, 230, 0.9));
  return asset(g, 13, 9.5, 13, combine(ups));
};
// S10 hutan menelan: stupa makin tertutup sulur dan pohon mengikuti
// progres shot, cahaya menggelap lewat kabut tebal.
export const makeEnvHutanMenelan = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  skyDome(g, "#5E8AA8", "#A8C4B4", "#D8D8AE");
  distantTreeline(g, 231, -16);
  groundBase(g, "grass");
  box(g, 10, 0.3, 8, groundMat("dirt", 6, 5), 0, 0.15, -0.5);
  mahligaiStupa(g, -0.3, -3.2, 1.02, 38);
  smallStupa(g, 3.3, -2.4, 0.66, 46);
  // Sulur: tabung melengkung hijau di badan stupa, tumbuh per u.
  const vineMat = leafMat(240, 0x3F6B32);
  const vines: THREE.Mesh[] = [];
  const r = rng(232);
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + r() * 0.3;
    const hgt = 1.6 + r() * 3.6;
    const vine = cyl(g, 0.05, 0.09, hgt, vineMat,
      -0.3 + Math.cos(a) * (1.95 - hgt * 0.06), 0.4 + hgt / 2, -3.2 + Math.sin(a) * (1.95 - hgt * 0.06), 7);
    vine.rotation.z = Math.cos(a) * 0.18;
    vine.rotation.x = -Math.sin(a) * 0.18;
    vines.push(vine);
    sph(g, 0.34 + r() * 0.3, leafMat(241 + (i % 5), 0x47753A),
      -0.3 + Math.cos(a) * 2.05, 0.7 + hgt * (0.5 + r() * 0.5), -3.2 + Math.sin(a) * 2.05, 0.75);
  }
  const canopy: THREE.Group[] = [];
  canopy.push(rainTree(g, -3.6, -1.4, 7.0, 233, ups));
  canopy.push(rainTree(g, 3.7, -1.8, 7.4, 234, ups));
  canopy.push(rainTree(g, -4.6, 1.8, 6.0, 235, ups));
  canopy.push(rainTree(g, 4.6, 1.6, 6.2, 236, ups));
  palmTree(g, -4.9, -3.6, 6.4, 237, ups);
  palmTree(g, 5.0, -3.8, 6.0, 238, ups);
  bush(g, -2.6, 2.8, 1.15, 239);
  bush(g, 2.7, 3.1, 1.05, 242);
  bush(g, 0.4, 3.9, 0.9, 243);
  grassTufts(g, 64, 244, 0, 2.4, 5.6, 3.2, 0.3);
  rock(g, -3.4, 3.8, 0.5, 245, 0.28);
  rock(g, 3.6, 4.0, 0.44, 246, 0.28);
  const mist = mistSheets(g, 6, 247, 1.0);
  ups.push(mist);
  ups.push((_t, u = 0.5) => {
    const k = clamp01(u);
    vines.forEach((vine, i) => {
      const local = clamp01(k * 1.35 - (i % 7) * 0.05);
      vine.scale.y = 0.25 + local * 0.75;
      vine.visible = local > 0.03;
    });
    canopy.forEach((tree, i) => {
      const s = 0.88 + k * 0.20 + (i % 2) * 0.02;
      tree.scale.setScalar(s);
    });
  });
  ups.push(fallingLeaves(g, 30, 248, 8));
  ups.push(circlingBirds(g, 3, 249, 9.6, 8));
  return asset(g, 13, 10, 13, combine(ups));
};
// S11 pencatatan 1860: stupa terbuka lagi, meja survei, tenda,
// tripod, peti dan gulungan peta.
export const makeEnvPencatatan1860 = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  skyDome(g, "#8AB8D4", "#DCE8D4", "#F4E2B2");
  distantTreeline(g, 251);
  groundBase(g, "grass");
  box(g, 10.5, 0.3, 8.2, groundMat("dirt", 6, 5), 0, 0.15, -0.5);
  mahligaiStupa(g, -0.6, -3.4, 1.0, 39);
  smallStupa(g, 3.4, -2.6, 0.68, 47);
  // Tenda survei.
  const tent = new THREE.Group();
  tent.position.set(-3.9, 0.3, 0.9);
  tent.rotation.y = 0.4;
  g.add(tent);
  const tentMat = clothMat("#E4D8BE", "#C8B894");
  const roofL = box(tent, 2.5, 0.10, 1.7, tentMat, 0, 1.55, -0.62);
  roofL.rotation.x = 0.72;
  const roofR = box(tent, 2.5, 0.10, 1.7, tentMat, 0, 1.55, 0.62);
  roofR.rotation.x = -0.72;
  box(tent, 2.5, 1.15, 0.10, tentMat, 0, 0.58, -1.02);
  box(tent, 0.10, 1.15, 2.0, tentMat, -1.2, 0.58, 0);
  cyl(tent, 0.05, 0.05, 2.3, woodMat(true), 1.25, 1.15, 0, 8);
  contact(g, -3.9, 0.9, 1.7, 0.3, 0.32);
  // Meja peta dengan gulungan dan buku.
  const table = new THREE.Group();
  table.position.set(2.35, 0.3, 1.7);
  table.rotation.y = -0.3;
  g.add(table);
  box(table, 1.9, 0.12, 1.05, woodMat(false), 0, 0.95, 0);
  for (const [lx, lz] of [[-0.8, -0.4], [0.8, -0.4], [-0.8, 0.4], [0.8, 0.4]] as Array<[number, number]>) {
    cyl(table, 0.05, 0.06, 0.95, woodMat(true), lx, 0.48, lz, 8);
  }
  box(table, 1.25, 0.04, 0.8, plainMat("#F0E6CC", 0.9, 10), -0.15, 1.04, 0);
  const scroll = cyl(table, 0.09, 0.09, 0.95, plainMat("#E8DCC0", 0.9, 10), 0.62, 1.10, 0.18, 12);
  scroll.rotation.z = Math.PI / 2;
  box(table, 0.5, 0.14, 0.38, plainMat("#7E3B26", 0.85, 9), 0.55, 1.08, -0.28, 0.4);
  contact(g, 2.35, 1.7, 1.25, 0.3, 0.32);
  const tripod = makePropTripod();
  tripod.g.position.set(1.95, 0.3, -0.5);
  g.add(tripod.g); ups.push(tripod.update);
  box(g, 1.05, 0.58, 0.7, woodMat(true), -2.5, 0.59, 2.9, 0.25);
  cyl(g, 0.30, 0.24, 0.6, plainMat("#8A4E34", 0.85, 7), 4.15, 0.6, 3.2, 14);
  rainTree(g, -4.8, -2.6, 6.8, 252, ups);
  rainTree(g, 4.9, -3.0, 6.4, 253, ups);
  palmTree(g, 4.8, 1.8, 5.4, 254, ups);
  bush(g, -1.9, 3.6, 0.9, 255);
  bush(g, 0.8, 3.9, 0.8, 256);
  grassTufts(g, 42, 257, 0, 3.0, 5.6, 2.6, 0.3);
  bannerPole(g, -3.15, -0.8, 4.0, ["#E4D8BE", "#C93A2A"], 258, ups);
  ups.push(fallingLeaves(g, 18, 259, 7.5));
  ups.push(circlingBirds(g, 4, 260, 9.4, 7.5));
  ups.push(mistSheets(g, 3, 261, 0.9));
  return asset(g, 13, 9.5, 13, combine(ups));
};
