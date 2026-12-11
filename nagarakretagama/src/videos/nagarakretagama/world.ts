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
import { FPS, SHOTS, camAt, focusAt, explosionPhase, fadePhase, goldPhase, returnPhase, smooth } from "./story";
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
  g.clearRect(0, 0, 512, 320);
  // Warm sky wash.
  const sky = g.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, "rgba(232,216,168,0.95)"); sky.addColorStop(1, "rgba(200,160,90,0.95)");
  g.fillStyle = sky; g.fillRect(0, 0, 512, 320);
  // Brick wall across the bottom.
  g.fillStyle = "#8A3A22"; g.fillRect(0, 220, 512, 100);
  g.fillStyle = "#6A2A1A";
  for (let y = 228; y < 320; y += 16) for (let x = (y % 32 ? 0 : 20); x < 512; x += 40) g.fillRect(x, y, 36, 4);
  // Candi bentar: two stepped pillars in the middle.
  g.fillStyle = "#7A3220";
  g.fillRect(206, 120, 42, 100); g.fillRect(264, 120, 42, 100);
  g.fillRect(196, 100, 62, 20); g.fillRect(254, 100, 62, 20);
  g.fillRect(206, 84, 42, 16); g.fillRect(264, 84, 42, 16);
  // Palace roof behind, ijuk dark.
  g.fillStyle = "#3A2A1A";
  g.beginPath(); g.moveTo(120, 150); g.lineTo(256, 60); g.lineTo(392, 150); g.closePath(); g.fill();
  g.fillStyle = "#C9A227"; g.fillRect(250, 40, 12, 30);
  // Gold banners on both sides.
  g.fillStyle = "#C9A227";
  g.fillRect(60, 90, 10, 130); g.fillRect(442, 90, 10, 130);
  g.fillStyle = "#7A2A2A";
  g.beginPath(); g.moveTo(70, 95); g.lineTo(110, 110); g.lineTo(70, 125); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(442, 95); g.lineTo(402, 110); g.lineTo(442, 125); g.closePath(); g.fill();
  // Beringin crowns.
  g.fillStyle = "#5A6A3A";
  g.beginPath(); g.arc(90, 200, 42, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(430, 205, 38, 0, Math.PI * 2); g.fill();
});
// Old paper map of Nusantara, drawn from code (island shapes are a
// simplified design reference, never pasted). Canvas 1024x640. Paper
// #E8D8A8, islands green #5A7A3A, sea deep blue #2A4A6A, gold route.
// Sumatra runs diagonally down the left, Java small centre-left,
// Kalimantan centre, Sulawesi centre-right, Papua big on the right.
// Labels SUMATRA (left) and PAPUA (right) sit clear of the subtitle band.
const nusantaraMapTex = () => ctex("nagaMap", 1024, 640, (g) => {
  g.fillStyle = "#E8D8A8"; g.fillRect(0, 0, 1024, 640);
  // Sea: deep blue wash with lighter swell marks.
  g.fillStyle = "#2A4A6A"; g.fillRect(0, 0, 1024, 640);
  g.strokeStyle = "rgba(232,216,168,0.25)"; g.lineWidth = 2;
  [[180, 120], [520, 90], [850, 140], [300, 520], [700, 540], [920, 480]].forEach(([x, y]) => {
    g.beginPath(); g.moveTo(x - 18, y); g.quadraticCurveTo(x, y - 10, x + 18, y); g.stroke();
  });
  const island = (pts: [number, number][]) => {
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath(); g.fillStyle = "#5A7A3A"; g.fill();
    g.strokeStyle = "#3A5A2A"; g.lineWidth = 3; g.stroke();
  };
  // Sumatra: long diagonal island, top-left to bottom-centre-left.
  island([[120, 90], [190, 110], [230, 180], [250, 260], [230, 340], [190, 400], [150, 380], [130, 300], [110, 200], [105, 130]]);
  // Java: small long island centre-left.
  island([[330, 380], [470, 375], [520, 395], [470, 410], [340, 410]]);
  // Kalimantan: big centre island.
  island([[430, 180], [540, 170], [600, 220], [590, 300], [520, 340], [450, 300], [420, 240]]);
  // Sulawesi: K-shaped, centre-right.
  island([[640, 200], [690, 190], [700, 240], [730, 260], [700, 290], [660, 270], [640, 240]]);
  // Papua: big island right, bird-head shape.
  island([[780, 220], [900, 200], [970, 240], [950, 300], [880, 320], [800, 300], [760, 260]]);
  // Small islands: Bali, Lombok, Maluku dots.
  [[540, 425], [575, 428], [610, 425]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 10, 6, 0, 0, Math.PI * 2); g.fill(); g.stroke(); });
  [[720, 330], [750, 350], [700, 380]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 7, 5, 0, 0, Math.PI * 2); g.fill(); g.stroke(); });
  // Labels.
  g.fillStyle = "#E8D8A8"; g.textAlign = "center";
  g.font = "800 40px Poppins, sans-serif";
  g.fillText("SUMATRA", 175, 480);
  g.fillText("PAPUA", 875, 390);
  g.font = "800 28px Poppins, sans-serif";
  g.fillText("JAWA", 425, 360);
  g.fillText("KALIMANTAN", 510, 150);
  g.fillText("SULAWESI", 685, 170);
  // Compass rose, low in the south sea, clear of the subtitle word zone.
  g.strokeStyle = "#E8D8A8"; g.lineWidth = 3;
  g.beginPath(); g.arc(880, 520, 36, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(880, 484); g.lineTo(880, 556); g.moveTo(844, 520); g.lineTo(916, 520); g.stroke();
  g.beginPath(); g.moveTo(880, 492); g.lineTo(890, 520); g.lineTo(880, 548); g.lineTo(870, 520); g.closePath();
  g.fillStyle = "#E8D8A8"; g.fill();
  g.font = "800 20px Poppins, sans-serif"; g.fillText("N", 880, 476);
  // Double border frame.
  g.strokeStyle = "#5A4A30"; g.lineWidth = 3; g.strokeRect(12, 12, 1000, 616);
  g.lineWidth = 1; g.strokeRect(20, 20, 984, 600);
  // Vignette + speckles so the parchment is textured, never flat white.
  const vig = g.createRadialGradient(512, 320, 200, 512, 320, 620);
  vig.addColorStop(0, "rgba(90,70,40,0)"); vig.addColorStop(1, "rgba(90,70,40,0.30)");
  g.fillStyle = vig; g.fillRect(0, 0, 1024, 640);
  g.fillStyle = "rgba(90,70,40,0.08)";
  for (let i = 0; i < 400; i++) g.fillRect((i * 173) % 1024, (i * 311) % 640, 2, 2);
});
// Sun halo spot per shot (x, y = screen position 0..1, s = size, c = colour, o = opacity).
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
// Lontar leaf bundle: a stack of thin palm-leaf sheets tied with string,
// one slightly charred edge (the saved copy, PROP_LONTAR_SELAMAT).
const makeLontar = (charred = false, scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const leafMat = lam("nagaLontarLeaf", () => ({ color: "#C8A868" }));
  const leafMat2 = lam("nagaLontarLeaf2", () => ({ color: "#B89858" }));
  const charMat = lam("nagaLontarChar", () => ({ color: "#5A3A22" }));
  for (let i = 0; i < 5; i++) {
    const leaf = box(0.5 * scale, 0.02, 0.16 * scale, i % 2 ? leafMat2 : leafMat);
    leaf.position.y = i * 0.025 * scale; leaf.rotation.y = (i % 2 ? 1 : -1) * 0.02;
    g.add(leaf);
  }
  if (charred) {
    const edge = box(0.06 * scale, 0.12 * scale, 0.16 * scale, charMat);
    edge.position.set(0.24 * scale, 0.06 * scale, 0); g.add(edge);
  }
  const tie = cyl(0.012, 0.012, 0.2 * scale, lam("nagaLontarTie", () => ({ color: "#7A5A2A" })), 6);
  tie.rotation.x = Math.PI / 2; tie.position.y = 0.06 * scale; g.add(tie);
  // Round 2: a visible RED tie band around the middle of the stack, so the
  // lifted lontar (S09/S17) reads as a bound stack, not a comb/rake of
  // thin leaf edges when tilted toward the camera.
  // Round 3: band bigger (0.58 wide, 0.07 thick) + thin dark groove lines
  // on both long side faces + alternating leaf tones; batch 3 the tilted
  // stack still read as one solid gold bar (the band was only a small
  // dark dot, the flat top leaf a slab).
  const grooveMat = lam("nagaLontarGroove", () => ({ color: "#3A2A1A" }));
  for (let i = 0; i < 4; i++) {
    for (const side of [-1, 1]) {
      const gr = box(0.46 * scale, 0.008, 0.004, grooveMat);
      gr.position.set(0, (i * 0.025 + 0.012) * scale, side * 0.081 * scale);
      g.add(gr);
    }
  }
  const band = box(0.58 * scale, 0.07 * scale, 0.2 * scale, lam("nagaLontarBand", () => ({ color: "#A02020" })));
  band.position.y = 0.05 * scale; g.add(band);
  return g;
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
// One flame: 3 opaque cones side by side + 2 side tongues + a soft glow
// disc, basic material (emissive, blooms), flickers by scale in update().
// Round 3: the cones are OPAQUE and offset sideways (not nested and
// transparent): batch 3 the brick wall showed through the outer cone and
// the nested cluster read as one smooth traffic cone. The flicker scales
// each cone in place (update scales the mesh, not its position), so the
// offsets survive.
const makeFire = (s = 1): { g: THREE.Group; cones: THREE.Mesh[] } => {
  const g = new THREE.Group();
  const mats = [
    new THREE.MeshBasicMaterial({ color: "#C8321A" }),
    new THREE.MeshBasicMaterial({ color: "#F09028" }),
    new THREE.MeshBasicMaterial({ color: "#FFE8A0" }),
  ];
  const cones: THREE.Mesh[] = [];
  const sizes: [number, number, number][] = [[0.38, 1.05, 0], [0.26, 0.85, 0.16], [0.13, 0.6, -0.14]];
  sizes.forEach(([r, h, dx], i) => {
    const c = new THREE.Mesh(new THREE.ConeGeometry(r * s, h * s, 8), mats[i]);
    c.position.set(dx * s, (h * s) / 2, 0); c.layers.set(NOINK); c.userData.base = 1; c.userData.ph = i * 2.1;
    g.add(c); cones.push(c);
  });
  // Two side tongues, tilted outward, so the flame is an irregular
  // cluster, not one smooth cone.
  for (const side of [-1, 1]) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.2 * s, 0.65 * s, 8), mats[1]);
    c.position.set(side * 0.22 * s, 0.32 * s, 0); c.rotation.z = -side * 0.18;
    c.layers.set(NOINK); c.userData.base = 1; c.userData.ph = side * 1.3;
    g.add(c); cones.push(c);
  }
  // Soft glow disc behind the flames (not in `cones`, so it does not
  // flicker-scale with them).
  const glow = plane(1.8 * s, 1.8 * s, new THREE.MeshBasicMaterial({ map: softDiscTex(), color: "#F09028", transparent: true, opacity: 0.35, depthWrite: false }));
  glow.position.set(0, 0.55 * s, -0.12 * s); glow.layers.set(NOINK); g.add(glow);
  return { g, cones };
};
// One smoke column: 3 soft discs stacked, rising and fading in a loop.
const makeSmoke = (dark = false): { g: THREE.Group; puffs: THREE.Mesh[] } => {
  const g = new THREE.Group();
  const puffs: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const m = plane(1.2, 1.2, new THREE.MeshBasicMaterial({ map: softDiscTex(), color: dark ? "#3A3A3A" : "#8A8A8A", transparent: true, opacity: 0.4, depthWrite: false }));
    m.layers.set(NOINK); m.userData.off = i / 3;
    g.add(m); puffs.push(m);
  }
  return { g, puffs };
};
// An open palm holding the lontar (S01/S02 close-up): palm + 4 curled
// fingers + thumb, all from code, skin lambert. Round 3: the fingers are
// longer (0.22) and curl UP over the lontar's top edge (rotation.x -0.2,
// base behind the palm), so only the fingertips show above the lontar;
// the thumb grips the lontar's right edge (x 0.34). Batch 3 the fingers
// dangled below the lontar toward the camera like jellyfish (crop zoom).
// The hand itself sits BEHIND the lontar (buildProps z 0.60, y 1.16).
const makeHand = (): THREE.Group => {
  const g = new THREE.Group();
  const skin = lam("nagaHandSkin", () => ({ color: "#9A6A3A" }));
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), skin);
  palm.scale.set(1.1, 0.35, 1.3); palm.castShadow = true; g.add(palm);
  for (let i = 0; i < 4; i++) {
    const f = cyl(0.022, 0.02, 0.22, skin, 6);
    f.position.set(-0.09 + i * 0.06, 0.08, -0.02);
    f.rotation.x = -0.2; g.add(f);
  }
  const thumb = cyl(0.024, 0.022, 0.12, skin, 6);
  thumb.position.set(0.34, 0.02, 0.1); thumb.rotation.z = -0.9; g.add(thumb);
  return g;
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
  const lontar = makeLontar(true, 1.8); lontar.position.y = 0.95; lontar.rotation.y = 0.1; g.add(lontar);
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
  private handLontar!: THREE.Group; private hand!: THREE.Group; private vision!: THREE.Mesh;
  private liftLontar09!: THREE.Group; private liftLontar17!: THREE.Group;
  private origLontar!: THREE.Group; private copyLontar!: THREE.Group; private silhouette!: THREE.Group;
  private silhouetteMats: THREE.MeshBasicMaterial[] = [];
  private pedestal11!: THREE.Group; private scorch17!: THREE.Group; private gamelan!: THREE.Group;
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
    const f = makeFire(s);
    f.g.position.set(x, y, z); parent.add(f.g);
    this.fires.push({ g: f.g, cones: f.cones, base: s, shots });
  }
  private addSmoke(x: number, y: number, z: number, shots: number[], parent: THREE.Group, dark = false) {
    const s = makeSmoke(dark);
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
    this.addFire(0.35, 0, -0.5, 1.0, [1], g);
    this.addFire(1.0, 0, -2.2, 0.8, [3], g);
    this.addFire(-1.0, 0, -2.2, 0.8, [3], g);
    this.addFire(-0.3, 0, -0.7, 1.4, [5], g);
    this.addFire(1.0, 0, -0.8, 1.4, [5], g);
    // S04: real flame cones in FRONT of the powder house under the
    // blast ball, so the explosion reads as fire, not a translucent
    // dome (batch 1 cones sat at the ball position and were hidden
    // inside it).
    this.addFire(2.2, 0, -1.0, 1.6, [4], g);
    this.addFire(1.5, 0, -1.5, 1.1, [4], g);
    // Smoke columns above the fires.
    this.addSmoke(0.35, 1.2, -0.5, [1], g);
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
    const scorchMat = new THREE.MeshBasicMaterial({ color: "#1A1210", transparent: true, opacity: 0.55, depthWrite: false });
    const sc1 = plane(1.5, 1.0, scorchMat); sc1.position.set(-1.5, 1.0, -3.75); this.scorch17.add(sc1);
    const sc2 = plane(1.2, 0.9, scorchMat); sc2.position.set(1.8, 0.9, -3.75); this.scorch17.add(sc2);
    const beam = box(1.2, 0.12, 0.12, lam("nagaCharBeam", () => ({ color: "#2A1A10" })));
    beam.position.set(0.8, 0.06, -1.5); beam.rotation.y = 0.5; beam.rotation.z = 0.05; this.scorch17.add(beam);
    g.add(this.scorch17);
    this.addSmoke(0.5, 1.0, -2.0, [17], g);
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
    for (const px of [-1.0, 1.0]) {
      const pframe = box(0.7, 0.9, 0.06, panelMat); pframe.position.set(px, 2.6, -2.95); g.add(pframe);
      const pinner = plane(0.55, 0.75, lam("nagaPanelInner", () => ({ color: "#2A1A10" })));
      pinner.position.set(px, 2.6, -2.91); g.add(pinner);
      const mini = makeLontar(false, 0.7); mini.position.set(px, 2.6, -2.88); mini.rotation.z = 0.1; g.add(mini);
    }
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
    this.addFire(-1.6, 0, -1.2, 1.0, [6], g);
    this.addFire(-0.6, 0, -2.2, 1.2, [7, 8], g);
    this.addFire(0.9, 0, -2.2, 1.1, [7, 8], g);
    this.addFire(-0.6, 0, -2.2, 0.25, [9], g);
    // Smoke above the racks.
    this.addSmoke(-1.6, 1.2, -1.2, [6], g);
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
    const leaf = box(0.4, 0.015, 0.14, lam("nagaBalaiLeaf", () => ({ color: "#C8A868" })));
    leaf.position.set(-0.9, 0.18, 0); leaf.rotation.y = 0.15; this.deskGroup.add(leaf);
    // Round 3: ink script lines on the leaf, so the leaf reads as being
    // written on (batch 3 the leaf was blank and the hands never touched it).
    const deskInk = lam("nagaDeskInk", () => ({ color: "#2A1A10" }));
    for (let i = 0; i < 3; i++) {
      const iline = box(0.3, 0.004, 0.012, deskInk);
      iline.position.set(-0.9, 0.195, -0.03 + i * 0.03);
      iline.rotation.y = 0.15; this.deskGroup.add(iline);
    }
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
    this.gamelan.position.set(1.0, 0, -1.2); this.gamelan.scale.setScalar(1.25); g.add(this.gamelan);
    // Beringin tree + banners. Round 2: banners pulled in to +/-1.2
    // (batch 2 panji at +/-1.6 were cut at the frame edges in S16).
    const tree = makeNutmegTree(3.2); tree.g.position.set(2.8, 0, -3.2); g.add(tree.g); this.assetUpdates.push(tree.update);
    this.addBanner(-1.2, 0, -2.2, g);
    this.addBanner(1.2, 0, -2.2, g);
    // Incense smoke at the ceremony platform. Round 2: pulled forward
    // to z -1.8 (batch 2 smoke at z -2.5 was behind the platform and
    // invisible); dark so it reads against the wall. Round 3: LIGHT smoke
    // (dark smoke did not read against the red brick wall, batch 3) +
    // burner pots as the smoke source (the pots sit on the platform,
    // top y 0.3, so pot y 0.36).
    this.addSmoke(0.6, 0.6, -1.8, [10, 16], g, false);
    this.addSmoke(-0.6, 0.6, -1.8, [16], g, false);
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
    this.year1365.position.set(-0.6, 2.1, -1.0); this.year1365.scale.setScalar(0.65); g.add(this.year1365);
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
    const stackEmpty = makeLontar(false, 1.2); stackEmpty.position.set(-0.85, 0.16, 0); stackEmpty.rotation.y = 0.1; g.add(stackEmpty);
    const stackDone = makeLontar(false, 1.2); stackDone.position.set(0.85, 0.16, 0); stackDone.rotation.y = -0.08; g.add(stackDone);
    const workLeaf = box(0.45, 0.015, 0.15, lam("nagaWorkLeaf", () => ({ color: "#C8A868" })));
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
    this.timeline.position.set(0.1, 1.0, -1.2); this.timeline.scale.setScalar(0.52); g.add(this.timeline);
    // Gold arrow travelling the timeline (S14 only).
    const arrowGeo = new THREE.ConeGeometry(0.09, 0.3, 4);
    arrowGeo.rotateZ(-Math.PI / 2);
    this.timelineArrow = new THREE.Mesh(arrowGeo,
      new THREE.MeshBasicMaterial({ color: "#C9A227" }));
    this.timelineArrow.position.set(-0.665, 1.0, -1.1); this.timelineArrow.layers.set(NOINK); g.add(this.timelineArrow);
    // Year plate 1740 (S13 only). Round 2: lowered to y 1.6 (batch 2
    // the plate at y 2.1 was cut at the top frame edge).
    this.year1740 = plane(1.6, 0.8, lam("nagaYear1740", () => ({ map: textPlate("naga1740", "1740", "#E8C85A", "#241A10", 130) })));
    this.year1740.position.set(0, 1.6, -2.2); this.year1740.scale.setScalar(0.65); g.add(this.year1740);
  }

  private buildPeta() {
    const g = this.peta;
    // Dark table ground under the map (the map is the subject, not the sea).
    const ground = plane(30, 20, lam("nagaMapGround", () => ({ color: "#22384E" })));
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.02, -1); g.add(ground);
    // The Nusantara map, flat on the table, tilted slightly toward the camera.
    // Round 3: enlarged to 0.72 (batch 3 the 0.5 map read as a thin band,
    // ~30% of frame height, ~65% empty blue sea).
    this.mapMesh = plane(8, 5, lam("nagaMap", () => ({ map: nusantaraMapTex() })));
    this.mapMesh.rotation.x = -Math.PI / 2 + 0.12; this.mapMesh.position.set(-0.3, 0.26, -1.5);
    this.mapMesh.scale.setScalar(0.72); g.add(this.mapMesh);
    // Gold shimmer travelling Sumatra to Papua (S15). Round 2: raised
    // to y 0.33 (batch 2 it sat at 0.29, ~0.005 below the tilted map
    // surface, and was occluded by the map); bigger and brighter.
    this.goldShimmer = plane(1.2, 0.8, new THREE.MeshBasicMaterial({ map: softDiscTex(), color: "#E8C85A", transparent: true, opacity: 0.8, depthWrite: false }));
    this.goldShimmer.rotation.x = -Math.PI / 2 + 0.12; this.goldShimmer.position.set(-1.62, 0.33, -1.79); this.goldShimmer.scale.setScalar(1.8); this.goldShimmer.layers.set(NOINK); g.add(this.goldShimmer);
    // Gold return line, drawn from outside the map (top-right) to Indonesia (S18).
    // Round 2: raised to y 0.36 and thickened to 0.12 (batch 2 it sat at
    // 0.29, ~0.05 below the map surface at z -2.2, and was occluded).
    // Round 3: origin moved in to (1.9, 0.36, -2.0), length 2.4 (batch 3
    // the line at mid-frame only spanned x 1.53-2.8, outside the camera).
    const lineGeo = new THREE.BoxGeometry(2.4, 0.02, 0.12);
    lineGeo.translate(1.2, 0, 0);
    this.returnLine = new THREE.Mesh(lineGeo, new THREE.MeshBasicMaterial({ color: "#C9A227" }));
    this.returnLine.position.set(1.9, 0.36, -2.0); this.returnLine.rotation.y = -2.845; this.returnLine.layers.set(NOINK); g.add(this.returnLine);
    // Gold arrowhead at the tip of the return line (S18, moves in update()).
    const retArrowGeo = new THREE.ConeGeometry(0.12, 0.3, 4);
    retArrowGeo.rotateZ(-Math.PI / 2);
    this.returnArrow = new THREE.Mesh(retArrowGeo, new THREE.MeshBasicMaterial({ color: "#C9A227" }));
    this.returnArrow.rotation.y = -2.845; this.returnArrow.layers.set(NOINK); g.add(this.returnArrow);
    // Year plate 1970 at the end of the return line (S18 only).
    // Round 2: moved to (0, 0.33, -0.75) and shrunk to 0.8 (batch 2
    // it sat at (0.25, 0.29, -1.35) covering islands mid-map).
    // Round 3: moved to (-0.9, 0.24, -0.9), clear sea south of Java
    // (batch 3 it covered the map centre).
    this.year1970 = plane(1.2, 0.6, lam("nagaYear1970", () => ({ map: textPlate("naga1970", "1970", "#E8C85A", "#241A10", 130), transparent: true, opacity: 0 })));
    this.year1970.rotation.x = -Math.PI / 2 + 0.12; this.year1970.position.set(-0.9, 0.24, -0.9); this.year1970.scale.setScalar(0.8); g.add(this.year1970);
    // Two small sailboats on the map sea (S15/S18): the sea read as 65%
    // empty blue in batch 3; the boats give it life. They sit on the map
    // surface (y follows the tilt), clear of the islands.
    const boatMat = lam("nagaBoatHull", () => ({ color: "#5A3A22" }));
    const sailMat = lam("nagaBoatSail", () => ({ color: "#E8E0D0" }));
    for (const [bx, bz, by] of [[-2.2, -0.6, 0.16], [2.3, -0.5, 0.17]] as const) {
      const boat = new THREE.Group();
      const hull = box(0.35, 0.08, 0.12, boatMat); hull.position.y = 0.04; boat.add(hull);
      const mast = cyl(0.015, 0.015, 0.3, boatMat, 6); mast.position.y = 0.2; boat.add(mast);
      const sail = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.25, 3), sailMat);
      sail.scale.set(1, 1, 0.1); sail.position.set(0, 0.22, 0); boat.add(sail);
      boat.position.set(bx, by, bz); boat.rotation.y = 0.4; g.add(boat);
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
    for (const px of [-1.5, 1.5]) {
      const picFrame = box(0.7, 0.9, 0.06, picMat); picFrame.position.set(px, 2.8, -3.9); g.add(picFrame);
      const picInner = plane(0.55, 0.75, lam("nagaPicInner", () => ({ color: "#2A3A5A" })));
      picInner.position.set(px, 2.8, -3.85); g.add(picInner);
    }
    const rug = plane(2.6, 1.4, lam("nagaRug", () => ({ color: "#7A2A2A" })));
    rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.02, 0.8); g.add(rug);
  }

  private buildProps() {
    const g = this.props;
    // S01/S02: the saved lontar in an open palm, close to the camera.
    // Round 3: the hand sits BEHIND the lontar (z 0.60, y 1.16) so the
    // palm is hidden by the lontar and only the fingertips show over its
    // top edge; the lontar is smaller (scale 1.3) so it no longer fills
    // the whole frame width (batch 3 it spanned the full frame).
    this.hand = makeHand(); this.hand.position.set(0, 1.16, 0.6); this.hand.rotation.x = 0; g.add(this.hand);
    this.handLontar = makeLontar(true, 1.3); this.handLontar.position.set(0, 1.15, 0.8); this.handLontar.rotation.set(0.08, 0.12, -0.04); g.add(this.handLontar);
    // S02: the capital vision shimmering above the lontar. Round 2:
    // lowered to y 1.8 and enlarged to 3.0 x 1.9; batch 2 showed only
    // its bottom half (brick wall + roof triangle) in frame. Round 3:
    // shrunk to 1.7 x 1.07 and lowered to y 1.75; batch 3 only the
    // middle ~47% of the texture was in frame, so it read as a dark
    // pyramid roof + striped wall, not a capital city.
    this.vision = plane(1.7, 1.07, new THREE.MeshBasicMaterial({ map: visionTex(), transparent: true, opacity: 0, depthWrite: false }));
    this.vision.position.set(0, 1.75, -0.9); this.vision.layers.set(NOINK); g.add(this.vision);
    // S09/S17: the saved lontar lifted at Brandes' pointing hand.
    // Hand position from people.ts geom.pointHand(): canvas (505, 336)
    // at slot scale 1.1 -> world offset (+0.49, 1.52) from the slot.
    // The lontar is offset right and tilted, so it clears his face.
    // Round 2: rotation.x -0.5 so the leaf faces show to the camera
    // (batch 2 read as a comb/rake: only thin leaf edges visible).
    this.liftLontar09 = makeLontar(true, 1.5); this.liftLontar09.position.set(0.95, 1.52, -0.3); this.liftLontar09.rotation.set(-0.5, 0.2, -0.3); g.add(this.liftLontar09);
    this.liftLontar17 = makeLontar(true, 1.5); this.liftLontar17.position.set(0.95, 1.52, 0.2); this.liftLontar17.rotation.set(-0.5, 0.2, -0.3); g.add(this.liftLontar17);
    // S11: the original 1365 lontar (darker, older) fades out; the copy
    // shadow (brighter) fades in; Prapanca becomes a memory silhouette.
    // Centred on the camera look (0, 1.0, -0.8) and enlarged, so the
    // subject is in frame, not off at the left edge.
    this.origLontar = makeLontar(false, 1.8);
    this.origLontar.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) (m.material as THREE.MeshLambertMaterial).color.set("#8A6A3A"); });
    this.origLontar.position.set(0, 1.0, -0.8); this.origLontar.rotation.y = 0.2; g.add(this.origLontar);
    this.copyLontar = makeLontar(false, 1.8);
    this.copyLontar.position.set(0, 1.0, -0.8); this.copyLontar.rotation.y = 0.2; g.add(this.copyLontar);
    // Round 3: the silhouette is a REAL 3D dark figure now (seated base,
    // torso, head, writing arm), not a flat canvas plane; batch 3 the
    // plane read as a shadow on the wall. Unlit dark material, NOINK
    // layer, opacity follows the fade (0.7 x (1-fp)) in update().
    this.silhouette = new THREE.Group();
    const silMat = new THREE.MeshBasicMaterial({ color: "#1E1814", transparent: true, opacity: 0.7 });
    this.silhouetteMats = [silMat];
    const silBase = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 10), silMat);
    silBase.scale.set(1, 0.6, 0.8); silBase.position.y = 0.35; this.silhouette.add(silBase);
    const silTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.6, 10), silMat);
    silTorso.position.y = 0.85; silTorso.rotation.x = 0.15; this.silhouette.add(silTorso);
    const silHead = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), silMat);
    silHead.position.y = 1.35; this.silhouette.add(silHead);
    const silBun = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), silMat);
    silBun.position.set(0, 1.52, -0.08); this.silhouette.add(silBun);
    const silArm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.5, 8), silMat);
    silArm.position.set(0.18, 0.95, 0.3); silArm.rotation.x = 0.7; this.silhouette.add(silArm);
    this.silhouette.position.set(0, 0, -1.6);
    this.silhouette.traverse((o) => { o.layers.set(NOINK); });
    g.add(this.silhouette);
    // Round 3: a stone pedestal under the S11 lontar, so the stacks no
    // longer float in mid-air (batch 3). Gated to id 11/12 in update().
    this.pedestal11 = new THREE.Group();
    const ped = box(0.8, 1.0, 0.5, lam("nagaPedestal", () => ({ color: "#8A7A64" })));
    ped.position.y = 0.5; this.pedestal11.add(ped);
    this.pedestal11.position.set(0, 0, -0.8); g.add(this.pedestal11);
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
        cone.scale.set(fl * k, fl * k, fl * k);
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
        (puff.material as THREE.MeshBasicMaterial).opacity = 0.6 * (1 - k);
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
    this.hand.visible = id === 1 || id === 2;
    this.handLontar.visible = id === 1 || id === 2;
    if (id === 1 || id === 2) {
      const bob = Math.sin(t * 1.2) * 0.02;
      this.handLontar.position.y = 1.15 + bob;
      this.hand.position.y = 1.16 + bob;
    }
    this.vision.visible = id === 2;
    if (id === 2) (this.vision.material as THREE.MeshBasicMaterial).opacity = 0.9 * smooth(Math.min(1, u * 2));
    // S09/S17: the lifted lontar at Brandes' pointing hand.
    this.liftLontar09.visible = id === 9;
    this.liftLontar17.visible = id === 17;
    if (id === 9) this.liftLontar09.position.y = 1.52 + 0.06 * smooth(u);
    if (id === 17) this.liftLontar17.position.y = 1.52 + 0.06 * smooth(u);
    // S11a/S11b: the original fades, the copy shadow fades in, the silhouette fades.
    // fadePhase is 0 through S11a (lontar intact) and runs in S11b only.
    const fp = fadePhase(f);
    this.origLontar.visible = id === 11 || id === 12;
    this.copyLontar.visible = id === 11 || id === 12;
    this.silhouette.visible = id === 11 || id === 12;
    this.pedestal11.visible = id === 11 || id === 12;
    if (id === 11 || id === 12) {
      // Fade via scale + slight rise (the lontar dissolves like smoke):
      // the leaf meshes share lambert materials, so opacity is driven by
      // shrinking the group and lifting it instead of transparency.
      this.origLontar.scale.setScalar(1 - 0.4 * fp);
      this.origLontar.position.y = 1.0 + fp * 0.8;
      this.copyLontar.scale.setScalar(0.6 + 0.4 * fp);
      this.silhouetteMats.forEach((m) => { m.opacity = 0.7 * (1 - fp); });
    }
    // Year plates.
    this.year1365.visible = id === 10;
    this.year1740.visible = id === 13;
    // S14: the timeline strip + the gold arrow walks 1365 -> 1740.
    // Round 2: the strip is gated to id 14 only (batch 2 it washed
    // the middle of the S13 frame behind Artha).
    this.timeline.visible = id === 14;
    this.timelineArrow.visible = id === 14;
    if (id === 14) this.timelineArrow.position.x = -0.665 + 1.53 * smooth(u);
    // S15: the gold shimmer walks Sumatra -> Papua.
    const gp = goldPhase(f);
    this.goldShimmer.visible = id === 15;
    if (id === 15) {
      this.goldShimmer.position.x = -2.2 + 3.8 * gp;
      this.goldShimmer.position.z = -1.79 + 0.05 * gp;
      (this.goldShimmer.material as THREE.MeshBasicMaterial).opacity = 0.7 + 0.25 * Math.sin(t * 3);
    }
    // S18: the return line draws + the 1970 plate appears.
    const rp = returnPhase(f);
    this.returnLine.visible = id === 18;
    this.returnArrow.visible = id === 18 && rp > 0.01;
    this.year1970.visible = id === 18;
    if (id === 18) {
      this.returnLine.scale.x = Math.max(0.001, rp);
      this.returnArrow.position.set(1.9 - 0.956 * 2.4 * rp, 0.36, -2.0 + 0.292 * 2.4 * rp);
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
