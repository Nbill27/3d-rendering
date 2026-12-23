// assetlib3d.ts - Krakatau INFOIN AJA Short 1080x1920.
// Gunung meledak Selat Sunda, kapal 1883, peta Perth, Rodrigues,
// barometer kota, bumi dikelilingi gelombang tekanan, pantai
// tsunami yang hormat tanpa korban tersapu. Geometri three.js dari
// kode saja, tanpa GLB, tanpa gambar AI. Realism otomatis:
// presetMaterial noise dirt roughness di semua material padat,
// tekstur canvas prosedural seed tetap, contact shadow.
// Update deterministik, min 3 gerakan bertujuan per shot: cincin
// gelombang menyebar, abu naik, ombak jalan, layar berkibar, burung,
// jarum barometer, kertas grafik, daun dan debu.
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
const seaTex = (dark = false) => ctex("krSea" + dark, 512, 512, (g, r) => {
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
const sandTex = (grey = false) => ctex("krSand" + grey, 384, 384, (g, r) => {
  g.fillStyle = grey ? "#9A8E7A" : "#D9BE8A"; g.fillRect(0, 0, 384, 384);
  noiseOver(g, r, 384, 384, 800);
  for (let i = 0; i < 500; i++) {
    g.fillStyle = `rgba(${90 + r() * 60},${70 + r() * 44},40,${0.2 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 384, r() * 384, 1.5 + r() * 3, 1 + r() * 2, 0, 0, Math.PI * 2); g.fill();
  }
});
const woodTex = (dark = false) => ctex("krWood" + dark, 384, 256, (g, r) => {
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
const rockTex = () => ctex("krRock", 384, 384, (g, r) => {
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
// Peta S04: Krakatau di Selat Sunda kiri atas, garis suara melengkung
// ke Perth di pantai barat daya Australia kanan bawah. Bentuk
// Australia terbaca: tonjolan barat, Perth di sudut barat daya,
// pantai selatan memanjang ke kanan, Kimberley di atas.
const mapPerthTex = () => ctex("krMapPerth", 1024, 1024, (g, r) => {
  const sea = g.createLinearGradient(0, 0, 1024, 1024);
  sea.addColorStop(0, "#2E7A96"); sea.addColorStop(1, "#1A4E66");
  g.fillStyle = sea; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = "rgba(220,244,246,0.22)"; g.lineWidth = 2;
  for (let i = 1; i < 8; i++) {
    g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 1024); g.stroke();
    g.beginPath(); g.moveTo(0, i * 128); g.lineTo(1024, i * 128); g.stroke();
  }
  const land = (pts: Array<[number, number]>, fill: string) => {
    g.beginPath();
    pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
    g.closePath(); g.fillStyle = fill; g.fill();
    g.strokeStyle = "#23401E"; g.lineWidth = 9; g.stroke();
    g.strokeStyle = "rgba(246,232,190,0.85)"; g.lineWidth = 4; g.stroke();
  };
  // Ujung Sumatera diagonal dari kiri atas turun ke Selat Sunda
  land([[0, 40], [150, 90], [250, 190], [320, 300], [300, 360],
    [210, 330], [130, 250], [40, 170], [0, 140]], "#5E9A44");
  // Jawa memanjang ke kanan dari Selat Sunda
  land([[330, 330], [560, 310], [760, 330], [1024, 310], [1024, 400],
    [760, 420], [540, 405], [360, 400], [315, 365]], "#6EA84E");
  // Australia barat: Kimberley atas, tonjolan barat tengah, Perth
  // sudut barat daya, pantai selatan ke kanan bawah
  land([[1024, 560], [920, 540], [830, 560], [760, 620], [700, 700],
    [660, 790], [640, 880], [690, 950], [790, 980], [1024, 990]],
    "#C9A85C");
  for (let i = 0; i < 70; i++) {
    g.fillStyle = `rgba(90,64,30,${0.12 + r() * 0.2})`;
    g.beginPath();
    g.ellipse(700 + r() * 310, 580 + r() * 390, 5 + r() * 16, 3 + r() * 8, r() * 3, 0, Math.PI * 2);
    g.fill();
  }
  // garis suara putus-putus Krakatau ke Perth
  const kx = 322, ky = 352, px = 662, py = 872;
  g.strokeStyle = "#F5D98A"; g.lineWidth = 11; g.setLineDash([26, 18]);
  g.lineCap = "round";
  g.beginPath(); g.moveTo(kx, ky);
  g.quadraticCurveTo(300, 700, px, py); g.stroke();
  g.setLineDash([]);
  const pin = (x: number, y: number) => {
    g.fillStyle = "#E83A2E"; g.strokeStyle = "#FFFFFF"; g.lineWidth = 8;
    g.beginPath(); g.ellipse(x, y, 27, 27, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#FFFFFF";
    g.beginPath(); g.ellipse(x, y, 10, 10, 0, 0, Math.PI * 2); g.fill();
  };
  pin(kx, ky); pin(px, py);
  g.textAlign = "center"; g.textBaseline = "middle";
  const label = (txt: string, x: number, y: number, size: number, rot = 0) => {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.font = `800 ${size}px Poppins, sans-serif`;
    g.lineWidth = 12; g.strokeStyle = "rgba(14,38,50,0.94)";
    g.strokeText(txt, 0, 0); g.fillStyle = "#FFFFFF"; g.fillText(txt, 0, 0);
    g.restore();
  };
  label("KRAKATAU", 330, 268, 56);
  label("SELAT SUNDA", 500, 462, 40);
  label("SUMATERA", 128, 150, 42, 0.72);
  label("JAWA", 700, 366, 46);
  label("PERTH", 505, 905, 58);
  label("AUSTRALIA", 845, 655, 44, 0.42);
  label("SAMUDERA HINDIA", 300, 640, 44, -0.5);
  // label jarak di tengah garis, papan kecil gelap
  g.fillStyle = "rgba(20,16,10,0.92)";
  g.beginPath(); g.roundRect(316, 596, 330, 96, 20); g.fill();
  g.strokeStyle = "#F5D98A"; g.lineWidth = 6; g.stroke();
  g.font = "800 58px Poppins, sans-serif"; g.fillStyle = "#F5D98A";
  g.fillText("3.110 KM", 481, 646);
  g.fillStyle = "#FFFFFF";
  g.beginPath(); g.moveTo(946, 120); g.lineTo(972, 186); g.lineTo(946, 168);
  g.lineTo(920, 186); g.closePath(); g.fill();
  g.font = "800 42px Poppins, sans-serif"; g.fillText("U", 946, 96);
  g.strokeStyle = "#17384A"; g.lineWidth = 14; g.strokeRect(8, 8, 1008, 1008);
});
// Wajah barometer: skala melengkung, angka, jarum digambar 3D terpisah.
const dialTex = () => ctex("krDial", 640, 640, (g, r) => {
  g.fillStyle = "#F4EDDC"; g.beginPath();
  g.ellipse(320, 320, 308, 308, 0, 0, Math.PI * 2); g.fill();
  noiseOver(g, r, 640, 640, 160);
  g.strokeStyle = "#3A2A18"; g.lineWidth = 14;
  g.beginPath(); g.ellipse(320, 320, 296, 296, 0, 0, Math.PI * 2); g.stroke();
  g.textAlign = "center"; g.textBaseline = "middle";
  for (let i = 0; i <= 20; i++) {
    const a = Math.PI * 0.78 + (i / 20) * Math.PI * 1.44;
    const big = i % 5 === 0;
    const r1 = big ? 228 : 248;
    g.strokeStyle = "#3A2A18"; g.lineWidth = big ? 10 : 5;
    g.beginPath();
    g.moveTo(320 + Math.cos(a) * r1, 320 + Math.sin(a) * r1);
    g.lineTo(320 + Math.cos(a) * 272, 320 + Math.sin(a) * 272);
    g.stroke();
    if (big) {
      g.font = "800 52px Poppins, sans-serif"; g.fillStyle = "#3A2A18";
      g.fillText(String(72 + i / 2), 320 + Math.cos(a) * 182, 320 + Math.sin(a) * 182);
    }
  }
  g.font = "800 44px Poppins, sans-serif"; g.fillStyle = "#8A2E22";
  g.fillText("BAROMETER", 320, 452);
});
// Kertas barograf: grid + kurva tujuh lonjakan gelombang tekanan.
const graphTex = () => ctex("krGraph", 1024, 640, (g, r) => {
  g.fillStyle = "#F7F0DC"; g.fillRect(0, 0, 1024, 640);
  noiseOver(g, r, 1024, 640, 200);
  g.strokeStyle = "rgba(90,110,140,0.4)"; g.lineWidth = 2;
  for (let x = 0; x <= 1024; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 640); g.stroke(); }
  for (let y = 0; y <= 640; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  g.strokeStyle = "#B82A2A"; g.lineWidth = 9; g.lineJoin = "round";
  g.beginPath();
  for (let x = 30; x <= 994; x += 6) {
    const k = (x - 30) / 964;
    const spike = Math.pow(Math.abs(Math.sin(k * Math.PI * 7)), 6) * 250;
    const y = 470 - spike - Math.sin(k * 40) * 7;
    if (x === 30) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.stroke();
  g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "800 46px Poppins, sans-serif"; g.fillStyle = "#3A2A18";
  g.fillText("GELOMBANG TEKANAN", 512, 70);
  for (let i = 0; i < 7; i++) {
    const x = 30 + ((i + 0.5) / 7) * 964;
    g.fillStyle = "#B82A2A";
    g.beginPath(); g.ellipse(x, 196, 30, 30, 0, 0, Math.PI * 2); g.fill();
    g.font = "800 38px Poppins, sans-serif"; g.fillStyle = "#FFFFFF";
    g.fillText(String(i + 1), x, 198);
  }
  g.strokeStyle = "#5E4026"; g.lineWidth = 12; g.strokeRect(8, 8, 1008, 624);
});
// Tekstur bumi: samudra biru, benua hijau cokelat terbaca sekilas.
const earthTex = () => ctex("krEarth", 1024, 512, (g, r) => {
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "#2E6E9E"); grad.addColorStop(0.5, "#1E5A8A");
  grad.addColorStop(1, "#2E6E9E");
  g.fillStyle = grad; g.fillRect(0, 0, 1024, 512);
  const blob = (cx: number, cy: number, rx: number, ry: number, col: string) => {
    g.fillStyle = col; g.beginPath();
    for (let a = 0; a <= 360; a += 12) {
      const rad = (a * Math.PI) / 180;
      const wob = 1 + Math.sin(rad * 3 + cx) * 0.16 + Math.cos(rad * 5 + cy) * 0.1;
      const x = cx + Math.cos(rad) * rx * wob, y = cy + Math.sin(rad) * ry * wob;
      if (a === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.closePath(); g.fill();
  };
  blob(180, 150, 130, 74, "#5E9A44");   // Amerika Utara
  blob(268, 330, 74, 96, "#4E8A3E");    // Amerika Selatan
  blob(540, 250, 92, 118, "#C9A85C");   // Afrika
  blob(720, 140, 168, 84, "#6EA84E");   // Asia
  blob(548, 118, 84, 52, "#7AA84E");    // Eropa
  blob(856, 356, 78, 54, "#C98A4A");    // Australia
  blob(760, 300, 30, 20, "#5E9A44");    // Nusantara
  for (let i = 0; i < 90; i++) {        // awan putih tipis
    g.fillStyle = `rgba(255,255,255,${0.14 + r() * 0.3})`;
    g.beginPath();
    g.ellipse(r() * 1024, 40 + r() * 432, 26 + r() * 70, 7 + r() * 13, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = "rgba(255,255,255,0.92)";
  g.fillRect(0, 0, 1024, 26); g.fillRect(0, 486, 1024, 26);
});
const skyTex = (top: string, mid: string, bot: string) =>
  ctex("krSky" + top + mid + bot, 64, 512, (g) => {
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
  const tex = boardTex("krBoard" + lines.join("|") + (sub ?? ""), lines, bg, fg, sub);
  box(g, w + 0.18, h + 0.18, 0.12, woodMat(true), x, y, z - 0.05);
  const mm = mesh(g, new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, emissive: "#FFFFFF", emissiveMap: tex, emissiveIntensity: 0.16 }),
    x, y, z + 0.02);
  mm.castShadow = false;
  for (const sx of [-w / 2 + 0.25, w / 2 - 0.25]) {
    // tiang pendek menggantung di bawah papan, bukan menembus laut
    cyl(g, 0.06, 0.08, 1.1, woodMat(true), x + sx, y - h / 2 - 0.55, z - 0.08, 9);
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
// Gunung Krakatau: kerucut berlapis batuan, hijau bila utuh, kawah
// menyala dan kolom abu bila meledak. erupt 0 utuh, 1 meledak penuh,
// tumbuh mengikuti u shot lewat updater.
function volcano(g: THREE.Group, x: number, z: number, s: number,
  seed: number, ups: Updater[], erupt: number, green = false) {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.scale.setScalar(s); g.add(grp);
  const r = rng(seed);
  const baseMat = green ? leafMat(seed, 0x4E7A38) : rockMat(seed, 0x5E4E42);
  const coneM = cone(grp, 3.4, 4.6, baseMat, 0, 2.3, 0, 22);
  coneM.scale.z = 0.82;
  const mid = cone(grp, 2.2, 3.4, green ? leafMat(seed + 1, 0x5E8A42) : rockMat(seed + 1, 0x6E5A48), 0.3, 2.6, 0.2, 20);
  mid.scale.z = 0.8;
  // punggungan lava dan alur erosi menuruni lereng
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + r() * 0.4;
    const ridge = box(grp, 0.34, 3.6, 0.3,
      erupt > 0.3 && i % 3 === 0 ? plainMat("#8A3A1E", 0.9, seed + i) : rockMat(seed + 2 + i, 0x4E4238),
      Math.cos(a) * 1.85, 2.0, Math.sin(a) * 1.5);
    ridge.rotation.z = Math.cos(a) * 0.62;
    ridge.rotation.x = -Math.sin(a) * 0.62;
  }
  if (green) {
    // tajuk pohon berlapis di lereng, gunung hijau tidak polos
    for (let i = 0; i < 46; i++) {
      const a = r() * Math.PI * 2, hgt = 0.35 + r() * 3.1;
      const rad = 3.25 * (1 - hgt / 4.9) + 0.15;
      const tx = Math.cos(a) * rad, tz = Math.sin(a) * rad * 0.82;
      if (tz < -0.4) continue;
      sph(grp, 0.3 + r() * 0.34, leafMat(seed + 30 + i, i % 3 ? 0x527E3A : 0x6E9A48),
        tx, hgt, tz + 0.12, 0.82);
    }
    for (let i = 0; i < 10; i++) { // batu pantai kaki gunung
      const a = -0.9 + i * 0.2;
      sph(grp, 0.28 + r() * 0.3, rockMat(seed + 80 + i, 0x6E6258),
        Math.sin(a) * 3.6, 0.18, Math.cos(a) * 2.9, 0.7);
    }
  }
  // kawah: cincin batuan + permukaan lava menyala
  const crater = mesh(grp, new THREE.TorusGeometry(0.78, 0.24, 10, 22), rockMat(seed + 20, 0x4A3E34), 0, 4.62, 0);
  crater.rotation.x = Math.PI / 2; crater.scale.y = 0.82;
  const lavaMat = new THREE.MeshBasicMaterial({ color: "#FF7A26", fog: false });
  const lava = new THREE.Mesh(new THREE.CircleGeometry(0.82, 22), lavaMat);
  lava.rotation.x = -Math.PI / 2; lava.position.y = 4.66; grp.add(lava);
  const glow = new THREE.PointLight("#FF8A3A", erupt * 60, 18, 1.7);
  glow.position.set(0, 5.4, 1.2); grp.add(glow);
  // kolom abu: gumpalan naik membesar, payung abu di puncak
  const ashMat = new THREE.MeshBasicMaterial({ color: "#574C42", transparent: true, opacity: 0.82, fog: false });
  const ashMat2 = new THREE.MeshBasicMaterial({ color: "#7E7162", transparent: true, opacity: 0.74, fog: false });
  const ashMat3 = new THREE.MeshBasicMaterial({ color: "#9A8A76", transparent: true, opacity: 0.62, fog: false });
  // batang kolom abu menyatu kawah: tiga kerucut tirus bertumpuk
  // miring searah angin, bukan cakram datar di atas gunung
  const column: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const cm = new THREE.Mesh(new THREE.CylinderGeometry(0.62 + i * 0.34, 0.34 + i * 0.2, 1.9, 14),
      i === 0 ? ashMat : i === 1 ? ashMat2 : ashMat3);
    cm.position.set(i * 0.34, 5.35 + i * 1.35, 0);
    cm.rotation.z = -0.16 - i * 0.05;
    cm.castShadow = false; cm.receiveShadow = false;
    grp.add(cm); column.push(cm);
  }
  const puffs: Array<{ m: THREE.Mesh; ph: number; x: number }> = [];
  for (let i = 0; i < 26; i++) {
    const mm = sph(grp, 0.52, i % 3 === 0 ? ashMat : i % 3 === 1 ? ashMat2 : ashMat3, 0, 5, 0, 0.92);
    mm.castShadow = false; mm.receiveShadow = false;
    puffs.push({ m: mm, ph: i / 26, x: (r() - 0.5) * 0.9 });
  }
  // bom lava melengkung keluar kawah
  const bombs: Array<{ m: THREE.Mesh; ph: number; vx: number; vz: number }> = [];
  const bombMat = new THREE.MeshBasicMaterial({ color: "#FFB03A", fog: false });
  for (let i = 0; i < 12; i++) {
    const mm = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 7), bombMat);
    grp.add(mm);
    bombs.push({ m: mm, ph: r(), vx: (r() - 0.5) * 3.4, vz: (r() - 0.2) * 1.6 });
  }
  // asap tipis bila utuh
  ups.push((t, u) => {
    const e = erupt * (u === undefined ? 1 : 0.35 + 0.65 * clamp01(u * 1.4));
    lavaMat.color.setHSL(0.06, 1, 0.42 + Math.sin(t * 7) * 0.08 + e * 0.1);
    glow.intensity = e * (55 + Math.sin(t * 9) * 14);
    lava.scale.setScalar(0.55 + e * 0.55);
    column.forEach((cm, i) => {
      const vis = e > 0.04;
      cm.visible = vis;
      const cs = (0.3 + e * 0.85) * (1 + Math.sin(t * 1.6 + i * 2.1) * 0.05);
      cm.scale.set(cs, 0.35 + e * 0.8, cs);
      cm.position.y = 4.95 + i * 1.3 * (0.35 + e * 0.8);
      cm.position.x = i * 0.34 * e + Math.sin(t * 0.7 + i) * 0.05;
    });
    for (const p of puffs) {
      const k = frac(t * 0.09 + p.ph);
      const hgt = green && erupt < 0.2 ? 1.4 : 3.6;
      // gumpalan naik rapat sepanjang kolom, melebar hanya di payung atas
      const spread = k < 0.72 ? 0.55 : 0.55 + (k - 0.72) * 3.4;
      p.m.position.set(p.x * spread + k * k * 1.15, 4.85 + k * hgt * (0.3 + e), (p.ph - 0.5) * 0.8);
      const sc = (0.42 + k * 0.95) * (0.25 + e * 0.9);
      p.m.scale.set(sc * (k > 0.8 ? 1.35 : 1), sc * 0.92, sc);
      p.m.visible = e > 0.04 || k < 0.4;
    }
    for (const b of bombs) {
      const k = frac(t * 0.55 + b.ph);
      b.m.position.set(b.vx * k, 4.8 + (3.2 * k - 3.4 * k * k) * e, b.vz * k);
      b.m.visible = e > 0.25;
      const sc = e * (1 - k * 0.5);
      b.m.scale.setScalar(Math.max(0.01, sc));
    }
  });
  contact(g, x, z, 3.6 * s, 0.3, 0.03);
  return grp;
}
// Kapal layar uap 1883: lambung, dua tiang, layar, cerobong asap.
function ship(g: THREE.Group, x: number, z: number, s: number, ry: number,
  ups: Updater[], sail = true) {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = ry;
  grp.scale.setScalar(s); g.add(grp);
  // lambung memanjang sumbu x, haluan kanan meruncing naik
  const hull = box(grp, 4.6, 0.85, 1.15, woodMat(true), 0, 0.55, 0);
  hull.rotation.z = 0.02;
  const bow = cone(grp, 0.62, 1.7, woodMat(true), 2.9, 0.72, 0, 4);
  bow.rotation.z = -Math.PI / 2 + 0.18; bow.scale.z = 0.85;
  const stern = box(grp, 0.8, 1.15, 1.2, woodMat(), -2.45, 0.85, 0);
  stern.rotation.z = 0.1;
  box(grp, 4.7, 0.16, 1.3, woodMat(), 0, 1.05, 0); // dek
  box(grp, 4.65, 0.2, 1.22, plainMat("#8A2E22", 0.85, 7), 0, 0.92, 0); // lis merah
  for (let i = 0; i < 6; i++) { // jendela kabin menyala
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3),
      new THREE.MeshBasicMaterial({ color: "#FFC46A", fog: false }));
    win.position.set(-1.9 + i * 0.72, 0.62, 0.59); grp.add(win);
  }
  const sailMat = plainMat("#F4EDDC", 0.92, 21);
  const sails: THREE.Mesh[] = [];
  for (const mx of [-1.35, 1.05]) {
    cyl(grp, 0.06, 0.09, 4.3, woodMat(true), mx, 3.1, 0, 9);
    if (sail) {
      for (let lvl = 0; lvl < 2; lvl++) {
        const w = 1.9 - lvl * 0.45, h = 1.25 - lvl * 0.2;
        const geo = new THREE.PlaneGeometry(w, h, 10, 5);
        const sm = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
          map: sailMat.map, roughness: 0.92, side: THREE.DoubleSide,
          emissive: "#FFFFFF", emissiveMap: sailMat.map, emissiveIntensity: 0.1,
        }));
        sm.position.set(mx, 2.55 + lvl * 1.45, 0.06);
        sm.castShadow = true;
        grp.add(sm); sails.push(sm);
        cyl(grp, 0.035, 0.035, w + 0.3, woodMat(true), mx, 2.55 + lvl * 1.45 + h / 2, 0, 8)
          .rotation.z = Math.PI / 2;
      }
    }
  }
  // cerobong uap + asap
  cyl(grp, 0.2, 0.26, 1.5, metalMat("#24242C"), -0.15, 1.85, 0, 14);
  cyl(grp, 0.23, 0.23, 0.24, plainMat("#8A2E22", 0.8, 8), -0.15, 2.5, 0, 14);
  const smokeMat = new THREE.MeshBasicMaterial({ color: "#D8D2C4", transparent: true, opacity: 0.55, fog: false });
  const smokes: Array<{ m: THREE.Mesh; ph: number }> = [];
  for (let i = 0; i < 6; i++) {
    const mm = sph(grp, 0.3, smokeMat, -0.15, 2.8, 0, 0.75);
    mm.castShadow = false; smokes.push({ m: mm, ph: i / 6 });
  }
  // bendera kecil di tiang belakang berkibar
  const flagGeo = new THREE.PlaneGeometry(0.85, 0.5, 10, 4);
  const flag = new THREE.Mesh(flagGeo, new THREE.MeshStandardMaterial({
    color: "#AE1C28", side: THREE.DoubleSide, roughness: 0.9,
    emissive: "#AE1C28", emissiveIntensity: 0.18,
  }));
  flag.position.set(-1.35 + 0.45, 5.05, 0); grp.add(flag);
  const flagBase = flagGeo.attributes.position.array.slice();
  const sailBases = sails.map((sm) => sm.geometry.attributes.position.array.slice());
  ups.push((t) => {
    grp.position.y = Math.sin(t * 0.9 + x) * 0.09;
    grp.rotation.z = Math.sin(t * 0.7 + x) * 0.022;
    for (const sm of smokes) {
      const k = frac(t * 0.16 + sm.ph);
      sm.m.position.set(-0.15 - k * 1.6, 2.75 + k * 1.7, 0);
      const sc = 0.6 + k * 1.8;
      sm.m.scale.set(sc, sc * 0.7, sc);
    }
    sails.forEach((sm, si) => {
      const pos = sm.geometry.attributes.position;
      const base = sailBases[si];
      for (let i = 0; i < pos.count; i++) {
        const bx = base[i * 3], by = base[i * 3 + 1];
        const bulge = Math.cos(bx * 1.4) * Math.cos(by * 1.8);
        pos.setZ(i, bulge * (0.24 + Math.sin(t * 2.2 + si) * 0.05));
      }
      pos.needsUpdate = true;
      sm.geometry.computeVertexNormals();
    });
    const fp = flagGeo.attributes.position;
    for (let i = 0; i < fp.count; i++) {
      const bx = flagBase[i * 3];
      const k = (bx + 0.425) / 0.85;
      fp.setZ(i, Math.sin(t * 6 + bx * 5) * 0.13 * k);
    }
    fp.needsUpdate = true;
  });
  contact(g, x, z, 2.9 * s, 0.3, 0.03);
  return grp;
}
// Dek kapal foreground tempat cast berdiri, pagar dan tiang tepi.
function deckForeground(g: THREE.Group, ups: Updater[], dark = false) {
  const deck = box(g, 13, 0.24, 3.6, woodMat(dark), 0, -0.1, 3.3);
  deck.castShadow = false;
  for (let i = 0; i < 9; i++) { // tiang pagar belakang dek
    cyl(g, 0.045, 0.055, 0.95, woodMat(true), -4.8 + i * 1.2, 0.5, 1.85, 8);
  }
  const rail = cyl(g, 0.04, 0.04, 10.4, woodMat(), 0, 0.98, 1.85, 8);
  rail.rotation.z = Math.PI / 2;
  const rail2 = cyl(g, 0.03, 0.03, 10.4, woodMat(), 0, 0.55, 1.85, 8);
  rail2.rotation.z = Math.PI / 2;
  // tiang layar tepi kiri + tali rigging diagonal
  cyl(g, 0.09, 0.13, 7.5, woodMat(true), -3.4, 3.7, 2.6, 10);
  for (const [tx, ty] of [[-1.2, 0.2], [0.6, 0.2]] as Array<[number, number]>) {
    const rope = cyl(g, 0.022, 0.022, 7.6, plainMat("#3A2E20", 0.95, 4),
      (-3.4 + tx) / 2, 3.6, 2.4, 6);
    rope.rotation.z = Math.atan2(tx + 3.4, 7.2) + 0.06;
    rope.position.y = 3.6 + ty * 0;
  }
  crate(g, -2.5, 0.02, 3.1, 0.95, 0.25);
  barrelProp(g, 2.65, 2.9, 0.95, 0.02);
  barrelProp(g, 3.25, 3.35, 0.8, 0.02);
  // lentera dek bergoyang
  const lamp = new THREE.Group(); lamp.position.set(-3.4, 5.6, 2.75); g.add(lamp);
  box(lamp, 0.34, 0.46, 0.34, metalMat("#24242C"), 0, -0.35, 0);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.24),
    new THREE.MeshBasicMaterial({ color: "#FFC46A", fog: false }));
  glass.position.y = -0.35; lamp.add(glass);
  const lampLight = new THREE.PointLight("#FFB03A", 9, 6, 1.8);
  lampLight.position.set(0, -0.35, 0.4); lamp.add(lampLight);
  ups.push((t) => {
    lamp.rotation.z = Math.sin(t * 1.7) * 0.14;
    lamp.rotation.x = Math.cos(t * 1.3) * 0.08;
    lampLight.intensity = 8 + Math.sin(t * 11) * 1.6;
  });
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
function floatingBoard(g: THREE.Group, tex: THREE.Texture, w: number, h: number,
  x: number, y: number, z: number) {
  box(g, w + 0.18, h + 0.18, 0.12, woodMat(true), x, y, z - 0.05);
  const mm = mesh(g, new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, emissive: "#FFFFFF", emissiveMap: tex, emissiveIntensity: 0.2 }),
    x, y, z + 0.02);
  mm.castShadow = false;
  return mm;
}

// ---------------------------------------------------------------- envs
// S01 frame 1 dan S12 loop: langit gelap, Krakatau meledak memenuhi
// latar kiri tengah, cincin gelombang ke kamera, dek kapal depan.
// Plate 4.800 KM overlay di atas, tanpa papan 3D supaya tidak dobel.
export const makeEnvFrame1 = (): Asset3D => {
  const { g, ups } = seaBase(101, "dark", true);
  volcano(g, -0.9, -6.2, 1.28, 111, ups, 1);
  volcano(g, 4.6, -8.5, 0.72, 112, ups, 0.35);
  ups.push(soundRings(g, -0.9, 5.6, -5.2, 4.6, "#FFF3C4", 3));
  ups.push(soundRings(g, -0.9, 0.12, -4.6, 5.2, "#BFE4EC", 3, true));
  ship(g, -4.3, -2.6, 0.62, 0.35, ups);
  deckForeground(g, ups, true);
  ups.push(dustMotes(g, 30, 113, true));
  return asset(g, 15, 10, 13, combine(ups));
};
// S02: Selat Sunda 1883 sebelum meledak, pulau hijau utuh, kapal
// lewat, pantai depan. Papan tanggal utuh di atas.
export const makeEnvPulauUtuh = (): Asset3D => {
  const { g, ups } = beachBase(201, "day");
  volcano(g, -0.6, -6.8, 1.12, 211, ups, 0.06, true);
  volcano(g, 4.8, -9, 0.66, 212, ups, 0.03, true);
  const moving = ship(g, -3.85, -2.7, 0.88, 0.12, ups);
  ups.push((t, u) => { moving.position.x = -3.85 + (u ?? 0) * 1.7 + Math.sin(t * 0.4) * 0.08; });
  palm(g, -3.6, 1.6, 4.4, 213, ups);
  palm(g, 3.9, 1.2, 4.9, 214, ups);
  bush(g, -2.7, 2.6, 0.85, 215);
  bush(g, 2.9, 2.8, 0.9, 216);
  textBoard(g, ["27 AGUSTUS 1883"], "SELAT SUNDA", 0, 5.55, -1.1, 3.5);
  ups.push(dustMotes(g, 18, 217));
  return asset(g, 15, 9, 12, combine(ups));
};
// S03: pukul 10.02 ledakan terbesar, kolom abu tumbuh, cincin
// gelombang, dek kapal depan cast menutup telinga.
export const makeEnvLedakan = (): Asset3D => {
  const { g, ups } = seaBase(301, "dusk", true);
  volcano(g, 0, -6.0, 1.38, 311, ups, 1);
  ups.push(soundRings(g, 0, 6.0, -4.8, 5.0, "#FFF3C4", 4));
  ups.push(soundRings(g, 0, 0.12, -4.2, 5.6, "#BFE4EC", 3, true));
  ship(g, 4.5, -3.0, 0.6, -0.4, ups);
  deckForeground(g, ups, true);
  textBoard(g, ["10.02"], "LEDAKAN TERBESAR", 0, 5.7, -0.9, 3.1);
  ups.push(dustMotes(g, 34, 312, true));
  return asset(g, 15, 10, 13, combine(ups));
};
// S04 peta Perth: papan peta besar prop terpisah, latar laut dan
// palem tepi, cast bawah menunjuk peta. Tanpa papan teks lain.
export const makeEnvPeta = (): Asset3D => {
  const { g, ups } = beachBase(401, "day");
  palm(g, -4.1, 0.8, 4.6, 411, ups);
  palm(g, 4.2, 0.6, 5.0, 412, ups);
  bush(g, -3.2, 2.4, 0.9, 413);
  bush(g, 3.3, 2.5, 0.95, 414);
  ups.push(dustMotes(g, 16, 415));
  return asset(g, 15, 9, 12, combine(ups));
};
export const makePropPetaPerth = (): Asset3D => {
  const g = new THREE.Group();
  const tex = mapPerthTex();
  box(g, 4.55, 4.55, 0.14, woodMat(true), 0, 2.35, -0.06);
  const mm = mesh(g, new THREE.PlaneGeometry(4.35, 4.35),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88, emissive: "#FFFFFF", emissiveMap: tex, emissiveIntensity: 0.18 }),
    0, 2.35, 0.03);
  mm.castShadow = false;
  for (const sx of [-1.9, 1.9]) cyl(g, 0.07, 0.09, 0.5, woodMat(true), sx, 0.05, -0.08, 9);
  // cincin suara kecil berdenyut di pin Krakatau dan Perth
  const ups: Updater[] = [];
  ups.push(soundRings(g, -0.83, 3.18, 0.16, 0.55, "#F5D98A", 2));
  ups.push(soundRings(g, 0.62, 0.98, 0.16, 0.55, "#F5D98A", 2));
  return asset(g, 4.6, 4.7, 0.4, combine(ups));
};
// S05 Rodrigues: kota pantai, rumah, menara, meriam pelabuhan,
// papan MERIAM? dengan sub Rodrigues dekat Mauritius.
export const makeEnvRodrigues = (): Asset3D => {
  const { g, ups } = beachBase(501, "day");
  house(g, -3.3, -1.6, 1.15, "#EDE0C4", "#8A4A2E", 511);
  house(g, 3.4, -1.8, 1.25, "#DCE4DA", "#5E6E7E", 512);
  house(g, -4.6, -3.4, 1.0, "#E4D2AE", "#7A3A2A", 513);
  house(g, 4.7, -3.6, 1.05, "#EDE0C4", "#8A4A2E", 514);
  // menara gereja tengah belakang
  box(g, 1.1, 3.6, 1.1, plainMat("#EDE6D2", 0.92, 515), 0.2, 1.8, -3.8);
  cone(g, 0.95, 1.5, plainMat("#5E6E7E", 0.9, 516), 0.2, 4.35, -3.8, 4).rotation.y = Math.PI / 4;
  const bell = sph(g, 0.3, metalMat("#C9A227", 517), 0.2, 3.35, -3.2, 1.15);
  ups.push((t) => { bell.rotation.z = Math.sin(t * 2.6) * 0.18; });
  cannon(g, -1.85, 1.15, 0.85);
  barrelProp(g, 2.5, 1.3, 0.95);
  crate(g, 3.1, 0.02, 1.9, 0.9, -0.3);
  palm(g, -4.2, 0.9, 4.7, 518, ups);
  palm(g, 4.35, 0.7, 5.1, 519, ups);
  bush(g, -2.9, 2.7, 0.85, 520);
  bush(g, 3.0, 2.9, 0.9, 521);
  textBoard(g, ["MERIAM?"], "RODRIGUES, DEKAT MAURITIUS", 0, 5.6, -1.2, 3.5);
  ups.push(dustMotes(g, 18, 522));
  return asset(g, 15, 9, 12, combine(ups));
};
// S06 laut kosong: tidak ada kapal perang, meriam di rakit kecil
// dicoret silang merah, tanda tanya besar melayang.
export const makeEnvLautKosong = (): Asset3D => {
  const { g, ups } = seaBase(601, "day");
  volcano(g, -5.6, -10.5, 0.62, 611, ups, 0.05, true);
  // rakit kecil + meriam dicoret
  box(g, 2.6, 0.22, 1.7, woodMat(), -1.5, 0.14, 0.9);
  cannon(g, -1.5, 0.9, 0.5, 0.25);
  const crossMat = new THREE.MeshBasicMaterial({ color: "#E83A2E", fog: false });
  for (const rz of [0.72, -0.72]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.24, 0.1), crossMat);
    bar.position.set(-1.5, 1.05, 1.85); bar.rotation.z = rz; g.add(bar);
  }
  // tanda tanya melayang dari tekstur canvas transparan
  const qTex = ctex("krQuestion", 256, 256, (ctx) => {
    ctx.clearRect(0, 0, 256, 256);
    ctx.font = "800 210px Poppins, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.lineWidth = 22; ctx.strokeStyle = "#1A120B";
    ctx.strokeText("?", 128, 138);
    ctx.fillStyle = "#F5D98A"; ctx.fillText("?", 128, 138);
  });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5),
    new THREE.MeshBasicMaterial({ map: qTex, transparent: true, fog: false }));
  q.position.set(1.55, 3.9, -0.6); g.add(q);
  ups.push((t) => {
    q.position.y = 3.9 + Math.sin(t * 1.8) * 0.16;
    q.rotation.z = Math.sin(t * 1.4) * 0.07;
  });
  deckForeground(g, ups);
  textBoard(g, ["KAPAL PERANG?"], "TIDAK ADA DI SANA", 0, 5.65, -1.1, 3.5);
  ups.push(dustMotes(g, 14, 612));
  return asset(g, 15, 9, 12, combine(ups));
};
// S07 gelombang tekanan raksasa di atas samudra, cincin datar dan
// tegak menyebar dari Krakatau jauh kiri.
export const makeEnvGelombang = (): Asset3D => {
  const { g, ups } = seaBase(701, "dusk", true);
  volcano(g, -3.9, -7.2, 0.95, 711, ups, 0.85);
  ups.push(soundRings(g, -3.9, 4.6, -6.0, 6.4, "#FFF3C4", 4));
  ups.push(soundRings(g, -2.6, 0.14, -3.4, 6.8, "#BFE4EC", 4, true));
  ship(g, 3.9, -2.7, 0.66, -0.3, ups);
  deckForeground(g, ups, true);
  textBoard(g, ["GELOMBANG"], "TEKANAN DARI GUNUNG HANCUR", 0, 5.7, -1.0, 3.5);
  ups.push(dustMotes(g, 24, 712, true));
  return asset(g, 15, 10, 13, combine(ups));
};
// S08a ruang barometer kota: dinding panel, dial raksasa jarum
// melonjak, meja kertas grafik bergeser, lampu gantung.
export const makeEnvBarometer = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  skyDome(g, "grey");
  const floor = mesh(g, new THREE.CircleGeometry(18, 32), woodMat(), 0, 0, 1);
  floor.rotation.x = -Math.PI / 2; floor.castShadow = false;
  // dinding belakang berpanel + jendela lengkung terang
  box(g, 15, 8.5, 0.4, plainMat("#C9BFA4", 0.94, 811), 0, 4.25, -3.6);
  for (let i = 0; i < 6; i++) {
    box(g, 0.18, 8.5, 0.14, woodMat(true), -6.25 + i * 2.5, 4.25, -3.36);
  }
  for (const wx of [-4.4, 4.4]) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 3.4),
      new THREE.MeshBasicMaterial({ color: "#DCE8DA", fog: false }));
    win.position.set(wx, 4.6, -3.38); g.add(win);
    box(g, 1.9, 3.6, 0.1, woodMat(true), wx, 4.6, -3.42);
    box(g, 0.1, 3.4, 0.12, woodMat(true), wx, 4.6, -3.34);
    box(g, 1.7, 0.1, 0.12, woodMat(true), wx, 4.6, -3.34);
  }
  // dial barometer raksasa tengah
  const dial = cyl(g, 1.85, 1.85, 0.3, woodMat(true), 0, 4.35, -3.1, 36);
  dial.rotation.x = Math.PI / 2;
  const faceTex = dialTex();
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.68, 36),
    new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.85, emissive: "#FFFFFF", emissiveMap: faceTex, emissiveIntensity: 0.22 }));
  face.position.set(0, 4.35, -2.93); g.add(face);
  const needle = new THREE.Group(); needle.position.set(0, 4.35, -2.88); g.add(needle);
  const nBar = box(needle, 0.09, 1.42, 0.05, plainMat("#B82A2A", 0.7, 812), 0, 0.55, 0);
  nBar.castShadow = false;
  sph(needle, 0.17, metalMat("#C9A227", 813), 0, 0, 0.03);
  ups.push((t, u) => {
    const k = u ?? 0;
    needle.rotation.z = 0.85 - k * 1.7 + Math.sin(t * 9) * 0.05 * (0.4 + k);
  });
  // meja + kertas barograf bergeser + tabung kaca barometer
  box(g, 5.6, 0.18, 1.5, woodMat(true), 0, 1.02, -1.7);
  for (const sx of [-2.5, 2.5]) box(g, 0.18, 1.0, 1.3, woodMat(true), sx, 0.5, -1.7);
  const gTex = graphTex().clone(); gTex.needsUpdate = true; gTex.repeat.set(1.6, 1);
  const paper = mesh(g, new THREE.PlaneGeometry(3.6, 1.05),
    new THREE.MeshStandardMaterial({ map: gTex, roughness: 0.9, emissive: "#FFFFFF", emissiveMap: gTex, emissiveIntensity: 0.16 }),
    -0.5, 1.45, -1.55);
  paper.rotation.x = -0.32; paper.castShadow = false;
  ups.push((t) => { gTex.offset.x = -frac(t * 0.045) * 1.6; });
  cyl(g, 0.09, 0.09, 1.7, metalMat("#8AA8B8", 814), 2.15, 1.95, -1.8, 12);
  cyl(g, 0.16, 0.2, 0.4, metalMat("#C9A227", 815), 2.15, 1.28, -1.8, 12);
  // lampu gantung bergoyang
  const lamp = new THREE.Group(); lamp.position.set(-3.1, 7.4, -1.2); g.add(lamp);
  cyl(lamp, 0.025, 0.025, 1.5, metalMat("#24242C"), 0, -0.75, 0, 7);
  cone(lamp, 0.52, 0.5, metalMat("#2E4E3A", 816), 0, -1.65, 0, 18);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10),
    new THREE.MeshBasicMaterial({ color: "#FFE2A0", fog: false }));
  bulb.position.y = -1.92; lamp.add(bulb);
  const lampLight = new THREE.PointLight("#FFD9A0", 16, 11, 1.7);
  lampLight.position.set(0, -2.0, 0.6); lamp.add(lampLight);
  ups.push((t) => { lamp.rotation.z = Math.sin(t * 1.25) * 0.07; });
  crate(g, -3.3, 0.02, 1.4, 0.95, 0.3);
  barrelProp(g, 3.4, 1.2, 0.95);
  textBoard(g, ["BAROMETER"], "DI BANYAK KOTA", 0, 6.85, -2.2, 3.3);
  ups.push(dustMotes(g, 20, 817));
  return asset(g, 15, 9, 12, combine(ups));
};
// S08b kertas barograf besar tujuh lonjakan, papan 5 hari 7 kali.
export const makeEnvBarograf = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  skyDome(g, "grey");
  const floor = mesh(g, new THREE.CircleGeometry(18, 32), woodMat(), 0, 0, 1);
  floor.rotation.x = -Math.PI / 2; floor.castShadow = false;
  box(g, 15, 8.5, 0.4, plainMat("#BFAE92", 0.94, 851), 0, 4.25, -3.8);
  for (let i = 0; i < 6; i++) {
    box(g, 0.18, 8.5, 0.14, woodMat(true), -6.25 + i * 2.5, 4.25, -3.56);
  }
  const gTex = graphTex();
  floatingBoard(g, gTex, 4.5, 2.81, 0, 3.95, -2.4);
  // penanda merah jalan menyusuri kurva mengikuti u
  const marker = sph(g, 0.17, plainMat("#E83A2E", 0.6, 852), -2.05, 3.3, -2.15);
  marker.castShadow = false;
  ups.push((t, u) => {
    const k = clamp01(u ?? 0);
    const x = -2.05 + k * 4.1;
    const spike = Math.pow(Math.abs(Math.sin(k * Math.PI * 7)), 6);
    marker.position.set(x, 3.32 + spike * 1.12 + Math.sin(t * 6) * 0.03, -2.15);
    marker.scale.setScalar(1 + Math.sin(t * 7) * 0.14);
  });
  box(g, 5.6, 0.18, 1.5, woodMat(true), 0, 1.02, -1.5);
  for (const sx of [-2.5, 2.5]) box(g, 0.18, 1.0, 1.3, woodMat(true), sx, 0.5, -1.5);
  crate(g, -3.2, 0.02, 1.3, 0.95, -0.25);
  barrelProp(g, 3.3, 1.1, 0.95);
  textBoard(g, ["5 HARI"], "TERCATAT 7 KALI", 0, 6.55, -2.4, 3.3);
  ups.push(dustMotes(g, 20, 853));
  return asset(g, 15, 9, 12, combine(ups));
};
// S09 bumi dari jauh, cincin gelombang mengelilingi, counter
// putaran dinamis 0,0x sampai 3,5x mengikuti u shot.
export const makeEnvBumi = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  skyDome(g, "space");
  const eTex = earthTex();
  const earth = new THREE.Mesh(new THREE.SphereGeometry(2.05, 40, 28),
    new THREE.MeshStandardMaterial({ map: eTex, roughness: 0.72, emissive: "#FFFFFF", emissiveMap: eTex, emissiveIntensity: 0.24 }));
  earth.position.set(0, 3.85, -2.6); earth.rotation.z = 0.18; g.add(earth);
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(2.22, 36, 24),
    new THREE.MeshBasicMaterial({ color: "#6FB6D9", transparent: true, opacity: 0.16, fog: false }));
  atmo.position.copy(earth.position); g.add(atmo);
  // cincin gelombang miring mengelilingi bumi, berputar dan berdenyut
  const ringGrp = new THREE.Group(); ringGrp.position.copy(earth.position); g.add(ringGrp);
  const rings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: "#FFF3C4", transparent: true, opacity: 0.85, fog: false, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.45 + i * 0.34, 0.045, 8, 72), mat);
    ring.rotation.x = Math.PI / 2 - 0.42 + i * 0.16;
    ring.rotation.y = i * 0.5;
    ringGrp.add(ring); rings.push(ring);
  }
  // penanda gelombang jalan di cincin terluar
  const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10),
    new THREE.MeshBasicMaterial({ color: "#FFB03A", fog: false }));
  g.add(pulse);
  // counter dinamis di papan atas
  const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 384;
  const ctx = cv.getContext("2d")!;
  const counterTex = new THREE.CanvasTexture(cv);
  counterTex.colorSpace = THREE.SRGBColorSpace; counterTex.anisotropy = 8;
  let lastShown = "";
  const drawCounter = (val: number) => {
    const txt = val.toFixed(1).replace(".", ",") + "x PUTARAN";
    if (txt === lastShown) return;
    lastShown = txt;
    ctx.fillStyle = "#14203A"; ctx.fillRect(0, 0, 1024, 384);
    ctx.strokeStyle = "#F5D98A"; ctx.lineWidth = 10; ctx.strokeRect(22, 22, 980, 340);
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "800 128px Poppins, sans-serif"; ctx.fillStyle = "#F5D98A";
    ctx.fillText(txt, 512, 128);
    ctx.font = "800 56px Poppins, sans-serif"; ctx.fillStyle = "#FFFFFF";
    ctx.fillText("MENGELILINGI BUMI", 512, 282);
    counterTex.needsUpdate = true;
  };
  drawCounter(0);
  floatingBoard(g, counterTex, 3.5, 1.31, 0, 6.9, -1.6);
  deckForeground(g, ups, true);
  ups.push((t, u) => {
    const k = clamp01(u ?? 0);
    earth.rotation.y = t * 0.14 + k * 1.4;
    ringGrp.rotation.y = t * 0.5;
    rings.forEach((ring, i) => {
      const s = 1 + Math.sin(t * 2.4 + i * 2.1) * 0.045;
      ring.scale.set(s, s, 1);
      (ring.material as THREE.MeshBasicMaterial).opacity = 0.55 + Math.sin(t * 2.4 + i * 2.1) * 0.3;
    });
    const a = t * 2.6;
    pulse.position.set(
      earth.position.x + Math.cos(a) * 3.15,
      earth.position.y + Math.sin(a) * 1.35,
      earth.position.z + Math.sin(a) * 1.1,
    );
    drawCounter(k * 3.5);
  });
  ups.push(dustMotes(g, 16, 911));
  return asset(g, 15, 10, 12, combine(ups));
};
// S10 hening di dekat Krakatau: pantai kosong, gelombang tsunami
// mendekat membesar mengikuti u, burung kabur, tanpa cast korban.
export const makeEnvHening = (): Asset3D => {
  const { g, ups } = beachBase(1001, "grey", true);
  volcano(g, -3.4, -8.6, 0.9, 1011, ups, 0.3);
  // dinding gelombang tsunami: badan bertekstur laut, lipatan
  // menggulung, buih crest besar berlapis dan streak buih di muka
  // gelombang, gelombang kedua di belakang, perahu kecil skala.
  const waveGrp = new THREE.Group(); g.add(waveGrp);
  const waveMat = seaMat(true);
  const waveBody = sph(waveGrp, 1, waveMat, 0, -0.35, -0.5);
  waveBody.scale.set(7.4, 2.9, 1.9);
  const waveLip = mesh(waveGrp, new THREE.TorusGeometry(1, 0.34, 12, 40), waveMat, 0, 1.95, 0.95);
  waveLip.scale.set(6.9, 1.05, 1);
  const waveBack = sph(waveGrp, 1, waveMat, -1.6, 0.5, -2.6);
  waveBack.scale.set(6.2, 2.2, 1.5);
  const foamMat = new THREE.MeshBasicMaterial({ color: "#F4FAF6", transparent: true, opacity: 0.94 });
  const foamMat2 = new THREE.MeshBasicMaterial({ color: "#DCEEEA", transparent: true, opacity: 0.8 });
  const crest: THREE.Mesh[] = [];
  const r = rng(1013);
  for (let i = 0; i < 30; i++) {
    const mm = sph(waveGrp, 0.34 + r() * 0.42, i % 2 ? foamMat : foamMat2,
      -6.4 + i * 0.45 + (r() - 0.5) * 0.2, 2.55 + r() * 0.45, 1.0 + (r() - 0.5) * 0.3, 0.8);
    mm.castShadow = false; crest.push(mm);
  }
  for (let row = 0; row < 3; row++) { // streak buih menuruni muka
    for (let i = 0; i < 16; i++) {
      const mm = sph(waveGrp, 0.2 + r() * 0.26, row % 2 ? foamMat2 : foamMat,
        -6 + i * 0.8 + (r() - 0.5) * 0.5, 1.75 - row * 0.62 + (r() - 0.5) * 0.2, 1.32 - row * 0.14, 0.55);
      mm.scale.x *= 1.9; mm.castShadow = false; crest.push(mm);
    }
  }
  // perahu kecil terangkat miring di kaki gelombang, skala terbaca
  const smallBoat = new THREE.Group(); smallBoat.position.set(3.1, 0.55, 2.3);
  smallBoat.rotation.set(0.1, -0.5, 0.34); g.add(smallBoat);
  box(smallBoat, 1.9, 0.5, 0.72, woodMat(true), 0, 0, 0);
  cone(smallBoat, 0.38, 0.9, woodMat(true), 1.3, 0.08, 0, 4).rotation.z = -Math.PI / 2;
  box(smallBoat, 1.95, 0.13, 0.78, plainMat("#8A2E22", 0.9, 1021), 0, 0.28, 0);
  cyl(smallBoat, 0.035, 0.05, 1.7, woodMat(true), -0.2, 0.95, 0, 8).rotation.z = 0.28;
  contact(g, 3.1, 2.3, 1.25, 0.34, 0.06);
  ups.push((t, u) => {
    const k = clamp01(u ?? 0);
    waveGrp.position.set(0, -0.55 + k * 0.8, -4.9 + k * 2.6);
    const s = 0.7 + k * 0.52;
    waveGrp.scale.set(1, s, 1);
    crest.forEach((mm, i) => {
      if (mm.userData.baseY === undefined) mm.userData.baseY = mm.position.y;
      mm.position.y = mm.userData.baseY + Math.sin(t * 3.2 + i * 1.3) * 0.07;
    });
    smallBoat.position.y = 0.55 + Math.sin(t * 2.1) * 0.09 + k * 0.22;
    smallBoat.rotation.z = 0.34 + Math.sin(t * 1.8) * 0.07;
  });
  palm(g, -3.15, 1.6, 4.6, 1014, ups, 0.7);
  palm(g, 3.35, 1.3, 5.0, 1015, ups, 0.85);
  bush(g, -3.0, 2.7, 0.85, 1016);
  bush(g, 3.1, 2.9, 0.9, 1017);
  ups.push(birds(g, 1018, true));
  textBoard(g, ["DI DEKAT KRAKATAU"], "BUKAN SOAL SUARA", 0, 5.65, -1.2, 3.6);
  ups.push(dustMotes(g, 22, 1019, true));
  return asset(g, 15, 9, 12, combine(ups));
};
// S11 pantai rusak hormat: perahu terbalik, rumah rusak, palem
// patah, papan angka korban. Cast berkabung di pasir kering.
export const makeEnvPantaiRusak = (): Asset3D => {
  const { g, ups } = beachBase(1101, "grey", true);
  volcano(g, 4.4, -9.2, 0.7, 1111, ups, 0.18);
  house(g, -3.6, -1.9, 1.2, "#C9BCA2", "#6E5A48", 1112, true);
  house(g, 3.8, -2.2, 1.1, "#BFAE92", "#5E4E42", 1113, true);
  // perahu terbalik di pasir tengah
  const boat = new THREE.Group(); boat.position.set(0.4, 0.32, -0.7);
  boat.rotation.set(0.12, -0.4, Math.PI - 0.16); g.add(boat);
  const hull = box(boat, 3.1, 0.8, 1.15, woodMat(true), 0, 0, 0);
  hull.rotation.z = 0.03;
  const bow = cone(boat, 0.6, 1.4, woodMat(true), 2.1, 0.1, 0, 4);
  bow.rotation.z = -Math.PI / 2; bow.scale.z = 0.85;
  box(boat, 3.15, 0.18, 1.24, plainMat("#8A2E22", 0.9, 1114), 0, 0.42, 0);
  cyl(boat, 0.05, 0.07, 2.6, woodMat(true), -0.4, 1.1, 0, 8).rotation.z = 0.5;
  contact(g, 0.4, -0.7, 1.9, 0.36, 0.06);
  // papan dan tong berserakan, palem patah miring
  const r = rng(1115);
  for (let i = 0; i < 9; i++) {
    const plank = box(g, 1.3 + r() * 0.9, 0.09, 0.34, woodMat(i % 2 === 0),
      -3.4 + r() * 6.8, 0.12, 0.4 + r() * 2.2);
    plank.rotation.y = r() * 2.6; plank.rotation.z = (r() - 0.5) * 0.24;
  }
  barrelProp(g, -2.6, 1.5, 0.9, 0.34, Math.PI / 2 - 0.15);
  barrelProp(g, 2.9, 1.7, 0.85, 0.3, Math.PI / 2 + 0.2);
  crate(g, 2.2, 0.02, 2.6, 0.85, 0.7);
  palm(g, -4.2, 0.8, 4.4, 1116, ups, 1.5);
  palm(g, 4.4, 0.6, 4.8, 1117, ups, 0.5);
  bush(g, -3.1, 2.8, 0.8, 1118);
  bush(g, 3.2, 3.0, 0.85, 1119);
  ups.push(birds(g, 1121));
  textBoard(g, ["36.417"], "ORANG TEWAS", 0, 5.65, -1.2, 3.2, "#241E18", "#EDE6D2");
  ups.push(dustMotes(g, 20, 1120, true));
  return asset(g, 15, 9, 12, combine(ups));
};
