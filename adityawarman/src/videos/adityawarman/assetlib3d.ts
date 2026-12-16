// assetlib3d.ts - ASSET-FIRST Adityawarman rombak 3D (INFOIN AJA
// Short, 1080x1920). Utusan Majapahit 1347 jadi raja emas di
// Sumatera: gerbang bata merah Majapahit, sungai emas Bukit
// Barisan, rumah gadang Minangkabau, pasar emas, istana
// Pagaruyung, hutan perjalanan.
// Real three.js geometry from code only: no Blender, no GLB, no AI
// images. Canvas textures from code for surfaces and text only;
// every form is a mesh. Wide text plates use 1024x384 canvas on
// wide planes (portrait text on a wide plane gets squashed).
// Contract (same as Prambanan assetlib3d, proven published):
// builders return { g, update, frame }, origin at floor y=0,
// update(t) is a pure deterministic function of t seconds (no
// accumulation, no Math.random). Every ENV builder has min 3
// purposeful environment motions from the first second, listed in
// its header comment. Sets are dense and layered foreground plus
// mid plus back so the portrait frame stays filled.
// Threejs realism layer: every material carries procedural noise,
// dirt and roughness variation (canvas noise map plus roughnessMap
// plus bumpMap, fixed seeds), no flat colors anywhere. Shadows on
// every mesh; scene sun, sky and bounce light live in the scene
// rig, this library only builds grounded shadow casting sets.
import * as THREE from "three";

export type Asset3D = {
  g: THREE.Group;
  update: (t: number) => void;
  frame: { w: number; h: number; d: number };
};
const asset = (g: THREE.Group, w: number, h: number, d: number, update: (t: number) => void = () => {}): Asset3D => ({ g, update, frame: { w, h, d } });
const rng = (seed: number) => { let s = (seed * 9301 + 49297) % 233280 || 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
const frac = (v: number) => v - Math.floor(v);
const tri = (v: number) => { const f = frac(v); return f < 0.5 ? f * 2 : 2 - f * 2; };
type Updater = (t: number) => void;
const combine = (ups: Updater[]): Updater => (t) => { for (const u of ups) u(t); };

// ---------------------------------------------------------------- textures
const texCache = new Map<string, THREE.CanvasTexture>();
const ctex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void) => {
  let t = texCache.get(key);
  if (!t) {
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    draw(cv.getContext("2d")!, rng(key.length * 131 + key.charCodeAt(0) * 17 + 7));
    t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; texCache.set(key, t);
  }
  return t;
};
// Grayscale procedural noise, dirt blotches and speckle. Used as
// map tint, roughnessMap and bumpMap so no material reads flat.
const noiseTex = () => ctex("adiNoise", 256, 256, (g, r) => {
  g.fillStyle = "#E4E0D8"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 240; i++) {
    const v = 168 + Math.floor(r() * 72);
    g.fillStyle = `rgba(${v},${v - 6},${v - 18},${0.16 + r() * 0.22})`;
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 8 + r() * 42, 5 + r() * 26, r() * 3.14, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 90; i++) { // dirt streaks running down
    g.fillStyle = `rgba(96,78,58,${0.05 + r() * 0.10})`;
    g.fillRect(r() * 256, r() * 200, 2 + r() * 5, 24 + r() * 70);
  }
  for (let i = 0; i < 3200; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(40,32,24,0.16)" : "rgba(255,252,244,0.14)";
    g.fillRect(r() * 256, r() * 256, 2 + r() * 3, 2 + r() * 2);
  }
});
// Majapahit red brick courses, weathered, moss in the joints.
const brickTex = (tone: "mid" | "dark" = "mid") => ctex("adiBrick" + tone, 512, 512, (g, r) => {
  g.fillStyle = tone === "dark" ? "#4A2A20" : "#5E3424"; g.fillRect(0, 0, 512, 512);
  const cols = tone === "dark"
    ? ["#6E3A2A", "#5C3022", "#7A4230", "#52301F", "#66402C"]
    : ["#9A4A30", "#843C26", "#A85638", "#78361F", "#8E4630"];
  for (let row = 0; row < 12; row++) {
    const y = row * 43, off = row % 2 ? -64 : 0;
    for (let col = 0; col < 5; col++) {
      g.fillStyle = cols[Math.floor(r() * 5)];
      g.fillRect(off + col * 128 + 3, y + 3, 122, 37);
      g.fillStyle = "rgba(255,220,190,0.13)"; g.fillRect(off + col * 128 + 3, y + 3, 122, 6);
      g.fillStyle = "rgba(20,8,4,0.28)"; g.fillRect(off + col * 128 + 3, y + 31, 122, 9);
    }
  }
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(24,10,6,0.18)" : "rgba(255,226,196,0.10)";
    g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 3);
  }
  for (let i = 0; i < 150; i++) {
    g.fillStyle = ["rgba(62,94,44,0.30)", "rgba(44,72,34,0.34)", "rgba(84,110,52,0.24)"][Math.floor(r() * 3)];
    g.beginPath(); g.arc(r() * 512, 300 + r() * 212, 3 + r() * 11, 0, Math.PI * 2); g.fill();
  }
});
// Andesite style stone for bases, stairs and river rocks.
const stoneTex = () => ctex("adiStone", 512, 512, (g, r) => {
  g.fillStyle = "#5E5A50"; g.fillRect(0, 0, 512, 512);
  const cols = ["#726C5E", "#5A564C", "#7E7868", "#4E4C44"];
  for (let row = 0; row < 7; row++) {
    const y = row * 74, off = row % 2 ? -85 : 0;
    for (let col = 0; col < 4; col++) {
      g.fillStyle = cols[Math.floor(r() * 4)];
      g.fillRect(off + col * 170 + 3, y + 3, 164, 68);
      g.fillStyle = "rgba(255,250,235,0.10)"; g.fillRect(off + col * 170 + 3, y + 3, 164, 7);
      g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(off + col * 170 + 3, y + 60, 164, 11);
    }
  }
  for (let i = 0; i < 2400; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(0,0,0,0.16)" : "rgba(255,252,240,0.10)";
    g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 3);
  }
});
const pavingTex = () => ctex("adiPaving", 512, 512, (g, r) => {
  g.fillStyle = "#6E6250"; g.fillRect(0, 0, 512, 512);
  const cols = ["#7E7260", "#625644", "#8A7E68", "#726650"];
  for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) {
    g.fillStyle = cols[Math.floor(r() * 4)];
    g.fillRect(col * 128 + 4, row * 128 + 4, 120, 120);
  }
  for (let i = 0; i < 1800; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(0,0,0,0.15)" : "rgba(255,250,235,0.09)";
    g.fillRect(r() * 512, r() * 512, 3, 2);
  }
  for (let i = 0; i < 110; i++) {
    g.fillStyle = "rgba(70,100,48,0.30)";
    g.fillRect(r() * 512, r() * 512, 8 + r() * 24, 3 + r() * 5);
  }
});
const groundTex = (kind: "grass" | "dirt" | "sand") => ctex("adiGround" + kind, 256, 256, (g, r) => {
  const base = kind === "grass" ? "#3A602C" : kind === "sand" ? "#B49A6E" : "#5A422C";
  const flecks = kind === "grass" ? ["#48743A", "#2F5026", "#588442", "#274420"]
    : kind === "sand" ? ["#C4AA7C", "#A4885C", "#D0B888", "#96784E"]
    : ["#6A5036", "#4A3422", "#76583C", "#3A2818"];
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    g.fillStyle = flecks[Math.floor(r() * 4)];
    g.fillRect(r() * 256, r() * 256, 2 + r() * 5, 2 + r() * 4);
  }
  for (let i = 0; i < 130; i++) {
    g.fillStyle = "rgba(30,22,14,0.18)";
    g.beginPath(); g.arc(r() * 256, r() * 256, 2 + r() * 6, 0, Math.PI * 2); g.fill();
  }
});
const woodTex = (dark = false) => ctex(dark ? "adiWoodDark" : "adiWood", 512, 256, (g, r) => {
  g.fillStyle = dark ? "#38200F" : "#64401C"; g.fillRect(0, 0, 512, 256);
  for (let p = 0; p < 4; p++) {
    g.fillStyle = dark ? ["#422612", "#341C0C", "#4A2C16", "#3C2210"][p] : ["#724A22", "#5E3A18", "#7A5228", "#64401C"][p];
    g.fillRect(0, p * 64, 512, 64);
    g.strokeStyle = "rgba(28,16,5,0.5)"; g.lineWidth = 2;
    for (let k = 0; k < 9; k++) { const y = p * 64 + 6 + r() * 52; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(150, y + (r() - 0.5) * 9, 340, y + (r() - 0.5) * 9, 512, y + (r() - 0.5) * 6); g.stroke(); }
    g.fillStyle = "rgba(0,0,0,0.55)"; g.fillRect(0, p * 64, 512, 3);
    g.fillStyle = "rgba(255,230,190,0.08)"; g.fillRect(0, p * 64 + 4, 512, 4);
  }
});
const bambooTex = () => ctex("adiBamboo", 256, 256, (g, r) => {
  g.fillStyle = "#AC9456"; g.fillRect(0, 0, 256, 256);
  for (let p = 0; p < 4; p++) {
    g.fillStyle = ["#BAA264", "#A0884C", "#B29A5C", "#988248"][p];
    g.fillRect(p * 64, 0, 64, 256);
    g.fillStyle = "rgba(66,50,18,0.55)";
    for (let y = 42; y < 256; y += 64) g.fillRect(p * 64, y + r() * 6, 64, 5);
    g.fillStyle = "rgba(0,0,0,0.4)"; g.fillRect(p * 64, 0, 3, 256);
    g.fillStyle = "rgba(255,246,210,0.12)"; g.fillRect(p * 64 + 8, 0, 9, 256);
  }
});
// Ijuk thatch for gonjong roofs: dark fibre streaks running down.
const thatchTex = () => ctex("adiThatch", 512, 512, (g, r) => {
  g.fillStyle = "#2E2114"; g.fillRect(0, 0, 512, 512);
  const cols = ["#3E2C1A", "#241810", "#4A3620", "#33241A", "#54402A"];
  for (let i = 0; i < 1500; i++) {
    g.strokeStyle = cols[Math.floor(r() * 5)];
    g.lineWidth = 2 + r() * 3;
    const x = r() * 512, y = r() * 460;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 14, y + 38 + r() * 60); g.stroke();
  }
  for (let y = 84; y < 512; y += 86) {
    g.fillStyle = "rgba(0,0,0,0.42)"; g.fillRect(0, y, 512, 9);
    g.fillStyle = "rgba(255,228,180,0.10)"; g.fillRect(0, y + 9, 512, 5);
  }
  for (let i = 0; i < 120; i++) {
    g.fillStyle = "rgba(74,102,52,0.22)";
    g.beginPath(); g.arc(r() * 512, r() * 512, 3 + r() * 9, 0, Math.PI * 2); g.fill();
  }
});
// Minangkabau carved wall: dark red brown boards, gold red and
// cream geometric ukiran diamonds and zigzag bands.
const carveTex = () => ctex("adiCarve", 512, 512, (g, r) => {
  g.fillStyle = "#4A2018"; g.fillRect(0, 0, 512, 512);
  for (let p = 0; p < 6; p++) {
    g.fillStyle = ["#54261C", "#421C14", "#5C2C1E"][p % 3];
    g.fillRect(p * 86, 0, 86, 512);
    g.fillStyle = "rgba(0,0,0,0.5)"; g.fillRect(p * 86, 0, 3, 512);
  }
  const diamond = (cx: number, cy: number, s: number, fill: string) => {
    g.fillStyle = fill; g.beginPath();
    g.moveTo(cx, cy - s); g.lineTo(cx + s * 0.72, cy); g.lineTo(cx, cy + s); g.lineTo(cx - s * 0.72, cy);
    g.closePath(); g.fill();
  };
  for (let row = 0; row < 4; row++) for (let col = 0; col < 6; col++) {
    const cx = col * 86 + 43, cy = row * 128 + 64;
    diamond(cx, cy, 44, "#C9A227");
    diamond(cx, cy, 32, "#8E2A1E");
    diamond(cx, cy, 19, "#E8DCC0");
    diamond(cx, cy, 9, "#2E4A3A");
  }
  for (const y of [8, 500]) {
    g.fillStyle = "#C9A227"; g.fillRect(0, y, 512, 5);
  }
  for (let i = 0; i < 1400; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(0,0,0,0.16)" : "rgba(255,240,210,0.08)";
    g.fillRect(r() * 512, r() * 512, 3, 2);
  }
});
// River water: teal current streaks, foam flecks, gold glints.
const waterTex = () => ctex("adiWater", 256, 512, (g, r) => {
  g.fillStyle = "#1E5E5A"; g.fillRect(0, 0, 256, 512);
  const cols = ["#2A7A72", "#174A4E", "#3A9488", "#22665E"];
  for (let i = 0; i < 220; i++) {
    g.fillStyle = cols[Math.floor(r() * 4)];
    g.beginPath(); g.ellipse(r() * 256, r() * 512, 10 + r() * 34, 3 + r() * 7, 0, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 170; i++) {
    g.strokeStyle = `rgba(235,248,240,${0.25 + r() * 0.4})`;
    g.lineWidth = 2 + r() * 2;
    const x = r() * 256, y = r() * 512;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 16, y + 18 + r() * 42); g.stroke();
  }
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(245,200,76,${0.35 + r() * 0.55})`;
    g.fillRect(r() * 256, r() * 512, 2 + r() * 4, 2 + r() * 3);
  }
});
// Gold nugget mass: clustered warm blobs with bright glints.
const goldTex = () => ctex("adiGold", 256, 256, (g, r) => {
  g.fillStyle = "#8A5E14"; g.fillRect(0, 0, 256, 256);
  const cols = ["#C9971F", "#E8B83A", "#A87A18", "#F5D05A", "#B8860F"];
  for (let i = 0; i < 420; i++) {
    g.fillStyle = cols[Math.floor(r() * 5)];
    g.beginPath(); g.arc(r() * 256, r() * 256, 4 + r() * 13, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 500; i++) {
    g.fillStyle = r() < 0.6 ? "rgba(255,246,200,0.65)" : "rgba(90,58,8,0.4)";
    g.fillRect(r() * 256, r() * 256, 2 + r() * 3, 2);
  }
});
const clothTex = (a: string, b: string) => ctex("adiCloth" + a + b, 256, 256, (g, r) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 32, 0, 32, 256); }
  for (let i = 0; i < 1600; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(0,0,0,0.13)" : "rgba(255,252,240,0.10)";
    g.fillRect(r() * 256, r() * 256, 3, 2);
  }
  g.fillStyle = "rgba(70,50,30,0.16)"; g.fillRect(0, 218, 256, 38);
});
// Wide plate texture 1024x384, only on wide planes.
const wideTextTex = (key: string, lines: string[], bg: string, fg: string, sub?: string) => ctex(key, 1024, 384, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 384);
  g.strokeStyle = fg; g.lineWidth = 7; g.strokeRect(28, 28, 968, 328);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  const n = lines.length + (sub ? 1 : 0);
  let y = 192 - (n - 1) * 62;
  for (const ln of lines) { g.font = `800 ${ln.length > 11 ? 88 : 122}px Poppins, Arial, sans-serif`; g.fillText(ln, 512, y); y += 128; }
  if (sub) { g.font = `800 ${sub.length > 13 ? 56 : 70}px Poppins, Arial, sans-serif`; g.fillText(sub, 512, y); }
});

// ---------------------------------------------------------------- primitives
const geoCache = new Map<string, THREE.BufferGeometry>();
const cachedGeo = (key: string, make: () => THREE.BufferGeometry) => {
  let geo = geoCache.get(key);
  if (!geo) { geo = make(); geoCache.set(key, geo); }
  return geo;
};
// Every material gets the noise field: color variation, roughness
// variation and bump. No flat colors, per threejs realism.
const M = (color: string, rough = 0.92, metal = 0.02, flat = false) => new THREE.MeshStandardMaterial({
  color, roughness: rough, metalness: metal, flatShading: flat,
  map: noiseTex(), roughnessMap: noiseTex(), bumpMap: noiseTex(), bumpScale: 0.6,
});
const MT = (map: THREE.Texture, rough = 0.95, metal = 0.02) => new THREE.MeshStandardMaterial({
  map, roughness: rough, metalness: metal,
  roughnessMap: noiseTex(), bumpMap: noiseTex(), bumpScale: 0.5,
});
const goldMat = () => MT(goldTex(), 0.36, 0.72);
const goldPlain = () => M("#E8B83A", 0.30, 0.85);
function box(g: THREE.Group, w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0, ry = 0) {
  const m = new THREE.Mesh(cachedGeo(`b${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)}`, () => new THREE.BoxGeometry(w, h, d)), mat);
  m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function cyl(g: THREE.Group, rt: number, rb: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 18) {
  const m = new THREE.Mesh(cachedGeo(`c${rt.toFixed(3)},${rb.toFixed(3)},${h.toFixed(3)},${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg)), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function cone(g: THREE.Group, r: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 20) {
  const m = new THREE.Mesh(cachedGeo(`k${r.toFixed(3)},${h.toFixed(3)},${seg}`, () => new THREE.ConeGeometry(r, h, seg)), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function sph(g: THREE.Group, r: number, mat: THREE.Material, x = 0, y = 0, z = 0, sy = 1) {
  const m = new THREE.Mesh(cachedGeo(`s${r.toFixed(3)}`, () => new THREE.SphereGeometry(r, 20, 14)), mat);
  m.position.set(x, y, z); m.scale.y = sy; m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function torus(g: THREE.Group, r: number, tube: number, mat: THREE.Material, x = 0, y = 0, z = 0, arc = Math.PI * 2) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 10, 28, arc), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
// Extruded front profile, depth centred on z. Form from code, the
// gonjong roof and candi bentar silhouettes live here.
function extrude(g: THREE.Group, shape: THREE.Shape, depth: number, mat: THREE.Material, x = 0, y = 0, z = 0) {
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 10 });
  geo.translate(0, 0, -depth / 2);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function groundSlab(g: THREE.Group, w: number, d: number, kind: "grass" | "dirt" | "sand" | "paving", x = 0, z = 0, y = 0, ry = 0) {
  const src = kind === "paving" ? pavingTex() : groundTex(kind);
  const t = src.clone(); t.repeat.set(Math.max(1, w / 2.4), Math.max(1, d / 2.4)); t.needsUpdate = true;
  const m = box(g, w, 0.24, d, MT(t), x, y - 0.12, z, ry);
  m.castShadow = false;
  return m;
}
function rock(g: THREE.Group, x: number, y: number, z: number, s: number, seed: number, mat?: THREE.Material) {
  const r = rng(seed);
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), mat ?? MT(stoneTex()));
  m.position.set(x, y, z);
  m.scale.set(1 + r() * 0.5, 0.62 + r() * 0.4, 0.85 + r() * 0.4);
  m.rotation.set(r() * 0.7, r() * 3.14, r() * 0.7);
  m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}

// Rainforest tree: trunk plus layered canopy spheres in a sway
// group pivoting at the trunk base, so canopy motion reads.
function rainTree(g: THREE.Group, x: number, z: number, h: number, seed: number, leaf = "#2C5A2C") {
  const r = rng(seed);
  const pivot = new THREE.Group(); pivot.position.set(x, 0, z); g.add(pivot);
  const trunk = cyl(pivot, 0.10, 0.21, h * 0.62, MT(woodTex(true)), 0, h * 0.31, 0, 10);
  trunk.rotation.z = (r() - 0.5) * 0.10;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + r();
    const root = box(pivot, 0.09, h * 0.16, 0.36, MT(woodTex(true)), Math.cos(a) * 0.25, h * 0.07, Math.sin(a) * 0.25, -a);
    root.rotation.x = Math.sin(a) * 0.3;
  }
  const leaves = [leaf, "#386E34", "#244A26", "#437A38"];
  for (let i = 0; i < 8; i++) {
    sph(pivot, h * (0.16 + r() * 0.09), M(leaves[i % 4]),
      (r() - 0.5) * h * 0.44, h * (0.66 + r() * 0.28), (r() - 0.5) * h * 0.36, 0.8);
  }
  const phase = r() * 6.28;
  return (t: number) => {
    pivot.rotation.z = Math.sin(t * 0.7 + phase) * 0.017;
    pivot.rotation.x = Math.sin(t * 0.53 + phase * 1.7) * 0.012;
  };
}
// Palm: curved segmented trunk, fronds drooping and swaying.
function palmTree(g: THREE.Group, x: number, z: number, h: number, seed: number, lean = 0.14) {
  const r = rng(seed);
  const pivot = new THREE.Group(); pivot.position.set(x, 0, z); g.add(pivot);
  let px = 0, py = 0;
  for (let i = 0; i < 6; i++) {
    const segH = h / 6;
    const seg = cyl(pivot, 0.09 - i * 0.006, 0.11 - i * 0.006, segH + 0.06, MT(bambooTex()), px, py + segH / 2, 0, 9);
    seg.rotation.z = -lean * (0.5 + i * 0.16);
    px += Math.sin(lean * (0.5 + i * 0.16)) * segH;
    py += Math.cos(lean * (0.5 + i * 0.16)) * segH;
  }
  const crown = new THREE.Group(); crown.position.set(px, py, 0); pivot.add(crown);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + r() * 0.4;
    const frond = box(crown, h * 0.42, 0.035, 0.30, M(i % 2 ? "#386E34" : "#2C5E2E"), Math.cos(a) * h * 0.19, 0.10, Math.sin(a) * h * 0.19, -a);
    frond.rotation.z = Math.cos(a) * -0.42;
    frond.rotation.x = Math.sin(a) * 0.42;
  }
  for (let i = 0; i < 4; i++) sph(crown, 0.11, M("#6E5A2A"), (r() - 0.5) * 0.3, -0.16, (r() - 0.5) * 0.3, 1.15);
  const phase = r() * 6.28;
  return (t: number) => {
    crown.rotation.z = Math.sin(t * 0.9 + phase) * 0.045;
    crown.rotation.x = Math.sin(t * 0.74 + phase * 1.6) * 0.038;
    pivot.rotation.z = Math.sin(t * 0.6 + phase) * 0.010;
  };
}
function bush(g: THREE.Group, x: number, z: number, s: number, seed: number, y = 0) {
  const r = rng(seed);
  for (let i = 0; i < 5; i++) {
    sph(g, s * (0.38 + r() * 0.3), M(i % 2 ? "#356B30" : "#2A5628"),
      x + (r() - 0.5) * s, y + s * 0.34, z + (r() - 0.5) * s * 0.7, 0.72);
  }
}
function grassTufts(g: THREE.Group, count: number, area: { x: number; z: number }, seed: number, cx = 0, cz = 0, y = 0) {
  const r = rng(seed);
  const tufts: Array<{ p: THREE.Group; ph: number }> = [];
  for (let i = 0; i < count; i++) {
    const p = new THREE.Group();
    p.position.set(cx + (r() - 0.5) * area.x, y, cz + (r() - 0.5) * area.z);
    g.add(p);
    for (let k = 0; k < 5; k++) {
      const blade = cone(p, 0.045, 0.42 + r() * 0.32, M(k % 2 ? "#4C7A34" : "#3A662A"),
        (r() - 0.5) * 0.22, 0.24, (r() - 0.5) * 0.22, 6);
      blade.rotation.z = (r() - 0.5) * 0.45;
    }
    tufts.push({ p, ph: r() * 6.28 });
  }
  return (t: number) => {
    for (const tf of tufts) {
      tf.p.rotation.z = Math.sin(t * 1.7 + tf.ph) * 0.07;
      tf.p.rotation.x = Math.sin(t * 1.35 + tf.ph * 1.6) * 0.05;
    }
  };
}
function fallingLeaves(g: THREE.Group, count: number, area: { x: number; z: number; top: number }, seed: number) {
  const r = rng(seed);
  const leaves: Array<{ m: THREE.Mesh; x: number; z: number; off: number; speed: number; spin: number }> = [];
  const cols = ["#5E8A3A", "#7AA244", "#A8A03C", "#4C7A34"];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.24),
      new THREE.MeshStandardMaterial({ color: cols[i % 4], side: THREE.DoubleSide, roughness: 0.9, map: noiseTex() }));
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
function dustMotes(g: THREE.Group, count: number, area: { x: number; y: number; z: number }, seed: number, color = "#FFE9B0", size = 0.035, cy = 0) {
  const r = rng(seed);
  const motes: Array<{ m: THREE.Mesh; x: number; y: number; z: number; ph: number }> = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(size, 8, 6),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.75 }));
    m.castShadow = false; g.add(m);
    motes.push({ m, x: (r() - 0.5) * area.x, y: cy + 0.4 + r() * area.y, z: (r() - 0.5) * area.z, ph: r() * 6.28 });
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
function mistSheets(g: THREE.Group, count: number, width: number, seed: number, tint = "#E8F0E4", baseY = 0.55) {
  const r = rng(seed);
  const sheets: Array<{ m: THREE.Mesh; y: number; z: number; off: number; speed: number }> = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(width * 0.55, 0.85),
      new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }));
    m.castShadow = false; g.add(m);
    sheets.push({ m, y: baseY + r() * 1.2, z: -2.2 + r() * 3.4, off: r(), speed: 0.016 + r() * 0.014 });
  }
  return (t: number) => {
    for (const s of sheets) {
      const k = frac(t * s.speed + s.off);
      s.m.position.set((k - 0.5) * width * 1.25, s.y + Math.sin(t * 0.4 + s.off * 9) * 0.08, s.z);
      (s.m.material as THREE.MeshBasicMaterial).opacity = 0.16 * Math.sin(k * Math.PI);
    }
  };
}
// Cooking fire smoke column of expanding puffs, pure function of t.
function smokeColumn(s: number, seed: number, tint: string, rise: number, spread = 0.8) {
  const g = new THREE.Group(); const puffs: THREE.Mesh[] = [];
  const r = rng(seed); const jitter = Array.from({ length: 16 }, () => r() - 0.5);
  for (let i = 0; i < 16; i++) {
    const mat = new THREE.MeshStandardMaterial({ color: tint, transparent: true, opacity: 0.32, roughness: 1, depthWrite: false, map: noiseTex() });
    const p = sph(g, 0.3, mat, 0, 0, 0, 0.82); p.castShadow = false; puffs.push(p);
  }
  g.scale.setScalar(s);
  const update = (t: number) => {
    puffs.forEach((p, i) => {
      const k = frac(t * 0.15 + i / puffs.length);
      p.position.set(Math.sin(k * 7 + i * 1.7) * 0.36 * k + jitter[i] * 0.3 * k + k * k * spread, k * rise, Math.cos(k * 5 + i) * 0.2 * k);
      const sc = 0.55 + k * 1.8; p.scale.set(sc, sc * 0.82, sc);
      (p.material as THREE.MeshStandardMaterial).opacity = 0.36 * (1 - k) * Math.min(1, k * 6);
    });
  };
  return { g, update };
}
// Vertex-wave flag. stripes: horizontal bands top to bottom.
function flagMesh(w: number, h: number, stripes: string[], amp = 0.10) {
  const geo = new THREE.PlaneGeometry(w, h, 24, 12);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors: number[] = [];
  const cols = stripes.map((c) => new THREE.Color(c));
  for (let i = 0; i < pos.count; i++) {
    const v = (pos.getY(i) + h / 2) / h;
    const idx = Math.max(0, Math.min(cols.length - 1, Math.floor((1 - v) * cols.length)));
    const c = cols[idx]; colors.push(c.r, c.g, c.b);
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.9, map: noiseTex(), bumpMap: noiseTex(), bumpScale: 0.3 });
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
  cyl(g, 0.045, 0.06, poleH, MT(bambooTex()), x, baseY + poleH / 2, z, 10);
  sph(g, 0.09, goldPlain(), x, baseY + poleH + 0.08, z);
  const flag = flagMesh(flagW, flagH, stripes);
  flag.m.position.set(x + flagW / 2 + 0.05, baseY + poleH - flagH / 2 - 0.18, z);
  g.add(flag.m);
  return flag.update;
}
// Umbul-umbul: tall narrow pennant on a bamboo pole, Majapahit
// and Minang festival marker, vertex wave down its length.
function umbul(g: THREE.Group, x: number, z: number, h: number, stripes: string[], seed: number) {
  cyl(g, 0.035, 0.05, h, MT(bambooTex()), x, h / 2, z, 9);
  sph(g, 0.07, goldPlain(), x, h + 0.06, z);
  const geo = new THREE.PlaneGeometry(0.34, h * 0.72, 4, 24);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors: number[] = [];
  const cols = stripes.map((c) => new THREE.Color(c));
  for (let i = 0; i < pos.count; i++) {
    const v = (pos.getY(i) / (h * 0.72)) + 0.5;
    const idx = Math.max(0, Math.min(cols.length - 1, Math.floor(v * cols.length)));
    const c = cols[idx]; colors.push(c.r, c.g, c.b);
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.9, map: noiseTex() }));
  m.position.set(x + 0.19, h - h * 0.36 - 0.12, z); m.castShadow = true; g.add(m);
  const base = Float32Array.from(pos.array as Float32Array);
  const phase = rng(seed)() * 6.28;
  return (t: number) => {
    for (let i = 0; i < pos.count; i++) {
      const bx = base[i * 3], by = base[i * 3 + 1];
      const k = 1 - ((by / (h * 0.72)) + 0.5);
      pos.setZ(i, Math.sin(by * 3.2 - t * 5.2 + phase) * 0.13 * (0.25 + k));
      pos.setX(i, bx + Math.sin(by * 2.1 - t * 4.1 + phase) * 0.07 * k);
    }
    pos.needsUpdate = true; geo.computeVertexNormals();
  };
}
function circlingBirds(g: THREE.Group, count: number, radius: number, height: number, seed: number, speed = 0.22) {
  const r = rng(seed);
  const birds: Array<{ p: THREE.Group; wl: THREE.Mesh; wr: THREE.Mesh; off: number; rad: number; h: number }> = [];
  for (let i = 0; i < count; i++) {
    const p = new THREE.Group(); g.add(p);
    const body = sph(p, 0.13, M("#2E3438", 0.8), 0, 0, 0, 0.8);
    body.scale.x = 1.7;
    cone(p, 0.07, 0.22, M("#2E3438", 0.8), 0.26, 0.02, 0, 8).rotation.z = -Math.PI / 2;
    const wl = box(p, 0.34, 0.03, 0.62, M("#3A4248", 0.8), -0.02, 0.05, 0.36);
    const wr = box(p, 0.34, 0.03, 0.62, M("#3A4248", 0.8), -0.02, 0.05, -0.36);
    birds.push({ p, wl, wr, off: r() * 6.28, rad: radius * (0.8 + r() * 0.45), h: height + (r() - 0.5) * 1.2 });
  }
  return (t: number) => {
    for (const b of birds) {
      const a = t * speed + b.off;
      b.p.position.set(Math.cos(a) * b.rad, b.h + Math.sin(t * 0.9 + b.off) * 0.3, Math.sin(a) * b.rad * 0.72);
      b.p.rotation.y = -a - Math.PI / 2 + Math.PI;
      const flap = Math.sin(t * 9 + b.off * 5) * 0.55;
      b.wl.rotation.x = flap; b.wr.rotation.x = -flap;
    }
  };
}
// Gold sparkles: twinkling glints, optionally drifting downstream.
function goldSparkles(g: THREE.Group, count: number, area: { x: number; y: number; z: number }, seed: number, cx = 0, cz = 0, drift = 0) {
  const r = rng(seed);
  const dots: Array<{ m: THREE.Mesh; x: number; y: number; z: number; ph: number; sp: number }> = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.055 + r() * 0.05),
      new THREE.MeshBasicMaterial({ color: i % 3 ? "#F5C84C" : "#FFF0B8", transparent: true, opacity: 0.9 }));
    m.castShadow = false; g.add(m);
    dots.push({ m, x: cx + (r() - 0.5) * area.x, y: 0.15 + r() * area.y, z: cz + (r() - 0.5) * area.z, ph: r() * 6.28, sp: 0.7 + r() * 1.1 });
  }
  return (t: number) => {
    for (const d of dots) {
      const tw = 0.5 + 0.5 * Math.sin(t * 3.4 * d.sp + d.ph);
      const zDrift = drift ? ((d.z - cz + area.z / 2 + t * drift) % area.z) - area.z / 2 + cz : d.z;
      d.m.position.set(d.x + Math.sin(t * 0.8 + d.ph) * 0.08, d.y + Math.sin(t * 1.6 + d.ph * 2) * 0.05, zDrift);
      d.m.scale.setScalar(0.55 + tw * 1.15);
      d.m.rotation.y = t * 2.2 * d.sp + d.ph;
      (d.m.material as THREE.MeshBasicMaterial).opacity = 0.25 + tw * 0.75;
    }
  };
}
// Hanging lantern on a cord, swaying from its anchor point.
function lantern(g: THREE.Group, x: number, y: number, z: number, seed: number, color = "#C93A2A", s = 1) {
  const pivot = new THREE.Group(); pivot.position.set(x, y, z); g.add(pivot);
  cyl(pivot, 0.016, 0.016, 0.34 * s, M("#3A2A1A"), 0, -0.17 * s, 0, 6);
  const body = sph(pivot, 0.17 * s, M(color, 0.72), 0, -0.52 * s, 0, 0.88);
  body.material = new THREE.MeshStandardMaterial({
    color, roughness: 0.72, map: noiseTex(), bumpMap: noiseTex(), bumpScale: 0.4,
    emissive: new THREE.Color("#7A3410"), emissiveIntensity: 0.55,
  });
  cyl(pivot, 0.09 * s, 0.09 * s, 0.06 * s, goldPlain(), 0, -0.36 * s, 0, 10);
  cyl(pivot, 0.07 * s, 0.05 * s, 0.16 * s, M("#C9A227", 0.6), 0, -0.74 * s, 0, 8);
  const phase = rng(seed)() * 6.28;
  return (t: number) => {
    pivot.rotation.z = Math.sin(t * 1.25 + phase) * 0.10;
    pivot.rotation.x = Math.sin(t * 1.02 + phase * 1.7) * 0.08;
  };
}

// ---------------------------------------------------------------- architecture
// Gonjong roof: extruded front profile with sharp upturned peaks,
// ijuk thatch, eave slab, gold finials on every peak tip. The
// Minangkabau silhouette reads at a glance from the front.
function gonjongRoof(g: THREE.Group, w: number, d: number, h: number, peaks: number, x = 0, y = 0, z = 0) {
  const shape = new THREE.Shape();
  const peakX: number[] = [];
  const peakH: number[] = [];
  for (let i = 0; i < peaks; i++) {
    const k = peaks === 1 ? 0.5 : i / (peaks - 1);
    peakX.push(-w / 2 + 0.14 + k * (w - 0.28));
    const edge = Math.abs(k - 0.5) * 2;
    peakH.push(h * (0.78 + edge * 0.24));
  }
  shape.moveTo(-w / 2, 0);
  shape.lineTo(-w / 2, h * 0.30);
  shape.quadraticCurveTo(-w / 2 + 0.02, h * 0.78, peakX[0], peakH[0]);
  for (let i = 1; i < peaks; i++) {
    const valleyX = (peakX[i - 1] + peakX[i]) / 2;
    shape.quadraticCurveTo(peakX[i - 1] + (w / peaks) * 0.30, h * 0.52, valleyX, h * 0.50);
    shape.quadraticCurveTo(peakX[i] - (w / peaks) * 0.30, h * 0.52, peakX[i], peakH[i]);
  }
  shape.quadraticCurveTo(w / 2 - 0.02, h * 0.78, w / 2, h * 0.30);
  shape.lineTo(w / 2, 0);
  shape.closePath();
  const roof = extrude(g, shape, d, MT(thatchTex()), x, y, z);
  // Eave slab and thatch bands stepping up the front face.
  box(g, w + 0.34, 0.13, d + 0.34, MT(woodTex(true)), x, y + 0.02, z);
  for (let i = 0; i < 3; i++) {
    box(g, w * (0.97 - i * 0.10), 0.07, 0.10, MT(thatchTex()), x, y + h * (0.16 + i * 0.15), z + d / 2 + 0.03);
    box(g, w * (0.97 - i * 0.10), 0.07, 0.10, MT(thatchTex()), x, y + h * (0.16 + i * 0.15), z - d / 2 - 0.03);
  }
  for (let i = 0; i < peaks; i++) {
    cone(g, 0.075, 0.34, goldPlain(), x + peakX[i], y + peakH[i] + 0.13, z, 8);
    sph(g, 0.055, goldPlain(), x + peakX[i], y + peakH[i] + 0.34, z);
  }
  return roof;
}
// Rumah gadang: stilt posts, carved walls, windows with gold
// frames, centre door with front stairs, gonjong roof, hanging
// lanterns. Origin at ground centre, door faces +z.
function rumahGadang(g: THREE.Group, x: number, z: number, w: number, floors: number, seed: number, ry = 0, ups?: Updater[]) {
  const r = rng(seed);
  const house = new THREE.Group(); house.position.set(x, 0, z); house.rotation.y = ry; g.add(house);
  const d = w * 0.46;
  const stiltH = 0.85 + floors * 0.18;
  const wallH = floors * 1.12;
  const woodDark = MT(woodTex(true));
  for (let ix = -2; ix <= 2; ix++) for (const iz of [-1, 0, 1]) {
    cyl(house, 0.085, 0.105, stiltH, woodDark, ix * (w / 4.6), stiltH / 2, iz * (d / 2.6), 9);
    box(house, 0.34, 0.12, 0.34, MT(stoneTex()), ix * (w / 4.6), 0.06, iz * (d / 2.6));
  }
  box(house, w + 0.3, 0.16, d + 0.3, MT(woodTex()), 0, stiltH + 0.08, 0);
  const wall = box(house, w, wallH, d, MT(carveTex()), 0, stiltH + 0.16 + wallH / 2, 0);
  wall.castShadow = true;
  // Floor bands and corner posts.
  for (let f = 0; f <= floors; f++) {
    box(house, w + 0.14, 0.13, d + 0.14, woodDark, 0, stiltH + 0.16 + f * 1.12, 0);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    box(house, 0.17, wallH, 0.17, woodDark, sx * (w / 2 - 0.02), stiltH + 0.16 + wallH / 2, sz * (d / 2 - 0.02));
  }
  // Windows front and back, gold frames, dark openings, shutters.
  const winN = Math.max(3, Math.round(w / 1.25));
  for (let f = 0; f < floors; f++) {
    for (let i = 0; i < winN; i++) {
      const wx = winN === 1 ? 0 : -w / 2 + 0.65 + (i / (winN - 1)) * (w - 1.3);
      if (f === 0 && Math.abs(wx) < 0.55) continue; // door bay
      const wy = stiltH + 0.72 + f * 1.12;
      for (const sz of [1, -1]) {
        box(house, 0.52, 0.72, 0.07, M("#14100C", 1), wx, wy, sz * (d / 2 + 0.02));
        box(house, 0.62, 0.09, 0.09, goldPlain(), wx, wy + 0.40, sz * (d / 2 + 0.03));
        box(house, 0.62, 0.09, 0.09, goldPlain(), wx, wy - 0.40, sz * (d / 2 + 0.03));
        box(house, 0.20, 0.66, 0.05, MT(carveTex()), wx - 0.40, wy, sz * (d / 2 + 0.05));
        box(house, 0.20, 0.66, 0.05, MT(carveTex()), wx + 0.40, wy, sz * (d / 2 + 0.05));
      }
    }
  }
  // Door, gold lintel, front stairs down to the yard.
  box(house, 0.86, 1.06, 0.09, M("#100C08", 1), 0, stiltH + 0.69, d / 2 + 0.02);
  box(house, 1.08, 0.16, 0.12, goldPlain(), 0, stiltH + 1.30, d / 2 + 0.04);
  for (const sx of [-1, 1]) box(house, 0.13, 1.14, 0.11, woodDark, sx * 0.52, stiltH + 0.73, d / 2 + 0.04);
  const steps = 6;
  for (let i = 0; i < steps; i++) {
    box(house, 1.25 - i * 0.03, 0.13, 0.34, MT(woodTex()), 0,
      stiltH + 0.10 - (i + 0.5) * ((stiltH + 0.10) / steps), d / 2 + 0.28 + i * 0.30);
  }
  for (const sx of [-1, 1]) {
    const rail = cyl(house, 0.04, 0.04, 2.3, woodDark, sx * 0.68, stiltH * 0.62 + 0.35, d / 2 + 1.05, 8);
    rail.rotation.x = Math.PI / 2 - 0.48;
  }
  const roofY = stiltH + 0.16 + wallH;
  const roofH = w * 0.34 + floors * 0.22;
  gonjongRoof(house, w + 0.85, d + 0.75, roofH, w > 6.4 ? 5 : w > 4.2 ? 3 : 3, 0, roofY, 0);
  if (ups) {
    ups.push(lantern(house, -w / 2 + 0.5, roofY + 0.05, d / 2 + 0.42, seed + 3, "#C93A2A"));
    ups.push(lantern(house, w / 2 - 0.5, roofY + 0.05, d / 2 + 0.42, seed + 5, "#C9971F"));
    if (w > 5) ups.push(lantern(house, 0, roofY + 0.05, d / 2 + 0.42, seed + 7, "#2E6E5E"));
  }
  void r;
  return { g: house, top: roofY + roofH + 0.4, depth: d };
}
// Rangkiang rice barn: small gonjong house on tall stilts.
function rangkiang(g: THREE.Group, x: number, z: number, s: number, seed: number, ry = 0, ups?: Updater[]) {
  const barn = new THREE.Group(); barn.position.set(x, 0, z); barn.rotation.y = ry; g.add(barn);
  const woodDark = MT(woodTex(true));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    cyl(barn, 0.07 * s, 0.09 * s, 1.5 * s, woodDark, sx * 0.62 * s, 0.75 * s, sz * 0.5 * s, 9);
    cyl(barn, 0.20 * s, 0.13 * s, 0.16 * s, MT(stoneTex()), sx * 0.62 * s, 1.42 * s, sz * 0.5 * s, 10);
  }
  box(barn, 1.7 * s, 0.14 * s, 1.35 * s, MT(woodTex()), 0, 1.56 * s, 0);
  box(barn, 1.5 * s, 0.95 * s, 1.15 * s, MT(carveTex()), 0, 2.10 * s, 0);
  box(barn, 0.5 * s, 0.62 * s, 0.07, M("#14100C", 1), 0, 2.05 * s, 0.60 * s);
  box(barn, 0.64 * s, 0.10 * s, 0.09, goldPlain(), 0, 2.42 * s, 0.61 * s);
  gonjongRoof(barn, 2.15 * s, 1.7 * s, 1.05 * s, 3, 0, 2.58 * s, 0);
  if (ups) ups.push(lantern(barn, 0.75 * s, 2.62 * s, 0.85 * s, seed + 11, "#C9971F", 0.85));
  return barn;
}
// Candi bentar split gate half: extruded stepped profile, red
// brick, tier bands and niches on the front face. sign mirrors.
function bentarHalf(g: THREE.Group, sign: 1 | -1, w: number, h: number, depth: number, gap: number, z: number) {
  const pts: Array<[number, number]> = [
    [0.02, 0], [1, 0], [1, 0.52], [0.82, 0.74], [0.58, 0.90], [0.34, 1],
    [0.32, 0.82], [0.22, 0.82], [0.22, 0.64], [0.12, 0.64], [0.12, 0.46], [0.02, 0.46],
  ];
  const shape = new THREE.Shape();
  const mapped = pts.map(([px, py]): [number, number] => [sign * (gap / 2 + px * w), py * h]);
  if (sign < 0) mapped.reverse();
  shape.moveTo(mapped[0][0], mapped[0][1]);
  for (let i = 1; i < mapped.length; i++) shape.lineTo(mapped[i][0], mapped[i][1]);
  shape.closePath();
  extrude(g, shape, depth, MT(brickTex()), 0, 0, z);
  const trim = MT(brickTex("dark"));
  // Stepped tier bands across the front, shrinking with height.
  for (let i = 0; i < 6; i++) {
    const k = i / 6;
    const bw = w * (1.02 - k * 0.52);
    box(g, bw, 0.13, 0.12, trim, sign * (gap / 2 + w * 0.5 - k * w * 0.10), h * (0.10 + k * 0.78), z + depth / 2 + 0.04);
  }
  // Dark niches with gold lintels stacked on the front.
  for (let i = 0; i < 3; i++) {
    const ny = h * (0.24 + i * 0.24);
    const nx = sign * (gap / 2 + w * (0.52 - i * 0.07));
    box(g, 0.44, 0.62, 0.08, M("#180E08", 1), nx, ny, z + depth / 2 + 0.05);
    box(g, 0.56, 0.10, 0.10, trim, nx, ny + 0.37, z + depth / 2 + 0.06);
    cone(g, 0.13, 0.30, trim, nx, ny + 0.57, z + depth / 2 + 0.06, 8);
  }
  cone(g, 0.16, 0.5, trim, sign * (gap / 2 + w * 0.34), h + 0.2, z, 8);
}
// Majapahit brick tower behind the gate: tiered body, doorway,
// shrinking roof tiers, pointed finial. Bajang Ratu flavour.
function brickTower(g: THREE.Group, x: number, z: number, h: number, seed: number) {
  const tower = new THREE.Group(); tower.position.set(x, 0, z); g.add(tower);
  const s = h / 6.4;
  tower.scale.setScalar(s);
  const brick = MT(brickTex());
  const trim = MT(brickTex("dark"));
  box(tower, 3.4, 0.4, 3.4, trim, 0, 0.2, 0);
  box(tower, 2.9, 0.4, 2.9, brick, 0, 0.6, 0);
  box(tower, 2.2, 2.0, 2.2, brick, 0, 1.8, 0);
  box(tower, 0.78, 1.5, 0.14, M("#180E08", 1), 0, 1.55, 1.12);
  box(tower, 1.15, 0.24, 0.2, trim, 0, 2.42, 1.13);
  for (const sx of [-1, 1]) {
    box(tower, 0.2, 1.6, 0.2, trim, sx * 0.52, 1.6, 1.13);
    box(tower, 0.5, 0.8, 0.1, M("#180E08", 1), sx * 0.82, 1.9, 1.12);
  }
  for (let i = 0; i < 4; i++) {
    const w = 2.75 - i * 0.48;
    box(tower, w, 0.26, w, trim, 0, 2.95 + i * 0.62, 0);
    box(tower, w - 0.42, 0.4, w - 0.42, brick, 0, 3.28 + i * 0.62, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      cone(tower, 0.14, 0.42, trim, sx * (w / 2 - 0.16), 3.28 + i * 0.62, sz * (w / 2 - 0.16), 8);
    }
  }
  cyl(tower, 0.26, 0.4, 0.5, brick, 0, 5.72, 0, 8);
  cone(tower, 0.24, 0.72, trim, 0, 6.3, 0, 8);
  void seed;
  return tower;
}
// Low brick yard wall with stepped meru style caps.
function brickWall(g: THREE.Group, x: number, z: number, len: number, ry: number) {
  const wall = new THREE.Group(); wall.position.set(x, 0, z); wall.rotation.y = ry; g.add(wall);
  box(wall, len, 0.95, 0.42, MT(brickTex()), 0, 0.48, 0);
  box(wall, len + 0.1, 0.16, 0.56, MT(brickTex("dark")), 0, 1.02, 0);
  const n = Math.max(2, Math.round(len / 1.7));
  for (let i = 0; i <= n; i++) {
    const px = -len / 2 + (i / n) * len;
    box(wall, 0.4, 1.25, 0.55, MT(brickTex()), px, 0.62, 0);
    cone(wall, 0.24, 0.5, MT(brickTex("dark")), px, 1.5, 0, 4);
  }
  return wall;
}
// Market stall: posts, table, striped awning with scalloped edge,
// crates, sacks, baskets of goods, hanging lantern.
function marketStall(g: THREE.Group, x: number, z: number, ry: number, seed: number, clothA: string, clothB: string, goods: "gold" | "produce" | "cloth") {
  const r = rng(seed);
  const stall = new THREE.Group(); stall.position.set(x, 0, z); stall.rotation.y = ry; g.add(stall);
  const woodDark = MT(woodTex(true));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    cyl(stall, 0.055, 0.07, 2.15, woodDark, sx * 1.05, 1.07, sz * 0.62, 9);
  }
  box(stall, 2.45, 0.13, 1.5, MT(woodTex()), 0, 0.92, 0);
  box(stall, 2.45, 0.5, 0.09, MT(woodTex()), 0, 0.62, 0.72);
  for (const sx of [-1, 1]) box(stall, 0.09, 0.5, 1.5, MT(woodTex()), sx * 1.18, 0.62, 0);
  const awning = box(stall, 2.75, 0.07, 1.95, MT(clothTex(clothA, clothB)), 0, 2.28, 0.08);
  awning.rotation.x = 0.20;
  for (let i = 0; i < 7; i++) {
    sph(stall, 0.11, M(i % 2 ? clothA : clothB, 0.85), -1.2 + i * 0.4, 2.08, 1.02, 0.75);
  }
  // Goods on the table.
  if (goods === "gold") {
    goldPileMesh(stall, -0.62, 0.1, 0.62, seed + 21, 0.99);
    goldPileMesh(stall, 0.55, -0.25, 0.48, seed + 23, 0.99);
    for (let i = 0; i < 4; i++) ingot(stall, 0.25 + (i % 2) * 0.34, 1.03 + Math.floor(i / 2) * 0.13, 0.42, r() * 0.5);
  } else if (goods === "produce") {
    const cols = ["#C93A2A", "#E8861E", "#7AA244", "#E8C83A"];
    for (let b = 0; b < 3; b++) {
      const bx = -0.75 + b * 0.75;
      cyl(stall, 0.34, 0.26, 0.30, MT(bambooTex()), bx, 1.14, (r() - 0.5) * 0.5, 12);
      for (let i = 0; i < 7; i++) {
        sph(stall, 0.105, M(cols[(b + i) % 4], 0.7), bx + (r() - 0.5) * 0.36, 1.32 + (i > 4 ? 0.13 : 0), (r() - 0.5) * 0.3);
      }
    }
  } else {
    const cols = ["#8E2A1E", "#2E6E5E", "#C9971F", "#3A4A7A"];
    for (let i = 0; i < 5; i++) {
      const bolt = cyl(stall, 0.13, 0.13, 1.15, M(cols[i % 4], 0.85), -0.8 + i * 0.4, 1.12, 0.05, 12);
      bolt.rotation.x = Math.PI / 2 - 0.12;
    }
  }
  // Crates and sacks at the foot of the stall.
  for (let i = 0; i < 3; i++) {
    box(stall, 0.52, 0.42, 0.52, MT(woodTex()), -1.35 + i * 0.15, 0.21 + (i === 2 ? 0.44 : 0), 0.85 - i * 0.1, r() * 0.6);
  }
  for (let i = 0; i < 2; i++) {
    const sack = sph(stall, 0.34, M(i ? "#A88A5E" : "#96784E", 0.95), 1.38, 0.30, 0.55 - i * 0.62, 0.92);
    sack.scale.x = 0.88;
    cyl(stall, 0.13, 0.18, 0.16, M("#7A5E3A", 0.95), 1.38, 0.64, 0.55 - i * 0.62, 10);
  }
  return lantern(stall, 0.95, 2.18, 0.85, seed + 31, "#C9971F", 0.9);
}
// Gold ingot: tapered bar, trapezoid read from stacked boxes.
function ingot(g: THREE.Group, x: number, y: number, z: number, ry = 0, s = 1) {
  const bar = new THREE.Group(); bar.position.set(x, y, z); bar.rotation.y = ry; bar.scale.setScalar(s); g.add(bar);
  box(bar, 0.46, 0.11, 0.24, goldPlain(), 0, 0.055, 0);
  box(bar, 0.36, 0.09, 0.18, goldPlain(), 0, 0.15, 0);
  return bar;
}
// Pile of gold: nugget mound, loose nuggets, ingots, coin spill.
function goldPileMesh(g: THREE.Group, x: number, z: number, s: number, seed: number, y = 0) {
  const r = rng(seed);
  const pile = new THREE.Group(); pile.position.set(x, y, z); pile.scale.setScalar(s); g.add(pile);
  cone(pile, 0.85, 0.72, goldMat(), 0, 0.36, 0, 22);
  sph(pile, 0.55, goldMat(), 0.35, 0.16, 0.3, 0.55);
  sph(pile, 0.45, goldMat(), -0.42, 0.13, -0.2, 0.55);
  for (let i = 0; i < 16; i++) {
    const a = r() * Math.PI * 2, dist = 0.25 + r() * 0.75;
    const nug = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07 + r() * 0.08, 0), goldPlain());
    nug.position.set(Math.cos(a) * dist, 0.55 * (1 - dist) + 0.08, Math.sin(a) * dist);
    nug.rotation.set(r() * 3, r() * 3, r() * 3);
    nug.castShadow = true; nug.receiveShadow = true; pile.add(nug);
  }
  for (let i = 0; i < 5; i++) {
    ingot(pile, (r() - 0.5) * 1.3, 0.02 + (i > 2 ? 0.20 : 0), 0.72 + (r() - 0.5) * 0.3, r() * 1.2, 0.9);
  }
  for (let i = 0; i < 14; i++) {
    const coin = cyl(pile, 0.085, 0.085, 0.025, goldPlain(), (r() - 0.5) * 1.9, 0.03 + r() * 0.05, 0.55 + r() * 0.7, 14);
    coin.rotation.set((r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.5);
  }
  return pile;
}
// Balance scales: post, pivoting beam, chained pans, gold nuggets
// against stone weights. Beam sways, pans stay level.
function scalesMesh(s = 1, seed = 61) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  const woodDark = MT(woodTex(true));
  box(g, 1.7, 0.16, 0.85, MT(woodTex()), 0, 0.08, 0);
  for (const sx of [-1, 1]) box(g, 0.14, 0.5, 0.7, woodDark, sx * 0.7, 0.38, 0);
  cyl(g, 0.07, 0.10, 2.15, woodDark, 0, 1.35, 0, 12);
  cyl(g, 0.16, 0.22, 0.22, goldPlain(), 0, 0.72, 0, 12);
  cone(g, 0.13, 0.4, goldPlain(), 0, 2.68, 0, 10);
  sph(g, 0.09, goldPlain(), 0, 2.94, 0);
  const beam = new THREE.Group(); beam.position.set(0, 2.42, 0); g.add(beam);
  const bar = cyl(beam, 0.045, 0.045, 2.9, woodDark, 0, 0, 0, 10);
  bar.rotation.z = Math.PI / 2;
  sph(beam, 0.11, goldPlain(), 0, 0, 0);
  const pointer = box(beam, 0.05, 0.62, 0.05, goldPlain(), 0, -0.36, 0.06);
  pointer.rotation.z = 0.0;
  const pans: THREE.Group[] = [];
  for (const sx of [-1, 1]) {
    sph(beam, 0.085, goldPlain(), sx * 1.45, 0, 0);
    const pan = new THREE.Group(); pan.position.set(sx * 1.45, 0, 0); beam.add(pan);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const chain = cyl(pan, 0.018, 0.018, 0.95, M("#4A3A26", 0.7, 0.4), Math.cos(a) * 0.24, -0.46, Math.sin(a) * 0.24, 6);
      chain.rotation.z = Math.cos(a) * 0.48;
      chain.rotation.x = -Math.sin(a) * 0.48;
    }
    cyl(pan, 0.52, 0.34, 0.13, goldPlain(), 0, -0.94, 0, 20);
    torus(pan, 0.52, 0.035, goldPlain(), 0, -0.88, 0).rotation.x = Math.PI / 2;
    if (sx < 0) {
      goldPileMesh(pan, 0, 0, 0.52, seed + 3, -0.88);
    } else {
      const r = rng(seed + 5);
      for (let i = 0; i < 5; i++) {
        cyl(pan, 0.13 - i * 0.012, 0.16 - i * 0.012, 0.17, M("#3E3A34", 0.55, 0.5),
          (r() - 0.5) * 0.4, -0.79 + (i > 2 ? 0.18 : 0), (r() - 0.5) * 0.4, 12);
      }
      ingot(pan, 0.05, -0.86, 0.28, 0.4, 0.8);
    }
    pans.push(pan);
  }
  const phase = rng(seed)() * 6.28;
  const update = (t: number) => {
    const sway = Math.sin(t * 1.15 + phase) * 0.075 + Math.sin(t * 0.47 + phase * 2) * 0.03;
    beam.rotation.z = sway;
    for (const pan of pans) pan.rotation.z = -sway;
  };
  return { g, update };
}
// River boat: extruded hull profile with upturned prow, deck,
// thatch cabin, mast with waving sail, gold cargo, rowing oars,
// stern lantern. Origin at waterline, bow toward +x.
function boatMesh(s = 1, seed = 71) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-2.15, 0.95);
  hullShape.quadraticCurveTo(-2.3, 0.45, -1.7, 0.18);
  hullShape.lineTo(1.35, 0.10);
  hullShape.quadraticCurveTo(2.15, 0.22, 2.45, 1.15);
  hullShape.quadraticCurveTo(2.2, 0.72, 1.75, 0.62);
  hullShape.lineTo(-1.55, 0.62);
  hullShape.quadraticCurveTo(-1.95, 0.68, -2.15, 0.95);
  const hull = extrude(g, hullShape, 1.05, MT(woodTex()), 0, 0, 0);
  hull.scale.z = 1;
  box(g, 3.5, 0.10, 0.92, MT(woodTex()), -0.1, 0.66, 0);
  for (const sz of [-1, 1]) {
    const rail = box(g, 3.6, 0.09, 0.09, MT(woodTex(true)), -0.05, 0.78, sz * 0.50);
    rail.rotation.z = 0.015;
  }
  cone(g, 0.11, 0.55, goldPlain(), 2.42, 1.32, 0, 8).rotation.z = -0.35;
  // Cabin with mini gonjong roof amidships.
  box(g, 1.25, 0.78, 0.85, MT(carveTex()), -0.85, 1.10, 0);
  box(g, 0.44, 0.55, 0.06, M("#14100C", 1), -0.85, 1.08, 0.45);
  gonjongRoof(g, 1.7, 1.25, 0.62, 3, -0.85, 1.49, 0);
  // Mast and sail.
  cyl(g, 0.045, 0.06, 2.9, MT(bambooTex()), 0.75, 2.05, 0, 9);
  const yard = cyl(g, 0.035, 0.035, 1.9, MT(bambooTex()), 0.72, 3.32, 0, 8);
  yard.rotation.z = Math.PI / 2 - 0.10;
  const sail = flagMesh(1.75, 1.85, ["#F0E6CC", "#C93A2A", "#F0E6CC", "#F0E6CC"], 0.16);
  sail.m.position.set(0.72, 2.32, 0.06);
  sail.m.rotation.y = Math.PI / 2;
  g.add(sail.m);
  // Cargo: gold pile, sacks, crates toward the bow.
  goldPileMesh(g, 1.55, 0, 0.55, seed + 3, 0.71);
  for (let i = 0; i < 3; i++) {
    const sack = sph(g, 0.30, M(i ? "#A88A5E" : "#96784E", 0.95), 0.15 - i * 0.1, 0.92, -0.28 + i * 0.28, 0.9);
    sack.scale.x = 0.88;
  }
  box(g, 0.55, 0.45, 0.55, MT(woodTex()), -1.75, 0.94, 0.1, 0.2);
  ingot(g, -1.75, 1.18, 0.1, 0.3, 0.9);
  // Oars rowing on both sides.
  const oars: THREE.Group[] = [];
  for (const sz of [-1, 1]) {
    const oar = new THREE.Group(); oar.position.set(-0.15, 0.82, sz * 0.52); g.add(oar);
    const shaft = cyl(oar, 0.035, 0.045, 2.1, MT(woodTex()), 0, -0.25, sz * 0.95, 8);
    shaft.rotation.x = sz * (Math.PI / 2 - 0.42);
    const blade = box(oar, 0.06, 0.5, 0.30, MT(woodTex()), 0, -0.68, sz * 1.82);
    blade.rotation.x = sz * 0.42;
    oars.push(oar);
  }
  const lamp = lantern(g, -2.05, 1.85, 0, seed + 9, "#C93A2A", 0.95);
  cyl(g, 0.035, 0.045, 1.15, MT(bambooTex()), -2.05, 1.35, 0, 8);
  const phase = rng(seed)() * 6.28;
  const update = (t: number) => {
    // Caller sets userData.baseY for its waterline; bob rides on it.
    g.position.y = (g.userData.baseY as number | undefined ?? 0) + Math.sin(t * 1.35 + phase) * 0.07;
    g.rotation.z = Math.sin(t * 1.1 + phase * 1.6) * 0.028;
    g.rotation.x = Math.sin(t * 0.92 + phase) * 0.022;
    oars.forEach((oar, i) => {
      oar.rotation.x = Math.sin(t * 1.9 + phase + i * 0.15) * 0.16;
      oar.rotation.y = Math.cos(t * 1.9 + phase) * 0.13;
    });
    sail.update(t);
    lamp(t);
  };
  return { g, update };
}
// Clay pots, baskets and crates cluster for yard dressing.
function yardProps(g: THREE.Group, x: number, z: number, seed: number) {
  const r = rng(seed);
  for (let i = 0; i < 3; i++) {
    const px = x + (r() - 0.5) * 1.1, pz = z + (r() - 0.5) * 0.8;
    sph(g, 0.30, M(i ? "#8E4A2E" : "#7A3E26", 0.9), px, 0.28, pz, 1.05);
    cyl(g, 0.15, 0.20, 0.22, M("#6E3620", 0.9), px, 0.62, pz, 12);
    torus(g, 0.16, 0.035, M("#5E2E1A", 0.9), px, 0.72, pz).rotation.x = Math.PI / 2;
  }
  cyl(g, 0.42, 0.32, 0.42, MT(bambooTex()), x + 0.85, 0.21, z + 0.25, 14);
  goldPileMesh(g, x + 0.85, z + 0.25, 0.42, seed + 7, 0.40);
  box(g, 0.62, 0.5, 0.62, MT(woodTex()), x - 0.9, 0.25, z + 0.3, r() * 0.7);
  ingot(g, x - 0.9, 0.52, z + 0.3, r() * 0.8, 0.95);
}

// ---------------------------------------------------------------- ENV
// ENV_GERBANG_MAJAPAHIT: red brick candi bentar split gate centre,
// brick towers behind left and right, yard walls, paved court,
// umbul-umbul pennants, gold crates ready for the envoy. Layered
// foreground pots and bushes, mid gate, back towers and trees.
// Motions: pennant wave, banner flags, tree sway, falling leaves,
// dust motes, birds circling the towers.
export const makeEnvGerbangMajapahit = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  groundSlab(g, 15.5, 11, "grass", 0, -0.5);
  groundSlab(g, 14.2, 9.6, "paving", 0, -0.5, 0.03);
  groundSlab(g, 3.4, 10.2, "dirt", 0, -0.4, 0.05);
  // Back towers and smaller shrines behind the gate.
  brickTower(g, -4.9, -3.9, 6.9, 101);
  brickTower(g, 4.9, -3.9, 6.9, 103);
  brickTower(g, 0, -5.1, 8.0, 107);
  // The split gate itself, halves mirrored around the road gap.
  bentarHalf(g, -1, 2.35, 6.1, 1.25, 2.5, -1.5);
  bentarHalf(g, 1, 2.35, 6.1, 1.25, 2.5, -1.5);
  box(g, 8.6, 0.35, 2.1, MT(stoneTex()), 0, 0.17, -1.5);
  for (let i = 0; i < 4; i++) {
    box(g, 2.3, 0.14, 0.5, MT(stoneTex()), 0, 0.40 - i * 0.10, -0.55 + i * 0.48);
  }
  // Yard walls running from the gate toward the camera edges.
  brickWall(g, -5.6, -1.5, 4.6, 0);
  brickWall(g, 5.6, -1.5, 4.6, 0);
  brickWall(g, -7.0, 1.2, 5.4, Math.PI / 2);
  brickWall(g, 7.0, 1.2, 5.4, Math.PI / 2);
  // Umbul-umbul row flanking the road.
  const stripes = ["#B82A2A", "#F5EFE0", "#C9971F", "#B82A2A"];
  for (const sx of [-1, 1]) {
    ups.push(umbul(g, sx * 2.15, 1.6, 4.6, stripes, 110 + sx));
    ups.push(umbul(g, sx * 2.5, -0.3, 5.1, stripes, 113 + sx));
    ups.push(flagOnPole(g, sx * 4.3, 2.6, 3.6, ["#B82A2A", "#F5EFE0"], 1.35, 0.85));
  }
  // Envoy cargo waiting in the yard: gold crates, pots, sacks.
  yardProps(g, -3.6, 3.1, 121);
  yardProps(g, 3.7, 3.3, 127);
  goldPileMesh(g, -5.9, 0.6, 0.85, 131, 0.05);
  goldPileMesh(g, 6.0, 0.4, 0.75, 137, 0.05);
  ups.push(goldSparkles(g, 22, { x: 11, y: 1.5, z: 4.5 }, 139, 0, 2.2));
  // Trees back and foreground corners, bushes along the walls.
  ups.push(rainTree(g, -6.8, -4.2, 5.0, 141));
  ups.push(rainTree(g, 6.8, -4.2, 4.7, 143));
  ups.push(palmTree(g, -6.5, 3.9, 4.4, 149, 0.16));
  ups.push(palmTree(g, 6.6, 4.1, 4.1, 151, -0.15));
  bush(g, -3.1, -0.6, 1.0, 153); bush(g, 3.2, -0.7, 0.95, 157);
  bush(g, -6.2, 2.9, 1.1, 159); bush(g, 6.3, 3.0, 1.0, 161);
  ups.push(grassTufts(g, 30, { x: 14.5, z: 2.6 }, 163, 0, 4.3));
  ups.push(circlingBirds(g, 5, 4.8, 8.6, 167));
  ups.push(fallingLeaves(g, 16, { x: 13, z: 8, top: 5.4 }, 169));
  ups.push(dustMotes(g, 26, { x: 12, y: 4.6, z: 8 }, 173, "#FFE9B0", 0.032));
  return asset(g, 14.5, 8.8, 10, combine(ups));
};
// ENV_SUNGAI_EMAS: Bukit Barisan ridge layered behind, river
// running toward camera with moving water texture, foam streaks
// and gold sparkles drifting downstream, sandy banks with rocks,
// gold panning props, boat travelling the current. Motions: water
// flow, foam and sparkle drift, boat travel and bob, tree sway,
// mist drift, birds.
export const makeEnvSungaiEmas = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  groundSlab(g, 16, 11.5, "grass", 0, -0.5);
  // Bukit Barisan: three ridge layers, hazier with distance.
  const ridge = (z: number, hBase: number, cols: string[], seed: number) => {
    const r = rng(seed);
    for (let i = 0; i < 6; i++) {
      const x = -7.5 + i * 3.0 + (r() - 0.5) * 0.8;
      const h = hBase * (0.78 + r() * 0.5);
      const mtn = cone(g, 2.6 + r() * 1.1, h, M(cols[i % cols.length], 0.98, 0, true), x, h / 2 - 0.2, z + (r() - 0.5) * 0.7, 7);
      mtn.rotation.y = r() * 3.14;
      cone(g, 1.5 + r() * 0.7, h * 0.55, M(cols[(i + 1) % cols.length], 0.98, 0, true), x + 1.4, h * 0.27 - 0.2, z + 0.5, 7);
    }
  };
  ridge(-6.4, 7.6, ["#4A6E62", "#54786A", "#406256"], 201);
  ridge(-5.2, 5.6, ["#35604A", "#2E563E", "#3E6A4E"], 203);
  ridge(-4.1, 3.9, ["#2C5A34", "#356638", "#274E2C"], 205);
  // River channel angled slightly, water surface animated by
  // texture offset, a pure function of t.
  const river = new THREE.Group(); river.position.set(0.7, 0, 0.4); river.rotation.y = 0.10; g.add(river);
  const water = waterTex().clone();
  water.repeat.set(1.6, 4.2); water.needsUpdate = true;
  const waterMat = new THREE.MeshStandardMaterial({
    map: water, roughness: 0.24, metalness: 0.08,
    roughnessMap: noiseTex(), bumpMap: noiseTex(), bumpScale: 0.35,
  });
  const surface = box(river, 3.5, 0.14, 11.5, waterMat, 0, 0.10, 0);
  surface.castShadow = false;
  groundSlab(river, 1.7, 11.5, "sand", -2.55, 0, 0.04);
  groundSlab(river, 1.7, 11.5, "sand", 2.55, 0, 0.04);
  groundSlab(river, 0.8, 11.5, "dirt", -1.95, 0, 0.07);
  groundSlab(river, 0.8, 11.5, "dirt", 1.95, 0, 0.07);
  // Foam streaks racing downstream, wrapping in the channel.
  const rFoam = rng(211);
  const foams: Array<{ m: THREE.Mesh; x: number; off: number; sp: number }> = [];
  for (let i = 0; i < 26; i++) {
    const m = box(river, 0.16 + rFoam() * 0.3, 0.035, 0.55 + rFoam() * 0.8,
      new THREE.MeshBasicMaterial({ color: "#EAF6EE", transparent: true, opacity: 0.55 }),
      (rFoam() - 0.5) * 2.9, 0.20, 0);
    m.castShadow = false;
    foams.push({ m, x: (rFoam() - 0.5) * 2.9, off: rFoam(), sp: 0.14 + rFoam() * 0.10 });
  }
  ups.push((t) => {
    water.offset.y = -frac(t * 0.16);
    for (const f of foams) {
      const k = frac(t * f.sp + f.off);
      f.m.position.set(f.x + Math.sin(t * 1.3 + f.off * 20) * 0.12, 0.20, (k - 0.5) * 11.2);
      (f.m.material as THREE.MeshBasicMaterial).opacity = 0.55 * Math.sin(k * Math.PI);
    }
  });
  ups.push(goldSparkles(river, 44, { x: 3.1, y: 0.35, z: 11 }, 213, 0, 0, 0.85));
  // Rocks in and beside the current, gold caught between them.
  const rRock = rng(217);
  for (let i = 0; i < 18; i++) {
    const side = i % 2 ? 1 : -1;
    rock(river, side * (1.55 + rRock() * 1.15), 0.16, (rRock() - 0.5) * 10.4, 0.22 + rRock() * 0.34, 220 + i * 3);
  }
  for (let i = 0; i < 7; i++) {
    rock(river, (rRock() - 0.5) * 2.4, 0.13, (rRock() - 0.5) * 9.6, 0.16 + rRock() * 0.2, 250 + i * 3);
  }
  // Boat travelling downstream and back, turning at the ends.
  const boat = boatMesh(0.92, 261);
  boat.g.userData.baseY = 0.16;
  river.add(boat.g);
  ups.push((t) => {
    const k = tri(t * 0.045);
    const dir = frac(t * 0.045) < 0.5 ? 1 : -1;
    boat.g.position.set(Math.sin(t * 0.5) * 0.35, 0.16, (k - 0.5) * 7.6);
    boat.g.rotation.y = dir > 0 ? -Math.PI / 2 : Math.PI / 2;
    boat.update(t);
  });
  // Banks: panning sieves, gold piles, baskets, a small hut.
  for (const [px, pz] of [[-3.6, 2.9], [4.6, 1.8], [-4.1, -0.6]] as Array<[number, number]>) {
    cyl(g, 0.52, 0.52, 0.07, MT(bambooTex()), px, 0.42, pz, 18).rotation.z = 0.16;
    cyl(g, 0.44, 0.44, 0.05, goldMat(), px, 0.47, pz, 18).rotation.z = 0.16;
    box(g, 0.12, 0.42, 0.12, MT(woodTex(true)), px - 0.3, 0.21, pz);
    box(g, 0.12, 0.42, 0.12, MT(woodTex(true)), px + 0.3, 0.21, pz);
  }
  goldPileMesh(g, -3.9, 4.0, 0.95, 271, 0.05);
  goldPileMesh(g, 4.9, 3.4, 0.8, 277, 0.05);
  goldPileMesh(g, 4.3, -1.7, 0.65, 281, 0.05);
  yardProps(g, -5.2, 1.4, 283);
  const hutUps: Updater[] = [];
  rumahGadang(g, -5.3, -2.7, 3.4, 1, 287, 0.28, hutUps);
  ups.push(...hutUps);
  const smoke = smokeColumn(0.85, 293, "#D8DCD2", 2.4, 0.9);
  smoke.g.position.set(-4.1, 2.9, -3.1); g.add(smoke.g);
  ups.push(smoke.update);
  // Jungle edges and foreground framing.
  ups.push(rainTree(g, -6.9, 0.8, 5.2, 297));
  ups.push(rainTree(g, 7.0, -0.4, 5.5, 299));
  ups.push(palmTree(g, 6.4, 3.6, 4.6, 301, -0.18));
  ups.push(palmTree(g, -6.6, 4.2, 4.3, 303, 0.17));
  ups.push(rainTree(g, 5.9, -3.4, 4.4, 307));
  bush(g, -3.2, 4.6, 1.15, 311); bush(g, 3.4, 4.7, 1.05, 313);
  bush(g, -6.1, -1.4, 1.0, 317); bush(g, 6.3, 1.5, 0.95, 319);
  ups.push(grassTufts(g, 36, { x: 15, z: 3 }, 321, 0, 4.5));
  ups.push(mistSheets(g, 5, 15, 323, "#E4F0E8", 1.1));
  ups.push(circlingBirds(g, 6, 5.4, 7.8, 327));
  ups.push(fallingLeaves(g, 14, { x: 13, z: 8, top: 5.2 }, 329));
  ups.push(dustMotes(g, 22, { x: 12, y: 3.8, z: 8 }, 331, "#FFE9B0", 0.034));
  return asset(g, 15, 8.6, 10.5, combine(ups));
};
// ENV_RUMAH_GADANG: Minangkabau village, one big rumah gadang
// centre, smaller houses and rangkiang barns either side, yard
// with gold piles and festival pennants. Motions: lantern sway,
// pennant wave, tree sway, smoke from a kitchen, leaves, dust.
export const makeEnvRumahGadang = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  groundSlab(g, 15.5, 11, "grass", 0, -0.5);
  groundSlab(g, 13.6, 8.8, "dirt", 0, -0.3, 0.03);
  groundSlab(g, 4.2, 9.2, "paving", 0, 0.1, 0.05);
  // Back ridge hint so the village sits in the highlands.
  for (let i = 0; i < 5; i++) {
    const h = 4.6 + (i % 2) * 1.3;
    cone(g, 3.0, h, M(i % 2 ? "#35604A" : "#2C563E", 0.98, 0, true), -7 + i * 3.5, h / 2 - 0.2, -6.1, 7);
  }
  const main = rumahGadang(g, 0, -2.3, 7.6, 2, 401, 0, ups);
  rumahGadang(g, -5.9, -1.6, 4.3, 1, 409, 0.34, ups);
  rumahGadang(g, 5.9, -1.7, 4.3, 1, 419, -0.34, ups);
  rangkiang(g, -4.15, 1.15, 1.05, 421, 0.18, ups);
  rangkiang(g, 4.2, 1.05, 0.95, 423, -0.15, ups);
  void main;
  // Festival pennants and flags across the yard.
  const stripes = ["#B82A2A", "#F5EFE0", "#C9971F", "#2E6E5E"];
  for (const sx of [-1, 1]) {
    ups.push(umbul(g, sx * 2.7, 2.5, 4.9, stripes, 430 + sx));
    ups.push(umbul(g, sx * 5.6, 3.1, 4.3, stripes, 433 + sx));
    ups.push(flagOnPole(g, sx * 1.9, 0.9, 3.4, ["#B82A2A", "#F5EFE0", "#C9971F"], 1.25, 0.8));
  }
  // Gold tribute in the yard: piles, scales, crates and pots.
  goldPileMesh(g, -2.5, 3.6, 1.0, 439, 0.06);
  goldPileMesh(g, 2.6, 3.8, 0.85, 443, 0.06);
  const scales = scalesMesh(0.92, 449);
  scales.g.position.set(0, 0.06, 3.15); g.add(scales.g);
  ups.push(scales.update);
  ups.push(goldSparkles(g, 26, { x: 7.5, y: 1.6, z: 3.2 }, 457, 0, 3.4));
  yardProps(g, -6.1, 3.5, 461);
  yardProps(g, 6.2, 3.7, 463);
  const smoke = smokeColumn(0.8, 467, "#D8DCD2", 2.3, -0.8);
  smoke.g.position.set(5.1, 3.4, -2.4); g.add(smoke.g);
  ups.push(smoke.update);
  ups.push(rainTree(g, -7.0, -3.9, 5.0, 479));
  ups.push(rainTree(g, 7.0, -3.8, 4.8, 487));
  ups.push(palmTree(g, -6.7, 4.3, 4.4, 491, 0.15));
  ups.push(palmTree(g, 6.8, 4.4, 4.2, 499, -0.16));
  bush(g, -3.4, 0.4, 1.0, 503); bush(g, 3.5, 0.3, 0.95, 509);
  bush(g, -6.4, 1.9, 1.05, 521); bush(g, 6.5, 2.0, 1.0, 523);
  ups.push(grassTufts(g, 34, { x: 14.8, z: 2.8 }, 541, 0, 4.6));
  ups.push(fallingLeaves(g, 16, { x: 13, z: 8, top: 5.6 }, 547));
  ups.push(dustMotes(g, 26, { x: 12, y: 4.6, z: 8 }, 557, "#FFE9B0", 0.032));
  ups.push(circlingBirds(g, 4, 5.0, 8.2, 563));
  return asset(g, 14.5, 8.6, 10, combine(ups));
};

// ENV_PASAR_EMAS: market rows left, right and back, striped
// awnings, gold piles on tables, big balance scales centre back,
// sacks, crates, lantern strings, rumah gadang roofs behind.
// Motions: scales sway, lantern sway, banner and pennant wave,
// gold sparkles, dust motes, leaves.
export const makeEnvPasarEmas = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  groundSlab(g, 15.5, 11, "grass", 0, -0.5);
  groundSlab(g, 14.4, 9.8, "dirt", 0, -0.4, 0.03);
  groundSlab(g, 5.0, 10.0, "paving", 0, -0.3, 0.05);
  // Village roofs behind the market so the back layer stays full.
  rumahGadang(g, -4.6, -4.6, 5.6, 1, 601, 0.16, ups);
  rumahGadang(g, 4.7, -4.7, 5.6, 1, 607, -0.16, ups);
  // Stall rows: back row faces camera, side rows face the lane.
  ups.push(marketStall(g, -3.3, -2.15, 0, 613, "#B82A2A", "#F5EFE0", "gold"));
  ups.push(marketStall(g, 3.35, -2.15, 0, 617, "#2E6E5E", "#F5EFE0", "gold"));
  ups.push(marketStall(g, -5.6, 0.55, Math.PI / 2 - 0.12, 619, "#C9971F", "#8E2A1E", "produce"));
  ups.push(marketStall(g, 5.6, 0.55, -Math.PI / 2 + 0.12, 631, "#3A4A7A", "#F5EFE0", "cloth"));
  ups.push(marketStall(g, -5.7, 3.15, Math.PI / 2 - 0.2, 641, "#8E2A1E", "#E8DCC0", "gold"));
  ups.push(marketStall(g, 5.7, 3.15, -Math.PI / 2 + 0.2, 643, "#B82A2A", "#C9971F", "produce"));
  // Hero scales centre back on a low platform, gold all around.
  box(g, 4.4, 0.3, 2.6, MT(stoneTex()), 0, 0.20, -2.3);
  box(g, 3.8, 0.24, 2.1, MT(pavingTex()), 0, 0.46, -2.3);
  const scales = scalesMesh(1.28, 647);
  scales.g.position.set(0, 0.58, -2.3); g.add(scales.g);
  ups.push(scales.update);
  goldPileMesh(g, -1.85, -1.15, 0.9, 653, 0.06);
  goldPileMesh(g, 1.9, -1.1, 0.8, 659, 0.06);
  goldPileMesh(g, 0, 0.55, 0.7, 661, 0.06);
  ups.push(goldSparkles(g, 36, { x: 8.5, y: 2.2, z: 5.5 }, 673, 0, -0.6));
  // Lantern strings across the lane, catenary sag between poles.
  for (const zRow of [1.15, 3.3]) {
    for (const sx of [-1, 1]) cyl(g, 0.045, 0.06, 3.9, MT(bambooTex()), sx * 4.35, 1.95, zRow, 9);
    const cols = ["#C93A2A", "#C9971F", "#2E6E5E", "#C93A2A", "#C9971F"];
    for (let i = 0; i < 5; i++) {
      const k = i / 4;
      const lx = -4.35 + k * 8.7;
      const ly = 3.85 - Math.sin(k * Math.PI) * 0.55;
      ups.push(lantern(g, lx, ly, zRow, 680 + i * 3 + zRow * 10, cols[i], 0.95));
    }
    for (let i = 0; i < 12; i++) {
      const k = (i + 0.5) / 12;
      const seg = cyl(g, 0.014, 0.014, 0.78, M("#3A2A1A"), -4.35 + k * 8.7, 3.88 - Math.sin(k * Math.PI) * 0.55, zRow, 5);
      seg.rotation.z = Math.PI / 2 - Math.cos(k * Math.PI) * 0.22;
      seg.castShadow = false;
    }
  }
  // Banner over the lane and pennants at the corners.
  for (const sx of [-1, 1]) cyl(g, 0.05, 0.06, 4.9, MT(woodTex(true)), sx * 2.35, 2.45, -0.55, 9);
  const bannerTex = wideTextTex("adiBannerPasar", ["PASAR EMAS"], "#5E1E14", "#F5D98A", "SWARNADWIPA");
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.95),
    new THREE.MeshStandardMaterial({ map: bannerTex, side: THREE.DoubleSide, roughness: 0.9, bumpMap: noiseTex(), bumpScale: 0.3 }));
  banner.position.set(0, 4.12, -0.55); banner.castShadow = true; g.add(banner);
  const bannerBase = Float32Array.from((banner.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array);
  ups.push((t) => {
    const pos = banner.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const bx = bannerBase[i * 3], by = bannerBase[i * 3 + 1];
      pos.setZ(i, Math.sin(bx * 2.4 - t * 3.6) * 0.07 * (0.5 - by / 1.55));
    }
    pos.needsUpdate = true; banner.geometry.computeVertexNormals();
  });
  const stripes = ["#B82A2A", "#F5EFE0", "#C9971F", "#B82A2A"];
  ups.push(umbul(g, -6.9, 4.2, 4.7, stripes, 691));
  ups.push(umbul(g, 6.9, 4.2, 4.7, stripes, 701));
  yardProps(g, -3.4, 4.35, 709);
  yardProps(g, 3.5, 4.45, 719);
  ups.push(rainTree(g, -7.1, -2.6, 5.0, 727));
  ups.push(rainTree(g, 7.1, -2.6, 4.8, 733));
  bush(g, -6.6, 1.9, 0.95, 739); bush(g, 6.6, 1.9, 0.9, 743);
  ups.push(grassTufts(g, 24, { x: 14.5, z: 2.2 }, 751, 0, 4.7));
  ups.push(fallingLeaves(g, 14, { x: 13, z: 8, top: 5.2 }, 757));
  ups.push(dustMotes(g, 30, { x: 12, y: 4.2, z: 8 }, 761, "#FFE9B0", 0.033));
  return asset(g, 14.5, 7.6, 10, combine(ups));
};
// ENV_ISTANA_PAGARUYUNG: the great palace, three floors under a
// wide multi peak gonjong roof, broad front stairs, rangkiang
// barns and smaller houses flanking, ceremonial yard with gold
// tribute, scales and pennants. Motions: lantern sway, pennant
// and flag wave, scales sway, gold sparkles, tree sway, birds.
export const makeEnvIstanaPagaruyung = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  groundSlab(g, 16, 11.5, "grass", 0, -0.5);
  groundSlab(g, 14.6, 9.6, "paving", 0, -0.4, 0.03);
  groundSlab(g, 5.4, 10.2, "dirt", 0, 0, 0.05);
  for (let i = 0; i < 5; i++) {
    const h = 5.4 + (i % 2) * 1.6;
    cone(g, 3.3, h, M(i % 2 ? "#35604A" : "#2C563E", 0.98, 0, true), -7.6 + i * 3.8, h / 2 - 0.2, -6.6, 7);
  }
  // Palace: wide three floor rumah gadang, extra roof tier so the
  // gonjong peaks stack like Pagaruyung.
  const palace = rumahGadang(g, 0, -2.9, 9.2, 3, 801, 0, ups);
  gonjongRoof(g, 6.4, 3.4, 1.7, 5, 0, palace.top - 1.55, -2.9);
  rumahGadang(g, -6.6, -2.2, 4.0, 1, 809, 0.42, ups);
  rumahGadang(g, 6.6, -2.2, 4.0, 1, 811, -0.42, ups);
  rangkiang(g, -4.9, 0.9, 1.15, 821, 0.16, ups);
  rangkiang(g, 4.9, 0.9, 1.15, 823, -0.16, ups);
  rangkiang(g, -6.3, 2.9, 0.9, 827, 0.3, ups);
  rangkiang(g, 6.3, 2.9, 0.9, 829, -0.3, ups);
  // Ceremonial yard: tribute gold, scales, pennant avenue.
  const scales = scalesMesh(1.05, 839);
  scales.g.position.set(0, 0.06, 2.35); g.add(scales.g);
  ups.push(scales.update);
  goldPileMesh(g, -2.7, 3.3, 1.05, 853, 0.06);
  goldPileMesh(g, 2.7, 3.3, 1.05, 857, 0.06);
  goldPileMesh(g, -1.6, 1.35, 0.7, 859, 0.06);
  goldPileMesh(g, 1.65, 1.35, 0.7, 863, 0.06);
  ups.push(goldSparkles(g, 34, { x: 8, y: 2.0, z: 4.5 }, 877, 0, 2.6));
  const stripes = ["#B82A2A", "#F5EFE0", "#C9971F", "#2E6E5E"];
  for (const sx of [-1, 1]) {
    ups.push(umbul(g, sx * 2.35, 4.15, 5.3, stripes, 880 + sx));
    ups.push(umbul(g, sx * 2.7, 1.9, 5.7, stripes, 883 + sx));
    ups.push(umbul(g, sx * 3.1, -0.4, 6.1, stripes, 887 + sx));
    ups.push(flagOnPole(g, sx * 5.9, 4.35, 3.9, ["#B82A2A", "#F5EFE0", "#C9971F"], 1.45, 0.9));
  }
  yardProps(g, -4.2, 4.4, 897);
  yardProps(g, 4.3, 4.5, 907);
  ups.push(rainTree(g, -7.3, -4.3, 5.4, 911));
  ups.push(rainTree(g, 7.3, -4.3, 5.2, 919));
  ups.push(palmTree(g, -7.0, 4.5, 4.6, 929, 0.15));
  ups.push(palmTree(g, 7.0, 4.6, 4.4, 937, -0.16));
  bush(g, -3.6, -0.5, 1.05, 941); bush(g, 3.6, -0.5, 1.0, 947);
  bush(g, -6.7, 1.8, 1.0, 953); bush(g, 6.7, 1.8, 0.95, 967);
  ups.push(grassTufts(g, 32, { x: 15.2, z: 2.6 }, 971, 0, 4.8));
  ups.push(circlingBirds(g, 6, 5.6, 9.4, 977));
  ups.push(fallingLeaves(g, 16, { x: 13.5, z: 8.5, top: 6.0 }, 983));
  ups.push(dustMotes(g, 28, { x: 12.5, y: 5.2, z: 8.5 }, 991, "#FFE9B0", 0.032));
  return asset(g, 15, 10.2, 10.5, combine(ups));
};
// ENV_HUTAN_PERJALANAN: jungle path winding between layered
// trees, ferns, hanging vines, fallen log, rocks, a stream edge
// with gold glints, camp props and a small shelter at the bend.
// Motions: canopy sway, vine sway, falling leaves, mist drift,
// light motes, birds, stream sparkle drift.
export const makeEnvHutanPerjalanan = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  groundSlab(g, 16, 11.5, "grass", 0, -0.5);
  groundSlab(g, 15, 10.4, "dirt", 0, -0.4, 0.02);
  // Winding path: overlapping dirt slabs curving to the back.
  const pathPts: Array<[number, number, number]> = [
    [0.4, 4.6, 0.06], [-0.2, 3.0, -0.10], [0.5, 1.4, 0.14], [-0.4, -0.2, -0.12],
    [0.3, -1.9, 0.10], [-0.3, -3.6, -0.08], [0.1, -5.0, 0.05],
  ];
  for (const [px, pz, ry] of pathPts) groundSlab(g, 2.5, 2.1, "sand", px, pz, 0.05, ry);
  // Stream along the right edge with moving glints.
  const streamTex = waterTex().clone();
  streamTex.repeat.set(0.8, 4.5); streamTex.needsUpdate = true;
  const stream = box(g, 1.7, 0.12, 11, new THREE.MeshStandardMaterial({
    map: streamTex, roughness: 0.24, metalness: 0.08, roughnessMap: noiseTex(), bumpMap: noiseTex(), bumpScale: 0.35,
  }), 6.15, 0.08, -0.3, 0.05);
  stream.castShadow = false;
  groundSlab(g, 1.0, 11, "sand", 5.05, -0.3, 0.04, 0.05);
  ups.push((t) => { streamTex.offset.y = -frac(t * 0.20); });
  ups.push(goldSparkles(g, 26, { x: 1.4, y: 0.3, z: 10.4 }, 1009, 6.15, -0.3, 0.9));
  const rRock = rng(1013);
  for (let i = 0; i < 12; i++) {
    rock(g, 5.1 + rRock() * 1.9, 0.15, (rRock() - 0.5) * 10, 0.18 + rRock() * 0.3, 1020 + i * 3);
    rock(g, -2.2 - rRock() * 3.6, 0.14, (rRock() - 0.5) * 9.4, 0.16 + rRock() * 0.28, 1060 + i * 3);
  }
  // Layered jungle: back wall of trees, mid trunks, foreground
  // framing trunks at the frame edges.
  const backTrees: Array<[number, number, number]> = [
    [-6.8, -4.6, 6.2], [-4.4, -5.0, 5.6], [-2.0, -4.7, 6.4], [2.2, -4.8, 6.0], [4.6, -4.9, 5.7], [6.9, -4.5, 6.3],
  ];
  backTrees.forEach(([x, z, h], i) => ups.push(rainTree(g, x, z, h, 1100 + i * 7)));
  const midTrees: Array<[number, number, number]> = [
    [-5.9, -2.2, 5.4], [-3.4, -1.4, 4.7], [3.6, -2.0, 5.1], [4.4, 0.6, 4.5], [-4.7, 0.9, 4.9], [-3.1, 2.9, 4.2],
  ];
  midTrees.forEach(([x, z, h], i) => ups.push(rainTree(g, x, z, h, 1150 + i * 7)));
  ups.push(palmTree(g, 3.3, 3.1, 4.8, 1201, -0.20));
  ups.push(palmTree(g, -6.4, 3.4, 5.0, 1207, 0.18));
  ups.push(rainTree(g, -7.2, 4.6, 6.0, 1213));
  ups.push(rainTree(g, 7.3, 4.4, 5.8, 1217));
  // Hanging vines from the canopy, swaying.
  const rVine = rng(1223);
  const vines: Array<{ p: THREE.Group; ph: number }> = [];
  for (let i = 0; i < 12; i++) {
    const vx = (rVine() - 0.5) * 12.5;
    const vz = -3.6 + rVine() * 6.4;
    if (Math.abs(vx) < 1.5 && vz > -1) continue;
    const len = 1.8 + rVine() * 1.9;
    const pivot = new THREE.Group(); pivot.position.set(vx, 4.6 + rVine() * 1.2, vz); g.add(pivot);
    cyl(pivot, 0.028, 0.04, len, M("#3A5E2E"), 0, -len / 2, 0, 7);
    for (let k = 0; k < 5; k++) {
      sph(pivot, 0.13 + rVine() * 0.08, M(k % 2 ? "#437A38" : "#356B30"),
        (rVine() - 0.5) * 0.3, -0.3 - (k / 5) * len, (rVine() - 0.5) * 0.3, 0.75);
    }
    vines.push({ p: pivot, ph: rVine() * 6.28 });
  }
  ups.push((t) => {
    for (const v of vines) {
      v.p.rotation.z = Math.sin(t * 0.85 + v.ph) * 0.07;
      v.p.rotation.x = Math.sin(t * 0.68 + v.ph * 1.6) * 0.055;
    }
  });
  // Fallen log with mushrooms, ferns and bushes crowding the path.
  const log = cyl(g, 0.34, 0.40, 3.6, MT(woodTex(true)), -3.9, 0.36, 2.2, 14);
  log.rotation.z = Math.PI / 2; log.rotation.y = 0.5;
  for (let i = 0; i < 6; i++) {
    const mx = -4.9 + i * 0.42, mz = 2.75 - i * 0.22;
    cyl(g, 0.035, 0.05, 0.16, M("#E8DCC0"), mx, 0.72, mz, 8);
    cone(g, 0.13, 0.13, M(i % 2 ? "#C93A2A" : "#E8861E", 0.8), mx, 0.85, mz, 12);
  }
  bush(g, -2.3, 4.3, 1.25, 1229); bush(g, 2.5, 4.5, 1.15, 1231);
  bush(g, -2.6, 0.6, 1.1, 1237); bush(g, 2.7, -0.9, 1.05, 1249);
  bush(g, -2.4, -3.0, 1.15, 1259); bush(g, 2.6, -3.4, 1.1, 1277);
  bush(g, -6.3, 1.2, 1.2, 1283); bush(g, 4.1, 2.2, 0.95, 1289);
  ups.push(grassTufts(g, 52, { x: 14.6, z: 9.6 }, 1291));
  // Camp at the bend: shelter, fire with smoke, gold cargo.
  const shelter = new THREE.Group(); shelter.position.set(-4.6, 0, -3.3); shelter.rotation.y = 0.5; g.add(shelter);
  for (const sx of [-1, 1]) cyl(shelter, 0.05, 0.06, 1.9, MT(bambooTex()), sx * 1.05, 0.95, 0.55, 8);
  const roofSlab = box(shelter, 2.7, 0.09, 2.0, MT(thatchTex()), 0, 2.05, 0);
  roofSlab.rotation.x = 0.30;
  box(shelter, 2.3, 0.08, 1.5, MT(bambooTex()), 0, 0.42, 0);
  goldPileMesh(shelter, -0.55, 0.1, 0.55, 1297, 0.46);
  box(shelter, 0.55, 0.45, 0.55, MT(woodTex()), 0.6, 0.69, -0.1, 0.25);
  ups.push(lantern(shelter, 1.0, 1.95, 0.75, 1301, "#C9971F", 0.9));
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    rock(g, -2.9 + Math.cos(a) * 0.55, 0.13, -2.5 + Math.sin(a) * 0.55, 0.17, 1310 + i * 3);
  }
  cone(g, 0.34, 0.55, M("#E86A1E", 0.8), -2.9, 0.34, -2.5, 12);
  cone(g, 0.20, 0.42, M("#F5C84C", 0.8), -2.9, 0.48, -2.5, 12);
  const smoke = smokeColumn(0.75, 1327, "#D8DCD2", 2.6, 0.7);
  smoke.g.position.set(-2.9, 0.65, -2.5); g.add(smoke.g);
  ups.push(smoke.update);
  yardProps(g, 3.9, -3.6, 1361);
  ups.push(mistSheets(g, 5, 15, 1367, "#E2F0E2", 0.7));
  ups.push(fallingLeaves(g, 24, { x: 13.5, z: 9, top: 5.8 }, 1373));
  ups.push(dustMotes(g, 34, { x: 12.5, y: 4.6, z: 8.5 }, 1381, "#FFF2C0", 0.036));
  ups.push(circlingBirds(g, 5, 5.2, 7.6, 1399));
  return asset(g, 15, 8.2, 10.5, combine(ups));
};

// ---------------------------------------------------------------- PROP
// Perahu on a river slice: water strip with flowing texture and
// foam, banks, rocks, the boat bobbing and rowing in place.
export const makePropPerahu = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  groundSlab(g, 9.6, 6.4, "grass", 0, 0);
  const water = waterTex().clone();
  water.repeat.set(3.2, 1.4); water.needsUpdate = true;
  const surface = box(g, 9.6, 0.16, 3.6, new THREE.MeshStandardMaterial({
    map: water, roughness: 0.24, metalness: 0.08, roughnessMap: noiseTex(), bumpMap: noiseTex(), bumpScale: 0.35,
  }), 0, 0.10, 0.2);
  surface.castShadow = false;
  groundSlab(g, 9.6, 1.1, "sand", 0, 2.45, 0.05);
  groundSlab(g, 9.6, 1.1, "sand", 0, -2.05, 0.05);
  const rFoam = rng(1409);
  const foams: Array<{ m: THREE.Mesh; z: number; off: number; sp: number }> = [];
  for (let i = 0; i < 18; i++) {
    const m = box(g, 0.6 + rFoam() * 0.9, 0.035, 0.16 + rFoam() * 0.2,
      new THREE.MeshBasicMaterial({ color: "#EAF6EE", transparent: true, opacity: 0.5 }), 0, 0.21, 0);
    m.castShadow = false;
    foams.push({ m, z: 0.2 + (rFoam() - 0.5) * 3.0, off: rFoam(), sp: 0.10 + rFoam() * 0.08 });
  }
  ups.push((t) => {
    water.offset.x = -frac(t * 0.14);
    for (const f of foams) {
      const k = frac(t * f.sp + f.off);
      f.m.position.set((k - 0.5) * 9.4, 0.21, f.z + Math.sin(t * 1.2 + f.off * 18) * 0.08);
      (f.m.material as THREE.MeshBasicMaterial).opacity = 0.5 * Math.sin(k * Math.PI);
    }
  });
  ups.push(goldSparkles(g, 30, { x: 9, y: 0.3, z: 3.2 }, 1423, 0, 0.2));
  const boat = boatMesh(1.18, 1427);
  boat.g.userData.baseY = 0.22;
  boat.g.position.set(-0.3, 0.22, 0.2); g.add(boat.g);
  ups.push((t) => {
    boat.g.position.x = -0.3 + Math.sin(t * 0.55) * 0.35;
    boat.update(t);
  });
  const rRock = rng(1429);
  for (let i = 0; i < 10; i++) {
    rock(g, (rRock() - 0.5) * 9, 0.16, i % 2 ? 2.5 : -2.1, 0.18 + rRock() * 0.26, 1430 + i * 3);
  }
  goldPileMesh(g, 3.9, 2.6, 0.7, 1439, 0.06);
  yardProps(g, -4.0, 2.7, 1447);
  ups.push(palmTree(g, -4.3, -2.5, 4.2, 1451, 0.18));
  ups.push(rainTree(g, 4.4, -2.6, 4.5, 1453));
  bush(g, -3.2, -2.7, 0.95, 1459); bush(g, 3.3, 2.9, 0.9, 1471);
  ups.push(grassTufts(g, 20, { x: 9.2, z: 1.6 }, 1481, 0, 2.9));
  ups.push(fallingLeaves(g, 10, { x: 8.5, z: 5, top: 4.4 }, 1483));
  ups.push(dustMotes(g, 18, { x: 8.5, y: 3.4, z: 5 }, 1487, "#FFE9B0", 0.033));
  return asset(g, 9.8, 5.6, 6.6, combine(ups));
};
// Tumpukan emas hero prop: big nugget mound, open chest spilling
// ingots, sacks, scales behind, sparkles over everything.
export const makePropTumpukanEmas = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  groundSlab(g, 8.4, 6.2, "dirt", 0, 0.1);
  groundSlab(g, 7.2, 5.0, "paving", 0, 0, 0.03);
  goldPileMesh(g, -0.7, -0.5, 1.9, 1493, 0.05);
  goldPileMesh(g, 2.5, 0.9, 1.05, 1499, 0.05);
  goldPileMesh(g, -3.0, 1.3, 0.85, 1511, 0.05);
  // Open chest spilling ingots toward camera.
  const chest = new THREE.Group(); chest.position.set(1.15, 0.05, 2.15); chest.rotation.y = -0.3; g.add(chest);
  box(chest, 1.7, 0.78, 1.05, MT(woodTex(true)), 0, 0.39, 0);
  box(chest, 1.78, 0.14, 1.12, goldPlain(), 0, 0.80, 0);
  for (const sx of [-1, 1]) box(chest, 0.14, 0.82, 1.10, goldPlain(), sx * 0.72, 0.41, 0);
  const lid = new THREE.Group(); lid.position.set(0, 0.84, -0.52); chest.add(lid);
  box(lid, 1.7, 0.14, 1.05, MT(woodTex(true)), 0, 0.07, 0.52);
  box(lid, 1.74, 0.10, 0.16, goldPlain(), 0, 0.10, 1.0);
  lid.rotation.x = -1.85;
  goldPileMesh(chest, 0, 0.05, 0.85, 1523, 0.72);
  for (let i = 0; i < 5; i++) ingot(chest, -0.6 + i * 0.3, 0.06, 0.85 + (i % 2) * 0.22, i * 0.5, 1.0);
  ups.push((t) => { lid.rotation.x = -1.85 + Math.sin(t * 0.9) * 0.035; });
  // Sacks and baskets of nuggets flanking the mound.
  const r = rng(1531);
  for (let i = 0; i < 4; i++) {
    const sx = i % 2 ? 3.35 : -3.45;
    const sz = -0.9 + Math.floor(i / 2) * 1.15;
    const sack = sph(g, 0.46, M(i ? "#A88A5E" : "#96784E", 0.95), sx, 0.40, sz, 0.92);
    sack.scale.x = 0.88;
    goldPileMesh(g, sx, sz, 0.5, 1540 + i * 3, 0.72);
    cyl(g, 0.5, 0.38, 0.44, MT(bambooTex()), sx + (r() - 0.5) * 0.4, 0.22, sz + 0.95, 14);
    goldPileMesh(g, sx, sz + 0.95, 0.48, 1560 + i * 3, 0.42);
  }
  const scales = scalesMesh(1.0, 1571);
  scales.g.position.set(2.85, 0.05, -1.85); g.add(scales.g);
  ups.push(scales.update);
  ups.push(goldSparkles(g, 48, { x: 7.6, y: 2.4, z: 4.8 }, 1579, 0, 0.3));
  ups.push(dustMotes(g, 22, { x: 7.6, y: 3.2, z: 5 }, 1583, "#FFE9B0", 0.034));
  ups.push(grassTufts(g, 16, { x: 8.2, z: 1.5 }, 1597, 0, 2.85));
  bush(g, -3.9, -2.2, 0.95, 1601); bush(g, 3.95, -2.3, 0.9, 1607);
  return asset(g, 8.6, 4.6, 6.4, combine(ups));
};
// Timbangan hero prop: big scales on a market table, gold piles
// and weights around, stall awning hint behind, lanterns.
export const makePropTimbangan = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  groundSlab(g, 8.0, 5.8, "dirt", 0, 0.1);
  groundSlab(g, 6.8, 4.6, "paving", 0, 0, 0.03);
  // Awning backdrop on four posts.
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    cyl(g, 0.06, 0.075, 3.6, MT(woodTex(true)), sx * 2.9, 1.8, sz * 1.55 - 0.4, 9);
  }
  const awning = box(g, 6.5, 0.08, 3.9, MT(clothTex("#B82A2A", "#F5EFE0")), 0, 3.72, -0.4);
  awning.rotation.x = 0.16;
  for (let i = 0; i < 11; i++) {
    sph(g, 0.13, M(i % 2 ? "#B82A2A" : "#F5EFE0", 0.85), -3.0 + i * 0.6, 3.42, 1.42, 0.75);
  }
  box(g, 5.6, 0.16, 2.2, MT(woodTex()), 0, 0.72, -0.2);
  for (const sx of [-1, 1]) box(g, 0.16, 0.72, 1.9, MT(woodTex(true)), sx * 2.55, 0.36, -0.2);
  const scales = scalesMesh(1.45, 1609);
  scales.g.position.set(0, 0.80, -0.35); g.add(scales.g);
  ups.push(scales.update);
  goldPileMesh(g, -2.15, 0.45, 0.85, 1613, 0.80);
  goldPileMesh(g, 2.2, 0.4, 0.75, 1619, 0.80);
  goldPileMesh(g, -1.5, 1.95, 0.95, 1621, 0.05);
  goldPileMesh(g, 1.7, 2.05, 0.85, 1627, 0.05);
  const r = rng(1637);
  for (let i = 0; i < 6; i++) {
    cyl(g, 0.16 - (i % 3) * 0.03, 0.20 - (i % 3) * 0.03, 0.22, M("#3E3A34", 0.55, 0.5),
      1.15 + (i % 3) * 0.42, 0.91 + Math.floor(i / 3) * 0.24, -1.05, 12);
    ingot(g, -1.35 + (i % 3) * 0.5, 0.80 + Math.floor(i / 3) * 0.22, -1.1, r() * 0.6, 1.0);
  }
  ups.push(lantern(g, -2.75, 3.55, 1.25, 1657, "#C93A2A"));
  ups.push(lantern(g, 2.75, 3.55, 1.25, 1663, "#C9971F"));
  ups.push(lantern(g, 0, 3.62, 1.35, 1667, "#2E6E5E"));
  yardProps(g, -3.35, 1.9, 1669);
  yardProps(g, 3.4, 1.95, 1693);
  ups.push(goldSparkles(g, 38, { x: 7, y: 2.6, z: 4.4 }, 1697, 0, 0.2));
  ups.push(dustMotes(g, 20, { x: 7.2, y: 3.4, z: 4.8 }, 1699, "#FFE9B0", 0.033));
  ups.push(grassTufts(g, 16, { x: 7.8, z: 1.4 }, 1709, 0, 2.7));
  return asset(g, 8.2, 5.4, 6.0, combine(ups));
};
// Number plate, same style as Prambanan: wood posts, dark board,
// gold number and sub-label on a wide 1024x384 canvas face, mini
// gonjong finials on the posts for the Adityawarman touch.
export const makeNumberPlate = (main: string, sub: string): Asset3D => {
  const g = new THREE.Group();
  for (const sx of [-1, 1]) cyl(g, 0.07, 0.09, 1.7, MT(woodTex(true)), sx * 1.45, 0.85, -0.12, 10);
  const board = new THREE.Group(); board.position.set(0, 2.05, 0); g.add(board);
  box(board, 3.9, 1.55, 0.14, MT(woodTex(true)), 0, 0, -0.08);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(3.72, 1.40),
    MT(wideTextTex("adiPlate" + main + sub, [main], "#2E1C0E", "#F5D98A", sub)));
  face.position.z = 0.005; board.add(face);
  for (const sx of [-1, 1]) sph(board, 0.075, goldPlain(), sx * 1.78, 0.62, 0.02);
  for (const sx of [-1, 1]) gonjongRoof(g, 0.62, 0.5, 0.42, 3, sx * 1.45, 1.70, -0.12);
  const sparkle = goldSparkles(g, 10, { x: 3.6, y: 1.6, z: 0.8 }, 1721, 0, 0.3);
  const update = (t: number) => {
    board.rotation.z = Math.sin(t * 1.15) * 0.012;
    const pop = 1 + Math.sin(t * 2.3) * 0.008;
    board.scale.set(pop, pop, 1);
    sparkle(t);
  };
  return asset(g, 4.3, 3.4, 1.2, update);
};
