// assetlib3d.ts - ASSET-FIRST Trunajaya (INFOIN AJA Short, 1080x1920).
// Real three.js geometry from code only: no Blender, no GLB, no AI images.
// Canvas textures from code for surfaces and text only; every form is a
// mesh. Wide text plates use 1024x384 canvas on wide planes (Tan Malaka
// lesson: portrait text on a wide plane gets squashed).
// Contract (same as Antasari assetlib3d, proven published): builders
// return { g, update, frame }, origin at floor y=0, update(t) is a pure
// deterministic function of t seconds (no accumulation, no Math.random).
// Every ENV builder has min 3 purposeful environment motions from the
// first second; motions are listed in assets/MANIFEST_3D.json per asset.
// On-screen numbers only (from brief): 1677, 1656, 1676, 9000, 300.000,
// 18 TAHUN. No invented figures; plate sub-labels to verify vs script.
// Characters always stand on land, dock or palace floor, never on water:
// port and coast builders keep clear land banks in front.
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
const woodTex = (dark = false) => ctex(dark ? "truWoodDark" : "truWood", 512, 256, (g, r) => {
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
const plankWallTex = (dark = false) => ctex(dark ? "truPlankDark" : "truPlank", 512, 512, (g, r) => {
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
const thatchTex = () => ctex("truThatch", 512, 512, (g, r) => {
  g.fillStyle = "#2A1E12"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const x = r() * 512, y = r() * 512, l = 26 + r() * 46;
    g.strokeStyle = ["#43301C", "#201608", "#554026", "#312214"][Math.floor(r() * 4)];
    g.lineWidth = 2 + r() * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 10, y + l); g.stroke();
  }
});
const groundTex = (kind: "grass" | "dirt" | "sand") => ctex("truGround" + kind, 256, 256, (g, r) => {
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
const carpetTex = () => ctex("truCarpet", 512, 512, (g) => {
  g.fillStyle = "#7A2430"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "#D9A83C"; g.lineWidth = 10; g.strokeRect(26, 26, 460, 460);
  g.lineWidth = 4; g.strokeRect(58, 58, 396, 396);
  g.fillStyle = "#D9A83C";
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
    const x = 106 + i * 76, y = 106 + j * 76;
    g.beginPath(); g.moveTo(x, y - 24); g.lineTo(x + 24, y); g.lineTo(x, y + 24); g.lineTo(x - 24, y); g.closePath(); g.fill();
  }
});


// Red brick wall, Mataram keraton and Kediri gates (Plered brickwork).
const brickTex = (dark = false) => ctex(dark ? "truBrickDark" : "truBrick", 512, 512, (g, r) => {
  g.fillStyle = dark ? "#5E3A2C" : "#7A4A34"; g.fillRect(0, 0, 512, 512);
  const cols = dark ? ["#6E4434", "#5A3628", "#75503C", "#633E2E"] : ["#8E5A3E", "#7C4C32", "#9A6444", "#845236"];
  for (let row = 0; row < 12; row++) {
    const y = row * 43, off = row % 2 ? -64 : 0;
    for (let col = 0; col < 5; col++) {
      g.fillStyle = cols[Math.floor(r() * 4)];
      g.fillRect(off + col * 128 + 3, y + 3, 122, 37);
      g.fillStyle = "rgba(255,220,180,0.10)";
      g.fillRect(off + col * 128 + 3, y + 3, 122, 6);
    }
  }
  g.fillStyle = "rgba(40,24,16,0.35)";
  for (let i = 0; i < 500; i++) g.fillRect(r() * 512, r() * 512, 3, 2);
});
// Batik cloth: dark indigo-brown ground, kawung-ish circles and dots.
const batikTex = () => ctex("truBatik", 512, 512, (g) => {
  g.fillStyle = "#3A2A3E"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const x = 64 + i * 128, y = 64 + j * 128;
    g.strokeStyle = "#D8B84A"; g.lineWidth = 5;
    for (const [dx, dy] of [[0, -34], [0, 34], [-34, 0], [34, 0]] as Array<[number, number]>) {
      g.beginPath(); g.ellipse(x + dx, y + dy, 26, 34, dx ? Math.PI / 2 : 0, 0, Math.PI * 2); g.stroke();
    }
    g.fillStyle = "#E8D8B8"; g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = "rgba(232,216,184,0.55)";
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    g.beginPath(); g.arc(32 + i * 64, 32 + j * 64, 4, 0, Math.PI * 2); g.fill();
  }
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
// stripe gives a plain banner (single colour, no emblem claim).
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
  const tex = ctex("truWater", 256, 256, (cv, r) => {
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
// re-skinned in Javanese wood planks for keraton and houses.
type RoomOpts = {
  roomHalf: number; backZ: number; frontZ: number; ceilY: number;
  backW: number; backH: number; dark?: boolean; brick?: boolean;
};
function roomShell(g: THREE.Group, o: RoomOpts) {
  const depth = o.frontZ - o.backZ, midZ = (o.frontZ + o.backZ) / 2;
  const darkWood = MT(woodTex(true));
  const wall = o.brick ? MT(brickTex()) : MT(plankWallTex(o.dark));
  const wallSide = o.brick ? MT(brickTex(true)) : MT(plankWallTex(!o.dark));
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
// Jukung perahu: long narrow hull, raised bow and stern tips, small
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

// ---------------------------------------------------------------- Javanese helpers
// Joglo tiered roof: stacked prism tiers shrinking upward, ridge beam
// and finial. Origin at eave line y, centred x/z.
function jogloRoof(g: THREE.Group, x: number, y: number, z: number, w: number, d: number, tiers = 3, damaged = false) {
  const roofMat = MT(thatchTex());
  let cy = y, cw = w, cd = d;
  for (let i = 0; i < tiers; i++) {
    const th = 0.85 - i * 0.14;
    const tier = prismRoof(g, cw, th, cd, roofMat, x, cy, z);
    if (damaged && i === tiers - 1) { tier.rotation.z = 0.10; tier.position.x = x + 0.28; }
    // Eave trim board under each tier.
    box(g, cw + 0.16, 0.10, cd + 0.16, MT(woodTex(true)), x, cy + 0.02, z);
    cy += th * 0.78; cw *= 0.68; cd *= 0.72;
  }
  box(g, 0.22, 0.20, cd + 0.7, MT(woodTex(true)), x, cy + 0.28, z);
  cone(g, 0.16, 0.55, M("#C9A227", 0.45), x, cy + 0.62, z, 10);
  return cy + 0.9;
}
// Pendopo pavilion: stone platform, pillar rows, joglo roof, optional
// back wall. Origin at ground centre. Returns roof top height.
function pendopo(g: THREE.Group, x: number, z: number, w: number, d: number, pillarH: number, opts: { backWall?: boolean; damaged?: boolean } = {}) {
  const pg = new THREE.Group(); pg.position.set(x, 0, z); g.add(pg);
  box(pg, w + 0.9, 0.42, d + 0.9, M("#8A7A68"), 0, 0.21, 0);
  box(pg, w + 0.3, 0.30, d + 0.3, M("#9A8A74"), 0, 0.55, 0);
  const px = w / 2 - 0.45, pz = d / 2 - 0.45;
  const pillarXs = [-px, -px / 3, px / 3, px];
  for (const cx of pillarXs) for (const cz of [-pz, pz]) {
    cyl(pg, 0.17, 0.21, pillarH, MT(woodTex(true)), cx, 0.7 + pillarH / 2, cz, 12);
    box(pg, 0.52, 0.30, 0.52, M("#8A7A68"), cx, 0.82, cz);
    box(pg, 0.48, 0.24, 0.48, MT(woodTex(true)), cx, 0.7 + pillarH - 0.05, cz);
  }
  for (const cz of [-pz, pz]) box(pg, w, 0.24, 0.20, MT(woodTex(true)), 0, 0.7 + pillarH + 0.10, cz);
  for (const cx of [-px, px]) box(pg, 0.20, 0.24, d, MT(woodTex(true)), cx, 0.7 + pillarH + 0.10, 0);
  if (opts.backWall) {
    box(pg, w - 0.4, pillarH, 0.18, MT(brickTex()), 0, 0.7 + pillarH / 2, -pz - 0.15);
    for (const wx of [-w / 4, w / 4]) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.5),
        new THREE.MeshBasicMaterial({ color: opts.damaged ? "#3A2418" : "#F2C878" }));
      win.position.set(wx, 0.7 + pillarH * 0.55, -pz - 0.04); pg.add(win);
      box(pg, 1.1, 0.10, 0.08, MT(woodTex(true)), wx, 0.7 + pillarH * 0.55 + 0.8, -pz - 0.02);
    }
  }
  const top = jogloRoof(pg, 0, 0.7 + pillarH + 0.22, 0, w + 1.5, d + 1.5, 3, opts.damaged);
  return top;
}
// Candi bentar split gate: two stepped brick towers with a gap between.
function splitGate(g: THREE.Group, x: number, z: number, s = 1) {
  for (const side of [-1, 1]) {
    const tw = new THREE.Group(); tw.position.set(x + side * 1.55 * s, 0, z); tw.scale.setScalar(s); g.add(tw);
    let w = 2.1, y = 0;
    for (let i = 0; i < 5; i++) {
      const h = 0.95 - i * 0.07;
      box(tw, w, h, 1.7 - i * 0.16, MT(brickTex(i % 2 === 0)), side * i * 0.10, y + h / 2, 0);
      y += h; w -= 0.34;
    }
    cone(tw, 0.34, 0.8, MT(brickTex(true)), side * 0.5, y + 0.36, 0, 4).rotation.y = Math.PI / 4;
    // Stepped inner edge blocks facing the gap.
    for (let i = 0; i < 4; i++) {
      box(tw, 0.34, 0.5, 1.2, MT(brickTex(true)), -side * (0.95 - i * 0.16), 0.7 + i * 0.95, 0);
    }
  }
  box(g, 4.6 * s, 0.18, 2.4 * s, M("#9A8A74"), x, 0.09, z);
}
// Palm tree with swaying fronds, Madura and north coast.
function palmTree(g: THREE.Group, x: number, z: number, h: number, seed: number) {
  const r = rng(seed);
  const pivot = new THREE.Group(); pivot.position.set(x, 0, z); g.add(pivot);
  const lean = (r() - 0.5) * 0.22;
  let px = 0, py = 0;
  for (let i = 0; i < 5; i++) {
    const seg = cyl(pivot, 0.13 - i * 0.012, 0.17 - i * 0.012, h / 5 + 0.12, MT(woodTex()), px, py + h / 10, 0, 9);
    seg.rotation.z = lean;
    px += Math.sin(-lean) * (h / 5); py += Math.cos(lean) * (h / 5);
  }
  const crown = new THREE.Group(); crown.position.set(px, py + 0.15, 0); pivot.add(crown);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + r() * 0.4;
    const frond = cone(crown, 0.30, 2.3, M(i % 2 ? "#3E7A34" : "#4C8A3A"), Math.cos(a) * 1.0, 0.28, Math.sin(a) * 1.0, 7);
    frond.scale.z = 0.32;
    frond.rotation.set(Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15);
  }
  for (let i = 0; i < 3; i++) sph(crown, 0.17, M("#6E4A26"), (r() - 0.5) * 0.5, -0.18, (r() - 0.5) * 0.5);
  const phase = r() * 6.28;
  return (t: number) => {
    pivot.rotation.z = Math.sin(t * 0.8 + phase) * 0.020;
    crown.rotation.y = Math.sin(t * 0.55 + phase) * 0.08;
    crown.rotation.z = Math.sin(t * 1.1 + phase * 1.6) * 0.035;
  };
}
// Market stall with swaying cloth awning, crates and sacks.
function marketStall(g: THREE.Group, x: number, z: number, ry: number, awningCol: string, seed: number) {
  const st = new THREE.Group(); st.position.set(x, 0, z); st.rotation.y = ry; g.add(st);
  box(st, 2.6, 0.14, 1.5, MT(woodTex()), 0, 0.95, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    cyl(st, 0.06, 0.07, 2.5, MT(woodTex(true)), sx * 1.22, 1.25, sz * 0.68, 8);
  }
  const awning = new THREE.Group(); awning.position.set(0, 2.55, 0); st.add(awning);
  const cloth = prismRoof(awning, 3.1, 0.55, 2.0, M(awningCol), 0, 0, 0);
  cloth.castShadow = true;
  box(awning, 3.1, 0.34, 0.06, M(awningCol), 0, -0.14, 0.98);
  const r = rng(seed);
  for (let i = 0; i < 7; i++) {
    sph(st, 0.20 + r() * 0.10, M(["#E86A1E", "#C22E22", "#7AA244", "#E8B83A"][i % 4]),
      -1.0 + i * 0.34, 1.18 + (i % 2) * 0.16, 0.25 - (i % 3) * 0.28, 0.9);
  }
  crate(st, -1.7, 0.42, 0.7, 0.84, 0.15);
  sack(st, 1.75, 0, 0.65, 0.95);
  const phase = r() * 6.28;
  return (t: number) => {
    awning.rotation.z = Math.sin(t * 1.6 + phase) * 0.030;
    awning.rotation.x = Math.sin(t * 1.25 + phase * 1.4) * 0.022;
  };
}
// Sailing ship for the north coast port: hull, two masts, cloth sails
// swaying, stern banner. Origin at waterline, bow toward +x.
function sailingShip(s = 1, seed = 61) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-2.8, 0.95); hullShape.lineTo(-2.55, 0.10); hullShape.lineTo(2.0, 0.02);
  hullShape.lineTo(3.0, 0.80); hullShape.lineTo(2.85, 1.0); hullShape.lineTo(-2.8, 1.02);
  hullShape.closePath();
  const hullGeo = new THREE.ExtrudeGeometry(hullShape, { depth: 1.2, bevelEnabled: false });
  hullGeo.translate(0, 0, -0.6);
  const hull = new THREE.Mesh(hullGeo, MT(woodTex(true)));
  hull.castShadow = true; hull.receiveShadow = true; g.add(hull);
  box(g, 5.6, 0.16, 1.26, M("#8A2A22", 0.65), -0.02, 0.72, 0);
  box(g, 5.3, 0.12, 1.30, MT(woodTex()), -0.05, 1.04, 0);
  box(g, 1.5, 0.75, 0.95, MT(plankWallTex()), -1.85, 1.45, 0);
  prismRoof(g, 1.8, 0.42, 1.2, MT(thatchTex()), -1.85, 1.82, 0);
  crate(g, 0.7, 1.42, 0.1, 0.66, 0.2);
  sack(g, 1.55, 1.08, -0.15, 0.72);
  barrel(g, -0.35, 0.25, 0.85);
  const sails: THREE.Group[] = [];
  for (const [mx, mh] of [[1.15, 3.6], [-0.95, 3.1]] as Array<[number, number]>) {
    cyl(g, 0.05, 0.075, mh, MT(woodTex(true)), mx, 1.0 + mh / 2, 0, 9);
    const yard = cyl(g, 0.035, 0.035, 2.15, MT(woodTex(true)), mx, 1.0 + mh - 0.35, 0, 8);
    yard.rotation.x = Math.PI / 2;
    const sailPivot = new THREE.Group(); sailPivot.position.set(mx, 1.0 + mh - 0.38, 0); g.add(sailPivot);
    const sailShape = new THREE.Shape();
    sailShape.moveTo(-1.02, 0); sailShape.lineTo(1.02, 0);
    sailShape.quadraticCurveTo(0.72, -mh * 0.34, 0.55, -mh * 0.52);
    sailShape.lineTo(-0.55, -mh * 0.52);
    sailShape.quadraticCurveTo(-0.72, -mh * 0.34, -1.02, 0);
    const sail = new THREE.Mesh(new THREE.ShapeGeometry(sailShape, 10),
      new THREE.MeshStandardMaterial({ color: "#F0E4C8", side: THREE.DoubleSide, roughness: 0.95 }));
    sail.rotation.y = Math.PI / 2; sail.castShadow = true; sailPivot.add(sail);
    // Red stripe low on the sail.
    const stripe = box(sailPivot, 0.03, 0.22, 1.18, M("#B82A2A"), 0.02, -mh * 0.44, 0);
    stripe.castShadow = false;
    sails.push(sailPivot);
  }
  const flag = flagMesh(1.05, 0.62, ["#B82A2A"], 0.07);
  flag.m.position.set(-2.95, 3.15, 0); flag.m.rotation.y = Math.PI; g.add(flag.m);
  cyl(g, 0.035, 0.045, 2.2, MT(woodTex(true)), -2.62, 2.35, 0, 8);
  void seed;
  const update = (t: number) => {
    g.position.y = Math.sin(t * 0.9 + 0.8) * 0.055;
    g.rotation.z = Math.sin(t * 0.66) * 0.016;
    g.rotation.x = Math.sin(t * 0.78 + 0.5) * 0.012;
    sails.forEach((sp, i) => { sp.rotation.x = Math.sin(t * 1.15 + i * 1.9) * 0.055; });
    flag.update(t);
  };
  return { g, update };
}
// Flame cluster for burning palace and battlefield fires: layered cones,
// rising sparks, optional point light. No stone ring.
function flameCluster(g: THREE.Group, x: number, y: number, z: number, s: number, seed: number, withLight = false) {
  const r = rng(seed);
  const fire = new THREE.Group(); fire.position.set(x, y, z); fire.scale.setScalar(s); g.add(fire);
  const flames: THREE.Mesh[] = [];
  const cols = ["#D84E12", "#F58A1E", "#FBBF3C"];
  cols.forEach((c, i) => {
    const f = cone(fire, 0.52 - i * 0.13, 1.7 - i * 0.32,
      new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.90 - i * 0.10 }),
      (r() - 0.5) * 0.3, 0.85, (r() - 0.5) * 0.3, 12);
    f.castShadow = false; flames.push(f);
  });
  const sparks: Array<{ m: THREE.Mesh; off: number; a: number }> = [];
  for (let i = 0; i < 18; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5),
      new THREE.MeshBasicMaterial({ color: "#FFC860", transparent: true, opacity: 0.9 }));
    m.castShadow = false; fire.add(m);
    sparks.push({ m, off: r(), a: r() * 6.28 });
  }
  let light: THREE.PointLight | null = null;
  if (withLight) {
    light = new THREE.PointLight("#FF8A30", 11, 11, 1.8);
    light.position.set(0, 1.1, 0.4); fire.add(light);
  }
  const update = (t: number) => {
    const flick = Math.sin(t * 12.3 + seed) * 0.5 + Math.sin(t * 18.7 + seed * 2) * 0.5;
    flames.forEach((f, i) => {
      f.scale.set(1 + flick * (0.16 + i * 0.05), 1 + Math.sin(t * (12 + i * 2.6) + i * 2) * 0.22, 1);
      f.rotation.z = Math.sin(t * 8.2 + i * 1.9 + seed) * 0.13;
      f.rotation.y = t * (1.0 + i * 0.55);
    });
    for (const sp of sparks) {
      const k = frac(t * 0.5 + sp.off);
      sp.m.position.set(Math.cos(sp.a + k * 3.4) * 0.42 * k, 0.5 + k * 2.9, Math.sin(sp.a + k * 3.4) * 0.42 * k);
      (sp.m.material as THREE.MeshBasicMaterial).opacity = 0.95 * (1 - k);
    }
    if (light) light.intensity = 11 + flick * 3.2;
  };
  return update;
}
// Cannon with recoil, muzzle flash and smoke puff on a 4.5 s cycle.
// Barrel points toward +x. Origin at ground centre.
function cannonMesh(s = 1, seed = 71) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  const body = new THREE.Group(); g.add(body);
  const barrel = cyl(body, 0.17, 0.24, 2.3, M("#2E3238", 0.42), 0.35, 0.92, 0, 18);
  barrel.rotation.z = Math.PI / 2 - 0.10;
  const muzzle = cyl(body, 0.23, 0.20, 0.30, M("#3A3E44", 0.42), 1.48, 1.04, 0, 18);
  muzzle.rotation.z = Math.PI / 2 - 0.10;
  sph(body, 0.17, M("#2E3238", 0.42), -0.86, 0.80, 0);
  for (const rx of [-0.45, 0.25, 0.95]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.235 - rx * 0.03, 0.035, 8, 20), M("#C9A227", 0.45));
    ring.position.set(rx, 0.92 + rx * 0.10, 0); ring.rotation.y = Math.PI / 2; ring.castShadow = true; body.add(ring);
  }
  for (const sz of [-1, 1]) {
    const cheek = box(body, 1.7, 0.62, 0.14, MT(woodTex(true)), -0.1, 0.62, sz * 0.30);
    cheek.rotation.z = 0.06;
  }
  const trail = box(body, 1.5, 0.20, 0.34, MT(woodTex(true)), -1.25, 0.30, 0);
  trail.rotation.z = -0.24;
  const wheels: THREE.Group[] = [];
  for (const sz of [-1, 1]) {
    const wheel = new THREE.Group(); wheel.position.set(0.05, 0.52, sz * 0.48); body.add(wheel);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.50, 0.075, 10, 26), MT(woodTex(true)));
    rim.castShadow = true; wheel.add(rim);
    for (let i = 0; i < 4; i++) {
      const spoke = box(wheel, 0.94, 0.09, 0.07, MT(woodTex()), 0, 0, 0);
      spoke.rotation.z = (i / 4) * Math.PI;
    }
    cyl(wheel, 0.13, 0.13, 0.14, M("#33373D", 0.45), 0, 0, 0, 12).rotation.x = Math.PI / 2;
    wheels.push(wheel);
  }
  // Cannonballs stacked beside the trail.
  sph(g, 0.21, M("#22262C", 0.45), -1.15, 0.21, 0.78);
  sph(g, 0.21, M("#22262C", 0.45), -0.72, 0.21, 0.82);
  sph(g, 0.21, M("#2A2E34", 0.45), -0.94, 0.56, 0.80);
  const flash = cone(body, 0.34, 1.15, new THREE.MeshBasicMaterial({ color: "#FFC860", transparent: true, opacity: 0 }), 2.05, 1.10, 0, 12);
  flash.rotation.z = -Math.PI / 2 + 0.10; flash.castShadow = false;
  const smoke = smokeColumn(0.62, seed, "#B8B2A8", 2.6);
  smoke.g.position.set(1.75, 1.12, 0); body.add(smoke.g);
  const update = (t: number) => {
    const cyc = frac(t / 4.5);
    // Recoil kick decays fast after the shot at cycle start.
    const kick = Math.exp(-cyc * 9) * 0.42;
    body.position.x = -kick;
    body.rotation.z = kick * 0.05;
    for (const w of wheels) w.rotation.z = kick / 0.52;
    const flashK = Math.max(0, 1 - cyc * 14);
    (flash.material as THREE.MeshBasicMaterial).opacity = flashK * 0.95;
    flash.scale.set(0.6 + flashK * 0.9, 0.6 + flashK * 1.1, 0.6 + flashK * 0.9);
    smoke.update(t);
  };
  return { g, update };
}
// Real coin pile: stacked gold coin cylinders with a glint pulse.
function coinPile(g: THREE.Group, x: number, y: number, z: number, r: number, seed: number) {
  const rnd = rng(seed);
  const gold = new THREE.MeshStandardMaterial({
    color: "#E8B83A", roughness: 0.32, metalness: 0.55,
    emissive: "#8A5E10", emissiveIntensity: 0.25,
  });
  const pile = new THREE.Group(); pile.position.set(x, y, z); g.add(pile);
  for (let i = 0; i < 42; i++) {
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * r;
    const coin = cyl(pile, 0.11, 0.11, 0.035, gold,
      Math.cos(a) * d, 0.03 + (1 - d / r) * 0.30 * rnd(), Math.sin(a) * d, 14);
    coin.rotation.set((rnd() - 0.5) * 0.7, rnd() * 3, (rnd() - 0.5) * 0.7);
  }
  for (let i = 0; i < 7; i++) {
    cyl(pile, 0.11, 0.11, 0.035, gold, (rnd() - 0.5) * r, 0.06 + i * 0.037, (rnd() - 0.5) * r, 14);
  }
  return (t: number) => {
    gold.emissiveIntensity = 0.22 + Math.max(0, Math.sin(t * 2.6 + seed)) * 0.30;
  };
}
// Throne mesh shared by keraton interior and PROP_TAKHTA.
function throneMesh(cushion = "#8A2432") {
  const g = new THREE.Group();
  box(g, 1.9, 0.30, 1.5, MT(woodTex(true)), 0, 0.15, 0);
  box(g, 1.55, 0.55, 1.15, MT(brickTex(true)), 0, 0.58, -0.05);
  box(g, 1.45, 0.28, 1.05, M(cushion), 0, 0.99, 0.02);
  const back = box(g, 1.65, 2.7, 0.20, MT(woodTex(true)), 0, 2.2, -0.58);
  back.rotation.x = -0.05;
  box(g, 1.30, 2.15, 0.10, MT(batikTex()), 0, 2.15, -0.45);
  for (let i = 0; i < 3; i++) {
    const diamond = box(g, 0.34, 0.34, 0.07, M("#C9A227", 0.45), 0, 1.55 + i * 0.62, -0.38);
    diamond.rotation.z = Math.PI / 4;
  }
  jogloRoof(g, 0, 3.55, -0.58, 2.15, 0.95, 2);
  for (const sx of [-1, 1]) {
    cyl(g, 0.09, 0.11, 3.1, MT(woodTex(true)), sx * 0.88, 1.95, -0.58, 11);
    sph(g, 0.16, M("#C9A227", 0.4), sx * 0.88, 3.62, -0.58);
    box(g, 0.24, 0.16, 1.15, MT(woodTex(true)), sx * 0.88, 1.55, 0.05);
    cyl(g, 0.08, 0.09, 0.75, MT(woodTex(true)), sx * 0.88, 1.15, 0.52, 10);
    sph(g, 0.13, M("#C9A227", 0.4), sx * 0.88, 1.68, 0.58);
  }
  box(g, 1.1, 0.22, 0.6, M(cushion), 0, 0.32, 1.05);
  box(g, 1.25, 0.16, 0.72, MT(woodTex(true)), 0, 0.14, 1.05);
  return g;
}

// ---------------------------------------------------------------- ENV builders
// ENV_KERATON_PLERED_INTERIOR: real room inside the keraton, brick walls
// fill the frame, throne on dais, pillars, batik banners. Motions:
// curtains wave, hanging lamps sway and flicker, banners wave, oil lamp
// flicker, dust motes.
export const makeEnvKeratonPleredInterior = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  roomShell(g, { roomHalf: 4.3, backZ: -2.9, frontZ: 5.1, ceilY: 4.9, backW: 16, backH: 6.6, brick: true });
  ups.push(backWindowCurtains(g, -2.85, 3.0, -2.72, 1.9, 2.9, "#5E2438"));
  ups.push(backWindowCurtains(g, 2.85, 3.0, -2.72, 1.9, 2.9, "#5E2438"));
  sideWindow(g, -1, 4.3, 0.4, 2.9, 1.5, 2.6, "#F7DEA8");
  sideWindow(g, 1, 4.3, 0.4, 2.9, 1.5, 2.6, "#F7DEA8");
  for (const sx of [-1, 1]) for (const pz of [-1.4, 1.3]) {
    const px = sx * 3.15;
    cyl(g, 0.30, 0.36, 0.5, M("#8A7A68"), px, 0.41, pz, 14);
    cyl(g, 0.21, 0.25, 3.5, MT(woodTex(true)), px, 2.4, pz, 14);
    for (const ry of [1.1, 2.2, 3.3]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.055, 8, 20), M("#C9A227", 0.45));
      ring.rotation.x = Math.PI / 2; ring.position.set(px, ry, pz); ring.castShadow = true; g.add(ring);
    }
    box(g, 0.72, 0.34, 0.72, MT(woodTex(true)), px, 4.32, pz);
  }
  box(g, 3.4, 0.28, 2.2, M("#8A7A68"), 0, 0.30, -1.85);
  box(g, 2.7, 0.28, 1.8, M("#9A8A74"), 0, 0.58, -1.95);
  const throne = throneMesh();
  throne.position.set(0, 0.72, -2.05); g.add(throne);
  const runnerTex = carpetTex().clone(); runnerTex.repeat.set(1, 2.4); runnerTex.needsUpdate = true;
  const runner = box(g, 2.2, 0.045, 6.4, MT(runnerTex), 0, 0.19, 1.0);
  runner.castShadow = false;
  // Batik banners between pillars, plain cloth wave, no emblem claim.
  for (const sx of [-1, 1]) {
    const banner = flagMesh(0.95, 2.1, ["#5E2438", "#E8B83A", "#5E2438"], 0.045);
    banner.m.position.set(sx * 3.15, 3.35, -0.05);
    banner.m.rotation.y = Math.PI;
    g.add(banner.m);
    ups.push(banner.update);
    const rod = cyl(g, 0.035, 0.035, 1.3, M("#C9A227", 0.4), sx * 3.15, 4.45, -0.05, 9);
    rod.rotation.z = Math.PI / 2;
  }
  for (const sx of [-1, 1]) {
    box(g, 1.15, 0.12, 0.8, MT(woodTex(true)), sx * 2.35, 0.98, -1.5);
    for (const lx of [-0.45, 0.45]) for (const lz of [-0.28, 0.28]) {
      cyl(g, 0.05, 0.06, 0.85, MT(woodTex(true)), sx * 2.35 + lx, 0.58, -1.5 + lz, 8);
    }
    ups.push(oilLampMesh(g, sx * 2.35, 1.04, -1.5, 1.15, true));
  }
  // Wall notice panel and treasure chest corner, near layers.
  const notice = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.06), MT(paperTex("truNoticeKeraton")));
  notice.position.set(-3.55, 2.9, -2.72); notice.rotation.z = 0.03; g.add(notice);
  crate(g, -3.5, 0.62, 2.6, 0.95, 0.12);
  sack(g, 3.55, 0.16, 2.7, 0.95, "#C2A468");
  ups.push(hangingLamp(g, -1.6, 0.7, 4.9, 0.95));
  ups.push(hangingLamp(g, 1.6, 0.7, 4.9, 0.95));
  ups.push(dustMotes(g, 30, { x: 7.4, y: 3.8, z: 6 }, 157, "#FFE9B0", 0.034));
  return asset(g, 9.4, 5.6, 8, combine(ups));
};

// ENV_GEGODOG: battlefield plain. Broken palisade, watchtower, cannon
// firing, banners, campfires, spear racks. Motions: cannon recoil,
// flash and smoke, banner wave, campfire flicker and sparks, dust,
// falling leaves.
export const makeEnvGegodog = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  groundSlab(g, 13, 9, "dirt", 0, -0.6);
  groundSlab(g, 9, 6, "grass", -1.5, -1.4, 0.02);
  palisade(g, [-5.8, -3.4], [5.8, -3.4], 2.8, 211, { damaged: true, gap: [0.42, 0.56] });
  palisade(g, [-5.8, -3.4], [-5.8, 1.6], 2.8, 212, { damaged: true });
  palisade(g, [5.8, -3.4], [5.8, 1.6], 2.8, 213);
  watchtower(g, -4.5, -2.3, 3.4, true);
  hut(g, 4.1, -2.2, 3.0, 2.0, 2.4, -0.14, true);
  // Earth rampart mounds across the middle ground.
  for (const [mx, mz, ms] of [[-2.6, -0.9, 1.5], [0.4, -1.2, 1.8], [3.2, -0.8, 1.4]] as Array<[number, number, number]>) {
    const mound = sph(g, ms, M("#6E543A"), mx, -ms * 0.55, mz, 0.62);
    mound.scale.x = 1.5;
  }
  const cannon = cannonMesh(1.25, 217);
  cannon.g.position.set(1.9, 0, 0.9); cannon.g.rotation.y = -0.38;
  g.add(cannon.g); ups.push(cannon.update);
  const cannon2 = cannonMesh(1.05, 219);
  cannon2.g.position.set(-3.4, 0, 0.4); cannon2.g.rotation.y = -0.55;
  g.add(cannon2.g);
  ups.push((t) => cannon2.update(t + 2.25));
  ups.push(campfire(g, -0.9, 1.9, 1.05, 223));
  ups.push(flagOnPole(g, 3.6, 1.7, 5.2, ["#B82A2A"], 1.7, 1.05));
  ups.push(flagOnPole(g, -5.0, 1.4, 4.7, ["#E8B83A", "#5E2438"], 1.5, 0.95));
  // Spear racks and fallen logs.
  for (let i = 0; i < 4; i++) {
    const spear = cyl(g, 0.03, 0.035, 2.4, MT(woodTex()), 5.0 + i * 0.22, 1.15, 0.7, 7);
    spear.rotation.z = 0.16;
    cone(g, 0.07, 0.36, M("#8E949C", 0.35), 5.0 + i * 0.22 - 0.20, 2.44, 0.7, 8);
  }
  const r = rng(227);
  for (let i = 0; i < 4; i++) {
    const log = cyl(g, 0.13, 0.16, 2.0 + r() * 0.8, MT(woodTex(true)), -4.6 + r() * 9.2, 0.16, 2.4 + r() * 1.0, 9);
    log.rotation.z = Math.PI / 2; log.rotation.y = r() * 1.2;
  }
  for (const [x, z, h, seed] of [[-6.1, -4.7, 6.4, 229], [-2.8, -5.1, 7.0, 230], [1.2, -5.0, 6.6, 231], [4.6, -4.8, 6.9, 232], [6.4, -4.3, 5.9, 233]] as Array<[number, number, number, number]>) {
    ups.push(rainTree(g, x, z, h, seed, "#3A5E30"));
  }
  ups.push(fallingLeaves(g, 18, { x: 10, z: 6, top: 5.8 }, 239));
  ups.push(dustMotes(g, 30, { x: 10, y: 2.8, z: 5.5 }, 241, "#E0CCA8", 0.048));
  ups.push(mistSheets(g, 3, 11, 243, "#EDE0CC"));
  return asset(g, 12.5, 7.8, 9, combine(ups));
};

// ENV_PELABUHAN_PESISIR_UTARA: north coast port. Dock and warehouse on
// land, sailing ship and jukung on the water behind. Characters walk
// the dock, never the water. Motions: water scroll and ripples, ship
// bob, sail sway and banner, jukung paddle, falling leaves.
export const makeEnvPelabuhanPesisirUtara = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  groundSlab(g, 13, 4.6, "dirt", 0, 2.9, 0.30);
  groundSlab(g, 13, 1.0, "sand", 0, 0.75, 0.12);
  ups.push(waterSurface(g, 13, 5.6, 0, 0.02, -2.6, 251, "#2E6E7E"));
  for (let i = 0; i < 16; i++) box(g, 0.42, 0.10, 2.6, MT(woodTex(i % 2 === 0)), -3.4 + i * 0.45, 0.52, 0.35);
  for (const px of [-3.6, -1.2, 1.2, 3.6]) for (const pz of [-0.75, 1.45]) {
    cyl(g, 0.10, 0.12, 1.15, MT(woodTex(true)), px, 0.0, pz, 9);
  }
  warehouse(g, -3.9, 3.4, 4.6, 3.0, 3.2, 0.14);
  hut(g, 4.6, 3.6, 2.8, 2.1, 2.4, -0.2);
  crate(g, 2.5, 0.95, 1.15, 0.85, 0.1);
  crate(g, 2.55, 1.78, 1.1, 0.72, -0.14);
  crate(g, 3.5, 0.92, 1.3, 0.8, 0.3);
  sack(g, 1.35, 0.57, 1.25, 0.95);
  sack(g, 0.55, 0.57, 1.45, 0.85, "#C8AE7A");
  sack(g, -1.7, 0.46, 2.5, 1.0);
  barrel(g, -2.7, 2.4, 1.05);
  barrel(g, -3.35, 2.75, 0.95);
  for (const px of [-3.2, 3.3]) {
    cyl(g, 0.11, 0.13, 1.0, MT(woodTex(true)), px, 0.85, -0.55, 10);
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.07, 8, 20), M("#A88A5C"));
    coil.rotation.x = Math.PI / 2; coil.position.set(px, 0.62, -0.55); coil.castShadow = true; g.add(coil);
  }
  const ship = sailingShip(1.22, 257);
  ship.g.position.set(1.0, 0.04, -4.0); ship.g.rotation.y = 0.10;
  g.add(ship.g); ups.push(ship.update);
  const boat = jukungBoat(0.95);
  boat.g.position.set(-2.6, 0.05, -1.35); boat.g.rotation.y = 0.22;
  g.add(boat.g); ups.push(boat.update);
  ups.push(flagOnPole(g, -1.15, 3.0, 5.4, ["#B82A2A"], 1.8, 1.08, 0.3));
  ups.push(palmTree(g, 6.1, 2.7, 5.6, 263));
  ups.push(palmTree(g, -6.2, 3.0, 5.0, 264));
  ups.push(fallingLeaves(g, 12, { x: 10, z: 5, top: 5.4 }, 269));
  return asset(g, 12.5, 7.8, 9.5, combine(ups));
};

// ENV_KEDIRI: Trunajaya capital town. Split brick gate, pendopo, market
// stalls, joglo houses. Motions: stall awnings sway, banner wave,
// trees sway, dust, falling leaves.
export const makeEnvKediri = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  groundSlab(g, 13, 9, "grass", 0, -0.6);
  const road = box(g, 3.4, 0.05, 8.8, MT(groundTex("dirt")), 0, 0.03, -0.4);
  road.castShadow = false;
  splitGate(g, 0, -3.6, 1.15);
  pendopo(g, -4.1, -1.9, 4.4, 3.4, 2.5, { backWall: true });
  hut(g, 4.5, -2.4, 3.0, 2.1, 2.5, -0.16);
  hut(g, 5.2, 0.6, 2.5, 1.8, 2.1, 0.30);
  ups.push(marketStall(g, -3.6, 1.9, 0.22, "#B82A2A", 271));
  ups.push(marketStall(g, 3.7, 2.1, -0.20, "#2E6E5E", 272));
  ups.push(flagOnPole(g, 2.15, -2.6, 5.6, ["#B82A2A", "#E8B83A"], 1.8, 1.1));
  ups.push(flagOnPole(g, -2.15, -2.6, 5.6, ["#E8B83A", "#B82A2A"], 1.8, 1.1));
  // Stone lanterns along the road.
  for (const sx of [-1, 1]) for (const lz of [-1.2, 1.6]) {
    box(g, 0.42, 0.9, 0.42, M("#8A7A68"), sx * 2.15, 0.45, lz);
    box(g, 0.62, 0.42, 0.62, M("#9A8A74"), sx * 2.15, 1.10, lz);
    const glowWin = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.26),
      new THREE.MeshBasicMaterial({ color: "#F2C878" }));
    glowWin.position.set(sx * 2.15, 1.10, lz + 0.32); g.add(glowWin);
    cone(g, 0.52, 0.42, M("#6E6258"), sx * 2.15, 1.52, lz, 4).rotation.y = Math.PI / 4;
  }
  for (const [x, z, h, seed] of [[-6.2, -4.4, 6.2, 277], [6.3, -4.2, 6.5, 278], [-6.0, 2.6, 5.2, 279]] as Array<[number, number, number, number]>) {
    ups.push(rainTree(g, x, z, h, seed));
  }
  ups.push(palmTree(g, 6.2, 3.1, 5.4, 281));
  bush(g, -2.9, -3.2, 1.0, 282);
  bush(g, 3.0, -3.3, 1.1, 283);
  ups.push(fallingLeaves(g, 16, { x: 10, z: 6, top: 6.0 }, 284));
  ups.push(dustMotes(g, 24, { x: 9.5, y: 3.2, z: 5.5 }, 285, "#FFE9B0", 0.04));
  return asset(g, 12.5, 8.2, 9, combine(ups));
};

// ENV_JALAN_TEGAL: jungle road to Tegal. Dirt road through dense trees,
// ox cart travelling, roadside hut and milestone. Motions: cart travel
// with turning wheels, canopy sway, falling leaves, mist, dust.
export const makeEnvJalanTegal = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  groundSlab(g, 13, 9, "grass", 0, -0.6);
  const road = box(g, 3.0, 0.05, 9.2, MT(groundTex("dirt")), 0.3, 0.03, -0.4);
  road.rotation.y = 0.10; road.castShadow = false;
  // Wheel ruts along the road.
  for (const sx of [-1, 1]) {
    const rut = box(g, 0.30, 0.03, 9.0, M("#4E3826"), 0.3 + sx * 0.72, 0.065, -0.4);
    rut.rotation.y = 0.10; rut.castShadow = false;
  }
  const treeSpots: Array<[number, number, number, number]> = [
    [-4.8, -3.2, 6.6, 291], [-2.9, -3.8, 7.3, 292], [3.4, -3.7, 7.1, 293],
    [5.3, -3.0, 6.3, 294], [-5.6, -0.4, 5.8, 295], [5.8, -0.2, 6.0, 296],
    [-4.2, 2.0, 5.0, 297], [4.6, 2.2, 5.3, 298], [-3.1, -1.2, 5.6, 299],
    [3.8, -1.0, 5.4, 300],
  ];
  for (const [x, z, h, seed] of treeSpots) ups.push(rainTree(g, x, z, h, seed));
  const r = rng(301);
  for (let i = 0; i < 14; i++) {
    const x = (r() - 0.5) * 11.5;
    if (Math.abs(x - 0.3) < 2.1) continue;
    bush(g, x, -3.0 + r() * 5.6, 0.8 + r() * 0.8, 302 + i);
  }
  hut(g, -4.4, 0.9, 2.5, 1.8, 2.1, 0.42);
  // Milestone and signpost by the road, no text claim.
  box(g, 0.55, 1.05, 0.55, M("#8A7A68"), 2.35, 0.52, 1.9);
  cone(g, 0.42, 0.4, M("#6E6258"), 2.35, 1.24, 1.9, 4).rotation.y = Math.PI / 4;
  cyl(g, 0.07, 0.09, 2.6, MT(woodTex(true)), -2.2, 1.3, 2.6, 9);
  const signBoard = box(g, 1.5, 0.42, 0.08, MT(woodTex()), -1.65, 2.25, 2.6);
  signBoard.rotation.z = 0.05;
  // Ox cart travelling the road, ping-pong, wheels turn with travel.
  const cart = new THREE.Group(); g.add(cart);
  box(cart, 1.9, 0.16, 1.25, MT(woodTex()), 0, 0.92, 0);
  for (const sz of [-1, 1]) box(cart, 1.9, 0.55, 0.09, MT(plankWallTex()), 0, 1.24, sz * 0.60);
  for (const sx of [-1, 1]) box(cart, 0.09, 0.55, 1.15, MT(plankWallTex()), sx * 0.92, 1.24, 0);
  sack(cart, -0.45, 0.98, 0, 0.85);
  sack(cart, 0.42, 0.98, 0.12, 0.78, "#C8AE7A");
  crate(cart, 0.05, 1.85, -0.1, 0.62, 0.15);
  const cartWheels: THREE.Group[] = [];
  for (const sz of [-1, 1]) {
    const wheel = new THREE.Group(); wheel.position.set(0, 0.58, sz * 0.72); cart.add(wheel);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.08, 10, 26), MT(woodTex(true)));
    rim.castShadow = true; wheel.add(rim);
    for (let i = 0; i < 4; i++) {
      const spoke = box(wheel, 1.04, 0.09, 0.07, MT(woodTex()), 0, 0, 0);
      spoke.rotation.z = (i / 4) * Math.PI;
    }
    cartWheels.push(wheel);
  }
  for (const sz of [-1, 1]) {
    const shaft = cyl(cart, 0.045, 0.045, 2.0, MT(woodTex(true)), 1.85, 0.95, sz * 0.42, 8);
    shaft.rotation.z = Math.PI / 2 - 0.10;
  }
  // Simple ox silhouette in front of the cart.
  const ox = new THREE.Group(); ox.position.set(3.15, 0, 0); cart.add(ox);
  const oxBody = sph(ox, 0.62, M("#6E4A30"), 0, 1.05, 0, 0.88); oxBody.scale.x = 1.45;
  sph(ox, 0.34, M("#7A5436"), 1.05, 1.02, 0, 0.92);
  for (const sz of [-1, 1]) {
    const horn = cone(ox, 0.07, 0.55, M("#E8DCC2"), 1.02, 1.42, sz * 0.30, 8);
    horn.rotation.x = sz * 0.9;
    for (const lx of [-0.62, 0.62]) cyl(ox, 0.09, 0.11, 0.95, M("#5E3E28"), lx, 0.48, sz * 0.30, 8);
  }
  const tail = cyl(ox, 0.035, 0.05, 0.95, M("#4A3220"), -0.95, 0.85, 0, 7);
  tail.rotation.z = 0.35;
  ups.push((t) => {
    const k = tri(t / 15);
    const x = (k - 0.5) * 6.4;
    cart.position.set(x, Math.abs(Math.sin(t * 5.2)) * 0.025, 0.75);
    cart.rotation.y = frac(t / 15) < 0.5 ? 0 : Math.PI;
    for (const w of cartWheels) w.rotation.z = -x / 0.56;
    tail.rotation.x = Math.sin(t * 2.8) * 0.35;
    ox.position.y = Math.abs(Math.sin(t * 3.4)) * 0.04;
  });
  ups.push(fallingLeaves(g, 24, { x: 10.5, z: 6, top: 6.4 }, 317));
  ups.push(mistSheets(g, 4, 12, 318));
  ups.push(dustMotes(g, 24, { x: 9.5, y: 3.4, z: 5.5 }, 319, "#FFE9A8", 0.04));
  return asset(g, 12.5, 7.6, 9, combine(ups));
};

// ENV_PANTAI_MADURA: Madura coast. Sand bank in front for characters,
// sea behind, palms, fishing huts, jukung boats. Motions: water and
// ripples, palm sway, jukung paddle and bob, banner wave, dust.
export const makeEnvPantaiMadura = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  groundSlab(g, 13, 4.4, "sand", 0, 3.0, 0.20);
  groundSlab(g, 13, 1.4, "grass", 0, 5.0, 0.30);
  ups.push(waterSurface(g, 13, 6.0, 0, 0.02, -2.4, 321, "#2A7A8E"));
  hut(g, -4.3, 3.5, 2.9, 2.0, 2.4, 0.18);
  hut(g, 4.7, 3.7, 2.5, 1.8, 2.1, -0.24);
  // Drying fish racks on the sand.
  for (const rx of [-1.9, 2.3]) {
    for (const sx of [-1, 1]) cyl(g, 0.05, 0.06, 1.7, MT(woodTex(true)), rx + sx * 0.95, 0.85 + 0.2, 2.5, 8);
    const bar = cyl(g, 0.04, 0.04, 2.1, MT(woodTex()), rx, 1.85, 2.5, 8);
    bar.rotation.z = Math.PI / 2;
    for (let i = 0; i < 5; i++) {
      const fish = cone(g, 0.13, 0.55, M(i % 2 ? "#B8C4C8" : "#8E9AA0", 0.5), rx - 0.8 + i * 0.4, 1.42, 2.5, 8);
      fish.rotation.x = Math.PI; fish.scale.z = 0.45;
    }
  }
  crate(g, -2.9, 0.62, 3.3, 0.84, 0.12);
  sack(g, 3.3, 0.2, 3.2, 0.95);
  barrel(g, -3.8, 2.6, 0.95);
  const boat = jukungBoat(1.25);
  boat.g.position.set(-1.4, 0.05, -1.5); boat.g.rotation.y = 0.30;
  g.add(boat.g); ups.push(boat.update);
  const boat2 = jukungBoat(0.95);
  boat2.g.position.set(3.6, 0.05, -3.1); boat2.g.rotation.y = -0.5;
  g.add(boat2.g);
  ups.push((t) => boat2.update(t + 1.7));
  ups.push(palmTree(g, -6.0, 3.2, 6.0, 331));
  ups.push(palmTree(g, 6.1, 3.4, 5.6, 332));
  ups.push(palmTree(g, 5.6, 1.6, 4.8, 333));
  ups.push(flagOnPole(g, 0.4, 3.4, 5.0, ["#B82A2A", "#F6F1E2"], 1.6, 1.0, 0.2));
  bush(g, -5.6, 4.6, 1.0, 334);
  bush(g, 5.8, 4.7, 1.1, 335);
  ups.push(dustMotes(g, 20, { x: 10, y: 2.8, z: 5 }, 337, "#FFE9B0", 0.04));
  ups.push(fallingLeaves(g, 10, { x: 10, z: 4.5, top: 5.2 }, 338));
  return asset(g, 12.5, 7.6, 9.5, combine(ups));
};

// ENV_KERATON_PLERED_TERBAKAR: palace exterior burning at dusk. Pendopo
// with flame clusters on the roof, smoke columns, fallen beams, banner
// still waving. Motions: flames flicker with sparks, smoke rises,
// banner wave, falling embers and leaves, dust.
export const makeEnvKeratonPleredTerbakar = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  groundSlab(g, 13, 9, "dirt", 0, -0.6);
  groundSlab(g, 10, 6.5, "grass", 0, -1.6, 0.02);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(1.2, 36),
    new THREE.MeshBasicMaterial({ color: "#F58A3C", transparent: true, opacity: 0.92 }));
  sun.position.set(-4.2, 5.0, -6.6); g.add(sun);
  const sunGlow = new THREE.Mesh(new THREE.CircleGeometry(1.95, 36),
    new THREE.MeshBasicMaterial({ color: "#F5A85C", transparent: true, opacity: 0.30, depthWrite: false }));
  sunGlow.position.set(-4.2, 5.0, -6.7); g.add(sunGlow);
  splitGate(g, -4.9, -2.9, 0.95);
  pendopo(g, 0.6, -1.9, 6.2, 4.2, 2.9, { backWall: true, damaged: true });
  hut(g, 5.3, -2.2, 2.7, 1.9, 2.3, -0.2, true);
  // Flames on the pendopo roof tiers and side hut.
  ups.push(flameCluster(g, -0.9, 4.55, -1.9, 1.55, 341, true));
  ups.push(flameCluster(g, 1.9, 4.15, -2.3, 1.25, 342));
  ups.push(flameCluster(g, 0.5, 5.35, -1.9, 1.05, 343));
  ups.push(flameCluster(g, 5.3, 2.75, -2.2, 0.95, 344));
  ups.push(flameCluster(g, -2.6, 0.75, 0.6, 0.85, 345, true));
  const smoke1 = smokeColumn(1.15, 347, "#6E6862", 4.6);
  smoke1.g.position.set(0.4, 5.6, -2.0); g.add(smoke1.g); ups.push(smoke1.update);
  const smoke2 = smokeColumn(0.85, 349, "#7E7870", 3.8);
  smoke2.g.position.set(5.3, 3.4, -2.2); g.add(smoke2.g); ups.push(smoke2.update);
  // Fallen charred beams and rubble in the yard.
  const r = rng(353);
  for (let i = 0; i < 6; i++) {
    const beam = cyl(g, 0.11, 0.14, 2.2 + r() * 1.2, M("#2A2018"), -4.4 + r() * 9.4, 0.15, 0.9 + r() * 2.2, 9);
    beam.rotation.z = Math.PI / 2; beam.rotation.y = r() * 1.4;
  }
  for (let i = 0; i < 9; i++) sph(g, 0.17 + r() * 0.20, M("#6E6258"), (r() - 0.5) * 10, 0.12, -0.4 + r() * 3.6, 0.7);
  crate(g, -3.9, 0.42, 2.3, 0.84, 0.3);
  sack(g, 4.1, 0, 2.2, 0.92, "#8A7A5E");
  ups.push(flagOnPole(g, 3.9, 1.5, 5.4, ["#E8B83A", "#5E2438"], 1.65, 1.02));
  for (const [x, z, h, seed] of [[-6.3, -4.6, 6.5, 359], [6.4, -4.5, 6.2, 360]] as Array<[number, number, number, number]>) {
    ups.push(rainTree(g, x, z, h, seed, "#3A5230"));
  }
  ups.push(fallingLeaves(g, 20, { x: 10.5, z: 6, top: 6.2 }, 361));
  ups.push(dustMotes(g, 30, { x: 10, y: 3.6, z: 5.5 }, 362, "#FFB060", 0.045));
  ups.push(mistSheets(g, 3, 11, 363, "#E8C8A8"));
  ups.push((t) => {
    sun.position.y = 5.0 + Math.sin(t * 0.22) * 0.06;
    (sunGlow.material as THREE.MeshBasicMaterial).opacity = 0.27 + Math.sin(t * 0.8) * 0.05;
  });
  return asset(g, 12.5, 8.4, 9, combine(ups));
};

// ---------------------------------------------------------------- PROP builders
// PROP_KERIS: wavy luk blade, gold mendak, curved wooden hilt, sheath
// leaning beside it. Gentle sway and dust so it never sits dead.
export const makePropKeris = (): Asset3D => {
  const g = new THREE.Group();
  groundSlab(g, 3.6, 2.6, "dirt", 0, 0);
  const keris = new THREE.Group(); keris.position.set(-0.35, 0.25, 0); g.add(keris);
  const bladeShape = new THREE.Shape();
  const ptsL: Array<[number, number]> = [], ptsR: Array<[number, number]> = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const y = t * 2.5;
    const wave = 0.14 * Math.sin(t * Math.PI * 4);
    const wdt = 0.20 * (1 - t * 0.72);
    ptsL.push([wave - wdt, y]); ptsR.push([wave + wdt, y]);
  }
  bladeShape.moveTo(ptsL[0][0], ptsL[0][1]);
  for (const [x, y] of ptsL.slice(1)) bladeShape.lineTo(x, y);
  for (const [x, y] of [...ptsR].reverse()) bladeShape.lineTo(x, y);
  bladeShape.closePath();
  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.07, bevelEnabled: false });
  bladeGeo.translate(0, 0, -0.035);
  const blade = new THREE.Mesh(bladeGeo, M("#C8CDD2", 0.32));
  blade.position.y = 1.05; blade.castShadow = true; keris.add(blade);
  box(keris, 0.62, 0.20, 0.20, MT(woodTex(true)), 0, 0.98, 0);
  cyl(keris, 0.17, 0.20, 0.16, M("#C9A227", 0.4), 0, 0.80, 0, 14);
  const hilt = cyl(keris, 0.13, 0.16, 0.85, MT(woodTex(true)), 0.06, 0.38, 0, 12);
  hilt.rotation.z = 0.16;
  sph(keris, 0.17, MT(woodTex()), 0.13, -0.02, 0, 0.9);
  // Sheath (warangka) leaning on a small stand beside the blade.
  const sheath = new THREE.Group(); sheath.position.set(0.95, 0.15, 0.25); sheath.rotation.z = -0.22; g.add(sheath);
  box(sheath, 0.34, 2.3, 0.16, MT(woodTex()), 0, 1.15, 0);
  box(sheath, 0.95, 0.30, 0.20, MT(woodTex(true)), 0, 2.38, 0);
  box(sheath, 0.40, 0.22, 0.20, M("#C9A227", 0.45), 0, 0.22, 0);
  box(g, 1.9, 0.14, 0.7, MT(woodTex(true)), 0.25, 0.07, 0.1);
  const dust = dustMotes(g, 14, { x: 3.2, y: 3.2, z: 2.2 }, 367, "#FFE9B0", 0.032);
  const update = (t: number) => {
    keris.rotation.z = Math.sin(t * 1.1) * 0.035;
    keris.rotation.y = Math.sin(t * 0.7) * 0.30;
    sheath.rotation.z = -0.22 + Math.sin(t * 1.1 + 0.8) * 0.018;
    dust(t);
  };
  return asset(g, 3.4, 4.3, 2.4, update);
};

// PROP_TOMBAK: long spear, leaf blade, red tassel swaying, dust.
export const makePropTombak = (): Asset3D => {
  const g = new THREE.Group();
  groundSlab(g, 3.0, 2.4, "grass", 0, 0);
  const spear = new THREE.Group(); spear.position.set(0, 0.1, 0); g.add(spear);
  cyl(spear, 0.055, 0.07, 3.6, MT(woodTex()), 0, 1.8, 0, 10);
  for (const ry of [0.7, 1.7, 2.7]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.022, 8, 16), M("#5F3B1C"));
    ring.rotation.x = Math.PI / 2; ring.position.y = ry; spear.add(ring);
  }
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, 1.05); bladeShape.quadraticCurveTo(0.30, 0.55, 0.17, 0);
  bladeShape.lineTo(-0.17, 0); bladeShape.quadraticCurveTo(-0.30, 0.55, 0, 1.05);
  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.06, bevelEnabled: false });
  bladeGeo.translate(0, 0, -0.03);
  const blade = new THREE.Mesh(bladeGeo, M("#C8CDD2", 0.32));
  blade.position.y = 3.62; blade.castShadow = true; spear.add(blade);
  cyl(spear, 0.11, 0.13, 0.22, M("#C9A227", 0.4), 0, 3.55, 0, 12);
  const tassel = new THREE.Group(); tassel.position.set(0, 3.48, 0); spear.add(tassel);
  for (let i = 0; i < 7; i++) {
    const strand = cone(tassel, 0.045, 0.62, M("#B82A2A"), -0.18 + i * 0.06, -0.30, 0, 7);
    strand.rotation.x = Math.PI;
  }
  sph(spear, 0.10, MT(woodTex(true)), 0, 0.02, 0);
  // Second spear leaning behind for depth.
  const spear2 = spear.clone();
  spear2.position.set(0.75, 0.1, -0.55); spear2.rotation.z = 0.14; spear2.scale.setScalar(0.88);
  g.add(spear2);
  const dust = dustMotes(g, 12, { x: 2.8, y: 3.6, z: 2 }, 371, "#FFE9B0", 0.032);
  const update = (t: number) => {
    spear.rotation.z = Math.sin(t * 0.9) * 0.028;
    tassel.rotation.z = Math.sin(t * 2.3) * 0.16;
    tassel.rotation.x = Math.sin(t * 1.8 + 1) * 0.10;
    spear2.rotation.z = 0.14 + Math.sin(t * 0.9 + 1.2) * 0.020;
    dust(t);
  };
  return asset(g, 3.2, 5.1, 2.4, update);
};

// PROP_MERIAM: cannon on its own, recoil cycle with flash and smoke,
// cannonball stack, dust.
export const makePropMeriam = (): Asset3D => {
  const g = new THREE.Group();
  groundSlab(g, 6.4, 3.6, "dirt", 0, 0);
  const cannon = cannonMesh(1.55, 373);
  cannon.g.position.set(-0.4, 0, 0); cannon.g.rotation.y = -0.30;
  g.add(cannon.g);
  crate(g, -2.5, 0.45, 1.15, 0.9, 0.15);
  barrel(g, 2.45, 1.05, 1.0);
  const dust = dustMotes(g, 16, { x: 5.5, y: 2.4, z: 3 }, 374, "#E0CCA8", 0.042);
  return asset(g, 6.8, 3.2, 3.8, combine([cannon.update, dust]));
};

// PROP_PETI_HARTA: treasure chest, lid breathing open, real coins and
// gems inside and spilling, glint motes.
export const makePropPetiHarta = (): Asset3D => {
  const g = new THREE.Group();
  groundSlab(g, 4.6, 3.4, "dirt", 0, 0);
  const chest = new THREE.Group(); chest.position.set(0, 0, -0.2); g.add(chest);
  box(chest, 2.5, 1.05, 1.5, MT(woodTex()), 0, 0.62, 0);
  for (const sx of [-1, 1]) {
    box(chest, 0.16, 1.12, 1.56, M("#3A3E44", 0.45), sx * 1.02, 0.62, 0);
    box(chest, 0.30, 0.16, 0.10, M("#C9A227", 0.4), sx * 1.28, 0.85, 0);
  }
  box(chest, 2.56, 0.16, 1.56, MT(woodTex(true)), 0, 1.18, 0);
  const lid = new THREE.Group(); lid.position.set(0, 1.26, -0.75); chest.add(lid);
  const lidTop = cyl(lid, 0.78, 0.78, 2.5, MT(woodTex()), 0, 0, 0.75, 18);
  lidTop.rotation.z = Math.PI / 2; lidTop.scale.set(1, 1, 0.62);
  for (const sx of [-1, 1]) box(lid, 0.16, 0.30, 1.5, M("#3A3E44", 0.45), sx * 1.02, 0.10, 0.75);
  box(lid, 0.42, 0.52, 0.10, M("#C9A227", 0.4), 0, -0.05, 1.52);
  sph(lid, 0.11, M("#8A6A14", 0.4), 0, -0.18, 1.58);
  const coinsIn = coinPile(chest, 0, 1.22, 0.05, 0.95, 379);
  const coinsOut = coinPile(g, 0.9, 0.02, 1.25, 0.80, 380);
  const coinsOut2 = coinPile(g, -1.25, 0.02, 1.05, 0.55, 381);
  const r = rng(382);
  for (let i = 0; i < 8; i++) {
    const gem = sph(chest, 0.11, M(["#B82A2A", "#2E7A5E", "#2A4A8A"][i % 3], 0.25),
      (r() - 0.5) * 1.9, 1.42 + r() * 0.16, (r() - 0.5) * 0.9, 0.8);
    gem.castShadow = false;
  }
  sack(g, -1.95, 0, 0.55, 0.95, "#C2A468");
  const dust = dustMotes(g, 16, { x: 4.2, y: 2.6, z: 3 }, 383, "#FFE9B0", 0.036);
  const update = (t: number) => {
    lid.rotation.x = -0.62 - Math.sin(t * 0.85) * 0.10;
    coinsIn(t); coinsOut(t); coinsOut2(t); dust(t);
  };
  return asset(g, 5.0, 3.4, 3.8, update);
};

// PROP_KARUNG_KOIN: open sack of real coins, coins spilling and a few
// falling in a loop, glint pulse, second tied sack beside it.
export const makePropKarungKoin = (): Asset3D => {
  const g = new THREE.Group();
  groundSlab(g, 4.4, 3.2, "dirt", 0, 0);
  const sackG = new THREE.Group(); sackG.position.set(-0.45, 0, -0.15); g.add(sackG);
  const body = sph(sackG, 0.95, M("#B89A68"), 0, 0.78, 0, 0.95);
  body.scale.x = 0.92; body.scale.z = 0.86;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.14, 10, 24), M("#A88A5C"));
  rim.rotation.x = Math.PI / 2; rim.position.y = 1.62; rim.castShadow = true; sackG.add(rim);
  const coinsTop = coinPile(sackG, 0, 1.52, 0, 0.62, 389);
  const coinsSpill = coinPile(g, 0.75, 0.02, 0.95, 0.85, 390);
  sack(g, 1.55, 0, -0.55, 1.15, "#C8AE7A");
  sack(g, -1.85, 0, 0.65, 0.9, "#A88A5C");
  // Coins trickling from the rim in a deterministic loop.
  const falling: THREE.Mesh[] = [];
  const goldMat = M("#E8B83A", 0.32);
  for (let i = 0; i < 9; i++) {
    const coin = cyl(g, 0.10, 0.10, 0.032, goldMat, 0, 0, 0, 14);
    coin.castShadow = false; falling.push(coin);
  }
  const dust = dustMotes(g, 14, { x: 4, y: 2.4, z: 2.8 }, 391, "#FFE9B0", 0.034);
  const update = (t: number) => {
    sackG.scale.y = 1 + Math.sin(t * 1.7) * 0.012;
    falling.forEach((coin, i) => {
      const k = frac(t * 0.45 + i / falling.length);
      coin.position.set(0.28 + k * 0.55, 1.72 - k * k * 1.62, 0.42 + Math.sin(i * 2.4) * 0.16);
      coin.rotation.set(t * 3 + i, i * 1.3, t * 2.2);
    });
    coinsTop(t); coinsSpill(t); dust(t);
  };
  return asset(g, 4.8, 3.0, 3.6, update);
};

// PROP_TANDU: royal litter with joglo roof, batik curtains swaying,
// carrying poles, hanging lamp, gentle bob as if carried.
export const makePropTandu = (): Asset3D => {
  const g = new THREE.Group();
  groundSlab(g, 6.6, 3.4, "dirt", 0, 0);
  const litter = new THREE.Group(); litter.position.y = 0.55; g.add(litter);
  for (const sz of [-1, 1]) {
    const pole = cyl(litter, 0.065, 0.065, 6.0, MT(woodTex(true)), 0, 0.55, sz * 0.78, 10);
    pole.rotation.z = Math.PI / 2;
    for (const sx of [-1, 1]) sph(litter, 0.11, M("#C9A227", 0.4), sx * 3.0, 0.55, sz * 0.78);
  }
  box(litter, 3.1, 0.18, 1.85, MT(woodTex(true)), 0, 0.72, 0);
  box(litter, 2.9, 0.30, 1.65, M("#8A2432"), 0, 0.96, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    cyl(litter, 0.075, 0.09, 1.85, MT(woodTex(true)), sx * 1.42, 1.72, sz * 0.82, 10);
    sph(litter, 0.11, M("#C9A227", 0.4), sx * 1.42, 2.70, sz * 0.82);
  }
  box(litter, 3.15, 0.16, 1.95, MT(woodTex(true)), 0, 2.68, 0);
  jogloRoof(litter, 0, 2.76, 0, 3.7, 2.5, 2);
  // Back panel batik, side curtains waving.
  box(litter, 2.95, 1.55, 0.10, MT(batikTex()), 0, 1.88, -0.84);
  const curtains: Updater[] = [];
  for (const sx of [-1, 1]) {
    const curtain = flagMesh(1.55, 1.5, ["#5E2438", "#E8B83A", "#5E2438"], 0.06);
    curtain.m.position.set(sx * 1.47, 1.90, 0);
    curtain.m.rotation.y = Math.PI / 2;
    litter.add(curtain.m);
    curtains.push(curtain.update);
  }
  const frontValance = flagMesh(2.9, 0.55, ["#E8B83A", "#5E2438"], 0.05);
  frontValance.m.position.set(0, 2.42, 0.90);
  litter.add(frontValance.m);
  curtains.push(frontValance.update);
  const lamp = oilLampMesh(litter, 1.15, 1.12, 0.62, 0.85, true);
  const dust = dustMotes(g, 16, { x: 5.5, y: 3.2, z: 3 }, 397, "#FFE9B0", 0.036);
  const update = (t: number) => {
    litter.position.y = 0.55 + Math.abs(Math.sin(t * 2.1)) * 0.07;
    litter.rotation.z = Math.sin(t * 2.1) * 0.016;
    litter.rotation.x = Math.sin(t * 1.7 + 0.6) * 0.012;
    for (const u of curtains) u(t);
    lamp(t); dust(t);
  };
  return asset(g, 6.8, 4.6, 3.6, update);
};

// PROP_TAKHTA: keraton throne on its own, batik back panel, dust motes.
export const makePropTakhta = (): Asset3D => {
  const g = new THREE.Group();
  groundSlab(g, 4.2, 3.4, "dirt", 0, 0);
  const runnerTex = carpetTex().clone(); runnerTex.repeat.set(1, 1.6); runnerTex.needsUpdate = true;
  const runner = box(g, 2.0, 0.045, 3.6, MT(runnerTex), 0, 0.03, 0.55);
  runner.castShadow = false;
  const throne = throneMesh();
  throne.position.set(0, 0.05, -0.45); g.add(throne);
  const lampL = oilLampMesh(g, -1.65, 0.05, 0.75, 1.2, true);
  const lampR = oilLampMesh(g, 1.65, 0.05, 0.75, 1.2, false);
  const dust = dustMotes(g, 16, { x: 3.8, y: 3.8, z: 3 }, 401, "#FFE9B0", 0.032);
  return asset(g, 4.4, 5.2, 3.6, combine([lampL, lampR, dust]));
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
    MT(wideTextTex("truPlate" + main + sub, [main], "#2E1C0E", "#F5D98A", sub)));
  face.position.z = 0.005; board.add(face);
  for (const sx of [-1, 1]) sph(board, 0.075, M("#C9A227", 0.4), sx * 1.78, 0.62, 0.02);
  const update = (t: number) => {
    board.rotation.z = Math.sin(t * 1.15) * 0.012;
    const pop = 1 + Math.sin(t * 2.3) * 0.008;
    board.scale.set(pop, pop, 1);
  };
  return asset(g, 4.3, 3.2, 1.2, update);
};
