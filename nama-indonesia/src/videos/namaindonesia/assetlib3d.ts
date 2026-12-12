// assetlib3d.ts - ASSET-FIRST Phase 3 Nama Indonesia.
// Real three.js geometry from code only: no Blender, no GLB, no AI images.
// Canvas textures from code for surfaces/text only; every form is a mesh.
// Wide text plates/banners use 1024x384 canvas on wide planes (Tan Malaka
// lesson: portrait text on a wide plane gets squashed).
// Contract: builders return { g, update, frame }, origin at floor y=0.
// update(t) is a pure function of t seconds (no accumulation).
// On-screen numbers only: 1847, 1850, 1884, 1894, 1928, 1945,
// 28 Oktober 1928, 17 Agustus 1945 (script_panjang.md).
import * as THREE from "three";

export type Asset3D = {
  g: THREE.Group;
  update: (t: number) => void;
  frame: { w: number; h: number; d: number };
};
const asset = (g: THREE.Group, w: number, h: number, d: number, update: (t: number) => void = () => {}): Asset3D => ({ g, update, frame: { w, h, d } });
const rng = (seed: number) => { let s = (seed * 9301 + 49297) % 233280 || 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
const frac = (v: number) => v - Math.floor(v);

const texCache = new Map<string, THREE.CanvasTexture>();
const ctex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void) => {
  let t = texCache.get(key);
  if (!t) {
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    draw(cv.getContext("2d")!, rng(key.length * 131 + key.charCodeAt(0) * 17));
    t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; texCache.set(key, t);
  }
  return t;
};
const woodTex = (dark = false) => ctex(dark ? "niWoodDark" : "niWood", 512, 256, (g, r) => {
  g.fillStyle = dark ? "#4A2A1A" : "#7A4A22"; g.fillRect(0, 0, 512, 256);
  for (let p = 0; p < 4; p++) {
    g.fillStyle = dark ? ["#54321E", "#462816", "#5C3820", "#4E2E1A"][p] : ["#86562A", "#74461F", "#8F5E2E", "#7A4A22"][p];
    g.fillRect(0, p * 64, 512, 64);
    g.strokeStyle = "rgba(40,22,8,0.45)"; g.lineWidth = 2;
    for (let k = 0; k < 8; k++) { const y = p * 64 + 6 + r() * 52; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(150, y + (r() - 0.5) * 9, 340, y + (r() - 0.5) * 9, 512, y + (r() - 0.5) * 6); g.stroke(); }
    g.fillStyle = "rgba(0,0,0,0.55)"; g.fillRect(0, p * 64, 512, 3);
  }
});
const thatchTex = () => ctex("niThatch", 512, 512, (g, r) => {
  g.fillStyle = "#2E2118"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2400; i++) {
    const x = r() * 512, y = r() * 512, l = 26 + r() * 44;
    g.strokeStyle = ["#453322", "#241810", "#57402A", "#33241A"][Math.floor(r() * 4)];
    g.lineWidth = 2 + r() * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 10, y + l); g.stroke();
  }
});
const paperTex = (key: string, word?: string) => ctex(key, 512, 640, (g, r) => {
  g.fillStyle = "#F4EDDC"; g.fillRect(0, 0, 512, 640);
  g.strokeStyle = "rgba(90,70,40,0.5)"; g.lineWidth = 3; g.strokeRect(28, 28, 456, 584);
  g.fillStyle = "rgba(60,45,28,0.75)";
  for (let row = 0; row < 13; row++) {
    const y = 96 + row * 38; let x = 58;
    while (x < 400) { const w = 34 + r() * 74; g.fillRect(x, y, Math.min(w, 454 - x), 9); x += w + 18; }
  }
  if (word) {
    g.fillStyle = "#8A2A22"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "800 64px Poppins, Arial, sans-serif"; g.fillText(word, 256, 66);
  }
});
// Portrait cover texture, only on portrait planes (journal cover).
const coverTex = (key: string, lines: string[], bg: string, fg: string, sub?: string) => ctex(key, 640, 800, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 640, 800);
  g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(36, 36, 568, 728);
  g.lineWidth = 2; g.strokeRect(56, 56, 528, 688);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  let y = 210;
  for (const ln of lines) { g.font = `800 ${ln.length > 8 ? 58 : 84}px Poppins, Arial, sans-serif`; g.fillText(ln, 320, y); y += 118; }
  g.beginPath(); g.arc(320, 540, 52, 0, Math.PI * 2); g.lineWidth = 5; g.stroke();
  g.font = "800 44px Poppins, Arial, sans-serif"; g.fillText("?", 320, 544);
  if (sub) { g.font = "800 76px Poppins, Arial, sans-serif"; g.fillText(sub, 320, 676); }
});
// Wide plate/banner texture 1024x384, only on wide planes.
const wideTextTex = (key: string, lines: string[], bg: string, fg: string, sub?: string) => ctex(key, 1024, 384, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 384);
  g.strokeStyle = fg; g.lineWidth = 7; g.strokeRect(28, 28, 968, 328);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  const n = lines.length + (sub ? 1 : 0);
  let y = 192 - (n - 1) * 62;
  for (const ln of lines) { g.font = `800 ${ln.length > 11 ? 88 : 118}px Poppins, Arial, sans-serif`; g.fillText(ln, 512, y); y += 124; }
  if (sub) { g.font = `800 ${sub.length > 11 ? 60 : 72}px Poppins, Arial, sans-serif`; g.fillText(sub, 512, y); }
});
const letterTex = (ch: string, bg: string, fg: string) => ctex("niLetter" + ch + bg, 256, 256, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(18, 18, 220, 220);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "800 168px Poppins, Arial, sans-serif"; g.fillText(ch, 128, 138);
});
const M = (color: string, rough = 0.92) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.02 });
const MT = (map: THREE.Texture, rough = 0.95) => new THREE.MeshStandardMaterial({ map, roughness: rough, metalness: 0.02 });
function box(g: THREE.Group, w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0, ry = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function cyl(g: THREE.Group, rt: number, rb: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 18) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function cone(g: THREE.Group, r: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 20) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function sph(g: THREE.Group, r: number, mat: THREE.Material, x = 0, y = 0, z = 0, sy = 1) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat);
  m.position.set(x, y, z); m.scale.y = sy; m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function prismRoof(g: THREE.Group, w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) {
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, 0); shape.lineTo(w / 2, 0); shape.lineTo(0, h); shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false });
  geo.translate(0, 0, -d / 2);
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function tree(g: THREE.Group, x: number, z: number, h: number, leaf: string, seed: number) {
  const r = rng(seed);
  const trunk = cyl(g, 0.09, 0.16, h * 0.62, MT(woodTex(true)), x, h * 0.31, z, 10);
  trunk.rotation.z = (r() - 0.5) * 0.14;
  for (let i = 0; i < 5; i++) sph(g, h * (0.20 + r() * 0.08), M(leaf), x + (r() - 0.5) * h * 0.36, h * (0.72 + r() * 0.2), z + (r() - 0.5) * h * 0.3, 0.82);
}
function palm(g: THREE.Group, x: number, z: number, h: number, lean: number, seed: number) {
  const r = rng(seed); const fronds: Array<{ m: THREE.Mesh; rx: number }> = [];
  const trunk = cyl(g, 0.09, 0.17, h, MT(woodTex(true)), x, h / 2, z, 10); trunk.rotation.z = lean;
  const topX = x - Math.sin(lean) * h * 0.92, topY = Math.cos(lean) * h * 0.98;
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + r() * 0.3;
    const f = cone(g, 0.15, h * 0.52, M(i % 2 ? "#3E7A34" : "#356B2E"), topX + Math.cos(a) * h * 0.2, topY + h * 0.07, z + Math.sin(a) * h * 0.2, 6);
    f.rotation.set(Math.sin(a) * 1.18, 0, -Math.cos(a) * 1.18); f.scale.z = 0.35;
    fronds.push({ m: f, rx: f.rotation.x });
  }
  for (let i = 0; i < 4; i++) sph(g, 0.15, M("#6A7A34"), topX + (i % 2) * 0.24 - 0.12, topY - 0.16, z + Math.floor(i / 2) * 0.24 - 0.12);
  return fronds;
}
function flagMesh(w: number, h: number) {
  const geo = new THREE.PlaneGeometry(w, h, 24, 10);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors: number[] = [];
  const red = new THREE.Color("#B82A2A"), white = new THREE.Color("#F6F1E2");
  for (let i = 0; i < pos.count; i++) { const c = pos.getY(i) > 0 ? red : white; colors.push(c.r, c.g, c.b); }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.9 });
  const m = new THREE.Mesh(geo, mat); m.castShadow = true;
  const base = Float32Array.from(pos.array as Float32Array);
  const update = (t: number) => {
    for (let i = 0; i < pos.count; i++) {
      const bx = base[i * 3], by = base[i * 3 + 1];
      const k = (bx + w / 2) / w;
      pos.setZ(i, Math.sin(bx * 3.2 - t * 5.2) * 0.09 * k + Math.sin(by * 4 - t * 3.4) * 0.03 * k);
    }
    pos.needsUpdate = true; geo.computeVertexNormals();
  };
  return { m, update };
}
function oilLamp(g: THREE.Group, x: number, y: number, z: number, s = 1) {
  cyl(g, 0.13 * s, 0.19 * s, 0.3 * s, M("#9A4A2A"), x, y + 0.15 * s, z, 14);
  cyl(g, 0.05 * s, 0.08 * s, 0.16 * s, M("#C9A227", 0.45), x, y + 0.36 * s, z, 12);
  const flame = cone(g, 0.075 * s, 0.32 * s, new THREE.MeshBasicMaterial({ color: "#F5A623" }), x, y + 0.58 * s, z, 12);
  flame.castShadow = false;
  const update = (t: number) => {
    flame.scale.set(1 + Math.sin(t * 11 + x) * 0.16, 1 + Math.sin(t * 13.7 + z) * 0.2, 1);
    flame.rotation.z = Math.sin(t * 9 + x * 3) * 0.09;
  };
  return update;
}
function smokeColumn(s: number, seed: number, tint: string, rise: number) {
  const g = new THREE.Group(); const puffs: THREE.Mesh[] = [];
  const r = rng(seed); const jitter = Array.from({ length: 16 }, () => r() - 0.5);
  for (let i = 0; i < 16; i++) {
    const mat = new THREE.MeshStandardMaterial({ color: tint, transparent: true, opacity: 0.34, roughness: 1, depthWrite: false });
    const p = sph(g, 0.3, mat, 0, 0, 0, 0.82); p.castShadow = false; puffs.push(p);
  }
  g.scale.setScalar(s);
  const update = (t: number) => {
    puffs.forEach((p, i) => {
      const k = frac(t * 0.15 + i / puffs.length);
      p.position.set(Math.sin(k * 7 + i * 1.7) * 0.36 * k + jitter[i] * 0.3 * k, k * rise, Math.cos(k * 5 + i) * 0.2 * k);
      const sc = 0.55 + k * 1.8; p.scale.set(sc, sc * 0.82, sc);
      (p.material as THREE.MeshStandardMaterial).opacity = 0.38 * (1 - k) * Math.min(1, k * 6);
    });
  };
  return { g, update };
}
const starGeo = () => {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 === 0 ? 0.30 : 0.13;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
  }
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, { depth: 0.09, bevelEnabled: false });
};

// Siluet pulau Indonesia (iterasi poligon rev3 2026-12-12, digambar
// ulang mengikuti geografi asli lalu distilisasi supaya dikenali
// tanpa label, terverifikasi rasterisasi poligon lokal PIL di
// stills/map-polygon-check-rev3.png): u ke timur, v ke selatan.
// Sumatra lebar di utara (ujung Aceh miring, pantai timur berlekuk
// Medan-Riau-Jambi) menyempit melengkung ke ujung selatan Lampung.
// Kalimantan pantai barat laut diagonal datar miring, sudut timur
// laut Kudat tegas, pantai timur cekung, semenanjung tenggara
// Balikpapan, pantai selatan berlekuk, barat daya menonjol. Jawa
// pantai utara lurus horizontal, pantai selatan bergerigi, barat
// tebal timur menyempit runcing. Sulawesi K lengan kurus dua kaki
// selatan terpisah celah laut. Papua kepala burung kecil terpisah
// leher sempit, badan utama memanjang timur-barat pantai selatan
// lurus ujung timur runcing. Pulau kecil Nusa Tenggara dan Maluku
// bentuk tidak beraturan, bukan oval seragam.
const ISLAND_POLYS: Record<string, Array<[number, number]>> = {
  sumatra: [[0.02,0.10],[0.10,0.02],[0.24,0.04],[0.40,0.11],[0.43,0.21],[0.62,0.30],[0.62,0.41],[0.76,0.51],[0.74,0.61],[0.86,0.73],[0.92,0.88],[0.84,0.99],[0.72,0.92],[0.62,0.80],[0.48,0.66],[0.37,0.52],[0.27,0.38],[0.18,0.26],[0.10,0.18]],
  kalimantan: [[0.04,0.58],[0.08,0.50],[0.14,0.44],[0.24,0.39],[0.36,0.30],[0.46,0.22],[0.58,0.14],[0.70,0.07],[0.80,0.05],[0.90,0.17],[0.94,0.31],[0.82,0.44],[0.80,0.56],[0.88,0.72],[0.89,0.84],[0.75,0.89],[0.58,0.84],[0.42,0.91],[0.26,0.86],[0.13,0.81],[0.05,0.72]],
  jawa: [[0.01,0.52],[0.05,0.24],[0.16,0.17],[0.32,0.12],[0.47,0.15],[0.62,0.12],[0.73,0.20],[0.86,0.28],[0.98,0.44],[0.90,0.58],[0.76,0.70],[0.60,0.84],[0.48,0.68],[0.34,0.86],[0.25,0.66],[0.12,0.84],[0.05,0.74]],
  sulawesi: [[0.28,0.30],[0.38,0.17],[0.58,0.08],[0.82,0.03],[0.98,0.07],[0.85,0.15],[0.63,0.19],[0.47,0.30],[0.60,0.35],[0.84,0.39],[0.98,0.49],[0.83,0.55],[0.63,0.52],[0.55,0.60],[0.63,0.77],[0.62,0.98],[0.49,0.99],[0.45,0.78],[0.41,0.62],[0.35,0.80],[0.33,0.98],[0.20,0.97],[0.19,0.73],[0.22,0.50],[0.24,0.38]],
  papua: [[0.02,0.40],[0.04,0.22],[0.12,0.14],[0.20,0.20],[0.24,0.34],[0.33,0.32],[0.46,0.32],[0.62,0.24],[0.80,0.22],[0.90,0.26],[0.99,0.40],[0.88,0.60],[0.78,0.72],[0.62,0.73],[0.47,0.74],[0.36,0.70],[0.30,0.60],[0.25,0.56],[0.17,0.70],[0.09,0.66],[0.03,0.54]],
  bali: [[0.05,0.45],[0.25,0.25],[0.55,0.18],[0.85,0.30],[0.98,0.50],[0.75,0.72],[0.45,0.85],[0.15,0.75]],
  lombok: [[0.08,0.35],[0.35,0.15],[0.70,0.20],[0.95,0.45],[0.80,0.75],[0.45,0.90],[0.15,0.70]],
  sumbawa: [[0.02,0.40],[0.20,0.22],[0.38,0.35],[0.55,0.18],[0.78,0.25],[0.98,0.42],[0.85,0.65],[0.55,0.78],[0.25,0.72],[0.05,0.60]],
  flores: [[0.01,0.45],[0.25,0.30],[0.50,0.38],[0.75,0.28],[0.99,0.40],[0.85,0.60],[0.55,0.68],[0.28,0.62],[0.08,0.65]],
  seram: [[0.02,0.45],[0.30,0.25],[0.65,0.20],[0.98,0.40],[0.80,0.65],[0.45,0.78],[0.12,0.68]],
  maluku: [[0.30,0.02],[0.48,0.10],[0.42,0.35],[0.75,0.30],[0.95,0.45],[0.70,0.58],[0.55,0.75],[0.60,0.98],[0.40,0.95],[0.35,0.65],[0.10,0.55],[0.05,0.30],[0.22,0.35]],
};
const islandShape = (name: string, w: number, h: number) => {
  const shape = new THREE.Shape();
  ISLAND_POLYS[name].forEach(([u, v], i) => {
    const x = (u - 0.5) * w, y = (0.5 - v) * h;
    if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
  });
  shape.closePath();
  return shape;
};
// Pulau datar di panel tegak (menghadap kamera): garis pantai gelap
// paling belakang, rim pasir, daratan, inti dataran tinggi lebih muda
// supaya siluet tajam, tidak gumpal.
function islandPanel(g: THREE.Group, name: string, x: number, y: number, w: number, h: number) {
  const coast = new THREE.Mesh(new THREE.ExtrudeGeometry(islandShape(name, w * 1.08, h * 1.08), { depth: 0.04, bevelEnabled: false }), M("#12332B"));
  coast.position.set(x, y, 0.115); g.add(coast);
  const rim = new THREE.Mesh(new THREE.ExtrudeGeometry(islandShape(name, w * 1.04, h * 1.04), { depth: 0.05, bevelEnabled: false }), M("#E2D2A4"));
  rim.position.set(x, y, 0.13); g.add(rim);
  const land = new THREE.Mesh(new THREE.ExtrudeGeometry(islandShape(name, w, h), { depth: 0.1, bevelEnabled: false }), M("#5E9A44"));
  land.position.set(x, y, 0.15); land.castShadow = true; g.add(land);
  const core = new THREE.Mesh(new THREE.ExtrudeGeometry(islandShape(name, w * 0.92, h * 0.92), { depth: 0.03, bevelEnabled: false }), M("#74AC52"));
  core.position.set(x, y, 0.25); g.add(core);
  return land;
}
// Pulau timbul di laut terbuka (plan view, utara ke belakang -z):
// alas garis pantai gelap + rim pasir + daratan di atas permukaan laut.
function islandTable(g: THREE.Group, name: string, x: number, z: number, w: number, d: number, hgt = 0.34, baseY = 0.08) {
  const coast = new THREE.Mesh(new THREE.ExtrudeGeometry(islandShape(name, w * 1.14, d * 1.16), { depth: hgt * 0.4, bevelEnabled: false }), M("#1E4A3E"));
  coast.rotation.x = -Math.PI / 2; coast.position.set(x, baseY, z); coast.receiveShadow = true; g.add(coast);
  const rim = new THREE.Mesh(new THREE.ExtrudeGeometry(islandShape(name, w * 1.07, d * 1.09), { depth: hgt * 0.62, bevelEnabled: false }), M("#E2D2A4"));
  rim.rotation.x = -Math.PI / 2; rim.position.set(x, baseY + 0.02, z); rim.receiveShadow = true; g.add(rim);
  const land = new THREE.Mesh(new THREE.ExtrudeGeometry(islandShape(name, w, d), { depth: hgt, bevelEnabled: false }), M("#55853F"));
  land.rotation.x = -Math.PI / 2; land.position.set(x, baseY + 0.04, z);
  land.castShadow = true; land.receiveShadow = true; g.add(land);
  return land;
}
function seaPlane(g: THREE.Group, w: number, d: number, x: number, y: number, z: number, color = "#2E6A7E") {
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(w, d), M(color, 0.35));
  sea.rotation.x = -Math.PI / 2; sea.position.set(x, y, z); sea.receiveShadow = true; g.add(sea);
  return sea;
}


// ---------------------------------------------------------------- ruangan tertutup (rev2)
// Kamera di dalam ruangan, bukan studio: dinding belakang sangat lebar
// (halfwidth dunia melewati 8.5 pada staging rev2) sebagai asuransi
// tepi frame, dinding samping kiri+kanan inset di roomHalf supaya
// benar masuk frame sebagai lapisan dekat, lantai kayu memanjang
// melewati bawah kamera (frontZ +4.8), langit-langit + balok melintang.
function woodFloorMat(rx: number, ry: number) {
  const t = woodTex().clone(); t.repeat.set(rx, ry); t.needsUpdate = true;
  return MT(t);
}
type RoomOpts = { roomHalf: number; backZ: number; frontZ: number; ceilY: number; backW: number; backH: number; wall: string; side: string; wainscot: string };
function roomShell(g: THREE.Group, o: RoomOpts) {
  const depth = o.frontZ - o.backZ, midZ = (o.frontZ + o.backZ) / 2;
  const dark = MT(woodTex(true));
  box(g, o.backW, 0.16, depth, woodFloorMat(8, 5), 0, 0.08, midZ);
  box(g, o.backW, o.backH, 0.18, M(o.wall), 0, o.backH / 2, o.backZ);
  box(g, o.roomHalf * 2, 1.12, 0.07, M(o.wainscot), 0, 0.72, o.backZ + 0.13);
  box(g, o.roomHalf * 2, 0.09, 0.1, dark, 0, 1.32, o.backZ + 0.14);
  box(g, o.roomHalf * 2, 0.22, 0.09, dark, 0, 0.27, o.backZ + 0.13);
  box(g, o.roomHalf * 2, 0.24, 0.14, dark, 0, o.ceilY - 0.12, o.backZ + 0.16);
  for (const side of [-1, 1]) {
    box(g, 0.18, o.ceilY, depth, M(o.side), side * o.roomHalf, o.ceilY / 2, midZ);
    box(g, 0.07, 1.12, depth, M(o.wainscot), side * (o.roomHalf - 0.13), 0.72, midZ);
    box(g, 0.1, 0.09, depth, dark, side * (o.roomHalf - 0.14), 1.32, midZ);
    box(g, 0.09, 0.22, depth, dark, side * (o.roomHalf - 0.13), 0.27, midZ);
    box(g, 0.14, 0.24, depth, dark, side * (o.roomHalf - 0.16), o.ceilY - 0.12, midZ);
    box(g, 0.44, o.ceilY, 0.22, M(o.side), side * (o.roomHalf - 0.24), o.ceilY / 2, o.backZ + 0.2);
    box(g, 0.58, 0.22, 0.28, dark, side * (o.roomHalf - 0.24), o.ceilY - 0.36, o.backZ + 0.22);
  }
  box(g, o.roomHalf * 2 + 0.4, 0.16, depth, M("#E3D3B2"), 0, o.ceilY + 0.08, midZ);
  for (let z = o.backZ + 0.8; z < o.frontZ; z += 1.45)
    box(g, o.roomHalf * 2, 0.26, 0.24, dark, 0, o.ceilY - 0.13, z);
}
function sideWindow(g: THREE.Group, side: number, roomHalf: number, z: number, y = 2.4, w = 1.3, h = 2.0, shutter?: string) {
  box(g, 0.12, h + 0.18, w + 0.18, M("#4A3220"), side * (roomHalf - 0.06), y, z);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: "#F2D492" }));
  glow.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
  glow.position.set(side * (roomHalf - 0.13), y, z); g.add(glow);
  box(g, 0.06, h, 0.07, M("#4A3220"), side * (roomHalf - 0.17), y, z);
  box(g, 0.06, 0.07, w, M("#4A3220"), side * (roomHalf - 0.17), y, z);
  box(g, 0.24, 0.09, w + 0.32, MT(woodTex(true)), side * (roomHalf - 0.17), y - h / 2 - 0.13, z);
  if (shutter) for (const dz of [-1, 1]) {
    box(g, 0.05, h, w * 0.34, M(shutter), side * (roomHalf - 0.19), y, z + dz * w * 0.66);
    for (let i = 0; i < 6; i++)
      box(g, 0.03, 0.06, w * 0.28, M("#2A4A3E"), side * (roomHalf - 0.22), y - h / 2 + 0.28 + i * (h - 0.5) / 5, z + dz * w * 0.66);
  }
}
function sideDoor(g: THREE.Group, side: number, roomHalf: number, z: number, color = "#355E4E") {
  box(g, 0.12, 2.62, 1.24, M("#4A3220"), side * (roomHalf - 0.06), 1.47, z);
  box(g, 0.09, 2.46, 1.06, M(color), side * (roomHalf - 0.13), 1.39, z);
  box(g, 0.05, 0.95, 0.78, M("#2A4A3E"), side * (roomHalf - 0.19), 1.95, z);
  box(g, 0.05, 0.8, 0.78, M("#2A4A3E"), side * (roomHalf - 0.19), 0.82, z);
  sph(g, 0.055, M("#C9A227", 0.4), side * (roomHalf - 0.24), 1.35, z + 0.38);
}
function sideShelf(g: THREE.Group, side: number, roomHalf: number, z: number, seed: number) {
  const r = rng(seed); const cols = ["#7A2A22", "#24382E", "#2A3A5A", "#8A6A2E", "#5A3A5E", "#355E4E", "#6E342A"];
  box(g, 0.44, 3.0, 1.8, MT(woodTex(true)), side * (roomHalf - 0.24), 1.66, z);
  for (let shelf = 0; shelf < 4; shelf++) {
    box(g, 0.38, 0.07, 1.64, MT(woodTex()), side * (roomHalf - 0.27), 0.42 + shelf * 0.72, z);
    for (let i = 0; i < 7; i++)
      box(g, 0.3, 0.52 + r() * 0.13, 0.15, M(cols[Math.floor(r() * 7)]), side * (roomHalf - 0.29), 0.74 + shelf * 0.72, z - 0.66 + i * 0.22);
  }
}
function sideFrame(g: THREE.Group, side: number, roomHalf: number, z: number, y: number, key: string) {
  box(g, 0.09, 1.25, 0.95, M("#4A3220"), side * (roomHalf - 0.08), y, z);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.1), MT(paperTex(key)));
  face.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
  face.position.set(side * (roomHalf - 0.14), y, z); g.add(face);
}
function hangingLamp(g: THREE.Group, x: number, z: number, ceilY: number, drop = 0.85) {
  const pivot = new THREE.Group(); pivot.position.set(x, ceilY, z); g.add(pivot);
  cyl(pivot, 0.025, 0.025, drop, M("#33373D", 0.5), 0, -drop / 2, 0, 8);
  cone(pivot, 0.37, 0.34, M("#355E4E", 0.55), 0, -drop - 0.1, 0, 18);
  const bulb = sph(pivot, 0.11, new THREE.MeshBasicMaterial({ color: "#FFD98A" }), 0, -drop - 0.3, 0);
  bulb.castShadow = false;
  return (t: number) => {
    pivot.rotation.z = Math.sin(t * 1.3 + x * 1.7) * 0.045;
    pivot.rotation.x = Math.sin(t * 1.1 + z * 2.1) * 0.03;
  };
}

// ---------------------------------------------------------------- props 3D
export const makeJurnalJiaea = (): Asset3D => {
  const g = new THREE.Group();
  box(g, 1.12, 1.48, 0.26, M("#EFE6D2"), 0.05, 0.76, -0.04);
  const cover = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.48, 0.08),
    [M("#24382E"), M("#24382E"), M("#24382E"), M("#24382E"),
     MT(coverTex("niJurnalJiaea", ["JOURNAL", "JIAEA"], "#24382E", "#F5E6C8", "1850")), M("#24382E")]);
  cover.position.set(0, 0.76, 0.13); cover.castShadow = true; cover.receiveShadow = true; g.add(cover);
  box(g, 0.14, 1.52, 0.36, M("#1C2C22"), -0.58, 0.76, 0);
  for (const y of [0.34, 0.76, 1.18]) box(g, 0.16, 0.07, 0.38, M("#C9A227", 0.45), -0.58, y, 0);
  const ribbon = box(g, 0.09, 0.62, 0.02, M("#B82A2A"), 0.3, 0.28, 0.2); ribbon.rotation.z = 0.1;
  return asset(g, 1.4, 1.65, 0.6, (t) => { ribbon.rotation.z = 0.1 + Math.sin(t * 2.2) * 0.05; });
};
export const makeMejaJurnal1850 = (): Asset3D => {
  const g = new THREE.Group();
  box(g, 2.5, 0.13, 1.3, MT(woodTex()), 0, 1.02, 0);
  for (const x of [-1.12, 1.12]) for (const z of [-0.5, 0.5]) box(g, 0.14, 1.0, 0.14, MT(woodTex(true)), x, 0.5, z);
  box(g, 2.15, 0.34, 1.02, MT(woodTex(true)), 0, 0.78, 0);
  for (const x of [-0.55, 0.55]) { box(g, 0.9, 0.24, 0.04, MT(woodTex()), x, 0.78, 0.53); sph(g, 0.045, M("#C9A227", 0.4), x, 0.78, 0.57); }
  // open journal: two angled pages, right page carries the new word
  const journal = new THREE.Group(); journal.position.set(-0.28, 1.1, 0.05); journal.rotation.y = 0.18; g.add(journal);
  box(journal, 1.34, 0.07, 0.94, M("#24382E"), 0, 0.02, 0);
  const pageL = box(journal, 0.62, 0.035, 0.86, MT(paperTex("niPageL", "INDUNESIA")), -0.31, 0.09, 0);
  pageL.rotation.z = 0.055;
  const pageR = box(journal, 0.62, 0.035, 0.86, MT(paperTex("niPageR", "INDONESIA")), 0.31, 0.09, 0);
  pageR.rotation.z = -0.055;
  // quill pen resting across the journal
  const quill = new THREE.Group(); quill.position.set(0.32, 1.24, 0.34); quill.rotation.set(0, -0.7, 1.25); g.add(quill);
  cyl(quill, 0.016, 0.03, 0.72, M("#F6F1E2"), 0, 0.36, 0, 8);
  const feather = cone(quill, 0.13, 0.62, M("#EFE6D2"), 0.07, 0.62, 0, 8);
  feather.scale.z = 0.22; feather.rotation.z = -0.28;
  // inkwell, stacked journals, loose papers, wax seal stamp
  cyl(g, 0.11, 0.13, 0.16, M("#22252A", 0.4), 0.62, 1.17, 0.38, 14);
  cyl(g, 0.07, 0.07, 0.03, M("#101216", 0.3), 0.62, 1.26, 0.38, 14);
  box(g, 0.66, 0.13, 0.5, M("#7A2A22"), 0.86, 1.16, -0.26, 0.22);
  box(g, 0.6, 0.12, 0.46, M("#24382E"), 0.86, 1.29, -0.26, -0.1);
  box(g, 0.54, 0.11, 0.42, M("#2A3A5A"), 0.86, 1.41, -0.26, 0.3);
  box(g, 0.58, 0.03, 0.44, MT(paperTex("niLoose")), -1.0, 1.11, 0.36, -0.35);
  cyl(g, 0.09, 0.11, 0.1, M("#B82A2A"), 0.58, 1.14, -0.42, 14);
  cyl(g, 0.035, 0.05, 0.18, MT(woodTex(true)), 0.58, 1.27, -0.42, 10);
  const lampUpdate = oilLamp(g, -1.02, 1.09, -0.38, 1);
  return asset(g, 2.8, 2.05, 1.65, lampUpdate);
};
export const makeYearPlateNI = (year: string, sub: string): Asset3D => {
  const g = new THREE.Group();
  box(g, 1.9, 0.92, 0.13, M("#3A2410"), 0, 0.86, 0);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 0.8),
    MT(wideTextTex("niPlate" + year, [year], "#3A2410", "#F5D98A", sub)));
  face.position.set(0, 0.86, 0.075); g.add(face);
  for (const x of [-0.72, 0.72]) box(g, 0.11, 0.62, 0.11, MT(woodTex(true)), x, 0.31, -0.04);
  box(g, 1.7, 0.1, 0.34, MT(woodTex(true)), 0, 0.05, 0);
  return asset(g, 2.15, 1.5, 0.6);
};
export const makeHurufIndonesia = (): Asset3D => {
  const g = new THREE.Group();
  const word = "INDONESIA";
  const cols: Array<[string, string]> = [["#B82A2A", "#F6F1E2"], ["#F6F1E2", "#8A2A22"], ["#E8B83A", "#3A2410"]];
  box(g, 5.9, 0.34, 1.15, MT(woodTex(true)), 0, 0.17, 0);
  box(g, 6.15, 0.14, 1.35, M("#8A3324"), 0, 0.41, 0);
  const blocks: THREE.Mesh[] = [];
  for (let i = 0; i < word.length; i++) {
    const [bg, fg] = cols[i % 3];
    const side = M(bg);
    const cube = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.58, 0.58),
      [side, side, side, side, MT(letterTex(word[i], bg, fg)), side]);
    cube.position.set(-2.56 + i * 0.64, 0.78, 0);
    cube.castShadow = true; cube.receiveShadow = true; g.add(cube); blocks.push(cube);
  }
  const stars: THREE.Mesh[] = [];
  const geo = starGeo();
  for (let i = 0; i < 10; i++) {
    const sp = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: "#FFE9A8", transparent: true, opacity: 0.9 }));
    sp.scale.setScalar(0.5); g.add(sp); stars.push(sp);
  }
  return asset(g, 6.5, 1.9, 1.6, (t) => {
    blocks.forEach((b, i) => { b.position.y = 0.78 + Math.max(0, Math.sin(t * 2.4 - i * 0.55)) * 0.14; });
    stars.forEach((sp, i) => {
      sp.position.set(-2.7 + (i / 9) * 5.4, 1.35 + Math.sin(t * 2 + i * 1.6) * 0.22, 0.45);
      sp.rotation.z = t * 1.8 + i;
      (sp.material as THREE.MeshBasicMaterial).opacity = 0.3 + 0.65 * Math.abs(Math.sin(t * 2.6 + i * 1.2));
    });
  });
};
export const makeBenderaMerahPutihNI = (h = 3.8): Asset3D => {
  const g = new THREE.Group();
  cyl(g, 0.045, 0.065, h, MT(woodTex(true)), 0, h / 2, 0, 10);
  sph(g, 0.09, M("#E8B83A", 0.4), 0, h + 0.07, 0);
  cyl(g, 0.36, 0.46, 0.24, M("#8A8578"), 0, 0.12, 0, 18);
  cyl(g, 0.26, 0.32, 0.18, M("#9A9588"), 0, 0.32, 0, 18);
  const f = flagMesh(1.65, 0.98); f.m.position.set(0.88, h - 0.58, 0); g.add(f.m);
  return asset(g, 2.15, h + 0.3, 0.75, f.update);
};
export const makePanelPetaKepulauan = (backdrop = true): Asset3D => {
  const g = new THREE.Group();
  // Backdrop ruangan peta tertutup (rev2): shot panel jadi di dalam
  // ruangan, bukan papan melayang di studio. Pemakaian internal di
  // dinding ruang jurnal/perpus memanggil backdrop=false.
  const lampUps: Array<(t: number) => void> = [];
  if (backdrop) {
    roomShell(g, { roomHalf: 4.6, backZ: -0.55, frontZ: 4.8, ceilY: 4.9, backW: 15, backH: 6.2, wall: "#CBB894", side: "#BFA87E", wainscot: "#5E4630" });
    sideWindow(g, -1, 4.6, 1.35, 2.6, 1.3, 2.1, "#355E4E");
    sideWindow(g, 1, 4.6, 1.35, 2.6, 1.3, 2.1, "#355E4E");
    lampUps.push(hangingLamp(g, -2.9, 1.0, 4.9, 0.8), hangingLamp(g, 2.9, 1.0, 4.9, 0.8));
    box(g, 3.6, 0.04, 4.6, M("#274B5E"), 0, 0.18, 1.9);
    box(g, 3.2, 0.045, 4.2, M("#33586B"), 0, 0.185, 1.9);
  }
  box(g, 7.6, 3.9, 0.18, M("#3A2C1C"), 0, 2.35, 0);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.55), M("#1F4356", 0.7));
  sea.position.set(0, 2.35, 0.11); g.add(sea);
  for (const ty of [0.55, 4.15]) box(g, 7.35, 0.07, 0.05, M("#C9A227", 0.45), 0, ty, 0.12);
  for (const tx of [-3.64, 3.64]) box(g, 0.07, 3.65, 0.05, M("#C9A227", 0.45), tx, 2.35, 0.12);
  // Layout geografis benar, tanpa tumpang tindih: Sumatra band diagonal
  // tinggi di barat, Kalimantan besar tengah utara, Jawa band tipis
  // selatan, Sulawesi K, Papua kepala burung di timur. Tanpa label
  // INDONESIA dan tanpa tanda tanya bawaan (sprite staged terpisah).
  islandPanel(g, "sumatra", -2.72, 2.78, 1.5, 1.95);
  islandPanel(g, "kalimantan", -0.82, 3.02, 1.9, 1.65);
  islandPanel(g, "jawa", -1.2, 1.28, 2.8, 0.6);
  islandPanel(g, "sulawesi", 0.88, 2.8, 1.08, 1.62);
  islandPanel(g, "papua", 2.52, 3.0, 1.9, 1.28);
  // Nusa Tenggara berderet timur Jawa, Maluku di utara deretan itu:
  // poligon tidak beraturan, bukan oval seragam.
  islandPanel(g, "bali", 0.62, 1.3, 0.34, 0.22);
  islandPanel(g, "lombok", 1.18, 1.24, 0.3, 0.24);
  islandPanel(g, "sumbawa", 1.74, 1.28, 0.46, 0.24);
  islandPanel(g, "flores", 2.32, 1.42, 0.52, 0.2);
  islandPanel(g, "seram", 2.05, 1.92, 0.42, 0.22);
  islandPanel(g, "maluku", 1.68, 2.2, 0.3, 0.42);
  const compass = new THREE.Group(); compass.position.set(-3.22, 1.12, 0.22); g.add(compass);
  const disc = cyl(compass, 0.24, 0.24, 0.05, M("#F7EED2"), 0, 0, 0, 20);
  disc.rotation.x = Math.PI / 2;
  for (let i = 0; i < 4; i++) {
    const needle = box(compass, 0.05, 0.4, 0.03, M("#7E2A20"), 0, 0, 0.04);
    needle.rotation.z = i * Math.PI / 4;
  }
  for (const x of [-3.3, 3.3]) box(g, 0.15, 0.55, 0.15, MT(woodTex(true)), x, 0.27, -0.05);
  return asset(g, backdrop ? 9.4 : 7.9, backdrop ? 5.2 : 4.5, backdrop ? 5.8 : 0.9, (t) => {
    compass.rotation.z = Math.sin(t * 0.9) * 0.22;
    lampUps.forEach((fn) => fn(t));
  });
};

// ---------------------------------------------------------------- environments
export const makeRuangJurnalSingapura = (): Asset3D => {
  const g = new THREE.Group();
  roomShell(g, { roomHalf: 3.85, backZ: -2.2, frontZ: 4.8, ceilY: 4.15, backW: 15, backH: 5.6, wall: "#D8C49C", side: "#CBB894", wainscot: "#8A6A44" });
  sideWindow(g, -1, 3.85, 1.05, 2.45, 1.35, 2.1, "#355E4E");
  sideDoor(g, 1, 3.85, 1.3);
  sideFrame(g, 1, 3.85, -0.65, 2.55, "niFrameJurnal");
  sideFrame(g, -1, 3.85, -1.15, 2.6, "niFrameJurnal2");
  const hangUps = [hangingLamp(g, -2.45, 0.95, 4.15, 0.8), hangingLamp(g, 2.45, 0.95, 4.15, 0.8)];
  // tall shuttered window with warm daylight, colonial editorial room
  box(g, 1.8, 2.5, 0.1, M("#4A3220"), -2.0, 2.3, -2.08);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 2.25), new THREE.MeshBasicMaterial({ color: "#F2D492" }));
  glow.position.set(-2.0, 2.3, -2.02); g.add(glow);
  for (let i = -1; i <= 1; i++) { box(g, 0.06, 2.25, 0.05, M("#4A3220"), -2.0 + i * 0.52, 2.3, -1.99); box(g, 1.55, 0.06, 0.05, M("#4A3220"), -2.0, 2.3 + i * 0.72, -1.99); }
  for (const sx of [-3.05, -0.95]) {
    box(g, 0.42, 2.5, 0.06, M("#355E4E"), sx, 2.3, -2.04);
    for (let i = 0; i < 7; i++) box(g, 0.36, 0.07, 0.03, M("#2A4A3E"), sx, 1.3 + i * 0.32, -2.0);
  }
  // Tanpa meja internal: PROP3D_MEJA_JURNAL_1850 staged terpisah jadi
  // satu-satunya meja (revisi anti dobel). Kursi dan tumpukan kertas
  // mengisi ruang tengah latar.
  for (const cx of [-0.85, 0.85]) {
    box(g, 0.58, 0.09, 0.54, MT(woodTex()), cx, 0.72, -0.85);
    box(g, 0.58, 0.85, 0.09, MT(woodTex(true)), cx, 1.18, -1.12);
    for (const lx of [-0.23, 0.23]) for (const lz of [-0.21, 0.21])
      box(g, 0.08, 0.7, 0.08, MT(woodTex(true)), cx + lx, 0.36, -0.85 + lz);
  }
  // bookshelf with journals
  box(g, 1.6, 2.9, 0.44, MT(woodTex(true)), 2.55, 1.6, -1.9);
  const r = rng(29); const cols = ["#7A2A22", "#24382E", "#2A3A5A", "#8A6A2E", "#5A3A5E", "#355E4E"];
  for (let shelf = 0; shelf < 4; shelf++) {
    box(g, 1.44, 0.07, 0.38, MT(woodTex()), 2.55, 0.42 + shelf * 0.72, -1.86);
    for (let i = 0; i < 7; i++)
      box(g, 0.14, 0.54 + r() * 0.14, 0.3, M(cols[Math.floor(r() * 6)]), 2.0 + i * 0.19, 0.74 + shelf * 0.72, -1.84);
  }
  // globe on stand, wall map panel, rug, paper stacks on floor
  const globe = sph(g, 0.42, M("#7FA8B8", 0.55), -2.65, 1.55, 0.55);
  for (const [gx, gy, gs] of [[-2.82, 1.72, 0.2], [-2.5, 1.42, 0.26], [-2.68, 1.28, 0.16]] as Array<[number, number, number]>)
    sph(g, gs, M("#4E7A3E"), gx, gy, 0.9, 0.7).scale.z = 0.35;
  cyl(g, 0.05, 0.07, 1.05, MT(woodTex(true)), -2.65, 0.68, 0.55, 10);
  cyl(g, 0.3, 0.36, 0.1, MT(woodTex(true)), -2.65, 0.2, 0.55, 16);
  const mapPanel = makePanelPetaKepulauan(false); mapPanel.g.scale.setScalar(0.46);
  mapPanel.g.position.set(0.65, 1.32, -2.02); g.add(mapPanel.g);
  box(g, 3.3, 0.04, 4.9, M("#8A3324"), 0.1, 0.18, 1.05);
  box(g, 2.95, 0.045, 4.55, M("#A85A3A"), 0.1, 0.185, 1.05);
  box(g, 0.62, 0.3, 0.48, M("#EFE6D2"), 2.5, 0.31, 0.85, 0.3);
  box(g, 0.58, 0.24, 0.44, M("#E2D8C2"), 2.52, 0.58, 0.85, -0.15);
  const lampUpdate = oilLamp(g, 1.95, 0.16, 0.6, 1.5);
  return asset(g, 7.9, 4.3, 7.2, (t) => { mapPanel.update(t); lampUpdate(t); hangUps.forEach((fn) => fn(t)); globe.rotation.y = t * 0.25; });
};
export const makePelabuhanSingapura1850 = (): Asset3D => {
  const g = new THREE.Group();
  seaPlane(g, 34, 20, 0, 0.02, -4.5, "#2E5A6E");
  const waves: THREE.Mesh[] = [];
  for (let i = 0; i < 10; i++) {
    const w = box(g, 1.1, 0.045, 0.14, M("#7FA8B8", 0.4), -9 + i * 2.0, 0.06, -4.4 + (i % 3) * 1.35);
    w.castShadow = false; waves.push(w);
  }
  // Dermaga utama lebar ke tepi frame + tangga turun ke quay rendah
  // yang memanjang melewati bawah kamera (rev2 anti strip studio).
  // Quay top y0.14 sejajar kaki karakter, tidak memotong betis.
  box(g, 27, 0.36, 1.7, woodFloorMat(10, 1), 0, 0.34, 2.17);
  box(g, 27, 0.1, 0.18, MT(woodTex(true)), 0, 0.5, 1.36);
  for (let i = -8; i <= 8; i++) cyl(g, 0.09, 0.11, 0.95, MT(woodTex(true)), i * 1.55, 0.05, 1.42, 8);
  box(g, 27, 0.3, 0.45, MT(woodTex(true)), 0, 0.29, 3.22);
  box(g, 27, 0.14, 5.4, woodFloorMat(10, 3), 0, 0.07, 6.1);
  for (const lx of [-7.2, -4.6, 4.6, 7.2]) {
    cyl(g, 0.06, 0.08, 2.7, MT(woodTex(true)), lx, 1.85, 2.78, 10);
    cone(g, 0.3, 0.3, M("#33373D", 0.55), lx, 3.38, 2.78, 14);
    const bulb = sph(g, 0.13, new THREE.MeshBasicMaterial({ color: "#FFD98A" }), lx, 3.18, 2.78);
    bulb.castShadow = false;
  }
  box(g, 0.9, 0.9, 0.9, MT(woodTex()), -6.3, 0.97, 2.3, 0.25);
  box(g, 0.74, 0.74, 0.74, MT(woodTex()), -6.25, 1.79, 2.35, -0.12);
  box(g, 0.85, 0.85, 0.85, MT(woodTex()), 6.55, 0.95, 2.45, -0.2);
  for (const bx of [5.55, -5.35]) cyl(g, 0.34, 0.38, 0.9, MT(woodTex(true)), bx, 0.97, 2.65, 14);
  // colonial warehouse behind the dock
  const wh = new THREE.Group(); wh.position.set(5.15, 0.5, 1.55); wh.rotation.y = Math.PI - 0.1; wh.scale.setScalar(0.88); g.add(wh);
  box(wh, 3.6, 2.1, 1.7, M("#E8DCC2"), 0, 1.05, 0);
  prismRoof(wh, 4.0, 1.05, 2.1, MT(thatchTex()), 0, 2.1, 0);
  for (let i = -1; i <= 1; i++) {
    box(wh, 0.72, 1.35, 0.08, M("#355E4E"), i * 1.15, 0.82, -0.88);
    const arch = cyl(wh, 0.36, 0.36, 0.08, M("#355E4E"), i * 1.15, 1.5, -0.88, 16);
    arch.rotation.x = Math.PI / 2;
  }
  // steam and sail ship: hull, masts with sails, funnel with smoke
  const ship = new THREE.Group(); ship.position.set(-1.15, 0, -1.85); g.add(ship);
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-3.5, 0.25); hullShape.lineTo(3.1, 0.25); hullShape.lineTo(3.9, 1.3); hullShape.lineTo(-3.05, 1.3); hullShape.closePath();
  const hullGeo = new THREE.ExtrudeGeometry(hullShape, { depth: 1.55, bevelEnabled: false }); hullGeo.translate(0, 0, -0.78);
  const hull = new THREE.Mesh(hullGeo, M("#3A2A1E", 0.65)); hull.castShadow = true; hull.receiveShadow = true; ship.add(hull);
  box(ship, 6.5, 0.15, 1.62, M("#B82A2A"), 0.15, 1.36, 0);
  box(ship, 2.9, 0.8, 1.3, M("#EFE8D8"), -0.85, 1.85, 0);
  for (let i = 0; i < 7; i++) cyl(ship, 0.11, 0.11, 0.06, M("#F2D492", 0.3), -2.5 + i * 0.75, 0.85, 0.8, 12).rotation.x = Math.PI / 2;
  cyl(ship, 0.32, 0.38, 1.55, M("#33373D", 0.55), 1.05, 2.85, 0, 18);
  cyl(ship, 0.34, 0.34, 0.3, M("#B82A2A"), 1.05, 3.5, 0, 18);
  const sails: THREE.Mesh[] = [];
  for (const [mx, mh] of [[-2.55, 3.9], [2.6, 3.4]] as Array<[number, number]>) {
    cyl(ship, 0.05, 0.075, mh, MT(woodTex(true)), mx, 1.3 + mh / 2, 0, 8);
    for (let sIdx = 0; sIdx < 2; sIdx++) {
      const sw = 1.55 - sIdx * 0.42, sy = 2.35 + sIdx * 1.18;
      const yard = cyl(ship, 0.035, 0.035, sw + 0.3, MT(woodTex(true)), mx, sy + 0.52, 0, 8);
      yard.rotation.z = Math.PI / 2;
      const sail = new THREE.Mesh(new THREE.PlaneGeometry(sw, 1.0, 10, 6),
        new THREE.MeshStandardMaterial({ color: "#F4EDDC", side: THREE.DoubleSide, roughness: 0.95 }));
      sail.position.set(mx, sy, 0.04); sail.castShadow = true; ship.add(sail); sails.push(sail);
    }
  }
  const smoke = smokeColumn(0.8, 131, "#A8A29A", 3.1); smoke.g.position.set(-0.1, 3.65, -1.85); g.add(smoke.g);
  // crates, barrels, sacks, dock crane post
  box(g, 0.85, 0.85, 0.85, MT(woodTex()), -3.9, 0.95, 2.5, 0.3);
  box(g, 0.7, 0.7, 0.7, MT(woodTex()), -3.85, 1.72, 2.55, -0.15);
  box(g, 0.75, 0.75, 0.75, MT(woodTex()), -2.85, 0.9, 2.75, -0.2);
  for (const [bx, bz] of [[0.6, 2.7], [1.35, 2.5], [1.0, 3.15]] as Array<[number, number]>)
    cyl(g, 0.34, 0.38, 0.9, MT(woodTex(true)), bx, 0.97, bz, 14);
  for (let i = 0; i < 3; i++) sph(g, 0.36, M("#C9B184"), -1.7 + i * 0.55, 0.78, 2.95, 0.82);
  cyl(g, 0.09, 0.12, 2.9, MT(woodTex(true)), -4.9, 1.95, 1.9, 10);
  const boom = cyl(g, 0.05, 0.07, 2.6, MT(woodTex(true)), -4.25, 3.15, 1.9, 8); boom.rotation.z = 1.05;
  const wh2 = new THREE.Group(); wh2.position.set(-7.7, 0.5, 1.95); wh2.rotation.y = Math.PI + 0.07; wh2.scale.setScalar(0.82); g.add(wh2);
  box(wh2, 3.6, 2.1, 1.7, M("#E0D2B2"), 0, 1.05, 0);
  prismRoof(wh2, 4.0, 1.05, 2.1, MT(thatchTex()), 0, 2.1, 0);
  for (let i = -1; i <= 1; i++) box(wh2, 0.72, 1.35, 0.08, M("#355E4E"), i * 1.15, 0.82, -0.88);
  const palmFronds = [...palm(g, 5.35, 1.7, 3.6, -0.14, 137), ...palm(g, -5.9, 2.5, 3.9, 0.15, 139), ...palm(g, 8.3, 2.4, 4.1, -0.12, 141)];
  return asset(g, 16.5, 6.1, 11.5, (t) => {
    ship.position.y = Math.sin(t * 0.9) * 0.05; ship.rotation.z = Math.sin(t * 0.7) * 0.008;
    smoke.update(t);
    waves.forEach((w, i) => { w.position.x = -9 + i * 2.0 + Math.sin(t * 1.1 + i * 1.7) * 0.22; });
    sails.forEach((s, i) => { s.rotation.y = Math.sin(t * 1.4 + i) * 0.05; });
    palmFronds.forEach((f, i) => { f.m.rotation.x = f.rx + Math.sin(t * 1.6 + i) * 0.035; });
  });
};
export const makeKepulauanDiorama = (): Asset3D => {
  const g = new THREE.Group(); const r = rng(139);
  // Laut terbuka di belakang pantai (rev3): tepi depan laut berhenti
  // di belakang kaki karakter, permukaan y0 di bawah daratan pijakan
  // supaya karakter tidak lagi berdiri di atas air.
  seaPlane(g, 30, 12, 0, 0, -3.7);
  for (const [x, z, sc] of [[-7.5, -4.5, 1.3], [7.8, -5.0, 1.5], [-8.5, -0.5, 1.0], [8.8, 0.0, 1.1]] as Array<[number, number, number]>) {
    sph(g, 0.9 * sc, M("#E2D2A4"), x, 0.02, z, 0.22).scale.x = 1.9;
    sph(g, 0.82 * sc, M("#4E7A3E"), x, 0.12, z, 0.42).scale.x = 1.8;
    cone(g, 0.5 * sc, 1.1 * sc, M("#3E6A34"), x - 0.5 * sc, 0.55 * sc, z - 0.2, 12);
  }
  // Layout Indonesia dikenali: Sumatra band diagonal tinggi barat
  // laut, Kalimantan besar tengah utara, Jawa band tipis selatan,
  // Sulawesi K, Papua kepala burung timur. Utara ke belakang (-z).
  islandTable(g, "sumatra", -3.05, -0.85, 1.55, 2.05, 0.36);
  islandTable(g, "kalimantan", -0.85, -1.05, 1.95, 1.8, 0.42);
  islandTable(g, "jawa", -1.35, 1.55, 2.9, 0.72, 0.3);
  islandTable(g, "sulawesi", 1.15, -0.55, 0.95, 1.55, 0.36);
  islandTable(g, "papua", 2.95, -1.0, 2.05, 1.45, 0.4);
  islandTable(g, "bali", 0.35, 1.62, 0.44, 0.3, 0.22);
  islandTable(g, "lombok", 0.85, 1.68, 0.4, 0.32, 0.22);
  islandTable(g, "sumbawa", 1.4, 1.72, 0.58, 0.32, 0.22);
  islandTable(g, "flores", 2.0, 1.55, 0.64, 0.28, 0.22);
  islandTable(g, "maluku", 2.25, 0.35, 0.4, 0.56, 0.22);
  const frondSets: Array<Array<{ m: THREE.Mesh; rx: number }>> = [];
  const treeSpots: Array<[number, number]> = [
    [-3.35, -1.25], [-2.8, -0.55], [-1.15, -1.35], [-0.55, -0.8],
    [-1.9, 1.5], [-0.8, 1.6], [1.1, -0.7], [2.7, -1.25], [3.3, -0.8],
  ];
  treeSpots.forEach(([x, z], i) => {
    tree(g, x, z, 0.8 + r() * 0.35, "#356B2E", 200 + i * 7);
    if (i % 3 === 0) frondSets.push(palm(g, x + 0.32, z + 0.22, 1.15, 0.16, 300 + i));
  });
  cone(g, 0.34, 0.72, M("#3E6A34"), -0.9, 0.72, -1.15, 12);
  cone(g, 0.3, 0.62, M("#3E6A34"), 2.95, 0.65, -1.1, 12);
  // tiny sail boat circling, clouds, wave rings
  const boat = new THREE.Group(); g.add(boat);
  box(boat, 0.72, 0.2, 0.3, MT(woodTex(true)), 0, 0.1, 0);
  cyl(boat, 0.025, 0.035, 0.85, MT(woodTex(true)), 0, 0.55, 0, 8);
  const tri = new THREE.Shape(); tri.moveTo(0, 0); tri.lineTo(0, 0.78); tri.lineTo(0.52, 0.06); tri.closePath();
  const sailGeo = new THREE.ExtrudeGeometry(tri, { depth: 0.03, bevelEnabled: false });
  const sail = new THREE.Mesh(sailGeo, M("#F6F1E2")); sail.position.set(0.03, 0.22, -0.015); sail.castShadow = true; boat.add(sail);
  const clouds: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const c = new THREE.Group();
    for (let k = 0; k < 4; k++) { const pp = sph(c, 0.34 + r() * 0.2, M("#FFFFFF", 1), k * 0.42 - 0.63, r() * 0.16, 0, 0.62); pp.castShadow = false; }
    c.position.set(-3 + i * 3, 3.15 + (i % 2) * 0.45, -1.4 + i * 0.5); g.add(c); clouds.push(c);
  }
  const rings: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.028, 8, 36),
      new THREE.MeshBasicMaterial({ color: "#BFE0E8", transparent: true, opacity: 0.6 }));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(-3.4 + i * 1.7, 0.12, 2.05 - (i % 2) * 4.0);
    g.add(ring); rings.push(ring);
  }
  return asset(g, 9.4, 4.1, 6.4, (t) => {
    const a = t * 0.22;
    boat.position.set(Math.cos(a) * 4.3, 0.14 + Math.sin(t * 2.1) * 0.035, -0.55 + Math.sin(a) * 1.85);
    boat.rotation.y = -a - Math.PI / 2; boat.rotation.z = Math.sin(t * 1.8) * 0.06;
    clouds.forEach((c, i) => { c.position.x = -3 + i * 3 + Math.sin(t * 0.16 + i * 2.1) * 0.55; });
    rings.forEach((ring, i) => {
      const k = frac(t * 0.3 + i * 0.21);
      ring.scale.setScalar(0.6 + k * 1.5);
      (ring.material as THREE.MeshBasicMaterial).opacity = 0.6 * (1 - k);
    });
    frondSets.flat().forEach((f, i) => { f.m.rotation.x = f.rx + Math.sin(t * 1.7 + i) * 0.04; });
  });
};

export const makeRuangKongres1928 = (): Asset3D => {
  const g = new THREE.Group();
  roomShell(g, { roomHalf: 4.1, backZ: -2.4, frontZ: 4.8, ceilY: 4.6, backW: 15, backH: 5.9, wall: "#D8C49C", side: "#CBB894", wainscot: "#8A6A44" });
  sideWindow(g, -1, 4.1, 0.9, 2.65, 1.3, 2.2);
  sideWindow(g, 1, 4.1, 0.9, 2.65, 1.3, 2.2);
  sideDoor(g, 1, 4.1, -1.25);
  sideFrame(g, -1, 4.1, -1.25, 2.65, "niFrameKongres");
  const hangUps = [hangingLamp(g, -2.7, 0.8, 4.6, 0.85), hangingLamp(g, 2.7, 0.8, 4.6, 0.85)];
  for (const wx of [-2.85, 2.85]) {
    box(g, 1.15, 2.3, 0.1, M("#4A3220"), wx, 2.45, -2.28);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 2.1), new THREE.MeshBasicMaterial({ color: "#F2D492" }));
    glow.position.set(wx, 2.45, -2.22); g.add(glow);
    box(g, 0.06, 2.1, 0.05, M("#4A3220"), wx, 2.45, -2.19);
    box(g, 0.95, 0.06, 0.05, M("#4A3220"), wx, 2.45, -2.19);
  }
  // stage, banner, podium, flags
  box(g, 7.6, 0.5, 2.1, MT(woodTex()), 0, 0.41, -1.25);
  box(g, 7.6, 0.14, 2.1, M("#8A3324"), 0, 0.72, -1.25);
  box(g, 1.7, 0.04, 5.2, M("#8A3324"), 0, 0.18, 2.3);
  for (const x of [-2.65, 2.65]) cyl(g, 0.06, 0.08, 3.95, MT(woodTex(true)), x, 2.65, -2.05, 10);
  box(g, 5.45, 1.12, 0.08, M("#F4EDDC"), 0, 3.82, -2.05);
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(5.25, 1.0),
    MT(wideTextTex("niBannerKongres", ["SUMPAH PEMUDA"], "#F4EDDC", "#8A2A22", "1928")));
  banner.position.set(0, 3.82, -1.99); g.add(banner);
  box(g, 0.78, 1.25, 0.62, MT(woodTex(true)), 0, 1.42, -1.05);
  box(g, 0.92, 0.1, 0.74, MT(woodTex()), 0, 2.09, -1.05);
  box(g, 0.56, 0.04, 0.42, MT(paperTex("niPidato")), 0, 2.16, -1.05, 0.12);
  cyl(g, 0.03, 0.03, 0.62, M("#22252A", 0.5), 0.3, 2.42, -1.15, 8).rotation.z = -0.3;
  sph(g, 0.11, M("#33373D", 0.45), 0.4, 2.74, -1.15, 1.25);
  const f1 = makeBenderaMerahPutihNI(3.1); f1.g.position.set(-3.15, 0.16, -0.85); g.add(f1.g);
  const f2 = makeBenderaMerahPutihNI(3.1); f2.g.position.set(1.55, 0.16, -0.85); g.add(f2.g);
  // long table with chairs on stage
  box(g, 3.4, 0.1, 0.8, MT(woodTex()), 0, 1.28, -1.85);
  box(g, 3.4, 0.62, 0.06, M("#F4EDDC"), 0, 0.95, -1.47);
  for (const x of [-1.5, -0.5, 0.5, 1.5]) box(g, 0.52, 0.95, 0.12, MT(woodTex(true)), x, 1.28, -2.12);
  // red white bunting under the banner
  const bunt: THREE.Mesh[] = [];
  for (let i = 0; i < 11; i++) {
    const tri = new THREE.Shape(); tri.moveTo(-0.14, 0); tri.lineTo(0.14, 0); tri.lineTo(0, -0.24); tri.closePath();
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.025, bevelEnabled: false }),
      M(i % 2 ? "#F6F1E2" : "#B82A2A"));
    m.position.set(-2.5 + i * 0.5, 3.12 - Math.sin((i / 10) * Math.PI) * 0.1, -1.95);
    m.castShadow = true; g.add(m); bunt.push(m);
  }
  // audience chairs, simple rows facing the stage
  for (let row = 0; row < 2; row++) for (let i = 0; i < 7; i++) {
    const x = -2.7 + i * 0.9, z = 0.85 + row * 1.05;
    box(g, 0.56, 0.08, 0.52, MT(woodTex()), x, 0.62, z);
    box(g, 0.56, 0.72, 0.08, MT(woodTex(true)), x, 1.0, z + 0.27);
    for (const lx of [-0.22, 0.22]) for (const lz of [-0.2, 0.2])
      box(g, 0.07, 0.6, 0.07, MT(woodTex(true)), x + lx, 0.3, z + lz);
  }
  return asset(g, 8.4, 4.8, 7.5, (t) => {
    f1.update(t); f2.update(t); hangUps.forEach((fn) => fn(t));
    bunt.forEach((m, i) => { m.rotation.x = Math.sin(t * 2 + i * 0.8) * 0.14; });
  });
};
export const makePanggungProklamasi1945 = (): Asset3D => {
  const g = new THREE.Group();
  // house facade with terrace, columns, tiled roof
  box(g, 13.2, 3.6, 0.35, M("#EFE4CC"), 0, 2.1, -2.5);
  prismRoof(g, 13.9, 1.9, 2.8, M("#8A4A34"), 0, 3.9, -2.35);
  box(g, 14.0, 0.16, 2.9, M("#7A3E2C"), 0, 3.92, -2.35);
  for (const wx of [-5.9, -4.5, -2.7, -0.9, 0.9, 2.7, 4.5, 5.9]) {
    box(g, 1.0, 1.7, 0.1, M("#355E4E"), wx, 2.25, -2.3);
    box(g, 0.78, 1.48, 0.06, M("#BFE0E8", 0.35), wx, 2.25, -2.26);
    box(g, 0.06, 1.48, 0.05, M("#355E4E"), wx, 2.25, -2.22);
    box(g, 0.78, 0.06, 0.05, M("#355E4E"), wx, 2.25, -2.22);
  }
  box(g, 1.15, 2.25, 0.12, M("#4A3220"), 0, 1.45, -2.3);
  // terrace floor, steps, columns
  box(g, 13.4, 0.42, 2.5, M("#C9BBA0"), 0, 0.21, -1.15);
  for (let i = 0; i < 3; i++) box(g, 2.2, 0.14, 0.42, M("#B8A888"), 0, 0.35 - i * 0.14, 0.28 + i * 0.38);
  for (const x of [-6.1, -4.55, -3.5, -1.75, 1.75, 3.5, 4.55, 6.1]) {
    cyl(g, 0.14, 0.17, 3.15, M("#F6F1E2"), x, 1.98, -0.25, 14);
    box(g, 0.44, 0.18, 0.44, M("#E2D8C2"), x, 3.62, -0.25);
  }
  box(g, 13.4, 0.22, 0.5, M("#E2D8C2"), 0, 3.82, -0.25);
  // banner across the terrace
  box(g, 5.7, 0.9, 0.07, M("#F4EDDC"), 0, 3.34, -0.18);
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 0.76),
    MT(wideTextTex("niBannerProklamasi", ["INDONESIA"], "#F4EDDC", "#8A2A22")));
  banner.position.set(0, 3.34, -0.13); g.add(banner);
  // flag pole in the yard, crowd silhouettes, palms and trees
  const flag = makeBenderaMerahPutihNI(4.6); flag.g.position.set(-1.9, 0, 1.35); g.add(flag.g);
  const r = rng(149); const crowdMats = [M("#3E4A5A"), M("#5A4632"), M("#44543C"), M("#6A3A34"), M("#EFE8D8")];
  const heads: THREE.Mesh[] = [];
  // Kerumunan berbadan di dua sisi halaman (rev3): torso silinder,
  // lengan, kaki, kepala berpeci hitam atau berambut, semua grounded
  // di rumput halaman y0.04. Tengah kosong untuk proklamator.
  const skinMats = [M("#9A6A3A"), M("#B07C46"), M("#8A5A30")];
  for (let row = 0; row < 2; row++) for (let i = 0; i < 8; i++) {
    const side = i < 4 ? -1 : 1;
    const x = side * (2.3 + (i % 4) * 0.72) + (r() - 0.5) * 0.1 + row * 0.3;
    const z = 1.85 + row * 0.78;
    const person = new THREE.Group(); person.position.set(x, 0.04, z);
    person.rotation.y = (r() - 0.5) * 0.35; g.add(person);
    const cloth = crowdMats[Math.floor(r() * 5)];
    for (const lx of [-0.11, 0.11]) box(person, 0.15, 0.52, 0.18, M("#3A3430"), lx, 0.26, 0);
    cyl(person, 0.21, 0.3, 0.72, cloth, 0, 0.86, 0, 14);
    for (const ax of [-0.3, 0.3]) {
      const arm = cyl(person, 0.07, 0.08, 0.58, cloth, ax, 0.82, 0, 10);
      arm.rotation.z = ax > 0 ? -0.18 : 0.18;
      sph(person, 0.075, skinMats[i % 3], ax * 1.18, 0.52, 0);
    }
    const head = sph(person, 0.21, skinMats[(i + row) % 3], 0, 1.42, 0, 1.08);
    heads.push(head);
    if ((i + row) % 3 === 2) {
      const hair = sph(person, 0.215, M("#241A12"), 0, 1.5, -0.02, 0.72);
      hair.scale.z = 0.92;
    } else {
      cyl(person, 0.2, 0.215, 0.17, M("#1C1E22"), 0, 1.62, 0, 16);
    }
  }
  const fronds = [...palm(g, -4.35, -0.6, 4.1, 0.13, 151), ...palm(g, 4.45, -0.9, 3.7, -0.15, 157),
    ...palm(g, -6.9, 0.3, 4.6, 0.12, 167), ...palm(g, 6.9, 0.1, 4.4, -0.13, 169),
    ...palm(g, -8.8, 1.6, 4.0, 0.16, 171), ...palm(g, 8.8, 1.4, 3.9, -0.15, 173)];
  tree(g, 4.85, -0.35, 3.0, "#3E6A34", 163);
  tree(g, -8.2, -0.4, 3.6, "#3E6A34", 175);
  tree(g, 8.3, -0.5, 3.4, "#356B2E", 177);
  // Halaman rumput luas memanjang melewati bawah kamera (rev2),
  // jalan tanah tengah, pagar + semak + bunga tepi frame.
  box(g, 32, 0.08, 8.6, M("#7A9A52"), 0, 0.0, 3.6);
  box(g, 2.6, 0.09, 7.6, M("#C9B184"), 0, 0.015, 3.9);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) box(g, 0.12, 0.85, 0.12, MT(woodTex(true)), side * 5.8, 0.46, 0.6 + i * 1.15);
    box(g, 0.07, 0.07, 6.2, MT(woodTex(true)), side * 5.8, 0.74, 3.45);
    box(g, 0.07, 0.07, 6.2, MT(woodTex(true)), side * 5.8, 0.44, 3.45);
    for (let i = 0; i < 5; i++) sph(g, 0.42, M("#4E7A3E"), side * 4.95, 0.3, 0.9 + i * 1.15, 0.72).scale.x = 1.25;
    // Pagar tanaman rendah sepanjang jalan, bunga kecil di atasnya,
    // bukan bola warna lepas di tanah (rev3).
    for (let i = 0; i < 6; i++) {
      sph(g, 0.3, M("#4E7A3E"), side * 1.62, 0.22, 0.9 + i * 0.82, 0.72).scale.x = 1.15;
      for (let k = 0; k < 3; k++)
        sph(g, 0.045, M(["#B82A2A", "#E8B83A", "#F6F1E2"][(i + k) % 3]),
          side * 1.62 + (k - 1) * 0.17, 0.42, 0.9 + i * 0.82 + (k % 2) * 0.14, 0.85);
    }
  }
  return asset(g, 17.5, 6.2, 10.5, (t) => {
    flag.update(t);
    heads.forEach((h, i) => { h.position.y = 1.42 + Math.abs(Math.sin(t * 2.7 + i * 0.85)) * 0.04; });
    fronds.forEach((f, i) => { f.m.rotation.x = f.rx + Math.sin(t * 1.6 + i) * 0.035; });
  });
};
export const makeKelapaNI = (): Asset3D => {
  const g = new THREE.Group();
  const fronds = [
    ...palm(g, 0, 0, 4.0, 0.1, 167),
    ...palm(g, -1.55, -0.55, 3.2, 0.2, 173),
    ...palm(g, 1.6, -0.7, 3.45, -0.18, 179),
  ];
  sph(g, 0.85, M("#E2D2A4"), 0, -0.18, 0.25, 0.42).scale.x = 2.6;
  for (let i = 0; i < 8; i++) cone(g, 0.06, 0.4, M("#4E7A3E"), -1.9 + i * 0.54, 0.18, 0.75 + (i % 3) * 0.22, 6);
  return asset(g, 4.9, 4.9, 2.6, (t) => {
    fronds.forEach((f, i) => { f.m.rotation.x = f.rx + Math.sin(t * 1.6 + i * 0.7) * 0.04; });
  });
};

// ---------------------------------------------------------------- VFX
export const makeKilauHuruf = (s = 1): Asset3D => {
  const g = new THREE.Group();
  // Kilau saja, tanpa ubin huruf bawaan: ubin O emas sprite adalah
  // satu-satunya O payoff (revisi anti dobel 2026-12-12).
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.045, 10, 44),
    new THREE.MeshBasicMaterial({ color: "#F5D98A", transparent: true, opacity: 0.85 }));
  halo.position.set(0, 0.98, 0.1); g.add(halo);
  const stars: THREE.Mesh[] = []; const geo = starGeo();
  for (let i = 0; i < 14; i++) {
    const sp = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: "#FFE9A8", transparent: true, opacity: 0.9 }));
    sp.scale.setScalar(0.55); g.add(sp); stars.push(sp);
  }
  g.scale.setScalar(s);
  return asset(g, 2.9 * s, 2.7 * s, 1.1 * s, (t) => {
    halo.position.y = 0.98 + Math.sin(t * 2.2) * 0.07;
    halo.rotation.z = t * 0.7;
    halo.scale.setScalar(1 + Math.sin(t * 2.6) * 0.06);
    stars.forEach((sp, i) => {
      const a = t * 1.05 + i * (Math.PI * 2 / stars.length);
      sp.position.set(Math.cos(a) * 1.08, 1.05 + Math.sin(a * 1.6) * 0.78, 0.3);
      sp.rotation.z = t * 2.2 + i;
      (sp.material as THREE.MeshBasicMaterial).opacity = 0.3 + 0.65 * Math.abs(Math.sin(t * 2.8 + i * 1.25));
    });
  });
};
export const makeDebuKertas = (s = 1): Asset3D => {
  const g = new THREE.Group(); const sheets: THREE.Mesh[] = []; const bits: THREE.Mesh[] = [];
  const r = rng(181);
  for (let i = 0; i < 8; i++) {
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.48),
      new THREE.MeshStandardMaterial({ map: paperTex("niSheet" + (i % 3)), side: THREE.DoubleSide, roughness: 0.95 }));
    sheet.castShadow = true; g.add(sheet); sheets.push(sheet);
  }
  for (let i = 0; i < 36; i++) {
    const b = sph(g, 0.02 + r() * 0.03, M(i % 4 ? "#E2D2A4" : "#C9B184"), 0, 0, 0, 0.8);
    b.castShadow = false; bits.push(b);
  }
  g.scale.setScalar(s);
  return asset(g, 3.8 * s, 3.0 * s, 2.6 * s, (t) => {
    sheets.forEach((sheet, i) => {
      const k = frac(t * 0.09 + i * 0.137);
      sheet.position.set(-1.35 + k * 2.7, 0.25 + Math.sin(k * 7 + i * 1.9) * 0.4 + (i % 3) * 0.45, Math.cos(i * 2.1) * 0.55);
      sheet.rotation.set(t * 0.9 + i * 1.3, t * 0.7 + i, Math.sin(t * 1.6 + i) * 0.6);
    });
    bits.forEach((b, i) => {
      const k = frac(t * 0.12 + i * 0.173);
      b.position.set(-1.45 + k * 2.9, 0.15 + Math.sin(k * 9 + i) * 0.45 + (i % 5) * 0.3, Math.cos(i * 2.3) * 0.7);
    });
  });
};
export const makeAsapPelabuhan = (s = 1): Asset3D => {
  const g = new THREE.Group();
  // funnel stub so the smoke reads as harbour steam in standalone preview
  cyl(g, 0.34, 0.42, 1.15, M("#33373D", 0.55), 0, 0.58, 0, 18);
  cyl(g, 0.37, 0.37, 0.28, M("#B82A2A"), 0, 1.08, 0, 18);
  box(g, 1.7, 0.5, 1.05, M("#3A2A1E", 0.65), 0, 0.25, 0);
  const smoke = smokeColumn(1, 191, "#A8A29A", 3.2); smoke.g.position.y = 1.25; g.add(smoke.g);
  g.scale.setScalar(s);
  return asset(g, 2.1 * s, 4.9 * s, 2.0 * s, smoke.update);
};


// ---------------------------------------------------------------- tambahan landscape
// Naskah panjang 3-5 menit: aset lebar 16:9, teks lebar tetap 1024x384.
function routeDots(points: THREE.Vector3[], dotR = 0.075) {
  const g = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3(points);
  const dots: THREE.Mesh[] = [];
  const pts = curve.getPoints(52);
  pts.forEach((p, i) => {
    if (i % 2 === 1) return;
    const d = new THREE.Mesh(new THREE.SphereGeometry(dotR, 12, 8),
      new THREE.MeshBasicMaterial({ color: "#F5D98A", transparent: true, opacity: 0.85 }));
    d.position.copy(p); g.add(d); dots.push(d);
  });
  const update = (t: number) => {
    dots.forEach((d, i) => {
      const k = 0.5 + 0.5 * Math.sin(t * 3.2 - i * 0.55);
      d.scale.setScalar(0.75 + k * 0.85);
      (d.material as THREE.MeshBasicMaterial).opacity = 0.35 + k * 0.65;
    });
  };
  return { g, update, curve };
}
export const makeKepulauanWide = (): Asset3D => {
  const g = new THREE.Group(); const r = rng(211);
  // Laut terbuka di belakang pantai (rev3): tepi depan laut berhenti
  // di belakang kaki karakter dan permukaan y0 di bawah daratan
  // pijakan pantai, jadi strip bawah frame adalah darat, bukan air.
  seaPlane(g, 34, 13.5, 0, 0, -4.35);
  for (const [x, z, sc] of [[-9.5, -5.5, 1.6], [9.8, -6.0, 1.9], [-11, -1.5, 1.2], [11.5, -1.0, 1.3]] as Array<[number, number, number]>) {
    sph(g, 0.9 * sc, M("#E2D2A4"), x, 0.02, z, 0.22).scale.x = 1.9;
    sph(g, 0.82 * sc, M("#4E7A3E"), x, 0.12, z, 0.42).scale.x = 1.8;
    cone(g, 0.5 * sc, 1.1 * sc, M("#3E6A34"), x - 0.5 * sc, 0.55 * sc, z - 0.2, 12);
  }
  // Layout Indonesia lebar dikenali: Sumatra band diagonal tinggi
  // barat laut, Kalimantan besar tengah utara, Jawa band tipis
  // selatan, Sulawesi K, Papua kepala burung timur, Nusa Tenggara
  // berderet di selatan timur.
  islandTable(g, "sumatra", -4.85, -0.95, 2.35, 3.0, 0.38);
  islandTable(g, "kalimantan", -1.55, -1.15, 3.0, 2.8, 0.46);
  islandTable(g, "jawa", -2.15, 1.72, 4.6, 0.95, 0.32);
  islandTable(g, "sulawesi", 1.55, -0.65, 1.35, 2.35, 0.38);
  islandTable(g, "papua", 4.55, -1.1, 3.2, 2.4, 0.44);
  islandTable(g, "bali", 0.55, 1.85, 0.58, 0.4, 0.26);
  islandTable(g, "lombok", 1.35, 1.92, 0.52, 0.42, 0.26);
  islandTable(g, "sumbawa", 2.2, 1.95, 0.76, 0.42, 0.26);
  islandTable(g, "flores", 3.05, 1.8, 0.84, 0.36, 0.26);
  islandTable(g, "seram", 3.35, 0.45, 0.66, 0.4, 0.26);
  islandTable(g, "maluku", 2.85, 0.85, 0.48, 0.68, 0.26);
  const frondSets: Array<Array<{ m: THREE.Mesh; rx: number }>> = [];
  const treeSpots: Array<[number, number]> = [
    [-5.5, -1.9], [-4.85, -0.95], [-4.2, 0.05], [-2.1, -1.7], [-1.2, -1.0],
    [-0.7, -1.9], [-3.2, 1.7], [-1.4, 1.78], [1.5, -0.85], [4.05, -1.5], [5.05, -0.85],
  ];
  treeSpots.forEach(([x, z], i) => {
    tree(g, x, z, 0.8 + r() * 0.4, "#356B2E", 400 + i * 7);
    if (i % 3 === 0) frondSets.push(palm(g, x + 0.36, z + 0.26, 1.2, 0.16, 500 + i));
  });
  cone(g, 0.42, 0.85, M("#3E6A34"), -1.6, 0.88, -1.3, 12);
  cone(g, 0.38, 0.75, M("#3E6A34"), 4.55, 0.8, -1.25, 12);
  cone(g, 0.3, 0.6, M("#3E6A34"), -4.9, 0.7, -1.05, 12);
  const route = routeDots([
    new THREE.Vector3(-4.85, 1.15, -0.4), new THREE.Vector3(-3.1, 1.3, 0.55),
    new THREE.Vector3(-1.55, 1.2, -0.35), new THREE.Vector3(0.1, 1.35, 0.6),
    new THREE.Vector3(1.55, 1.2, -0.1), new THREE.Vector3(3.1, 1.35, 0.45),
    new THREE.Vector3(4.55, 1.2, -0.5),
  ]);
  g.add(route.g);
  const boat = new THREE.Group(); g.add(boat);
  box(boat, 0.72, 0.2, 0.3, MT(woodTex(true)), 0, 0.1, 0);
  cyl(boat, 0.025, 0.035, 0.85, MT(woodTex(true)), 0, 0.55, 0, 8);
  const tri = new THREE.Shape(); tri.moveTo(0, 0); tri.lineTo(0, 0.78); tri.lineTo(0.52, 0.06); tri.closePath();
  const sail = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.03, bevelEnabled: false }), M("#F6F1E2"));
  sail.position.set(0.03, 0.22, -0.015); sail.castShadow = true; boat.add(sail);
  const clouds: THREE.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const c = new THREE.Group();
    for (let k = 0; k < 4; k++) { const pp = sph(c, 0.34 + r() * 0.2, M("#FFFFFF", 1), k * 0.42 - 0.63, r() * 0.16, 0, 0.62); pp.castShadow = false; }
    c.position.set(-5 + i * 3.3, 3.3 + (i % 2) * 0.45, -1.5 + i * 0.45); g.add(c); clouds.push(c);
  }
  return asset(g, 14.5, 4.4, 7.0, (t) => {
    route.update(t);
    const a = t * 0.16;
    boat.position.set(Math.cos(a) * 6.6, 0.14 + Math.sin(t * 2.1) * 0.035, -0.7 + Math.sin(a) * 1.9);
    boat.rotation.y = -a - Math.PI / 2; boat.rotation.z = Math.sin(t * 1.8) * 0.06;
    clouds.forEach((c, i) => { c.position.x = -5 + i * 3.3 + Math.sin(t * 0.16 + i * 2.1) * 0.55; });
    frondSets.flat().forEach((f, i) => { f.m.rotation.x = f.rx + Math.sin(t * 1.7 + i) * 0.04; });
  });
};

export const makePerpustakaanBastian = (bannerText = "BASTIAN"): Asset3D => {
  const g = new THREE.Group();
  roomShell(g, { roomHalf: 5.0, backZ: -2.5, frontZ: 4.8, ceilY: 4.75, backW: 15.5, backH: 5.9, wall: "#D8C49C", side: "#CBB894", wainscot: "#6E4E30" });
  sideShelf(g, -1, 5.0, 0.45, 241);
  sideShelf(g, 1, 5.0, 0.45, 251);
  sideWindow(g, -1, 5.0, -1.55, 2.7, 1.25, 2.0, "#355E4E");
  sideDoor(g, 1, 5.0, -1.55, "#5E2A22");
  const hangUps = [hangingLamp(g, -3.1, 0.8, 4.75, 0.85), hangingLamp(g, 3.1, 0.8, 4.75, 0.85)];
  const r = rng(223); const cols = ["#7A2A22", "#24382E", "#2A3A5A", "#8A6A2E", "#5A3A5E", "#355E4E", "#6E342A"];
  for (const sx of [-3.55, 3.55]) {
    box(g, 1.9, 3.4, 0.46, MT(woodTex(true)), sx, 1.86, -2.18);
    for (let shelf = 0; shelf < 5; shelf++) {
      box(g, 1.72, 0.07, 0.4, MT(woodTex()), sx, 0.42 + shelf * 0.68, -2.14);
      for (let i = 0; i < 8; i++)
        box(g, 0.16, 0.52 + r() * 0.13, 0.32, M(cols[Math.floor(r() * 7)]), sx - 0.72 + i * 0.205, 0.74 + shelf * 0.68, -2.12);
    }
  }
  box(g, 4.9, 1.82, 0.08, M("#5E2A22"), 0, 3.55, -2.38);
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(4.7, 1.66),
    MT(wideTextTex("niBanner" + bannerText, [bannerText], "#5E2A22", "#F5D98A")));
  banner.position.set(0, 3.55, -2.32); g.add(banner);
  const mapPanel = makePanelPetaKepulauan(false); mapPanel.g.scale.setScalar(0.38);
  mapPanel.g.position.set(0, 0.55, -2.3); g.add(mapPanel.g);
  // meja tulis lebar, buku Bastian tegak, tumpukan buku, lampu, globe
  box(g, 3.6, 0.13, 1.45, MT(woodTex()), 0, 1.04, 0.55);
  for (const x of [-1.65, 1.65]) for (const z of [0.02, 1.08]) box(g, 0.15, 1.0, 0.15, MT(woodTex(true)), x, 0.5, z);
  // Tanpa buku tegak internal: buku Bastian staged terpisah jadi
  // satu-satunya buku hero (revisi anti dobel).
  box(g, 1.15, 0.05, 0.82, MT(paperTex("niBastianPage", "INDONESIEN")), 0.55, 1.14, 0.68, -0.16);
  box(g, 0.72, 0.15, 0.54, M("#2A3A5A"), 1.42, 1.19, 0.28, 0.2);
  box(g, 0.66, 0.14, 0.5, M("#7A2A22"), 1.42, 1.34, 0.28, -0.12);
  box(g, 0.6, 0.13, 0.46, M("#24382E"), 1.42, 1.48, 0.28, 0.28);
  cyl(g, 0.11, 0.13, 0.16, M("#22252A", 0.4), 0.18, 1.19, 0.98, 14);
  const globe = sph(g, 0.46, M("#7FA8B8", 0.55), -3.1, 1.62, 0.75);
  for (const [gx, gy, gs] of [[-3.3, 1.8, 0.2], [-2.92, 1.48, 0.26], [-3.12, 1.34, 0.16]] as Array<[number, number, number]>)
    sph(g, gs, M("#4E7A3E"), gx, gy, 1.12, 0.7).scale.z = 0.35;
  cyl(g, 0.05, 0.07, 1.1, MT(woodTex(true)), -3.1, 0.71, 0.75, 10);
  cyl(g, 0.32, 0.38, 0.1, MT(woodTex(true)), -3.1, 0.21, 0.75, 16);
  box(g, 4.6, 0.04, 5.0, M("#5E2A22"), 0, 0.18, 1.35);
  box(g, 4.2, 0.045, 4.65, M("#7A4438"), 0, 0.185, 1.35);
  const lampUpdate = oilLamp(g, 2.55, 0.16, 0.85, 1.6);
  return asset(g, 10.2, 4.9, 7.6, (t) => {
    mapPanel.update(t); lampUpdate(t); hangUps.forEach((fn) => fn(t)); globe.rotation.y = t * 0.22;
  });
};
export const makePelabuhanHindia = (): Asset3D => {
  const g = new THREE.Group();
  seaPlane(g, 34, 20, 0, 0.02, -4.5, "#2E5A6E");
  const waves: THREE.Mesh[] = [];
  for (let i = 0; i < 10; i++) {
    const w = box(g, 1.1, 0.045, 0.14, M("#7FA8B8", 0.4), -9 + i * 2.0, 0.06, -4.6 + (i % 3) * 1.4);
    w.castShadow = false; waves.push(w);
  }
  // Dermaga utama lebar ke tepi frame + tangga turun ke quay rendah
  // yang memanjang melewati bawah kamera (rev2 anti strip studio).
  // Quay top y0.14 sejajar kaki karakter, tidak memotong betis.
  box(g, 27, 0.36, 1.7, woodFloorMat(10, 1), 0, 0.34, 2.17);
  box(g, 27, 0.1, 0.18, MT(woodTex(true)), 0, 0.5, 1.36);
  for (let i = -8; i <= 8; i++) cyl(g, 0.09, 0.11, 0.95, MT(woodTex(true)), i * 1.55, 0.05, 1.42, 8);
  box(g, 27, 0.3, 0.45, MT(woodTex(true)), 0, 0.29, 3.22);
  box(g, 27, 0.14, 5.4, woodFloorMat(10, 3), 0, 0.07, 6.1);
  for (const lx of [-7.2, -4.6, 4.6, 7.2]) {
    cyl(g, 0.06, 0.08, 2.7, MT(woodTex(true)), lx, 1.85, 2.78, 10);
    cone(g, 0.3, 0.3, M("#33373D", 0.55), lx, 3.38, 2.78, 14);
    const bulb = sph(g, 0.13, new THREE.MeshBasicMaterial({ color: "#FFD98A" }), lx, 3.18, 2.78);
    bulb.castShadow = false;
  }
  box(g, 0.9, 0.9, 0.9, MT(woodTex()), -6.3, 0.97, 2.3, 0.25);
  box(g, 0.74, 0.74, 0.74, MT(woodTex()), -6.25, 1.79, 2.35, -0.12);
  box(g, 0.85, 0.85, 0.85, MT(woodTex()), 6.55, 0.95, 2.45, -0.2);
  for (const bx of [5.55, -5.35]) cyl(g, 0.34, 0.38, 0.9, MT(woodTex(true)), bx, 0.97, 2.65, 14);
  // gudang kolonial generik ber papan HINDIA, papan INDIA bersandar di dermaga
  const wh = new THREE.Group(); wh.position.set(5.3, 0.5, 1.6); wh.rotation.y = Math.PI - 0.08; wh.scale.setScalar(0.88); g.add(wh);
  box(wh, 4.1, 2.3, 1.8, M("#E8DCC2"), 0, 1.15, 0);
  prismRoof(wh, 4.5, 1.1, 2.2, MT(thatchTex()), 0, 2.3, 0);
  for (let i = -1; i <= 1; i++) {
    box(wh, 0.78, 1.45, 0.08, M("#355E4E"), i * 1.3, 0.88, -0.93);
    const arch = cyl(wh, 0.39, 0.39, 0.08, M("#355E4E"), i * 1.3, 1.62, -0.93, 16);
    arch.rotation.x = Math.PI / 2;
  }
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.01),
    MT(wideTextTex("niSignHindia", ["HINDIA"], "#8A5A2E", "#F6F1E2")));
  sign.position.set(0, 2.02, -0.96); sign.rotation.y = Math.PI; wh.add(sign);
  const board = new THREE.Group(); board.position.set(-4.55, 0.52, 2.2); board.rotation.set(-0.16, 0.35, 0); g.add(board);
  box(board, 1.9, 0.78, 0.08, M("#2A3A5A"), 0, 0.55, 0);
  const boardFace = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 0.67),
    MT(wideTextTex("niSignIndia", ["INDIA"], "#2A3A5A", "#F6F1E2")));
  boardFace.position.set(0, 0.55, 0.05); board.add(boardFace);
  // kapal dagang layar generik, tanpa corong uap
  const ship = new THREE.Group(); ship.position.set(-1.3, 0, -1.95); g.add(ship);
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-3.6, 0.25); hullShape.lineTo(3.0, 0.25); hullShape.lineTo(4.0, 1.35); hullShape.lineTo(-3.1, 1.35); hullShape.closePath();
  const hullGeo = new THREE.ExtrudeGeometry(hullShape, { depth: 1.6, bevelEnabled: false }); hullGeo.translate(0, 0, -0.8);
  const hull = new THREE.Mesh(hullGeo, M("#4A3220", 0.65)); hull.castShadow = true; hull.receiveShadow = true; ship.add(hull);
  box(ship, 6.6, 0.15, 1.68, M("#8A5A2E"), 0.15, 1.42, 0);
  box(ship, 2.4, 0.85, 1.35, M("#EFE8D8"), -1.5, 1.92, 0);
  for (let i = 0; i < 7; i++) cyl(ship, 0.11, 0.11, 0.06, M("#F2D492", 0.3), -2.6 + i * 0.78, 0.88, 0.83, 12).rotation.x = Math.PI / 2;
  const sails: THREE.Mesh[] = [];
  for (const [mx, mh] of [[-2.4, 4.1], [0.35, 4.6], [2.75, 3.6]] as Array<[number, number]>) {
    cyl(ship, 0.05, 0.08, mh, MT(woodTex(true)), mx, 1.35 + mh / 2, 0, 8);
    for (let sIdx = 0; sIdx < 2; sIdx++) {
      const sw = 1.7 - sIdx * 0.45, sy = 2.55 + sIdx * 1.3;
      const yard = cyl(ship, 0.035, 0.035, sw + 0.32, MT(woodTex(true)), mx, sy + 0.55, 0, 8);
      yard.rotation.z = Math.PI / 2;
      const sail = new THREE.Mesh(new THREE.PlaneGeometry(sw, 1.05, 10, 6),
        new THREE.MeshStandardMaterial({ color: "#F4EDDC", side: THREE.DoubleSide, roughness: 0.95 }));
      sail.position.set(mx, sy, 0.04); sail.castShadow = true; ship.add(sail); sails.push(sail);
    }
  }
  box(g, 0.88, 0.88, 0.88, MT(woodTex()), -3.3, 0.96, 2.65, 0.3);
  box(g, 0.72, 0.72, 0.72, MT(woodTex()), -3.25, 1.76, 2.7, -0.15);
  box(g, 0.78, 0.78, 0.78, MT(woodTex()), -2.25, 0.91, 2.9, -0.2);
  for (const [bx, bz] of [[0.7, 2.8], [1.45, 2.6], [1.1, 3.25]] as Array<[number, number]>)
    cyl(g, 0.34, 0.38, 0.9, MT(woodTex(true)), bx, 0.97, bz, 14);
  for (let i = 0; i < 3; i++) sph(g, 0.37, M("#C9B184"), -1.15 + i * 0.58, 0.79, 3.05, 0.82);
  const wh2 = new THREE.Group(); wh2.position.set(-7.8, 0.5, 1.95); wh2.rotation.y = Math.PI + 0.06; wh2.scale.setScalar(0.82); g.add(wh2);
  box(wh2, 4.1, 2.3, 1.8, M("#E0D2B2"), 0, 1.15, 0);
  prismRoof(wh2, 4.5, 1.1, 2.2, MT(thatchTex()), 0, 2.3, 0);
  for (let i = -1; i <= 1; i++) box(wh2, 0.78, 1.45, 0.08, M("#355E4E"), i * 1.3, 0.88, -0.93);
  const palmFronds = [...palm(g, 5.7, 1.8, 3.7, -0.14, 227), ...palm(g, -5.8, 1.9, 3.3, 0.16, 229), ...palm(g, 8.4, 2.4, 4.1, -0.12, 231), ...palm(g, -8.6, 2.5, 3.8, 0.14, 233)];
  return asset(g, 16.8, 6.4, 11.8, (t) => {
    ship.position.y = Math.sin(t * 0.85) * 0.055; ship.rotation.z = Math.sin(t * 0.65) * 0.009;
    waves.forEach((w, i) => { w.position.x = -9 + i * 2.0 + Math.sin(t * 1.1 + i * 1.7) * 0.22; });
    sails.forEach((s, i) => { s.rotation.y = Math.sin(t * 1.35 + i) * 0.055; });
    palmFronds.forEach((f, i) => { f.m.rotation.x = f.rx + Math.sin(t * 1.6 + i) * 0.035; });
  });
};
export const makeRuangKongresWide = (): Asset3D => {
  const g = new THREE.Group();
  roomShell(g, { roomHalf: 5.6, backZ: -2.6, frontZ: 4.8, ceilY: 5.35, backW: 16, backH: 6.6, wall: "#D8C49C", side: "#CBB894", wainscot: "#8A6A44" });
  sideWindow(g, -1, 5.6, -0.7, 2.85, 1.35, 2.4);
  sideWindow(g, 1, 5.6, -0.7, 2.85, 1.35, 2.4);
  sideWindow(g, -1, 5.6, 1.55, 2.85, 1.35, 2.4);
  sideWindow(g, 1, 5.6, 1.55, 2.85, 1.35, 2.4);
  const hangUps = [hangingLamp(g, -3.6, 0.7, 5.35, 0.95), hangingLamp(g, 3.6, 0.7, 5.35, 0.95)];
  for (const wx of [-4.55, -3.3, 3.3, 4.55]) {
    box(g, 1.15, 2.4, 0.1, M("#4A3220"), wx, 2.6, -2.48);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 2.2), new THREE.MeshBasicMaterial({ color: "#F2D492" }));
    glow.position.set(wx, 2.6, -2.42); g.add(glow);
    box(g, 0.06, 2.2, 0.05, M("#4A3220"), wx, 2.6, -2.39);
    box(g, 0.95, 0.06, 0.05, M("#4A3220"), wx, 2.6, -2.39);
  }
  box(g, 10.6, 0.5, 2.2, MT(woodTex()), 0, 0.41, -1.35);
  box(g, 10.6, 0.14, 2.2, M("#8A3324"), 0, 0.72, -1.35);
  box(g, 1.2, 0.5, 0.42, MT(woodTex()), 3.4, 0.41, 0.02);
  box(g, 1.2, 0.28, 0.42, MT(woodTex()), 3.4, 0.3, 0.44);
  box(g, 1.9, 0.04, 5.2, M("#8A3324"), 0, 0.18, 2.2);
  // Banner dinaikkan (rev2) supaya tanggal 28 OKTOBER 1928 tidak
  // tertutup kepala orator tengah dan bunting di bawahnya.
  for (const x of [-3.05, 3.05]) cyl(g, 0.06, 0.08, 4.35, MT(woodTex(true)), x, 2.85, -2.25, 10);
  box(g, 5.85, 1.92, 0.08, M("#F4EDDC"), 0, 4.15, -2.25);
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.8),
    MT(wideTextTex("niBannerKongresWide", ["SUMPAH PEMUDA"], "#F4EDDC", "#8A2A22", "28 OKTOBER 1928")));
  banner.position.set(0, 4.15, -2.19); g.add(banner);
  box(g, 0.82, 1.3, 0.64, MT(woodTex(true)), -1.9, 1.44, -1.1);
  box(g, 0.96, 0.1, 0.76, MT(woodTex()), -1.9, 2.14, -1.1);
  box(g, 0.58, 0.04, 0.44, MT(paperTex("niPidatoWide")), -1.9, 2.21, -1.1, 0.12);
  cyl(g, 0.03, 0.03, 0.62, M("#22252A", 0.5), -1.58, 2.47, -1.2, 8).rotation.z = -0.3;
  sph(g, 0.11, M("#33373D", 0.45), -1.48, 2.79, -1.2, 1.25);
  box(g, 4.6, 0.1, 0.85, MT(woodTex()), 1.35, 1.32, -1.95);
  box(g, 4.6, 0.66, 0.06, M("#F4EDDC"), 1.35, 0.98, -1.56);
  for (const x of [-0.55, 0.65, 1.85, 3.05]) box(g, 0.56, 1.0, 0.12, MT(woodTex(true)), x, 1.32, -2.28);
  const f1 = makeBenderaMerahPutihNI(3.2); f1.g.position.set(-4.35, 0.16, -0.95); g.add(f1.g);
  const f2 = makeBenderaMerahPutihNI(3.2); f2.g.position.set(2.85, 0.16, -0.95); g.add(f2.g);
  const bunt: THREE.Mesh[] = [];
  for (let i = 0; i < 17; i++) {
    const tri = new THREE.Shape(); tri.moveTo(-0.15, 0); tri.lineTo(0.15, 0); tri.lineTo(0, -0.26); tri.closePath();
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.025, bevelEnabled: false }),
      M(i % 2 ? "#F6F1E2" : "#B82A2A"));
    m.position.set(-4.4 + i * 0.55, 3.02 - Math.sin((i / 16) * Math.PI) * 0.12, -2.1);
    m.castShadow = true; g.add(m); bunt.push(m);
  }
  for (let row = 0; row < 2; row++) for (let i = 0; i < 10; i++) {
    const x = -4.05 + i * 0.9, z = 0.95 + row * 1.1;
    box(g, 0.58, 0.08, 0.54, MT(woodTex()), x, 0.62, z);
    box(g, 0.58, 0.74, 0.08, MT(woodTex(true)), x, 1.02, z + 0.28);
    for (const lx of [-0.23, 0.23]) for (const lz of [-0.21, 0.21])
      box(g, 0.07, 0.6, 0.07, MT(woodTex(true)), x + lx, 0.3, z + lz);
  }
  return asset(g, 11.4, 5.5, 7.7, (t) => {
    f1.update(t); f2.update(t); hangUps.forEach((fn) => fn(t));
    bunt.forEach((m, i) => { m.rotation.x = Math.sin(t * 2 + i * 0.7) * 0.14; });
  });
};
export const makeBukuBastian = (): Asset3D => {
  const g = new THREE.Group();
  box(g, 1.12, 1.48, 0.26, M("#EFE6D2"), 0.05, 0.76, -0.04);
  const cover = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.48, 0.08),
    [M("#5E2A22"), M("#5E2A22"), M("#5E2A22"), M("#5E2A22"),
     MT(coverTex("niBukuBastian", ["INDONESIEN", "BASTIAN"], "#5E2A22", "#F5E6C8")), M("#5E2A22")]);
  cover.position.set(0, 0.76, 0.13); cover.castShadow = true; cover.receiveShadow = true; g.add(cover);
  box(g, 0.14, 1.52, 0.36, M("#3E1C16"), -0.58, 0.76, 0);
  for (const y of [0.34, 0.76, 1.18]) box(g, 0.16, 0.07, 0.38, M("#C9A227", 0.45), -0.58, y, 0);
  const ribbon = box(g, 0.09, 0.62, 0.02, M("#C9A227", 0.5), 0.3, 0.28, 0.2); ribbon.rotation.z = 0.1;
  return asset(g, 1.4, 1.65, 0.6, (t) => { ribbon.rotation.z = 0.1 + Math.sin(t * 2.2) * 0.05; });
};
export const makePelat1847 = (): Asset3D => makeYearPlateNI("1847", "JURNAL LOGAN");
export const makePelat1884_1894 = (): Asset3D => makeYearPlateNI("1884-1894", "BUKU BASTIAN");
export const makeGarisRute = (s = 1): Asset3D => {
  const g = new THREE.Group();
  // Alas laut setinggi permukaan air y0 (rev3): versi rev2 melayang
  // y0.36 dan ter-stage y0.72 sehingga pita air memotong badan S05
  // setinggi pinggang. Sekarang pulau kecil dan rute di belakang
  // karakter, di atas permukaan laut latar.
  seaPlane(g, 8.2, 3.8, 0, 0, 0);
  const isles: Array<[number, number, number]> = [[-2.55, -0.35, 1.15], [-0.15, 0.55, 0.85], [2.55, -0.3, 1.05]];
  isles.forEach(([x, z, w], idx) => {
    const sand = sph(g, 0.5, M("#E2D2A4"), x, 0.02, z, 0.3); sand.scale.x = w * 1.15; sand.scale.z = w * 0.8;
    const land = sph(g, 0.5, M("#4E7A3E"), x, 0.1, z, 0.52); land.scale.x = w; land.scale.z = w * 0.68;
    cone(g, 0.26, 0.62, M("#3E6A34"), x - w * 0.18, 0.52, z - 0.08, 12);
    tree(g, x + w * 0.28, z + 0.12, 0.85, "#356B2E", 600 + idx);
  });
  const route = routeDots([
    new THREE.Vector3(-2.55, 0.68, -0.35), new THREE.Vector3(-1.45, 1.25, 0.25),
    new THREE.Vector3(-0.15, 0.85, 0.55), new THREE.Vector3(1.25, 1.3, 0.15),
    new THREE.Vector3(2.55, 0.68, -0.3),
  ], 0.085);
  g.add(route.g);
  const rings: THREE.Mesh[] = [];
  for (const [x, z] of [[-2.55, -0.35], [2.55, -0.3]] as Array<[number, number]>) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 10, 40),
      new THREE.MeshBasicMaterial({ color: "#F5D98A", transparent: true, opacity: 0.9 }));
    ring.rotation.x = Math.PI / 2; ring.position.set(x, 0.7, z); g.add(ring); rings.push(ring);
  }
  const boat = new THREE.Group(); g.add(boat);
  box(boat, 0.62, 0.18, 0.27, MT(woodTex(true)), 0, 0.09, 0);
  cyl(boat, 0.022, 0.03, 0.72, MT(woodTex(true)), 0, 0.48, 0, 8);
  const tri = new THREE.Shape(); tri.moveTo(0, 0); tri.lineTo(0, 0.66); tri.lineTo(0.44, 0.05); tri.closePath();
  const sail = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.03, bevelEnabled: false }), M("#F6F1E2"));
  sail.position.set(0.03, 0.2, -0.015); sail.castShadow = true; boat.add(sail);
  g.scale.setScalar(s);
  return asset(g, 7.0 * s, 3.1 * s, 3.3 * s, (t) => {
    route.update(t);
    rings.forEach((ring, i) => {
      const k = 1 + Math.sin(t * 2.8 + i * 1.7) * 0.16;
      ring.scale.set(k, k, 1);
      (ring.material as THREE.MeshBasicMaterial).opacity = 0.55 + 0.4 * Math.abs(Math.sin(t * 2.8 + i * 1.7));
    });
    const k = frac(t * 0.07);
    const pos = route.curve.getPoint(k);
    const ahead = route.curve.getPoint(Math.min(1, k + 0.02));
    boat.position.copy(pos).y -= 0.12;
    boat.lookAt(ahead.x, boat.position.y, ahead.z);
    boat.rotateY(-Math.PI / 2);
    boat.rotation.z = Math.sin(t * 2) * 0.05;
  });
};

// ---------------------------------------------------------------- pijakan pantai (rev3)
// Daratan pijakan nyata untuk shot kepulauan: pantai rumput lebar
// dengan rim pasir dan garis pantai bergelombang di belakang kaki
// karakter, laut hanya di sekeliling dan belakang pantai. Karakter
// shot kepulauan berdiri di z0.95-1.12, garis pantai rumput paling
// depan z-0.66, jadi kaki selalu di darat dengan margin di atas
// 1.6 satuan, termasuk glide kamera plus minus 0.34. Daratan
// memanjang x-8..8 dan ke depan z5.2 melewati bawah frame, strip
// bawah frame darat bertekstur, bukan air kosong. Jalan pasir tengah
// dan detail rumput, batu, semak, buih pantai yang bergerak.

const groundTex = (kind: "grass" | "sand") => {
  const t = ctex(kind === "grass" ? "niGrass" : "niSand", 256, 256, (g, r) => {
    g.fillStyle = kind === "grass" ? "#6E9A4C" : "#DCC493";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2400; i++) {
      g.fillStyle = r() > 0.5 ? "rgba(255,244,214,0.10)" : "rgba(24,40,14,0.13)";
      g.fillRect(r() * 256, r() * 256, 2 + r() * 5, 1 + r() * 3);
    }
    if (kind === "grass") {
      g.strokeStyle = "rgba(38,66,26,0.55)";
      for (let i = 0; i < 800; i++) {
        const x = r() * 256, y = r() * 256;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 4 - 2, y - 4 - r() * 6); g.stroke();
      }
    }
  });
  t.repeat.set(0.55, 0.55);
  return t;
};
const SHORE_BACK: Array<[number, number]> = [
  [-8, -2.05], [-5.5, -1.62], [-3.5, -1.16], [-1.5, -0.68], [0, -0.85],
  [1.5, -0.66], [3.5, -1.18], [5.5, -1.62], [8, -2.05],
];
function shoreShape(backOffset: number) {
  const shape = new THREE.Shape();
  SHORE_BACK.forEach(([x, z], i) => {
    if (i === 0) shape.moveTo(x, -(z + backOffset));
    else shape.lineTo(x, -(z + backOffset));
  });
  shape.lineTo(8, -5.2);
  shape.lineTo(-8, -5.2);
  shape.closePath();
  return shape;
}
export const makePijakanPantai = (): Asset3D => {
  const g = new THREE.Group(); const r = rng(307);
  const sand = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shoreShape(-0.24), { depth: 0.035, bevelEnabled: false }),
    MT(groundTex("sand")),
  );
  sand.rotation.x = -Math.PI / 2; sand.receiveShadow = true; g.add(sand);
  const grass = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shoreShape(0), { depth: 0.075, bevelEnabled: false }),
    MT(groundTex("grass")),
  );
  grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; g.add(grass);
  // Jalan pasir tengah menuju pantai, di atas rumput.
  box(g, 2.05, 0.02, 6.0, M("#CDB27E"), 0, 0.082, 2.25);
  box(g, 1.7, 0.022, 6.0, M("#DCC493"), 0, 0.086, 2.25);
  // Bercak tanah dan rumput kering supaya permukaan tidak polos.
  for (let i = 0; i < 26; i++) {
    const x = -6.4 + r() * 12.8, z = -0.35 + r() * 3.6;
    if (Math.abs(x) < 1.25) continue;
    const patch = sph(g, 0.32 + r() * 0.4, M(i % 2 ? "#7FA856" : "#5E8A42"), x, 0.055, z, 0.16);
    patch.scale.x = 1.6; patch.castShadow = false;
  }
  // Rumpun rumput di belakang garis kaki dan tepi frame, berayun.
  const tufts: THREE.Mesh[] = [];
  for (let i = 0; i < 42; i++) {
    const side = i % 2 ? -1 : 1;
    const x = side * (1.45 + r() * 4.6);
    const z = i < 30 ? -0.55 + r() * 0.85 : 1.7 + r() * 1.5;
    const tuft = cone(g, 0.09, 0.42, M(i % 3 ? "#55853F" : "#6E9A4C"), x, 0.27, z, 7);
    tufts.push(tuft);
  }
  // Semak dan batu di darat dekat garis pantai, pohon kecil tepi.
  for (const [x, z, sc] of [[-4.7, -0.72, 1], [4.7, -0.72, 1.1], [-3.85, 0.05, 0.8], [3.85, 0.05, 0.85]] as Array<[number, number, number]>) {
    sph(g, 0.46 * sc, M("#4E7A3E"), x, 0.3 * sc, z, 0.72).scale.x = 1.3;
    sph(g, 0.32 * sc, M("#5E8A42"), x + 0.34 * sc, 0.24 * sc, z + 0.18, 0.7).scale.x = 1.25;
  }
  for (const [x, z, sc] of [[-2.15, -0.42, 1], [2.3, -0.4, 0.8], [-5.6, 0.55, 1.2], [5.7, 0.5, 1]] as Array<[number, number, number]>)
    sph(g, 0.24 * sc, M("#8A8578"), x, 0.13 * sc, z, 0.58).scale.x = 1.35;
  tree(g, -5.15, -0.95, 1.55, "#3E6A34", 311);
  tree(g, 5.2, -0.95, 1.45, "#356B2E", 313);
  // Buih ombak di garis pantai pasir, maju mundur halus.
  const foams: THREE.Mesh[] = [];
  SHORE_BACK.slice(1, -1).forEach(([x, z]) => {
    const foam = sph(g, 0.3, M("#F2F7F2", 0.5), x, 0.045, z - 0.34, 0.16);
    foam.scale.x = 3.1; foam.castShadow = false;
    (foam.material as THREE.MeshStandardMaterial).transparent = true;
    (foam.material as THREE.MeshStandardMaterial).opacity = 0.72;
    foams.push(foam);
  });
  return asset(g, 16, 2.2, 7.4, (t) => {
    tufts.forEach((tuft, i) => { tuft.rotation.z = Math.sin(t * 1.9 + i * 1.13) * 0.09; });
    foams.forEach((foam, i) => {
      foam.position.z = SHORE_BACK[i + 1][1] - 0.34 + Math.sin(t * 1.25 + i * 1.4) * 0.09;
      foam.scale.x = 3.1 + Math.sin(t * 1.25 + i * 1.4) * 0.35;
    });
  });
};
