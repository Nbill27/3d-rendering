// assetlib3d.ts - ASSET-FIRST Phase 3B/3C Tan Malaka.
// Real three.js geometry from code only: no Blender, no GLB, no AI images.
// Canvas textures from code for surfaces/text only; every form is a mesh.
// Contract: builders return { g, update, frame }, origin at floor y=0
// except tabletop props. update(t) pure function of t seconds.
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
const woodTex = (dark = false) => ctex(dark ? "tmWoodDark" : "tmWood", 512, 256, (g, r) => {
  g.fillStyle = dark ? "#4A2A1A" : "#7A4A22"; g.fillRect(0, 0, 512, 256);
  for (let p = 0; p < 4; p++) {
    g.fillStyle = dark ? ["#54321E", "#462816", "#5C3820", "#4E2E1A"][p] : ["#86562A", "#74461F", "#8F5E2E", "#7A4A22"][p];
    g.fillRect(0, p * 64, 512, 64);
    g.strokeStyle = "rgba(40,22,8,0.45)"; g.lineWidth = 2;
    for (let k = 0; k < 8; k++) { const y = p * 64 + 6 + r() * 52; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(150, y + (r() - 0.5) * 9, 340, y + (r() - 0.5) * 9, 512, y + (r() - 0.5) * 6); g.stroke(); }
    g.fillStyle = "rgba(0,0,0,0.55)"; g.fillRect(0, p * 64, 512, 3);
  }
});
const thatchTex = () => ctex("tmThatch", 512, 512, (g, r) => {
  g.fillStyle = "#2E2118"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2400; i++) {
    const x = r() * 512, y = r() * 512, l = 26 + r() * 44;
    g.strokeStyle = ["#453322", "#241810", "#57402A", "#33241A"][Math.floor(r() * 4)];
    g.lineWidth = 2 + r() * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 10, y + l); g.stroke();
  }
});
const rockTex = () => ctex("tmRock", 512, 512, (g, r) => {
  g.fillStyle = "#4A443C"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) {
    g.fillStyle = ["#5A544A", "#3A352E", "#6A6256", "#2E2A24"][Math.floor(r() * 4)];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 14 + r() * 46, 8 + r() * 26, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
const textTex = (key: string, lines: string[], bg: string, fg: string, sub?: string) => ctex(key, 640, 800, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 640, 800);
  g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(36, 36, 568, 728);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  let y = 190;
  for (const ln of lines) { g.font = `800 ${ln.length > 11 ? 54 : 72}px Poppins, Arial, sans-serif`; g.fillText(ln, 320, y); y += 104; }
  if (sub) { g.font = "800 58px Poppins, Arial, sans-serif"; g.fillText(sub, 320, 668); }
  g.beginPath(); g.arc(320, 586, 34, 0, Math.PI * 2); g.stroke();
  g.font = "800 36px Poppins, Arial, sans-serif"; g.fillText("TM", 320, 588);
});

const wideTextTex = (key: string, lines: string[], bg: string, fg: string, sub?: string) => ctex(key, 1024, 384, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 384);
  g.strokeStyle = fg; g.lineWidth = 7; g.strokeRect(28, 28, 968, 328);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  const n = lines.length + (sub ? 1 : 0);
  let y = 192 - (n - 1) * 62;
  for (const ln of lines) { g.font = `800 ${ln.length > 11 ? 92 : 118}px Poppins, Arial, sans-serif`; g.fillText(ln, 512, y); y += 124; }
  if (sub) { g.font = "800 72px Poppins, Arial, sans-serif"; g.fillText(sub, 512, y); }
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
  // Triangular prism ridge along z.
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

// ---------------------------------------------------------------- props 3D
export const makeBukuRepublik = (): Asset3D => {
  const g = new THREE.Group();
  box(g, 1.05, 1.4, 0.20, M("#EFE6D2"), 0.04, 0.72, -0.03);
  const cover = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.4, 0.07),
    [M("#5E1E18"), M("#5E1E18"), M("#5E1E18"), M("#5E1E18"),
     MT(textTex("tmBukuRepublik", ["NAAR DE", "REPUBLIK", "INDONESIA"], "#7A2A22", "#F5E6C8", "1925")), M("#5E1E18")]);
  cover.position.set(0, 0.72, 0.10); cover.castShadow = true; cover.receiveShadow = true; g.add(cover);
  return asset(g, 1.25, 1.55, 0.5);
};
export const makeBukuMadilog = (): Asset3D => {
  const g = new THREE.Group();
  box(g, 1.05, 1.4, 0.22, M("#EFE6D2"), 0.04, 0.72, -0.03);
  const cover = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.4, 0.07),
    [M("#1C2C22"), M("#1C2C22"), M("#1C2C22"), M("#1C2C22"),
     MT(textTex("tmBukuMadilog", ["MADILOG", "MATERIALISME", "DIALEKTIKA", "LOGIKA"], "#24382E", "#F5E6C8")), M("#1C2C22")]);
  cover.position.set(0, 0.72, 0.11); cover.castShadow = true; cover.receiveShadow = true; g.add(cover);
  return asset(g, 1.25, 1.55, 0.5);
};
export const makeKoper = (): Asset3D => {
  const g = new THREE.Group();
  box(g, 1.7, 1.05, 0.52, M("#7A4E26"), 0, 0.56, 0);
  box(g, 1.74, 0.34, 0.56, M("#8A5A2E"), 0, 0.92, 0);
  for (const x of [-0.5, 0.5]) { box(g, 0.13, 1.1, 0.57, M("#4A2E18"), x, 0.56, 0); box(g, 0.2, 0.18, 0.06, M("#C9A227", 0.45), x, 0.62, 0.29); }
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.05, 10, 24, Math.PI), M("#4A2E18"));
  handle.position.set(0, 1.10, 0); handle.castShadow = true; g.add(handle);
  const labels: Array<[number, number, string]> = [[-0.45, 0.36, "KANTON"], [0.42, 0.36, "MANILA"], [0.02, 0.82, "BANGKOK"]];
  for (const [x, y, t] of labels) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.2),
      MT(wideTextTex("tmLabelW" + t, [t], "#EFE6D2", "#7A2A22")));
    p.position.set(x, y, 0.285); g.add(p);
  }
  return asset(g, 1.95, 1.55, 0.8);
};
export const makeGerobakBatuBara = (): Asset3D => {
  const g = new THREE.Group(); const r = rng(41);
  const iron = M("#33373D", 0.6);
  box(g, 1.7, 0.72, 1.05, iron, 0, 0.78, 0);
  box(g, 1.82, 0.12, 1.17, M("#454A52", 0.55), 0, 1.16, 0);
  for (let i = 0; i < 22; i++) {
    const c = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11 + r() * 0.09), M("#1E1C1A", 0.75));
    c.position.set((r() - 0.5) * 1.35, 1.18 + r() * 0.16, (r() - 0.5) * 0.78);
    c.rotation.set(r() * 3, r() * 3, r() * 3); c.castShadow = true; g.add(c);
  }
  const wheels: THREE.Mesh[] = [];
  for (const x of [-0.58, 0.58]) for (const z of [-0.46, 0.46]) {
    const w = cyl(g, 0.27, 0.27, 0.1, M("#22252A", 0.5), x, 0.27, z, 22);
    w.rotation.x = Math.PI / 2; wheels.push(w);
  }
  for (const z of [-0.46, 0.46]) box(g, 2.6, 0.07, 0.09, M("#6A7078", 0.4), 0, 0.035, z);
  for (let i = -3; i <= 3; i++) box(g, 0.16, 0.05, 1.2, MT(woodTex(true)), i * 0.38, 0.015, 0);
  return asset(g, 2.8, 1.55, 1.5, (t) => { for (const w of wheels) w.rotation.y = t * 1.4; });
};
export const makeBenderaMerahPutih = (h = 3.6): Asset3D => {
  const g = new THREE.Group();
  cyl(g, 0.045, 0.06, h, MT(woodTex(true)), 0, h / 2, 0, 10);
  sph(g, 0.09, M("#E8B83A", 0.4), 0, h + 0.06, 0);
  cyl(g, 0.34, 0.44, 0.22, M("#8A8578"), 0, 0.11, 0, 18);
  const f = flagMesh(1.55, 0.92); f.m.position.set(0.82, h - 0.55, 0); g.add(f.m);
  return asset(g, 2.0, h + 0.25, 0.7, f.update);
};
export const makeMejaKerja1940 = (): Asset3D => {
  const g = new THREE.Group();
  box(g, 2.3, 0.13, 1.15, MT(woodTex()), 0, 1.02, 0);
  for (const x of [-1.02, 1.02]) for (const z of [-0.44, 0.44]) box(g, 0.13, 1.0, 0.13, MT(woodTex(true)), x, 0.5, z);
  box(g, 2.0, 0.34, 0.95, MT(woodTex(true)), 0, 0.78, 0);
  // typewriter
  const tw = new THREE.Group(); tw.position.set(-0.42, 1.09, 0.02); tw.rotation.y = 0.16; g.add(tw);
  box(tw, 0.92, 0.24, 0.72, M("#2E3138", 0.55), 0, 0.12, 0);
  const paper = box(tw, 0.62, 0.78, 0.025, M("#F4EDDC"), 0, 0.55, -0.24); paper.rotation.x = -0.22;
  const roller = cyl(tw, 0.07, 0.07, 0.95, M("#171A1E", 0.5), 0, 0.34, -0.26, 14); roller.rotation.z = Math.PI / 2;
  for (let r2 = 0; r2 < 3; r2++) for (let i = 0; i < 8; i++) cyl(tw, 0.035, 0.035, 0.03, M("#EFE6D2"), -0.32 + i * 0.09, 0.26 + r2 * 0.015, 0.10 + r2 * 0.11, 10);
  // stack of books + oil lamp
  box(g, 0.62, 0.13, 0.46, M("#7A2A22"), 0.72, 1.16, -0.18, 0.2);
  box(g, 0.56, 0.12, 0.42, M("#24382E"), 0.72, 1.29, -0.18, -0.12);
  cyl(g, 0.13, 0.19, 0.3, M("#9A4A2A"), 0.88, 1.24, 0.34, 14);
  const flame = cone(g, 0.075, 0.3, new THREE.MeshBasicMaterial({ color: "#F5A623" }), 0.88, 1.55, 0.34, 12);
  return asset(g, 2.6, 2.0, 1.5, (t) => { flame.scale.set(1 + Math.sin(t * 11) * 0.16, 1 + Math.sin(t * 13.7) * 0.2, 1); flame.rotation.z = Math.sin(t * 9) * 0.09; });
};
export const makePelatNamaTanMalaka = (): Asset3D => {
  const g = new THREE.Group();
  box(g, 1.7, 1.05, 0.14, M("#3A2410"), 0, 0.78, 0);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 0.92),
    MT(wideTextTex("tmPelatNamaW", ["TAN", "MALAKA"], "#3A2410", "#F5D98A", "1897-1949")));
  face.position.set(0, 0.78, 0.08); g.add(face);
  for (const x of [-0.62, 0.62]) box(g, 0.11, 0.55, 0.11, MT(woodTex(true)), x, 0.27, -0.05);
  return asset(g, 1.95, 1.5, 0.55);
};
export const makeYearPlateTM = (year: string, sub: string): Asset3D => {
  const g = new THREE.Group();
  box(g, 1.55, 0.95, 0.13, M("#3A2410"), 0, 0.72, 0);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.83),
    MT(wideTextTex("tmPlateW" + year + sub, [year], "#3A2410", "#F5D98A", sub)));
  face.position.set(0, 0.72, 0.075); g.add(face);
  for (const x of [-0.56, 0.56]) box(g, 0.1, 0.5, 0.1, MT(woodTex(true)), x, 0.25, -0.04);
  return asset(g, 1.8, 1.35, 0.5);
};

// ---------------------------------------------------------------- environments
export const makeRumahGadang = (): Asset3D => {
  const g = new THREE.Group();
  // stilts + body with carved-color panels
  for (const x of [-1.9, -0.65, 0.65, 1.9]) for (const z of [-0.8, 0.8]) cyl(g, 0.09, 0.11, 1.1, MT(woodTex(true)), x, 0.55, z, 10);
  box(g, 4.6, 0.18, 2.3, MT(woodTex()), 0, 1.16, 0);
  box(g, 4.4, 1.55, 2.05, M("#8A5A34"), 0, 2.02, 0);
  const panelCols = ["#B82A2A", "#E8B83A", "#24382E", "#B82A2A", "#E8B83A"];
  for (let i = 0; i < 5; i++) {
    box(g, 0.72, 1.1, 0.07, M(panelCols[i]), -1.72 + i * 0.86, 2.02, 1.06);
    const dia = box(g, 0.34, 0.34, 0.05, M("#F5E6C8"), -1.72 + i * 0.86, 2.02, 1.11); dia.rotation.z = Math.PI / 4;
  }
  box(g, 0.78, 1.3, 0.08, M("#3A2410"), 0, 1.92, 1.08);
  // gonjong roofs: sweeping upturned horns, main + two side
  const roofMat = MT(thatchTex());
  const gonjong = (cx: number, w: number, baseY: number, peak: number) => {
    const shape = new THREE.Shape();
    shape.moveTo(cx - w / 2, baseY + peak * 0.98);
    shape.quadraticCurveTo(cx - w * 0.30, baseY + peak * 0.18, cx, baseY + peak * 0.34);
    shape.quadraticCurveTo(cx + w * 0.30, baseY + peak * 0.18, cx + w / 2, baseY + peak * 0.98);
    shape.lineTo(cx + w / 2 - 0.16, baseY + peak * 1.12);
    shape.quadraticCurveTo(cx, baseY + peak * 0.62, cx - w / 2 + 0.16, baseY + peak * 1.12);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 2.5, bevelEnabled: false });
    geo.translate(0, 0, -1.25);
    const m = new THREE.Mesh(geo, roofMat); m.castShadow = true; m.receiveShadow = true; g.add(m);
  };
  gonjong(0, 5.6, 2.78, 1.9);
  gonjong(-2.15, 2.5, 2.62, 1.35);
  gonjong(2.15, 2.5, 2.62, 1.35);
  // upturned horn tips so the gonjong silhouette reads from the front
  for (const [hx, hy, tilt] of [[-2.78, 4.62, 0.62], [2.78, 4.62, -0.62], [-3.38, 3.94, 0.62], [3.38, 3.94, -0.62]] as Array<[number, number, number]>) {
    const horn = cone(g, 0.17, 1.15, roofMat, hx, hy, 0, 10); horn.rotation.z = tilt;
  }
  // stairs
  for (let i = 0; i < 5; i++) box(g, 0.9, 0.09, 0.3, MT(woodTex()), 0, 0.22 + i * 0.22, 1.95 - i * 0.2);
  tree(g, -3.3, -0.6, 3.6, "#3E6A34", 7); tree(g, 3.4, -0.9, 4.1, "#355E2E", 11);
  return asset(g, 7.6, 5.0, 3.6);
};
export const makeRuangTulisKanton = (): Asset3D => {
  const g = new THREE.Group();
  box(g, 6.4, 0.16, 4.4, MT(woodTex()), 0, 0.08, 0);
  box(g, 6.4, 3.6, 0.18, M("#CBB894"), 0, 1.95, -2.1);
  box(g, 0.18, 3.6, 4.4, M("#BFA87E"), -3.1, 1.95, 0);
  // window with lattice + warm light plane
  box(g, 1.7, 2.1, 0.1, M("#4A3220"), -1.55, 2.25, -1.98);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.85), new THREE.MeshBasicMaterial({ color: "#F2D492" }));
  glow.position.set(-1.55, 2.25, -1.92); g.add(glow);
  for (let i = -1; i <= 1; i++) { box(g, 0.06, 1.85, 0.05, M("#4A3220"), -1.55 + i * 0.48, 2.25, -1.90); box(g, 1.45, 0.06, 0.05, M("#4A3220"), -1.55, 2.25 + i * 0.6, -1.90); }
  const desk = makeMejaKerja1940(); desk.g.position.set(0.55, 0.16, -0.55); g.add(desk.g);
  // bookshelf
  box(g, 1.5, 2.6, 0.42, MT(woodTex(true)), 2.45, 1.46, -1.78);
  const r = rng(23); const cols = ["#7A2A22", "#24382E", "#2A3A5A", "#8A6A2E", "#5A3A5E"];
  for (let shelf = 0; shelf < 3; shelf++) for (let i = 0; i < 7; i++)
    box(g, 0.13, 0.52 + r() * 0.14, 0.3, M(cols[Math.floor(r() * 5)]), 1.92 + i * 0.18, 0.72 + shelf * 0.78, -1.72);
  // hanging scroll with red seal
  box(g, 0.72, 1.7, 0.05, M("#F4EDDC"), 0.95, 2.45, -1.96);
  box(g, 0.2, 0.2, 0.06, M("#B82A2A"), 0.95, 1.92, -1.94);
  return asset(g, 6.8, 4.0, 4.8, desk.update);
};
export const makePelabuhanKapal = (): Asset3D => {
  const g = new THREE.Group();
  const water = new THREE.Mesh(new THREE.PlaneGeometry(11, 5.4), M("#2E5A6E", 0.35));
  water.rotation.x = -Math.PI / 2; water.position.set(0, 0.02, -1.2); water.receiveShadow = true; g.add(water);
  box(g, 11, 0.34, 2.0, MT(woodTex(true)), 0, 0.32, 2.2);
  for (let i = -5; i <= 5; i++) cyl(g, 0.09, 0.11, 0.9, MT(woodTex(true)), i * 1.0, 0.05, 1.35, 8);
  // ship hull + superstructure + funnel + mast
  const ship = new THREE.Group(); ship.position.set(-0.4, 0, -1.5); g.add(ship);
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-3.4, 0.25); hullShape.lineTo(3.1, 0.25); hullShape.lineTo(3.75, 1.25); hullShape.lineTo(-3.0, 1.25); hullShape.closePath();
  const hullGeo = new THREE.ExtrudeGeometry(hullShape, { depth: 1.5, bevelEnabled: false }); hullGeo.translate(0, 0, -0.75);
  const hull = new THREE.Mesh(hullGeo, M("#2E3138", 0.6)); hull.castShadow = true; hull.receiveShadow = true; ship.add(hull);
  box(ship, 6.2, 0.16, 1.56, M("#B82A2A"), 0.1, 1.32, 0);
  box(ship, 3.4, 0.85, 1.25, M("#EFE8D8"), -0.5, 1.82, 0);
  box(ship, 2.4, 0.7, 1.1, M("#E2D8C2"), -0.7, 2.58, 0);
  for (let i = 0; i < 7; i++) cyl(ship, 0.11, 0.11, 0.06, M("#F2D492", 0.3), -2.4 + i * 0.72, 0.82, 0.78, 12).rotation.x = Math.PI / 2;
  const funnel = cyl(ship, 0.34, 0.4, 1.5, M("#33373D", 0.55), 0.9, 3.1, 0, 18);
  cyl(ship, 0.36, 0.36, 0.3, M("#B82A2A"), 0.9, 3.72, 0, 18);
  cyl(ship, 0.05, 0.07, 3.2, MT(woodTex(true)), 2.55, 2.8, 0, 8);
  cyl(ship, 0.05, 0.07, 2.8, MT(woodTex(true)), -2.75, 2.6, 0, 8);
  const smoke = makeAsapTM(0.85); smoke.g.position.set(0.5, 3.85, -1.5); g.add(smoke.g);
  // crates + barrels on dock
  box(g, 0.85, 0.85, 0.85, MT(woodTex()), 3.3, 0.92, 2.2, 0.3);
  box(g, 0.7, 0.7, 0.7, MT(woodTex()), 3.25, 1.7, 2.25, -0.15);
  cyl(g, 0.34, 0.38, 0.9, MT(woodTex(true)), -3.6, 0.95, 2.3, 14);
  cyl(g, 0.34, 0.38, 0.9, MT(woodTex(true)), -2.85, 0.95, 2.45, 14);
  return asset(g, 11.4, 5.6, 7.6, (t) => { ship.position.y = Math.sin(t * 0.9) * 0.05; ship.rotation.z = Math.sin(t * 0.7) * 0.008; smoke.update(t); void funnel; });
};
export const makePanelPetaRute = (): Asset3D => {
  const g = new THREE.Group();
  box(g, 5.6, 3.5, 0.18, M("#3A2C1C"), 0, 2.0, 0);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(5.25, 3.15), M("#274B5E", 0.7));
  sea.position.set(0, 2.0, 0.11); g.add(sea);
  // stylised land blobs (not geographic claims), route dots + arcs
  const land = M("#C9B184");
  const blobs: Array<[number, number, number, number]> = [[-1.9, 2.7, 1.15, 0.62], [-0.4, 3.0, 1.35, 0.55], [1.35, 2.75, 1.2, 0.7], [2.15, 1.75, 0.75, 0.5], [-1.5, 1.45, 0.95, 0.5], [0.35, 1.3, 1.25, 0.45]];
  for (const [x, y, w, h] of blobs) { const b = sph(g, 0.5, land, x, y, 0.16, h / w); b.scale.x = w; b.scale.z = 0.14; }
  const stops: Array<[number, number, string]> = [[-1.85, 2.55, "BELANDA"], [-0.45, 2.95, "MOSKOW"], [1.25, 2.65, "KANTON"], [2.1, 1.8, "MANILA"], [0.35, 1.35, "BAYAH"]];
  const dotMat = new THREE.MeshBasicMaterial({ color: "#F5D98A" });
  const pts: THREE.Vector3[] = [];
  for (const [x, y, t] of stops) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), dotMat); d.position.set(x, y, 0.24); g.add(d);
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.24), MT(wideTextTex("tmRuteW" + t, [t], "#274B5E", "#F5E6C8")));
    lab.position.set(x, y - 0.27, 0.2); g.add(lab);
    pts.push(new THREE.Vector3(x, y, 0.24));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.028, 8), new THREE.MeshBasicMaterial({ color: "#E8B83A" }));
  g.add(tube);
  const runner = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), new THREE.MeshBasicMaterial({ color: "#FFDF8A" }));
  g.add(runner);
  for (const x of [-2.3, 2.3]) box(g, 0.14, 0.5, 0.14, MT(woodTex(true)), x, 0.25, -0.05);
  return asset(g, 6.0, 4.1, 0.8, (t) => { const p = curve.getPoint(frac(t * 0.14)); runner.position.copy(p); });
};
export const makeTambangBayah = (): Asset3D => {
  const g = new THREE.Group();
  // hill with mine mouth
  const hill = sph(g, 3.4, MT(rockTex()), -0.6, -0.7, -1.7, 0.95); hill.scale.x = 1.45; hill.scale.z = 0.85;
  tree(g, -3.9, -1.4, 3.4, "#355E2E", 31); tree(g, 3.9, -1.8, 3.9, "#3E6A34", 37);
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(1.05, 26, 0, Math.PI), new THREE.MeshBasicMaterial({ color: "#0C0A08" }));
  mouth.position.set(-0.6, 0.62, 0.92); g.add(mouth);
  box(g, 2.1, 0.65, 0.1, new THREE.MeshBasicMaterial({ color: "#0C0A08" }), -0.6, 0.32, 0.92);
  for (const x of [-1.78, 0.58]) box(g, 0.24, 1.85, 0.24, MT(woodTex(true)), x, 0.92, 0.98);
  box(g, 2.75, 0.28, 0.28, MT(woodTex(true)), -0.6, 1.92, 0.98);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.36), MT(wideTextTex("tmBayahW", ["BAYAH"], "#3A2410", "#F5D98A")));
  sign.position.set(-0.6, 2.28, 1.0); g.add(sign);
  const cart = makeGerobakBatuBara(); cart.g.position.set(1.15, 0, 1.55); cart.g.rotation.y = -0.28; g.add(cart.g);
  // coal piles + sacks
  const r = rng(53);
  for (const [px, pz] of [[-3.1, 1.5], [3.4, 1.2]] as Array<[number, number]>) {
    cone(g, 0.85, 0.75, M("#22201E", 0.8), px, 0.37, pz, 18);
    for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(new THREE.DodecahedronGeometry(0.1 + r() * 0.08), M("#171512", 0.8)); c.position.set(px + (r() - 0.5) * 1.2, 0.1 + r() * 0.3, pz + (r() - 0.5) * 0.8); c.castShadow = true; g.add(c); }
  }
  const smoke = makeAsapTM(0.7); smoke.g.position.set(2.9, 1.5, -0.9); g.add(smoke.g);
  cyl(g, 0.22, 0.3, 1.6, M("#6A4A34"), 2.9, 0.8, -0.9, 14);
  return asset(g, 9.2, 4.6, 5.4, (t) => { cart.update(t); smoke.update(t); });
};
export const makePanggungOrasi = (): Asset3D => {
  const g = new THREE.Group();
  box(g, 6.2, 0.5, 3.0, MT(woodTex()), 0, 0.25, 0);
  box(g, 6.2, 0.16, 3.0, M("#8A3324"), 0, 0.58, 0);
  for (const x of [-2.9, 2.9]) cyl(g, 0.07, 0.09, 3.4, MT(woodTex(true)), x, 2.2, -1.3, 10);
  box(g, 6.0, 1.05, 0.08, M("#F4EDDC"), 0, 3.35, -1.3);
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(5.7, 0.88), MT(wideTextTex("tmBannerW", ["MERDEKA 100%"], "#F4EDDC", "#8A2A22")));
  banner.position.set(0, 3.35, -1.24); g.add(banner);
  const f1 = makeBenderaMerahPutih(3.3); f1.g.position.set(-3.55, 0, 0.9); g.add(f1.g);
  const f2 = makeBenderaMerahPutih(3.3); f2.g.position.set(2.05, 0, 0.9); g.add(f2.g);
  // microphone stand
  cyl(g, 0.035, 0.035, 1.55, M("#22252A", 0.5), 0, 1.42, 0.75, 8);
  sph(g, 0.13, M("#33373D", 0.45), 0, 2.28, 0.75, 1.25);
  cyl(g, 0.3, 0.36, 0.08, M("#22252A", 0.5), 0, 0.7, 0.75, 16);
  // crowd silhouettes: simple heads + shoulders rows (background, 3D)
  const r = rng(67); const crowdMats = [M("#3E4A5A"), M("#5A4632"), M("#44543C"), M("#6A3A34")];
  const heads: THREE.Mesh[] = [];
  for (let row = 0; row < 2; row++) for (let i = 0; i < 9; i++) {
    const x = -3.4 + i * 0.85 + (r() - 0.5) * 0.2, z = 2.15 + row * 0.75;
    box(g, 0.52, 0.62, 0.34, crowdMats[Math.floor(r() * 4)], x, 0.31, z);
    heads.push(sph(g, 0.21, M("#9A6A3A"), x, 0.82, z, 1.08));
  }
  return asset(g, 8.6, 4.5, 5.6, (t) => { f1.update(t); f2.update(t); heads.forEach((h, i) => { h.position.y = 0.82 + Math.abs(Math.sin(t * 2.6 + i * 0.9)) * 0.07; }); });
};
export const makeDesaSelopanggung = (): Asset3D => {
  const g = new THREE.Group();
  // Gunung Wilis backdrop cone + mist band
  const mt = cone(g, 4.6, 4.8, M("#4E6250"), -1.6, 2.4, -4.6, 26); mt.scale.z = 0.62;
  cone(g, 3.2, 3.4, M("#5E7260"), 3.4, 1.7, -4.2, 22).scale.z = 0.6;
  const mist = makeKabutTM(0.55); mist.g.position.set(0, 1.9, -3.4); g.add(mist.g);
  // village huts
  const hut = (x: number, z: number, s: number, ry: number) => {
    const h = new THREE.Group(); h.position.set(x, 0, z); h.rotation.y = ry; h.scale.setScalar(s); g.add(h);
    box(h, 1.9, 1.15, 1.45, M("#A8825A"), 0, 0.72, 0);
    prismRoof(h, 2.45, 0.95, 1.95, MT(thatchTex()), 0, 1.3, 0);
    box(h, 0.52, 0.85, 0.07, M("#3A2410"), 0, 0.58, 0.76);
    box(h, 0.42, 0.42, 0.07, M("#F2D492"), -0.58, 0.88, 0.76);
    box(h, 0.42, 0.42, 0.07, M("#F2D492"), 0.58, 0.88, 0.76);
  };
  hut(-2.5, -0.7, 1.05, 0.22); hut(2.45, -0.95, 0.92, -0.3); hut(0.2, -2.15, 0.8, 0.08);
  tree(g, -4.1, 0.5, 3.8, "#355E2E", 71); tree(g, 4.2, 0.2, 4.3, "#3E6A34", 73); tree(g, -1.2, -2.9, 3.0, "#2E5230", 79);
  // dirt path
  const path = box(g, 1.15, 0.05, 4.6, M("#8A6F4C"), 0.25, 0.03, 1.15); path.rotation.y = 0.1;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.42), MT(wideTextTex("tmSelopanggungW", ["SELOPANGGUNG"], "#3A2410", "#F5D98A")));
  sign.position.set(-1.85, 1.12, 1.55); sign.rotation.y = 0.24; g.add(sign);
  box(g, 0.1, 1.15, 0.1, MT(woodTex(true)), -1.85, 0.57, 1.5);
  return asset(g, 10.4, 5.6, 7.4, mist.update);
};
export const makeMakam = (named: boolean): Asset3D => {
  const g = new THREE.Group(); const r = rng(named ? 83 : 89);
  const mound = sph(g, 1.15, M("#5E4A30"), 0, -0.28, 0.25, 0.52); mound.scale.x = 1.35; mound.scale.z = 1.7;
  // headstone: rounded-top slab via extruded shape
  const shape = new THREE.Shape();
  shape.moveTo(-0.42, 0); shape.lineTo(-0.42, 0.95); shape.quadraticCurveTo(-0.42, 1.42, 0, 1.48);
  shape.quadraticCurveTo(0.42, 1.42, 0.42, 0.95); shape.lineTo(0.42, 0); shape.closePath();
  const stoneGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.18, bevelEnabled: false }); stoneGeo.translate(0, 0, -0.09);
  const stone = new THREE.Mesh(stoneGeo, M(named ? "#9A9588" : "#7E786C"));
  stone.position.set(0, 0.12, -0.85); stone.rotation.x = named ? 0 : 0.07; stone.castShadow = true; stone.receiveShadow = true; g.add(stone);
  if (named) {
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.9),
      MT(textTex("tmNisanNama", ["TAN", "MALAKA"], "#9A9588", "#2E2A24", "1897-1949")));
    face.position.set(0, 0.82, -0.75); g.add(face);
    const f = makeBenderaMerahPutih(2.5); f.g.position.set(1.55, 0, -0.7); g.add(f.g);
    // low fence + flowers
    for (let i = -3; i <= 3; i++) box(g, 0.07, 0.55, 0.07, M("#EFE8D8"), i * 0.42, 0.28, 1.55);
    box(g, 2.7, 0.08, 0.06, M("#EFE8D8"), 0, 0.48, 1.55);
    for (let i = 0; i < 14; i++) sph(g, 0.07, M(["#E86A8A", "#F5D98A", "#FFFFFF"][i % 3]), (r() - 0.5) * 1.7, 0.24 + r() * 0.12, 0.55 + r() * 0.8, 0.8);
    return asset(g, 4.2, 2.9, 3.2, f.update);
  }
  for (let i = 0; i < 26; i++) {
    const x = (r() - 0.5) * 3.1, z = (r() - 0.5) * 2.6 + 0.3;
    cone(g, 0.05, 0.34 + r() * 0.25, M("#4E6A34"), x, 0.2, z, 6);
  }
  tree(g, -2.15, -1.15, 3.5, "#2E5230", 97);
  const mist = makeKabutTM(0.42); mist.g.position.set(0.4, 0.9, -1.4); g.add(mist.g);
  return asset(g, 4.6, 3.9, 3.4, mist.update);
};
export const makeRuangPenjara = (): Asset3D => {
  const g = new THREE.Group();
  box(g, 5.6, 0.16, 4.0, M("#6A6256"), 0, 0.08, 0);
  box(g, 5.6, 3.5, 0.2, MT(rockTex()), 0, 1.9, -1.9);
  box(g, 0.2, 3.5, 4.0, MT(rockTex()), -2.7, 1.9, 0);
  // barred window high on back wall
  box(g, 1.15, 1.05, 0.1, M("#1C2026"), 1.35, 2.75, -1.78);
  for (let i = -2; i <= 2; i++) cyl(g, 0.035, 0.035, 1.05, M("#33373D", 0.45), 1.35 + i * 0.24, 2.75, -1.72, 8);
  // cell bars front-right
  for (let i = 0; i < 8; i++) cyl(g, 0.04, 0.04, 3.1, M("#2A2E34", 0.45), 0.55 + i * 0.34, 1.7, 1.55, 8);
  box(g, 2.75, 0.12, 0.1, M("#2A2E34", 0.45), 1.74, 3.28, 1.55);
  box(g, 2.75, 0.12, 0.1, M("#2A2E34", 0.45), 1.74, 0.32, 1.55);
  // bench + bucket + papers
  box(g, 2.1, 0.13, 0.62, MT(woodTex(true)), -1.35, 0.62, -1.35);
  for (const x of [-2.2, -0.5]) box(g, 0.12, 0.56, 0.5, MT(woodTex(true)), x, 0.3, -1.35);
  cyl(g, 0.26, 0.2, 0.44, M("#6A7078", 0.5), 2.15, 0.38, -1.25, 14);
  box(g, 0.62, 0.05, 0.46, M("#F4EDDC"), -1.5, 0.72, -1.3, 0.4);
  const lamp = cone(g, 0.09, 0.34, new THREE.MeshBasicMaterial({ color: "#F5A623" }), -2.25, 1.15, -0.6, 10);
  cyl(g, 0.14, 0.2, 0.34, M("#9A4A2A"), -2.25, 0.82, -0.6, 12);
  return asset(g, 6.0, 3.9, 4.4, (t) => { lamp.scale.x = 1 + Math.sin(t * 12) * 0.18; lamp.rotation.z = Math.sin(t * 10) * 0.1; });
};
export const makeKelapaTM = (): Asset3D => {
  const g = new THREE.Group();
  const trunk = cyl(g, 0.1, 0.17, 3.6, MT(woodTex(true)), 0, 1.8, 0, 10); trunk.rotation.z = 0.1;
  const fronds: THREE.Mesh[] = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const f = cone(g, 0.16, 1.9, M("#3E7A34"), Math.cos(a) * 0.75 + 0.18, 3.85, Math.sin(a) * 0.75, 6);
    f.rotation.set(Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15); f.scale.z = 0.35; fronds.push(f);
  }
  for (let i = 0; i < 4; i++) sph(g, 0.16, M("#6A7A34"), 0.18 + (i % 2) * 0.24 - 0.12, 3.55, Math.floor(i / 2) * 0.24 - 0.12);
  return asset(g, 3.4, 4.6, 3.0, (t) => fronds.forEach((f, i) => { f.rotation.x += Math.sin(t * 1.6 + i) * 0.0009; }));
};

// ---------------------------------------------------------------- VFX
export const makeAsapTM = (s = 1): Asset3D => {
  const g = new THREE.Group(); const puffs: THREE.Mesh[] = [];
  const r = rng(101);
  for (let i = 0; i < 16; i++) {
    const mat = new THREE.MeshStandardMaterial({ color: "#B8B2AA", transparent: true, opacity: 0.34, roughness: 1, depthWrite: false });
    const p = sph(g, 0.3, mat, 0, 0, 0, 0.82); p.castShadow = false;
    puffs.push(p); void r;
  }
  g.scale.setScalar(s);
  return asset(g, 1.7 * s, 3.4 * s, 1.7 * s, (t) => {
    puffs.forEach((p, i) => {
      const k = frac(t * 0.16 + i / puffs.length);
      p.position.set(Math.sin(k * 7 + i * 1.7) * 0.34 * k, k * 3.0, Math.cos(k * 5 + i) * 0.2 * k);
      const sc = 0.55 + k * 1.7; p.scale.set(sc, sc * 0.82, sc);
      (p.material as THREE.MeshStandardMaterial).opacity = 0.38 * (1 - k) * Math.min(1, k * 6);
    });
  });
};
export const makeAbuTM = (s = 1): Asset3D => {
  const g = new THREE.Group(); const bits: THREE.Mesh[] = []; const r = rng(103);
  for (let i = 0; i < 70; i++) {
    const b = sph(g, 0.035 + r() * 0.05, M(i % 4 ? "#C9B184" : "#8A7A62"), 0, 0, 0, 0.8);
    b.castShadow = false; bits.push(b);
  }
  g.scale.setScalar(s);
  return asset(g, 3.4 * s, 2.4 * s, 2.6 * s, (t) => {
    bits.forEach((b, i) => {
      const k = frac(t * 0.11 + i * 0.173);
      b.position.set(-1.6 + k * 3.2, 0.25 + Math.sin(k * 9 + i) * 0.5 + (i % 5) * 0.34, Math.cos(i * 2.3) * 0.9);
    });
  });
};
export const makeKabutTM = (s = 1): Asset3D => {
  const g = new THREE.Group(); const layers: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const mat = new THREE.MeshStandardMaterial({ color: "#E4E8E2", transparent: true, opacity: 0.07, roughness: 1, depthWrite: false });
    const p = sph(g, 1, mat, 0, 0, 0, 0.3); p.castShadow = false; p.scale.x = 1.55; p.scale.z = 0.85; layers.push(p);
  }
  g.scale.setScalar(s);
  return asset(g, 5.6 * s, 1.7 * s, 2.6 * s, (t) => {
    layers.forEach((p, i) => { p.position.set(Math.sin(t * 0.22 + i * 1.4) * 0.45, i * 0.11, Math.cos(t * 0.18 + i) * 0.3); });
  });
};
export const makeKilauMedali = (s = 1): Asset3D => {
  const g = new THREE.Group(); const stars: THREE.Mesh[] = [];
  const starGeo = (() => {
    const shape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 === 0 ? 0.30 : 0.13;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
    }
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, { depth: 0.09, bevelEnabled: false });
  })();
  const medal = cyl(g, 0.62, 0.62, 0.13, M("#E8B83A", 0.35), 0, 1.15, 0, 30); medal.rotation.x = Math.PI / 2;
  const star = new THREE.Mesh(starGeo, M("#F5D98A", 0.35)); star.position.set(0, 1.15, 0.08); star.castShadow = true; g.add(star);
  box(g, 0.34, 0.95, 0.05, M("#B82A2A"), -0.18, 2.1, -0.03).rotation.z = 0.16;
  box(g, 0.34, 0.95, 0.05, M("#F6F1E2"), 0.18, 2.1, -0.03).rotation.z = -0.16;
  for (let i = 0; i < 12; i++) {
    const sp = new THREE.Mesh(starGeo, new THREE.MeshBasicMaterial({ color: "#FFE9A8", transparent: true, opacity: 0.9 }));
    sp.scale.setScalar(0.42); g.add(sp); stars.push(sp);
  }
  g.scale.setScalar(s);
  return asset(g, 2.5 * s, 2.9 * s, 0.9 * s, (t) => {
    stars.forEach((sp, i) => {
      const a = t * 0.9 + i * (Math.PI * 2 / stars.length);
      sp.position.set(Math.cos(a) * 1.0, 1.35 + Math.sin(a * 1.7) * 0.75, 0.25);
      sp.rotation.z = t * 2 + i;
      (sp.material as THREE.MeshBasicMaterial).opacity = 0.35 + 0.6 * Math.abs(Math.sin(t * 2.4 + i * 1.3));
    });
    medal.rotation.z = Math.sin(t * 1.8) * 0.06;
  });
};
