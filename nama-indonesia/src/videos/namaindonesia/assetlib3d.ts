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

// Siluet pulau Indonesia disederhanakan (revisi peta 2026-12-12):
// u ke timur, v ke selatan. Sama dengan sprite PROP_PETA di generator
// 2D: Sumatra miring, Jawa horizontal, Kalimantan besar tengah,
// Sulawesi bentuk K, Papua besar timur berkepala burung.
const ISLAND_POLYS: Record<string, Array<[number, number]>> = {
  sumatra: [[0,0.28],[0.06,0.10],[0.18,0.02],[0.32,0.10],[0.48,0.26],[0.64,0.44],[0.80,0.64],[0.96,0.84],[1,0.96],[0.86,1],[0.70,0.84],[0.54,0.64],[0.38,0.46],[0.22,0.34],[0.08,0.40],[0.01,0.36]],
  kalimantan: [[0.16,0.30],[0.30,0.10],[0.50,0.02],[0.70,0.06],[0.88,0.20],[1,0.38],[0.94,0.56],[0.80,0.64],[0.84,0.80],[0.68,0.95],[0.46,1],[0.28,0.90],[0.12,0.72],[0.03,0.50],[0.06,0.36]],
  jawa: [[0,0.40],[0.08,0.18],[0.30,0.06],[0.58,0.08],[0.84,0.16],[1,0.38],[0.96,0.62],[0.78,0.84],[0.50,0.94],[0.22,0.88],[0.04,0.66]],
  sulawesi: [[0.80,0],[0.90,0.08],[0.74,0.20],[0.58,0.30],[0.86,0.34],[1,0.44],[0.82,0.54],[0.74,0.84],[0.62,1],[0.54,0.64],[0.44,0.56],[0.36,0.90],[0.22,1],[0.18,0.62],[0.06,0.44],[0.16,0.24],[0.44,0.14],[0.64,0.04]],
  papua: [[0.03,0.32],[0.10,0.14],[0.20,0.12],[0.25,0.28],[0.36,0.22],[0.54,0.10],[0.76,0.06],[0.94,0.18],[1,0.36],[0.92,0.58],[0.78,0.72],[0.58,0.80],[0.38,0.76],[0.25,0.64],[0.13,0.54],[0.04,0.46]],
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
// Pulau datar di panel tegak (menghadap kamera), rim pasir lebih besar.
function islandPanel(g: THREE.Group, name: string, x: number, y: number, w: number, h: number) {
  const rim = new THREE.Mesh(new THREE.ExtrudeGeometry(islandShape(name, w * 1.09, h * 1.09), { depth: 0.05, bevelEnabled: false }), M("#E2D2A4"));
  rim.position.set(x, y, 0.13); g.add(rim);
  const land = new THREE.Mesh(new THREE.ExtrudeGeometry(islandShape(name, w, h), { depth: 0.09, bevelEnabled: false }), M("#5E9A44"));
  land.position.set(x, y, 0.15); land.castShadow = true; g.add(land);
  return land;
}
// Pulau timbul di meja diorama (plan view, utara ke belakang -z).
function islandTable(g: THREE.Group, name: string, x: number, z: number, w: number, d: number, hgt = 0.34) {
  const rim = new THREE.Mesh(new THREE.ExtrudeGeometry(islandShape(name, w * 1.1, d * 1.12), { depth: hgt * 0.55, bevelEnabled: false }), M("#E2D2A4"));
  rim.rotation.x = -Math.PI / 2; rim.position.set(x, 0.52, z); rim.receiveShadow = true; g.add(rim);
  const land = new THREE.Mesh(new THREE.ExtrudeGeometry(islandShape(name, w, d), { depth: hgt, bevelEnabled: false }), M("#55853F"));
  land.rotation.x = -Math.PI / 2; land.position.set(x, 0.52, z);
  land.castShadow = true; land.receiveShadow = true; g.add(land);
  return land;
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
export const makePanelPetaKepulauan = (): Asset3D => {
  const g = new THREE.Group();
  box(g, 5.6, 3.3, 0.18, M("#3A2C1C"), 0, 2.05, 0);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(5.25, 2.95), M("#274B5E", 0.7));
  sea.position.set(0, 2.05, 0.11); g.add(sea);
  // Siluet Indonesia dikenali, tanpa label INDONESIA dan tanpa tanda
  // tanya bawaan: tanda tanya tunggal datang dari sprite bila staged.
  islandPanel(g, "sumatra", -1.95, 2.45, 1.35, 1.25);
  islandPanel(g, "kalimantan", -0.55, 2.62, 1.3, 1.2);
  islandPanel(g, "jawa", -0.85, 1.18, 1.9, 0.52);
  islandPanel(g, "sulawesi", 0.85, 2.28, 0.72, 1.05);
  islandPanel(g, "papua", 1.95, 2.72, 1.15, 0.95);
  for (const [x, y] of [[0.35, 1.12], [0.78, 1.08], [1.22, 1.12], [1.62, 1.42], [1.45, 1.78]] as Array<[number, number]>)
    sph(g, 0.11, M("#5E9A44"), x, y, 0.2, 0.75).scale.z = 0.4;
  const compass = new THREE.Group(); compass.position.set(-2.25, 1.05, 0.22); g.add(compass);
  const disc = cyl(compass, 0.24, 0.24, 0.05, M("#F7EED2"), 0, 0, 0, 20);
  disc.rotation.x = Math.PI / 2;
  for (let i = 0; i < 4; i++) {
    const needle = box(compass, 0.05, 0.4, 0.03, M("#7E2A20"), 0, 0, 0.04);
    needle.rotation.z = i * Math.PI / 4;
  }
  for (const x of [-2.3, 2.3]) box(g, 0.14, 0.55, 0.14, MT(woodTex(true)), x, 0.27, -0.05);
  return asset(g, 6.0, 3.95, 0.8, (t) => {
    compass.rotation.z = Math.sin(t * 0.9) * 0.22;
  });
};

// ---------------------------------------------------------------- environments
export const makeRuangJurnalSingapura = (): Asset3D => {
  const g = new THREE.Group();
  box(g, 6.8, 0.16, 4.6, MT(woodTex()), 0, 0.08, 0);
  box(g, 6.8, 3.8, 0.18, M("#D8C49C"), 0, 2.05, -2.2);
  box(g, 0.18, 3.8, 4.6, M("#CBB894"), -3.3, 2.05, 0);
  for (let i = 0; i < 4; i++) box(g, 6.8, 0.14, 0.2, MT(woodTex(true)), 0, 3.86, -1.9 + i * 1.25);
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
  const mapPanel = makePanelPetaKepulauan(); mapPanel.g.scale.setScalar(0.52);
  mapPanel.g.position.set(0.75, 1.55, -2.02); g.add(mapPanel.g);
  box(g, 3.4, 0.04, 2.0, M("#8A3324"), 0.1, 0.18, 0.75);
  box(g, 3.05, 0.045, 1.7, M("#A85A3A"), 0.1, 0.185, 0.75);
  box(g, 0.62, 0.3, 0.48, M("#EFE6D2"), 2.5, 0.31, 0.85, 0.3);
  box(g, 0.58, 0.24, 0.44, M("#E2D8C2"), 2.52, 0.58, 0.85, -0.15);
  const lampUpdate = oilLamp(g, 1.95, 0.16, 0.6, 1.5);
  return asset(g, 7.2, 4.25, 5.0, (t) => { mapPanel.update(t); lampUpdate(t); globe.rotation.y = t * 0.25; });
};
export const makePelabuhanSingapura1850 = (): Asset3D => {
  const g = new THREE.Group();
  const water = new THREE.Mesh(new THREE.PlaneGeometry(12, 5.6), M("#2E5A6E", 0.35));
  water.rotation.x = -Math.PI / 2; water.position.set(0, 0.02, -1.5); water.receiveShadow = true; g.add(water);
  const waves: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const w = box(g, 1.1, 0.045, 0.14, M("#7FA8B8", 0.4), -4.6 + i * 1.85, 0.06, -3.4 + (i % 3) * 1.15);
    w.castShadow = false; waves.push(w);
  }
  box(g, 12, 0.36, 2.2, MT(woodTex(true)), 0, 0.34, 2.45);
  for (let i = -5; i <= 5; i++) cyl(g, 0.09, 0.11, 0.95, MT(woodTex(true)), i * 1.05, 0.05, 1.5, 8);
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
  const palmFronds = palm(g, 5.35, 1.7, 3.6, -0.14, 137);
  return asset(g, 12.4, 6.1, 8.2, (t) => {
    ship.position.y = Math.sin(t * 0.9) * 0.05; ship.rotation.z = Math.sin(t * 0.7) * 0.008;
    smoke.update(t);
    waves.forEach((w, i) => { w.position.x = -4.6 + i * 1.85 + Math.sin(t * 1.1 + i * 1.7) * 0.22; });
    sails.forEach((s, i) => { s.rotation.y = Math.sin(t * 1.4 + i) * 0.05; });
    palmFronds.forEach((f, i) => { f.m.rotation.x = f.rx + Math.sin(t * 1.6 + i) * 0.035; });
  });
};
export const makeKepulauanDiorama = (): Asset3D => {
  const g = new THREE.Group(); const r = rng(139);
  box(g, 8.6, 0.5, 5.2, MT(woodTex(true)), 0, 0.25, 0);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(8.25, 4.85), M("#2E6A7E", 0.35));
  sea.rotation.x = -Math.PI / 2; sea.position.y = 0.52; sea.receiveShadow = true; g.add(sea);
  // Layout Indonesia dikenali di meja: Sumatra miring barat laut,
  // Kalimantan besar tengah utara, Jawa horizontal selatan, Sulawesi
  // K, Papua besar timur. Utara ke belakang (-z).
  islandTable(g, "sumatra", -3.05, -0.85, 1.9, 1.75, 0.36);
  islandTable(g, "kalimantan", -0.85, -1.05, 1.85, 1.7, 0.42);
  islandTable(g, "jawa", -1.35, 1.55, 2.7, 0.75, 0.3);
  islandTable(g, "sulawesi", 1.15, -0.55, 0.95, 1.45, 0.36);
  islandTable(g, "papua", 2.95, -1.0, 1.9, 1.5, 0.4);
  for (const [x, z] of [[0.35, 1.62], [0.85, 1.68], [1.4, 1.72], [2.0, 1.55], [2.25, 0.35]] as Array<[number, number]>)
    sph(g, 0.2, M("#55853F"), x, 0.58, z, 0.45).scale.x = 1.6;
  const frondSets: Array<Array<{ m: THREE.Mesh; rx: number }>> = [];
  const treeSpots: Array<[number, number]> = [
    [-3.35, -1.25], [-2.8, -0.55], [-1.15, -1.35], [-0.55, -0.8],
    [-1.9, 1.5], [-0.8, 1.6], [1.1, -0.7], [2.7, -1.25], [3.3, -0.8],
  ];
  treeSpots.forEach(([x, z], i) => {
    tree(g, x, z, 0.8 + r() * 0.35, "#356B2E", 200 + i * 7);
    if (i % 3 === 0) frondSets.push(palm(g, x + 0.32, z + 0.22, 1.15, 0.16, 300 + i));
  });
  cone(g, 0.34, 0.72, M("#3E6A34"), -0.9, 1.15, -1.15, 12);
  cone(g, 0.3, 0.62, M("#3E6A34"), 2.95, 1.08, -1.1, 12);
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
    ring.position.set(-3.4 + i * 1.7, 0.55, 2.05 - (i % 2) * 4.0);
    g.add(ring); rings.push(ring);
  }
  return asset(g, 9.0, 4.1, 5.6, (t) => {
    const a = t * 0.22;
    boat.position.set(Math.cos(a) * 3.35, 0.56 + Math.sin(t * 2.1) * 0.035, Math.sin(a) * 1.95);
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
  box(g, 7.4, 0.16, 5.0, MT(woodTex()), 0, 0.08, 0);
  box(g, 7.4, 4.1, 0.18, M("#D8C49C"), 0, 2.2, -2.4);
  box(g, 0.18, 4.1, 5.0, M("#CBB894"), -3.6, 2.2, 0);
  for (const wx of [-2.85, 2.85]) {
    box(g, 1.15, 2.3, 0.1, M("#4A3220"), wx, 2.45, -2.28);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 2.1), new THREE.MeshBasicMaterial({ color: "#F2D492" }));
    glow.position.set(wx, 2.45, -2.22); g.add(glow);
    box(g, 0.06, 2.1, 0.05, M("#4A3220"), wx, 2.45, -2.19);
    box(g, 0.95, 0.06, 0.05, M("#4A3220"), wx, 2.45, -2.19);
  }
  // stage, banner, podium, flags
  box(g, 5.6, 0.5, 2.1, MT(woodTex()), 0, 0.41, -1.25);
  box(g, 5.6, 0.14, 2.1, M("#8A3324"), 0, 0.72, -1.25);
  for (const x of [-2.65, 2.65]) cyl(g, 0.06, 0.08, 3.1, MT(woodTex(true)), x, 2.3, -2.05, 10);
  box(g, 5.45, 1.15, 0.08, M("#F4EDDC"), 0, 3.42, -2.05);
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(5.25, 0.98),
    MT(wideTextTex("niBannerKongres", ["SUMPAH PEMUDA"], "#F4EDDC", "#8A2A22", "1928")));
  banner.position.set(0, 3.42, -1.99); g.add(banner);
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
    const tri = new THREE.Shape(); tri.moveTo(-0.17, 0); tri.lineTo(0.17, 0); tri.lineTo(0, -0.34); tri.closePath();
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.025, bevelEnabled: false }),
      M(i % 2 ? "#F6F1E2" : "#B82A2A"));
    m.position.set(-2.5 + i * 0.5, 2.78 - Math.sin((i / 10) * Math.PI) * 0.16, -1.95);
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
  return asset(g, 7.8, 4.5, 5.4, (t) => {
    f1.update(t); f2.update(t);
    bunt.forEach((m, i) => { m.rotation.x = Math.sin(t * 2 + i * 0.8) * 0.14; });
  });
};
export const makePanggungProklamasi1945 = (): Asset3D => {
  const g = new THREE.Group();
  // house facade with terrace, columns, tiled roof
  box(g, 7.6, 3.3, 0.35, M("#EFE4CC"), 0, 1.95, -2.5);
  prismRoof(g, 8.4, 1.7, 2.6, M("#8A4A34"), 0, 3.6, -2.35);
  box(g, 8.5, 0.16, 2.7, M("#7A3E2C"), 0, 3.62, -2.35);
  for (const wx of [-2.7, -0.9, 0.9, 2.7]) {
    box(g, 1.0, 1.7, 0.1, M("#355E4E"), wx, 2.25, -2.3);
    box(g, 0.78, 1.48, 0.06, M("#BFE0E8", 0.35), wx, 2.25, -2.26);
    box(g, 0.06, 1.48, 0.05, M("#355E4E"), wx, 2.25, -2.22);
    box(g, 0.78, 0.06, 0.05, M("#355E4E"), wx, 2.25, -2.22);
  }
  box(g, 1.15, 2.25, 0.12, M("#4A3220"), 0, 1.45, -2.3);
  // terrace floor, steps, columns
  box(g, 7.8, 0.42, 2.5, M("#C9BBA0"), 0, 0.21, -1.15);
  for (let i = 0; i < 3; i++) box(g, 2.2, 0.14, 0.42, M("#B8A888"), 0, 0.35 - i * 0.14, 0.28 + i * 0.38);
  for (const x of [-3.5, -1.75, 1.75, 3.5]) {
    cyl(g, 0.14, 0.17, 3.15, M("#F6F1E2"), x, 1.98, -0.25, 14);
    box(g, 0.44, 0.18, 0.44, M("#E2D8C2"), x, 3.62, -0.25);
  }
  box(g, 7.8, 0.22, 0.5, M("#E2D8C2"), 0, 3.82, -0.25);
  // banner across the terrace
  box(g, 4.6, 0.95, 0.07, M("#F4EDDC"), 0, 3.15, -0.18);
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.8),
    MT(wideTextTex("niBannerProklamasi", ["INDONESIA"], "#F4EDDC", "#8A2A22")));
  banner.position.set(0, 3.15, -0.13); g.add(banner);
  // flag pole in the yard, crowd silhouettes, palms and trees
  const flag = makeBenderaMerahPutihNI(4.6); flag.g.position.set(-1.9, 0, 1.35); g.add(flag.g);
  const r = rng(149); const crowdMats = [M("#3E4A5A"), M("#5A4632"), M("#44543C"), M("#6A3A34"), M("#EFE8D8")];
  const heads: THREE.Mesh[] = [];
  // Kerumunan kecil di dua sisi depan, berbadan dan berpeci/berambut,
  // tengah kosong untuk proklamator (revisi kepala telur di kotak).
  for (let row = 0; row < 2; row++) for (let i = 0; i < 8; i++) {
    const side = i < 4 ? -1 : 1;
    const x = side * (2.15 + (i % 4) * 0.58) + (r() - 0.5) * 0.12 + row * 0.24;
    const z = 2.15 + row * 0.72;
    const body = box(g, 0.4, 0.78, 0.3, crowdMats[Math.floor(r() * 5)], x, 0.39, z);
    body.rotation.y = (r() - 0.5) * 0.3;
    const head = sph(g, 0.155, M("#9A6A3A"), x, 0.95, z, 1.05);
    heads.push(head);
    const cap = sph(g, 0.16, M(i % 2 ? "#22252A" : "#3A2A1E"), x, 1.04, z, 0.55);
    cap.scale.z = 0.9;
  }
  const fronds = [...palm(g, -4.35, -0.6, 4.1, 0.13, 151), ...palm(g, 4.45, -0.9, 3.7, -0.15, 157)];
  tree(g, 4.85, -0.35, 3.0, "#3E6A34", 163);
  box(g, 9.4, 0.1, 3.4, M("#7A9A52"), 0, 0.02, 1.55);
  return asset(g, 9.8, 5.7, 6.4, (t) => {
    flag.update(t);
    heads.forEach((h, i) => { h.position.y = 0.95 + Math.abs(Math.sin(t * 2.7 + i * 0.85)) * 0.05; });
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
  for (let i = 0; i < 12; i++) {
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.68),
      new THREE.MeshStandardMaterial({ map: paperTex("niSheet" + (i % 3)), side: THREE.DoubleSide, roughness: 0.95 }));
    sheet.castShadow = true; g.add(sheet); sheets.push(sheet);
  }
  for (let i = 0; i < 60; i++) {
    const b = sph(g, 0.03 + r() * 0.045, M(i % 4 ? "#E2D2A4" : "#C9B184"), 0, 0, 0, 0.8);
    b.castShadow = false; bits.push(b);
  }
  g.scale.setScalar(s);
  return asset(g, 3.8 * s, 3.0 * s, 2.6 * s, (t) => {
    sheets.forEach((sheet, i) => {
      const k = frac(t * 0.09 + i * 0.137);
      sheet.position.set(-1.7 + k * 3.4, 0.45 + Math.sin(k * 7 + i * 1.9) * 0.55 + (i % 3) * 0.62, Math.cos(i * 2.1) * 0.75);
      sheet.rotation.set(t * 0.9 + i * 1.3, t * 0.7 + i, Math.sin(t * 1.6 + i) * 0.6);
    });
    bits.forEach((b, i) => {
      const k = frac(t * 0.12 + i * 0.173);
      b.position.set(-1.8 + k * 3.6, 0.25 + Math.sin(k * 9 + i) * 0.6 + (i % 5) * 0.42, Math.cos(i * 2.3) * 0.95);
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
  box(g, 13.6, 0.5, 5.8, MT(woodTex(true)), 0, 0.25, 0);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(13.2, 5.4), M("#2E6A7E", 0.35));
  sea.rotation.x = -Math.PI / 2; sea.position.y = 0.52; sea.receiveShadow = true; g.add(sea);
  // Layout Indonesia lebar dikenali: Sumatra miring barat laut,
  // Kalimantan besar tengah utara, Jawa horizontal selatan, Sulawesi
  // K, Papua besar timur, Nusa Tenggara berderet di selatan timur.
  islandTable(g, "sumatra", -4.85, -0.95, 2.9, 2.6, 0.38);
  islandTable(g, "kalimantan", -1.55, -1.15, 2.9, 2.6, 0.46);
  islandTable(g, "jawa", -2.15, 1.72, 4.3, 1.05, 0.32);
  islandTable(g, "sulawesi", 1.55, -0.65, 1.45, 2.15, 0.38);
  islandTable(g, "papua", 4.55, -1.1, 3.0, 2.3, 0.44);
  for (const [x, z] of [[0.55, 1.85], [1.35, 1.92], [2.2, 1.95], [3.05, 1.8], [3.35, 0.45], [2.85, 0.85]] as Array<[number, number]>)
    sph(g, 0.26, M("#55853F"), x, 0.6, z, 0.45).scale.x = 1.7;
  const frondSets: Array<Array<{ m: THREE.Mesh; rx: number }>> = [];
  const treeSpots: Array<[number, number]> = [
    [-5.35, -1.55], [-4.55, -0.75], [-3.95, -0.1], [-2.0, -1.6], [-1.15, -0.95],
    [-0.7, -1.7], [-3.1, 1.65], [-1.6, 1.8], [1.5, -0.85], [4.05, -1.5], [5.0, -0.85],
  ];
  treeSpots.forEach(([x, z], i) => {
    tree(g, x, z, 0.8 + r() * 0.4, "#356B2E", 400 + i * 7);
    if (i % 3 === 0) frondSets.push(palm(g, x + 0.36, z + 0.26, 1.2, 0.16, 500 + i));
  });
  cone(g, 0.42, 0.85, M("#3E6A34"), -1.6, 1.3, -1.3, 12);
  cone(g, 0.38, 0.75, M("#3E6A34"), 4.55, 1.22, -1.25, 12);
  cone(g, 0.3, 0.6, M("#3E6A34"), -4.9, 1.12, -1.05, 12);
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
  return asset(g, 14.0, 4.4, 6.2, (t) => {
    route.update(t);
    const a = t * 0.16;
    boat.position.set(Math.cos(a) * 5.6, 0.56 + Math.sin(t * 2.1) * 0.035, Math.sin(a) * 2.15);
    boat.rotation.y = -a - Math.PI / 2; boat.rotation.z = Math.sin(t * 1.8) * 0.06;
    clouds.forEach((c, i) => { c.position.x = -5 + i * 3.3 + Math.sin(t * 0.16 + i * 2.1) * 0.55; });
    frondSets.flat().forEach((f, i) => { f.m.rotation.x = f.rx + Math.sin(t * 1.7 + i) * 0.04; });
  });
};

export const makePerpustakaanBastian = (): Asset3D => {
  const g = new THREE.Group();
  box(g, 9.6, 0.16, 5.2, MT(woodTex()), 0, 0.08, 0);
  box(g, 9.6, 4.3, 0.18, M("#D8C49C"), 0, 2.3, -2.5);
  box(g, 0.18, 4.3, 5.2, M("#CBB894"), -4.7, 2.3, 0);
  for (let i = 0; i < 4; i++) box(g, 9.6, 0.14, 0.2, MT(woodTex(true)), 0, 4.36, -2.1 + i * 1.35);
  const r = rng(223); const cols = ["#7A2A22", "#24382E", "#2A3A5A", "#8A6A2E", "#5A3A5E", "#355E4E", "#6E342A"];
  for (const sx of [-3.55, 3.55]) {
    box(g, 1.9, 3.4, 0.46, MT(woodTex(true)), sx, 1.86, -2.18);
    for (let shelf = 0; shelf < 5; shelf++) {
      box(g, 1.72, 0.07, 0.4, MT(woodTex()), sx, 0.42 + shelf * 0.68, -2.14);
      for (let i = 0; i < 8; i++)
        box(g, 0.16, 0.52 + r() * 0.13, 0.32, M(cols[Math.floor(r() * 7)]), sx - 0.72 + i * 0.205, 0.74 + shelf * 0.68, -2.12);
    }
  }
  box(g, 4.9, 1.95, 0.08, M("#5E2A22"), 0, 3.28, -2.38);
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(4.7, 1.76),
    MT(wideTextTex("niBannerBastian", ["BASTIAN"], "#5E2A22", "#F5D98A")));
  banner.position.set(0, 3.28, -2.32); g.add(banner);
  const mapPanel = makePanelPetaKepulauan(); mapPanel.g.scale.setScalar(0.42);
  mapPanel.g.position.set(0, 0.72, -2.3); g.add(mapPanel.g);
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
  box(g, 4.6, 0.04, 2.3, M("#5E2A22"), 0, 0.18, 0.95);
  box(g, 4.2, 0.045, 1.95, M("#7A4438"), 0, 0.185, 0.95);
  const lampUpdate = oilLamp(g, 2.55, 0.16, 0.85, 1.6);
  return asset(g, 10.0, 4.75, 5.6, (t) => {
    mapPanel.update(t); lampUpdate(t); globe.rotation.y = t * 0.22;
  });
};
export const makePelabuhanHindia = (): Asset3D => {
  const g = new THREE.Group();
  const water = new THREE.Mesh(new THREE.PlaneGeometry(12.5, 5.8), M("#2E5A6E", 0.35));
  water.rotation.x = -Math.PI / 2; water.position.set(0, 0.02, -1.6); water.receiveShadow = true; g.add(water);
  const waves: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const w = box(g, 1.1, 0.045, 0.14, M("#7FA8B8", 0.4), -5.2 + i * 1.75, 0.06, -3.6 + (i % 3) * 1.2);
    w.castShadow = false; waves.push(w);
  }
  box(g, 12.5, 0.36, 2.3, MT(woodTex(true)), 0, 0.34, 2.55);
  for (let i = -5; i <= 5; i++) cyl(g, 0.09, 0.11, 0.95, MT(woodTex(true)), i * 1.1, 0.05, 1.55, 8);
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
  const palmFronds = [...palm(g, 5.7, 1.8, 3.7, -0.14, 227), ...palm(g, -5.8, 1.9, 3.3, 0.16, 229)];
  return asset(g, 12.9, 6.4, 8.4, (t) => {
    ship.position.y = Math.sin(t * 0.85) * 0.055; ship.rotation.z = Math.sin(t * 0.65) * 0.009;
    waves.forEach((w, i) => { w.position.x = -5.2 + i * 1.75 + Math.sin(t * 1.1 + i * 1.7) * 0.22; });
    sails.forEach((s, i) => { s.rotation.y = Math.sin(t * 1.35 + i) * 0.055; });
    palmFronds.forEach((f, i) => { f.m.rotation.x = f.rx + Math.sin(t * 1.6 + i) * 0.035; });
  });
};
export const makeRuangKongresWide = (): Asset3D => {
  const g = new THREE.Group();
  box(g, 11.2, 0.16, 5.4, MT(woodTex()), 0, 0.08, 0);
  box(g, 11.2, 4.5, 0.18, M("#D8C49C"), 0, 2.4, -2.6);
  box(g, 0.18, 4.5, 5.4, M("#CBB894"), -5.5, 2.4, 0);
  for (const wx of [-4.6, -3.1, 3.1, 4.6]) {
    box(g, 1.15, 2.4, 0.1, M("#4A3220"), wx, 2.6, -2.48);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 2.2), new THREE.MeshBasicMaterial({ color: "#F2D492" }));
    glow.position.set(wx, 2.6, -2.42); g.add(glow);
    box(g, 0.06, 2.2, 0.05, M("#4A3220"), wx, 2.6, -2.39);
    box(g, 0.95, 0.06, 0.05, M("#4A3220"), wx, 2.6, -2.39);
  }
  box(g, 8.6, 0.5, 2.2, MT(woodTex()), 0, 0.41, -1.35);
  box(g, 8.6, 0.14, 2.2, M("#8A3324"), 0, 0.72, -1.35);
  for (const x of [-2.95, 2.95]) cyl(g, 0.06, 0.08, 3.5, MT(woodTex(true)), x, 2.5, -2.25, 10);
  box(g, 5.85, 2.25, 0.08, M("#F4EDDC"), 0, 3.32, -2.25);
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.1),
    MT(wideTextTex("niBannerKongresWide", ["SUMPAH PEMUDA"], "#F4EDDC", "#8A2A22", "28 OKTOBER 1928")));
  banner.position.set(0, 3.32, -2.19); g.add(banner);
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
    const tri = new THREE.Shape(); tri.moveTo(-0.19, 0); tri.lineTo(0.19, 0); tri.lineTo(0, -0.38); tri.closePath();
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.025, bevelEnabled: false }),
      M(i % 2 ? "#F6F1E2" : "#B82A2A"));
    m.position.set(-4.4 + i * 0.55, 2.06 - Math.sin((i / 16) * Math.PI) * 0.18, -2.1);
    m.castShadow = true; g.add(m); bunt.push(m);
  }
  for (let row = 0; row < 2; row++) for (let i = 0; i < 10; i++) {
    const x = -4.05 + i * 0.9, z = 0.95 + row * 1.1;
    box(g, 0.58, 0.08, 0.54, MT(woodTex()), x, 0.62, z);
    box(g, 0.58, 0.74, 0.08, MT(woodTex(true)), x, 1.02, z + 0.28);
    for (const lx of [-0.23, 0.23]) for (const lz of [-0.21, 0.21])
      box(g, 0.07, 0.6, 0.07, MT(woodTex(true)), x + lx, 0.3, z + lz);
  }
  return asset(g, 11.6, 4.9, 5.8, (t) => {
    f1.update(t); f2.update(t);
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
  box(g, 6.6, 0.34, 2.9, MT(woodTex(true)), 0, 0.17, 0);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(6.3, 2.6), M("#2E6A7E", 0.35));
  sea.rotation.x = -Math.PI / 2; sea.position.y = 0.36; sea.receiveShadow = true; g.add(sea);
  const isles: Array<[number, number, number]> = [[-2.55, -0.35, 1.15], [-0.15, 0.55, 0.85], [2.55, -0.3, 1.05]];
  isles.forEach(([x, z, w], idx) => {
    const sand = sph(g, 0.5, M("#E2D2A4"), x, 0.36, z, 0.3); sand.scale.x = w * 1.15; sand.scale.z = w * 0.8;
    const land = sph(g, 0.5, M("#4E7A3E"), x, 0.44, z, 0.52); land.scale.x = w; land.scale.z = w * 0.68;
    cone(g, 0.26, 0.62, M("#3E6A34"), x - w * 0.18, 0.86, z - 0.08, 12);
    tree(g, x + w * 0.28, z + 0.12, 0.85, "#356B2E", 600 + idx);
  });
  const route = routeDots([
    new THREE.Vector3(-2.55, 1.0, -0.35), new THREE.Vector3(-1.45, 1.75, 0.25),
    new THREE.Vector3(-0.15, 1.25, 0.55), new THREE.Vector3(1.25, 1.8, 0.15),
    new THREE.Vector3(2.55, 1.0, -0.3),
  ], 0.085);
  g.add(route.g);
  const rings: THREE.Mesh[] = [];
  for (const [x, z] of [[-2.55, -0.35], [2.55, -0.3]] as Array<[number, number]>) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 10, 40),
      new THREE.MeshBasicMaterial({ color: "#F5D98A", transparent: true, opacity: 0.9 }));
    ring.rotation.x = Math.PI / 2; ring.position.set(x, 1.02, z); g.add(ring); rings.push(ring);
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
