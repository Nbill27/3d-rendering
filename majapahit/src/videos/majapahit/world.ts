// The Majapahit diorama as one three.js scene: the red-brick Trowulan palace
// (candi + gapura + torches) north, the Paregreg plain south, the ancient-Java
// map table east, the Demak coast west, the Daha fort north-east.
// All from code (boxGeometry, cylinders, canvas-painted textures). NO GLB props anywhere.
// update(id, f, camera) poses everything for shot `id` at frame f (pure function of id + f).
// Deterministic seeded layout (seed 20261203). Wind blows +x. Torches burn in every
// palace shot (emissive flame + glow, flickering with sin(t)).
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad, addVeg, VegKind } from "./build";
import { ctex, grassHD, cloudHD, stoneHD, rng } from "./paint";
import { LIGHTS, LOOK, LightPreset, Phase } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, SEED, SHIP_A, clamp01 } from "./story";

const quadUp = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, dy = 0) => {
  const y = dy, g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
};

/** ancient Java map, portrait canvas 512x1024: canvas top = north (world +z, far side),
 *  canvas right = east (world -x on screen, the camera views from the south).
 *  Sea dark blue, island parchment with mountains, ink labels.
 *  FIX batch 1 (parent score 7, video sejarah): the island used to run NORTH-SOUTH
 *  (vertical on screen) - geographically wrong. Java runs EAST-WEST, so the island
 *  is now a horizontal band across the middle of the canvas (Daha WEST of
 *  Majapahit, Laut Jawa north, Samudra Hindia south). Sea labels are drawn LIGHT
 *  (they sit on dark sea and vanished in the dusk shot); island labels stay dark ink.
 *  SAMUDRA HINDIA sits at cy 820, not the canvas bottom, so the steep map camera
 *  (which crops the table's near edge) does not cut it off.
 *  World mapping (flipped, matches the arrow/dot positions): x = 52 - cx*12/512,
 *  z = 16 - cy*24/1024 (the texture flip below mirrors both axes on screen).
 *  DAHA dot canvas (140, 520) -> world (48.7, 3.8); MAJAPAHIT dot (380, 520) ->
 *  (43.1, 3.8). Outer regions: PALEMBANG (90, 300) -> (49.9, 9.0); BRUNEI
 *  (280, 180) -> (45.4, 11.8); SULU (440, 260) -> (41.7, 9.9); MALUKU (420, 680)
 *  -> (42.2, 0.1); DEMAK (455, 505) -> (41.3, 4.2). FIX batch 1: the Maluku dot
 *  (465, 690) + label (420, 735) were cut at the map frame's right edge in
 *  shots 1 + 4; moved west so both sit fully inside the frame.
 *  FIX fix-round-2 (wowo): the map was the same blue board + oval island as
 *  Singhasari. Redrawn as a DARK SLATE-TEAL parchment: the sea is #2A4546
 *  (not Singhasari navy #33587F), Java's outline is wavier with a TAPERED east
 *  tip, the mountains are 7 smaller peaks, and the empty south sea is filled:
 *  Sumatra enters from the north-west edge, Borneo sits top-right, a small
 *  Bali-Lombok-Sumbawa-Flores chain runs bottom-right, and the compass rose
 *  moved from top-left to BOTTOM-CENTRE. All dot + label canvas coords are
 *  UNCHANGED (glow-dot meshes and split overlays depend on them); only the
 *  sea, the island silhouettes, the mountains and the compass moved. */
const mapTex = () => {
  const t = ctex("mapJava", 512, 1024, (g, r) => {
  g.fillStyle = "#2A4546"; g.fillRect(0, 0, 512, 1024);
  // faint wave marks on the sea
  g.strokeStyle = "rgba(255,255,255,0.10)"; g.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    const x = r() * 512, y = r() * 1024;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y - 8, x + 44, y); g.stroke();
  }
  // island of Java: elongated blob running EAST-WEST across the middle of the canvas.
  // FIX fix-round-2: wavier north coast + TAPERED east tip (the old oval read as
  // Singhasari's island); the south coast has a shallow bay mid-island.
  g.fillStyle = "#D6BE8A";
  g.beginPath();
  g.moveTo(30, 520);
  g.bezierCurveTo(85, 448, 175, 428, 260, 446);
  g.bezierCurveTo(340, 460, 415, 440, 470, 495);
  g.bezierCurveTo(490, 528, 450, 585, 380, 612);
  g.bezierCurveTo(295, 618, 205, 610, 120, 598);
  g.bezierCurveTo(60, 588, 20, 560, 30, 520);
  g.closePath(); g.fill();
  g.strokeStyle = "#8A6A3A"; g.lineWidth = 4; g.stroke();
  // FIX fix-round-2: neighbouring islands, so the map is a NUSANTARA map, not a
  // lone oval. Sumatra enters from the north-west edge (clear of the PALEMBANG
  // label at cy 262 and the compass rose at cy 110); Borneo sits top-right
  // (clear of LAUT JAWA at cy 36 and the SULU label at cy 222); a small
  // Bali-Lombok-Sumbawa-Flores chain runs bottom-right (clear of the MALUKU dot
  // (420, 680) and MALUKU label (370, 720)). All three fill sea that was empty.
  // FIX fix-round-2 iteration 2 (still check): the first Sumatra sat at cx 35,
  // so its label ran OFF the canvas ("UMATRA") and the compass at (105, 890)
  // + the chain at cx 455-492 were cropped by the map cameras' frustum.
  // All three moved INWARD: Sumatra centre cx 80 (label + island fully on
  // canvas), compass bottom-CENTRE (256, 920) where the table is fully in
  // frame, chain at cx 385-425 (visible at the bottom-right, clear of MALUKU).
  g.fillStyle = "#D6BE8A"; g.strokeStyle = "#8A6A3A"; g.lineWidth = 3;
  g.save(); g.translate(80, 200); g.rotate(-0.45);
  g.beginPath(); g.ellipse(0, 0, 48, 15, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore();
  g.save(); g.translate(440, 90); g.rotate(0.3);
  g.beginPath(); g.ellipse(0, 0, 55, 40, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore();
  for (const [ix, iy, ir] of [[385, 765, 13], [405, 780, 11], [425, 795, 9]] as const) {
    g.beginPath(); g.ellipse(ix, iy, ir, ir * 0.55, -0.4, 0, Math.PI * 2); g.fill(); g.stroke();
  }
  // mountain triangles along the spine (7 smaller peaks, was 5 big ones)
  g.fillStyle = "#8A6A3A";
  for (const [mx, my] of [[90, 480], [150, 470], [210, 478], [270, 472], [330, 478], [390, 468], [440, 482]] as const) {
    g.beginPath(); g.moveTo(mx - 14, my + 12); g.lineTo(mx, my - 14); g.lineTo(mx + 14, my + 12); g.closePath(); g.fill();
  }
  // place dots: Daha (west) + Majapahit (east) on Java, plus the outer regions
  // (Palembang, Brunei, Sulu, Maluku) in the surrounding sea and Demak on Java's
  // north coast east of Majapahit. The glow-dot meshes in the World constructor
  // sit on these painted dots (world mapping in the header comment above).
  g.fillStyle = "#8A2A2A";
  for (const [dx, dy] of [[140, 520], [380, 520], [90, 300], [280, 180], [440, 260], [420, 680], [455, 505]] as const) {
    g.beginPath(); g.arc(dx, dy, 9, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(dx, dy, 3.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#8A2A2A";
  }
  // labels: sea labels LIGHT (they sit on dark sea), island labels dark ink
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#E8E0D0"; g.font = "900 34px Arial, sans-serif";
  g.fillText("LAUT JAWA", 256, 36);
  g.fillStyle = "#1A1A1A";
  g.font = "900 30px Arial, sans-serif";
  g.fillText("DAHA", 140, 566);
  // MAJAPAHIT centred at x 360 (26 px): the whole word clears the right edge
  // in every map shot (the dot stays at x 380). Same fix SINGHASARI needed.
  g.font = "900 26px Arial, sans-serif";
  g.fillText("MAJAPAHIT", 360, 566);
  // neighbouring-island labels, dark ink (they sit on land, not sea).
  // SUMATRA is drawn along the island's angle so it fits on the narrow blob.
  g.save(); g.translate(80, 200); g.rotate(-0.45); g.font = "900 18px Arial, sans-serif"; g.fillText("SUMATRA", 0, 0); g.restore();
  g.font = "900 20px Arial, sans-serif";
  g.fillText("BORNEO", 440, 90);
  g.fillStyle = "#E8E0D0"; g.font = "900 26px Arial, sans-serif";
  g.fillText("SAMUDRA HINDIA", 256, 820);
  // outer-region labels, LIGHT on the dark sea (same as the sea labels above).
  // DEMAK sits just north of the island's top edge, above its dot (455, 505).
  g.font = "900 24px Arial, sans-serif";
  g.fillText("PALEMBANG", 90, 262);
  g.fillText("BRUNEI", 280, 142);
  g.fillText("SULU", 440, 222);
  g.fillText("MALUKU", 370, 720);
  g.fillText("DEMAK", 450, 425);
  // compass rose, BOTTOM-CENTRE (FIX fix-round-2: was top-left; the big rose
  // fills the empty south sea. Iteration 2: the first bottom-left spot
  // (105, 890) was cropped by the map cameras' frustum; bottom-centre sits
  // where the table is fully in frame. Clear of SAMUDRA HINDIA at cy 820.)
  g.strokeStyle = "#E8E0D0"; g.lineWidth = 3;
  g.beginPath(); g.arc(256, 920, 40, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "#8A2A2A";
  g.beginPath(); g.moveTo(256, 880); g.lineTo(265, 920); g.lineTo(256, 960); g.lineTo(247, 920); g.closePath(); g.fill();
  g.fillStyle = "#E8E0D0"; g.font = "900 22px Arial, sans-serif";
  g.fillText("U", 256, 868);
  // gold border
  g.strokeStyle = "#D9A441"; g.lineWidth = 8; g.strokeRect(6, 6, 500, 1012);
  });
  // FIX round 1: the plane is viewed from the south, so the canvas renders 180 deg
  // rotated on screen (labels mirrored, SAMUDRA at the top). Rotate the texture.
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(-1, -1);
  t.offset.set(1, 1);
  return t;
};

/** split tint for shot 11 (FIX batch-2 fix round, parent score 6): the island
 *  divides into two camps, west blue / east red, but the tint must follow the
 *  island's shape, not a rectangle. This texture draws the EXACT Java path
 *  from mapTex (same canvas coords, same flip), west half blue / east half
 *  red, transparent everywhere else, so the tint never touches the sea.
 *  Split at canvas x 256 = world x 46, the same boundary as the old planes. */
const splitTex = () => {
  const t = ctex("mapSplit", 512, 1024, (g) => {
    g.beginPath();
    g.moveTo(30, 520);
    g.bezierCurveTo(85, 448, 175, 428, 260, 446);
    g.bezierCurveTo(340, 460, 415, 440, 470, 495);
    g.bezierCurveTo(490, 528, 450, 585, 380, 612);
    g.bezierCurveTo(295, 618, 205, 610, 120, 598);
    g.bezierCurveTo(60, 588, 20, 560, 30, 520);
    g.closePath();
    g.save(); g.clip();
    g.fillStyle = "#2E3A6A"; g.fillRect(0, 0, 256, 1024);
    g.fillStyle = "#6A1A1A"; g.fillRect(256, 0, 256, 1024);
    g.restore();
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(-1, -1);
  t.offset.set(1, 1);
  return t;
};

/** camp label texture for shot 11: bold light text on transparency, read from
 *  the south map camera (same 180-deg flip as mapTex, so it reads upright). */
const campLabelTex = (key: string, text: string, color: string) => {
  const t = ctex(key, 512, 128, (g) => {
    g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "900 62px Arial, sans-serif";
    g.lineWidth = 10; g.strokeStyle = "#14201F"; g.lineJoin = "round";
    g.strokeText(text, 256, 64);
    g.fillStyle = color;
    g.fillText(text, 256, 64);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(-1, -1);
  t.offset.set(1, 1);
  return t;
};

/** one cartoon tree as its own group (base at local 0,0,0) */
const mkTree = (kind: VegKind, h: number, seed: number) => {
  const b = new Batch();
  addVeg(b, kind, 0, 0, 0, h, seed, 0);
  const g = new THREE.Group();
  b.build(g);
  return g;
};

/** a torch: pole + bowl + emissive flame cone + additive glow sprite.
 *  Returns the flame + glow so update() can flicker them. */
const torchTex = () => ctex("torchGlow", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,180,80,0.9)"); gr.addColorStop(0.5, "rgba(255,140,40,0.35)"); gr.addColorStop(1, "rgba(255,120,20,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
/** painted banner: red field, gold border, gold sun emblem (reads at dusk/night). */
const bannerTex = () => ctex("bannerSing", 128, 256, (g) => {
  g.fillStyle = "#8A2A2A"; g.fillRect(0, 0, 128, 256);
  g.strokeStyle = "#D9A441"; g.lineWidth = 8; g.strokeRect(6, 6, 116, 244);
  g.fillStyle = "#D9A441";
  g.beginPath(); g.arc(64, 100, 30, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#D9A441"; g.lineWidth = 6;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    g.beginPath(); g.moveTo(64 + Math.cos(a) * 38, 100 + Math.sin(a) * 38);
    g.lineTo(64 + Math.cos(a) * 50, 100 + Math.sin(a) * 50); g.stroke();
  }
  g.fillStyle = "#D9A441"; g.fillRect(34, 180, 60, 10);
});
/** blue banner variant: the west camp in the Paregreg war (shots 12-13). Same gold
 *  sun emblem, blue field #2E3A6A (Wikramawardhana's colour). */
const bannerBlueTex = () => ctex("bannerWest", 128, 256, (g) => {
  g.fillStyle = "#2E3A6A"; g.fillRect(0, 0, 128, 256);
  g.strokeStyle = "#D9A441"; g.lineWidth = 8; g.strokeRect(6, 6, 116, 244);
  g.fillStyle = "#D9A441";
  g.beginPath(); g.arc(64, 100, 30, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#D9A441"; g.lineWidth = 6;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    g.beginPath(); g.moveTo(64 + Math.cos(a) * 38, 100 + Math.sin(a) * 38);
    g.lineTo(64 + Math.cos(a) * 50, 100 + Math.sin(a) * 50); g.stroke();
  }
  g.fillStyle = "#D9A441"; g.fillRect(34, 180, 60, 10);
});
/** flame teardrop profile: narrow base, widest at one third, tapering to a
 *  curved tip. A cone reads as a neat orange triangle (parent score 7, shot 16:
 *  the fallen torch's flame was a triangle + a black blob); a lathe teardrop
 *  with a bright inner flame reads as fire. Origin at the base. */
const flameGeo = (r: number, h: number) => {
  const prof: [number, number][] = [
    [0.0, 0], [0.55, 0.06], [0.9, 0.18], [1.0, 0.32], [0.92, 0.48],
    [0.72, 0.64], [0.48, 0.78], [0.25, 0.9], [0.08, 0.97], [0.0, 1.0],
  ];
  return new THREE.LatheGeometry(prof.map(([pr, py]) => new THREE.Vector2(pr * r, py * h)), 10);
};
const mkTorch = (x: number, z: number, h = 2.2, r = 0.06, poleCol = "#4A3426", flameS = 1) => {
  const g = new THREE.Group();
  const poleM = new THREE.MeshLambertMaterial({ color: poleCol, emissive: "#3A2410" }); // FIX fix-batch-2: a warm emissive lift so the pole never reads as a black bar in the dusk shadow
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.3, h, 8), poleM);
  pole.position.y = h / 2; pole.castShadow = true; g.add(pole);
  const bowlM = new THREE.MeshLambertMaterial({ color: "#A67C2E", emissive: "#4A3208" }); // FIX fix-batch-2: brass cup, not a black blob (the fallen torch's bowl read as a black disc next to the flame)
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.12, 0.15, 10), bowlM);
  bowl.position.y = h + 0.05; g.add(bowl);
  const flame = new THREE.Mesh(flameGeo(0.16 * flameS, 0.55 * flameS),
    new THREE.MeshBasicMaterial({ color: "#FF9040" }));
  flame.position.y = h + 0.1; g.add(flame);
  const inner = new THREE.Mesh(flameGeo(0.09 * flameS, 0.34 * flameS),
    new THREE.MeshBasicMaterial({ color: "#FFD23E" }));
  inner.position.set(0.02, 0.05, 0.01); flame.add(inner); // child of the flame, so the flicker loop scales both together
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: torchTex(), color: new THREE.Color(1, 1, 1),
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.scale.setScalar(1.6); glow.position.y = h + 0.45; glow.layers.set(NOINK);
  g.add(glow);
  g.position.set(x, 0, z);
  return { group: g, flame, glow, baseY: h + 0.1, ph: x * 1.7 + z };
};


// A Demak trading jung (jong Jawa), from code: long hull along +x (bow east, toward the
// beach), red trim, stern castle, two masts with battened GREEN-GOLD sails (Demak's
// colours, not the Singhasari Mongol fleet's red-brown) + a gold flag.
// The hull is 12 m long so it reads as a ship (not a floating box) at 30-45 m;
// the sails face +/-z (south/north) so they read face-on from the southern coast
// cameras. Returns the group + a phase for the bobbing in update(). */
const sailTex = () => ctex("demakSail", 256, 256, (g) => {
  g.fillStyle = "#2E6B4A"; g.fillRect(0, 0, 256, 256);
  const grad = g.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, "rgba(0,0,0,0.18)"); grad.addColorStop(0.5, "rgba(255,255,255,0.06)"); grad.addColorStop(1, "rgba(0,0,0,0.18)");
  g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
  // horizontal battens (the sail ribs) + a gold border
  g.fillStyle = "#D9A441";
  for (let y = 0; y < 256; y += 32) g.fillRect(0, y, 256, 7);
  g.strokeStyle = "#D9A441"; g.lineWidth = 10; g.strokeRect(4, 4, 248, 248);
});
const mkJunk = (x: number, z: number, yaw: number, ph: number) => {
  const g = new THREE.Group();
  const hullM = new THREE.MeshLambertMaterial({ color: "#4A3426", emissive: "#241608" });
  const trimM = new THREE.MeshLambertMaterial({ color: "#8A2A2A", emissive: "#2E0E08" });
  const woodM = new THREE.MeshLambertMaterial({ color: "#5A4030", emissive: "#1E1208" });
  const mastM = new THREE.MeshLambertMaterial({ color: "#3A2A1A", emissive: "#120A04" });
  const sailM = new THREE.MeshLambertMaterial({ map: sailTex(), side: THREE.DoubleSide, emissive: "#0E2A1A", emissiveMap: sailTex() });
  const hull = new THREE.Mesh(new THREE.BoxGeometry(12, 1.4, 2.8), hullM);
  hull.position.y = 0.9; hull.castShadow = true; g.add(hull);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(12.1, 0.3, 2.9), trimM);
  trim.position.y = 1.55; g.add(trim);
  const bow = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.0, 2.2), hullM);
  bow.position.set(6.2, 1.1, 0); bow.rotation.z = -0.5; bow.castShadow = true; g.add(bow);
  const castle = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.3, 2.4), woodM);
  castle.position.set(-4.8, 2.0, 0); castle.castShadow = true; g.add(castle);
  for (const mx of [2.0, -2.5] as const) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 8, 8), mastM);
    mast.position.set(mx, 5.6, 0); mast.castShadow = true; g.add(mast);
  }
  const mainSail = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 5.2), sailM);
  mainSail.position.set(2.0, 6.8, 0); mainSail.castShadow = true; g.add(mainSail);
  const foreSail = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 4.2), sailM);
  foreSail.position.set(-2.5, 6.2, 0); foreSail.castShadow = true; g.add(foreSail);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6),
    new THREE.MeshBasicMaterial({ color: "#D9A441", side: THREE.DoubleSide }));
  flag.position.set(2.0, 9.9, 0); g.add(flag);
  g.position.set(x, 0.05, z);
  g.rotation.y = yaw;
  g.userData = { ph, bx: x }; // bx: base x, so update() can drift the ship in shot 17
  return g;
};

/** a market stall, from code: wooden counter + 4 posts + sloped cloth roof +
 *  bright goods on the counter. Faces +z (toward the plaza centre) before rotY. */
const mkStall = (x: number, z: number, rotY: number, roofCol: string) => {
  const g = new THREE.Group();
  const woodM = new THREE.MeshLambertMaterial({ color: "#6B4A2A", emissive: "#241608" });
  const clothM = new THREE.MeshLambertMaterial({ color: roofCol, emissive: "#2E1408", side: THREE.DoubleSide });
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.9, 1.0), woodM);
  counter.position.y = 0.45; counter.castShadow = true; g.add(counter);
  for (const [px, pz] of [[-0.9, -0.45], [0.9, -0.45], [-0.9, 0.45], [0.9, 0.45]] as const) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 6), woodM);
    post.position.set(px, 1.1, pz); g.add(post);
  }
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6), clothM);
  roof.position.y = 2.3; roof.rotation.x = -Math.PI / 2 + 0.35; g.add(roof);
  const goodsCols = ["#C85A2E", "#7A9A3A", "#D9A441", "#8A3A5A"];
  for (let i = 0; i < 4; i++) {
    const good = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.25, 0.3),
      new THREE.MeshLambertMaterial({ color: goodsCols[i] }));
    good.position.set(-0.7 + i * 0.45, 1.0, i % 2 ? -0.2 : 0.2);
    g.add(good);
  }
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  return g;
};

/** a movement arrow on the map: shaft box + cone head, red, flat on the map (y 1.1).
 *  dir: +z (south), +x (east), -z (north) or -x (west). On screen (camera views from
 *  the south): +z = up, -z = down, +x = screen-left, -x = screen-right.
 *  colour defaults to Mongol red; the shot-20 power-shift arrow is gold. */
const mkArrow = (x: number, z: number, len: number, dir: "+z" | "+x" | "-z" | "-x", col = "#C82A2A") => {
  const g = new THREE.Group();
  const m = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0 });
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(dir === "+x" || dir === "-x" ? len : 0.25, 0.06, dir === "+x" || dir === "-x" ? 0.25 : len), m);
  g.add(shaft);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.95, 4), m);
  if (dir === "+z") { head.rotation.x = Math.PI / 2; head.position.z = len / 2 + 0.4; }
  if (dir === "-z") { head.rotation.x = -Math.PI / 2; head.position.z = -len / 2 - 0.4; }
  if (dir === "+x") { head.rotation.z = -Math.PI / 2; head.position.x = len / 2 + 0.4; }
  if (dir === "-x") { head.rotation.z = Math.PI / 2; head.position.x = -len / 2 - 0.4; }
  g.add(head);
  g.position.set(x, 1.12, z);
  g.userData = { mat: m };
  return g;
};

type Mats = Record<string, THREE.Material>;

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#3a4a72", 25, 300);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<Phase, THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private cloudBase: { x: number; y: number; z: number; w: number }[] = [];
  private grassGreen: THREE.InstancedMesh; private grassDry: THREE.InstancedMesh;
  private grassBase: { x: number; z: number; ph: number; s: number }[] = [];
  private grassDryBase: { x: number; z: number; ph: number; s: number }[] = [];
  private tufts: THREE.InstancedMesh;
  private tuftBase: { x: number; z: number; ph: number; s: number }[] = [];
  private birds: THREE.Group[] = [];
  private torches: { group: THREE.Group; flame: THREE.Mesh; glow: THREE.Sprite; baseY: number; ph: number }[] = [];
  private banners: THREE.Mesh[] = [];
  private bannerRedM: THREE.MeshBasicMaterial; private bannerBlueM: THREE.MeshBasicMaterial;
  private arrowTrade: THREE.Group;
  private dotMats: Record<string, THREE.MeshBasicMaterial> = {};
  private dotMeshes: THREE.Mesh[] = [];
  private splitTint: THREE.Mesh; private splitTintM: THREE.MeshBasicMaterial;
  private splitLabelWest: THREE.Mesh; private splitLabelEast: THREE.Mesh;
  private splitLabelWestM: THREE.MeshBasicMaterial; private splitLabelEastM: THREE.MeshBasicMaterial;
  private fallenCrown: THREE.Group; private fallenTorch: THREE.Group;
  private seaTex: THREE.Texture; private foam: THREE.Mesh;
  private ships: THREE.Group[] = [];
  private fort: THREE.Group;
  // ---- Majapahit site (batch 5, scene 6): the temple complex + market + ruins.
  // majapahit: visible in shots 29, 30, 32, 33, 34. market: shot 33 only.
  // ruins: shot 29 only. majaTorches flicker with this.torches but are only
  // visible in the Majapahit shots (they stand in the SE plaza, off-frame in
  // every approved shot - verified by proj_batch5.py - but hiding them outside
  // batch 5 removes all regression risk). majaBanners hang on the split gate.
  private majapahit: THREE.Group;
  private market: THREE.Group;
  private ruins: THREE.Group;
  private crack: THREE.Group;
  private majaBanners: THREE.Mesh[] = [];
  private majaTorches: { group: THREE.Group; flame: THREE.Mesh; glow: THREE.Sprite; baseY: number; ph: number }[] = [];
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();
  private q = new THREE.Quaternion(); private sc = new THREE.Vector3();

  constructor() {
    const R = this.root, M: Mats = {};
    // ---- sky + light ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    const discTex = () => ctex("sunDiscSing", 128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    const haloTex = () => ctex("sunHaloSing", 256, 256, (g) => {
      const im = g.createImageData(256, 256);
      for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
        const u = Math.hypot(x - 127.5, y - 127.5) / 128;
        const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
        const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
      }
      g.putImageData(im, 0, 0);
    });
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    this.cloudMaps = {
      dusk: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.dusk.cloud)),
      night: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.night.cloud)),
    };
    for (let i = 0; i < 24; i++) {
      const ring = i % 2, a = (i / 24) * Math.PI * 2 + 0.3 + ring * 0.13, d = ring === 0 ? 350 + (i % 4) * 25 : 500 + (i % 4) * 40;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.dusk[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 170 + (i % 4) * 40;
      m.position.set(Math.cos(a) * d, 120 + (i % 4) * 38, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); this.cloudBase.push({ x: m.position.x, y: m.position.y, z: m.position.z, w }); R.add(m);
    }

    // ---- ground: dark night grass + cavalry plain ----
    const b = new Batch();
    M.grass = lam("grassSing", () => ({ map: grassHD(), color: "#4A5A3A" }));
    const grassM = M.grass as THREE.MeshLambertMaterial;
    const gtex = grassM.map as THREE.Texture;
    gtex.repeat.set(100, 100); gtex.anisotropy = 16;
    b.add(quadUp(-350, 350, -350, 350, 1, 1), grassM);
    // cavalry plain: packed earth, z -30..0 (dust + dry grass flecks in the texture).
    // FIX round 1: was near-black at night and filled half the cavalry frame empty.
    const plainTex = ctex("plainSing", 512, 512, (g, r) => {
      g.fillStyle = "#54432E"; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 5000; i++) {
        g.fillStyle = ["#55483A", "#3A3026", "#62543E", "#463A2C"][Math.floor(r() * 4)];
        g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 4);
      }
      for (let i = 0; i < 10; i++) {
        g.strokeStyle = "rgba(70,56,36,0.5)"; g.lineWidth = 2 + r() * 2; g.beginPath();
        let x = r() * 512, y = r() * 512; g.moveTo(x, y);
        for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 160; y += (r() - 0.5) * 160; g.lineTo(x, y); }
        g.stroke();
      }
    });
    plainTex.wrapS = plainTex.wrapT = THREE.RepeatWrapping; plainTex.repeat.set(3, 2);
    const plain = new THREE.Mesh(new THREE.PlaneGeometry(100, 30), new THREE.MeshLambertMaterial({ map: plainTex }));
    plain.rotation.x = -Math.PI / 2; plain.position.set(0, 0.02, -15); plain.receiveShadow = true;
    R.add(plain);
    // dry grass tufts across the cavalry plain foreground, so the bottom of shot 2
    // is textured ground, not an empty dark band. FIX batch 1 (parent score 6).
    // Kept OUT of the riders' lane: z -22..-14 (the visible ground in shot 2 starts
    // at z ~-24, the horses stand at z -13.8..-11.5; the near tufts sit low in the
    // frame, well below the horses), x -30..-12 (the view axis sweeps x -24..-15
    // as the camera tracks +x).
    // FIX fix-round-2 (parent score 6, shot 3): these tufts stand in WIJAYA'S
    // foreground (x -30..-12, z -22..-14) and read as BLACK/YELLOW THORNS, not
    // grass: thin 1.0 m cones in #9A8A4A. Now wider + shorter + GREEN clumps
    // (r 0.20, 0.55 m, #5A7A34): forest-floor grass, not thorns.
    {
      const tuftM = new THREE.MeshLambertMaterial({ color: "#5A7A34", emissive: "#1E2A10" });
      const tuftGeo = new THREE.ConeGeometry(0.20, 0.55, 4);
      tuftGeo.translate(0, 0.275, 0);
      const tufts = new THREE.InstancedMesh(tuftGeo, tuftM, 140);
      const tr = rng(SEED + 4242);
      const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler();
      for (let i = 0; i < 140; i++) {
        const x = -30 + tr() * 18, z = -22 + tr() * 8;
        const s = 0.5 + tr() * 0.4;
        e4.set(0, tr() * Math.PI, (tr() - 0.5) * 0.3);
        q4.setFromEuler(e4);
        m4.compose(new THREE.Vector3(x, 0, z), q4, new THREE.Vector3(s, s, s));
        tufts.setMatrixAt(i, m4);
      }
      tufts.instanceMatrix.needsUpdate = true;
      tufts.castShadow = false; tufts.receiveShadow = false;
      R.add(tufts);
    }

    // ---- palace: RED-BRICK Trowulan candi terraces + shrine + gapura gate + walls + throne ----
    // The Singhasari palace was grey stone; Majapahit's is red brick, so the two
    // kingdoms read as different places. Same stone-noise texture tinted the
    // Majapahit site's brick colours (brickM #C06A44 / brickDarkM #A85A3A),
    // so palace + temple read as one kingdom. stoneM/stoneDarkM stay grey for
    // the ruins + plaza stones (old order, not the new red brick).
    const stoneM = lam("stonePalace", () => ({ map: stoneHD(), color: "#B8A888" }));
    const stoneDarkM = lam("stoneDark", () => ({ map: stoneHD("stoneDarkSing"), color: "#9A8A72" }));
    const brickPalM = lam("brickPalace", () => ({ map: stoneHD(), color: "#C06A44" }));
    const brickPalDarkM = lam("brickPalaceDark", () => ({ map: stoneHD("stoneDarkSing"), color: "#A85A3A" }));
    // three terraces, base z 14..24, centred x 0
    b.add(boxGeo(V(-8, 0, 14), V(8, 1.2, 24), 0), brickPalM);
    b.add(boxGeo(V(-6, 1.2, 15), V(6, 2.4, 23), 0), brickPalM);
    b.add(boxGeo(V(-4, 2.4, 16), V(4, 3.6, 22), 0), brickPalM);
    // shrine on top: dark stone chamber + stepped pyramid roof
    b.add(boxGeo(V(-2, 3.6, 17), V(2, 6.1, 21), 0), brickPalDarkM);
    b.add(boxGeo(V(-2.4, 6.1, 16.6), V(2.4, 6.7, 21.4), 0), brickPalDarkM);
    b.add(boxGeo(V(-1.8, 6.7, 17.2), V(1.8, 7.2, 20.8), 0), brickPalDarkM);
    b.add(boxGeo(V(-1.2, 7.2, 17.8), V(1.2, 7.6, 20.2), 0), brickPalDarkM);
    // shrine doorway: tall ARCHED double door with a gold sun emblem, warm slit
    // of lamplight down the middle. FIX fix-round-2 (wowo): the old door was a
    // flat plank panel with an iron-band + gold-stud grid, the same door as
    // Singhasari's shrine. The arched door + sun emblem is Majapahit, not
    // Singhasari. (The same doorM is reused on the temple shrine, so both
    // doors change together.)
    const doorTex = ctex("doorWood", 128, 256, (g) => {
      g.fillStyle = "#2E1A10"; g.fillRect(0, 0, 128, 256);
      g.fillStyle = "#241407";
      for (let x = 0; x < 128; x += 32) g.fillRect(x, 0, 3, 256);
      g.strokeStyle = "rgba(200,160,90,0.25)"; g.lineWidth = 2;
      for (let x = 16; x < 128; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
      // gold arch outline: semicircle + jambs (no stud grid, no iron bands)
      g.strokeStyle = "#D9A441"; g.lineWidth = 5;
      g.beginPath(); g.arc(64, 96, 52, Math.PI, 0); g.stroke();
      g.beginPath(); g.moveTo(12, 96); g.lineTo(12, 256); g.moveTo(116, 96); g.lineTo(116, 256); g.stroke();
      // gold sun emblem inside the arch
      g.fillStyle = "#D9A441";
      g.beginPath(); g.arc(64, 72, 12, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#D9A441"; g.lineWidth = 3;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        g.beginPath(); g.moveTo(64 + Math.cos(a) * 16, 72 + Math.sin(a) * 16); g.lineTo(64 + Math.cos(a) * 22, 72 + Math.sin(a) * 22); g.stroke();
      }
      const grad = g.createLinearGradient(58, 0, 70, 0);
      grad.addColorStop(0, "rgba(255,144,64,0)");
      grad.addColorStop(0.5, "rgba(255,144,64,0.55)");
      grad.addColorStop(1, "rgba(255,144,64,0)");
      g.fillStyle = grad; g.fillRect(58, 96, 12, 160);
    });
    const doorM = lam("shrineDoor", () => ({ map: doorTex, side: THREE.DoubleSide }));
    b.add(quad(V(-0.9, 3.6, 16.98), V(0.9, 3.6, 16.98), V(0.9, 5.4, 16.98), V(-0.9, 5.4, 16.98)), doorM);
    // stairs from the ground to the first terrace, x -1.5..1.5, z 10.5..14.
    // FIX round 1: the steps were floating slabs ascending AWAY from the terrace
    // (the top step read as a bench occluding the king / Mengchi). Full-height
    // steps now, ascending from the yard (z 10.5) to the terrace top (z 14, y 1.2).
    for (let i = 0; i < 4; i++) {
      const sy = i * 0.3, sz = 10.5 + i * 0.9 + 0.9;
      b.add(boxGeo(V(-1.5, 0, sz - 0.9), V(1.5, sy + 0.3, sz), 0), brickPalM);
    }
    // stone walkway from the gate (z 10) south across the yard to the plain (z -12),
    // x -1.5..1.5: eight slabs with small gaps, so the foreground of shots 4/5 is
    // paved stone instead of empty grass. FIX batch 1 (parent score 7/8).
    for (let i = 0; i < 8; i++) {
      const sz = 10 - i * 2.75 - 2.75;
      b.add(boxGeo(V(-1.5, 0, sz), V(1.5, 0.08, sz + 2.6), 0), brickPalM);
    }
    // dirt road under the march lane (shot 13): the army marches on a worn track,
    // not bare ground. FIX fix-batch-2 (parent score 6): the foreground of shot 13
    // was a bare dark void. A lighter dirt strip (z -8..-4, x -25..15) + scattered
    // stones along its edges gives the foreground something to look at.
    const roadM = lam("dirtRoad", () => ({ color: "#7A5A38" }));
    b.add(boxGeo(V(-25, 0, -8), V(15, 0.04, -4), 0), roadM);
    const stoneR = rng(SEED + 77);
    for (let i = 0; i < 14; i++) {
      const sx = -22 + stoneR() * 34;
      const sz = stoneR() < 0.5 ? -7.9 + stoneR() * 0.5 : -4.5 + stoneR() * 0.5;
      const s = 0.1 + stoneR() * 0.15;
      b.add(boxGeo(V(sx - s / 2, 0, sz - s / 2), V(sx + s / 2, s * 0.6, sz + s / 2), 0), brickPalM);
    }
    // throne on the first terrace (y 1.2), at (0, 1.2, 14.2..15.0).
    // FIX round 1: it was at z 16.4..17.6, buried inside terrace 2/3, never visible.
    // FIX fix-round-2 (wowo): the old throne was a BRICK BLOCK with two gold bars,
    // the same throne as Singhasari shot 6. TOTAL REBUILD, Majapahit ornate:
    // stepped dais + wider seat + red cushion + gold front edge + armrests with
    // gold caps + a tall back in 3 narrowing tiers + a gold sun disc on the
    // back + a gold finial on top. From the low hero camera (story.ts kingC/D)
    // it looms above the king and patih instead of reading as a wall.
    // stepped dais in front of the throne
    b.add(boxGeo(V(-1.3, 1.2, 13.9), V(1.3, 1.45, 15.3), 0), brickPalM);
    // wider seat + red cushion + gold front edge
    b.add(boxGeo(V(-1.0, 1.45, 14.2), V(1.0, 1.95, 15.1), 0), brickPalDarkM);
    const cushionM = lam("cushion", () => ({ color: "#B03A30" }));
    b.add(boxGeo(V(-0.85, 1.95, 14.3), V(0.85, 2.15, 15.0), 0), cushionM);
    const throneGoldM = new THREE.MeshBasicMaterial({ color: "#D9A441" });
    b.add(boxGeo(V(-1.05, 1.8, 14.15), V(1.05, 1.95, 14.3), 0), throneGoldM);
    // armrests with gold caps
    b.add(boxGeo(V(-1.0, 1.95, 14.3), V(-0.8, 2.5, 15.0), 0), brickPalDarkM);
    b.add(boxGeo(V(0.8, 1.95, 14.3), V(1.0, 2.5, 15.0), 0), brickPalDarkM);
    b.add(boxGeo(V(-1.02, 2.5, 14.3), V(-0.78, 2.62, 15.0), 0), throneGoldM);
    b.add(boxGeo(V(0.78, 2.5, 14.3), V(1.02, 2.62, 15.0), 0), throneGoldM);
    // tall back in 3 narrowing tiers
    b.add(boxGeo(V(-0.95, 1.95, 14.7), V(0.95, 3.2, 15.1), 0), brickPalDarkM);
    b.add(boxGeo(V(-0.7, 3.2, 14.75), V(0.7, 4.1, 15.05), 0), brickPalDarkM);
    b.add(boxGeo(V(-0.45, 4.1, 14.8), V(0.45, 4.95, 15.0), 0), brickPalDarkM);
    // gold sun disc on the back (tier 1 front face) + gold finial on top.
    // FIX fix-round-2 iteration 2: the disc was r 0.35 and dominated the
    // close kingC/D framing (4.6 m); r 0.28 stays a bold sun without reading
    // as a flat yellow ball.
    b.add(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 24), throneGoldM,
      new THREE.Matrix4().compose(V(0, 3.65, 14.68), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), V(1, 1, 1)));
    // FIX batch-2 fix round (self-QA, parent scores 7/6/8 on shots 7/8/9):
    // the plain disc still read as a flat yellow ball. 8 short gold rays
    // around it (the Surya Majapahit sun has 8 rays) so the disc reads as a
    // sun emblem, not a ball. Rays sit on the throne-back front face
    // (z 14.66), r 0.29..0.55 around the disc centre (0, 3.65).
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const rayQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, a));
      const rayP = V(Math.sin(a) * 0.42, 3.65 + Math.cos(a) * 0.42, 14.66);
      b.add(new THREE.BoxGeometry(0.09, 0.26, 0.04), throneGoldM,
        new THREE.Matrix4().compose(rayP, rayQ, V(1, 1, 1)));
    }
    b.add(new THREE.ConeGeometry(0.12, 0.35, 4), throneGoldM,
      new THREE.Matrix4().compose(V(0, 5.12, 14.9), new THREE.Quaternion(), V(1, 1, 1)));
    // gold finial cone on the shrine roof (0, 7.6..8.2, 19): the stepped pyramid
    // read as a plain stack; the finial crowns it and shows above the throne
    // in shots 5-8.
    b.add(new THREE.ConeGeometry(0.18, 0.6, 8), throneGoldM,
      new THREE.Matrix4().compose(V(0, 7.9, 19), new THREE.Quaternion(), V(1, 1, 1)));
    // gapura gate: two pillars + lintel + stepped roof, at z 10
    b.add(boxGeo(V(-4, 0, 9.5), V(-3, 5, 10.5), 0), brickPalM);
    b.add(boxGeo(V(3, 0, 9.5), V(4, 5, 10.5), 0), brickPalM);
    b.add(boxGeo(V(-4.5, 4.8, 9.5), V(4.5, 5.6, 10.5), 0), brickPalM);
    b.add(boxGeo(V(-3.6, 5.6, 9.7), V(3.6, 6.2, 10.3), 0), brickPalDarkM);
    b.add(boxGeo(V(-2.6, 6.2, 9.8), V(2.6, 6.7, 10.2), 0), brickPalDarkM);
    // low stone walls around the palace yard
    b.add(boxGeo(V(-16, 0, 10), V(-14, 2, 28), 0), brickPalM);
    b.add(boxGeo(V(14, 0, 10), V(16, 2, 28), 0), brickPalM);
    b.add(boxGeo(V(-16, 0, 26), V(16, 2, 28), 0), brickPalM);
    // red banners hanging from the gate lintel, waving in update().
    // FIX round 1: Lambert red read as a black void at dusk/night (south face unlit).
    // Painted canvas texture + unlit material so the banner always reads red + gold.
    const bannerM = new THREE.MeshBasicMaterial({ map: bannerTex(), side: THREE.DoubleSide });
    this.bannerRedM = bannerM;
    this.bannerBlueM = new THREE.MeshBasicMaterial({ map: bannerBlueTex(), side: THREE.DoubleSide });
    // FIX round 3b: banners were at x ±2, and from the east-side envoy/scar cameras
    // the banner hung directly in front of the king, hiding his crown. Moved out
    // to ±4 so the king (x 0) is clear of them from every batch-1 camera.
    // FIX batch 1 round 2: at ±3.2 the right banner was occluded by the right gate
    // pillar from the diagonal attack camera (a yellow sliver at the frame edge).
    // Moved out to ±4.2, clear of the pillars (x ±4) from every batch-1 camera,
    // and the attack cameras were pulled back + centred on the gate (see story.ts).
    for (const bx of [-4.2, 4.2]) {
      const ban = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.4), bannerM);
      ban.position.set(bx, 3.6, 9.4);
      R.add(ban); this.banners.push(ban);
    }
    // torches: flanking the gate, the terrace, and the map table
    // (map torches on the table's NORTH edge, so they read in the map shots)
    for (const [tx, tz] of [[-5, 9], [5, 9], [-13, 12], [13, 12], [-5, 20], [5, 20], [38, 16], [54, 16]] as const) {
      const t = mkTorch(tx, tz);
      R.add(t.group); this.torches.push(t);
    }
    // ---- fallen torch on the terrace (shots 16-17): Kertanegara's torch drops as
    // he falls, still burning on the terrace floor. mkTorch builds the pole along
    // +Y from the group origin, so rotating z by ~86 deg lays it on its side.
    // FIX fix-batch-2 (parent score 7): the old torch was a 2.2 m pole that read as
    // a long black bar across the frame, with a neat orange triangle for a flame.
    // Now: a SHORT (1.2 m) THICK wooden pole (brown #6B4A2A, not black), a BIGGER
    // flame (1.5x), lying DIAGONALLY across the terrace floor (rotation.y 0.5) so
    // it reads as a dropped torch, not a bar. The flame is counter-rotated to
    // point straight up (a rotation around Y never tilts a vertical cone, so the
    // counter-rotation still works with the diagonal lay). It joins this.torches
    // so the flicker loop keeps its flame alive (the loop sets scale, not
    // rotation, so the counter-rotation persists).
    const ft = mkTorch(1.8, 13.2, 1.2, 0.10, "#9A7A52", 1.5); // FIX fix-batch-2: light wood, so the fallen pole reads as wood, not a black bar (shot 17: the dark pole read as a black bar across the frame edge). Origin x 2.2 -> 1.8 so the flame sits fully inside the shot-16 frame instead of being half cut by the left edge (the new teardrop flame sits on the bowl, 0.46 m west of where the old cone centre was).
    ft.group.rotation.set(0, 0.5, 1.5);
    ft.flame.rotation.z = -1.5;
    ft.group.position.set(1.8, 1.28, 13.2); // FIX fix-batch-2: x 2.2 -> 1.8 (must match the mkTorch origin above - this line used to silently override it, so the flame stayed half cut by the left edge in shot 16)
    ft.group.visible = false;
    R.add(ft.group); this.torches.push(ft); this.fallenTorch = ft.group;
    // ---- fallen crown on the terrace floor (shot 17): the empty throne beat.
    // Gold band + 5 spikes + one red gem, lying on the TOP STEP in front of the
    // throne, so the throne + crown tell the story with no characters in frame.
    // FIX fix-batch-2 (parent score 7): the old crown read as a yellow blob/coin -
    // it was tipped 83 deg around X, so from the south camera the spikes pointed
    // AT the camera and overlapped the band. Now it sits nearly UPRIGHT (tipped
    // only 20 deg back, spikes pointing UP) with a BIGGER band (r 0.20) + TALLER
    // spikes (0.30) + stronger emissive, so the ring-with-points silhouette reads
    // as a crown at a glance. Scale 1.8, centre of the top step, clear of the
    // fallen torch pole (the pole's west end stops ~1 m short of the crown).
    const crown = new THREE.Group();
    const goldM = new THREE.MeshLambertMaterial({ color: "#D4A017", emissive: "#B07A18" });
    const gemM = new THREE.MeshLambertMaterial({ color: "#C0392B", emissive: "#4A0F08" });
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.13, 16), goldM);
    band.castShadow = true; crown.add(band);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.30, 6), goldM);
      spike.position.set(Math.cos(a) * 0.20, 0.17, Math.sin(a) * 0.20);
      spike.castShadow = true; crown.add(spike);
    }
    const gem = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), gemM);
    gem.position.set(0, 0.02, 0.20); crown.add(gem);
    crown.rotation.set(0.35, 0.4, 0.15);
    crown.position.set(0.1, 1.38, 13.3);
    crown.scale.setScalar(1.8);
    crown.visible = false;
    R.add(crown); this.fallenCrown = crown;
    b.build(R);

    // ---- ancient-Java map table: stone table + parchment map plane on top ----
    const tableM = lam("mapTable", () => ({ map: stoneHD(), color: "#7A6A52" }));
    const b2 = new Batch();
    b2.add(boxGeo(V(39, 0, -9), V(53, 1.0, 17), 0), tableM);
    b2.add(boxGeo(V(38.5, 0, -9.5), V(53.5, 0.25, 17.5), 0), tableM);
    b2.build(R);
    const mapTexture = mapTex();
    const mapPlane = new THREE.Mesh(new THREE.PlaneGeometry(12, 24),
      // FIX batch 1: the dusk sun sits low (el 18), so the horizontal map plane gets
      // little light and the labels vanished in shot 11. A warm emissive lift (same
      // texture as emissiveMap, so the parchment lifts more than the dark sea) keeps
      // the map readable in dusk without changing the night shots.
      new THREE.MeshLambertMaterial({ map: mapTexture, emissive: new THREE.Color("#33261A"), emissiveMap: mapTexture }));
    mapPlane.rotation.x = -Math.PI / 2;
    mapPlane.position.set(46, 1.03, 4);
    mapPlane.receiveShadow = true;
    R.add(mapPlane);
    // movement arrow + region glows on the map (opacity animated in update()).
    // Screen geography (camera views from the south): +z = up (north), -z = down
    // (south), +x = screen-left, -x = screen-right. World mapping (flipped):
    // x = 52 - cx*12/512, z = 16 - cy*24/1024 (see the mapTex header comment).
    // Trade arrow (shot 17): gold, from the northern sea (Sulu dot, 41.7, 9.9)
    // DOWN to Demak (41.3, 4.2) - trade moves to the Islamic port.
    // FIX batch 3 (self-QA): the first arrow (41.5, 7.0, len 4.5) ran from
    // z 9.25 to z 4.35, so its shaft crossed the DEMAK label (canvas 450, 425,
    // ~z 6.1) and the label read "DE|AK". The arrow now starts at Sulu
    // (41.5, 8.8, len 3.0): shaft z 7.3-10.3, head at z 6.9, just north of
    // the label, pointing down at Demak without crossing it.
    this.arrowTrade = mkArrow(41.5, 8.8, 3.0, "-z", "#D9A441");
    R.add(this.arrowTrade);
    // Region glow dots: gold circles lying on the painted dots, fading in/out
    // in update() (shot 1: Majapahit lights; shot 4: regions light one by one;
    // shot 14: regions go dark one by one; shot 17: Demak stays lit).
    const mkDot = (key: string, cx: number, cy: number) => {
      const m = new THREE.MeshBasicMaterial({ color: "#FFD23E", transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false });
      const d = new THREE.Mesh(new THREE.CircleGeometry(0.45, 20), m);
      d.rotation.x = -Math.PI / 2;
      d.position.set(52 - cx * 12 / 512, 1.08, 16 - cy * 24 / 1024);
      d.layers.set(NOINK);
      this.dotMats[key] = m; this.dotMeshes.push(d);
      R.add(d);
    };
    mkDot("majapahit", 380, 520);
    mkDot("palembang", 90, 300);
    mkDot("brunei", 280, 180);
    mkDot("sulu", 440, 260);
    mkDot("maluku", 420, 680);
    mkDot("demak", 455, 505);
    // Split tint + camp labels (shot 11): the island divides into two camps -
    // west blue (Istana Barat / Wikramawardhana) vs east red (Istana Timur /
    // Bhre Wirabhumi), over the Java band (z 1.4..5.9). Translucent so the
    // island still reads beneath.
    // FIX batch-2 fix round (parent score 6): the old split was two RECTANGLE
    // planes - their square corners stuck out over the sea like stickers.
    // The tint is now a texture drawn on the EXACT Java path from mapTex
    // (same canvas, same flip), so it follows the wavy coast and tapered east
    // tip and never touches the sea. The old planes also made the CITY labels
    // DAHA / MAJAPAHIT read as the two warring camps (a FACTUAL error: the
    // Paregreg war was west palace vs east palace, both Majapahit camps).
    // The camps are now named by their own labels, "ISTANA BARAT" /
    // "ISTANA TIMUR", lying in the sea just north of each half, at full
    // opacity (the tint runs at 0.45, which would wash text out). DAHA and
    // MAJAPAHIT stay in the map texture as city dots/labels only. Blue stays
    // west (screen-left), red stays east (screen-right), consistent with
    // shot 12's kings and banners. Label world positions from the map mapping
    // (x = 52 - cx*12/512, z = 16 - cy*24/1024): canvas (140, 405) and
    // (372, 405), just north of the island's north coast.
    this.splitTintM = new THREE.MeshBasicMaterial({ map: splitTex(), transparent: true, opacity: 0, depthWrite: false });
    this.splitTint = new THREE.Mesh(new THREE.PlaneGeometry(12, 24), this.splitTintM);
    this.splitTint.rotation.x = -Math.PI / 2; this.splitTint.position.set(46, 1.10, 4);
    this.splitTint.layers.set(NOINK);
    const mkCampLabel = (key: string, text: string, color: string, x: number) => {
      const m = new THREE.MeshBasicMaterial({ map: campLabelTex(key, text, color), transparent: true, opacity: 0, depthWrite: false });
      const p = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.9), m);
      p.rotation.x = -Math.PI / 2; p.position.set(x, 1.12, 6.51);
      p.layers.set(NOINK);
      R.add(p);
      return { mesh: p, mat: m };
    };
    const lw = mkCampLabel("campWest", "ISTANA BARAT", "#CFE0FF", 48.72);
    const le = mkCampLabel("campEast", "ISTANA TIMUR", "#FFD2C2", 43.28);
    this.splitLabelWest = lw.mesh; this.splitLabelWestM = lw.mat;
    this.splitLabelEast = le.mesh; this.splitLabelEastM = le.mat;
    R.add(this.splitTint);

    // ---- the Java coast: sea + sand beach + 3 Demak jungs (shots 15, 17) ----
    // Layout (west of the plain, so the palace stays out of the coast shots):
    // sea x -400..-52 (y 0.05), sand beach x -52..-34, z -28..18 (y 0.03), wet band
    // x -54..-50 (y 0.04), foam strip on the waterline x -52.5 (y 0.06). The beach
    // stops at x -34 so the shot-2 cavalry lane (riders never west of x -31.75)
    // stays on the plain. Ships anchor 8-22 m offshore, bow east toward the beach.
    const seaTex = ctex("seaJava", 512, 512, (g, r) => {
      g.fillStyle = "#2E5A7A"; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 90; i++) {
        const x = r() * 512, y = r() * 512;
        g.strokeStyle = r() < 0.6 ? "rgba(120,170,210,0.35)" : "rgba(255,255,255,0.10)";
        g.lineWidth = 2 + r() * 3;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 22, y - 9, x + 48, y); g.stroke();
      }
      for (let i = 0; i < 40; i++) {
        const x = r() * 512, y = r() * 512;
        g.strokeStyle = "rgba(20,50,80,0.4)"; g.lineWidth = 3 + r() * 3;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 26, y + 8, x + 52, y); g.stroke();
      }
    });
    seaTex.wrapS = seaTex.wrapT = THREE.RepeatWrapping; seaTex.repeat.set(10, 10);
    this.seaTex = seaTex;
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(348, 400),
      new THREE.MeshLambertMaterial({ map: seaTex, color: "#9AB8CC" }));
    sea.rotation.x = -Math.PI / 2; sea.position.set(-226, 0.05, 0); sea.receiveShadow = true;
    R.add(sea);
    const sandTex = ctex("sandJava", 256, 256, (g, r) => {
      g.fillStyle = "#C2A878"; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 2200; i++) {
        g.fillStyle = ["#A8885A", "#D8C098", "#8A6A48"][Math.floor(r() * 3)];
        g.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2);
      }
      for (let i = 0; i < 24; i++) {
        g.fillStyle = "#8A6A48";
        g.beginPath(); g.arc(r() * 256, r() * 256, 2 + r() * 3, 0, Math.PI * 2); g.fill();
      }
    });
    sandTex.wrapS = sandTex.wrapT = THREE.RepeatWrapping; sandTex.repeat.set(3, 3);
    const sand = new THREE.Mesh(new THREE.PlaneGeometry(18, 46),
      new THREE.MeshLambertMaterial({ map: sandTex }));
    sand.rotation.x = -Math.PI / 2; sand.position.set(-43, 0.03, -5); sand.receiveShadow = true;
    R.add(sand);
    const wet = new THREE.Mesh(new THREE.PlaneGeometry(4, 46),
      new THREE.MeshLambertMaterial({ color: "#8A6A48" }));
    wet.rotation.x = -Math.PI / 2; wet.position.set(-52, 0.04, -5); wet.receiveShadow = true;
    R.add(wet);
    const foamM = new THREE.MeshBasicMaterial({ color: "#E8F0F8", transparent: true, opacity: 0.35, side: THREE.DoubleSide });
    const foam = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 46), foamM);
    foam.rotation.x = -Math.PI / 2; foam.position.set(-52.5, 0.06, -5);
    foam.layers.set(NOINK);
    R.add(foam); this.foam = foam;
    // three junks at anchor, staggered in depth so the wide coast shot reads as a fleet.
    // Ship A sits directly offshore of the landing lane (z -5), so in shot 19 it
    // stands on the same axis as the wading soldiers (due west of them).
    // FIX batch 3: ship A was at (-56, -5), so its bow (x -48.9) stood over the
    // wading soldiers at x -50; moved to (-60, -5) so the bow clears them by ~3 m.
    // Ship C was at (-70, -16) and its stern was cut at the right edge of shot 18;
    // moved to (-68, -15) so the whole stern reads.
    // FIX shot 19 (2026-12-03): mast top + main sail tip were cut at the top
    // edge (sy -0.144 at f1515); camera pullback 2 m did NOT fix it (sy -0.057,
    // soldiers shrank to ~20%), so the pullback was reverted and ship A moved
    // WEST to (-73, -5) instead (delta 13, smallest shift with mast sy >= 0.07
    // at f1470/f1515/f1559, soldiers ~25% at f1515). Bow now ~18 m west of the
    // soldiers' start, no collision. NOTE: the deck crew in shot 18 is computed
    // from SHIP_A in cast.ts (deckCrew18: fixed local offsets along the keel,
    // rotated by the ship yaw), so the crew follows the ship wherever it moves.
    // FIX shot 27 (2026-12-03): ship C's sails were INVISIBLE in the retreat
    // shot - from the due-west retreat camera, ship C (z -15, north of the lane)
    // sits at an angle where its sail plane is almost exactly edge-on (the
    // sail's projected width is ~3% of 4.6 m, ~6 px). Rotating the ship to yaw
    // -0.45 turns the sails ~25% toward the camera, so they read as a strip
    // like ships A/B. Shot 18 checked: the sail still reads ~73% wide from
    // the coast camera and the stern stays inside the right edge.
    for (const [sx, sz, yaw, ph] of [[SHIP_A.x, SHIP_A.z, SHIP_A.yaw, 0], [-64, 3, 0.1, 2.1], [-68, -15, -0.45, 4.2]] as const) {
      const ship = mkJunk(sx, sz, yaw, ph);
      R.add(ship); this.ships.push(ship);
    }
    // ---- Kali Mas river (batch 4, shot 25): the Brantas tributary past Daha ----
    // A water strip running north-south at x 26..34, z -20..32 (8 m wide, 52 m
    // long), so the duel on the west bank (x ~22) has the river glinting behind
    // it and the Daha fort beyond the river to the north-east. The river plane
    // sits at y 0.05 (same as the sea, above the cavalry plain at y 0.02), so it
    // never z-fights the plain. Trees/bushes/grass are kept out of the strip
    // (inCoastClear + clearPath), so no blade or trunk stands in the water.
    // FIX fix-batch-4 (parent score 6): the river read as a flat dark slab, not
    // water - the horizontal plane catches little dusk sun and the #2E5A7A base
    // went near-black. Lighter base + brighter wave strokes + a cool emissive
    // lift (same trick as the map's warm emissive lift) so it reads as a river.
    const riverTex = ctex("riverKaliMas", 256, 256, (g, r) => {
      g.fillStyle = "#3D6E8C"; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 90; i++) {
        const x = r() * 256, y = r() * 256;
        g.strokeStyle = r() < 0.6 ? "rgba(150,200,235,0.55)" : "rgba(255,255,255,0.22)";
        g.lineWidth = 2 + r() * 3;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 18, y - 7, x + 38, y); g.stroke();
      }
    });
    riverTex.wrapS = riverTex.wrapT = THREE.RepeatWrapping; riverTex.repeat.set(1, 6);
    const river = new THREE.Mesh(new THREE.PlaneGeometry(8, 52),
      new THREE.MeshLambertMaterial({ map: riverTex, color: "#B8D0E0", emissive: "#24404F", emissiveMap: riverTex }));
    river.rotation.x = -Math.PI / 2; river.position.set(30, 0.05, 6); river.receiveShadow = true;
    R.add(river);

    // ---- Daha fort (shot 19 only) ----
    // The siege target: a red-brick wall (x 38..52, z 40..42, 3.5 m high) with two
    // square towers (6 m) and a gate (x 44..47) + a red banner, facing south
    // toward the Paregreg plain. The fort sits at z 34..42 so it stays OUT of
    // the map shots: the map camera looks down at -41.8 deg, so ground at
    // z < ~32 near x 40-50 peeks into the top of the map frame; at z 34+ the
    // wall base sits at or above the frame's top edge. It is its own group,
    // visible ONLY in shot 19 (update()), so no other shot's background changes.
    const fort = new THREE.Group();
    const fb = new Batch();
    fb.add(boxGeo(V(38, 0, 40), V(44, 3.5, 42), 0), brickPalM);
    fb.add(boxGeo(V(47, 0, 40), V(52, 3.5, 42), 0), brickPalM);
    fb.add(boxGeo(V(44, 0, 40), V(45, 4.5, 41), 0), brickPalDarkM);
    fb.add(boxGeo(V(46, 0, 40), V(47, 4.5, 41), 0), brickPalDarkM);
    fb.add(boxGeo(V(44, 4.5, 40), V(47, 5.2, 41), 0), brickPalDarkM);
    fb.add(boxGeo(V(38, 0, 35), V(42, 6, 39), 0), brickPalM);
    fb.add(boxGeo(V(37.5, 6, 34.5), V(42.5, 7, 39.5), 0), brickPalDarkM);
    fb.add(boxGeo(V(48, 0, 35), V(52, 6, 39), 0), brickPalM);
    fb.add(boxGeo(V(47.5, 6, 34.5), V(52.5, 7, 39.5), 0), brickPalDarkM);
    fb.build(fort);
    const fortBanner = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.4), bannerM);
    fortBanner.position.set(45.5, 3.2, 39.9);
    fort.add(fortBanner);
    fort.visible = false;
    R.add(fort); this.fort = fort;

    // ---- Majapahit temple complex (scene 6 + hook): the new kingdom ----
    // Location (ENVIRONMENT_BIBLE's x -40..-10, z -30..-15 is UNUSABLE: it sits
    // in the shot-2 cavalry camera corridor and in shot 23's camera corridor,
    // and would regress approved shot 2 the same way the Tarik cluster did).
    // The site stands SOUTH-EAST instead: plaza x 35..58, z -46..-12, east of
    // the Kali Mas (x 26..34), south of the map table (x 39..53, z -9..17),
    // facing south: a candi bentar (split gate, NO lintel) at z -30, terraces
    // rising north to z -16, shrine on top. Verified by projection
    // (scripts/proj_batch5.py): the whole site + its torches are off-frame in
    // every approved shot (map cameras look north from z -14, so the site is
    // behind them; the turn camera's half-fov misses the site by ~20 deg).
    // Red brick, not the Singhasari palace's grey stone, so the new kingdom
    // reads as a different place. Its own group, visible only in shots
    // 2, 20, 21, 22, so no other shot's background changes.
    const brickM = lam("brickMaja", () => ({ map: stoneHD(), color: "#C06A44" }));
    const brickDarkM = lam("brickMajaDark", () => ({ map: stoneHD("stoneDarkSing"), color: "#A85A3A" }));
    const plazaM = lam("plazaMaja", () => ({ map: stoneHD(), color: "#9A8A72" }));
    const majaGoldM = new THREE.MeshBasicMaterial({ color: "#D9A441" });
    const majapahit = new THREE.Group();
    const mb = new Batch();
    // plaza paving, x 35..58, z -46..-12 (y 0..0.05, above the plain at y 0.02)
    mb.add(boxGeo(V(35, 0, -46), V(58, 0.05, -12), 0), plazaM);
    // main candi: three red-brick terraces rising north (T1 z -23..-15, T2 -22..-16,
    // T3 -21..-17), gold trim on each terrace's south edge (reads at dusk)
    mb.add(boxGeo(V(41, 0, -23), V(51, 1.2, -15), 0), brickM);
    mb.add(boxGeo(V(41, 1.2, -23), V(51, 1.32, -22.85), 0), majaGoldM);
    mb.add(boxGeo(V(43, 1.2, -22), V(49, 2.4, -16), 0), brickM);
    mb.add(boxGeo(V(43, 2.4, -22), V(49, 2.52, -21.85), 0), majaGoldM);
    mb.add(boxGeo(V(44.5, 2.4, -21), V(47.5, 3.6, -17), 0), brickM);
    mb.add(boxGeo(V(44.5, 3.6, -21), V(47.5, 3.72, -20.85), 0), majaGoldM);
    // shrine on top: dark-brick chamber + stepped pyramid roof, door on the south face
    mb.add(boxGeo(V(45, 3.6, -20), V(47, 6.1, -18), 0), brickDarkM);
    mb.add(boxGeo(V(44.6, 6.1, -20.4), V(47.4, 6.7, -17.6), 0), brickDarkM);
    mb.add(boxGeo(V(45.2, 6.7, -19.8), V(46.8, 7.2, -18.2), 0), brickDarkM);
    mb.add(boxGeo(V(45.6, 7.2, -19.4), V(46.4, 7.6, -18.6), 0), brickDarkM);
    // gold finial spire on the main shrine (FIX fix-round-2): the stepped roof
    // read as a plain stack; the spire crowns the candi and gives shot 2 a
    // gold accent against the dusk sky.
    mb.add(new THREE.ConeGeometry(0.22, 1.0, 8), majaGoldM,
      new THREE.Matrix4().compose(V(46, 8.1, -19), new THREE.Quaternion(), V(1, 1, 1)));
    // candi bentar (split gate) at z -30: two stepped halves with a 3 m gap between
    // them (x 44.5..47.5), NO lintel - the Majapahit split gate, so the shrine shows
    // cleanly through the gap instead of being cut by a lintel bar. The steps recede
    // on the outer side; the inner faces stay vertical to frame the gap.
    // FIX v1 stills (shots 29/32/34): the 6 m tall halves DOMINATED the wide shots
    // (31% of frame height, the temple read small and dark behind them). Lowered
    // to 4.5 m and narrowed to 2 m wide, so the shrine (7.6 m) stands taller than
    // the gate in frame and the temple becomes the subject.
    mb.add(boxGeo(V(42.5, 0, -31), V(44.5, 1.5, -29), 0), brickM);
    mb.add(boxGeo(V(42.7, 1.5, -30.7), V(44.5, 3.0, -29.3), 0), brickM);
    mb.add(boxGeo(V(42.9, 3.0, -30.4), V(44.5, 4.5, -29.6), 0), brickDarkM);
    mb.add(boxGeo(V(47.5, 0, -31), V(49.5, 1.5, -29), 0), brickM);
    mb.add(boxGeo(V(47.5, 1.5, -30.7), V(49.3, 3.0, -29.3), 0), brickM);
    mb.add(boxGeo(V(47.5, 3.0, -30.4), V(49.1, 4.5, -29.6), 0), brickDarkM);
    mb.add(boxGeo(V(44.2, 4.5, -30.3), V(44.5, 4.9, -29.7), 0), majaGoldM);
    mb.add(boxGeo(V(47.5, 4.5, -30.3), V(47.8, 4.9, -29.7), 0), majaGoldM);
    // side shrines: two small stepped candi flanking the main one (x 36..40, 52..56)
    mb.add(boxGeo(V(36, 0, -24), V(40, 1.0, -18), 0), brickM);
    mb.add(boxGeo(V(37, 1.0, -23), V(39, 2.0, -19), 0), brickM);
    mb.add(boxGeo(V(37.5, 2.0, -22.5), V(38.5, 4.5, -19.5), 0), brickDarkM);
    mb.add(boxGeo(V(37.2, 4.5, -22.8), V(38.8, 5.0, -19.2), 0), brickDarkM);
    mb.add(boxGeo(V(52, 0, -24), V(56, 1.0, -18), 0), brickM);
    mb.add(boxGeo(V(53, 1.0, -23), V(55, 2.0, -19), 0), brickM);
    mb.add(boxGeo(V(53.5, 2.0, -22.5), V(54.5, 4.5, -19.5), 0), brickDarkM);
    mb.add(boxGeo(V(53.2, 4.5, -22.8), V(54.8, 5.0, -19.2), 0), brickDarkM);
    // low plaza stones in the south plaza (visible in shots 29/32/33/34): they
    // break up the empty paving in the wide shots' foreground. Placed clear of
    // the ruins (x 43..49.2, z -41..-35.8, shot 29 only), the market stalls
    // (counters x 42..44 / 48..50 at z -36, x 43.5..45.5 / 46.5..48.5 at z -42,
    // shot 33) and the centre aisle, so no shot's staging collides with them.
    // Behind the shot-30 camera (z -34), so invisible in the coronation.
    mb.add(boxGeo(V(42.8, 0, -40.5), V(43.8, 0.6, -39.5), 0), stoneM);
    mb.add(boxGeo(V(48.5, 0, -40), V(49.5, 0.5, -39), 0), stoneM);
    mb.build(majapahit);
    // shrine door: carved wood with a warm light slit, on the shrine's south face
    // (z -20, same doorM as the Singhasari shrine, reusing the palace's door texture)
    majapahit.add(new THREE.Mesh(quad(V(45.6, 3.6, -20.02), V(46.4, 3.6, -20.02), V(46.4, 5.2, -20.02), V(45.6, 5.2, -20.02)), doorM));
    // red banners on the gate halves' south faces, flanking the gap (centred on
    // the narrowed halves: x 43.5 / 48.5, FIX v1 stills)
    for (const bx of [43.5, 48.5]) {
      const ban = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.0), bannerM);
      ban.position.set(bx, 3.4, -31.05);
      majapahit.add(ban); this.majaBanners.push(ban);
    }
    majapahit.visible = false;
    R.add(majapahit); this.majapahit = majapahit;
    // Majapahit torches: gate flanks, terrace corners, plaza south corners.
    // They flicker with this.torches but are only visible in the Majapahit shots.
    for (const [tx, tz] of [[42, -28], [50, -28], [41, -15], [51, -15], [36, -34], [56, -34]] as const) {
      const t = mkTorch(tx, tz);
      R.add(t.group); this.torches.push(t); this.majaTorches.push(t);
    }
    // ---- ruins (shot 20 only): the old order in the foreground ----
    // Grey stone (Singhasari-era), NOT the new red brick: two broken standing
    // pillars flanking the axis + a fallen column lying across the foreground +
    // rubble blocks. Low (max 1.8 m) and clear of the centre sightline, so the
    // temple shows through above them as the camera cranes up.
    const ruins = new THREE.Group();
    const rb = new Batch();
    // FIX checker round 1: the pillars stood at x 43.2..44.0 / 48.0..48.8, so
    // their tops projected to sx 0.04/0.96 - half cut by the frame edges.
    // Moved 0.7 m toward the axis (centres x 44.3/47.7, sx ~0.17/0.83).
    // FIX v1 stills: the two pillars + the straight fallen column formed a
    // gate-like rectangle (a second gate in the foreground) and the lone rubble
    // block read as a floating cube. Rebuilt asymmetric: the right pillar is
    // shorter (1.0 m) and set further east/north, and the fallen column is now
    // a DIAGONAL rotated mesh (17 deg, ends clear of both pillars), so the ruins
    // read as scattered rubble, not a frame.
    rb.add(boxGeo(V(43.9, 0, -41), V(44.7, 1.8, -40.2), 0), stoneDarkM);
    rb.add(boxGeo(V(47.6, 0, -41.5), V(48.3, 1.0, -40.8), 0), stoneDarkM);
    rb.add(boxGeo(V(43, 0, -38.5), V(43.7, 0.6, -37.8), 0), stoneM);
    rb.add(boxGeo(V(48.5, 0, -38.5), V(49.2, 0.5, -37.9), 0), stoneM);
    rb.add(boxGeo(V(45.5, 0, -36.5), V(46.3, 0.7, -35.8), 0), stoneM);
    rb.build(ruins);
    // diagonal fallen column: a rotated box (boxGeo has no rotation param), so
    // it reads as a shattered piece, not a horizontal beam. 3.0 m long, centre
    // (46.3, 0.275, -39.8), rotY 0.3: ends at (44.87, -40.24) / (47.73, -39.36),
    // clear of both pillars, the plaza stones and the rubble blocks.
    const fallenCol = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.55, 0.8), stoneDarkM);
    fallenCol.position.set(46.3, 0.275, -39.8);
    fallenCol.rotation.y = 0.3;
    ruins.add(fallenCol);
    ruins.visible = false;
    R.add(ruins); this.ruins = ruins;
    // ---- crack in the temple (shots 20-22 only): the payoff made visible ----
    // "Candi retak" (VO11: retakan dari dalam): a dark zigzag scar running down
    // the whole temple front, one thin dark box per terrace face so it follows
    // the steps (shrine z -20, T3 z -21, T2 z -22, T1 z -23), plus a short
    // branch on the shrine. Without it, shot 21 was the intact temple from
    // the front + different text - a near-duplicate of shot 2 with no visual
    // for the "crack glints" move. Visible ONLY in shots 20-22 (the "after
    // 1527" state): the temple in shot 2 (the glory-days hook) stays intact.
    // Each segment is a thin box (0.18 m wide) set 0.06-0.10 m proud of its
    // face, so it reads as a scar, not a floating plane.
    const crackM = lam("crackDark", () => ({ color: "#17100C" }));
    const crack = new THREE.Group();
    const seg = (x0: number, y0: number, z: number, x1: number, y1: number, w = 0.18) => {
      const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.06), crackM);
      m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z);
      m.rotation.z = Math.atan2(-dx, dy);
      crack.add(m);
    };
    seg(46.7, 6.0, -20.10, 45.7, 3.7); // shrine face, main scar
    seg(46.2, 5.0, -20.10, 47.0, 4.4, 0.14); // shrine branch, to the east
    seg(45.7, 3.6, -21.06, 46.3, 2.5); // T3 face
    seg(46.3, 2.4, -22.06, 45.8, 1.3); // T2 face
    seg(45.8, 1.2, -23.06, 46.4, 0.1); // T1 face, down to the plaza
    crack.visible = false;
    R.add(crack); this.crack = crack;
    // ---- market: stalls + goods in the south plaza (built, never visible in
    // the 22 Majapahit shots; kept for a possible future market shot) ----
    // Four stalls flanking the centre aisle (x 44..48 stays clear so the temple
    // shows through), roofs in alternating red/ochre, bright goods on the counters.
    const market = new THREE.Group();
    // FIX checker round 1: the stalls stood at x 42/50 (z -36) and 43/49
    // (z -42), lateral ±4 m / ±3 m - outside the narrow 9:16 frame from the
    // shot-33 camera (all four roofs projected off-frame). Moved toward the
    // axis: far stalls lateral ±3 m, near stalls ±1.5 m, so all four roofs read.
    market.add(mkStall(43, -36, 0.3, "#8A2A2A"));
    market.add(mkStall(49, -36, -0.3, "#C8A84A"));
    market.add(mkStall(44.5, -42, -0.2, "#C8A84A"));
    market.add(mkStall(47.5, -42, 0.2, "#8A2A2A"));
    market.visible = false;
    R.add(market); this.market = market;

    // ---- trees: dark silhouette bands north + south, plus palace shade trees ----
    // BATCH 3 (coast): no tree may stand in the sea or on the beach (x < -34):
    // trees that the seeded layout drops there are folded into a narrow band just
    // east of the beach (x -34..-30), so they read as a tree line at the beach
    // edge. Deterministic fold, no extra rng calls, so every other tree keeps its
    // seeded position (batch 1-2 stills unchanged).
    const coastFold = (x: number) => (x < -34 ? -34 + ((-34 - x) % 4) : x);
    // FIX batch 3 (coast): no tree/bush in the shot-18 camera's near field or
    // the shot-19 landing lane. The shot-18 camera stands at (-19.8, 5.15, -30.5)
    // and a canopy there fills the frame's bottom-right corner (the green wedge
    // in the v1 still was tree 17, a fat tree at (-20.6, -32.0), 1.8 m from the
    // camera). Skipped trees still consume their rng calls, so every other tree
    // keeps its seeded position (batch 1-2 stills unchanged).
    const inCoastClear = (x: number, z: number) =>
      (x > -27 && x < -13 && z > -37 && z < -24) || (x > -48 && x < -28 && z > -9 && z < -1) ||
      // BATCH 4: no tree/bush in the Kali Mas river strip (x 26..34, z -20..32) or
      // the Daha fort footprint + charge approach lane (x 36..54, z 28..44) - a
      // trunk in the water, through the fort wall, or on the gate axis in front
      // of the fort would read as a bug (batch 4: a tree on the gate axis
      // blocked the fort and Trenggana in the shot-19 v1 still). And no
      // tree/bush in the shot-23 camera corridor (x -35..-23, z -32..-20): the
      // forest-edge camera stands at (-33, 2.6, -30) and a canopy there would
      // fill the frame, the same failure as the shot-18 tree 17 in batch 3.
      (x > 26 && x < 34 && z > -20 && z < 32) || (x > 36 && x < 54 && z > 28 && z < 44) ||
      (x > -35 && x < -23 && z > -32 && z < -20) ||
      // BATCH 5: no tree/bush on the Majapahit plaza (x 35..58, z -46..-12) - a
      // trunk through the temple paving would read as a bug. Skipped trees still
      // consume their rng calls (the draws happen before this check), so every
      // other tree keeps its seeded position (batch 1-4 stills unchanged).
      // The plaza is off-frame in every approved shot (proj_batch5.py), so
      // removing these trees changes no approved still.
      (x > 35 && x < 58 && z > -46 && z < -12);
    const tr = rng(SEED);
    const kinds: VegKind[] = ["round", "fat", "tall", "round", "tall", "cone"];
    for (let i = 0; i < 40; i++) {
      const zone = i % 2;
      let x = -70 + tr() * 150;
      let z = zone === 0 ? 30 + tr() * 24 : -45 + tr() * 37;
      x = coastFold(x);
      // FIX round 3b: the first lane fix (z -28..-16) was too narrow - a tree at
      // z ~-15, right between the camera (z -22) and the riders (z -12), still
      // filled half of shot 2. Clear the WHOLE cavalry corridor
      // (x -35..-5, z -30..-8) so no tree can stand between the camera and the
      // formation; push those trees south, behind the camera.
      if (x > -35 && x < -5 && z > -30 && z < -8) z = -34 - tr() * 8;
      const kind = kinds[Math.floor(tr() * kinds.length)], h = 4 + tr() * 2.5;
      const rot = tr() * 6.28;
      if (!inCoastClear(x, z)) {
        const t = mkTree(kind, h, SEED + 100 + i);
        t.position.set(x, 0, z); t.rotation.y = rot;
        R.add(t);
      }
    }
    // FIX round 1: thicken the tree band right behind the palace (z 32..50) so the
    // horizon behind the gate is not a flat empty band.
    for (let i = 0; i < 12; i++) {
      const x = -60 + tr() * 120, z = 32 + tr() * 18;
      const kind = kinds[Math.floor(tr() * kinds.length)], h = 5 + tr() * 3;
      const rot = tr() * 6.28;
      // FIX batch 4: no tree in the Daha fort footprint + charge lane
      // (x 36..54, z 28..44) - this loop never applied inCoastClear, so a tree
      // landed on the gate axis and blocked the fort and Trenggana in the
      // shot-19 v1 still. Skipped trees still consume their rng draws above,
      // so every other tree keeps its seeded position (batch 1-3 stills
      // unchanged).
      if (x > 36 && x < 54 && z > 28 && z < 44) continue;
      const t = mkTree(kind, h, SEED + 900 + i);
      t.position.set(x, 0, z); t.rotation.y = rot;
      R.add(t);
    }
    // ---- Hutan Tarik cluster (batch 4, shot 23): the forest edge where Wijaya
    // watches the war. Ten hand-placed trees around his position
    // (-25, 0, -22): behind him to the north (framing him against the forest)
    // and on both flanks, but NONE inside the shot-23 camera corridor
    // (x -35..-23, z -32..-20, cleared by inCoastClear above). A fresh rng
    // (SEED + 7000) so the main tree stream is untouched (batch 1-3 stills
    // unchanged). Heights 5-8 m: tall enough to read as forest, short enough
    // not to loom over the 10 m camera.
    // FIX fix-round-2 (wowo): the cluster was the same round/tall blobs as
    // Singhasari's forest. Now a PALM/BAMBOO/TALL mix (palm = slender trunk +
    // starburst crown, bamboo = thin yellow-green clump): at a glance a
    // different forest. Same spots + heights; only the kind pick changes.
    // FIX fix-batch-4 round 2 (2026-12-03, Tarik regression): the v1 spots
    // (z -28..-14) stood BETWEEN the shot-2 cavalry camera (z -30) and the
    // riders (z -12.5), so two giant trees blocked the approved shot 2, and
    // (-38,-20) stood in the middle of the approved shot 18. Hand-placed
    // spots BYPASS inCoastClear and the cavalry-corridor rule, so they must
    // respect those corridors by hand. ALL spots moved north to z -12..-9:
    // just behind the riders' lane, so in shot 2 they are BACKGROUND trees
    // (never blockers), in shot 18 they are east of the coast camera (out of
    // frame), and in shot 23 they still frame Wijaya as a tree line across
    // the upper frame - verified by projection: 5 in frame in shot 23
    // (sx 0.01/0.18/0.29/0.78/0.92, gate zone sx 0.42-0.62 clear), 3 in
    // frame in shot 2 as background only, 0 in frame in shot 18. The spots
    // stay south of the dirt road (z -8..-4) so the march/charge lane stays
    // clear. Only the coordinates changed: the rng sequence (kind/height/
    // rotation per index) is untouched.
    {
      const trk = rng(SEED + 7000);
      const spots: [number, number][] = [
        [-34, -11], [-32, -9], [-30, -10], [-26, -11], [-24, -9],
        [-22, -10], [-20, -9], [-14, -10], [-12, -10], [-10, -11],
      ];
      for (let i = 0; i < spots.length; i++) {
        const [tx, tz] = spots[i];
        const kr = trk(), kind: VegKind = kr < 0.4 ? "palm" : kr < 0.7 ? "bamboo" : "tall", h = 5 + trk() * 3;
        const t = mkTree(kind, h, SEED + 7000 + i);
        t.position.set(tx, 0, tz); t.rotation.y = trk() * 6.28;
        R.add(t);
      }
    }
    // distant tree line on the horizon
    const farR = rng(SEED + 5);
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * Math.PI * 2 + farR() * 0.1, d = 130 + farR() * 60;
      const kind = farR() < 0.5 ? "tall" : "round", h = 12 + farR() * 8;
      const fx = Math.cos(a) * d, fz = Math.sin(a) * d;
      if (fx < -52) continue; // BATCH 3: the sea covers x < -52 - a far tree there would stand in the water
      const t = mkTree(kind, h, SEED + i);
      t.position.set(fx, 0, fz);
      R.add(t);
    }
    // layered hill silhouettes on the horizon.
    // FIX round 1: Lambert hills caught the warm dusk sun and read as a flat peach
    // wall behind the palace. Unlit flat silhouettes now (fog off so they stay dark).
    const hillM1 = new THREE.MeshBasicMaterial({ color: "#3A2C40", fog: false });
    const hillM2 = new THREE.MeshBasicMaterial({ color: "#2C2238", fog: false });
    const hillR = rng(SEED + 3000);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.35, d = 235 + hillR() * 35;
      const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), hillM1);
      hill.scale.set(120 + hillR() * 60, 28 + hillR() * 18, 70 + hillR() * 30);
      hill.position.set(Math.cos(a) * d, -4, Math.sin(a) * d);
      R.add(hill);
    }
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.9, d = 300 + hillR() * 30;
      const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), hillM2);
      hill.scale.set(150 + hillR() * 70, 35 + hillR() * 20, 80 + hillR() * 30);
      hill.position.set(Math.cos(a) * d, -6, Math.sin(a) * d);
      R.add(hill);
    }
    // bushes on the verges
    const br = rng(SEED + 31);
    for (let i = 0; i < 24; i++) {
      let x = -65 + br() * 145;
      let z = br() < 0.5 ? -42 + br() * 34 : 30 + br() * 22;
      x = coastFold(x); // BATCH 3: no bush in the sea or on the beach (see trees above)
      // FIX round 3b: same cavalry-corridor clearance as the trees - a bush in
      // the camera lane would sit right in front of the riders.
      if (x > -35 && x < -5 && z > -30 && z < -8) z = -34 - br() * 8;
      const bh = 0.9 + br() * 0.8;
      if (!inCoastClear(x, z)) {
        const bush = mkTree("bush", bh, SEED + 500 + i);
        bush.position.set(x, 0, z);
        R.add(bush);
      }
    }

    // ---- grass tufts (instanced, sway in update) ----
    // FIX fix-batch-2 (parent score 7, shot 14): grass blades poked through the
    // stone walkway slabs (and would poke through the new dirt road) - a visible
    // bug. Blades inside the walkway strip (|x| < 2.2, z -12..10) are mirrored out
    // to its edge; blades on the dirt road (z -8..-4, x -25..15) are pushed just
    // off the road, so the grass edges the path instead of piercing it.
    // BATCH 3 (coast): no blade in the sea or on the beach (x < -34) - blades
    // there are folded to the beach edge (x -34..-30), so the grass edges the sand.
    const clearPath = (x: number, z: number): [number, number] => {
      if (Math.abs(x) < 2.2 && z > -12 && z < 10) x = (x < 0 ? -1 : 1) * (2.2 + (2.2 - Math.abs(x)));
      if (z > -8 && z < -4 && x > -25 && x < 15) z = z < -6 ? z - 1.2 : z + 1.2;
      if (x < -34) x = -34 + ((-34 - x) % 4);
      // FIX batch 3 (coast): shot 19 landing lane (z -9..-1, x -36..-20) - blades
      // there stand right in front of the tracking camera and read as giant
      // cones, so fold them south of the lane (z -10.5), out of the camera lane.
      if (z > -9 && z < -1 && x > -36 && x < -20) z = -10.5;
      // Shot 18 foreground wedge (x -35..-17, z -34..-15): blades in the near
      // foreground of the coast camera read as giant cones, so fold them north
      // out of the wedge, spread over z -15..-10 so they read as mid-ground
      // texture instead of a bare void. Deterministic, no rng calls.
      if (x > -35 && x < -17 && z > -34 && z < -15) z = -15 + ((((x * 13.7) % 5) + 5) % 5);
      // BATCH 4 (river): no blade in the Kali Mas (x 26..34, z -20..32) - a blade
      // poking out of the water reads as a bug. Fold it to the nearer bank
      // (x 25.5 west / 34.5 east), so the grass edges the river instead.
      if (x > 26 && x < 34 && z > -20 && z < 32) x = x < 30 ? 25.5 : 34.5;
      // BATCH 4 (forest edge): no blade in the shot-23 camera corridor
      // (x -35..-23, z -32..-20) - the camera stands at (-33, 2.6, -30), so a
      // 0.6 m blade 1-2 m from the lens reads as a giant cone (same failure as
      // the coast shots in batch 3). Fold it north out of the corridor to
      // z -19..-17, at Wijaya's depth, where it reads as forest-floor grass.
      if (x > -35 && x < -23 && z > -32 && z < -20) z = -19 + ((((x * 7.3) % 2) + 2) % 2);
      // BATCH 5: no blade on the Majapahit plaza (x 35..58, z -46..-12) - blades
      // poking through the temple paving read as a bug. Fold them to the plaza's
      // south edge (z -47..-46), so the grass edges the plaza instead.
      if (x > 35 && x < 58 && z > -46 && z < -12) z = -47 + ((((x * 3.1) % 1) + 1) % 1);
      return [x, z];
    };
    const gr = rng(SEED + 13);
    // FIX fix-round-2 (parent score 6, shot 3): the dry blades were thin yellow
    // spikes (r 0.09, 0.6 m, #6A5A2A) that read as THORNS in Wijaya's foreground.
    // Blades are now wider + shorter + GREEN clumps (r 0.20, 0.55 m, #5A7A34):
    // forest-floor grass, not thorns. The dry/warm tone on the south plain is
    // gone with it - accepted, the thorn read was the worse defect.
    const bladeGeo = new THREE.ConeGeometry(0.20, 0.55, 4);
    bladeGeo.translate(0, 0.275, 0);
    const bladeM = new THREE.MeshLambertMaterial({ color: "#3A5A2A" });
    const dryM = new THREE.MeshLambertMaterial({ color: "#5A7A34", emissive: "#1E2A10" });
    const N_G = 400, N_D = 300; // FIX batch 2 round 2: dry blades 90 -> 200, so the
    // south plain in shot 13 reads as textured dry grass instead of a bare dark void.
    // The first 90 blades keep their seeded positions (the rng sequence is unchanged
    // up to index 90); the extra 110 blades densify the same z -30..-2 band.
    // FIX fix-batch-2: 200 -> 260, the extra 60 blades concentrate in the march lane
    // (x -20..10, z -11..-4) so the shot-13 foreground has texture right in front
    // of the new close camera.
    // BATCH 4: 260 -> 300, the extra 40 blades texture the ground around the shot-25
    // duel (x 10..30, z 8..28), which otherwise is bare grass between the camera
    // (z 8) and the duel (z 24). The first 260 blades keep their rng sequence.
    this.grassGreen = new THREE.InstancedMesh(bladeGeo, bladeM, N_G);
    this.grassDry = new THREE.InstancedMesh(bladeGeo, dryM, N_D);
    for (let i = 0; i < N_G; i++) {
      let x = -65 + gr() * 150; let z = gr() < 0.5 ? -45 + gr() * 41 : 30 + gr() * 24;
      [x, z] = clearPath(x, z);
      this.grassBase.push({ x, z, ph: gr() * 6.28, s: 0.7 + gr() * 0.9 });
    }
    for (let i = 0; i < N_D; i++) {
      let x: number, z: number;
      if (i < 200) {
        x = -60 + gr() * 130; z = gr() < 0.5 ? -30 + gr() * 28 : 30 + gr() * 12;
      } else if (i < 260) {
        x = -20 + gr() * 30; z = -11 + gr() * 7; // march-lane foreground band
      } else {
        x = 10 + gr() * 20; z = 8 + gr() * 20; // BATCH 4: shot-25 duel foreground band
      }
      [x, z] = clearPath(x, z);
      this.grassDryBase.push({ x, z, ph: gr() * 6.28, s: 0.5 + gr() * 0.5 });
    }
    for (const m of [this.grassGreen, this.grassDry]) { m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    const tuftGeo = new THREE.ConeGeometry(0.05, 0.28, 4);
    tuftGeo.translate(0, 0.14, 0);
    const tuftM = new THREE.MeshLambertMaterial({ color: "#4A6A2E" });
    const N_T = 300;
    this.tufts = new THREE.InstancedMesh(tuftGeo, tuftM, N_T);
    const tr2 = rng(SEED + 55);
    for (let i = 0; i < N_T; i++) {
      let x = -20 + tr2() * 40, z = -4 + tr2() * 1.5;
      [x, z] = clearPath(x, z); // FIX fix-batch-2: keep the small green tufts off the walkway (they pierced the slabs in shot 14)
      this.tuftBase.push({ x, z, ph: tr2() * 6.28, s: 0.7 + tr2() * 0.8 });
    }
    this.tufts.castShadow = false; this.tufts.receiveShadow = true; this.tufts.frustumCulled = false; this.tufts.layers.set(NOINK); R.add(this.tufts);

    // ---- birds: brown birds with a real body + wide wings, flap in update ----
    // FIX fix-round-2 (parent score 7, shot 2): the old birds were two small
    // BLACK chevrons (0.30 x 0.55, #1A1A1A, y 18-26) that read as SMUDGES in
    // the dusk sky. Now: 1.9 m wingspan (0.55 x 1.0 wings), a small centre body,
    // warm brown (#4A3428 + emissive #241608) and a resting V dihedral, flying
    // higher (y 26-34) so they read as birds, not dirt on the sky.
    const birdM = lam("birdSing", () => ({ color: "#4A3428", emissive: "#241608", side: THREE.DoubleSide }));
    const br2 = rng(SEED + 55);
    for (let i = 0; i < 12; i++) {
      const g = new THREE.Group();
      for (const s of [-1, 1]) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.04, 1.0), birdM);
        w.position.z = s * 0.45; g.add(w);
      }
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.12, 0.5), birdM);
      g.add(body);
      g.scale.setScalar(1.0);
      g.position.set(-50 + br2() * 80, 26 + br2() * 8, -12 + br2() * 30);
      g.userData = { off: br2() * 140, speed: 3 + br2() * 2, y0: g.position.y, z: g.position.z, ph: br2() * 6.28 };
      this.birds.push(g); R.add(g);
    }
  }

  /** camera-relative sun/moon, frozen per shot: the shot's mean view direction turned by az toward screen right, lifted by el */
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

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], phase = s.light, L = LIGHTS[phase];
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- light rig: camera-relative sun/moon frozen per shot, two-tone uniforms, shadow fit ----
    const K = LOOK[phase], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.fill.intensity = 0;
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[phase].bounce); TONE.uSat.value = LOOK[phase].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, sun disc (dusk sun) / moon disc (night), clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    this.sunDisc.visible = this.sunHalo.visible = true;
    (this.sunDisc.material as THREE.SpriteMaterial).color.set(phase === "night" ? new THREE.Color(1.2, 1.4, 2.0) : new THREE.Color(6.0, 4.4, 2.4));
    this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
    this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(phase === "night" ? 1.1 : 1.7)));
    this.sunHalo.position.copy(this.sunDisc.position);
    this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(phase === "night" ? 12 : 24)));
    (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(phase === "night" ? 0.5 : 1.3);
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      const base = this.cloudBase[i];
      m.position.set(base.x + t * 1.5, base.y, base.z);
      if (m.position.x > 750) m.position.x -= 1500;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[phase][i % 4];
      mat.color.setScalar(phase === "night" ? 0.6 : 0.95); // night clouds darker, dusk muted (was 1.1: the cream clouds read as flat panels in shot 5)
    }
    // ---- grass sway (wind +x) ----
    for (let i = 0; i < this.grassBase.length; i++) {
      const g = this.grassBase[i];
      this.q.setFromAxisAngle(V(0, 0, 1), 0.07 * Math.sin(t * 1.6 + g.ph));
      this.m4.compose(this.v.set(g.x, 0, g.z), this.q, this.sc.set(g.s, g.s, g.s));
      this.grassGreen.setMatrixAt(i, this.m4);
    }
    this.grassGreen.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < this.grassDryBase.length; i++) {
      const g = this.grassDryBase[i];
      this.q.setFromAxisAngle(V(0, 0, 1), 0.09 * Math.sin(t * 1.8 + g.ph));
      this.m4.compose(this.v.set(g.x, 0, g.z), this.q, this.sc.set(g.s, g.s, g.s));
      this.grassDry.setMatrixAt(i, this.m4);
    }
    this.grassDry.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < this.tuftBase.length; i++) {
      const g = this.tuftBase[i];
      this.q.setFromAxisAngle(V(0, 0, 1), 0.1 * Math.sin(t * 1.9 + g.ph));
      this.m4.compose(this.v.set(g.x, 0, g.z), this.q, this.sc.set(g.s, g.s, g.s));
      this.tufts.setMatrixAt(i, this.m4);
    }
    this.tufts.instanceMatrix.needsUpdate = true;
    // ---- coast: the sea drifts (texture offset), the foam breathes on the
    // waterline, the junks bob at anchor (all pure functions of t, so stills
    // are deterministic). The bob is small (±5 cm, ±1 deg) so the deck soldiers
    // in shot 18 (cast.ts, static at deck height) never visibly float or sink.
    this.seaTex.offset.x = (t * 0.004) % 1;
    this.seaTex.offset.y = (t * 0.002) % 1;
    (this.foam.material as THREE.MeshBasicMaterial).opacity = 0.28 + 0.14 * Math.sin(t * 0.8);
    for (const ship of this.ships) {
      const ph = ship.userData.ph as number;
      // shot 17: the fleet sails east toward the coast (trade moves to Demak),
      // ~1.1 m over the shot. Every other shot the ships sit at anchor.
      ship.position.x = (ship.userData.bx as number) + (id === 17 ? (f - 1290) * 0.012 : 0);
      ship.position.y = 0.05 + 0.05 * Math.sin(t * 0.9 + ph);
      ship.rotation.z = 0.02 * Math.sin(t * 0.7 + ph);
      ship.rotation.x = 0.015 * Math.sin(t * 0.8 + ph * 2);
    }
    // ---- torches flicker (flame scale + glow pulse) ----
    for (const tor of this.torches) {
      const fl = 1 + 0.15 * Math.sin(t * 9 + tor.ph) + 0.08 * Math.sin(t * 17 + tor.ph * 2);
      tor.flame.scale.set(fl, 1 + 0.2 * Math.sin(t * 11 + tor.ph), fl);
      (tor.glow.material as THREE.SpriteMaterial).opacity = 0.75 + 0.2 * Math.sin(t * 9 + tor.ph);
    }
    // ---- gate banners wave (wind +x); hidden in the tight terrace shots
    // (5, 6, 7, 8): the gate dressing does not fit those framings - at any x
    // the banners read as red strips cut at the frame edges or a giant panel
    // filling the top corner. In shots 12-13 (Paregreg) the FRAME-LEFT banner
    // turns BLUE (west camp) while the right stays red (east camp).
    // banners[0] is at x -4.2 (world west) which reads frame-RIGHT from the
    // north-looking battle camera, so the blue one is banners[1] (x +4.2,
    // frame-left) - v1 used index 0 and the blue banner came out on the right,
    // opposite the map (shot 11: blue west on the left).
    for (let i = 0; i < this.banners.length; i++) {
      const b = this.banners[i];
      b.visible = id !== 5 && id !== 6 && id !== 7 && id !== 8;
      if (!b.visible) continue;
      b.material = i === 1 && (id === 12 || id === 13) ? this.bannerBlueM : this.bannerRedM;
      b.rotation.x = 0.06 * Math.sin(t * 1.6 + i * 1.9);
      b.rotation.z = 0.04 * Math.sin(t * 1.3 + i);
    }
    // Majapahit gate banners wave with the same wind (they are children of the
    // majapahit group, so they are hidden with it outside shots 29-34).
    for (let i = 0; i < this.majaBanners.length; i++) {
      this.majaBanners[i].rotation.x = 0.06 * Math.sin(t * 1.6 + i * 1.9);
      this.majaBanners[i].rotation.z = 0.04 * Math.sin(t * 1.3 + i);
    }
    // ---- map: trade arrow, region glow dots, split overlays ----
    // Dots are gold glows on the painted map dots. Shot 1: Majapahit lights.
    // Shot 4: the outer regions light one by one (still f285 shows Palembang,
    // Brunei, Sulu lit, Maluku half-lit). Shot 11: the island splits blue vs
    // red (dots hidden under the overlays). Shot 14: the outer regions go dark
    // one by one (still f1080 catches the sequence mid-way). Shot 17: the
    // trade arrow grows toward Demak; Demak + Majapahit stay lit.
    const fadeIn = (a: number, b: number) => clamp01((f - a) / (b - a));
    const fadeOut = (a: number, b: number) => 1 - clamp01((f - a) / (b - a));
    const setDot = (key: string, op: number) => {
      this.dotMats[key].opacity = op;
      const mesh = this.dotMeshes.find((d) => this.dotMats[key] === (d.material as THREE.MeshBasicMaterial));
      if (mesh) mesh.visible = op > 0;
    };
    const setArrow = (g: THREE.Group, op: number) => {
      (g.userData.mat as THREE.MeshBasicMaterial).opacity = op;
      g.visible = op > 0;
    };
    setArrow(this.arrowTrade, id === 17 ? fadeIn(1295, 1335) : 0);
    setDot("majapahit", id === 1 ? fadeIn(5, 40) : (id === 4 || id === 14 || id === 17 ? 1 : 0));
    setDot("palembang", id === 4 ? fadeIn(245, 265) : id === 14 ? fadeOut(1055, 1075) : 0);
    setDot("brunei", id === 4 ? fadeIn(255, 275) : id === 14 ? fadeOut(1065, 1085) : 0);
    setDot("sulu", id === 4 ? fadeIn(265, 285) : id === 14 ? fadeOut(1075, 1095) : 0);
    setDot("maluku", id === 4 ? fadeIn(275, 295) : id === 14 ? fadeOut(1085, 1105) : 0);
    setDot("demak", id === 4 ? fadeIn(300, 325) : (id === 14 || id === 17 ? 1 : 0));
    const splitK = id === 11 ? fadeIn(785, 820) : 0;
    this.splitTintM.opacity = 0.45 * splitK; this.splitTint.visible = splitK > 0;
    this.splitLabelWestM.opacity = splitK; this.splitLabelWest.visible = splitK > 0;
    this.splitLabelEastM.opacity = splitK; this.splitLabelEast.visible = splitK > 0;
    // ---- Daha fort (shot 19 only): the siege target, invisible in every other shot.
    this.fort.visible = id === 19;
    // ---- Majapahit site: the temple complex in shots 2, 20, 21, 22 (hook,
    // ruins, crack, end card); the ruins only in shot 20 (the old order in
    // the foreground); the market never (no market shot in the 22). The
    // Majapahit torches burn only in the Majapahit shots (they stand in the
    // SE plaza, off-frame in every other shot, but hiding them outside those
    // shots removes all regression risk).
    const MAJA = id === 2 || id === 20 || id === 21 || id === 22;
    this.majapahit.visible = MAJA;
    this.ruins.visible = id === 20;
    // The crack is the "after 1527" state: visible in the ruins shot and the
    // two closing shots, NEVER in shot 2 (the intact temple of the hook).
    this.crack.visible = id === 20 || id === 21 || id === 22;
    this.market.visible = false;
    for (const t of this.majaTorches) t.group.visible = MAJA;
    // ---- fallen crown (shot 9 only): the empty throne after both great men are
    // gone - the crown lying on the top step tells it with no characters in
    // frame. The fallen torch stays hidden: no falling-king scene in Majapahit.
    this.fallenCrown.visible = id === 9;
    this.fallenTorch.visible = false;
    // ---- birds fly +x across the sky ----
    for (const b of this.birds) {
      const d = b.userData as { off: number; speed: number; y0: number; z: number; ph: number };
      const x = -60 + ((t * d.speed + d.off) % 150);
      b.position.set(x, d.y0 + Math.sin(t * 0.8 + d.ph) * 1.2, d.z);
      const flap = 0.45 * Math.sin(t * 6 + d.ph);
      // resting V dihedral (FIX fix-round-2): wings sit at +-0.4 rad so the bird
      // reads as a bird even mid-flap, not two flat black bars.
      (b.children[0] as THREE.Mesh).rotation.x = 0.4 + flap;
      (b.children[1] as THREE.Mesh).rotation.x = -0.4 - flap;
    }
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, f, { pos: cam.position, right });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const tint = phase === "night" ? "#c8d8ff" : "#ffcf9e";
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
      if (a.mat.emissiveMap) a.mat.emissive.set(tint);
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
