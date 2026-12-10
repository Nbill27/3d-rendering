// The BLAMBANGAN world as one three.js scene: the east tip of Java
// (map of Java, the Hindu court with candi bentar, the Panarukan fort,
// the Alas Purwo forest, the Puputan Bayu battlefield, the empty
// Banyuwangi village with the 80.000-to-8.000 counter, the 1478-1771
// timeline, the Banyuwangi beach end card). All from code (boxGeometry,
// cylinders, cones, planes, canvas-painted textures). NO GLB props
// anywhere. update(id, f, camera) poses everything for shot `id` at
// frame f (pure function of id + f).
// 24-shot board 2026-12-09 (story.ts). The people are staged by
// cast.ts (stage()), never built here. Deterministic seeded layout
// (seed 20261210 from story.ts). The waves scroll, the flags wave, the
// sails billow, the clouds drift, the forest sways, the ships bob.
// Fixed landmarks (story.ts): every environment is its own group at the
// origin, gated visible per shot in update(). The sea, sky and clouds are
// the shared backdrop of every shot, so no shot is ever a flat empty frame.
//
// Environment assets live in assets.ts (fluyt ship, nutmeg tree, village
// house, volumetric cloud, volcano, spice piles, grass tufts, birds,
// distant islands, sun halo, trade table, coin stacks, capsized boat).
// This file only places them per shot. Blambangan adds two local builders
// below (makeCandiBentar, makeForestTree) for the court gate and the
// Alas Purwo forest.
import * as THREE from "three";
import { V, lam } from "./build";
import { ctex, water, grassHD, cobbleHD, rep, CLOUD_DAY, CLOUD_GOLD } from "./paint";
import { LIGHTS, LOOK, LightPreset, Phase } from "./lights";
import { beatPulse } from "./beats";
import { TONE, CHAR } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { Dust } from "./dust";
import { FPS, SHOTS, camAt, focusAt, counterPhase, clashPhase, glide, smooth } from "./story";
import {
  makeFluytShip,
  makeFishingBoat,
  makeNutmegTree,
  makeVillageHouse,
  makeCloud3D,
  makeVolcano,
  makeGrassTuft,
  makeBirds,
  makeDistantIsland,
  makeSunHalo,
  makeTradeTable,
  makeSpicePile,
  makeSack,
  makeCannon3D,
  makeCapsizedBoat,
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
// VOC flag: orange-white-blue horizontal stripes with the VOC monogram
// (big V, O left, C right) in the centre white band. One design everywhere.
const flagTex = () => ctex("blamFlag", 256, 160, (g) => {
  g.fillStyle = "#E86A20"; g.fillRect(0, 0, 256, 54);
  g.fillStyle = "#F2EEE2"; g.fillRect(0, 54, 256, 52);
  g.fillStyle = "#2A4A7A"; g.fillRect(0, 106, 256, 54);
  g.fillStyle = "#1A2433"; g.font = "800 56px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("VOC", 128, 92);
});
// Blambangan banner: dark red cloth with a gold sun (the Hindu court's
// banner, drawn from code, no real historical flag is claimed).
const bannerTex = () => ctex("blamBanner", 256, 320, (g) => {
  g.fillStyle = "#7A2A2A"; g.fillRect(0, 0, 256, 320);
  g.fillStyle = "#C9A227"; g.beginPath(); g.arc(128, 120, 52, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#C9A227"; g.lineWidth = 8;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.beginPath(); g.moveTo(128 + Math.cos(a) * 62, 120 + Math.sin(a) * 62);
    g.lineTo(128 + Math.cos(a) * 84, 120 + Math.sin(a) * 84); g.stroke();
  }
  g.fillStyle = "#F2EEE2"; g.font = "800 28px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("BLAMBANGAN", 128, 260);
});
// Old paper map of Java, rebuilt from code after the 1718 Chatelain
// "Carte de l'Isle de Java" (Wikimedia Commons, public domain; see
// ASSETS.md: the engraving is a DESIGN REFERENCE only, never pasted).
// Fix 1c (wowo 2026-12-10: "petanya jelek"): the old map was a plain
// green ellipse + a gold ellipse, no recognisable Java. The rebuild
// draws the real island shape as a coastline polygon: a long east-west
// island, fairly straight north coast, pointed west tip (Ujung Kulon),
// tapering east tip (Blambangan), more irregular south coast with
// bays; Madura as an elongated island off the north-east coast, small
// Bali east of the tip; green west grading to gold at the east tip;
// compass rose in the south sea; sea labels LAUT JAWA / SAMUDRA
// HINDIA; a darker parchment (#C8B898) with vignette + speckles, so
// the map never reads as flat bright white (the old #E8DCC0 clipped).
// Canvas 1024x640. Gold centre canvas x ~883, BLAMBANGAN label (885,192).
const javaMapTex = () => ctex("blamJavaMap", 1024, 640, (g) => {
  g.fillStyle = "#C8B898"; g.fillRect(0, 0, 1024, 640);
  // Coastline polygon, clockwise from the west tip along the north
  // coast to the east tip, back along the south coast.
  const coast: [number, number][] = [
    [50, 310], [90, 285], [140, 278], [200, 272], [260, 268], [320, 270],
    [380, 262], [440, 266], [500, 260], [560, 264], [620, 258], [680, 262],
    [740, 256], [800, 260], [860, 268], [910, 272], [950, 305],
    [940, 330], [890, 345], [830, 352], [770, 348], [710, 358], [650, 350],
    [590, 362], [530, 355], [470, 365], [410, 358], [350, 368], [290, 360],
    [230, 370], [170, 362], [110, 350], [60, 335],
  ];
  const island = () => {
    g.beginPath(); g.moveTo(coast[0][0], coast[0][1]);
    for (let i = 1; i < coast.length; i++) g.lineTo(coast[i][0], coast[i][1]);
    g.closePath();
  };
  // Island fill: green west grading to gold at the east tip (gold
  // from canvas x ~817, the eastern ~15 percent).
  const grad = g.createLinearGradient(60, 0, 950, 0);
  grad.addColorStop(0, "#6A8A5A"); grad.addColorStop(0.72, "#6A8A5A");
  grad.addColorStop(0.85, "#C9A227"); grad.addColorStop(1, "#C9A227");
  island(); g.fillStyle = grad; g.fill();
  island(); g.strokeStyle = "#5A4A30"; g.lineWidth = 4; g.stroke();
  // Madura: elongated island off the north-east coast. Centred at
  // x 700 (not 775) so it never collides with the BLAMBANGAN label.
  g.fillStyle = "#6A8A5A";
  g.beginPath(); g.ellipse(700, 205, 60, 14, -0.08, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#5A4A30"; g.lineWidth = 3; g.stroke();
  // Bali: small island east of the tip.
  g.fillStyle = "#6A8A5A";
  g.beginPath(); g.ellipse(975, 350, 22, 12, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  // Small islets north of the west half.
  [[300, 225], [340, 218], [620, 222]].forEach(([x, y]) => {
    g.beginPath(); g.ellipse(x, y, 9, 5, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  });
  // Sea labels + island labels.
  g.fillStyle = "#3A3020"; g.textAlign = "center";
  g.font = "800 34px Poppins, sans-serif";
  g.fillText("LAUT JAWA", 500, 110);
  g.fillText("SAMUDRA HINDIA", 500, 590);
  g.fillStyle = "#1A2433"; g.font = "800 44px Poppins, sans-serif";
  g.fillText("JAWA", 480, 330);
  g.fillStyle = "#7A2A2A"; g.font = "800 32px Poppins, sans-serif";
  g.fillText("BLAMBANGAN", 885, 192);
  // Leader line from the BLAMBANGAN label down to the gold tip.
  g.strokeStyle = "#7A2A2A"; g.lineWidth = 2;
  g.beginPath(); g.moveTo(888, 204); g.lineTo(895, 262); g.stroke();
  g.fillStyle = "#3A3020"; g.font = "800 28px Poppins, sans-serif";
  g.fillText("MADURA", 700, 175);
  g.fillText("BALI", 975, 388);
  // Compass rose in the south sea.
  g.strokeStyle = "#1A2433"; g.lineWidth = 3;
  g.beginPath(); g.arc(300, 500, 40, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(300, 460); g.lineTo(300, 540); g.moveTo(260, 500); g.lineTo(340, 500); g.stroke();
  g.beginPath(); g.moveTo(300, 468); g.lineTo(312, 500); g.lineTo(300, 532); g.lineTo(288, 500); g.closePath();
  g.fillStyle = "#1A2433"; g.fill();
  g.font = "800 22px Poppins, sans-serif"; g.fillText("N", 300, 452);
  // A few wave marks in the seas.
  g.strokeStyle = "rgba(58,48,32,0.45)"; g.lineWidth = 2;
  [[180, 150], [650, 130], [880, 470], [150, 470], [600, 520]].forEach(([x, y]) => {
    g.beginPath(); g.moveTo(x - 14, y); g.quadraticCurveTo(x, y - 8, x + 14, y); g.stroke();
  });
  // Double border frame.
  g.strokeStyle = "#5A4A30"; g.lineWidth = 3; g.strokeRect(12, 12, 1000, 616);
  g.lineWidth = 1; g.strokeRect(20, 20, 984, 600);
  // Vignette + speckles so the parchment is textured, never flat white.
  const vig = g.createRadialGradient(512, 320, 200, 512, 320, 620);
  vig.addColorStop(0, "rgba(90,70,40,0)"); vig.addColorStop(1, "rgba(90,70,40,0.35)");
  g.fillStyle = vig; g.fillRect(0, 0, 1024, 640);
  g.fillStyle = "rgba(90,70,40,0.08)";
  for (let i = 0; i < 400; i++) g.fillRect((i * 173) % 1024, (i * 311) % 640, 2, 2);
});
// Fix 1d (S19 only, attempt 3 of max 3): the landscape map can NEVER fill
// a portrait frame: an 8x5 map viewed top-down fills the width at only
// ~35% of the height (1b proved 28%, 1c measured 45% in pixels, both
// below the 55-60% target, with ~60% empty table). So S19 gets its own
// PORTRAIT map texture: the same Chatelain coastline polygon rotated 90
// degrees clockwise (west tip at the bottom, east tip at the top, north
// sea on the left), drawn on a 640x1024 canvas and shown on a 5x8 m
// plane, so the map fills ~100% of the frame width and ~88% of the
// height at the mid frame with no table in frame (verified with
// proj_1d.py: all labels whole inside the frame, none in the subtitle
// band). The fade is BAKED into the texture: from mid-island to the tip
// the fill is pale grey instead of gold, glow 0 the whole shot. The old
// soft-disc veil never matched the island shape and read as a small grey
// blotch in the middle of the gold, so it is hidden in S19. All labels
// stay horizontal: LAUT JAWA left sea, SAMUDRA HINDIA right sea, JAWA
// on the island, BLAMBANGAN red over the faded tip with a leader line,
// MADURA above its island, BALI right of the tip, compass rose low in
// the right sea (clear of the subtitle word zone).
const javaMapTexS19 = () => ctex("blamJavaMap19", 640, 1024, (g) => {
  g.fillStyle = "#C8B898"; g.fillRect(0, 0, 640, 1024);
  // Same coastline polygon as javaMapTex, rotated 90 deg clockwise:
  // (x, y) in the 1024x640 landscape canvas -> (y, 1024 - x) here.
  const coast: [number, number][] = [
    [50, 310], [90, 285], [140, 278], [200, 272], [260, 268], [320, 270],
    [380, 262], [440, 266], [500, 260], [560, 264], [620, 258], [680, 262],
    [740, 256], [800, 260], [860, 268], [910, 272], [950, 305],
    [940, 330], [890, 345], [830, 352], [770, 348], [710, 358], [650, 350],
    [590, 362], [530, 355], [470, 365], [410, 358], [350, 368], [290, 360],
    [230, 370], [170, 362], [110, 350], [60, 335],
  ];
  const island = () => {
    g.beginPath(); g.moveTo(coast[0][1], 1024 - coast[0][0]);
    for (let i = 1; i < coast.length; i++) g.lineTo(coast[i][1], 1024 - coast[i][0]);
    g.closePath();
  };
  // Island fill: green west (bottom) grading to PALE GREY at the east tip
  // (top): the tip has faded out, from mid-island onward.
  const grad = g.createLinearGradient(0, 1024, 0, 0);
  grad.addColorStop(0, "#6A8A5A"); grad.addColorStop(0.5, "#6A8A5A");
  grad.addColorStop(0.72, "#9A9A8E"); grad.addColorStop(1, "#8A8A8A");
  island(); g.fillStyle = grad; g.fill();
  island(); g.strokeStyle = "#5A4A30"; g.lineWidth = 4; g.stroke();
  // Madura: elongated island off the north-east coast, upper left here.
  g.fillStyle = "#6A8A5A";
  g.beginPath(); g.ellipse(205, 324, 14, 60, -0.08, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#5A4A30"; g.lineWidth = 3; g.stroke();
  // Bali: small island east of the tip, upper right here.
  g.fillStyle = "#6A8A5A";
  g.beginPath(); g.ellipse(350, 49, 12, 22, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  // Small islets north of the west half, left side here.
  [[225, 724], [218, 684], [222, 404]].forEach(([x, y]) => {
    g.beginPath(); g.ellipse(x, y, 5, 9, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  });
  // Sea + island labels, all horizontal, all whole inside the canvas.
  g.fillStyle = "#3A3020"; g.textAlign = "center";
  g.font = "800 30px Poppins, sans-serif";
  g.fillText("LAUT JAWA", 125, 512);
  g.font = "800 24px Poppins, sans-serif";
  g.fillText("SAMUDRA HINDIA", 495, 512);
  g.fillStyle = "#1A2433"; g.font = "800 34px Poppins, sans-serif";
  g.fillText("JAWA", 310, 520);
  g.fillStyle = "#7A2A2A"; g.font = "800 30px Poppins, sans-serif";
  g.fillText("BLAMBANGAN", 310, 150);
  // Leader line from the BLAMBANGAN label up to the grey tip.
  g.strokeStyle = "#7A2A2A"; g.lineWidth = 2;
  g.beginPath(); g.moveTo(312, 138); g.lineTo(308, 92); g.stroke();
  g.fillStyle = "#3A3020"; g.font = "800 26px Poppins, sans-serif";
  g.fillText("MADURA", 200, 250);
  g.fillText("BALI", 420, 80);
  // Compass rose in the south sea (right side here), low so its N stays
  // clear of the subtitle word zone (proj_1d.py).
  g.strokeStyle = "#1A2433"; g.lineWidth = 3;
  g.beginPath(); g.arc(500, 920, 40, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(500, 880); g.lineTo(500, 960); g.moveTo(460, 920); g.lineTo(540, 920); g.stroke();
  g.beginPath(); g.moveTo(500, 888); g.lineTo(512, 920); g.lineTo(500, 952); g.lineTo(488, 920); g.closePath();
  g.fillStyle = "#1A2433"; g.fill();
  g.font = "800 22px Poppins, sans-serif"; g.fillText("N", 500, 878);
  // A few wave marks in the seas.
  g.strokeStyle = "rgba(58,48,32,0.45)"; g.lineWidth = 2;
  [[150, 200], [480, 200], [150, 850], [480, 300], [150, 650]].forEach(([x, y]) => {
    g.beginPath(); g.moveTo(x - 14, y); g.quadraticCurveTo(x, y - 8, x + 14, y); g.stroke();
  });
  // Double border frame.
  g.strokeStyle = "#5A4A30"; g.lineWidth = 3; g.strokeRect(12, 12, 616, 1000);
  g.lineWidth = 1; g.strokeRect(20, 20, 600, 984);
  // Vignette + speckles so the parchment is textured, never flat white.
  const vig = g.createRadialGradient(320, 512, 200, 320, 512, 620);
  vig.addColorStop(0, "rgba(90,70,40,0)"); vig.addColorStop(1, "rgba(90,70,40,0.35)");
  g.fillStyle = vig; g.fillRect(0, 0, 640, 1024);
  g.fillStyle = "rgba(90,70,40,0.08)";
  for (let i = 0; i < 400; i++) g.fillRect((i * 173) % 640, (i * 311) % 1024, 2, 2);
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
// Soft disc texture for foam streaks and the clash dust puff.
const softDiscTex = () => ctex("blamSoftDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});

// Sun halo spot per shot (x, y = screen position 0..1, s = size, c = colour, o = opacity).
const SUN_SPOT: Record<number, { x: number; y: number; s: number; c: string; o: number }> = {
  1: { x: 0.75, y: 0.7, s: 26, c: "#FFD890", o: 1 },
  2: { x: -0.45, y: 0.7, s: 26, c: "#FFE0A0", o: 1 },
  3: { x: -0.3, y: 0.75, s: 24, c: "#FFE0A0", o: 1 },
  4: { x: 0.6, y: 0.55, s: 26, c: "#FFC870", o: 1 },
  5: { x: -0.35, y: 0.55, s: 60, c: "#FFB060", o: 1 },
  6: { x: 0.15, y: 0.6, s: 80, c: "#FF8030", o: 1 },
  7: { x: -0.5, y: 0.7, s: 24, c: "#FFE8B0", o: 1 },
  8: { x: -0.5, y: 0.7, s: 24, c: "#D8D8D8", o: 0.5 },
  9: { x: 0.45, y: 0.75, s: 24, c: "#D8D8D8", o: 0.5 },
  10: { x: -0.55, y: 0.5, s: 75, c: "#FF9040", o: 1 },
  11: { x: -0.35, y: 0.72, s: 75, c: "#FF9040", o: 1 },
  12: { x: -0.4, y: 0.7, s: 26, c: "#FFE0A0", o: 1 },
  13: { x: 0.2, y: 0.7, s: 26, c: "#FFE0A0", o: 1 },
  14: { x: -0.3, y: 0.65, s: 24, c: "#FFE0A0", o: 1 },
  15: { x: 0.6, y: 0.55, s: 18, c: "#D8D8D8", o: 0.5 },
  16: { x: -0.45, y: 0.75, s: 22, c: "#D8D8D8", o: 0.5 },
  17: { x: 0.55, y: 0.6, s: 80, c: "#FF8030", o: 1 },
  18: { x: 0.1, y: 0.7, s: 22, c: "#D8D8D8", o: 0.5 },
  19: { x: 0.5, y: 0.6, s: 16, c: "#D8D8D8", o: 0.5 },
  20: { x: -0.55, y: 0.6, s: 26, c: "#FFD890", o: 1 },
  21: { x: -0.5, y: 0.55, s: 70, c: "#FF9040", o: 1 },
  22: { x: 0.55, y: 0.6, s: 80, c: "#FF8030", o: 1 },
  23: { x: -0.4, y: 0.7, s: 26, c: "#FFE0A0", o: 1 },
  24: { x: -0.5, y: 0.55, s: 70, c: "#FF9040", o: 1 },
};

// ---------------- builders ----------------
type Ship = { g: THREE.Group; flag: THREE.Mesh; sails: THREE.Mesh[] };

// Fort (copied from the VOC build): stone walls, corner towers, cannons
// on the north wall, gate in the south wall, flag pole at the right
// third (x 0.8) so it never splits the frame centre.
// Fix 1b: the wall stone carries a cobble texture (batch 1 read as flat
// cream); the three black blob cannons are real makeCannon3D barrels +
// carriages + wheels, pointing north (away from the camera), so the
// middle one no longer reads as a black silhouette behind the PANARUKAN
// sign in S08.
const makeFort = (): { g: THREE.Group; flag: THREE.Mesh; cannons: THREE.Group[]; southWall: THREE.Mesh; pole: THREE.Mesh; gate: THREE.Mesh } => {
  const g = new THREE.Group();
  const stone = lam("blamFortStone", () => ({ color: "#8A7A64", map: rep(cobbleHD(), 2, 2) }));
  const dark = lam("blamFortDark", () => ({ color: "#5A4A3A" }));
  const walls: [number, number, number, number, number, number][] = [
    [0, 0.9, -3, 7, 1.8, 0.6], [0, 0.9, 3, 7, 1.8, 0.6], [-3.4, 0.9, 0, 0.6, 1.8, 6], [3.4, 0.9, 0, 0.6, 1.8, 6],
  ];
  let southWall!: THREE.Mesh;
  walls.forEach(([x, y, z, w, h, d], i) => { const m = box(w, h, d, stone); m.position.set(x, y, z); g.add(m); if (i === 1) southWall = m; });
  const towers: [number, number][] = [[-3.4, -3], [3.4, -3], [-3.4, 3], [3.4, 3]];
  towers.forEach(([x, z]) => { const t = cyl(0.7, 0.8, 2.6, stone, 10); t.position.set(x, 1.3, z); g.add(t); });
  const cannons: THREE.Group[] = [];
  [-2, 0, 2].forEach((x) => {
    // Fix 1c: the barrels pointed north (rotation.y PI/2, away from the
    // camera), so from the front only the muzzle disc showed: a black
    // blob (S09/S15 QA). At PI/4 the barrel angles out to sea and reads
    // as a barrel in profile (~109 px on screen in S15, verified with
    // the projection script; PI/2 was ~25 px, 0 was ~130 px but pointed
    // along the wall, which reads as stored, not manned).
    const c = makeCannon3D(); c.g.position.set(x, 1.8, -3); c.g.rotation.y = Math.PI / 4; g.add(c.g); cannons.push(c.g);
  });
  const gate = box(1.4, 1.6, 0.3, dark); gate.position.set(0, 0.8, 3.1); g.add(gate);
  const pole = cyl(0.05, 0.06, 3.4, lam("blamPole", () => ({ color: "#3A2A1A" })), 8);
  pole.position.set(0.8, 3.2, 0); g.add(pole);
  const flag = plane(1.0, 0.62, new THREE.MeshLambertMaterial({ map: flagTex(), side: THREE.DoubleSide }));
  flag.position.set(1.35, 4.5, 0); flag.layers.set(NOINK); g.add(flag);
  return { g, flag, cannons, southWall, pole, gate };
};

// Candi bentar (split gate) of the Blambangan court: two stepped stone
// towers facing each other, red-gold banners between them. Built from
// code; the shape follows the real Banyuwangi gate form (two mirrored
// stepped towers), not a copied photo.
// Fix 1b: the stone is darker with a cobble texture (batch 1 read as
// cream cardboard boxes), each tower has a clear 3-step staircase at its
// front and a pyramid capstone, and the banners sit at x +-0.5, clear of
// the towers (batch 1: the tower occluded the outer 0.15 m of each banner
// and cut "BLA" from BLAMBANGAN). The stone materials are returned so
// update() can darken the small candi in S22 (the fall).
const makeCandiBentar = (s = 1): { g: THREE.Group; banners: THREE.Mesh[]; stone: THREE.Material; stoneDark: THREE.Material } => {
  const g = new THREE.Group();
  const stone = lam("blamCandiStone", () => ({ color: "#8A7A64", map: rep(cobbleHD(), 1, 1) }));
  const stoneDark = lam("blamCandiDark", () => ({ color: "#5A4A38", map: rep(cobbleHD(), 1, 1) }));
  const banners: THREE.Mesh[] = [];
  [-1, 1].forEach((side) => {
    const tower = new THREE.Group();
    const base = box(1.0, 0.5, 0.9, stone); base.position.y = 0.25; tower.add(base);
    const mid = box(0.8, 0.7, 0.75, stone); mid.position.y = 0.85; tower.add(mid);
    const top = box(0.55, 0.6, 0.55, stoneDark); top.position.y = 1.5; tower.add(top);
    // Pyramid capstone on the tower top.
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.4, 4), stoneDark);
    cap.position.y = 2.0; cap.rotation.y = Math.PI / 4; cap.castShadow = true; tower.add(cap);
    // Three-step staircase at the front of the tower (facing the camera).
    [[0.9, 0.12, 0.55], [0.7, 0.24, 0.45], [0.5, 0.36, 0.35]].forEach(([w, y, d]) => {
      const step = box(w, 0.12, d, stoneDark); step.position.set(0, y, 0.55); tower.add(step);
    });
    tower.position.set(side * 1.3, 0, 0);
    tower.scale.setScalar(s);
    g.add(tower);
    const banner = plane(0.5, 1.4, new THREE.MeshLambertMaterial({ map: bannerTex(), side: THREE.DoubleSide }));
    banner.position.set(side * 0.5, 1.2, 0.1); banner.layers.set(NOINK);
    g.add(banner); banners.push(banner);
  });
  return { g, banners, stone, stoneDark };
};

// Alas Purwo forest tree: a tall dark-green canopy on a straight trunk,
// distinct from the nutmeg tree (rounder, lighter). Deterministic per seed.
const makeForestTree = (seed: number, h = 4.5): Asset => {
  const g = new THREE.Group();
  const trunk = lam("blamTreeTrunk", () => ({ color: "#4A3426" }));
  const leaf = lam("blamTreeLeaf", () => ({ color: "#2E5A2A" }));
  const leaf2 = lam("blamTreeLeaf2", () => ({ color: "#3A6A32" }));
  const t = cyl(0.12, 0.2, h * 0.6, trunk, 8); t.position.y = h * 0.3; g.add(t);
  const c1 = new THREE.Mesh(new THREE.SphereGeometry(h * 0.32, 10, 8), leaf);
  c1.position.y = h * 0.72; c1.castShadow = true; g.add(c1);
  const c2 = new THREE.Mesh(new THREE.SphereGeometry(h * 0.22, 10, 8), leaf2);
  c2.position.set(0.3, h * 0.88, 0.1); c2.castShadow = true; g.add(c2);
  const c3 = new THREE.Mesh(new THREE.SphereGeometry(h * 0.18, 10, 8), leaf);
  c3.position.set(-0.28, h * 0.85, -0.1); c3.castShadow = true; g.add(c3);
  const sway = (seed % 5) * 0.7;
  return { g, update: (tt: number) => { g.rotation.z = Math.sin(tt * 0.7 + sway) * 0.02; } };
};

// A war spear: straight wooden shaft + iron tip, stuck in the ground or
// held. The fight poses (people.ts "fight") point the right arm up; the
// spear is placed at that hand in update().
const makeSpear = (): THREE.Group => {
  const g = new THREE.Group();
  const shaft = cyl(0.03, 0.04, 2.2, lam("blamSpearWood", () => ({ color: "#6A4A2A" })), 6);
  shaft.position.y = 1.1; g.add(shaft);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.35, 6), lam("blamSpearIron", () => ({ color: "#8A8A8A" })));
  tip.position.y = 2.35; tip.castShadow = true; g.add(tip);
  return g;
};

// A war drum, upright (fix 1c, S08/S09/S15): the old drum was a bare
// cylinder lying on its side (axis along X), so from the camera it read
// as a flat red rectangle and, in S15, it covered the pejabat's legs
// from the knees down. The rebuild stands upright: a red body, a pale
// drumhead on top (an ellipse from the front, so it reads as a drum,
// not a block), dark rim rings top and bottom, and four gold straps.
// 0.7 m wide, 0.5 m tall, base at y 0.
const makeDrum = (): THREE.Group => {
  const g = new THREE.Group();
  const body = cyl(0.35, 0.35, 0.5, lam("blamDrum", () => ({ color: "#7A2A2A" })), 14);
  body.position.y = 0.25; g.add(body);
  const head = cyl(0.35, 0.35, 0.03, lam("blamDrumHead", () => ({ color: "#E8DCC0" })), 14);
  head.position.y = 0.51; g.add(head);
  const rim = lam("blamDrumRim", () => ({ color: "#4A2A1A" }));
  const headRim = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.025, 8, 16), rim);
  headRim.rotation.x = Math.PI / 2; headRim.position.y = 0.51; headRim.castShadow = true; g.add(headRim);
  const footRim = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.025, 8, 16), rim);
  footRim.rotation.x = Math.PI / 2; footRim.position.y = 0.02; footRim.castShadow = true; g.add(footRim);
  const strapMat = lam("blamDrumStrap", () => ({ color: "#C9A227" }));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const strap = box(0.05, 0.5, 0.02, strapMat);
    strap.position.set(Math.cos(a) * 0.35, 0.25, Math.sin(a) * 0.35);
    strap.rotation.y = -a + Math.PI / 2; g.add(strap);
  }
  return g;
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
  private sea: THREE.Mesh; private seaTex: THREE.Texture;
  private fgWaves!: THREE.Group;
  private peta: THREE.Group; private istana: THREE.Group; private benteng: THREE.Group;
  private hutan: THREE.Group; private medan: THREE.Group; private desa: THREE.Group;
  private timeline: THREE.Group; private pantai: THREE.Group; private pasar: THREE.Group;
  private props: THREE.Group;
  private skyLife: THREE.Group;
  private flags: THREE.Mesh[] = [];
  private sails: THREE.Mesh[] = [];
  private assetUpdates: ((t: number) => void)[] = [];
  private mainShip: Ship; private smallShips: Ship[] = []; private fishBoat: { g: THREE.Group; sails: THREE.Mesh[] };
  private fort!: { g: THREE.Group; flag: THREE.Mesh; cannons: THREE.Group[]; southWall: THREE.Mesh; pole: THREE.Mesh; gate: THREE.Mesh };
  private candi!: { g: THREE.Group; banners: THREE.Mesh[]; stone: THREE.Material; stoneDark: THREE.Material };
  private candiSmall!: { g: THREE.Group; banners: THREE.Mesh[]; stone: THREE.Material; stoneDark: THREE.Material };
  private dust = new Dust();
  private cloudGroups: { g: THREE.Group; baseY: number }[] = [];
  private counterCv!: HTMLCanvasElement; private counterTex!: THREE.CanvasTexture;
  private counterPlane!: THREE.Mesh; private lastCounter = -1;
  private counterPosts: THREE.Mesh[] = [];
  private clashPuff!: THREE.Mesh;
  private bigNumbers!: THREE.Mesh; private jawaLabel!: THREE.Mesh;
  private year1478!: THREE.Mesh; private year1771!: THREE.Mesh; private year300!: THREE.Mesh;
  private panarukanSign!: THREE.Mesh; private hari100!: THREE.Mesh;
  private puputanBanner!: THREE.Mesh; private qcard!: THREE.Mesh;
  private blamSign!: THREE.Mesh; private timelinePlane!: THREE.Mesh;
  // Fix 1b refs: map re-stage, KENAPA? card, S13 throne + panji, fort
  // corner towers, S21/S22 timeline segments + falling banner.
  private mapMesh!: THREE.Mesh; private mapMesh19!: THREE.Mesh; private mapGlow!: THREE.Mesh; private fadeVeil!: THREE.Mesh;
  private kenapaCard!: THREE.Mesh; private throne!: THREE.Group; private panji!: THREE.Group;
  private fortTowers: THREE.Mesh[] = [];
  private timelineLeft!: THREE.Mesh; private timelineRight!: THREE.Mesh;
  private year1478b!: THREE.Mesh; private year1771b!: THREE.Mesh; private fallBanner!: THREE.Group;
  // Fix 1c refs: the war drum (per-shot position), the siege tents
  // (S09 only), the beach sand material (per-shot colour in S14).
  private drum!: THREE.Group; private siegeTents: THREE.Mesh[] = [];
  private beachSandMat!: THREE.Material;
  private spears: THREE.Group[] = [];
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
      dawn: ctex("blamSky_dawn", 64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#5a6a98"); gr.addColorStop(0.55, "#7a90b8"); gr.addColorStop(0.8, "#e8b890"); gr.addColorStop(1, "#e8b890"); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); }),
      day: ctex("blamSky_day", 64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#3a5480"); gr.addColorStop(0.55, "#5a7ab0"); gr.addColorStop(0.8, "#a8c0d8"); gr.addColorStop(1, "#e8d8b8"); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); }),
      dusk: ctex("blamSky_dusk", 64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#3a3458"); gr.addColorStop(0.55, "#5a4a78"); gr.addColorStop(0.8, "#d87858"); gr.addColorStop(1, "#f09048"); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); }),
      grey: ctex("blamSky_grey", 64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#454e60"); gr.addColorStop(0.55, "#5f6a7e"); gr.addColorStop(0.8, "#8a94a4"); gr.addColorStop(1, "#9aa4b4"); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); }),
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
    // ---- sea (shared backdrop, scrolling) ----
    this.seaTex = water(); this.seaTex.wrapS = this.seaTex.wrapT = THREE.RepeatWrapping; this.seaTex.repeat.set(16, 16);
    this.sea = plane(400, 400, lam("blamSea", () => ({ color: "#6A8A9A", map: this.seaTex })));
    this.sea.rotation.x = -Math.PI / 2; this.sea.position.y = -0.05; R.add(this.sea);
    // ---- foreground waves: 5 elongated foam streaks in the near sea ----
    this.fgWaves = new THREE.Group(); R.add(this.fgWaves);
    const waveSpots: [number, number, number, number][] = [
      [-2.5, 2.8, 2.6, 0.5], [0.5, 3.4, 3.2, 0.55], [2.8, 2.6, 2.2, 0.45],
      [-1.0, 4.4, 3.8, 0.6], [1.8, 4.8, 2.8, 0.5],
    ];
    waveSpots.forEach(([x, z, w, o], i) => {
      const m = plane(w, 0.14, new THREE.MeshBasicMaterial({ map: softDiscTex(), color: "#BFE0F0", transparent: true, opacity: o, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.rotation.z = (i % 2 ? 1 : -1) * 0.08;
      m.position.set(x, 0.02 + (i % 3) * 0.01, z); m.userData.bx = x; m.layers.set(NOINK); this.fgWaves.add(m);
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
    this.peta = new THREE.Group(); this.istana = new THREE.Group(); this.benteng = new THREE.Group();
    this.hutan = new THREE.Group(); this.medan = new THREE.Group(); this.desa = new THREE.Group();
    this.timeline = new THREE.Group(); this.pantai = new THREE.Group(); this.pasar = new THREE.Group();
    this.props = new THREE.Group();
    R.add(this.peta, this.istana, this.benteng, this.hutan, this.medan, this.desa, this.timeline, this.pantai, this.pasar, this.props);
    this.buildPeta(); this.buildIstana(); this.buildBenteng(); this.buildHutan(); this.buildMedan();
    this.buildDesa(); this.buildTimeline(); this.buildPantai(); this.buildPasar(); this.buildProps();
    // ---- ships (fluyt rebuild from assets.ts) ----
    const setDefaultFlag = (sh: Ship) => {
      const m = sh.flag.material as THREE.MeshLambertMaterial;
      m.map = flagTex(); m.needsUpdate = true;
    };
    this.mainShip = makeFluytShip(1.4, true); this.mainShip.g.layers.set(NOINK);
    this.mainShip.sails.forEach((s) => s.layers.set(NOINK));
    setDefaultFlag(this.mainShip);
    this.flags.push(this.mainShip.flag); this.sails.push(...this.mainShip.sails); this.props.add(this.mainShip.g);
    for (let i = 0; i < 2; i++) {
      const s = makeFluytShip(0.7, false); s.sails.forEach((sa) => sa.layers.set(NOINK));
      setDefaultFlag(s);
      this.flags.push(s.flag); this.sails.push(...s.sails);
      this.smallShips.push(s); this.props.add(s.g);
    }
    // S24 (fix 1b): a SMALL fishing boat (jukung, one mast, one small
    // triangular sail, outrigger, no flag) instead of the VOC fluyt,
    // per the Continuity Bible (fluyt locked to S14/S15/S21).
    this.fishBoat = makeFishingBoat(); this.fishBoat.sails.forEach((sa) => sa.layers.set(NOINK));
    this.sails.push(...this.fishBoat.sails);
    this.props.add(this.fishBoat.g);
    // fort flag waves too
    this.flags.push(this.fort.flag);
  }

  // ---------------- environment builders ----------------
  private buildPeta() {
    const g = this.peta;
    // Dark table ground under the map (the map is the subject, not the sea).
    const ground = plane(30, 20, lam("blamMapGround", () => ({ color: "#2A2418" })));
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.02, -1); g.add(ground);
    // The Java map, flat on the table, tilted slightly toward the camera.
    // Fix 1b: scale 0.8 (6.4 m wide, fits the portrait frustum) and raised
    // to y 0.26 so the south edge (JAWA text) clears the table ground
    // (batch 1: the south third of the map was buried under the ground
    // plane and the island read as a thin strip). The per-shot x is set
    // in update(): S01 -1.2 (east tip + numbers in frame), S02/S03/S19 -0.5.
    // Fix 1c (wowo: peta S01/S02 terlalu terang): the map was a raw
    // MeshLambertMaterial, lit by every three.js light with no clamp
    // (day: hemi 1.5 + sun 4.4 + fill 0.7 = ~5.8x the parchment albedo,
    // so #E8DCC0 clipped to white). It is now the twoTone lam() every
    // other world material uses, so the lit value is capped by TONE
    // uLitCol (day 1.9/1.85/1.7), and the parchment is darker (#C8B898
    // in the texture) with vignette + speckles.
    this.mapMesh = plane(8, 5, lam("blamJavaMap", () => ({ map: javaMapTex() })));
    this.mapMesh.rotation.x = -Math.PI / 2 + 0.12; this.mapMesh.position.set(-0.5, 0.26, -1.5);
    this.mapMesh.scale.setScalar(0.8); g.add(this.mapMesh);
    // Fix 1d: the S19-only portrait map (5x8 m, javaMapTexS19): same
    // centre, flat on the table, non-uniform scale so the 640x1024
    // texture maps without distortion. update() shows it only in S19.
    this.mapMesh19 = plane(8, 5, lam("blamJavaMap19", () => ({ map: javaMapTexS19() })));
    this.mapMesh19.rotation.x = -Math.PI / 2; this.mapMesh19.position.set(-0.5, 0.26, -1.5);
    this.mapMesh19.scale.set(0.625, 1.6, 1); g.add(this.mapMesh19);
    // Gold glow at the east tip (Blambangan): a soft disc on the map.
    // Positioned per shot in update() (the gold tip sits at map x + 2.18).
    this.mapGlow = plane(1.6, 1.0, new THREE.MeshBasicMaterial({ map: softDiscTex(), color: "#E8C85A", transparent: true, opacity: 0.7, depthWrite: false }));
    this.mapGlow.rotation.x = -Math.PI / 2 + 0.12; this.mapGlow.position.set(1.68, 0.29, -1.5); this.mapGlow.layers.set(NOINK); g.add(this.mapGlow);
    // Grey fade veil over the east tip (S19 only): the gold tip greys out
    // across the shot, driven in update() (opacity 0 -> 0.85). Fix 1c:
    // the veil is bigger (2.0 x 1.0, so it covers the whole gold tip)
    // and darker (#6A6A6A), because in batch 1b (0.6, #8A8A8A, 1.6 x 1.0)
    // the tip still glowed bright yellow at the mid frame.
    this.fadeVeil = plane(2.0, 1.0, new THREE.MeshBasicMaterial({ map: softDiscTex(), color: "#6A6A6A", transparent: true, opacity: 0, depthWrite: false }));
    this.fadeVeil.rotation.x = -Math.PI / 2 + 0.12; this.fadeVeil.position.set(1.68, 0.3, -1.5); this.fadeVeil.layers.set(NOINK); g.add(this.fadeVeil);
    // Big numbers for S01: one canvas, "80.000" gold, "JADI" small, "8.000" pale.
    // Fix 1b: shifted left (x -0.4) so the left edge of the plane is not
    // cut by the portrait frame at the new high camera.
    this.bigNumbers = plane(2.6, 1.3, new THREE.MeshBasicMaterial({ map: ctex("blamBigNumbers", 1024, 512, (c) => {
      c.fillStyle = "#241A10"; c.fillRect(0, 0, 1024, 512);
      c.fillStyle = "rgba(255,255,255,0.06)";
      for (let i = 0; i < 40; i++) { c.fillRect((i * 97) % 1024, (i * 61) % 512, 60, 36); }
      c.textAlign = "center";
      c.fillStyle = "#E8C85A"; c.font = "800 150px Poppins, sans-serif"; c.fillText("80.000", 512, 180);
      c.fillStyle = "#F2EEE2"; c.font = "800 60px Poppins, sans-serif"; c.fillText("JADI", 512, 280);
      c.fillStyle = "#E8E0D0"; c.font = "800 150px Poppins, sans-serif"; c.fillText("8.000", 512, 450);
    }), transparent: true }));
    this.bigNumbers.position.set(-0.4, 1.9, 0.3); this.bigNumbers.layers.set(NOINK); g.add(this.bigNumbers);
    // JAWA label for S02 (kept, hidden): the map texture already says
    // JAWA at its south edge, and the floating plane read as a card in
    // the sky in batch 1. update() keeps it hidden in every shot.
    this.jawaLabel = plane(1.8, 0.9, new THREE.MeshBasicMaterial({ map: textPlate("blamJawa", "JAWA", "#F2EEE2", "#241A10"), transparent: true }));
    this.jawaLabel.position.set(0, 2.3, -1); this.jawaLabel.layers.set(NOINK); g.add(this.jawaLabel);
    // KENAPA? card for S03 (fix 1b): it never existed in batch 1, which
    // is why the shot had no card. Rises behind the warrior, driven in
    // update() (y 2.2 -> 2.7 across the first third of the shot).
    this.kenapaCard = plane(2.2, 1.1, new THREE.MeshBasicMaterial({ map: textPlate("blamKenapa", "KENAPA?", "#F2EEE2", "#241A10", 130), transparent: true }));
    this.kenapaCard.position.set(-0.4, 2.7, -1.6); this.kenapaCard.layers.set(NOINK); g.add(this.kenapaCard);
    // Grass tufts at the table edge so the map shot is not a bare board.
    // Fix 1b: moved outside the shrunken map's edges (map now spans
    // x -3.7..2.7 at cx -0.5).
    [[-4.0, 1.5], [3.6, 1.8], [-4.2, -3.2]].forEach(([x, z], i) => {
      const tuft = makeGrassTuft(31 + i * 5, 1.2); tuft.g.position.set(x, 0, z); g.add(tuft.g); this.assetUpdates.push(tuft.update);
    });
  }

  private buildIstana() {
    const g = this.istana;
    const ground = plane(30, 30, lam("blamCourtGround", () => ({ color: "#7A8A5A", map: rep(grassHD(), 8, 8) })));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; g.add(ground);
    // Candi bentar split gate at the back.
    this.candi = makeCandiBentar(1);
    this.candi.g.position.set(0, 0, -2.2); g.add(this.candi.g);
    this.candi.banners.forEach((b) => this.flags.push(b as unknown as THREE.Mesh));
    // BLAMBANGAN sign above the gate.
    this.blamSign = plane(2.2, 1.1, new THREE.MeshBasicMaterial({ map: textPlate("blamSign", "BLAMBANGAN", "#E8C85A", "#241A10"), transparent: true }));
    this.blamSign.position.set(0, 2.9, -2.2); this.blamSign.layers.set(NOINK); g.add(this.blamSign);
    // Pavilion: four posts + a pyramid roof, to the right of the gate.
    const pav = new THREE.Group();
    const post = lam("blamPavPost", () => ({ color: "#5A3A1A" }));
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => {
      const p = cyl(0.08, 0.1, 1.8, post, 8); p.position.set(x * 0.9, 0.9, z * 0.7); pav.add(p);
    });
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.6, 0.9, 4), lam("blamPavRoof", () => ({ color: "#A03028" })));
    roof.position.y = 2.2; roof.rotation.y = Math.PI / 4; roof.castShadow = true; pav.add(roof);
    pav.position.set(2.6, 0, -2.6); g.add(pav);
    // Majapahit temple for S06: a dark stepped pyramid behind the court.
    // Fix 1b: darker stone (batch 1 read as flat brown/cream boxes), one
    // more tier, a clear staircase at the front, a pyramid capstone.
    const temple = new THREE.Group();
    const stone = lam("blamTempleStone", () => ({ color: "#4A3828", map: rep(cobbleHD(), 1, 1) }));
    const stoneDark = lam("blamTempleDark", () => ({ color: "#2E2118", map: rep(cobbleHD(), 1, 1) }));
    [[3.4, 0.5, 3.0], [2.6, 1.1, 2.2], [1.8, 1.7, 1.5], [1.1, 2.2, 1.0]].forEach(([w, y, d], i) => {
      const b = box(w, 0.6, d, i >= 2 ? stoneDark : stone); b.position.y = y; temple.add(b);
    });
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.5, 4), stoneDark);
    top.position.y = 2.75; top.rotation.y = Math.PI / 4; top.castShadow = true; temple.add(top);
    [[2.6, 0.12, 0.5], [2.0, 0.24, 0.4], [1.4, 0.36, 0.3]].forEach(([w, y, d]) => {
      const step = box(w, 0.12, d, stoneDark); step.position.set(0, y, 1.7); temple.add(step);
    });
    temple.position.set(-2.8, 0, -4.5); g.add(temple);
    // 1478 plate for S06 (fix 1b: raised 2.0 to 2.8 so its bottom edge
    // clears the raja's crown).
    this.year1478 = plane(1.8, 0.9, new THREE.MeshBasicMaterial({ map: textPlate("blam1478", "1478", "#E8C85A", "#241A10"), transparent: true }));
    this.year1478.position.set(0, 2.8, 0); this.year1478.layers.set(NOINK); g.add(this.year1478);
    // Throne dais for S13 (fix 1b, Istana Mataram): a raised dais, a tall
    // backed throne with gold trim and a red cushion. The sultan's slot
    // y 0.35 is the dais top; his seated butt sits at the seat top 0.48.
    this.throne = new THREE.Group();
    const throneWood = lam("blamThroneWood", () => ({ color: "#4A2A1A" }));
    const throneGold = lam("blamThroneGold", () => ({ color: "#C9A227" }));
    const throneRed = lam("blamThroneRed", () => ({ color: "#7A2A2A" }));
    const dais = box(1.6, 0.35, 1.2, lam("blamDais", () => ({ color: "#5A4A3A", map: rep(cobbleHD(), 1, 1) })));
    dais.position.set(0, 0.175, 0); this.throne.add(dais);
    const seat = box(0.75, 0.14, 0.6, throneWood); seat.position.set(0, 0.41, 0); this.throne.add(seat);
    const cushion = box(0.7, 0.08, 0.55, throneRed); cushion.position.set(0, 0.5, 0); this.throne.add(cushion);
    const back = box(0.75, 1.15, 0.1, throneWood); back.position.set(0, 1.05, -0.3); this.throne.add(back);
    const backTrim = box(0.8, 0.08, 0.12, throneGold); backTrim.position.set(0, 1.65, -0.3); this.throne.add(backTrim);
    const backCloth = box(0.6, 0.9, 0.04, throneRed); backCloth.position.set(0, 1.0, -0.24); this.throne.add(backCloth);
    [-0.4, 0.4].forEach((x) => {
      const arm = box(0.08, 0.3, 0.5, throneWood); arm.position.set(x, 0.75, 0); this.throne.add(arm);
    });
    this.throne.position.set(0.6, 0, -0.9); g.add(this.throne);
    // Blambangan panji behind the raja for S13 (fix 1b): a pole + the
    // red-gold sun banner at x -1.25, clear of the raja's crown.
    this.panji = new THREE.Group();
    const panjiPole = cyl(0.05, 0.06, 2.6, lam("blamPanjiPole", () => ({ color: "#3A2A1A" })), 8);
    panjiPole.position.set(0, 1.3, 0); this.panji.add(panjiPole);
    const panjiBanner = plane(0.9, 1.4, new THREE.MeshLambertMaterial({ map: bannerTex(), side: THREE.DoubleSide }));
    panjiBanner.position.set(0, 1.5, 0); panjiBanner.layers.set(NOINK); this.panji.add(panjiBanner);
    this.flags.push(panjiBanner);
    this.panji.position.set(-1.25, 0, -1.2); g.add(this.panji);
    // Grass tufts + a nutmeg tree so the court is not a bare field.
    [[-3.2, 1.5], [3.2, 1.8]].forEach(([x, z], i) => {
      const tuft = makeGrassTuft(41 + i * 5, 1.1); tuft.g.position.set(x, 0, z); g.add(tuft.g); this.assetUpdates.push(tuft.update);
    });
    const tree = makeNutmegTree(3.2); tree.g.position.set(-3.4, 0, -1.2); g.add(tree.g); this.assetUpdates.push(tree.update);
  }

  private buildBenteng() {
    const g = this.benteng;
    const ground = plane(30, 30, lam("blamFortGround", () => ({ color: "#8A7A64", map: rep(cobbleHD(), 8, 8) })));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; g.add(ground);
    this.fort = makeFort();
    g.add(this.fort.g);
    // Corner towers that read in the close fort shots (fix 1b): the
    // makeFort towers at x +-3.4 are outside the frame in S08/S09/S15,
    // so a second pair sits at x +-2.0, z -2.9, gated in update().
    [-2.0, 2.0].forEach((x) => {
      const t = cyl(0.55, 0.65, 3.2, lam("blamFortStone", () => ({ color: "#8A7A64", map: rep(cobbleHD(), 2, 2) })), 10);
      t.position.set(x, 1.6, -2.9); g.add(t); this.fortTowers.push(t);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.5, 10), lam("blamFortDark", () => ({ color: "#5A4A3A" })));
      cap.position.set(x, 3.45, -2.9); cap.castShadow = true; g.add(cap); this.fortTowers.push(cap);
    });
    // Siege tents outside the wall (S09): two tall canvas tents BEHIND
    // the north wall, so their peaks show above it. Fix 1c: the old
    // tents sat at z 3.2/3.5, x +-2.0 (between the camera and the wall),
    // where the portrait frustum (half-angle ~15 deg) never reaches them
    // at that depth, so they were invisible in batch 1b. The new tents
    // are 2.6 m tall at z -4.6/-4.9, x +-1.6: the sightline over the
    // 1.8 m wall clears them by ~0.6 m, so ~0.9 m of tent peak reads
    // above the wall (verified with the projection script). Gated to
    // S09 only in update(): S15's ships sail at z -5/-5.5 right behind
    // them, and S08's beat has no siege camp.
    const tentMat = lam("blamTent", () => ({ color: "#8A7A5A" }));
    [[-1.6, -4.6], [1.6, -4.9]].forEach(([x, z]) => {
      const tent = new THREE.Mesh(new THREE.ConeGeometry(1.0, 2.6, 6), tentMat);
      tent.position.set(x, 1.3, z); tent.castShadow = true; g.add(tent); this.siegeTents.push(tent);
    });
    // War drum (fix 1c): the upright makeDrum rebuild (red body, pale
    // head, rim rings, gold straps). Position is per-shot in update():
    // S08 keeps the old spot (-0.5, 0, 1.5), where it sits in the lower
    // frame below the sultan's feet and never covered a leg; S09/S15
    // move it to (-1.6, 0, -1.5), behind-left of the sultan/pejabat,
    // so it clears every leg (verified with the projection script).
    this.drum = makeDrum(); this.drum.position.set(-0.5, 0, 1.5); g.add(this.drum);
    // Siege ladders leaning on the north wall (fix 1b: x +-1.5 to +-1.2,
    // so they are not cut at the frame edges in S08).
    [-1.2, 1.2].forEach((x) => {
      const ladder = new THREE.Group();
      const wood = lam("blamLadder", () => ({ color: "#6A4A2A" }));
      [-0.15, 0.15].forEach((dx) => {
        const rail = box(0.06, 2.4, 0.06, wood); rail.position.set(dx, 1.2, 0); ladder.add(rail);
      });
      for (let i = 0; i < 5; i++) {
        const rung = box(0.36, 0.05, 0.05, wood); rung.position.set(0, 0.4 + i * 0.4, 0); ladder.add(rung);
      }
      ladder.position.set(x, 0, -2.6); ladder.rotation.x = -0.35; g.add(ladder);
    });
    // PANARUKAN sign + 100 HARI plate.
    this.panarukanSign = plane(2.4, 1.2, new THREE.MeshBasicMaterial({ map: textPlate("blamPanarukan", "PANARUKAN", "#F2EEE2", "#241A10"), transparent: true }));
    this.panarukanSign.position.set(0, 2.6, -2.6); this.panarukanSign.layers.set(NOINK); g.add(this.panarukanSign);
    this.hari100 = plane(1.8, 0.9, new THREE.MeshBasicMaterial({ map: textPlate("blam100", "100 HARI", "#E8C85A", "#241A10"), transparent: true }));
    this.hari100.position.set(0, 2.6, 0); this.hari100.layers.set(NOINK); g.add(this.hari100);
  }

  private buildHutan() {
    const g = this.hutan;
    const ground = plane(30, 30, lam("blamForestGround", () => ({ color: "#3A5A2A", map: rep(grassHD(), 8, 8) })));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; g.add(ground);
    // Alas Purwo forest: tall trees in two rows, a path through the middle.
    const treeSpots: [number, number, number][] = [
      [-3.5, -2, 4.5], [-2.2, -4, 5.2], [2.8, -3, 4.8], [3.6, -5, 5.5],
      [-4.2, 1.5, 4.0], [4.0, 1.0, 4.2], [-1.8, -6, 5.8], [1.6, -7, 5.0],
    ];
    treeSpots.forEach(([x, z, h], i) => {
      const tree = makeForestTree(11 + i * 7, h); tree.g.position.set(x, 0, z); g.add(tree.g); this.assetUpdates.push(tree.update);
    });
    // Backdrop row (fix 1b, S10): big trees at z -12 block the sea band
    // behind the forest, so the horizon reads as forest, not sea.
    [[-6, -12, 6.5], [-3, -12.5, 7.0], [0, -12, 6.0], [3, -12.5, 7.0], [6, -12, 6.5]].forEach(([x, z, h], i) => {
      const tree = makeForestTree(91 + i * 7, h); tree.g.position.set(x, 0, z); g.add(tree.g); this.assetUpdates.push(tree.update);
    });
    // The path (fix 1b): narrowed 1.6 to 1.1 m so it stops dominating
    // the lower frame in S10/S11.
    const path = plane(1.1, 14, lam("blamPath", () => ({ color: "#8A7A5A", map: rep(cobbleHD(), 8, 8) })));
    path.rotation.x = -Math.PI / 2; path.position.set(0, 0.01, -1); g.add(path);
    // The mountain to the east (Gunung Raung/Ijen): a volcano silhouette.
    // Fix 1b: moved from (-6, 0, -9), where it was out of frame, to
    // (-2.5, 0, -10) and enlarged, so it reads at the left in S10.
    const mountain = makeVolcano(8, 5); mountain.g.position.set(-2.5, 0, -10); g.add(mountain.g); this.assetUpdates.push(mountain.update);
    // Grass tufts along the path (fix 1b: two more, so the path edges
    // are not bare yellow in S11).
    [[-1.2, 2.5], [1.3, 3.0], [-1.0, -3.5], [-1.4, 0.5], [1.5, -1.0]].forEach(([x, z], i) => {
      const tuft = makeGrassTuft(51 + i * 5, 1.1); tuft.g.position.set(x, 0, z); g.add(tuft.g); this.assetUpdates.push(tuft.update);
    });
  }

  private buildMedan() {
    const g = this.medan;
    const ground = plane(30, 30, lam("blamFieldGround", () => ({ color: "#7A6A4A", map: rep(grassHD(), 8, 8) })));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; g.add(ground);
    // Spears stuck in the ground + round shields, the battlefield litter.
    // Fix 1b: the outer spears move inward so the shields (at spear x
    // + 0.4) are not cut at the frame edges in S16/S17.
    [[-1.5, -1.5, 0.2], [-0.9, -2.2, -0.3], [1.2, -1.8, 0.4], [1.9, 0.5, -0.2]].forEach(([x, z, tilt], i) => {
      const spear = makeSpear(); spear.position.set(x, 0, z); spear.rotation.z = tilt; g.add(spear);
      if (i % 2 === 0) {
        const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.06, 12), lam("blamShield", () => ({ color: "#7A2A2A" })));
        shield.rotation.x = Math.PI / 2 - 0.3; shield.position.set(x + 0.4, 0.35, z + 0.3); shield.castShadow = true; g.add(shield);
      }
    });
    // Hill + tree backdrop (fix 1b, S16/S17): blocks the sea band behind
    // the inland battlefield.
    [[-4, -12, 5.5], [0, -12.5, 6.0], [4, -12, 5.5]].forEach(([x, z, h], i) => {
      const tree = makeForestTree(101 + i * 7, h); tree.g.position.set(x, 0, z); g.add(tree.g); this.assetUpdates.push(tree.update);
    });
    // Clash dust puff (clashPhase drives it in update()).
    this.clashPuff = plane(1.6, 1.0, new THREE.MeshBasicMaterial({ map: softDiscTex(), color: "#D8C8A8", transparent: true, opacity: 0, depthWrite: false }));
    this.clashPuff.position.set(0, 0.8, 0); this.clashPuff.layers.set(NOINK); g.add(this.clashPuff);
    // PUPUTAN BAYU banner + 1771 plate (fix 1b: banner raised 2.5 to 3.0
    // and 1771 raised 2.0 to 2.9, so neither is crossed by a spear or a
    // helm; the S16 spear is also lowered in update()).
    this.puputanBanner = plane(2.6, 1.3, new THREE.MeshBasicMaterial({ map: textPlate("blamPuputan", "PUPUTAN BAYU", "#E8C85A", "#241A10"), transparent: true }));
    this.puputanBanner.position.set(0, 3.0, -1.5); this.puputanBanner.layers.set(NOINK); g.add(this.puputanBanner);
    this.year1771 = plane(1.8, 0.9, new THREE.MeshBasicMaterial({ map: textPlate("blam1771", "1771", "#E8C85A", "#241A10"), transparent: true }));
    this.year1771.position.set(0, 2.9, 0); this.year1771.layers.set(NOINK); g.add(this.year1771);
    // The VOC fort below the hill (small, far). Fix 1b: moved from
    // (1.5, 0, -6) scale 0.5, where it read as a flat cream wall with a
    // tiny flag, to (0.5, 0, -5) scale 0.65, so it reads as a fort.
    const smallFort = makeFort();
    smallFort.g.scale.setScalar(0.65); smallFort.g.position.set(0.5, 0, -5); g.add(smallFort.g);
  }

  private buildDesa() {
    const g = this.desa;
    const ground = plane(30, 30, lam("blamVillageGround", () => ({ color: "#7A8A5A", map: rep(grassHD(), 8, 8) })));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; g.add(ground);
    // Leaf-roofed village houses, empty in S18, alive in S05.
    // Fix 1b: moved inward (x +-2.6..3.1 to +-2.2..2.6) so the outer
    // houses are not cut at the frame edges in S05/S18.
    const houseSpots: [number, number, number, string, string][] = [
      [-2.2, -2.5, 0.9, "#C8B898", "#5A6A3A"], [2.3, -2.8, 1.0, "#E8DCC0", "#6B4A2A"],
      [-2.5, 1.2, 0.8, "#D8C8A8", "#5A6A3A"], [2.6, 0.8, 0.85, "#C8B898", "#6B4A2A"],
    ];
    houseSpots.forEach(([x, z, s, wall, roof], i) => {
      const house = makeVillageHouse(2.2 * s, 1.8 * s, 2.0 * s, { wall, roof, doorLeft: i % 2 === 0 });
      house.g.position.set(x, 0, z); house.g.rotation.y = (i % 2 ? 1 : -1) * 0.25;
      g.add(house.g); this.assetUpdates.push(house.update);
    });
    // One waringin tree alone in the middle of the empty village.
    // Fix 1b: moved from (-2.2, 0, -1.5), where it was cut at the
    // top-left corner, to (-1.6, 0, -2.0).
    const waringin = makeNutmegTree(5.0); waringin.g.position.set(-1.6, 0, -2.0); g.add(waringin.g); this.assetUpdates.push(waringin.update);
    // Overturned boat on the beach (S18 only, gated in update()).
    // Fix 1b: moved from (2.4, 0, 2.2), outside the frame, to
    // (0.7, 0, 2.4) turned toward the camera, so it reads in the
    // lower-right foreground.
    const boat = makeCapsizedBoat(); boat.g.position.set(0.7, 0, 2.4); boat.g.rotation.y = 1.1; g.add(boat.g);
    boat.g.name = "capsizedBoat";
    // Population counter board + posts (S18 only, gated in update()).
    this.counterCv = document.createElement("canvas");
    this.counterCv.width = 512; this.counterCv.height = 256;
    this.counterTex = new THREE.CanvasTexture(this.counterCv);
    // Fix 1b: the counter texture never set colorSpace, so the dark
    // #241A10 board rendered washed-out light tan (paint.ts ctex sets
    // SRGBColorSpace). The counter value logic is untouched.
    this.counterTex.colorSpace = THREE.SRGBColorSpace;
    this.counterPlane = plane(2.2, 1.1, new THREE.MeshBasicMaterial({ map: this.counterTex, transparent: true }));
    this.counterPlane.position.set(0, 1.35, 0); this.counterPlane.layers.set(NOINK); g.add(this.counterPlane);
    [-1.2, 1.2].forEach((x) => {
      const post = box(0.12, 1.4, 0.12, lam("blamCounterPost", () => ({ color: "#3A2A1A" })));
      post.position.set(x, 0.7, 0); g.add(post); this.counterPosts.push(post);
    });
    // Grass tufts so the empty village is not a bare field.
    // Fix 1b: two more, bigger, at the bottom of the frame (S05 fg).
    [[-1.5, 2.8], [1.6, 3.0], [-0.8, 3.0], [1.0, 3.2]].forEach(([x, z], i) => {
      const tuft = makeGrassTuft(61 + i * 5, i >= 2 ? 1.4 : 1.1); tuft.g.position.set(x, 0, z); g.add(tuft.g); this.assetUpdates.push(tuft.update);
    });
  }

  private buildTimeline() {
    const g = this.timeline;
    const ground = plane(30, 20, lam("blamTimelineGround", () => ({ color: "#2A2418" })));
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.02, -1); g.add(ground);
    // Dark backdrop behind the timeline (fix 1b): a large dark plane at
    // z -11 blocks the sea band that showed behind the ribbon in S21/S22.
    const backdrop = plane(24, 10, new THREE.MeshBasicMaterial({ color: "#23202A" }));
    backdrop.position.set(0, 4, -11); backdrop.layers.set(NOINK); g.add(backdrop);
    // Timeline ribbon 1478 -> 1771 (S21 only: one whole ribbon).
    this.timelinePlane = plane(6.0, 0.5, new THREE.MeshBasicMaterial({ map: ctex("blamTimeline", 1024, 128, (c) => {
      c.fillStyle = "#C9A227"; c.fillRect(0, 54, 1024, 20);
      c.fillStyle = "#F2EEE2"; c.font = "800 56px Poppins, sans-serif"; c.textAlign = "center";
      c.fillText("1478", 90, 46); c.fillText("1771", 934, 46);
      c.fillStyle = "#E8C85A"; c.beginPath(); c.arc(90, 64, 14, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(934, 64, 14, 0, Math.PI * 2); c.fill();
    }), transparent: true }));
    this.timelinePlane.position.set(0, 1.0, 0); this.timelinePlane.layers.set(NOINK); g.add(this.timelinePlane);
    // S22 broken timeline (fix 1b): the ribbon is split in two. The left
    // segment runs 1478 to ~1771 and stays level; the right piece drops
    // down and tilts (animated in update()), leaving a visible gap at
    // the 1771 end. The year texts lived at the ribbon ends (x +-3) in
    // batch 1, outside the frame, so S21 also gets big year plates.
    this.timelineLeft = plane(3.0, 0.5, new THREE.MeshBasicMaterial({ map: ctex("blamTimelineL", 512, 128, (c) => {
      c.fillStyle = "#C9A227"; c.fillRect(0, 54, 512, 20);
      c.fillStyle = "#E8C85A"; c.beginPath(); c.arc(60, 64, 14, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#C9A227"; c.beginPath(); c.arc(500, 64, 14, 0, Math.PI * 2); c.fill();
    }), transparent: true }));
    this.timelineLeft.position.set(-1.5, 1.0, 0); this.timelineLeft.layers.set(NOINK); g.add(this.timelineLeft);
    this.timelineRight = plane(1.4, 0.5, new THREE.MeshBasicMaterial({ map: ctex("blamTimelineR", 256, 128, (c) => {
      c.fillStyle = "#C9A227"; c.fillRect(0, 54, 256, 20);
      c.fillStyle = "#E8C85A"; c.beginPath(); c.arc(20, 64, 14, 0, Math.PI * 2); c.fill();
    }), transparent: true }));
    this.timelineRight.position.set(1.8, 0.35, 0.1); this.timelineRight.rotation.z = -0.45; this.timelineRight.layers.set(NOINK); g.add(this.timelineRight);
    // Big year plates for S21 (fix 1b): "1478" left, "1771" right, inside
    // the frame at the mid (both visible at f2010).
    // Fix 1c: the plates move inward (1478: -1.6 to -1.1; 1771: 1.6 to
    // 1.3). At f2010 the 1478 plate's left edge projected to screen x
    // -0.08 (cut at the left frame edge, QA batch 1b) and the 1771
    // plate's right edge to 1.04 (cut at the right edge); both are now
    // fully in frame (0.05..0.39 and 0.64..0.97, verified with the
    // projection script).
    this.year1478b = plane(1.4, 0.7, new THREE.MeshBasicMaterial({ map: textPlate("blam1478b", "1478", "#E8C85A", "#241A10", 120), transparent: true }));
    this.year1478b.position.set(-1.1, 1.9, -0.5); this.year1478b.layers.set(NOINK); g.add(this.year1478b);
    this.year1771b = plane(1.4, 0.7, new THREE.MeshBasicMaterial({ map: textPlate("blam1771b", "1771", "#E8C85A", "#241A10", 120), transparent: true }));
    this.year1771b.position.set(1.3, 1.9, -0.5); this.year1771b.layers.set(NOINK); g.add(this.year1771b);
    // Small candi bentar at the 1478 end (fix 1b: moved from (-2.6, 0,
    // -1.2), where the ship crashed into it and its banner was cut, to
    // (-1.0, 0, -1.2), inside the frame and clear of the ship path).
    this.candiSmall = makeCandiBentar(0.6);
    this.candiSmall.g.position.set(-1.0, 0, -1.2); g.add(this.candiSmall.g);
    // Falling banner for S22 (fix 1b): a pole + sun banner at the right
    // that topples across the shot, animated in update().
    this.fallBanner = new THREE.Group();
    const fbPole = cyl(0.05, 0.06, 2.6, lam("blamFallPole", () => ({ color: "#3A2A1A" })), 8);
    fbPole.position.set(0, 1.3, 0); this.fallBanner.add(fbPole);
    const fbBanner = plane(0.9, 0.6, new THREE.MeshLambertMaterial({ map: bannerTex(), side: THREE.DoubleSide }));
    fbBanner.position.set(0, 2.3, 0); fbBanner.layers.set(NOINK); this.fallBanner.add(fbBanner);
    this.flags.push(fbBanner);
    this.fallBanner.position.set(1.8, 0, -1.0); g.add(this.fallBanner);
    // 300 TAHUN plate for S22.
    this.year300 = plane(2.2, 1.1, new THREE.MeshBasicMaterial({ map: textPlate("blam300", "300 TAHUN", "#E8C85A", "#241A10"), transparent: true }));
    this.year300.position.set(0, 2.0, 0); this.year300.layers.set(NOINK); g.add(this.year300);
    // Grass tufts at the edges (fix 1b: two more, so the dark ground at
    // the bottom of S21/S22 is not bare).
    [[-3.2, 2.4], [3.2, 2.6], [-1.0, 3.0], [1.5, 2.8]].forEach(([x, z], i) => {
      const tuft = makeGrassTuft(71 + i * 5, 1.1); tuft.g.position.set(x, 0, z); g.add(tuft.g); this.assetUpdates.push(tuft.update);
    });
  }

  private buildPantai() {
    const g = this.pantai;
    // Fix 1c (S14 washout, see SCORES.md FIX ROUND 1C): the sand
    // #C8B090 rendered at 253/255 (blown out) under the day sun, and the
    // bloom pass (threshold 0.55, intensity 0.85, radius 0.8) flooded
    // the thin leg strokes with sand brightness, so the pejabat's white
    // trousers and the tentara's dark legs both merged with the sand.
    // update() darkens this material to #8A6F4A in S14 only (S24 keeps
    // the dusk sand), and Blambangan.tsx drops the S14 bloom to 0.65.
    const sandMat = lam("blamBeachSand", () => ({ color: "#C8B090" }));
    this.beachSandMat = sandMat;
    const sand = plane(30, 16, sandMat);
    sand.rotation.x = -Math.PI / 2; sand.position.set(0, -0.01, 3); g.add(sand);
    // A fishing boat far out on the sea (the fishBoat is positioned in update()).
    const birds = makeBirds(9); birds.g.position.set(0, 8, -14); g.add(birds.g); this.assetUpdates.push(birds.update);
    // Low clouds over the sea (fix 1b, S14): the skyLife clouds sit at
    // y 12-14, too high to fill the empty sky in S14, so three big low
    // clouds at y 6-8 hang over the bay in S14/S24.
    // Fix 1c: the y 6-8 clouds projected ABOVE the frame (screen y ~0.0,
    // verified with the projection script), so the sky stayed empty.
    // Lowered to y 4.5-5.5, z -8..-10: all three centres land in the
    // upper sky (screen y 0.09-0.14).
    const lowClouds: [number, number, number, number][] = [[-2.5, 5, -9, 1.2], [2.5, 5.5, -10, 1.0], [0, 4.5, -8, 0.9]];
    lowClouds.forEach(([x, y, z, s], i) => {
      const cl = makeCloud3D(111 + i * 7, CLOUD_DAY, s); cl.g.position.set(x, y, z); g.add(cl.g); this.assetUpdates.push(cl.update);
    });
    // Foreground props at the beach edge (fix 1b, S24): a fish basket
    // and a rock, so the lower frame of the end card is not bare sand.
    // Fix 1c: at z 2.6-2.8 they projected BELOW the frame (screen y
    // ~1.0, too close to the camera), so the sand stayed bare in both
    // S14 and S24. Moved out to z -1.0/-1.2, where the frustum is wider:
    // basket (-1.5, 0, -1.0), rock (1.5, 0.15, -1.2), plus two shells
    // in the near foreground (0.9, 0, 1.6) and (-0.7, 0, 1.8). All four
    // verified in frame in S14 f1305 and S24 f2315, clear of the
    // subtitle zone and, in S24, of the CTA text.
    const basket = makeSack(0.28); basket.g.position.set(-1.5, 0, -1.0); g.add(basket.g);
    const rock = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), lam("blamBeachRock", () => ({ color: "#8A8A7A" })));
    rock.scale.set(1.2, 0.6, 1.0); rock.position.set(1.5, 0.15, -1.2); rock.castShadow = true; g.add(rock);
    const shellMat = lam("blamShell", () => ({ color: "#E8DCC0" }));
    [[0.9, 1.6], [-0.7, 1.8]].forEach(([x, z]) => {
      const shell = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), shellMat);
      shell.scale.set(1.4, 0.5, 1.0); shell.position.set(x, 0.05, z); shell.castShadow = true; g.add(shell);
    });
    // Grass tufts at the beach edge.
    [[-3.0, 2.0], [3.0, 2.2]].forEach(([x, z], i) => {
      const tuft = makeGrassTuft(81 + i * 5, 1.1); tuft.g.position.set(x, 0, z); g.add(tuft.g); this.assetUpdates.push(tuft.update);
    });
  }

  private buildPasar() {
    const g = this.pasar;
    const ground = plane(30, 30, lam("blamMarketGround", () => ({ color: "#8A7A5A", map: rep(cobbleHD(), 8, 8) })));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; g.add(ground);
    // Market stalls: trade tables with colourful cloth.
    // Fix 1b: moved inward (-2.0/0.2/2.2 to -1.6/0.2/1.8) so the outer
    // stalls are not cut at the frame edges, and each table top is
    // filled with goods (batch 1: the tops were empty).
    [[-1.6, -1.5, "#A03028"], [0.2, -2.2, "#2E6A4A"], [1.8, -1.2, "#C86A1A"]].forEach(([x, z, col], i) => {
      const table = makeTradeTable(); table.g.position.set(x as number, 0, z as number); g.add(table.g); this.assetUpdates.push(table.update);
      const cloth = box(1.6, 0.08, 1.0, lam(`blamCloth${i}`, () => ({ color: col as string })));
      cloth.position.set(x as number, 0.95, z as number); g.add(cloth);
      const kinds: ("nutmeg" | "mace" | "clove")[] = ["nutmeg", "clove", "mace"];
      const pile = makeSpicePile(kinds[i], 6); pile.g.position.set((x as number) - 0.4, 1.0, (z as number) - 0.2); g.add(pile.g);
      const pile2 = makeSpicePile(kinds[(i + 1) % 3], 5); pile2.g.position.set((x as number) + 0.35, 1.0, (z as number) + 0.2); g.add(pile2.g);
      const sack = makeSack(0.22); sack.g.position.set((x as number) + 0.45, 1.0, (z as number) - 0.25); g.add(sack.g);
    });
    // Houses behind the market.
    const house = makeVillageHouse(2.4, 1.9, 2.1, { wall: "#E8DCC0", roof: "#8A3A2A", doorLeft: true }); house.g.position.set(-3.2, 0, -3.5); g.add(house.g); this.assetUpdates.push(house.update);
    const house2 = makeVillageHouse(2.2, 1.8, 2.0, { wall: "#C8B898", roof: "#5A6A3A", doorLeft: false }); house2.g.position.set(3.3, 0, -3.8); g.add(house2.g); this.assetUpdates.push(house2.update);
    // Question card for S23 (fix 1b: raised 2.2 to 2.8 so its bottom
    // edge clears the rakyat's green hat).
    this.qcard = plane(2.4, 1.2, new THREE.MeshBasicMaterial({ map: textPlate("blamQcard", "MENANG ATAU TRAGEDI?", "#F2EEE2", "#241A10", 110), transparent: true }));
    this.qcard.position.set(0, 2.8, -1.5); this.qcard.layers.set(NOINK); g.add(this.qcard);
    // Banners so the market is not a bare square (fix 1b: x +-2.6 to
    // +-1.7, so they are not cut at the top frame edges).
    [-1.7, 1.7].forEach((x) => {
      const pole = cyl(0.05, 0.06, 2.6, lam("blamMarketPole", () => ({ color: "#3A2A1A" })), 8);
      pole.position.set(x, 1.3, -1.5); g.add(pole);
      const banner = plane(0.9, 0.6, new THREE.MeshLambertMaterial({ map: bannerTex(), side: THREE.DoubleSide }));
      banner.position.set(x, 2.3, -1.5); banner.layers.set(NOINK); g.add(banner);
      this.flags.push(banner);
    });
  }

  private buildProps() {
    // Spears for the fight poses (S03/S08/S16/S17): one per fight slot,
    // positioned at the pointing hand in update().
    for (let i = 0; i < 3; i++) {
      const spear = makeSpear();
      spear.visible = false;
      this.props.add(spear); this.spears.push(spear);
    }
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
    // ---- sea scroll (waves roll from the first second) ----
    this.seaTex.offset.x = (t * 0.008) % 1; this.seaTex.offset.y = (t * 0.005) % 1;
    // ---- flags wave, sails billow, asset motion ----
    const pulse = beatPulse(t);
    this.flags.forEach((fl, i) => { fl.rotation.y = Math.sin(t * 2.2 + i * 1.3) * 0.22; });
    this.sails.forEach((sa, i) => { const k = 1 + 0.06 * Math.sin(t * 1.8 + i); sa.scale.set(k, 1, 1); });
    this.assetUpdates.forEach((fn) => fn(t));
    // ---- sky life (volumetric clouds, distant islands, birds): only the
    // wide sea/sky shots, never the close-ups or fort interiors.
    this.skyLife.visible = id === 2 || id === 5 || id === 14 || id === 15 || id === 19 || id === 20 || id === 24;
    // Fix 1b: the foam streaks sit ON the table in the map shots (they
    // are sea foam at z 2.6-4.8, inside the table area), so they are
    // hidden for S01/S02/S03/S19 and kept only for the real sea shots.
    this.fgWaves.visible = id === 5 || id === 14 || id === 15 || id === 20 || id === 24;
    this.fgWaves.children.forEach((m, i) => { m.position.x = (m.userData.bx as number) + Math.sin(t * 0.4 + i * 1.3) * 0.15; });
    // ---- environment gating (one environment per shot, all at the origin) ----
    this.peta.visible = id === 1 || id === 2 || id === 3 || id === 19;
    this.istana.visible = id === 4 || id === 6 || id === 7 || id === 12 || id === 13;
    this.benteng.visible = id === 8 || id === 9 || id === 15;
    this.hutan.visible = id === 10 || id === 11;
    this.medan.visible = id === 16 || id === 17;
    this.desa.visible = id === 5 || id === 18;
    this.timeline.visible = id === 21 || id === 22;
    this.pantai.visible = id === 14 || id === 24;
    this.pasar.visible = id === 20 || id === 23;
    this.props.visible = true;
    // ---- fort occluders: the south wall and gate hide for the close
    // fort shots, so the camera (inside the fort) never faces a flat wall.
    this.fort.southWall.visible = !(id === 8 || id === 9 || id === 15);
    this.fort.gate.visible = !(id === 8 || id === 9 || id === 15);
    // Fix 1b: the fort flag pole runs through the prajurit's head in S08,
    // so the pole + flag show only in S15 now.
    this.fort.pole.visible = id === 15;
    this.fort.flag.visible = id === 15;
    // Fix 1b: the close corner towers read only in the fort shots.
    this.fortTowers.forEach((t) => { t.visible = id === 8 || id === 9 || id === 15; });
    // Fix 1c: the siege tents show only in S09 (their beat: tents
    // outside the wall); in S15 they would stand in front of the ships
    // at z -5/-5.5, and S08's beat has no siege camp. The drum sits at
    // the old spot in S08 (-0.5, 0, 1.5: lower frame, below the sultan's
    // feet, never covered a leg) and behind-left in S09/S15 (-1.6, 0,
    // -1.5: clear of every leg, verified with the projection script).
    this.siegeTents.forEach((t) => { t.visible = id === 9; });
    if (id === 8) this.drum.position.set(-0.5, 0, 1.5);
    else this.drum.position.set(-1.6, 0, -1.5);
    // Fix 1c: the beach sand is darkened in S14 only (the day sun blew
    // it out to 253/255 and the bloom pass flooded the thin leg strokes,
    // so white trousers and dark legs both merged with the sand); S24
    // restores the dusk sand. Deterministic per frame, like the S22
    // candi darkening.
    (this.beachSandMat as THREE.MeshLambertMaterial).color.set(id === 14 ? "#8A6F4A" : "#C8B090");
    // ---- per-shot props ----
    this.bigNumbers.visible = id === 1;
    if (id === 1) {
      const k = 0.9 * (1 + 0.05 * pulse + 0.06 * Math.exp(-(((u - 0.3) * 6) ** 2))); this.bigNumbers.scale.set(k, k, 1);
    }
    // Fix 1b map re-stage: the map shifts per shot (S01 -1.2 so the east
    // tip + numbers fit, S02/S03/S19 -0.5 for the whole island), the gold
    // glow follows the east tip, and in S19 the glow fades out while the
    // grey veil fades in over the tip. The JAWA plane stays hidden (the
    // map texture already says JAWA). The KENAPA? card rises behind the
    // S03 warrior in the first third of the shot.
    // Fix 1c (wowo): S03 the warrior stood ON the map (the flat map
    // plane at y 0.26 cut through his shins): in S03 the map is now a
    // vertical wall chart (rotation.x 0, scale 0.6, centre (0, 1.7, -2.2),
    // 4.8 x 3.0 m) behind him, the warrior on the ground in front of
    // it, the KENAPA? card between them; the flat-map glow + veil hide
    // in S03 (they would float on the floor). S19: the map is bigger
    // (scale 1.0) and tilted further up (0.35 rad), and the camera
    // closes in (story.ts CAMS[19]), so the map fills ~65% of the frame
    // height instead of 28% (verified with the projection script); the
    // west end bleeds off the left edge, which is fine: the east tip is
    // the subject of this shot.
    // Fix 1d: the 1c claim did NOT hold in pixels (QA batch 1c measured
    // the map at ~45% of the frame height, labels cut at the edges, the
    // veil a small grey blotch in bright gold). Two rounds of moving the
    // camera could not beat the geometry: a landscape map in a portrait
    // frame. So in S19 the landscape map hides and mapMesh19 (portrait,
    // 5x8 m, faded tip baked into its texture) shows instead, with the
    // glow + veil hidden (glow 0 the whole shot); the camera goes
    // top-down over the map centre (story.ts CAMS[19]). S01/S02/S03 keep
    // the landscape map untouched.
    const mapX = id === 1 ? -1.2 : -0.5;
    const mapScale = id === 19 ? 1.0 : id === 3 ? 0.6 : 0.8;
    const mapTilt = id === 3 ? Math.PI / 2 : id === 19 ? 0.35 : 0.12;
    this.mapMesh.rotation.x = -Math.PI / 2 + mapTilt;
    if (id === 3) this.mapMesh.position.set(0, 1.7, -2.2);
    else this.mapMesh.position.set(mapX, 0.26, -1.5);
    this.mapMesh.scale.setScalar(mapScale);
    this.mapMesh.visible = id !== 19;
    this.mapMesh19.visible = id === 19;
    // Gold centre canvas x ~883 -> world offset 2.90 * scale from the map centre.
    const tipX = mapX + 2.90 * mapScale;
    this.mapGlow.position.x = tipX;
    this.fadeVeil.position.x = tipX;
    this.mapGlow.rotation.x = -Math.PI / 2 + (id === 19 ? 0.35 : 0.12);
    this.fadeVeil.rotation.x = -Math.PI / 2 + (id === 19 ? 0.35 : 0.12);
    this.mapGlow.visible = id !== 3 && id !== 19;
    this.fadeVeil.visible = id !== 3 && id !== 19;
    const glowMat = this.mapGlow.material as THREE.MeshBasicMaterial;
    const veilMat = this.fadeVeil.material as THREE.MeshBasicMaterial;
    if (id === 19) {
      // The gold glow is gone by mid-shot (the tip is already fading
      // when "hilang" is spoken) and the grey veil is strong by then.
      glowMat.opacity = 0.7 * (1 - smooth(Math.min(1, u * 2)));
      veilMat.opacity = 0.85 * smooth(Math.min(1, u * 1.5));
    } else {
      glowMat.opacity = 0.7;
      veilMat.opacity = 0;
    }
    this.jawaLabel.visible = false;
    this.kenapaCard.visible = id === 3;
    if (id === 3) this.kenapaCard.position.y = 2.7 - 0.5 * (1 - smooth(Math.min(1, u * 3)));
    // Fix 1b (S13, Istana Mataram): the BLAMBANGAN sign is gone, the
    // candi banners hide (they sat behind both heads), the throne dais
    // and the Blambangan panji behind the raja show instead.
    this.blamSign.visible = id === 4 || id === 12;
    this.candi.banners.forEach((b) => { b.visible = id !== 13; });
    this.throne.visible = id === 13;
    this.panji.visible = id === 13;
    this.year1478.visible = id === 6;
    this.panarukanSign.visible = id === 8;
    this.hari100.visible = id === 9;
    this.puputanBanner.visible = id === 16;
    this.year1771.visible = id === 17;
    this.year300.visible = id === 22;
    // Fix 1b: S21 keeps the whole ribbon + the big year plates; S22 uses
    // the broken two-segment ribbon and the falling banner.
    this.timelinePlane.visible = id === 21;
    this.timelineLeft.visible = id === 22;
    this.timelineRight.visible = id === 22;
    this.year1478b.visible = id === 21;
    this.year1771b.visible = id === 21;
    this.fallBanner.visible = id === 22;
    if (id === 22) {
      const k = smooth(u);
      this.timelineRight.rotation.z = -0.1 - 0.4 * k;
      this.timelineRight.position.y = 0.9 - 0.55 * k;
      // The banner topples toward the timeline centre (positive rotation
      // moves the top toward -x), so the fall stays in frame.
      this.fallBanner.rotation.z = 0.3 + 0.9 * k;
      // The candi darkens at dusk in S22 (the fall); S21 restores it.
      (this.candiSmall.stone as THREE.MeshLambertMaterial).color.set("#5A4A38");
      (this.candiSmall.stoneDark as THREE.MeshLambertMaterial).color.set("#3A2A20");
    } else {
      (this.candiSmall.stone as THREE.MeshLambertMaterial).color.set("#8A7A64");
      (this.candiSmall.stoneDark as THREE.MeshLambertMaterial).color.set("#5A4A38");
    }
    this.qcard.visible = id === 23;
    // S18 counter: 80.000 counts down to 8.000 across counterPhase.
    this.counterPlane.visible = id === 18;
    this.counterPosts.forEach((p) => { p.visible = id === 18; });
    if (id === 18) {
      const value = Math.round(80000 - 72000 * counterPhase(f));
      if (value !== this.lastCounter) {
        this.lastCounter = value;
        const g2 = this.counterCv.getContext("2d")!;
        g2.fillStyle = "#241A10"; g2.fillRect(0, 0, 512, 256);
        g2.fillStyle = "#E8C85A"; g2.font = "800 130px Poppins, sans-serif"; g2.textAlign = "center";
        g2.fillText(value.toLocaleString("id-ID"), 256, 165);
        this.counterTex.needsUpdate = true;
      }
    }
    // S18 only: the capsized boat marks the emptied village.
    this.desa.children.forEach((ch) => { if (ch.name === "capsizedBoat") ch.visible = id === 18; });
    // S16 clash dust puff (clashPhase drives it).
    this.clashPuff.visible = id === 16;
    if (id === 16) {
      const cp = clashPhase(f);
      const k = 0.5 + cp * 1.2;
      this.clashPuff.scale.set(k, k * 0.7, 1);
      (this.clashPuff.material as THREE.MeshBasicMaterial).opacity = cp > 0 ? (1 - cp) * 0.8 : 0;
      this.clashPuff.position.x = Math.sin(t * 0.8) * 0.3;
    }
    // ---- spears at the fight poses' pointing hands ----
    // Fix 1b: S03 spear 1.15 to 0.75 (the warrior moved to x 0.2, his
    // raised hand is at ~0.68); S08 spear 1.1 to 0.85 (the prajurit moved
    // to x 0.35, his hand is at ~0.83); S16 spear lowered to y -0.15 so
    // its tip (2.2) stays below the raised PUPUTAN BAYU banner (2.35).
    const fightSpots: { shot: number; x: number; y: number }[] = [
      { shot: 3, x: 0.75, y: 0.35 }, { shot: 8, x: 0.85, y: 0.35 }, { shot: 16, x: -0.15, y: -0.15 }, { shot: 17, x: 0.55, y: 0.35 },
    ];
    this.spears.forEach((sp, i) => {
      const spot = fightSpots[i];
      sp.visible = id === spot.shot;
      if (sp.visible) { sp.position.set(spot.x, spot.y, 0.2); sp.rotation.z = -0.15; }
    });
    // ---- ships per shot ----
    const bob = (i: number) => Math.sin(t * 1.4 + i * 1.7) * 0.05;
    const setFlag = (sh: Ship, tex: THREE.Texture) => {
      const m = sh.flag.material as THREE.MeshLambertMaterial;
      if (m.map !== tex) { m.map = tex; m.needsUpdate = true; }
    };
    this.mainShip.g.visible = false; this.smallShips.forEach((sh) => { sh.g.visible = false; }); this.fishBoat.g.visible = false;
    if (id === 14) {
      // VOC fluyt sails into the east Java bay, docking behind the beach.
      // Fix 1b: the path moves back to z -2.5 and stays left (x -4.5 to
      // -1.5), so the pejabat at x -0.4 never occludes it.
      // Fix 1c: that path put the ship OUT of frame at the mid (x -3.4
      // at f1305, mast at screen x -0.2): the batch 1b still has no ship
      // at all, a regression from batch 1. The path now starts at -2.5
      // (mid x -1.40, mast at screen (0.18, 0.36), hull + sails fully in
      // frame, clear of the pejabat, verified with the projection
      // script): the ship sails in from the left edge and ends centre.
      this.mainShip.g.visible = true;
      this.mainShip.g.position.set(-2.5 + 3 * glide(u), bob(0), -2.5);
      this.mainShip.g.rotation.z = Math.sin(t * 1.2) * 0.02;
      this.mainShip.g.scale.setScalar(0.8);
    } else if (id === 15) {
      // Two VOC ships in the bay BEHIND the fort wall (fix 1b): the wall
      // is at z -3, the ships at z -6/-7, so their hulls sit behind the
      // wall and only masts and sails show above it.
      // Fix 1c: at (-3, -6) and (2, -7) the mast-top sightlines crossed
      // the close corner towers (x +-2.0, z -2.9, top 3.7), so both ships
      // were fully hidden in batch 1b. The ships now sail the centre
      // gap, (-1.3, -5) and (0.3, -5.5) at scale 1.15 (mast top 2.65):
      // both mast tops clear the towers and the wall (sightline over the
      // wall at z -5 is y 1.70, mast top 2.65), verified with the
      // projection script at the mid and at the shot end.
      this.smallShips.forEach((sh, i) => {
        sh.g.visible = true; sh.g.scale.setScalar(1.15); setFlag(sh, flagTex());
        sh.g.position.set(i === 0 ? -1.3 : 0.3, bob(i), i === 0 ? -5 : -5.5);
      });
    } else if (id === 21) {
      // The VOC ship sails above the timeline, behind the ribbon.
      // Fix 1b: the path moves back to z -3.0 (behind the candi at
      // z -1.2), so it no longer crashes into the candi boxes.
      this.mainShip.g.visible = true;
      const sink = Math.max(0, u - 0.7) / 0.3;
      this.mainShip.g.position.set(-6.2 + 10 * u, bob(0) - sink * 1.2, -3.0);
      this.mainShip.g.rotation.z = sink * 0.5;
      this.mainShip.g.scale.setScalar(0.75);
    } else if (id === 24) {
      // A small fishing boat sails slowly in the distance (end card).
      // Fix 1b: the VOC fluyt is replaced by the jukung (Continuity
      // Bible), on the sea at z -6.5, no VOC flag, one mast, one sail.
      this.fishBoat.g.visible = true; this.fishBoat.g.position.set(-0.9, -0.02 + bob(0), -6.5);
      this.fishBoat.g.scale.setScalar(1.25);
      this.fishBoat.g.rotation.z = Math.sin(t * 1.2) * 0.02;
    }
    if (id !== 14 && id !== 21) this.mainShip.g.scale.setScalar(1);
    if (id !== 21) this.mainShip.g.rotation.z = 0;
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
