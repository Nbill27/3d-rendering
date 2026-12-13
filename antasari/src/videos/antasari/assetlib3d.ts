// assetlib3d.ts - ASSET-FIRST Antasari (INFOIN AJA Short, 1080x1920).
// Real three.js geometry from code only: no Blender, no GLB, no AI images.
// Canvas textures from code for surfaces, map and text only; every form
// is a mesh. Wide text plates use 1024x384 canvas on wide planes (Tan
// Malaka lesson: portrait text on a wide plane gets squashed).
// Contract (same as Nama Indonesia assetlib3d): builders return
// { g, update, frame }, origin at floor y=0, update(t) is a pure
// deterministic function of t seconds (no accumulation, no Math.random).
// Every ENV builder has min 3 purposeful environment motions from the
// first second (CHARACTER_ANIMATION_SPEC section 5); motions are listed
// in assets/MANIFEST_3D.json per asset.
// On-screen numbers only (facts.md): 300, 46 TAHUN, 43 TAHUN,
// 10.000 GULDEN, 50 TAHUN, 1859, 1862, 1905. No invented figures.
// Characters always stand on land, dock, fort floor or boat, never on
// water: river and harbour builders keep clear land banks in front.
import * as THREE from "three";

export type Asset3D = {
  g: THREE.Group;
  update: (t: number) => void;
  frame: { w: number; h: number; d: number };
};
const asset = (g: THREE.Group, w: number, h: number, d: number, update: (t: number) => void = () => {}): Asset3D => ({ g, update, frame: { w, h, d } });
const rng = (seed: number) => { let s = (seed * 9301 + 49297) % 233280 || 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
const frac = (v: number) => v - Math.floor(v);
// Triangle wave 0..1..0, for ping-pong travel without a loop jump.
const tri = (v: number) => { const f = frac(v); return f < 0.5 ? f * 2 : 2 - f * 2; };
type Updater = (t: number) => void;
const combine = (ups: Updater[]): Updater => (t) => { for (const u of ups) u(t); };

// ---------------------------------------------------------------- textures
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
const woodTex = (dark = false) => ctex(dark ? "antWoodDark" : "antWood", 512, 256, (g, r) => {
  g.fillStyle = dark ? "#3E2414" : "#6E421E"; g.fillRect(0, 0, 512, 256);
  for (let p = 0; p < 4; p++) {
    g.fillStyle = dark ? ["#482A18", "#3A2010", "#50301C", "#422612"][p] : ["#7C4E24", "#68401B", "#84562A", "#6E421E"][p];
    g.fillRect(0, p * 64, 512, 64);
    g.strokeStyle = "rgba(32,18,6,0.45)"; g.lineWidth = 2;
    for (let k = 0; k < 8; k++) { const y = p * 64 + 6 + r() * 52; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(150, y + (r() - 0.5) * 9, 340, y + (r() - 0.5) * 9, 512, y + (r() - 0.5) * 6); g.stroke(); }
    g.fillStyle = "rgba(0,0,0,0.55)"; g.fillRect(0, p * 64, 512, 3);
  }
});
// Vertical plank wall for real-room interiors (hut, palace).
const plankWallTex = (dark = false) => ctex(dark ? "antPlankDark" : "antPlank", 512, 512, (g, r) => {
  g.fillStyle = dark ? "#4A2E18" : "#7A5228"; g.fillRect(0, 0, 512, 512);
  for (let p = 0; p < 8; p++) {
    g.fillStyle = dark
      ? ["#54341C", "#462A14", "#5C3A20", "#4E3018"][p % 4]
      : ["#86602F", "#755023", "#8F6836", "#7A5228"][p % 4];
    g.fillRect(p * 64, 0, 64, 512);
    g.strokeStyle = "rgba(36,20,8,0.4)"; g.lineWidth = 2;
    for (let k = 0; k < 6; k++) { const x = p * 64 + 8 + r() * 48; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (r() - 0.5) * 8, 170, x + (r() - 0.5) * 8, 340, x + (r() - 0.5) * 6, 512); g.stroke(); }
    g.fillStyle = "rgba(0,0,0,0.6)"; g.fillRect(p * 64, 0, 3, 512);
  }
});
const thatchTex = () => ctex("antThatch", 512, 512, (g, r) => {
  g.fillStyle = "#2A1E12"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const x = r() * 512, y = r() * 512, l = 26 + r() * 46;
    g.strokeStyle = ["#43301C", "#201608", "#554026", "#312214"][Math.floor(r() * 4)];
    g.lineWidth = 2 + r() * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 10, y + l); g.stroke();
  }
});
const groundTex = (kind: "grass" | "dirt" | "sand") => ctex("antGround" + kind, 256, 256, (g, r) => {
  const base = kind === "grass" ? "#3F6630" : kind === "dirt" ? "#5E4630" : "#C2A878";
  const flecks = kind === "grass" ? ["#4C7A3A", "#33552A", "#5E8A44", "#2C4A24"]
    : kind === "dirt" ? ["#6E543A", "#4E3826", "#7A5E40", "#3E2C1E"]
    : ["#D2BC8E", "#AE9668", "#DEC9A0", "#9E8458"];
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) {
    g.fillStyle = flecks[Math.floor(r() * 4)];
    g.fillRect(r() * 256, r() * 256, 2 + r() * 5, 2 + r() * 4);
  }
});
const paperTex = (key: string, word?: string) => ctex(key, 512, 640, (g, r) => {
  g.fillStyle = "#F0E4C8"; g.fillRect(0, 0, 512, 640);
  g.strokeStyle = "rgba(90,70,40,0.5)"; g.lineWidth = 3; g.strokeRect(28, 28, 456, 584);
  g.fillStyle = "rgba(60,45,28,0.7)";
  for (let row = 0; row < 13; row++) {
    const y = 110 + row * 38; let x = 58;
    while (x < 400) { const w = 34 + r() * 74; g.fillRect(x, y, Math.min(w, 454 - x), 9); x += w + 18; }
  }
  if (word) {
    g.fillStyle = "#7A2A1E"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "800 58px Poppins, Arial, sans-serif"; g.fillText(word, 256, 68);
  }
});
// Wide plate/banner texture 1024x384, only on wide planes.
const wideTextTex = (key: string, lines: string[], bg: string, fg: string, sub?: string) => ctex(key, 1024, 384, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 384);
  g.strokeStyle = fg; g.lineWidth = 7; g.strokeRect(28, 28, 968, 328);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  const n = lines.length + (sub ? 1 : 0);
  let y = 192 - (n - 1) * 62;
  for (const ln of lines) { g.font = `800 ${ln.length > 11 ? 88 : 122}px Poppins, Arial, sans-serif`; g.fillText(ln, 512, y); y += 128; }
  if (sub) { g.font = `800 ${sub.length > 13 ? 56 : 70}px Poppins, Arial, sans-serif`; g.fillText(sub, 512, y); }
});
const carpetTex = () => ctex("antCarpet", 512, 512, (g) => {
  g.fillStyle = "#7A2430"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "#D9A83C"; g.lineWidth = 10; g.strokeRect(26, 26, 460, 460);
  g.lineWidth = 4; g.strokeRect(58, 58, 396, 396);
  g.fillStyle = "#D9A83C";
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
    const x = 106 + i * 76, y = 106 + j * 76;
    g.beginPath(); g.moveTo(x, y - 24); g.lineTo(x + 24, y); g.lineTo(x, y + 24); g.lineTo(x - 24, y); g.closePath(); g.fill();
  }
});

// Kalimantan silhouette, stylised from real geography (same polygon
// family as Nama Indonesia rev3, redrawn here so the island reads at a
// glance): flat diagonal north-west coast, firm north-east Kudat corner,
// concave east coast, south-east peninsula, notched south coast,
// protruding south-west. u east, v south.
export const KALIMANTAN_POLY: Array<[number, number]> = [
  [0.05, 0.54], [0.09, 0.43], [0.18, 0.35], [0.32, 0.27], [0.46, 0.21],
  [0.60, 0.16], [0.72, 0.10], [0.83, 0.13], [0.88, 0.25], [0.80, 0.37],
  [0.77, 0.50], [0.81, 0.62], [0.88, 0.76], [0.86, 0.85], [0.73, 0.88],
  [0.58, 0.84], [0.42, 0.90], [0.26, 0.86], [0.12, 0.79], [0.05, 0.67],
];
// Locator points in the same u/v space, on land, separation exaggerated
// slightly so the three labels never collide at Short size.
export const MAP_POINTS = {
  muaraTeweh: [0.60, 0.63] as [number, number],
  pengaron: [0.72, 0.75] as [number, number],
  banjarmasin: [0.615, 0.815] as [number, number],
};
// Barito river path, Muara Teweh down to the sea past Banjarmasin.
const BARITO_PATH: Array<[number, number]> = [
  [0.60, 0.63], [0.575, 0.685], [0.60, 0.735], [0.615, 0.775],
  [0.615, 0.815], [0.63, 0.86],
];
const mapTex = () => ctex("antMapKalimantan", 1024, 1024, (g, r) => {
  // Sea: deep teal, strong land-sea contrast, wave ticks, lat/long grid.
  g.fillStyle = "#1D5A6E"; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = "rgba(190,225,235,0.20)"; g.lineWidth = 2;
  for (let i = 1; i < 8; i++) {
    g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 1024); g.stroke();
    g.beginPath(); g.moveTo(0, i * 128); g.lineTo(1024, i * 128); g.stroke();
  }
  g.strokeStyle = "rgba(200,235,245,0.35)"; g.lineWidth = 3;
  for (let i = 0; i < 90; i++) {
    const x = r() * 980 + 10, y = r() * 980 + 10;
    g.beginPath(); g.arc(x, y, 9, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
  }
  const px = (u: number) => 62 + u * 900;
  const py = (v: number) => 62 + v * 900;
  const trace = (poly: Array<[number, number]>) => {
    g.beginPath();
    poly.forEach(([u, v], i) => { if (i === 0) g.moveTo(px(u), py(v)); else g.lineTo(px(u), py(v)); });
    g.closePath();
  };
  // Neighbour land hints at the frame edges, muted, for orientation:
  // Sumatra sliver north-west, Java strip south, Sulawesi arm east.
  g.fillStyle = "#8A9A6A"; g.strokeStyle = "#14332B"; g.lineWidth = 5;
  trace([[0.18, 1.0], [0.30, 0.975], [0.62, 0.985], [0.78, 1.0]]); g.fill(); g.stroke();
  // Kalimantan: sand rim, green land, dark coast line, highland core.
  trace(KALIMANTAN_POLY.map(([u, v]) => [0.5 + (u - 0.5) * 1.045, 0.5 + (v - 0.5) * 1.045] as [number, number]));
  g.fillStyle = "#E2D2A4"; g.fill();
  trace(KALIMANTAN_POLY); g.fillStyle = "#4E8A3E"; g.fill();
  g.strokeStyle = "#12332B"; g.lineWidth = 9; g.stroke();
  trace(KALIMANTAN_POLY.map(([u, v]) => [0.5 + (u - 0.5) * 0.86, 0.5 + (v - 0.5) * 0.86] as [number, number]));
  g.fillStyle = "rgba(116,172,82,0.85)"; g.fill();
  // Forest speckle so land never reads as a flat blob.
  g.fillStyle = "rgba(30,80,34,0.5)";
  for (let i = 0; i < 700; i++) {
    const u = 0.08 + r() * 0.82, v = 0.10 + r() * 0.76;
    g.fillRect(px(u), py(v), 4, 4);
  }
  // Rivers: Barito thick and bright, two thin tributaries.
  const river = (path: Array<[number, number]>, wdt: number, col: string) => {
    g.strokeStyle = col; g.lineWidth = wdt; g.lineCap = "round"; g.lineJoin = "round";
    g.beginPath();
    path.forEach(([u, v], i) => { if (i === 0) g.moveTo(px(u), py(v)); else g.lineTo(px(u), py(v)); });
    g.stroke();
  };
  river([[0.46, 0.52], [0.53, 0.58], [0.60, 0.63]], 7, "#7EC8E8");
  river([[0.70, 0.55], [0.64, 0.60], [0.60, 0.63]], 7, "#7EC8E8");
  river(BARITO_PATH, 13, "#2E7AB8");
  river(BARITO_PATH, 7, "#8ED4F2");
  // Title, sea label, river label.
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#F6EBC8"; g.font = "800 74px Poppins, Arial, sans-serif";
  g.fillText("KALIMANTAN", 512, 58);
  g.fillStyle = "rgba(220,242,250,0.85)"; g.font = "800 34px Poppins, Arial, sans-serif";
  g.fillText("LAUT JAWA", 640, 958);
  g.save();
  g.translate(px(0.525), py(0.72)); g.rotate(Math.PI / 2.1);
  g.fillStyle = "#0E3A52"; g.font = "800 26px Poppins, Arial, sans-serif";
  g.fillText("SUNGAI BARITO", 0, 0);
  g.restore();
  // Location dots with white halo and bold labels on dark pills.
  const dot = (u: number, v: number, label: string, dx: number, dy: number, align: CanvasTextAlign) => {
    const x = px(u), y = py(v);
    g.beginPath(); g.arc(x, y, 17, 0, Math.PI * 2); g.fillStyle = "#FFFFFF"; g.fill();
    g.beginPath(); g.arc(x, y, 11, 0, Math.PI * 2); g.fillStyle = "#C22E22"; g.fill();
    g.font = "800 37px Poppins, Arial, sans-serif";
    const wdt = g.measureText(label).width + 30;
    const lx = align === "left" ? x + dx : x + dx - wdt;
    g.fillStyle = "rgba(16,34,28,0.88)";
    g.beginPath(); g.roundRect(lx, y + dy - 27, wdt, 54, 12); g.fill();
    g.fillStyle = "#FFF6DC"; g.textAlign = "left";
    g.fillText(label, lx + 15, y + dy + 2);
    g.textAlign = "center";
  };
  dot(MAP_POINTS.muaraTeweh[0], MAP_POINTS.muaraTeweh[1], "MUARA TEWEH", 26, -6, "left");
  dot(MAP_POINTS.pengaron[0], MAP_POINTS.pengaron[1], "PENGARON", 26, 4, "left");
  dot(MAP_POINTS.banjarmasin[0], MAP_POINTS.banjarmasin[1], "BANJARMASIN", -26, 10, "right");
  // North arrow and scale bar: instant map reading cues.
  g.fillStyle = "#F6EBC8";
  g.beginPath(); g.moveTo(948, 118); g.lineTo(972, 182); g.lineTo(948, 166); g.lineTo(924, 182); g.closePath(); g.fill();
  g.font = "800 44px Poppins, Arial, sans-serif"; g.fillText("U", 948, 96);
  for (let i = 0; i < 4; i++) {
    g.fillStyle = i % 2 ? "#F6EBC8" : "#14332B";
    g.fillRect(66 + i * 62, 936, 62, 16);
  }
  g.strokeStyle = "#F6EBC8"; g.lineWidth = 3; g.strokeRect(66, 936, 248, 16);
  g.strokeStyle = "#F6EBC8"; g.lineWidth = 8; g.strokeRect(10, 10, 1004, 1004);
});

// ---------------------------------------------------------------- primitives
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
function groundSlab(g: THREE.Group, w: number, d: number, kind: "grass" | "dirt" | "sand", x = 0, z = 0, y = 0) {
  const t = groundTex(kind).clone(); t.repeat.set(Math.max(1, w / 2.4), Math.max(1, d / 2.4)); t.needsUpdate = true;
  const m = box(g, w, 0.24, d, MT(t), x, y - 0.12, z);
  m.castShadow = false;
  return m;
}
// Rainforest tree: trunk plus layered canopy spheres in a sway group
// pivoting at the trunk base, so canopy motion reads on screen.
function rainTree(g: THREE.Group, x: number, z: number, h: number, seed: number, leaf = "#2E5E2E") {
  const r = rng(seed);
  const pivot = new THREE.Group(); pivot.position.set(x, 0, z); g.add(pivot);
  const trunk = cyl(pivot, 0.10, 0.20, h * 0.62, MT(woodTex(true)), 0, h * 0.31, 0, 10);
  trunk.rotation.z = (r() - 0.5) * 0.10;
  // Buttress roots.
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + r();
    const root = box(pivot, 0.09, h * 0.16, 0.34, MT(woodTex(true)), Math.cos(a) * 0.24, h * 0.07, Math.sin(a) * 0.24, -a);
    root.rotation.x = Math.sin(a) * 0.3;
  }
  const leaves = [leaf, "#386E34", "#274E28", "#437A38"];
  for (let i = 0; i < 7; i++) {
    sph(pivot, h * (0.17 + r() * 0.09), M(leaves[i % 4]),
      (r() - 0.5) * h * 0.42, h * (0.68 + r() * 0.26), (r() - 0.5) * h * 0.34, 0.8);
  }
  const phase = r() * 6.28;
  return (t: number) => {
    pivot.rotation.z = Math.sin(t * 0.7 + phase) * 0.016;
    pivot.rotation.x = Math.sin(t * 0.53 + phase * 1.7) * 0.011;
  };
}
function bush(g: THREE.Group, x: number, z: number, s: number, seed: number) {
  const r = rng(seed);
  for (let i = 0; i < 4; i++) {
    sph(g, s * (0.4 + r() * 0.3), M(i % 2 ? "#356B30" : "#2C5A2A"),
      x + (r() - 0.5) * s, s * 0.34, z + (r() - 0.5) * s * 0.7, 0.72);
  }
}
// Falling leaves, deterministic loop per leaf.
function fallingLeaves(g: THREE.Group, count: number, area: { x: number; z: number; top: number }, seed: number) {
  const r = rng(seed);
  const leaves: Array<{ m: THREE.Mesh; x: number; z: number; off: number; speed: number; spin: number }> = [];
  const cols = ["#5E8A3A", "#7AA244", "#A8A03C", "#4C7A34"];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.24),
      new THREE.MeshStandardMaterial({ color: cols[i % 4], side: THREE.DoubleSide, roughness: 0.9 }));
    m.castShadow = false; g.add(m);
    leaves.push({ m, x: (r() - 0.5) * area.x, z: (r() - 0.5) * area.z, off: r(), speed: 0.10 + r() * 0.07, spin: 1.6 + r() * 2.4 });
  }
  return (t: number) => {
    for (const l of leaves) {
      const k = frac(t * l.speed + l.off);
      l.m.position.set(l.x + Math.sin(t * 1.4 + l.off * 20) * 0.4, area.top * (1 - k) + 0.15, l.z + Math.cos(t * 1.1 + l.off * 14) * 0.25);
      l.m.rotation.set(t * l.spin + l.off * 9, t * l.spin * 0.7, l.off * 6);
    }
  };
}
// Slow dust motes / fireflies drifting in a volume.
function dustMotes(g: THREE.Group, count: number, area: { x: number; y: number; z: number }, seed: number, color = "#FFE9B0", size = 0.035) {
  const r = rng(seed);
  const motes: Array<{ m: THREE.Mesh; x: number; y: number; z: number; ph: number }> = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(size, 8, 6),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.75 }));
    m.castShadow = false; g.add(m);
    motes.push({ m, x: (r() - 0.5) * area.x, y: 0.4 + r() * area.y, z: (r() - 0.5) * area.z, ph: r() * 6.28 });
  }
  return (t: number) => {
    for (const d of motes) {
      d.m.position.set(
        d.x + Math.sin(t * 0.32 + d.ph) * 0.55,
        d.y + Math.sin(t * 0.45 + d.ph * 1.6) * 0.28,
        d.z + Math.cos(t * 0.27 + d.ph) * 0.4,
      );
      (d.m.material as THREE.MeshBasicMaterial).opacity = 0.45 + 0.35 * Math.sin(t * 1.3 + d.ph * 3);
    }
  };
}
// Low mist sheets drifting sideways, wrapping inside the set width.
function mistSheets(g: THREE.Group, count: number, width: number, seed: number, tint = "#E8F0E4") {
  const r = rng(seed);
  const sheets: Array<{ m: THREE.Mesh; y: number; z: number; off: number; speed: number }> = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(width * 0.55, 0.85),
      new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }));
    m.castShadow = false; g.add(m);
    sheets.push({ m, y: 0.55 + r() * 1.1, z: -1.6 + r() * 2.6, off: r(), speed: 0.016 + r() * 0.014 });
  }
  return (t: number) => {
    for (const s of sheets) {
      const k = frac(t * s.speed + s.off);
      s.m.position.set((k - 0.5) * width * 1.25, s.y + Math.sin(t * 0.4 + s.off * 9) * 0.08, s.z);
      (s.m.material as THREE.MeshBasicMaterial).opacity = 0.16 * Math.sin(k * Math.PI);
    }
  };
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
      p.position.set(Math.sin(k * 7 + i * 1.7) * 0.36 * k + jitter[i] * 0.3 * k + k * k * 0.8, k * rise, Math.cos(k * 5 + i) * 0.2 * k);
      const sc = 0.55 + k * 1.8; p.scale.set(sc, sc * 0.82, sc);
      (p.material as THREE.MeshStandardMaterial).opacity = 0.38 * (1 - k) * Math.min(1, k * 6);
    });
  };
  return { g, update };
}
// Vertex-wave flag. stripes: horizontal bands top to bottom. A single
// stripe gives a plain banner (Banjar yellow, no emblem claim).
function flagMesh(w: number, h: number, stripes: string[], amp = 0.10) {
  const geo = new THREE.PlaneGeometry(w, h, 24, 12);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors: number[] = [];
  const cols = stripes.map((c) => new THREE.Color(c));
  for (let i = 0; i < pos.count; i++) {
    const v = (pos.getY(i) + h / 2) / h; // 0 bottom, 1 top
    const idx = Math.max(0, Math.min(cols.length - 1, Math.floor((1 - v) * cols.length)));
    const c = cols[idx]; colors.push(c.r, c.g, c.b);
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.9 });
  const m = new THREE.Mesh(geo, mat); m.castShadow = true;
  const base = Float32Array.from(pos.array as Float32Array);
  const update = (t: number) => {
    for (let i = 0; i < pos.count; i++) {
      const bx = base[i * 3], by = base[i * 3 + 1];
      const k = (bx + w / 2) / w;
      pos.setZ(i, (Math.sin(bx * 3.4 - t * 5.6) * amp + Math.sin(by * 4.2 - t * 3.6) * amp * 0.35) * k);
      pos.setY(i, by + Math.sin(bx * 2.2 - t * 4.4) * 0.035 * k);
    }
    pos.needsUpdate = true; geo.computeVertexNormals();
  };
  return { m, update };
}
function flagOnPole(g: THREE.Group, x: number, z: number, poleH: number, stripes: string[], flagW = 1.7, flagH = 1.05, baseY = 0) {
  cyl(g, 0.045, 0.06, poleH, MT(woodTex(true)), x, baseY + poleH / 2, z, 10);
  sph(g, 0.09, M("#C9A227", 0.4), x, baseY + poleH + 0.08, z);
  const flag = flagMesh(flagW, flagH, stripes);
  flag.m.position.set(x + flagW / 2 + 0.05, baseY + poleH - flagH / 2 - 0.18, z);
  g.add(flag.m);
  return flag.update;
}
function oilLampMesh(g: THREE.Group, x: number, y: number, z: number, s = 1, withLight = false) {
  cyl(g, 0.15 * s, 0.21 * s, 0.16 * s, M("#8A4A2A", 0.6), x, y + 0.08 * s, z, 14);
  cyl(g, 0.05 * s, 0.085 * s, 0.18 * s, M("#C9A227", 0.45), x, y + 0.24 * s, z, 12);
  const glass = cyl(g, 0.085 * s, 0.12 * s, 0.42 * s,
    new THREE.MeshStandardMaterial({ color: "#FFE8C0", transparent: true, opacity: 0.32, roughness: 0.2 }), x, y + 0.52 * s, z, 14);
  glass.castShadow = false;
  const flame = cone(g, 0.065 * s, 0.30 * s, new THREE.MeshBasicMaterial({ color: "#F5A623" }), x, y + 0.47 * s, z, 12);
  flame.castShadow = false;
  const core = cone(g, 0.032 * s, 0.18 * s, new THREE.MeshBasicMaterial({ color: "#FFF0B8" }), x, y + 0.44 * s, z, 10);
  core.castShadow = false;
  let light: THREE.PointLight | null = null;
  if (withLight) {
    light = new THREE.PointLight("#FFB050", 6, 7, 1.8);
    light.position.set(x, y + 0.55 * s, z); g.add(light);
  }
  const update = (t: number) => {
    const flick = Math.sin(t * 11 + x * 3.1) * 0.5 + Math.sin(t * 17.3 + z * 4.7) * 0.5;
    flame.scale.set(1 + flick * 0.18, 1 + flick * 0.22, 1);
    flame.rotation.z = Math.sin(t * 9 + x * 3) * 0.10;
    core.scale.set(1, 1 + flick * 0.16, 1);
    if (light) light.intensity = 6 + flick * 1.6;
  };
  return update;
}
// Campfire: stone ring, logs, layered flame cones, rising sparks,
// smoke, flickering point light and ground glow.
function campfire(g: THREE.Group, x: number, z: number, s = 1, seed = 7) {
  const r = rng(seed);
  const fire = new THREE.Group(); fire.position.set(x, 0, z); fire.scale.setScalar(s); g.add(fire);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    sph(fire, 0.17 + r() * 0.07, M("#6E6A62"), Math.cos(a) * 0.62, 0.10, Math.sin(a) * 0.62, 0.72);
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.4;
    const log = cyl(fire, 0.07, 0.085, 0.95, MT(woodTex(true)), Math.cos(a) * 0.22, 0.16, Math.sin(a) * 0.22, 8);
    log.rotation.set(Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15);
  }
  const glow = new THREE.Mesh(new THREE.CircleGeometry(1.15, 28),
    new THREE.MeshBasicMaterial({ color: "#FF9A3C", transparent: true, opacity: 0.20, depthWrite: false }));
  glow.rotation.x = -Math.PI / 2; glow.position.y = 0.02; fire.add(glow);
  const flames: THREE.Mesh[] = [];
  const flameCols = ["#E85E14", "#F58A1E", "#FBBF3C"];
  flameCols.forEach((c, i) => {
    const f = cone(fire, 0.34 - i * 0.09, 0.95 - i * 0.16,
      new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.92 - i * 0.08 }), 0, 0.55, 0, 12);
    f.castShadow = false; flames.push(f);
  });
  const sparks: Array<{ m: THREE.Mesh; off: number; a: number }> = [];
  for (let i = 0; i < 22; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 5),
      new THREE.MeshBasicMaterial({ color: "#FFC860", transparent: true, opacity: 0.9 }));
    m.castShadow = false; fire.add(m);
    sparks.push({ m, off: r(), a: r() * 6.28 });
  }
  const smoke = smokeColumn(0.55, seed + 31, "#9A948C", 3.4);
  smoke.g.position.set(0, 0.9, 0); fire.add(smoke.g);
  const light = new THREE.PointLight("#FF8A30", 9, 9, 1.8);
  light.position.set(0, 0.8, 0); fire.add(light);
  const update = (t: number) => {
    const flick = Math.sin(t * 12.7 + seed) * 0.5 + Math.sin(t * 19.3 + seed * 2) * 0.5;
    flames.forEach((f, i) => {
      f.scale.set(1 + flick * (0.14 + i * 0.05), 1 + Math.sin(t * (13 + i * 2.4) + i * 2) * 0.20, 1);
      f.rotation.z = Math.sin(t * 8.6 + i * 1.8) * 0.10;
      f.rotation.y = t * (0.9 + i * 0.5);
    });
    for (const sp of sparks) {
      const k = frac(t * 0.55 + sp.off);
      sp.m.position.set(Math.cos(sp.a + k * 3) * 0.3 * k, 0.55 + k * 2.1, Math.sin(sp.a + k * 3) * 0.3 * k);
      (sp.m.material as THREE.MeshBasicMaterial).opacity = 0.95 * (1 - k);
    }
    (glow.material as THREE.MeshBasicMaterial).opacity = 0.17 + flick * 0.05;
    light.intensity = 9 + flick * 2.6;
    smoke.update(t);
  };
  return update;
}
// River/harbour water: cloned ripple texture scrolling plus expanding
// ripple rings and drifting foam flecks. Pure function of t.
function waterSurface(g: THREE.Group, w: number, d: number, x: number, y: number, z: number, seed: number, color = "#2E6E7E") {
  const tex = ctex("antWater", 256, 256, (cv, r) => {
    cv.fillStyle = "#2E6E7E"; cv.fillRect(0, 0, 256, 256);
    cv.strokeStyle = "rgba(190,230,240,0.5)"; cv.lineWidth = 3;
    for (let i = 0; i < 46; i++) {
      const cx = r() * 256, cy = r() * 256;
      cv.beginPath(); cv.arc(cx, cy, 8 + r() * 16, Math.PI * 1.05, Math.PI * 1.95); cv.stroke();
    }
    cv.fillStyle = "rgba(220,245,250,0.35)";
    for (let i = 0; i < 130; i++) cv.fillRect(r() * 256, r() * 256, 5 + r() * 9, 2);
  }).clone();
  tex.repeat.set(w / 2.2, d / 2.2); tex.needsUpdate = true;
  const mat = new THREE.MeshStandardMaterial({ map: tex, color, roughness: 0.32, metalness: 0.05 });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  sea.rotation.x = -Math.PI / 2; sea.position.set(x, y, z); sea.receiveShadow = true; g.add(sea);
  const r = rng(seed);
  const rings: Array<{ m: THREE.Mesh; x: number; z: number; off: number }> = [];
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.30, 0.37, 28),
      new THREE.MeshBasicMaterial({ color: "#CDEEF6", transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }));
    m.rotation.x = -Math.PI / 2; m.castShadow = false; g.add(m);
    rings.push({ m, x: x + (r() - 0.5) * w * 0.88, z: z + (r() - 0.5) * d * 0.8, off: r() });
  }
  const flecks: Array<{ m: THREE.Mesh; z: number; off: number; speed: number }> = [];
  for (let i = 0; i < 14; i++) {
    const m = box(g, 0.34, 0.02, 0.07, M("#D8F0F4", 0.4), 0, y + 0.015, 0);
    m.castShadow = false;
    flecks.push({ m, z: z + (r() - 0.5) * d * 0.85, off: r(), speed: 0.020 + r() * 0.016 });
  }
  return (t: number) => {
    tex.offset.set(frac(t * 0.045), frac(t * 0.013));
    for (const ring of rings) {
      const k = frac(t * 0.30 + ring.off);
      ring.m.position.set(ring.x, y + 0.02, ring.z);
      const sc = 0.5 + k * 2.3; ring.m.scale.set(sc, sc, 1);
      (ring.m.material as THREE.MeshBasicMaterial).opacity = 0.5 * (1 - k);
    }
    for (const f of flecks) {
      const k = frac(t * f.speed + f.off);
      f.m.position.x = x + (k - 0.5) * w * 0.96;
      f.m.position.z = f.z + Math.sin(t * 1.2 + f.off * 20) * 0.08;
    }
  };
}

// ---------------------------------------------------------------- real-room interior
// Camera inside the room, never a studio set: back wall very wide as
// frame-edge insurance, side walls inset at roomHalf so they enter the
// frame as near layers, wood floor running past the camera (frontZ),
// ceiling plus cross beams. Adapted from Nama Indonesia roomShell,
// re-skinned in Banjar wood planks for hut and palace.
type RoomOpts = {
  roomHalf: number; backZ: number; frontZ: number; ceilY: number;
  backW: number; backH: number; dark?: boolean;
};
function roomShell(g: THREE.Group, o: RoomOpts) {
  const depth = o.frontZ - o.backZ, midZ = (o.frontZ + o.backZ) / 2;
  const darkWood = MT(woodTex(true));
  const wall = MT(plankWallTex(o.dark));
  const wallSide = MT(plankWallTex(!o.dark));
  const floorTex = woodTex(o.dark).clone(); floorTex.repeat.set(8, 5); floorTex.needsUpdate = true;
  box(g, o.backW, 0.16, depth, MT(floorTex), 0, 0.08, midZ);
  box(g, o.backW, o.backH, 0.18, wall, 0, o.backH / 2, o.backZ);
  box(g, o.roomHalf * 2, 0.24, 0.14, darkWood, 0, o.ceilY - 0.12, o.backZ + 0.16);
  box(g, o.roomHalf * 2, 0.22, 0.10, darkWood, 0, 0.27, o.backZ + 0.14);
  for (const side of [-1, 1]) {
    box(g, 0.18, o.ceilY, depth, wallSide, side * o.roomHalf, o.ceilY / 2, midZ);
    box(g, 0.14, 0.24, depth, darkWood, side * (o.roomHalf - 0.16), o.ceilY - 0.12, midZ);
    box(g, 0.10, 0.22, depth, darkWood, side * (o.roomHalf - 0.14), 0.27, midZ);
    // Corner posts with capital blocks, near-camera layer.
    box(g, 0.34, o.ceilY, 0.34, darkWood, side * (o.roomHalf - 0.30), o.ceilY / 2, o.backZ + 0.35);
    box(g, 0.52, 0.26, 0.52, darkWood, side * (o.roomHalf - 0.30), o.ceilY - 0.42, o.backZ + 0.35);
    box(g, 0.30, o.ceilY, 0.30, darkWood, side * (o.roomHalf - 0.28), o.ceilY / 2, o.frontZ - 1.1);
  }
  box(g, o.roomHalf * 2 + 0.4, 0.16, depth, MT(plankWallTex(true)), 0, o.ceilY + 0.08, midZ);
  for (let z = o.backZ + 0.8; z < o.frontZ; z += 1.45) {
    box(g, o.roomHalf * 2, 0.26, 0.24, darkWood, 0, o.ceilY - 0.13, z);
  }
}
// Glowing window set into a side wall, with shutters and sill.
function sideWindow(g: THREE.Group, side: number, roomHalf: number, z: number, y = 2.4, w = 1.3, h = 2.0, glow = "#F2D492") {
  box(g, 0.12, h + 0.20, w + 0.20, MT(woodTex(true)), side * (roomHalf - 0.06), y, z);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: glow }));
  pane.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
  pane.position.set(side * (roomHalf - 0.13), y, z); g.add(pane);
  box(g, 0.06, h, 0.07, MT(woodTex(true)), side * (roomHalf - 0.17), y, z);
  box(g, 0.06, 0.07, w, MT(woodTex(true)), side * (roomHalf - 0.17), y, z);
  box(g, 0.26, 0.09, w + 0.34, MT(woodTex(true)), side * (roomHalf - 0.18), y - h / 2 - 0.14, z);
  return pane;
}
// Big back-wall window with moving curtains (vertex wave, cloth sway).
function backWindowCurtains(g: THREE.Group, x: number, y: number, z: number, w: number, h: number, curtain = "#8A2432") {
  box(g, w + 0.24, h + 0.24, 0.12, MT(woodTex(true)), x, y, z);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: "#F7DEA8" }));
  pane.position.set(x, y, z + 0.08); g.add(pane);
  box(g, 0.08, h, 0.06, MT(woodTex(true)), x, y, z + 0.12);
  box(g, w, 0.08, 0.06, MT(woodTex(true)), x, y, z + 0.12);
  const rod = cyl(g, 0.04, 0.04, w + 0.7, M("#C9A227", 0.4), x, y + h / 2 + 0.22, z + 0.22, 10);
  rod.rotation.z = Math.PI / 2;
  const curtains: Array<{ m: THREE.Mesh; base: Float32Array; geo: THREE.PlaneGeometry; side: number }> = [];
  for (const side of [-1, 1]) {
    const geo = new THREE.PlaneGeometry(w * 0.30, h + 0.25, 10, 14);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: curtain, side: THREE.DoubleSide, roughness: 0.95 }));
    m.position.set(x + side * (w / 2 - w * 0.13), y + 0.05, z + 0.24);
    m.castShadow = true; g.add(m);
    curtains.push({ m, base: Float32Array.from((geo.attributes.position as THREE.BufferAttribute).array as Float32Array), geo, side });
    sph(g, 0.09, M("#C9A227", 0.4), x + side * (w / 2 + 0.38), y + h / 2 + 0.22, z + 0.22);
  }
  return (t: number) => {
    for (const c of curtains) {
      const pos = c.geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const bx = c.base[i * 3], by = c.base[i * 3 + 1];
        const hang = (h / 2 - by) / h; // 0 at rod, 1 at hem
        pos.setZ(i, Math.sin(bx * 9 + t * 1.9 + c.side * 2) * 0.05 + Math.sin(t * 1.3 + by * 2.2) * 0.09 * hang);
        pos.setX(i, bx + Math.sin(t * 1.15 + c.side) * 0.045 * hang * c.side);
      }
      pos.needsUpdate = true; c.geo.computeVertexNormals();
    }
  };
}
function hangingLamp(g: THREE.Group, x: number, z: number, ceilY: number, drop = 0.8) {
  const pivot = new THREE.Group(); pivot.position.set(x, ceilY, z); g.add(pivot);
  cyl(pivot, 0.022, 0.022, drop, M("#33373D", 0.5), 0, -drop / 2, 0, 8);
  cone(pivot, 0.36, 0.32, M("#7A4A22", 0.55), 0, -drop - 0.08, 0, 18);
  const bulb = sph(pivot, 0.11, new THREE.MeshBasicMaterial({ color: "#FFD98A" }), 0, -drop - 0.28, 0);
  bulb.castShadow = false;
  const light = new THREE.PointLight("#FFC070", 5, 8, 1.8);
  light.position.set(0, -drop - 0.3, 0); pivot.add(light);
  return (t: number) => {
    pivot.rotation.z = Math.sin(t * 1.25 + x * 1.7) * 0.05;
    pivot.rotation.x = Math.sin(t * 1.05 + z * 2.1) * 0.035;
    light.intensity = 5 + Math.sin(t * 13.7 + x * 5) * 0.8;
  };
}
// Simple wood hut with thatch prism roof, door and window glow.
function hut(g: THREE.Group, x: number, z: number, w: number, h: number, d: number, ry = 0, damaged = false) {
  const hutG = new THREE.Group(); hutG.position.set(x, 0, z); hutG.rotation.y = ry; g.add(hutG);
  box(hutG, w, h, d, MT(plankWallTex()), 0, h / 2 + 0.25, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    cyl(hutG, 0.09, 0.11, 0.5, MT(woodTex(true)), sx * (w / 2 - 0.2), 0.25, sz * (d / 2 - 0.2), 8);
  }
  const roof = prismRoof(hutG, w + 0.9, h * 0.62, d + 0.9, MT(thatchTex()), 0, h + 0.25, 0);
  if (damaged) { roof.rotation.z = 0.07; roof.position.x = 0.22; }
  box(hutG, 0.72, 1.35, 0.08, M("#2E1C0E"), -w * 0.18, 0.95, d / 2 + 0.03);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ color: damaged ? "#4A3A28" : "#F2C878" }));
  win.position.set(w * 0.26, h * 0.62, d / 2 + 0.05); hutG.add(win);
  box(hutG, 0.74, 0.08, 0.06, MT(woodTex(true)), w * 0.26, h * 0.62 + 0.35, d / 2 + 0.06);
  box(hutG, 0.74, 0.08, 0.06, MT(woodTex(true)), w * 0.26, h * 0.62 - 0.35, d / 2 + 0.06);
  return hutG;
}
// Palisade of pointed logs along a line, optional gaps and damage tilt.
function palisade(g: THREE.Group, from: [number, number], to: [number, number], h: number, seed: number, opts: { gap?: [number, number]; damaged?: boolean } = {}) {
  const r = rng(seed);
  const dx = to[0] - from[0], dz = to[1] - from[1];
  const len = Math.hypot(dx, dz);
  const n = Math.floor(len / 0.34);
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    if (opts.gap && k > opts.gap[0] && k < opts.gap[1]) continue;
    const broken = opts.damaged && r() < 0.22;
    const logH = h * (broken ? 0.45 + r() * 0.3 : 0.92 + r() * 0.16);
    const x = from[0] + dx * k, z = from[1] + dz * k;
    const log = cyl(g, 0.13, 0.16, logH, MT(woodTex(i % 2 === 0)), x, logH / 2, z, 9);
    if (opts.damaged) log.rotation.z = (r() - 0.5) * 0.16;
    if (!broken) cone(g, 0.145, 0.34, MT(woodTex(true)), x, logH + 0.16, z, 9);
  }
  // Horizontal binding rails.
  for (const ry of [h * 0.34, h * 0.72]) {
    const rail = box(g, len, 0.13, 0.13, MT(woodTex(true)), (from[0] + to[0]) / 2, ry, (from[1] + to[1]) / 2);
    rail.rotation.y = -Math.atan2(dz, dx);
    rail.position.x += Math.sin(rail.rotation.y) * 0.0;
    rail.translateZ(0.20);
  }
}
function watchtower(g: THREE.Group, x: number, z: number, h: number, damaged = false) {
  const tw = new THREE.Group(); tw.position.set(x, 0, z); g.add(tw);
  if (damaged) tw.rotation.z = 0.035;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const leg = cyl(tw, 0.11, 0.14, h, MT(woodTex(true)), sx * 0.62, h / 2, sz * 0.62, 9);
    leg.rotation.z = -sx * 0.07; leg.rotation.x = sz * 0.07;
  }
  for (const lvl of [0.35, 0.65]) {
    box(tw, 1.55, 0.11, 0.11, MT(woodTex(true)), 0, h * lvl, 0.66);
    box(tw, 1.55, 0.11, 0.11, MT(woodTex(true)), 0, h * lvl, -0.66);
    box(tw, 0.11, 0.11, 1.55, MT(woodTex(true)), 0.66, h * lvl, 0);
    box(tw, 0.11, 0.11, 1.55, MT(woodTex(true)), -0.66, h * lvl, 0);
  }
  box(tw, 1.9, 0.16, 1.9, MT(woodTex()), 0, h + 0.08, 0);
  for (const sx of [-1, 1]) {
    box(tw, 0.09, 0.62, 1.9, MT(plankWallTex()), sx * 0.9, h + 0.45, 0);
    box(tw, 1.9, 0.62, 0.09, MT(plankWallTex()), 0, h + 0.45, sx * 0.9);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    cyl(tw, 0.07, 0.07, 1.15, MT(woodTex(true)), sx * 0.82, h + 0.72, sz * 0.82, 8);
  }
  const roof = cone(tw, 1.65, 1.05, MT(thatchTex()), 0, h + 1.75, 0, 4);
  roof.rotation.y = Math.PI / 4;
  if (damaged) { roof.rotation.z = 0.14; roof.position.x = 0.3; }
  // Ladder.
  for (let i = 0; i < 7; i++) box(tw, 0.62, 0.07, 0.07, MT(woodTex()), 0, 0.45 + i * (h - 0.5) / 7, 0.86);
  for (const sx of [-1, 1]) box(tw, 0.08, h, 0.08, MT(woodTex(true)), sx * 0.34, h / 2, 0.86);
  return tw;
}
// Warehouse / trade building with wide doors and gable roof.
function warehouse(g: THREE.Group, x: number, z: number, w: number, h: number, d: number, ry = 0) {
  const wh = new THREE.Group(); wh.position.set(x, 0, z); wh.rotation.y = ry; g.add(wh);
  box(wh, w, h, d, MT(plankWallTex()), 0, h / 2, 0);
  prismRoof(wh, w + 0.8, h * 0.5, d + 0.8, MT(thatchTex()), 0, h, 0);
  box(wh, w * 0.42, h * 0.72, 0.10, MT(woodTex(true)), 0, h * 0.36, d / 2 + 0.04);
  box(wh, 0.07, h * 0.72, 0.06, M("#2E1C0E"), 0, h * 0.36, d / 2 + 0.10);
  for (const sx of [-1, 1]) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.8), new THREE.MeshBasicMaterial({ color: "#3A2E1E" }));
    win.position.set(sx * w * 0.34, h * 0.66, d / 2 + 0.05); wh.add(win);
    box(wh, 0.84, 0.09, 0.07, MT(woodTex(true)), sx * w * 0.34, h * 0.66 + 0.45, d / 2 + 0.06);
  }
  return wh;
}
function crate(g: THREE.Group, x: number, y: number, z: number, s: number, ry = 0) {
  const c = box(g, s, s, s, MT(woodTex()), x, y, z, ry);
  box(g, s * 1.02, s * 0.14, s * 1.02, MT(woodTex(true)), x, y + s * 0.36, z, ry);
  box(g, s * 1.02, s * 0.14, s * 1.02, MT(woodTex(true)), x, y - s * 0.36, z, ry);
  return c;
}
function sack(g: THREE.Group, x: number, y: number, z: number, s: number, color = "#B89A68") {
  const body = sph(g, s * 0.5, M(color), x, y + s * 0.38, z, 0.92);
  body.scale.x = 0.88; body.scale.z = 0.82;
  cone(g, s * 0.20, s * 0.34, M(color), x, y + s * 0.92, z, 10);
  const tie = cyl(g, s * 0.16, s * 0.16, s * 0.09, M("#6E4A26"), x, y + s * 0.80, z, 10);
  tie.rotation.z = 0.06;
  return body;
}
function barrel(g: THREE.Group, x: number, z: number, s = 1) {
  cyl(g, 0.34 * s, 0.34 * s, 0.92 * s, MT(woodTex()), x, 0.46 * s, z, 16);
  for (const hy of [0.18, 0.5, 0.82]) {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.355 * s, 0.028 * s, 8, 24), M("#3A3E44", 0.5));
    hoop.rotation.x = Math.PI / 2; hoop.position.set(x, hy * s, z); hoop.castShadow = true; g.add(hoop);
  }
}

// ---------------------------------------------------------------- shared vehicles
// Banjar jukung: long narrow hull, raised bow and stern tips, small
// canopy, rowing paddle. Origin at waterline, bow toward +x.
function jukungBoat(s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-1.9, 0.42); hullShape.lineTo(-1.55, 0.06); hullShape.lineTo(1.45, 0.02);
  hullShape.lineTo(1.95, 0.55); hullShape.lineTo(1.72, 0.58); hullShape.lineTo(1.30, 0.30);
  hullShape.lineTo(-1.30, 0.30); hullShape.lineTo(-1.68, 0.48); hullShape.closePath();
  const hullGeo = new THREE.ExtrudeGeometry(hullShape, { depth: 0.62, bevelEnabled: false });
  hullGeo.translate(0, 0, -0.31);
  const hull = new THREE.Mesh(hullGeo, MT(woodTex(true)));
  hull.castShadow = true; hull.receiveShadow = true; g.add(hull);
  box(g, 2.7, 0.07, 0.56, MT(woodTex()), 0, 0.33, 0);
  // Painted stripe along the hull side.
  box(g, 2.9, 0.10, 0.03, M("#C9A227", 0.6), -0.05, 0.24, 0.325);
  box(g, 2.9, 0.10, 0.03, M("#C9A227", 0.6), -0.05, 0.24, -0.325);
  // Canopy (kajang) on four posts.
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    cyl(g, 0.035, 0.035, 0.85, MT(woodTex(true)), sx * 0.72 - 0.2, 0.75, sz * 0.24, 8);
  }
  const canopy = prismRoof(g, 0.85, 0.42, 1.95, MT(thatchTex()), -0.2, 1.16, 0);
  canopy.rotation.y = Math.PI / 2;
  sack(g, 1.05, 0.34, 0, 0.62);
  crate(g, -1.25, 0.62, 0, 0.52, 0.2);
  // Rowing paddle pivoting at the stern quarter.
  const paddle = new THREE.Group(); paddle.position.set(-1.15, 0.72, 0.34); g.add(paddle);
  const shaft = cyl(paddle, 0.032, 0.032, 1.7, MT(woodTex()), 0, -0.55, 0.18, 8);
  shaft.rotation.x = 0.42;
  const blade = box(paddle, 0.05, 0.62, 0.24, MT(woodTex()), 0, -1.28, 0.55);
  blade.rotation.x = 0.42;
  const rings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.58, 28),
      new THREE.MeshBasicMaterial({ color: "#CDEEF6", transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; ring.castShadow = false; g.add(ring);
    rings.push(ring);
  }
  const update = (t: number) => {
    g.position.y = Math.sin(t * 1.5) * 0.045;
    g.rotation.z = Math.sin(t * 1.15 + 0.6) * 0.028;
    g.rotation.x = Math.sin(t * 0.9) * 0.022;
    paddle.rotation.x = Math.sin(t * 2.1) * 0.34;
    paddle.rotation.z = Math.sin(t * 2.1 + 1.2) * 0.10;
    rings.forEach((ring, i) => {
      const k = frac(t * 0.42 + i / 3);
      ring.position.x = -1.3 - k * 0.9;
      const sc = 0.6 + k * 1.7; ring.scale.set(sc * 1.5, sc, 1);
      (ring.material as THREE.MeshBasicMaterial).opacity = 0.45 * (1 - k);
    });
  };
  return { g, update };
}
// Dutch steamship: hull, cabin decks, funnel with smoke, masts, paddle
// boxes, stern flag. Origin at waterline, bow toward +x.
function steamship(s = 1, seed = 41) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-2.9, 0.95); hullShape.lineTo(-2.7, 0.12); hullShape.lineTo(2.15, 0.05);
  hullShape.lineTo(3.05, 0.85); hullShape.lineTo(2.9, 1.02); hullShape.lineTo(-2.9, 1.05);
  hullShape.closePath();
  const hullGeo = new THREE.ExtrudeGeometry(hullShape, { depth: 1.25, bevelEnabled: false });
  hullGeo.translate(0, 0, -0.625);
  const hull = new THREE.Mesh(hullGeo, M("#2E3238", 0.6));
  hull.castShadow = true; hull.receiveShadow = true; g.add(hull);
  box(g, 5.7, 0.14, 1.30, M("#8A2A22", 0.6), -0.05, 0.30, 0);
  box(g, 5.5, 0.12, 1.34, MT(woodTex()), -0.1, 1.08, 0);
  box(g, 2.5, 0.85, 1.02, M("#EFE6D2"), -0.55, 1.56, 0);
  box(g, 1.7, 0.72, 0.9, M("#E4D8BC"), -0.7, 2.32, 0);
  for (let i = 0; i < 6; i++) {
    box(g, 0.26, 0.34, 0.04, M("#2A3A4A", 0.35), -1.55 + i * 0.42, 1.62, 0.53);
  }
  prismRoof(g, 2.8, 0.4, 1.25, M("#5E3A26"), -0.55, 2.72, 0);
  const funnel = cyl(g, 0.30, 0.36, 1.9, M("#22262C", 0.5), 0.85, 2.35, 0, 18);
  cyl(g, 0.335, 0.335, 0.34, M("#B82A2A", 0.55), 0.85, 3.05, 0, 18);
  void funnel;
  const smoke = smokeColumn(0.85, seed, "#8E9296", 3.6);
  smoke.g.position.set(0.85, 3.35, 0); g.add(smoke.g);
  for (const mx of [2.15, -2.25]) {
    cyl(g, 0.05, 0.07, 3.1, MT(woodTex(true)), mx, 2.55, 0, 9);
    const yard = cyl(g, 0.032, 0.032, 1.7, MT(woodTex(true)), mx, 3.55, 0, 8);
    yard.rotation.x = Math.PI / 2;
  }
  // Side paddle boxes.
  for (const sz of [-1, 1]) {
    const pb = cyl(g, 0.78, 0.78, 0.30, M("#6E4A26", 0.65), 0.1, 0.78, sz * 0.78, 20);
    pb.rotation.x = Math.PI / 2;
  }
  const flag = flagMesh(1.15, 0.68, ["#B82A2A", "#F6F1E2", "#2A3E7A"], 0.07);
  flag.m.position.set(-3.35, 3.55, 0); flag.m.rotation.y = Math.PI;
  g.add(flag.m);
  cyl(g, 0.035, 0.045, 2.5, MT(woodTex(true)), -2.78, 2.7, 0, 8);
  const update = (t: number) => {
    g.position.y = Math.sin(t * 0.85 + 1.1) * 0.05;
    g.rotation.z = Math.sin(t * 0.62) * 0.014;
    g.rotation.x = Math.sin(t * 0.74 + 0.4) * 0.010;
    smoke.update(t);
    flag.update(t);
  };
  return { g, update };
}
// Coal cart on rails: bin with coal lumps, four spoked wheels that
// rotate with travel, rails and sleepers. Travels ping-pong on x.
function coalCart(s = 1, travel = 2.6, seed = 53) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  const r = rng(seed);
  // Rails and sleepers.
  for (let i = 0; i < 13; i++) box(g, 0.30, 0.09, 1.35, MT(woodTex(true)), -3.3 + i * 0.55, 0.05, 0);
  for (const sz of [-1, 1]) box(g, 7.2, 0.09, 0.09, M("#4A4E55", 0.4), 0, 0.14, sz * 0.46);
  const cart = new THREE.Group(); g.add(cart);
  box(cart, 1.75, 0.14, 1.05, MT(woodTex(true)), 0, 0.62, 0);
  for (const sz of [-1, 1]) {
    const side = box(cart, 1.85, 0.78, 0.09, MT(plankWallTex(true)), 0, 1.05, sz * 0.54);
    side.rotation.x = sz * 0.10;
  }
  for (const sx of [-1, 1]) {
    const end = box(cart, 0.09, 0.78, 1.02, MT(plankWallTex(true)), sx * 0.90, 1.05, 0);
    end.rotation.z = -sx * 0.10;
  }
  box(cart, 1.95, 0.10, 1.18, M("#3A3E44", 0.5), 0, 1.46, 0);
  // Coal heap.
  for (let i = 0; i < 26; i++) {
    sph(cart, 0.13 + r() * 0.13, M(i % 3 ? "#17191D" : "#262A30", 0.55),
      (r() - 0.5) * 1.45, 1.48 + r() * 0.22, (r() - 0.5) * 0.78, 0.8);
  }
  const wheels: THREE.Group[] = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const wheel = new THREE.Group();
    wheel.position.set(sx * 0.62, 0.34, sz * 0.46);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.055, 10, 24), M("#33373D", 0.45));
    rim.castShadow = true; wheel.add(rim);
    for (let i = 0; i < 4; i++) {
      const spoke = box(wheel, 0.58, 0.06, 0.05, M("#4A4E55", 0.45), 0, 0, 0);
      spoke.rotation.z = (i / 4) * Math.PI;
    }
    cyl(wheel, 0.09, 0.09, 0.12, M("#22262C", 0.45), 0, 0, 0, 12).rotation.x = Math.PI / 2;
    cart.add(wheel); wheels.push(wheel);
  }
  for (const sx of [-1, 1]) {
    const axle = cyl(cart, 0.05, 0.05, 1.0, M("#33373D", 0.45), sx * 0.62, 0.34, 0, 10);
    axle.rotation.x = Math.PI / 2;
  }
  const update = (t: number) => {
    const k = tri(t / 11);
    const x = (k - 0.5) * 2 * travel;
    cart.position.x = x;
    cart.position.y = Math.abs(Math.sin(t * 7.3)) * 0.018;
    cart.rotation.z = Math.sin(t * 7.3) * 0.006;
    // Wheel angle from travelled distance, sign follows direction.
    const dir = frac(t / 11) < 0.5 ? 1 : -1;
    for (const w of wheels) w.rotation.z = -x / 0.30 + dir * 0.0;
  };
  return { g, update };
}

// ---------------------------------------------------------------- ENV builders
// ENV_HUTAN_BARITO: layered rainforest edge. Motions: canopy sway,
// falling leaves, drifting mist, dust/fireflies.
export const makeEnvHutanBarito = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  groundSlab(g, 13, 9, "grass", 0, -0.6);
  // Dirt path through the middle where characters walk on land.
  const path = box(g, 2.6, 0.05, 8.6, MT(groundTex("dirt")), 0.2, 0.03, -0.4);
  path.castShadow = false;
  const treeSpots: Array<[number, number, number, number]> = [
    [-4.6, -3.0, 6.4, 11], [-2.7, -3.6, 7.2, 12], [0.4, -3.9, 6.8, 13],
    [3.1, -3.5, 7.4, 14], [5.0, -2.8, 6.2, 15], [-5.4, -0.6, 5.6, 16],
    [5.6, -0.4, 5.9, 17], [-3.9, 1.6, 4.6, 18], [4.3, 1.8, 4.9, 19],
  ];
  for (const [x, z, h, seed] of treeSpots) ups.push(rainTree(g, x, z, h, seed));
  const r = rng(23);
  for (let i = 0; i < 14; i++) {
    const x = (r() - 0.5) * 11;
    if (Math.abs(x - 0.2) < 1.7) continue;
    bush(g, x, -2.6 + r() * 4.6, 0.8 + r() * 0.8, 30 + i);
  }
  // Foreground framing leaves, near-camera layer top corners.
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      sph(g, 0.55 + r() * 0.3, M(i % 2 ? "#2C5A2A" : "#386E34"),
        sx * (3.6 + r() * 1.2), 4.6 + r() * 1.1, 2.6, 0.7);
    }
  }
  // Fallen log and rocks on the path edge.
  const log = cyl(g, 0.24, 0.28, 2.6, MT(woodTex(true)), -2.3, 0.26, 0.9, 12);
  log.rotation.z = Math.PI / 2; log.rotation.y = 0.4;
  for (let i = 0; i < 6; i++) sph(g, 0.22 + r() * 0.2, M("#6E6A62"), 1.9 + r() * 1.6, 0.14, -1.8 + r() * 3.4, 0.7);
  ups.push(fallingLeaves(g, 26, { x: 10, z: 6, top: 6.2 }, 37));
  ups.push(mistSheets(g, 5, 12, 41));
  ups.push(dustMotes(g, 30, { x: 9, y: 3.6, z: 5 }, 43, "#FFE9A8", 0.04));
  return asset(g, 11.5, 7.4, 8, combine(ups));
};

// ENV_SUNGAI_BARITO: wide river, clear land banks front and back,
// jukung crossing. Characters stand on the near bank or dock, never on
// water. Motions: water scroll + ripple rings + foam drift, jukung
// travel with rowing paddle and wake, bank trees sway, falling leaves.
export const makeEnvSungaiBarito = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  // Near bank (foreground land) and far bank, water between.
  groundSlab(g, 13, 3.0, "grass", 0, 3.9, 0.22);
  groundSlab(g, 13, 2.6, "grass", 0, -4.9, 0.30);
  groundSlab(g, 13, 0.9, "sand", 0, 2.35, 0.10);
  groundSlab(g, 13, 0.9, "sand", 0, -3.45, 0.14);
  ups.push(waterSurface(g, 13, 5.6, 0, 0.02, -0.55, 59));
  // Wooden dock on the near bank reaching over the water edge.
  for (let i = 0; i < 7; i++) box(g, 0.34, 0.09, 2.9, MT(woodTex()), -2.6 + i * 0.37, 0.42, 1.55);
  for (const sx of [-3.6, -1.5]) for (const sz of [0.35, 2.7]) {
    cyl(g, 0.09, 0.11, 0.85, MT(woodTex(true)), sx, 0.05, sz, 9);
  }
  crate(g, -3.9, 0.72, 3.3, 0.72, 0.15);
  sack(g, -3.0, 0.44, 3.55, 0.85);
  barrel(g, 3.4, 3.4, 1);
  // Far bank rainforest wall.
  const farTrees: Array<[number, number, number, number]> = [
    [-5.2, -4.6, 6.0, 61], [-3.2, -5.0, 6.8, 62], [-0.8, -4.8, 6.3, 63],
    [1.8, -5.1, 7.0, 64], [4.2, -4.7, 6.1, 65], [5.9, -4.4, 5.5, 66],
  ];
  for (const [x, z, h, seed] of farTrees) {
    const sway = rainTree(g, x, z, h, seed);
    ups.push(sway);
  }
  ups.push(rainTree(g, 5.3, 3.2, 5.2, 67));
  ups.push(rainTree(g, -5.6, 3.4, 4.8, 68));
  bush(g, 2.4, 4.0, 1.1, 71);
  bush(g, -1.8, -3.6, 1.0, 72);
  // Reeds at the water edge swaying.
  const reeds: THREE.Mesh[] = [];
  const r = rng(73);
  for (let i = 0; i < 26; i++) {
    const x = (r() - 0.5) * 11.5;
    const z = i % 2 ? 2.05 + r() * 0.3 : -3.15 - r() * 0.3;
    const reed = cone(g, 0.05, 0.95 + r() * 0.5, M(i % 2 ? "#4C7A34" : "#5E8A3A"), x, 0.45, z, 6);
    reeds.push(reed);
  }
  // Jukung crossing the river, ping-pong so it never jumps.
  const boat = jukungBoat(1.32);
  boat.g.position.set(0, 0.06, -0.55);
  g.add(boat.g);
  ups.push((t) => {
    const k = tri(t / 16);
    boat.g.position.x = (k - 0.5) * 7.6;
    boat.g.rotation.y = frac(t / 16) < 0.5 ? 0 : Math.PI;
    boat.update(t);
    reeds.forEach((reed, i) => { reed.rotation.z = Math.sin(t * 1.6 + i * 1.3) * 0.09; });
  });
  ups.push(fallingLeaves(g, 14, { x: 10, z: 5, top: 5.6 }, 79));
  return asset(g, 12.5, 7.2, 9, combine(ups));
};

// ENV_TAMBANG_PENGARON: Oranje Nassau coal mine. Motions: coal cart
// travel with rotating wheels, chimney smoke, Dutch flag wave, dust.
export const makeEnvTambangPengaron = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  groundSlab(g, 13, 9, "dirt", 0, -0.6);
  // Mine hill with dark tunnel mouth and timber frame, back left.
  const hill = sph(g, 3.4, M("#4E5E3A"), -3.6, -0.7, -3.4, 0.78);
  hill.scale.x = 1.25;
  sph(g, 2.4, M("#445434"), -1.4, -0.9, -3.9, 0.8);
  box(g, 2.35, 2.6, 0.5, M("#14100C"), -3.6, 1.3, -1.85);
  for (const sx of [-1, 1]) box(g, 0.32, 2.9, 0.34, MT(woodTex(true)), -3.6 + sx * 1.28, 1.45, -1.78);
  box(g, 2.9, 0.36, 0.36, MT(woodTex(true)), -3.6, 2.95, -1.78);
  const sign = box(g, 2.3, 0.62, 0.08, MT(wideTextTex("antSignPengaron", ["PENGARON"], "#2E1C0E", "#F5D98A")), -3.6, 3.58, -1.80);
  void sign;
  // Warehouse and chimney, back right.
  warehouse(g, 3.7, -3.1, 4.4, 2.7, 3.0, -0.10);
  cyl(g, 0.34, 0.46, 3.6, M("#7A4A3A", 0.8), 5.9, 1.8, -3.6, 16);
  cyl(g, 0.44, 0.40, 0.4, M("#5E382C", 0.8), 5.9, 3.75, -3.6, 16);
  const smoke = smokeColumn(0.9, 83, "#7E8286", 3.8);
  smoke.g.position.set(5.9, 3.95, -3.6); g.add(smoke.g);
  ups.push(smoke.update);
  // Coal piles and sacks.
  const r = rng(89);
  for (const [px, pz, ps] of [[1.2, -2.2, 1.5], [2.6, -1.4, 1.05], [-0.6, -2.8, 0.9]] as Array<[number, number, number]>) {
    cone(g, ps, ps * 0.85, M("#1B1E23", 0.6), px, ps * 0.42, pz, 18);
    for (let i = 0; i < 10; i++) {
      sph(g, 0.11 + r() * 0.1, M("#262A30", 0.55), px + (r() - 0.5) * ps * 1.5, 0.12 + r() * ps * 0.4, pz + (r() - 0.5) * ps, 0.8);
    }
  }
  sack(g, 1.9, 0, 1.9, 0.9, "#4A4238");
  sack(g, 2.7, 0, 2.2, 0.8, "#554A3E");
  sack(g, 3.4, 0, 1.7, 0.95, "#4A4238");
  sack(g, -1.9, 0, 2.4, 0.85, "#554A3E");
  crate(g, -4.9, 0.4, 1.6, 0.8, 0.2);
  crate(g, -4.85, 1.15, 1.55, 0.65, -0.12);
  crate(g, 4.9, 0.4, 1.9, 0.8, -0.18);
  barrel(g, -4.0, 2.1, 1);
  barrel(g, -3.25, 2.45, 0.9);
  barrel(g, 5.7, 2.3, 0.95);
  // Timber stack, spare rails and rocks fill the bare foreground dirt.
  for (let i = 0; i < 4; i++) {
    const beam = cyl(g, 0.13, 0.15, 2.6, MT(woodTex(true)), -5.6 + (i % 2) * 0.3, 0.16 + Math.floor(i / 2) * 0.27, -0.4, 9);
    beam.rotation.z = Math.PI / 2; beam.rotation.y = 0.08;
  }
  for (let i = 0; i < 7; i++) sph(g, 0.16 + r() * 0.18, M("#5E564C"), -5.8 + r() * 11.6, 0.12, 2.9 + r() * 0.9, 0.7);
  bush(g, -6.0, 0.9, 0.95, 105);
  bush(g, 0.4, -3.6, 0.9, 106);
  // Rails and moving coal cart across the foreground.
  const cart = coalCart(1.12, 2.9, 97);
  cart.g.position.set(0, 0, 0.75);
  g.add(cart.g);
  ups.push(cart.update);
  // Dutch flag on a tall pole by the warehouse.
  ups.push(flagOnPole(g, 1.35, -2.9, 5.6, ["#B82A2A", "#F6F1E2", "#2A3E7A"], 1.85, 1.12));
  // Background trees and dust.
  ups.push(rainTree(g, -6.0, -3.8, 5.6, 101));
  ups.push(rainTree(g, 6.4, 1.6, 4.3, 102));
  ups.push(dustMotes(g, 26, { x: 10, y: 2.8, z: 5 }, 103, "#D8C4A0", 0.045));
  return asset(g, 12.5, 7.6, 8.5, combine(ups));
};

// ENV_BENTENG_HUTAN: forest fort exterior. Palisade with gate, watch-
// tower, huts, campfire, Banjar yellow banner. Motions: campfire
// flicker + sparks + smoke, banner wave, falling leaves, mist, dust.
// Interior is the separate ENV_PONDOK_KOMANDO builder below.
export const makeEnvBentengHutan = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  groundSlab(g, 13, 9, "grass", 0, -0.6);
  groundSlab(g, 7.5, 5.5, "dirt", 0, -0.7, 0.03);
  // Back and side palisades, gate gap front centre.
  palisade(g, [-5.6, -3.3], [5.6, -3.3], 2.9, 107);
  palisade(g, [-5.6, -3.3], [-5.6, 1.9], 2.9, 108);
  palisade(g, [5.6, -3.3], [5.6, 1.9], 2.9, 109);
  palisade(g, [-5.6, 1.9], [-1.15, 1.9], 2.9, 110);
  palisade(g, [1.15, 1.9], [5.6, 1.9], 2.9, 111);
  // Gate posts and crossbeam.
  for (const sx of [-1, 1]) cyl(g, 0.17, 0.20, 3.6, MT(woodTex(true)), sx * 1.15, 1.8, 1.9, 11);
  box(g, 2.9, 0.26, 0.26, MT(woodTex(true)), 0, 3.55, 1.9);
  watchtower(g, -4.3, -2.2, 3.4);
  hut(g, 3.6, -2.0, 3.0, 2.0, 2.4, -0.12);
  hut(g, -3.4, 0.4, 2.4, 1.7, 2.0, 0.35);
  // Campfire centre with log benches.
  ups.push(campfire(g, 0.3, -0.5, 1.15, 113));
  for (const [bx, bz, ry] of [[-1.5, -0.5, Math.PI / 2], [2.1, -0.5, Math.PI / 2], [0.3, 0.95, 0]] as Array<[number, number, number]>) {
    const bench = cyl(g, 0.19, 0.19, 1.9, MT(woodTex()), bx, 0.24, bz, 11);
    bench.rotation.z = Math.PI / 2; bench.rotation.y = ry;
  }
  // Plain yellow Banjar banner by the gate (no official emblem claim).
  ups.push(flagOnPole(g, 2.0, 1.55, 5.0, ["#E8B81E"], 1.6, 1.0));
  // Spear rack and crates.
  for (let i = 0; i < 4; i++) {
    const spear = cyl(g, 0.03, 0.035, 2.3, MT(woodTex()), 4.9 + i * 0.22, 1.12, 0.6, 7);
    spear.rotation.z = 0.16;
    cone(g, 0.07, 0.34, M("#8E949C", 0.35), 4.9 + i * 0.22 - 0.19, 2.36, 0.6, 8);
  }
  crate(g, -2.2, 0.4, 1.2, 0.8, 0.1);
  barrel(g, -3.1, 1.35, 0.95);
  // Forest wall behind the palisade.
  for (const [x, z, h, seed] of [[-5.8, -4.6, 6.6, 127], [-2.6, -5.0, 7.2, 128], [0.8, -4.9, 6.7, 129], [4.0, -4.7, 7.0, 130], [6.2, -4.2, 6.0, 131]] as Array<[number, number, number, number]>) {
    ups.push(rainTree(g, x, z, h, seed));
  }
  ups.push(fallingLeaves(g, 20, { x: 10, z: 6, top: 6.0 }, 137));
  ups.push(mistSheets(g, 4, 11, 139));
  ups.push(dustMotes(g, 22, { x: 9, y: 3.2, z: 5 }, 149, "#FFE9A8", 0.04));
  return asset(g, 12.5, 7.8, 9, combine(ups));
};

// ENV_PONDOK_KOMANDO: command hut interior, real room. Wood plank walls
// fill the frame, side window glow, oil lamp flicker on the map table,
// sick bed corner, hanging herbs. Motions: lamp flicker, curtain sway,
// dust motes, map paper flutter.
export const makeEnvPondokKomando = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  roomShell(g, { roomHalf: 3.7, backZ: -2.3, frontZ: 4.9, ceilY: 4.0, backW: 15, backH: 5.8, dark: true });
  sideWindow(g, -1, 3.7, -0.6, 2.55, 1.35, 1.9, "#F2C878");
  sideWindow(g, 1, 3.7, 0.9, 2.55, 1.1, 1.6, "#E8B868");
  // Back wall: pinned map panel and hanging yellow banner cloth.
  box(g, 2.5, 2.5, 0.10, MT(woodTex(true)), -1.55, 2.75, -2.12);
  const mapPanel = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3), MT(mapTex()));
  mapPanel.position.set(-1.55, 2.75, -2.05); g.add(mapPanel);
  const notice = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.06), MT(paperTex("antNoticePondok")));
  notice.position.set(0.55, 2.85, -2.14); notice.rotation.z = -0.04; g.add(notice);
  const banner = flagMesh(1.35, 1.9, ["#E8B81E"], 0.05);
  banner.m.position.set(2.05, 2.95, -2.02); banner.m.rotation.y = Math.PI;
  g.add(banner.m);
  ups.push(banner.update);
  // Map table centre with lamp, scrolls and compass.
  const table = makePropMejaPeta();
  table.g.position.set(0.1, 0.16, -0.35);
  table.g.rotation.y = 0.10;
  g.add(table.g);
  ups.push(table.update);
  // Sick bed along the right wall.
  const bed = makePropRanjangSakit();
  bed.g.position.set(2.45, 0.16, -1.15);
  bed.g.rotation.y = -Math.PI / 2;
  bed.g.scale.setScalar(0.92);
  g.add(bed.g);
  ups.push(bed.update);
  // Crates, sacks, spear rack left foreground (near layer).
  crate(g, -2.9, 0.56, 1.7, 0.85, 0.15);
  crate(g, -2.85, 1.36, 1.65, 0.7, -0.1);
  sack(g, -2.0, 0.16, 2.15, 0.9);
  barrel(g, 3.05, 1.9, 1.05);
  for (let i = 0; i < 3; i++) {
    const spear = cyl(g, 0.028, 0.033, 2.5, MT(woodTex()), 3.25, 1.35, 0.55 + i * 0.24, 7);
    spear.rotation.z = 0.14;
    cone(g, 0.065, 0.32, M("#8E949C", 0.35), 3.08, 2.66, 0.55 + i * 0.24, 8);
  }
  // Woven rug under the table.
  const rug = box(g, 3.6, 0.04, 2.7, MT(carpetTex()), 0.1, 0.19, -0.2);
  rug.castShadow = false;
  // Hanging herbs and lamp from a beam.
  for (let i = 0; i < 3; i++) {
    cyl(g, 0.018, 0.018, 0.7, M("#8A7A5A"), -2.6 + i * 0.55, 3.55, 0.6, 6);
    cone(g, 0.20, 0.55, M(i % 2 ? "#4C6E34" : "#5E7A3A"), -2.6 + i * 0.55, 2.95, 0.6, 9).rotation.x = Math.PI;
  }
  ups.push(hangingLamp(g, 0.1, 0.9, 4.0, 0.75));
  ups.push(dustMotes(g, 26, { x: 6.4, y: 3.0, z: 5.5 }, 151, "#FFE0A0", 0.032));
  return asset(g, 8.2, 4.6, 7.2, combine(ups));
};

// ENV_ISTANA_BANJAR: Banjar palace interior, real room filling the
// frame. Carved pillars, throne on dais, carpet runner, big back
// windows with moving curtains, hanging lamps, yellow banners.
// Motions: curtains wave, hanging lamps sway + flicker, banner wave,
// dust motes.
export const makeEnvIstanaBanjar = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  roomShell(g, { roomHalf: 4.3, backZ: -2.9, frontZ: 5.1, ceilY: 4.9, backW: 16, backH: 6.6 });
  // Big back windows flanking the throne, curtains moving.
  ups.push(backWindowCurtains(g, -2.85, 3.0, -2.72, 1.9, 2.9));
  ups.push(backWindowCurtains(g, 2.85, 3.0, -2.72, 1.9, 2.9));
  sideWindow(g, -1, 4.3, 0.4, 2.9, 1.5, 2.6, "#F7DEA8");
  sideWindow(g, 1, 4.3, 0.4, 2.9, 1.5, 2.6, "#F7DEA8");
  // Carved pillars: stacked rings and capital, two rows.
  for (const sx of [-1, 1]) for (const pz of [-1.4, 1.3]) {
    const px = sx * 3.15;
    cyl(g, 0.30, 0.36, 0.5, MT(woodTex(true)), px, 0.41, pz, 14);
    cyl(g, 0.21, 0.25, 3.5, MT(plankWallTex(true)), px, 2.4, pz, 14);
    for (const ry of [1.1, 2.2, 3.3]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.055, 8, 20), M("#C9A227", 0.45));
      ring.rotation.x = Math.PI / 2; ring.position.set(px, ry, pz); ring.castShadow = true; g.add(ring);
    }
    box(g, 0.72, 0.34, 0.72, MT(woodTex(true)), px, 4.32, pz);
  }
  // Throne on a stepped dais, centre back.
  box(g, 3.4, 0.28, 2.2, MT(woodTex(true)), 0, 0.30, -1.85);
  box(g, 2.7, 0.28, 1.8, MT(woodTex()), 0, 0.58, -1.95);
  const throne = makePropTakhta();
  throne.g.position.set(0, 0.72, -2.05);
  g.add(throne.g);
  ups.push(throne.update);
  // Carpet runner from camera to dais.
  const runnerTex = carpetTex().clone(); runnerTex.repeat.set(1, 2.4); runnerTex.needsUpdate = true;
  const runner = box(g, 2.2, 0.045, 6.4, MT(runnerTex), 0, 0.19, 1.0);
  runner.castShadow = false;
  // Yellow banners hanging between pillars (plain, no emblem claim).
  for (const sx of [-1, 1]) {
    const banner = flagMesh(0.95, 2.1, ["#E8B81E"], 0.045);
    banner.m.position.set(sx * 3.15, 3.35, -0.05);
    banner.m.rotation.y = Math.PI;
    g.add(banner.m);
    ups.push(banner.update);
    const rod = cyl(g, 0.035, 0.035, 1.3, M("#C9A227", 0.4), sx * 3.15, 4.45, -0.05, 9);
    rod.rotation.z = Math.PI / 2;
  }
  // Side tables with oil lamps, document chest.
  for (const sx of [-1, 1]) {
    box(g, 1.15, 0.12, 0.8, MT(woodTex(true)), sx * 2.35, 0.98, -1.5);
    for (const lx of [-0.45, 0.45]) for (const lz of [-0.28, 0.28]) {
      cyl(g, 0.05, 0.06, 0.85, MT(woodTex(true)), sx * 2.35 + lx, 0.58, -1.5 + lz, 8);
    }
    ups.push(oilLampMesh(g, sx * 2.35, 1.04, -1.5, 1.15, true));
  }
  crate(g, -3.5, 0.62, 2.6, 0.95, 0.12);
  sack(g, 3.55, 0.16, 2.7, 0.95, "#C2A468");
  ups.push(hangingLamp(g, -1.6, 0.7, 4.9, 0.95));
  ups.push(hangingLamp(g, 1.6, 0.7, 4.9, 0.95));
  ups.push(dustMotes(g, 30, { x: 7.4, y: 3.8, z: 6 }, 157, "#FFE9B0", 0.034));
  return asset(g, 9.4, 5.6, 8, combine(ups));
};

// ENV_PELABUHAN: Banjarmasin dock. Wooden pier and warehouse on land,
// sacks and crates, Dutch steamship smoking on the river behind.
// Characters walk the dock, never the water. Motions: water scroll +
// ripples, steamship bob + smoke + flag, jukung paddle at the dock,
// falling leaves.
export const makeEnvPelabuhan = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  groundSlab(g, 13, 4.6, "dirt", 0, 2.9, 0.30);
  groundSlab(g, 13, 1.0, "sand", 0, 0.75, 0.12);
  ups.push(waterSurface(g, 13, 5.6, 0, 0.02, -2.6, 163));
  // Dock planks over the water edge, posts down into the river.
  for (let i = 0; i < 16; i++) box(g, 0.42, 0.10, 2.6, MT(woodTex(i % 2 === 0)), -3.4 + i * 0.45, 0.52, 0.35);
  for (const px of [-3.6, -1.2, 1.2, 3.6]) for (const pz of [-0.75, 1.45]) {
    cyl(g, 0.10, 0.12, 1.15, MT(woodTex(true)), px, 0.0, pz, 9);
  }
  warehouse(g, -3.9, 3.4, 4.6, 3.0, 3.2, 0.14);
  hut(g, 4.6, 3.6, 2.8, 2.1, 2.4, -0.2);
  // Trade goods stacked on the dock and shore.
  crate(g, 2.5, 0.95, 1.15, 0.85, 0.1);
  crate(g, 2.55, 1.78, 1.1, 0.72, -0.14);
  crate(g, 3.5, 0.92, 1.3, 0.8, 0.3);
  sack(g, 1.35, 0.57, 1.25, 0.95);
  sack(g, 0.55, 0.57, 1.45, 0.85, "#C8AE7A");
  sack(g, -1.7, 0.46, 2.5, 1.0);
  sack(g, -0.8, 0.46, 2.75, 0.9, "#A88A5C");
  barrel(g, -2.7, 2.4, 1.05);
  barrel(g, -3.35, 2.75, 0.95);
  // Mooring posts with rope coils.
  for (const px of [-3.2, 3.3]) {
    cyl(g, 0.11, 0.13, 1.0, MT(woodTex(true)), px, 0.85, -0.55, 10);
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.07, 8, 20), M("#A88A5C"));
    coil.rotation.x = Math.PI / 2; coil.position.set(px, 0.62, -0.55); coil.castShadow = true; g.add(coil);
  }
  // Steamship on the river behind, smoke rising.
  const ship = steamship(1.18, 167);
  ship.g.position.set(0.9, 0.04, -4.1);
  ship.g.rotation.y = 0.10;
  g.add(ship.g);
  ups.push(ship.update);
  // Jukung moored at the dock, paddle resting and rocking.
  const boat = jukungBoat(0.95);
  boat.g.position.set(-2.5, 0.05, -1.35);
  boat.g.rotation.y = 0.22;
  g.add(boat.g);
  ups.push(boat.update);
  // Dutch flag over the warehouse.
  ups.push(flagOnPole(g, -1.15, 3.0, 5.4, ["#B82A2A", "#F6F1E2", "#2A3E7A"], 1.8, 1.08, 0.3));
  ups.push(rainTree(g, 6.1, 2.6, 5.4, 173));
  ups.push(fallingLeaves(g, 12, { x: 10, z: 5, top: 5.4 }, 179));
  return asset(g, 12.5, 7.6, 9.5, combine(ups));
};

// ENV_BARAS_KUNING: last fort 1905, damaged palisade and leaning
// watchtower at dusk. Motions: ember campfire flicker + sparks, slow
// banner wave, falling leaves, thin smoke and mist, dust.
export const makeEnvBarasKuning = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  groundSlab(g, 13, 9, "dirt", 0, -0.6);
  groundSlab(g, 8, 6, "grass", 0, -0.9, 0.02);
  // Low dusk sun disc behind the treeline, warm rim cue for staging.
  const sun = new THREE.Mesh(new THREE.CircleGeometry(1.15, 36),
    new THREE.MeshBasicMaterial({ color: "#F58A3C", transparent: true, opacity: 0.92 }));
  sun.position.set(-3.4, 4.6, -6.4); g.add(sun);
  const sunGlow = new THREE.Mesh(new THREE.CircleGeometry(1.85, 36),
    new THREE.MeshBasicMaterial({ color: "#F5A85C", transparent: true, opacity: 0.30, depthWrite: false }));
  sunGlow.position.set(-3.4, 4.6, -6.5); g.add(sunGlow);
  palisade(g, [-5.6, -3.3], [5.6, -3.3], 2.9, 181, { damaged: true, gap: [0.58, 0.70] });
  palisade(g, [-5.6, -3.3], [-5.6, 1.9], 2.9, 182, { damaged: true });
  palisade(g, [5.6, -3.3], [5.6, 1.9], 2.9, 183, { damaged: true });
  palisade(g, [-5.6, 1.9], [-1.15, 1.9], 2.9, 184, { damaged: true });
  palisade(g, [1.15, 1.9], [5.6, 1.9], 2.9, 185, { damaged: true, gap: [0.45, 0.62] });
  for (const sx of [-1, 1]) {
    const post = cyl(g, 0.17, 0.20, 3.6, MT(woodTex(true)), sx * 1.15, 1.8, 1.9, 11);
    if (sx > 0) post.rotation.z = 0.06;
  }
  const beam = box(g, 2.9, 0.26, 0.26, MT(woodTex(true)), 0.1, 3.5, 1.9);
  beam.rotation.z = -0.05;
  watchtower(g, -4.3, -2.2, 3.4, true);
  hut(g, 3.6, -2.0, 3.0, 2.0, 2.4, -0.12, true);
  hut(g, -3.2, 0.5, 2.4, 1.7, 2.0, 0.4, true);
  // Fallen palisade logs and rubble.
  const r = rng(191);
  for (let i = 0; i < 5; i++) {
    const log = cyl(g, 0.13, 0.16, 2.2 + r() * 0.8, MT(woodTex(true)), 2.2 + r() * 2.6, 0.16, 0.9 + r() * 1.2, 9);
    log.rotation.z = Math.PI / 2; log.rotation.y = r() * 1.2;
  }
  for (let i = 0; i < 8; i++) sph(g, 0.18 + r() * 0.18, M("#6E6258"), (r() - 0.5) * 9, 0.12, -1 + r() * 3.2, 0.7);
  ups.push(campfire(g, 0.2, -0.6, 0.95, 193));
  ups.push(flagOnPole(g, 2.0, 1.55, 4.8, ["#E8B81E"], 1.5, 0.95));
  for (const [x, z, h, seed] of [[-5.9, -4.7, 6.8, 197], [-2.4, -5.1, 7.4, 198], [1.0, -5.0, 6.9, 199], [4.2, -4.8, 7.1, 200], [6.3, -4.3, 6.2, 201]] as Array<[number, number, number, number]>) {
    ups.push(rainTree(g, x, z, h, seed, "#3A5230"));
  }
  ups.push(fallingLeaves(g, 22, { x: 10, z: 6, top: 5.8 }, 211));
  ups.push(mistSheets(g, 4, 11, 223, "#F0D8BC"));
  ups.push((t) => {
    sun.position.y = 4.6 + Math.sin(t * 0.22) * 0.06;
    (sunGlow.material as THREE.MeshBasicMaterial).opacity = 0.27 + Math.sin(t * 0.8) * 0.05;
  });
  return asset(g, 12.5, 7.8, 9, combine(ups));
};

// ENV_PETA_KALIMANTAN: locator map panel, 2 to 4 seconds on screen.
// Canvas texture map: recognisable Kalimantan shape, Barito river,
// dots and labels for Banjarmasin, Pengaron, Muara Teweh, strong
// land-sea contrast, north arrow and scale bar. Motions: pulsing
// rings on the three dots, route dots travelling up the Barito,
// compass needle swing.
export const makeEnvPetaKalimantan = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  // Wooden easel stand.
  for (const sx of [-1, 1]) {
    const leg = box(g, 0.18, 5.6, 0.18, MT(woodTex(true)), sx * 2.15, 2.5, -0.35);
    leg.rotation.x = 0.10;
    const back = box(g, 0.16, 5.2, 0.16, MT(woodTex(true)), sx * 2.15, 2.3, -1.15);
    back.rotation.x = -0.34;
  }
  box(g, 5.6, 0.22, 0.30, MT(woodTex(true)), 0, 0.95, 0.02);
  // Framed map panel, square canvas on a square plane (no squash).
  box(g, 5.5, 5.5, 0.16, MT(woodTex(true)), 0, 3.85, -0.10);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), MT(mapTex()));
  panel.position.set(0, 3.85, 0.0); panel.receiveShadow = true; g.add(panel);
  // Canvas u/v to panel local coordinates.
  const toPanel = (u: number, v: number): [number, number] => [
    ((62 + u * 900) / 1024 - 0.5) * 5.2,
    3.85 + (0.5 - (62 + v * 900) / 1024) * 5.2,
  ];
  // Pulsing rings over the three location dots.
  const ringSpots = [MAP_POINTS.banjarmasin, MAP_POINTS.pengaron, MAP_POINTS.muaraTeweh];
  const rings: Array<{ m: THREE.Mesh; off: number }> = [];
  ringSpots.forEach(([u, v], i) => {
    const [x, y] = toPanel(u, v);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.21, 32),
      new THREE.MeshBasicMaterial({ color: "#FFD84D", transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide }));
    ring.position.set(x, y, 0.06); ring.castShadow = false; g.add(ring);
    rings.push({ m: ring, off: i / 3 });
  });
  // Route dots travelling from Banjarmasin up the Barito to Muara Teweh.
  const routeDots: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const dotMesh = sph(g, 0.055, new THREE.MeshBasicMaterial({ color: "#FFF2B8" }), 0, 0, 0.07);
    dotMesh.castShadow = false; routeDots.push(dotMesh);
  }
  const routePts = [...BARITO_PATH].reverse().map(([u, v]) => toPanel(u, v));
  const routeAt = (k: number): [number, number] => {
    const seg = Math.min(routePts.length - 2, Math.floor(k * (routePts.length - 1)));
    const f = k * (routePts.length - 1) - seg;
    const a = routePts[seg], b = routePts[seg + 1];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  };
  // Compass rose on the easel shelf, needle swinging.
  const compass = new THREE.Group(); compass.position.set(2.35, 1.22, 0.25); g.add(compass);
  cyl(compass, 0.34, 0.38, 0.14, M("#C9A227", 0.4), 0, 0, 0, 24);
  const needle = box(compass, 0.07, 0.05, 0.56, M("#B82A2A", 0.45), 0, 0.10, 0);
  needle.geometry.translate(0, 0, -0.14);
  ups.push(dustMotes(g, 16, { x: 6, y: 4.5, z: 3 }, 227, "#FFE9B0", 0.03));
  ups.push((t) => {
    for (const ring of rings) {
      const k = frac(t * 0.55 + ring.off);
      const sc = 0.7 + k * 1.9;
      ring.m.scale.set(sc, sc, 1);
      (ring.m.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - k);
    }
    routeDots.forEach((dotMesh, i) => {
      const k = frac(t * 0.16 + i / routeDots.length);
      const [x, y] = routeAt(k);
      dotMesh.position.set(x, y, 0.07);
      const sc = 0.8 + Math.sin(k * Math.PI) * 0.7;
      dotMesh.scale.setScalar(sc);
    });
    needle.rotation.y = Math.sin(t * 1.4) * 0.55 + Math.sin(t * 3.7) * 0.10;
  });
  return asset(g, 6.2, 6.9, 2.2, combine(ups));
};

// ---------------------------------------------------------------- PROP builders
export const makePropGerobakBatuBara = (): Asset3D => {
  const g = new THREE.Group();
  const cart = coalCart(1.25, 2.4, 229);
  g.add(cart.g);
  const dust = dustMotes(g, 14, { x: 6, y: 1.8, z: 2.5 }, 233, "#D8C4A0", 0.04);
  return asset(g, 8.6, 2.6, 2.6, combine([cart.update, dust]));
};

export const makePropKapalUap = (): Asset3D => {
  const g = new THREE.Group();
  const water = waterSurface(g, 11, 5.2, 0, 0.0, 0, 239);
  const ship = steamship(1.25, 241);
  ship.g.position.set(0, 0.05, -0.3);
  g.add(ship.g);
  return asset(g, 9.6, 6.4, 5.4, combine([water, ship.update]));
};

export const makePropPerahuJukung = (): Asset3D => {
  const g = new THREE.Group();
  const water = waterSurface(g, 9.2, 5.4, 0, 0.0, 0, 251);
  const boat = jukungBoat(1.68);
  boat.g.position.set(0, 0.06, 0);
  g.add(boat.g);
  // Bank edge in front so the boat reads moored at land, not floating
  // in void; characters board from this bank.
  groundSlab(g, 9.2, 1.6, "sand", 0, 3.1, 0.10);
  bush(g, -3.8, 3.2, 0.9, 257);
  bush(g, 3.9, 3.3, 0.8, 258);
  return asset(g, 8.6, 3.7, 6.2, combine([water, boat.update]));
};

export const makePropBenderaBelanda = (): Asset3D => {
  const g = new THREE.Group();
  groundSlab(g, 4.6, 3.2, "dirt", 0, 0);
  cyl(g, 0.55, 0.7, 0.5, M("#6E6A62"), -1.15, 0.25, 0, 14);
  const wave = flagOnPole(g, -1.15, 0, 4.6, ["#B82A2A", "#F6F1E2", "#2A3E7A"], 2.5, 1.5, 0.45);
  const dust = dustMotes(g, 12, { x: 4.5, y: 3.4, z: 2.5 }, 263);
  return asset(g, 4.4, 5.4, 2.4, combine([wave, dust]));
};

// Plain yellow Banjar banner. No official emblem is claimed or drawn;
// fact check on banner colour stays open per ASSET_FIRST_PHASE1.
export const makePropBenderaBanjar = (): Asset3D => {
  const g = new THREE.Group();
  groundSlab(g, 4.6, 3.2, "grass", 0, 0);
  cyl(g, 0.55, 0.7, 0.5, M("#6E6A62"), -1.15, 0.25, 0, 14);
  const wave = flagOnPole(g, -1.15, 0, 4.6, ["#E8B81E"], 2.5, 1.5, 0.45);
  const leaves = fallingLeaves(g, 10, { x: 4.5, z: 3, top: 4.6 }, 269);
  return asset(g, 4.4, 5.4, 2.4, combine([wave, leaves]));
};

export const makePropApiUnggun = (): Asset3D => {
  const g = new THREE.Group();
  groundSlab(g, 4.8, 3.6, "dirt", 0, 0);
  const fire = campfire(g, 0, 0, 1.5, 271);
  for (const [bx, bz, ry] of [[-1.9, 0, Math.PI / 2], [1.9, 0, Math.PI / 2]] as Array<[number, number, number]>) {
    const bench = cyl(g, 0.20, 0.20, 2.0, MT(woodTex()), bx, 0.24, bz, 11);
    bench.rotation.z = Math.PI / 2; bench.rotation.y = ry;
  }
  return asset(g, 4.8, 4.2, 3.6, fire);
};

export const makePropLampuMinyak = (): Asset3D => {
  const g = new THREE.Group();
  // Small side table so the lamp sits at a readable height.
  box(g, 1.5, 0.12, 1.1, MT(woodTex(true)), 0, 0.92, 0);
  for (const lx of [-0.6, 0.6]) for (const lz of [-0.4, 0.4]) {
    cyl(g, 0.06, 0.07, 0.9, MT(woodTex(true)), lx, 0.45, lz, 9);
  }
  const lamp = oilLampMesh(g, 0, 0.98, 0, 2.1, true);
  const dust = dustMotes(g, 12, { x: 2.6, y: 2.2, z: 2 }, 277, "#FFE0A0", 0.028);
  return asset(g, 2.6, 3.1, 2.2, combine([lamp, dust]));
};

export const makePropRanjangSakit = (): Asset3D => {
  const g = new THREE.Group();
  // Wood frame, headboard, mattress, pillow, blanket that rises and
  // falls with breathing (sick scene, CHARACTER_ANIMATION_SPEC S10).
  box(g, 3.3, 0.22, 1.55, MT(woodTex(true)), 0, 0.55, 0);
  for (const lx of [-1.5, 1.5]) for (const lz of [-0.65, 0.65]) {
    cyl(g, 0.08, 0.09, 0.55, MT(woodTex(true)), lx, 0.27, lz, 9);
  }
  box(g, 0.16, 1.7, 1.55, MT(plankWallTex(true)), -1.68, 1.15, 0);
  box(g, 0.14, 1.0, 1.55, MT(plankWallTex(true)), 1.68, 0.82, 0);
  for (const sz of [-1, 1]) sph(g, 0.11, M("#C9A227", 0.45), -1.68, 2.08, sz * 0.68);
  box(g, 3.15, 0.30, 1.42, M("#EFE6D2"), 0, 0.80, 0);
  const pillow = box(g, 0.85, 0.24, 1.05, M("#F6F1E2"), -1.15, 1.05, 0);
  pillow.rotation.z = 0.07;
  const blanket = box(g, 2.15, 0.30, 1.50, M("#7A3A2E"), 0.48, 1.02, 0);
  const blanketFold = box(g, 0.5, 0.34, 1.52, M("#8E4636"), -0.52, 1.04, 0);
  // Bedside stool with oil lamp and cup.
  box(g, 0.8, 0.10, 0.8, MT(woodTex(true)), -1.55, 0.72, 1.35);
  for (const lx of [-0.3, 0.3]) for (const lz of [-0.3, 0.3]) {
    cyl(g, 0.045, 0.055, 0.7, MT(woodTex(true)), -1.55 + lx, 0.35, 1.35 + lz, 8);
  }
  const lamp = oilLampMesh(g, -1.75, 0.77, 1.35, 1.0, true);
  cyl(g, 0.11, 0.09, 0.16, M("#D8CDB2"), -1.25, 0.85, 1.45, 12);
  const update = (t: number) => {
    // Slow shallow breathing, blanket rise reads at screen size.
    const breath = Math.sin(t * (Math.PI * 2 / 3.4)) * 0.5 + 0.5;
    blanket.scale.y = 1 + breath * 0.16;
    blanket.position.y = 1.02 + breath * 0.035;
    blanketFold.position.y = 1.04 + breath * 0.028;
    lamp(t);
  };
  return asset(g, 4.1, 2.5, 3.2, update);
};

export const makePropMejaPeta = (): Asset3D => {
  const g = new THREE.Group();
  box(g, 2.9, 0.14, 1.9, MT(woodTex(true)), 0, 1.02, 0);
  for (const lx of [-1.28, 1.28]) for (const lz of [-0.78, 0.78]) {
    cyl(g, 0.07, 0.085, 1.0, MT(woodTex(true)), lx, 0.5, lz, 9);
  }
  box(g, 2.6, 0.10, 0.12, MT(woodTex(true)), 0, 0.30, 0.82);
  box(g, 2.6, 0.10, 0.12, MT(woodTex(true)), 0, 0.30, -0.82);
  // Map sheet on top, square texture on a near-square sheet.
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 1.85), MT(mapTex()));
  sheet.rotation.x = -Math.PI / 2;
  sheet.rotation.z = 0.06;
  sheet.position.set(-0.28, 1.105, 0);
  sheet.receiveShadow = true; g.add(sheet);
  // Fluttering loose corner of the map sheet.
  const corner = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42),
    new THREE.MeshStandardMaterial({ color: "#F0E4C8", side: THREE.DoubleSide, roughness: 0.95 }));
  corner.position.set(0.62, 1.13, 0.72);
  corner.rotation.x = -Math.PI / 2 + 0.35;
  g.add(corner);
  // Rolled scrolls, compass, oil lamp, keris resting on the table.
  for (let i = 0; i < 2; i++) {
    const scroll = cyl(g, 0.075, 0.075, 1.15, M("#F0E4C8"), 1.12, 1.17 + i * 0.13, -0.45 + i * 0.2, 12);
    scroll.rotation.z = Math.PI / 2; scroll.rotation.y = 0.25;
  }
  cyl(g, 0.20, 0.23, 0.09, M("#C9A227", 0.4), 1.05, 1.14, 0.55, 20);
  const needle = box(g, 0.045, 0.04, 0.32, M("#B82A2A", 0.45), 1.05, 1.20, 0.55);
  needle.geometry.translate(0, 0, -0.08);
  const lamp = oilLampMesh(g, -1.28, 1.09, -0.68, 1.05, true);
  const update = (t: number) => {
    corner.rotation.x = -Math.PI / 2 + 0.35 + Math.sin(t * 2.6) * 0.16 + Math.sin(t * 6.1) * 0.05;
    needle.rotation.y = Math.sin(t * 1.7) * 0.6;
    lamp(t);
  };
  return asset(g, 3.4, 2.3, 2.5, update);
};

export const makePropTakhta = (): Asset3D => {
  const g = new THREE.Group();
  // High carved back, gold finials, red cushion, armrests, footstool.
  box(g, 1.9, 0.30, 1.5, MT(woodTex(true)), 0, 0.15, 0);
  box(g, 1.55, 0.55, 1.15, MT(plankWallTex(true)), 0, 0.58, -0.05);
  box(g, 1.45, 0.28, 1.05, M("#8A2432"), 0, 0.99, 0.02);
  const back = box(g, 1.65, 2.7, 0.20, MT(plankWallTex(true)), 0, 2.2, -0.58);
  back.rotation.x = -0.05;
  box(g, 1.30, 2.15, 0.10, M("#7A2430"), 0, 2.15, -0.45);
  // Gold diamond carving row on the back panel.
  for (let i = 0; i < 3; i++) {
    const diamond = box(g, 0.34, 0.34, 0.07, M("#C9A227", 0.45), 0, 1.55 + i * 0.62, -0.38);
    diamond.rotation.z = Math.PI / 4;
  }
  prismRoof(g, 2.0, 0.55, 0.5, MT(woodTex(true)), 0, 3.55, -0.58);
  for (const sx of [-1, 1]) {
    cyl(g, 0.09, 0.11, 3.1, MT(woodTex(true)), sx * 0.88, 1.95, -0.58, 11);
    sph(g, 0.16, M("#C9A227", 0.4), sx * 0.88, 3.62, -0.58);
    cone(g, 0.13, 0.42, M("#C9A227", 0.4), sx * 0.88, 3.95, -0.58, 11);
    box(g, 0.24, 0.16, 1.15, MT(woodTex(true)), sx * 0.88, 1.55, 0.05);
    cyl(g, 0.08, 0.09, 0.75, MT(woodTex(true)), sx * 0.88, 1.15, 0.52, 10);
    sph(g, 0.13, M("#C9A227", 0.4), sx * 0.88, 1.68, 0.58);
  }
  box(g, 1.1, 0.22, 0.6, M("#8A2432"), 0, 0.32, 1.05);
  box(g, 1.25, 0.16, 0.72, MT(woodTex(true)), 0, 0.14, 1.05);
  const dust = dustMotes(g, 14, { x: 3.4, y: 3.4, z: 2.6 }, 281, "#FFE9B0", 0.03);
  return asset(g, 3.2, 4.4, 2.8, dust);
};

export const makePropKarungDagang = (): Asset3D => {
  const g = new THREE.Group();
  groundSlab(g, 5.0, 3.6, "dirt", 0, 0);
  sack(g, -1.5, 0, 0.3, 1.25);
  sack(g, -0.45, 0, 0.55, 1.1, "#C8AE7A");
  sack(g, -1.0, 0.78, 0.4, 1.0, "#A88A5C");
  sack(g, 0.55, 0, -0.5, 1.15, "#B89A68");
  crate(g, 1.55, 0.5, 0.45, 1.0, 0.12);
  crate(g, 1.6, 1.42, 0.4, 0.82, -0.08);
  crate(g, 0.55, 0.42, 0.95, 0.84, 0.3);
  barrel(g, 2.35, -0.75, 1.1);
  barrel(g, -2.25, -0.7, 1.0);
  // Hanging balance scale swaying over the goods.
  cyl(g, 0.06, 0.075, 2.9, MT(woodTex(true)), -0.2, 1.45, -1.05, 9);
  const beamPivot = new THREE.Group(); beamPivot.position.set(-0.2, 2.85, -1.05); g.add(beamPivot);
  box(beamPivot, 1.9, 0.07, 0.07, MT(woodTex(true)), 0, 0, 0);
  for (const sx of [-1, 1]) {
    cyl(beamPivot, 0.016, 0.016, 0.62, M("#6E5A3A"), sx * 0.88, -0.33, 0, 6);
    cyl(beamPivot, 0.34, 0.20, 0.14, M("#C9A227", 0.45), sx * 0.88, -0.70, 0, 16);
  }
  sph(beamPivot, 0.14, M("#4A4238", 0.6), -0.88, -0.55, 0, 0.8);
  const dust = dustMotes(g, 14, { x: 5, y: 2.6, z: 3 }, 283, "#E8D8B0", 0.04);
  const update = (t: number) => {
    beamPivot.rotation.z = Math.sin(t * 1.35) * 0.055;
    dust(t);
  };
  return asset(g, 5.6, 3.4, 3.6, update);
};

// Year / number plate maker. Wide 1024x384 canvas on a wide board with
// posts, gentle sway and a small pop pulse so the plate never sits
// dead in frame. Only fact-checked numbers may be passed in.
export const makeNumberPlate = (main: string, sub: string): Asset3D => {
  const g = new THREE.Group();
  for (const sx of [-1, 1]) cyl(g, 0.07, 0.09, 1.7, MT(woodTex(true)), sx * 1.45, 0.85, -0.12, 10);
  const board = new THREE.Group(); board.position.set(0, 2.05, 0); g.add(board);
  box(board, 3.9, 1.55, 0.14, MT(woodTex(true)), 0, 0, -0.08);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(3.72, 1.40),
    MT(wideTextTex("antPlate" + main + sub, [main], "#2E1C0E", "#F5D98A", sub)));
  face.position.z = 0.005; board.add(face);
  for (const sx of [-1, 1]) sph(board, 0.075, M("#C9A227", 0.4), sx * 1.78, 0.62, 0.02);
  const update = (t: number) => {
    board.rotation.z = Math.sin(t * 1.15) * 0.012;
    const pop = 1 + Math.sin(t * 2.3) * 0.008;
    board.scale.set(pop, pop, 1);
  };
  return asset(g, 4.3, 3.2, 1.2, update);
};
