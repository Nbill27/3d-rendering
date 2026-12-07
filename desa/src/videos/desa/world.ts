// Voxel world W0: one shared night village, block units, y-up, ground top
// y=0, plaza centre = origin (0,0,0), north = -z, east = +x.
//
// W0 CHANGES vs the original brief (forced by the storyboard cameras):
// - house-south shifted south to centre (2,0,11), footprint z 9..13, so its
//   north face (z=9) stays clear of the S06 tracking line at z=8.
// - bara-house is 6 wide x 6 deep x 5 tall (footprint x 7..12, z 0..5), one
//   block deeper than the brief, so its south wall sits at z=5 and the S03
//   camera (11.5,2.5,4.5) and S13 camera (11,2,4) sit in open room air.
//   Door and dirt path move with it: door on the south face z=5, path at
//   z=6, x 6..10. All other anchors match the brief exactly.
//
// Blocks are built from a compact data spec (per-block-type box lists) and
// merged into one InstancedMesh per material set, not one mesh per block.
// A block at integer (x,y,z) occupies the unit cube [x,x+1]x[y,y+1]x[z,z+1].
import * as THREE from "three";
import type { TextureMap, TextureName } from "./textures";

// ------------------------------------------------------------------ spec
type BlockType =
  | "grass" | "dirt" | "dirt_path" | "cobble" | "planks" | "planks_red"
  | "planks_purple" | "log" | "glass" | "glass_lit" | "hay" | "leaves"
  | "stone" | "bricks" | "lamp_block" | "brass" | "darkmetal" | "door";

type FaceDef = {
  faces: [TextureName, TextureName, TextureName, TextureName, TextureName, TextureName];
  tint?: number;
  emissive?: number;
  emissiveIntensity?: number;
  // When true, the face texture is also used as the emissive map, so the
  // glow follows the texture (dark frame/grille emits less). Without it a
  // uniform emissive washes the whole face to a blank cream slab.
  emissiveMap?: boolean;
  transparent?: boolean;
  color?: number;
  metalness?: number;
  roughness?: number;
};

const FACE_DEFS: Record<BlockType, FaceDef> = {
  // Night grade (QA batch 1): the grass texture is daylight-bright
  // green, so under the night lights it read as noon at the bottom of
  // every exterior still while the sky was night. A dark desaturated
  // blue-grey tint pulls the grass (top, sides, fringe) down to a
  // moonlit lawn without touching the dirt/plaza textures.
  grass: { faces: ["grass_side", "grass_side", "grass_top", "dirt", "grass_side", "grass_side"], tint: 0x5a6a80 },
  dirt: { faces: ["dirt", "dirt", "dirt", "dirt", "dirt", "dirt"] },
  dirt_path: { faces: ["dirt_path", "dirt_path", "dirt_path", "dirt_path", "dirt_path", "dirt_path"] },
  cobble: { faces: ["cobblestone", "cobblestone", "cobblestone", "cobblestone", "cobblestone", "cobblestone"] },
  planks: { faces: ["oak_planks", "oak_planks", "oak_planks", "oak_planks", "oak_planks", "oak_planks"] },
  planks_red: { faces: ["oak_planks", "oak_planks", "oak_planks", "oak_planks", "oak_planks", "oak_planks"], tint: 0xd77a5e },
  planks_purple: { faces: ["oak_planks", "oak_planks", "oak_planks", "oak_planks", "oak_planks", "oak_planks"], tint: 0x9a7fc9 },
  log: { faces: ["oak_log_side", "oak_log_side", "oak_log_top", "oak_log_top", "oak_log_side", "oak_log_side"] },
  glass: { faces: ["glass", "glass", "glass", "glass", "glass", "glass"], transparent: true },
  glass_lit: { faces: ["glass", "glass", "glass", "glass", "glass", "glass"], transparent: true, emissive: 0xffa63d, emissiveIntensity: 1.4 },
  hay: { faces: ["hay_bale_side", "hay_bale_side", "hay_bale_top", "hay_bale_top", "hay_bale_side", "hay_bale_side"] },
  leaves: { faces: ["leaves", "leaves", "leaves", "leaves", "leaves", "leaves"] },
  stone: { faces: ["stone", "stone", "stone", "stone", "stone", "stone"] },
  bricks: { faces: ["stone_bricks", "stone_bricks", "stone_bricks", "stone_bricks", "stone_bricks", "stone_bricks"] },
  lamp_block: { faces: ["lamp", "lamp", "lamp", "lamp", "lamp", "lamp"], emissive: 0xffc860, emissiveIntensity: 1.8, emissiveMap: true },
  brass: { faces: ["stone", "stone", "stone", "stone", "stone", "stone"], color: 0xc9973f, metalness: 0.6, roughness: 0.35 },
  darkmetal: { faces: ["stone", "stone", "stone", "stone", "stone", "stone"], color: 0x3a3a42, metalness: 0.7, roughness: 0.5 },
  door: { faces: ["oak_planks", "oak_planks", "oak_planks", "oak_planks", "oak_planks", "oak_planks"], tint: 0x6b4a2a },
};

// Seeded RNG so the world is identical on every render.
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

class Spec {
  map = new Map<string, BlockType>();
  set(x: number, y: number, z: number, t: BlockType) {
    this.map.set(`${x},${y},${z}`, t);
  }
  del(x: number, y: number, z: number) {
    this.map.delete(`${x},${y},${z}`);
  }
  fill(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, t: BlockType) {
    for (let y = y0; y <= y1; y++)
      for (let z = z0; z <= z1; z++)
        for (let x = x0; x <= x1; x++) this.set(x, y, z, t);
  }
  // Hollow perimeter ring (walls only, no floor/ceiling/interior fill).
  ring(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, t: BlockType) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        this.set(x, y, z0, t);
        this.set(x, y, z1, t);
      }
      for (let z = z0 + 1; z <= z1 - 1; z++) {
        this.set(x0, y, z, t);
        this.set(x1, y, z, t);
      }
    }
  }
}

// ------------------------------------------------------------------ houses
function buildHouse(
  spec: Spec,
  x0: number, z0: number, w: number, d: number,
  roof: BlockType,
  door: { side: "north" | "south" | "east" | "west"; at: number },
  windows: { side: "north" | "south" | "east" | "west"; at: number; y: number; lit: boolean }[],
  wallTop = 3,
) {
  const x1 = x0 + w - 1;
  const z1 = z0 + d - 1;
  spec.ring(x0, 0, z0, x1, wallTop, z1, "planks");
  // Log corners.
  for (const [cx, cz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) {
    for (let y = 0; y <= wallTop; y++) spec.set(cx, y, cz, "log");
  }
  // Flat cap roof with 1-block overhang (walls y 0..wallTop, roof y wallTop+1).
  spec.fill(x0 - 1, wallTop + 1, z0 - 1, x1 + 1, wallTop + 1, z1 + 1, roof);
  // Door: 2-high dark planks in the wall.
  const doorPos = (x: number, z: number) => {
    spec.set(x, 0, z, "door");
    spec.set(x, 1, z, "door");
  };
  if (door.side === "south") doorPos(door.at, z1);
  if (door.side === "north") doorPos(door.at, z0);
  if (door.side === "east") doorPos(x1, door.at);
  if (door.side === "west") doorPos(x0, door.at);
  // Windows replace wall blocks with (lit) glass.
  for (const win of windows) {
    const t: BlockType = win.lit ? "glass_lit" : "glass";
    if (win.side === "west") {
      spec.set(x0, win.y, win.at, t);
      spec.set(x0, win.y + 1, win.at, t);
    }
    if (win.side === "east") {
      spec.set(x1, win.y, win.at, t);
      spec.set(x1, win.y + 1, win.at, t);
    }
    if (win.side === "north") {
      spec.set(win.at, win.y, z0, t);
      spec.set(win.at, win.y + 1, z0, t);
    }
    if (win.side === "south") {
      spec.set(win.at, win.y, z1, t);
      spec.set(win.at, win.y + 1, z1, t);
    }
  }
}

function buildWorldSpec(): Spec {
  const spec = new Spec();
  const rng = mulberry32(20261207);

  // Ground: grass 40x40, y=-1 (top face at y=0).
  spec.fill(-20, -1, -20, 19, -1, 19, "grass");
  // Southern grass strip (z 20..45): the S01/S14/S15 wide camera sits
  // at z=34, so without it the bottom corners of the wide show the void
  // (background blue) where the 40x40 slab ends. Far background, fog fades it.
  spec.fill(-20, -1, 20, 19, -1, 45, "grass");
  // Plaza: cobblestone 12x12 centred on the origin.
  spec.fill(-6, -1, -6, 5, -1, 5, "cobble");
  // Dirt path from Bara's door (10, z=5 wall) west to the plaza, z=6 row.
  spec.fill(6, -1, 6, 10, -1, 6, "dirt_path");
  // Short path from the plaza north edge to the tower door.
  spec.fill(-1, -1, -7, 0, -1, -6, "dirt_path");
  // Dirt patches in the grass (never on plaza/path/house footprints).
  const noDirt = (x: number, z: number) =>
    (x >= -6 && x <= 5 && z >= -6 && z <= 5) || (x >= 6 && x <= 10 && z === 6);
  for (let i = 0; i < 14; i++) {
    const x = Math.floor(rng() * 40) - 20;
    const z = Math.floor(rng() * 40) - 20;
    if (!noDirt(x, z)) spec.set(x, -1, z, "dirt");
  }
  // Interior floors: houses are hollow shells, so the ground block under
  // each footprint IS the floor. Bara's house gets a plank floor (seen in
  // S03/S13); the others get packed dirt. Without this the S03 interior
  // showed a grass floor inside the bedroom.
  spec.fill(7, -1, 0, 12, -1, 5, "planks");
  spec.fill(-13, -1, -2, -8, -1, 2, "dirt");
  spec.fill(-1, -1, 9, 4, -1, 13, "dirt");
  spec.fill(-11, -1, -10, -7, -1, -6, "dirt");
  spec.fill(-2, -1, -10, 1, -1, -7, "dirt");

  // Bell tower (0,0,-8): 4x4 footprint x -2..1, z -10..-7, walls y 0..9,
  // corner pillars y 10..12, cap roof y 13 (14 tall), bell at y~11.
  spec.ring(-2, 0, -10, 1, 9, -7, "bricks");
  for (const [cx, cz] of [[-2, -10], [1, -10], [-2, -7], [1, -7]]) {
    for (let y = 10; y <= 12; y++) spec.set(cx, y, cz, "bricks");
  }
  spec.fill(-3, 13, -11, 2, 13, -6, "stone");
  // Tower door (south face) + window slits.
  spec.del(-1, 0, -7);
  spec.del(-1, 1, -7);
  spec.set(-1, 0, -7, "door");
  spec.set(-1, 1, -7, "door");
  spec.set(0, 5, -10, "glass");
  spec.set(0, 7, -7, "glass");

  // Bara's house: x 7..12, z 0..5 (6 wide x 6 deep, see header note).
  // Window on the WEST face (facing plaza) at y=1-3, z=2, warm lit.
  // The buildHouse window is 2 tall (y and y+1); the third row (y=3)
  // is set just below so the opening spans y 1..4: with the sill at y=2
  // neither Bara's head (y~1.8) nor the 0.6-tall kitten could be seen
  // through it from outside. Door on the south face (z=5) at x=10.
  // No glow block inside: the lit glass emissive carries the window
  // glow (a full lamp block at (8,2,2) rendered as a giant glowing cube
  // from the S03 interior camera).
  buildHouse(spec, 7, 0, 6, 6, "planks", { side: "south", at: 10 }, [
    { side: "west", at: 2, y: 1, lit: true },
  ]);
  spec.set(7, 3, 2, "glass_lit");

  // Villager houses (planks/logs, varied roof colours, warm lit windows).
  // house-west (-10,0,0): x -13..-8, z -2..2, door east, red roof.
  buildHouse(spec, -13, -2, 6, 5, "planks_red", { side: "east", at: 0 }, [
    { side: "east", at: -1, y: 2, lit: true },
    { side: "east", at: 1, y: 2, lit: true },
    { side: "north", at: -11, y: 2, lit: true },
  ]);
  // house-south (2,0,11): x -1..4, z 9..13, door north, dark windows
  // (S11: everyone is inside, the windows are dark). Brown roof.
  // 4 TALL, not 5: from the S01/S14 camera (0,7,18) a 5-tall roof fills
  // the whole foreground; at 4 tall the sight line clears the roof and
  // the plaza reads. Windows sit at y=1-2 to fit the lower walls.
  buildHouse(spec, -1, 9, 6, 5, "planks", { side: "north", at: 2 }, [
    { side: "north", at: 0, y: 1, lit: false },
    { side: "north", at: 3, y: 1, lit: false },
  ], 2);
  // house-northwest (-9,0,-8): x -11..-7, z -10..-6, door south, purple roof.
  buildHouse(spec, -11, -10, 5, 5, "planks_purple", { side: "south", at: -9 }, [
    { side: "south", at: -10, y: 2, lit: true },
    { side: "south", at: -8, y: 2, lit: true },
  ]);

  // Haystack (5,0,6): 2x2 hay bales, ONE layer only + loose hay.
  // Batch 2 (QA): was 2 tall + one stacked bale; lowered so Bara (1.8)
  // reads over it in S06 and the kitten is not dwarfed by it in S09/S11.
  spec.fill(5, 0, 6, 6, 0, 7, "hay");

  // Lamp posts at the plaza corners: brick column y 0..1, lamp y 2, cap y 3.
  for (const [lx, lz] of [[5, -5], [-5, -5], [5, 5], [-5, 5]]) {
    spec.set(lx, 0, lz, "bricks");
    spec.set(lx, 1, lz, "bricks");
    spec.set(lx, 2, lz, "lamp_block");
    spec.set(lx, 3, lz, "stone");
  }

  // Oak trees at the village edges.
  for (const [tx, tz] of [[-16, -14], [16, 12], [-15, 14]]) {
    for (let y = 0; y <= 3; y++) spec.set(tx, y, tz, "log");
    spec.fill(tx - 1, 4, tz - 1, tx + 1, 5, tz + 1, "leaves");
    spec.set(tx, 6, tz, "leaves");
    spec.set(tx + 2, 5, tz, "leaves");
    spec.set(tx - 2, 5, tz, "leaves");
    spec.set(tx, 5, tz + 2, "leaves");
    spec.set(tx, 5, tz - 2, "leaves");
  }

  // Fence posts flanking the dirt path (south side z=7, one north at x=6).
  for (const [fx, fz] of [[6, 7], [8, 7], [10, 7], [6, 5]]) {
    spec.set(fx, 0, fz, "log");
  }

  return spec;
}

// ------------------------------------------------------------------ anchors
export type Vec3 = [number, number, number];

export const ANCHORS: Record<string, Vec3> = {
  plaza: [0, 0, 0],
  tower: [0, 0, -8],
  bell: [-0.5, 11, -8.5],
  "bara-house": [10, 0, 2],
  "bara-window": [7, 2.5, 2],
  "bara-window-outside": [6.5, 2.5, 2],
  "bara-door": [10, 0, 5],
  "house-west": [-10, 0, 0],
  "house-south": [2, 0, 11],
  "house-northwest": [-9, 0, -8],
  haystack: [6, 1, 7],
  "haystack-base": [5, 0, 6],
  "lamp-ne": [5, 3, -5],
  "lamp-nw": [-5, 3, -5],
  "lamp-se": [5, 3, 5],
  "lamp-sw": [-5, 3, 5],
};

export const LAMP_POSITIONS: Vec3[] = [
  [5.5, 3, -4.5],
  [-4.5, 3, -4.5],
  [5.5, 3, 5.5],
  [-4.5, 3, 5.5],
];

// ------------------------------------------------------------------ build
export type World = {
  group: THREE.Group;
  bellPivot: THREE.Group;
  anchors: Record<string, Vec3>;
  lampPositions: Vec3[];
};

function materialFor(def: FaceDef, tex: THREE.Texture | undefined): THREE.Material {
  if (def.color !== undefined) {
    return new THREE.MeshStandardMaterial({
      color: def.color,
      metalness: def.metalness ?? 0,
      roughness: def.roughness ?? 0.9,
    });
  }
  return new THREE.MeshStandardMaterial({
    map: tex ?? null,
    color: def.tint ?? 0xffffff,
    emissive: def.emissive ?? 0x000000,
    emissiveIntensity: def.emissiveIntensity ?? 1,
    ...(def.emissiveMap && tex ? { emissiveMap: tex } : {}),
    transparent: def.transparent ?? false,
    roughness: 0.9,
    metalness: 0,
  });
}

export function buildWorld(textures: TextureMap): World {
  const spec = buildWorldSpec();
  const group = new THREE.Group();
  group.name = "desa-world";

  // Group blocks by face-set key into one InstancedMesh per material set.
  const groups = new Map<string, { def: FaceDef; cells: [number, number, number][] }>();
  for (const [key, type] of spec.map) {
    const def = FACE_DEFS[type];
    const gkey = JSON.stringify(def);
    let g = groups.get(gkey);
    if (!g) {
      g = { def, cells: [] };
      groups.set(gkey, g);
    }
    const [x, y, z] = key.split(",").map(Number);
    g.cells.push([x, y, z]);
  }
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const dummy = new THREE.Object3D();
  for (const { def, cells } of groups.values()) {
    const mats = def.faces.map((name) => materialFor(def, textures[name]));
    const mesh = new THREE.InstancedMesh(boxGeo, mats, cells.length);
    mesh.frustumCulled = false;
    cells.forEach(([x, y, z], i) => {
      dummy.position.set(x + 0.5, y + 0.5, z + 0.5);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    group.add(mesh);
  }

  // Bell: brass bell + dark metal beam, on a pivot so it can swing (S10).
  const bellPivot = new THREE.Group();
  bellPivot.position.set(-0.5, 12.2, -8.5);
  const bellMat = materialFor(FACE_DEFS.brass, undefined);
  const bell = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 1.2), bellMat);
  bell.position.set(0, -1.2, 0);
  bellPivot.add(bell);
  const bellCap = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.5), materialFor(FACE_DEFS.darkmetal, undefined));
  bellCap.position.set(0, -0.45, 0);
  bellPivot.add(bellCap);
  const beam = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.3, 0.4), materialFor(FACE_DEFS.darkmetal, undefined));
  beam.position.set(0, 0, 0);
  bellPivot.add(beam);
  // Rope: thin dark box hanging from the bell, swings with it (PROP_bell-rope).
  const rope = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 3.4, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x8a6f42, roughness: 1 }),
  );
  rope.position.set(0, -3.4, 0);
  bellPivot.add(rope);
  group.add(bellPivot);

  // Fake long tower shadow: a dark translucent plane on the plaza, running
  // south-east from the tower (no shadow maps in this build).
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3, 18),
    new THREE.MeshBasicMaterial({ color: 0x060a18, transparent: true, opacity: 0.32, depthWrite: false }),
  );
  shadow.rotation.set(-Math.PI / 2, 0, 0);
  shadow.rotation.z = 0; // keep plane flat; yaw below via rotateY on a wrapper
  const shadowWrap = new THREE.Group();
  shadowWrap.position.set(4, 0.03, 2);
  shadowWrap.rotation.y = Math.atan2(8, 12);
  shadowWrap.add(shadow);
  group.add(shadowWrap);

  // INTERIOR_bara-house: bed against the NORTH wall (z=1), rug centre,
  // small lamp in the south-east interior corner. All clear of the S03
  // camera (11.5,2.5,4.5) and S13 camera (11,2,4).
  const interior = new THREE.Group();
  interior.name = "interior-bara-house";
  const woodDark = new THREE.MeshStandardMaterial({ color: 0x5f4429, roughness: 0.9 });
  const clothWhite = new THREE.MeshStandardMaterial({ color: 0xe8e2d4, roughness: 0.95 });
  const blanketBlue = new THREE.MeshStandardMaterial({ color: 0x2e4a6e, roughness: 0.95 });
  const rugRed = new THREE.MeshStandardMaterial({ color: 0x7a2e2e, roughness: 1 });
  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2, 0.35, 1), woodDark);
  bedFrame.position.set(9, 0.18, 1.5);
  interior.add(bedFrame);
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.15, 0.9), clothWhite);
  mattress.position.set(9, 0.42, 1.5);
  interior.add(mattress);
  const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.12, 0.8), clothWhite);
  pillow.position.set(8.3, 0.53, 1.5);
  interior.add(pillow);
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.1, 0.92), blanketBlue);
  blanket.position.set(9.4, 0.52, 1.5);
  interior.add(blanket);
  const rug = new THREE.Mesh(new THREE.BoxGeometry(2, 0.04, 1.4), rugRed);
  rug.position.set(9.5, 0.02, 2.8);
  interior.add(rug);
  const lampPost = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.7, 0.12), woodDark);
  lampPost.position.set(11, 0.35, 3);
  interior.add(lampPost);
  const lampTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.3, 0.3),
    new THREE.MeshStandardMaterial({ color: 0xffd98a, emissive: 0xffb347, emissiveIntensity: 1.6 }),
  );
  lampTop.position.set(11, 0.85, 3);
  interior.add(lampTop);
  group.add(interior);

  // Grass tufts + flowers (small code-built props, seeded positions).
  const rng = mulberry32(99);
  const tuftMat = new THREE.MeshStandardMaterial({ color: 0x2e5c20, roughness: 1 });
  const tuftGeo = new THREE.BoxGeometry(0.5, 0.5, 0.06);
  const flowerColors = [0xd84a4a, 0xf2d13d, 0xf2f2f2, 0x9a6fd0];
  const inBuilding = (x: number, z: number) =>
    (x >= -6 && x <= 5 && z >= -6 && z <= 5) ||
    (x >= 7 && x <= 12 && z >= 0 && z <= 5) ||
    (x >= -13 && x <= -8 && z >= -2 && z <= 2) ||
    (x >= -1 && x <= 4 && z >= 9 && z <= 13) ||
    (x >= -11 && x <= -7 && z >= -10 && z <= -6) ||
    (x >= -2 && x <= 1 && z >= -10 && z <= -7) ||
    (x >= 5 && x <= 6 && z >= 6 && z <= 7) ||
    (x >= 6 && x <= 10 && z === 6);
  for (let i = 0; i < 46; i++) {
    const x = Math.floor(rng() * 40) - 20 + 0.5;
    const z = Math.floor(rng() * 40) - 20 + 0.5;
    if (inBuilding(Math.floor(x), Math.floor(z))) continue;
    const tuft = new THREE.Mesh(tuftGeo, tuftMat);
    tuft.position.set(x, 0.25, z);
    tuft.rotation.y = rng() * Math.PI;
    group.add(tuft);
  }
  for (let i = 0; i < 8; i++) {
    const x = Math.floor(rng() * 36) - 18 + 0.5;
    const z = Math.floor(rng() * 36) - 18 + 0.5;
    if (inBuilding(Math.floor(x), Math.floor(z))) continue;
    const stem = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.4, 0.06), tuftMat);
    stem.position.set(x, 0.2, z);
    group.add(stem);
    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.18, 0.22),
      new THREE.MeshStandardMaterial({ color: flowerColors[i % flowerColors.length], roughness: 0.8 }),
    );
    head.position.set(x, 0.48, z);
    group.add(head);
  }
  // Loose hay around the haystack base: REMOVED in batch 2 round 3. The
  // four flat boxes read as bright gold bars at close range (S09), not as
  // scattered hay; shrinking them (round 2) only made smaller gold bars.
  // The haystack reads fine from its bales + the two top pieces alone.
  const hayMat = new THREE.MeshStandardMaterial({ color: 0xc9a83f, roughness: 1 });
  // Two loose pieces ON TOP of the lowered stack (batch 2): the stack is
  // 1 tall now, so top dressing keeps it reading as a haystack, not a
  // flat platform. Clear of the S09/S11 kitten spots (kitten is 0.6 tall).
  for (const [hx, hz, ry] of [[5.6, 6.6, 0.4], [6.4, 7.3, 1.1]] as const) {
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.35), hayMat);
    top.position.set(hx, 1.06, hz);
    top.rotation.y = ry;
    group.add(top);
  }

  // Sky: big square moon north-east + stars (fog:false, always visible).
  // Moon at (18,36,-90), 12 wide: ~9 degrees east of north from the S01
  // camera, fully inside the narrow vertical frame. (24,40,-88) put its
  // centre on the frame corner and cut it in half.
  const moon = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 12),
    new THREE.MeshBasicMaterial({ map: textures.moon, fog: false }),
  );
  moon.position.set(18, 36, -90);
  moon.lookAt(0, 8, 0);
  group.add(moon);
  const starCount = 260;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = rng() * Math.PI * 2;
    const phi = rng() * Math.PI * 0.42; // upper dome
    const r = 95 + rng() * 15;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = 12 + r * Math.cos(phi) * 0.6;
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ color: 0xffffff, size: 0.55, sizeAttenuation: false, fog: false }),
  );
  stars.frustumCulled = false;
  group.add(stars);

  return { group, bellPivot, anchors: ANCHORS, lampPositions: LAMP_POSITIONS };
}

// Small food bowl prop (S12): bowl + food, placed by DesaShort at the hay.
export function createFoodBowl(): THREE.Group {
  const g = new THREE.Group();
  const bowl = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.16, 0.42),
    new THREE.MeshStandardMaterial({ color: 0x8a4a2e, roughness: 0.7 }),
  );
  bowl.position.y = 0.08;
  g.add(bowl);
  const food = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.08, 0.3),
    new THREE.MeshStandardMaterial({ color: 0xc98a4a, roughness: 1 }),
  );
  food.position.y = 0.18;
  g.add(food);
  return g;
}
