// assetlib3d.ts - ASSET-FIRST Phase 3 Nama Indonesia.
// Real three.js geometry from code only: no Blender, no GLB, no AI images.
// Canvas textures from code for surfaces/text only; every form is a mesh.
// Wide text plates/banners use 1024x384 canvas on wide planes (Tan Malaka
// lesson: portrait text on a wide plane gets squashed).
// Contract: builders return { g, update, frame }, origin at floor y=0.
// update(t) is a pure function of t seconds (no accumulation).
// On-screen numbers only: 1850, 1928, 1945 (facts.md).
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
  for (const ln of lines) { g.font = `800 ${ln.length > 10 ? 52 : 84}px Poppins, Arial, sans-serif`; g.fillText(ln, 320, y); y += 118; }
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
  // stylised unnamed islands: green land with sand rim, no labels at all
  const islands: Array<[number, number, number, number]> = [
    [-2.0, 2.75, 1.25, 0.6], [-0.55, 3.0, 1.5, 0.55], [1.15, 2.8, 1.3, 0.7],
    [2.2, 1.95, 0.85, 0.55], [-1.65, 1.6, 1.05, 0.5], [0.1, 1.45, 1.4, 0.48], [1.7, 1.25, 0.7, 0.42],
  ];
  for (const [x, y, w, h] of islands) {
    const sand = sph(g, 0.5, M("#E2D2A4"), x, y, 0.15, h / w); sand.scale.x = w * 1.08; sand.scale.z = 0.13;
    const land = sph(g, 0.5, M("#4E7A3E"), x, y + 0.03, 0.19, (h * 0.86) / w); land.scale.x = w * 0.92; land.scale.z = 0.15;
    cone(g, 0.17, 0.34, M("#3E6A34"), x - w * 0.18, y + 0.16, 0.24, 10);
  }
  const q = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.05),
    new THREE.MeshBasicMaterial({ map: letterTex("?", "#274B5E", "#F5D98A"), transparent: false }));
  q.position.set(0.35, 2.2, 0.3); g.add(q);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.035, 10, 40),
    new THREE.MeshBasicMaterial({ color: "#F5D98A" }));
  ring.position.set(0.35, 2.2, 0.3); g.add(ring);
  for (const x of [-2.3, 2.3]) box(g, 0.14, 0.55, 0.14, MT(woodTex(true)), x, 0.27, -0.05);
  return asset(g, 6.0, 3.95, 0.8, (t) => {
    const s = 1 + Math.sin(t * 2.6) * 0.07; q.scale.set(s, s, 1); ring.scale.set(s, s, 1);
    ring.rotation.z = Math.sin(t * 1.3) * 0.08;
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
  const desk = makeMejaJurnal1850(); desk.g.position.set(0.15, 0.16, -0.35); desk.g.rotation.y = -0.1; g.add(desk.g);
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
  return asset(g, 7.2, 4.25, 5.0, (t) => { desk.update(t); mapPanel.update(t); lampUpdate(t); globe.rotation.y = t * 0.25; });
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
  const wh = new THREE.Group(); wh.position.set(3.55, 0.5, 3.35); wh.rotation.y = -0.12; g.add(wh);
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
  // unnamed green islands, stylised layout only, no labels
  const islands: Array<[number, number, number, number, number]> = [
    [-3.0, -1.15, 1.5, 0.95, 0.5], [-1.15, -1.55, 1.8, 1.05, 0.72], [1.05, -1.35, 1.6, 1.0, 0.6],
    [2.95, -0.75, 1.15, 0.85, 0.45], [-2.35, 0.75, 1.35, 0.9, 0.42], [0.0, 0.95, 1.9, 0.95, 0.55],
    [2.35, 1.05, 1.0, 0.75, 0.38], [3.55, 1.45, 0.72, 0.58, 0.3],
  ];
  const frondSets: Array<Array<{ m: THREE.Mesh; rx: number }>> = [];
  islands.forEach(([x, z, w, d, h], idx) => {
    const sand = sph(g, 0.5, M("#E2D2A4"), x, 0.5, z, 0.32); sand.scale.x = w * 1.12; sand.scale.z = d * 1.12;
    const land = sph(g, 0.5, M(idx % 2 ? "#4E7A3E" : "#55853F"), x, 0.56, z, h); land.scale.x = w; land.scale.z = d;
    cone(g, 0.34, h * 1.5, M("#3E6A34"), x - w * 0.16, 0.62 + h * 0.72, z - d * 0.1, 12);
    for (let i = 0; i < 4; i++)
      tree(g, x + (r() - 0.5) * w * 0.95, z + (r() - 0.5) * d * 0.85, 0.75 + r() * 0.45, "#356B2E", 200 + idx * 7 + i);
    if (idx % 2 === 0) frondSets.push(palm(g, x + w * 0.3, z + d * 0.28, 1.25, 0.16, 300 + idx));
  });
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
    for (let k = 0; k < 4; k++) { const p = sph(c, 0.34 + r() * 0.2, M("#FFFFFF", 1), k * 0.42 - 0.63, r() * 0.16, 0, 0.62); p.castShadow = false; }
    c.position.set(-3 + i * 3, 3.15 + (i % 2) * 0.45, -1.4 + i * 0.5); g.add(c); clouds.push(c);
  }
  const rings: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.028, 8, 36),
      new THREE.MeshBasicMaterial({ color: "#BFE0E8", transparent: true, opacity: 0.6 }));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(-3.4 + i * 1.7, 0.55, 1.85 - (i % 2) * 3.5);
    g.add(ring); rings.push(ring);
  }
  return asset(g, 9.0, 4.1, 5.6, (t) => {
    const a = t * 0.22;
    boat.position.set(Math.cos(a) * 3.35, 0.56 + Math.sin(t * 2.1) * 0.035, Math.sin(a) * 1.75);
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
    MT(wideTextTex("niBannerProklamasi", ["INDONESIA"], "#F4EDDC", "#8A2A22", "1945")));
  banner.position.set(0, 3.15, -0.13); g.add(banner);
  // flag pole in the yard, crowd silhouettes, palms and trees
  const flag = makeBenderaMerahPutihNI(4.6); flag.g.position.set(-1.9, 0, 1.35); g.add(flag.g);
  const r = rng(149); const crowdMats = [M("#3E4A5A"), M("#5A4632"), M("#44543C"), M("#6A3A34"), M("#EFE8D8")];
  const heads: THREE.Mesh[] = [];
  for (let row = 0; row < 2; row++) for (let i = 0; i < 9; i++) {
    const x = -0.6 + i * 0.72 + (r() - 0.5) * 0.18, z = 2.0 + row * 0.8;
    box(g, 0.5, 0.66, 0.34, crowdMats[Math.floor(r() * 5)], x, 0.33, z);
    heads.push(sph(g, 0.2, M("#9A6A3A"), x, 0.88, z, 1.08));
  }
  const fronds = [...palm(g, -4.35, -0.6, 4.1, 0.13, 151), ...palm(g, 4.45, -0.9, 3.7, -0.15, 157)];
  tree(g, 4.15, 1.15, 3.2, "#3E6A34", 163);
  box(g, 9.4, 0.1, 3.4, M("#7A9A52"), 0, 0.02, 1.55);
  return asset(g, 9.8, 5.7, 6.4, (t) => {
    flag.update(t);
    heads.forEach((h, i) => { h.position.y = 0.88 + Math.abs(Math.sin(t * 2.7 + i * 0.85)) * 0.07; });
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
  // the letter O block: the u that became o, glowing with sparkles
  box(g, 1.7, 0.24, 1.0, MT(woodTex(true)), 0, 0.12, 0);
  const side = M("#B82A2A");
  const cube = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 0.7),
    [side, side, side, side, MT(letterTex("O", "#B82A2A", "#F6F1E2")), side]);
  cube.position.set(0, 0.95, 0); cube.castShadow = true; cube.receiveShadow = true; g.add(cube);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.045, 10, 44),
    new THREE.MeshBasicMaterial({ color: "#F5D98A", transparent: true, opacity: 0.85 }));
  halo.position.set(0, 0.98, 0.1); g.add(halo);
  const stars: THREE.Mesh[] = []; const geo = starGeo();
  for (let i = 0; i < 14; i++) {
    const sp = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: "#FFE9A8", transparent: true, opacity: 0.9 }));
    sp.scale.setScalar(0.55); g.add(sp); stars.push(sp);
  }
  g.scale.setScalar(s);
  return asset(g, 2.9 * s, 2.7 * s, 1.1 * s, (t) => {
    cube.position.y = 0.95 + Math.sin(t * 2.2) * 0.07;
    cube.rotation.y = Math.sin(t * 1.4) * 0.16;
    halo.rotation.z = t * 0.7;
    halo.scale.setScalar(1 + Math.sin(t * 2.6) * 0.06);
    stars.forEach((sp, i) => {
      const a = t * 1.05 + i * (Math.PI * 2 / stars.length);
      sp.position.set(Math.cos(a) * 1.18, 1.05 + Math.sin(a * 1.6) * 0.82, 0.3);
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
