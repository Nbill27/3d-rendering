// assetlib3d.ts - ASSET-FIRST Phase 3B/3C library for Nagarakretagama (05).
// Real three.js geometry built from code only: no Blender, no GLB, no AI
// images. Canvas textures from code are used for surfaces only (lontar
// script, brick, wood, ijuk, velvet, map sea and labels); every form is a
// mesh with thickness, castShadow and receiveShadow where it makes sense.
// Fixes targeted from stills batch 6/7 SCORES: lontar cover boards are THIN
// (batch 6/7 read as a wooden drawer), fire is layered lathe tongues (not
// one flat triangle), smoke is a readable column of layered transparent
// puffs, and the map islands are recognisable silhouettes (Kalimantan is
// not a circle, Sulawesi has four separated arms).
// Contract: every builder returns { g, update, frame }. Origin is the floor
// (y = 0) except tabletop props, noted per builder. update(t) is a pure
// function of t in seconds: no random calls, no shared-material mutation.
// Animated opacity always uses a material owned by that one mesh.
import * as THREE from "three";

export type Asset3D = {
  g: THREE.Group;
  update: (t: number) => void;
  /** Approximate bounding size in world units, for preview framing. */
  frame: { w: number; h: number; d: number };
};
const asset = (g: THREE.Group, w: number, h: number, d: number, update: (t: number) => void = () => {}): Asset3D => ({
  g, update, frame: { w, h, d },
});

/** Deterministic seeded rng for build-time layout only (never in update). */
const rng = (seed: number) => {
  let s = (seed * 9301 + 49297) % 233280 || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const frac = (v: number) => v - Math.floor(v);

// ---------------------------------------------------------------------------
// Canvas textures from code (cached). Surface detail only, never the form.
// ---------------------------------------------------------------------------
const texCache = new Map<string, THREE.CanvasTexture>();
const ctex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void) => {
  let t = texCache.get(key);
  if (!t) {
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    draw(cv.getContext("2d")!, rng(key.length * 131 + key.charCodeAt(0) * 17));
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    texCache.set(key, t);
  }
  return t;
};
const repTex = (t: THREE.Texture, x: number, y: number) => {
  const c = t.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c;
};

export const brickTex = () => ctex("a3Brick", 512, 512, (g, r) => {
  g.fillStyle = "#5E2A1A"; g.fillRect(0, 0, 512, 512);
  const bh = 32, bw = 96;
  for (let row = 0; row < 512 / bh; row++) {
    const off = row % 2 ? -bw / 2 : 0;
    for (let x = off; x < 512; x += bw) {
      const tone = ["#8A3A22", "#96422A", "#7E3420", "#A04A28"][Math.floor(r() * 4)];
      g.fillStyle = tone; g.fillRect(x + 3, row * bh + 3, bw - 6, bh - 6);
      g.fillStyle = "rgba(255,220,180,0.10)"; g.fillRect(x + 3, row * bh + 3, bw - 6, 5);
      g.fillStyle = "rgba(0,0,0,0.16)"; g.fillRect(x + 3, row * bh + bh - 9, bw - 6, 6);
      for (let k = 0; k < 7; k++) {
        g.fillStyle = r() > 0.5 ? "rgba(0,0,0,0.14)" : "rgba(255,210,170,0.10)";
        g.fillRect(x + 6 + r() * (bw - 14), row * bh + 5 + r() * (bh - 12), 5, 3);
      }
    }
  }
});
export const woodTex = (dark = false) => ctex(dark ? "a3WoodDark" : "a3Wood", 512, 256, (g, r) => {
  g.fillStyle = dark ? "#4A2A1A" : "#7A4A22"; g.fillRect(0, 0, 512, 256);
  for (let p = 0; p < 4; p++) {
    g.fillStyle = dark ? ["#54321E", "#462816", "#5C3820", "#4E2E1A"][p] : ["#86562A", "#74461F", "#8F5E2E", "#7A4A22"][p];
    g.fillRect(0, p * 64, 512, 64);
    g.strokeStyle = dark ? "rgba(20,10,4,0.5)" : "rgba(60,34,12,0.45)"; g.lineWidth = 2;
    for (let k = 0; k < 9; k++) {
      const y = p * 64 + 6 + r() * 52;
      g.beginPath(); g.moveTo(0, y);
      g.bezierCurveTo(150, y + (r() - 0.5) * 9, 340, y + (r() - 0.5) * 9, 512, y + (r() - 0.5) * 6);
      g.stroke();
    }
    g.fillStyle = "rgba(0,0,0,0.55)"; g.fillRect(0, p * 64, 512, 3);
  }
});
export const ijukTex = () => ctex("a3Ijuk", 512, 512, (g, r) => {
  g.fillStyle = "#2E2118"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const x = r() * 512, y = r() * 512, l = 26 + r() * 44;
    g.strokeStyle = ["#453322", "#241810", "#57402A", "#33241A"][Math.floor(r() * 4)];
    g.lineWidth = 2 + r() * 2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 10, y + l); g.stroke();
  }
  for (let y = 64; y < 512; y += 64) { g.fillStyle = "rgba(0,0,0,0.4)"; g.fillRect(0, y, 512, 6); }
});
export const lontarScriptTex = () => ctex("a3LontarScript", 1024, 288, (g, r) => {
  const grad = g.createLinearGradient(0, 0, 0, 288);
  grad.addColorStop(0, "#E0C084"); grad.addColorStop(0.5, "#D2AE6C"); grad.addColorStop(1, "#C09A58");
  g.fillStyle = grad; g.fillRect(0, 0, 1024, 288);
  g.strokeStyle = "rgba(122,90,42,0.35)"; g.lineWidth = 2;
  for (let y = 16; y < 288; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  // Aksara-like incised strokes: rows of hooked curves, word gaps, no fake
  // readable text. Dark enough to read at still distance (batch 6 S01 fail:
  // script side not visible).
  g.strokeStyle = "#33200E"; g.lineCap = "round";
  for (let row = 0; row < 4; row++) {
    const y = 62 + row * 58;
    for (let x = 34; x < 980; x += 34) {
      if ((x + row * 71) % 204 < 34) continue;
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + 8, y - 15, x + 16, y - 2);
      g.quadraticCurveTo(x + 22, y + 9, x + 29, y - 3);
      g.stroke();
      if ((x * 7 + row * 3) % 3 === 0) { g.beginPath(); g.moveTo(x + 14, y - 17); g.lineTo(x + 16, y + 7); g.stroke(); }
      if (r() > 0.72) { g.beginPath(); g.arc(x + 15, y + 14, 3.4, 0, Math.PI * 2); g.fillStyle = "#33200E"; g.fill(); }
    }
  }
  for (const hx of [256, 768]) {
    g.fillStyle = "#241608"; g.beginPath(); g.arc(hx, 144, 15, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#7A5A2A"; g.lineWidth = 5; g.beginPath(); g.arc(hx, 144, 22, 0, Math.PI * 2); g.stroke();
  }
  const vig = g.createLinearGradient(0, 0, 1024, 0);
  vig.addColorStop(0, "rgba(90,58,26,0.30)"); vig.addColorStop(0.12, "rgba(90,58,26,0)");
  vig.addColorStop(0.88, "rgba(90,58,26,0)"); vig.addColorStop(1, "rgba(90,58,26,0.38)");
  g.fillStyle = vig; g.fillRect(0, 0, 1024, 288);
});
export const velvetTex = () => ctex("a3Velvet", 256, 256, (g, r) => {
  g.fillStyle = "#3A1428"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(120,40,80,0.20)" : "rgba(10,4,12,0.24)";
    g.fillRect(r() * 256, r() * 256, 3, 2);
  }
});
export const bannerTex = () => ctex("a3Panji", 384, 640, (g) => {
  g.fillStyle = "#8A1F1F"; g.fillRect(0, 0, 384, 640);
  g.fillStyle = "#741818"; g.fillRect(0, 0, 384, 26); g.fillRect(0, 614, 384, 26);
  g.strokeStyle = "#C9A227"; g.lineWidth = 10; g.strokeRect(18, 18, 348, 604);
  // Gold sun disc with rays (Majapahit court motif, drawn from code).
  g.fillStyle = "#C9A227";
  g.beginPath(); g.arc(192, 240, 78, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#8A1F1F"; g.beginPath(); g.arc(192, 240, 52, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#E8C85A"; g.beginPath(); g.arc(192, 240, 34, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#C9A227"; g.lineWidth = 13; g.lineCap = "round";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.beginPath();
    g.moveTo(192 + Math.cos(a) * 92, 240 + Math.sin(a) * 92);
    g.lineTo(192 + Math.cos(a) * 126, 240 + Math.sin(a) * 126);
    g.stroke();
  }
  g.fillStyle = "#C9A227";
  for (const y of [470, 530]) { g.beginPath(); g.moveTo(72, y); g.lineTo(192, y - 34); g.lineTo(312, y); g.lineTo(192, y + 20); g.closePath(); g.fill(); }
});
const plateTex = (text: string, fg: string, bg: string) => ctex(`a3Plate${text}`, 512, 320, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 512, 320);
  g.strokeStyle = "#C9A227"; g.lineWidth = 8; g.strokeRect(16, 16, 480, 288);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  let fs = 170;
  g.font = `800 ${fs}px Poppins, sans-serif`;
  while (fs > 40 && g.measureText(text).width > 440) { fs -= 6; g.font = `800 ${fs}px Poppins, sans-serif`; }
  g.fillText(text, 256, 166);
});

// ---------------------------------------------------------------------------
// Materials (shared; update() never mutates these)
// ---------------------------------------------------------------------------
export const std = (color: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.88, metalness: 0.0, ...extra });
export const brickMat = (rx = 2, ry = 2) => std("#FFFFFF", { map: repTex(brickTex(), rx, ry), roughness: 0.95 });
export const woodMat = (dark = false, rx = 1, ry = 1) =>
  std("#FFFFFF", { map: repTex(woodTex(dark), rx, ry), roughness: 0.9 });
export const ijukMat = (rx = 3, ry = 2) => std("#FFFFFF", { map: repTex(ijukTex(), rx, ry), roughness: 1 });
export const goldMat = () => std("#C9A227", { roughness: 0.38, metalness: 0.72 });
export const brassMat = () => std("#A87E34", { roughness: 0.42, metalness: 0.68 });
export const velvetMat = () => std("#FFFFFF", { map: velvetTex(), roughness: 1 });
export const glassMat = () => new THREE.MeshPhysicalMaterial({
  color: "#CDE6F2", transparent: true, opacity: 0.16, roughness: 0.08, metalness: 0,
  side: THREE.DoubleSide, depthWrite: false,
});
const leafTones = ["#D8B878", "#C8A868", "#BE9A58", "#D2B070"];

// ---------------------------------------------------------------------------
// Mesh helpers
// ---------------------------------------------------------------------------
const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material | THREE.Material[], shadow = true) => {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = shadow; m.receiveShadow = true;
  return m;
};
const box = (w: number, h: number, d: number, mat: THREE.Material | THREE.Material[]) =>
  mesh(new THREE.BoxGeometry(w, h, d), mat);
const cyl = (rt: number, rb: number, h: number, mat: THREE.Material, seg = 14) =>
  mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
const sph = (r: number, mat: THREE.Material, w = 16, h = 12) =>
  mesh(new THREE.SphereGeometry(r, w, h), mat);
const cone = (r: number, h: number, mat: THREE.Material, seg = 14) =>
  mesh(new THREE.ConeGeometry(r, h, seg), mat);
const put = (parent: THREE.Object3D, m: THREE.Object3D, x: number, y: number, z: number,
  rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); parent.add(m); return m; };
/** Cylinder strut between two points (branches, ropes, legs, roots). */
const strut = (a: THREE.Vector3, b: THREE.Vector3, r: number, mat: THREE.Material, seg = 7) => {
  const dir = new THREE.Vector3().subVectors(b, a);
  const m = mesh(new THREE.CylinderGeometry(r, r * 1.15, dir.length(), seg), mat);
  m.position.copy(a).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return m;
};
const tube = (pts: THREE.Vector3[], r: number, mat: THREE.Material, closed = false, seg = 64) =>
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), seg, r, 7, closed), mat);
/** Hip roof: 4-sided cone scaled to a rectangle, apex ridge flattened.
 *  Rotation is baked into the geometry: put() overwrites mesh.rotation,
 *  which silently un-rotated every roof placed through it (QC Phase 4). */
const hipRoof = (w: number, h: number, d: number, mat: THREE.Material) => {
  const geo = new THREE.ConeGeometry(0.72, h, 4, 1);
  geo.rotateY(Math.PI / 4);
  const m = mesh(geo, mat);
  m.scale.set(w / 1.02, 1, d / 1.02);
  return m;
};
/** Gabled prism roof along x. Rotation baked into geometry, see hipRoof. */
const gableRoof = (w: number, h: number, d: number, mat: THREE.Material) => {
  const shape = new THREE.Shape();
  shape.moveTo(-d / 2, 0); shape.lineTo(d / 2, 0); shape.lineTo(0, h); shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: w, bevelEnabled: false });
  geo.translate(0, 0, -w / 2);
  geo.rotateY(Math.PI / 2);
  return mesh(geo, mat);
};

// ---------------------------------------------------------------------------
// PROP3D: lontar bundle. Origin: bottom centre of the bundle (tabletop prop).
// Leaves are separate curved slabs with air gaps; cover boards are THIN
// (0.02 at scale 1, batch 6/7 boards read as a drawer); the string runs
// through both holes with knots; top leaf carries the script texture.
// ---------------------------------------------------------------------------
const leafGeo = (len: number, wid: number, thick: number, curl: number) => {
  const geo = new THREE.BoxGeometry(len, thick, wid, 14, 1, 4);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / (len / 2), z = pos.getZ(i) / (wid / 2);
    pos.setY(i, pos.getY(i) + curl * (x * x * 0.6 + z * z * 0.4));
  }
  geo.computeVertexNormals();
  return geo;
};
export type LontarOpts = { charred?: boolean; scale?: number; leaves?: number; script?: boolean };
export const makeLontarBundle = (opts: LontarOpts = {}): Asset3D => {
  const { charred = false, scale = 1, leaves = 11, script = true } = opts;
  const g = new THREE.Group();
  const r = rng(charred ? 1894 : 1365);
  const len = 0.96 * scale, wid = 0.28 * scale, thick = 0.013 * scale, pitch = 0.021 * scale;
  const coverMat = woodMat(true);
  const charMat = std("#211410", { roughness: 1 });
  const emberMat = new THREE.MeshBasicMaterial({ color: "#FF7A28" });
  // Thin cover boards, only slightly larger than the leaves.
  put(g, box(len * 1.03, 0.02 * scale, wid * 1.08, coverMat), 0, 0.01 * scale, 0);
  const scriptSide = std("#FFFFFF", { map: lontarScriptTex(), roughness: 0.92 });
  const edgeMat = std("#B8935A", { roughness: 0.95 });
  for (let i = 0; i < leaves; i++) {
    const top = i === leaves - 1;
    const tone = std(leafTones[i % leafTones.length], { roughness: 0.95 });
    const mats = top && script
      ? [edgeMat, edgeMat, scriptSide, tone, edgeMat, edgeMat]
      : tone;
    const leaf = mesh(leafGeo(len * (0.97 + r() * 0.04), wid, thick, 0.012 * scale), mats);
    leaf.position.set((r() - 0.5) * 0.02 * scale, 0.02 * scale + pitch * (i + 0.5), (r() - 0.5) * 0.016 * scale);
    leaf.rotation.y = (r() - 0.5) * 0.035 + (i >= leaves - 3 ? (i - (leaves - 3)) * 0.045 : 0);
    g.add(leaf);
    if (charred) {
      // Jagged charred tip on the +x end of every leaf, varied length.
      const cl = (0.05 + r() * 0.09) * scale;
      const tip = box(cl, thick * 1.02, wid * (0.9 + r() * 0.1), charMat);
      tip.position.set(len / 2 - cl / 2 + 0.004 * scale, leaf.position.y, leaf.position.z);
      tip.rotation.y = leaf.rotation.y;
      g.add(tip);
      if (i % 3 === 0) {
        const ember = sph(0.008 * scale, emberMat, 8, 6);
        ember.castShadow = false;
        put(g, ember, len / 2 - cl - 0.01 * scale, leaf.position.y + thick, (r() - 0.5) * wid * 0.7);
      }
    }
  }
  const topY = 0.02 * scale + pitch * leaves;
  const coverT = put(g, box(len * 1.03, 0.02 * scale, wid * 1.08, coverMat), 0.012 * scale, topY + 0.011 * scale, 0);
  coverT.rotation.y = 0.05;
  // Gold corner caps on the top cover.
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    put(g, box(0.05 * scale, 0.026 * scale, 0.05 * scale, goldMat()),
      sx * len * 0.49, topY + 0.011 * scale, sz * wid * 0.5);
  }
  // String through both holes (holes at x = -0.24 and +0.24 of length),
  // vertical runs, knots on top, one tassel hanging at the side.
  const stringMat = std("#8A2A1A", { roughness: 0.9 });
  for (const hx of [-0.24, 0.24]) {
    put(g, cyl(0.009 * scale, 0.009 * scale, topY + 0.07 * scale, stringMat, 7),
      hx * len, (topY + 0.03 * scale) / 2, 0);
    const knot = sph(0.021 * scale, stringMat, 10, 8);
    knot.scale.y = 0.75;
    put(g, knot, hx * len, topY + 0.038 * scale, 0);
    const loop = mesh(new THREE.TorusGeometry(0.026 * scale, 0.007 * scale, 6, 14), stringMat);
    put(g, loop, hx * len, topY + 0.062 * scale, 0, 0.5, 0.3, 0);
  }
  for (let i = 0; i < 5; i++) {
    const strand = cyl(0.0035 * scale, 0.006 * scale, 0.11 * scale, stringMat, 5);
    put(g, strand, 0.24 * len + 0.03 * scale, topY - 0.03 * scale, (i - 2) * 0.012 * scale, 0, 0, 0.55);
  }
  const h = topY + 0.1 * scale;
  return asset(g, len * 1.06, h, wid * 1.15);
};

/** Stack of bundles on a low rack. Origin: floor. */
export const makeLontarStack = (): Asset3D => {
  const g = new THREE.Group();
  const wood = woodMat(true);
  put(g, box(1.5, 0.07, 0.62, wood), 0, 0.34, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    put(g, box(0.08, 0.34, 0.08, wood), sx * 0.66, 0.17, sz * 0.24);
  }
  put(g, box(1.36, 0.05, 0.05, wood), 0, 0.12, 0.24);
  put(g, box(1.36, 0.05, 0.05, wood), 0, 0.12, -0.24);
  const r = rng(1740);
  let y = 0.375;
  for (let i = 0; i < 4; i++) {
    const b = makeLontarBundle({ scale: 1.28 - i * 0.07, leaves: 9 + (i % 3), charred: i === 3 });
    b.g.position.set((r() - 0.5) * 0.08, y, (r() - 0.5) * 0.05);
    b.g.rotation.y = (r() - 0.5) * 0.16;
    g.add(b.g);
    y += b.frame.h * 0.82;
  }
  // One bundle leaning against the rack leg.
  const lean = makeLontarBundle({ scale: 1.1, leaves: 8 });
  lean.g.position.set(0.7, 0.02, 0.3);
  lean.g.rotation.set(-0.5, 0.4, 0.12);
  g.add(lean.g);
  return asset(g, 2.3, y + 0.1, 0.85);
};

// ---------------------------------------------------------------------------
// PROP3D: low writing desk with a single writing leaf, pangrupak knife,
// ink pot and a small stack. Origin: floor.
// ---------------------------------------------------------------------------
export const makeMejaTulis = (): Asset3D => {
  const g = new THREE.Group();
  const wood = woodMat(true, 2, 1);
  put(g, box(1.7, 0.07, 0.85, wood), 0, 0.46, 0);
  put(g, box(1.56, 0.06, 0.72, wood), 0, 0.4, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const leg = put(g, box(0.09, 0.44, 0.09, wood), sx * 0.74, 0.22, sz * 0.32);
    leg.rotation.z = -sx * 0.05;
  }
  // Woven mat under the desk.
  const mat1 = box(2.1, 0.025, 1.25, std("#B89A5E", { roughness: 1 }));
  put(g, mat1, 0, 0.013, 0.08);
  for (let i = 0; i < 7; i++) {
    put(g, box(2.1, 0.006, 0.035, std(i % 2 ? "#9A7E48" : "#C8AA6C", { roughness: 1 })),
      0, 0.028, -0.45 + i * 0.17);
  }
  // Writing leaf, script side up, slightly curled, angled to the writer.
  const scriptSide = std("#FFFFFF", { map: lontarScriptTex(), roughness: 0.92 });
  const edge = std("#B8935A", { roughness: 0.95 });
  const leaf = mesh(leafGeo(1.05, 0.31, 0.014, 0.02),
    [edge, edge, scriptSide, edge, edge, edge]);
  put(g, leaf, -0.08, 0.52, 0.02, 0, -0.14, 0);
  // Blank leaves waiting on the left, finished bundle on the right.
  for (let i = 0; i < 5; i++) {
    const blank = mesh(leafGeo(0.92, 0.27, 0.012, 0.01), std(leafTones[i % 4], { roughness: 0.95 }));
    put(g, blank, -0.5 + (i % 2) * 0.012, 0.505 + i * 0.016, -0.2, 0, 0.22 + i * 0.02, 0);
  }
  const done = makeLontarBundle({ scale: 0.82, leaves: 9 });
  done.g.position.set(0.55, 0.5, -0.18);
  done.g.rotation.y = -0.3;
  g.add(done.g);
  // Pangrupak knife: extruded blade shape + turned handle.
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, 0); bladeShape.lineTo(0.2, 0.012); bladeShape.lineTo(0.26, 0.03);
  bladeShape.lineTo(0.2, 0.045); bladeShape.lineTo(0, 0.04); bladeShape.closePath();
  const blade = mesh(new THREE.ExtrudeGeometry(bladeShape, { depth: 0.008, bevelEnabled: false }),
    std("#9AA2AC", { roughness: 0.35, metalness: 0.8 }));
  const knife = new THREE.Group();
  knife.add(blade);
  put(knife, cyl(0.02, 0.026, 0.17, woodMat(true), 10), -0.09, 0.02, 0.004, 0, 0, Math.PI / 2);
  knife.position.set(0.42, 0.51, 0.24);
  knife.rotation.set(-Math.PI / 2 + 0.12, 0, -0.5);
  g.add(knife);
  // Ink pot: lathe body, dark ink disc, bamboo pen resting across.
  const potProfile = [[0.001, 0], [0.055, 0], [0.07, 0.04], [0.058, 0.09], [0.066, 0.11]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  put(g, mesh(new THREE.LatheGeometry(potProfile, 18), std("#3A2A20", { roughness: 0.7 })), 0.68, 0.5, 0.2);
  const ink = cyl(0.052, 0.052, 0.01, std("#14100E", { roughness: 0.25 }), 18);
  put(g, ink, 0.68, 0.6, 0.2);
  const pen = cyl(0.008, 0.013, 0.42, std("#C8A868", { roughness: 0.9 }), 8);
  put(g, pen, 0.3, 0.53, 0.3, Math.PI / 2 - 0.15, 0, 1.1);
  return asset(g, 2.1, 0.78, 1.3);
};

// ---------------------------------------------------------------------------
// PROP3D: full library lontar rack. Origin: floor, front faces +z.
// ---------------------------------------------------------------------------
const miniBundle = (r: () => number, w: number) => {
  const g = new THREE.Group();
  const tone = std(leafTones[Math.floor(r() * 4)], { roughness: 0.95 });
  put(g, box(w, 0.018, 0.2, woodMat(true)), 0, 0.009, 0);
  for (let i = 0; i < 4; i++) {
    put(g, box(w * 0.96, 0.014, 0.18, tone), (r() - 0.5) * 0.012, 0.026 + i * 0.018, 0);
  }
  put(g, box(w, 0.018, 0.2, woodMat(true)), 0, 0.105, 0);
  put(g, cyl(0.007, 0.007, 0.13, std("#8A2A1A", { roughness: 0.9 }), 6), w * 0.24, 0.06, 0);
  return g;
};
export const makeRakLontar = (seed = 7, burntSide = false): Asset3D => {
  const g = new THREE.Group();
  const r = rng(seed * 977 + 13);
  const wood = woodMat(true, 1, 2);
  const W = 2.3, H = 2.7, D = 0.52;
  for (const sx of [-1, 1]) put(g, box(0.1, H, D, wood), sx * (W / 2 - 0.05), H / 2, 0);
  put(g, box(W, 0.12, D + 0.06, wood), 0, H - 0.02, 0);
  put(g, box(W, 0.16, D + 0.04, wood), 0, 0.08, 0);
  put(g, box(W - 0.16, H - 0.2, 0.05, std("#33200F", { roughness: 1 })), 0, H / 2, -D / 2 + 0.04);
  // Carved top crest.
  for (let i = 0; i < 5; i++) {
    const crest = cone(0.07, 0.2, goldMat(), 8);
    put(g, crest, -0.8 + i * 0.4, H + 0.12, 0);
  }
  const shelves = 4;
  for (let s = 0; s < shelves; s++) {
    const y = 0.32 + s * 0.58;
    put(g, box(W - 0.14, 0.06, D - 0.06, wood), 0, y, 0);
    let x = -W / 2 + 0.22;
    while (x < W / 2 - 0.42) {
      const bw = 0.42 + r() * 0.22;
      const stackH = 2 + Math.floor(r() * 3);
      for (let k = 0; k < stackH; k++) {
        const burnt = burntSide && x < -0.4 && s > 1;
        const b = miniBundle(r, bw);
        if (burnt) b.traverse((c) => {
          const m = c as THREE.Mesh;
          if (m.isMesh) m.material = std("#2A1A12", { roughness: 1 });
        });
        b.position.set(x + bw / 2, y + 0.03 + k * 0.125, (r() - 0.5) * 0.05);
        b.rotation.y = (r() - 0.5) * 0.07;
        g.add(b);
      }
      x += bw + 0.05 + r() * 0.05;
    }
  }
  return asset(g, W + 0.1, H + 0.24, D + 0.1);
};

// ---------------------------------------------------------------------------
// PROP3D: NB 9 glass etalase. Origin: floor. Glass is thin box panels with
// gold rails; the NB 9 label stands in front of the plinth, never under
// glass and never covered (batch 7 S19 label hidden by subtitle zone).
// ---------------------------------------------------------------------------
export const makeEtalaseNB9 = (): Asset3D => {
  const g = new THREE.Group();
  put(g, box(1.9, 0.14, 1.2, woodMat(true)), 0, 0.07, 0);
  put(g, box(1.7, 0.78, 1.02, woodMat(true, 2, 1)), 0, 0.53, 0);
  put(g, box(1.86, 0.09, 1.16, goldMat()), 0, 0.96, 0);
  // Velvet cushion, slightly domed.
  const cushion = box(1.45, 0.13, 0.82, velvetMat());
  put(g, cushion, 0, 1.07, 0);
  const dome = sph(0.72, velvetMat(), 24, 12);
  dome.scale.set(1, 0.16, 0.55);
  put(g, dome, 0, 1.1, 0);
  const lontar = makeLontarBundle({ charred: true, scale: 1.35, leaves: 11 });
  lontar.g.position.set(0, 1.16, 0);
  lontar.g.rotation.set(-0.16, 0.12, 0);
  g.add(lontar.g);
  // Glass case: five thin panels.
  const glass = glassMat();
  const gw = 1.72, gd = 1.04, gy0 = 1.0, gy1 = 1.86;
  const mkGlass = (w: number, h: number, d: number, x: number, y: number, z: number) => {
    const m = box(w, h, d, glass);
    m.castShadow = false; m.receiveShadow = false;
    put(g, m, x, y, z);
  };
  mkGlass(gw, gy1 - gy0, 0.015, 0, (gy0 + gy1) / 2, gd / 2);
  mkGlass(gw, gy1 - gy0, 0.015, 0, (gy0 + gy1) / 2, -gd / 2);
  mkGlass(0.015, gy1 - gy0, gd, -gw / 2, (gy0 + gy1) / 2, 0);
  mkGlass(0.015, gy1 - gy0, gd, gw / 2, (gy0 + gy1) / 2, 0);
  mkGlass(gw, 0.015, gd, 0, gy1, 0);
  // Gold rails and corner posts.
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    put(g, box(0.045, gy1 - gy0 + 0.04, 0.045, goldMat()), sx * gw / 2, (gy0 + gy1) / 2, sz * gd / 2);
  }
  for (const y of [gy0, gy1]) {
    put(g, box(gw + 0.05, 0.045, 0.045, goldMat()), 0, y, gd / 2);
    put(g, box(gw + 0.05, 0.045, 0.045, goldMat()), 0, y, -gd / 2);
    put(g, box(0.045, 0.045, gd + 0.05, goldMat()), -gw / 2, y, 0);
    put(g, box(0.045, 0.045, gd + 0.05, goldMat()), gw / 2, y, 0);
  }
  // Label plate on the plinth front, tilted up, clear of the glass.
  const labelMats = [goldMat(), goldMat(), goldMat(), goldMat(),
    std("#FFFFFF", { map: plateTex("NB 9", "#2A1A10", "#E8D8A8"), roughness: 0.6 }), goldMat()];
  const label = box(0.72, 0.45, 0.035, labelMats);
  put(g, label, 0, 0.52, 0.56, -0.1, 0, 0);
  // Warm spot cone from above (translucent geometry, gentle pulse).
  const spotMat = new THREE.MeshBasicMaterial({
    color: "#FFE8B0", transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide,
  });
  const spot = mesh(new THREE.ConeGeometry(0.85, 1.1, 24, 1, true), spotMat, false);
  spot.receiveShadow = false;
  put(g, spot, 0, 2.35, 0);
  const update = (t: number) => { spotMat.opacity = 0.09 + 0.025 * Math.sin(t * 1.4); };
  return asset(g, 1.95, 2.9, 1.25, update);
};

// ---------------------------------------------------------------------------
// VFX helper: layered lathe flame. Shared by lamp, fire and explosion.
// ---------------------------------------------------------------------------
const flameProfile = [[0.001, 0], [0.3, 0.05], [0.36, 0.26], [0.26, 0.55], [0.12, 0.82], [0.001, 1]]
  .map(([x, y]) => new THREE.Vector2(x, y));
const flameGeo = () => new THREE.LatheGeometry(flameProfile, 14);
const FLAME_COLS = ["#C8321A", "#E85A18", "#F09028", "#FFC840", "#FFF0B0"];
type Tongue = { m: THREE.Mesh; sxz: number; sy: number; ph: number; tilt: number };
const makeTongue = (ci: number, sxz: number, sy: number, ph: number, opacity = 1): Tongue => {
  const mat = new THREE.MeshBasicMaterial({
    color: FLAME_COLS[ci], transparent: opacity < 1, opacity, depthWrite: opacity >= 1,
  });
  const m = mesh(flameGeo(), mat, false);
  m.receiveShadow = false;
  m.scale.set(sxz, sy, sxz * 0.72);
  return { m, sxz, sy, ph, tilt: 0 };
};
const poseTongues = (tongues: Tongue[], t: number, strength = 1) => {
  for (const tg of tongues) {
    const f = 1 + 0.16 * Math.sin(t * 9 + tg.ph) + 0.1 * Math.sin(t * 15.7 + tg.ph * 2.3);
    tg.m.scale.set(tg.sxz * (2 - f) * 0.92 + tg.sxz * 0.08, tg.sy * f * strength, tg.sxz * 0.72);
    tg.m.rotation.z = tg.tilt + 0.09 * Math.sin(t * 6.3 + tg.ph);
    tg.m.rotation.x = 0.06 * Math.sin(t * 7.9 + tg.ph * 1.7);
  }
};

// ---------------------------------------------------------------------------
// PROP3D: lit oil lamp. Origin: bottom of the dish (tabletop or floor).
// ---------------------------------------------------------------------------
export const makeLampuMinyak = (scale = 1): Asset3D => {
  const g = new THREE.Group();
  const profile = [[0.001, 0], [0.16, 0], [0.2, 0.03], [0.13, 0.07], [0.07, 0.1], [0.1, 0.15], [0.16, 0.19], [0.19, 0.23]]
    .map(([x, y]) => new THREE.Vector2(x * scale, y * scale));
  put(g, mesh(new THREE.LatheGeometry(profile, 22), brassMat()), 0, 0, 0);
  const oil = cyl(0.15 * scale, 0.15 * scale, 0.015 * scale, std("#5A3A10", { roughness: 0.2 }), 22);
  put(g, oil, 0, 0.215 * scale, 0);
  put(g, cyl(0.012 * scale, 0.012 * scale, 0.07 * scale, std("#241608", { roughness: 1 }), 7),
    0, 0.25 * scale, 0);
  const tongues = [makeTongue(2, 0.16 * scale, 0.42 * scale, 0), makeTongue(4, 0.09 * scale, 0.28 * scale, 1.9)];
  for (const tg of tongues) { tg.m.position.y = 0.26 * scale; g.add(tg.m); }
  const glowMat = new THREE.MeshBasicMaterial({
    color: "#FFC870", transparent: true, opacity: 0.16, depthWrite: false,
  });
  const glow = mesh(new THREE.SphereGeometry(0.34 * scale, 18, 12), glowMat, false);
  glow.receiveShadow = false;
  put(g, glow, 0, 0.42 * scale, 0);
  // Thin smoke wisp puffs above the flame.
  const wisps: { m: THREE.Mesh; mat: THREE.MeshStandardMaterial; off: number }[] = [];
  for (let i = 0; i < 5; i++) {
    const mat = std("#8A8A92", { transparent: true, opacity: 0.3, roughness: 1, depthWrite: false });
    const m = mesh(new THREE.IcosahedronGeometry(0.05 * scale, 1), mat, false);
    m.receiveShadow = false;
    g.add(m);
    wisps.push({ m, mat, off: i / 5 });
  }
  const update = (t: number) => {
    poseTongues(tongues, t, 1 + 0.06 * Math.sin(t * 3.1));
    glowMat.opacity = 0.14 + 0.04 * Math.sin(t * 8.2);
    for (const w of wisps) {
      const p = frac(t * 0.22 + w.off);
      w.m.position.set(Math.sin((p * 5 + w.off * 9)) * 0.05 * scale, (0.72 + p * 0.75) * scale, 0);
      const s = 0.6 + p * 1.9;
      w.m.scale.set(s, s * 0.8, s);
      w.mat.opacity = 0.3 * (1 - p) * clamp01(p * 6);
    }
  };
  return asset(g, 0.85 * scale, 1.55 * scale, 0.85 * scale, update);
};

// ---------------------------------------------------------------------------
// PROP3D: gamelan set, hanging gong plus bonang kettle row. Origin: floor.
// ---------------------------------------------------------------------------
export const makeGamelan = (): Asset3D => {
  const g = new THREE.Group();
  const wood = woodMat(true);
  const red = std("#7A1E1E", { roughness: 0.8 });
  // Gong frame.
  for (const sx of [-1, 1]) {
    put(g, box(0.11, 1.9, 0.11, red), sx * 0.78, 0.95, -0.35);
    put(g, box(0.16, 0.1, 0.6, wood), sx * 0.78, 0.05, -0.35);
    put(g, sph(0.09, goldMat(), 12, 10), sx * 0.78, 1.98, -0.35);
  }
  put(g, box(1.78, 0.13, 0.13, red), 0, 1.86, -0.35);
  put(g, box(1.6, 0.07, 0.07, goldMat()), 0, 1.74, -0.35);
  // Gong disc with rim and raised boss.
  const gong = new THREE.Group();
  const face = cyl(0.62, 0.62, 0.07, brassMat(), 36);
  face.rotation.x = Math.PI / 2;
  gong.add(face);
  const rim = mesh(new THREE.TorusGeometry(0.62, 0.045, 10, 40), brassMat());
  rim.position.z = 0.02;
  gong.add(rim);
  const boss = sph(0.17, goldMat(), 20, 14);
  boss.scale.z = 0.62;
  boss.position.z = 0.07;
  gong.add(boss);
  const ring1 = mesh(new THREE.TorusGeometry(0.38, 0.018, 8, 36), std("#8A6428", { roughness: 0.45, metalness: 0.6 }));
  ring1.position.z = 0.045;
  gong.add(ring1);
  gong.position.set(0, 1.02, -0.35);
  g.add(gong);
  for (const sx of [-1, 1]) {
    g.add(strut(new THREE.Vector3(sx * 0.45, 1.74, -0.35), new THREE.Vector3(sx * 0.5, 1.5, -0.35),
      0.016, std("#8A2A1A", { roughness: 0.9 })));
  }
  // Bonang: trough rack with two rows of kettle gongs.
  const rack = new THREE.Group();
  put(rack, box(1.9, 0.16, 0.72, red), 0, 0.34, 0);
  put(rack, box(1.98, 0.06, 0.8, goldMat()), 0, 0.45, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    put(rack, box(0.09, 0.3, 0.09, wood), sx * 0.86, 0.15, sz * 0.28);
  }
  const r = rng(99);
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 6; i++) {
      const x = -0.78 + i * 0.31, z = row === 0 ? -0.18 : 0.18;
      const kettle = sph(0.125, brassMat(), 18, 12);
      kettle.scale.y = 0.62;
      put(rack, kettle, x, 0.5, z);
      const kb = sph(0.045, goldMat(), 12, 10);
      kb.scale.y = 0.7;
      put(rack, kb, x, 0.575, z);
      if (r() > 0.6) put(rack, mesh(new THREE.TorusGeometry(0.1, 0.012, 6, 20), red), x, 0.47, z, Math.PI / 2, 0, 0);
    }
  }
  // Mallets resting on the rack.
  for (const mx of [-0.4, 0.35]) {
    const mallet = new THREE.Group();
    put(mallet, cyl(0.014, 0.014, 0.5, wood, 8), 0, 0, 0, 0, 0, Math.PI / 2);
    put(mallet, sph(0.055, std("#E8DCC2", { roughness: 1 }), 12, 10), 0.28, 0, 0);
    mallet.position.set(mx, 0.52, 0.42);
    mallet.rotation.y = mx;
    rack.add(mallet);
  }
  rack.position.set(0, 0, 0.55);
  g.add(rack);
  const update = (t: number) => { gong.rotation.x = 0.02 * Math.sin(t * 1.3); };
  return asset(g, 2.1, 2.1, 1.5, update);
};

// ---------------------------------------------------------------------------
// PROP3D: red and gold panji banner on a pole. Origin: floor. The cloth is
// a segmented plane waved deterministically in update.
// ---------------------------------------------------------------------------
export const makePanji = (h = 3.4): Asset3D => {
  const g = new THREE.Group();
  const wood = woodMat(true);
  put(g, cyl(0.035, 0.05, h, wood, 12), 0, h / 2, 0);
  put(g, cyl(0.3, 0.38, 0.16, std("#6A5A48", { roughness: 1 }), 16), 0, 0.08, 0);
  put(g, sph(0.09, goldMat(), 14, 10), 0, h + 0.1, 0);
  put(g, cone(0.06, 0.24, goldMat(), 10), 0, h + 0.3, 0);
  const barY = h - 0.22;
  put(g, cyl(0.028, 0.028, 1.06, wood, 10), 0, barY, 0, 0, 0, Math.PI / 2);
  for (const sx of [-1, 1]) put(g, sph(0.05, goldMat(), 10, 8), sx * 0.55, barY, 0);
  const clothW = 0.92, clothH = h * 0.52;
  const geo = new THREE.PlaneGeometry(clothW, clothH, 18, 24);
  const base = Float32Array.from((geo.attributes.position as THREE.BufferAttribute).array);
  const clothMat = std("#FFFFFF", { map: bannerTex(), side: THREE.DoubleSide, roughness: 0.95 });
  const cloth = mesh(geo, clothMat);
  // Cloth hangs in FRONT of the pole: wave amplitude reaches ~0.13, pole
  // radius ~0.04, so z 0.18 keeps the sun motif clear of the pole at all t
  // (QC Phase 4: pole split the motif at z 0.02).
  cloth.position.set(0, barY - clothH / 2 - 0.03, 0.18);
  g.add(cloth);
  // Gold fringe cones along the bottom edge, following the wave.
  const fringe: THREE.Mesh[] = [];
  for (let i = 0; i < 9; i++) {
    const f = cone(0.028, 0.14, goldMat(), 7);
    f.rotation.x = Math.PI;
    g.add(f);
    fringe.push(f);
  }
  const waveZ = (x: number, y: number, t: number) => {
    const drop = clamp01((clothH / 2 - y) / clothH);
    return Math.sin(x * 6.5 + t * 3.4 + drop * 4.2) * 0.075 * (0.25 + drop)
      + Math.sin(y * 5.2 - t * 2.6) * 0.04 * drop;
  };
  const update = (t: number) => {
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3], y = base[i * 3 + 1];
      pos.setZ(i, waveZ(x, y, t));
      pos.setX(i, x + Math.sin(t * 2.2 + (clothH / 2 - y) * 2.4) * 0.03 * clamp01((clothH / 2 - y) / clothH));
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    fringe.forEach((f, i) => {
      const x = -clothW / 2 + (i / 8) * clothW;
      f.position.set(x, barY - clothH - 0.09, 0.18 + waveZ(x, -clothH / 2, t));
    });
  };
  update(0);
  return asset(g, 1.25, h + 0.45, 0.6, update);
};

// ---------------------------------------------------------------------------
// PROP3D: framed year plate on feet (1365 / 1740 / 1970). Origin: floor.
// ---------------------------------------------------------------------------
export const makeYearPlate = (year: string): Asset3D => {
  const g = new THREE.Group();
  const wood = woodMat(true);
  const mats = [wood, wood, wood, wood,
    std("#FFFFFF", { map: plateTex(year, "#E8C85A", "#241A10"), roughness: 0.65 }), wood];
  put(g, box(1.5, 0.94, 0.09, mats), 0, 1.05, 0);
  // Gold frame rails proud of the face.
  put(g, box(1.58, 0.07, 0.05, goldMat()), 0, 1.55, 0.045);
  put(g, box(1.58, 0.07, 0.05, goldMat()), 0, 0.55, 0.045);
  put(g, box(0.07, 1.05, 0.05, goldMat()), -0.79, 1.05, 0.045);
  put(g, box(0.07, 1.05, 0.05, goldMat()), 0.79, 1.05, 0.045);
  for (const sx of [-1, 1]) {
    put(g, box(0.09, 0.62, 0.09, wood), sx * 0.58, 0.31, -0.04);
    put(g, box(0.16, 0.07, 0.62, wood), sx * 0.58, 0.035, 0);
    put(g, sph(0.055, goldMat(), 10, 8), sx * 0.79, 1.62, 0.045);
  }
  put(g, box(1.25, 0.06, 0.06, wood), 0, 0.22, -0.04);
  return asset(g, 1.7, 1.72, 0.7);
};

// ---------------------------------------------------------------------------
// Vegetation 3D. Origin: floor at trunk base. Crowns sway in update.
// ---------------------------------------------------------------------------
const greens = ["#4E7034", "#5A7A3A", "#66884A", "#42622C"];
export const makeKelapa = (h = 4.6, seed = 3): Asset3D => {
  const g = new THREE.Group();
  const r = rng(seed * 331 + 7);
  const bark = std("#7A6248", { roughness: 1 });
  const lean = 0.55;
  const pts: THREE.Vector3[] = [];
  const segs = 9;
  for (let i = 0; i <= segs; i++) {
    const p = i / segs;
    pts.push(new THREE.Vector3(lean * p * p, h * p, 0));
  }
  for (let i = 0; i < segs; i++) {
    g.add(strut(pts[i], pts[i + 1], 0.13 - i * 0.007, bark, 9));
    const ring = mesh(new THREE.TorusGeometry(0.125 - i * 0.007, 0.018, 6, 14), std("#5E4A34", { roughness: 1 }));
    ring.position.copy(pts[i + 1]);
    ring.rotation.x = Math.PI / 2 - 0.18 * (i / segs);
    g.add(ring);
  }
  const crown = new THREE.Group();
  crown.position.copy(pts[segs]);
  g.add(crown);
  for (let i = 0; i < 6; i++) {
    const nut = sph(0.13, std(i % 2 ? "#7A8A3A" : "#8A6A34", { roughness: 0.9 }), 12, 10);
    const a = (i / 6) * Math.PI * 2;
    put(crown, nut, Math.cos(a) * 0.2, -0.16, Math.sin(a) * 0.2);
  }
  // Fronds: curved rib tube plus angled leaflet boxes, never a flat card.
  const leafMat = std("#4E7A34", { roughness: 0.95, side: THREE.DoubleSide });
  const leafMat2 = std("#5E8A3E", { roughness: 0.95, side: THREE.DoubleSide });
  const fronds = 10;
  for (let f = 0; f < fronds; f++) {
    const frond = new THREE.Group();
    const len = 1.9 + r() * 0.5;
    const ribPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 6; i++) {
      const p = i / 6;
      ribPts.push(new THREE.Vector3(p * len, Math.sin(p * 1.9) * 0.55 - p * p * 0.85, 0));
    }
    frond.add(tube(ribPts, 0.022, std("#5E7A34", { roughness: 1 }), false, 20));
    for (let i = 2; i <= 12; i++) {
      const p = i / 13;
      const basePt = new THREE.Vector3(p * len, Math.sin(p * 1.9) * 0.55 - p * p * 0.85, 0);
      const ll = 0.52 * (1 - p * 0.55);
      for (const side of [-1, 1]) {
        const leaflet = box(ll, 0.012, 0.055, (i + f) % 2 ? leafMat : leafMat2);
        leaflet.position.set(basePt.x + ll * 0.18, basePt.y - ll * 0.16, side * ll * 0.42);
        leaflet.rotation.set(side * 0.5, side * -0.85, -0.35);
        frond.add(leaflet);
      }
    }
    frond.rotation.y = (f / fronds) * Math.PI * 2 + r() * 0.3;
    frond.rotation.z = 0.25 + (f % 3) * 0.16;
    crown.add(frond);
  }
  const update = (t: number) => {
    crown.rotation.z = 0.035 * Math.sin(t * 1.15 + seed);
    crown.rotation.x = 0.028 * Math.sin(t * 0.92 + seed * 2.1);
  };
  return asset(g, 4.6, h + 1.1, 4.6, update);
};

export const makePisang = (seed = 5): Asset3D => {
  const g = new THREE.Group();
  const r = rng(seed * 719 + 11);
  // Pseudostem: layered sheaths.
  for (let i = 0; i < 6; i++) {
    const seg = cyl(0.17 - i * 0.012, 0.2 - i * 0.012, 0.42, std(i % 2 ? "#6A8A44" : "#7A9A4E", { roughness: 0.95 }), 12);
    put(g, seg, (r() - 0.5) * 0.04, 0.21 + i * 0.4, (r() - 0.5) * 0.04);
  }
  // Suckers at the base.
  for (const [sx, sz, sh] of [[0.42, 0.2, 0.9], [-0.38, 0.3, 0.65]] as const) {
    put(g, cyl(0.05, 0.09, sh, std("#7A9A4E", { roughness: 0.95 }), 10), sx, sh / 2, sz);
    for (let i = 0; i < 3; i++) {
      const leaf = box(0.75, 0.014, 0.2, std("#5E8A3E", { roughness: 0.95, side: THREE.DoubleSide }));
      leaf.position.set(sx, sh + 0.12, sz);
      leaf.rotation.set(0, i * 2.1 + sx, -0.5);
      leaf.translateX(0.32);
      g.add(leaf);
    }
  }
  const crown = new THREE.Group();
  crown.position.y = 2.4;
  g.add(crown);
  // Big paddle leaves: tapered, bent plane geometry with a centre rib.
  const leafShapeGeo = (len: number, wid: number) => {
    const geo = new THREE.PlaneGeometry(len, wid, 16, 4);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), p = (x + len / 2) / len;
      const taper = Math.sin(Math.min(1, p * 1.12) * Math.PI * 0.62);
      pos.setY(i, pos.getY(i) * taper);
      pos.setZ(i, Math.sin(p * 2.4) * 0.34 - p * p * 0.72 - Math.abs(pos.getY(i)) * 0.35);
    }
    geo.computeVertexNormals();
    return geo;
  };
  for (let i = 0; i < 8; i++) {
    const len = 1.9 + r() * 0.6;
    const leaf = mesh(leafShapeGeo(len, 0.52),
      std(greens[i % 4], { roughness: 0.95, side: THREE.DoubleSide }));
    const holder = new THREE.Group();
    leaf.position.x = len / 2;
    leaf.rotation.x = -Math.PI / 2 + 0.24;
    holder.add(leaf);
    const ribPts = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(len * 0.5, 0.3, 0),
      new THREE.Vector3(len, -0.42, 0)];
    holder.add(tube(ribPts, 0.02, std("#8AA85E", { roughness: 1 }), false, 14));
    holder.rotation.y = (i / 8) * Math.PI * 2 + r() * 0.4;
    holder.rotation.z = 0.32 + (i % 3) * 0.2;
    crown.add(holder);
  }
  // Banana bunch plus purple heart.
  const bunch = new THREE.Group();
  bunch.position.set(0.34, 2.42, 0.18);
  g.add(bunch);
  put(bunch, cyl(0.03, 0.045, 0.55, std("#6A8A44", { roughness: 1 }), 8), 0, -0.2, 0);
  for (let tier = 0; tier < 3; tier++) {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + tier * 0.4;
      const banana = cyl(0.032, 0.02, 0.3, std(tier === 0 ? "#C8C85A" : "#A8B84E", { roughness: 0.85 }), 7);
      banana.position.set(Math.cos(a) * 0.14, -0.32 - tier * 0.17, Math.sin(a) * 0.14);
      banana.rotation.set(Math.sin(a) * 0.85, 0, -Math.cos(a) * 0.85);
      bunch.add(banana);
    }
  }
  const heart = sph(0.11, std("#6A2A4A", { roughness: 0.85 }), 14, 10);
  heart.scale.y = 1.5;
  put(bunch, heart, 0, -0.95, 0);
  const update = (t: number) => {
    crown.rotation.z = 0.03 * Math.sin(t * 1.05 + seed);
    crown.rotation.x = 0.024 * Math.sin(t * 0.87 + seed * 1.7);
    bunch.rotation.z = 0.04 * Math.sin(t * 1.05 + seed + 0.5);
  };
  return asset(g, 4.2, 3.9, 4.2, update);
};

export const makeBeringin = (seed = 9): Asset3D => {
  const g = new THREE.Group();
  const r = rng(seed * 1049 + 3);
  const bark = std("#5E4A38", { roughness: 1 });
  const barkDark = std("#4A3828", { roughness: 1 });
  // Buttress roots and a thick tapered trunk.
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const root = box(0.16, 1.15, 0.62, barkDark);
    root.position.set(Math.cos(a) * 0.52, 0.5, Math.sin(a) * 0.52);
    root.rotation.y = -a + Math.PI / 2;
    root.rotation.x = 0.22;
    g.add(root);
  }
  const trunkProfile = [[0.62, 0], [0.5, 0.7], [0.4, 1.5], [0.32, 2.3], [0.24, 3.0]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  put(g, mesh(new THREE.LatheGeometry(trunkProfile, 14), bark), 0, 0, 0);
  const crown = new THREE.Group();
  crown.position.y = 2.9;
  g.add(crown);
  const branchEnds: THREE.Vector3[] = [];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + r() * 0.5;
    const end = new THREE.Vector3(Math.cos(a) * (1.5 + r() * 0.7), 0.85 + r() * 0.55, Math.sin(a) * (1.5 + r() * 0.7));
    crown.add(strut(new THREE.Vector3(0, 0, 0), end, 0.13, bark, 9));
    const mid = end.clone().multiplyScalar(0.55); mid.y += 0.25;
    crown.add(strut(mid, end.clone().add(new THREE.Vector3((r() - 0.5) * 0.8, 0.45, (r() - 0.5) * 0.8)), 0.07, bark, 8));
    branchEnds.push(end);
    // Aerial roots hanging from the branch.
    for (let k = 0; k < 3; k++) {
      const p = 0.55 + k * 0.2;
      const top = end.clone().multiplyScalar(p);
      top.y = end.y * p + 0.1;
      const len = 1.5 + r() * 1.1;
      crown.add(strut(top, new THREE.Vector3(top.x + (r() - 0.5) * 0.14, top.y - len, top.z + (r() - 0.5) * 0.14),
        0.02, barkDark, 6));
    }
  }
  // Layered canopy blobs, flat shaded icosahedra in four greens.
  const blobs: { m: THREE.Mesh; ph: number }[] = [];
  const addBlob = (x: number, y: number, z: number, rad: number, ci: number) => {
    const m = mesh(new THREE.IcosahedronGeometry(rad, 1),
      std(greens[ci % 4], { roughness: 1, flatShading: true }));
    m.scale.y = 0.68;
    m.position.set(x, y, z);
    m.rotation.set(r() * 3, r() * 3, r() * 3);
    crown.add(m);
    blobs.push({ m, ph: r() * 6.28 });
  };
  addBlob(0, 1.55, 0, 1.35, 1);
  addBlob(0.5, 1.25, 0.3, 1.05, 0);
  addBlob(-0.55, 1.3, -0.25, 1.0, 2);
  for (const end of branchEnds) {
    addBlob(end.x, end.y + 0.55, end.z, 0.78 + r() * 0.3, Math.floor(r() * 4));
    addBlob(end.x * 0.72, end.y + 0.85, end.z * 0.72, 0.62 + r() * 0.24, Math.floor(r() * 4));
  }
  const update = (t: number) => {
    crown.rotation.z = 0.012 * Math.sin(t * 0.8 + seed);
    for (const b of blobs) {
      const s = 1 + 0.018 * Math.sin(t * 1.6 + b.ph);
      b.m.scale.set(s, 0.68 * s, s);
    }
  };
  return asset(g, 5.2, 5.6, 5.2, update);
};

// ---------------------------------------------------------------------------
// ENV3D buildings. Origin: floor centre, front faces +z.
// ---------------------------------------------------------------------------
/** One stepped candi bentar half; inner face stays straight, outer steps in. */
const bentarHalf = (side: number, h: number) => {
  const g = new THREE.Group();
  const tiers = 6;
  let y = 0;
  for (let i = 0; i < tiers; i++) {
    const p = i / tiers;
    const th = h / tiers;
    const w = 1.15 - p * 0.52;
    const d = 1.5 - p * 0.62;
    const tier = box(w, th, d, brickMat(1.6, 0.8));
    // Inner edge pinned at x = side * 0.55 so the split stays a clean slot.
    tier.position.set(side * (0.55 + w / 2), y + th / 2, 0);
    g.add(tier);
    const lip = box(w + 0.09, 0.07, d + 0.09, brickMat(1.6, 0.3));
    lip.position.set(side * (0.55 + w / 2), y + th - 0.02, 0);
    g.add(lip);
    y += th;
  }
  const cap = cone(0.3, 0.5, brickMat(1, 1), 4);
  cap.rotation.y = Math.PI / 4;
  cap.position.set(side * 0.86, h + 0.24, 0);
  g.add(cap);
  put(g, sph(0.09, goldMat(), 10, 8), side * 0.86, h + 0.56, 0);
  return g;
};
export const makeGerbangCandiBentar = (): Asset3D => {
  const g = new THREE.Group();
  put(g, box(5.4, 0.22, 2.6, std("#8A7A66", { roughness: 1 })), 0, 0.11, 0);
  for (let i = 0; i < 3; i++) {
    put(g, box(1.5 - i * 0.18, 0.13, 0.34, std("#9A8A72", { roughness: 1 })), 0, 0.07 + i * 0.12, 1.35 - i * 0.3);
  }
  g.add(bentarHalf(-1, 4.1));
  g.add(bentarHalf(1, 4.1));
  // Low brick walls running out from the gate.
  for (const side of [-1, 1]) {
    put(g, box(1.5, 1.5, 0.42, brickMat(2.2, 1.6)), side * 2.35, 0.97, -0.3);
    put(g, box(1.58, 0.14, 0.52, brickMat(2.2, 0.4)), side * 2.35, 1.78, -0.3);
    const shrine = box(0.42, 0.72, 0.42, brickMat(1, 1.4));
    put(g, shrine, side * 1.95, 0.58, 1.0);
    const shrineRoof = cone(0.38, 0.34, ijukMat(2, 1), 4);
    put(g, shrineRoof, side * 1.95, 1.12, 1.0, 0, Math.PI / 4, 0);
  }
  // Stone path through the split.
  for (let i = 0; i < 5; i++) {
    put(g, box(0.92, 0.05, 0.42, std(i % 2 ? "#A89880" : "#96866E", { roughness: 1 })), 0, 0.24, 1.0 - i * 0.5);
  }
  return asset(g, 6.2, 4.85, 3.0);
};

export const makeBangunanPuri = (): Asset3D => {
  const g = new THREE.Group();
  // Raised stone platform with front steps.
  put(g, box(5.2, 0.5, 3.9, std("#8A7A66", { roughness: 1 })), 0, 0.25, 0);
  put(g, box(5.5, 0.16, 4.2, std("#9A8A72", { roughness: 1 })), 0, 0.56, 0);
  for (let i = 0; i < 3; i++) {
    put(g, box(1.3, 0.16, 0.36, std("#A89880", { roughness: 1 })), 0, 0.1 + i * 0.17, 2.3 - i * 0.32);
  }
  // Brick walls with a dark doorway and shuttered windows.
  put(g, box(4.3, 1.7, 0.28, brickMat(4, 1.8)), 0, 1.5, -1.35);
  for (const side of [-1, 1]) {
    put(g, box(0.28, 1.7, 2.9, brickMat(2.6, 1.8)), side * 2.02, 1.5, 0);
    put(g, box(1.35, 1.7, 0.28, brickMat(1.6, 1.8)), side * 1.48, 1.5, 1.35);
    const win = box(0.62, 0.8, 0.08, std("#2A1C12", { roughness: 0.9 }));
    put(g, win, side * 1.48, 1.62, 1.52);
    for (let b = 0; b < 4; b++) {
      put(g, box(0.05, 0.8, 0.04, woodMat(true)), side * 1.48 - 0.21 + b * 0.14, 1.62, 1.57);
    }
    put(g, box(0.78, 0.09, 0.14, woodMat(true)), side * 1.48, 2.08, 1.53);
  }
  const door = box(1.05, 1.62, 0.1, std("#33200F", { roughness: 1 }));
  put(g, door, 0, 1.42, 1.32);
  put(g, box(1.25, 0.14, 0.2, woodMat(true)), 0, 2.3, 1.36);
  for (const sx of [-1, 1]) put(g, box(0.12, 1.7, 0.16, goldMat()), sx * 0.6, 1.45, 1.4);
  // Veranda posts.
  for (const px of [-2.1, -0.75, 0.75, 2.1]) {
    put(g, cyl(0.07, 0.09, 1.85, woodMat(true), 10), px, 1.55, 1.85);
  }
  put(g, box(4.7, 0.12, 0.12, woodMat(true)), 0, 2.5, 1.85);
  // Two-tier ijuk hip roof with ridge ornaments.
  const roof1 = hipRoof(5.6, 1.25, 4.5, ijukMat(5, 2));
  put(g, roof1, 0, 3.05, 0);
  put(g, box(2.5, 0.8, 1.7, brickMat(2.4, 0.7)), 0, 3.45, 0);
  const roof2 = hipRoof(3.3, 1.05, 2.5, ijukMat(4, 2));
  put(g, roof2, 0, 4.28, 0);
  put(g, cone(0.14, 0.5, goldMat(), 8), 0, 5.0, 0);
  for (const sx of [-1, 1]) {
    const horn = cone(0.09, 0.42, goldMat(), 8);
    put(g, horn, sx * 1.5, 3.95, 0, 0, 0, -sx * 0.5);
  }
  return asset(g, 5.7, 5.3, 4.9);
};

export const makeGudangMesiu = (): Asset3D => {
  const g = new THREE.Group();
  put(g, box(4.0, 0.3, 3.2, std("#7E6E58", { roughness: 1 })), 0, 0.15, 0);
  // Thick brick walls, slightly battered base course.
  put(g, box(3.5, 0.55, 2.7, brickMat(3.4, 0.9)), 0, 0.55, 0);
  put(g, box(3.3, 1.55, 2.5, brickMat(3.4, 1.7)), 0, 1.58, 0);
  put(g, box(3.55, 0.16, 2.75, brickMat(3.4, 0.4)), 0, 2.42, 0);
  // Heavy iron-banded door, slightly ajar angle fixed.
  const doorG = new THREE.Group();
  doorG.position.set(-0.48, 0.32, 1.27);
  const door = box(0.96, 1.72, 0.09, woodMat(true, 1, 2));
  door.position.set(0.48, 0.86, 0);
  doorG.add(door);
  for (const by of [0.3, 0.9, 1.5]) {
    const band = box(0.98, 0.11, 0.04, std("#3A3E44", { roughness: 0.5, metalness: 0.7 }));
    band.position.set(0.48, by, 0.06);
    doorG.add(band);
  }
  const ring = mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 20), std("#3A3E44", { roughness: 0.5, metalness: 0.7 }));
  ring.position.set(0.82, 0.95, 0.1);
  doorG.add(ring);
  doorG.rotation.y = -0.22;
  g.add(doorG);
  put(g, box(1.2, 0.16, 0.22, woodMat(true)), 0, 2.18, 1.3);
  // Small vent slits with bars.
  for (const sx of [-1, 1]) {
    put(g, box(0.34, 0.5, 0.07, std("#1C120A", { roughness: 1 })), sx * 1.15, 1.85, 1.27);
    for (let b = 0; b < 3; b++) {
      put(g, box(0.04, 0.5, 0.04, std("#3A3E44", { roughness: 0.5, metalness: 0.7 })),
        sx * 1.15 - 0.1 + b * 0.1, 1.85, 1.32);
    }
  }
  // Steep ijuk roof.
  const roof = gableRoof(4.1, 1.35, 3.3, ijukMat(5, 3));
  put(g, roof, 0, 2.5, 0);
  put(g, cyl(0.07, 0.07, 4.15, woodMat(true), 8), 0, 3.88, 0, 0, 0, Math.PI / 2);
  // Powder barrels and sacks outside.
  const barrel = (x: number, z: number, ry: number) => {
    const b = new THREE.Group();
    const profile = [[0.24, 0], [0.31, 0.18], [0.34, 0.42], [0.31, 0.66], [0.24, 0.84]]
      .map(([px, py]) => new THREE.Vector2(px, py));
    b.add(mesh(new THREE.LatheGeometry(profile, 16), woodMat(false, 3, 1)));
    for (const hy of [0.14, 0.42, 0.7]) {
      const hoop = mesh(new THREE.TorusGeometry(0.325 - Math.abs(hy - 0.42) * 0.12, 0.02, 6, 22),
        std("#3A3E44", { roughness: 0.5, metalness: 0.7 }));
      hoop.rotation.x = Math.PI / 2;
      hoop.position.y = hy;
      b.add(hoop);
    }
    put(b, cyl(0.23, 0.23, 0.04, woodMat(true), 16), 0, 0.85, 0);
    b.position.set(x, 0, z);
    b.rotation.y = ry;
    g.add(b);
  };
  barrel(1.95, 1.15, 0.4);
  barrel(2.45, 0.55, 1.2);
  barrel(-2.05, 0.9, 2.1);
  const sack = (x: number, z: number, s: number) => {
    const m = sph(0.34 * s, std("#A08A64", { roughness: 1 }), 14, 10);
    m.scale.set(1, 0.78, 0.9);
    put(g, m, x, 0.26 * s, z);
    put(g, cyl(0.09 * s, 0.13 * s, 0.16 * s, std("#8A7450", { roughness: 1 }), 10), x, 0.55 * s, z);
  };
  sack(-1.55, 1.45, 1);
  sack(1.5, 1.6, 0.85);
  // Red warning plate, blank of text.
  put(g, box(0.55, 0.4, 0.04, std("#A02818", { roughness: 0.85 })), -1.15, 1.15, 1.29);
  put(g, box(0.4, 0.07, 0.02, std("#E8D8A8", { roughness: 0.85 })), -1.15, 1.22, 1.32);
  put(g, box(0.4, 0.07, 0.02, std("#E8D8A8", { roughness: 0.85 })), -1.15, 1.05, 1.32);
  return asset(g, 5.4, 4.0, 3.8);
};

export const makeBalaiMajapahit = (): Asset3D => {
  const g = new THREE.Group();
  put(g, box(5.6, 0.42, 4.2, brickMat(5, 0.8)), 0, 0.21, 0);
  put(g, box(5.9, 0.14, 4.5, std("#9A8A72", { roughness: 1 })), 0, 0.49, 0);
  for (let i = 0; i < 3; i++) {
    put(g, box(1.7, 0.15, 0.38, std("#A89880", { roughness: 1 })), 0, 0.08 + i * 0.16, 2.55 - i * 0.34);
  }
  // Back brick wall with gold trim, open sides.
  put(g, box(5.0, 2.0, 0.26, brickMat(4.6, 2)), 0, 1.56, -1.7);
  put(g, box(5.1, 0.14, 0.3, goldMat()), 0, 2.62, -1.7);
  // Columns with gold capitals.
  for (const px of [-2.35, -1.2, 1.2, 2.35]) {
    put(g, cyl(0.09, 0.11, 2.15, woodMat(true), 12), px, 1.63, 1.7);
    put(g, box(0.3, 0.14, 0.3, goldMat()), px, 2.72, 1.7);
    put(g, box(0.3, 0.16, 0.3, std("#8A7A66", { roughness: 1 })), px, 0.64, 1.7);
  }
  for (const pz of [-0.6, 0.6]) for (const px of [-2.35, 2.35]) {
    put(g, cyl(0.09, 0.11, 2.15, woodMat(true), 12), px, 1.63, pz);
  }
  put(g, box(5.1, 0.14, 0.14, woodMat(true)), 0, 2.82, 1.7);
  // Three-tier meru roof.
  const tiers: [number, number, number, number][] = [
    [6.0, 1.0, 4.7, 3.35], [4.5, 0.9, 3.5, 4.15], [3.0, 0.85, 2.4, 4.9],
  ];
  for (const [w, h, d, y] of tiers) {
    const roof = hipRoof(w, h, d, ijukMat(6, 2));
    put(g, roof, 0, y, 0);
    // Brick drum between tiers: tall and sunk into the slope so it emerges
    // near the centre as a band, corners never poke through (QC Phase 4).
    put(g, box(w * 0.44, h * 0.8, d * 0.44, brickMat(2.6, 0.5)), 0, y + h * 0.15, 0);
  }
  put(g, cone(0.13, 0.55, goldMat(), 8), 0, 5.65, 0);
  // Stepped throne with red cushion and gold back.
  put(g, box(1.5, 0.28, 1.1, woodMat(true)), 0, 0.7, -0.75);
  put(g, box(1.2, 0.26, 0.9, woodMat(true)), 0, 0.97, -0.8);
  put(g, box(0.95, 0.18, 0.72, velvetMat()), 0, 1.19, -0.8);
  const back = box(1.05, 1.25, 0.12, woodMat(true));
  put(g, back, 0, 1.75, -1.22);
  put(g, sph(0.3, goldMat(), 18, 12), 0, 1.95, -1.13).scale.z = 0.35;
  for (const sx of [-1, 1]) {
    put(g, cone(0.09, 0.5, goldMat(), 8), sx * 0.55, 2.5, -1.22, 0, 0, -sx * 0.35);
    const lamp = makeLampuMinyak(1.5);
    lamp.g.position.set(sx * 1.55, 0.56, -0.5);
    g.add(lamp.g);
    // Incense smoke handled by lamp wisps; store update chain below.
    (g.userData.lamps ??= []).push(lamp.update);
  }
  const panjiL = makePanji(3.1);
  panjiL.g.position.set(-2.95, 0, 1.9);
  g.add(panjiL.g);
  const panjiR = makePanji(3.1);
  panjiR.g.position.set(2.95, 0, 1.9);
  g.add(panjiR.g);
  const lampUpdates = (g.userData.lamps ?? []) as ((t: number) => void)[];
  const update = (t: number) => {
    panjiL.update(t); panjiR.update(t + 1.3);
    for (const u of lampUpdates) u(t);
  };
  return asset(g, 6.6, 6.0, 5.2, update);
};

export const makePondokPenyalin = (): Asset3D => {
  const g = new THREE.Group();
  const wood = woodMat(false, 2, 1);
  const woodDark = woodMat(true);
  // Stilts and floor deck.
  for (const px of [-1.7, 0, 1.7]) for (const pz of [-1.15, 1.15]) {
    put(g, cyl(0.07, 0.09, 0.85, woodDark, 10), px, 0.42, pz);
  }
  put(g, box(4.0, 0.12, 2.9, wood), 0, 0.9, 0);
  // Bamboo-slat walls: back and sides, open front porch.
  const bamboo = std("#C0A468", { roughness: 0.95 });
  for (let i = 0; i < 15; i++) {
    put(g, cyl(0.055, 0.055, 1.85, i % 2 ? bamboo : std("#B09458", { roughness: 0.95 }), 8),
      -1.82 + i * 0.26, 1.88, -1.32);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      put(g, cyl(0.055, 0.055, 1.85, i % 2 ? bamboo : std("#B09458", { roughness: 0.95 }), 8),
        side * 1.9, 1.88, -1.25 + i * 0.27);
    }
    put(g, box(0.08, 0.1, 2.8, woodDark), side * 1.9, 2.78, 0);
  }
  put(g, box(3.9, 0.1, 0.08, woodDark), 0, 2.78, -1.32);
  // Window opening in the back wall is faked with a dark inset + frame
  // proud of the slats, banana leaves visible as green shapes inside it.
  put(g, box(0.95, 0.95, 0.06, std("#3A4A30", { roughness: 1 })), -1.05, 2.05, -1.27);
  put(g, box(1.05, 0.08, 0.09, woodDark), -1.05, 2.56, -1.26);
  put(g, box(1.05, 0.08, 0.09, woodDark), -1.05, 1.54, -1.26);
  // Porch posts and rail.
  for (const px of [-1.85, 1.85]) put(g, cyl(0.07, 0.09, 2.0, woodDark, 10), px, 1.95, 1.32);
  put(g, box(3.85, 0.1, 0.1, woodDark), 0, 2.92, 1.32);
  put(g, box(3.7, 0.07, 0.07, woodDark), 0, 1.5, 1.36);
  for (let i = 0; i < 9; i++) {
    if (i >= 3 && i <= 5) continue;
    put(g, box(0.05, 0.55, 0.05, woodDark), -1.7 + i * 0.42, 1.22, 1.36);
  }
  // Ladder steps to the porch gap.
  for (let i = 0; i < 3; i++) {
    put(g, box(0.85, 0.07, 0.3, wood), 0, 0.28 + i * 0.28, 2.05 - i * 0.3);
  }
  // Steep ijuk gable roof with crossed finials.
  const roof = gableRoof(4.7, 1.6, 3.9, ijukMat(6, 3));
  put(g, roof, 0, 2.85, 0);
  put(g, cyl(0.06, 0.06, 4.75, woodDark, 8), 0, 4.48, 0, 0, 0, Math.PI / 2);
  for (const sx of [-1, 1]) {
    put(g, cyl(0.035, 0.035, 0.65, woodDark, 7), sx * 2.32, 4.62, 0, 0, 0, sx * 0.7);
  }
  // Writing desk and lamp on the porch, visible from the front.
  const desk = makeMejaTulis();
  desk.g.scale.setScalar(0.92);
  desk.g.position.set(-0.55, 0.96, 0.55);
  desk.g.rotation.y = 0.12;
  g.add(desk.g);
  const lamp = makeLampuMinyak(1.15);
  lamp.g.position.set(1.25, 0.96, 0.75);
  g.add(lamp.g);
  const stack = makeLontarStack();
  stack.g.scale.setScalar(0.8);
  stack.g.position.set(1.08, 0.96, -0.6);
  g.add(stack.g);
  const update = (t: number) => { lamp.update(t); };
  return asset(g, 4.9, 4.95, 4.4, update);
};

// ---------------------------------------------------------------------------
// ENV3D rooms. Origin: floor centre, open toward +z (camera side).
// ---------------------------------------------------------------------------
export const makeRuangPerpustakaanPuri = (): Asset3D => {
  const g = new THREE.Group();
  // Stone tile floor.
  const floorTex = ctex("a3StoneFloor", 512, 512, (gg, r) => {
    gg.fillStyle = "#4A4038"; gg.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      gg.fillStyle = ["#7A6E5E", "#847662", "#6E6252", "#7E7260"][Math.floor(r() * 4)];
      gg.fillRect(x * 128 + 4, y * 128 + 4, 120, 120);
      gg.fillStyle = "rgba(255,240,210,0.07)"; gg.fillRect(x * 128 + 4, y * 128 + 4, 120, 14);
    }
  });
  const floor = box(7.2, 0.12, 4.6, std("#FFFFFF", { map: repTex(floorTex, 3, 2), roughness: 1 }));
  put(g, floor, 0, -0.06, 0.3);
  // Back and side walls, warm plaster over brick base.
  put(g, box(7.2, 1.0, 0.24, brickMat(6, 1.2)), 0, 0.5, -1.85);
  put(g, box(7.2, 2.6, 0.24, std("#C8B090", { roughness: 1 })), 0, 2.3, -1.85);
  for (const side of [-1, 1]) {
    put(g, box(0.24, 3.6, 4.2, std("#B89E7C", { roughness: 1 })), side * 3.5, 1.8, 0.1);
  }
  // Ceiling beams.
  for (let i = 0; i < 5; i++) {
    put(g, box(7.2, 0.16, 0.2, woodMat(true)), 0, 3.62, -1.6 + i * 0.95);
  }
  // Small window with warm light panel on the right wall.
  const winGlow = box(0.06, 1.1, 0.85, new THREE.MeshBasicMaterial({ color: "#FFE0A8" }));
  winGlow.castShadow = false;
  put(g, winGlow, 3.36, 2.35, -0.7);
  for (let b = 0; b < 3; b++) {
    put(g, box(0.05, 1.1, 0.05, woodMat(true)), 3.34, 2.35, -0.95 + b * 0.25);
  }
  // Three full racks along the back wall.
  const updates: ((t: number) => void)[] = [];
  [-2.35, 0, 2.35].forEach((x, i) => {
    const rak = makeRakLontar(11 + i * 7, i === 0);
    rak.g.scale.setScalar(0.94);
    rak.g.position.set(x, 0, -1.42);
    g.add(rak.g);
  });
  // Reading desk with lamp in the middle, lontar stack beside it.
  const desk = makeMejaTulis();
  desk.g.position.set(-0.7, 0, 0.75);
  desk.g.rotation.y = 0.18;
  g.add(desk.g);
  const lamp = makeLampuMinyak(1.6);
  lamp.g.position.set(0.85, 0.5, 0.55);
  g.add(lamp.g);
  updates.push(lamp.update);
  put(g, box(0.5, 0.5, 0.5, woodMat(true)), 0.85, 0.25, 0.55);
  const stack = makeLontarStack();
  stack.g.position.set(1.95, 0, 0.85);
  stack.g.rotation.y = -0.35;
  g.add(stack.g);
  // Fallen leaves on the floor.
  const r = rng(1894);
  for (let i = 0; i < 7; i++) {
    const leaf = mesh(leafGeo(0.8, 0.24, 0.012, 0.015), std(leafTones[i % 4], { roughness: 0.95 }));
    leaf.position.set(-2.4 + r() * 4.8, 0.02 + i * 0.004, 0.2 + r() * 1.5);
    leaf.rotation.y = r() * 3.14;
    g.add(leaf);
  }
  const update = (t: number) => { for (const u of updates) u(t); };
  return asset(g, 7.3, 3.85, 4.8, update);
};

export const makeRuangPerpusnas = (): Asset3D => {
  const g = new THREE.Group();
  const r = rng(1970);
  // Bright marble floor with inlay strips.
  const floor = box(7.4, 0.12, 4.8, std("#EDE6D6", { roughness: 0.35 }));
  put(g, floor, 0, -0.06, 0.3);
  for (let i = 0; i < 5; i++) {
    put(g, box(7.4, 0.012, 0.05, std("#C9A227", { roughness: 0.5, metalness: 0.4 })), 0, 0.006, -1.7 + i * 1.0);
  }
  put(g, box(7.4, 3.9, 0.24, std("#F0EAD8", { roughness: 0.95 })), 0, 1.95, -1.95);
  for (const side of [-1, 1]) {
    put(g, box(0.24, 3.9, 4.4, std("#E4DCC8", { roughness: 0.95 })), side * 3.6, 1.95, 0.1);
  }
  // Ceiling light bars.
  for (let i = 0; i < 3; i++) {
    const bar = box(2.6, 0.06, 0.34, new THREE.MeshBasicMaterial({ color: "#FFF4DC" }));
    bar.castShadow = false;
    put(g, bar, -2.2 + i * 2.2, 3.82, 0.2);
    put(g, box(2.7, 0.05, 0.44, std("#B8AE98", { roughness: 0.6 })), -2.2 + i * 2.2, 3.88, 0.2);
  }
  // Modern book shelves with individual book geometry.
  const bookCols = ["#8A3A2A", "#2A4A6A", "#3A6A44", "#C9A227", "#6A3A5E", "#A85A28", "#34586A", "#7A2A2A"];
  const shelfUnit = (cx: number) => {
    const unit = new THREE.Group();
    const frame = std("#A88858", { roughness: 0.85 });
    for (const sx of [-1, 1]) put(unit, box(0.08, 3.1, 0.44, frame), sx * 0.98, 1.55, 0);
    put(unit, box(2.04, 0.1, 0.48, frame), 0, 3.12, 0);
    put(unit, box(2.04, 0.14, 0.48, frame), 0, 0.07, 0);
    for (let s = 0; s < 4; s++) {
      const y = 0.24 + s * 0.72;
      put(unit, box(1.92, 0.055, 0.42, frame), 0, y, 0);
      let x = -0.9;
      while (x < 0.82) {
        if (r() > 0.88) { x += 0.16; continue; }
        const bw = 0.045 + r() * 0.05, bh = 0.42 + r() * 0.18;
        const book = box(bw, bh, 0.3, std(bookCols[Math.floor(r() * bookCols.length)], { roughness: 0.9 }));
        book.position.set(x + bw / 2, y + 0.03 + bh / 2, (r() - 0.5) * 0.03);
        if (r() > 0.93) book.rotation.z = 0.14;
        unit.add(book);
        if (r() > 0.55) {
          put(unit, box(bw * 0.9, 0.035, 0.012, goldMat()), x + bw / 2, y + 0.03 + bh * 0.78, 0.16);
        }
        x += bw + 0.008;
      }
    }
    unit.position.set(cx, 0, -1.62);
    g.add(unit);
  };
  shelfUnit(-2.35);
  shelfUnit(0);
  shelfUnit(2.35);
  // Etalase centre stage.
  const etalase = makeEtalaseNB9();
  etalase.g.position.set(0, 0, 0.75);
  g.add(etalase.g);
  // Potted plants flanking.
  const plant = (x: number, z: number) => {
    const p = new THREE.Group();
    put(p, cyl(0.3, 0.24, 0.5, std("#9A5A3A", { roughness: 0.95 }), 16), 0, 0.25, 0);
    put(p, cyl(0.34, 0.34, 0.09, std("#8A4E30", { roughness: 0.95 }), 16), 0, 0.52, 0);
    const crown = new THREE.Group();
    crown.position.y = 0.55;
    p.add(crown);
    for (let i = 0; i < 9; i++) {
      const leaf = box(0.85, 0.014, 0.17, std(greens[i % 4], { roughness: 0.95, side: THREE.DoubleSide }));
      leaf.position.y = 0.32;
      const holder = new THREE.Group();
      leaf.translateX(0.36);
      holder.add(leaf);
      holder.rotation.y = (i / 9) * Math.PI * 2;
      holder.rotation.z = -0.55 - (i % 3) * 0.22;
      crown.add(holder);
    }
    p.position.set(x, 0, z);
    g.add(p);
    return crown;
  };
  const crowns = [plant(-2.5, 0.9), plant(2.5, 0.9)];
  const update = (t: number) => {
    etalase.update(t);
    crowns.forEach((c, i) => { c.rotation.z = 0.025 * Math.sin(t * 1.2 + i * 2.2); });
  };
  return asset(g, 7.5, 4.0, 5.0, update);
};

// ---------------------------------------------------------------------------
// ENV3D: vertical relief map panel of Nusantara. Origin: floor under the
// stand. Panel local coords: x -1.6..1.6, y -2.2..2.2, panel centre at
// y 2.72 so the whole panel plus stand fits the portrait safe zone.
// Islands are extruded polygons traced to be recognised at a glance:
// Sumatra a curved pointed diagonal, Kalimantan a jagged mass (not a
// circle), Sulawesi four arms clear of Kalimantan, Jawa long and jagged,
// Bali and Lombok clear dots, Papua bird head plus tapering body.
// Labels sit in open sea, checked against island bounds, none clipped.
// ---------------------------------------------------------------------------
type Pt = [number, number];
const ISLANDS: { name: string; pts: Pt[]; peak?: Pt }[] = [
  { name: "Sumatra", peak: [-1.14, 1.42], pts: [
    [-1.42, 1.88], [-1.31, 1.95], [-1.23, 1.8], [-1.15, 1.59], [-1.05, 1.37],
    [-0.95, 1.15], [-0.85, 0.95], [-0.77, 0.75], [-0.7, 0.58], [-0.8, 0.51],
    [-0.9, 0.65], [-1.0, 0.86], [-1.1, 1.09], [-1.2, 1.31], [-1.3, 1.53],
    [-1.4, 1.71],
  ] },
  { name: "Kalimantan", peak: [-0.02, 1.34], pts: [
    [-0.5, 1.6], [-0.38, 1.82], [-0.14, 1.94], [0.1, 1.93], [0.3, 1.81],
    [0.44, 1.63], [0.5, 1.43], [0.41, 1.21], [0.49, 1.03], [0.31, 0.91],
    [0.12, 0.98], [-0.03, 0.85], [-0.21, 0.92], [-0.37, 0.83], [-0.47, 1.01],
    [-0.41, 1.22], [-0.53, 1.4],
  ] },
  { name: "Sulawesi", peak: [0.8, 1.24], pts: [
    [0.64, 1.76], [0.77, 1.85], [0.85, 1.72], [0.97, 1.66], [1.17, 1.62],
    [1.21, 1.49], [1.02, 1.43], [0.9, 1.37], [1.1, 1.24], [1.25, 1.11],
    [1.16, 0.99], [0.96, 1.07], [0.88, 1.0], [0.94, 0.84], [0.9, 0.72],
    [0.77, 0.76], [0.75, 0.92], [0.69, 1.03], [0.55, 0.95], [0.45, 0.85],
    [0.51, 0.74], [0.64, 0.88], [0.66, 1.05], [0.57, 1.24], [0.6, 1.48],
  ] },
  { name: "Jawa", peak: [-0.45, -0.46], pts: [
    [-1.4, -0.37], [-1.16, -0.29], [-0.86, -0.34], [-0.56, -0.29], [-0.26, -0.35],
    [0.04, -0.31], [0.29, -0.37], [0.43, -0.47], [0.29, -0.58], [0.0, -0.53],
    [-0.3, -0.62], [-0.6, -0.55], [-0.9, -0.64], [-1.18, -0.59], [-1.4, -0.51],
  ] },
  // Papua with a clear bird head (Kepala Burung) at the west, neck pinch,
  // then the body tapering east; the plain oval read as part of Sulawesi
  // in QC Phase 4.
  { name: "Papua", peak: [1.15, 0.24], pts: [
    [0.56, 0.32], [0.6, 0.45], [0.7, 0.53], [0.83, 0.51], [0.88, 0.41],
    [0.86, 0.33], [0.98, 0.4], [1.18, 0.45], [1.4, 0.4], [1.54, 0.27],
    [1.45, 0.13], [1.22, 0.03], [0.97, -0.01], [0.8, 0.03], [0.72, 0.13],
    [0.68, 0.23], [0.62, 0.26],
  ] },
];
const mapSeaTex = () => ctex("a3MapSea", 1024, 1408, (g, r) => {
  const grad = g.createLinearGradient(0, 0, 0, 1408);
  grad.addColorStop(0, "#2E5A74"); grad.addColorStop(0.55, "#274E68"); grad.addColorStop(1, "#1E3E56");
  g.fillStyle = grad; g.fillRect(0, 0, 1024, 1408);
  // Graticule.
  g.strokeStyle = "rgba(232,216,168,0.13)"; g.lineWidth = 2;
  for (let x = 128; x < 1024; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1408); g.stroke(); }
  for (let y = 128; y < 1408; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  // Wave marks in open sea.
  g.strokeStyle = "rgba(200,228,248,0.4)"; g.lineWidth = 4; g.lineCap = "round";
  for (let i = 0; i < 46; i++) {
    const x = 60 + r() * 904, y = 60 + r() * 1288, w = 26 + r() * 30;
    g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y - 13, x + w, y); g.stroke();
  }
  // Parchment double border.
  g.strokeStyle = "#C9A86A"; g.lineWidth = 12; g.strokeRect(18, 18, 988, 1372);
  g.strokeStyle = "#8A6A3A"; g.lineWidth = 4; g.strokeRect(42, 42, 940, 1324);
  // Labels in open sea. Panel local to canvas: cx = (x + 1.6) * 320,
  // cy = (2.2 - y) * 320. Positions checked clear of island polygons.
  g.textAlign = "center"; g.textBaseline = "middle";
  const label = (text: string, x: number, y: number, size: number) => {
    g.font = `800 ${size}px Poppins, sans-serif`;
    g.strokeStyle = "rgba(16,30,44,0.9)"; g.lineWidth = 8;
    g.strokeText(text, (x + 1.6) * 320, (2.2 - y) * 320);
    g.fillStyle = "#F2E4BC";
    g.fillText(text, (x + 1.6) * 320, (2.2 - y) * 320);
  };
  label("KALIMANTAN", -0.14, 2.1, 42);
  label("SULAWESI", 1.06, 2.02, 38);
  label("SUMATRA", -1.02, 0.14, 40);
  label("JAWA", -0.48, -0.94, 44);
  label("BALI", 0.6, -0.86, 30);
  label("PAPUA", 1.08, -0.24, 42);
});
export const makePanelPetaNusantara = (): Asset3D => {
  const g = new THREE.Group();
  const wood = woodMat(true);
  const panel = new THREE.Group();
  panel.position.set(0, 2.72, 0);
  panel.rotation.x = -0.04;
  g.add(panel);
  // Panel slab: sea texture on the front face, wood elsewhere.
  const seaSide = std("#FFFFFF", { map: mapSeaTex(), roughness: 0.9 });
  const slab = box(3.2, 4.4, 0.12, [wood, wood, wood, wood, seaSide, wood]);
  panel.add(slab);
  // Frame rails and scroll rolls.
  for (const side of [-1, 1]) {
    put(panel, box(0.11, 4.52, 0.16, wood), side * 1.65, 0, 0.02);
    put(panel, box(3.42, 0.11, 0.16, wood), 0, side * 2.25, 0.02);
    const roll = cyl(0.085, 0.085, 3.6, woodMat(false), 14);
    put(panel, roll, 0, side * 2.42, 0.04, 0, 0, Math.PI / 2);
    for (const sx of [-1, 1]) {
      put(panel, sph(0.11, goldMat(), 12, 10), sx * 1.86, side * 2.42, 0.04);
    }
  }
  // Extruded islands with a sand coastline tube and relief peaks.
  const islandMats = [std("#5A7A3A", { roughness: 0.95 }), std("#66884A", { roughness: 0.95 })];
  const coastMat = std("#D8BE8E", { roughness: 0.95 });
  const peakMat = std("#46602E", { roughness: 1, flatShading: true });
  ISLANDS.forEach((island, ii) => {
    const shape = new THREE.Shape();
    shape.moveTo(island.pts[0][0], island.pts[0][1]);
    for (let i = 1; i < island.pts.length; i++) shape.lineTo(island.pts[i][0], island.pts[i][1]);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.09, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1,
    });
    const m = mesh(geo, islandMats[ii % 2]);
    m.position.z = 0.06;
    panel.add(m);
    const coastPts = island.pts.map(([x, y]) => new THREE.Vector3(x, y, 0.17));
    panel.add(tube(coastPts, 0.013, coastMat, true, 140));
    if (island.peak) {
      const peak = cone(0.11, 0.14, peakMat, 7);
      put(panel, peak, island.peak[0], island.peak[1], 0.18, Math.PI / 2, 0, 0);
      const peak2 = cone(0.075, 0.1, peakMat, 7);
      put(panel, peak2, island.peak[0] + 0.17, island.peak[1] - 0.1, 0.17, Math.PI / 2, 0, 0);
    }
  });
  // Small islands: Bali, Lombok, Sumbawa, Flores, Maluku, Mentawai.
  const dots: [number, number, number, number][] = [
    [0.56, -0.52, 0.062, 1.5], [0.72, -0.5, 0.055, 1.25], [0.92, -0.48, 0.06, 1.9],
    [1.16, -0.44, 0.045, 2.2], [1.05, 0.8, 0.042, 1], [1.22, 0.93, 0.038, 1],
    [0.96, 0.95, 0.034, 1], [-1.34, 1.18, 0.032, 1], [-1.18, 0.92, 0.028, 1],
  ];
  for (const [x, y, rad, stretch] of dots) {
    const d = cyl(rad, rad * 1.1, 0.1, islandMats[1], 14);
    d.scale.x = stretch;
    put(panel, d, x, y, 0.11, Math.PI / 2, 0, 0);
    const rim = mesh(new THREE.TorusGeometry(rad, 0.011, 6, 22), coastMat);
    rim.scale.x = stretch;
    put(panel, rim, x, y, 0.165);
  }
  // Gold route tube west to east with pins, plus a travelling shimmer.
  const routePts: Pt[] = [
    [-1.34, 1.82], [-1.06, 1.16], [-0.8, 0.62], [-1.08, -0.42], [-0.42, -0.44],
    [0.28, -0.44], [0.64, -0.5], [0.8, 0.3], [0.84, 0.72], [1.02, 0.3], [1.42, 0.28],
  ];
  const routeCurve = new THREE.CatmullRomCurve3(routePts.map(([x, y]) => new THREE.Vector3(x, y, 0.22)));
  const routeMat = new THREE.MeshBasicMaterial({ color: "#E8C85A" });
  const route = mesh(new THREE.TubeGeometry(routeCurve, 160, 0.023, 7, false), routeMat, false);
  route.receiveShadow = false;
  panel.add(route);
  for (const [x, y] of [routePts[0], routePts[4], routePts[10]] as Pt[]) {
    put(panel, sph(0.05, goldMat(), 12, 10), x, y, 0.24);
    put(panel, cone(0.035, 0.11, goldMat(), 8), x, y - 0.08, 0.24, Math.PI, 0, 0);
  }
  const shimmerMat = new THREE.MeshBasicMaterial({
    color: "#FFF0B0", transparent: true, opacity: 0.85, depthWrite: false,
  });
  const shimmer = mesh(new THREE.SphereGeometry(0.075, 16, 12), shimmerMat, false);
  shimmer.receiveShadow = false;
  panel.add(shimmer);
  const haloMat = new THREE.MeshBasicMaterial({
    color: "#E8C85A", transparent: true, opacity: 0.3, depthWrite: false,
  });
  const halo = mesh(new THREE.SphereGeometry(0.16, 16, 12), haloMat, false);
  halo.receiveShadow = false;
  panel.add(halo);
  // Return line home to Jawa along the west margin, pale gold, with arrow.
  const returnPts: Pt[] = [[-1.5, 2.08], [-1.53, 1.25], [-1.48, 0.35], [-1.38, -0.28]];
  const returnCurve = new THREE.CatmullRomCurve3(returnPts.map(([x, y]) => new THREE.Vector3(x, y, 0.22)));
  const returnLine = mesh(new THREE.TubeGeometry(returnCurve, 80, 0.018, 7, false),
    new THREE.MeshBasicMaterial({ color: "#F2E4BC" }), false);
  returnLine.receiveShadow = false;
  panel.add(returnLine);
  const arrow = cone(0.07, 0.22, goldMat(), 10);
  const arrowPos = returnCurve.getPoint(0.97);
  const arrowTan = returnCurve.getTangent(0.97);
  arrow.position.copy(arrowPos);
  arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), arrowTan);
  panel.add(arrow);
  // 1970 plate framed on the panel, bottom right open sea.
  const plateMats = [wood, wood, wood, wood,
    std("#FFFFFF", { map: plateTex("1970", "#E8C85A", "#241A10"), roughness: 0.65 }), wood];
  put(panel, box(0.92, 0.58, 0.06, plateMats), 1.0, -1.52, 0.1);
  put(panel, box(1.0, 0.06, 0.04, goldMat()), 1.0, -1.2, 0.12);
  put(panel, box(1.0, 0.06, 0.04, goldMat()), 1.0, -1.84, 0.12);
  // Compass geometry bottom left: ring, four-point star, needle, N plate.
  const compass = new THREE.Group();
  compass.position.set(-1.08, -1.52, 0.12);
  panel.add(compass);
  const ring = mesh(new THREE.TorusGeometry(0.3, 0.025, 8, 36), goldMat());
  compass.add(ring);
  const starShape = new THREE.Shape();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 2;
    const rad = i % 2 === 0 ? 0.27 : 0.09;
    const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
    if (i === 0) starShape.moveTo(px, py); else starShape.lineTo(px, py);
  }
  starShape.closePath();
  const star = mesh(new THREE.ExtrudeGeometry(starShape, { depth: 0.035, bevelEnabled: false }),
    std("#E8D8A8", { roughness: 0.6 }));
  compass.add(star);
  const needle = cone(0.045, 0.3, std("#A02818", { roughness: 0.7 }), 8);
  needle.position.z = 0.06;
  compass.add(needle);
  put(compass, sph(0.045, goldMat(), 10, 8), 0, 0, 0.07);
  const nMats = [wood, wood, wood, wood,
    std("#FFFFFF", { map: plateTex("N", "#F2E4BC", "#1E3E56"), roughness: 0.7 }), wood];
  put(panel, box(0.22, 0.22, 0.04, nMats), -1.08, -1.08, 0.1);
  // Relief sailboat in the southern sea.
  const boat = new THREE.Group();
  boat.position.set(-0.05, -1.58, 0.1);
  panel.add(boat);
  put(boat, box(0.52, 0.09, 0.06, woodMat(true)), 0, -0.14, 0);
  put(boat, cyl(0.014, 0.014, 0.52, woodMat(true), 7), 0, 0.12, 0);
  const sailShape = new THREE.Shape();
  sailShape.moveTo(0.03, -0.08); sailShape.lineTo(0.03, 0.36); sailShape.lineTo(0.3, -0.08); sailShape.closePath();
  boat.add(mesh(new THREE.ExtrudeGeometry(sailShape, { depth: 0.025, bevelEnabled: false }),
    std("#E8E0D0", { roughness: 0.95 })));
  const sailShape2 = new THREE.Shape();
  sailShape2.moveTo(-0.03, -0.08); sailShape2.lineTo(-0.03, 0.28); sailShape2.lineTo(-0.24, -0.08); sailShape2.closePath();
  boat.add(mesh(new THREE.ExtrudeGeometry(sailShape2, { depth: 0.025, bevelEnabled: false }),
    std("#D8CDB2", { roughness: 0.95 })));
  // Stand: A-frame legs, feet, crossbar.
  for (const side of [-1, 1]) {
    const legF = box(0.1, 1.15, 0.1, wood);
    put(g, legF, side * 1.25, 0.55, 0.28, 0.3, 0, 0);
    const legB = box(0.1, 1.3, 0.1, wood);
    put(g, legB, side * 1.25, 0.6, -0.42, -0.38, 0, 0);
    put(g, box(0.14, 0.09, 1.15, wood), side * 1.25, 0.045, -0.05);
  }
  put(g, box(2.6, 0.09, 0.09, wood), 0, 0.38, 0.18);
  const update = (t: number) => {
    const p = frac(t * 0.14);
    const pos = routeCurve.getPoint(p);
    shimmer.position.copy(pos);
    halo.position.copy(pos);
    const pulse = 0.85 + 0.3 * Math.sin(t * 5.2);
    shimmer.scale.setScalar(pulse);
    halo.scale.setScalar(1 + 0.35 * Math.sin(t * 5.2 + 1));
    needle.rotation.z = 0.35 * Math.sin(t * 0.7);
    boat.position.y = -1.58 + 0.03 * Math.sin(t * 1.8);
    boat.rotation.z = 0.04 * Math.sin(t * 1.8 + 0.8);
  };
  update(1.2);
  return asset(g, 3.85, 5.35, 1.3, update);
};

// ---------------------------------------------------------------------------
// VFX. Origin: floor at the base of the effect. All particle motion is a
// closed-form function of t with per-particle phase offsets fixed at build.
// ---------------------------------------------------------------------------
export const makeApi = (s = 1): Asset3D => {
  const g = new THREE.Group();
  // Charred logs and glowing coals at the base.
  const logMat = std("#2E1A10", { roughness: 1 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const log = cyl(0.07 * s, 0.09 * s, 0.95 * s, logMat, 9);
    log.position.set(Math.cos(a) * 0.22 * s, 0.1 * s, Math.sin(a) * 0.22 * s);
    log.rotation.set(Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15);
    g.add(log);
  }
  const coalMat = new THREE.MeshBasicMaterial({ color: "#7A2A10" });
  const r = rng(41);
  for (let i = 0; i < 9; i++) {
    const coal = mesh(new THREE.IcosahedronGeometry((0.07 + r() * 0.06) * s, 0), coalMat, false);
    coal.receiveShadow = false;
    coal.position.set((r() - 0.5) * 0.7 * s, 0.06 * s, (r() - 0.5) * 0.7 * s);
    g.add(coal);
  }
  // Layered tongues: outer red ring, orange mid, gold inner, pale core.
  const tongues: Tongue[] = [];
  const layout: [number, number, number, number][] = [
    [0, 0, 1.55, 1], [-0.34, 0.08, 1.12, 0], [0.34, 0.05, 1.2, 0],
    [-0.16, -0.2, 1.0, 1], [0.18, -0.18, 1.05, 1], [0, 0.26, 0.95, 0],
    [-0.14, 0.14, 0.92, 2], [0.15, 0.12, 0.98, 2], [0, 0.02, 0.78, 3],
    [0.03, 0.1, 0.52, 4],
  ];
  layout.forEach(([dx, dz, h, ci], i) => {
    const tg = makeTongue(ci, (0.42 - ci * 0.045) * s, h * s, i * 1.71);
    tg.m.position.set(dx * s, 0.05 * s, dz * s);
    tg.tilt = -dx * 0.5;
    g.add(tg.m);
    tongues.push(tg);
  });
  // Ember particles: small tetrahedra rising and swirling.
  const embers: { m: THREE.Mesh; mat: THREE.MeshBasicMaterial; ph: number; rad: number; speed: number }[] = [];
  for (let i = 0; i < 26; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: i % 3 ? "#FFC840" : "#FF7A28", transparent: true });
    const m = mesh(new THREE.TetrahedronGeometry(0.028 * s), mat, false);
    m.receiveShadow = false;
    g.add(m);
    embers.push({ m, mat, ph: r(), rad: (0.12 + r() * 0.4) * s, speed: 0.32 + r() * 0.3 });
  }
  const glowMat = new THREE.MeshBasicMaterial({
    color: "#F09028", transparent: true, opacity: 0.14, depthWrite: false,
  });
  const glow = mesh(new THREE.SphereGeometry(0.95 * s, 20, 14), glowMat, false);
  glow.receiveShadow = false;
  glow.scale.y = 1.25;
  put(g, glow, 0, 0.75 * s, 0);
  const update = (t: number) => {
    poseTongues(tongues, t);
    glowMat.opacity = 0.12 + 0.035 * Math.sin(t * 7.3);
    for (const e of embers) {
      const p = frac(t * e.speed + e.ph);
      const a = e.ph * 40 + t * 1.7 + p * 4.5;
      e.m.position.set(Math.cos(a) * e.rad * (1 - p * 0.5), (0.35 + p * 1.9) * s, Math.sin(a) * e.rad * (1 - p * 0.5));
      e.m.rotation.set(t * 3 + e.ph * 9, t * 4.2, 0);
      e.mat.opacity = (1 - p) * clamp01(p * 8);
      const sc = 1 - p * 0.55;
      e.m.scale.setScalar(sc);
    }
  };
  update(0.8);
  return asset(g, 1.9 * s, 2.35 * s, 1.9 * s, update);
};

export const makeAsap = (s = 1, dark = true): Asset3D => {
  const g = new THREE.Group();
  // Readable column: layered transparent icosahedron puffs that rise,
  // expand, drift and fade. Two tones so the column reads on light and
  // dark backgrounds alike (batch 6/7 smoke was invisible).
  const puffs: { m: THREE.Mesh; mat: THREE.MeshStandardMaterial; off: number; spin: number }[] = [];
  const N = 22;
  for (let i = 0; i < N; i++) {
    const tone = dark ? (i % 3 === 0 ? "#6E6E78" : "#4A4A54") : (i % 3 === 0 ? "#D8D8DE" : "#B9B9C2");
    const mat = std(tone, { transparent: true, opacity: 0.5, roughness: 1, depthWrite: false, flatShading: true });
    const m = mesh(new THREE.IcosahedronGeometry(0.34 * s, 1), mat, false);
    m.receiveShadow = false;
    g.add(m);
    puffs.push({ m, mat, off: i / N, spin: (i % 5 - 2) * 0.35 });
  }
  // Dense dark core near the base so the source of the column is obvious.
  const coreMat = std(dark ? "#33333C" : "#9A9AA4", {
    transparent: true, opacity: 0.55, roughness: 1, depthWrite: false, flatShading: true,
  });
  const core = mesh(new THREE.IcosahedronGeometry(0.42 * s, 1), coreMat, false);
  core.receiveShadow = false;
  core.scale.y = 1.5;
  put(g, core, 0, 0.55 * s, 0);
  const update = (t: number) => {
    for (const p of puffs) {
      const q = frac(t * 0.13 + p.off);
      const sway = Math.sin(q * 6.5 + p.off * 20) * 0.16 * s;
      p.m.position.set(
        (sway + q * q * 0.85 * s),
        (0.35 + q * 3.4) * s,
        Math.cos(q * 5.2 + p.off * 14) * 0.13 * s,
      );
      const sc = (0.55 + q * 2.1) * (1 + 0.08 * Math.sin(t * 2 + p.off * 30));
      p.m.scale.set(sc, sc * 0.82, sc);
      p.m.rotation.set(p.off * 7 + t * p.spin * 0.3, p.off * 11 + t * p.spin * 0.22, 0);
      p.mat.opacity = 0.62 * clamp01(q * 7) * (1 - q * q);
    }
    coreMat.opacity = 0.5 + 0.08 * Math.sin(t * 3.7);
    core.scale.set(1 + 0.06 * Math.sin(t * 2.9), 1.5 + 0.1 * Math.sin(t * 2.3), 1);
  };
  update(1.4);
  return asset(g, 2.6 * s, 4.1 * s, 2.0 * s, update);
};

export const makeLedakanMesiu = (s = 1): Asset3D => {
  const g = new THREE.Group();
  const r = rng(1894);
  // Scorch disc and rubble ring on the ground.
  const scorch = cyl(1.05 * s, 1.2 * s, 0.05 * s, std("#241A14", { roughness: 1 }), 24);
  put(g, scorch, 0, 0.025 * s, 0);
  for (let i = 0; i < 16; i++) {
    const a = r() * Math.PI * 2, rad = (0.8 + r() * 0.9) * s;
    const rubble = box((0.16 + r() * 0.2) * s, 0.1 * s, 0.14 * s, brickMat(0.8, 0.4));
    rubble.position.set(Math.cos(a) * rad, 0.06 * s, Math.sin(a) * rad);
    rubble.rotation.set(r() * 0.6, r() * 3, r() * 0.6);
    g.add(rubble);
  }
  // Fireball: layered spheres plus tongues, pulsing on a 3 s loop.
  const ballMats = FLAME_COLS.slice(0, 4).map((c) => new THREE.MeshBasicMaterial({
    color: c, transparent: true, opacity: 0.95, depthWrite: false,
  }));
  const balls = ballMats.map((mat, i) => {
    const m = mesh(new THREE.IcosahedronGeometry((0.95 - i * 0.19) * s, 2), mat, false);
    m.receiveShadow = false;
    m.position.y = 1.05 * s;
    g.add(m);
    return m;
  });
  const tongues: Tongue[] = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const tg = makeTongue(i % 3, 0.4 * s, (1.3 + (i % 3) * 0.35) * s, i * 1.37);
    tg.m.position.set(Math.cos(a) * 0.45 * s, 0.25 * s, Math.sin(a) * 0.45 * s);
    tg.tilt = -Math.cos(a) * 0.55;
    g.add(tg.m);
    tongues.push(tg);
  }
  // Smoke cap above the fireball.
  const smoke = makeAsap(0.85 * s, true);
  smoke.g.position.y = 1.15 * s;
  g.add(smoke.g);
  // Brick debris on deterministic ballistic arcs, 3 s loop.
  const debris: {
    m: THREE.Mesh; v: THREE.Vector3; spin: THREE.Vector3; delay: number;
  }[] = [];
  for (let i = 0; i < 30; i++) {
    const m = box((0.1 + r() * 0.16) * s, 0.07 * s, 0.09 * s,
      i % 4 === 0 ? std("#3A2A20", { roughness: 1 }) : brickMat(0.7, 0.35));
    g.add(m);
    const a = r() * Math.PI * 2;
    const speed = (1.1 + r() * 1.7) * s;
    debris.push({
      m,
      v: new THREE.Vector3(Math.cos(a) * speed, (3.1 + r() * 2.3) * s, Math.sin(a) * speed),
      spin: new THREE.Vector3(r() * 7, r() * 7, r() * 7),
      delay: r() * 0.25,
    });
  }
  // Shock ring expanding at ground level.
  const ringMat = new THREE.MeshBasicMaterial({
    color: "#E8D8B0", transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide,
  });
  const ring = mesh(new THREE.TorusGeometry(1, 0.05, 8, 48), ringMat, false);
  ring.receiveShadow = false;
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.16 * s;
  g.add(ring);
  const PERIOD = 3;
  const update = (t: number) => {
    const tau = frac(t / PERIOD) * PERIOD;
    const burst = clamp01(tau / 0.35) * (1 - clamp01((tau - 1.5) / 1.4) * 0.55);
    balls.forEach((b, i) => {
      const sc = (0.35 + burst * (1.05 - i * 0.1)) * (1 + 0.05 * Math.sin(t * 11 + i * 2));
      b.scale.set(sc, sc * (1.08 - i * 0.04), sc);
      b.rotation.y = t * (0.5 + i * 0.22);
      ballMats[i].opacity = 0.95 * (1 - clamp01((tau - 1.7) / 1.2) * 0.75);
    });
    poseTongues(tongues, t, 0.35 + burst);
    smoke.update(t + 0.9);
    for (const d of debris) {
      const lt = Math.max(0, tau - d.delay);
      const y = 0.35 * s + d.v.y * lt - 2.6 * s * lt * lt;
      d.m.position.set(d.v.x * lt, Math.max(0.07 * s, y), d.v.z * lt);
      d.m.rotation.set(d.spin.x * lt, d.spin.y * lt, d.spin.z * lt);
      d.m.visible = tau > d.delay;
    }
    const rp = clamp01(tau / 1.15);
    ring.scale.setScalar((0.4 + rp * 2.5) * s);
    ringMat.opacity = 0.42 * (1 - rp);
  };
  update(0.55);
  return asset(g, 4.6 * s, 4.9 * s, 4.6 * s, update);
};

export const makeAbuDebu = (s = 1): Asset3D => {
  const g = new THREE.Group();
  const r = rng(77);
  // Ash mound and charred beam stubs so the drift has a source.
  const mound = sph(0.85 * s, std("#8E8A84", { roughness: 1 }), 20, 12);
  mound.scale.y = 0.34;
  put(g, mound, 0, 0.02 * s, 0);
  const mound2 = sph(0.5 * s, std("#7A766F", { roughness: 1 }), 16, 10);
  mound2.scale.y = 0.4;
  put(g, mound2, 0.55 * s, 0.02 * s, 0.3 * s);
  for (let i = 0; i < 4; i++) {
    const beam = box(0.13 * s, (0.7 + r() * 0.7) * s, 0.13 * s, std("#2A1C12", { roughness: 1 }));
    beam.position.set((r() - 0.5) * 1.1 * s, 0.35 * s, (r() - 0.5) * 0.9 * s);
    beam.rotation.set((r() - 0.5) * 0.7, r() * 3, (r() - 0.5) * 0.7);
    g.add(beam);
  }
  // Drifting ash flakes: small flat boxes tumbling in a volume.
  const flakes: {
    m: THREE.Mesh; mat: THREE.MeshStandardMaterial; base: THREE.Vector3;
    ph: number; fall: number; spin: number;
  }[] = [];
  for (let i = 0; i < 90; i++) {
    const tone = ["#CFCBC4", "#A8A49C", "#8E8A84", "#DCD8D0"][i % 4];
    const mat = std(tone, { transparent: true, roughness: 1, side: THREE.DoubleSide });
    const m = mesh(new THREE.BoxGeometry(0.055 * s, 0.008 * s, 0.04 * s), mat, false);
    m.receiveShadow = false;
    g.add(m);
    flakes.push({
      m, mat,
      base: new THREE.Vector3((r() - 0.5) * 3.2 * s, r() * 3.0 * s, (r() - 0.5) * 2.2 * s),
      ph: r() * 6.28, fall: 0.1 + r() * 0.16, spin: 1 + r() * 3,
    });
  }
  const update = (t: number) => {
    for (const f of flakes) {
      const y = 3.1 * s - frac(f.base.y / (3.1 * s) + t * f.fall) * 3.1 * s;
      f.m.position.set(
        f.base.x + Math.sin(t * 0.7 + f.ph) * 0.34 * s + t * 0.0,
        y,
        f.base.z + Math.cos(t * 0.55 + f.ph * 1.7) * 0.26 * s,
      );
      f.m.rotation.set(t * f.spin + f.ph, f.ph * 3, t * f.spin * 0.7);
      f.mat.opacity = 0.55 + 0.4 * Math.sin(t * 1.9 + f.ph * 4);
    }
  };
  update(1.1);
  return asset(g, 3.8 * s, 3.3 * s, 2.8 * s, update);
};

export const makeKilauRute = (s = 1): Asset3D => {
  const g = new THREE.Group();
  // Gold route arc between two map pins, travelling shimmer and sparkles.
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.7 * s, 0.35 * s, 0),
    new THREE.Vector3(-0.85 * s, 1.5 * s, 0.18 * s),
    new THREE.Vector3(0, 1.95 * s, 0),
    new THREE.Vector3(0.85 * s, 1.5 * s, -0.18 * s),
    new THREE.Vector3(1.7 * s, 0.35 * s, 0),
  ]);
  const tubeMesh = mesh(new THREE.TubeGeometry(curve, 90, 0.035 * s, 8, false),
    new THREE.MeshBasicMaterial({ color: "#C9A227" }), false);
  tubeMesh.receiveShadow = false;
  g.add(tubeMesh);
  // Dashed underlay: small gold beads along the arc.
  for (let i = 0; i <= 20; i++) {
    const p = curve.getPoint(i / 20);
    const bead = sph(0.045 * s, goldMat(), 10, 8);
    bead.position.copy(p);
    bead.position.y -= 0.09 * s;
    g.add(bead);
  }
  for (const sx of [-1, 1]) {
    put(g, cyl(0.34 * s, 0.42 * s, 0.16 * s, std("#5A7A3A", { roughness: 0.95 }), 18), sx * 1.7 * s, 0.08 * s, 0);
    put(g, sph(0.11 * s, goldMat(), 14, 10), sx * 1.7 * s, 0.42 * s, 0);
    put(g, cone(0.07 * s, 0.24 * s, goldMat(), 10), sx * 1.7 * s, 0.24 * s, 0, Math.PI, 0, 0);
  }
  const shimmerMat = new THREE.MeshBasicMaterial({
    color: "#FFF0B0", transparent: true, opacity: 0.95, depthWrite: false,
  });
  const shimmer = mesh(new THREE.SphereGeometry(0.11 * s, 18, 12), shimmerMat, false);
  shimmer.receiveShadow = false;
  g.add(shimmer);
  const haloMat = new THREE.MeshBasicMaterial({
    color: "#E8C85A", transparent: true, opacity: 0.32, depthWrite: false,
  });
  const halo = mesh(new THREE.SphereGeometry(0.24 * s, 18, 12), haloMat, false);
  halo.receiveShadow = false;
  g.add(halo);
  const sparkles: { m: THREE.Mesh; mat: THREE.MeshBasicMaterial; at: number; ph: number }[] = [];
  for (let i = 0; i < 16; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: "#FFE8A0", transparent: true, depthWrite: false });
    const m = mesh(new THREE.OctahedronGeometry(0.055 * s), mat, false);
    m.receiveShadow = false;
    m.scale.y = 1.9;
    g.add(m);
    sparkles.push({ m, mat, at: (i + 0.5) / 16, ph: i * 1.93 });
  }
  const update = (t: number) => {
    const p = frac(t * 0.2);
    const pos = curve.getPoint(p);
    shimmer.position.copy(pos);
    halo.position.copy(pos);
    shimmer.scale.setScalar(0.9 + 0.35 * Math.sin(t * 6));
    halo.scale.setScalar(1 + 0.4 * Math.sin(t * 6 + 1.1));
    for (const sp of sparkles) {
      const base = curve.getPoint(sp.at);
      const near = Math.max(0, 1 - Math.abs(sp.at - p) * 6);
      sp.m.position.set(base.x, base.y + 0.14 * s + 0.05 * s * Math.sin(t * 3 + sp.ph), base.z);
      sp.m.rotation.y = t * 2.4 + sp.ph;
      const sc = 0.45 + near * 1.15 + 0.18 * Math.sin(t * 5 + sp.ph);
      sp.m.scale.set(sc, sc * 1.9, sc);
      sp.mat.opacity = 0.25 + near * 0.75;
    }
  };
  update(1.3);
  return asset(g, 4.0 * s, 2.5 * s, 1.2 * s, update);
};

// ---------------------------------------------------------------------------
// ENV3D combined sets (follow-up Phase 3B/3C). These compose the builders
// above into portrait layered sets, so they live after the VFX section.
// Origin: floor centre, open toward +z (camera side). Every set has a
// foreground, a midground and a background layer and at least three
// purposeful environment movements driven from update(t).
// ---------------------------------------------------------------------------

/** ENV3D: burning puri corridor (S05, the one MISSING environment in the
 *  Phase 2 audit). Narrow brick and timber corridor running in depth:
 *  foreground charred posts and a fallen beam frame the shot, midground
 *  fire on both sides at three depths, background the warm doorway of
 *  the perpustakaan with a lontar stack inside it. Fire, smoke and ash
 *  reuse makeApi, makeAsap and makeAbuDebu. */
export const makeKoridorPuriTerbakar = (): Asset3D => {
  const g = new THREE.Group();
  const r = rng(1894);
  const charMat = std("#2E1C12", { roughness: 1 });
  const charDark = std("#1E120C", { roughness: 1 });
  const stoneTones = ["#7A6E5E", "#847662", "#6E6252", "#5E544A"];
  const updates: ((t: number) => void)[] = [];
  // Stone slab floor, individual slabs so the lower frame is never flat.
  for (let iz = 0; iz < 7; iz++) {
    for (let ix = 0; ix < 4; ix++) {
      const slab = box(1.18, 0.1, 0.92, std(stoneTones[Math.floor(r() * 4)], { roughness: 1 }));
      slab.position.set(-1.82 + ix * 1.21 + (iz % 2) * 0.18 - 0.09, -0.05, 2.45 - iz * 0.94);
      slab.rotation.y = (r() - 0.5) * 0.03;
      g.add(slab);
    }
  }
  // Ash patches and scorch stains on the slabs.
  for (let i = 0; i < 9; i++) {
    const ash = sph(0.34 + r() * 0.3, std(i % 2 ? "#8E8A84" : "#3A2E26", { roughness: 1 }), 14, 10);
    ash.scale.y = 0.1;
    ash.position.set((r() - 0.5) * 3.6, 0.015, 2.2 - r() * 5.2);
    g.add(ash);
  }
  // Side walls: brick lower course, timber panel upper, dark window
  // slits glowing with fire from the rooms behind them.
  const slitMats: THREE.MeshBasicMaterial[] = [];
  for (const side of [-1, 1]) {
    put(g, box(0.34, 1.5, 6.4, brickMat(5, 1.6)), side * 2.5, 0.75, -0.35);
    put(g, box(0.3, 1.9, 6.4, woodMat(true, 5, 1.6)), side * 2.52, 2.45, -0.35);
    put(g, box(0.44, 0.18, 6.5, brickMat(5, 0.4)), side * 2.5, 1.58, -0.35);
    put(g, box(0.44, 0.16, 6.5, charMat), side * 2.5, 3.46, -0.35);
    for (let i = 0; i < 3; i++) {
      const slitMat = new THREE.MeshBasicMaterial({ color: "#F09028" });
      slitMats.push(slitMat);
      const slit = box(0.06, 0.85, 0.42, slitMat);
      slit.castShadow = false;
      put(g, slit, side * 2.34, 2.5, 1.55 - i * 1.9);
      for (let b = 0; b < 3; b++) {
        put(g, box(0.05, 0.85, 0.05, charDark), side * 2.3, 2.5, 1.41 - i * 1.9 + b * 0.14);
      }
    }
    // Timber posts marching in depth, the foreground pair tallest so
    // the portrait frame is edged by architecture, not empty air.
    const postZ = [2.35, 0.85, -0.65, -2.05];
    postZ.forEach((z, i) => {
      const h = 4.15 - i * 0.18;
      put(g, box(0.3, h, 0.3, i === 0 ? charMat : woodMat(true)), side * 2.08, h / 2, z);
      put(g, box(0.46, 0.2, 0.46, std("#8A7A66", { roughness: 1 })), side * 2.08, 0.1, z);
      put(g, box(0.42, 0.16, 0.42, charMat), side * 2.08, h - 0.05, z);
    });
    // Longitudinal beam on the posts, plus a tilted remnant of the
    // ijuk roof still clinging to each side.
    put(g, box(0.2, 0.22, 5.2, charMat), side * 2.08, 3.98, 0.05);
    const roofRemnant = box(1.35, 0.12, 4.6, ijukMat(3, 4));
    put(g, roofRemnant, side * 2.35, 4.42, -0.5, 0, 0, side * 0.42);
  }
  // Cross beams overhead: two intact, one snapped and hanging by one
  // end, so the top of the portrait frame carries burnt structure.
  put(g, box(4.5, 0.2, 0.24, charMat), 0, 4.12, 1.55);
  put(g, box(4.5, 0.2, 0.24, woodMat(true)), 0, 4.12, -1.35);
  const snapped = box(2.6, 0.18, 0.22, charDark);
  put(g, snapped, -1.15, 3.72, 0.1, 0, 0.08, 0.34);
  const hangingPlank = box(0.3, 1.15, 0.07, charMat);
  g.add(hangingPlank);
  // Back wall with the perpustakaan doorway: warm glow, lontar stack
  // silhouette and a hanging lamp inside, the goal of the run.
  put(g, box(1.85, 3.7, 0.3, brickMat(2, 3.4)), -1.72, 1.85, -2.95);
  put(g, box(1.85, 3.7, 0.3, brickMat(2, 3.4)), 1.72, 1.85, -2.95);
  put(g, box(1.7, 1.15, 0.3, brickMat(1.8, 1.2)), 0, 3.14, -2.95);
  put(g, box(1.62, 0.16, 0.4, woodMat(true)), 0, 2.62, -2.92);
  const glowMat = new THREE.MeshBasicMaterial({ color: "#E8B968" });
  const doorwayGlow = box(1.5, 2.56, 0.06, glowMat);
  doorwayGlow.castShadow = false;
  put(g, doorwayGlow, 0, 1.28, -3.18);
  const stack = makeLontarStack();
  stack.g.scale.setScalar(0.78);
  stack.g.position.set(-0.34, 0, -3.02);
  g.add(stack.g);
  const doorLamp = makeLampuMinyak(1.25);
  doorLamp.g.position.set(0.46, 0.02, -3.0);
  g.add(doorLamp.g);
  updates.push(doorLamp.update);
  // Foreground fallen beam and brick rubble at the bottom corners.
  const fallen = box(2.7, 0.24, 0.3, charDark);
  put(g, fallen, -1.25, 0.16, 2.5, 0, 0.5, 0.05);
  const fallen2 = box(1.7, 0.2, 0.26, charMat);
  put(g, fallen2, 1.55, 0.12, 2.65, 0, -0.38, -0.04);
  for (let i = 0; i < 26; i++) {
    const rubble = box(0.16 + r() * 0.2, 0.1 + r() * 0.08, 0.14 + r() * 0.12,
      i % 4 === 0 ? charMat : brickMat(0.8, 0.4));
    const edge = r() > 0.5 ? 1 : -1;
    rubble.position.set(edge * (1.15 + r() * 1.1), 0.07, 2.5 - r() * 5.4);
    rubble.rotation.set(r() * 0.5, r() * 3, r() * 0.5);
    g.add(rubble);
  }
  // Fire on both sides at three depths, biggest in the foreground.
  const fireSpots: [number, number, number][] = [
    [-1.78, 1.75, 0.92], [1.82, 1.35, 0.85],
    [-1.86, 0.05, 0.74], [1.88, -0.35, 0.8],
    [-1.8, -1.7, 0.58], [1.8, -2.05, 0.52],
  ];
  fireSpots.forEach(([x, z, s], i) => {
    const api = makeApi(s);
    api.g.position.set(x, 0, z);
    g.add(api.g);
    updates.push((t) => api.update(t + i * 0.83));
  });
  // Smoke columns rising past the broken roof at the back, plus ash
  // drifting through the whole corridor volume.
  const smokeL = makeAsap(0.72, true);
  smokeL.g.position.set(-1.45, 1.1, -2.3);
  g.add(smokeL.g);
  updates.push((t) => smokeL.update(t + 0.6));
  const smokeR = makeAsap(0.6, true);
  smokeR.g.position.set(1.55, 1.2, -1.15);
  g.add(smokeR.g);
  updates.push((t) => smokeR.update(t + 2.1));
  const abu = makeAbuDebu(0.95);
  abu.g.position.set(0, 0.1, -0.2);
  g.add(abu.g);
  updates.push(abu.update);
  const update = (t: number) => {
    for (const u of updates) u(t);
    // Window slits and doorway breathe with the fire behind them.
    slitMats.forEach((m, i) => {
      const k = 0.82 + 0.18 * Math.sin(t * 6.4 + i * 1.9);
      m.color.setRGB(0.94 * k, 0.56 * k, 0.16 * k);
    });
    const dk = 0.9 + 0.1 * Math.sin(t * 5.1 + 1.2);
    glowMat.color.setRGB(0.91 * dk, 0.73 * dk, 0.41 * dk);
    // Snapped plank swings slowly from its one attached end.
    hangingPlank.position.set(1.92, 3.55, 0.1);
    hangingPlank.rotation.z = 0.16 + 0.1 * Math.sin(t * 1.35);
    hangingPlank.rotation.x = 0.06 * Math.sin(t * 1.7 + 0.8);
  };
  update(1.15);
  return asset(g, 5.5, 5.1, 6.6, update);
};

/** ENV3D: Majapahit capital as one combined set (S02 vision, S10
 *  courtyard, S16 ceremony). Red brick wall and candi bentar gate in
 *  the midground, palace and balai ijuk roofs rising behind the wall,
 *  beringin and panji framing the foreground, stone road leading in. */
export const makeIbukotaMajapahit = (): Asset3D => {
  const g = new THREE.Group();
  const r = rng(1365);
  const updates: ((t: number) => void)[] = [];
  // Ground: earth court with grass verges, never one flat colour.
  put(g, box(8.2, 0.12, 6.4, std("#7A5A2A", { roughness: 1 })), 0, -0.06, 0.1);
  for (const side of [-1, 1]) {
    put(g, box(2.5, 0.1, 6.2, std("#5A6A3A", { roughness: 1 })), side * 2.85, 0.01, 0.1);
    for (let i = 0; i < 14; i++) {
      const tuft = cone(0.11 + r() * 0.08, 0.3 + r() * 0.22,
        std(greens[i % 4], { roughness: 1, flatShading: true }), 7);
      tuft.position.set(side * (1.85 + r() * 2.0), 0.16, 2.8 - r() * 5.6);
      g.add(tuft);
    }
  }
  // Stone road from the foreground to the gate split.
  for (let iz = 0; iz < 7; iz++) {
    for (let ix = 0; ix < 3; ix++) {
      const slab = box(0.56, 0.09, 0.62,
        std(["#A89880", "#96866E", "#B0A088"][Math.floor(r() * 3)], { roughness: 1 }));
      slab.position.set(-0.6 + ix * 0.6 + (iz % 2) * 0.1 - 0.05, 0.045, 2.75 - iz * 0.66);
      slab.rotation.y = (r() - 0.5) * 0.04;
      g.add(slab);
    }
  }
  // Palace roofs behind the wall, left: two ijuk tiers on a brick
  // body, gold finial. Balai roof right: three meru tiers.
  const palace = new THREE.Group();
  palace.position.set(-2.15, 0, -3.15);
  g.add(palace);
  put(palace, box(3.1, 2.0, 1.6, brickMat(3.2, 2)), 0, 1.0, 0);
  const palaceRoof1 = hipRoof(3.9, 1.15, 2.4, ijukMat(5, 2));
  put(palace, palaceRoof1, 0, 2.55, 0);
  put(palace, box(1.7, 0.4, 1.1, brickMat(1.8, 0.7)), 0, 3.2, 0);
  const palaceRoof2 = hipRoof(2.5, 1.0, 1.8, ijukMat(4, 2));
  put(palace, palaceRoof2, 0, 3.85, 0);
  put(palace, cone(0.12, 0.48, goldMat(), 8), 0, 4.55, 0);
  const balai = new THREE.Group();
  balai.position.set(2.3, 0, -3.3);
  g.add(balai);
  put(balai, box(2.5, 1.5, 1.4, brickMat(2.6, 1.6)), 0, 0.75, 0);
  const meruTiers: [number, number, number, number][] = [
    [3.3, 0.85, 2.2, 1.9], [2.5, 0.8, 1.75, 2.65], [1.7, 0.75, 1.3, 3.35],
  ];
  for (const [w, h, d, y] of meruTiers) {
    const roof = hipRoof(w, h, d, ijukMat(5, 2));
    put(balai, roof, 0, y, 0);
    put(balai, box(w * 0.5, 0.18, d * 0.5, brickMat(2, 0.5)), 0, y + h * 0.42, 0);
  }
  put(balai, cone(0.11, 0.44, goldMat(), 8), 0, 3.95, 0);
  // High red brick wall across the back, stepped coping, small
  // shrine niches; the gate stands in front of its centre.
  put(g, box(8.0, 2.15, 0.42, brickMat(7, 2.2)), 0, 1.08, -2.35);
  put(g, box(8.15, 0.18, 0.56, brickMat(7, 0.4)), 0, 2.24, -2.35);
  put(g, box(8.15, 0.3, 0.56, brickMat(7, 0.6)), 0, 0.15, -2.35);
  for (const nx of [-3.35, -2.35, 2.35, 3.35]) {
    put(g, box(0.44, 0.72, 0.2, brickMat(0.9, 1.4)), nx, 1.32, -2.1);
    const nicheRoof = cone(0.4, 0.36, ijukMat(2, 1), 4);
    put(g, nicheRoof, nx, 1.86, -2.1, 0, Math.PI / 4, 0);
    put(g, sph(0.07, goldMat(), 10, 8), nx, 2.1, -2.1);
    const lamp = makeLampuMinyak(0.85);
    lamp.g.position.set(nx, 0.92, -2.02);
    g.add(lamp.g);
    updates.push(lamp.update);
  }
  const gerbang = makeGerbangCandiBentar();
  gerbang.g.scale.setScalar(0.8);
  gerbang.g.position.set(0, 0, -1.55);
  g.add(gerbang.g);
  // Beringin foreground left, smaller one behind the wall right so
  // the canopy layer repeats in depth.
  const beringin = makeBeringin(9);
  beringin.g.scale.setScalar(0.62);
  beringin.g.position.set(-2.85, 0, 1.15);
  g.add(beringin.g);
  updates.push(beringin.update);
  const beringinFar = makeBeringin(21);
  beringinFar.g.scale.setScalar(0.52);
  beringinFar.g.position.set(3.35, 0, -2.9);
  g.add(beringinFar.g);
  updates.push((t) => beringinFar.update(t + 1.7));
  // Panji pair flanking the road, one near right, one mid left.
  const panjiR = makePanji(3.3);
  panjiR.g.position.set(2.35, 0, 1.95);
  g.add(panjiR.g);
  updates.push(panjiR.update);
  const panjiL = makePanji(2.9);
  panjiL.g.position.set(-1.95, 0, -0.35);
  g.add(panjiL.g);
  updates.push((t) => panjiL.update(t + 1.3));
  // Incense shrine beside the road with a thin smoke column.
  put(g, box(0.62, 0.55, 0.62, brickMat(1.1, 1)), 1.55, 0.28, 0.55);
  put(g, box(0.74, 0.1, 0.74, std("#9A8A72", { roughness: 1 })), 1.55, 0.6, 0.55);
  const dupa = makeLampuMinyak(1.0);
  dupa.g.position.set(1.55, 0.65, 0.55);
  g.add(dupa.g);
  updates.push(dupa.update);
  const asapDupa = makeAsap(0.34, false);
  asapDupa.g.position.set(1.55, 1.15, 0.55);
  g.add(asapDupa.g);
  updates.push((t) => asapDupa.update(t + 0.9));
  // Low shrubs and stone markers along the road edges.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const shrub = mesh(new THREE.IcosahedronGeometry(0.3 + r() * 0.14, 1),
        std(greens[(i + (side > 0 ? 1 : 0)) % 4], { roughness: 1, flatShading: true }));
      shrub.scale.y = 0.72;
      shrub.position.set(side * (1.35 + r() * 0.3), 0.24, 2.2 - i * 1.25);
      g.add(shrub);
      put(g, box(0.2, 0.42, 0.2, brickMat(0.6, 0.9)), side * 1.12, 0.21, 2.55 - i * 1.25);
      put(g, sph(0.07, goldMat(), 10, 8), side * 1.12, 0.48, 2.55 - i * 1.25);
    }
  }
  const update = (t: number) => { for (const u of updates) u(t); };
  update(1.15);
  return asset(g, 8.3, 5.2, 6.6, update);
};

/** ENV3D: map room as one combined set (S15 and S18). Walls, plank
 *  floor and ceiling beams around the existing relief map panel,
 *  two hanging lamps swaying over it, scroll rack and a side desk
 *  with a lontar stack filling the foreground corners. */
export const makeRuangPeta = (): Asset3D => {
  const g = new THREE.Group();
  const r = rng(1970);
  const updates: ((t: number) => void)[] = [];
  // Plank floor with a deep red rug leading to the panel.
  put(g, box(7.6, 0.12, 5.2, woodMat(false, 4, 3)), 0, -0.06, 0.25);
  put(g, box(2.5, 0.035, 3.6, velvetMat()), 0, 0.02, 0.65);
  put(g, box(2.66, 0.02, 3.76, goldMat()), 0, 0.008, 0.65);
  // Back wall: warm plaster over a dark wood wainscot, side walls
  // returning toward the camera so the room has depth.
  put(g, box(7.6, 4.9, 0.24, std("#D8C4A0", { roughness: 1 })), 0, 2.45, -2.05);
  put(g, box(7.6, 1.15, 0.3, woodMat(true, 6, 1)), 0, 0.58, -2.02);
  put(g, box(7.6, 0.12, 0.36, goldMat()), 0, 1.2, -2.0);
  for (const side of [-1, 1]) {
    put(g, box(0.24, 4.9, 4.6, std("#C8B28E", { roughness: 1 })), side * 3.7, 2.45, 0.15);
    put(g, box(0.3, 1.15, 4.6, woodMat(true, 4, 1)), side * 3.68, 0.58, 0.15);
    // Framed chart plates on the back wall flanking the panel.
    const chartMats = [woodMat(true), woodMat(true), woodMat(true), woodMat(true),
      std("#FFFFFF", { map: plateTex(side < 0 ? "1365" : "1740", "#E8C85A", "#1E3E56"), roughness: 0.8 }),
      woodMat(true)];
    put(g, box(0.95, 0.62, 0.07, chartMats), side * 2.95, 3.35, -1.9);
    put(g, box(1.05, 0.07, 0.05, goldMat()), side * 2.95, 3.7, -1.88);
    put(g, box(1.05, 0.07, 0.05, goldMat()), side * 2.95, 3.0, -1.88);
    // Small window with warm light on each side wall.
    const winGlow = box(0.06, 1.25, 0.95, new THREE.MeshBasicMaterial({ color: "#FFE0A8" }));
    winGlow.castShadow = false;
    put(g, winGlow, side * 3.56, 3.0, -0.9);
    for (let b = 0; b < 3; b++) {
      put(g, box(0.05, 1.25, 0.05, woodMat(true)), side * 3.54, 3.0, -1.18 + b * 0.28);
    }
    put(g, box(0.08, 0.09, 1.1, woodMat(true)), side * 3.55, 3.68, -0.9);
    put(g, box(0.08, 0.09, 1.1, woodMat(true)), side * 3.55, 2.32, -0.9);
  }
  // Ceiling beams.
  for (let i = 0; i < 4; i++) {
    put(g, box(7.6, 0.18, 0.22, woodMat(true)), 0, 4.82, -1.7 + i * 1.25);
  }
  put(g, box(0.22, 0.18, 5.0, woodMat(true)), 0, 4.98, 0.2);
  // The existing relief map panel, centre stage.
  const panel = makePanelPetaNusantara();
  panel.g.scale.setScalar(0.84);
  panel.g.position.set(0, 0, -0.85);
  g.add(panel.g);
  updates.push(panel.update);
  // Two hanging lamps over the panel corners: cord, brass shade,
  // warm bulb and glow, swaying gently from the ceiling beam.
  const lampGlows: THREE.MeshBasicMaterial[] = [];
  for (const side of [-1, 1]) {
    const lampG = new THREE.Group();
    lampG.position.set(side * 1.85, 4.78, 0.55);
    g.add(lampG);
    put(lampG, cyl(0.016, 0.016, 1.05, std("#2A2118", { roughness: 0.9 }), 7), 0, -0.52, 0);
    const shadeProfile = [[0.05, 0], [0.1, -0.06], [0.3, -0.3], [0.38, -0.42]]
      .map(([x, y]) => new THREE.Vector2(x, y));
    const shade = mesh(new THREE.LatheGeometry(shadeProfile, 22),
      std("#A87E34", { roughness: 0.42, metalness: 0.68, side: THREE.DoubleSide }));
    shade.position.y = -1.02;
    lampG.add(shade);
    const bulb = sph(0.09, new THREE.MeshBasicMaterial({ color: "#FFE8B0" }), 14, 10);
    bulb.castShadow = false;
    put(lampG, bulb, 0, -1.48, 0);
    const glowMat = new THREE.MeshBasicMaterial({
      color: "#FFC870", transparent: true, opacity: 0.15, depthWrite: false,
    });
    lampGlows.push(glowMat);
    const glow = mesh(new THREE.SphereGeometry(0.42, 18, 12), glowMat, false);
    glow.receiveShadow = false;
    put(lampG, glow, 0, -1.48, 0);
    updates.push((t) => {
      lampG.rotation.z = 0.045 * Math.sin(t * 0.9 + (side > 0 ? 1.6 : 0));
      lampG.rotation.x = 0.03 * Math.sin(t * 0.74 + (side > 0 ? 0.5 : 2.2));
    });
  }
  // Scroll rack foreground left: frame plus rolled maps with caps.
  const rack = new THREE.Group();
  rack.position.set(-2.75, 0, 1.15);
  rack.rotation.y = 0.32;
  g.add(rack);
  for (const sx of [-1, 1]) {
    put(rack, box(0.09, 1.5, 0.09, woodMat(true)), sx * 0.55, 0.75, 0);
    put(rack, box(0.14, 0.08, 0.62, woodMat(true)), sx * 0.55, 0.04, 0);
  }
  for (const sy of [0.35, 0.85, 1.35]) {
    put(rack, box(1.2, 0.07, 0.5, woodMat(true)), 0, sy, 0);
  }
  const scrollTones = ["#E8D8A8", "#DCC794", "#EFE0B4", "#D2BE84"];
  for (let i = 0; i < 9; i++) {
    const shelf = Math.floor(i / 3);
    const scroll = cyl(0.075, 0.075, 1.0, std(scrollTones[i % 4], { roughness: 0.95 }), 12);
    put(rack, scroll, -0.36 + (i % 3) * 0.36, 0.47 + shelf * 0.5, (r() - 0.5) * 0.14, 0, 0, Math.PI / 2);
    for (const sx of [-1, 1]) {
      put(rack, cyl(0.085, 0.085, 0.06, woodMat(true), 12),
        -0.36 + (i % 3) * 0.36 + sx * 0.52, 0.47 + shelf * 0.5, 0, 0, 0, Math.PI / 2);
    }
    put(rack, mesh(new THREE.TorusGeometry(0.08, 0.016, 6, 16), std("#8A1F1F", { roughness: 0.9 })),
      -0.36 + (i % 3) * 0.36, 0.47 + shelf * 0.5, 0, 0, Math.PI / 2, 0);
  }
  // Side desk foreground right with lontar stack and oil lamp.
  const desk = makeMejaTulis();
  desk.g.scale.setScalar(0.95);
  desk.g.position.set(2.7, 0, 1.25);
  desk.g.rotation.y = -0.3;
  g.add(desk.g);
  const deskLamp = makeLampuMinyak(1.35);
  deskLamp.g.position.set(2.15, 0.02, 0.55);
  g.add(deskLamp.g);
  updates.push(deskLamp.update);
  // Globe-like sphere on a stand beside the panel, sea blue with a
  // gold meridian ring, turning slowly.
  const globe = new THREE.Group();
  globe.position.set(-2.35, 0, -0.75);
  g.add(globe);
  put(globe, cyl(0.3, 0.38, 0.12, woodMat(true), 16), 0, 0.06, 0);
  put(globe, cyl(0.05, 0.07, 0.75, woodMat(true), 10), 0, 0.48, 0);
  const globeBall = new THREE.Group();
  globeBall.position.y = 1.28;
  globeBall.rotation.z = 0.41;
  globe.add(globeBall);
  const ball = sph(0.42, std("#2A4A6A", { roughness: 0.75 }), 24, 18);
  globeBall.add(ball);
  for (let i = 0; i < 7; i++) {
    const patch = sph(0.13 + r() * 0.1, std(greens[i % 4], { roughness: 0.95 }), 12, 10);
    const a = r() * Math.PI * 2, b = (r() - 0.5) * 1.7;
    patch.position.set(Math.cos(a) * Math.cos(b) * 0.4, Math.sin(b) * 0.4, Math.sin(a) * Math.cos(b) * 0.4);
    patch.scale.set(1, 0.55, 1);
    globeBall.add(patch);
  }
  const meridian = mesh(new THREE.TorusGeometry(0.47, 0.02, 8, 40), goldMat());
  globeBall.add(meridian);
  updates.push((t) => { globeBall.rotation.y = t * 0.22; });
  const update = (t: number) => {
    for (const u of updates) u(t);
    lampGlows.forEach((m, i) => { m.opacity = 0.14 + 0.035 * Math.sin(t * 7.6 + i * 2.4); });
  };
  update(1.15);
  return asset(g, 7.7, 5.15, 5.4, update);
};
