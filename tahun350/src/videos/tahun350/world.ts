// The 350 TAHUN world as one three.js scene: a classroom with the
// textbook, the open sea with a three-masted VOC ship, the Banten
// harbor, a spice market, the VOC charter desk, a Nusantara map wall,
// an archive room, a coastal fort at dusk, a jungle clearing, a
// timeline wall 1596 to 1945, and a hill with the red-and-white flag.
// All from code (boxGeometry, cylinders, cones, canvas-painted
// textures). NO GLB props anywhere. update(id, f, camera) poses
// everything for shot `id` at frame f (pure function of id + f).
// 24-shot board 2026-12-08 (story.ts). The people are staged by
// cast.ts (stage()), never built here. Deterministic seeded layout
// (seed 20261208 from story.ts). The ship sails, flags rise and fall,
// the stamp slams, the map lights up region by region. The book
// closes in S19 and the stamp hits in S20.
// Fixed landmarks (story.ts): textbook (0, 0.9, 0), ship z -6,
// map wall z -4, timeline wall z -4, fort (0, 0, -6), hill (0, 0, -4).
import * as THREE from "three";
import { V, lam, addVeg, Batch } from "./build";
import { ctex, cloudHD, rng, cobble, planks, planksHD, stoneHD, water, brick, facade, grassHD, rep } from "./paint";
import { LIGHTS, LOOK, LightPreset, Phase } from "./lights";
import { beatPulse } from "./beats";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, SEED, focusAt, flagPhase, stampPhase, glide, clamp01, smooth } from "./story";

type Mats = Record<string, THREE.MeshLambertMaterial>;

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

// ---------------- canvas textures (all drawn from code, no images) ----------------
// The textbook page: cream paper, ruled lines, the giant "350" in dark red.
// This is the hook: the number fills the frame from f0.
// Batch 1 fix: the "350" was 300 px in a mid red and read pale and small
// under the bloom; it is now 340 px in a near-black red with a dark outline.
// Batch 1c fix: even #6E1A10 rendered as pale salmon (measured 211,129,91
// in the S01 still) under the bright day sun plus the grade curve lifting
// mids, so the inks go far darker and bolder: "350" near-black dark red at
// 360 px, the subtitle near-black at 88 px, the top line darker and bolder.
// The textbook page: ruled lines, the giant "350", the caption lines.
// Batch 1d fix (attempt 3, new approach): attempts 1-2 only darkened the
// inks (#6E1A10 to #2A0805) and the "350" STILL renders grey-taupe
// (measured 191,172,140 in the S01 still) because the page is a Lambert
// plane under the bright day sun plus the grade lift, and the top line
// and "TAHUN DIJAJAH" were wider than the S01 frame so they clipped at
// both edges. Two changes: the page text is now drawn to fit inside the
// central 55% of the canvas (the part the S01 push-in actually frames),
// and the pages plane itself uses an unlit material (see below), so the
// ink renders as drawn instead of being lifted by the sun.
const bookPageTex = () => ctex("bookPage350", 1024, 768, (g) => {
  g.fillStyle = "#F5F0DC"; g.fillRect(0, 0, 1024, 768);
  g.strokeStyle = "#B8AE90"; g.lineWidth = 3;
  for (let y = 120; y < 768; y += 56) { g.beginPath(); g.moveTo(70, y); g.lineTo(954, y); g.stroke(); }
  g.fillStyle = "#2A0805";
  g.font = "800 320px Poppins, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.strokeStyle = "#140302"; g.lineWidth = 14;
  g.strokeText("350", 512, 330);
  g.fillText("350", 512, 330);
  g.fillStyle = "#171009";
  g.font = "800 60px Poppins, sans-serif";
  g.fillText("TAHUN DIJAJAH", 512, 590);
  g.font = "800 28px Poppins, sans-serif"; g.fillStyle = "#2E2620";
  g.fillText("Indonesia dijajah Belanda selama", 512, 90);
});
// The textbook cover: dark red cloth, gold border, title. The "BUKAN 350
// TAHUN" stamp is a separate plane (stampText) that fades in with the
// stamp slam in S20, so the cover reads clean in S01/S02/S19.
// Batch 1d fix (attempt 3, new approach): the two-line title sat in the
// middle of the cover (canvas y 300/420), exactly where the stamp text
// lands, so in S20/S23/S24 the stamp and the title collided into one
// unreadable jumble. The title is now ONE line on the far strip of the
// cover (y 120) and "BUKU PELAJARAN" on the near strip (y 700); the
// middle band (canvas y ~180-590, where the stamp lands) stays empty
// red, so the stamp reads cleanly on its own.
const bookCoverTex = () => ctex("bookCover350", 1024, 768, (g) => {
  g.fillStyle = "#6E1F18"; g.fillRect(0, 0, 1024, 768);
  g.strokeStyle = "#C9A227"; g.lineWidth = 10; g.strokeRect(36, 36, 952, 696);
  g.strokeStyle = "#C9A227"; g.lineWidth = 4; g.strokeRect(58, 58, 908, 652);
  g.fillStyle = "#F5F0DC"; g.font = "800 84px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("SEJARAH INDONESIA", 512, 120);
  g.fillStyle = "#C9A227"; g.font = "800 48px Poppins, sans-serif";
  g.fillText("BUKU PELAJARAN", 512, 700);
});
// The rubber stamp text, bright red-orange ink, slightly rotated, transparent background.
// Batch 1 fix: the old #A03028 ink on the dark red cover (#6E1F18) was red on
// red and invisible in the still; the ink is now a bright orange-red that
// contrasts with the cover, larger, with a dark outline.
// Batch 1c fix: the two lines were 156 px apart at 140 px font, so they
// nearly touched and collided when viewed at the shallow S20 angle; now
// 190 px apart at 120 px font, a clear gap between the lines.
const stampTextTex = () => ctex("stampBUKAN", 1024, 384, (g) => {
  g.clearRect(0, 0, 1024, 384);
  g.fillStyle = "#FF5A30";
  g.font = "800 120px Poppins, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.save(); g.translate(512, 192); g.rotate(-0.06);
  g.strokeStyle = "#5A1408"; g.lineWidth = 10;
  g.strokeText("BUKAN", 0, -95); g.strokeText("350 TAHUN", 0, 95);
  g.fillText("BUKAN", 0, -95); g.fillText("350 TAHUN", 0, 95); g.restore();
  g.strokeStyle = "#FF5A30"; g.lineWidth = 8; g.strokeRect(30, 30, 964, 324);
});
// The Nusantara map: parchment, islands as painted blobs, compass rose,
// year labels. Batch 1 fix: the islands were smooth ellipses that read as
// abstract green blobs, all one colour, with year labels sitting on top of
// them (so the S17/S18 glow bleached the labels). They are now wobbly
// coastal polygons, one distinct colour per island, and the year labels sit
// in the sea gaps beside their islands, not on them. Same island centres
// and extents as before, so the flag/shade/glow/crown spots still align.
// Portrait layout (1280x1600, aspect 0.8) to match the 5.2 x 6.5 m wall
// plane: a landscape map would never fit a portrait frame (proj check).
const mapTex = () => ctex("mapNusantara", 1280, 1600, (g, r) => {
  g.fillStyle = "#E8D9B0"; g.fillRect(0, 0, 1280, 1600);
  g.strokeStyle = "#8A7A5A"; g.lineWidth = 6; g.strokeRect(20, 20, 1240, 1560);
  // A wobbly coastal polygon around (cx, cy) with radii (rx, ry) and
  // rotation: 14 points, each jittered radially so the coast reads as a
  // real island, not a smooth ellipse. Points are generated once and used
  // for both the fill and the outline so they match.
  const island = (cx: number, cy: number, rx: number, ry: number, rot: number, col: string) => {
    const pts: [number, number][] = [];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const k = 1 + (r() - 0.5) * 0.5;
      pts.push([Math.cos(a) * rx * k, Math.sin(a) * ry * k]);
    }
    const trace = () => {
      g.beginPath();
      pts.forEach(([x, y], i) => { if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); });
      g.closePath();
    };
    g.save(); g.translate(cx, cy); g.rotate(rot); g.fillStyle = col;
    trace(); g.fill();
    g.strokeStyle = "rgba(58,46,38,0.55)"; g.lineWidth = 4;
    trace(); g.stroke(); g.restore();
  };
  // Sumatra (long, diagonal, upper left), Kalimantan (round, upper right),
  // Java (long, thin, middle), Sulawesi (star-like, lower middle),
  // Papua (big, bottom right). One distinct colour per island so the S10
  // kingdoms split reads as many regions, not one green mass.
  island(280, 420, 260, 80, -0.5, "#7A9A5A");
  island(935, 520, 190, 170, 0, "#4E8A7A");
  island(443, 810, 360, 55, -0.05, "#A08A4E");
  // Sulawesi: two crossed ellipses for its K shape.
  island(984, 960, 100, 140, 0.3, "#8A6A7A");
  island(984, 960, 140, 60, -0.9, "#8A6A7A");
  island(1033, 1255, 170, 120, 0, "#8A6E4E");
  g.fillStyle = "#1A140E"; g.font = "800 72px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("NUSANTARA", 640, 110);
  g.font = "800 60px Poppins, sans-serif";
  // Year labels sit in the sea gaps, clear of the islands and the flags,
  // so the S17/S18 region glow never washes them out. "1596" sits above
  // the Sumatra crown (S10), not under it.
  // Batch 1c fix: the labels were #3A2E26 at 52-64 px and rendered pale
  // and low-contrast under the day light plus the grade lift; now
  // near-black and larger.
  g.fillText("1596", 280, 200);
  g.fillText("1602", 443, 950);
  g.fillText("1945", 1033, 1470);
  g.fillStyle = "#5A1A12"; g.font = "800 52px Poppins, sans-serif";
  g.fillText("BANTEN", 200, 610);
  // compass rose, top right.
  g.strokeStyle = "#3A2E26"; g.lineWidth = 8;
  g.beginPath(); g.moveTo(1120, 180); g.lineTo(1120, 300); g.moveTo(1060, 240); g.lineTo(1180, 240); g.stroke();
  g.fillStyle = "#3A2E26"; g.font = "800 40px Poppins, sans-serif"; g.fillText("U", 1120, 160);
});
// The timeline wall: 1596 to 1945, a horizontal line with ticks, the big
// "349" in the middle, small labels under each tick.
// Batch 1 fix: the caption "TAHUN, BUKAN SATU KUASA" was one long line
// spanning 68% of the 10 m wall, so a portrait frame cut it mid-word at
// both edges. It is now two short centred lines ABOVE the tick line
// (world y ~2.0/1.6, ~41%/48% from the top of the S15 frame), clear of
// the subtitle band at ~72%. The old sub-line sat at 72% and collided
// with the subtitle, so it is dropped; the ticks already show the years.
const timelineTex = () => ctex("timeline1596_1945", 2048, 1024, (g) => {
  g.fillStyle = "#EFE8D2"; g.fillRect(0, 0, 2048, 1024);
  // Batch 1d fix (attempt 3, new approach): attempts 1-2 darkened the
  // "349" ink and the caption, but the overlay glow plane (timelineGlow,
  // Normal blending, in front of the text) still tinted them gold in the
  // render (caption measured gold-olive 180,158,47 in the S15 still).
  // The warm light is now BAKED INTO the panel as a radial glow drawn
  // BEHIND the text, so the ink stays dark on a warm panel, and the
  // overlay glow plane is zeroed in update() (kept, but opacity 0).
  const glow = g.createRadialGradient(1024, 380, 60, 1024, 380, 560);
  glow.addColorStop(0, "rgba(255,196,100,0.55)"); glow.addColorStop(1, "rgba(255,196,100,0)");
  g.fillStyle = glow; g.fillRect(0, 0, 2048, 1024);
  // Batch 1c fix: the "349" was 220 px at y 300 and its tops touched the
  // panel edge in the S15 still; now 200 px at y 320, with breathing room.
  g.fillStyle = "#8A2A20"; g.font = "800 200px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("349", 1024, 320);
  g.fillStyle = "#3A2E26"; g.font = "800 52px Poppins, sans-serif";
  g.fillText("TAHUN, BUKAN", 1024, 430);
  g.fillText("SATU KUASA", 1024, 510);
  g.strokeStyle = "#3A2E26"; g.lineWidth = 10;
  g.beginPath(); g.moveTo(140, 620); g.lineTo(1908, 620); g.stroke();
  const ticks: [number, string][] = [[1596, "1596"], [1602, "1602"], [1800, "1800"], [1904, "1904"], [1912, "1912"], [1945, "1945"]];
  g.fillStyle = "#3A2E26"; g.font = "800 56px Poppins, sans-serif"; g.textAlign = "center";
  for (const [year, label] of ticks) {
    const x = 140 + ((year - 1596) / (1945 - 1596)) * 1768;
    g.beginPath(); g.moveTo(x, 590); g.lineTo(x, 650); g.stroke();
    g.fillText(label, x, 700);
  }
  // Batch 1c fix: the bottom 40 percent of the panel was empty cream in
  // S15/S16; a thin rule and a small caps line fill the foot of the wall.
  g.strokeStyle = "#8A7A5A"; g.lineWidth = 4;
  g.beginPath(); g.moveTo(140, 900); g.lineTo(1908, 900); g.stroke();
  g.fillStyle = "#3A2E26"; g.font = "800 44px Poppins, sans-serif";
  g.fillText("SEJARAH KOLONIAL BELANDA", 1024, 970);
});
// The VOC charter document: cream paper, ruled lines, a big "VOC" seal.
const charterTex = () => ctex("charterVOC", 1024, 768, (g) => {
  g.fillStyle = "#F5F0DC"; g.fillRect(0, 0, 1024, 768);
  g.strokeStyle = "#C9C2A8"; g.lineWidth = 3;
  for (let y = 140; y < 640; y += 52) { g.beginPath(); g.moveTo(80, y); g.lineTo(944, y); g.stroke(); }
  g.fillStyle = "#3A2E26"; g.font = "800 72px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("OCTROOI", 512, 100);
  // Batch 1d fix (attempt 3, new approach): the single bottom line
  // "Vereenigde Oostindische Compagnie" was wider than the S07 frame at
  // the desk, so its tail clipped at the right edge; shrinking the font
  // twice (attempts 1-2) never fixed a line that is wider than the frame.
  // It is now TWO short lines, centred, both inside the framed band.
  g.font = "400 28px Poppins, sans-serif"; g.fillStyle = "#3A2E26";
  g.fillText("Vereenigde Oostindische", 512, 620);
  g.fillText("Compagnie", 512, 655);
  g.fillStyle = "#8A2A20"; g.font = "800 150px Poppins, sans-serif";
  g.fillText("VOC", 512, 420);
});
// The crowd mural behind S22: a painted Nusantara map over a sunrise,
// per the storyboard ("the map of Nusantara behind them as a mural").
// Batch 1 fix: it was a row of black pin silhouettes that read as bowling
// pins; it is now the map itself, landscape, with a rising sun.
const muralTex = () => ctex("muralCrowd", 2048, 1024, (g, r) => {
  const grad = g.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, "#2E3A5A"); grad.addColorStop(0.55, "#C96A3A"); grad.addColorStop(1, "#E8C878");
  g.fillStyle = grad; g.fillRect(0, 0, 2048, 1024);
  // a simplified landscape Nusantara: parchment sea, island polygons.
  g.fillStyle = "rgba(232,217,176,0.92)"; g.fillRect(120, 90, 1808, 700);
  g.strokeStyle = "#8A7A5A"; g.lineWidth = 5; g.strokeRect(120, 90, 1808, 700);
  const isl = (cx: number, cy: number, rx: number, ry: number, rot: number, col: string) => {
    const pts: [number, number][] = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2, k = 1 + (r() - 0.5) * 0.45;
      pts.push([Math.cos(a) * rx * k, Math.sin(a) * ry * k]);
    }
    g.save(); g.translate(cx, cy); g.rotate(rot); g.fillStyle = col;
    g.beginPath(); pts.forEach(([x, y], i) => { if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); });
    g.closePath(); g.fill(); g.restore();
  };
  isl(420, 300, 300, 80, -0.35, "#7A9A5A");
  isl(1050, 330, 200, 150, 0, "#4E8A7A");
  isl(700, 560, 380, 55, -0.05, "#A08A4E");
  isl(1400, 560, 110, 130, 0.3, "#8A6A7A");
  isl(1650, 660, 180, 110, 0, "#8A6E4E");
  // Batch 1c fix: the sun was drawn BEFORE the parchment rect, so it was
  // hidden behind it (no sunrise read in S22); now it is drawn after, at
  // the top-right of the parchment, as a rising sun with a halo. The title
  // was at y 880 (near the mural bottom, at the characters head height,
  // hidden behind the sultan crown); now it sits at the top, white on the
  // dark blue sky, above every head.
  g.fillStyle = "#F5D878"; g.beginPath(); g.arc(1550, 200, 130, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "rgba(245,216,120,0.5)"; g.lineWidth = 12;
  g.beginPath(); g.arc(1550, 200, 160, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "#F5F0DC"; g.font = "800 84px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("NUSANTARA", 1024, 80);
});
// The blackboard: dark green board, chalk text.
const blackboardTex = () => ctex("blackboard350", 1024, 512, (g) => {
  g.fillStyle = "#2E4A3A"; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = "#F5F0DC"; g.font = "800 110px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("350 TAHUN?", 512, 220);
  g.font = "400 52px Poppins, sans-serif"; g.fillStyle = "#E8D9B0";
  g.fillText("benarkah begitu?", 512, 330);
});
// Sail cloth: cream with seam lines, no text.
// Batch 1 fix: the old sail had a red "VOC" on every sail, so the ship
// read as a floating billboard; the VOC now lives only on the charter
// document and the mast flag, as it should.
// Batch 1c fix: the flat cream sails read as pale rectangles in S04; a
// warm dawn gradient (pale gold at the foot, cream at the head) makes
// them read as dawn-lit cloth.
const sailTex = () => ctex("sailVOC", 512, 512, (g) => {
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "#F5EED8"); grad.addColorStop(0.6, "#EFE0B8"); grad.addColorStop(1, "#E8C888");
  g.fillStyle = grad; g.fillRect(0, 0, 512, 512);
  // Batch 1e (S04): the flat cream sails read as pale rectangles. A soft
  // bright belly in the centre (the cloth bulging toward the sun) and a
  // dark ink border around the edge make each sail read as a cloth panel.
  const belly = g.createRadialGradient(256, 256, 20, 256, 256, 280);
  belly.addColorStop(0, "rgba(255,255,240,0.55)"); belly.addColorStop(1, "rgba(255,255,240,0)");
  g.fillStyle = belly; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "#C9B890"; g.lineWidth = 4;
  for (let y = 0; y < 512; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.strokeStyle = "rgba(138,42,32,0.35)"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 512); g.stroke();
  g.strokeStyle = "#3A2A1E"; g.lineWidth = 12;
  g.strokeRect(6, 6, 500, 500);
});
// Dutch tricolor flag (orange-white-blue, 1596 era orange).
const dutchFlagTex = () => ctex("flagDutch", 256, 160, (g) => {
  g.fillStyle = "#E86A20"; g.fillRect(0, 0, 256, 53);
  g.fillStyle = "#F5F0DC"; g.fillRect(0, 53, 256, 54);
  g.fillStyle = "#2E4A7A"; g.fillRect(0, 107, 256, 53);
});
// Red-and-white flag.
const indoFlagTex = () => ctex("flagIndo", 256, 160, (g) => {
  g.fillStyle = "#C03028"; g.fillRect(0, 0, 256, 80);
  g.fillStyle = "#F5F0DC"; g.fillRect(0, 80, 256, 80);
});

// ---------------- the World ----------------
export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private rim: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#c8b8a8", 35, 450);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<Phase, THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private cloudBase: { x: number; y: number; z: number; w: number; h: number; op: number }[] = [];
  // environments (each its own group, gated visible per shot in update())
  private classroom: THREE.Group; private sea: THREE.Group; private ship: THREE.Group;
  private harbor: THREE.Group; private market: THREE.Group; private charter: THREE.Group;
  private mapWall: THREE.Group; private palaces: THREE.Group; private archive: THREE.Group; private fort: THREE.Group;
  private jungle: THREE.Group; private timeline: THREE.Group; private hill: THREE.Group;
  private crowdGround: THREE.Group;
  // animated props (kept as refs so update() can pose them per frame)
  private shipSails: THREE.Mesh[] = [];
  private wake: THREE.Mesh;
  private mapFlags: THREE.Mesh[] = [];
  private mapPoles: THREE.Mesh[] = [];
  private mapShips: THREE.Mesh[] = [];
  private mapCrowns: THREE.Object3D[] = [];
  private mapGlow: THREE.Mesh[] = [];
  private banners: THREE.Mesh[] = [];
  private fortFlag: THREE.Mesh;
  private hillFlag: THREE.Mesh;
  private hillMound: THREE.Mesh;
  private hillSun: THREE.Sprite;
  private crowdRow: THREE.Group;
  private timelineVignettes: THREE.Mesh[] = [];
  private stamp: THREE.Group; private stampText: THREE.Mesh;
  private bookPages: THREE.Mesh; private bookCover: THREE.Mesh;
  private timelineGlow: THREE.Mesh;
  private smokePuffs: THREE.Sprite[] = [];
  private smokeBase: { x: number; y: number; z: number; ph: number; sc: number; op: number }[] = [];
  private torchFlames: THREE.Sprite[] = [];
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor() {
    const R = this.root, M: Mats = {};
    const mat = (key: string, make: () => THREE.MeshLambertMaterialParameters) => (M[key] ??= lam(key, make));
    // ---- sky + light (same rig as Trulek: gradient sky dome, sun disc + halo, 16 clouds) ----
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
    const discTex = () => ctex("sunDisc350", 128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    const haloTex = () => ctex("sunHalo350", 256, 256, (g) => {
      const im = g.createImageData(256, 256);
      for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
        const u = Math.hypot(x - 127.5, y - 127.5) / 128;
        const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
        const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
      }
      g.putImageData(im, 0, 0);
    });
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.8, 3.0), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#b8c0d0", "#5a5044", 0.8);
    this.sun = new THREE.DirectionalLight("#ffe0a8", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.fill = new THREE.DirectionalLight("#3a4a7a", 0.2);
    this.rim = new THREE.DirectionalLight("#ffd8b0", 0);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target, this.rim, this.rim.target);
    this.cloudMaps = {
      dawn: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.dawn.cloud)),
      day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)),
      dusk: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.dusk.cloud)),
      grey: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.grey.cloud)),
    };
    for (let i = 0; i < 16; i++) {
      const ring = i % 2, a = (i / 16) * Math.PI * 2 + 0.3 + ring * 0.13, d = ring === 0 ? 350 + (i % 4) * 25 : 500 + (i % 4) * 40;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.dawn[i % 4], color: new THREE.Color(0.5, 0.55, 0.7), transparent: true, depthWrite: false, fog: false, opacity: 0.4 + (i % 5) * 0.08 }));
      const w = 120 + ((i * 37) % 4) * 35 + (i % 3) * 12;
      const h = w * (0.28 + (i % 4) * 0.07);
      m.position.set(Math.cos(a) * d, 90 + (i % 5) * 28 + (i % 3) * 9, Math.sin(a) * d); m.scale.set(w, h, 1);
      m.rotation.z = ((i * 13) % 7 - 3) * 0.02;
      m.layers.set(NOINK);
      this.clouds.push(m); this.cloudBase.push({ x: m.position.x, y: m.position.y, z: m.position.z, w, h, op: 0.4 + (i % 5) * 0.08 }); R.add(m);
    }

    // ---- shared materials ----
    const wood = mat("wood350", () => ({ map: planksHD(), color: "#8A6E4A" }));
    const woodDark = mat("woodDark350", () => ({ map: planks(), color: "#5A4630" }));
    const floorWood = mat("floor350", () => ({ map: planksHD(), color: "#9A7A52" }));
    const wallPlaster = mat("wall350", () => ({ map: facade("wall350", 4, 3, { wall: "#E8DCC0", shutter: "#5A4630" }), color: "#E8DCC0" }));
    const stoneWall = mat("stone350", () => ({ map: stoneHD(), color: "#B8A888" }));
    const brickWall = mat("brick350", () => ({ map: brick(), color: "#8A5A42" }));
    // Batch 1 fix: the cobble and grass textures were stretched over 30-40 m
    // planes, so each cobble read as a ~1 m disc and the grass tufts as giant
    // V shapes. Repeat them so one tile is ~5 m (cobble) / ~6 m (grass).
    const cobbleGround = mat("cobble350", () => ({ map: rep(cobble(), 6, 6), color: "#9A8A6E" }));
    const grassGround = mat("grass350", () => ({ map: rep(grassHD(), 6, 6), color: "#6E8A4E" }));
    // Batch 1 fix: the sea texture was stretched over a 700 m plane, so its
    // wave strokes were ~100 m long and the sea read as flat dark blue.
    // Repeat it so one tile is ~70 m and the waves read at shot scale.
    const seaMat = mat("sea350", () => ({ map: rep(water(), 10, 10), color: "#2E5A6E" }));
    // Batch 1e: the S04 foreground sea uses a denser repeat (one tile
    // ~35 m instead of ~70 m) so the wave strokes read at shot scale in
    // the foreground; the harbor quay water keeps seaMat (S05 passed).
    const seaMatS04 = mat("sea350b", () => ({ map: rep(water(), 20, 20), color: "#2E5A6E" }));
    const sailMat = mat("sail350", () => ({ map: sailTex(), color: "#EFE8D2" }));
    const hullMat = mat("hull350", () => ({ color: "#3A2A1E" }));
    const mastMat = mat("mast350", () => ({ color: "#5A4630" }));
    const goldMat = mat("gold350", () => ({ color: "#C9A227" }));
    const inkMat = mat("ink350", () => ({ color: "#241726" }));
    const paperMat = mat("paper350", () => ({ color: "#F5F0DC" }));

    // ================= CLASSROOM (S01, S02, S03, S19, S20, S23, S24) =================
    const classroom = this.classroom = new THREE.Group();
    const floor = plane(30, 30, floorWood); floor.rotation.x = -Math.PI / 2; floor.position.y = 0; classroom.add(floor);
    const backWall = plane(30, 9, wallPlaster); backWall.position.set(0, 4.5, -6); classroom.add(backWall);
    const leftWall = plane(20, 9, wallPlaster); leftWall.rotation.y = Math.PI / 2; leftWall.position.set(-8, 4.5, 2); classroom.add(leftWall);
    // window on the back wall, left: bright sky plane + frame + light shaft.
    const win = plane(2.4, 3.2, new THREE.MeshBasicMaterial({ color: "#CFE0F0" })); win.position.set(-4.5, 5, -5.98); win.layers.set(NOINK); classroom.add(win);
    // window frame: four thin bars around the bright pane (a solid box here
    // would cover the window itself).
    const winBarH = (y: number) => { const b = box(2.8, 0.2, 0.1, woodDark); b.position.set(-4.5, y, -5.96); classroom.add(b); };
    const winBarV = (x: number) => { const b = box(0.2, 3.6, 0.1, woodDark); b.position.set(x, 5, -5.96); classroom.add(b); };
    winBarH(6.7); winBarH(3.3); winBarV(-5.8); winBarV(-3.2);
    const shaft = plane(3.2, 6, new THREE.MeshBasicMaterial({ color: "#FFF2C8", transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }));
    shaft.rotation.set(0.5, 0.3, 0.2); shaft.position.set(-3.2, 3, -3); shaft.layers.set(NOINK); classroom.add(shaft);
    // blackboard on the back wall, right.
    // Batch 1 fix: it was at x 3.5, so its text sat past the right frame
    // edge in every classroom shot ("350 TAH" cut off); now centred at
    // x 1.2 so the whole board and its chalk text fit in frame.
    // Batch 1c fix: it was at y 4.6 (spans 3.3-5.9) but the pull-back
    // cameras (S02/S19/S23/S24) only show up to y ~4.7 at the wall, so the
    // top line was clipped at the frame top; now at y 3.8 (spans 2.5-5.1).
    const board = plane(5.2, 2.6, new THREE.MeshLambertMaterial({ map: blackboardTex() })); board.position.set(1.2, 3.8, -5.97); classroom.add(board);
    // desk: top at y 0.85, the textbook sits on it at (0, 0.9, 0).
    const deskTop = box(2.2, 0.12, 1.4, wood); deskTop.position.set(0, 0.82, 0.2); classroom.add(deskTop);
    const deskLegL = box(0.12, 0.8, 1.2, woodDark); deskLegL.position.set(-0.95, 0.4, 0.2); classroom.add(deskLegL);
    const deskLegR = box(0.12, 0.8, 1.2, woodDark); deskLegR.position.set(0.95, 0.4, 0.2); classroom.add(deskLegR);
    // the textbook: a box with the page texture on top (open pages) and the
    // cover as a separate plane that scales up from the spine as it closes.
    // Batch 1 fix: the book was 1.44 m wide and read small on the desk;
    // it is now 1.64 m so the "350" page fills the S01 close-up.
    const bookBase = box(1.7, 0.1, 1.2, new THREE.MeshLambertMaterial({ color: "#6E1F18" })); bookBase.position.set(0, 0.94, 0.2); classroom.add(bookBase);
    const pages = plane(1.64, 1.14, new THREE.MeshBasicMaterial({ map: bookPageTex(), transparent: true }));
    pages.rotation.x = -Math.PI / 2; pages.position.set(0, 1.0, 0.2); classroom.add(pages);
    this.bookPages = pages;
    const cover = plane(1.64, 1.14, new THREE.MeshBasicMaterial({ map: bookCoverTex(), transparent: true }));
    cover.rotation.x = -Math.PI / 2; cover.position.set(0, 1.01, 0.2); cover.scale.set(0.01, 1, 1); classroom.add(cover);
    this.bookCover = cover;
    // the rubber stamp: a wooden handle + a red base, hovering over the book.
    const stamp = this.stamp = new THREE.Group();
    const stampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.12, 20), new THREE.MeshLambertMaterial({ color: "#A03028" }));
    stampBase.position.y = 0; stampBase.castShadow = true; stamp.add(stampBase);
    const stampHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.4, 12), woodDark);
    stampHandle.position.y = 0.26; stampHandle.castShadow = true; stamp.add(stampHandle);
    stamp.position.set(0, 1.7, 0.2); classroom.add(stamp);
    // the stamped text on the cover, fading in with the slam.
    // Batch 1 fix: the plane was 1.3 x 0.5 and the stamp base sat on top of
    // it; it is now 1.4 x 0.6 and the stamp lifts away after the slam
    // (update()) so the full text is revealed in the S20 still.
    const stampText = this.stampText = plane(1.4, 0.6, new THREE.MeshBasicMaterial({ map: stampTextTex(), transparent: true, opacity: 0, depthWrite: false }));
    stampText.rotation.x = -Math.PI / 2; stampText.position.set(0, 1.03, 0.2); stampText.layers.set(NOINK); classroom.add(stampText);
    // a few school chairs at the back, so the room is not empty.
    // Batch 1c fix: the centre chair (x 0, z -3.5) sat at the top centre
    // of the steep S01 camera and read as a floating brown brick; the
    // chairs now sit at the sides, none at the centre.
    [-3.4, -2.2, 2.2, 3.4].forEach((x) => {
      const chair = box(0.5, 0.5, 0.5, woodDark); chair.position.set(x, 0.25, -3.5); classroom.add(chair);
    });
    // a rug under the desk, so the classroom floor is not one flat orange
    // expanse in the top-down shots (batch 1c: S01/S02/S19/S23/S24 bottoms
    // were empty orange floor).
    const rugTex = ctex("rug350", 1024, 640, (g) => {
      g.fillStyle = "#7A2A20"; g.fillRect(0, 0, 1024, 640);
      g.strokeStyle = "#C9A227"; g.lineWidth = 14; g.strokeRect(28, 28, 968, 584);
      g.strokeStyle = "#3A2E26"; g.lineWidth = 5; g.strokeRect(64, 64, 896, 512);
      g.fillStyle = "#C9A227";
      for (let i = 0; i < 5; i++) {
        const cx = 172 + i * 170;
        g.beginPath(); g.moveTo(cx, 280); g.lineTo(cx + 40, 320); g.lineTo(cx, 360); g.lineTo(cx - 40, 320); g.closePath(); g.fill();
      }
    });
    const rug = plane(6, 3.75, new THREE.MeshLambertMaterial({ map: rugTex }));
    rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.01, 0.5); classroom.add(rug);
    R.add(classroom);

    // ================= SEA (S04) + SHIP (S04, S05) =================
    const sea = this.sea = new THREE.Group();
    const seaPlane = plane(700, 700, seaMatS04); seaPlane.rotation.x = -Math.PI / 2; seaPlane.position.y = 0; sea.add(seaPlane);
    // Batch 1e approach change (S04, wowo 2026-12-08 08:57: "kapalnya
    // kurang keliatan kapal, dan ga keliatan kaya di laut"): the 12 m
    // additive sun-path plane IS the sand in the 1d still. It covered
    // the whole foreground in flat beige, so the ship read as beached.
    // It is DELETED. The foreground is now the deep blue water texture
    // only (denser repeat, see seaMatS04). The dawn glitter survives as
    // a narrow opaque streak on the HORIZON behind the ship (z -45 to
    // -15, clear of the foreground), so it can never read as sand.
    const sunGlintTex = ctex("sunGlint350", 128, 512, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, 512);
      gr.addColorStop(0, "rgba(255,220,150,0.95)"); gr.addColorStop(0.5, "rgba(255,200,120,0.6)"); gr.addColorStop(1, "rgba(255,190,110,0.25)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 512);
      g.fillStyle = "rgba(255,255,255,0.8)";
      for (let i = 0; i < 24; i++) { g.fillRect(20 + (i * 37) % 88, (i * 53) % 512, 14 + (i % 3) * 8, 3); }
    });
    const sunGlint = plane(3, 30, new THREE.MeshBasicMaterial({ map: sunGlintTex, transparent: true, opacity: 0.9, depthWrite: false }));
    sunGlint.rotation.x = -Math.PI / 2; sunGlint.position.set(0.5, 0.03, -30); sunGlint.layers.set(NOINK); sea.add(sunGlint);
    // the ship's foam wake: a white V trailing behind the bow. It lives
    // in the sea group (not the ship group) so it never bobs below the
    // water plane with the ship's swell; update() slides it along with
    // the ship's x. Apex at the bow (right, +x), opening to the left.
    const wakeTex = ctex("wake350", 512, 128, (g) => {
      g.clearRect(0, 0, 512, 128);
      g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 10; g.lineCap = "round";
      g.beginPath(); g.moveTo(490, 64); g.lineTo(20, 14); g.stroke();
      g.beginPath(); g.moveTo(490, 64); g.lineTo(20, 114); g.stroke();
      g.fillStyle = "rgba(255,255,255,0.7)";
      for (let i = 0; i < 14; i++) { g.fillRect(60 + (i * 31) % 380, 30 + (i * 17) % 68, 16, 4); }
    });
    const wake = plane(7, 2, new THREE.MeshBasicMaterial({ map: wakeTex, transparent: true, opacity: 0.9, depthWrite: false }));
    wake.rotation.x = -Math.PI / 2; wake.position.set(-3.5, 0.02, -6); wake.layers.set(NOINK); sea.add(wake);
    this.wake = wake;
    // gulls: small white V shapes in the dawn sky.
    const gullMat = new THREE.MeshBasicMaterial({ color: "#F5F2EA", side: THREE.DoubleSide });
    [[-4, 8, -14], [2, 9.5, -18], [5, 7, -10]].forEach(([x, y, z]) => {
      const gull = new THREE.Group();
      const w1 = box(0.5, 0.04, 0.08, gullMat); w1.position.set(-0.22, 0, 0); w1.rotation.z = 0.5; gull.add(w1);
      const w2 = box(0.5, 0.04, 0.08, gullMat); w2.position.set(0.22, 0, 0); w2.rotation.z = -0.5; gull.add(w2);
      gull.position.set(x, y, z); gull.layers.set(NOINK); sea.add(gull);
    });
    R.add(sea);
    // the VOC ship: hull, stern castle, three masts, square sails, Dutch flag.
    const ship = this.ship = new THREE.Group();
    const hull = box(4.2, 1.1, 1.5, hullMat); hull.position.y = 0.55; ship.add(hull);
    // Batch 1e (S04): a white foam rim at the hull waterline, so the ship
    // visibly sits IN the water instead of floating on a flat plane. It
    // is a solid band around the hull (not a flat plane), so it reads
    // through the ship's swell bob instead of sinking below the sea.
    const waterline = box(4.3, 0.12, 1.55, new THREE.MeshBasicMaterial({ color: "#F5F2EA" }));
    waterline.position.y = 0.08; ship.add(waterline);
    // Batch 1e (S04): the old bow cone (r 0.75, 1.6 long) stuck out past
    // the hull as a separate brown diamond and read as a wedge, not a
    // bow. It is smaller now (r 0.6, 1.2 long) and tucked into the hull
    // so the bow reads as one tapered hull.
    const bow = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.2, 4), hullMat); bow.rotation.z = -Math.PI / 2; bow.rotation.y = Math.PI / 4; bow.position.set(2.6, 0.5, 0); bow.castShadow = true; ship.add(bow);
    const stern = box(1.2, 1.4, 1.5, hullMat); stern.position.set(-2.2, 1.4, 0); ship.add(stern);
    const rail = box(4.2, 0.25, 1.5, mastMat); rail.position.y = 1.2; ship.add(rail);
    // bowsprit: a spar angled forward from the bow (batch 1 fix: the hull
    // read as a plain box; the bowsprit + rigging give it a ship silhouette).
    // Batch 1e: re-attached to the smaller bow tip (x 3.2).
    const bowsprit = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 1.6, 6), mastMat);
    bowsprit.rotation.z = Math.PI / 2 - 0.5; bowsprit.position.set(3.3, 1.3, 0); ship.add(bowsprit);
    const mastXs = [-1.4, 0.2, 1.6], mastHs = [4.6, 5.6, 4.2];
    mastXs.forEach((x, i) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, mastHs[i], 8), mastMat);
      m.position.set(x, 1.1 + mastHs[i] / 2, 0); m.castShadow = true; ship.add(m);
      const sail = plane(1.9, 1.6, sailMat); sail.position.set(x, 1.1 + mastHs[i] - 1.1, 0.12); ship.add(sail);
      this.shipSails.push(sail);
      // rigging: thin stays from the mast top to bow and stern.
      const stay = (tx: number, ty: number) => {
        const dx = tx - x, dy = ty - (1.1 + mastHs[i]), len = Math.hypot(dx, dy);
        const s = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, len, 4), mastMat);
        s.position.set((x + tx) / 2, (1.1 + mastHs[i] + ty) / 2, 0.12);
        s.rotation.z = Math.atan2(dy, dx) + Math.PI / 2; ship.add(s);
      };
      stay(3.4, 1.2); stay(-2.6, 1.6);
    });
    // crew silhouettes on deck (batch 1 fix: the deck was empty).
    [[-0.8, 1.2], [0.9, 1.2]].forEach(([x, y]) => {
      const crew = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.7, 6), new THREE.MeshLambertMaterial({ color: "#2E2A33" }));
      crew.position.set(x, y + 0.35, 0); ship.add(crew);
      const chead = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), new THREE.MeshLambertMaterial({ color: "#C98A5A" }));
      chead.position.set(x, y + 0.85, 0); ship.add(chead);
    });
    const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 6), mastMat); flagPole.position.set(0.2, 7.2, 0); ship.add(flagPole);
    const flag = plane(0.9, 0.55, new THREE.MeshLambertMaterial({ map: dutchFlagTex(), side: THREE.DoubleSide }));
    flag.position.set(0.68, 7.4, 0); ship.add(flag);
    R.add(ship);

    // ================= HARBOR (S05) =================
    const harbor = this.harbor = new THREE.Group();
    const quay = plane(30, 30, cobbleGround); quay.rotation.x = -Math.PI / 2; harbor.add(quay);
    const quayWater = plane(30, 14, seaMat); quayWater.rotation.x = -Math.PI / 2; quayWater.position.set(0, 0.02, -12); harbor.add(quayWater);
    // crates and barrels along the quay.
    const crateMat = mat("crate350", () => ({ map: planks(), color: "#8A6E4A" }));
    [[-4, -3], [-3.2, -2.4], [4.5, -3], [5.4, -2.2], [-5, 1.5]].forEach(([x, z]) => {
      const c = box(0.9, 0.9, 0.9, crateMat); c.position.set(x, 0.45, z); c.rotation.y = (x * 0.7) % 0.6; harbor.add(c);
    });
    [[-2, -4], [3, -4.5], [6, 0.5]].forEach(([x, z]) => {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.0, 12), crateMat);
      b.position.set(x, 0.5, z); b.castShadow = true; harbor.add(b);
    });
    // a rope coil and a mooring post.
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.3, 8), woodDark); post.position.set(1.8, 0.65, -4.5); harbor.add(post);
    // Batch 1 fix: the harbor was an empty cobble field with crates; the
    // storyboard needs a palisade, houses behind, and a rowboat. A timber
    // palisade along the back, two simple houses, and a rowboat at the
    // water edge give de Houtman a place to step ashore from.
    for (let i = 0; i < 14; i++) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.2, 6), woodDark);
      p.position.set(-7 + i * 1.05, 1.1, -5.5); p.castShadow = true; harbor.add(p);
    }
    const palisadeTop = box(14.5, 0.12, 0.12, woodDark); palisadeTop.position.set(0, 2.1, -5.5); harbor.add(palisadeTop);
    const house = (x: number, z: number, w: number, h: number) => {
      const walls = box(w, h, w * 0.7, wallPlaster); walls.position.set(x, h / 2, z); harbor.add(walls);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.75, h * 0.7, 4), new THREE.MeshLambertMaterial({ color: "#6E4A30" }));
      roof.position.set(x, h + h * 0.35, z); roof.rotation.y = Math.PI / 4; harbor.add(roof);
      const door = box(0.7, 1.3, 0.1, woodDark); door.position.set(x, 0.65, z + w * 0.36); harbor.add(door);
    };
    house(-5.5, -7.5, 3.2, 2.4); house(5.5, -7.5, 2.8, 2.2);
    // rowboat at the water edge, bow toward the quay.
    const rowboat = new THREE.Group();
    const rbHull = box(2.2, 0.5, 0.9, woodDark); rbHull.position.y = 0.25; rowboat.add(rbHull);
    const rbBow = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.8, 4), woodDark);
    rbBow.rotation.z = -Math.PI / 2; rbBow.rotation.y = Math.PI / 4; rbBow.position.set(1.4, 0.25, 0); rowboat.add(rbBow);
    const rbBench = box(0.9, 0.08, 0.7, wood); rbBench.position.y = 0.5; rowboat.add(rbBench);
    rowboat.position.set(-2.5, 0.05, -8.5); rowboat.rotation.y = 0.4; harbor.add(rowboat);
    R.add(harbor);

    // ================= MARKET (S06) =================
    const market = this.market = new THREE.Group();
    const mGround = plane(30, 30, cobbleGround); mGround.rotation.x = -Math.PI / 2; market.add(mGround);
    // two stalls: posts, striped awning, counter, goods.
    const awnTex = ctex("awnStripe350", 512, 128, (g) => {
      for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#C03028" : "#F5F0DC"; g.fillRect(i * 64, 0, 64, 128); }
    });
    const awnMat = new THREE.MeshLambertMaterial({ map: awnTex, side: THREE.DoubleSide });
    const stall = (x: number, z: number, rot: number) => {
      const s = new THREE.Group();
      const counter = box(2.6, 0.9, 1.1, wood); counter.position.y = 0.45; s.add(counter);
      const awn = plane(2.8, 1.4, awnMat); awn.rotation.x = -Math.PI / 2 + 0.25; awn.position.y = 2.3; s.add(awn);
      [[-1.2, -0.4], [1.2, -0.4], [-1.2, 0.4], [1.2, 0.4]].forEach(([px, pz]) => {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.3, 6), woodDark); p.position.set(px, 1.15, pz); s.add(p);
      });
      const sackMat = new THREE.MeshLambertMaterial({ color: "#8A6E3A" });
      for (let i = 0; i < 3; i++) {
        const sack = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), sackMat);
        sack.scale.y = 0.8; sack.position.set(-0.7 + i * 0.7, 1.05, 0); sack.castShadow = true; s.add(sack);
      }
      s.position.set(x, 0, z); s.rotation.y = rot; market.add(s);
    };
    stall(-2.6, -2.5, 0.3); stall(2.8, -2.8, -0.25);
    // Batch 1e approach change (S06): the 3D balance scale is CUT
    // entirely. Three attempts could not stop it reading as a bar across
    // the merchant's torso with hat-like pans, so the shot is rebuilt
    // around what the narration actually says: open baskets of spice on
    // the table, the trader pouring from his sack. The table and its legs
    // stay; the post, beam, pans, strings and pan mounds are deleted.
    const scaleTable = box(1.4, 0.1, 0.9, wood); scaleTable.position.set(0.4, 0.8, 0.4); market.add(scaleTable);
    [[-0.2, 0.0], [1.0, 0.0], [-0.2, 0.8], [1.0, 0.8]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.75, 6), woodDark);
      leg.position.set(lx, 0.375, lz); market.add(leg);
    });
    // three open baskets heaped with spice (nutmeg, clove, black pepper),
    // each mound lumpy with small bumps so it reads as a heap, not a disc.
    const basketCols = ["#6E3A1E", "#8A2A1E", "#2E2A26"];
    [-0.05, 0.4, 0.85].forEach((bx, i) => {
      const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.2, 0.22, 12), new THREE.MeshLambertMaterial({ color: "#7A5A30" }));
      basket.position.set(bx, 0.96, 0.4); basket.castShadow = true; market.add(basket);
      const mound = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), new THREE.MeshLambertMaterial({ color: basketCols[i] }));
      mound.scale.y = 0.45; mound.position.set(bx, 1.08, 0.4); market.add(mound);
      for (let j = 0; j < 3; j++) {
        const bump = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 5), new THREE.MeshLambertMaterial({ color: basketCols[i] }));
        bump.position.set(bx - 0.1 + j * 0.1, 1.17, 0.4 + (j % 2) * 0.08 - 0.04); market.add(bump);
      }
    });
    // distant rooftops on the horizon, so the S06 sky band is not empty.
    [[-6, -8], [0, -8.5], [6, -8]].forEach(([hx, hz]) => {
      const walls = box(2.2, 1.6, 1.8, wood); walls.position.set(hx, 0.8, hz); market.add(walls);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(1.8, 1.0, 4), woodDark);
      roof.rotation.y = Math.PI / 4; roof.position.set(hx, 2.1, hz); market.add(roof);
    });
    R.add(market);

    // ================= CHARTER DESK (S07) =================
    const charter = this.charter = new THREE.Group();
    const cFloor = plane(20, 20, floorWood); cFloor.rotation.x = -Math.PI / 2; charter.add(cFloor);
    const cWall = plane(20, 8, wallPlaster); cWall.position.set(0, 4, -4); charter.add(cWall);
    const cDesk = box(2.6, 0.15, 1.5, wood); cDesk.position.set(0, 0.8, 0.3); charter.add(cDesk);
    const cLegL = box(0.14, 0.8, 1.3, woodDark); cLegL.position.set(-1.15, 0.4, 0.3); charter.add(cLegL);
    const cLegR = box(0.14, 0.8, 1.3, woodDark); cLegR.position.set(1.15, 0.4, 0.3); charter.add(cLegR);
    const doc = plane(1.5, 1.1, new THREE.MeshLambertMaterial({ map: charterTex() }));
    doc.rotation.x = -Math.PI / 2; doc.rotation.z = 0.06; doc.position.set(0, 0.9, 0.3); charter.add(doc);
    const quill = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.03, 0.5, 6), paperMat);
    // Batch 1d fix: the quill, inkwell and candle sat at the desk edges
    // (x 0.7/0.85/-0.95) just outside the S07 frame, so none of them were
    // visible; they now sit closer to the document, inside the frame.
    quill.rotation.set(0.4, 0, 1.1); quill.position.set(0.58, 0.95, 0.52); charter.add(quill);
    const inkwell = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.12, 10), inkMat);
    inkwell.position.set(0.62, 0.94, 0.12); charter.add(inkwell);
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 14), new THREE.MeshLambertMaterial({ color: "#8A2A20" }));
    seal.position.set(-0.45, 0.92, 0.55); charter.add(seal);
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.35, 8), paperMat);
    candle.position.set(-0.62, 1.05, 0.12); charter.add(candle);
    R.add(charter);

    // ================= MAP WALL (S08, S10, S12, S17, S18) =================
    // Portrait wall map: 5.2 wide x 6.5 tall, centred (0, 3.25, -4), so it
    // spans y 0..6.5 and fits a portrait frame at the pull-out cameras.
    const mapWall = this.mapWall = new THREE.Group();
    const mapPlane = plane(5.2, 6.5, new THREE.MeshLambertMaterial({ map: mapTex() }));
    mapPlane.position.set(0, 3.25, -4); mapWall.add(mapPlane);
    const mapFrame = box(5.6, 6.9, 0.12, woodDark); mapFrame.position.set(0, 3.25, -4.08); mapWall.add(mapFrame);
    // Dutch flag markers: small tricolor planes that pop in one by one in S08.
    // Map plane spans x -2.6..2.6, y 0..6.5 at z -4: island spots in world
    // coords: Sumatra (-1.5, 4.8), Java (-0.8, 3.2), Kalimantan (1.2, 4.4),
    // Sulawesi (1.4, 2.6), Papua (1.6, 1.4), Banten (-1.8, 3.35).
    // Batch 1c fix: the Banten flag was at (-1.8, 3.8), in the sea north
    // of Java (Java spans y 2.99-3.43), so it floated with its pole in
    // the water in S08/S10/S12/S17/S18; now it sits on Java's northwest
    // shoulder, beside the "BANTEN" label.
    const flagSpots: [number, number][] = [[-1.5, 4.8], [-0.8, 3.2], [1.2, 4.4], [1.4, 2.6], [1.6, 1.4], [-1.8, 3.35]];
    flagSpots.forEach(([x, y]) => {
      const f = plane(0.5, 0.32, new THREE.MeshLambertMaterial({ map: dutchFlagTex(), side: THREE.DoubleSide }));
      f.position.set(x, y, -3.92); f.scale.set(0.01, 0.01, 1); mapWall.add(f);
      this.mapFlags.push(f);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 6), woodDark);
      pole.position.set(x - 0.26, y - 0.1, -3.93); mapWall.add(pole);
      this.mapPoles.push(pole);
    });
    // Batch 1e approach change (S12): the shade ellipses are DELETED.
    // Three attempts could not stop them reading as grey-blue smears on
    // the islands. Dutch control is now shown by flag count only (six
    // Dutch flags on the islands, none elsewhere) plus the two ship
    // markers sailing in the sea, so the shot reads as "the Dutch arrive
    // by sea, and only hold a few coastal spots".
    // Two Dutch ships in the sea (west of Sumatra, south of Java),
    // visible in S12 only. Batch 1e: the old 128px marker was a white
    // block that read as an eraser; it is now a bold 256px ship
    // silhouette (dark hull, two masts, two outlined sails, red flag,
    // white wave) at 0.55 m, so it reads as a ship at a glance.
    const mapShipTex = ctex("mapShip350", 256, 256, (g) => {
      g.clearRect(0, 0, 256, 256);
      g.fillStyle = "#2E2A26"; g.strokeStyle = "#140302"; g.lineWidth = 6;
      g.beginPath();
      g.moveTo(28, 168); g.lineTo(228, 168); g.lineTo(212, 198);
      g.quadraticCurveTo(128, 222, 44, 198); g.closePath();
      g.fill(); g.stroke();
      g.fillStyle = "#2E2A26"; g.fillRect(28, 138, 34, 32);
      g.fillStyle = "#3A2A1E";
      g.fillRect(120, 40, 9, 130); g.fillRect(182, 70, 8, 100);
      g.fillStyle = "#F5F0DC"; g.strokeStyle = "#3A2A1E"; g.lineWidth = 6;
      g.fillRect(132, 52, 58, 84); g.strokeRect(132, 52, 58, 84);
      g.fillRect(192, 80, 42, 66); g.strokeRect(192, 80, 42, 66);
      g.fillStyle = "#A03028"; g.fillRect(129, 26, 38, 18);
      g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 6; g.lineCap = "round";
      g.beginPath(); g.moveTo(50, 226); g.quadraticCurveTo(128, 238, 206, 226); g.stroke();
    });
    [[-2.28, 4.47], [-0.77, 2.44]].forEach(([x, y]) => {
      const ship = plane(0.55, 0.55, new THREE.MeshBasicMaterial({ map: mapShipTex, transparent: true, depthWrite: false }));
      ship.position.set(x, y, -3.93); ship.visible = false; mapWall.add(ship);
      this.mapShips.push(ship);
    });
    // Gold crowns over the kingdoms (S10).
    // Batch 1 fix: the old crowns were 4-sided cones (gold pyramids) and
    // the Sumatra one sat on top of the "1596" label. A crown is now a
    // gold band with three points, sitting above its flag and clear of
    // the year labels ("1596" moved up in the texture).
    // Batch 1c fix: the band + 3-cone crown faced the camera as a flat
    // yellow disc with tiny spikes and read as a coin; a crown is now a
    // drawn silhouette on a plane, which reads as a crown face-on.
    const crownTex = ctex("crown350", 256, 256, (g) => {
      g.clearRect(0, 0, 256, 256);
      g.fillStyle = "#C9A227"; g.strokeStyle = "#5A1408"; g.lineWidth = 8;
      g.beginPath();
      g.moveTo(38, 210); g.lineTo(38, 110); g.lineTo(78, 150); g.lineTo(128, 60);
      g.lineTo(178, 150); g.lineTo(218, 110); g.lineTo(218, 210); g.closePath();
      g.fill(); g.stroke();
      g.fillStyle = "#A03028";
      g.beginPath(); g.arc(128, 175, 14, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(78, 185, 10, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(178, 185, 10, 0, Math.PI * 2); g.fill();
    });
    const crownSpots: [number, number][] = [[-1.5, 5.4], [1.2, 5.0], [1.4, 3.2], [1.6, 2.0]];
    crownSpots.forEach(([x, y]) => {
      const crown = plane(0.5, 0.5, new THREE.MeshBasicMaterial({ map: crownTex, transparent: true, depthWrite: false }));
      crown.position.set(x, y, -3.9); crown.visible = false; crown.layers.set(NOINK); mapWall.add(crown);
      this.mapCrowns.push(crown);
    });
    // Warm glow planes that light the regions up one by one (S17/S18).
    // Batch 1 fix: the glow was Additive at 0.4, placed IN FRONT of the
    // flags (z -3.88), and bleached the flags and labels to pale yellow.
    // It is now Normal blending at 0.25, BEHIND the flags (z -3.95), so
    // it tints the islands instead of washing out the map.
    // Batch 1c fix: the glow was a CIRCLE over wobbly POLYGON islands,
    // so it never matched the island shapes and read as a bubble; now
    // each glow is an ellipse stretched along its island, clear of the
    // labels in the sea gaps.
    // Batch 1d fix (attempt 3, new approach): the filled ellipse still
    // washed the island colours to pale yellow in S17/S18, because the
    // warm fill sat ON the island. The glow is now a RING texture:
    // transparent in the centre (the island keeps its own saturated
    // colour and flag), warm only around the rim, so the region reads as
    // lit up without being bleached.
    const glowRingTex = ctex("glowRing350", 256, 256, (g) => {
      const gr = g.createRadialGradient(128, 128, 40, 128, 128, 128);
      gr.addColorStop(0, "rgba(255,216,120,0)");
      gr.addColorStop(0.45, "rgba(255,216,120,0)");
      gr.addColorStop(0.8, "rgba(255,216,120,0.9)");
      gr.addColorStop(1, "rgba(255,216,120,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    });
    const glowSpots: [number, number, number, number, number][] = [
      [-1.46, 4.79, 1.15, 0.38, -0.5], [-0.8, 3.21, 1.5, 0.28, -0.05], [1.2, 4.39, 0.8, 0.7, 0], [1.4, 2.6, 0.55, 0.55, 0], [1.6, 1.4, 0.75, 0.52, 0],
    ];
    glowSpots.forEach(([x, y, sx, sy, rot]) => {
      const gl = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ map: glowRingTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.NormalBlending }));
      gl.position.set(x, y, -3.95); gl.scale.set(sx, sy, 1); gl.rotation.z = rot; mapWall.add(gl);
      this.mapGlow.push(gl);
    });
    R.add(mapWall);

    // ================= PALACES (S11) =================
    // Batch 1e approach change (S11): the three palaces were three
    // separate buildings, so the side ones read as cropped edge fragments
    // at the pan ends and the bottom was empty grass. They are now ONE
    // continuous palace wall: a long stone platform and a long plaster
    // back wall join the three style sections (pendopo, Acehnese house,
    // Balinese gate) into a single facade, a stone path leads from the
    // camera to the sultan, and bushes flank the path.
    const palaces = this.palaces = new THREE.Group();
    const pGround = plane(20, 20, grassGround); pGround.rotation.x = -Math.PI / 2; palaces.add(pGround);
    const pPlatform = box(9.5, 0.3, 2.6, stoneWall); pPlatform.position.set(0, 0.15, -3.5); palaces.add(pPlatform);
    const pBackWall = box(9.5, 1.8, 0.3, wallPlaster); pBackWall.position.set(0, 1.2, -4.6); palaces.add(pBackWall);
    const pPath = plane(1.8, 4.7, stoneWall); pPath.rotation.x = -Math.PI / 2; pPath.position.set(0, 0.02, 0.15); palaces.add(pPath);
    const bannerMat = new THREE.MeshLambertMaterial({ color: "#A03028", side: THREE.DoubleSide });
    // --- Javanese pendopo (x -3): tiered roofs, gold spire, red banner.
    // (Batch 1e: its own small platform is deleted; it stands on the
    // long continuous platform now.)
    {
      const x = -3, z = -3.5;
      [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]].forEach(([dx, dz]) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.6, 8), woodDark);
        post.position.set(x + dx, 1.1, z + dz); palaces.add(post);
      });
      const roof1 = box(2.6, 0.25, 2.6, new THREE.MeshLambertMaterial({ color: "#5A4630" })); roof1.position.set(x, 1.95, z); palaces.add(roof1);
      const roof2 = box(1.8, 0.25, 1.8, new THREE.MeshLambertMaterial({ color: "#5A4630" })); roof2.position.set(x, 2.25, z); palaces.add(roof2);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.7, 8), goldMat); spire.position.set(x, 2.7, z); palaces.add(spire);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 6), woodDark);
      pole.position.set(x + 1.4, 0.8, -3.0); palaces.add(pole);
      const banner = plane(0.5, 0.8, bannerMat); banner.position.set(x + 1.65, 1.4, -3.0); palaces.add(banner);
      this.banners.push(banner);
    }
    // --- Acehnese house on stilts (x 0): raised floor, saddle roof.
    {
      const x = 0, z = -3.5;
      [[-1.0, -0.8], [1.0, -0.8], [-1.0, 0.8], [1.0, 0.8]].forEach(([dx, dz]) => {
        const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.2, 8), woodDark);
        stilt.position.set(x + dx, 0.6, z + dz); palaces.add(stilt);
      });
      const floor = box(2.6, 0.15, 2.0, wood); floor.position.set(x, 1.25, z); palaces.add(floor);
      const walls = box(2.2, 1.1, 1.7, wallPlaster); walls.position.set(x, 1.85, z); palaces.add(walls);
      // saddle roof: a triangular prism (3-sided cylinder) lying along X,
      // apex up. rotation.z lays it flat; scale.x squashes the triangle
      // height (local X becomes vertical after the rotation).
      const saddle = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 2.6, 3, 1), new THREE.MeshLambertMaterial({ color: "#5A4630" }));
      saddle.rotation.z = Math.PI / 2; saddle.scale.set(0.55, 1, 1);
      saddle.position.set(x, 2.75, z); palaces.add(saddle);
      // Batch 1c fix: the finial sat at y 3.7 (base 3.45) but the saddle
      // roof top at the finial z is only y 3.23, so the cone floated
      // 0.22 m above the roof and read as a yellow cone in the sky; now
      // at y 3.35, its base embedded in the roof.
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.5, 6), goldMat); finial.position.set(x, 3.35, z); palaces.add(finial);
    }
    // --- Balinese split temple gate (x 3): two tall stone halves.
    {
      const x = 3, z = -3.5;
      [-0.7, 0.7].forEach((dx) => {
        const half = box(0.9, 3.2, 1.2, stoneWall); half.position.set(x + dx, 1.6, z); palaces.add(half);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.9, 4), new THREE.MeshLambertMaterial({ color: "#5A4630" }));
        cap.rotation.y = Math.PI / 4; cap.position.set(x + dx, 3.6, z); palaces.add(cap);
      });
      const lintel = box(0.6, 0.4, 1.0, goldMat); lintel.position.set(x, 3.1, z); palaces.add(lintel);
    }
    // bushes between the palaces so the grass is not a flat green field,
    // plus two more flanking the stone path in the foreground (batch 1e).
    [[-1.5, -2.5], [1.5, -2.5], [-4.5, -2.0], [4.5, -2.0], [-1.3, 1.2], [1.5, 1.2]].forEach(([x, z]) => {
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), new THREE.MeshLambertMaterial({ color: "#4E7A3A" }));
      bush.scale.y = 0.7; bush.position.set(x, 0.3, z); palaces.add(bush);
    });
    R.add(palaces);

    // ================= ARCHIVE ROOM (S09) =================
    const archive = this.archive = new THREE.Group();
    const aFloor = plane(20, 20, floorWood); aFloor.rotation.x = -Math.PI / 2; archive.add(aFloor);
    const aWall = plane(20, 8, wallPlaster); aWall.position.set(0, 4, -4); archive.add(aWall);
    // shelves full of books and scrolls.
    // Batch 1 fix: the books were thin boxes 1.0 m apart, so the shelves
    // read as abstract vertical bars. They are now wider and denser, a
    // real bookshelf row.
    const shelfMat = woodDark;
    for (let row = 0; row < 3; row++) {
      const shelf = box(9, 0.1, 0.5, shelfMat); shelf.position.set(0, 1.6 + row * 1.5, -3.7); archive.add(shelf);
      for (let i = 0; i < 16; i++) {
        const book = box(0.5, 0.9 + ((i * 13) % 3) * 0.15, 0.3, new THREE.MeshLambertMaterial({ color: ["#6E1F18", "#2E4A7A", "#5A4630", "#8A6E3A"][(i + row) % 4] }));
        book.position.set(-4.1 + i * 0.55, 2.1 + row * 1.5, -3.7); archive.add(book);
      }
    }
    // Batch 1 fix: the charter scroll was a fat white cylinder lying on
    // the desk and read as a glowing white slab. The desk now holds a flat
    // document plane with a lined-paper texture, a red wax seal, and two
    // small book boxes, plus a hanging lamp.
    const aDesk = box(1.8, 0.12, 1.0, wood); aDesk.position.set(0, 0.85, 0.4); archive.add(aDesk);
    // Batch 1c fix: the desk had no legs (it floated) and the dust beam
    // was too faint to read; four legs ground it, and the beam is brighter.
    [[-0.8, 0.0], [0.8, 0.0], [-0.8, 0.8], [0.8, 0.8]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.79, 6), woodDark);
      leg.position.set(lx, 0.395, lz); archive.add(leg);
    });
    const archDocTex = ctex("archiveDoc350", 1024, 640, (g) => {
      g.fillStyle = "#EFE6C8"; g.fillRect(0, 0, 1024, 640);
      g.strokeStyle = "#C9C2A8"; g.lineWidth = 3;
      for (let y = 110; y < 640; y += 48) { g.beginPath(); g.moveTo(80, y); g.lineTo(944, y); g.stroke(); }
      g.fillStyle = "#3A2E26"; g.font = "800 64px Poppins, sans-serif"; g.textAlign = "center";
      g.fillText("ARSIP 1596", 512, 90);
    });
    const archDoc = plane(1.2, 0.75, new THREE.MeshLambertMaterial({ map: archDocTex }));
    archDoc.rotation.x = -Math.PI / 2; archDoc.position.set(0, 0.93, 0.4); archive.add(archDoc);
    const archSeal = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 14), new THREE.MeshLambertMaterial({ color: "#8A2A20" }));
    archSeal.position.set(-0.4, 0.96, 0.6); archive.add(archSeal);
    [[0.6, 0.1], [0.62, -0.25]].forEach(([x, z]) => {
      const bk = box(0.3, 0.16, 0.42, new THREE.MeshLambertMaterial({ color: "#4A3A2A" }));
      bk.position.set(x, 1.0, z); bk.rotation.y = 0.15; archive.add(bk);
    });
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 8), new THREE.MeshBasicMaterial({ color: "#FFD878" }));
    lamp.position.set(0, 5.5, -1); lamp.layers.set(NOINK); archive.add(lamp);
    const dust = plane(2.5, 5, new THREE.MeshBasicMaterial({ color: "#FFF2C8", transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide }));
    dust.rotation.set(0.4, 0.2, 0.1); dust.position.set(0, 3, -2); dust.layers.set(NOINK); archive.add(dust);
    R.add(archive);

    // ================= FORT (S13) =================
    const fort = this.fort = new THREE.Group();
    const fGround = plane(40, 40, grassGround); fGround.rotation.x = -Math.PI / 2; fort.add(fGround);
    const fWall = box(10, 3.2, 1.2, brickWall); fWall.position.set(0, 1.6, -6); fort.add(fWall);
    [-5.4, 5.4].forEach((x) => {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 4.2, 12), brickWall);
      tower.position.set(x, 2.1, -6); tower.castShadow = true; fort.add(tower);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1.2, 12), new THREE.MeshLambertMaterial({ color: "#5A4630" }));
      cap.position.set(x, 4.8, -6); fort.add(cap);
    });
    const gate = box(2.0, 2.4, 0.3, woodDark); gate.position.set(0, 1.2, -5.35); fort.add(gate);
    // a cannon by the gate (batch 1 fix: the fort had no cannon and no
    // visible sign of a fight; the barrel points out toward the camera).
    const cannon = new THREE.Group();
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 1.7, 10), new THREE.MeshLambertMaterial({ color: "#2E2A26" }));
    barrel.rotation.x = Math.PI / 2 - 0.15; barrel.position.set(0, 0.75, 0); cannon.add(barrel);
    [-0.45, 0.45].forEach((dx) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.12, 12), woodDark);
      wheel.rotation.z = Math.PI / 2; wheel.position.set(dx, 0.45, 0); cannon.add(wheel);
    });
    const carriage = box(0.7, 0.25, 1.1, woodDark); carriage.position.set(0, 0.55, -0.1); cannon.add(carriage);
    cannon.position.set(-1.6, 0, -4.2); cannon.rotation.y = -0.3; fort.add(cannon);
    // a stack of cannonballs beside the cannon, so the gun reads as a
    // fighting position, not a lone prop (batch 1c).
    // Batch 1d fix: the cannon and balls move with the cannon to the left
    // of the gate, so they sit inside the S13 frame.
    for (let i = 0; i < 4; i++) {
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshLambertMaterial({ color: "#2E2A26" }));
      ball.position.set(-0.5 + (i % 2) * 0.3, 0.14 + Math.floor(i / 2) * 0.24, -4.0); fort.add(ball);
    }
    // two bushes in the foreground corners, so the bottom of the frame is
    // not one flat green expanse (batch 1c: the S13 bottom third was
    // empty grass).
    [[-2.6, 1.2], [2.8, 1.0]].forEach(([bx, bz]) => {
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.7, 8, 6), new THREE.MeshLambertMaterial({ color: "#3A6E2A" }));
      bush.scale.y = 0.7; bush.position.set(bx, 0.45, bz); fort.add(bush);
    });
    // the flag pole and the Dutch flag that lowers through the shot.
    // Batch 1d fix (attempt 3, new approach): the pole and flag sat at
    // z -6, INSIDE the wall box (the wall spans z -6.6 to -5.4), so the
    // flag was hidden inside the wall and only its top sliver showed,
    // washed beige by the smoke sprites at z -5.5 in front of it. The
    // pole and flag now stand at z -5.0, IN FRONT of the wall face, so
    // the lowering flag stays fully visible, and the flag uses an unlit
    // material so the red-white-blue stays crisp instead of washing out.
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 5.5, 8), woodDark);
    pole.position.set(0, 2.75, -5.0); pole.castShadow = true; fort.add(pole);
    const fFlag = plane(1.5, 0.95, new THREE.MeshBasicMaterial({ map: dutchFlagTex(), side: THREE.DoubleSide }));
    fFlag.position.set(0.8, 5.0, -5.0); fort.add(fFlag);
    this.fortFlag = fFlag;
    // smoke puffs drifting over the wall (sprites, animated in update()).
    // Batch 1 fix: the smoke was pale grey-white at opacity 0.4 and scale
    // 1.6, too faint and small to read as battle smoke. It is now dark
    // grey-brown, opacity 0.6, scale 2.2.
    // Batch 1c fix: the smoke was still invisible in the S13 still (a soft
    // radial gradient with a small solid core, opacity 0.6, read as nothing
    // against the dusk sky). It is now a bold cartoon cloud of overlapping
    // puffs with solid cores, opacity 0.9, scale 3.0, sitting lower so the
    // puffs rise from the wall top instead of floating in the sky.
    const smokeTex = ctex("smoke350", 256, 256, (g) => {
      g.clearRect(0, 0, 256, 256);
      const puff = (cx: number, cy: number, r: number, a: number) => {
        const gr = g.createRadialGradient(cx, cy, r * 0.15, cx, cy, r);
        gr.addColorStop(0, `rgba(70,62,54,${a})`); gr.addColorStop(0.7, `rgba(90,80,70,${a * 0.85})`); gr.addColorStop(1, "rgba(90,80,70,0)");
        g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
      };
      puff(128, 150, 70, 0.95); puff(80, 130, 55, 0.9); puff(176, 130, 55, 0.9);
      puff(100, 100, 45, 0.85); puff(156, 100, 45, 0.85); puff(128, 80, 40, 0.8);
    });
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, opacity: 0.9, depthWrite: false }));
      sp.position.set(-3 + i * 1.2, 3.9 + (i % 3) * 0.5, -5.5); sp.scale.set(3.0, 3.0, 1); sp.layers.set(NOINK);
      fort.add(sp); this.smokePuffs.push(sp);
      this.smokeBase.push({ x: sp.position.x, y: sp.position.y, z: sp.position.z, ph: i * 1.3, sc: 3.0, op: 0.9 });
    }
    R.add(fort);

    // ================= JUNGLE (S14) =================
    const jungle = this.jungle = new THREE.Group();
    const jGround = plane(40, 40, grassGround); jGround.rotation.x = -Math.PI / 2; jungle.add(jGround);
    // trees: palms and tall trunks around the clearing (addVeg from build.ts).
    const vegBatch = new Batch();
    const rj = rng(SEED);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + rj() * 0.3, d = 6 + rj() * 8;
      const x = Math.cos(a) * d, z = -2 + Math.sin(a) * d;
      if (Math.abs(x) < 3 && Math.abs(z) < 2) continue;
      const kind = i % 3 === 0 ? "palm" : i % 3 === 1 ? "tall" : "bamboo";
      addVeg(vegBatch, kind, x, 0, z, 3.5 + rj() * 2.5, 100 + i, 0);
    }
    // Batch 1 fix: the trees stood 6-14 m away, so the shot read as a
    // sparse field, not a jungle. A second ring at 4-7 m closes the
    // clearing edge (the centre stays clear for the fighters' path).
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + rj() * 0.4 + 0.3, d = 4 + rj() * 3;
      const x = Math.cos(a) * d, z = -1 + Math.sin(a) * d;
      if (Math.abs(x) < 3 && Math.abs(z) < 2) continue;
      const kind = i % 3 === 0 ? "palm" : i % 3 === 1 ? "tall" : "bamboo";
      addVeg(vegBatch, kind, x, 0, z, 3.0 + rj() * 2.0, 200 + i, 0);
    }
    // bushes at the clearing edge.
    [[-3.2, 1.2], [3.2, 0.8], [-1.0, -3.2], [2.0, -3.0]].forEach(([x, z]) => {
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 6), new THREE.MeshLambertMaterial({ color: "#3E6A2E" }));
      bush.scale.y = 0.65; bush.position.set(x, 0.3, z); jungle.add(bush);
    });
    vegBatch.build(jungle);
    // torches: posts with a flame sprite.
    // Batch 1 fix: the flames were 0.7 x 1.0 and stood far behind the
    // fighters, so no torch read in the still. They are now 1.2 x 1.8
    // and stand beside the fighters' path.
    // Batch 1c fix: the flames were soft additive blobs (1.2x1.8) that
    // blended into the yellow-green tree canopies, and the centre torch
    // sat directly behind the middle fighter, so no torch read at all.
    // Now the flame is a solid orange-red teardrop (Normal blending, not
    // Additive), smaller (0.7x1.3) so it reads as a flame not a glow, on
    // a thicker post, and all three torches sit off the centreline.
    const flameTex = ctex("flame350", 128, 128, (g) => {
      g.clearRect(0, 0, 128, 128);
      g.fillStyle = "#E85A10";
      g.beginPath();
      g.moveTo(64, 8);
      g.bezierCurveTo(88, 50, 96, 78, 92, 102);
      g.bezierCurveTo(88, 120, 76, 124, 64, 124);
      g.bezierCurveTo(52, 124, 40, 120, 36, 102);
      g.bezierCurveTo(32, 78, 40, 50, 64, 8);
      g.closePath(); g.fill();
      g.fillStyle = "#FFC828";
      g.beginPath();
      g.moveTo(64, 55);
      g.bezierCurveTo(78, 80, 80, 96, 76, 108);
      g.bezierCurveTo(72, 118, 56, 118, 52, 108);
      g.bezierCurveTo(48, 96, 50, 80, 64, 55);
      g.closePath(); g.fill();
    });
    [[-1.8, 0.8], [1.8, 0.5], [1.2, -2.5]].forEach(([x, z]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.6, 6), woodDark);
      post.position.set(x, 0.8, z); jungle.add(post);
      const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, transparent: true, depthWrite: false }));
      fl.position.set(x, 1.9, z); fl.scale.set(0.7, 1.3, 1); fl.layers.set(NOINK); jungle.add(fl);
      this.torchFlames.push(fl);
    });
    // war drums beside the fighters' path (batch 1 fix: no drums read).
    // Batch 1c fix: the drums sat in front of the path (z 1.2-1.5) and
    // blocked the middle fighter's legs from the camera; now they sit
    // behind the path (z -3.0), flanking it.
    [[-1.5, -3.0], [0.5, -3.0]].forEach(([x, z]) => {
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.6, 12), new THREE.MeshLambertMaterial({ color: "#6E3A20" }));
      drum.position.set(x, 0.3, z); jungle.add(drum);
      const skin = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.04, 12), new THREE.MeshLambertMaterial({ color: "#E8D9B0" }));
      skin.position.set(x, 0.62, z); jungle.add(skin);
    });
    // two foreground bushes at the bottom corners, so the bottom of the
    // frame is not empty grass (batch 1c: the S14 bottom half was empty).
    [[-2.8, 2.4], [2.8, 2.2]].forEach(([x, z]) => {
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.8, 8, 6), new THREE.MeshLambertMaterial({ color: "#2E5A22" }));
      bush.scale.y = 0.65; bush.position.set(x, 0.5, z); jungle.add(bush);
    });
    R.add(jungle);

    // ================= TIMELINE WALL (S15, S16) =================
    const timeline = this.timeline = new THREE.Group();
    const tlPlane = plane(10, 5, new THREE.MeshLambertMaterial({ map: timelineTex() }));
    tlPlane.position.set(0, 1.6, -4); timeline.add(tlPlane);
    const tlFrame = box(10.4, 5.4, 0.12, woodDark); tlFrame.position.set(0, 1.6, -4.08); timeline.add(tlFrame);
    // a warm glow over the "349" that lights up in S15.
    // Batch 1 fix: the glow was Additive at 0.45 and washed the dark-red
    // "349" to pale yellow; now Normal blending at 0.2, a gentle warm tint.
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(4, 2), new THREE.MeshBasicMaterial({ color: "#FFD878", transparent: true, opacity: 0, depthWrite: false, blending: THREE.NormalBlending }));
    glow.position.set(0, 2.4, -3.9); timeline.add(glow);
    this.timelineGlow = glow;
    // Batch 1e approach change (S16): the vignette strip sat at y 0.15,
    // in the Full Ricks subtitle band (y 0.02-0.35), so the subtitle word
    // sat on top of the charter vignette and hid its "VOC". The strip now
    // hangs ABOVE the timeline line (y 1.33, spanning 1.10-1.56): clear
    // of the subtitle band, clear of the tick labels below the line
    // (y 0.68), and just below the caption (bottom y 1.61). Smaller
    // (0.46 m) to fit the gap, on a warm amber backing strip so the wall
    // reads as lit (the 1d note: "no amber glow").
    const vigShip = ctex("vigShip350", 256, 256, (g) => {
      g.fillStyle = "#EFE8D2"; g.fillRect(0, 0, 256, 256);
      g.fillStyle = "#3A2A1E";
      g.fillRect(48, 170, 160, 26); g.fillRect(120, 60, 8, 115); g.fillRect(80, 90, 6, 85); g.fillRect(160, 90, 6, 85);
      g.fillStyle = "#F5F0DC"; g.fillRect(88, 70, 28, 50); g.fillRect(132, 70, 28, 50);
      g.fillStyle = "#A03028"; g.fillRect(128, 48, 34, 16);
    });
    const vigCharter = ctex("vigCharter350", 256, 256, (g) => {
      g.fillStyle = "#F5F0DC"; g.fillRect(0, 0, 256, 256);
      g.strokeStyle = "#C9A227"; g.lineWidth = 8; g.strokeRect(12, 12, 232, 232);
      g.fillStyle = "#8A2A20"; g.font = "800 72px Poppins, sans-serif"; g.textAlign = "center";
      g.fillText("VOC", 128, 140);
      g.fillStyle = "#A03028"; g.beginPath(); g.arc(190, 200, 22, 0, Math.PI * 2); g.fill();
    });
    const vigFort = ctex("vigFort350", 256, 256, (g) => {
      g.fillStyle = "#8A4A3A"; g.fillRect(0, 0, 256, 256);
      g.fillStyle = "#5A4630"; g.fillRect(30, 170, 196, 50);
      g.fillStyle = "#3A2A1E"; g.fillRect(120, 50, 8, 125);
      g.fillStyle = "#A03028"; g.fillRect(128, 50, 56, 30);
      g.fillStyle = "#F5F0DC"; g.fillRect(128, 80, 56, 15);
      g.fillStyle = "#2E4A7A"; g.fillRect(128, 95, 56, 15);
    });
    const vigFighter = ctex("vigFighter350", 256, 256, (g) => {
      g.fillStyle = "#5A8A3A"; g.fillRect(0, 0, 256, 256);
      g.fillStyle = "#2E2A26";
      g.beginPath(); g.arc(128, 80, 26, 0, Math.PI * 2); g.fill();
      g.fillRect(104, 110, 48, 90);
      g.save(); g.translate(168, 150); g.rotate(0.6); g.fillRect(-6, -55, 12, 110); g.restore();
      g.fillStyle = "#C9A227"; g.fillRect(102, 62, 52, 12);
    });
    const vigBackTex = ctex("vigBack350", 512, 128, (g) => {
      const gr = g.createLinearGradient(0, 0, 512, 0);
      gr.addColorStop(0, "rgba(232,168,56,0)"); gr.addColorStop(0.2, "rgba(232,168,56,0.75)");
      gr.addColorStop(0.8, "rgba(232,168,56,0.75)"); gr.addColorStop(1, "rgba(232,168,56,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 512, 128);
    });
    const vigBack = plane(3.4, 0.62, new THREE.MeshBasicMaterial({ map: vigBackTex, transparent: true, depthWrite: false }));
    vigBack.position.set(0, 1.33, -3.97); vigBack.visible = false; timeline.add(vigBack);
    this.timelineVignettes.push(vigBack);
    const vigTexes = [vigShip, vigCharter, vigFort, vigFighter];
    [-1.2, -0.4, 0.4, 1.2].forEach((x, i) => {
      const vig = plane(0.46, 0.46, new THREE.MeshLambertMaterial({ map: vigTexes[i] }));
      vig.position.set(x, 1.33, -3.95); vig.visible = false; timeline.add(vig);
      const vigFrame = box(0.54, 0.54, 0.05, woodDark); vigFrame.position.set(x, 1.33, -3.98); vigFrame.visible = false; timeline.add(vigFrame);
      this.timelineVignettes.push(vig, vigFrame);
    });
    R.add(timeline);

    // ================= HILL + FLAG (S21) =================
    const hill = this.hill = new THREE.Group();
    const hillGround = plane(40, 40, grassGround); hillGround.rotation.x = -Math.PI / 2; hill.add(hillGround);
    // Batch 1 fix: the mound was a cone (a flat green triangle from the
    // camera) and the fighters at its foot were buried in its slope. It
    // is now a dome (a spherical cap: radius 6, height 2.2), so the slope
    // is gentle and the fighters at y 2.05, z -2.2 stand on its surface.
    // The mound is hidden in S22 so it never occludes the crowd's legs
    // or the mural behind them.
    const moundGeo = new THREE.SphereGeometry(9.28, 24, 12, 0, Math.PI * 2, 0, Math.acos((9.28 - 2.2) / 9.28));
    const mound = new THREE.Mesh(moundGeo, grassGround);
    mound.scale.set(1, 1, 1); mound.position.set(0, -7.08, -4); mound.receiveShadow = true; hill.add(mound);
    this.hillMound = mound;
    const hPole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 4.5, 8), woodDark);
    hPole.position.set(0, 2.25, -4); hPole.castShadow = true; hill.add(hPole);
    const hFlag = plane(1.6, 1.0, new THREE.MeshLambertMaterial({ map: indoFlagTex(), side: THREE.DoubleSide }));
    hFlag.position.set(0.85, 4.2, -4); hill.add(hFlag);
    this.hillFlag = hFlag;
    // a low sun disc behind the flag (batch 1 fix: no sun read in S21).
    const sunTex = ctex("hillSun350", 128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 6, 64, 64, 64); gr.addColorStop(0, "rgba(255,220,140,1)"); gr.addColorStop(0.6, "rgba(255,170,80,0.7)"); gr.addColorStop(1, "rgba(255,140,60,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    const hillSun = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunTex, transparent: true, depthWrite: false }));
    hillSun.position.set(0, 4.5, -14); hillSun.scale.set(5, 5, 1); hillSun.layers.set(NOINK); hillSun.visible = false; hill.add(hillSun);
    this.hillSun = hillSun;
    // a crowd row at the hill base, visible in S21 only (batch 1 fix:
    // S21 had no crowd below the flag, only two small fighters). Five
    // figures at x -1..1, z 2.5, on flat ground clear of the mound (its
    // base edge is at z 2.0) and inside the S21 frame's narrow width.
    const crowdRow = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const cx = -1.0 + i * 0.5;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.8, 6), new THREE.MeshLambertMaterial({ color: ["#6E1F18", "#2E4A7A", "#8A6E3A", "#4E7A3A", "#6E1F18"][i] }));
      body.position.set(cx, 0.4, 0); crowdRow.add(body);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshLambertMaterial({ color: "#C98A5A" }));
      head.position.set(cx, 0.95, 0); crowdRow.add(head);
    }
    crowdRow.position.set(0, 0, 2.5); crowdRow.visible = false; hill.add(crowdRow);
    this.crowdRow = crowdRow;
    R.add(hill);

    // ================= CROWD GROUND + MURAL (S22) =================
    const crowdGround = this.crowdGround = new THREE.Group();
    const cgGround = plane(40, 40, grassGround); cgGround.rotation.x = -Math.PI / 2; crowdGround.add(cgGround);
    const mural = plane(14, 7, new THREE.MeshLambertMaterial({ map: muralTex() }));
    mural.position.set(0, 3.5, -8); crowdGround.add(mural);
    const muralFrame = box(14.4, 7.4, 0.15, woodDark); muralFrame.position.set(0, 3.5, -8.1); crowdGround.add(muralFrame);
    // a second crowd row behind the five main characters, so S22 reads
    // as a crowd, not three people (batch 1c: only 3 characters were
    // visible in the S22 still). Five simple peg figures, 1.3 m tall,
    // at z 0.8 behind the main row at z 2.0.
    for (let i = 0; i < 5; i++) {
      const cx = -1.25 + i * 0.625;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.9, 6), new THREE.MeshLambertMaterial({ color: ["#6E1F18", "#2E4A7A", "#8A6E3A", "#4E7A3A", "#6E1F18"][i] }));
      body.position.set(cx, 0.45, 0.8); crowdGround.add(body);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), new THREE.MeshLambertMaterial({ color: "#C98A5A" }));
      head.position.set(cx, 1.08, 0.8); crowdGround.add(head);
    }
    R.add(crowdGround);
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** sun direction frozen per shot: the average camera forward over the
   *  shot, rotated by the phase azimuth/elevation from lights.ts. */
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

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], phase = s.light, L = LIGHTS[phase];
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...focusAt(id, f)), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- light rig: camera-relative sun frozen per shot, two-tone uniforms, shadow fit ----
    const K = LOOK[phase], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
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
    TONE.uLitCol.value.set(...L.lit);
    TONE.uShadeCol.value.set(...L.shade);
    TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[phase].bounce); TONE.uSat.value = LOOK[phase].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, sun disc / halo, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    this.sunDisc.visible = this.sunHalo.visible = true;
    const discCol: Record<Phase, [number, number, number]> = {
      dawn: [6.0, 4.8, 3.0], day: [6.5, 6.2, 5.0], dusk: [7.0, 4.2, 1.8], grey: [1.2, 1.25, 1.35],
    };
    (this.sunDisc.material as THREE.SpriteMaterial).color.setRGB(...discCol[phase]);
    this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
    const discDeg = phase === "dusk" ? 2.2 : phase === "grey" ? 1.2 : phase === "day" ? 1.5 : 1.7;
    this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(discDeg)));
    this.sunHalo.position.copy(this.sunDisc.position);
    const pulse = beatPulse(t);
    this.clouds.forEach((m, i) => {
      const b = this.cloudBase[i];
      m.position.x = b.x + Math.sin(t * 0.02 + i) * 6;
      (m.material as THREE.MeshBasicMaterial).map = this.cloudMaps[phase][i % 4];
      (m.material as THREE.MeshBasicMaterial).opacity = b.op;
    });
    // ---- environment gating: one environment per shot (plus the ship in S05) ----
    const u = glide((f - s.a) / (s.b - s.a));
    const inShots = (list: number[]) => list.includes(id);
    this.classroom.visible = inShots([1, 2, 3, 19, 20, 23, 24]);
    this.sea.visible = inShots([4]);
    this.ship.visible = inShots([4, 5]);
    this.harbor.visible = inShots([5]);
    this.market.visible = inShots([6]);
    this.charter.visible = inShots([7]);
    this.mapWall.visible = inShots([8, 10, 12, 17, 18]);
    this.palaces.visible = inShots([11]);
    this.archive.visible = inShots([9]);
    this.fort.visible = inShots([13]);
    this.jungle.visible = inShots([14]);
    this.timeline.visible = inShots([15, 16]);
    this.hill.visible = inShots([21, 22]);
    this.crowdGround.visible = inShots([22]);
    // ---- per-shot animation ----
    // S04: the ship sails x -8 -> +2 at z -6, bobbing on the swell.
    // Batch 1e: the foam wake slides along with the ship (it lives in
    // the sea group so it never bobs below the water plane).
    if (id === 4) {
      this.ship.position.set(-8 + 10 * u, 0.12 * Math.sin(t * 1.4), -6);
      this.ship.rotation.z = 0.02 * Math.sin(t * 0.9);
      this.wake.position.x = -8 + 10 * u - 0.5;
      this.shipSails.forEach((sl, i) => { sl.rotation.y = 0.05 * Math.sin(t * 0.8 + i * 1.7); });
    }
    // S05: the ship rides at anchor behind the harbor, z -8.
    // Batch 1 fix: it was at (-6, -10), too far to read in the frame;
    // now at (-3, -8), visible behind the palisade.
    // Batch 1c fix: at x -3 the ship was still cropped at the left frame
    // edge in S05; now at x -1.5, fully in frame behind the palisade.
    if (id === 5) {
      this.ship.position.set(-1.5, 0.1 * Math.sin(t * 1.1), -8);
      this.ship.rotation.z = 0.015 * Math.sin(t * 0.7);
    }
    // S08: the VOC flags pop in one by one (scale 0 -> 1, staggered).
    // Batch 1 fix: the poles were never gated, so bare poles floated on
    // the map in S10/S12 before the flags popped; they now appear with
    // their flag.
    if (id === 8) {
      this.mapFlags.forEach((fl, i) => { const k = clamp01(u * 6 - i); fl.scale.set(Math.max(0.01, k), Math.max(0.01, k), 1); });
      this.mapPoles.forEach((p, i) => { p.visible = clamp01(u * 6 - i) > 0; });
    } else {
      this.mapFlags.forEach((fl) => fl.scale.set(1, 1, 1));
      this.mapPoles.forEach((p) => { p.visible = true; });
    }
    // S10: the kingdom crowns appear on the map.
    this.mapCrowns.forEach((cr) => { cr.visible = id === 10; });
    // S12: Dutch control is flag count only (batch 1e, the shade
    // ellipses are deleted); the Dutch ship markers sail in the sea.
    this.mapShips.forEach((sh) => { sh.visible = id === 12; });
    // S11 palace banners wave gently.
    this.banners.forEach((b, i) => { b.rotation.y = 0.2 * Math.sin(t * 1.2 + i * 1.9); });
    // S13: the fort flag lowers from full height to half-mast.
    // Batch 1c fix: the flag dropped only 2.2 m over the shot, so at the
    // mid-shot still it had barely moved and did not read as lowering;
    // now it drops 3.2 m, visibly halfway down the pole at mid-shot.
    if (id === 13) this.fortFlag.position.y = 5.0 - 3.2 * smooth(u);
    // S13 smoke drifts up and fades with the beat pulse.
    this.smokePuffs.forEach((sp, i) => {
      const b = this.smokeBase[i];
      sp.position.y = b.y + 0.4 * Math.sin(t * 0.5 + b.ph);
      sp.position.x = b.x + 0.3 * Math.sin(t * 0.3 + b.ph);
      (sp.material as THREE.SpriteMaterial).opacity = b.op * (0.7 + 0.3 * pulse);
    });
    // S14 torch flames flicker.
    // Batch 1c fix: the flame base is now 0.7x1.3 (was 1.2x1.8); the
    // flicker must scale the new base, or the flames jump back to the
    // old size on the first frame.
    this.torchFlames.forEach((fl, i) => {
      const k = 1 + 0.15 * Math.sin(t * 9 + i * 2.4) + 0.08 * pulse;
      fl.scale.set(0.7 * k, 1.3 * k, 1);
    });
    // S15: the "349" glow lights up.
    // Batch 1c fix: the S16 still read as flat grey with no amber glow;
    // the timeline glow now stays on at 0.15 through S16 as well.
    // Batch 1d fix: the overlay glow plane is now ZEROED. The warm light
    // is baked into the timeline texture itself (behind the text), and
    // the overlay plane in front of the text was tinting the dark-red
    // "349" and the dark caption gold (measured 180,158,47 in S15).
    (this.timelineGlow.material as THREE.MeshBasicMaterial).opacity = 0;
    // S16: the scene vignettes along the timeline appear.
    this.timelineVignettes.forEach((v) => { v.visible = id === 16; });
    // S17/S18: the regions light up one by one, then the whole map is lit.
    // Batch 1c fix: the glow was 0.25 and washed the island colours out;
    // now 0.2, a warm tint that leaves the island colours readable.
    if (id === 17) this.mapGlow.forEach((gl, i) => { (gl.material as THREE.MeshBasicMaterial).opacity = 0.2 * clamp01(u * 5 - i); });
    else if (id === 18) this.mapGlow.forEach((gl) => { (gl.material as THREE.MeshBasicMaterial).opacity = 0.2; });
    else this.mapGlow.forEach((gl) => { (gl.material as THREE.MeshBasicMaterial).opacity = 0; });
    // S19: the book closes: the open pages fade out, the cover scales up
    // from the spine (scale.x 0.01 -> 1, hinged at the left edge).
    // Batch 1 fix: S23/S24 must keep the stamped closed book (the
    // storyboard requires it after the S20 stamp); the old code reset the
    // book to open for every shot except S19/S20, breaking continuity.
    if (id === 19) {
      (this.bookPages.material as THREE.MeshBasicMaterial).transparent = true;
      (this.bookPages.material as THREE.MeshBasicMaterial).opacity = 1 - smooth(u);
      this.bookCover.scale.set(Math.max(0.01, smooth(u)), 1, 1);
    } else if (id === 20 || id === 23 || id === 24) {
      (this.bookPages.material as THREE.MeshBasicMaterial).opacity = 0;
      this.bookCover.scale.set(1, 1, 1);
    } else {
      (this.bookPages.material as THREE.MeshBasicMaterial).opacity = 1;
      this.bookCover.scale.set(0.01, 1, 1);
    }
    // The rubber stamp is visible ONLY in S20, when it slams the book.
    // Batch 1 fix: it hovered at y 1.7 in every classroom shot and read
    // as a desk lamp occluding the presenter's face (S01/S02/S03/S19/
    // S23/S24). The stamped text stays on the cover for S23/S24.
    this.stamp.visible = id === 20;
    // S20: the stamp slams down f1700-1720, then lifts away so the stamped
    // text is fully revealed in the still (f1734). The text stays on the
    // cover for S23/S24.
    if (id === 20) {
      const k = stampPhase(f);
      const lift = smooth((f - 1718) / 16);
      this.stamp.position.y = 1.7 - 0.65 * k + 0.5 * lift;
      (this.stampText.material as THREE.MeshBasicMaterial).opacity = k;
    } else if (id === 23 || id === 24) {
      this.stamp.position.y = 1.7;
      (this.stampText.material as THREE.MeshBasicMaterial).opacity = 1;
    } else {
      this.stamp.position.y = 1.7;
      (this.stampText.material as THREE.MeshBasicMaterial).opacity = 0;
    }
    // S21: the red-and-white flag rises up the pole.
    if (id === 21) this.hillFlag.position.y = 1.2 + 3.0 * flagPhase(f);
    // S21 hill set: the mound, the sun disc and the crowd row exist only
    // in S21; in S22 the mound would occlude the crowd's legs and the
    // map mural, so it is hidden there (the flag pole stays up).
    this.hillMound.visible = id === 21;
    this.hillSun.visible = id === 21;
    this.crowdRow.visible = id === 21;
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
