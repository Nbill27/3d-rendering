// assetlib3d.ts - Leang Karampuang INFOIN AJA Short 1080x1920.
// Gua Maros, dinding batu pigmen merah babi hutan dan tiga figur,
// peta Sulawesi, peneliti laser, lapisan kalsit, mulut gua hutan.
// Geometri three.js dari kode saja, tanpa GLB, tanpa gambar AI.
// Realism: presetMaterial noise dirt roughness, contact shadow,
// tekstur canvas prosedural seed tetap. Update deterministik.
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

const rockBase = (g: CanvasRenderingContext2D, r: () => number, w: number, h: number, dark = false) => {
  g.fillStyle = dark ? "#5E4A38" : "#8A7052"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(46,32,20,${0.08 + r() * 0.22})`
      : `rgba(232,214,178,${0.06 + r() * 0.16})`;
    g.beginPath();
    g.ellipse(r() * w, r() * h, 4 + r() * 54, 3 + r() * 30, r() * 3.14, 0, Math.PI * 2);
    g.fill();
  }
  for (let i = 0; i < 90; i++) { // retak dan garis air
    g.strokeStyle = `rgba(40,28,18,${0.16 + r() * 0.30})`;
    g.lineWidth = 1 + r() * 3;
    const x = r() * w, y = r() * h * 0.7;
    g.beginPath(); g.moveTo(x, y);
    g.lineTo(x + (r() - 0.5) * 60, y + 50 + r() * 160); g.stroke();
  }
  for (let i = 0; i < 70; i++) { // kalsit putih tipis
    g.fillStyle = `rgba(244,238,220,${0.10 + r() * 0.24})`;
    g.beginPath();
    g.ellipse(r() * w, r() * h, 8 + r() * 60, 3 + r() * 12, (r() - 0.5) * 0.6, 0, Math.PI * 2);
    g.fill();
  }
};
const rockTex = (dark = false) => ctex("lkRock" + dark, 512, 512,
  (g, r) => rockBase(g, r, 512, 512, dark));

// Lukisan dinding: babi merah besar tampak samping, tiga figur
// mirip manusia, satu memegang tongkat dekat leher babi.
const paintingTex = (faded = false) => ctex("lkPaint" + faded, 1024, 1024, (g, r) => {
  rockBase(g, r, 1024, 1024, false);
  // lukisan diskala 0,62 di tengah dinding: babi terbaca utuh,
  // figur merah terlihat, dinding batu tetap dominan di tepi.
  g.save();
  g.translate(512, 545); g.scale(0.62, 0.62); g.translate(-512, -545);
  const red = faded ? "rgba(150,62,40,0.55)" : "#A83E28";
  const red2 = faded ? "rgba(170,80,50,0.45)" : "#C85A38";
  // badan babi
  g.fillStyle = red;
  g.beginPath();
  g.moveTo(190, 520); g.bezierCurveTo(260, 390, 520, 330, 700, 370);
  g.bezierCurveTo(850, 400, 920, 500, 880, 620);
  g.bezierCurveTo(840, 730, 620, 770, 430, 750);
  g.bezierCurveTo(270, 735, 170, 650, 190, 520);
  g.fill();
  g.fillStyle = red2;
  g.beginPath(); g.ellipse(500, 540, 215, 118, -0.05, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#7A2E20"; g.lineWidth = 12;
  g.beginPath(); g.moveTo(300, 700); g.bezierCurveTo(480, 765, 700, 745, 815, 665); g.stroke();
  // kepala, moncong, telinga
  g.fillStyle = red;
  g.beginPath();
  g.moveTo(790, 410); g.lineTo(930, 450); g.lineTo(985, 565);
  g.lineTo(940, 665); g.lineTo(800, 680); g.lineTo(740, 545); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(800, 430); g.lineTo(765, 315); g.lineTo(865, 350); g.lineTo(875, 455); g.closePath(); g.fill();
  g.fillStyle = "#7A2E20";
  g.beginPath(); g.ellipse(950, 590, 42, 36, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#F4E8C8";
  g.beginPath(); g.moveTo(900, 640); g.lineTo(945, 705); g.lineTo(885, 705); g.lineTo(862, 655); g.closePath(); g.fill();
  g.fillStyle = "#241610";
  g.beginPath(); g.ellipse(855, 510, 15, 19, 0, 0, Math.PI * 2); g.fill();
  // kaki dan ekor
  g.fillStyle = red;
  for (const x of [300, 445, 665, 785]) { g.fillRect(x, 715, 52, 175); g.fillRect(x - 6, 875, 72, 26); }
  g.strokeStyle = red; g.lineWidth = 22; g.lineCap = "round";
  g.beginPath(); g.moveTo(205, 500); g.bezierCurveTo(120, 450, 105, 350, 165, 300); g.stroke();
  // bulu punggung
  g.strokeStyle = "#7A2E20"; g.lineWidth = 9;
  for (let i = 0; i < 22; i++) {
    const x = 285 + i * 27, y = 385 - Math.sin(i / 21 * Math.PI) * 42;
    g.beginPath(); g.moveTo(x, y + 26); g.lineTo(x + 14, y - 30); g.stroke();
  }
  // tiga figur mirip manusia, pigmen sama
  const figure = (x: number, y: number, s: number, arm: number) => {
    g.strokeStyle = red; g.fillStyle = red; g.lineCap = "round";
    g.beginPath(); g.ellipse(x, y, 34 * s, 42 * s, 0, 0, Math.PI * 2); g.fill();
    g.lineWidth = 30 * s;
    g.beginPath(); g.moveTo(x, y + 40 * s); g.lineTo(x, y + 165 * s); g.stroke();
    g.lineWidth = 22 * s;
    g.beginPath(); g.moveTo(x, y + 75 * s); g.lineTo(x + arm * 95 * s, y + 35 * s); g.stroke();
    g.beginPath(); g.moveTo(x, y + 80 * s); g.lineTo(x - arm * 70 * s, y + 140 * s); g.stroke();
    g.beginPath(); g.moveTo(x, y + 165 * s); g.lineTo(x - 58 * s, y + 275 * s); g.stroke();
    g.beginPath(); g.moveTo(x, y + 165 * s); g.lineTo(x + 62 * s, y + 270 * s); g.stroke();
  };
  figure(150, 330, 0.92, 1);
  figure(905, 250, 0.78, -1);
  figure(760, 205, 0.66, -1);
  // tongkat figur kiri ke arah leher babi
  g.strokeStyle = "#6E3A22"; g.lineWidth = 13;
  g.beginPath(); g.moveTo(240, 375); g.lineTo(730, 495); g.stroke();
  // lapisan kalsit tipis di atas pigmen
  for (let i = 0; i < 46; i++) {
    g.fillStyle = `rgba(246,240,222,${0.10 + r() * 0.22})`;
    g.beginPath();
    g.ellipse(180 + r() * 680, 330 + r() * 430, 18 + r() * 80, 4 + r() * 13, (r() - 0.5) * 0.5, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  // cap tangan kecil di sudut
  g.fillStyle = "rgba(150,62,40,0.65)";
  g.beginPath(); g.ellipse(105, 880, 42, 52, 0.2, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    g.ellipse(72 + i * 18, 812 - Math.abs(i - 2) * 9, 9, 34, (i - 2) * 0.18, 0, Math.PI * 2);
    g.fill();
  }
});

const groundTex = (kind: "dirt" | "grass" | "cave") => ctex("lkGround" + kind, 384, 384, (g, r) => {
  g.fillStyle = kind === "grass" ? "#4E7A38" : kind === "cave" ? "#6E563E" : "#7A5A3A";
  g.fillRect(0, 0, 384, 384);
  for (let i = 0; i < 620; i++) {
    g.fillStyle = r() < 0.5 ? `rgba(30,22,14,${0.10 + r() * 0.22})`
      : `rgba(238,226,180,${0.06 + r() * 0.14})`;
    g.beginPath(); g.ellipse(r() * 384, r() * 384, 3 + r() * 20, 2 + r() * 11, r() * 3, 0, Math.PI * 2); g.fill();
  }
  if (kind === "grass") for (let i = 0; i < 800; i++) {
    g.strokeStyle = `rgba(${40 + r() * 50},${110 + r() * 70},44,${0.35 + r() * 0.4})`;
    g.lineWidth = 1.6;
    const x = r() * 384, y = r() * 384;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 7, y - 5 - r() * 9); g.stroke();
  }
});
const woodTex = (dark = false) => ctex("lkWood" + dark, 384, 256, (g, r) => {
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
    for (let i = 0; i < 240; i++) {
      g.fillStyle = `rgba(30,20,10,${0.04 + r() * 0.09})`;
      g.fillRect(r() * 1024, r() * 384, 4 + r() * 24, 2 + r() * 7);
    }
    g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(22, 22, 980, 340);
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
    lines.forEach((line, i) => {
      const size = line.length > 12 ? 100 : line.length > 8 ? 128 : sub ? 144 : 164;
      g.font = `800 ${size}px Poppins, sans-serif`;
      g.fillText(line, 512, sub ? 100 + i * 108 : 192 + (i - (lines.length - 1) / 2) * 138);
    });
    if (sub) { g.font = "800 50px Poppins, sans-serif"; g.fillText(sub, 512, 320); }
  });

// Peta Sulawesi bentuk K: lengan utara, timur, tenggara, selatan.
// Maros di pangkal lengan selatan barat. Label utuh di dalam papan.
const mapSulawesiTex = () => ctex("lkMapSulawesi", 768, 768, (g, r) => {
  const sea = g.createLinearGradient(0, 0, 0, 768);
  sea.addColorStop(0, "#2E7A96"); sea.addColorStop(1, "#1E5A74");
  g.fillStyle = sea; g.fillRect(0, 0, 768, 768);
  g.strokeStyle = "rgba(220,244,246,0.28)"; g.lineWidth = 2;
  for (let i = 1; i < 6; i++) {
    g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 768); g.stroke();
    g.beginPath(); g.moveTo(0, i * 128); g.lineTo(768, i * 128); g.stroke();
  }
  // Kalimantan samar di barat sebagai konteks
  g.fillStyle = "rgba(214,196,150,0.55)";
  g.beginPath(); g.ellipse(28, 360, 105, 230, 0.25, 0, Math.PI * 2); g.fill();
  const sul: Array<[number, number]> = [
    [332, 432], [358, 342], [392, 288], [472, 242], [582, 192],
    [678, 150], [722, 172], [688, 218], [588, 258], [502, 302],
    [468, 352], [562, 362], [662, 392], [716, 442], [674, 488],
    [578, 456], [518, 430], [498, 482], [546, 562], [602, 662],
    [564, 702], [500, 600], [464, 514], [428, 500], [446, 592],
    [456, 702], [398, 726], [364, 610], [348, 518], [312, 468],
  ];
  g.beginPath();
  sul.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
  g.closePath();
  g.fillStyle = "#5E9A44"; g.fill();
  g.strokeStyle = "#23401E"; g.lineWidth = 9; g.stroke();
  g.fillStyle = "rgba(238,226,170,0.35)";
  g.beginPath(); g.ellipse(430, 420, 52, 70, 0.4, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 90; i++) {
    g.fillStyle = `rgba(30,70,26,${0.14 + r() * 0.22})`;
    g.beginPath(); g.ellipse(300 + r() * 380, 150 + r() * 540, 5 + r() * 18, 3 + r() * 10, r() * 3, 0, Math.PI * 2); g.fill();
  }
  // pin Maros di lengan selatan barat
  const px = 378, py = 588;
  g.strokeStyle = "#FFFFFF"; g.lineWidth = 7;
  g.beginPath(); g.moveTo(px, py); g.lineTo(196, 520); g.stroke();
  g.fillStyle = "#E83A2E"; g.strokeStyle = "#FFFFFF"; g.lineWidth = 8;
  g.beginPath(); g.ellipse(px, py, 27, 27, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = "#FFFFFF";
  g.beginPath(); g.ellipse(px, py, 10, 10, 0, 0, Math.PI * 2); g.fill();
  g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "800 64px Poppins, sans-serif";
  g.lineWidth = 12; g.strokeStyle = "rgba(16,40,52,0.9)";
  g.strokeText("SULAWESI", 430, 66); g.fillStyle = "#FFFFFF"; g.fillText("SULAWESI", 430, 66);
  g.font = "800 52px Poppins, sans-serif";
  g.strokeText("MAROS", 178, 478); g.fillText("MAROS", 178, 478);
  g.font = "800 34px Poppins, sans-serif";
  g.strokeText("LEANG KARAMPUANG", 384, 730); g.fillText("LEANG KARAMPUANG", 384, 730);
  // panah utara
  g.fillStyle = "#FFFFFF";
  g.beginPath(); g.moveTo(712, 52); g.lineTo(736, 112); g.lineTo(712, 96); g.lineTo(688, 112); g.closePath(); g.fill();
  g.font = "800 40px Poppins, sans-serif"; g.fillText("U", 712, 140);
  g.strokeStyle = "#17384A"; g.lineWidth = 12; g.strokeRect(8, 8, 752, 752);
});
const skyTex = (top: string, mid: string, bot: string) =>
  ctex("lkSky" + top + mid + bot, 64, 512, (g) => {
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
const rockMat = (dark = false, rx = 2, ry = 2) => cached(`rock${dark}${rx}x${ry}`, () => {
  const tex = rockTex(dark).clone(); tex.needsUpdate = true; tex.repeat.set(rx, ry);
  return new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.8, roughness: 0.97 });
});
const paintingMat = (faded = false) => cached(`paint${faded}`, () => {
  const tex = paintingTex(faded);
  return new THREE.MeshStandardMaterial({
    map: tex, bumpMap: rockTex(false), bumpScale: 0.55, roughness: 0.96,
    emissive: "#FFFFFF", emissiveMap: tex, emissiveIntensity: 0.14,
  });
});
const groundMat = (kind: "dirt" | "grass" | "cave", rx = 6, ry = 6) =>
  cached(`ground${kind}${rx}x${ry}`, () => {
    const tex = groundTex(kind).clone(); tex.needsUpdate = true; tex.repeat.set(rx, ry);
    return new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.45, roughness: 0.97 });
  });
const woodMat = (dark = false) => cached(`wood${dark}`, () => {
  const tex = woodTex(dark).clone(); tex.needsUpdate = true; tex.repeat.set(1, 1);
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

// ---------------------------------------------------------------- nature/cave
function skyDome(g: THREE.Group, top = "#7FB6D9", mid = "#CFE4DA", bot = "#F2E3BC") {
  const m = new THREE.Mesh(new THREE.SphereGeometry(70, 24, 16),
    new THREE.MeshBasicMaterial({ map: skyTex(top, mid, bot), side: THREE.BackSide, fog: false }));
  m.position.y = 6; g.add(m);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(3.4, 28),
    new THREE.MeshBasicMaterial({ color: "#FFF3C4", transparent: true, opacity: 0.9, fog: false }));
  sun.position.set(14, 17, -42); g.add(sun);
  return m;
}
function cloudPuffs(g: THREE.Group, seed: number): Updater {
  const r = rng(seed);
  const mat = new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.88, fog: false });
  const clouds: Array<{ grp: THREE.Group; x: number; ph: number }> = [];
  for (const [cx, cy, cz, cs] of [[-5.2, 6.9, -11, 1.25], [0.4, 7.8, -13, 1.45], [5.6, 6.6, -10.5, 1.1], [-1.8, 6.1, -9.5, 0.95]] as Array<[number, number, number, number]>) {
    const grp = new THREE.Group(); grp.position.set(cx, cy, cz);
    for (let i = 0; i < 5; i++) {
      const m = sph(grp, (0.85 + r() * 0.55) * cs, mat, (i - 2) * 0.95 * cs, (r() - 0.5) * 0.35, (r() - 0.5) * 0.4, 0.52);
      m.castShadow = false; m.receiveShadow = false;
    }
    g.add(grp); clouds.push({ grp, x: cx, ph: r() * 6.28 });
  }
  return (t) => { for (const c of clouds) c.grp.position.x = c.x + Math.sin(t * 0.11 + c.ph) * 0.9; };
}
function rainTree(g: THREE.Group, x: number, z: number, h: number, seed: number, ups?: Updater[]) {
  const r = rng(seed);
  const tree = new THREE.Group(); tree.position.set(x, 0, z); g.add(tree);
  cyl(tree, 0.10 * h * 0.32, 0.20 * h * 0.32, h * 0.58, trunkMat(seed % 7), 0, h * 0.29, 0, 12);
  for (let i = 0; i < 4; i++) {
    const br = cyl(tree, 0.05, 0.09, h * 0.34, trunkMat(seed % 7), (r() - 0.5) * 0.9, h * 0.62, (r() - 0.5) * 0.7, 8);
    br.rotation.z = (r() - 0.5) * 1.15; br.rotation.x = (r() - 0.5) * 0.7;
  }
  const crown = new THREE.Group(); crown.position.y = h * 0.78; tree.add(crown);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + r();
    sph(crown, h * (0.16 + r() * 0.10), leafMat(20 + (seed + i) % 6, i % 3 ? 0x4E7A38 : 0x3E6634),
      Math.cos(a) * h * 0.17, (r() - 0.5) * h * 0.16, Math.sin(a) * h * 0.14, 0.82);
  }
  contact(g, x, z, h * 0.30, 0.30);
  if (ups) ups.push((t) => { crown.rotation.z = Math.sin(t * 0.7 + seed) * 0.022; crown.position.x = Math.sin(t * 0.5 + seed * 2) * 0.05; });
}
function bush(g: THREE.Group, x: number, z: number, s: number, seed: number, y = 0) {
  const r = rng(seed);
  for (let i = 0; i < 5; i++)
    sph(g, s * (0.42 + r() * 0.3), leafMat(30 + (seed + i) % 5, i % 2 ? 0x557F3C : 0x466F38),
      x + (r() - 0.5) * s * 1.2, y + s * (0.32 + r() * 0.25), z + (r() - 0.5) * s * 0.7, 0.78);
  contact(g, x, z, s * 0.85, 0.26, y + 0.02);
}
function rock(g: THREE.Group, x: number, z: number, s: number, seed: number, y = 0) {
  const r = rng(seed);
  const m = mesh(g, new THREE.DodecahedronGeometry(s, 0), stoneMat(seed % 9, 0x8E7A62), x, y + s * 0.55, z);
  m.scale.set(1 + r() * 0.5, 0.72 + r() * 0.4, 0.9 + r() * 0.4);
  m.rotation.set(r() * 0.6, r() * 3.14, r() * 0.4);
  contact(g, x, z, s * 1.25, 0.32, y + 0.02);
  return m;
}
function grassTufts(g: THREE.Group, count: number, seed: number, cz = 0) {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = (r() - 0.5) * 11, z = cz + (r() - 0.5) * 8;
    cone(g, 0.09 + r() * 0.08, 0.34 + r() * 0.4, leafMat(40 + i % 5, 0x5E8A42), x, 0.2, z, 7);
  }
}
function fallingLeaves(g: THREE.Group, count: number, seed: number): Updater {
  const r = rng(seed);
  const mat = new THREE.MeshStandardMaterial({ color: "#C9973A", roughness: 0.9, side: THREE.DoubleSide });
  const leaves: Array<{ m: THREE.Mesh; x: number; z: number; ph: number; sp: number }> = [];
  for (let i = 0; i < count; i++) {
    const m = mesh(g, new THREE.PlaneGeometry(0.16, 0.22), mat, 0, 0, 0);
    m.castShadow = false;
    leaves.push({ m, x: (r() - 0.5) * 8, z: 0.5 + r() * 4.5, ph: r(), sp: 0.10 + r() * 0.10 });
  }
  return (t) => {
    for (const l of leaves) {
      const yy = 6.4 - frac(t * l.sp + l.ph) * 6.2;
      l.m.position.set(l.x + Math.sin(t * 1.3 + l.ph * 9) * 0.35, yy, l.z);
      l.m.rotation.set(t * 1.7 + l.ph * 7, t * 1.1, l.ph * 5);
    }
  };
}
function caveDust(g: THREE.Group, count: number, seed: number): Updater {
  const r = rng(seed);
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const base: Array<[number, number, number, number]> = [];
  for (let i = 0; i < count; i++) {
    const b: [number, number, number, number] = [(r() - 0.5) * 7.5, 0.5 + r() * 5.6, -0.5 + r() * 4.5, r() * 6.28];
    base.push(b); pos.set([b[0], b[1], b[2]], i * 3);
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({
    color: "#FFE9B8", size: 0.055, transparent: true, opacity: 0.75, depthWrite: false,
  }));
  g.add(pts);
  return (t) => {
    const a = geo.getAttribute("position") as THREE.BufferAttribute;
    base.forEach((b, i) => {
      a.setXYZ(i, b[0] + Math.sin(t * 0.35 + b[3]) * 0.28,
        b[1] + Math.sin(t * 0.22 + b[3] * 2) * 0.22, b[2]);
    });
    a.needsUpdate = true;
  };
}
function waterDrips(g: THREE.Group, seed: number): Updater {
  const r = rng(seed);
  const mat = new THREE.MeshStandardMaterial({
    color: "#9AD4E8", roughness: 0.15, transparent: true, opacity: 0.85,
    emissive: "#4A8AA8", emissiveIntensity: 0.35,
  });
  const drops: Array<{ m: THREE.Mesh; x: number; z: number; ph: number }> = [];
  for (let i = 0; i < 9; i++) {
    const m = sph(g, 0.055, mat, 0, 0, 0, 1.7);
    m.castShadow = false;
    drops.push({ m, x: (r() - 0.5) * 6.4, z: 0.6 + r() * 2.6, ph: r() });
  }
  return (t) => {
    for (const d of drops) {
      const yy = 6.8 - frac(t * 0.16 + d.ph) * 6.5;
      d.m.position.set(d.x, yy, d.z);
      const s = yy < 0.5 ? 0.3 : 1;
      d.m.scale.set(s, 1.7 * s, s);
    }
  };
}
function torchFlames(g: THREE.Group, positions: Array<[number, number, number]>): Updater {
  const flames: THREE.Mesh[] = [];
  for (const [x, y, z] of positions) {
    cyl(g, 0.05, 0.07, 1.15, woodMat(true), x, y - 0.55, z, 10);
    const f = cone(g, 0.24, 0.78, new THREE.MeshStandardMaterial({
      color: "#F59A2E", emissive: "#E86A10", emissiveIntensity: 1.5, roughness: 0.6,
    }), x, y + 0.32, z, 12);
    f.castShadow = false;
    const core = cone(g, 0.12, 0.5, new THREE.MeshStandardMaterial({
      color: "#FFE9A8", emissive: "#FFC94A", emissiveIntensity: 1.8, roughness: 0.6,
    }), x, y + 0.24, z, 10);
    core.castShadow = false;
    flames.push(f, core);
    contact(g, x, z, 0.42, 0.3);
  }
  return (t) => {
    flames.forEach((f, i) => {
      const k = 1 + Math.sin(t * 11 + i * 2.4) * 0.16 + Math.sin(t * 23 + i) * 0.07;
      f.scale.set(k, 1 + Math.sin(t * 13 + i * 1.7) * 0.20, k);
      f.rotation.z = Math.sin(t * 7 + i * 3) * 0.10;
    });
  };
}
function stalactites(g: THREE.Group, seed: number, yTop = 7.4, z = -0.6) {
  const r = rng(seed);
  for (let i = 0; i < 15; i++) {
    const x = -4.6 + i * 0.66 + (r() - 0.5) * 0.3;
    const h = 0.8 + r() * 1.7;
    const m = cone(g, 0.20 + r() * 0.22, h, stoneMat(60 + i % 6, 0x9A8468), x, yTop - h / 2, z + (r() - 0.5) * 1.2, 10);
    m.rotation.x = Math.PI;
  }
  for (let i = 0; i < 8; i++) { // stalagmit lantai tepi
    const x = (i % 2 ? 1 : -1) * (2.6 + r() * 1.5);
    cone(g, 0.30 + r() * 0.25, 0.8 + r() * 1.1, stoneMat(70 + i % 5, 0x8E7A62), x, 0.55, 0.4 + r() * 2.4, 10);
  }
}
// Dinding gua melengkung tiga segmen, lukisan di segmen tengah.
function caveWall(g: THREE.Group, faded = false, painting = true) {
  if (painting) {
    const wall = mesh(g, new THREE.PlaneGeometry(7.6, 7.6), paintingMat(faded), 0, 3.8, -1.15);
    wall.castShadow = false;
  } else {
    const wall = mesh(g, new THREE.PlaneGeometry(7.6, 7.6), rockMat(true, 3, 3), 0, 3.8, -1.15);
    wall.castShadow = false;
  }
  for (const sx of [-1, 1]) {
    const side = mesh(g, new THREE.PlaneGeometry(5.4, 7.6), rockMat(sx < 0, 2.4, 3), sx * 5.1, 3.8, 0.4);
    side.rotation.y = -sx * 0.62;
    side.castShadow = false;
    const pillar = cyl(g, 0.55, 0.85, 7.4, stoneMat(sx < 0 ? 81 : 82, 0x8E7A62), sx * 3.55, 3.7, 0.9, 12);
    pillar.rotation.z = sx * 0.05;
  }
  box(g, 11.5, 1.5, 3.4, rockMat(true, 3, 1), 0, 7.85, -0.2); // langit gua
  const floor = mesh(g, new THREE.PlaneGeometry(17, 15), groundMat("cave", 5, 5), 0, 0, 2.6);
  floor.rotation.x = -Math.PI / 2; floor.castShadow = false;
  for (let i = 0; i < 12; i++) {
    const r = rng(900 + i);
    rock(g, (r() - 0.5) * 8.4, 0.2 + r() * 4.6, 0.20 + r() * 0.38, 910 + i);
  }
}
function caveBase(seed: number, faded = false, painting = true): { g: THREE.Group; ups: Updater[] } {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  caveWall(g, faded, painting);
  stalactites(g, seed);
  ups.push(caveDust(g, 130, seed + 1), waterDrips(g, seed + 2));
  return { g, ups };
}
function forestBase(seed: number): { g: THREE.Group; ups: Updater[] } {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  skyDome(g);
  ups.push(cloudPuffs(g, seed), fallingLeaves(g, 16, seed + 3));
  const floor = mesh(g, new THREE.PlaneGeometry(24, 20), groundMat("grass", 7, 7), 0, 0, 1.5);
  floor.rotation.x = -Math.PI / 2; floor.castShadow = false;
  const path = mesh(g, new THREE.PlaneGeometry(3.4, 13), groundMat("dirt", 2, 6), 0, 0.015, 2.2);
  path.rotation.x = -Math.PI / 2; path.castShadow = false;
  grassTufts(g, 46, seed + 5, 1.5);
  return { g, ups };
}
function textBoard(g: THREE.Group, lines: string[], sub: string | undefined,
  x: number, y: number, z: number, w = 2.7, bg = "#2E4A3A", fg = "#F5E8C8") {
  const h = w * 0.375;
  const board = mesh(g, new THREE.BoxGeometry(w, h, 0.10),
    new THREE.MeshStandardMaterial({ map: boardTex("lkBoard" + lines.join("|") + sub, lines, bg, fg, sub), roughness: 0.9 }),
    x, y, z);
  board.castShadow = true;
  for (const sx of [-1, 1])
    cyl(g, 0.055, 0.07, y, woodMat(true), x + sx * w * 0.38, y / 2, z - 0.16, 10);
  contact(g, x, z, w * 0.42, 0.28);
  return board;
}

// ---------------------------------------------------------------- envs
export const makeEnvFrame1 = (): Asset3D => {
  const { g, ups } = caveBase(101);
  ups.push(torchFlames(g, [[-2.45, 1.55, 2.1], [2.45, 1.55, 2.1]]));
  // sapuan cahaya hangat di lukisan
  const sweep = mesh(g, new THREE.PlaneGeometry(1.5, 6.4),
    new THREE.MeshBasicMaterial({ color: "#FFD98A", transparent: true, opacity: 0.13, depthWrite: false }),
    -2.6, 3.8, -1.02);
  sweep.castShadow = false; sweep.receiveShadow = false;
  ups.push((t) => { sweep.position.x = -2.8 + frac(t * 0.07) * 5.6; });
  return asset(g, 10, 8.6, 8, combine(ups));
};
export const makeEnvDindingGlide = (): Asset3D => {
  const { g, ups } = caveBase(202);
  ups.push(torchFlames(g, [[2.55, 1.5, 2.4]]));
  // pigmen kasar: bintik merah menonjol di dinding dekat kamera
  const r = rng(207);
  for (let i = 0; i < 26; i++)
    sph(g, 0.05 + r() * 0.07, plainMat(i % 2 ? "#A83E28" : "#C85A38", 0.95, 210 + i),
      (r() - 0.5) * 6.2, 1.6 + r() * 4.6, -1.04, 0.45).castShadow = false;
  return asset(g, 10, 8.6, 8, combine(ups));
};
export const makePropPetaSulawesi = (): Asset3D => {
  const g = new THREE.Group();
  const board = mesh(g, new THREE.BoxGeometry(3.55, 3.55, 0.12),
    new THREE.MeshStandardMaterial({ map: mapSulawesiTex(), roughness: 0.88,
      emissive: "#FFFFFF", emissiveMap: mapSulawesiTex(), emissiveIntensity: 0.16 }),
    0, 3.05, 0);
  board.castShadow = true;
  box(g, 3.75, 0.18, 0.22, woodMat(true), 0, 4.92, -0.04);
  box(g, 3.75, 0.18, 0.22, woodMat(true), 0, 1.18, -0.04);
  for (const sx of [-1, 1]) {
    cyl(g, 0.075, 0.095, 1.35, woodMat(true), sx * 1.45, 0.62, -0.22, 10);
    contact(g, sx * 1.45, -0.1, 0.42, 0.3);
  }
  // pin berkedip di Maros, posisi relatif papan
  const pin = sph(g, 0.13, new THREE.MeshStandardMaterial({
    color: "#FF3A2E", emissive: "#E83A2E", emissiveIntensity: 1.2, roughness: 0.4,
  }), -0.62, 2.42, 0.14);
  pin.castShadow = false;
  return asset(g, 3.8, 5.1, 0.6, (t) => {
    const k = 1 + Math.sin(t * 5.2) * 0.28;
    pin.scale.set(k, k, k);
  });
};
export const makeEnvPeta = (): Asset3D => {
  const { g, ups } = forestBase(303);
  // tebing karst Maros di belakang peta
  for (const [x, h, s] of [[-4.6, 7.6, 2.2], [4.7, 8.4, 2.5], [0, 6.4, 3.2]] as Array<[number, number, number]>) {
    const cliff = mesh(g, new THREE.CylinderGeometry(s * 0.62, s, h, 9), rockMat(false, 2, 3), x, h / 2, -5.4);
    cliff.scale.z = 0.72;
    for (let i = 0; i < 5; i++)
      sph(g, 0.55 + (i % 3) * 0.2, leafMat(310 + i, 0x4E7A38), x + (i - 2) * 0.55, h + 0.25, -5.2, 0.75);
  }
  rainTree(g, -4.3, -0.6, 5.9, 321, ups);
  rainTree(g, 4.4, -0.8, 6.3, 322, ups);
  bush(g, -2.5, 2.8, 0.85, 323); bush(g, 2.6, 3.0, 0.9, 324);
  rock(g, -2.1, 3.8, 0.42, 325); rock(g, 2.2, 4.1, 0.36, 326);
  return asset(g, 12, 9, 12, combine(ups));
};
export const makeEnvTongkat = (): Asset3D => {
  const { g, ups } = caveBase(404);
  ups.push(torchFlames(g, [[-2.55, 1.5, 2.5], [2.6, 1.45, 1.4]]));
  return asset(g, 10, 8.6, 8, combine(ups));
};
export const makeEnvAksiKepala = (): Asset3D => {
  const { g, ups } = caveBase(505);
  ups.push(torchFlames(g, [[-2.6, 1.6, 2.8], [0.2, 1.35, 3.6], [2.6, 1.6, 2.8]]));
  return asset(g, 10, 8.6, 8, combine(ups));
};
export const makeEnvJedaKalsit = (): Asset3D => {
  const { g, ups } = caveBase(606);
  // lapisan mineral menyala menyapu lukisan saat jeda
  const glow = mesh(g, new THREE.PlaneGeometry(6.9, 4.9),
    new THREE.MeshBasicMaterial({ color: "#FFF3D0", transparent: true, opacity: 0.0, depthWrite: false }),
    0, 4.0, -1.0);
  glow.castShadow = false; glow.receiveShadow = false;
  const r = rng(612);
  const streaks: THREE.Mesh[] = [];
  for (let i = 0; i < 12; i++) {
    const m = mesh(g, new THREE.PlaneGeometry(0.9 + r() * 1.6, 0.10),
      new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.25, depthWrite: false }),
      (r() - 0.5) * 5.6, 2.4 + r() * 3.6, -0.98);
    m.castShadow = false; m.receiveShadow = false;
    streaks.push(m);
  }
  ups.push((t, u) => {
    const k = clamp01(u ?? 0);
    (glow.material as THREE.MeshBasicMaterial).opacity = 0.05 + k * 0.16 + Math.sin(t * 2.2) * 0.025;
    streaks.forEach((m, i) => {
      (m.material as THREE.MeshBasicMaterial).opacity = 0.12 + k * 0.4 + Math.sin(t * 3 + i * 1.9) * 0.08;
    });
  });
  ups.push(torchFlames(g, [[-2.5, 1.45, 2.6]]));
  return asset(g, 10, 8.6, 8, combine(ups));
};
export const makeEnvLaser = (): Asset3D => {
  const { g, ups } = caveBase(707);
  // tripod alat ukur di kanan, berkas laser menyapu titik di lukisan
  const tripod = new THREE.Group(); tripod.position.set(1.42, 0, 2.9); g.add(tripod);
  for (let i = 0; i < 3; i++) {
    const leg = cyl(tripod, 0.045, 0.06, 2.05, plainMat("#2E3438", 0.55, 710 + i),
      Math.cos(i * 2.1) * 0.42, 0.98, Math.sin(i * 2.1) * 0.42, 10);
    leg.rotation.z = Math.cos(i * 2.1) * 0.34;
    leg.rotation.x = -Math.sin(i * 2.1) * 0.34;
  }
  box(tripod, 0.72, 0.5, 0.55, plainMat("#2E4A5E", 0.5, 714), 0, 2.12, 0);
  box(tripod, 0.5, 0.3, 0.06, plainMat("#7FD4D4", 0.3, 715), 0, 2.16, 0.31);
  contact(g, 1.42, 2.9, 0.85, 0.34);
  const beamMat = new THREE.MeshBasicMaterial({
    color: "#FF4A3A", transparent: true, opacity: 0.85, depthWrite: false,
  });
  const beam = mesh(g, new THREE.CylinderGeometry(0.045, 0.045, 1, 8), beamMat, 0, 0, 0);
  beam.castShadow = false; beam.receiveShadow = false;
  const dot = sph(g, 0.17, new THREE.MeshBasicMaterial({ color: "#FF6A5A" }), 0, 4, -0.96);
  dot.castShadow = false;
  const ring = mesh(g, new THREE.TorusGeometry(0.42, 0.05, 10, 32),
    new THREE.MeshBasicMaterial({ color: "#FFD98A", transparent: true, opacity: 0.9 }), 0, 4, -0.94);
  ring.castShadow = false;
  textBoard(g, ["LASER", "KALSIT"], "UKUR LAPISAN TIPIS", -1.28, 5.05, 0.7, 2.05, "#17384A", "#BFEFF2");
  ups.push((t, u) => {
    const k = clamp01(u ?? 0);
    const tx = -1.7 + k * 3.4 + Math.sin(t * 1.4) * 0.16;
    const ty = 3.1 + Math.sin(k * Math.PI * 2.2) * 1.05;
    const from = new THREE.Vector3(1.42, 2.2, 2.75);
    const to = new THREE.Vector3(tx, ty, -0.96);
    const mid = from.clone().add(to).multiplyScalar(0.5);
    beam.position.copy(mid);
    beam.scale.set(1, from.distanceTo(to), 1);
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0),
      to.clone().sub(from).normalize());
    dot.position.set(tx, ty, -0.96);
    ring.position.set(tx, ty, -0.94);
    const rs = 1 + Math.sin(t * 6) * 0.18;
    ring.scale.set(rs, rs, 1);
  });
  ups.push(torchFlames(g, [[-2.6, 1.4, 3.0]]));
  return asset(g, 10, 8.6, 8, combine(ups));
};
export const makeEnvLapisanKalsit = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  const floor = mesh(g, new THREE.PlaneGeometry(17, 15), groundMat("cave", 5, 5), 0, 0, 2.6);
  floor.rotation.x = -Math.PI / 2; floor.castShadow = false;
  // potongan batu raksasa: strata, pigmen merah, kalsit menyala
  const layers: Array<[number, number, string, number]> = [
    [6.9, 1.15, "#8A7052", 801], [5.75, 0.95, "#A88A66", 802],
    [4.85, 0.72, "#E8DCC2", 803], [4.12, 0.62, "#A83E28", 804],
    [3.45, 0.78, "#7A5E42", 805], [2.62, 0.95, "#93765A", 806],
    [1.62, 1.05, "#6E563E", 807],
  ];
  let calcite: THREE.Mesh | null = null;
  layers.forEach(([y, h, col, seed], i) => {
    const m = box(g, 7.4 - i * 0.12, h, 1.5, i === 3 ? plainMat(col, 0.95, seed) : rockMat(i % 2 === 0, 3, 1),
      (i % 2 ? 0.12 : -0.10), y, -1.1);
    m.rotation.z = (i % 2 ? 1 : -1) * 0.012;
    if (i === 2) calcite = m;
  });
  // label strata utuh di kiri dan kanan, tidak ketutup cast tengah
  textBoard(g, ["KALSIT"], "DI ATAS PIGMEN", -1.32, 5.45, 0.55, 1.95, "#5E4A2E", "#FFF3D0");
  textBoard(g, ["PIGMEN"], "MERAH", 1.32, 5.45, 0.55, 1.95, "#6E2A1E", "#FFE0C8");
  stalactites(g, 808, 8.3, 0.2);
  ups.push(caveDust(g, 110, 809), waterDrips(g, 810));
  const glow = mesh(g, new THREE.PlaneGeometry(7.2, 0.85),
    new THREE.MeshBasicMaterial({ color: "#FFF3D0", transparent: true, opacity: 0.18, depthWrite: false }),
    0, 4.85, -0.28);
  glow.castShadow = false; glow.receiveShadow = false;
  ups.push((t, u) => {
    const k = clamp01(u ?? 0);
    (glow.material as THREE.MeshBasicMaterial).opacity = 0.10 + k * 0.30 + Math.sin(t * 3.1) * 0.05;
    if (calcite) calcite.scale.y = 1 + k * 0.35;
  });
  return asset(g, 10, 8.8, 8, combine(ups));
};
export const makeEnvDindingKosong = (): Asset3D => {
  const { g, ups } = caveBase(909, true, true);
  // cap tangan samar saja, kontras dengan adegan penuh tokoh
  const r = rng(915);
  for (let i = 0; i < 7; i++) {
    const m = sph(g, 0.30 + r() * 0.18,
      new THREE.MeshStandardMaterial({ color: "#9A5A40", roughness: 0.97, transparent: true, opacity: 0.55 }),
      (r() - 0.5) * 5.8, 2.4 + r() * 3.4, -1.06, 1.25);
    m.scale.z = 0.18; m.castShadow = false;
  }
  // lapisan batu horizontal + pigmen samar + cahaya obor dua sisi
  for (let i = 0; i < 5; i++) {
    const band = box(g, 7.5, 0.34, 0.16, stoneMat(920 + i, i % 2 ? 0x9A8468 : 0x7A6248),
      0, 1.5 + i * 1.35, -1.02);
    band.rotation.z = (i % 2 ? 1 : -1) * 0.014;
  }
  const wash = mesh(g, new THREE.PlaneGeometry(5.6, 4.6),
    new THREE.MeshBasicMaterial({ color: "#FFD98A", transparent: true, opacity: 0.12, depthWrite: false }),
    0, 3.9, -0.94);
  wash.castShadow = false; wash.receiveShadow = false;
  ups.push((t) => {
    (wash.material as THREE.MeshBasicMaterial).opacity =
      0.10 + Math.sin(t * 8.5) * 0.03 + Math.sin(t * 21) * 0.015;
  });
  textBoard(g, ["DINDING", "LAIN"], "SEPI", 1.3, 5.15, 0.6, 1.95, "#3A342C", "#D8CFB8");
  ups.push(torchFlames(g, [[-2.55, 1.4, 2.8], [2.55, 1.4, 2.8]]));
  return asset(g, 10, 8.6, 8, combine(ups));
};
export const makeEnvAdeganHidup = (): Asset3D => {
  const { g, ups } = caveBase(1010, true, true);
  ups.push(torchFlames(g, [[-2.6, 1.55, 2.7], [2.6, 1.55, 2.7]]));
  return asset(g, 10, 8.6, 8, combine(ups));
};
export const makeEnvMulutGua = (): Asset3D => {
  const { g, ups } = forestBase(1111);
  // muka tebing karst lebar, mulut gua melengkung (arch) di tengah,
  // hutan rapat dua sisi, cahaya luar menyapu mulut gua.
  const face = box(g, 10.5, 9.4, 2.2, rockMat(false, 3.2, 3.2), 0, 4.7, -4.3);
  face.castShadow = false;
  for (let i = 0; i < 7; i++)
    sph(g, 0.62 + (i % 3) * 0.26, leafMat(1120 + i, 0x4E7A38),
      (i - 3) * 1.35, 9.55, -3.9, 0.72);
  const arch = (w: number, h: number, mat: THREE.Material, z: number) => {
    const sh = new THREE.Shape();
    sh.moveTo(-w / 2, 0); sh.lineTo(-w / 2, h - w / 2);
    sh.absarc(0, h - w / 2, w / 2, Math.PI, 0, true);
    sh.lineTo(w / 2, 0); sh.closePath();
    const m = mesh(g, new THREE.ShapeGeometry(sh, 24), mat, 0, 0, z);
    m.castShadow = false; m.receiveShadow = false;
    return m;
  };
  arch(4.7, 6.1, stoneMat(1135, 0x6E563E), -3.16);
  arch(4.05, 5.6, new THREE.MeshStandardMaterial({ color: "#241811", roughness: 1 }), -3.10);
  const inner = arch(3.35, 5.0, new THREE.MeshStandardMaterial({
    color: "#453322", roughness: 1, emissive: "#E8861C", emissiveIntensity: 0.15,
  }), -3.04);
  // lukisan babi terbaca di dinding dalam mulut gua
  const mini = mesh(g, new THREE.PlaneGeometry(3.1, 3.1), paintingMat(false), 0, 2.75, -2.98);
  mini.castShadow = false;
  // stalaktit menggantung di bibir arch + sulur daun
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * 0.58;
    const m = cone(g, 0.17, 0.75 + (3 - Math.abs(i - 3)) * 0.22,
      stoneMat(1150 + i, 0x9A8468), x, 5.35 - Math.abs(i - 3) * 0.30, -2.9, 10);
    m.rotation.x = Math.PI;
    const vine = cyl(g, 0.035, 0.05, 1.5 + (i % 3) * 0.5, leafMat(1160 + i, 0x466F38),
      x + 0.28, 4.9 - Math.abs(i - 3) * 0.3, -2.82, 7);
    vine.rotation.z = (i - 3) * 0.05;
    sph(g, 0.30, leafMat(1170 + i, 0x557F3C), x + 0.28, 4.05 - Math.abs(i - 3) * 0.3, -2.8, 0.8);
  }
  for (const sx of [-1, 1]) {
    rainTree(g, sx * 3.9, 1.4, 7.6, 1140 + (sx > 0 ? 1 : 0), ups);
    rainTree(g, sx * 4.6, -1.6, 6.4, 1142 + (sx > 0 ? 1 : 0), ups);
    bush(g, sx * 2.65, 1.1, 1.0, 1130 + (sx > 0 ? 1 : 0));
    bush(g, sx * 3.3, 3.4, 0.85, 1132 + (sx > 0 ? 1 : 0));
    rock(g, sx * 2.05, 3.7, 0.48, 1160 + (sx > 0 ? 1 : 0));
  }
  grassTufts(g, 40, 1180, 2.6);
  // sapuan cahaya matahari di mulut gua
  const sweep = mesh(g, new THREE.PlaneGeometry(1.6, 6.2),
    new THREE.MeshBasicMaterial({ color: "#FFF0B8", transparent: true, opacity: 0.14, depthWrite: false }),
    -1.8, 3.1, -2.86);
  sweep.castShadow = false; sweep.receiveShadow = false;
  textBoard(g, ["MAROS", "SULAWESI"], "BUKAN EROPA", -1.34, 4.35, 0.9, 2.0, "#23401E", "#EAF5D8");
  ups.push((t) => {
    (inner.material as THREE.MeshStandardMaterial).emissiveIntensity =
      0.13 + Math.sin(t * 9.5) * 0.05 + Math.sin(t * 23) * 0.02;
    sweep.position.x = -2.1 + frac(t * 0.06) * 4.2;
  });
  return asset(g, 12, 10, 12, combine(ups));
};
