// The Omongannya world as one three.js scene, REBUILT-OLD 2026-12-09
// (wowo 22:02 WIB: visuals = OLD cartoon-3D style, whole look;
// subtitles stay Full Ricks, see Omongannya.tsx).
// Structure follows Majapahit world.ts (the old cartoon-3D engine
// that passed QA and shipped): a World class with a gradient sky
// dome, sun disc + halo, drifting clouds, a camera-relative
// shadow-casting sun + cool fill + warm rim, twoTone Lambert
// materials (shade.ts), fog, layered treelines, real 3D sets built
// from code, and the cast staged through cast.ts (drawPerson
// billboards from people.ts, the old cast code, with cardShade +
// contact blobs). update(shotId, f, camera, scene) poses everything
// for a shot at frame f (pure function of shot + f). Camera comes
// from story.ts camAt (Majapahit grammar: smootherstep glides,
// holds creep push-in, framing changes only via hard cut). N04,
// N06, N13, N30 are built, BLOK KAMAR (2026-12-10) built N01, N02,
// N03, N05, N07, N08, N34, N35, N43, N46, N47, N48, and BLOK
// TERAS/JALAN (2026-12-10) built N09, N10, N11, N12, N15, N37, N38,
// N39, N41, N42, N49, N50, and BLOK HP/PINJOL (2026-12-10) built
// N16, N17, N18, N19, N20, N21, N29, N31, N32, N33, N40, N45, and
// BLOK WARUNG (2026-12-10) built N14, N22, N23, N24, N25, N26, N27,
// N28, N44, and BLOK AKHIR (2026-12-10) built N36 (kitchen set) and
// N51 (end card on the terrace set); all 51 shots are built, no shot
// renders the bedroom set as a placeholder anymore.
// Every shot has 3 layers: foreground (near the lens, DOF-blurred),
// midground (where the action happens), background (sky, treeline,
// wall). Shadows are on, the rim light separates characters from
// the background, dark/empty area stays under 25 percent because
// there is no flat backdrop plane at all: sky dome + ground + sets
// fill the whole frame. All from code (boxGeometry, cylinders,
// cones, canvas-painted textures from paint.ts). NO GLB props
// anywhere. No em dash.
import * as THREE from "three";
import { ctex, cloudHD, planksHD, facade, rep, roofHD, cobbleHD, grassHD, stoneHD, stone, woven } from "./paint";
import { LIGHTS, LOOK, LightPreset, Phase } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage, type Slot } from "./cast";
import { FPS, shotAt, camAt, focusAt, clamp01, type Light } from "./story";
import { phoneScreen, pinjolCallScreen, thumbTexture, fanBlades, motorBike, glintTex, clockFace, receiptSheet, warungPoster, type PhoneState } from "./textures";

type Mats = Record<string, THREE.MeshLambertMaterial>;

/** Judol light name -> engine light phase. The engine has no night
 *  phase; the warung night shots use the dusk preset (warm low sun,
 *  purple sky, lamp glow), the same look as the fix1 stills. */
export const phaseOf = (l: Light): Phase => (l === "morning" ? "dawn" : l === "day" ? "day" : "dusk");

const box = (w: number, h: number, d: number, mat: THREE.Material) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
};
const plane = (w: number, h: number, mat: THREE.Material) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.receiveShadow = true;
  return m;
};

/** Dusk treeline panorama, painted from code (Majapahit world.ts
 *  treeline pattern: layered silhouettes + warm haze, not a photo):
 *  far hazy band, mid band, near band, and a low mountain ridge,
 *  all as dark tree clusters on transparency so the sky dome shows
 *  through between them. */
const treelineTex = () =>
  ctex("treelineUjangDusk", 2048, 512, (g) => {
    g.clearRect(0, 0, 2048, 512);
    // Distant mountain ridge.
    g.fillStyle = "#5A4A6A";
    g.beginPath();
    g.moveTo(0, 512);
    for (let x = 0; x <= 2048; x += 128) g.lineTo(x, 300 + Math.sin(x * 0.004) * 60 + ((x * 37) % 50));
    g.lineTo(2048, 512);
    g.closePath();
    g.fill();
    // Three tree bands, far to near: each band is a row of canopy
    // blobs on thin trunks, darker and taller as it comes nearer.
    const bands: { y: number; h: number; col: string; step: number }[] = [
      { y: 400, h: 90, col: "rgba(122,90,72,0.75)", step: 90 },
      { y: 430, h: 120, col: "#5A4034", step: 70 },
      { y: 460, h: 150, col: "#3E2E26", step: 55 },
    ];
    bands.forEach((b, bi) => {
      for (let x = -20; x < 2068; x += b.step) {
        const w = b.step * (0.7 + ((x * 13 + bi * 29) % 10) / 25);
        const cx = x + ((x * 7 + bi * 11) % 20) - 10;
        g.fillStyle = b.col;
        g.fillRect(cx - 3, b.y, 6, 512 - b.y);
        for (let k = 0; k < 4; k++) {
          g.beginPath();
          g.arc(cx - w / 2 + (k * w) / 3, b.y - 10 - (k % 2) * 18, w / 3.2, 0, Math.PI * 2);
          g.fill();
        }
      }
    });
    // Warm haze band along the bottom so the treeline melts into the
    // ground instead of ending on a hard line.
    const hz = g.createLinearGradient(0, 420, 0, 512);
    hz.addColorStop(0, "rgba(232,168,120,0)");
    hz.addColorStop(1, "rgba(232,168,120,0.35)");
    g.fillStyle = hz;
    g.fillRect(0, 420, 2048, 92);
  });

/** Shots set at the warung kopi (SCENE_TABLE.md: the same warung
 *  in N13-N14, N22-N28, N44; N30 keeps the warung treatment from
 *  the fix1 build, which passed QA at 8.5 with no location
 *  objection). Every other shot shows the bedroom set as a
 *  placeholder until its own set is built. */
const WARUNG_SHOTS = new Set(["N13", "N14", "N22", "N23", "N24", "N25", "N26", "N27", "N28", "N30", "N44"]);
/** The 9 BLOK WARUNG shots (2026-12-10): the new warung props
 *  (money, receipt stacks, ringing phone, wall dress, dust) are
 *  gated to exactly these ids, so N13/N30 stay byte-identical. */
const WARUNG_NEW_SHOTS = new Set(["N14", "N22", "N23", "N24", "N25", "N26", "N27", "N28", "N44"]);
/** Shots set on the terrace / kampung street (BLOK TERAS/JALAN
 *  2026-12-10): the terrace set + bamboo fence + dirt street are
 *  built in this.teras; every other shot shows the bedroom set as a
 *  placeholder until its own set is built. N51 (end card, BLOK
 *  AKHIR 2026-12-10) reuses the terrace set: the wide dusk house
 *  from the street, with the end-card table + fireflies gated to
 *  N51 only. */
const TERAS_SHOTS = new Set(["N09", "N10", "N11", "N12", "N15", "N37", "N38", "N39", "N41", "N42", "N49", "N50", "N51"]);
/** Shots set in the kitchen (BLOK AKHIR 2026-12-10): N36 only.
 *  The kitchen set is built in this.dapur; every other shot shows
 *  its own set, never the kitchen. */
const DAPUR_SHOTS = new Set(["N36"]);
/** Character slots per test shot (old cast, drawPerson billboards).
 *  N04/N06 are phone-only. N13: Ujangkeju leans in to ask, Teman
 *  stands with his pay. N30: Ujangkeju proud, phone held up.
 *  Dynamic poses in 2 of the 4 test shots (ask, proud); the phone
 *  macros have no character to pose. N30 uses scale 1.05 so
 *  Ujangkeju clears 40 percent of frame height at the close-up
 *  camera distance. */
const SLOTS: Record<string, Slot[]> = {
  // BLOK KAMAR (2026-12-10): KDM shirt from N01 (FIX-KDM 2026-12-10,
  // wowo: plain N01-N07 then sudden KDM was a bug; plain shirt never
  // appears in this video, KDM from the first shot to the end).
  // Sitting shots put Ujangkeju at the mattress foot edge
  // (-1.1, 0, 0.0): a sit-mode figure's seat is at slot y + 0.15 m
  // and its feet at slot y + 0.02 m. FIX-BLOKKAMAR (2026-12-10):
  // the old slot z -0.28 put the billboard BEHIND the blanket front
  // edge (z -0.25, top y 0.26): the blanket sliced the figure at
  // the waist, the tiger's body and the legs hid behind it while
  // one foot peeked below the band. At z 0.0 the whole billboard
  // (yaw swing ~0.11 m at the drawn figure) sits in front of the
  // blanket, so the torso, tiger and legs read whole, with the
  // legs hanging over the mattress edge toward the camera, as
  // intended. Standing shots put him at (0, 0, -0.6), the same spot
  // as the warung pair.
  // Exceptions (diag round 2): N43 sits at x -0.45 (still on the
  // mattress) so the wide holds both him and the ringing floor
  // phone; N47 stands at x 0.7 (in front of the desk's left end)
  // so the wide holds both him and the big receipt stack.
  N01: [{ role: "ujangkeju", pose: "ask", x: 0, y: 0, z: -0.6, scale: 1 }],
  N02: [{ role: "ujangkeju", pose: "point", x: 0, y: 0, z: -0.6, scale: 1 }],
  N03: [{ role: "ujangkeju", pose: "lounge", x: -1.1, y: 0, z: 0, scale: 1 }],
  N04: [],
  N05: [{ role: "ujangkeju", pose: "wake", x: -1.1, y: 0, z: 0, scale: 1 }],
  N06: [],
  N07: [{ role: "ujangkeju", pose: "chest", x: 0, y: 0, z: -0.6, scale: 1 }],
  N08: [{ role: "ujangkeju", pose: "sitPhone", x: -1.1, y: 0, z: 0, scale: 1 }],
  N13: [
    // FIX-N13 round 2: pair pulled in a touch more, +/-0.65 to
    // +/-0.60. The "ask" pose spreads Ujangkeju's arms ~0.5 m each
    // way, so at +/-0.65 his raised left hand landed at 1.15 m off
    // centre (15.3 deg, exactly the half-FOV) and was clipped by
    // the frame edge. At +/-0.60 the hand sits at ~1.10 m (~14 deg),
    // inside with margin, and the friend's hanging arms stay clear.
    { role: "ujangkeju", pose: "ask", x: -0.6, y: 0, z: -0.6, scale: 1 },
    { role: "tetangga", pose: "stand", x: 0.6, y: 0, z: -0.6, scale: 0.98 },
  ],
  N30: [{ role: "ujangkeju", pose: "proud", x: -0.75, y: 0, z: -0.4, scale: 1.05 }],
  // BLOK WARUNG (2026-12-10): KDM shirt from N01 (FIX-KDM), so
  // every Ujangkeju slot here uses role "ujangkeju", never
  // "ujangkejuPlain". All 9 shots stage on the existing warung set
  // (the same warung as N13/N30). Characters stand behind the table
  // at z -0.6 (their lower bodies hide behind the solid front panel,
  // the FIX-MEJA2 lesson: never stage a character inside the table
  // depth z -0.25..0.85). N44's Ujangkeju STANDS (watchStand pose)
  // while the two friends walk away (dynamic slot x + z + phase,
  // see update()): they start behind the table and end past its
  // ends, mid-stride at the mid frame. FIX-WARUNG1: the sit
  // "watch" pose read as just a head peeking over the table (a sit
  // figure's shoulders sit below the tabletop), so N44 stages him
  // standing; the full torso and KDM shirt read above the table.
  N14: [
    { role: "ujangkeju", pose: "begPalm", x: -0.15, y: 0, z: -0.6, scale: 1 },
    { role: "teman", pose: "cashShow", x: 0.7, y: 0, z: -0.6, scale: 0.95 },
  ],
  N22: [
    { role: "ujangkeju", pose: "boast", x: 0, y: 0, z: -0.6, scale: 1 },
    { role: "teman", pose: "stand", x: -1.0, y: 0, z: -0.6, scale: 0.95 },
    { role: "teman", pose: "flatStand", x: 1.0, y: 0, z: -0.6, scale: 0.95 },
  ],
  N23: [
    { role: "ujangkeju", pose: "explain", x: -0.2, y: 0, z: -0.6, scale: 1 },
    { role: "teman", pose: "stand", x: 0.75, y: 0, z: -0.6, scale: 0.95 },
  ],
  N24: [{ role: "ujangkeju", pose: "steer", x: 0, y: 0, z: -0.6, scale: 1.05 }],
  N25: [
    { role: "ujangkeju", pose: "listBoth", x: -0.1, y: 0, z: -0.6, scale: 1 },
    { role: "teman", pose: "stand", x: 0.85, y: 0, z: -0.6, scale: 0.95 },
  ],
  N26: [{ role: "ujangkeju", pose: "pray", x: 0, y: 0, z: -0.6, scale: 1.05 }],
  N27: [
    { role: "ujangkeju", pose: "shrugStand", x: -0.25, y: 0, z: -0.6, scale: 1 },
    { role: "teman", pose: "pointSmall", x: 0.8, y: 0, z: -0.6, scale: 0.95, mirror: true },
  ],
  N28: [{ role: "ujangkeju", pose: "pocketSheep", x: -0.3, y: 0, z: -0.6, scale: 1.05 }],
  N44: [
    { role: "ujangkeju", pose: "watchStand", x: -0.6, y: 0, z: -0.6, scale: 1 },
    { role: "teman", pose: "walk", x: 0.3, y: 0, z: -0.6, scale: 1 }, // walk path starts here, see update()
    { role: "teman", pose: "walk", x: 0.9, y: 0, z: -0.6, scale: 0.95, mirror: true }, // walk path starts here, see update()
  ],
  N34: [{ role: "ujangkeju", pose: "shrugPhone", x: -1.1, y: 0, z: 0, scale: 1 }],
  N35: [{ role: "ujangkeju", pose: "dropPhone", x: -1.1, y: 0, z: 0, scale: 1 }],
  // FIX-BLOKKAMAR: N43 moves in and grows (was x -0.7, scale 1, and
  // read as a small figure at the left edge): x -0.45, scale 1.12,
  // so he holds the frame with the ringing floor phone.
  N43: [{ role: "ujangkeju", pose: "watch", x: -0.45, y: 0, z: 0, scale: 1.12 }],
  N46: [{ role: "ujangkeju", pose: "point", x: 0, y: 0, z: -0.6, scale: 1 }],
  N47: [{ role: "ujangkeju", pose: "pointTable", x: 0.7, y: 0, z: -0.4, scale: 1 }],
  N48: [{ role: "ujangkeju", pose: "pointZero", x: 0, y: 0, z: -0.6, scale: 1 }],
  // BLOK HP/PINJOL (2026-12-10): KDM shirt from N01 (FIX-KDM), so
  // every Ujangkeju slot here uses role "ujangkeju", never
  // "ujangkejuPlain". All 12 shots stage on the bedroom set (the
  // same room as BLOK KAMAR: floor mattress back-left, desk right,
  // fan + clock + window on the back wall). N18/N20/N40 are phone
  // macros with no character slot (the hero phoneCard carries the
  // shot, like N04/N06). N32 stages like N30 (character left at
  // x -0.75, hero phone right) but in the bedroom, with the win500
  // screen; FIX-HP1: the hero phone sits at x 0.55, not 0.75, and
  // the character stands on the floor at z -0.1, not on the
  // mattress foot edge, so the phone stays fully in frame. N17 sits
  // on the mattress foot edge (-1.1, 0, 0), like the other sitting
  // bedroom shots.
  N16: [{ role: "ujangkeju", pose: "blockWa", x: 0, y: 0, z: -0.6, scale: 1 }],
  N17: [{ role: "ujangkeju", pose: "register", x: -1.1, y: 0, z: 0, scale: 1 }],
  N19: [{ role: "ujangkeju", pose: "spin", x: 0, y: 0, z: -0.6, scale: 1 }],
  N21: [{ role: "ujangkeju", pose: "zeroStare", x: 0, y: 0, z: -0.6, scale: 1 }],
  N29: [{ role: "ujangkeju", pose: "losePoint", x: 0, y: 0, z: -0.6, scale: 1 }],
  N31: [{ role: "ujangkeju", pose: "raisePhone", x: 0, y: 0, z: -0.6, scale: 1 }],
  N32: [{ role: "ujangkeju", pose: "pointWin", x: -0.75, y: 0, z: -0.1, scale: 1.05 }],
  N33: [{ role: "ujangkeju", pose: "tapDeposit", x: 0, y: 0, z: -0.6, scale: 1 }],
  N45: [{ role: "ujangkeju", pose: "patternTap", x: 0, y: 0, z: -0.6, scale: 1 }],
  // BLOK TERAS/JALAN (2026-12-10): KDM shirt from N01 (FIX-KDM),
  // so every Ujangkeju slot here uses role "ujangkeju", never
  // "ujangkejuPlain". Teras world layout (see the teras build
  // below): house wall z -2.2, terrace floor z -2.2..0.7 (top y
  // 0.18), steps z 0.7..1.15, yard z 1.15..2.2 (y 0), woven bamboo
  // fence z 2.2 (top y 0.85, gate gap x -0.4..1.0), dirt street
  // z 2.2..5.2 running along x. Characters at the fence stand on
  // the yard side (z 1.6-1.9): from the street-side cameras the
  // solid woven fence crosses the frame at their waist (the
  // sightline to the waist clears the fence top, the knees hide
  // behind it), so they read waist-up leaning at the fence, never
  // clipped through it (the warung table lesson: a solid occluder
  // in front, not gaps). Standing slots on the terrace use y 0.18
  // (floor top); yard/street slots use y 0. N39 sits on the
  // terrace front edge (z 0.7, slot y 0): a sit-mode figure's seat
  // is at slot y + 0.15, so he sits on the edge with his legs
  // hanging over it toward the yard, like the bedroom mattress
  // foot pattern. The debt collector walks (dynamic slot x +
  // phase, see update()): N37 far down the street at scale 0.6,
  // N49/N50 passing far on the street at scale 0.75, DOF-blurred.
  N09: [{ role: "ujangkeju", pose: "begMoney", x: -1.6, y: 0, z: 1.6, scale: 0.9 }], // FIX-TERAS1: solid fence section, not the gate gap
  N10: [
    { role: "ujangkeju", pose: "shrugStand", x: 0, y: 0.18, z: -0.3, scale: 0.95 },
    { role: "tetangga", pose: "stand", x: 1.1, y: 0.18, z: -1.5, scale: 0.85 }, // FIX-TERAS1: inside the +-15 deg cone
  ],
  N11: [{ role: "ujangkeju", pose: "pocketsConf", x: 0, y: 0.18, z: -0.3, scale: 0.95 }],
  N12: [{ role: "ujangkeju", pose: "pointSmall", x: 0, y: 0.18, z: -0.3, scale: 1 }],
  N15: [
    { role: "ujangkeju", pose: "shrugPhoneStand", x: -0.2, y: 0, z: 1.6, scale: 0.9 }, // FIX-TERAS1
    { role: "teman", pose: "flatStand", x: -2.1, y: 0, z: 1.4, scale: 0.9 }, // FIX-TERAS1
  ],
  N37: [
    { role: "tetangga", pose: "peek", x: -1.8, y: 0, z: 1.9, scale: 0.95 }, // FIX-TERAS1
    { role: "penagih", pose: "walk", x: -4.5, y: 0, z: 2.8, scale: 0.6 }, // FIX-TERAS1: walk path starts here
  ],
  N38: [
    { role: "penagih", pose: "billHold", x: 0.8, y: 0, z: 2.2, scale: 0.9 }, // FIX-TERAS1: fence centre-left
    { role: "tetangga", pose: "offerPaper", x: 1.4, y: 0, z: 2.2, scale: 0.95 }, // FIX-TERAS1: mirrored at the fence
  ],
  N39: [
    { role: "ujangkeju", pose: "sitShrug", x: 0.2, y: 0.18, z: -0.3, scale: 0.95 }, // FIX-TERAS1: sits on the terrace floor
    { role: "ibu", pose: "broomCarry", x: 0.7, y: 0.18, z: -1.2, scale: 0.95 }, // FIX-TERAS1
  ],
  N41: [{ role: "ujangkeju", pose: "pointUp", x: 0.3, y: 0, z: 1.6, scale: 1 }], // FIX-TERAS1: in the yard, low camera up at the sky
  N42: [{ role: "ujangkeju", pose: "pointDown", x: 0.3, y: 0, z: 1.6, scale: 1 }], // FIX-TERAS1: in the yard, high camera down at the ground
  N49: [
    { role: "ujangkeju", pose: "pointComment", x: 0.3, y: 0, z: 1.6, scale: 0.95 },
    { role: "penagih", pose: "walk", x: 3.5, y: 0, z: 3.8, scale: 0.75 },
  ],
  N50: [
    { role: "ujangkeju", pose: "pointDown", x: 0.3, y: 0, z: 1.6, scale: 0.95 },
    { role: "penagih", pose: "walk", x: 1.6, y: 0, z: 3.8, scale: 0.75 }, // FIX-TERAS3: path start, matches update() (was 1.7)
  ],
  // BLOK AKHIR (2026-12-10): KDM shirt from N01 (FIX-KDM), so
  // Ujangkeju uses role "ujangkeju", never "ujangkejuPlain". N36
  // stages on the new kitchen set: Ujangkeju SITS on the kitchen
  // chair at (-0.1, 0, -0.6), the same spot as the standing
  // bedroom/warung shots, so the medium camera framing matches the
  // other mediums; a sit-mode figure's seat is at slot y + 0.15 m,
  // so at slot y 0 he sits on the chair seat (top y 0.48) with his
  // legs hanging toward the camera, like the bedroom mattress foot
  // pattern. Ibu stands at the kitchen door (1.2, 0, -1.4), in
  // front of the door panel (x 1.75) and clear of the plate rack
  // (x 1.0, y 1.75+). N51 stages nobody: the end card is the wide
  // house exterior + DOM text (Omongannya.tsx), the terrace table
  // with the HP and receipt stack is a gated prop, see update().
  N36: [
    { role: "ujangkeju", pose: "bowSit", x: -0.1, y: 0, z: -0.6, scale: 1 },
    { role: "ibu", pose: "ibuHip", x: 1.2, y: 0, z: -1.4, scale: 0.95 },
  ],
  N51: [],
};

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
  private sunCache = new Map<string, THREE.Vector3>();
  private discCache = new Map<string, THREE.Vector3>();
  private cloudMaps: Record<Phase, THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private cloudBase: { x: number; y: number; z: number; w: number; h: number; op: number }[] = [];
  private nearClouds: THREE.Mesh[] = [];
  private nearCloudBase: { x: number; y: number; z: number; w: number; v: number; op: number }[] = [];
  private bedroom: THREE.Group; private warung: THREE.Group;
  private phoneCard: THREE.Group;
  private screenMat: THREE.MeshBasicMaterial; private screenKey = "";
  private phoneThumb: THREE.Mesh;
  private fanGroup: THREE.Group; private clockSecond: THREE.Group;
  private curtains: THREE.Mesh[] = [];
  private lampGroup: THREE.Group; private lampBulb: THREE.Mesh;
  private motor: THREE.Mesh;
  private steam: THREE.Sprite[] = [];
  private dustMotes: { m: THREE.Sprite; x: number; y: number; z: number; ph: number; sp: number }[] = [];
  private bananaFronds: { g: THREE.Group; ph: number }[] = [];
  private tuftBase: { mesh: THREE.InstancedMesh; spots: [number, number, number][] }[] = [];
  private treelineDusk: THREE.Mesh;
  // BLOK KAMAR gated props (visible only in their shot, see update):
  // receiptFloor = open wallet + lost receipts on the floor (N08);
  // receiptStacks = two receipt stacks on the desk (N47);
  // ringPhones = the two ringing pinjol phones (N43);
  // bedPhone = the phone lying on the mattress by the pillow (N05);
  // walletEmpty = the open empty wallet on the floor by the
  // mattress foot (N17, N32, N33).
  private receiptFloor: THREE.Group; private receiptStacks: THREE.Group;
  private ringPhones: THREE.Group; private ringPhoneA: THREE.Group; private ringPhoneB: THREE.Group;
  private ringGlow: THREE.Sprite; private ringGlowB: THREE.Sprite;
  // BLOK WARUNG gated props (visible only in their own new shots,
  // see update): warungMoney = pay-money stacks on the table (N14,
  // N22); warungReceipts = two instalment receipt stacks on the
  // table (N26, N27, N28); warungRingPhone = the ringing pinjol
  // phone on the table (N44); warungWallDress = wall clock + dusk
  // poster on the back wall (all 9 new shots); warungDust = dust
  // motes drifting in the lamp light at the sides, never on a
  // shirt chest (all 9 new shots).
  private warungMoney: THREE.Group; private warungReceipts: THREE.Group;
  private warungRingPhone: THREE.Group; private warungRingGlow: THREE.Sprite;
  private warungWallDress: THREE.Group;
  private warungDust: { m: THREE.Sprite; x: number; y: number; z: number; ph: number; sp: number }[] = [];
  // FIX-BLOKKAMAR: the foreground bed corner near the lens
  // (mattress + pillow) is lowered for the sitting/wide bedroom
  // shots only, so it stops eating the bottom 25-35% of the frame;
  // N04/N06 keep the original height.
  private fgMattress: THREE.Mesh; private fgPillow: THREE.Mesh;
  private bedPhone: THREE.Group;
  private walletEmpty: THREE.Group;
  // BLOK TERAS/JALAN members (visible only in teras shots, see
  // update): teras = the whole terrace/street set; terasCurtains =
  // the two window curtains on the house wall (left one sways hard
  // in N38, the peek); terasFanBlades = the pedestal fan on the
  // terrace (N11/N12); terasMotor = the motor far down the street
  // (N15/N38); terasSmoke = kitchen smoke sprites from the main
  // house chimney and the far-left house chimney; terasDust =
  // afternoon dust motes over the terrace; chickenHead = the pecking chicken
  // in the yard (N09); catBody = the sleeping cat on the terrace
  // (N10/N39); terasBroom = the broom leaning on the house wall
  // (shifts slightly in N38/N39); terasClothes = the clothesline
  // cloths (N39).
  private teras: THREE.Group;
  private terasCurtains: THREE.Mesh[] = [];
  private terasFanBlades: THREE.Group;
  private terasMotor: THREE.Mesh;
  private terasSmoke: { m: THREE.Sprite; x: number; y: number; z: number; ph: number }[] = [];
  private terasDust: { m: THREE.Sprite; x: number; y: number; z: number; ph: number; sp: number }[] = [];
  private chickenHead: THREE.Group;
  private catBody: THREE.Mesh;
  private terasBroom: THREE.Group;
  private terasClothes: THREE.Mesh[] = [];
  // BLOK AKHIR members (2026-12-10): dapur = the whole kitchen set
  // (N36 only); dapurCurtains = the two drapes flanking the kitchen
  // window; dapurLamp + dapurLampBulb = the hanging kitchen lamp
  // (sways + flickers); dapurFlame = the blue stove flame sprite
  // under the pot (flickers); dapurDust = dust motes in the window
  // light at the sides, never on a shirt chest; endcardTable = the
  // small terrace table with the HP + receipt stack (N51 only);
  // endcardFireflies = yard fireflies that fade in over N51.
  private dapur: THREE.Group;
  private dapurCurtains: THREE.Mesh[] = [];
  private dapurLamp: THREE.Group; private dapurLampBulb: THREE.Mesh;
  private dapurFlame: THREE.Sprite;
  private dapurDust: { m: THREE.Sprite; x: number; y: number; z: number; ph: number; sp: number }[] = [];
  private endcardTable: THREE.Group;
  private endcardFireflies: { m: THREE.Sprite; x: number; y: number; z: number; ph: number }[] = [];
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor() {
    const R = this.root, M: Mats = {};
    const mat = (key: string, make: () => THREE.MeshLambertMaterialParameters) => (M[key] ??= twoTone(new THREE.MeshLambertMaterial(make())));
    // ---- sky + light (Majapahit pattern: gradient sky dome, sun
    // disc + halo, 16 far clouds + 6 near clouds) ----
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
    const discTex = () => ctex("sunDiscUjang", 128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    const haloTex = () => ctex("sunHaloUjang", 256, 256, (g) => {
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
    this.sunDisc.renderOrder = 1; this.sunHalo.renderOrder = 5;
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
    const nearSpecs: [number, number, number, number, number, number][] = [
      [-157, 148, -400, 51, 9.8, 0.85], [-57, 147, -400, 55, 9.5, 0.8],
      [43, 152, -400, 59, 8.8, 0.9], [143, 150, -400, 53, 8.8, 0.75],
      [243, 152, -400, 60, 11.3, 0.85], [-257, 144, -400, 62, 8.2, 0.8],
      // FIX-TERAS2: high clouds (y 235-265, elevation ~30-33 deg from
      // a level camera) so the low up-looking N41 camera sees clouds
      // above the roof edge; level/down cameras top out below ~26 deg
      // elevation, so these stay out of every other shot's frame.
      [-70, 240, -400, 70, 11, 0.8], [10, 265, -400, 75, 11.5, 0.85],
      [85, 235, -400, 65, 10.5, 0.8],
    ];
    nearSpecs.forEach(([bx, by, bz, w, v, op], i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.dawn[i % 4], color: new THREE.Color(0.9, 0.92, 0.98), transparent: true, depthWrite: false, fog: false, opacity: op }));
      m.position.set(bx, by, bz); m.scale.set(w, w * 0.35, 1);
      m.rotation.z = ((i * 17) % 7 - 3) * 0.02;
      m.layers.set(NOINK);
      this.nearClouds.push(m); this.nearCloudBase.push({ x: bx, y: by, z: bz, w, v, op }); R.add(m);
    });

    // ---- shared materials (twoTone Lambert, one lighting model) ----
    const wood = mat("wood", () => ({ map: planksHD(), color: "#8A6E4A" }));
    const woodDark = mat("woodDark", () => ({ color: "#5A4630" }));
    const floorWood = mat("floorWood", () => ({ map: planksHD(), color: "#9A7A52" }));
    const wallPlaster = mat("wallPlaster", () => ({ map: facade("bedWall", 4, 3, { wall: "#E8DCC0", shutter: "#5A4630" }), color: "#E8DCC0" }));
    // Bedroom wall only: same plaster, but the painted windows use
    // warm morning glass instead of the default sky blue, so the big
    // window behind the phone reads warm (fix-blank QA note). The
    // warung back wall keeps the shared wallPlaster (dusk) untouched.
    const bedWallPlaster = mat("bedWallPlaster", () => ({ map: facade("bedWallWarm", 4, 3, { wall: "#E8DCC0", shutter: "#5A4630", glass: ["#f8e2a8", "#e0a050"] }), color: "#E8DCC0" }));
    const dirtGround = mat("dirtGround", () => ({ map: rep(cobbleHD(), 6, 6), color: "#8A6A48" }));
    const roofMat = mat("roofMat", () => ({ map: roofHD("#8A4A30"), color: "#8A4A30" }));
    const bambooMat = mat("bamboo", () => ({ color: "#A8A06A" }));
    const sofaMat = mat("sofa", () => ({ color: "#7A3B2E" }));
    const pillowMat = mat("pillow", () => ({ color: "#E8DCC0" }));
    const darkMat = mat("dark", () => ({ color: "#1A1A22" }));

    // ================= BEDROOM (N04, N06) =================
    // 3 layers: foreground = bed corner + pillow near the lens
    // (DOF-blurred); midground = the phone, the hero prop; background
    // = wall, window with morning light, clock, fan. Two warm
    // practicals: the window sun and the bedside lamp.
    const bed = this.bedroom = new THREE.Group();
    const floor = plane(10, 8, floorWood);
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 0.5); bed.add(floor);
    const wall = box(10, 4.2, 0.3, bedWallPlaster); wall.position.set(0, 2.1, -3); bed.add(wall);
    // Window with real morning light: frame + glowing glass + a
    // translucent light shaft falling to the floor.
    const winFrame = box(1.5, 1.7, 0.12, woodDark); winFrame.position.set(-1.9, 2.3, -2.82); bed.add(winFrame);
    const winGlass = plane(1.3, 1.5, new THREE.MeshBasicMaterial({ color: "#F5E6B8" }));
    winGlass.position.set(-1.9, 2.3, -2.75); winGlass.layers.set(NOINK); bed.add(winGlass);
    const shaft = plane(1.6, 3.4, new THREE.MeshBasicMaterial({ color: "#FFE8B0", transparent: true, opacity: 0.07, depthWrite: false, blending: THREE.AdditiveBlending }));
    shaft.position.set(-1.4, 1.2, -1.4); shaft.rotation.set(0.5, 0.35, 0); shaft.layers.set(NOINK); bed.add(shaft);
    // Curtains, swaying.
    [-2.75, -1.05].forEach((x) => {
      const c = plane(0.45, 1.9, new THREE.MeshBasicMaterial({ color: "#C8B8A0", side: THREE.DoubleSide }));
      c.position.set(x, 2.3, -2.7); c.layers.set(NOINK); this.curtains.push(c); bed.add(c);
    });
    // Wall clock with a moving second hand.
    // FIX-BLOKKAMAR: the old face was a plain Lambert disc, so under
    // the dusk preset its camera-facing side fell to the cool purple
    // fill and read as a plain purple blob with one tick. The face is
    // now a painted canvas (ticks, 12/3/6/9, fixed 10:10 hands) on a
    // Basic material, so it reads as a clock in any light; the 3D
    // second hand keeps moving over it.
    const clockBody = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.04, 24), darkMat);
    clockBody.rotation.x = Math.PI / 2; clockBody.position.set(1.9, 2.7, -2.81); clockBody.castShadow = true; bed.add(clockBody);
    const clockFaceMesh = new THREE.Mesh(new THREE.CircleGeometry(0.28, 32), new THREE.MeshBasicMaterial({ map: clockFace() }));
    clockFaceMesh.position.set(1.9, 2.7, -2.78); clockFaceMesh.layers.set(NOINK); bed.add(clockFaceMesh);
    const clockHand = new THREE.Group();
    const hand = box(0.02, 0.22, 0.01, darkMat); hand.position.y = 0.1; clockHand.add(hand);
    clockHand.position.set(1.9, 2.7, -2.76); this.clockSecond = clockHand; bed.add(clockHand);
    // Wall fan, always turning.
    // FIX-BLOKKAMAR: the old blades were a 1x1 m SQUARE plane, so the
    // ink pass outlined its square boundary and the spinning square
    // read as a floating diamond frame, not a mounted fan. The blades
    // are now a CIRCLE (the ink outline is a ring), with a fixed
    // cage ring around them and a wall bracket arm, so the fan reads
    // as mounted on the wall.
    this.fanGroup = new THREE.Group();
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 12), darkMat);
    hub.rotation.x = Math.PI / 2; this.fanGroup.add(hub);
    const blades = new THREE.Mesh(new THREE.CircleGeometry(0.5, 32), new THREE.MeshBasicMaterial({ map: fanBlades(), transparent: true, side: THREE.DoubleSide }));
    blades.position.z = 0.04; this.fanGroup.add(blades);
    this.fanGroup.position.set(-2.9, 2.5, -2.7); bed.add(this.fanGroup);
    // Cage ring (fixed, does not spin) + wall bracket arm + mount plate.
    const cage = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.025, 8, 40), darkMat);
    cage.position.set(-2.9, 2.5, -2.66); bed.add(cage);
    const fanArm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.35, 8), darkMat);
    fanArm.rotation.x = Math.PI / 2; fanArm.position.set(-2.9, 2.5, -2.85); bed.add(fanArm);
    const fanPlate = box(0.16, 0.16, 0.03, darkMat); fanPlate.position.set(-2.9, 2.5, -2.98); bed.add(fanPlate);
    // Foreground bed corner (near the lens, blurred by DOF) so the
    // bottom of the frame is furnished, never an empty dark band.
    // FIX-BLOKKAMAR: stored as members so update() can lower them
    // for the sitting/wide bedroom shots (N03/N08/N34/N35/N43),
    // where the original height filled the bottom 25-35% of the
    // frame. N04/N06 keep the original height.
    const mattress = box(2.4, 0.35, 1.5, sofaMat); mattress.position.set(-1.4, 0.3, 2.1); mattress.rotation.y = 0.15; bed.add(mattress);
    this.fgMattress = mattress;
    const pillow = box(0.8, 0.18, 0.5, pillowMat); pillow.position.set(-2.1, 0.55, 2.0); pillow.rotation.y = 0.15; bed.add(pillow);
    this.fgPillow = pillow;
    // Side table with a warm bedside lamp (second practical).
    const sideTable = box(0.7, 0.7, 0.5, woodDark); sideTable.position.set(2.3, 0.35, -2.4); bed.add(sideTable);
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.06, 12), darkMat);
    lampBase.position.set(2.3, 0.73, -2.4); bed.add(lampBase);
    const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.22, 12, 1, true), new THREE.MeshBasicMaterial({ color: "#F5C86A", side: THREE.DoubleSide }));
    lampShade.position.set(2.3, 0.86, -2.4); bed.add(lampShade);
    const lampGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex(), color: new THREE.Color(1, 0.8, 0.4), transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending }));
    lampGlow.scale.setScalar(0.6); lampGlow.position.set(2.3, 0.86, -2.4); lampGlow.layers.set(NOINK); bed.add(lampGlow);
    // Dust motes drifting in the window shaft.
    for (let i = 0; i < 12; i++) {
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex(), color: new THREE.Color(1, 0.95, 0.8), transparent: true, opacity: 0.55, depthWrite: false }));
      m.scale.setScalar(0.08 + (i % 3) * 0.03); m.layers.set(NOINK);
      this.dustMotes.push({ m, x: -2.2 + (i % 4) * 0.35, y: 0.4 + (i % 5) * 0.5, z: -2.2 + (i % 3) * 0.5, ph: i * 1.7, sp: 0.05 + (i % 3) * 0.02 });
      bed.add(m);
    }
    // ================= BLOK KAMAR bedroom furniture =================
    // Floor mattress (kasur lantai, kampung style): head at the back
    // wall, foot toward the camera, top y 0.18. A sit-mode figure's
    // seat is at slot y + 0.15 m, so at slot y 0 he sits on this
    // mattress with his stretched legs over the foot edge (see SLOTS).
    // The old foreground bed corner near the lens (above) is a second
    // floor mattress in the same room; it stays the foreground layer
    // for the phone macros and is never moved.
    const floorMattressMat = mat("floorMattress", () => ({ color: "#7A3B2E" }));
    const blanketMat = mat("blanket", () => ({ color: "#5A6A4A" }));
    const towelMat = mat("towel", () => ({ color: "#E8E0D0" }));
    const floorMattress = box(1.7, 0.18, 2.2, floorMattressMat); floorMattress.position.set(-1.3, 0.09, -1.4); bed.add(floorMattress);
    const bedPillow = box(0.7, 0.15, 0.45, pillowMat); bedPillow.position.set(-1.3, 0.25, -2.25); bedPillow.rotation.y = 0.05; bed.add(bedPillow);
    // Rumpled blanket (selimut kusut): a slightly skewed slab on the
    // lower half of the mattress, plus two fold ridges.
    const blanket = box(1.5, 0.08, 1.2, blanketMat); blanket.position.set(-1.3, 0.22, -0.85); blanket.rotation.y = 0.12; bed.add(blanket);
    const fold1 = box(1.3, 0.05, 0.12, blanketMat); fold1.position.set(-1.3, 0.27, -0.5); fold1.rotation.y = 0.2; bed.add(fold1);
    const fold2 = box(1.2, 0.05, 0.1, blanketMat); fold2.position.set(-1.25, 0.27, -1.15); fold2.rotation.y = -0.15; bed.add(fold2);
    // Chair with an untouched towel (N05: handuk tidak tersentuh).
    // FIX (diag round 2): the chair stood at (2.0, 0, -1.6), between
    // the N43 camera and the side table, so its back occluded the
    // ringing phone. Moved to the left wall (-2.35, 0, -1.2): it
    // still reads in the N03 wide and the N43 wide, and the sight
    // line to the side table is clear.
    const chair = new THREE.Group();
    const chairSeat = box(0.5, 0.06, 0.5, woodDark); chairSeat.position.y = 0.45; chair.add(chairSeat);
    const chairBack = box(0.5, 0.6, 0.05, woodDark); chairBack.position.set(0, 0.78, -0.23); chair.add(chairBack);
    [[-0.21, -0.21], [0.21, -0.21], [-0.21, 0.21], [0.21, 0.21]].forEach(([x, z]) => {
      const l = box(0.05, 0.45, 0.05, woodDark); l.position.set(x, 0.22, z); chair.add(l);
    });
    const towel = box(0.46, 0.03, 0.5, towelMat); towel.position.set(0, 1.08, -0.2); towel.rotation.x = 0.12; chair.add(towel);
    chair.position.set(-2.35, 0, -1.2); chair.rotation.y = 0.5; bed.add(chair);
    // Bathroom door, closed, on the back wall right (N05).
    const doorFrame = box(1.06, 2.3, 0.1, woodDark); doorFrame.position.set(1.3, 1.15, -2.84); bed.add(doorFrame);
    const door = box(0.9, 2.2, 0.06, mat("doorWood", () => ({ color: "#6A4A2E" }))); door.position.set(1.3, 1.1, -2.8); bed.add(door);
    const doorKnob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), new THREE.MeshLambertMaterial({ color: "#C9A227" }));
    doorKnob.position.set(0.95, 1.05, -2.75); bed.add(doorKnob);
    // Mess on the floor (the room stays messy from N01 to N43, the
    // prop-state ledger): a clothes pile and a small book stack.
    const clothesMat = mat("clothes", () => ({ color: "#4A5A6A" }));
    const clothes = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), clothesMat);
    clothes.scale.set(1, 0.45, 1); clothes.position.set(-0.15, 0.12, -0.45); clothes.castShadow = true; bed.add(clothes);
    const clothes2 = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), mat("clothes2", () => ({ color: "#8A5A3A" })));
    clothes2.scale.set(1, 0.4, 1); clothes2.position.set(0.1, 0.08, -0.3); clothes2.castShadow = true; bed.add(clothes2);
    for (let i = 0; i < 3; i++) {
      const book = box(0.3, 0.05, 0.22, mat(`book${i}`, () => ({ color: ["#8A3A2E", "#3A5A8A", "#5A7A3A"][i] })));
      book.position.set(1.6 + i * 0.02, 0.03 + i * 0.05, -1.9); book.rotation.y = (i - 1) * 0.15; bed.add(book);
    }
    // Desk (N47): top + legs, right of centre. The receipt stacks on
    // it are a gated group, visible only in N47.
    const deskTop = box(1.4, 0.06, 0.7, wood); deskTop.position.set(1.7, 0.75, -1.0); bed.add(deskTop);
    [[1.05, -1.3], [2.35, -1.3], [1.05, -0.7], [2.35, -0.7]].forEach(([x, z]) => {
      const l = box(0.06, 0.75, 0.06, woodDark); l.position.set(x, 0.37, z); bed.add(l);
    });
    // Gated: open wallet + lost receipts on the floor (N08 only).
    // The wallet lies open (two thin slabs), two receipts flat beside
    // it, right at his feet in front of the mattress foot edge.
    // FIX (diag round 2): the first receipts (0.3 x 0.14, dark wallet)
    // were unreadable at 3 m. Bigger (0.35 x 0.18), wallet brown so it
    // reads against the wood floor, moved toward his feet.
    // FIX-BLOKKAMAR: the old receipts (0.35 x 0.18 blank white
    // planes) read as thin slivers, and the brown wallet read as two
    // yellow blobs under the warm light. Bigger (0.45 x 0.25), printed
    // with the receipt lines so they read as receipts, moved toward
    // the camera and clear of the lowered foreground slab; the wallet
    // is darker and bigger so it reads as a wallet, not a yellow blob.
    this.receiptFloor = new THREE.Group();
    const walletMat = mat("walletBrown", () => ({ color: "#4A2410" }));
    const walletHalf1 = box(0.24, 0.02, 0.16, walletMat); walletHalf1.position.set(-0.72, 0.03, 0.42); walletHalf1.rotation.y = 0.3; this.receiptFloor.add(walletHalf1);
    const walletHalf2 = box(0.24, 0.02, 0.16, walletMat); walletHalf2.position.set(-0.58, 0.03, 0.5); walletHalf2.rotation.y = 0.9; this.receiptFloor.add(walletHalf2);
    const lost1 = plane(0.45, 0.25, new THREE.MeshBasicMaterial({ map: receiptSheet(), side: THREE.DoubleSide }));
    lost1.rotation.x = -Math.PI / 2; lost1.rotation.z = 0.4; lost1.position.set(-0.55, 0.025, 0.75); lost1.layers.set(NOINK); this.receiptFloor.add(lost1);
    const lost2 = plane(0.45, 0.25, new THREE.MeshBasicMaterial({ map: receiptSheet(), side: THREE.DoubleSide }));
    lost2.rotation.x = -Math.PI / 2; lost2.rotation.z = -0.3; lost2.position.set(-0.28, 0.025, 0.88); lost2.layers.set(NOINK); this.receiptFloor.add(lost2);
    this.receiptFloor.visible = false; bed.add(this.receiptFloor);
    // Gated: two receipt stacks on the desk (N47 only). Small stack
    // left (few receipts), big stack right (many): the twist of the
    // video, little debt vs big debt.
    // FIX (diag round 3): the first stacks read as purple boxes: the
    // dusk sun sits behind the set, so the camera-facing sides of
    // Lambert boxes fall to the cool purple fill. Paper stacks are
    // MeshBasicMaterial (unlit white), like the loose receipt planes
    // on the floor: they read as paper in any light. The big stack
    // is taller (0.28 vs 0.06) so "banyak" is obvious against
    // "sedikit".
    // FIX-BLOKKAMAR: the old stacks were two solid white boxes, so
    // they read as white cubes, not receipts. Each stack is now
    // LAYERED thin paper slabs (alternating white / off-white, tiny
    // rotations, so the sheet edges read) with a printed top sheet
    // (receipt lines, no numbers, no brand). Small stack 3 sheets
    // (~0.05 m tall, "sedikit"), big stack 9 sheets (~0.15 m tall,
    // "banyak"): the twist of the video, little debt vs big debt,
    // is obvious at a glance.
    this.receiptStacks = new THREE.Group();
    const sheetCols = ["#FFFFFF", "#F5F0E8"];
    for (let i = 0; i < 3; i++) {
      const s = box(0.24, 0.015, 0.32, new THREE.MeshBasicMaterial({ color: sheetCols[i % 2] }));
      s.position.set(1.12 + (i % 2) * 0.01, 0.788 + i * 0.015, -1.0); s.rotation.y = 0.1 + (i - 1) * 0.05; this.receiptStacks.add(s);
    }
    for (let i = 0; i < 9; i++) {
      const s = box(0.3, 0.015, 0.38, new THREE.MeshBasicMaterial({ color: sheetCols[i % 2] }));
      s.position.set(1.92 + (i % 2) * 0.012, 0.788 + i * 0.016, -1.0); s.rotation.y = -0.08 + (i % 3 - 1) * 0.05; this.receiptStacks.add(s);
    }
    const looseTop = plane(0.28, 0.36, new THREE.MeshBasicMaterial({ map: receiptSheet(), side: THREE.DoubleSide }));
    looseTop.rotation.x = -Math.PI / 2; looseTop.rotation.z = 0.2; looseTop.position.set(1.92, 0.925, -1.0); looseTop.layers.set(NOINK); this.receiptStacks.add(looseTop);
    const looseTopSmall = plane(0.22, 0.3, new THREE.MeshBasicMaterial({ map: receiptSheet(), side: THREE.DoubleSide }));
    looseTopSmall.rotation.x = -Math.PI / 2; looseTopSmall.rotation.z = -0.15; looseTopSmall.position.set(1.12, 0.83, -1.0); looseTopSmall.layers.set(NOINK); this.receiptStacks.add(looseTopSmall);
    this.receiptStacks.visible = false; bed.add(this.receiptStacks);
    // Gated: the two ringing pinjol phones (N43 only). Phone A stands
    // on the side table, screen lit with the generic call screen;
    // phone B leans against the mattress foot in front of Ujangkeju.
    // No brand, no app name, no logo: just PINJOL + "menelepon...".
    // FIX-BLOKKAMAR: phone B used to lie FLAT on the floor, screen
    // facing straight up, so at the wide camera's grazing angle it
    // projected to a thin sliver (only the glow showed). It is now a
    // big leaning phone (scale 2.2, ~0.22 x 0.42 m) propped against
    // the mattress foot at (-0.02, 0.24, -0.10), screen tilted up
    // toward the camera, with its own pulsing glow: the "Pinjol
    // menelepon, tidak diangkat" beat reads at a glance. The
    // side-table phone is also enlarged (scale 1.4) so it is not a
    // 15 px speck.
    this.ringPhones = new THREE.Group();
    this.ringPhoneA = new THREE.Group();
    const ringBodyA = box(0.1, 0.19, 0.015, darkMat); this.ringPhoneA.add(ringBodyA);
    const ringScreenA = plane(0.09, 0.17, new THREE.MeshBasicMaterial({ map: pinjolCallScreen() }));
    ringScreenA.position.z = 0.009; ringScreenA.layers.set(NOINK); this.ringPhoneA.add(ringScreenA);
    this.ringPhoneA.position.set(2.3, 0.84, -2.4); this.ringPhoneA.rotation.set(-0.25, 0, 0.08); this.ringPhoneA.scale.setScalar(1.4);
    this.ringPhones.add(this.ringPhoneA);
    const ringGlowA = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex(), color: new THREE.Color(0.6, 0.9, 1), transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
    ringGlowA.scale.setScalar(0.7); ringGlowA.position.set(2.3, 0.88, -2.35); ringGlowA.layers.set(NOINK); this.ringPhones.add(ringGlowA);
    this.ringGlow = ringGlowA;
    this.ringPhoneB = new THREE.Group();
    const ringBodyB = box(0.1, 0.19, 0.015, darkMat); this.ringPhoneB.add(ringBodyB);
    const ringScreenB = plane(0.09, 0.17, new THREE.MeshBasicMaterial({ map: pinjolCallScreen() }));
    ringScreenB.position.z = 0.009; ringScreenB.layers.set(NOINK); this.ringPhoneB.add(ringScreenB);
    this.ringPhoneB.position.set(-0.02, 0.24, -0.1); this.ringPhoneB.rotation.set(-0.35, 0, 0.06); this.ringPhoneB.scale.setScalar(2.2); this.ringPhones.add(this.ringPhoneB);
    const ringGlowB = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex(), color: new THREE.Color(0.6, 0.9, 1), transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending }));
    ringGlowB.scale.setScalar(0.9); ringGlowB.position.set(-0.02, 0.35, 0.0); ringGlowB.layers.set(NOINK); this.ringPhones.add(ringGlowB);
    this.ringGlowB = ringGlowB;
    this.ringPhones.visible = false; bed.add(this.ringPhones);
    // Gated: the phone lying on the mattress by the pillow (N05 only).
    // Screen dark: he has not picked it up yet, he is reaching for it.
    // FIX (diag round 2): the first phone (0.09 x 0.18 at (-0.5, 0.2,
    // -0.6)) was unreadable at 2.6 m, behind his reaching hand. Moved
    // to where the wake pose reaches ((-0.55, 0.2, -0.05)), slightly
    // bigger, screen a lighter dark blue so it reads as a phone.
    this.bedPhone = new THREE.Group();
    const bedPhoneBody = box(0.11, 0.015, 0.2, darkMat); this.bedPhone.add(bedPhoneBody);
    const bedPhoneScreen = plane(0.1, 0.18, new THREE.MeshBasicMaterial({ color: "#2A3A60" }));
    bedPhoneScreen.rotation.x = -Math.PI / 2; bedPhoneScreen.position.y = 0.009; bedPhoneScreen.layers.set(NOINK); this.bedPhone.add(bedPhoneScreen);
    this.bedPhone.position.set(-0.55, 0.2, -0.05); this.bedPhone.rotation.y = 0.3;
    this.bedPhone.visible = false; bed.add(this.bedPhone);
    // Gated: the empty wallet (N17, N32, N33 only). The same dark
    // brown open wallet as N08's floor wallet, lying on the floor
    // by the mattress foot at (x -0.3, z 0.55): in N17 he points at
    // it while the pinjol is approved; in N32/N33 it sits in the
    // lower frame while he points at the win / taps deposit. Empty
    // in all three (the ledger: the wallet stays empty from N08 to
    // the end).
    this.walletEmpty = new THREE.Group();
    const walletEmptyHalf1 = box(0.24, 0.02, 0.16, walletMat);
    walletEmptyHalf1.position.set(-0.3, 0.03, 0.55); walletEmptyHalf1.rotation.y = 0.3; this.walletEmpty.add(walletEmptyHalf1);
    const walletEmptyHalf2 = box(0.24, 0.02, 0.16, walletMat);
    // FIX-HP1: the second half stands half-open (tilted -0.5 rad,
    // lifted to y 0.05) so the wallet reads as an open wallet, not
    // two flat brown tiles on the floor.
    walletEmptyHalf2.position.set(-0.16, 0.05, 0.63); walletEmptyHalf2.rotation.set(-0.5, 0.9, 0); this.walletEmpty.add(walletEmptyHalf2);
    this.walletEmpty.visible = false; bed.add(this.walletEmpty);
    R.add(bed);

    // ================= DAPUR (BLOK AKHIR, N36) =================
    // 3 layers: foreground = kitchen counter edge near the lens
    // (DOF-blurred, pot on top); midground = Ujangkeju sitting on
    // the chair + ibu at the door; background = back wall with a
    // real window + curtains, wall clock, plate rack, door, back
    // counter with stove + pot + plates. Warmer and darker than the
    // bedroom (ENVIRONMENT_BIBLE.md: dapur lebih coklat dan gelap
    // dari ruang tamu): plain warm-brown plaster + a darker
    // wainscot band, no painted facade windows (a facade texture
    // would put a stretched painted window behind the characters
    // and collide with the real window, clock and rack). Layout
    // (all metres, wall z -3, camera ~z 3.3-3.6): window x -0.95,
    // stove + pot x -0.7 on the back counter, clock x 0.55, plate
    // rack x 1.0, door x 1.75, small table x -1.0 at the left edge,
    // hanging lamp centre (0, 3.3, -0.6). Ujangkeju sits on the
    // chair at (-0.1, 0, -0.6), ibu stands at the door at
    // (1.2, 0, -1.4), see SLOTS.
    const dp = this.dapur = new THREE.Group();
    const dapurWallMat = mat("dapurWall", () => ({ color: "#C9A878" }));
    const dapurWainscotMat = mat("dapurWainscot", () => ({ color: "#A8825A" }));
    const counterMat = mat("dapurCounter", () => ({ map: planksHD(), color: "#8A6E4A" }));
    const steelMat = mat("dapurSteel", () => ({ color: "#8A8A92" }));
    const plateMat = mat("dapurPlate", () => ({ color: "#F5F0E8" }));
    const doorMat = mat("dapurDoor", () => ({ color: "#7A4A2C" }));
    const dapurFloor = plane(10, 8, floorWood);
    dapurFloor.rotation.x = -Math.PI / 2; dapurFloor.position.set(0, 0, 0.5); dp.add(dapurFloor);
    const dapurWall = box(10, 4.2, 0.3, dapurWallMat); dapurWall.position.set(0, 2.1, -3); dp.add(dapurWall);
    const wainscot = box(10, 1.0, 0.05, dapurWainscotMat); wainscot.position.set(0, 0.5, -2.84); dp.add(wainscot);
    // Real window with warm daylight glass + sill + swaying drapes
    // flanking it (the terrace pattern: narrow side drapes beside
    // the window, never boards over it).
    const dpWinFrame = box(1.5, 1.7, 0.12, woodDark); dpWinFrame.position.set(-0.95, 2.3, -2.82); dp.add(dpWinFrame);
    const dpWinGlass = plane(1.3, 1.5, new THREE.MeshBasicMaterial({ color: "#EFD9A0" }));
    dpWinGlass.position.set(-0.95, 2.3, -2.75); dpWinGlass.layers.set(NOINK); dp.add(dpWinGlass);
    // Muntin bars across the glass (FIX-AKHIR1: the bare glass
    // blew out to a plain white board). The bars break the pane
    // into four warm panes so it reads as a window, not a board.
    const dpMuntV = box(0.04, 1.5, 0.02, woodDark); dpMuntV.position.set(-0.95, 2.3, -2.74); dp.add(dpMuntV);
    const dpMuntH = box(1.3, 0.04, 0.02, woodDark); dpMuntH.position.set(-0.95, 2.3, -2.74); dp.add(dpMuntH);
    const dpWinSill = box(1.6, 0.08, 0.15, woodDark); dpWinSill.position.set(-0.95, 1.42, -2.8); dp.add(dpWinSill);
    [-1.8, -0.35].forEach((x) => {
      const c = plane(0.45, 1.9, new THREE.MeshBasicMaterial({ color: "#C8B8A0", side: THREE.DoubleSide }));
      c.position.set(x, 2.3, -2.7); c.layers.set(NOINK); this.dapurCurtains.push(c); dp.add(c);
    });
    // Kitchen door (ibu stands in front of it, left of the panel).
    const dpDoorFrame = box(1.2, 2.3, 0.1, woodDark); dpDoorFrame.position.set(1.75, 1.15, -2.82); dp.add(dpDoorFrame);
    const dpDoorPanel = box(1.0, 2.1, 0.06, doorMat); dpDoorPanel.position.set(1.75, 1.05, -2.8); dp.add(dpDoorPanel);
    const dpDoorKnob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), new THREE.MeshBasicMaterial({ color: "#E8C45A" }));
    dpDoorKnob.position.set(1.35, 1.05, -2.76); dpDoorKnob.layers.set(NOINK); dp.add(dpDoorKnob);
    // Wall clock (the bedroom clock pattern: dark body + painted
    // face, fixed 10:10 hands), so the wall above the stove is
    // never bare.
    const dpClockBody = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.04, 24), darkMat);
    dpClockBody.rotation.x = Math.PI / 2; dpClockBody.position.set(0.55, 2.65, -2.81); dpClockBody.castShadow = true; dp.add(dpClockBody);
    const dpClockFace = new THREE.Mesh(new THREE.CircleGeometry(0.28, 32), new THREE.MeshBasicMaterial({ map: clockFace() }));
    dpClockFace.position.set(0.55, 2.65, -2.78); dpClockFace.layers.set(NOINK); dp.add(dpClockFace);
    // Plate rack on the wall (shelf + 4 standing plates + 2 cups),
    // above the ibu's head (head top ~1.75 m, rack shelf y 1.75).
    // FIX-AKHIR1: the first plates (r 0.14, spacing 0.18) overlapped
    // into one white cloud; r 0.11 at spacing 0.24 separates them,
    // and the shelf widens to 1.0 m so the outer plates sit on it.
    const dpRackShelf = box(1.0, 0.05, 0.25, woodDark); dpRackShelf.position.set(1.0, 1.75, -2.8); dp.add(dpRackShelf);
    [0.66, 0.9, 1.14, 1.38].forEach((x) => {
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 16), plateMat);
      plate.rotation.x = 1.35; plate.position.set(x, 1.86, -2.78); plate.castShadow = true; dp.add(plate);
    });
    [0.8, 1.2].forEach((x) => {
      const cupM = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.09, 10), plateMat);
      cupM.position.set(x, 1.82, -2.78); dp.add(cupM);
    });
    // Back counter (meja kompor) along the wall with the stove:
    // two burners, pot on the left burner with a blue flame under
    // it and rising steam, pan on the right burner, a stack of
    // clean plates at the right end.
    const dpCounter = box(1.8, 0.85, 0.6, counterMat); dpCounter.position.set(-0.4, 0.425, -2.55); dp.add(dpCounter);
    const dpCounterTop = box(1.9, 0.06, 0.7, woodDark); dpCounterTop.position.set(-0.4, 0.88, -2.55); dp.add(dpCounterTop);
    [-0.7, -0.15].forEach((x) => {
      const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 14), darkMat);
      burner.position.set(x, 0.93, -2.55); dp.add(burner);
    });
    const dpPot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.22, 16), steelMat);
    dpPot.position.set(-0.7, 1.06, -2.55); dpPot.castShadow = true; dp.add(dpPot);
    const dpPotLid = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 16), steelMat);
    dpPotLid.position.set(-0.7, 1.18, -2.55); dp.add(dpPotLid);
    const dpPan = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.05, 16), darkMat);
    dpPan.position.set(-0.15, 0.97, -2.55); dp.add(dpPan);
    const dpPanHandle = box(0.25, 0.03, 0.04, darkMat); dpPanHandle.position.set(0.05, 0.97, -2.55); dp.add(dpPanHandle);
    const dpFlame = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex(), color: new THREE.Color(0.4, 0.6, 0.9), transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
    dpFlame.scale.setScalar(0.3); dpFlame.position.set(-0.7, 0.98, -2.5); dpFlame.layers.set(NOINK);
    this.dapurFlame = dpFlame; dp.add(dpFlame);
    // Pot steam: the shared steam list, so the same rising loop
    // animates it; base y 1.25 sits just above the pot lid (1.19).
    for (let i = 0; i < 2; i++) {
      const st = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex(), color: new THREE.Color(0.9, 0.9, 0.95), transparent: true, opacity: 0.35, depthWrite: false }));
      st.scale.setScalar(0.3); st.position.set(-0.7 + (i - 0.5) * 0.08, 1.25, -2.5); st.layers.set(NOINK); this.steam.push(st); dp.add(st);
    }
    [0.92, 0.95, 0.98].forEach((y) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.025, 16), plateMat);
      p.position.set(0.25, y, -2.55); dp.add(p);
    });
    // Small kitchen table at the left edge with a plate stack on
    // top (its right edge reads in frame; the centre sits just
    // past the left frame edge at the medium camera).
    const dpTableTop = box(0.9, 0.06, 0.7, wood); dpTableTop.position.set(-1.0, 0.72, -1.2); dp.add(dpTableTop);
    [[-1.4, -1.5], [-0.6, -1.5], [-1.4, -0.9], [-0.6, -0.9]].forEach(([x, z]) => {
      const leg = box(0.07, 0.72, 0.07, woodDark); leg.position.set(x, 0.36, z); dp.add(leg);
    });
    [0.76, 0.79].forEach((y) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.025, 16), plateMat);
      p.position.set(-1.0, y, -1.2); dp.add(p);
    });
    // Wooden chair Ujangkeju sits on (seat top y 0.48, back top
    // y 1.08 peeking at his sides; the billboard at z -0.6 hides
    // the chair centre, the back edges read at his shoulders).
    const dpChairSeat = box(0.5, 0.06, 0.5, woodDark); dpChairSeat.position.set(-0.1, 0.45, -0.85); dp.add(dpChairSeat);
    const dpChairBack = box(0.5, 0.6, 0.05, woodDark); dpChairBack.position.set(-0.1, 0.78, -1.08); dp.add(dpChairBack);
    [[-0.32, -0.62], [0.12, -0.62], [-0.32, -1.05], [0.12, -1.05]].forEach(([x, z]) => {
      const leg = box(0.06, 0.45, 0.06, woodDark); leg.position.set(x, 0.22, z); dp.add(leg);
    });
    // Woven mat under the chair, so the floor under the action is
    // furnished, not bare planks.
    const dpMat = plane(1.6, 1.2, new THREE.MeshLambertMaterial({ color: "#9A5A48" }));
    dpMat.rotation.x = -Math.PI / 2; dpMat.position.set(-0.1, 0.01, -0.2); dp.add(dpMat);
    // Hanging lamp over the pair: cable + warm bulb + glow, sways
    // and flickers like the warung lamp (its own group: the warung
    // lampGroup lives in the warung group and is hidden here).
    this.dapurLamp = new THREE.Group();
    const dpCable = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 6), darkMat);
    dpCable.position.y = -0.6; this.dapurLamp.add(dpCable);
    this.dapurLampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), new THREE.MeshBasicMaterial({ color: "#FFE8B0" }));
    this.dapurLampBulb.position.y = -1.25; this.dapurLampBulb.layers.set(NOINK); this.dapurLamp.add(this.dapurLampBulb);
    const dpLampGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex(), color: new THREE.Color(1, 0.8, 0.4), transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
    dpLampGlow.scale.setScalar(1.1); dpLampGlow.position.y = -1.25; dpLampGlow.layers.set(NOINK); this.dapurLamp.add(dpLampGlow);
    this.dapurLamp.position.set(0, 3.3, -0.6); dp.add(this.dapurLamp);
    // Foreground stool near the lens (bottom-right of frame,
    // DOF-blurred): a low wooden stool with a small pot on top.
    // FIX-AKHIR1: the first version was a 0.9 m tall counter at
    // z 2.0 with a big pot; at that distance the frame is only
    // ~0.7 m wide, so the counter filled the bottom ~35% of the
    // frame, hid Ujangkeju's legs and the subtitle sat on the pot.
    // The stool top (0.45 m + pot 0.59 m) sits just under the
    // sightline to his feet (y ~0.68 at z 1.2), so it fills only
    // the bottom ~15% and his seated legs read whole.
    const dpFgStoolSeat = box(0.45, 0.06, 0.45, woodDark); dpFgStoolSeat.position.set(0.75, 0.42, 1.2); dp.add(dpFgStoolSeat);
    [[0.56, 1.02], [0.94, 1.02], [0.56, 1.38], [0.94, 1.38]].forEach(([x, z]) => {
      const leg = box(0.05, 0.42, 0.05, woodDark); leg.position.set(x, 0.21, z); dp.add(leg);
    });
    const dpFgPot = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.14, 12), steelMat);
    dpFgPot.position.set(0.75, 0.52, 1.2); dp.add(dpFgPot);
    // Dust motes in the window light (6 glints at the sides,
    // x +/-1.3..2.0, y 1.1..2.0), never over a shirt chest.
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex(), color: new THREE.Color(1, 0.95, 0.8), transparent: true, opacity: 0.3, depthWrite: false }));
      const mx = (i % 2 === 0 ? -1 : 1) * (1.3 + (i % 3) * 0.35), my = 1.1 + (i % 3) * 0.45, mz = -2.2 + (i % 4) * 0.55;
      m.position.set(mx, my, mz); m.scale.setScalar(0.1 + (i % 3) * 0.04); m.layers.set(NOINK);
      this.dapurDust.push({ m, x: mx, y: my, z: mz, ph: i * 1.7, sp: 0.05 + (i % 3) * 0.02 });
      dp.add(m);
    }
    R.add(dp);

    // ================= WARUNG (N13, N30) =================
    // 3 layers: foreground = bamboo post near the lens + grass
    // tufts; midground = table, two characters, hanging lamp, string
    // lights; background = dusk treeline, road, passing motor,
    // banana trees. Four warm practicals: hanging lamp, 9 string
    // bulbs, warung glow, sun disc low on the horizon.
    const wr = this.warung = new THREE.Group();
    const ground = plane(30, 20, dirtGround); ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, 2); wr.add(ground);
    this.treelineDusk = plane(26, 6.5, new THREE.MeshBasicMaterial({ map: treelineTex(), transparent: true, fog: false }));
    this.treelineDusk.position.set(0, 3.25, -6.4); this.treelineDusk.layers.set(NOINK); wr.add(this.treelineDusk);
    // Road behind the warung with a passing motor (far, on the road,
    // never a toy in the middle of the frame).
    const road = plane(30, 2.4, new THREE.MeshLambertMaterial({ color: "#3A3A42" }));
    road.rotation.x = -Math.PI / 2; road.position.set(0, 0.02, -5.5); wr.add(road);
    const roadLine = plane(30, 0.12, new THREE.MeshBasicMaterial({ color: "#E8DCC0" }));
    roadLine.rotation.x = -Math.PI / 2; roadLine.position.set(0, 0.03, -5.5); wr.add(roadLine);
    this.motor = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshBasicMaterial({ map: motorBike(), transparent: true, side: THREE.DoubleSide }));
    this.motor.position.set(2.5, 0.7, -5.5); this.motor.layers.set(NOINK); wr.add(this.motor);
    // Roof on four bamboo posts, back wall, warung glow.
    const roof = box(7, 0.25, 4.5, roofMat); roof.position.set(0, 3.4, -0.5); roof.rotation.z = 0.03; wr.add(roof);
    const backWall = box(7, 2.6, 0.2, wallPlaster); backWall.position.set(0, 1.3, -2.6); wr.add(backWall);
    const glow = plane(6.5, 2.4, new THREE.MeshBasicMaterial({ color: "#F5C86A", transparent: true, opacity: 0.18, depthWrite: false, blending: THREE.AdditiveBlending }));
    glow.position.set(0, 1.4, -2.45); glow.layers.set(NOINK); wr.add(glow);
    [[-3.2, -2.4], [3.2, -2.4], [-3.2, 1.4], [3.2, 1.4]].forEach(([x, z]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 3.4, 10), bambooMat);
      post.position.set(x, 1.7, z); post.castShadow = true; wr.add(post);
    });
    // Foreground bamboo post near the lens (left edge, DOF-blurred).
    const fgPost = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 5, 10), bambooMat);
    fgPost.position.set(-3.4, 2.5, 1.6); fgPost.castShadow = true; wr.add(fgPost);
    // Table: top at waist height 0.78 so it never cuts a character's
    // chest (fix1 defect: the table crossed both bodies). Legs at
    // the corners, a low shelf, two stools.
    // FIX-MEJA2 (2026-12-10, wowo: "karakter masih menembus meja,
    // buat meja agak maju lagi"): the front panel alone was not
    // enough. The characters are billboards that yaw to face the
    // camera, standing at z -0.6 (N13) and z -0.4 (N30), in the
    // MIDDLE of the old table depth (z -1.15 to -0.05), so the
    // tabletop surface ran behind their bodies and they read as
    // standing IN the table, not behind it. The whole table moves
    // forward by TABLE_DZ so its back edge (-1.15 + 0.9 = -0.25)
    // clears the front-most drawn point of both billboards
    // (N13 ask pose, hand at ~0.5 m, yaw ~8 deg: z ~-0.53;
    // N30 proud pose, yaw ~15 deg: z ~-0.32). Characters, cameras
    // and the front panel are NOT moved; only the table and
    // everything sitting on it (legs, shelf, panel, stools,
    // glasses, steam, slip, wallet, hanging lamp).
    const TABLE_DZ = 0.9;
    const tableTop = box(2.2, 0.08, 1.1, wood); tableTop.position.set(0, 0.78, -0.6 + TABLE_DZ); wr.add(tableTop);
    [[-1.0, -1.05 + TABLE_DZ], [1.0, -1.05 + TABLE_DZ], [-1.0, -0.15 + TABLE_DZ], [1.0, -0.15 + TABLE_DZ]].forEach(([x, z]) => {
      const leg = box(0.1, 0.78, 0.1, woodDark); leg.position.set(x, 0.39, z); wr.add(leg);
    });
    const shelf = box(2.0, 0.05, 0.9, woodDark); shelf.position.set(0, 0.18, -0.6 + TABLE_DZ); wr.add(shelf);
    // Front panel (FIX-MEJA 2026-12-10, wowo: "tembus meja"): the
    // characters are full-body billboards standing at z -0.6, the
    // middle of the table depth, and the table had no front panel,
    // so from the warung cameras the sight line to their feet
    // crossed the table front edge at y ~0.2, well below the top,
    // and the legs showed in the open space under the top, sliced
    // by the thin shelf. A solid wood front, flush with the top
    // front edge (z -0.05), from just under the top down to the
    // floor, hides every leg below the tabletop for both N13 and
    // N30. Torsos, shirts, glasses and slip sit above y 0.78 and
    // are untouched; stools stand in front of the panel.
    const frontPanel = box(2.2, 0.72, 0.06, wood); frontPanel.position.set(0, 0.38, -0.02 + TABLE_DZ); wr.add(frontPanel);
    [-1.15, 1.15].forEach((x) => {
      const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 14), woodDark);
      stool.position.set(x, 0.45, 0.35 + TABLE_DZ); stool.castShadow = true; wr.add(stool);
      const stoolLeg = box(0.08, 0.45, 0.08, woodDark); stoolLeg.position.set(x, 0.22, 0.35 + TABLE_DZ); wr.add(stoolLeg);
    });
    // Coffee glasses ON the table (y 0.95), small enough and low
    // enough that they never cover a face (fix1 defect), with
    // rising steam. FIX-N13 round 2: glasses sit at the table ends
    // (+/-1.0), not at +/-0.55: once the pair moved in to +/-0.60,
    // a glass at +/-0.55 stood dead-centre in front of each torso
    // and hid "SILIWANGI" behind a black rectangle. At the ends
    // they read as coffee on the table and clear both shirts.
    [-1.0, 1.0].forEach((x, i) => {
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.18, 12), new THREE.MeshLambertMaterial({ color: "#3A2418" }));
      glass.position.set(x, 0.95, -0.6 + TABLE_DZ); glass.castShadow = true; wr.add(glass);
      const st = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex(), color: new THREE.Color(0.9, 0.9, 0.95), transparent: true, opacity: 0.35, depthWrite: false }));
      st.scale.setScalar(0.3); st.position.set(x, 1.25, -0.6 + TABLE_DZ); st.layers.set(NOINK); this.steam.push(st); wr.add(st);
      void i;
    });
    // Yellow pay slip laid FLAT on the table (fix1 defect: it
    // floated mid-air), wallet beside it.
    const slip = plane(0.42, 0.2, new THREE.MeshBasicMaterial({ color: "#F5D84A", side: THREE.DoubleSide }));
    slip.rotation.x = -Math.PI / 2; slip.rotation.z = 0.15; slip.position.set(0.65, 0.83, -0.6 + TABLE_DZ); slip.layers.set(NOINK); wr.add(slip);
    const wallet = box(0.22, 0.05, 0.14, darkMat); wallet.position.set(0.95, 0.85, -0.75 + TABLE_DZ); wallet.rotation.y = 0.4; wr.add(wallet);
    // BLOK WARUNG gated props (2026-12-10): all added to `wr`, all
    // hidden except in their own new shots (see update), so N13/N30
    // stay byte-identical. Table top surface is y 0.82 (top box
    // 0.08 thick centred 0.78); table props sit on it, clear of the
    // slip (0.65, 0.3), the wallet (0.95, 0.15) and the glasses
    // (+/-1.0, 0.3).
    // Pay money (N14, N22): two small stacks of thin green bills
    // on the left of the table + one loose bill flat beside them.
    this.warungMoney = new THREE.Group();
    const billCols = ["#7A9A5A", "#8AAA6A", "#6A8A4A"];
    for (let i = 0; i < 3; i++) {
      const b = box(0.16, 0.012, 0.09, new THREE.MeshBasicMaterial({ color: billCols[i % 3] }));
      b.position.set(-0.45 + (i % 2) * 0.008, 0.828 + i * 0.013, 0.15); b.rotation.y = 0.12 + (i - 1) * 0.06; this.warungMoney.add(b);
    }
    for (let i = 0; i < 2; i++) {
      const b = box(0.16, 0.012, 0.09, new THREE.MeshBasicMaterial({ color: billCols[(i + 1) % 3] }));
      b.position.set(-0.15 + (i % 2) * 0.008, 0.828 + i * 0.013, 0.45); b.rotation.y = -0.1 + i * 0.08; this.warungMoney.add(b);
    }
    const looseBill = plane(0.16, 0.09, new THREE.MeshBasicMaterial({ color: "#8AAA6A", side: THREE.DoubleSide }));
    looseBill.rotation.x = -Math.PI / 2; looseBill.rotation.z = 0.3; looseBill.position.set(-0.3, 0.826, 0.3); looseBill.layers.set(NOINK); this.warungMoney.add(looseBill);
    this.warungMoney.visible = false; wr.add(this.warungMoney);
    // Instalment receipt stacks (N26, N27, N28): the N47 pattern,
    // smaller, on the table left: a small stack (3 sheets,
    // "sedikit") and a big stack (7 sheets, "banyak") with printed
    // top sheets, so the punchline "cuma punya banyak cicilan"
    // reads at a glance in N28.
    this.warungReceipts = new THREE.Group();
    const rSheetCols = ["#FFFFFF", "#F5F0E8"];
    for (let i = 0; i < 3; i++) {
      const s = box(0.2, 0.012, 0.26, new THREE.MeshBasicMaterial({ color: rSheetCols[i % 2] }));
      s.position.set(-0.5 + (i % 2) * 0.008, 0.828 + i * 0.013, 0.25); s.rotation.y = 0.1 + (i - 1) * 0.05; this.warungReceipts.add(s);
    }
    for (let i = 0; i < 7; i++) {
      const s = box(0.26, 0.012, 0.32, new THREE.MeshBasicMaterial({ color: rSheetCols[i % 2] }));
      s.position.set(-0.05 + (i % 2) * 0.01, 0.828 + i * 0.013, 0.5); s.rotation.y = -0.08 + (i % 3 - 1) * 0.05; this.warungReceipts.add(s);
    }
    const recTopSmall = plane(0.18, 0.24, new THREE.MeshBasicMaterial({ map: receiptSheet(), side: THREE.DoubleSide }));
    recTopSmall.rotation.x = -Math.PI / 2; recTopSmall.rotation.z = -0.12; recTopSmall.position.set(-0.5, 0.862, 0.25); recTopSmall.layers.set(NOINK); this.warungReceipts.add(recTopSmall);
    const recTopBig = plane(0.24, 0.3, new THREE.MeshBasicMaterial({ map: receiptSheet(), side: THREE.DoubleSide }));
    recTopBig.rotation.x = -Math.PI / 2; recTopBig.rotation.z = 0.15; recTopBig.position.set(-0.05, 0.914, 0.5); recTopBig.layers.set(NOINK); this.warungReceipts.add(recTopBig);
    this.warungReceipts.visible = false; wr.add(this.warungReceipts);
    // Ringing pinjol phone (N44): the N43 pattern on the table,
    // tilted back ~20 deg, bottom edge on the tabletop, generic
    // call screen (PINJOL + "menelepon...", no brand, no app name,
    // no logo) with its own pulsing glow, so "Pinjol menelepon"
    // reads while the friends walk away.
    this.warungRingPhone = new THREE.Group();
    const wrBody = box(0.1, 0.19, 0.015, darkMat); this.warungRingPhone.add(wrBody);
    const wrScreen = plane(0.09, 0.17, new THREE.MeshBasicMaterial({ map: pinjolCallScreen() }));
    wrScreen.position.z = 0.009; wrScreen.layers.set(NOINK); this.warungRingPhone.add(wrScreen);
    this.warungRingPhone.position.set(0.35, 0.99, 0.45); this.warungRingPhone.rotation.set(-0.35, 0, 0.06); this.warungRingPhone.scale.setScalar(1.8);
    const wrGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex(), color: new THREE.Color(0.6, 0.9, 1), transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
    wrGlow.scale.setScalar(0.8); wrGlow.position.set(0.35, 1.04, 0.5); wrGlow.layers.set(NOINK);
    this.warungRingGlow = wrGlow;
    this.warungRingPhone.visible = false; wrGlow.visible = false; wr.add(this.warungRingPhone); wr.add(wrGlow);
    // Wall dress (all 9 new shots): a wall clock (the bedroom clock
    // pattern: dark body + painted face, fixed hands at 10:10) and
    // a framed dusk-landscape poster on the back wall, so the wall
    // behind the characters is never 40-55% empty. The clock has no
    // moving second hand here; the painted face already carries
    // hands. FIX-WARUNG1: the first version hung the clock at
    // x -1.8 and the poster at x 1.8, past the ~15 deg horizontal
    // half-FOV of the warung close-ups and mediums (the wall at
    // z -2.48 is only ~1.4-1.7 m of half-width at the wall), so
    // they were out of frame or half-cut at the edges. They now
    // sit at x -1.1 / +1.15, visible in the close-ups and mediums
    // as well as the wide N22; the clock bottom (1.67 m) clears
    // the heads of the seated Ujangkeju (~1.67 m) and the poster
    // does not cover the teman's head.
    this.warungWallDress = new THREE.Group();
    const wClockBody = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.04, 24), darkMat);
    wClockBody.rotation.x = Math.PI / 2; wClockBody.position.set(-1.1, 1.95, -2.51); this.warungWallDress.add(wClockBody);
    const wClockFace = new THREE.Mesh(new THREE.CircleGeometry(0.28, 32), new THREE.MeshBasicMaterial({ map: clockFace() }));
    wClockFace.position.set(-1.1, 1.95, -2.48); wClockFace.layers.set(NOINK); this.warungWallDress.add(wClockFace);
    const wPosterFrame = box(0.78, 1.06, 0.03, woodDark); wPosterFrame.position.set(1.15, 1.85, -2.5); this.warungWallDress.add(wPosterFrame);
    const wPoster = plane(0.7, 0.98, new THREE.MeshBasicMaterial({ map: warungPoster() }));
    wPoster.position.set(1.15, 1.85, -2.48); wPoster.layers.set(NOINK); this.warungWallDress.add(wPoster);
    this.warungWallDress.visible = false; wr.add(this.warungWallDress);
    // Dust motes in the lamp light (all 9 new shots): 6 glints
    // drifting at the sides (x +/-1.3..2.2, y 1.1..2.0), never over
    // a shirt chest, so the close-ups have living air, not a dead
    // frame. The bedroom dust lives in the bedroom group and is
    // hidden here; this is the warung's own set.
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex(), color: new THREE.Color(1, 0.9, 0.7), transparent: true, opacity: 0.3, depthWrite: false }));
      const mx = (i % 2 === 0 ? -1 : 1) * (1.3 + (i % 3) * 0.45), my = 1.1 + (i % 3) * 0.45, mz = -0.8 + (i % 4) * 0.45;
      m.position.set(mx, my, mz); m.scale.setScalar(0.12 + (i % 3) * 0.04); m.layers.set(NOINK);
      this.warungDust.push({ m, x: mx, y: my, z: mz, ph: i * 1.7, sp: 0.05 + (i % 3) * 0.02 });
      wr.add(m);
    }
    this.warungDust.forEach((d) => { d.m.visible = false; });
    // String lights across the front (9 bulbs), swaying gently.
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 6.4, 6), darkMat);
    wire.rotation.z = Math.PI / 2; wire.position.set(0, 3.0, 1.2); wr.add(wire);
    for (let i = 0; i < 9; i++) {
      const bx = -2.8 + i * 0.7;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: "#FFD88A" }));
      bulb.position.set(bx, 2.95 - Math.sin((i / 8) * Math.PI) * 0.12, 1.2); bulb.layers.set(NOINK); wr.add(bulb);
    }
    // Hanging lamp over the table: cable CONNECTED to the bulb
    // (fix1 defect), swaying, with a warm glow.
    this.lampGroup = new THREE.Group();
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 6), darkMat);
    cable.position.y = -0.6; this.lampGroup.add(cable);
    this.lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), new THREE.MeshBasicMaterial({ color: "#FFE8B0" }));
    this.lampBulb.position.y = -1.25; this.lampBulb.layers.set(NOINK); this.lampGroup.add(this.lampBulb);
    const lampGlow2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex(), color: new THREE.Color(1, 0.8, 0.4), transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
    lampGlow2.scale.setScalar(1.1); lampGlow2.position.y = -1.25; lampGlow2.layers.set(NOINK); this.lampGroup.add(lampGlow2);
    this.lampGroup.position.set(0, 3.3, -0.6 + TABLE_DZ); wr.add(this.lampGroup);
    // Banana trees + grass tufts around the warung (environment
    // life, never static).
    [[-5.5, -4.5], [5.2, -4.2], [-6.0, -1.5], [6.0, 0.5]].forEach(([x, z]) => {
      const b = this.buildBanana(x, z);
      this.bananaFronds.push({ g: b, ph: x * 1.3 + z });
      wr.add(b);
    });
    const tuftSpots: [number, number, number][] = [];
    for (let i = 0; i < 26; i++) tuftSpots.push([((i * 37) % 13) - 6 + (i % 3) * 0.4, 0, -1 + ((i * 53) % 9) * 0.4]);
    this.tuftBase.push(this.buildTufts(tuftSpots));
    this.tuftBase.forEach((t) => wr.add(t.mesh));
    R.add(wr);

    // ================= TERAS / JALAN KAMPUNG (BLOK TERAS, N09, N10,
    // N11, N12, N15, N37, N38, N39, N41, N42, N49, N50) =================
    // 3 layers: foreground = banana leaves near the lens + fence +
    // grass tufts; midground = terrace, characters, fence, street,
    // motor; background = house + neighbour houses + far houses +
    // banana trees + canopy treeline + sky + clouds. Layout (all
    // metres): house wall z -2.2, terrace floor z -2.2..0.7 (top
    // y 0.18), steps z 0.7..1.15, yard z 1.15..2.2 (y 0), woven
    // bamboo fence z 2.2 (top y 0.85, gate gap x -0.4..1.0), dirt
    // street z 2.2..5.2 running along x, far houses z 8. The same
    // house is used in every house shot, interior and exterior
    // (ENVIRONMENT_BIBLE.md). Warm key + cool fill from the shared
    // light rig; dusk shots use the dusk preset like the warung.
    const te = this.teras = new THREE.Group();
    const terasWallMat = mat("terasWall", () => ({ map: facade("terasWall", 7.5, 4.2, { wall: "#E8DCC0", shutter: "#5A4630", door: true, timber: true, glass: ["#f8e2a8", "#e0a050"] }), color: "#E8DCC0" }));
    const terasStoneMat = mat("terasStone", () => ({ map: stoneHD("terasStone", ["#ddd0bf", "#d3c5b3", "#e5d9c9", "#cabba8"]), color: "#D8CCB8" }));
    const grassMat = mat("terasGrass", () => ({ map: rep(grassHD(), 8, 8), color: "#5A7A3A" }));
    const dirtRoadMat = mat("dirtRoad", () => ({ map: rep(stone("dirtRoad", ["#9A7B52", "#8A6B45", "#A8895F", "#7A5F3E"]), 10, 1), color: "#9A7B52" }));
    const trackMat = mat("trackMat", () => ({ color: "#6A5238" }));
    const roofTerasMat = mat("roofTeras", () => ({ map: roofHD("#6A3A28"), color: "#6A3A28" })); // FIX-TERAS1: darker, stops reading as a red bar in the sky
    const clayMat = mat("clay", () => ({ color: "#8A5A3A" }));
    // FIX-TERAS1: leafMat removed with the foreground fronds.
    // Ground: grass yard + far side, then the dirt street on top.
    const terasGround = plane(44, 24, grassMat); terasGround.rotation.x = -Math.PI / 2; terasGround.position.set(0, 0, 4); te.add(terasGround);
    const street = plane(34, 3.0, dirtRoadMat); street.rotation.x = -Math.PI / 2; street.position.set(0, 0.01, 3.7); te.add(street);
    // Painted wheel tracks along the street, so the dirt reads as a
    // road, not a plain brown band.
    [3.1, 4.3].forEach((z) => {
      const tr = plane(34, 0.35, trackMat); tr.rotation.x = -Math.PI / 2; tr.position.set(0, 0.02, z); te.add(tr);
    });
    // FIX-TERAS2: irregular darker patches on the yard and the dirt
    // street, so the grass/dirt textures stop reading as flat
    // repeating wallpaper (N15/N37/N42/N49/N50). Ellipses at y 0.01
    // (yard) and 0.03 (street, above the street plane at 0.01).
    const patchCols = ["#4A6A2A", "#557A33", "#7A5F3E"];
    [[-4.5, 1.5, 1.0, 0.01], [-1.5, 1.9, 0.7, 0.01], [2.5, 1.4, 1.2, 0.01], [5.0, 1.8, 0.8, 0.01],
      [-5.5, 4.0, 0.9, 0.03], [3.5, 4.4, 1.1, 0.03], [-2.0, 5.0, 0.8, 0.03], [6.5, 3.6, 0.9, 0.03]].forEach(([x, z, r, y], i) => {
      const patch = new THREE.Mesh(new THREE.CircleGeometry(r, 18), new THREE.MeshLambertMaterial({ color: patchCols[i % 3], transparent: true, opacity: 0.5 }));
      patch.rotation.x = -Math.PI / 2; patch.scale.set(1.4, 1, 1); patch.position.set(x, y, z); te.add(patch);
    });
    // Terrace floor (stone slabs, top y 0.18) + front/side edges so
    // the slab never shows a void from a low camera + two steps
    // down to the yard at the gate.
    const terasFloor = plane(6.8, 2.9, terasStoneMat); terasFloor.rotation.x = -Math.PI / 2; terasFloor.position.set(0, 0.18, -0.75); te.add(terasFloor);
    const terasEdge = box(6.8, 0.18, 0.12, terasStoneMat); terasEdge.position.set(0, 0.09, 0.72); te.add(terasEdge);
    [-3.4, 3.4].forEach((x) => {
      const side = box(0.12, 0.18, 2.9, terasStoneMat); side.position.set(x, 0.09, -0.75); te.add(side);
    });
    const step1 = box(2.2, 0.12, 0.2, terasStoneMat); step1.position.set(0.3, 0.06, 0.78); te.add(step1);
    const step2 = box(2.2, 0.06, 0.2, terasStoneMat); step2.position.set(0.3, 0.03, 0.98); te.add(step2);
    // House: plaster wall with painted windows + arched door in the
    // middle bay (facade texture: windows x -2.5/+2.5, door x 0),
    // timber frame, warm glass. Sloped terracotta roof, ridge high
    // at the back, eave low over the terrace. Chimney on the roof
    // for the kitchen smoke.
    const houseWall = box(7.5, 4.2, 0.3, terasWallMat); houseWall.position.set(0, 2.1, -2.2); te.add(houseWall);
    // FIX-TERAS2: thicker slab (0.3) + a dark fascia board under the
    // eave front edge, so the low N41 camera sees one finished eave,
    // not two flat bands across the sky.
    const houseRoof = box(7.8, 0.3, 2.6, roofTerasMat); houseRoof.position.set(0, 4.85, -2.55); houseRoof.rotation.x = 0.44; te.add(houseRoof);
    const fascia = box(7.8, 0.34, 0.06, mat("roofFascia", () => ({ color: "#4A3220" })));
    fascia.position.set(0, 4.2, -1.34); te.add(fascia);
    const chimney = box(0.5, 1.2, 0.5, mat("chimney", () => ({ color: "#8A5A4A" }))); chimney.position.set(-2.8, 5.0, -3.2); te.add(chimney);
    // FIX-TERAS2: wall detail so the close-up terrace shots stop
    // showing 30-45% bare cream wall (N10/N11/N12/N38/N39/N42): a
    // wall clock left of the door and a framed landscape picture
    // right of it, both inside the +-15 deg cone of every terrace
    // camera (x -1.35 and 1.55, y 2.5).
    const terasClockFace = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), new THREE.MeshBasicMaterial({ color: "#F5F0E8" }));
    terasClockFace.position.set(-1.35, 2.55, -2.03); terasClockFace.layers.set(NOINK); te.add(terasClockFace);
    const terasClockRim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 8, 32), mat("terasClockRim", () => ({ color: "#2A2A30" })));
    terasClockRim.position.set(-1.35, 2.55, -2.02); te.add(terasClockRim);
    [[-0.05, 0.09], [0.07, 0.05]].forEach(([dx, dy]) => {
      const thand = box(0.025, 0.16, 0.01, mat("terasClockHand", () => ({ color: "#2A2A30" })));
      thand.position.set(-1.35 + dx, 2.55 + dy, -2.01); thand.rotation.z = dx < 0 ? 0.7 : -0.9; te.add(thand);
    });
    const picFrame = box(0.72, 0.92, 0.05, mat("terasPicFrame", () => ({ color: "#5A4630" })));
    picFrame.position.set(1.55, 2.5, -2.04); te.add(picFrame);
    const picCanvas = plane(0.6, 0.8, new THREE.MeshBasicMaterial({ color: "#E8D9A8" }));
    picCanvas.position.set(1.55, 2.5, -2.01); picCanvas.layers.set(NOINK); te.add(picCanvas);
    const picSun = new THREE.Mesh(new THREE.CircleGeometry(0.11, 20), new THREE.MeshBasicMaterial({ color: "#E8A23A" }));
    picSun.position.set(1.67, 2.68, -2.0); picSun.layers.set(NOINK); te.add(picSun);
    const picHill = new THREE.Mesh(new THREE.CircleGeometry(0.28, 20), new THREE.MeshBasicMaterial({ color: "#7A8A4A" }));
    picHill.scale.set(1, 0.45, 1); picHill.position.set(1.55, 2.28, -2.0); picHill.layers.set(NOINK); te.add(picHill);
    // Window curtains over the painted windows, swaying; the left
    // one sways hard in N38 (someone peeking).
    // FIX-TERAS2: narrow side drapes (0.35) beside the painted
    // windows instead of wide boards over them; the old 0.5-wide
    // planes at x +-2.5 covered the windows and read as white boards.
    [-2.9, 2.9].forEach((x) => {
      const c = plane(0.35, 1.6, new THREE.MeshBasicMaterial({ color: "#C8B8A0", side: THREE.DoubleSide }));
      c.position.set(x, 1.6, -2.03); c.layers.set(NOINK); this.terasCurtains.push(c); te.add(c);
    });
    // Broom leaning on the house wall by the door (shifts slightly
    // in N38/N39, the "mother's broom" env beat).
    this.terasBroom = new THREE.Group();
    const broomStick = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.4, 8), woodDark);
    this.terasBroom.add(broomStick);
    const broomHead = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.1, 0.3, 8), mat("broomStraw", () => ({ color: "#C9A227" })));
    broomHead.position.y = -0.8; this.terasBroom.add(broomHead);
    this.terasBroom.position.set(2.6, 0.75, -2.0); this.terasBroom.rotation.z = 0.15; te.add(this.terasBroom);
    // Pedestal fan on the terrace (N11/N12): base + pole + turning
    // blades in a cage ring, like the bedroom wall fan.
    // FIX-TERAS2: moved to x 1.9 (was -2.2, outside the N11/N12
    // camera cone, so the fan never showed in those shots); now
    // reads at the right edge, clear of the N10 neighbour at x 1.1.
    const fanBase = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.28, 0.05, 14), darkMat);
    fanBase.position.set(1.9, 0.2, -1.5); te.add(fanBase);
    const fanPole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.0, 8), darkMat);
    fanPole.position.set(1.9, 0.7, -1.5); te.add(fanPole);
    this.terasFanBlades = new THREE.Group();
    const tHub = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 12), darkMat);
    tHub.rotation.x = Math.PI / 2; this.terasFanBlades.add(tHub);
    const tBlades = new THREE.Mesh(new THREE.CircleGeometry(0.4, 32), new THREE.MeshBasicMaterial({ map: fanBlades(), transparent: true, side: THREE.DoubleSide }));
    tBlades.position.z = 0.03; this.terasFanBlades.add(tBlades);
    this.terasFanBlades.position.set(1.9, 1.3, -1.5); te.add(this.terasFanBlades);
    const tCage = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.02, 8, 40), darkMat);
    tCage.position.set(1.9, 1.3, -1.48); te.add(tCage);
    // Sleeping cat on the terrace (N10/N39): curled body + head +
    // ears + tail ring; the body breathes (scale pulse in update).
    const cat = new THREE.Group();
    this.catBody = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), mat("catOrange", () => ({ color: "#C96A3A" })));
    this.catBody.scale.set(1, 0.45, 0.8); this.catBody.position.y = 0.14; this.catBody.castShadow = true; cat.add(this.catBody);
    const catHead = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), mat("catOrange2", () => ({ color: "#C96A3A" })));
    catHead.position.set(0.28, 0.2, 0.1); cat.add(catHead);
    [[0.24, 0.3], [0.32, 0.3]].forEach(([x, y]) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.09, 6), mat("catOrange3", () => ({ color: "#C96A3A" })));
      ear.position.set(x, y, 0.1); cat.add(ear);
    });
    const catTail = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 8, 20, Math.PI * 1.2), mat("catOrange4", () => ({ color: "#C96A3A" })));
    catTail.rotation.x = -Math.PI / 2; catTail.position.set(-0.1, 0.06, 0); cat.add(catTail);
    cat.position.set(2.3, 0.18, -0.8); cat.rotation.y = -0.6; te.add(cat);
    // Clay water jars (gentong) by the left wall, rounded props for
    // the close-ups (checklist: no plain box as the focus).
    [[-2.8, -0.5], [-2.4, -0.95]].forEach(([x, z]) => {
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.5, 14), clayMat);
      jar.position.set(x, 0.43, z); jar.castShadow = true; te.add(jar);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.03, 8, 16), clayMat);
      rim.rotation.x = Math.PI / 2; rim.position.set(x, 0.68, z); te.add(rim);
    });
    // Clothesline across the left yard (ENVIRONMENT_BIBLE.md):
    // poles + line + three cloths that sway.
    [[-3.5, 0.3], [-1.5, 0.3]].forEach(([x, z]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.7, 8), bambooMat);
      pole.position.set(x, 0.85, z); te.add(pole);
    });
    const line = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 2.0, 6), darkMat);
    line.rotation.z = Math.PI / 2; line.position.set(-2.5, 1.6, 0.3); te.add(line);
    ["#E8E0D0", "#7A8A9A", "#C96A3A"].forEach((col, i) => {
      const cloth = plane(0.4, 0.5, new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
      cloth.position.set(-3.2 + i * 0.55, 1.35, 0.3); cloth.layers.set(NOINK); this.terasClothes.push(cloth); te.add(cloth);
    });
    // Woven bamboo fence (gedek) along z 2.2, gate gap x -0.4..1.0.
    // Solid woven mat (paint.ts woven()) + bamboo poles on top:
    // the mat is the occluder that hides fence-side characters'
    // legs (see SLOTS comment); spaced poles alone would let legs
    // show through the gaps as stripes.
    const fenceMat = new THREE.MeshLambertMaterial({ map: rep(woven(), 4, 1), side: THREE.DoubleSide });
    const fenceL = plane(7.6, 0.85, fenceMat); fenceL.position.set(-4.2, 0.425, 2.2); te.add(fenceL);
    const fenceR = plane(7.0, 0.85, fenceMat); fenceR.position.set(4.5, 0.425, 2.2); te.add(fenceR);
    // FIX-TERAS2: dark aged bamboo for the terrace fence (the shared
    // bambooMat #A8A06A is also used by the warung posts, N13 passed
    // QA, so it must not change). Slimmer + shorter posts stay below
    // the fence top (0.85) so they stop reading as pale pillars.
    // FIX-TERAS2 (2nd iteration): #4A3A18, was #7A6A38: the twoTone
    // lit multiplier (~1.5x warm) made the mid khaki render as
    // bright yellow pillars in N15/N49/N50.
    const terasBambooMat = mat("terasBamboo", () => ({ color: "#4A3A18" }));
    [[-4.2, 7.6], [4.5, 7.0]].forEach(([cx, w]) => {
      [0.15, 0.45, 0.8].forEach((y) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, w, 8), terasBambooMat);
        pole.rotation.z = Math.PI / 2; pole.position.set(cx, y, 2.16); te.add(pole);
      });
      for (let x = cx - w / 2; x <= cx + w / 2 + 0.01; x += 1.0) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.85, 8), terasBambooMat);
        post.position.set(x, 0.425, 2.16); te.add(post);
      }
    });
    [[-0.4], [1.0]].forEach(([x]) => {
      const gate = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.8, 8), terasBambooMat);
      gate.position.set(x, 0.4, 2.2); gate.castShadow = true; te.add(gate);
    });
    // Neighbour houses flanking the main house (same row, facing
    // the street), so the terrace cameras never see a sky gap past
    // the main wall's ends.
    [[-7.5, "nbHouseL"], [7.5, "nbHouseR"]].forEach(([x, key]) => {
      const w = box(4.5, 3.6, 0.3, mat(key as string, () => ({ map: facade(key as string, 4.5, 3.6, { wall: "#DCC8A0", shutter: "#5A4630", door: true, timber: true }), color: "#DCC8A0" })));
      w.position.set(x as number, 1.8, -2.2); te.add(w);
      const r = box(5.0, 0.15, 2.4, roofTerasMat); r.position.set(x as number, 4.0, -2.6); r.rotation.x = 0.4; te.add(r);
    });
    // Far houses across the street + far canopy treeline, so the
    // outward cameras (N49/N50) have a background past the street.
    const farL = box(4.5, 3.0, 0.3, mat("farHouseL", () => ({ map: facade("farHouseL", 4.5, 3, { wall: "#D8C8A8", shutter: "#5A4630", door: true }), color: "#D8C8A8" })));
    farL.position.set(-5, 1.5, 8.2); te.add(farL);
    const farLroof = box(5.0, 0.15, 2.2, roofTerasMat); farLroof.position.set(-5, 3.3, 7.9); farLroof.rotation.x = 0.4; te.add(farLroof);
    const farLchimney = box(0.5, 1.0, 0.5, mat("chimney2", () => ({ color: "#8A5A4A" }))); farLchimney.position.set(-4.2, 3.6, 7.9); te.add(farLchimney);
    const farR = box(4.5, 3.0, 0.3, mat("farHouseR", () => ({ map: facade("farHouseR", 4.5, 3, { wall: "#C8B898", shutter: "#5A4630", door: true }), color: "#C8B898" })));
    farR.position.set(8.5, 1.5, 8.0); te.add(farR);
    const farRroof = box(5.0, 0.15, 2.2, roofTerasMat); farRroof.position.set(8.5, 3.3, 7.7); farRroof.rotation.x = 0.4; te.add(farRroof);
    // FIX-TERAS2: canopy as layered tree clusters (trunk + 3
    // overlapping spheres in 2-3 greens at different z/y), not
    // single flat discs: the old single Lambert spheres read as
    // giant green circles pasted on the sky (N37/N49/N50).
    const canopyTree = (x: number, y: number, z: number, s: number, key: string) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09 * s, 0.13 * s, 1.2 * s, 6), mat(`${key}Trunk`, () => ({ color: "#5A4630" })));
      trunk.position.set(x, y - 1.1 * s, z); trunk.castShadow = true; te.add(trunk);
      const blobs: [number, number, number, number, string][] = [
        [0, 0, 0, 1.0, "#3A5A2A"],
        [-0.7, 0.35, 0.25, 0.7, "#4A6A35"],
        [0.65, 0.3, -0.2, 0.65, "#2E4A24"],
      ];
      blobs.forEach(([dx, dy, dz, r, col], j) => {
        const b = new THREE.Mesh(new THREE.SphereGeometry(r * s, 10, 8), mat(`${key}B${j}`, () => ({ color: col })));
        b.position.set(x + dx * s, y + dy * s, z + dz * s); b.castShadow = true; te.add(b);
      });
    };
    // Treeline behind the far houses (N49/N50 background).
    for (let i = 0; i < 6; i++) canopyTree(-15 + i * 6, 2.6 + (i % 3) * 0.3, 13.5 + (i % 2), 1.3, `canopy${i}`);
    // Trees down the left end of the street (N37 background).
    for (let i = 0; i < 3; i++) canopyTree(-13, 2.8 + (i % 2) * 0.3, -1 + i * 3, 1.1, `canopyX${i}`);
    // Banana trees: two in the yard, two across the street (shared
    // sway loop with the warung bananas).
    [[-4.6, 0.8], [4.9, 1.2], [-7.5, 6.0], [7.5, 5.8]].forEach(([x, z]) => {
      const b = this.buildBanana(x, z);
      this.bananaFronds.push({ g: b, ph: x * 1.3 + z });
      te.add(b);
    });
    // Grass tufts in the yard and along the street edges.
    const terasTuftSpots: [number, number, number][] = [];
    for (let i = 0; i < 18; i++) terasTuftSpots.push([((i * 37) % 13) - 6 + (i % 3) * 0.4, 0, 1.2 + ((i * 53) % 9) * 0.1]);
    for (let i = 0; i < 10; i++) terasTuftSpots.push([((i * 41) % 17) - 8, 0, 5.3 + (i % 2) * 0.2]);
    // FIX-TERAS2: rounded hemisphere mounds, full scale.
    const terasTufts = this.buildTufts(terasTuftSpots, true);
    this.tuftBase.push(terasTufts); te.add(terasTufts.mesh);
    // FIX-TERAS1: foreground banana leaves near the lens REMOVED:
    // flat dark planes read as floating diamonds / black bars in
    // the top corners of the terrace close-ups (N09/N15/N37/N38).
    // Pecking chicken in the yard (N09): cream body, head group
    // that pecks (rotation.x in update), orange beak, red comb.
    const chicken = new THREE.Group();
    const chBody = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), mat("chicken", () => ({ color: "#E8E0D0" })));
    chBody.scale.set(1, 0.85, 1.3); chBody.position.y = 0.16; chBody.castShadow = true; chicken.add(chBody);
    this.chickenHead = new THREE.Group();
    const chHead = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), mat("chicken2", () => ({ color: "#E8E0D0" })));
    this.chickenHead.add(chHead);
    const chBeak = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.09, 6), mat("chickenBeak", () => ({ color: "#E8A23A" })));
    chBeak.rotation.x = Math.PI / 2; chBeak.position.set(0, 0, 0.1); this.chickenHead.add(chBeak);
    const chComb = box(0.03, 0.05, 0.06, mat("chickenComb", () => ({ color: "#C83A2E" })));
    chComb.position.set(0, 0.09, 0); this.chickenHead.add(chComb);
    this.chickenHead.position.set(0, 0.32, 0.18); chicken.add(this.chickenHead);
    [[-0.05], [0.05]].forEach(([x]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 6), mat("chickenLeg", () => ({ color: "#E8A23A" })));
      leg.position.set(x as number, 0.06, 0); chicken.add(leg);
    });
    const chTail = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 6), mat("chicken3", () => ({ color: "#C8B898" })));
    chTail.rotation.x = -0.8; chTail.position.set(0, 0.22, -0.2); chicken.add(chTail);
    chicken.position.set(-2.2, 0, 1.6); chicken.rotation.y = 0.7; te.add(chicken);
    // Motor far down the street (N15/N38 only, see update): the
    // same motorBike texture as the warung motor, its own mesh so
    // it is not hidden with the warung group.
    this.terasMotor = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshBasicMaterial({ map: motorBike(), transparent: true, side: THREE.DoubleSide }));
    this.terasMotor.position.set(-8, 0.7, 3.2); this.terasMotor.layers.set(NOINK); this.terasMotor.visible = false; te.add(this.terasMotor);
    // Kitchen smoke: 3 sprites over the main house chimney, 3 over
    // the far-left house chimney; they rise and fade in a loop.
    [[-2.8, 5.6, -3.2], [-4.2, 4.1, 7.9]].forEach(([sx, sy, sz], ci) => {
      for (let i = 0; i < 3; i++) {
        const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex(), color: new THREE.Color(0.92, 0.9, 0.85), transparent: true, opacity: 0.3, depthWrite: false }));
        m.scale.setScalar(0.5); m.layers.set(NOINK);
        this.terasSmoke.push({ m, x: sx as number, y: sy as number, z: sz as number, ph: ci * 3 + i });
        te.add(m);
      }
    });
    // Afternoon dust motes over the terrace (N12/N41/N42: dust in
    // the afternoon light; small, in-palette, seeded positions so
    // the render reproduces).
    // FIX-TERAS2: dust only at the SIDES (x -2.4..-1.9 and 2.2..2.7)
    // and BEHIND the character plane (z -1.6..-0.6), small and dim
    // (0.35): the old motes drifted over the terrace centre at
    // z -0.2..0.6 and read as white stains on the KDM shirt
    // (N10/N11/N12) and as a glowing ball (N49).
    for (let i = 0; i < 10; i++) {
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex(), color: new THREE.Color(1, 0.95, 0.8), transparent: true, opacity: 0.35, depthWrite: false }));
      m.scale.setScalar(0.05 + (i % 3) * 0.02); m.layers.set(NOINK);
      this.terasDust.push({ m, x: (i % 2 === 0 ? -2.4 : 2.2) + ((i * 37) % 5) * 0.12, y: 0.6 + (i % 4) * 0.45, z: -1.6 + (i % 3) * 0.5, ph: i * 1.7, sp: 0.05 + (i % 3) * 0.02 });
      te.add(m);
    }
    // BLOK AKHIR, end-card props (N51 only, see update): the small
    // terrace table from SCENE_TABLE.md (HP di teras, struk utang
    // di meja teras). Table at (1.0, 0.18, -0.2) on the terrace
    // floor (top y 0.18): top y 0.86, HP lying flat with a dark
    // screen at the left end, a small receipt stack with a printed
    // top sheet at the right end. At the N51 wide camera the table
    // top lands ~66% down the frame, clear of the DOM title (top
    // ~13-24%) and the CTA (~52-58%) and the INFOIN AJA mark
    // (~89%).
    this.endcardTable = new THREE.Group();
    const ecTop = box(1.0, 0.06, 0.6, woodDark); ecTop.position.set(1.0, 0.86, -0.2); this.endcardTable.add(ecTop);
    [[0.58, -0.45], [1.42, -0.45], [0.58, 0.05], [1.42, 0.05]].forEach(([x, z]) => {
      const leg = box(0.07, 0.68, 0.07, woodDark); leg.position.set(x, 0.52, z); this.endcardTable.add(leg);
    });
    const ecPhone = box(0.09, 0.015, 0.17, darkMat); ecPhone.position.set(0.8, 0.9, -0.2); ecPhone.rotation.y = 0.4; this.endcardTable.add(ecPhone);
    const ecPhoneScreen = plane(0.08, 0.15, new THREE.MeshBasicMaterial({ color: "#2A3A60" }));
    ecPhoneScreen.rotation.x = -Math.PI / 2; ecPhoneScreen.rotation.z = 0.4; ecPhoneScreen.position.set(0.8, 0.909, -0.2); ecPhoneScreen.layers.set(NOINK); this.endcardTable.add(ecPhoneScreen);
    for (let i = 0; i < 3; i++) {
      const s = box(0.2, 0.012, 0.26, new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? "#FFFFFF" : "#F5F0E8" }));
      s.position.set(1.25 + (i % 2) * 0.008, 0.9 + i * 0.013, -0.2); s.rotation.y = 0.1 + (i - 1) * 0.06; this.endcardTable.add(s);
    }
    const ecRecTop = plane(0.18, 0.24, new THREE.MeshBasicMaterial({ map: receiptSheet(), side: THREE.DoubleSide }));
    ecRecTop.rotation.x = -Math.PI / 2; ecRecTop.rotation.z = -0.12; ecRecTop.position.set(1.25, 0.938, -0.2); ecRecTop.layers.set(NOINK); this.endcardTable.add(ecRecTop);
    this.endcardTable.visible = false; te.add(this.endcardTable);
    // Fireflies starting to appear over the yard (SCENE_TABLE.md
    // N51): 8 small yellow-green glints that fade in over the first
    // 2 s of the shot and drift, so the dusk yard is alive, not a
    // dead backdrop. Gated to N51, see update(). FIX-AKHIR1: the
    // first fireflies (scale 0.1-0.18, normal blending, over the
    // bright grass) were nearly invisible; now bigger (0.18-0.28),
    // additive, brighter, over the darker street so they glow.
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex(), color: new THREE.Color(0.9, 1, 0.5), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
      const mx = -3 + (i % 4) * 1.8 + (i % 3) * 0.3, my = 0.4 + (i % 3) * 0.4, mz = 2.5 + (i % 4) * 0.5;
      m.position.set(mx, my, mz); m.scale.setScalar(0.18 + (i % 3) * 0.05); m.layers.set(NOINK);
      this.endcardFireflies.push({ m, x: mx, y: my, z: mz, ph: i * 1.9 });
      te.add(m);
    }
    R.add(te);
    this.phoneCard = new THREE.Group();
    const phoneBody = box(0.72, 1.42, 0.06, darkMat);
    phoneBody.position.z = -0.035; this.phoneCard.add(phoneBody);
    this.screenMat = new THREE.MeshBasicMaterial({ map: phoneScreen("wait"), transparent: false });
    const screen = plane(0.64, 1.32, this.screenMat);
    screen.layers.set(NOINK); this.phoneCard.add(screen);
    // Thumb, shrunk and parked at the right edge of the screen so it
    // never covers the centred SALDO / number text (fix-blank QA:
    // at 0.3 wide and x 0.12 it covered "SALDO" -> "SALD" and
    // "12.500" -> "12.50"). Text half-widths: SALDO ~0.06, number
    // ~0.12; the thumb at x 0.22 spans ~0.14-0.28, clear of both.
    this.phoneThumb = plane(0.26, 0.39, new THREE.MeshBasicMaterial({ map: thumbTexture(), transparent: true, side: THREE.DoubleSide }));
    this.phoneThumb.position.set(0.22, -0.52, 0.03); this.phoneThumb.rotation.z = 0.35; this.phoneThumb.layers.set(NOINK);
    this.phoneCard.add(this.phoneThumb);
    this.phoneCard.position.set(0, 1.0, 0.5);
    R.add(this.phoneCard);

    // ---- cast actors + fx (fixed pool, driven per frame by
    // stage() in update(); hidden until a shot assigns them) ----
    // Max live: N13 stages 2 characters + 4 contact blobs, N30
    // stages 1 character + 2 blobs. 4 actors + 8 fx cover every
    // test shot with room for the full board later.
    for (let i = 0; i < 4; i++) this.actors.push(new Actor(R));
    for (let i = 0; i < 8; i++) this.fxs.push(new Fx(R));
  }

  // NOTE (FIX-TERAS2): a narrow-leaf variant (1.8 x 0.3, droop -0.85)
  // was tried and reverted: the long narrow blades read as green
  // swords/planks across the top-left of N15, worse than the old
  // flat diamonds (N15 was 8.0 with them). A better banana fix is a
  // fix-round-3 experiment, not a guess here.
  private buildBanana(x: number, z: number) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 2.6, 8), new THREE.MeshLambertMaterial({ color: "#6A7A4A" }));
    trunk.position.y = 1.3; trunk.castShadow = true; g.add(trunk);
    for (let i = 0; i < 6; i++) {
      const frond = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.45), new THREE.MeshLambertMaterial({ color: "#4A7A3A", side: THREE.DoubleSide }));
      frond.position.set(Math.cos((i / 6) * Math.PI * 2) * 0.7, 2.7, Math.sin((i / 6) * Math.PI * 2) * 0.7);
      frond.rotation.set(Math.sin((i / 6) * Math.PI * 2) * 0.5 - 0.6, (i / 6) * Math.PI * 2, Math.cos((i / 6) * Math.PI * 2) * 0.5);
      frond.castShadow = true; g.add(frond);
    }
    g.position.set(x, 0, z);
    return g;
  }

  // FIX-TERAS2: rounded tufts for the terrace are low squashed
  // hemisphere mounds (r 0.14, squash 0.55, ~0.28 wide, ~0.12 tall),
  // not cones: a cone's silhouette is a triangle from every angle,
  // so the first attempt (short wide tilted cones) still read as
  // pyramids in the foreground (N38/N41/N42/N49/N50). Default
  // (rounded=false) is the old spiky cone, kept so the warung tufts
  // (N13, passed QA 8.0) render byte-identical.
  private buildTufts(spots: [number, number, number][], rounded = false) {
    const geo = rounded
      ? new THREE.SphereGeometry(0.14, 8, 6)
      : new THREE.ConeGeometry(0.06, 0.5, 5);
    const mat = new THREE.MeshLambertMaterial({ color: "#5A8A3A" });
    const mesh = new THREE.InstancedMesh(geo, mat, spots.length * 5);
    mesh.castShadow = true;
    const m = new THREE.Matrix4();
    const scaleM = new THREE.Matrix4();
    spots.forEach(([x, y, z], i) => {
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + i;
        if (rounded) {
          m.makeRotationY(a);
          scaleM.makeScale(1 + (k % 2) * 0.25, 0.55, 1);
          m.multiply(scaleM);
          m.setPosition(x + Math.cos(a) * 0.08, y + 0.04, z + Math.sin(a) * 0.08);
        } else {
          m.makeRotationY(a);
          m.setPosition(x + Math.cos(a) * 0.08, y + 0.25, z + Math.sin(a) * 0.08);
        }
        mesh.setMatrixAt(i * 5 + k, m);
      }
    });
    return { mesh, spots };
  }

  /** Sun direction from the shot's light preset (Majapahit pattern:
   *  the sun is frozen per shot, computed once per shot id from the
   *  preset azimuth/elevation, so the shadows never crawl while the
   *  camera glides). */
  private shotSun(key: string, L: LightPreset) {
    let dir = this.sunCache.get(key);
    if (!dir) {
      const az = (L.az * Math.PI) / 180, el = (L.el * Math.PI) / 180;
      dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize();
      this.sunCache.set(key, dir);
    }
    return dir;
  }
  private discDirFor(phase: Phase, disc: THREE.Vector3) {
    const key = `${phase}`;
    const cached = this.discCache.get(key);
    if (cached) return cached;
    const L = LIGHTS[phase];
    const az = (L.az * Math.PI) / 180, el = (L.el * Math.PI) / 180;
    disc.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize();
    this.discCache.set(key, disc.clone());
    return disc;
  }

  update(id: string, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const shot = shotAt(f);
    const phase = phaseOf(shot.light);
    const L = LIGHTS[phase];
    const K = LOOK[phase];
    const u = f / FPS;
    // ---- camera (Majapahit grammar, from story.ts camAt) ----
    const c = camAt(id, f);
    cam.position.set(c.pos[0], c.pos[1], c.pos[2]);
    cam.lookAt(c.look[0], c.look[1], c.look[2]);
    if (c.roll) cam.rotateZ(c.roll);
    cam.fov = c.fov;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    // ---- light rig (Majapahit pattern: hemi + sun + fill + rim) ----
    const shimmer = Math.sin(f * 0.12) * 0.5 + Math.sin(f * 0.043 + 1.7) * 0.5;
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    const sunDir = this.shotSun(id, L);
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    this.sun.position.copy(cam.position).addScaledVector(sunDir, 25);
    this.sun.target.position.set(c.look[0], c.look[1], c.look[2]);
    this.sun.shadow.camera.left = -6; this.sun.shadow.camera.right = 6;
    this.sun.shadow.camera.top = 6; this.sun.shadow.camera.bottom = -6;
    this.sun.shadow.camera.near = 1; this.sun.shadow.camera.far = 60;
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias;
    const fillDir = new THREE.Vector3(-0.6, 0.5, 0.8).normalize();
    this.fill.color.set(L.fillCol); this.fill.intensity = L.fillI;
    this.fill.position.copy(cam.position).addScaledVector(fillDir, 20);
    this.fill.target.position.set(c.look[0], c.look[1], c.look[2]);
    // Warm rim from behind the subject so characters separate from
    // the background (rim light 3-6 px on the card edge).
    this.rim.color.set("#ffd8b0"); this.rim.intensity = L.sunI * 0.25;
    this.rim.position.set(c.look[0] + (c.look[0] - c.pos[0]) * 0.5, c.look[1] + 4, c.look[2] + (c.look[2] - c.pos[2]) * 0.5);
    this.rim.target.position.set(c.look[0], c.look[1], c.look[2]);
    // ---- two-tone uniforms (world + character cards) ----
    // C3 triples in lights.ts are already linear working-space
    // values, so they go in directly (Majapahit world.ts line 1437);
    // only hex strings get untone() (sky stops, fog).
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert;
    TONE.uSideK.value = L.sideK + shimmer * L.sideK * 0.5;
    TONE.uTerm.value = L.term;
    TONE.uBounce.value.set(K.bounce[0], K.bounce[1], K.bounce[2]);
    TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(L.charTint[0], L.charTint[1], L.charTint[2]);
    CHAR.uCharShade.value = L.charShade;
    CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad;
    CHAR.uSideTint.value.set(L.sideTint[0], L.sideTint[1], L.sideTint[2]);
    // ---- sky, fog, sun disc, clouds ----
    const skyU = this.skyMat.uniforms;
    (skyU.c0.value as THREE.Color).set(untone(K.sky.c[0]));
    (skyU.c1.value as THREE.Color).set(untone(K.sky.c[1]));
    (skyU.c2.value as THREE.Color).set(untone(K.sky.c[2]));
    (skyU.c3.value as THREE.Color).set(untone(K.sky.c[3]));
    (skyU.c4.value as THREE.Color).set(untone(K.sky.c[4]));
    const rad = (d: number) => (d * Math.PI) / 180;
    (skyU.e.value as THREE.Vector4).set(rad(K.sky.e[1]), rad(K.sky.e[2]), rad(K.sky.e[3]), rad(K.sky.e[4]));
    this.sky.position.copy(cam.position);
    scene.fog = this.fog;
    this.fog.color.set(L.fog); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    const discDir = this.discDirFor(phase, this.v);
    this.sunDisc.position.copy(cam.position).addScaledVector(discDir, 950);
    this.sunDisc.scale.setScalar(90);
    (this.sunDisc.material as THREE.SpriteMaterial).color.set(L.sunDisc);
    this.sunHalo.position.copy(this.sunDisc.position);
    this.sunHalo.scale.setScalar(420);
    (this.sunHalo.material as THREE.SpriteMaterial).color.set(phase === "dusk" ? "#ff9030" : "#ffe8c0");
    (this.sunHalo.material as THREE.SpriteMaterial).opacity = phase === "dusk" ? 0.9 : phase === "dawn" ? 0.7 : 0.5;
    const cloudOp = phase === "dusk" ? 0.55 : phase === "dawn" ? 0.7 : 0.85;
    this.clouds.forEach((m, i) => {
      const b = this.cloudBase[i];
      (m.material as THREE.MeshBasicMaterial).map = this.cloudMaps[phase][i % 4];
      (m.material as THREE.MeshBasicMaterial).color.set(K.cloud.mid);
      (m.material as THREE.MeshBasicMaterial).opacity = b.op * cloudOp;
      m.position.x = b.x + ((f * 0.05 + i * 40) % 120) - 60;
      m.position.y = b.y + Math.sin(f * 0.01 + i) * 2;
    });
    this.nearClouds.forEach((m, i) => {
      const b = this.nearCloudBase[i];
      (m.material as THREE.MeshBasicMaterial).map = this.cloudMaps[phase][i % 4];
      (m.material as THREE.MeshBasicMaterial).color.set(K.cloud.lit);
      (m.material as THREE.MeshBasicMaterial).opacity = b.op * cloudOp;
      m.position.x = b.x + ((f * 0.02 + i * 30) % 60) - 30;
    });
    // ---- set gating ----
    const isWarung = WARUNG_SHOTS.has(id);
    const isTeras = TERAS_SHOTS.has(id);
    const isDapur = DAPUR_SHOTS.has(id);
    this.bedroom.visible = !isWarung && !isTeras && !isDapur;
    this.warung.visible = isWarung;
    this.teras.visible = isTeras;
    this.dapur.visible = isDapur;
    const isPhoneShot = id === "N04" || id === "N06" || id === "N30" || id === "N35"
      || id === "N18" || id === "N20" || id === "N32" || id === "N40";
    this.phoneCard.visible = isPhoneShot;
    // BLOK KAMAR gated props: each only in its own shot.
    this.receiptFloor.visible = id === "N08";
    this.receiptStacks.visible = id === "N47";
    this.ringPhones.visible = id === "N43";
    this.bedPhone.visible = id === "N05";
    // BLOK HP/PINJOL gated prop: the empty wallet (N17, N32, N33).
    this.walletEmpty.visible = id === "N17" || id === "N32" || id === "N33";
    // BLOK WARUNG gated props: each only in its own new shot(s).
    // All of them live in the warung group and start hidden, so
    // N13/N30 (and every non-warung shot) render exactly as before.
    const isWarungNew = WARUNG_NEW_SHOTS.has(id);
    this.warungMoney.visible = id === "N14" || id === "N22";
    this.warungReceipts.visible = id === "N26" || id === "N27" || id === "N28";
    this.warungRingPhone.visible = id === "N44";
    this.warungRingGlow.visible = id === "N44";
    this.warungWallDress.visible = isWarungNew;
    this.warungDust.forEach((d) => { d.m.visible = isWarungNew; });
    // BLOK AKHIR gated props: the end-card table + fireflies only
    // in N51 (the teras set itself is visible for every teras shot,
    // so these must be gated separately or they would sit on the
    // terrace in N09-N50 too).
    this.endcardTable.visible = id === "N51";
    this.endcardFireflies.forEach((d) => { d.m.visible = id === "N51"; });
    // FIX-BLOKKAMAR: lower the foreground bed corner for the
    // sitting/wide bedroom shots, where the original height (top y
    // 0.475, ~26% from the frame bottom in N03) filled the bottom
    // 25-35% of the frame. Lowered top ~0.20 m sits ~15% from the
    // bottom; the pillow drops onto it. The angle/position of the
    // bed corner does not move, only its height. N04/N06 and all
    // passing shots keep the original height.
    const lowSlab = id === "N03" || id === "N08" || id === "N34" || id === "N35" || id === "N43";
    this.fgMattress.scale.y = lowSlab ? 0.55 : 1;
    this.fgMattress.position.y = lowSlab ? 0.1 : 0.3;
    this.fgPillow.position.y = lowSlab ? 0.33 : 0.55;
    // N43: the table phone vibrates while it rings, and both glows
    // pulse, so the ringing reads in the motion clip, not only in
    // the still.
    if (id === "N43") {
      this.ringPhoneA.position.x = 2.3 + Math.sin(f * 2.5) * 0.008;
      (this.ringGlow.material as THREE.SpriteMaterial).opacity = 0.4 + 0.2 * Math.sin(f / 8);
      (this.ringGlowB.material as THREE.SpriteMaterial).opacity = 0.5 + 0.25 * Math.sin(f / 8);
    }
    // N44: the warung table phone vibrates while it rings and its
    // glow pulses, the same N43 pattern on the table.
    if (id === "N44") {
      this.warungRingPhone.position.x = 0.35 + Math.sin(f * 2.5) * 0.008;
      (this.warungRingGlow.material as THREE.SpriteMaterial).opacity = 0.5 + 0.25 * Math.sin(f / 8);
    }
    // Warung dust drifts in the lamp light (new shots only; the
    // sprites are hidden elsewhere, so this moves nothing visible
    // in N13/N30).
    if (isWarungNew) {
      this.warungDust.forEach((d) => {
        d.m.position.set(d.x + Math.sin(f * d.sp + d.ph) * 0.12, d.y + Math.sin(f * d.sp * 0.7 + d.ph) * 0.15, d.z);
      });
    }
    // ---- BLOK AKHIR N36 kitchen motion (min 3 purposeful
    // movements, moving from the first second): curtains sway,
    // hanging lamp sways + flickers, stove flame flickers, dust
    // drifts in the window light. Pot steam rises through the
    // shared steam loop above (base y 1.25, just over the pot lid).
    if (isDapur) {
      this.dapurCurtains.forEach((c, i) => { c.rotation.y = 0.08 * Math.sin(f / 25 + i * 2); });
      this.dapurLamp.rotation.z = 0.03 * Math.sin(f / 40);
      (this.dapurLampBulb.material as THREE.MeshBasicMaterial).color.setHSL(0.11, 0.85, 0.82 + 0.03 * Math.sin(f / 13));
      (this.dapurFlame.material as THREE.SpriteMaterial).opacity = 0.5 + 0.2 * Math.sin(f / 3);
      this.dapurDust.forEach((d) => {
        d.m.position.set(d.x + Math.sin(f * d.sp + d.ph) * 0.12, d.y + Math.sin(f * d.sp * 0.7 + d.ph) * 0.15, d.z);
      });
    }
    // ---- environment motion (min 3 purposeful movements per shot,
    // moving from the first second; "kaku" is dead environment) ----
    this.fanGroup.rotation.z = f * 0.35;
    this.clockSecond.rotation.z = -(f * Math.PI * 2) / 1800;
    this.curtains.forEach((c, i) => { c.rotation.y = 0.06 * Math.sin(f / 25 + i * 2); });
    this.dustMotes.forEach((d) => {
      d.m.position.set(d.x + Math.sin(f * d.sp + d.ph) * 0.12, d.y + Math.sin(f * d.sp * 0.7 + d.ph) * 0.15, d.z);
    });
    this.lampGroup.rotation.z = 0.03 * Math.sin(f / 40);
    (this.lampBulb.material as THREE.MeshBasicMaterial).color.setHSL(0.11, 0.85, 0.82 + 0.03 * Math.sin(f / 13));
    this.steam.forEach((s, i) => {
      const p = ((u + i * 0.5) % 1);
      s.position.y = 1.25 + p * 0.3;
      (s.material as THREE.SpriteMaterial).opacity = 0.35 * (1 - p);
      s.scale.setScalar(0.3 + p * 0.25);
    });
    this.bananaFronds.forEach((b) => { b.g.rotation.z = 0.04 * Math.sin(f / 35 + b.ph); });
    this.tuftBase.forEach((t, i) => { t.mesh.rotation.z = 0.01 * Math.sin(f / 30 + i * 2); });
    if (id === "N13") {
      this.motor.visible = true;
      this.motor.position.x = -8 + ((f - shot.a) / Math.max(1, shot.b - shot.a)) * 16;
    } else this.motor.visible = false;
    // ---- BLOK TERAS environment motion (min 3 purposeful
    // movements per shot, moving from the first second) ----
    if (isTeras) {
      this.terasFanBlades.rotation.z = f * 0.3;
      this.terasCurtains.forEach((c, i) => {
        // N38: the left curtain (someone peeking) sways hard;
        // everywhere else both sway gently.
        const amp = id === "N38" && i === 0 ? 0.25 : 0.08;
        c.rotation.y = amp * Math.sin(f / 25 + i * 2);
      });
      this.terasSmoke.forEach((s, i) => {
        const p = ((u * 0.12 + i * 0.33) % 1);
        s.m.position.set(s.x + Math.sin(f / 30 + i) * 0.1 * p, s.y + p * 1.6, s.z);
        (s.m.material as THREE.SpriteMaterial).opacity = 0.3 * (1 - p);
        s.m.scale.setScalar(0.5 + p * 0.9);
      });
      this.terasDust.forEach((d) => {
        d.m.position.set(d.x + Math.sin(f * d.sp + d.ph) * 0.12, d.y + Math.sin(f * d.sp * 0.7 + d.ph) * 0.15, d.z);
      });
      this.terasClothes.forEach((c, i) => { c.rotation.x = 0.06 * Math.sin(f / 28 + i * 2); });
      // Chicken pecks in the yard (head dips down and back up).
      this.chickenHead.rotation.x = 0.15 + 0.45 * Math.max(0, Math.sin(f / 6));
      // Sleeping cat breathes on the terrace.
      this.catBody.scale.y = 0.45 * (1 + 0.04 * Math.sin(f / 40));
      // The leaning broom shifts slightly in N38/N39.
      this.terasBroom.rotation.z = 0.15 + (id === "N38" || id === "N39" ? 0.02 * Math.sin(f / 20) : 0);
      // Motor far down the street (N15, N38 only): from the far end
      // of the visible street toward the house, small in frame.
      if (id === "N15" || id === "N38") {
        this.terasMotor.visible = true;
        const k = (f - shot.a) / Math.max(1, shot.b - shot.a);
        this.terasMotor.position.x = -10 + k * 4;
        this.terasMotor.position.z = id === "N15" ? 3.2 : 3.0;
      } else this.terasMotor.visible = false;
    }
    // ---- BLOK AKHIR N51: fireflies fade in over the first 2 s of
    // the shot and drift over the yard while the end card holds.
    // (Chimney smoke, curtains, clouds and banana leaves already
    // move in the shared loops above; the fireflies are the
    // N51-only living element.)
    if (id === "N51") {
      const fk = clamp01((f - 4304) / 60);
      this.endcardFireflies.forEach((d) => {
        d.m.position.set(d.x + Math.sin(f * 0.05 + d.ph) * 0.2, d.y + Math.sin(f * 0.04 + d.ph * 2) * 0.15, d.z);
        (d.m.material as THREE.SpriteMaterial).opacity = fk * (0.55 + 0.3 * Math.sin(f / 9 + d.ph));
      });
    }
    // ---- hero phone per shot ----
    if (isPhoneShot) {
      // BLOK HP/PINJOL screen keys: N18 two pinjol apps, N20
      // transfer in, N32 win 500.000, N40 top-up. All generic, no
      // brand, no logo, no URL (textures.ts).
      const key: PhoneState = id === "N04" ? "wait" : id === "N06" ? "feed" : id === "N30" ? "win100"
        : id === "N18" ? "apps" : id === "N20" ? "transfer" : id === "N32" ? "win500" : id === "N40" ? "topup" : "zero";
      if (this.screenKey !== key) {
        const old = this.screenMat.map;
        const tex = phoneScreen(key);
        this.screenMat.map = tex; this.screenMat.needsUpdate = true;
        if (old) old.dispose();
        this.screenKey = key;
      }
      if (id === "N30") {
        this.phoneCard.position.set(0.75, 1.35 + 0.02 * Math.sin(f / 18), 0.3);
        this.phoneCard.rotation.set(0, 0.15, -0.35 + 0.02 * Math.sin(f / 22));
        this.phoneCard.scale.setScalar(0.85);
        this.phoneThumb.visible = false;
      } else if (id === "N32") {
        // FIX-HP1: the N30 staging cut ~30% of the hero phone at
        // the right frame edge in the bedroom (the win camera sits
        // closer than the warung win camera and the tilted phone
        // spans ~19 deg off-axis against a ~14.7 deg half-FOV).
        // Phone moved left to x 0.55, tilt reduced to -0.25, scale
        // 0.8; camera look moved to x 0 (story.ts hpWin).
        this.phoneCard.position.set(0.55, 1.35 + 0.02 * Math.sin(f / 18), 0.3);
        this.phoneCard.rotation.set(0, 0.1, -0.25 + 0.02 * Math.sin(f / 22));
        this.phoneCard.scale.setScalar(0.8);
        this.phoneThumb.visible = false;
      } else if (id === "N35") {
        // BLOK KAMAR: the phone has dropped onto the mattress, screen
        // up, SALDO 0. FIX (diag round 3): at scale 1 the hero
        // phoneCard (0.55 x 0.95 m, a near-lens macro prop) filled
        // half the frame and its SALDO panel hid behind the blanket.
        // At scale 0.45 it is a 0.25 x 0.43 m phone, propped on the
        // blanket at (-0.4, 0.36, -0.45), tilted ~31 deg toward the
        // lens so the SALDO 0 panel faces the camera. No thumb:
        // nobody is holding it.
        this.phoneCard.position.set(-0.4, 0.36, -0.45);
        this.phoneCard.rotation.set(-Math.PI / 2 + 0.55, 0, 0.25);
        this.phoneCard.scale.setScalar(0.45);
        this.phoneThumb.visible = false;
      } else {
        // Phone raised to y 1.2 (was 1.0): the SALDO panel bottom
        // lands ~1290 px in frame, clear of the Full Ricks subtitle
        // at 1340 px (fix-blank QA: at y 1.0 the panel bottom sat at
        // ~1445 px, so "dari" sat on the panel and would have covered
        // MENANG in win100). Phone top ~245 px, still in frame.
        // BLOK HP/PINJOL macros: N18 x -0.05 (apps), N20 x 0.05
        // (transfer), N40 x 0 (top-up), so the three macro beats
        // read as different framings, not one repeated frame.
        const macroX = id === "N06" ? 0.05 : id === "N18" ? -0.05 : id === "N20" ? 0.05 : 0;
        const macroRotY = id === "N06" ? -0.05 : id === "N18" ? 0.05 : id === "N20" ? -0.05 : 0;
        this.phoneCard.position.set(macroX, 1.2 + 0.02 * Math.sin(f / 15), 0.5);
        this.phoneCard.rotation.set(0, macroRotY, 0.03 * Math.sin(f / 20));
        this.phoneCard.scale.setScalar(1);
        this.phoneThumb.visible = true;
        this.phoneThumb.position.set(0.22, id === "N06" ? -0.54 : -0.52, 0.03);
        this.phoneThumb.rotation.z = id === "N06" ? 0.4 : 0.35;
        // FIX-HP1: in N40 the thumb sat on the last 0 of 500.000;
        // move it down onto the ISI SALDO button.
        if (id === "N40") {
          this.phoneThumb.position.set(0.24, -0.60, 0.03);
          this.phoneThumb.rotation.z = 0.45;
        }
      }
    }
    // ---- cast (old cast, drawPerson billboards) ----
    // BLOK TERAS: the walking debt collector moves across the shot
    // (frame-driven slot x + walk phase, so his legs step instead
    // of freezing mid-stride): N37 far down the street toward the
    // fence, N49/N50 passing far on the street behind Ujangkeju.
    // Billboards yaw to face the camera, so he slides sideways
    // facing the lens, the same convention as every walking figure
    // in this engine.
    let slots = SLOTS[id] ?? [];
    if (id === "N37" || id === "N49" || id === "N50") {
      const w = id === "N37" ? { x0: -4.5, x1: -3.2, a: 3034, b: 3095 } // FIX-TERAS1: inside the cone
        : id === "N49" ? { x0: 1.8, x1: 1.0, a: 4180, b: 4240 } // FIX-TERAS1
        : { x0: 1.6, x1: 1.2, a: 4241, b: 4303 }; // FIX-TERAS3: was 1.8 to 1.2; x-shift alone cannot fix the half-cut collector (see story.ts terasBackC/D note), N50 look rotated +4.6 deg instead, path shortened so he stays clear of Ujangkeju at the end of the shot
      const k = clamp01((f - w.a) / Math.max(1, w.b - w.a));
      const px = w.x0 + (w.x1 - w.x0) * k;
      slots = slots.map((s) => (s.role === "penagih" ? { ...s, x: px, phase: (f - w.a) / 24 } : s));
    }
    // BLOK WARUNG: N44, the friends walk away from the table while
    // the pinjol phone rings (frame-driven slot x + z + walk phase,
    // same convention as the teras collector). Both start behind the
    // table (z -0.6) and walk past its ends toward the camera-right:
    // friend 1 (slot 1) 0.3 -> 1.4, z -0.6 -> 0.3; friend 2 (slot 2)
    // 0.9 -> 1.8, z -0.6 -> -0.4. At the mid (k ~0.5) they stand at
    // (0.85, -0.15) and (1.35, -0.5), depth-separated so they never
    // merge into one blob, inside the ~15 deg cone with margin; by
    // the end of the shot both sit at or just past the right edge,
    // so the motion clip proves the departure and the still shows
    // it. FIX-WARUNG1: the first paths (1.5, 0.3)/(2.1, 0.6) put
    // friend 2 half-cut at the right edge at mid and the pair at
    // the same depth, so they read as one blob.
    if (id === "N44") {
      const paths = [
        { x0: 0.3, x1: 1.4, z0: -0.6, z1: 0.3, a: 3605, b: 3719 },
        { x0: 0.9, x1: 1.8, z0: -0.6, z1: -0.4, a: 3605, b: 3719 },
      ];
      const k = clamp01((f - 3605) / Math.max(1, 3719 - 3605));
      slots = slots.map((s, i) => {
        if (s.role !== "teman") return s;
        const w = paths[i - 1];
        if (!w) return s;
        return { ...s, x: w.x0 + (w.x1 - w.x0) * k, z: w.z0 + (w.z1 - w.z0) * k, phase: (f - w.a) / 24 };
      });
    }
    const camInfo = { pos: cam.position, right: new THREE.Vector3().crossVectors(new THREE.Vector3().subVectors(new THREE.Vector3(c.look[0], c.look[1], c.look[2]), cam.position).normalize(), new THREE.Vector3(0, 1, 0)).normalize(), sun: sunDir };
    const st = stage(slots, phase, f, camInfo);
    this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    this.frustum.setFromProjectionMatrix(this.m4);
    st.places.forEach((p, i) => {
      const a = this.actors[i];
      if (!a) return;
      a.r = this.pool.req(p.key, p.size![0], p.size![1], p.size![2], p.draw);
      const sc = p.scale ?? 1;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z) + (p.yaw ?? 0);
      a.mesh.scale.set(p.mirror ? -sc : sc, sc, sc);
      this.sph.center.set(p.x, p.y + 1.0 * sc, p.z);
      this.sph.radius = 1.3 * sc;
      a.mesh.visible = this.frustum.intersectsSphere(this.sph);
    });
    for (let i = st.places.length; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    st.fx.forEach((p, i) => {
      const fx = this.fxs[i];
      if (!fx) return;
      fx.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      fx.use(p.soft ?? false);
      fx.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) { fx.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0); }
      else fx.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0);
      fx.mesh.scale.set(p.w, p.h, 1);
      fx.mesh.visible = true;
    });
    for (let i = st.fx.length; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    this.actors.forEach((a) => a.bind());
    this.fxs.forEach((x) => x.bind());
    return focusAt(id, f);
  }
}
