// assets.ts -- VOC environment asset library (ASSETS FIRST, round 1c).
// Wowo 2026-12-09 11:20 WIB: batch 1b "udh oke" tapi daun, rumah, awan,
// matahari, gunung, dan kapal masih KAKU. Perintah: CARI ASSETS DULU,
// baru buat. Library ini dikumpulkan/dibangun dulu, baru diterapkan ke shot.
//
// Rules for every asset here:
//  - Built from code only. No AI images, no GLB, no pasted photos.
//    The 7 CC reference photos in ~/workspace/PROJECT_VOC/references/
//    (fluyt 1642 Rijksmuseum CC0, nutmeg on tree CC BY-SA, Banda
//    anchorage CC BY-SA, Gunung Api CC BY-SA, Stadhuis Batavia CC BY-SA,
//    cumulus CC0, palm fronds CC BY) were studied, then rebuilt from code.
//  - Detailed geometry, never a flat box for an organic thing.
//  - Motion built into the asset. Every builder returns { g, update(t) }
//    where update(t) animates the moving parts for time t (seconds).
//    Motion is sized to read in screen px, not code units: leaf sway
//    ~15-25 px, cloud drift ~30 px/s, volcano smoke rise ~15 px/s,
//    ship roll ~10-20 px at the mast top, grass sway ~10-15 px.
//  - Reusable: one builder, many shots. Variants via parameters, so the
//    houses in S13/S14 and the ships in S03/S05/S06/S13/S17 are not clones.
//
// Design findings from the reference photos (see ASSETS.md):
//  - Nutmeg is NOT a palm. Myristica fragrans is an evergreen with broad
//    glossy dark-green lance leaves and round pale yellow-green fruits.
//    The old makePalm "nutmeg palms" were botanically wrong.
//  - Fluyt (1642 engraving): long low rounded hull, broad at the
//    waterline, high rounded stern castle, long bowsprit, 3 tall thin
//    masts, BIG deeply billowing sails (deep belly, curved edges), ship
//    sits LOW in the water. No box hull, no flat square sail, no circle
//    stain on the sail cloth.
//  - Gunung Api / Banda anchorage: steep cone with a thin smoke column
//    RISING from the peak, green forested slopes, settlement on the
//    right shore, ships at anchor in the calm pale bay.
//  - Houses: Banda village houses are modest with varied roof colours
//    (red/brown/blue-grey metal, leaf roofs in 1621); Batavia town has
//    Dutch colonial buildings (white, steep roof, arched windows).
//  - Clouds: cumulus = puffy white masses with flat bottoms, lit crown,
//    lavender-blue underside, 3 tones.
//  - Sun: must vary per shot (size/position/colour), never the same big
//    white disc in every day shot.

import * as THREE from "three";
import { NOINK } from "./ink";
import {
  ctex,
  rng,
  cloudHD,
  CLOUD_DAY,
  planksHD,
  roofHD,
  facadeHD,
  rockVolcanic,
  softDiscTex,
} from "./paint";

export type Asset = { g: THREE.Group; update: (t: number) => void };
export const staticAsset = (g: THREE.Group): Asset => ({ g, update: () => {} });

// ---------------------------------------------------------------------------
// Small helpers (same conventions as world.ts)
// ---------------------------------------------------------------------------

const lam = (color: string, extra: Partial<THREE.MeshLambertMaterialParameters> = {}) =>
  new THREE.MeshLambertMaterial({ color, ...extra });

const box = (w: number, h: number, d: number, mat: THREE.Material) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = true; m.receiveShadow = true; return m;
};
const cyl = (rt: number, rb: number, h: number, mat: THREE.Material, seg = 10) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.castShadow = true; m.receiveShadow = true; return m;
};
const sph = (r: number, mat: THREE.Material, w = 16, h = 12) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, w, h), mat);
  m.castShadow = true; m.receiveShadow = true; return m;
};
const cone = (r: number, h: number, mat: THREE.Material, seg = 12) => {
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), mat);
  m.castShadow = true; m.receiveShadow = true; return m;
};
const plane = (w: number, h: number, mat: THREE.Material) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.castShadow = false; m.receiveShadow = true; return m;
};

// Thin cylinder between two points (rigging, twigs, chains).
const strut = (a: THREE.Vector3, b: THREE.Vector3, r: number, mat: THREE.Material) => {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 6), mat);
  m.position.copy(a).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  return m;
};

// ---------------------------------------------------------------------------
// Sail cloth (clean): same seams as the old vocSail texture, WITHOUT the
// decorative ellipse that read as a circle stain on a flat sail.
// ---------------------------------------------------------------------------

export const sailCleanTex = () =>
  ctex("vocSailClean", 256, 256, (g) => {
    g.fillStyle = "#F2E8CE"; g.fillRect(0, 0, 256, 256);
    // Round 1e: baked radial belly shading (bright centre, warm shadow
    // at the edges) so the sail reads as a curved volume, not a flat
    // grid. The 3D belly does the shape; this does the light on it.
    // Round 1f: the 1e shading (edge 0.28) was still too subtle at still
    // distance and the horizontal seams (alpha 0.6) read as a grid.
    // Edge shadow 0.28 -> 0.45, centre 0.55 -> 0.65, seams 0.6 -> 0.35
    // and sparser, so the sail reads as a curved belly, not a rectangle.
    const gr = g.createRadialGradient(128, 128, 20, 128, 128, 180);
    gr.addColorStop(0, "rgba(255,250,235,0.65)"); gr.addColorStop(0.7, "rgba(255,250,235,0)");
    gr.addColorStop(1, "rgba(150,120,70,0.45)");
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "rgba(200,184,152,0.35)"; g.lineWidth = 2;
    for (let y = 32; y < 256; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
    // faint vertical seams, no circle, no stain
    g.strokeStyle = "rgba(160,140,100,0.25)"; g.lineWidth = 2;
    for (let x = 64; x < 256; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  });

// Billowing sail: a plane whose vertices bulge into a deep belly, like a
// real sail filled with wind. Curved top and bottom edges via the parabola.
// Round 1e: belly 0.16 -> 0.30 of width and 24x18 segments (was 10x8,
// too coarse to read as curved from the front); the bottom edge arches
// up at the corners (curved foot), so the sail is a belly, not a rectangle.
// Round 1f: belly 0.30 -> 0.42 + the silhouette tapers (16% narrower at
// top/bottom, widest at mid-height), so the curve reads FACE-ON through
// the outline, not only through shading. A belly bulging toward the
// camera is invisible from a face-on camera; the taper + the stronger
// radial shading in sailCleanTex are what read.
export const billowSail = (w: number, h: number, mat: THREE.Material, belly = 0.42) => {
  const geo = new THREE.PlaneGeometry(w, h, 24, 18);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / (w / 2);
    const y = pos.getY(i) / (h / 2);
    // deep belly in the middle, zero at the edges (attached to yard/mast)
    let z = belly * w * (1 - x * x) * (1 - y * y * 0.6);
    // curved foot: the bottom edge arches up toward the corners
    if (y < -0.6) z += (Math.abs(x) ** 2) * 0.06 * h;
    pos.setZ(i, z);
    // taper: narrow the top and bottom edges so the sail is barrel-shaped
    // (widest at mid-height), like a real sail under wind.
    const taper = 1 - 0.16 * Math.pow(Math.abs(y), 3);
    pos.setX(i, pos.getX(i) * taper);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  return m;
};

// ---------------------------------------------------------------------------
// makeFluytShip -- Dutch fluyt, rebuilt from the 1642 Rijksmuseum engraving.
// Change of approach (round 1c): stop nudging the old box hull. Curved
// ellipsoid hull, high rounded stern castle, bowsprit, 3 thin masts, big
// billowing sails, rigging lines. Sits low in the water.
// Returns { g, sails, flag } -- same interface as the old makeShip, so
// world.ts can pulse the sails and set the VOC flag texture.
// ---------------------------------------------------------------------------

export const makeFluytShip = (scale: number, big: boolean): { g: THREE.Group; sails: THREE.Mesh[]; flag: THREE.Mesh } => {
  const g = new THREE.Group();
  const sails: THREE.Mesh[] = [];
  const wood = lam("#5A3A22", { map: planksHD() });
  const woodDark = lam("#3A2818");
  const sailMat = new THREE.MeshLambertMaterial({ map: sailCleanTex(), side: THREE.DoubleSide });
  const ropeMat = lam("#2A2018");

  // Hull: ellipsoid, long low and rounded, broad at the waterline.
  // Length along X (bow +X), beam along Z, height along Y.
  const hull = sph(1, wood, 24, 16);
  hull.scale.set(0.62, 0.26, 0.24);
  hull.position.y = 0.12;
  g.add(hull);
  // Deck plank line + rail along the top edge.
  const deck = box(1.0, 0.04, 0.4, lam("#7A5A38", { map: planksHD() }));
  deck.position.y = 0.3; g.add(deck);
  const railF = box(1.0, 0.05, 0.03, woodDark); railF.position.set(0, 0.34, 0.2); g.add(railF);
  const railB = box(1.0, 0.05, 0.03, woodDark); railB.position.set(0, 0.34, -0.2); g.add(railB);
  // Stern castle: high rounded stern, with a small roof.
  const castle = box(0.28, 0.34, 0.42, wood);
  castle.position.set(-0.48, 0.44, 0); g.add(castle);
  const castleRoof = cone(0.3, 0.18, lam("#6B3A2A"), 4);
  castleRoof.position.set(-0.48, 0.7, 0); castleRoof.rotation.y = Math.PI / 4; castleRoof.scale.set(1, 1, 1.4);
  g.add(castleRoof);
  // Bow: small raised forecastle + long bowsprit angled up forward.
  const fore = box(0.18, 0.14, 0.38, wood);
  fore.position.set(0.52, 0.36, 0); g.add(fore);
  const sprit = cyl(0.025, 0.035, 0.55, woodDark, 8);
  sprit.position.set(0.82, 0.42, 0); sprit.rotation.z = -0.7; g.add(sprit);

  // Masts: 3 tall thin masts (main, fore, mizzen).
  const mast = (x: number, h: number) => {
    const m = cyl(0.025, 0.035, h, woodDark, 8);
    m.position.set(x, 0.3 + h / 2, 0); g.add(m);
    return m;
  };
  mast(0, 2.0); mast(0.35, 1.7); mast(-0.35, 1.5);

  // Sails: big billowing sails, two per mast on a big ship, one per mast
  // on a small ship. Sail plane faces +Z (toward the camera in most shots),
  // belly bulging +Z. Positioned just in front of the mast (z 0.12).
  const sail = (x: number, y: number, w: number, h: number) => {
    const s = billowSail(w, h, sailMat, 0.3);
    s.position.set(x, y, 0.12); g.add(s); sails.push(s); return s;
  };
  if (big) {
    sail(0, 1.05, 0.72, 0.62); sail(0, 1.62, 0.56, 0.44);
    sail(0.35, 0.95, 0.6, 0.5); sail(0.35, 1.45, 0.46, 0.36);
    // Mizzen lateen: triangular sail, bent slightly, angled back.
    const tri = new THREE.Shape();
    tri.moveTo(0, 0); tri.lineTo(0.55, -0.5); tri.lineTo(0.05, -0.62); tri.closePath();
    const triGeo = new THREE.ShapeGeometry(tri, 6);
    const lateen = new THREE.Mesh(triGeo, sailMat);
    lateen.position.set(-0.35, 1.55, 0.12); lateen.rotation.z = 0.35;
    lateen.castShadow = true; g.add(lateen); sails.push(lateen);
  } else {
    sail(0, 1.0, 0.62, 0.55);
    sail(0.35, 0.9, 0.5, 0.42);
  }
  // Spritsail: small triangle under the bowsprit (big ships only).
  if (big) {
    const tri2 = new THREE.Shape();
    tri2.moveTo(0, 0); tri2.lineTo(0.3, -0.28); tri2.lineTo(0.02, -0.3); tri2.closePath();
    const spritSail = new THREE.Mesh(new THREE.ShapeGeometry(tri2, 4), sailMat);
    spritSail.position.set(0.62, 0.55, 0.05); spritSail.rotation.z = -0.5;
    g.add(spritSail);
  }

  // Rigging: thin dark lines mast-top to bow/stern and to the bowsprit.
  const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);
  g.add(strut(V(0, 2.3, 0), V(0.62, 0.4, 0), 0.008, ropeMat));
  g.add(strut(V(0, 2.3, 0), V(-0.58, 0.6, 0), 0.008, ropeMat));
  g.add(strut(V(0.35, 2.0, 0), V(1.02, 0.62, 0), 0.008, ropeMat));
  g.add(strut(V(-0.35, 1.8, 0), V(-0.58, 0.6, 0), 0.008, ropeMat));
  g.add(strut(V(0, 2.3, 0.06), V(0, 0.32, 0.2), 0.006, ropeMat));
  g.add(strut(V(0, 2.3, -0.06), V(0, 0.32, -0.2), 0.006, ropeMat));

  // Flag on the main mast top (texture set by world.ts via setFlag).
  const flag = plane(0.5, 0.32, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }));
  flag.position.set(0.28, 2.32, 0); g.add(flag);
  // Round 1f: small red pennant streaming back from the main mast tip.
  // The bare mast tip caught the dusk rim light and read as a stray gold
  // dot in the sky (S17 QA, left dot at 17%L/40%T = mast tip 16.1%L/42.1%T
  // by projection). A pennant makes the tip read as part of the ship.
  const pen = new THREE.Shape();
  pen.moveTo(0, 0); pen.lineTo(-0.24, -0.04); pen.lineTo(0, -0.1); pen.closePath();
  const pennant = new THREE.Mesh(new THREE.ShapeGeometry(pen, 4), new THREE.MeshLambertMaterial({ color: "#A02820", side: THREE.DoubleSide }));
  pennant.position.set(0, 2.32, 0); g.add(pennant);

  g.scale.setScalar(scale);
  return { g, sails, flag };
};

// ---------------------------------------------------------------------------
// makeNutmegTree -- Myristica fragrans, from the "Nutmeg on Tree" photo.
// Evergreen, broad glossy dark-green lance leaves in dense layers, round
// pale yellow-green fruits hanging from thin twigs, one split fruit
// showing the red-orange mace net around the brown seed.
// Replaces the old makePalm "nutmeg palms" (botanically wrong).
// Motion: leaves flutter in the wind, fruits sway gently.
// ---------------------------------------------------------------------------

export const makeNutmegTree = (h = 3.4): Asset => {
  const g = new THREE.Group();
  const r = rng(7);
  const leafMats = [lam("#2A5A2A"), lam("#356B2F"), lam("#1F4A24")];
  const leaves: { m: THREE.Mesh; base: number; ph: number; amp: number }[] = [];
  const fruits: { m: THREE.Mesh; base: number; ph: number }[] = [];

  // Trunk: tapered, slight lean, with 2 branch stubs.
  const trunk = cyl(0.07, 0.13, h * 0.55, lam("#5A3A22"), 8);
  trunk.position.y = (h * 0.55) / 2; trunk.rotation.z = 0.05; g.add(trunk);
  const br1 = cyl(0.03, 0.05, 0.7, lam("#5A3A22"), 6);
  br1.position.set(0.3, h * 0.5, 0); br1.rotation.z = -0.7; g.add(br1);
  const br2 = cyl(0.03, 0.05, 0.6, lam("#5A3A22"), 6);
  br2.position.set(-0.28, h * 0.55, 0.1); br2.rotation.z = 0.8; g.add(br2);

  // Canopy: 3 layers of glossy lance leaves (flattened spheres, pointed
  // by scaling), dense and overlapping, 2-3 greens.
  const cy = h * 0.55;
  for (let layer = 0; layer < 3; layer++) {
    const n = 5 + layer;
    const ly = cy + 0.25 + layer * 0.45;
    const rad = 0.75 - layer * 0.15;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + layer * 0.6 + r() * 0.3;
      const leaf = sph(0.3, leafMats[(i + layer) % 3], 10, 8);
      leaf.scale.set(1.15, 0.28, 0.55);
      leaf.position.set(Math.cos(a) * rad, ly + (r() - 0.5) * 0.2, Math.sin(a) * rad);
      leaf.rotation.y = -a + Math.PI / 2;
      leaf.rotation.z = 0.35 + r() * 0.2;
      g.add(leaf);
      leaves.push({ m: leaf, base: leaf.rotation.z, ph: r() * Math.PI * 2, amp: 0.04 + r() * 0.03 });
    }
  }
  // Crown cap: one big leaf mass on top so the tree never reads hollow.
  const cap = sph(0.55, leafMats[1], 12, 10);
  cap.scale.set(1, 0.55, 1); cap.position.y = cy + 1.25; g.add(cap);

  // Fruits: round pale yellow-green, hanging from thin brown twigs below
  // the leaf layers. One split fruit shows the red-orange mace net.
  const fruitMat = lam("#C8D48A");
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.5;
    const twig = strut(
      new THREE.Vector3(Math.cos(a) * 0.4, cy + 0.6, Math.sin(a) * 0.4),
      new THREE.Vector3(Math.cos(a) * 0.55, cy + 0.35, Math.sin(a) * 0.55),
      0.012, lam("#6B4A2A"),
    );
    g.add(twig);
    const f = sph(0.1, fruitMat, 10, 8);
    f.scale.set(1, 1.15, 1);
    f.position.set(Math.cos(a) * 0.55, cy + 0.28, Math.sin(a) * 0.55);
    g.add(f);
    fruits.push({ m: f, base: f.position.x, ph: r() * Math.PI * 2 });
  }
  // Split fruit: red-orange mace net (flattened sphere) + brown seed.
  const mace = sph(0.13, lam("#C04020"), 10, 8);
  mace.scale.set(1, 1.1, 0.6); mace.position.set(0.35, cy + 0.15, 0.45); g.add(mace);
  const seed = sph(0.09, lam("#6B3A1A"), 10, 8);
  seed.scale.set(1, 1.2, 0.7); seed.position.set(0.35, cy + 0.15, 0.55); g.add(seed);

  const update = (t: number) => {
    for (const l of leaves) l.m.rotation.z = l.base + Math.sin(t * 1.4 + l.ph) * l.amp;
    for (const f of fruits) f.m.position.x = f.base + Math.sin(t * 0.9 + f.ph) * 0.02;
  };
  return { g, update };
};

// ---------------------------------------------------------------------------
// makeVillageHouse -- Banda village house / Batavia town house.
// Walls use facadeHD (real windows, shutters, door in texture) + a 3D open
// door + roofHD roof tiles. Variant params stop the S13/S14 clones:
// different wall/roof colours, door side, stilt height, colonial gable.
// ---------------------------------------------------------------------------

export type HouseVariant = {
  wall: string; roof: string; doorLeft?: boolean; stilt?: number;
  colonial?: boolean; shutter?: string;
};

export const makeVillageHouse = (w: number, h: number, d: number, v: HouseVariant): Asset => {
  const g = new THREE.Group();
  const stilt = v.stilt ?? 0;
  const wallMat = new THREE.MeshLambertMaterial({
    map: facadeHD(`vocHouse_${v.wall}_${v.roof}_${v.doorLeft ? "L" : "R"}_${v.colonial ? "C" : "V"}`, w, h, {
      wall: v.wall, shutter: v.shutter ?? "#4A6A4A", door: true, timber: !v.colonial, brick: v.colonial,
    }),
  });
  const body = box(w, h, d, wallMat);
  body.position.y = stilt + h / 2; g.add(body);
  // Roof: 4-seg cone with roofHD tiles, overhang, steeper for colonial.
  const roofH = v.colonial ? h * 0.75 : h * 0.45;
  const roof = cone(Math.max(w, d) * 0.75, roofH, new THREE.MeshLambertMaterial({ map: roofHD(v.roof) }), 4);
  roof.position.y = stilt + h + roofH / 2; roof.rotation.y = Math.PI / 4; g.add(roof);
  // Ridge beam along the roof top. Shortened and lowered so it sits on
  // the pyramid faces, never floating above the roof as a stray bar.
  const ridge = box(w * 0.45, 0.06, 0.08, lam("#3A2818"));
  ridge.position.y = stilt + h + roofH * 0.7; g.add(ridge);
  // 3D open door (dark, swung out) on the chosen side.
  const door = plane(0.34, 0.62, lam("#2A1A0E", { side: THREE.DoubleSide }));
  door.position.set(v.doorLeft ? -w * 0.28 : w * 0.28, stilt + 0.31, d / 2 + 0.18);
  door.rotation.y = v.doorLeft ? 0.9 : -0.9; g.add(door);
  // Round 1f: a 3D window on the OPPOSITE side from the door. The
  // facadeHD texture only draws one window slot for a 1.8 m house and
  // the door takes it, so the S14 houses read as flat brown boxes with
  // a black door hole. A light-blue glass window with a white crossbar
  // gives each house a second readable opening.
  const winX = v.doorLeft ? w * 0.28 : -w * 0.28;
  const winGlass = plane(0.42, 0.5, new THREE.MeshLambertMaterial({ color: "#8D9CDB" }));
  winGlass.position.set(winX, stilt + h * 0.55, d / 2 + 0.01); g.add(winGlass);
  const winBarV = box(0.04, 0.5, 0.02, lam("#F7F2E8"));
  winBarV.position.set(winX, stilt + h * 0.55, d / 2 + 0.02); g.add(winBarV);
  const winBarH = box(0.42, 0.04, 0.02, lam("#F7F2E8"));
  winBarH.position.set(winX, stilt + h * 0.55, d / 2 + 0.02); g.add(winBarH);
  const winFrame = box(0.5, 0.58, 0.01, lam("#E8E0D0"));
  winFrame.position.set(winX, stilt + h * 0.55, d / 2 + 0.002); g.add(winFrame);
  // Stilts (rumah panggung) for village houses.
  if (stilt > 0) {
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
      const p = cyl(0.05, 0.06, stilt, lam("#4A3220"), 6);
      p.position.set(sx * (w / 2 - 0.12), stilt / 2, sz * (d / 2 - 0.12)); g.add(p);
    }
  }
  // Colonial gable: small white triangle above the door.
  if (v.colonial) {
    const gable = cone(0.3, 0.3, lam("#E8E0D0"), 4);
    gable.position.set(0, stilt + h + 0.15, d / 2 + 0.05);
    gable.rotation.y = Math.PI / 4; gable.scale.set(1.4, 1, 0.4); g.add(gable);
  }
  return staticAsset(g);
};

// ---------------------------------------------------------------------------
// makeCloud3D -- volumetric cumulus: cluster of flattened spheres in 3
// tones (lit crown, mid, lavender-blue underside), shaded by the scene
// light so it reads as a real volume, not a flat sprite.
// Motion: slow drift +x (wraps), gentle breathing, slight bob.
// ---------------------------------------------------------------------------

export const makeCloud3D = (seed: number, pal = CLOUD_DAY, s = 1): Asset => {
  const g = new THREE.Group();
  const r = rng(seed);
  const mats = [lam(pal.lit), lam(pal.mid), lam(pal.shade)];
  const puffs: { m: THREE.Mesh; base: number; ph: number }[] = [];
  const n = 6 + Math.floor(r() * 3);
  // Round 1f: the 1e clusters still read as flat grey discs (S02/S05/S14/
  // S17/S20 QA) because the puffs sat in one flat ring (y +-0.25) at
  // similar sizes, so the silhouette was a pancake with an ink outline.
  // Now the puffs STACK vertically (y +-0.45), vary more in size
  // (0.5-1.5), and the centre puff is the biggest, so the cluster reads
  // as a piled cumulus, not a disc.
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rad = r() * 1.6;
    const pr = 0.5 + r() * 1.0;
    const m = sph(pr, mats[i % 3], 12, 10);
    m.scale.y = 0.45;
    const cy = (r() - 0.5) * 0.9 + (i === 0 ? 0.25 : 0);
    m.position.set(Math.cos(a) * rad, cy, (r() - 0.5) * 0.8);
    g.add(m);
    puffs.push({ m, base: m.scale.y, ph: r() * Math.PI * 2 });
  }
  // Round 1e: the old flat bottom slab (one wide thin ellipsoid in the
  // SHADE tone) read as a grey/purple disc from below (S02/S05/S07).
  // Now 3 small flattened puffs in the MID tone along the bottom edge,
  // so the underside is ragged cloud, never a disc.
  for (let i = 0; i < 3; i++) {
    const bp = sph(0.55 + r() * 0.3, mats[1], 10, 8);
    bp.scale.y = 0.32; bp.position.set(-0.9 + i * 0.9 + (r() - 0.5) * 0.3, -0.42, (r() - 0.5) * 0.4);
    g.add(bp);
  }
  g.scale.setScalar(s);
  // Drift: slow +x across the sky (0.4 units/s, ~30 px/s on screen),
  // wrapping off-screen; breathing on top. The base x is read lazily
  // because world.ts positions the group after creation.
  let baseX: number | null = null;
  const update = (t: number) => {
    if (baseX === null) baseX = g.position.x;
    g.position.x = ((baseX + t * 0.4 + 30) % 60) - 30;
    for (const p of puffs) p.m.scale.y = p.base * (1 + Math.sin(t * 0.5 + p.ph) * 0.06);
  };
  return { g, update };
};

// Cloud texture sprite for far clouds (uses paint.ts cloudHD, kept here
// so world.ts does not need a second import path for the same asset).
export const makeCloudSprite = (seed: number, pal = CLOUD_DAY, w = 8, h = 4) => {
  const m = plane(w, h, new THREE.MeshBasicMaterial({ map: cloudHD(seed, pal), transparent: true, depthWrite: false }));
  return m;
};

// ---------------------------------------------------------------------------
// makeVolcano -- Gunung Api Banda, from the Rappard anchorage painting and
// the Anton Leddin photo: steep cone, green forested lower slopes, dark
// rock upper cone with strata, crater rim, and a thin smoke column that
// RISES from the peak (old puffs only grew/faded in place).
// Motion: smoke puffs rise ~1.5 units over ~10 s, grow, fade, drift.
// ---------------------------------------------------------------------------

export const makeVolcano = (h: number, r: number): Asset => {
  const g = new THREE.Group();
  // Round 1e: green #3A6A3A read as near-black in grey light (S13/S14).
  // Brightened so the forested slopes read green, not a black triangle.
  // Round 1g: still a big dark mass in S14 (test 1f); brightened once
  // more (#4A7A48 -> #558854) so the cone reads green in grey light.
  const green = cone(r, h * 0.55, lam("#558854"), 16);
  green.position.y = (h * 0.55) / 2; g.add(green);
  // Round 1e: the rock cone texture (rockVolcanic) is lightened in
  // paint.ts; a light warm multiplier lifts it further out of black.
  const rock = cone(r * 0.55, h * 0.52, new THREE.MeshLambertMaterial({ map: rockVolcanic(), color: "#D8D0C8" }), 16);
  rock.position.y = h * 0.55 + (h * 0.52) / 2 - 0.05; g.add(rock);
  // Crater rim: dark ring + crater disc.
  const rim = cyl(r * 0.16, r * 0.2, 0.3, lam("#2A2A2A"), 12);
  rim.position.y = h - 0.1; g.add(rim);
  const crater = cyl(r * 0.14, r * 0.14, 0.1, lam("#1A1A1A"), 12);
  crater.position.y = h + 0.05; g.add(crater);
  // Smoke column: 5 puffs rising from the peak, each on its own cycle.
  // Round 1e: softRingTex (a ring with a transparent centre) read as a
  // coil/spring. Now softDiscTex (a solid soft blob) so the smoke reads
  // as rising layered puffs.
  const puffs: { m: THREE.Mesh; ph: number }[] = [];
  for (let i = 0; i < 5; i++) {
    const p = plane(1.6, 1.0, new THREE.MeshBasicMaterial({
      map: softDiscTex(), transparent: true, opacity: 0.5, depthWrite: false,
    }));
    p.position.set(0, h + 0.5, 0);
    g.add(p);
    puffs.push({ m: p, ph: i / 5 });
  }
  const update = (t: number) => {
    for (const p of puffs) {
      // cycle 0..1 over ~10 s: rise 1.8 units, grow, drift with the wind, fade out
      const c = ((t * 0.1 + p.ph) % 1 + 1) % 1;
      p.m.position.y = h + 0.5 + c * 1.8;
      p.m.position.x = c * 0.9; // wind drift
      const s = 0.6 + c * 1.1;
      p.m.scale.set(s, s * 0.7, 1);
      (p.m.material as THREE.MeshBasicMaterial).opacity = 0.55 * (1 - c * 0.7);
    }
  };
  return { g, update };
};

// ---------------------------------------------------------------------------
// makeSpicePile -- readable spices for the S01/S11 tables (old blobs were
// unreadable: "pala tidak terbaca", "rempah hanya blob polos").
//  - nutmeg: wrinkled brown sphere (vertex jitter) + a split fruit with
//    the red-orange mace net wrapped around the seed.
//  - mace: red-orange lacy aril (flattened sphere + darker red veins).
//  - clove: dark brown buds (small stem + round head), a little pile.
// ---------------------------------------------------------------------------

const wrinkledSphere = (r: number, mat: THREE.Material, seed: number) => {
  const geo = new THREE.SphereGeometry(r, 14, 10);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const rr = rng(seed);
  for (let i = 0; i < pos.count; i++) {
    const v = new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i));
    const n = 1 + (rr() - 0.5) * 0.16;
    v.multiplyScalar(n);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true; return m;
};

export const makeSpicePile = (kind: "nutmeg" | "mace" | "clove", n = 5): Asset => {
  const g = new THREE.Group();
  const r = rng(kind === "nutmeg" ? 11 : kind === "mace" ? 13 : 17);
  if (kind === "nutmeg") {
    for (let i = 0; i < n; i++) {
      const nut = wrinkledSphere(0.11, lam("#7A4A22"), 20 + i);
      nut.position.set((r() - 0.5) * 0.4, 0.1, (r() - 0.5) * 0.3);
      nut.rotation.set(r() * 3, r() * 3, 0); g.add(nut);
    }
    // Split fruit on top: red-orange mace net + brown seed, the money shot.
    const mace = sph(0.13, lam("#C04020"), 10, 8);
    mace.scale.set(1, 1.05, 0.6); mace.position.set(0.05, 0.24, 0.08); g.add(mace);
    const seed = sph(0.09, lam("#5A3010"), 10, 8);
    seed.scale.set(1, 1.15, 0.65); seed.position.set(0.05, 0.24, 0.16); g.add(seed);
    const fruit = sph(0.1, lam("#C8D48A"), 10, 8);
    fruit.position.set(-0.22, 0.12, -0.05); g.add(fruit);
  } else if (kind === "mace") {
    for (let i = 0; i < n; i++) {
      // Lacy aril: flattened red-orange ellipsoid with a darker red core.
      const aril = sph(0.12, lam(i % 2 ? "#C04020" : "#D06030"), 10, 8);
      aril.scale.set(1, 0.5, 0.8);
      aril.position.set((r() - 0.5) * 0.45, 0.07, (r() - 0.5) * 0.3);
      aril.rotation.y = r() * 3; g.add(aril);
      const core = sph(0.05, lam("#8A2A10"), 8, 6);
      core.position.copy(aril.position); core.position.y += 0.05; g.add(core);
    }
  } else {
    for (let i = 0; i < n; i++) {
      // Clove bud: thin dark stem + round head.
      const stem = cyl(0.015, 0.02, 0.16, lam("#3A2410"), 6);
      stem.position.set((r() - 0.5) * 0.45, 0.08, (r() - 0.5) * 0.3);
      stem.rotation.z = (r() - 0.5) * 0.9; g.add(stem);
      const head = sph(0.045, lam("#2A1808"), 8, 6);
      head.position.copy(stem.position); head.position.y += 0.09; head.position.x += 0.03; g.add(head);
    }
  }
  return staticAsset(g);
};

// ---------------------------------------------------------------------------
// makeGrassTuft -- foreground grass for the empty lower fields (S01, S04,
// S10, S20). 6-7 tapered blades in 2 greens, swaying in the wind.
// Motion: blade sway ~10-15 px at the frame edge.
// ---------------------------------------------------------------------------

export const makeGrassTuft = (seed: number, s = 1): Asset => {
  const g = new THREE.Group();
  const r = rng(seed);
  const blades: { m: THREE.Mesh; base: number; ph: number; amp: number }[] = [];
  for (let i = 0; i < 7; i++) {
    const hgt = 0.45 + r() * 0.45;
    const b = cone(0.035, hgt, lam(r() > 0.5 ? "#3A6A2A" : "#2A5A22"), 5);
    const a = (i / 7) * Math.PI * 2 + r() * 0.5;
    b.position.set(Math.cos(a) * 0.14, hgt / 2 - 0.05, Math.sin(a) * 0.14);
    b.rotation.z = (r() - 0.5) * 0.5;
    b.rotation.x = (r() - 0.5) * 0.4;
    g.add(b);
    blades.push({ m: b, base: b.rotation.z, ph: r() * Math.PI * 2, amp: 0.05 + r() * 0.04 });
  }
  // Round 1f: the 3 tiny white flower spheres (r 0.03 at y 0.5-0.8) read
  // as FLOATING WHITE BALLS at frame scale, covering the "PALA" label
  // (S11) and the "VOC" chest text (S20). REMOVED entirely: a tuft of
  // plain blades never reads as a ball. The grassHD texture keeps a few
  // small flat flowers (r 2.5 px) for the ground itself.
  g.scale.setScalar(s);
  const update = (t: number) => {
    for (const b of blades) b.m.rotation.z = b.base + Math.sin(t * 1.2 + b.ph) * b.amp;
  };
  return { g, update };
};

// ---------------------------------------------------------------------------
// makeBirds -- 3 tiny dark chevrons drifting across the sky (sea shots).
// Motion: slow +x drift, gentle bob, wing flap (rotation of the two wings).
// ---------------------------------------------------------------------------

export const makeBirds = (seed: number): Asset => {
  const g = new THREE.Group();
  const r = rng(seed);
  const birds: { g: THREE.Group; wL: THREE.Mesh; wR: THREE.Mesh; ph: number; y: number }[] = [];
  const mat = lam("#2A2A2A");
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Group();
    const wL = box(0.16, 0.015, 0.04, mat); wL.position.x = -0.08; b.add(wL);
    const wR = box(0.16, 0.015, 0.04, mat); wR.position.x = 0.08; b.add(wR);
    b.position.set(i * 1.2 - 1.2, (r() - 0.5) * 0.6, 0);
    g.add(b);
    birds.push({ g: b, wL, wR, ph: r() * Math.PI * 2, y: b.position.y });
  }
  const update = (t: number) => {
    g.position.x = ((t * 0.35 + seed) % 24) - 12; // slow drift across the sky
    for (const b of birds) {
      b.g.position.y = b.y + Math.sin(t * 1.1 + b.ph) * 0.25;
      const flap = Math.sin(t * 6 + b.ph) * 0.5;
      b.wL.rotation.z = flap; b.wR.rotation.z = -flap;
    }
  };
  return { g, update };
};

// ---------------------------------------------------------------------------
// makeDistantIsland -- low green hump + dark tree line on the horizon
// (sea shots S03, S06, S13, S21). Breaks the empty sea/sky band.
// ---------------------------------------------------------------------------

export const makeDistantIsland = (w = 6, h = 1): Asset => {
  const g = new THREE.Group();
  const base = sph(w / 2, lam("#2A4A2A"), 16, 10);
  base.scale.set(1, h / (w / 2), 0.5); base.position.y = 0; g.add(base);
  const trees = sph(w / 4, lam("#1F3A1F"), 12, 8);
  trees.scale.set(1, 0.5, 0.5); trees.position.set(-w / 6, h * 0.4, 0); g.add(trees);
  return staticAsset(g);
};

// ---------------------------------------------------------------------------
// makeSunHalo -- sun core + 2 glow halos, pulsing gently. The core/halo
// scale and colour are set per shot by world.ts (SUN_SPOT table), so the
// sun is never the same big white disc in every day shot.
// ---------------------------------------------------------------------------

export const makeSunHalo = (): { g: THREE.Group; set: (scale: number, color: string, opacity: number) => void; update: (t: number) => void } => {
  const g = new THREE.Group();
  // Soft radial disc, drawn once (cached by ctex key).
  const discTex = ctex("vocSunDisc", 128, 128, (gg) => {
    const grad = gg.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.5, "rgba(255,255,255,0.6)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    gg.fillStyle = grad; gg.fillRect(0, 0, 128, 128);
  });
  const mk = (s: number, o: number) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: discTex,
      color: "#ffe0b0", transparent: true, opacity: o, fog: false, depthWrite: false,
    }));
    sp.scale.setScalar(s); sp.layers.set(NOINK); g.add(sp); return sp;
  };
  const core = mk(40, 1);
  const halo1 = mk(88, 0.35);
  const halo2 = mk(144, 0.15);
  let base = 40;
  const set = (scale: number, color: string, opacity: number) => {
    base = scale;
    core.scale.setScalar(scale); core.material.color.set(color); core.material.opacity = opacity;
    halo1.scale.setScalar(scale * 2.2); halo1.material.color.set(color); halo1.material.opacity = opacity * 0.35;
    halo2.scale.setScalar(scale * 3.6); halo2.material.color.set(color); halo2.material.opacity = opacity * 0.15;
  };
  const update = (t: number) => {
    const p = 1 + Math.sin(t * 0.8) * 0.03; // gentle ray pulse
    core.scale.setScalar(base * p);
    halo1.scale.setScalar(base * 2.2 * p);
    halo2.scale.setScalar(base * 3.6 * p);
  };
  return { g, set, update };
};

// ---------------------------------------------------------------------------
// S15 panel textures -- the panels were text-only cards. Now each panel
// carries a DRAWN image (big) + the word (small below):
//  - scales: gold balance scale on dark navy
//  - padlock: big brass padlock on dark navy
//  - map with seal: the old sea map + a big red wax VOC seal stamped over it
// ---------------------------------------------------------------------------

export const panelScalesTex = () =>
  ctex("vocPanelScales", 512, 320, (g) => {
    g.fillStyle = "#1A2433"; g.fillRect(0, 0, 512, 320);
    // Round 1f: the 30 faint white rectangles (i*97, i*61) stepped
    // diagonally across the panel and read as a dotted diagonal line
    // crossing the padlock (S15 QA). REMOVED: the panel is plain navy.
    // Balance scale, gold.
    g.strokeStyle = "#C9A227"; g.fillStyle = "#C9A227"; g.lineWidth = 6;
    g.beginPath(); g.moveTo(256, 40); g.lineTo(256, 220); g.stroke(); // post
    g.beginPath(); g.moveTo(120, 70); g.lineTo(392, 70); g.stroke(); // beam
    g.beginPath(); g.arc(256, 40, 10, 0, Math.PI * 2); g.fill(); // finial
    for (const [cx, tilt] of [[150, -0.08], [362, 0.08]] as const) {
      g.beginPath(); g.moveTo(256, 70); g.lineTo(cx - 34, 120); g.moveTo(256, 70); g.lineTo(cx + 34, 120); g.stroke();
      g.beginPath(); g.moveTo(cx - 34, 120); g.lineTo(cx + 34, 120); g.lineTo(cx, 160); g.closePath(); g.fill();
      g.fillStyle = "#8A6A1A"; g.beginPath(); g.ellipse(cx, 160, 38, 10, tilt, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#C9A227";
    }
    // Coins under the left pan.
    g.fillStyle = "#E8C040";
    for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(150, 200 + i * 8, 16, 6, 0, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = "#E8E0C0"; g.font = "800 44px Poppins, sans-serif"; g.textAlign = "center";
    g.fillText("DAGANG", 256, 290);
  });

export const panelLockTex = () =>
  ctex("vocPanelLock", 512, 320, (g) => {
    g.fillStyle = "#1A2433"; g.fillRect(0, 0, 512, 320);
    // Round 1f: same diagonal-rectangle removal as panelScalesTex (the
    // faint rectangles read as a dotted diagonal line across the panel).
    // Big brass padlock.
    g.strokeStyle = "#8A8A8A"; g.lineWidth = 14;
    g.beginPath(); g.arc(256, 140, 62, Math.PI, 0); g.stroke(); // shackle
    g.fillStyle = "#C9A227";
    g.fillRect(176, 140, 160, 110); // body
    g.fillStyle = "#8A6A1A";
    g.beginPath(); g.arc(256, 185, 14, 0, Math.PI * 2); g.fill(); // keyhole
    g.fillRect(250, 185, 12, 30);
    g.fillStyle = "#E8C040";
    g.font = "800 44px Poppins, sans-serif"; g.textAlign = "center";
    g.fillText("MONOPOLI", 256, 300);
  });

export const panelMapTex = () =>
  ctex("vocPanelMap", 512, 320, (g) => {
    // Parchment + the same sea-map shapes as the old map, then a red seal.
    g.fillStyle = "#E8DCC0"; g.fillRect(0, 0, 512, 320);
    g.strokeStyle = "#8A7A5A"; g.lineWidth = 4; g.fillStyle = "#7A9A6A";
    g.beginPath(); g.ellipse(400, 240, 80, 55, 0.4, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(110, 80, 90, 60, -0.3, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#5A7A8A";
    for (let i = 0; i < 8; i++) { g.beginPath(); g.ellipse(180 + i * 26, 170 + Math.sin(i) * 22, 14, 9, 0, 0, Math.PI * 2); g.fill(); }
    g.strokeStyle = "#C9A227"; g.lineWidth = 5;
    g.beginPath(); g.moveTo(400, 240); g.quadraticCurveTo(250, 110, 110, 80); g.stroke();
    // Red wax seal stamped over the route.
    g.fillStyle = "#A02020";
    g.beginPath();
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const rr = 52 + Math.sin(i * 2.4) * 5;
      const x = 256 + Math.cos(a) * rr, y = 160 + Math.sin(a) * rr;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.closePath(); g.fill();
    g.fillStyle = "#7A1010";
    g.beginPath(); g.arc(256, 160, 38, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#F2E0C0"; g.font = "800 30px Poppins, sans-serif"; g.textAlign = "center";
    g.fillText("VOC", 256, 172);
  });

// ---------------------------------------------------------------------------
// makeTradeTable -- S04 dedicated trade table (the old shared spice table
// is now gated to S01/S11 only, so it no longer hides the S04 pedagang's
// legs or the S20 pejabat's chest). Balance scales + coin stacks + sacks.
// ---------------------------------------------------------------------------

export const makeTradeTable = (): Asset => {
  const g = new THREE.Group();
  const wood = lam("#6B4A2A", { map: planksHD() });
  const top = box(1.4, 0.08, 0.7, wood); top.position.y = 0.78; g.add(top);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
    const leg = box(0.08, 0.78, 0.08, lam("#4A3220"));
    leg.position.set(sx * 0.6, 0.39, sz * 0.28); g.add(leg);
  }
  // Balance scale: post + beam + 2 hanging pans.
  const post = cyl(0.02, 0.03, 0.5, lam("#8A6A1A"), 8); post.position.set(-0.4, 1.07, 0); g.add(post);
  const beam = box(0.5, 0.025, 0.025, lam("#C9A227")); beam.position.set(-0.4, 1.3, 0); g.add(beam);
  for (const px of [-0.62, -0.18]) {
    const pan = cyl(0.11, 0.05, 0.04, lam("#C9A227"), 10); pan.position.set(px, 1.18, 0); g.add(pan);
    g.add(strut(new THREE.Vector3(px - 0.08, 1.3, 0), new THREE.Vector3(px, 1.2, 0), 0.006, lam("#2A2018")));
    g.add(strut(new THREE.Vector3(px + 0.08, 1.3, 0), new THREE.Vector3(px, 1.2, 0), 0.006, lam("#2A2018")));
  }
  // Coin stacks on the table.
  const gold = lam("#E8C040");
  for (let s = 0; s < 2; s++) {
    for (let i = 0; i < 4; i++) {
      const c = cyl(0.07, 0.07, 0.03, gold, 10);
      c.position.set(0.15 + s * 0.3, 0.84 + i * 0.032, 0.1); g.add(c);
    }
  }
  // Spice sacks beside the table (on the ground, clear of the pedagang).
  // Round 1e: the old sacks (#C8B088, tiny tie) read as plain white/cream
  // blobs. Darker burlap + a bigger, darker tie + a cinch band so they
  // read as tied sacks, not blobs.
  for (const [sx, sz] of [[-0.9, 0.5], [0.95, 0.45]] as const) {
    const sack = sph(0.22, lam("#A8886A"), 10, 8);
    sack.scale.set(1, 0.75, 1); sack.position.set(sx, 0.16, sz); g.add(sack);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.02, 8, 16), lam("#6B4A2A"));
    band.position.set(sx, 0.24, sz); band.rotation.x = Math.PI / 2; g.add(band);
    const tie = cyl(0.04, 0.06, 0.14, lam("#6B4A2A"), 6);
    tie.position.set(sx, 0.38, sz); g.add(tie);
  }
  return staticAsset(g);
};

// ---------------------------------------------------------------------------
// makeCoinStacks -- S09: 2 real stacks of coins (the old 3-stack layout
// put a middle stack at x 0.05, dead centre behind the drawn coin in the
// pejabat's palm, so its coins cut through the drawn coin). Two stacks at
// +-0.45 clear the palm coin (world x ~0.22) and the body. Loose coins
// sit clear of both stacks.
// ---------------------------------------------------------------------------

export const makeCoinStacks = (): Asset => {
  const g = new THREE.Group();
  const gold = lam("#E8C040");
  const goldDark = lam("#C9A227");
  const stacks: [number, number, number][] = [[-0.45, 0, 4], [0.45, 0, 4]];
  for (const [x, z, n] of stacks) {
    for (let i = 0; i < n; i++) {
      const c = cyl(0.09, 0.09, 0.035, i % 2 ? gold : goldDark, 12);
      c.position.set(x, 0.02 + i * 0.037, z); c.rotation.y = i * 0.4; g.add(c);
    }
  }
  for (const [x, z] of [[-0.3, 0.18], [0.3, 0.2]] as const) {
    const c = cyl(0.09, 0.09, 0.03, gold, 12);
    c.position.set(x, 0.02, z); g.add(c);
  }
  return staticAsset(g);
};

// ---------------------------------------------------------------------------
// makeSack -- a real tied spice sack (S11): squashed sphere + cinch band +
// tie knot, so it reads as a sack, not a featureless cream blob. The old
// S11 sacks were bare spheres (r 0.28, #8A7A5A) with no tie, no texture,
// cut at the frame edges.
// ---------------------------------------------------------------------------
export const makeSack = (r: number): Asset => {
  const g = new THREE.Group();
  const body = sph(r, lam("#6B5A44"), 14, 10);
  body.scale.set(1, 0.8, 1); body.position.y = r * 0.8; body.castShadow = true; g.add(body);
  const band = new THREE.Mesh(new THREE.TorusGeometry(r * 0.62, 0.02, 8, 16), lam("#4A3826"));
  band.position.y = r * 1.15; band.rotation.x = Math.PI / 2; g.add(band);
  const tie = cyl(r * 0.16, r * 0.22, r * 0.5, lam("#4A3826"), 6);
  tie.position.y = r * 1.5; g.add(tie);
  return staticAsset(g);
};

// ---------------------------------------------------------------------------
// makeCapsizedBoat -- S14: overturned boat, curved ellipsoid hull (reads as
// a boat, not a box), broken mast stub lying beside it, 2 loose planks.
// ---------------------------------------------------------------------------

export const makeCapsizedBoat = (): Asset => {
  const g = new THREE.Group();
  const hull = sph(1, lam("#6B4A2A", { map: planksHD() }), 18, 12);
  hull.scale.set(0.65, 0.22, 0.28); hull.position.y = 0.2; g.add(hull);
  // Rim strip along the top edge (the gunwale, now facing up).
  const rim = box(1.2, 0.04, 0.06, lam("#3A2818"));
  rim.position.y = 0.38; g.add(rim);
  // Broken mast stub lying beside the hull.
  const stub = cyl(0.03, 0.04, 0.9, lam("#4A3220"), 8);
  stub.rotation.z = Math.PI / 2 - 0.15; stub.position.set(0.1, 0.06, 0.55); g.add(stub);
  // Two loose planks.
  for (const [x, z, a] of [[-0.3, -0.5, 0.3], [0.5, -0.45, -0.2]] as const) {
    const p = box(0.5, 0.03, 0.12, lam("#7A5A38", { map: planksHD() }));
    p.position.set(x, 0.03, z); p.rotation.y = a; g.add(p);
  }
  return staticAsset(g);
};

// ---------------------------------------------------------------------------
// makeFishingBoat -- Blambangan fix 1b (S24, Continuity Bible: "perahu
// nelayan kecil HANYA di S24", fluyt locked to S14/S15/S21). A small
// Javanese jukung: one curved wooden hull, ONE mast, ONE small triangular
// lateen sail, a bamboo outrigger on one side, NO flag, NO VOC mark, NO
// second mast. Reads as a local fishing boat at a distance, never a fluyt.
// ---------------------------------------------------------------------------

export const makeFishingBoat = (): { g: THREE.Group; sails: THREE.Mesh[] } => {
  const g = new THREE.Group();
  const sails: THREE.Mesh[] = [];
  const wood = lam("#6B4A2A", { map: planksHD() });
  const woodDark = lam("#3A2818");
  // Hull: curved ellipsoid, long low, bow +X, sits low in the water.
  const hull = sph(1, wood, 18, 12);
  hull.scale.set(0.55, 0.2, 0.2); hull.position.y = 0.1; g.add(hull);
  // Deck plank + gunwale rim.
  const deck = box(0.9, 0.04, 0.3, lam("#7A5A38", { map: planksHD() }));
  deck.position.y = 0.26; g.add(deck);
  const rim = box(1.0, 0.04, 0.05, woodDark);
  rim.position.set(0, 0.3, 0.17); g.add(rim);
  const rim2 = box(1.0, 0.04, 0.05, woodDark);
  rim2.position.set(0, 0.3, -0.17); g.add(rim2);
  // One mast only, slightly raked forward, with a small triangular sail.
  const mast = cyl(0.025, 0.035, 1.15, woodDark, 8);
  mast.position.set(-0.05, 0.85, 0); mast.rotation.z = 0.12; g.add(mast);
  const sailShape = new THREE.Shape();
  sailShape.moveTo(0, 0); sailShape.lineTo(0.62, 0.35); sailShape.lineTo(0, 1.05); sailShape.closePath();
  const sail = new THREE.Mesh(
    new THREE.ShapeGeometry(sailShape),
    new THREE.MeshLambertMaterial({ color: "#E8DCC0", side: THREE.DoubleSide }),
  );
  sail.position.set(-0.02, 0.35, 0); g.add(sail); sails.push(sail);
  // Bamboo outrigger on the port side: one thin float + two cross poles.
  const float = cyl(0.04, 0.04, 0.9, lam("#8A7A4A"), 8);
  float.rotation.z = Math.PI / 2; float.position.set(0, 0.02, 0.55); g.add(float);
  for (const x of [-0.3, 0.3]) {
    const pole = cyl(0.02, 0.02, 0.5, lam("#7A6A3A"), 6);
    pole.rotation.x = Math.PI / 2; pole.position.set(x, 0.12, 0.32); g.add(pole);
  }
  // A coiled rope + a small fish basket in the stern.
  const rope = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 8, 12), lam("#C8B898"));
  rope.rotation.x = Math.PI / 2; rope.position.set(-0.35, 0.3, 0); g.add(rope);
  const basket = cyl(0.09, 0.07, 0.12, lam("#8A6A3A"), 8);
  basket.position.set(0.3, 0.34, 0); g.add(basket);
  return { g, sails };
};

// ---------------------------------------------------------------------------
// Round 1f (FASE 2): S15/S19 in-scene staging. The flat card/panel
// floating over an empty sea was the approach itself failing (+1 in 1e
// from clouds/waves). Now the panel/card is mounted on a wooden EASEL
// standing on a wooden DOCK over the sea, with real physical props at its
// base (S15: a real chest with a big 3D padlock + tied sacks; S19: a real
// 3D balance scale + a real 3D cannon). The dock deck fills the empty sea
// at the bottom of the frame with wood; the easel + props give the card
// a place in a real 3D scene instead of floating in the sky.
// ---------------------------------------------------------------------------

/** Wooden dock platform over the sea: plank deck (top y 0) + 4 posts
 *  down into the water + a front beam, so the lower frame reads as wood,
 *  not empty sea. */
export const makeDockStage = (w: number, d: number): Asset => {
  const g = new THREE.Group();
  const wood = lam("#5A3A1A", { map: planksHD() });
  const deck = box(w, 0.16, d, wood); deck.position.y = -0.08; g.add(deck);
  const beam = box(w, 0.2, 0.08, lam("#3A2A1A")); beam.position.set(0, -0.06, d / 2 - 0.04); g.add(beam);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
    const post = cyl(0.07, 0.08, 0.7, lam("#4A3220"), 8);
    post.position.set(sx * (w / 2 - 0.15), -0.35, sz * (d / 2 - 0.15)); g.add(post);
  }
  return staticAsset(g);
};

/** Wooden easel holding a panel/card of size (w x h) centred at y 1.1:
 *  two front legs angling back, a ledge under the panel's bottom edge,
 *  and a back strut the panel leans on (panel rotation.x -0.08). */
export const makeEasel = (w: number, h: number): Asset => {
  const g = new THREE.Group();
  const wood = lam("#4A3220");
  const bottomY = 1.1 - h / 2;
  const legX = w / 2 - 0.15;
  for (const sx of [-1, 1] as const) {
    g.add(strut(new THREE.Vector3(sx * legX, 0, 0.3), new THREE.Vector3(sx * legX, bottomY + 0.05, 0.06), 0.035, wood));
  }
  const ledge = box(w - 0.1, 0.06, 0.09, lam("#6B4A2A", { map: planksHD() }));
  ledge.position.set(0, bottomY - 0.01, 0.1); g.add(ledge);
  g.add(strut(new THREE.Vector3(0, 0, -0.35), new THREE.Vector3(0, 1.0, -0.14), 0.03, wood));
  const cross = box(w - 0.3, 0.05, 0.04, wood);
  cross.position.set(0, bottomY * 0.55, 0.18); g.add(cross);
  return staticAsset(g);
};

/** Freestanding balance scale (S19): post + beam + 2 hanging pans on a
 *  round base. Short (top y 0.42) so it stands BELOW the question card's
 *  bottom edge (y 0.475) and never covers the card text. */
export const makeScale3D = (): Asset => {
  const g = new THREE.Group();
  const gold = lam("#C9A227");
  const base = cyl(0.16, 0.2, 0.05, lam("#3A2A1A"), 12); base.position.y = 0.025; g.add(base);
  const post = cyl(0.02, 0.03, 0.38, gold, 8); post.position.y = 0.24; g.add(post);
  const beam = box(0.5, 0.025, 0.025, gold); beam.position.y = 0.42; g.add(beam);
  for (const px of [-0.22, 0.22]) {
    const pan = cyl(0.11, 0.05, 0.04, gold, 10); pan.position.set(px, 0.3, 0); g.add(pan);
    g.add(strut(new THREE.Vector3(px - 0.08, 0.42, 0), new THREE.Vector3(px, 0.32, 0), 0.006, lam("#2A2018")));
    g.add(strut(new THREE.Vector3(px + 0.08, 0.42, 0), new THREE.Vector3(px, 0.32, 0), 0.006, lam("#2A2018")));
  }
  return staticAsset(g);
};

/** Small cannon in profile (S19): barrel along X + wooden carriage +
 *  2 spoked wheels. Short (top y 0.4) so it stands BELOW the question
 *  card's bottom edge, like the scale. */
export const makeCannon3D = (): Asset => {
  const g = new THREE.Group();
  const barrel = cyl(0.09, 0.11, 0.7, lam("#3A3A40"), 12);
  barrel.rotation.z = Math.PI / 2; barrel.position.set(0, 0.32, 0); g.add(barrel);
  const muzzle = cyl(0.12, 0.12, 0.08, lam("#2A2A2E"), 12);
  muzzle.rotation.z = Math.PI / 2; muzzle.position.set(0.38, 0.32, 0); g.add(muzzle);
  const carriage = box(0.4, 0.14, 0.22, lam("#4A3220")); carriage.position.set(-0.05, 0.14, 0); g.add(carriage);
  for (const wz of [-0.13, 0.13]) {
    const wheel = cyl(0.13, 0.13, 0.05, lam("#3A2A1A"), 12);
    wheel.rotation.x = Math.PI / 2; wheel.position.set(-0.05, 0.13, wz); g.add(wheel);
    const hub = cyl(0.03, 0.03, 0.07, lam("#C9A227"), 8);
    hub.rotation.x = Math.PI / 2; hub.position.set(-0.05, 0.13, wz); g.add(hub);
  }
  return staticAsset(g);
};

/** Small wooden chest with a big brass padlock on its front (S15): the
 *  physical echo of the MONOPOLI padlock panel. The padlock (brass body
 *  0.22 + shackle) is the biggest single prop on the dock, so the
 *  monopoly beat reads in 3D, not only on the flat panel. */
export const makeChest3D = (w: number, h: number): Asset => {
  const g = new THREE.Group();
  const body = box(w, h, w * 0.6, lam("#5A3A1A", { map: planksHD() }));
  body.position.y = h / 2; g.add(body);
  const lid = box(w, h * 0.25, w * 0.6, lam("#6B4A2A", { map: planksHD() }));
  lid.position.set(0, h + h * 0.12, -w * 0.03); g.add(lid);
  const lock = box(0.2, 0.24, 0.07, lam("#C9A227"));
  lock.position.set(0, h * 0.55, w * 0.32); g.add(lock);
  const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 8, 12, Math.PI), lam("#8A8A8A"));
  shackle.position.set(0, h * 0.55 + 0.13, w * 0.32); g.add(shackle);
  const keyhole = cyl(0.03, 0.03, 0.02, lam("#6B4A1A"), 8);
  keyhole.rotation.x = Math.PI / 2; keyhole.position.set(0, h * 0.55, w * 0.32 + 0.04); g.add(keyhole);
  return staticAsset(g);
};
