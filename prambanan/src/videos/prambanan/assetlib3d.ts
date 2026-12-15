// assetlib3d.ts - ASSET-FIRST Prambanan (INFOIN AJA Short, 1080x1920).
// Real three.js geometry from code only: no Blender, no GLB, no AI
// images. Canvas textures from code for surfaces and text only; every
// form is a mesh. Wide text plates use 1024x384 canvas on wide planes
// (Tan Malaka lesson: portrait text on a wide plane gets squashed).
// Contract (same as Trunajaya assetlib3d, proven published): builders
// return { g, update, frame }, origin at floor y=0, update(t) is a pure
// deterministic function of t seconds (no accumulation, no Math.random).
// Every ENV builder has min 3 purposeful environment motions from the
// first second; motions are listed in assets/MANIFEST_3D.json per asset.
// On-screen numbers only (from brief): 218, 240, 224, 6. Plate
// sub-labels to verify vs final script before full render.
// Core builder makeCandiPrambanan builds the tiered andesite tower:
// stepped base, chamber body with doorway and niches, shrinking roof
// tiers with corner and edge ratna pinnacles, tall pointed central
// ratna. Siwa is the tall one, Brahma and Wisnu smaller, perwara the
// small shrines in rows. ruined 0..1 truncates the tower and adds
// jagged broken blocks, moss and rubble; restored uses cleaner stone.
import * as THREE from "three";

export type Asset3D = {
  g: THREE.Group;
  update: (t: number) => void;
  frame: { w: number; h: number; d: number };
};
const asset = (g: THREE.Group, w: number, h: number, d: number, update: (t: number) => void = () => {}): Asset3D => ({ g, update, frame: { w, h, d } });
const rng = (seed: number) => { let s = (seed * 9301 + 49297) % 233280 || 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
const frac = (v: number) => v - Math.floor(v);
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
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
// Andesite stone block courses, Prambanan grey. light = freshly
// restored stone, dark = weathered and mossy ruin stone.
const stoneTex = (tone: "mid" | "light" | "dark" = "mid") => ctex("praStone" + tone, 512, 512, (g, r) => {
  const base = tone === "light" ? "#8E8A80" : tone === "dark" ? "#4E4C46" : "#6E6A60";
  const cols = tone === "light" ? ["#9A968C", "#86827A", "#A29E92", "#7E7A70"]
    : tone === "dark" ? ["#5A5850", "#44423C", "#625F56", "#3C3A34"]
    : ["#7A766C", "#625E54", "#847E72", "#58544C"];
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 8; row++) {
    const y = row * 64, off = row % 2 ? -85 : 0;
    for (let col = 0; col < 4; col++) {
      g.fillStyle = cols[Math.floor(r() * 4)];
      g.fillRect(off + col * 170 + 3, y + 3, 164, 58);
      g.fillStyle = "rgba(255,250,235,0.10)";
      g.fillRect(off + col * 170 + 3, y + 3, 164, 7);
      g.fillStyle = "rgba(0,0,0,0.20)";
      g.fillRect(off + col * 170 + 3, y + 52, 164, 9);
    }
  }
  for (let i = 0; i < 2200; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(0,0,0,0.16)" : "rgba(255,252,240,0.10)";
    g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 3);
  }
  if (tone === "dark") {
    for (let i = 0; i < 260; i++) {
      g.fillStyle = ["rgba(62,94,44,0.35)", "rgba(44,72,34,0.4)", "rgba(84,110,52,0.3)"][Math.floor(r() * 3)];
      g.beginPath(); g.arc(r() * 512, r() * 512, 3 + r() * 12, 0, Math.PI * 2); g.fill();
    }
  }
});
// Large paving slabs for the temple yard.
const pavingTex = () => ctex("praPaving", 512, 512, (g, r) => {
  g.fillStyle = "#7C7668"; g.fillRect(0, 0, 512, 512);
  const cols = ["#8A8474", "#726C5E", "#948E7C", "#7E7868"];
  for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) {
    g.fillStyle = cols[Math.floor(r() * 4)];
    g.fillRect(col * 128 + 4, row * 128 + 4, 120, 120);
  }
  for (let i = 0; i < 1600; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(0,0,0,0.14)" : "rgba(255,252,240,0.09)";
    g.fillRect(r() * 512, r() * 512, 3, 2);
  }
  for (let i = 0; i < 90; i++) {
    g.fillStyle = "rgba(70,100,48,0.28)";
    g.fillRect(r() * 512, r() * 512, 8 + r() * 22, 3 + r() * 5);
  }
});
const groundTex = (kind: "grass" | "dirt") => ctex("praGround" + kind, 256, 256, (g, r) => {
  const base = kind === "grass" ? "#3F6630" : "#5E4630";
  const flecks = kind === "grass" ? ["#4C7A3A", "#33552A", "#5E8A44", "#2C4A24"]
    : ["#6E543A", "#4E3826", "#7A5E40", "#3E2C1E"];
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) {
    g.fillStyle = flecks[Math.floor(r() * 4)];
    g.fillRect(r() * 256, r() * 256, 2 + r() * 5, 2 + r() * 4);
  }
});
const woodTex = (dark = false) => ctex(dark ? "praWoodDark" : "praWood", 512, 256, (g, r) => {
  g.fillStyle = dark ? "#3E2414" : "#6E421E"; g.fillRect(0, 0, 512, 256);
  for (let p = 0; p < 4; p++) {
    g.fillStyle = dark ? ["#482A18", "#3A2010", "#50301C", "#422612"][p] : ["#7C4E24", "#68401B", "#84562A", "#6E421E"][p];
    g.fillRect(0, p * 64, 512, 64);
    g.strokeStyle = "rgba(32,18,6,0.45)"; g.lineWidth = 2;
    for (let k = 0; k < 8; k++) { const y = p * 64 + 6 + r() * 52; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(150, y + (r() - 0.5) * 9, 340, y + (r() - 0.5) * 9, 512, y + (r() - 0.5) * 6); g.stroke(); }
    g.fillStyle = "rgba(0,0,0,0.55)"; g.fillRect(0, p * 64, 512, 3);
  }
});
const bambooTex = () => ctex("praBamboo", 256, 256, (g, r) => {
  g.fillStyle = "#B8A05E"; g.fillRect(0, 0, 256, 256);
  for (let p = 0; p < 4; p++) {
    g.fillStyle = ["#C4AC6A", "#AC9452", "#BCA664", "#A48C4C"][p];
    g.fillRect(p * 64, 0, 64, 256);
    g.fillStyle = "rgba(70,54,20,0.55)";
    for (let y = 42; y < 256; y += 64) g.fillRect(p * 64, y + r() * 6, 64, 5);
    g.fillStyle = "rgba(0,0,0,0.4)"; g.fillRect(p * 64, 0, 3, 256);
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
// Chalk number painted on a puzzle stone face.
const chalkTex = (num: string) => ctex("praChalk" + num, 256, 256, (g, r) => {
  g.fillStyle = "#6E6A60"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 700; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(0,0,0,0.15)" : "rgba(255,252,240,0.10)";
    g.fillRect(r() * 256, r() * 256, 3, 2);
  }
  g.strokeStyle = "rgba(245,240,220,0.85)"; g.lineWidth = 5; g.strokeRect(22, 22, 212, 212);
  g.fillStyle = "#F5F0DC"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "800 118px Poppins, Arial, sans-serif"; g.fillText(num, 128, 134);
});

// ---------------------------------------------------------------- primitives
// Shared geometry cache: counter and perwara rows reuse many same-size
// boxes, so cache by dimensions instead of allocating per mesh.
const geoCache = new Map<string, THREE.BufferGeometry>();
const cachedGeo = (key: string, make: () => THREE.BufferGeometry) => {
  let geo = geoCache.get(key);
  if (!geo) { geo = make(); geoCache.set(key, geo); }
  return geo;
};
const M = (color: string, rough = 0.92) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.02 });
const MT = (map: THREE.Texture, rough = 0.95) => new THREE.MeshStandardMaterial({ map, roughness: rough, metalness: 0.02 });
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
function groundSlab(g: THREE.Group, w: number, d: number, kind: "grass" | "dirt" | "paving", x = 0, z = 0, y = 0) {
  const src = kind === "paving" ? pavingTex() : groundTex(kind);
  const t = src.clone(); t.repeat.set(Math.max(1, w / 2.4), Math.max(1, d / 2.4)); t.needsUpdate = true;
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
// Grass tufts swaying, for ruins and yard edges.
function grassTufts(g: THREE.Group, count: number, area: { x: number; z: number }, seed: number, cx = 0, cz = 0) {
  const r = rng(seed);
  const tufts: Array<{ p: THREE.Group; ph: number }> = [];
  for (let i = 0; i < count; i++) {
    const p = new THREE.Group();
    p.position.set(cx + (r() - 0.5) * area.x, 0, cz + (r() - 0.5) * area.z);
    g.add(p);
    for (let k = 0; k < 5; k++) {
      const blade = cone(p, 0.045, 0.42 + r() * 0.3, M(k % 2 ? "#4C7A34" : "#3E6B2C"),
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
// Slow dust motes drifting in a volume.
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
// Dust or smoke column of expanding puffs, pure function of t.
function dustColumn(s: number, seed: number, tint: string, rise: number, spread = 0.8) {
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
      p.position.set(Math.sin(k * 7 + i * 1.7) * 0.36 * k + jitter[i] * 0.3 * k + k * k * spread, k * rise, Math.cos(k * 5 + i) * 0.2 * k);
      const sc = 0.55 + k * 1.8; p.scale.set(sc, sc * 0.82, sc);
      (p.material as THREE.MeshStandardMaterial).opacity = 0.38 * (1 - k) * Math.min(1, k * 6);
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
  cyl(g, 0.045, 0.06, poleH, M("#8A8F96", 0.45), x, baseY + poleH / 2, z, 10);
  sph(g, 0.09, M("#C9A227", 0.4), x, baseY + poleH + 0.08, z);
  const flag = flagMesh(flagW, flagH, stripes);
  flag.m.position.set(x + flagW / 2 + 0.05, baseY + poleH - flagH / 2 - 0.18, z);
  g.add(flag.m);
  return flag.update;
}
// Birds circling the towers, wings flapping, deterministic orbit.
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

// ---------------------------------------------------------------- candi core
// Ratna pinnacle: square base, stacked tapered drums, pointed tip.
// Origin at its base. h is total pinnacle height.
// Two meshes only (tapered drum plus pointed cone): a full tower
// carries dozens of ratna, four meshes each would bloat the scene.
function ratna(g: THREE.Group, x: number, y: number, z: number, h: number, mat: THREE.Material) {
  const w = h * 0.34;
  cyl(g, w * 0.26, w * 0.52, h * 0.62, mat, x, y + h * 0.31, z, 8);
  cone(g, w * 0.30, h * 0.42, mat, x, y + h * 0.80, z, 8);
}
// Rubble pile of broken andesite blocks, seeded tilt and size.
function rubblePile(g: THREE.Group, x: number, z: number, radius: number, count: number, seed: number, tone: "mid" | "dark" = "dark") {
  const r = rng(seed);
  const mat = MT(stoneTex(tone));
  for (let i = 0; i < count; i++) {
    const a = r() * Math.PI * 2, dist = Math.sqrt(r()) * radius;
    const s = 0.16 + r() * 0.34;
    const b = box(g, s * (1 + r() * 0.8), s * 0.72, s, mat,
      x + Math.cos(a) * dist, s * 0.30 * (1 - dist / (radius + 0.001)) + s * 0.18, z + Math.sin(a) * dist, r() * 3.14);
    b.rotation.z = (r() - 0.5) * 0.5;
    b.rotation.x = (r() - 0.5) * 0.4;
  }
}
export type CandiOpts = {
  height?: number;   // total height in world units, Siwa default 7.2
  ruined?: number;   // 0 intact, 1 heavily truncated ruin
  restored?: boolean; // cleaner light stone, no moss or rubble
  seed?: number;
  ambient?: boolean; // dust and leaves around it, off inside ENV rows
};
// Tiered Prambanan tower built in local units (Siwa proportions,
// total local height 7.2, body width 2.6) then scaled to height.
// Origin at floor centre, doorway faces +z, stairs run to +z.
export const makeCandiPrambanan = (opts: CandiOpts = {}): Asset3D => {
  const height = opts.height ?? 7.2;
  const ruined = clamp01(opts.ruined ?? 0);
  const restored = opts.restored ?? false;
  const seed = opts.seed ?? 11;
  const r = rng(seed);
  const g = new THREE.Group();
  const inner = new THREE.Group();
  inner.scale.setScalar(height / 7.2);
  g.add(inner);
  const stone = MT(stoneTex(restored ? "light" : ruined > 0.45 ? "dark" : "mid"));
  const stoneTrim = MT(stoneTex(restored ? "mid" : "dark"));
  const dark = M("#17140F", 1);
  // Cut height in local units: ruined towers lose roof first, then body.
  const cutY = 7.2 * (1 - ruined * 0.62);
  const above = (y: number) => y < cutY;
  // Stepped base platform with balustrade blocks and corner ratna.
  box(inner, 5.0, 0.34, 5.0, stoneTrim, 0, 0.17, 0);
  box(inner, 4.4, 0.34, 4.4, stone, 0, 0.50, 0);
  box(inner, 3.8, 0.34, 3.8, stone, 0, 0.84, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    if (ruined < 0.8 || r() < 0.5) ratna(inner, sx * 1.72, 1.01, sz * 1.72, 0.62, stoneTrim);
  }
  for (let i = -2; i <= 2; i++) {
    if (i !== 0) box(inner, 0.30, 0.42, 0.24, stoneTrim, i * 0.78, 1.22, 1.78);
    box(inner, 0.30, 0.42, 0.24, stoneTrim, i * 0.78, 1.22, -1.78);
    box(inner, 0.24, 0.42, 0.30, stoneTrim, 1.78, 1.22, i * 0.78);
    box(inner, 0.24, 0.42, 0.30, stoneTrim, -1.78, 1.22, i * 0.78);
  }
  // Front stairs with cheek walls, from yard up to the platform top.
  for (let i = 0; i < 5; i++) {
    box(inner, 1.15, 0.20, 0.42, stone, 0, 0.92 - i * 0.20, 2.02 + i * 0.36);
  }
  for (const sx of [-1, 1]) {
    const cheek = box(inner, 0.30, 0.55, 2.1, stoneTrim, sx * 0.74, 0.62, 2.72);
    cheek.rotation.x = 0.30;
    ratna(inner, sx * 0.74, 0.28, 3.62, 0.55, stoneTrim);
  }
  // Chamber body: three shrinking courses with cornice slabs.
  const bodyBase = 1.01;
  const courses: Array<[number, number]> = [[2.62, 0.78], [2.46, 0.72], [2.30, 0.66]];
  let cy = bodyBase;
  for (const [w, h] of courses) {
    if (!above(cy + 0.2)) break;
    const hh = Math.min(h, cutY - cy);
    if (hh > 0.08) box(inner, w, hh, w, stone, 0, cy + hh / 2, 0);
    cy += h;
    if (above(cy)) box(inner, w + 0.30, 0.15, w + 0.30, stoneTrim, 0, cy + 0.07, 0);
    cy += 0.15;
  }
  const bodyTop = cy; // about 3.62 intact
  // Doorway front: dark recess, pillars, lintel, kala arch of blocks.
  const doorH = Math.min(1.55, Math.max(0.4, cutY - bodyBase - 0.15));
  box(inner, 0.92, doorH, 0.16, dark, 0, bodyBase + doorH / 2, 1.28);
  for (const sx of [-1, 1]) {
    box(inner, 0.24, doorH + 0.18, 0.26, stoneTrim, sx * 0.60, bodyBase + (doorH + 0.18) / 2, 1.30);
    ratna(inner, sx * 0.60, bodyBase + doorH + 0.18, 1.30, 0.42, stoneTrim);
  }
  box(inner, 1.55, 0.26, 0.30, stoneTrim, 0, bodyBase + doorH + 0.30, 1.30);
  for (let i = -2; i <= 2; i++) {
    const a = (i / 2) * 0.85;
    const kala = box(inner, 0.26, 0.34, 0.22, stoneTrim,
      Math.sin(a) * 0.78, bodyBase + doorH + 0.52 + Math.cos(a) * 0.30, 1.32);
    kala.rotation.z = -a * 0.7;
  }
  // Niches on the other three faces: dark recess with frame and sill.
  const niche = (x: number, z: number, ry: number) => {
    const n = new THREE.Group(); n.position.set(x, bodyBase + 0.95, z); n.rotation.y = ry; inner.add(n);
    box(n, 0.66, 1.15, 0.12, dark, 0, 0, 0);
    box(n, 0.86, 0.16, 0.18, stoneTrim, 0, 0.65, 0.02);
    box(n, 0.86, 0.14, 0.20, stoneTrim, 0, -0.64, 0.03);
    for (const sx of [-1, 1]) box(n, 0.15, 1.15, 0.16, stoneTrim, sx * 0.42, 0, 0.02);
    ratna(n, 0, 0.73, 0.02, 0.36, stoneTrim);
  };
  if (ruined < 0.75) { niche(1.28, 0, Math.PI / 2); niche(-1.28, 0, -Math.PI / 2); niche(0, -1.28, Math.PI); }
  // Relief panel hints: shallow framed squares low on the body.
  for (const sx of [-1, 1]) {
    box(inner, 0.72, 0.72, 0.07, stoneTrim, sx * 0.92, bodyBase + 0.55, 1.32);
    box(inner, 0.56, 0.56, 0.05, stone, sx * 0.92, bodyBase + 0.55, 1.36);
  }
  // Roof: four shrinking tiers, each a slab plus block, corner ratna
  // and a row of small edge ratna on the front and sides.
  let ry2 = bodyTop;
  const tierW = [2.95, 2.38, 1.86, 1.38];
  for (let ti = 0; ti < 4; ti++) {
    const w = tierW[ti];
    if (!above(ry2 + 0.15)) break;
    box(inner, w, 0.24, w, stoneTrim, 0, ry2 + 0.12, 0);
    const blockH = Math.min(0.34, cutY - (ry2 + 0.24));
    if (blockH > 0.06) box(inner, w - 0.42, blockH, w - 0.42, stone, 0, ry2 + 0.24 + blockH / 2, 0);
    const cornerY = ry2 + 0.24;
    if (above(cornerY + 0.3)) {
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        if (ruined > 0 && r() < ruined * 0.75) continue; // fallen pinnacle
        ratna(inner, sx * (w / 2 - 0.20), cornerY, sz * (w / 2 - 0.20), 0.66 - ti * 0.07, stoneTrim);
      }
      const edgeN = 1;
      for (let e = -edgeN; e <= edgeN; e += 2) {
        if (ruined > 0 && r() < ruined * 0.6) continue;
        const off = (e / (edgeN + 1)) * (w / 2);
        ratna(inner, off, cornerY, w / 2 - 0.20, 0.52 - ti * 0.06, stoneTrim);
        ratna(inner, off, cornerY, -(w / 2 - 0.20), 0.52 - ti * 0.06, stoneTrim);
        ratna(inner, w / 2 - 0.20, cornerY, off, 0.52 - ti * 0.06, stoneTrim);
        ratna(inner, -(w / 2 - 0.20), cornerY, off, 0.52 - ti * 0.06, stoneTrim);
      }
    }
    ry2 += 0.58;
  }
  // Central ratna, the tall pointed crown, only when the top survives.
  if (above(ry2 + 0.4)) {
    box(inner, 1.02, 0.24, 1.02, stoneTrim, 0, ry2 + 0.12, 0);
    cyl(inner, 0.32, 0.46, 0.42, stone, 0, ry2 + 0.44, 0, 8);
    cyl(inner, 0.19, 0.32, 0.36, stone, 0, ry2 + 0.80, 0, 8);
    cone(inner, 0.20, 0.52, stoneTrim, 0, ry2 + 1.18, 0, 8);
  }
  // Ruin dressing: jagged broken blocks along the cut, moss patches,
  // crack lines on the facade, rubble at the base.
  if (ruined > 0.04) {
    const cutW = cutY > bodyTop ? 1.5 : cutY > 2.6 ? 2.35 : 2.55;
    const nJag = Math.round(6 + ruined * 12);
    for (let i = 0; i < nJag; i++) {
      const a = (i / nJag) * Math.PI * 2 + r() * 0.4;
      const s = 0.20 + r() * 0.30;
      const b = box(inner, s * 1.4, s, s, stone,
        Math.cos(a) * cutW * 0.42, cutY + s * 0.18 * r(), Math.sin(a) * cutW * 0.42, r() * 3.14);
      b.rotation.z = (r() - 0.5) * 0.55;
    }
    for (let i = 0; i < Math.round(ruined * 9); i++) {
      const moss = box(inner, 0.34 + r() * 0.5, 0.22 + r() * 0.4, 0.05, M(i % 2 ? "#3E5E2C" : "#4C6E34"),
        (r() - 0.5) * 2.1, bodyBase + 0.3 + r() * Math.max(0.4, cutY - bodyBase - 0.6), 1.34);
      moss.castShadow = false;
    }
    for (let i = 0; i < 3; i++) {
      const crack = box(inner, 0.045, 0.9 + r() * 0.8, 0.04, dark, (r() - 0.5) * 1.9, bodyBase + 0.9 + r() * 0.9, 1.35);
      crack.rotation.z = (r() - 0.5) * 0.5; crack.castShadow = false;
    }
    rubblePile(inner, 2.5, 1.9, 1.15, Math.round(8 + ruined * 16), seed + 41);
    rubblePile(inner, -2.4, 2.2, 0.95, Math.round(6 + ruined * 12), seed + 43);
    rubblePile(inner, 0.4, 3.6, 0.8, Math.round(4 + ruined * 9), seed + 47);
    // One fallen ratna lying in the rubble.
    const fallen = new THREE.Group(); fallen.position.set(2.15, 0.28, 3.05);
    fallen.rotation.set(Math.PI / 2 - 0.16, 0.4, 0); inner.add(fallen);
    ratna(fallen, 0, 0, 0, 0.95, stoneTrim);
  }
  const ups: Updater[] = [];
  if (opts.ambient) {
    ups.push(dustMotes(g, 22, { x: height * 0.85, y: height * 0.8, z: height * 0.7 }, seed + 91, "#FFE9B0", 0.032));
    ups.push(fallingLeaves(g, 10, { x: height * 0.9, z: height * 0.6, top: height * 0.85 }, seed + 93));
    if (ruined > 0.3) {
      // Occasional pebble dropping from the broken top.
      const pebble = box(g, 0.14, 0.12, 0.13, MT(stoneTex("dark")), 0, 0, 0);
      const dropY = height * (1 - ruined * 0.62);
      ups.push((t) => {
        const k = frac(t * 0.16 + 0.35);
        const fall = Math.min(1, k * 2.4);
        pebble.position.set(height * 0.16 + fall * 0.35, dropY * (1 - fall * fall) + 0.1, height * 0.20);
        pebble.rotation.set(t * 3.1, t * 2.3, 0);
        pebble.visible = k < 0.62;
      });
    }
  }
  const wWorld = 5.0 * (height / 7.2);
  return asset(g, wWorld + 1.2, height * (ruined > 0.04 ? 1 - ruined * 0.55 : 1) + 0.4, wWorld + 2.4, combine(ups));
};
// Small perwara shrine for rows and the counter: same silhouette as
// the full tower (stepped base, body, tiered roof, corner ratna,
// pointed crown) at about 25 meshes, so 60 of them stay renderable.
// Hero perwara use makeCandiPrambanan directly.
const perwara = (height: number, ruined: number, seed: number, restored = false) => {
  const g = new THREE.Group();
  const inner = new THREE.Group();
  inner.scale.setScalar(height / 3.0);
  g.add(inner);
  const r = rng(seed);
  const stone = MT(stoneTex(restored ? "light" : ruined > 0.45 ? "dark" : "mid"));
  const trim = MT(stoneTex(restored ? "mid" : "dark"));
  const cutY = 3.0 * (1 - ruined * 0.55);
  box(inner, 2.25, 0.24, 2.25, trim, 0, 0.12, 0);
  box(inner, 1.9, 0.24, 1.9, stone, 0, 0.36, 0);
  const bodyH = Math.min(0.95, Math.max(0.25, cutY - 0.48));
  box(inner, 1.28, bodyH, 1.28, stone, 0, 0.48 + bodyH / 2, 0);
  box(inner, 0.44, Math.min(0.72, bodyH), 0.1, M("#17140F", 1), 0, 0.48 + Math.min(0.72, bodyH) / 2, 0.66);
  box(inner, 0.72, 0.14, 0.16, trim, 0, 0.48 + Math.min(0.72, bodyH) + 0.07, 0.66);
  if (cutY > 1.5) box(inner, 1.52, 0.16, 1.52, trim, 0, 1.51, 0);
  const slabs: Array<[number, number]> = [[1.42, 1.72], [1.10, 2.10], [0.80, 2.44]];
  for (const [w, y] of slabs) {
    if (y > cutY) break;
    box(inner, w, 0.20, w, trim, 0, y, 0);
    if (y + 0.24 < cutY) box(inner, w - 0.34, 0.24, w - 0.34, stone, 0, y + 0.22, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      if (ruined > 0 && r() < ruined * 0.7) continue;
      cone(inner, 0.115, 0.36, trim, sx * (w / 2 - 0.13), y + 0.26, sz * (w / 2 - 0.13), 8);
    }
  }
  if (cutY > 2.75) {
    cyl(inner, 0.17, 0.27, 0.34, stone, 0, 2.72, 0, 8);
    cone(inner, 0.18, 0.42, trim, 0, 3.02, 0, 8);
  }
  if (ruined > 0.04) {
    for (let i = 0; i < 5; i++) {
      const a = r() * Math.PI * 2;
      const b = box(inner, 0.3, 0.2, 0.24, stone, Math.cos(a) * 0.5, cutY + 0.04, Math.sin(a) * 0.5, r() * 3);
      b.rotation.z = (r() - 0.5) * 0.5;
    }
    rubblePile(inner, 1.05, 0.95, 0.62, 4, seed + 17);
    rubblePile(inner, -1.0, 1.05, 0.52, 3, seed + 19);
    const moss = box(inner, 0.5, 0.34, 0.05, M("#3E5E2C"), (r() - 0.5) * 0.8, 0.85, 0.66);
    moss.castShadow = false;
  }
  return g;
};
const perwaraDetailed = (height: number, ruined: number, seed: number, restored = false) =>
  makeCandiPrambanan({ height, ruined, restored, seed, ambient: false }).g;

// ---------------------------------------------------------------- counter
// Counter visual for the 224 to 6 concept: a field of about 60 small
// perwara in rows (not a literal 224 meshes), almost all ruined, a
// few restored standing clean with a soft light ring at their base.
// Labels are handled by number plates in the scene, not baked here.
// progress 0..1 = fraction of the 6 restored shown (default all 6);
// restored shrines appear front row first so the count reads clearly.
export const makePerwaraCounter = (progress = 1): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  groundSlab(g, 15.5, 10.5, "grass", 0, -0.4);
  groundSlab(g, 14.6, 9.4, "paving", 0, -0.4, 0.03);
  const cols = 8, rows = 5;
  const restoredCount = Math.round(clamp01(progress) * 6);
  // Restored positions: front row, spread so they read as a small set.
  const restoredIdx = new Set([1, 3, 5, 7, 12, 17].slice(0, restoredCount));
  const rings: THREE.Mesh[] = [];
  let idx = 0;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = (col - (cols - 1) / 2) * 1.38;
      const z = 3.1 - row * 1.38;
      const isRestored = restoredIdx.has(idx);
      const seed = 300 + idx * 7;
      const r = rng(seed);
      const shrine = isRestored
        ? perwara(2.35, 0, seed, true)
        : perwara(1.85 + r() * 0.35, 0.45 + r() * 0.5, seed);
      shrine.position.set(x, 0.05, z);
      g.add(shrine);
      if (isRestored) {
        const ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.74, 36),
          new THREE.MeshBasicMaterial({ color: "#F5C84C", transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide }));
        ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.09, z);
        ring.castShadow = false; g.add(ring); rings.push(ring);
      }
      idx++;
    }
  }
  // Sweep highlight travelling the rows, like counting across the field.
  const sweep = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 8.6),
    new THREE.MeshBasicMaterial({ color: "#FFF0B8", transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }));
  sweep.rotation.x = -Math.PI / 2; sweep.position.y = 0.10; sweep.castShadow = false; g.add(sweep);
  ups.push((t) => {
    const k = tri(t * 0.07);
    sweep.position.x = (k - 0.5) * 13.4;
    rings.forEach((ring, i) => {
      const pulse = 1 + Math.sin(t * 2.2 + i * 1.1) * 0.10;
      ring.scale.set(pulse, pulse, 1);
      (ring.material as THREE.MeshBasicMaterial).opacity = 0.65 + Math.sin(t * 2.2 + i * 1.1) * 0.25;
    });
  });
  ups.push(fallingLeaves(g, 16, { x: 13, z: 8, top: 4.6 }, 331));
  ups.push(dustMotes(g, 26, { x: 13, y: 3.4, z: 8 }, 337, "#FFE9B0", 0.032));
  ups.push(grassTufts(g, 26, { x: 14.5, z: 9.5 }, 341));
  return asset(g, 15.5, 3.4, 10.5, combine(ups));
};

// ---------------------------------------------------------------- shared props
// Stone arca statue on a pedestal, stylised standing figure with crown
// and back slab. broken: head and one arm fallen beside the pedestal.
function arcaMesh(s = 1, broken = false, seed = 51) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  const stone = MT(stoneTex(broken ? "dark" : "mid"));
  const stoneTrim = MT(stoneTex("dark"));
  box(g, 1.15, 0.30, 1.15, stoneTrim, 0, 0.15, 0);
  box(g, 0.92, 0.26, 0.92, stone, 0, 0.43, 0);
  // Back slab with rounded top.
  box(g, 0.95, 2.15, 0.16, stone, 0, 1.62, -0.34);
  const arch = cyl(g, 0.475, 0.475, 0.16, stone, 0, 2.70, -0.34, 24);
  arch.rotation.x = Math.PI / 2;
  // Sarong lower body, torso, sash.
  cyl(g, 0.30, 0.42, 0.95, stone, 0, 1.04, 0, 14);
  box(g, 0.78, 0.16, 0.62, stoneTrim, 0, 1.55, 0);
  cyl(g, 0.34, 0.28, 0.72, stone, 0, 1.98, 0, 14);
  const sash = box(g, 0.16, 0.85, 0.10, stoneTrim, 0.05, 2.0, 0.30);
  sash.rotation.z = 0.55;
  // Arms bent at the waist, hands together.
  for (const sx of [-1, 1]) {
    if (broken && sx > 0) continue;
    const upper = cyl(g, 0.105, 0.12, 0.62, stone, sx * 0.44, 2.02, 0.02, 10);
    upper.rotation.z = sx * 0.28;
    const fore = cyl(g, 0.09, 0.10, 0.55, stone, sx * 0.30, 1.66, 0.22, 10);
    fore.rotation.set(-0.9, 0, sx * 0.65);
    sph(g, 0.11, stone, sx * 0.10, 1.60, 0.38, 0.85);
  }
  if (!broken) {
    sph(g, 0.27, stone, 0, 2.62, 0.02, 1.08);
    cyl(g, 0.20, 0.26, 0.30, stoneTrim, 0, 2.92, 0, 12);
    cone(g, 0.17, 0.42, stoneTrim, 0, 3.26, 0, 12);
    for (const sx of [-1, 1]) sph(g, 0.09, stone, sx * 0.28, 2.58, 0.02, 1.25);
  } else {
    cyl(g, 0.16, 0.20, 0.22, stone, 0, 2.42, 0.02, 12);
    const head = sph(g, 0.27, stone, 0.85, 0.26, 0.55, 1.08);
    head.rotation.z = 1.9;
    cone(g, 0.17, 0.42, stoneTrim, 1.25, 0.18, 0.85, 12).rotation.z = 1.7;
    const arm = cyl(g, 0.10, 0.12, 0.85, stone, -0.8, 0.16, 0.7, 10);
    arm.rotation.set(1.35, 0, 0.5);
    rubblePile(g, 0, 0.75, 0.7, 7, seed + 5);
  }
  return g;
}
// Wooden stone cart: plank bed, side rails, two spoked wheels, shafts,
// load of andesite blocks. Origin at ground, shafts toward +x.
function cartMesh(s = 1, seed = 61) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  const r = rng(seed);
  const wood = MT(woodTex());
  const woodDark = MT(woodTex(true));
  box(g, 2.3, 0.16, 1.35, wood, 0, 0.92, 0);
  for (const sz of [-1, 1]) {
    box(g, 2.3, 0.42, 0.10, wood, 0, 1.22, sz * 0.64);
    for (const px of [-1.0, 0, 1.0]) box(g, 0.11, 0.62, 0.11, woodDark, px, 1.24, sz * 0.64);
  }
  for (const sx of [-1, 1]) box(g, 0.10, 0.42, 1.35, wood, sx * 1.12, 1.22, 0);
  box(g, 2.0, 0.20, 0.24, woodDark, 0, 0.72, 0);
  // Shafts and support leg.
  for (const sz of [-1, 1]) {
    const shaft = cyl(g, 0.055, 0.07, 1.9, woodDark, 1.95, 0.72, sz * 0.42, 9);
    shaft.rotation.z = Math.PI / 2 - 0.14;
  }
  box(g, 0.12, 0.85, 0.12, woodDark, 1.02, 0.42, 0.4).rotation.z = 0.12;
  box(g, 0.12, 0.85, 0.12, woodDark, 1.02, 0.42, -0.4).rotation.z = 0.12;
  // Stone load.
  const stone = MT(stoneTex("mid"));
  for (let i = 0; i < 9; i++) {
    const bs = 0.34 + r() * 0.3;
    const b = box(g, bs * 1.35, bs * 0.8, bs, stone,
      (r() - 0.5) * 1.7, 1.18 + (i > 5 ? 0.34 : 0), (r() - 0.5) * 0.8, r() * 0.9);
    b.rotation.z = (r() - 0.5) * 0.3;
  }
  const wheels: THREE.Group[] = [];
  for (const sz of [-1, 1]) {
    const wheel = new THREE.Group(); wheel.position.set(-0.15, 0.62, sz * 0.78); g.add(wheel);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.075, 10, 28), woodDark);
    rim.castShadow = true; wheel.add(rim);
    for (let i = 0; i < 4; i++) {
      const spoke = box(wheel, 1.08, 0.09, 0.07, wood, 0, 0, 0);
      spoke.rotation.z = (i / 4) * Math.PI;
    }
    cyl(wheel, 0.15, 0.15, 0.16, woodDark, 0, 0, 0, 12).rotation.x = Math.PI / 2;
    wheels.push(wheel);
  }
  const axle = cyl(g, 0.07, 0.07, 1.65, woodDark, -0.15, 0.62, 0, 10);
  axle.rotation.x = Math.PI / 2;
  return { g, wheels };
}
// Scaffolding tower around a work face. bamboo = 1918 style lashed
// poles, metal = modern tube scaffold with planks and safety net.
// Returns update for the pulley rope and hanging stone.
function scaffolding(g: THREE.Group, x: number, z: number, w: number, h: number, d: number, kind: "bamboo" | "metal", seed = 71) {
  const sg = new THREE.Group(); sg.position.set(x, 0, z); g.add(sg);
  const poleMat = kind === "bamboo" ? MT(bambooTex()) : M("#9AA0A6", 0.42);
  const plankMat = MT(woodTex());
  const px = w / 2, pz = d / 2;
  const levels = Math.max(2, Math.round(h / 1.35));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    cyl(sg, 0.055, 0.065, h, poleMat, sx * px, h / 2, sz * pz, 9);
    box(sg, 0.34, 0.10, 0.34, MT(woodTex(true)), sx * px, 0.05, sz * pz);
  }
  // Mid poles on the long faces for wide scaffolds.
  if (w > 3) for (const sz of [-1, 1]) cyl(sg, 0.055, 0.065, h, poleMat, 0, h / 2, sz * pz, 9);
  for (let lv = 1; lv <= levels; lv++) {
    const y = (lv / levels) * h;
    for (const sz of [-1, 1]) {
      const rail = cyl(sg, 0.045, 0.045, w, poleMat, 0, y, sz * pz, 8);
      rail.rotation.z = Math.PI / 2;
    }
    for (const sx of [-1, 1]) {
      const rail = cyl(sg, 0.045, 0.045, d, poleMat, sx * px, y, 0, 8);
      rail.rotation.x = Math.PI / 2;
    }
    if (lv < levels || kind === "metal") {
      box(sg, w + 0.15, 0.09, d * 0.52, plankMat, 0, y + 0.06, pz * 0.45);
    }
  }
  // Diagonal braces on front and sides.
  const brace = (x1: number, y1: number, z1: number, x2: number, y2: number, z2: number) => {
    const dx = x2 - x1, dy = y2 - y1, dz = z2 - z1;
    const len = Math.hypot(dx, dy, dz);
    const b = cyl(sg, 0.04, 0.04, len, poleMat, (x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2, 8);
    b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize());
  };
  brace(-px, 0.2, pz, px, h * 0.55, pz);
  brace(px, h * 0.45, pz, -px, h - 0.15, pz);
  brace(px, 0.2, -pz, px, h * 0.6, pz);
  brace(-px, 0.2, pz, -px, h * 0.6, -pz);
  // Ladder on the right side.
  for (const sx of [-0.22, 0.22]) {
    const rail = cyl(sg, 0.04, 0.04, h * 0.92, poleMat, px + 0.42 + sx * 0.2, h * 0.46, sx, 8);
    rail.rotation.x = sx * 0.1;
  }
  for (let i = 0; i < Math.floor(h / 0.42); i++) {
    const rung = cyl(sg, 0.032, 0.032, 0.5, poleMat, px + 0.42, 0.35 + i * 0.42, 0, 8);
    rung.rotation.x = Math.PI / 2;
  }
  if (kind === "metal") {
    const net = new THREE.Mesh(new THREE.PlaneGeometry(w, h * 0.62),
      new THREE.MeshStandardMaterial({ color: "#2E7A4C", transparent: true, opacity: 0.34, side: THREE.DoubleSide, roughness: 0.9 }));
    net.position.set(0, h * 0.62, pz + 0.06); net.castShadow = false; sg.add(net);
    for (let i = 0; i <= 6; i++) box(sg, 0.05, h * 0.62, 0.03, M("#256B40"), -px + (i / 6) * w, h * 0.62, pz + 0.08);
  }
  // Pulley arm at the top with rope and hanging stone block.
  const arm = cyl(sg, 0.05, 0.06, 1.7, poleMat, px * 0.35, h + 0.22, pz + 0.55, 9);
  arm.rotation.x = Math.PI / 2 - 0.18;
  const hook = new THREE.Group(); hook.position.set(px * 0.35, h + 0.34, pz + 1.28); sg.add(hook);
  const ropeLen = h * 0.52;
  cyl(hook, 0.022, 0.022, ropeLen, M("#4A3A26", 0.95), 0, -ropeLen / 2, 0, 6);
  const load = box(hook, 0.62, 0.46, 0.5, MT(stoneTex("mid")), 0, -ropeLen - 0.26, 0, 0.2);
  load.castShadow = true;
  for (const sx of [-1, 1]) {
    const strap = cyl(hook, 0.02, 0.02, 0.62, M("#4A3A26", 0.95), sx * 0.22, -ropeLen - 0.05, 0, 6);
    strap.rotation.z = sx * 0.5;
  }
  const r = rng(seed);
  const phase = r() * 6.28;
  const update = (t: number) => {
    hook.rotation.x = Math.sin(t * 1.05 + phase) * 0.085;
    hook.rotation.z = Math.sin(t * 0.83 + phase * 1.7) * 0.065;
    hook.position.y = h + 0.34 + Math.sin(t * 0.42 + phase) * h * 0.10;
  };
  return update;
}
// Wooden derrick crane, 1918 pemugaran: A-frame, jib, rope and stone,
// slow slew. Origin at ground centre of the base.
function derrickCrane(g: THREE.Group, x: number, z: number, h: number, seed = 81) {
  const cg = new THREE.Group(); cg.position.set(x, 0, z); g.add(cg);
  const slew = new THREE.Group(); cg.add(slew);
  const woodDark = MT(woodTex(true));
  box(cg, 2.2, 0.22, 2.2, MT(woodTex()), 0, 0.11, 0);
  for (const sx of [-1, 1]) {
    const leg = cyl(slew, 0.09, 0.12, h, woodDark, sx * 0.75, h / 2, -0.35, 10);
    leg.rotation.z = sx * 0.16;
    leg.rotation.x = 0.10;
  }
  const jib = cyl(slew, 0.08, 0.11, h * 1.18, woodDark, 0, h * 0.52, 0.85, 10);
  jib.rotation.x = -0.62;
  for (const lv of [0.3, 0.55, 0.8]) {
    const bar = cyl(slew, 0.045, 0.045, 1.7 - lv, woodDark, 0, h * lv, -0.35 + lv * 0.2, 8);
    bar.rotation.z = Math.PI / 2;
  }
  // Winch drum with rope wraps and crank handle.
  const drum = cyl(slew, 0.24, 0.24, 0.8, MT(woodTex()), 0, 0.62, -0.75, 14);
  drum.rotation.z = Math.PI / 2;
  for (let i = 0; i < 4; i++) {
    const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.032, 8, 20), M("#8A7648"));
    wrap.position.set(-0.27 + i * 0.18, 0.62, -0.75); wrap.rotation.y = Math.PI / 2;
    wrap.castShadow = true; slew.add(wrap);
  }
  const crank = new THREE.Group(); crank.position.set(0.55, 0.62, -0.75); slew.add(crank);
  box(crank, 0.07, 0.62, 0.07, woodDark, 0, 0.28, 0);
  const grip = cyl(crank, 0.045, 0.045, 0.34, MT(woodTex()), 0.16, 0.58, 0, 8);
  grip.rotation.z = Math.PI / 2;
  // Rope from jib tip down to the hanging stone.
  const tipY = h * 1.02, tipZ = 1.95;
  const hook = new THREE.Group(); hook.position.set(0, tipY, tipZ); slew.add(hook);
  const ropeLen = h * 0.55;
  cyl(hook, 0.024, 0.024, ropeLen, M("#4A3A26", 0.95), 0, -ropeLen / 2, 0, 6);
  box(hook, 0.85, 0.6, 0.66, MT(stoneTex("mid")), 0, -ropeLen - 0.34, 0, 0.15);
  for (const sx of [-1, 1]) {
    const strap = cyl(hook, 0.022, 0.022, 0.8, M("#4A3A26", 0.95), sx * 0.3, -ropeLen - 0.06, 0, 6);
    strap.rotation.z = sx * 0.5;
  }
  const phase = rng(seed)() * 6.28;
  const update = (t: number) => {
    slew.rotation.y = Math.sin(t * 0.30 + phase) * 0.34;
    hook.rotation.x = Math.sin(t * 0.95 + phase) * 0.07;
    hook.rotation.z = Math.sin(t * 0.78 + phase * 2) * 0.055;
    hook.position.y = tipY + Math.sin(t * 0.36 + phase) * h * 0.09;
    crank.rotation.x = t * 1.9;
  };
  return update;
}
// Sorted puzzle stones on the ground, some chalk-numbered, one block
// hovering and turning slowly above the grid as if being placed.
function puzzleStones(g: THREE.Group, cx: number, cz: number, seed = 91) {
  const r = rng(seed);
  const stone = MT(stoneTex("mid"));
  const nums = ["12", "7", "23", "4", "18", "9"];
  let n = 0;
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      const x = cx + (col - 1.5) * 0.95, z = cz + (row - 1) * 0.85;
      const w = 0.72 + r() * 0.14, h = 0.42 + r() * 0.16;
      const mats: THREE.Material[] = [stone, stone, stone, stone,
        n < nums.length && (row + col) % 2 === 0 ? MT(chalkTex(nums[n++])) : stone, stone];
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.62), mats);
      b.position.set(x, h / 2 + 0.02, z); b.rotation.y = (r() - 0.5) * 0.16;
      b.castShadow = true; b.receiveShadow = true; g.add(b);
    }
  }
  const hover = box(g, 0.78, 0.5, 0.64, MT(chalkTex("6")), cx + 0.4, 1.5, cz - 0.2, 0.2);
  const rope = cyl(g, 0.02, 0.02, 1.6, M("#4A3A26", 0.95), cx + 0.4, 2.55, cz - 0.2, 6);
  rope.castShadow = false;
  const update = (t: number) => {
    const bob = Math.sin(t * 0.85) * 0.14;
    hover.position.y = 1.5 + bob;
    hover.rotation.y = 0.2 + Math.sin(t * 0.5) * 0.16;
    hover.rotation.z = Math.sin(t * 0.7) * 0.05;
    rope.position.y = 2.55 + bob * 0.5;
    rope.scale.y = 1 - bob * 0.3;
  };
  return update;
}

// ---------------------------------------------------------------- ENV
// ENV_PRAMBANAN_UTAMA: Siwa tall in the centre, Brahma and Wisnu
// smaller at the sides, three small wahana shrines in front, perwara
// rows hinted behind, paved yard, trees. Motions: tree sway, falling
// leaves, dust motes, birds circling the towers, banner wave.
export const makeEnvPrambananUtama = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  groundSlab(g, 15.5, 11, "grass", 0, -0.5);
  groundSlab(g, 14.2, 9.6, "paving", 0, -0.5, 0.03);
  // Low yard balustrade at the back and sides.
  const stoneTrim = MT(stoneTex("dark"));
  for (let i = -6; i <= 6; i++) {
    box(g, 0.34, 0.55, 0.3, stoneTrim, i * 1.08, 0.32, -4.9);
    if (i % 2 === 0) ratna(g, i * 1.08, 0.60, -4.9, 0.5, stoneTrim);
  }
  box(g, 14.2, 0.16, 0.34, stoneTrim, 0, 0.66, -4.9);
  const siwa = makeCandiPrambanan({ height: 7.6, seed: 101 }).g;
  siwa.position.set(0, 0.05, -2.2); g.add(siwa);
  const brahma = makeCandiPrambanan({ height: 5.1, seed: 103 }).g;
  brahma.position.set(-4.35, 0.05, -2.0); g.add(brahma);
  const wisnu = makeCandiPrambanan({ height: 5.1, seed: 107 }).g;
  wisnu.position.set(4.35, 0.05, -2.0); g.add(wisnu);
  // Wahana shrines facing the three main temples.
  for (const wx of [-4.35, 0, 4.35]) {
    const wahana = perwara(2.3, 0, 110 + wx);
    wahana.position.set(wx, 0.05, 1.55); wahana.rotation.y = Math.PI; g.add(wahana);
  }
  // Perwara hints behind the main row, mixed ruined and standing.
  const backRow: Array<[number, number]> = [[-6.2, 0.55], [-2.2, 0.15], [2.2, 0.7], [6.2, 0.3]];
  backRow.forEach(([x, ruined], i) => {
    const p = perwara(2.5, ruined, 120 + i * 3, ruined < 0.2);
    p.position.set(x, 0.05, -4.15); g.add(p);
  });
  ups.push(rainTree(g, -6.6, 1.8, 4.6, 131));
  ups.push(rainTree(g, 6.7, 1.4, 4.2, 137));
  ups.push(rainTree(g, -6.9, -3.4, 5.0, 139));
  ups.push(rainTree(g, 6.9, -3.6, 4.8, 141));
  bush(g, -3.1, 2.9, 1.1, 143); bush(g, 3.2, 3.0, 1.0, 145);
  bush(g, -6.0, 3.4, 0.9, 147); bush(g, 6.1, 3.5, 0.95, 149);
  for (const sx of [-1, 1]) {
    ups.push(flagOnPole(g, sx * 2.9, 0.4, 3.1, ["#B82A2A", "#F5EFE0"], 1.1, 0.7));
  }
  ups.push(circlingBirds(g, 5, 4.6, 8.3, 151));
  ups.push(fallingLeaves(g, 16, { x: 13, z: 8, top: 5.2 }, 153));
  ups.push(dustMotes(g, 26, { x: 12, y: 5, z: 8 }, 157, "#FFE9B0", 0.032));
  return asset(g, 14.5, 8.6, 10, combine(ups));
};
// ENV_PERWARA_RUNTUH: rows of ruined perwara, rubble fields, fallen
// arca, grass taking over. Motions: tree sway, grass sway, falling
// leaves, mist drift, dust motes.
export const makeEnvPerwaraRuntuh = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  groundSlab(g, 15.5, 11, "grass", 0, -0.5);
  groundSlab(g, 13.5, 8.6, "dirt", 0, -0.6, 0.02);
  const spots: Array<[number, number, number]> = [
    [-4.9, -3.1, 0.62], [-1.7, -3.3, 0.45], [1.7, -3.2, 0.78], [4.9, -3.0, 0.55],
    [-3.4, -0.4, 0.85], [0.1, -0.6, 0.5], [3.5, -0.3, 0.7],
    [-5.2, 2.3, 0.92], [5.3, 2.2, 0.88],
  ];
  spots.forEach(([x, z, ruined], i) => {
    const p = perwara(2.9 - ruined * 0.5, ruined, 170 + i * 5);
    p.position.set(x, 0.04, z); p.rotation.y = (i % 3 - 1) * 0.06; g.add(p);
  });
  rubblePile(g, -1.8, 1.9, 1.5, 26, 181);
  rubblePile(g, 2.1, 2.0, 1.3, 22, 183);
  rubblePile(g, 0, -1.9, 1.1, 16, 185);
  const fallenArca = arcaMesh(0.95, true, 187);
  fallenArca.position.set(-3.6, 0.03, 2.5); fallenArca.rotation.y = 0.5; g.add(fallenArca);
  const standingArca = arcaMesh(0.9, true, 189);
  standingArca.position.set(3.9, 0.03, 2.6); standingArca.rotation.y = -0.35; g.add(standingArca);
  ups.push(rainTree(g, -6.7, -1.2, 4.8, 191));
  ups.push(rainTree(g, 6.8, -1.6, 4.4, 193));
  ups.push(rainTree(g, -5.9, -4.4, 3.7, 197));
  ups.push(rainTree(g, 6.0, -4.4, 3.5, 198));
  bush(g, -6.2, 2.8, 1.2, 199); bush(g, 6.3, 3.1, 1.1, 201);
  ups.push(grassTufts(g, 42, { x: 14, z: 9 }, 203));
  ups.push(mistSheets(g, 4, 14, 205));
  ups.push(fallingLeaves(g, 18, { x: 13, z: 8, top: 5 }, 207));
  ups.push(dustMotes(g, 22, { x: 12, y: 3.6, z: 8 }, 209, "#E8DCC0", 0.034));
  return asset(g, 14.5, 5.6, 10, combine(ups));
};
// ENV_PERWARA_PUGAR: the six restored perwara standing clean in two
// rows, scaffolding on the next shrine, sorted puzzle stones, tripod
// pulley. Motions: pulley stone sway, banner wave, leaves, dust,
// grass sway.
export const makeEnvPerwaraPugar = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  groundSlab(g, 15.5, 11, "grass", 0, -0.5);
  groundSlab(g, 14.2, 9.4, "paving", 0, -0.5, 0.03);
  let n = 0;
  for (const z of [-2.9, 0.1]) {
    for (const x of [-4.6, -1.55, 1.55]) {
      const p = perwaraDetailed(3.0, 0, 220 + n * 3, true);
      p.position.set(x, 0.05, z); g.add(p);
      const ring = new THREE.Mesh(new THREE.RingGeometry(1.02, 1.14, 36),
        new THREE.MeshBasicMaterial({ color: "#F5C84C", transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide }));
      ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.09, z); ring.castShadow = false; g.add(ring);
      n++;
    }
  }
  // Seventh shrine still ruined, wrapped in bamboo scaffolding.
  const work = perwara(3.0, 0.42, 239);
  work.position.set(4.75, 0.05, -1.4); g.add(work);
  ups.push(scaffolding(g, 4.75, -1.4, 2.7, 3.6, 2.7, "bamboo", 241));
  ups.push(puzzleStones(g, 3.6, 2.7, 243));
  rubblePile(g, -5.6, 2.8, 1.0, 14, 245, "mid");
  // Banner between two poles at the back.
  for (const sx of [-1, 1]) cyl(g, 0.05, 0.06, 3.1, MT(woodTex(true)), sx * 2.6 - 1.5, 1.55, -4.35, 9);
  const banner = flagMesh(5.0, 0.95, ["#7A2430", "#F5EFE0", "#7A2430"], 0.05);
  banner.m.position.set(-1.5, 2.62, -4.35); g.add(banner.m);
  ups.push(banner.update);
  ups.push(rainTree(g, -6.8, 1.6, 4.5, 247));
  ups.push(rainTree(g, 6.9, 2.2, 4.1, 249));
  bush(g, -3.4, 3.3, 1.0, 251); bush(g, 6.2, 3.6, 0.9, 253);
  ups.push(grassTufts(g, 22, { x: 14.5, z: 3.2 }, 255, 0, 3.9));
  ups.push(fallingLeaves(g, 14, { x: 13, z: 8, top: 4.8 }, 257));
  ups.push(dustMotes(g, 22, { x: 12, y: 4, z: 8 }, 259, "#FFE9B0", 0.032));
  return asset(g, 14.5, 5.4, 10, combine(ups));
};
// ENV_GEMPA: main temple shaking in pulses, stones falling from the
// roof tiers, dust bursting at the base, trees thrashing, birds
// scattering. Motions: temple shake, falling stones, dust columns,
// hard tree sway, fleeing birds.
export const makeEnvGempa = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  groundSlab(g, 15.5, 11, "grass", 0, -0.5);
  groundSlab(g, 13.8, 9.2, "paving", 0, -0.5, 0.03);
  const shake = new THREE.Group(); shake.position.set(0, 0.05, -1.9); g.add(shake);
  const temple = makeCandiPrambanan({ height: 7.4, ruined: 0.18, seed: 261 }).g;
  shake.add(temple);
  for (const sx of [-1, 1]) {
    const side = perwara(3.4, 0.35, 263 + sx);
    side.position.set(sx * 4.7, 0.05, -1.7); g.add(side);
  }
  rubblePile(g, -2.6, 1.6, 1.3, 24, 267);
  rubblePile(g, 2.7, 1.8, 1.2, 20, 269);
  rubblePile(g, 0.2, 3.1, 1.0, 14, 271);
  // Falling stones from roof height, gravity curve, reset loop.
  const r = rng(273);
  const fallers: Array<{ m: THREE.Mesh; x: number; z: number; top: number; off: number; spin: number }> = [];
  for (let i = 0; i < 14; i++) {
    const s = 0.16 + r() * 0.26;
    const m = box(g, s * 1.3, s * 0.85, s, MT(stoneTex("dark")), 0, 0, 0, r() * 3);
    fallers.push({ m, x: (r() - 0.5) * 3.4, z: -1.9 + (r() - 0.5) * 2.6 + 1.1, top: 4.6 + r() * 2.6, off: r(), spin: 2 + r() * 4 });
  }
  const dustL = dustColumn(1.5, 277, "#B8A888", 2.6, 0.4);
  dustL.g.position.set(-2.4, 0.1, 0.6); g.add(dustL.g);
  const dustR = dustColumn(1.4, 279, "#B8A888", 2.4, -0.4);
  dustR.g.position.set(2.5, 0.1, 0.8); g.add(dustR.g);
  const dustC = dustColumn(1.1, 281, "#C4B494", 3.2, 0.2);
  dustC.g.position.set(0, 0.1, 1.4); g.add(dustC.g);
  ups.push(rainTree(g, -6.7, 1.5, 4.7, 283));
  ups.push(rainTree(g, 6.8, 1.2, 4.3, 285));
  ups.push(circlingBirds(g, 7, 5.2, 8.6, 287, 0.55));
  ups.push((t) => {
    // Shake in pulses: strong burst, brief calm, burst again.
    const pulse = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(t * 1.15)), 2);
    shake.rotation.z = Math.sin(t * 21) * 0.011 * pulse + Math.sin(t * 13.7) * 0.007 * pulse;
    shake.rotation.x = Math.sin(t * 17.3 + 1.2) * 0.008 * pulse;
    shake.position.x = Math.sin(t * 24) * 0.045 * pulse;
    shake.position.y = 0.05 + Math.abs(Math.sin(t * 19)) * 0.03 * pulse;
    for (const f of fallers) {
      const k = frac(t * 0.34 + f.off);
      const fall = Math.min(1, k * 1.7);
      f.m.position.set(f.x + fall * 0.5, f.top * (1 - fall * fall) + 0.14, f.z + fall * 0.4);
      f.m.rotation.set(t * f.spin + f.off * 9, f.off * 7, t * f.spin * 0.7);
      f.m.visible = k < 0.78;
    }
    dustL.update(t); dustR.update(t + 1.7); dustC.update(t + 3.1);
  });
  ups.push(grassTufts(g, 26, { x: 14.5, z: 3 }, 289, 0, 3.9));
  ups.push(dustMotes(g, 30, { x: 12, y: 4.5, z: 8 }, 291, "#D8C8A8", 0.04));
  return asset(g, 14.5, 8.8, 10, combine(ups));
};
// ENV_PENJARAHAN_BATU: stone cart rolling past a statue garden, broken
// perwara behind, stone piles ready to haul. The cart moves on its
// own in preview; in scene the characters push it. Motions: cart
// travel and wheel roll, dust trail, tree sway, leaves, grass sway.
export const makeEnvPenjarahanBatu = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  groundSlab(g, 15.5, 11, "grass", 0, -0.5);
  groundSlab(g, 14.6, 3.4, "dirt", 0, 2.2, 0.03);
  groundSlab(g, 13.5, 5.6, "paving", 0, -2.6, 0.02);
  const backSpots: Array<[number, number, number]> = [[-5.0, -3.4, 0.7], [-1.7, -3.6, 0.5], [1.8, -3.5, 0.82], [5.1, -3.3, 0.6]];
  backSpots.forEach(([x, z, ruined], i) => {
    const p = perwara(3.0, ruined, 301 + i * 5);
    p.position.set(x, 0.04, z); g.add(p);
  });
  // Statue garden: arca in a row, some broken, one toppled.
  const arcaSpots: Array<[number, boolean, number]> = [[-4.6, false, 0.15], [-2.3, true, -0.1], [0.1, false, 0.05], [2.5, true, 0.3], [4.7, false, -0.2]];
  arcaSpots.forEach(([x, broken, ry], i) => {
    const a = arcaMesh(0.92, broken, 311 + i * 3);
    a.position.set(x, 0.04, -0.7); a.rotation.y = ry; g.add(a);
  });
  const toppled = arcaMesh(0.9, true, 331);
  toppled.position.set(-6.1, 0.55, 0.9); toppled.rotation.set(Math.PI / 2 - 0.12, 0, 0.5); g.add(toppled);
  rubblePile(g, -3.4, 0.8, 1.1, 18, 337);
  rubblePile(g, 3.8, 0.7, 1.2, 20, 339);
  rubblePile(g, 6.3, 3.4, 0.9, 12, 341);
  // Cart travelling the dirt track, ping-pong, wheels rolling.
  const cart = cartMesh(1.05, 343);
  cart.g.position.set(0, 0.06, 2.35); g.add(cart.g);
  const trail = dustColumn(0.85, 347, "#C0AA84", 1.5, -0.9);
  g.add(trail.g);
  ups.push((t) => {
    const k = tri(t * 0.055);
    const x = (k - 0.5) * 10.5;
    const dir = frac(t * 0.055) < 0.5 ? 1 : -1;
    cart.g.position.x = x;
    cart.g.rotation.y = dir > 0 ? 0 : Math.PI;
    cart.g.position.y = 0.06 + Math.abs(Math.sin(t * 7.5)) * 0.03;
    cart.g.rotation.z = Math.sin(t * 7.5) * 0.012;
    for (const w of cart.wheels) w.rotation.z = -x / 0.62;
    trail.g.position.set(x - dir * 1.7, 0.12, 2.35);
    trail.update(t);
  });
  ups.push(rainTree(g, -6.8, -2.2, 4.6, 349));
  ups.push(rainTree(g, 6.9, -2.4, 4.3, 351));
  bush(g, -6.3, 3.8, 1.0, 353); bush(g, 6.4, 4.0, 0.95, 355);
  ups.push(grassTufts(g, 30, { x: 14.5, z: 2.6 }, 357, 0, 4.4));
  ups.push(fallingLeaves(g, 14, { x: 13, z: 8, top: 4.8 }, 359));
  ups.push(dustMotes(g, 20, { x: 12, y: 3.6, z: 8 }, 361, "#E8DCC0", 0.034));
  return asset(g, 14.5, 5.8, 10, combine(ups));
};
// ENV_PEMUGARAN_1918: half-ruined temple wrapped in bamboo
// scaffolding, wooden derrick crane lifting a stone, worker props
// (wheelbarrow, buckets, plank piles, tent). No people, characters
// are separate. Motions: crane slew and lift, pulley sway, banner
// wave, dust, leaves.
export const makeEnvPemugaran1918 = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  groundSlab(g, 15.5, 11, "grass", 0, -0.5);
  groundSlab(g, 13.8, 9.2, "dirt", 0, -0.5, 0.02);
  const temple = makeCandiPrambanan({ height: 7.2, ruined: 0.34, seed: 371 }).g;
  temple.position.set(-1.6, 0.04, -2.1); g.add(temple);
  ups.push(scaffolding(g, -1.6, -0.55, 4.6, 6.4, 1.7, "bamboo", 373));
  ups.push(derrickCrane(g, 3.6, 0.4, 5.6, 379));
  const side = perwara(3.1, 0.55, 383);
  side.position.set(-5.9, 0.04, -2.4); g.add(side);
  ups.push(puzzleStones(g, 1.4, 3.0, 387));
  rubblePile(g, -4.9, 1.4, 1.2, 18, 389);
  rubblePile(g, 5.9, 2.9, 1.0, 14, 391);
  // Plank piles, buckets, wheelbarrow.
  for (let i = 0; i < 5; i++) {
    box(g, 2.6, 0.11, 0.42, MT(woodTex()), -5.2 + (i % 2) * 0.08, 0.14 + i * 0.13, 3.3, 0.08 * i);
  }
  for (const [bx, bz] of [[0.4, 1.6], [0.95, 1.85], [-3.9, 0.6]] as Array<[number, number]>) {
    cyl(g, 0.24, 0.18, 0.42, M("#7A7E84", 0.5), bx, 0.25, bz, 14);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 8, 20, Math.PI), M("#5A5E64", 0.5));
    handle.position.set(bx, 0.46, bz); handle.castShadow = true; g.add(handle);
  }
  const barrow = new THREE.Group(); barrow.position.set(5.6, 0, -1.5); barrow.rotation.y = -0.6; g.add(barrow);
  box(barrow, 1.35, 0.42, 0.85, MT(woodTex()), 0, 0.62, 0);
  box(barrow, 0.7, 0.4, 0.55, MT(stoneTex("mid")), -0.1, 0.98, 0, 0.2);
  const bw = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.06, 9, 22), MT(woodTex(true)));
  bw.position.set(0.82, 0.32, 0); bw.castShadow = true; barrow.add(bw);
  for (const sz of [-1, 1]) {
    const leg = cyl(barrow, 0.04, 0.04, 0.95, MT(woodTex(true)), -0.75, 0.42, sz * 0.28, 8);
    leg.rotation.z = 0.85;
  }
  // Canvas work tent.
  const tent = new THREE.Group(); tent.position.set(6.0, 0, -3.6); tent.rotation.y = 0.4; g.add(tent);
  for (const sx of [-1, 1]) {
    const slope = box(tent, 2.5, 0.07, 1.65, M("#C8B88E"), 0, 1.06, sx * 0.62);
    slope.rotation.x = sx * 0.72;
  }
  box(tent, 2.3, 1.0, 0.08, M("#B8A87E"), 0, 0.5, -1.05);
  for (const sx of [-1, 1]) cyl(tent, 0.045, 0.045, 1.7, MT(woodTex(true)), sx * 1.18, 0.85, 0, 8);
  ups.push(flagOnPole(g, -6.4, 3.9, 3.2, ["#E8DCC0"], 1.25, 0.8));
  ups.push(rainTree(g, -6.9, -3.8, 4.9, 393));
  ups.push(rainTree(g, 6.9, 3.9, 4.2, 397));
  ups.push(fallingLeaves(g, 14, { x: 13, z: 8, top: 5 }, 399));
  ups.push(dustMotes(g, 26, { x: 12, y: 4.5, z: 8 }, 401, "#E8DCC0", 0.034));
  return asset(g, 14.5, 8.4, 10, combine(ups));
};
// ENV_RESTORASI_2026: modern metal scaffolding with safety net on the
// main temple, PRAMBANAN banner, red white flags, barriers and cones,
// work platform moving on the scaffold. Motions: flags wave, banner
// wave, platform lift, leaves, dust.
export const makeEnvRestorasi2026 = (): Asset3D => {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  groundSlab(g, 15.5, 11, "grass", 0, -0.5);
  groundSlab(g, 14.2, 9.6, "paving", 0, -0.5, 0.03);
  const temple = makeCandiPrambanan({ height: 7.6, seed: 411, restored: true }).g;
  temple.position.set(-0.6, 0.05, -2.3); g.add(temple);
  ups.push(scaffolding(g, -0.6, -0.35, 5.2, 6.8, 1.8, "metal", 413));
  const side = perwara(3.2, 0, 417, true);
  side.position.set(5.3, 0.05, -2.5); g.add(side);
  ups.push(scaffolding(g, 5.3, -1.15, 2.6, 3.4, 1.5, "metal", 419));
  const ruin = perwara(2.9, 0.6, 421);
  ruin.position.set(-5.8, 0.05, -2.6); g.add(ruin);
  // Moving work platform on the main scaffold face.
  const platform = new THREE.Group(); platform.position.set(1.55, 2.2, 0.72); g.add(platform);
  box(platform, 1.5, 0.12, 0.85, M("#E8B83A", 0.55), 0, 0, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    cyl(platform, 0.035, 0.035, 0.95, M("#9AA0A6", 0.42), sx * 0.7, 0.5, sz * 0.38, 8);
  }
  for (const sz of [-1, 1]) {
    const rail = cyl(platform, 0.032, 0.032, 1.44, M("#9AA0A6", 0.42), 0, 0.95, sz * 0.38, 8);
    rail.rotation.z = Math.PI / 2;
  }
  box(platform, 0.55, 0.4, 0.45, MT(stoneTex("light")), -0.3, 0.28, 0, 0.15);
  cyl(platform, 0.20, 0.15, 0.36, M("#2E6EA8", 0.6), 0.42, 0.26, 0.1, 12);
  ups.push((t) => {
    platform.position.y = 3.1 + Math.sin(t * 0.38) * 1.55;
    platform.rotation.z = Math.sin(t * 1.3) * 0.008;
  });
  // Banner with site name between scaffold poles, front left.
  for (const sx of [-1, 1]) cyl(g, 0.05, 0.06, 2.6, M("#9AA0A6", 0.42), -4.4 + sx * 1.9, 1.3, 2.6, 9);
  const bannerTex = wideTextTex("praBannerPrambanan", ["PRAMBANAN"], "#7A2430", "#F5EFE0", "PEMUGARAN");
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 1.39),
    new THREE.MeshStandardMaterial({ map: bannerTex, side: THREE.DoubleSide, roughness: 0.9 }));
  banner.position.set(-4.4, 1.95, 2.6); banner.castShadow = true; g.add(banner);
  const bannerBase = Float32Array.from((banner.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array);
  ups.push((t) => {
    const pos = banner.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const bx = bannerBase[i * 3], by = bannerBase[i * 3 + 1];
      pos.setZ(i, Math.sin(bx * 2.6 - t * 3.4) * 0.06 * (0.5 - by / 1.39));
    }
    pos.needsUpdate = true; banner.geometry.computeVertexNormals();
  });
  for (const sx of [-1, 1]) {
    ups.push(flagOnPole(g, sx * 3.1 + 0.6, 3.9, 3.9, ["#B82A2A", "#F5EFE0"], 1.5, 0.95));
  }
  // Barriers and traffic cones along the front.
  for (let i = 0; i < 4; i++) {
    const bx = -1.8 + i * 1.9;
    box(g, 1.7, 0.5, 0.1, M(i % 2 ? "#F5EFE0" : "#D84E12", 0.7), bx, 0.62, 4.35);
    for (const sx of [-1, 1]) box(g, 0.1, 0.9, 0.34, M("#5A5E64", 0.5), bx + sx * 0.75, 0.45, 4.35);
  }
  for (const [cx, cz] of [[-3.2, 3.4], [4.6, 3.2], [6.2, 1.6], [-6.3, 1.2]] as Array<[number, number]>) {
    cone(g, 0.26, 0.72, M("#E86A1E", 0.65), cx, 0.42, cz, 16);
    cyl(g, 0.185, 0.215, 0.16, M("#F5EFE0", 0.65), cx, 0.46, cz, 16);
    box(g, 0.56, 0.07, 0.56, M("#D84E12", 0.65), cx, 0.08, cz);
  }
  ups.push(puzzleStones(g, 4.2, 2.4, 423));
  ups.push(rainTree(g, -6.9, 0.8, 4.6, 427));
  ups.push(rainTree(g, 7.0, -3.8, 4.8, 429));
  bush(g, -6.4, 3.9, 1.0, 431); bush(g, 6.5, 4.1, 0.95, 433);
  ups.push(fallingLeaves(g, 14, { x: 13, z: 8, top: 5.2 }, 435));
  ups.push(dustMotes(g, 22, { x: 12, y: 4.5, z: 8 }, 437, "#FFE9B0", 0.032));
  return asset(g, 14.5, 8.8, 10, combine(ups));
};

// ---------------------------------------------------------------- PROP
export const makePropCandiSiwa = (): Asset3D => {
  const g = new THREE.Group();
  groundSlab(g, 7.5, 8.5, "paving", 0, 0.4);
  const temple = makeCandiPrambanan({ height: 7.6, seed: 501, ambient: true });
  temple.g.position.set(0, 0.02, -0.5); g.add(temple.g);
  const grass = grassTufts(g, 18, { x: 7, z: 2 }, 503, 0, 3.6);
  return asset(g, 7.6, 8.2, 8.6, combine([temple.update, grass]));
};
export const makePropCandiPerwara = (): Asset3D => {
  const g = new THREE.Group();
  groundSlab(g, 5.6, 6.4, "paving", 0, 0.3);
  const restored = makeCandiPrambanan({ height: 3.6, seed: 511, restored: true, ambient: true });
  restored.g.position.set(-1.15, 0.02, -0.4); g.add(restored.g);
  const ruined = makeCandiPrambanan({ height: 3.6, seed: 513, ruined: 0.58, ambient: true });
  ruined.g.position.set(1.55, 0.02, -0.2); g.add(ruined.g);
  const grass = grassTufts(g, 20, { x: 5.4, z: 2.2 }, 515, 0, 2.7);
  return asset(g, 6.2, 4.4, 6.6, combine([restored.update, ruined.update, grass]));
};
export const makePropArca = (): Asset3D => {
  const g = new THREE.Group();
  groundSlab(g, 5.4, 4.6, "paving", 0, 0.2);
  const whole = arcaMesh(1.05, false, 521);
  whole.position.set(-1.25, 0.02, -0.3); g.add(whole);
  const broken = arcaMesh(1.0, true, 523);
  broken.position.set(1.45, 0.02, -0.1); broken.rotation.y = -0.25; g.add(broken);
  const dust = dustMotes(g, 18, { x: 4.6, y: 3.2, z: 3.6 }, 525, "#FFE9B0", 0.032);
  const leaves = fallingLeaves(g, 9, { x: 4.8, z: 3.4, top: 3.8 }, 527);
  const grass = grassTufts(g, 14, { x: 5.2, z: 1.6 }, 529, 0, 2.0);
  return asset(g, 5.8, 4.2, 4.8, combine([dust, leaves, grass]));
};
export const makePropGerobakBatu = (): Asset3D => {
  const g = new THREE.Group();
  groundSlab(g, 7.6, 4.8, "dirt", 0, 0.1);
  const cart = cartMesh(1.25, 531);
  cart.g.position.set(-0.7, 0.04, 0); g.add(cart.g);
  rubblePile(g, 2.7, 1.2, 0.9, 14, 533, "mid");
  rubblePile(g, -3.1, -1.3, 0.8, 10, 535, "mid");
  const dust = dustColumn(0.8, 537, "#C0AA84", 1.6, -0.8);
  dust.g.position.set(-2.6, 0.1, 0); g.add(dust.g);
  const update = (t: number) => {
    const roll = Math.sin(t * 0.9) * 0.55;
    cart.g.position.x = -0.7 + roll;
    cart.g.position.y = 0.04 + Math.abs(Math.sin(t * 6.2)) * 0.025;
    cart.g.rotation.z = Math.sin(t * 6.2) * 0.011;
    for (const w of cart.wheels) w.rotation.z = -roll / 0.78;
    dust.g.position.x = -2.6 + roll;
    dust.update(t);
  };
  const leaves = fallingLeaves(g, 8, { x: 6.5, z: 3.6, top: 3.4 }, 539);
  return asset(g, 7.8, 3.2, 5.0, combine([update, leaves]));
};
export const makePropPerancah = (): Asset3D => {
  const g = new THREE.Group();
  groundSlab(g, 6.4, 5.6, "dirt", 0, 0.3);
  const work = perwara(3.4, 0.38, 541);
  work.position.set(-0.7, 0.03, -0.6); g.add(work);
  const pulley = scaffolding(g, -0.7, -0.6, 3.1, 4.1, 3.1, "bamboo", 543);
  const metal = scaffolding(g, 2.35, 0.7, 1.9, 2.9, 1.9, "metal", 545);
  rubblePile(g, -2.6, 1.7, 0.85, 12, 547, "mid");
  const puzzle = puzzleStones(g, 1.1, 2.35, 549);
  const dust = dustMotes(g, 18, { x: 5.6, y: 3.6, z: 4.4 }, 551, "#E8DCC0", 0.033);
  const leaves = fallingLeaves(g, 9, { x: 5.8, z: 4.2, top: 4.2 }, 553);
  return asset(g, 6.8, 5.0, 5.8, combine([pulley, metal, puzzle, dust, leaves]));
};
export const makePropBatuPuzzle = (): Asset3D => {
  const g = new THREE.Group();
  groundSlab(g, 6.2, 5.2, "dirt", 0, 0.2);
  groundSlab(g, 5.2, 4.2, "paving", 0, 0.1, 0.03);
  const puzzle = puzzleStones(g, -0.5, -0.3, 561);
  // Half rebuilt wall corner the stones belong to.
  const stone = MT(stoneTex("mid"));
  const stoneTrim = MT(stoneTex("dark"));
  for (let lv = 0; lv < 4; lv++) {
    box(g, 2.3 - lv * 0.28, 0.42, 0.8, lv % 2 ? stoneTrim : stone, 1.9, 0.26 + lv * 0.44, -1.5);
    box(g, 0.8, 0.42, 1.7 - lv * 0.2, lv % 2 ? stone : stoneTrim, 2.75, 0.26 + lv * 0.44, -0.85);
  }
  ratna(g, 1.9, 2.02, -1.5, 0.6, stoneTrim);
  rubblePile(g, -2.5, 1.6, 0.8, 12, 563, "mid");
  const dust = dustMotes(g, 16, { x: 5.4, y: 2.8, z: 4.2 }, 565, "#FFE9B0", 0.032);
  const grass = grassTufts(g, 16, { x: 6, z: 1.8 }, 567, 0, 2.3);
  return asset(g, 6.6, 3.6, 5.4, combine([puzzle, dust, grass]));
};
// Number plate, same style as Trunajaya: wood posts, dark board, gold
// number and sub-label on a wide 1024x384 canvas face.
export const makeNumberPlate = (main: string, sub: string): Asset3D => {
  const g = new THREE.Group();
  for (const sx of [-1, 1]) cyl(g, 0.07, 0.09, 1.7, MT(woodTex(true)), sx * 1.45, 0.85, -0.12, 10);
  const board = new THREE.Group(); board.position.set(0, 2.05, 0); g.add(board);
  box(board, 3.9, 1.55, 0.14, MT(woodTex(true)), 0, 0, -0.08);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(3.72, 1.40),
    MT(wideTextTex("praPlate" + main + sub, [main], "#2E1C0E", "#F5D98A", sub)));
  face.position.z = 0.005; board.add(face);
  for (const sx of [-1, 1]) sph(board, 0.075, M("#C9A227", 0.4), sx * 1.78, 0.62, 0.02);
  // Small ratna finials on the posts, Prambanan touch.
  for (const sx of [-1, 1]) ratna(g, sx * 1.45, 1.70, -0.12, 0.34, MT(stoneTex("dark")));
  const update = (t: number) => {
    board.rotation.z = Math.sin(t * 1.15) * 0.012;
    const pop = 1 + Math.sin(t * 2.3) * 0.008;
    board.scale.set(pop, pop, 1);
  };
  return asset(g, 4.3, 3.2, 1.2, update);
};
