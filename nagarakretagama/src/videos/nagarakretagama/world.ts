// The NAGARAKRETAGAMA world as one three.js scene: the burning palace of
// Cakranegara in Lombok 1894 (candi bentar gate, brick walls, powder
// house, library of lontar racks), the Majapahit capital 1365 (red brick
// wall, candi bentar, ceremony hall, beringin tree), the Balinese copyist
// hut 1740 (low desk, lontar stacks, oil lamp, timeline 1365-1740), the
// Nusantara map (gold shimmer Sumatra to Papua, gold return line 1970),
// and the modern National Library (etalase NB 9). All from code
// (boxGeometry, cylinders, cones, planes, canvas-painted textures). NO GLB
// props anywhere. update(id, f, camera) poses everything for shot `id` at
// frame f (pure function of id + f).
// 19-shot board (story.ts, split S11 2026-12-11). The people are staged by cast.ts (stage()),
// never built here. Deterministic seeded layout (seed 20261211 from
// story.ts). The fires flicker, the smoke rises, the embers drift, the
// palm leaves sway, the banners wave, the clouds drift, the sea rolls on
// the map. Fixed landmarks (story.ts): every environment is its own group
// at the origin, gated visible per shot in update(). The sky and clouds
// are the shared backdrop of every outdoor shot, so no shot is ever a flat
// empty frame.
//
// Environment assets live in assets.ts (volumetric cloud, sun halo,
// birds, distant islands, grass tufts, nutmeg tree, village house, sacks).
// This file only places them per shot. Nagarakretagama adds local builders
// below (makeCandiBentar, makePalmTree, makeRakLontar, makeLontar,
// makeGudangMesiu, makeFire, makeSmoke, makeEtalase, makeHand).
import * as THREE from "three";
import { V, lam } from "./build";
import { ctex, brick, cobbleHD, grassHD, planks, roof, rep, CLOUD_DAY, CLOUD_GOLD } from "./paint";
import { LIGHTS, LOOK, LightPreset, Phase } from "./lights";
import { beatPulse } from "./beats";
import { TONE, CHAR } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { Dust } from "./dust";
import { FPS, SHOTS, camAt, focusAt, explosionPhase, goldPhase, returnPhase, smooth } from "./story";
import {
  makeCloud3D,
  makeSunHalo,
  makeBirds,
  makeDistantIsland,
  makeGrassTuft,
  makeNutmegTree,
  makeVillageHouse,
  makeSack,
  type Asset,
} from "./assets";

/** a Lambert box mesh, ready to place. */
const box = (w: number, h: number, d: number, mat: THREE.Material) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
};
/** a flat plane mesh (for walls, floors, canvas textures), double-sided. */
const plane = (w: number, h: number, mat: THREE.Material) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.receiveShadow = true;
  return m;
};
const cyl = (rt: number, rb: number, h: number, mat: THREE.Material, seg = 10) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
};

// ---------------- canvas textures (all drawn from code, no images) ----------------
// Panji banner: dark red cloth with a gold sun (the Majapahit / Lombok
// court banner, drawn from code, no real historical flag is claimed).
const bannerTex = () => ctex("nagaBanner", 256, 320, (g) => {
  g.fillStyle = "#7A2A2A"; g.fillRect(0, 0, 256, 320);
  g.fillStyle = "#C9A227"; g.beginPath(); g.arc(128, 120, 52, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#C9A227"; g.lineWidth = 8;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.beginPath(); g.moveTo(128 + Math.cos(a) * 62, 120 + Math.sin(a) * 62);
    g.lineTo(128 + Math.cos(a) * 84, 120 + Math.sin(a) * 84); g.stroke();
  }
});
// Soft disc texture for smoke puffs, fire glow, foam and dust.
const softDiscTex = () => ctex("nagaSoftDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
// Generic big text plate: dark textured background, one line of text.
// Font auto-fits to the canvas width (measureText, shrink until it fits
// with 20 px margin each side); VOC batch 1 lesson: text like
// "MENJAJAH?" (9 letters) overflowed a 512 px canvas and was cut at the
// texture edge, not just the frustum.
const textPlate = (key: string, text: string, fg: string, bg: string, size = 150) => ctex(key, 512, 256, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 512, 256);
  g.fillStyle = "rgba(255,255,255,0.06)";
  for (let i = 0; i < 40; i++) { g.fillRect((i * 97) % 512, (i * 61) % 256, 30, 18); }
  g.fillStyle = fg; g.textAlign = "center";
  let fs = size;
  g.font = `800 ${fs}px Poppins, sans-serif`;
  while (fs > 40 && g.measureText(text).width > 472) { fs -= 4; g.font = `800 ${fs}px Poppins, sans-serif`; }
  g.fillText(text, 256, 165);
});
// The ibu kota vision (S02): a painted silhouette of the Majapahit
// capital (red brick wall, candi bentar, palace roof, gold banners) on a
// warm translucent ground, seen shimmering above the lontar. Canvas
// 512x320, drawn from code.
const visionTex = () => ctex("nagaVision", 512, 320, (g) => {
  // Batch 6 redraw: the old vision read as a house icon + two green
  // circles (batch 5 S02, 68). Layered capital instead: dawn sky, sun,
  // distant tiered roofs, candi bentar stepped pillars in the middle,
  // brick wall with gate gap, clustered beringin crowns, banners,
  // birds, courtyard ground with a path.
  g.clearRect(0, 0, 512, 320);
  const sky = g.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, "#F2DCA8"); sky.addColorStop(0.6, "#E4BC7E"); sky.addColorStop(1, "#C89858");
  g.fillStyle = sky; g.fillRect(0, 0, 512, 320);
  g.fillStyle = "rgba(255,236,180,0.9)";
  g.beginPath(); g.arc(256, 74, 34, 0, Math.PI * 2); g.fill();
  g.fillStyle = "rgba(255,248,220,0.55)";
  g.beginPath(); g.arc(256, 74, 52, 0, Math.PI * 2); g.fill();
  // Birds.
  g.strokeStyle = "#5A4028"; g.lineWidth = 3; g.lineCap = "round";
  for (const [bx, by, bs] of [[92, 52, 12], [140, 78, 9], [392, 46, 11], [428, 74, 8]] as const) {
    g.beginPath(); g.moveTo(bx - bs, by); g.quadraticCurveTo(bx - bs / 2, by - bs * 0.7, bx, by);
    g.quadraticCurveTo(bx + bs / 2, by - bs * 0.7, bx + bs, by); g.stroke();
  }
  // Distant tiered roofs (three meru silhouettes).
  const meru = (cx: number, base: number, w: number, tiers: number, col: string) => {
    g.fillStyle = col;
    for (let t = 0; t < tiers; t++) {
      const tw = w * (1 - t * 0.22), ty = base - t * 26;
      g.beginPath(); g.moveTo(cx - tw / 2, ty); g.lineTo(cx, ty - 30); g.lineTo(cx + tw / 2, ty); g.closePath(); g.fill();
      g.fillRect(cx - tw * 0.32, ty, tw * 0.64, 10);
    }
    g.fillStyle = "#C9A227"; g.fillRect(cx - 3, base - tiers * 26 - 34, 6, 18);
  };
  meru(128, 196, 150, 3, "#6A4A30");
  meru(392, 190, 132, 3, "#5A3E28");
  meru(256, 178, 190, 4, "#4A3220");
  // Brick wall across the bottom with a gate gap in the middle.
  g.fillStyle = "#8A3A22"; g.fillRect(0, 224, 206, 96); g.fillRect(306, 224, 206, 96);
  g.fillStyle = "#6A2A1A";
  for (let y = 232; y < 320; y += 16) for (let x = (y % 32 ? 0 : 20); x < 512; x += 40) {
    if (x > 190 && x < 306) continue;
    g.fillRect(x, y, 36, 4);
  }
  g.fillStyle = "#A04A28"; g.fillRect(0, 218, 512, 10);
  // Candi bentar: two stepped pillars flanking the gap.
  for (const px of [206, 264]) {
    g.fillStyle = "#7A3220";
    g.fillRect(px, 150, 42, 170);
    g.fillRect(px - 8, 132, 58, 20); g.fillRect(px - 2, 112, 46, 20);
    g.fillRect(px + 4, 94, 34, 18); g.fillRect(px + 10, 78, 22, 16);
    g.fillStyle = "#5E2616";
    for (let y = 160; y < 316; y += 22) g.fillRect(px + 4, y, 34, 4);
  }
  // Courtyard path through the gate.
  g.fillStyle = "#D8BE8E";
  g.beginPath(); g.moveTo(232, 320); g.lineTo(248, 232); g.lineTo(264, 232); g.lineTo(282, 320); g.closePath(); g.fill();
  // Beringin crowns: clustered circles, not one flat disc.
  const crown = (cx: number, cy: number, r: number) => {
    g.fillStyle = "#4A5E30"; g.fillRect(cx - 5, cy + r * 0.4, 10, 320 - cy);
    const blobs: [number, number, number, string][] = [
      [0, 0, r, "#5A6A3A"], [-r * 0.7, r * 0.25, r * 0.62, "#4E6034"], [r * 0.7, r * 0.2, r * 0.66, "#66763E"],
      [-r * 0.3, -r * 0.45, r * 0.58, "#66763E"], [r * 0.35, -r * 0.4, r * 0.55, "#5A6A3A"],
    ];
    for (const [dx, dy, br, col] of blobs) { g.fillStyle = col; g.beginPath(); g.arc(cx + dx, cy + dy, br, 0, Math.PI * 2); g.fill(); }
  };
  crown(72, 188, 40); crown(444, 182, 36);
  // Gold banners on poles.
  for (const px of [150, 356]) {
    g.fillStyle = "#C9A227"; g.fillRect(px, 108, 7, 128);
    g.fillStyle = "#7A2A2A";
    g.beginPath(); g.moveTo(px + 7, 114); g.lineTo(px + 44, 128); g.lineTo(px + 7, 142); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(px + 7, 148); g.lineTo(px + 36, 160); g.lineTo(px + 7, 172); g.closePath(); g.fill();
  }
});
const SUN_SPOT: Record<number, { x: number; y: number; s: number; c: string; o: number }> = {
  1: { x: 0.6, y: 0.55, s: 70, c: "#FF8030", o: 1 },
  2: { x: -0.4, y: 0.7, s: 26, c: "#FFE0A0", o: 1 },
  3: { x: -0.5, y: 0.7, s: 24, c: "#D8D8D8", o: 0.5 },
  4: { x: 0.55, y: 0.55, s: 90, c: "#FF8030", o: 1 },
  5: { x: 0.5, y: 0.6, s: 80, c: "#FF8030", o: 1 },
  6: { x: -0.4, y: 0.7, s: 30, c: "#FFB060", o: 0.8 },
  7: { x: 0.5, y: 0.65, s: 40, c: "#FFB060", o: 0.8 },
  8: { x: 0.5, y: 0.6, s: 50, c: "#FF8030", o: 1 },
  9: { x: 0.5, y: 0.7, s: 30, c: "#FFC870", o: 0.8 },
  10: { x: -0.45, y: 0.7, s: 26, c: "#FFE0A0", o: 1 },
  11: { x: -0.4, y: 0.7, s: 22, c: "#D8D8D8", o: 0.6 },
  12: { x: -0.4, y: 0.7, s: 22, c: "#D8D8D8", o: 0.6 },
  13: { x: 0.5, y: 0.6, s: 80, c: "#FF8030", o: 1 },
  14: { x: 0.55, y: 0.6, s: 80, c: "#FF8030", o: 1 },
  15: { x: -0.45, y: 0.7, s: 26, c: "#FFE0A0", o: 1 },
  16: { x: -0.4, y: 0.7, s: 26, c: "#FFE0A0", o: 1 },
  17: { x: -0.5, y: 0.7, s: 30, c: "#FFD890", o: 1 },
  18: { x: -0.45, y: 0.7, s: 26, c: "#FFE0A0", o: 1 },
  19: { x: -0.4, y: 0.7, s: 26, c: "#FFE0A0", o: 1 },
};

// ---------------- builders ----------------
// Candi bentar (split gate): two stepped brick pillars, no lintel between
// them (that is what makes it a bentar, not a paduraksa).
const makeCandiBentar = (stone: THREE.Material, stoneDark: THREE.Material) => {
  const g = new THREE.Group();
  for (const side of [-1, 1]) {
    const p = new THREE.Group();
    const base = box(0.7, 0.5, 0.7, stoneDark); base.position.y = 0.25; p.add(base);
    const mid = box(0.55, 1.2, 0.55, stone); mid.position.y = 1.1; p.add(mid);
    const step1 = box(0.65, 0.25, 0.65, stoneDark); step1.position.y = 1.82; p.add(step1);
    const step2 = box(0.5, 0.25, 0.5, stone); step2.position.y = 2.07; p.add(step2);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.45, 4), stoneDark);
    cap.position.y = 2.42; cap.rotation.y = Math.PI / 4; cap.castShadow = true; p.add(cap);
    p.position.x = side * 1.1;
    g.add(p);
  }
  return g;
};
// Coconut palm from code: leaning trunk + 7 drooping fronds (planes).
const makePalmTree = (h = 3.4, seed = 1): Asset => {
  const g = new THREE.Group();
  const trunk = cyl(0.07, 0.13, h * 0.7, lam("nagaPalmTrunk", () => ({ color: "#5A3A22" })), 8);
  trunk.position.y = h * 0.35; trunk.rotation.z = 0.06 * (seed % 2 ? 1 : -1); g.add(trunk);
  const frondMat = lam("nagaPalmFrond", () => ({ color: "#3A6A2A", side: THREE.DoubleSide }));
  const fronds: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const fr = plane(0.5, 1.6, frondMat);
    const a = (i / 7) * Math.PI * 2;
    fr.position.set(Math.cos(a) * 0.5, h * 0.7, Math.sin(a) * 0.5);
    fr.rotation.set(Math.PI / 2.6, a, 0, "YXZ");
    fr.userData.baseRot = fr.rotation.x; fr.userData.ph = i * 1.1;
    g.add(fr); fronds.push(fr);
  }
  return { g, update: (t) => { fronds.forEach((fr) => { fr.rotation.x = (fr.userData.baseRot as number) + Math.sin(t * 1.1 + (fr.userData.ph as number)) * 0.05; }); } };
};
// Library rack: dark wood frame, 3 shelves, rows of lontar leaves.
const makeRakLontar = (burned = 0): THREE.Group => {
  const g = new THREE.Group();
  const wood = lam("nagaRakWood", () => ({ color: "#4A2A1A" }));
  const woodDark = lam("nagaRakWoodDark", () => ({ color: "#2A1A10" }));
  for (const side of [-1, 1]) {
    const post = box(0.08, 1.8, 0.4, burned > 0 ? woodDark : wood);
    post.position.set(side * 0.6, 0.9, 0); g.add(post);
  }
  for (let s = 0; s < 3; s++) {
    const shelf = box(1.28, 0.06, 0.4, burned > 0 ? woodDark : wood);
    shelf.position.y = 0.35 + s * 0.55; g.add(shelf);
    const rows = burned === 2 && s === 2 ? 2 : 6;
    for (let i = 0; i < rows; i++) {
      // Round 2: leaves darkened #A88848 -> #6A5230 (batch 2 the pale
      // leaves under the strong sun read as glowing yellow windows).
      const leaf = box(0.16, 0.3, 0.03, lam("nagaRakLeaf", () => ({ color: "#6A5230" })));
      leaf.position.set(-0.5 + i * 0.2, 0.52 + s * 0.55, 0.05);
      leaf.rotation.z = (i % 3 - 1) * 0.04;
      g.add(leaf);
    }
  }
  return g;
};
// Powder house: small stone hut with a heavy roof (S03 whole, S04 blast, S05 ruin).
const makeGudangMesiu = (): { g: THREE.Group; roof: THREE.Mesh; walls: THREE.Mesh[] } => {
  const g = new THREE.Group();
  const stone = lam("nagaGudangStone", () => ({ map: brick() }));
  const walls: THREE.Mesh[] = [];
  const w1 = box(1.2, 1.0, 0.08, stone); w1.position.set(0, 0.5, 0.56); g.add(w1); walls.push(w1);
  const w2 = box(1.2, 1.0, 0.08, stone); w2.position.set(0, 0.5, -0.56); g.add(w2); walls.push(w2);
  const w3 = box(0.08, 1.0, 1.2, stone); w3.position.set(-0.56, 0.5, 0); g.add(w3); walls.push(w3);
  const w4 = box(0.08, 1.0, 1.2, stone); w4.position.set(0.56, 0.5, 0); g.add(w4); walls.push(w4);
  const roofM = new THREE.Mesh(new THREE.ConeGeometry(1.0, 0.6, 4), lam("nagaGudangRoof", () => ({ map: roof("#3A2A1A") })));
  roofM.position.y = 1.3; roofM.rotation.y = Math.PI / 4; roofM.castShadow = true; g.add(roofM);
  return { g, roof: roofM, walls };
};
// One smoke column: 3 soft discs stacked, rising and fading in a loop.
const makeSmoke = (dark = false, scale = 1): { g: THREE.Group; puffs: THREE.Mesh[] } => {
  const g = new THREE.Group();
  const puffs: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const m = plane(1.2 * scale, 1.2 * scale, new THREE.MeshBasicMaterial({ map: softDiscTex(), color: dark ? "#3A3A3A" : "#C8C8C8", transparent: true, opacity: 0.4, depthWrite: false }));
    m.layers.set(NOINK); m.userData.off = i / 3;
    g.add(m); puffs.push(m);
  }
  return { g, puffs };
};
// RESTAGING batch 5 (wowo 2026-12-11, ganti pendekatan shot terparah):
// the old makeLontar box stack read as a solid gold bar in every close-up
// (S01/S02/S09/S11/S17, three fix rounds). makeLontar2 is a different
// concept: NINE separate thin palm leaves with air gaps and jitter, the
// top leaf carrying a canvas-painted script texture (rows of dark wavy
// aksara strokes + centre string holes), two darker wooden cover boards,
// and the real lontar string running vertically through two holes with a
// knot on top. Strata + script + string are what make it read as a leaf
// manuscript, not a bar.
const lontarScriptTex = () => ctex("nagaLontarScript", 512, 160, (g) => {
  g.fillStyle = "#D8B878"; g.fillRect(0, 0, 512, 160);
  g.strokeStyle = "rgba(122,90,42,0.5)"; g.lineWidth = 2;
  for (let y = 14; y < 160; y += 18) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.strokeStyle = "#3A2410"; g.lineWidth = 3; g.lineCap = "round";
  for (let row = 0; row < 4; row++) {
    const y = 34 + row * 34;
    for (let x = 26; x < 480; x += 26) {
      if ((x + row * 37) % 130 < 26) continue; // word gaps
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + 6, y - 9, x + 12, y);
      g.quadraticCurveTo(x + 17, y + 7, x + 22, y - 2);
      g.stroke();
      if ((x * 7 + row) % 3 === 0) { g.beginPath(); g.moveTo(x + 10, y - 10); g.lineTo(x + 12, y + 4); g.stroke(); }
    }
  }
  for (const hx of [128, 384]) {
    g.fillStyle = "#2A1A10"; g.beginPath(); g.arc(hx, 80, 9, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#7A5A2A"; g.lineWidth = 3; g.beginPath(); g.arc(hx, 80, 13, 0, Math.PI * 2); g.stroke();
  }
  const vig = g.createLinearGradient(0, 0, 512, 0);
  vig.addColorStop(0, "rgba(90,58,26,0.25)"); vig.addColorStop(0.15, "rgba(90,58,26,0)");
  vig.addColorStop(0.85, "rgba(90,58,26,0)"); vig.addColorStop(1, "rgba(90,58,26,0.35)");
  g.fillStyle = vig; g.fillRect(0, 0, 512, 160);
});
const makeLontar2 = (charred = false, scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const tones = ["#D8B878", "#C8A868", "#BE9A58"];
  const leafMats = tones.map((c, i) => lam(`nagaLontar2Leaf${i}`, () => ({ color: c })));
  const scriptMat = lam("nagaLontar2Script", () => ({ map: lontarScriptTex() }));
  const coverMat = lam("nagaLontar2Cover", () => ({ color: "#7A4A22" }));
  const charMat = lam("nagaLontar2Char", () => ({ color: "#241612" }));
  const N = 9, pitch = 0.021 * scale, thick = 0.012 * scale;
  const coverB = box(0.62 * scale, 0.02 * scale, 0.2 * scale, coverMat);
  coverB.position.y = 0.01 * scale; g.add(coverB);
  for (let i = 0; i < N; i++) {
    const top = i === N - 1;
    const leaf = box(0.56 * scale, thick, 0.17 * scale, top ? scriptMat : leafMats[i % 3]);
    leaf.position.set(((i * 37) % 5 - 2) * 0.006 * scale, 0.02 * scale + pitch * (i + 0.5), ((i * 53) % 5 - 2) * 0.005 * scale);
    leaf.rotation.y = ((i * 29) % 5 - 2) * 0.012 + (i >= N - 3 ? (i - (N - 3)) * 0.05 : 0);
    g.add(leaf);
    if (charred) {
      const tip = box(0.05 * scale, thick, 0.17 * scale, charMat);
      tip.position.set(0.285 * scale, leaf.position.y, leaf.position.z);
      tip.rotation.y = leaf.rotation.y; g.add(tip);
    }
  }
  const topY = 0.02 * scale + pitch * N;
  const coverT = box(0.62 * scale, 0.02 * scale, 0.2 * scale, coverMat);
  coverT.position.y = topY + 0.01 * scale; coverT.rotation.y = 0.04; g.add(coverT);
  // The lontar string: vertical through both holes, knot + tassel on top.
  const stringMat = lam("nagaLontar2String", () => ({ color: "#8A2A1A" }));
  for (const hx of [-0.14, 0.14]) {
    const str = cyl(0.008 * scale, 0.008 * scale, topY + 0.05 * scale, stringMat, 6);
    str.position.set(hx * scale, (topY + 0.02 * scale) / 2, 0); g.add(str);
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.02 * scale, 8, 6), stringMat);
    knot.position.set(hx * scale, topY + 0.035 * scale, 0); knot.castShadow = true; g.add(knot);
  }
  const tassel = cyl(0.006 * scale, 0.012 * scale, 0.09 * scale, stringMat, 6);
  tassel.position.set(0.17 * scale, topY - 0.01 * scale, 0.05 * scale); tassel.rotation.z = 0.5; g.add(tassel);
  return g;
};
// RESTAGING batch 5: makeFire2 replaces the cone cluster (read as a flat
// traffic cone in S01/S03/S04/S05/S06). Seven teardrop flame tongues
// (lathe profile, flattened in z), layered red -> orange -> gold -> pale
// core, varied heights and outward tilts, plus rising ember flecks and
// the soft glow disc. Same { g, cones } interface: update() flicker-scales
// each tongue in place.
const makeFire2 = (s = 1): { g: THREE.Group; cones: THREE.Mesh[] } => {
  const g = new THREE.Group();
  const cols = ["#C8321A", "#E85A18", "#F09028", "#FFC840", "#FFF0B0"];
  const profile = [[0.001, 0], [0.22, 0.06], [0.25, 0.3], [0.17, 0.6], [0.07, 0.86], [0.001, 1.0]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  const tongueGeo = new THREE.LatheGeometry(profile, 10);
  const cones: THREE.Mesh[] = [];
  const tongues: [number, number, number, number][] = [
    // dx, dz, height, colour index
    [0, 0, 1.2, 1], [-0.26, 0.05, 0.88, 0], [0.26, 0.03, 0.95, 0],
    [-0.11, -0.08, 0.78, 2], [0.12, -0.06, 0.82, 2], [0, 0.06, 0.68, 3], [0.02, 0.1, 0.45, 4],
  ];
  tongues.forEach(([dx, dz, h, ci], i) => {
    const m = new THREE.Mesh(tongueGeo, new THREE.MeshBasicMaterial({ color: cols[ci] }));
    m.scale.set(s * 1.15, h * s, 0.55 * s);
    m.position.set(dx * s, 0, dz * s);
    m.rotation.z = -dx * 0.55; m.rotation.x = dz * 0.4;
    m.layers.set(NOINK); m.userData.base = 1; m.userData.ph = i * 1.7;
    m.userData.sy = h * s; m.userData.sxz = s * 1.15;
    g.add(m); cones.push(m);
  });
  for (let i = 0; i < 6; i++) {
    const e = plane(0.045 * s, 0.045 * s, new THREE.MeshBasicMaterial({ color: "#FFC840", transparent: true, opacity: 0.9 }));
    e.position.set(((i * 41) % 7 - 3) * 0.09 * s, (0.55 + (i % 3) * 0.3) * s, 0.08 * s);
    e.layers.set(NOINK); g.add(e);
  }
  const glow = plane(2.0 * s, 2.0 * s, new THREE.MeshBasicMaterial({ map: softDiscTex(), color: "#F09028", transparent: true, opacity: 0.38, depthWrite: false }));
  glow.position.set(0, 0.55 * s, -0.14 * s); glow.layers.set(NOINK); g.add(glow);
  const coals = new THREE.Mesh(new THREE.SphereGeometry(0.34 * s, 10, 8),
    new THREE.MeshBasicMaterial({ color: "#5A1E0E" }));
  coals.scale.set(1, 0.32, 0.7); coals.position.y = 0.03 * s; coals.layers.set(NOINK); g.add(coals);
  return { g, cones };
};
// Glass etalase (S18): wooden base, velvet cloth, glass box, lontar NB 9,
// small NB 9 label plate under the lontar.
const makeEtalase = (): { g: THREE.Group; glass: THREE.Mesh[]; spot: THREE.Mesh } => {
  const g = new THREE.Group();
  const wood = lam("nagaEtalaseWood", () => ({ color: "#6A4A2A" }));
  const base = box(1.6, 0.25, 1.0, wood); base.position.y = 0.75; g.add(base);
  const plinth = box(1.7, 0.9, 1.1, lam("nagaEtalasePlinth", () => ({ color: "#4A3426" })));
  plinth.position.y = 0.45; g.add(plinth);
  const velvet = box(1.4, 0.06, 0.85, lam("nagaVelvet", () => ({ color: "#2A1A2A" })));
  velvet.position.y = 0.9; g.add(velvet);
  const lontar = makeLontar2(true, 1.6); lontar.position.y = 0.93; lontar.rotation.y = 0.1; g.add(lontar);
  const label = plane(0.5, 0.25, lam("nagaNB9Label", () => ({ map: textPlate("nagaNB9", "NB 9", "#2A1A10", "#E8D8A8", 110) })));
  label.position.set(0, 0.5, 0.56); label.rotation.x = 0; g.add(label);
  const glassMat = new THREE.MeshBasicMaterial({ color: "#BFE0F0", transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide });
  const glass: THREE.Mesh[] = [];
  const top = plane(1.5, 0.9, glassMat); top.position.y = 1.5; top.layers.set(NOINK); g.add(top); glass.push(top);
  for (const side of [-1, 1]) {
    const s = plane(0.9, 0.6, glassMat);
    s.position.set(side * 0.75, 1.2, 0); s.rotation.y = Math.PI / 2; s.layers.set(NOINK); g.add(s); glass.push(s);
  }
  const front = plane(1.5, 0.6, glassMat); front.position.set(0, 1.2, 0.45); front.layers.set(NOINK); g.add(front); glass.push(front);
  // Gold frame rails around the glass box, so the case reads as glass, not a solid box.
  const railMat = lam("nagaEtalaseGold", () => ({ color: "#8A6A3A" }));
  for (const [rx, rz] of [[-0.75, -0.45], [0.75, -0.45], [-0.75, 0.45], [0.75, 0.45]] as const) {
    const post = box(0.05, 0.6, 0.05, railMat); post.position.set(rx, 1.2, rz); g.add(post);
  }
  const topRail = box(1.55, 0.05, 0.95, railMat); topRail.position.y = 1.52; g.add(topRail);
  const botRail = box(1.55, 0.05, 0.95, railMat); botRail.position.y = 0.92; g.add(botRail);
  const spot = plane(0.9, 0.9, new THREE.MeshBasicMaterial({ map: softDiscTex(), color: "#FFE8B0", transparent: true, opacity: 0.35, depthWrite: false }));
  spot.position.y = 1.15; spot.rotation.x = -Math.PI / 2; spot.layers.set(NOINK); g.add(spot);
  return { g, glass, spot };
};

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private rim: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.MeshBasicMaterial;
  private skyTex: Record<Phase, THREE.Texture>;
  private fog = new THREE.Fog("#c8b8a8", 35, 450);
  private sunHalo: ReturnType<typeof makeSunHalo>;
  private sunCache = new Map<number, THREE.Vector3>();
  private discCache = new Map<number, THREE.Vector3>();
  private puri: THREE.Group; private perpus: THREE.Group; private ibukota: THREE.Group;
  private pondok: THREE.Group; private peta: THREE.Group; private perpusnas: THREE.Group;
  private props: THREE.Group;
  private skyLife: THREE.Group;
  private flags: THREE.Mesh[] = [];
  private assetUpdates: ((t: number) => void)[] = [];
  private cloudGroups: { g: THREE.Group; baseY: number }[] = [];
  private dust = new Dust();
  private fires: { g: THREE.Group; cones: THREE.Mesh[]; base: number; shots: number[] }[] = [];
  private smokes: { g: THREE.Group; puffs: THREE.Mesh[]; shots: number[] }[] = [];
  private embers: THREE.Mesh[] = [];
  private explosionBall!: THREE.Mesh; private explosionCore!: THREE.Mesh;
  private debris: { m: THREE.Mesh; dir: THREE.Vector3 }[] = [];
  private gudang!: { g: THREE.Group; roof: THREE.Mesh; walls: THREE.Mesh[] };
  private handLontar!: THREE.Group; private tableGroup!: THREE.Group; private vision!: THREE.Mesh;
  private liftLontar09!: THREE.Group; private liftLontar17!: THREE.Group;
  private liftLontar11!: THREE.Group; private plate11a!: THREE.Mesh; private plate11b!: THREE.Mesh;
  private routeTube!: THREE.Mesh; private routeCurve!: THREE.CatmullRomCurve3;
  private returnCurve!: THREE.CatmullRomCurve3;
  private scorch17!: THREE.Group; private gamelan!: THREE.Group;
  private year1365!: THREE.Mesh; private year1740!: THREE.Mesh; private year1970!: THREE.Mesh;
  private timelineArrow!: THREE.Mesh; private timeline!: THREE.Mesh;
  private deskGroup!: THREE.Group;
  private mapMesh!: THREE.Mesh; private goldShimmer!: THREE.Mesh; private returnLine!: THREE.Mesh; private returnArrow!: THREE.Mesh;
  private etalaseSpot!: THREE.Mesh;
  private fallLeaves: THREE.Mesh[] = [];
  private lampFlames: THREE.Mesh[] = [];
  private m4 = new THREE.Matrix4(); private frustum = new THREE.Frustum();
  private sph = new THREE.Sphere(); private v = new THREE.Vector3();

  constructor() {
    const R = this.root;
    // ---- lights ----
    this.hemi = new THREE.HemisphereLight("#b8c0d0", "#5a5044", 1.0); R.add(this.hemi);
    this.sun = new THREE.DirectionalLight("#ffe0a8", 3.0);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    R.add(this.sun); R.add(this.sun.target);
    this.fill = new THREE.DirectionalLight("#5a6a9a", 0.5); R.add(this.fill); R.add(this.fill.target);
    this.rim = new THREE.DirectionalLight("#fff0d8", 0.7); R.add(this.rim); R.add(this.rim.target);
    // ---- sky dome (gradient per phase) + sun halo (core + 2 glow halos) ----
    this.skyTex = {
      dawn: ctex("nagaSky_dawn", 64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#5a6a98"); gr.addColorStop(0.55, "#7a90b8"); gr.addColorStop(0.8, "#e8b890"); gr.addColorStop(1, "#e8b890"); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); }),
      day: ctex("nagaSky_day", 64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#3a5480"); gr.addColorStop(0.55, "#5a7ab0"); gr.addColorStop(0.8, "#a8c0d8"); gr.addColorStop(1, "#e8d8b8"); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); }),
      dusk: ctex("nagaSky_dusk", 64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#3a3458"); gr.addColorStop(0.55, "#5a4a78"); gr.addColorStop(0.8, "#d87858"); gr.addColorStop(1, "#f09048"); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); }),
      grey: ctex("nagaSky_grey", 64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#454e60"); gr.addColorStop(0.55, "#5f6a7e"); gr.addColorStop(0.8, "#8a94a4"); gr.addColorStop(1, "#9aa4b4"); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); }),
    };
    this.skyMat = new THREE.MeshBasicMaterial({ map: this.skyTex.day, side: THREE.BackSide, fog: false });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(380, 16, 12), this.skyMat);
    this.sky.layers.set(NOINK); R.add(this.sky);
    this.sunHalo = makeSunHalo();
    R.add(this.sunHalo.g);
    // ---- clouds (six volumetric 3D clouds, drifting +x) ----
    const skyClouds: [number, number, number, number, boolean][] = [
      [-30, 15, -34, 1.4, false], [-17, 13, -30, 1.0, false], [-4, 16, -36, 1.5, false],
      [9, 14, -32, 1.1, true], [22, 17, -38, 1.3, false], [33, 13, -30, 0.9, false],
    ];
    skyClouds.forEach(([x, y, z, s, gold], i) => {
      const c = makeCloud3D(101 + i * 7, gold ? CLOUD_GOLD : CLOUD_DAY, s);
      c.g.position.set(x, y, z); R.add(c.g); this.assetUpdates.push(c.update);
      this.cloudGroups.push({ g: c.g, baseY: y });
    });
    // ---- sky life: volumetric 3D clouds + distant islands + birds ----
    this.skyLife = new THREE.Group(); R.add(this.skyLife);
    const cloudA = makeCloud3D(21); cloudA.g.position.set(-10, 13, -28); this.skyLife.add(cloudA.g); this.assetUpdates.push(cloudA.update);
    const cloudB = makeCloud3D(33, CLOUD_GOLD, 1.15); cloudB.g.position.set(12, 14, -32); this.skyLife.add(cloudB.g); this.assetUpdates.push(cloudB.update);
    const cloudC = makeCloud3D(47, CLOUD_GOLD, 0.9); cloudC.g.position.set(2, 12, -26); this.skyLife.add(cloudC.g); this.assetUpdates.push(cloudC.update);
    this.cloudGroups.push({ g: cloudA.g, baseY: 13 }, { g: cloudB.g, baseY: 14 }, { g: cloudC.g, baseY: 12 });
    const isl1 = makeDistantIsland(7, 1.1); isl1.g.position.set(-13, 0, -36); this.skyLife.add(isl1.g);
    const isl2 = makeDistantIsland(5, 0.8); isl2.g.position.set(15, 0, -40); this.skyLife.add(isl2.g);
    const birds = makeBirds(5); birds.g.position.set(0, 9, -18); this.skyLife.add(birds.g); this.assetUpdates.push(birds.update);
    // ---- environment groups ----
    this.puri = new THREE.Group(); this.perpus = new THREE.Group(); this.ibukota = new THREE.Group();
    this.pondok = new THREE.Group(); this.peta = new THREE.Group(); this.perpusnas = new THREE.Group();
    this.props = new THREE.Group();
    R.add(this.puri, this.perpus, this.ibukota, this.pondok, this.peta, this.perpusnas, this.props);
    this.buildPuri(); this.buildPerpus(); this.buildIbukota(); this.buildPondok(); this.buildPeta(); this.buildPerpusnas(); this.buildProps();
  }

  // ---------------- environment builders ----------------
  private addFire(x: number, y: number, z: number, s: number, shots: number[], parent: THREE.Group) {
    // Batch 6: every fire is makeFire2 now, including the passing
    // S03/S07/S08, so adjacent shots do not swap cone for tongues.
    const f = makeFire2(s);
    f.g.position.set(x, y, z); parent.add(f.g);
    this.fires.push({ g: f.g, cones: f.cones, base: s, shots });
  }
  private addFire2(x: number, y: number, z: number, s: number, shots: number[], parent: THREE.Group) {
    const f = makeFire2(s);
    f.g.position.set(x, y, z); parent.add(f.g);
    this.fires.push({ g: f.g, cones: f.cones, base: s, shots });
  }
  private addSmoke(x: number, y: number, z: number, shots: number[], parent: THREE.Group, dark = false, scale = 1) {
    const s = makeSmoke(dark, scale);
    s.g.position.set(x, y, z); parent.add(s.g);
    this.smokes.push({ g: s.g, puffs: s.puffs, shots });
  }
  private addBanner(x: number, y: number, z: number, parent: THREE.Group) {
    const pole = cyl(0.03, 0.04, 2.6, lam("nagaPole", () => ({ color: "#4A3426" })), 6);
    pole.position.set(x, y + 1.3, z); parent.add(pole);
    const b = plane(0.7, 1.0, lam("nagaBannerMat", () => ({ map: bannerTex(), side: THREE.DoubleSide })));
    b.position.set(x + 0.35, y + 2.0, z); parent.add(b); this.flags.push(b);
  }

  private buildPuri() {
    const g = this.puri;
    // Courtyard: cobble stone.
    const groundTex = cobbleHD(); rep(groundTex, 4, 3);
    const ground = plane(16, 12, lam("nagaPuriGround", () => ({ map: groundTex, color: "#A89880" })));
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -1); g.add(ground);
    // Back wall (brick) with a gap for the gate.
    const brickMat = lam("nagaPuriBrick", () => ({ map: brick() }));
    for (const side of [-1, 1]) {
      const wall = box(3.2, 2.4, 0.4, brickMat);
      wall.position.set(side * 2.9, 1.2, -4); g.add(wall);
    }
    for (const side of [-1, 1]) {
      const sideWall = box(0.4, 2.2, 8, brickMat);
      sideWall.position.set(side * 4.2, 1.1, -1); g.add(sideWall);
    }
    // Candi bentar gate at the back wall.
    const gate = makeCandiBentar(
      lam("nagaGateStone", () => ({ color: "#8A7A64" })),
      lam("nagaGateStoneDark", () => ({ color: "#5A4A38" })),
    );
    gate.position.set(0, 0, -3.6); g.add(gate);
    // Main palace building behind the gate: brick hall + ijuk roof.
    const hall = box(3.4, 1.8, 1.6, brickMat); hall.position.set(0, 0.9, -5.6); g.add(hall);
    const hallRoof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.2, 4), lam("nagaHallRoof", () => ({ map: roof("#3A2A1A") })));
    hallRoof.position.set(0, 2.4, -5.6); hallRoof.rotation.y = Math.PI / 4; hallRoof.castShadow = true; g.add(hallRoof);
    // Powder house (east side of the courtyard) + powder sacks.
    this.gudang = makeGudangMesiu();
    this.gudang.g.position.set(2.2, 0, -2); g.add(this.gudang.g);
    const sack1 = makeSack(0.25); sack1.g.position.set(1.9, 0, -1.6); g.add(sack1.g);
    const sack2 = makeSack(0.22); sack2.g.position.set(2.9, 0, -1.3); g.add(sack2.g);
    // Palms and grass at the edges.
    const palm1 = makePalmTree(3.4, 1); palm1.g.position.set(-3.4, 0, -2.5); g.add(palm1.g); this.assetUpdates.push(palm1.update);
    const palm2 = makePalmTree(3.0, 2); palm2.g.position.set(3.5, 0, -3.5); g.add(palm2.g); this.assetUpdates.push(palm2.update);
    for (let i = 0; i < 6; i++) {
      const tuft = makeGrassTuft(50 + i, 0.9);
      tuft.g.position.set(-3.8 + (i % 3) * 3.8, 0, -0.5 - Math.floor(i / 3) * 2.5);
      g.add(tuft.g); this.assetUpdates.push(tuft.update);
    }
    // Banners flanking the gate.
    this.addBanner(-2.2, 0, -3.2, g);
    this.addBanner(2.2, 0, -3.2, g);
    // Fires: on the camera axis (portrait half-FOV ~13 deg), not at the
    // courtyard edges. Round 2: the batch 1 positions were all out of
    // frame (S01 (1.2,0,-1.2) ~21 deg off-axis, S03/S05 at x +/-2.2).
    // (S04 uses the explosion ball instead of a flame cone.)
    // RESTAGING batch 5: S01/S02 fires are the new teardrop flames,
    // flanking the lontar table (right foreground, left background).
    // Batch 6: batch 5 fires sat outside the portrait frustum (half
    // width at that depth is only ~0.84), so the hook had no visible
    // fire. Both flames now flank the table inside the frame.
    this.addFire2(0.72, 0, -1.15, 1.35, [1, 2], g);
    this.addFire2(-0.8, 0, -1.7, 1.05, [1, 2], g);
    this.addFire(1.0, 0, -2.2, 0.8, [3], g);
    this.addFire(-1.0, 0, -2.2, 0.8, [3], g);
    this.addFire(-0.3, 0, -0.7, 1.4, [5], g);
    this.addFire(1.0, 0, -0.8, 1.4, [5], g);
    // S04: real flame cones in FRONT of the powder house under the
    // blast ball, so the explosion reads as fire, not a translucent
    // dome (batch 1 cones sat at the ball position and were hidden
    // inside it).
    this.addFire(1.85, 0, -1.15, 1.7, [4], g);
    this.addFire(1.25, 0, -1.6, 1.2, [4], g);
    // Smoke columns above the fires.
    this.addSmoke(0.72, 1.35, -1.15, [1, 2], g, true, 1.6); // batch 7: dark, bigger
    this.addSmoke(-0.8, 1.2, -1.7, [1, 2], g, true, 1.5); // batch 7
    this.addSmoke(1.0, 1.2, -2.2, [3], g);
    this.addSmoke(-1.0, 1.2, -2.2, [3], g);
    this.addSmoke(-0.3, 1.2, -0.7, [5], g);
    this.addSmoke(1.0, 1.2, -0.8, [5], g);
    this.addSmoke(2.2, 1.5, -2, [4], g, true);
    // Explosion ball + core at the powder house (S04 only). Round 2:
    // OPAQUE now (transparent false). The batch 1 fade via opacity
    // (0.9 * (1 - ep * 0.4) = 0.54 at mid-frame) made the blast read
    // as a translucent yellow dome with the wall visible through it;
    // the fade is now via scale only.
    this.explosionBall = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12),
      new THREE.MeshBasicMaterial({ color: "#F09028", transparent: false, opacity: 1 }));
    this.explosionBall.position.set(2.2, 0.9, -2); this.explosionBall.layers.set(NOINK); g.add(this.explosionBall);
    this.explosionCore = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10),
      new THREE.MeshBasicMaterial({ color: "#FFE8A0", transparent: true, opacity: 0.95 }));
    this.explosionCore.position.set(2.2, 0.9, -2); this.explosionCore.layers.set(NOINK); g.add(this.explosionCore);
    // Debris bricks: 8 bricks flying out of the powder house in S04.
    const debrisMat = lam("nagaDebris", () => ({ color: "#8A3A22" }));
    for (let i = 0; i < 8; i++) {
      const m = box(0.22, 0.14, 0.14, debrisMat);
      const a = (i / 8) * Math.PI * 2;
      const dir = new THREE.Vector3(Math.cos(a), 0.9 + (i % 3) * 0.25, Math.sin(a) * 0.7 - 0.2).normalize();
      this.debris.push({ m, dir });
      m.visible = false; g.add(m);
    }
    // Embers: small glowing planes drifting above the fires (S01-S05).
    const emberMat = new THREE.MeshBasicMaterial({ color: "#F09028", transparent: true, opacity: 0.9 });
    for (let i = 0; i < 12; i++) {
      const e = plane(0.06, 0.06, emberMat);
      e.layers.set(NOINK); e.userData.seed = i * 1.7; e.userData.bx = (i % 4 - 1.5) * 1.2;
      g.add(e); this.embers.push(e);
    }
    // S17 only (gated in update): the palace AFTER the fire, calm morning.
    // Storyboard S17: "api sudah padam, asap tipis terakhir". Two scorch
    // patches on the back wall + a fallen charred beam + thin smoke, so
    // the palace reads as burnt, not as a normal palace (batch 3 S17
    // showed no fire and no burn marks at all).
    this.scorch17 = new THREE.Group();
    const scorchMat = new THREE.MeshBasicMaterial({ color: "#140E0C", transparent: true, opacity: 0.78, depthWrite: false });
    const sc1 = plane(1.9, 1.4, scorchMat); sc1.position.set(-1.05, 1.15, -3.75); this.scorch17.add(sc1);
    const sc2 = plane(1.6, 1.2, scorchMat); sc2.position.set(1.25, 1.05, -3.75); this.scorch17.add(sc2);
    const sc3 = plane(1.1, 0.8, scorchMat); sc3.position.set(0.1, 1.7, -3.78); this.scorch17.add(sc3);
    // Ash piles + a second charred beam, so the morning-after reads burnt.
    const ashMat = lam("nagaAsh", () => ({ color: "#8A8378" }));
    for (const [ax, az, ar] of [[0.95, -1.15, 0.34], [-0.85, -1.5, 0.26], [0.35, -2.1, 0.3]] as const) {
      const ash = new THREE.Mesh(new THREE.ConeGeometry(ar, ar * 0.55, 10), ashMat);
      ash.position.set(ax, ar * 0.27, az); ash.castShadow = true; this.scorch17.add(ash);
    }
    const beam2 = box(1.5, 0.11, 0.11, lam("nagaCharBeam2", () => ({ color: "#1E130C" })));
    beam2.position.set(-0.7, 0.55, -2.3); beam2.rotation.z = 0.62; beam2.rotation.y = -0.3; this.scorch17.add(beam2);
    const beam = box(1.2, 0.12, 0.12, lam("nagaCharBeam", () => ({ color: "#2A1A10" })));
    beam.position.set(0.8, 0.06, -1.5); beam.rotation.y = 0.5; beam.rotation.z = 0.05; this.scorch17.add(beam);
    g.add(this.scorch17);
    this.addSmoke(0.7, 0.55, -1.5, [17], g, true, 1.5); // batch 7: last smoke reads
  }

  private buildPerpus() {
    const g = this.perpus;
    // Wooden floor + back wall.
    const floorTex = planks(); rep(floorTex, 3, 3);
    const floor = plane(10, 8, lam("nagaPerpusFloor", () => ({ map: floorTex })));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -1); g.add(floor);
    const backWall = plane(10, 4.4, lam("nagaPerpusWall", () => ({ color: "#4A2A1A" })));
    backWall.position.set(0, 2.2, -3); g.add(backWall);
    // Wall decor (S06-S09): the back wall read as 30-35% flat empty
    // brown in batch 3. Two framed lontar panels + a hanging lamp fill
    // the upper wall above the racks.
    const panelMat = lam("nagaPanelFrame", () => ({ color: "#8A6A3A" }));
    for (const px of [-0.88, 0.88]) {
      const pframe = box(0.8, 1.0, 0.06, panelMat); pframe.position.set(px, 2.5, -2.95); g.add(pframe);
      const pinner = plane(0.64, 0.85, lam("nagaPanelInner", () => ({ color: "#2A1A10" })));
      pinner.position.set(px, 2.5, -2.91); g.add(pinner);
      const mini = makeLontar2(false, 0.85); mini.position.set(px, 2.42, -2.88); mini.rotation.set(-0.4, 0.1, 0.08); g.add(mini);
    }
    // Centre banner + floor rug + second hanging lamp (batch 6: S09
    // wall and floor were ~50% empty brown/orange).
    const wallBanner = plane(0.55, 0.9, lam("nagaPerpusBanner", () => ({ map: bannerTex(), side: THREE.DoubleSide })));
    wallBanner.position.set(0, 2.62, -2.93); g.add(wallBanner); this.flags.push(wallBanner);
    const perpusRug = plane(2.5, 1.3, lam("nagaPerpusRug", () => ({ color: "#6E2A24" })));
    perpusRug.rotation.x = -Math.PI / 2; perpusRug.position.set(0, 0.02, 0.35); g.add(perpusRug);
    const cord2 = cyl(0.015, 0.015, 0.6, lam("nagaLampCord2", () => ({ color: "#2A1A10" })), 6);
    cord2.position.set(-0.95, 3.9, -2.9); g.add(cord2);
    const shade2 = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.25, 8), lam("nagaLampShade2", () => ({ color: "#8A6A3A" })));
    shade2.position.set(-0.95, 3.55, -2.9); g.add(shade2);
    const cord = cyl(0.015, 0.015, 0.6, lam("nagaLampCord", () => ({ color: "#2A1A10" })), 6);
    cord.position.set(0, 3.9, -2.9); g.add(cord);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.25, 8), lam("nagaLampShade", () => ({ color: "#8A6A3A" })));
    shade.position.set(0, 3.55, -2.9); g.add(shade);
    // Left wall with the door opening (door at x -2, z -1.5).
    const wallMat = lam("nagaPerpusWallSide", () => ({ color: "#3A2018" }));
    const wl = box(0.3, 3.2, 6, wallMat); wl.position.set(-3.2, 1.6, -1); g.add(wl);
    const wr = box(0.3, 3.2, 6, wallMat); wr.position.set(3.2, 1.6, -1); g.add(wr);
    // Door frame + open door panel (swung inward).
    const frameMat = lam("nagaDoorFrame", () => ({ color: "#5A3A22" }));
    for (const side of [-1, 1]) {
      const post = box(0.12, 2.2, 0.12, frameMat);
      post.position.set(-2 + side * 0.55, 1.1, -1.5); g.add(post);
    }
    const lintel = box(1.22, 0.12, 0.12, frameMat); lintel.position.set(-2, 2.2, -1.5); g.add(lintel);
    const door = box(0.06, 2.0, 1.0, lam("nagaDoor", () => ({ color: "#6A4A2A" })));
    door.position.set(-2.5, 1.0, -2.0); door.rotation.y = 0.7; g.add(door);
    // Racks along the back wall: left (full S06/S07, burned S08/S09),
    // middle (full), saved rack right (always whole).
    const rackLeft = makeRakLontar(0); rackLeft.position.set(-1.2, 0, -2.5); rackLeft.name = "rackLeftFull"; g.add(rackLeft);
    const rackLeftBurned = makeRakLontar(2); rackLeftBurned.position.set(-1.2, 0, -2.5); rackLeftBurned.name = "rackLeftBurned"; g.add(rackLeftBurned);
    const rackMid = makeRakLontar(0); rackMid.position.set(0.2, 0, -2.5); g.add(rackMid);
    const rackSaved = makeRakLontar(0); rackSaved.position.set(1.5, 0, -2.5); g.add(rackSaved);
    // Reading table + oil lamp. Round 2: moved back to z -1.2 so it
    // reads as background furniture, not a desk in front of Brandes
    // while he carries the lontar out (S07/S08 batch 2).
    const table = box(1.0, 0.08, 0.6, lam("nagaPerpusTable", () => ({ color: "#5A3A22" })));
    table.position.set(0, 0.45, -1.2); g.add(table);
    for (const [dx, dz] of [[-0.4, -0.2], [0.4, -0.2], [-0.4, 0.2], [0.4, 0.2]] as const) {
      const leg = box(0.07, 0.45, 0.07, lam("nagaPerpusTableLeg", () => ({ color: "#4A2A1A" })));
      leg.position.set(dx, 0.225, -1.2 + dz); g.add(leg);
    }
    const lampBase = cyl(0.06, 0.09, 0.12, lam("nagaLamp", () => ({ color: "#8A6A3A" })), 8);
    lampBase.position.set(0.3, 0.55, -1.2); g.add(lampBase);
    const lampFlame = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 8),
      new THREE.MeshBasicMaterial({ color: "#FFE8A0", transparent: true, opacity: 0.95 }));
    lampFlame.position.set(0.3, 0.68, -1.2); lampFlame.layers.set(NOINK); g.add(lampFlame);
    this.lampFlames.push(lampFlame);
    // Fires: at the door threshold (S06), behind the racks (S07/S08), dying (S09).
    // Round 3: S06 fire pulled in to (-1.6, 0, -1.2) (batch 3 it sat at
    // the left frame edge, half cut).
    this.addFire(-1.32, 0, -1.2, 1.1, [6], g);
    this.addFire(-0.6, 0, -2.2, 1.2, [7, 8], g);
    this.addFire(0.9, 0, -2.2, 1.1, [7, 8], g);
    this.addFire(-0.6, 0, -2.2, 0.25, [9], g);
    // Smoke above the racks.
    this.addSmoke(-1.32, 1.3, -1.2, [6], g);
    this.addSmoke(-0.6, 1.4, -2.2, [7, 8], g);
    this.addSmoke(0.9, 1.4, -2.2, [7, 8], g);
    this.addSmoke(0, 1.2, -2.2, [9], g);
    // Falling lontar leaves from the burning racks (S07/S08).
    const leafMat = lam("nagaFallLeaf", () => ({ color: "#7A6234", side: THREE.DoubleSide }));
    for (let i = 0; i < 3; i++) {
      const leaf = plane(0.3, 0.1, leafMat);
      leaf.userData.off = i / 3; leaf.userData.bx = -1.0 + i * 0.5;
      g.add(leaf); this.fallLeaves.push(leaf);
    }
  }

  private buildIbukota() {
    const g = this.ibukota;
    // Grass courtyard + brick wall + candi bentar.
    const grassTex = grassHD(); rep(grassTex, 4, 3);
    const ground = plane(16, 12, lam("nagaIbGround", () => ({ map: grassTex, color: "#8A8A72" })));
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -1); g.add(ground);
    const brickMat = lam("nagaIbBrick", () => ({ map: brick() }));
    for (const side of [-1, 1]) {
      const wall = box(3.2, 2.6, 0.4, brickMat);
      wall.position.set(side * 2.9, 1.3, -4); g.add(wall);
    }
    const gate = makeCandiBentar(
      lam("nagaIbGateStone", () => ({ color: "#8A7A64" })),
      lam("nagaIbGateStoneDark", () => ({ color: "#5A4A38" })),
    );
    gate.position.set(0, 0, -3.6); g.add(gate);
    // Palace pavilion behind the gate.
    const hall = box(3.4, 1.8, 1.6, brickMat); hall.position.set(0, 0.9, -5.6); g.add(hall);
    const hallRoof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.2, 4), lam("nagaIbHallRoof", () => ({ map: roof("#3A2A1A") })));
    hallRoof.position.set(0, 2.4, -5.6); hallRoof.rotation.y = Math.PI / 4; hallRoof.castShadow = true; g.add(hallRoof);
    // Small writing balai (left): 4 posts + roof + low desk + ink pot + leaf.
    const balai = new THREE.Group();
    const postMat = lam("nagaBalaiPost", () => ({ color: "#5A3A22" }));
    for (const [dx, dz] of [[-0.8, -0.6], [0.8, -0.6], [-0.8, 0.6], [0.8, 0.6]] as const) {
      const p = cyl(0.05, 0.06, 1.6, postMat, 6); p.position.set(dx, 0.8, dz); balai.add(p);
    }
    const balaiRoof = new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.7, 4), lam("nagaBalaiRoof", () => ({ map: roof("#3A2A1A") })));
    balaiRoof.position.y = 1.95; balaiRoof.rotation.y = Math.PI / 4; balaiRoof.castShadow = true; balai.add(balaiRoof);
    balai.position.set(-1.5, 0, -1.5); g.add(balai);
    // Writing desk in front of Prapanca (S10, at -0.9, 0, -0.3): low desk,
    // leaf and ink pot right under his raised hands, so the writing reads.
    // Round 2: grouped and gated to id 10 only (batch 2 the desk leaked
    // into S11a/S11b and S16, where the ibukota group is also visible).
    this.deskGroup = new THREE.Group();
    const desk = box(0.9, 0.1, 0.55, lam("nagaBalaiDesk", () => ({ color: "#7A5A2A" })));
    desk.position.set(-0.9, 0.12, 0); this.deskGroup.add(desk);
    const inkPot = cyl(0.05, 0.06, 0.08, lam("nagaInkPot", () => ({ color: "#1A1A1A" })), 8);
    inkPot.position.set(-0.6, 0.21, 0.15); this.deskGroup.add(inkPot);
    const leaf = box(0.44, 0.015, 0.16, lam("nagaBalaiLeaf", () => ({ map: lontarScriptTex() })));
    leaf.position.set(-0.9, 0.18, 0); leaf.rotation.y = 0.15; this.deskGroup.add(leaf);
    // Round 3: ink script lines on the leaf, so the leaf reads as being
    // written on (batch 3 the leaf was blank and the hands never touched it).
    const deskInk = lam("nagaDeskInk", () => ({ color: "#2A1A10" }));
    for (let i = 0; i < 3; i++) {
      const iline = box(0.3, 0.004, 0.012, deskInk);
      iline.position.set(-0.9, 0.195, -0.03 + i * 0.03);
      iline.rotation.y = 0.15; this.deskGroup.add(iline);
    }
    const deskStack = makeLontar2(false, 1.1);
    deskStack.position.set(-1.5, 0.02, -0.15); deskStack.rotation.y = 0.35; this.deskGroup.add(deskStack);
    g.add(this.deskGroup);
    // Ceremony platform (centre) + gamelan (right edge). Round 3: rebuilt
    // as a bonang (wooden frame + 5 bronze kettle-gongs + hanging gong);
    // batch 3 it read as a yellow box with small cubes.
    const platform = box(3.0, 0.3, 2.0, lam("nagaPlatform", () => ({ color: "#8A3A22" })));
    platform.position.set(0, 0.15, -2.5); g.add(platform);
    this.gamelan = new THREE.Group();
    const gWood = lam("nagaGamelanFrame", () => ({ color: "#7A5A2A" }));
    const gBronze = lam("nagaGamelanBronze", () => ({ color: "#8A6D3B" }));
    for (const side of [-1, 1]) {
      const gpost = box(0.08, 0.5, 0.35, gWood); gpost.position.set(side * 0.5, 0.25, 0); this.gamelan.add(gpost);
    }
    const railB = box(1.1, 0.08, 0.35, gWood); railB.position.y = 0.04; this.gamelan.add(railB);
    const railT = box(1.1, 0.06, 0.3, gWood); railT.position.y = 0.5; this.gamelan.add(railT);
    for (let i = 0; i < 5; i++) {
      const kettle = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), gBronze);
      kettle.scale.set(1, 0.45, 1); kettle.position.set(-0.36 + i * 0.18, 0.38, 0); this.gamelan.add(kettle);
      const nip = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), gBronze);
      nip.position.set(-0.36 + i * 0.18, 0.43, 0); this.gamelan.add(nip);
    }
    const gong = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.04, 16), gBronze);
    gong.rotation.x = Math.PI / 2; gong.position.set(0, 0.8, -0.12); this.gamelan.add(gong);
    for (const side of [-1, 1]) {
      const gpost2 = box(0.05, 0.6, 0.05, gWood); gpost2.position.set(side * 0.3, 0.75, -0.12); this.gamelan.add(gpost2);
    }
    const gongRail = box(0.65, 0.05, 0.05, gWood); gongRail.position.set(0, 1.05, -0.12); this.gamelan.add(gongRail);
    this.gamelan.position.set(0.92, 0, -1.2); this.gamelan.scale.setScalar(1.25); g.add(this.gamelan);
    // Beringin tree + banners. Round 2: banners pulled in to +/-1.2
    // (batch 2 panji at +/-1.6 were cut at the frame edges in S16).
    const tree = makeNutmegTree(3.2); tree.g.position.set(2.8, 0, -3.2); g.add(tree.g); this.assetUpdates.push(tree.update);
    this.addBanner(-1.05, 0, -2.2, g);
    this.addBanner(1.05, 0, -2.2, g);
    // Incense smoke at the ceremony platform. Round 2: pulled forward
    // to z -1.8 (batch 2 smoke at z -2.5 was behind the platform and
    // invisible); dark so it reads against the wall. Round 3: LIGHT smoke
    // (dark smoke did not read against the red brick wall, batch 3) +
    // burner pots as the smoke source (the pots sit on the platform,
    // top y 0.3, so pot y 0.36).
    this.addSmoke(0.6, 0.5, -1.7, [10, 11, 12, 16], g, false, 2.1); // batch 7: incense reads
    this.addSmoke(-0.6, 0.5, -1.7, [16], g, false, 2.1); // batch 7
    const potMat = lam("nagaIncensePot", () => ({ color: "#6A4A2A" }));
    for (const px of [0.6, -0.6]) {
      const pot = cyl(0.07, 0.09, 0.12, potMat, 8); pot.position.set(px, 0.36, -1.8); g.add(pot);
      for (let s = 0; s < 3; s++) {
        const stick = cyl(0.008, 0.008, 0.25, lam("nagaIncenseStick", () => ({ color: "#3A2A1A" })), 4);
        stick.position.set(px - 0.02 + s * 0.02, 0.5, -1.8); stick.rotation.z = (s - 1) * 0.12; g.add(stick);
      }
    }
    // Year plate 1365 (S10 only). Round 2: moved to (-0.6, 2.1, -1.0),
    // in front of the balai roof (batch 2 the plate at z -2.5 was
    // occluded by the roof, only "65" peeked over it).
    this.year1365 = plane(1.6, 0.8, lam("nagaYear1365", () => ({ map: textPlate("naga1365", "1365", "#E8C85A", "#241A10", 130) })));
    this.year1365.position.set(-0.45, 2.02, -1.0); this.year1365.scale.setScalar(0.55); g.add(this.year1365);
  }

  private buildPondok() {
    const g = this.pondok;
    // Garden floor + pondok house behind the desk.
    const grassTex = grassHD(); rep(grassTex, 4, 3);
    const ground = plane(14, 10, lam("nagaPondokGround", () => ({ map: grassTex, color: "#8A8A72" })));
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -1); g.add(ground);
    const house = makeVillageHouse(3.2, 2.2, 2.5, { wall: "#7A5A2A", roof: "#3A2A1A", doorLeft: true });
    house.g.position.set(0, 0, -3.8); g.add(house.g); this.assetUpdates.push(house.update);
    // Low copying desk (centre) + lontar stacks + oil lamp.
    const desk = box(1.3, 0.1, 0.7, lam("nagaPondokDesk", () => ({ color: "#7A5A2A" })));
    desk.position.set(0, 0.1, 0); g.add(desk);
    const mat = box(1.5, 0.03, 1.0, lam("nagaPondokMat", () => ({ color: "#A88858" })));
    mat.position.set(0, 0.015, 0.1); g.add(mat);
    const stackEmpty = makeLontar2(false, 1.15); stackEmpty.position.set(-0.66, 0.16, 0); // batch 7: inside frame stackEmpty.rotation.y = 0.1; g.add(stackEmpty);
    const stackDone = makeLontar2(false, 1.15); stackDone.position.set(0.66, 0.16, 0); // batch 7 stackDone.rotation.y = -0.08; g.add(stackDone);
    const workLeaf = box(0.48, 0.015, 0.17, lam("nagaWorkLeaf", () => ({ map: lontarScriptTex() })));
    workLeaf.position.set(0, 0.16, 0.05); workLeaf.rotation.y = 0.05; g.add(workLeaf);
    // Round 3: ink script lines on the work leaf (batch 3 the leaf was
    // blank, so the copying did not read; same fix as the S10 desk leaf).
    const pondokInk = lam("nagaPondokInk", () => ({ color: "#2A1A10" }));
    for (let i = 0; i < 3; i++) {
      const pline = box(0.32, 0.004, 0.012, pondokInk);
      pline.position.set(0, 0.172, 0.02 + i * 0.03);
      pline.rotation.y = 0.05; g.add(pline);
    }
    const lampBase = cyl(0.06, 0.09, 0.12, lam("nagaPondokLamp", () => ({ color: "#8A6A3A" })), 8);
    lampBase.position.set(0.45, 0.21, -0.2); g.add(lampBase);
    const lampFlame = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 8),
      new THREE.MeshBasicMaterial({ color: "#FFE8A0", transparent: true, opacity: 0.95 }));
    lampFlame.position.set(0.45, 0.34, -0.2); lampFlame.layers.set(NOINK); g.add(lampFlame);
    this.lampFlames.push(lampFlame);
    // Banana plants + palms outside.
    const palm = makePalmTree(3.0, 3); palm.g.position.set(-3.2, 0, -3.0); g.add(palm.g); this.assetUpdates.push(palm.update);
    for (let i = 0; i < 4; i++) {
      const tuft = makeGrassTuft(80 + i, 1.1);
      tuft.g.position.set(2.6 + (i % 2) * 0.8, 0, -2.6 - Math.floor(i / 2) * 1.2);
      g.add(tuft.g); this.assetUpdates.push(tuft.update);
    }
    // Timeline strip (S14 only, gated in update). Round 2: shifted
    // right to x 0.1 and shrunk to 0.52 (batch 2 the 4.4-wide strip
    // at x -0.2, scale 0.6 was cut at both edges: "1365" read "365",
    // "DITULIS" read "TULIS").
    this.timeline = plane(4.4, 1.0, lam("nagaTimeline", () => ({
      map: ctex("nagaTimelineTex", 1024, 256, (gg) => {
        gg.fillStyle = "#E8D8A8"; gg.fillRect(0, 0, 1024, 256);
        gg.strokeStyle = "#C9A227"; gg.lineWidth = 10;
        gg.beginPath(); gg.moveTo(80, 128); gg.lineTo(944, 128); gg.stroke();
        gg.fillStyle = "#C9A227";
        gg.beginPath(); gg.moveTo(944, 128); gg.lineTo(890, 100); gg.lineTo(890, 156); gg.closePath(); gg.fill();
        gg.fillStyle = "#2A1A10"; gg.textAlign = "center"; gg.font = "800 90px Poppins, sans-serif";
        gg.fillText("1365", 170, 100);
        gg.fillText("1740", 854, 100);
        gg.font = "800 34px Poppins, sans-serif";
        gg.fillText("DITULIS", 170, 210);
        gg.fillText("DISALIN", 854, 210);
      }),
    })));
    this.timeline.position.set(0.25, 1.5, -1.2); this.timeline.scale.setScalar(0.44); g.add(this.timeline);
    // Gold arrow travelling the timeline (S14 only).
    const arrowGeo = new THREE.ConeGeometry(0.09, 0.3, 4);
    arrowGeo.rotateZ(-Math.PI / 2);
    this.timelineArrow = new THREE.Mesh(arrowGeo,
      new THREE.MeshBasicMaterial({ color: "#C9A227" }));
    this.timelineArrow.position.set(-0.31, 1.5, -1.1); this.timelineArrow.layers.set(NOINK); g.add(this.timelineArrow);
    // Year plate 1740 (S13 only). Round 2: lowered to y 1.6 (batch 2
    // the plate at y 2.1 was cut at the top frame edge).
    this.year1740 = plane(1.6, 0.8, lam("nagaYear1740", () => ({ map: textPlate("naga1740", "1740", "#E8C85A", "#241A10", 130) })));
    this.year1740.position.set(0.55, 1.78, -2.2); this.year1740.scale.setScalar(0.55); g.add(this.year1740);
  }

  private buildPeta() {
    // RESTAGING batch 5 (ganti pendekatan): the flat landscape map plane
    // never filled the portrait frame (S15/S18: polygon islands, ~60%
    // empty sea, three rounds). New concept: a tall PORTRAIT relief map
    // panel on a stand in a map room. Islands are extruded 3D shapes
    // (real relief + shadows) on a canvas-painted sea; the gold route
    // and the return line are tubes on the panel face. Panel local
    // coords: x -1.7..1.7, y -2.3..2.3; panel group at (0, 1.95, -2.2).
    const g = this.peta;
    const floorTex = planks(); rep(floorTex, 4, 3);
    const floor = plane(14, 10, lam("nagaPetaFloor", () => ({ map: floorTex, color: "#9A8266" })));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -1); g.add(floor);
    const backWall = plane(12, 7, lam("nagaPetaWall", () => ({ color: "#33413F" })));
    backWall.position.set(0, 3.5, -3.4); g.add(backWall);
    // Hanging lamp above the panel (visual only, flickers with lampFlames).
    const cord = cyl(0.015, 0.015, 0.9, lam("nagaPetaCord", () => ({ color: "#1A1A1A" })), 6);
    cord.position.set(0, 5.0, -1.55); g.add(cord);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.3, 10), lam("nagaPetaShade", () => ({ color: "#8A6A3A" })));
    shade.position.set(0, 4.52, -1.55); g.add(shade);
    const lampFlame = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 8),
      new THREE.MeshBasicMaterial({ color: "#FFE8A0", transparent: true, opacity: 0.95 }));
    lampFlame.position.set(0, 4.35, -1.55); lampFlame.layers.set(NOINK); g.add(lampFlame);
    this.lampFlames.push(lampFlame);

    const panel = new THREE.Group();
    panel.position.set(0, 1.95, -2.2); panel.rotation.x = -0.05; g.add(panel);
    // Sea + border + labels + compass, canvas-painted (islands are 3D).
    const seaTex = ctex("nagaMapPanel", 680, 920, (gg) => {
      const grad = gg.createLinearGradient(0, 0, 0, 920);
      grad.addColorStop(0, "#2E5A74"); grad.addColorStop(1, "#1E3E56");
      gg.fillStyle = grad; gg.fillRect(0, 0, 680, 920);
      gg.strokeStyle = "rgba(232,216,168,0.28)"; gg.lineWidth = 3;
      const waves: [number, number][] = [[90, 120], [300, 80], [560, 150], [120, 430], [600, 430], [200, 700], [520, 760], [90, 820], [420, 860]];
      waves.forEach(([x, y]) => {
        gg.beginPath(); gg.moveTo(x - 26, y); gg.quadraticCurveTo(x, y - 14, x + 26, y); gg.stroke();
        gg.beginPath(); gg.moveTo(x - 18, y + 16); gg.quadraticCurveTo(x, y + 4, x + 18, y + 16); gg.stroke();
      });
      // Parchment border, double frame.
      gg.strokeStyle = "#C9A86A"; gg.lineWidth = 10; gg.strokeRect(14, 14, 652, 892);
      gg.strokeStyle = "#8A6A3A"; gg.lineWidth = 3; gg.strokeRect(30, 30, 620, 860);
      // Labels (panel local -> canvas: cx = (x + 1.7) * 200, cy = (2.3 - y) * 200).
      gg.textAlign = "center";
      const label = (text: string, x: number, y: number, size: number) => {
        gg.font = `800 ${size}px Poppins, sans-serif`;
        gg.strokeStyle = "rgba(20,32,44,0.85)"; gg.lineWidth = 6;
        gg.strokeText(text, (x + 1.7) * 200, (2.3 - y) * 200);
        gg.fillStyle = "#F2E4BC"; gg.fillText(text, (x + 1.7) * 200, (2.3 - y) * 200);
      };
      label("KALIMANTAN", -0.12, 2.1, 32); // batch 7: separated from SULAWESI
      label("SULAWESI", 1.08, 1.92, 26); // batch 7
      label("SUMATRA", -1.12, 0.1, 30); // batch 7
      label("JAWA", -0.4, -0.9, 36);
      label("PAPUA", 1.1, -0.18, 36);
      // Compass rose, bottom-left sea.
      const cx = (-1.02 + 1.7) * 200, cy = (2.3 + 1.6) * 200;
      gg.strokeStyle = "#E8D8A8"; gg.lineWidth = 3;
      gg.beginPath(); gg.arc(cx, cy, 44, 0, Math.PI * 2); gg.stroke();
      gg.beginPath(); gg.moveTo(cx, cy - 44); gg.lineTo(cx, cy + 44); gg.moveTo(cx - 44, cy); gg.lineTo(cx + 44, cy); gg.stroke();
      gg.beginPath(); gg.moveTo(cx, cy - 34); gg.lineTo(cx + 11, cy); gg.lineTo(cx, cy + 34); gg.lineTo(cx - 11, cy); gg.closePath();
      gg.fillStyle = "#E8D8A8"; gg.fill();
      gg.font = "800 24px Poppins, sans-serif"; gg.fillText("N", cx, cy - 56);
    });
    this.mapMesh = plane(3.4, 4.6, lam("nagaMapPanelMat", () => ({ map: seaTex })));
    panel.add(this.mapMesh);
    // Extruded island relief.
    const islandMat = lam("nagaIsland", () => ({ color: "#5A7A3A" }));
    const islandMat2 = lam("nagaIsland2", () => ({ color: "#6A8A44" }));
    const islands: [number, number][][] = [
      // Batch 7 redraw: silhouettes traced from the real shapes, many
      // more coast points, so each island is recognisable at a glance.
      // Sumatra: long NW-SE diagonal, pointed north tip, bulging
      // south-west coast, narrow south-east end.
      [[-1.52, 2.08], [-1.42, 2.14], [-1.34, 2.04], [-1.28, 1.86], [-1.18, 1.66], [-1.06, 1.44], [-0.96, 1.2], [-0.88, 0.98], [-0.8, 0.78], [-0.74, 0.6], [-0.8, 0.5], [-0.9, 0.58], [-0.98, 0.8], [-1.08, 1.04], [-1.18, 1.28], [-1.28, 1.52], [-1.4, 1.74], [-1.5, 1.92]],
      // Kalimantan: big rounded mass, flat-ish north coast, pointed
      // east cape, indented south coast. Not a circle, not an octagon.
      [[-0.52, 1.7], [-0.38, 1.9], [-0.16, 2.0], [0.08, 2.02], [0.3, 1.94], [0.46, 1.8], [0.58, 1.58], [0.54, 1.36], [0.44, 1.16], [0.26, 1.0], [0.06, 0.92], [-0.14, 0.9], [-0.3, 0.96], [-0.42, 1.08], [-0.5, 1.28], [-0.54, 1.5]],
      // Sulawesi: clear K with four arms, north arm reaching east.
      [[0.7, 1.86], [0.86, 1.9], [0.94, 1.82], [0.9, 1.64], [1.02, 1.52], [1.2, 1.44], [1.28, 1.34], [1.18, 1.24], [1.0, 1.3], [0.92, 1.16], [0.94, 0.94], [0.98, 0.8], [0.86, 0.76], [0.78, 0.92], [0.74, 1.12], [0.6, 1.2], [0.5, 1.3], [0.54, 1.42], [0.68, 1.44], [0.76, 1.36], [0.74, 1.58], [0.66, 1.72]],
      // Jawa: long east-west island, wider west end, jagged south coast.
      [[-1.34, -0.36], [-1.1, -0.32], [-0.8, -0.36], [-0.45, -0.33], [-0.1, -0.37], [0.25, -0.34], [0.52, -0.4], [0.6, -0.5], [0.42, -0.58], [0.12, -0.64], [-0.2, -0.6], [-0.52, -0.66], [-0.85, -0.62], [-1.12, -0.66], [-1.3, -0.56], [-1.36, -0.46]],
      // Papua: bird head west with beak notch, long body tapering east.
      [[0.62, 0.3], [0.66, 0.48], [0.78, 0.6], [0.92, 0.64], [0.98, 0.54], [0.94, 0.44], [1.06, 0.48], [1.26, 0.56], [1.46, 0.52], [1.56, 0.4], [1.5, 0.26], [1.32, 0.14], [1.08, 0.08], [0.86, 0.1], [0.7, 0.16], [0.62, 0.22]],
    ];
    islands.forEach((pts, ii) => {
      const shape = new THREE.Shape();
      shape.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 1 });
      const m = new THREE.Mesh(geo, ii % 2 ? islandMat2 : islandMat);
      m.position.z = 0.02; m.castShadow = true; m.receiveShadow = true;
      panel.add(m);
    });
    // Relief peaks on the big islands, so the relief reads 3D.
    const peakMat = lam("nagaIslandPeak", () => ({ color: "#46602E" }));
    for (const [px, py, pr] of [[-1.12, 1.35, 0.13], [0.02, 1.42, 0.17], [1.18, 0.34, 0.12], [-0.42, -0.5, 0.1]] as const) {
      const peak = new THREE.Mesh(new THREE.ConeGeometry(pr, pr * 1.1, 7), peakMat);
      peak.rotation.x = Math.PI / 2; peak.position.set(px, py, 0.1); peak.castShadow = true; panel.add(peak);
    }
    // Small islands: Bali, Lombok, Sumbawa, Maluku.
    const dots: [number, number, number][] = [[0.64, -0.52, 0.07], [0.83, -0.5, 0.06], [1.04, -0.47, 0.08], [0.96, 0.74, 0.05], [1.14, 0.87, 0.045], [0.8, 0.86, 0.045]];
    dots.forEach(([x, y, r]) => {
      const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.07, 12), islandMat2);
      d.rotation.x = Math.PI / 2; d.position.set(x, y, 0.055); d.castShadow = true; panel.add(d);
    });
    // Wooden frame + scroll rolls top/bottom.
    const frameMat = lam("nagaMapFrame", () => ({ color: "#5A3A22" }));
    for (const side of [-1, 1]) {
      const rail = box(0.1, 4.75, 0.08, frameMat); rail.position.set(side * 1.74, 0, 0.03); panel.add(rail);
    }
    for (const side of [-1, 1]) {
      const roll = cyl(0.09, 0.09, 3.75, lam("nagaMapRoll", () => ({ color: "#7A4A22" })), 12);
      roll.rotation.z = Math.PI / 2; roll.position.set(0, side * 2.42, 0.05); panel.add(roll);
      const knobL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), frameMat);
      knobL.position.set(-1.92, side * 2.42, 0.05); knobL.castShadow = true; panel.add(knobL);
      const knobR = knobL.clone(); knobR.position.x = 1.92; panel.add(knobR);
    }
    // Stand legs + crossbar (world space, panel bottom is y -0.35).
    for (const side of [-1, 1]) {
      const leg = box(0.09, 1.3, 0.09, frameMat);
      leg.position.set(side * 1.3, 0.55, -2.0); leg.rotation.x = 0.32; g.add(leg);
      const foot = box(0.12, 0.08, 0.9, frameMat);
      foot.position.set(side * 1.3, 0.04, -1.95); g.add(foot);
    }
    const cross = box(2.7, 0.08, 0.08, frameMat); cross.position.set(0, 0.32, -2.12); g.add(cross);
    // Gold route tube (S15): Sumatra -> Jawa -> Kalimantan -> Sulawesi -> Papua.
    const routePts: [number, number][] = [[-1.3, 1.85], [-1.02, 1.05], [-0.78, 0.35], [-0.55, -0.46], [0.1, -0.5], [0.68, -0.42], [0.86, 0.55], [1.18, 0.34]]; // batch 7: Sumatra down, Jawa east, Lombok, Sulawesi, Papua
    this.routeCurve = new THREE.CatmullRomCurve3(routePts.map(([x, y]) => new THREE.Vector3(x, y, 0.16)));
    const routeGeo = new THREE.TubeGeometry(this.routeCurve, 96, 0.024, 6, false);
    this.routeTube = new THREE.Mesh(routeGeo, new THREE.MeshBasicMaterial({ color: "#E8C85A" }));
    this.routeTube.layers.set(NOINK); panel.add(this.routeTube);
    this.goldShimmer = plane(0.5, 0.5, new THREE.MeshBasicMaterial({ map: softDiscTex(), color: "#E8C85A", transparent: true, opacity: 0.7, depthWrite: false })); // batch 7: no glow ball
    this.goldShimmer.position.set(-1.3, 1.85, 0.2); this.goldShimmer.layers.set(NOINK); panel.add(this.goldShimmer);
    // Gold return line (S18): from the panel top-right corner home to Jawa.
    const retPts: [number, number][] = [[1.42, 2.02], [0.95, 1.1], [0.15, 0.1], [-0.35, -0.48]];
    this.returnCurve = new THREE.CatmullRomCurve3(retPts.map(([x, y]) => new THREE.Vector3(x, y, 0.16)));
    const retGeo = new THREE.TubeGeometry(this.returnCurve, 72, 0.03, 6, false);
    this.returnLine = new THREE.Mesh(retGeo, new THREE.MeshBasicMaterial({ color: "#E8C85A" }));
    this.returnLine.layers.set(NOINK); panel.add(this.returnLine);
    const retArrowGeo = new THREE.ConeGeometry(0.09, 0.26, 8);
    this.returnArrow = new THREE.Mesh(retArrowGeo, new THREE.MeshBasicMaterial({ color: "#E8C85A" }));
    this.returnArrow.layers.set(NOINK); panel.add(this.returnArrow);
    // Year plate 1970 on the panel, clear sea south-east, fully in frame.
    this.year1970 = plane(1.05, 0.52, lam("nagaYear1970", () => ({ map: textPlate("naga1970", "1970", "#E8C85A", "#241A10", 130), transparent: true, opacity: 0 })));
    this.year1970.position.set(0.92, -0.82, 0.1); panel.add(this.year1970); // batch 7: above subtitle zone
    // Two sailboats on the panel sea (flat relief, south-west + south-east).
    const boatMat = lam("nagaBoatHull", () => ({ color: "#5A3A22" }));
    const sailMat = lam("nagaBoatSail", () => ({ color: "#E8E0D0" }));
    for (const [bx, by] of [[-1.02, -1.28], [1.08, -1.12]] as const) {
      const boat = new THREE.Group();
      const hull = box(0.34, 0.07, 0.05, boatMat); hull.position.y = -0.1; boat.add(hull);
      const mast = cyl(0.012, 0.012, 0.34, boatMat, 6); mast.position.y = 0.08; boat.add(mast);
      const sailShape = new THREE.Shape();
      sailShape.moveTo(0.02, -0.06); sailShape.lineTo(0.02, 0.24); sailShape.lineTo(0.2, -0.06); sailShape.closePath();
      const sail = new THREE.Mesh(new THREE.ExtrudeGeometry(sailShape, { depth: 0.02, bevelEnabled: false }), sailMat);
      boat.add(sail);
      boat.position.set(bx, by, 0.06); panel.add(boat);
    }
  }

  private buildPerpusnas() {
    const g = this.perpusnas;
    // Bright marble floor + back wall.
    const floor = plane(12, 10, lam("nagaPerpusnasFloor", () => ({ color: "#E8E0D0" })));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -1); g.add(floor);
    const wall = plane(12, 7, lam("nagaPerpusnasWall", () => ({ color: "#F0EAD8" })));
    wall.position.set(0, 3.5, -4); g.add(wall);
    // Modern bookshelves behind the etalase.
    const shelfWood = lam("nagaShelfWood", () => ({ color: "#A88858" }));
    const spineCols = ["#7A2A2A", "#2A3A5A", "#5A6A3A", "#8A6A3A", "#3A5A6A", "#C9A227"];
    for (const sx of [-2.6, 0, 2.6]) {
      const shelf = new THREE.Group();
      for (let s = 0; s < 3; s++) {
        const board = box(1.8, 0.06, 0.35, shelfWood);
        board.position.y = 0.4 + s * 0.7; shelf.add(board);
        for (let i = 0; i < 9; i++) {
          const spine = box(0.16, 0.55, 0.28, lam(`nagaSpine${sx}_${s}_${i}`, () => ({ color: spineCols[(i + s) % spineCols.length] })));
          spine.position.set(-0.75 + i * 0.19, 0.7 + s * 0.7, 0); shelf.add(spine);
        }
      }
      for (const side of [-1, 1]) {
        const post = box(0.08, 2.2, 0.35, shelfWood);
        post.position.set(side * 0.9, 1.1, 0); shelf.add(post);
      }
      shelf.position.set(sx, 0, -3.5); g.add(shelf);
    }
    // The etalase with NB 9 (centre).
    const etalase = makeEtalase();
    etalase.g.position.set(0, 0, -1); g.add(etalase.g);
    this.etalaseSpot = etalase.spot;
    // Plants at the edges. Round 2: pulled in to +/-1.9 (batch 2
    // plants at +/-2.8 were out of frame, S19 sides were empty white).
    // Round 3: pulled in to +/-0.85, z -1.0 (batch 3 the +/-1.9 plants
    // were still out of frame; the visible range ends near +/-1.15).
    for (const side of [-1, 1]) {
      const pot = cyl(0.22, 0.18, 0.4, lam("nagaPot", () => ({ color: "#8A5A3A" })), 10);
      pot.position.set(side * 0.85, 0.2, -1.0); g.add(pot);
      const plant = makeGrassTuft(120 + (side + 1) * 5, 1.4);
      plant.g.position.set(side * 0.85, 0.4, -1.0); g.add(plant.g); this.assetUpdates.push(plant.update);
    }
    // Wall pictures + floor rug (S19): the top 30% wall and bottom 25%
    // floor read as empty white in batch 3.
    const picMat = lam("nagaPicFrame", () => ({ color: "#8A6A3A" }));
    for (const px of [-1.05, 1.05]) {
      const picFrame = box(0.7, 0.9, 0.06, picMat); picFrame.position.set(px, 2.65, -3.9); g.add(picFrame);
      const picInner = plane(0.55, 0.75, lam(px < 0 ? "nagaPicInnerL" : "nagaPicInnerR",
        () => ({ map: px < 0 ? visionTex() : bannerTex() })));
      picInner.position.set(px, 2.65, -3.85); g.add(picInner);
    }
    const nasBanner = plane(0.6, 0.95, lam("nagaNasBanner", () => ({ map: bannerTex(), side: THREE.DoubleSide })));
    nasBanner.position.set(0, 2.95, -3.85); g.add(nasBanner); this.flags.push(nasBanner);
    const rugBorder = plane(2.8, 1.6, lam("nagaRugBorder", () => ({ color: "#C9A227" })));
    rugBorder.rotation.x = -Math.PI / 2; rugBorder.position.set(0, 0.015, 0.8); g.add(rugBorder);
    const rug = plane(2.6, 1.4, lam("nagaRug", () => ({ color: "#7A2A2A" })));
    rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.025, 0.8); g.add(rug);
  }

  private buildProps() {
    const g = this.props;
    // RESTAGING batch 5, S01/S02: still-life hero shot. The saved lontar
    // (makeLontar2, charred edge) rests on a red cloth on a wooden table,
    // script side tilted toward the camera; the burning puri behind.
    // Replaces the floating gold bar + jellyfish hand close-up.
    this.tableGroup = new THREE.Group();
    const tableTop = box(1.95, 0.09, 1.05, lam("nagaTableTop", () => ({ color: "#5A3A22" })));
    tableTop.position.set(0, 0.72, 0.55); this.tableGroup.add(tableTop);
    for (const [dx, dz] of [[-0.85, 0.15], [0.85, 0.15], [-0.85, 0.95], [0.85, 0.95]] as const) {
      const leg = box(0.09, 0.72, 0.09, lam("nagaTableLeg", () => ({ color: "#4A2A1A" })));
      leg.position.set(dx, 0.36, dz); this.tableGroup.add(leg);
    }
    const cloth = box(1.4, 0.04, 0.78, lam("nagaCloth", () => ({ color: "#7A2A2A" })));
    cloth.position.set(0, 0.785, 0.55); this.tableGroup.add(cloth);
    const clothTrim = box(1.44, 0.02, 0.82, lam("nagaClothTrim", () => ({ color: "#C9A227" })));
    clothTrim.position.set(0, 0.765, 0.55); this.tableGroup.add(clothTrim);
    // Foreground props on the table (batch 6: S01 lower frame was a
    // flat red/brown band): small lontar stack, oil lamp, loose leaves.
    const tableStack = makeLontar2(false, 0.9);
    tableStack.position.set(-0.64, 0.81, 0.66); tableStack.rotation.y = 0.4; this.tableGroup.add(tableStack);
    const tLampBase = cyl(0.05, 0.08, 0.11, lam("nagaTableLamp", () => ({ color: "#8A6A3A" })), 8);
    tLampBase.position.set(0.68, 0.87, 0.42); this.tableGroup.add(tLampBase);
    const tLampFlame = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.15, 8),
      new THREE.MeshBasicMaterial({ color: "#FFE8A0", transparent: true, opacity: 0.95 }));
    tLampFlame.position.set(0.68, 1.0, 0.42); tLampFlame.layers.set(NOINK); this.tableGroup.add(tLampFlame);
    this.lampFlames.push(tLampFlame);
    const looseMat = lam("nagaLooseLeaf", () => ({ map: lontarScriptTex() }));
    for (const [lx, lz, lr] of [[-0.3, 0.92, 0.3], [0.25, 0.95, -0.2], [0.55, 0.85, 0.5]] as const) {
      const loose = box(0.34, 0.012, 0.12, looseMat);
      loose.position.set(lx, 0.815, lz); loose.rotation.y = lr; this.tableGroup.add(loose);
    }
    g.add(this.tableGroup);
    this.handLontar = makeLontar2(true, 1.45);
    this.handLontar.position.set(0, 0.95, 0.5); this.handLontar.rotation.set(-0.62, 0.12, 0); // batch 7: raised, script side to camera, above subtitle
    g.add(this.handLontar);
    // S02: the capital vision shimmering above the lontar.
    this.vision = plane(1.75, 1.09, new THREE.MeshBasicMaterial({ map: visionTex(), transparent: true, opacity: 0, depthWrite: false }));
    this.vision.position.set(0, 2.12, -0.95); this.vision.layers.set(NOINK); g.add(this.vision);
    // S09/S17: the saved lontar lifted at Brandes' pointing hand.
    this.liftLontar09 = makeLontar2(true, 1.5); this.liftLontar09.position.set(0.88, 1.52, -0.3); this.liftLontar09.rotation.set(-0.5, 0.2, -0.3); g.add(this.liftLontar09);
    this.liftLontar17 = makeLontar2(true, 1.45); this.liftLontar17.position.set(0.48, 1.52, 0.2); // batch 7: inside right edge this.liftLontar17.rotation.set(-0.5, 0.2, -0.3); g.add(this.liftLontar17);
    // RESTAGING batch 5, S11a/S11b twist as a real scene (was: invisible
    // silhouette + empty stone pedestal, 55/56). S11a: Prapanca lifts the
    // lontar under a big 1365 plate. S11b: same framing, Artha lifts the
    // same lontar under 1740, Brandes standing witness at the right.
    // The person + year swap on the cut IS the twist.
    this.liftLontar11 = makeLontar2(false, 1.5);
    this.liftLontar11.rotation.set(-0.5, 0.2, -0.3); g.add(this.liftLontar11);
    this.plate11a = plane(1.0, 0.5, lam("nagaPlate1365", () => ({ map: textPlate("naga1365b", "1365", "#E8C85A", "#241A10", 130) })));
    this.plate11a.position.set(-0.4, 2.38, -0.9); g.add(this.plate11a);
    this.plate11b = plane(1.0, 0.5, lam("nagaPlate1740", () => ({ map: textPlate("naga1740b", "1740", "#E8C85A", "#241A10", 130) })));
    this.plate11b.position.set(-0.4, 2.38, -0.9); g.add(this.plate11b);
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** Camera-relative sun, frozen per shot (averaged over the shot's camera
   *  path), so the light does not swing while the camera glides. */
  private shotSun(id: number, s: { a: number; b: number }, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(L.az), el = THREE.MathUtils.degToRad(L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  /** Direction from the camera to the sun disc, so the halo disc sits at
   *  the per-shot screen spot (SUN_SPOT table). */
  private discDirFor(id: number, s: { a: number; b: number }) {
    let v = this.discCache.get(id);
    if (v) return v;
    const mid = Math.round((s.a + s.b) / 2);
    const mc = camAt(id, mid);
    const pos = new THREE.Vector3(mc.pos[0], mc.pos[1], mc.pos[2]);
    const look = new THREE.Vector3(mc.look[0], mc.look[1], mc.look[2]);
    const fwd = look.clone().sub(pos).normalize();
    const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
    const up = new THREE.Vector3().crossVectors(right, fwd);
    const th = Math.tan(THREE.MathUtils.degToRad(mc.fov / 2));
    const spot = SUN_SPOT[id] ?? { x: 0.52, y: 0.74 };
    v = fwd.clone().addScaledVector(right, spot.x * th * (1080 / 1920)).addScaledVector(up, spot.y * th).normalize();
    this.discCache.set(id, v);
    return v;
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], phase = s.light, L = LIGHTS[phase];
    const u = (f - s.a) / (s.b - s.a);
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...focusAt(id, f)), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- three.quarks dust (dust.ts): deterministic motes, re-seeded and
    // re-simulated 0 -> f on every call, so it is idempotent no matter how
    // often update() runs for one frame.
    this.dust.update(id, f, scene);
    // ---- light rig: camera-relative sun frozen per shot, two-tone uniforms, shadow fit ----
    const sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground);
    this.sun.color.set(L.sunCol);
    this.hemi.intensity = L.hemiI * (1 + 0.18 * Math.sin(t * 0.7 + 1.0));
    this.sun.intensity = L.sunI * (1 + 0.15 * Math.sin(t * 0.9));
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.fill.intensity = L.fillI;
    this.fill.color.set(L.fillCol);
    this.fill.position.copy(cam.position);
    this.fill.target.position.copy(focus);
    const rimI: Record<Phase, number> = { dawn: 0.9, day: 0.7, dusk: 1.1, grey: 0.5 };
    const rimCol: Record<Phase, string> = { dawn: "#ffd8b0", day: "#fff0d8", dusk: "#ff9040", grey: "#b8c0d0" };
    this.rim.intensity = rimI[phase];
    this.rim.color.set(rimCol[phase]);
    const camFwd = V(0, 0, -1).applyQuaternion(cam.quaternion);
    this.rim.position.copy(focus).addScaledVector(camFwd, -120).add(V(0, 40, 0));
    this.rim.target.position.copy(focus);
    // TONE shimmer (the real visible light motion: twoTone reads these uniforms, not light intensity).
    const shim = 1 + 0.15 * Math.sin(t * 0.9);
    TONE.uLitCol.value.set(...L.lit).multiplyScalar(shim);
    TONE.uShadeCol.value.set(...L.shade).multiplyScalar(shim);
    TONE.uShadeLift.value.set(...L.lift).multiplyScalar(shim);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[phase].bounce).multiplyScalar(shim); TONE.uSat.value = LOOK[phase].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, sun halo, clouds ----
    this.skyMat.map = this.skyTex[phase];
    this.sky.position.copy(cam.position);
    scene.fog = this.fog; this.fog.color.set(L.fog); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    {
      const spot = SUN_SPOT[id] ?? { x: 0.52, y: 0.74, s: 40, c: "#FFE8B0", o: 1 };
      const dir = this.discDirFor(id, s);
      this.sunHalo.g.position.copy(cam.position).addScaledVector(dir, 300);
      this.sunHalo.set(spot.s, spot.c, spot.o);
      this.sunHalo.update(t);
    }
    // ---- flags wave, asset motion ----
    const pulse = beatPulse(t);
    this.flags.forEach((fl, i) => { fl.rotation.y = Math.sin(t * 2.2 + i * 1.3) * 0.22; });
    this.assetUpdates.forEach((fn) => fn(t));
    // ---- sky life (volumetric clouds, distant islands, birds): only the
    // wide outdoor shots, never the close-ups or interiors.
    this.skyLife.visible = id === 1 || id === 3 || id === 4 || id === 5 || id === 10 || id === 14 || id === 16 || id === 17;
    // ---- environment gating (one environment per shot, all at the origin) ----
    this.puri.visible = (id >= 1 && id <= 5) || id === 17;
    this.perpus.visible = id >= 6 && id <= 9;
    this.ibukota.visible = id === 10 || id === 11 || id === 12 || id === 16;
    this.deskGroup.visible = id === 10;
    this.pondok.visible = id === 13 || id === 14;
    this.peta.visible = id === 15 || id === 18;
    this.perpusnas.visible = id === 19;
    this.props.visible = true;
    // Round 3 gates: the S17 burn marks only in S17; the gamelan only in
    // S10 and S16 (batch 3 it distracted in S11a/S11b behind the silhouette).
    this.scorch17.visible = id === 17;
    this.gamelan.visible = id === 10 || id === 16;
    // ---- fires: flicker + per-shot scale (fire grows S01 -> S04, dies in S09) ----
    for (const fire of this.fires) {
      const on = fire.shots.includes(id);
      fire.g.visible = on;
      if (!on) continue;
      let k = fire.base;
      if (id === 9) k = fire.base * (1 - 0.75 * smooth(u));
      fire.cones.forEach((cone) => {
        const fl = 1 + 0.12 * Math.sin(t * 7 + (cone.userData.ph as number)) + 0.05 * pulse;
        const sy = cone.userData.sy as number | undefined;
        if (sy !== undefined) {
          // makeFire2 tongues carry their own base scale (sxz, sy).
          const sxz = cone.userData.sxz as number;
          const kk = id === 9 ? (1 - 0.75 * smooth(u)) : 1;
          cone.scale.set(fl * sxz * kk, fl * sy * kk, fl * sxz * 0.5 * kk);
        } else {
          cone.scale.set(fl * k, fl * k, fl * k);
        }
      });
    }
    // ---- smoke: puffs rise in a loop, opacity fades with height ----
    for (const sm of this.smokes) {
      const on = sm.shots.includes(id);
      sm.g.visible = on;
      if (!on) continue;
      sm.puffs.forEach((puff, i) => {
        const k = ((t * 0.12 + (puff.userData.off as number)) % 1);
        puff.position.y = k * 2.2;
        puff.scale.setScalar(0.7 + k * 1.1);
        (puff.material as THREE.MeshBasicMaterial).opacity = (id === 1 || id === 2 || id === 16 || id === 17 ? 0.9 : 0.6) * (1 - k); // batch 7: smoke must read at mid-frame
        puff.position.x = Math.sin(t * 0.5 + i * 2.0) * 0.15;
      });
    }
    // ---- embers drift above the puri fires (S01-S05) ----
    const embersOn = id >= 1 && id <= 5;
    this.embers.forEach((e, i) => {
      e.visible = embersOn;
      if (!embersOn) return;
      const k = ((t * 0.25 + (e.userData.seed as number) * 0.13) % 1);
      e.position.set((e.userData.bx as number) + Math.sin(t * 1.5 + i) * 0.3, 0.6 + k * 2.4, -1.5 + Math.cos(t + i * 0.8) * 0.4);
      (e.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - k);
    });
    // ---- S04 explosion: ball grows with explosionPhase, debris flies out ----
    const blast = id === 4;
    const ep = explosionPhase(f);
    this.explosionBall.visible = blast;
    this.explosionCore.visible = blast;
    if (blast) {
      const k = 0.15 + ep * 0.5;
      this.explosionBall.scale.setScalar(k);
      this.explosionCore.scale.setScalar(k * 0.55);
      (this.explosionCore.material as THREE.MeshBasicMaterial).opacity = 0.95 * (1 - ep * 0.3);
    }
    this.debris.forEach((d, i) => {
      d.m.visible = blast;
      if (!blast) return;
      const k = ep;
      const p = d.dir.clone().multiplyScalar(k * 3.2);
      d.m.position.set(2.2 + p.x, 0.9 + p.y - k * k * 1.2, -2 + p.z);
      d.m.rotation.set(k * 5 + i, k * 7, k * 3);
    });
    // ---- gudang mesiu: whole S03, blown open S04 (roof off, walls tilted), ruin S05 ----
    if (id === 3) {
      this.gudang.roof.visible = true; this.gudang.roof.position.y = 1.3; this.gudang.roof.rotation.z = 0;
      this.gudang.walls.forEach((w) => { w.rotation.z = 0; });
    } else if (id === 4) {
      this.gudang.roof.visible = ep < 0.5;
      this.gudang.roof.position.y = 1.3 + ep * 2.0; this.gudang.roof.rotation.z = ep * 1.2;
      this.gudang.walls.forEach((w, i) => { w.rotation.z = (i % 2 ? 1 : -1) * ep * 0.3; });
    } else {
      this.gudang.roof.visible = false;
      this.gudang.walls.forEach((w, i) => { w.rotation.z = (i % 2 ? 1 : -1) * 0.25; });
    }
    // ---- perpus racks: left rack full S06/S07, burned S08/S09 ----
    this.perpus.children.forEach((ch) => {
      if (ch.name === "rackLeftFull") ch.visible = id === 6 || id === 7;
      if (ch.name === "rackLeftBurned") ch.visible = id === 8 || id === 9;
    });
    // ---- falling leaves from the burning racks (S07/S08) ----
    const leavesOn = id === 7 || id === 8;
    this.fallLeaves.forEach((leaf, i) => {
      leaf.visible = leavesOn;
      if (!leavesOn) return;
      const k = ((t * 0.25 + (leaf.userData.off as number)) % 1);
      leaf.position.set((leaf.userData.bx as number) + Math.sin(t * 2 + i) * 0.2, 1.6 - k * 1.5, -2.0);
      leaf.rotation.z = Math.sin(t * 3 + i * 2) * 0.5;
    });
    // ---- oil lamp flames flicker (S06, S12) ----
    this.lampFlames.forEach((fl, i) => {
      fl.scale.setScalar(1 + 0.15 * Math.sin(t * 9 + i * 3));
    });
    // ---- per-shot props ----
    // S01/S02: hand + lontar close-up; S02 adds the capital vision.
    this.tableGroup.visible = id === 1 || id === 2;
    this.handLontar.visible = id === 1 || id === 2;
    if (id === 1 || id === 2) {
      // Ember glow breathes on the charred edge: a tiny lift-and-settle
      // keeps the still life alive without moving the subject.
      this.handLontar.position.y = 0.95 + Math.sin(t * 1.2) * 0.006;
    }
    this.vision.visible = id === 2;
    if (id === 2) (this.vision.material as THREE.MeshBasicMaterial).opacity = 0.9 * smooth(Math.min(1, u * 2));
    // S09/S17: the lifted lontar at Brandes' pointing hand.
    this.liftLontar09.visible = id === 9;
    this.liftLontar17.visible = id === 17;
    if (id === 9) this.liftLontar09.position.y = 1.52 + 0.06 * smooth(u);
    if (id === 17) this.liftLontar17.position.y = 1.52 + 0.06 * smooth(u);
    // S11a/S11b RESTAGING: real twist scene. Prapanca + 1365 (S11a),
    // Artha + 1740 + Brandes witness (S11b), same framing, same lontar.
    this.liftLontar11.visible = id === 11 || id === 12;
    this.plate11a.visible = id === 11;
    this.plate11b.visible = id === 12;
    if (id === 11) this.liftLontar11.position.set(0.42, 1.52 + 0.05 * smooth(u), -0.1);
    if (id === 12) this.liftLontar11.position.set(0.16, 1.5 + 0.05 * smooth(u), -0.1);
    // Year plates.
    this.year1365.visible = id === 10;
    this.year1740.visible = id === 13;
    // S14: the timeline strip + the gold arrow walks 1365 -> 1740.
    // Round 2: the strip is gated to id 14 only (batch 2 it washed
    // the middle of the S13 frame behind Artha).
    this.timeline.visible = id === 14;
    this.timelineArrow.visible = id === 14;
    if (id === 14) this.timelineArrow.position.x = -0.31 + 1.29 * smooth(u);
    // S15: the gold shimmer walks Sumatra -> Papua.
    const gp = goldPhase(f);
    this.goldShimmer.visible = id === 15;
    this.routeTube.visible = id === 15;
    if (id === 15) {
      const p = this.routeCurve.getPoint(gp);
      this.goldShimmer.position.set(p.x, p.y, 0.22);
      (this.goldShimmer.material as THREE.MeshBasicMaterial).opacity = 0.7 + 0.25 * Math.sin(t * 3);
      const idx = this.routeTube.geometry.index;
      if (idx) this.routeTube.geometry.setDrawRange(0, Math.floor(idx.count * Math.max(0.02, gp) / 3) * 3);
    }
    // S18: the return line draws + the 1970 plate appears.
    const rp = returnPhase(f);
    this.returnLine.visible = id === 18;
    this.returnArrow.visible = id === 18 && rp > 0.01;
    this.year1970.visible = id === 18;
    if (id === 18) {
      const idx = this.returnLine.geometry.index;
      if (idx) this.returnLine.geometry.setDrawRange(0, Math.floor(idx.count * Math.max(0.01, rp) / 3) * 3);
      const p = this.returnCurve.getPoint(rp);
      const tan = this.returnCurve.getTangent(rp);
      this.returnArrow.position.set(p.x, p.y, 0.18);
      this.returnArrow.rotation.z = Math.atan2(tan.y, tan.x) - Math.PI / 2;
      (this.year1970.material as THREE.MeshLambertMaterial).opacity = rp;
    }
    // S19: the etalase spotlight breathes.
    if (id === 19) (this.etalaseSpot.material as THREE.MeshBasicMaterial).opacity = 0.3 + 0.08 * Math.sin(t * 1.5);
    // ---- cast: people + effects, frustum-culled, pool-flushed ----
    const st = stage(id, f, { pos: cam.position, right: new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion) });
    this.m4.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    this.frustum.setFromProjectionMatrix(this.m4);
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e = this.fx(fi++);
      e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e.use(!!p.soft);
      e.mesh.visible = true;
      e.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p.rot ?? 0); }
      e.mesh.scale.set(p.w, p.h, 1);
      fused.push(e);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();
    return focus;
  }
}
