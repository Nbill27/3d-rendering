// 350 TAHUN - Benarkah Indonesia Dijajah Belanda 350 Tahun? (INFOIN AJA, 73.00 s LOCKED from VO wowo, 2190 f @ 30 fps, 1080x1920).
// Channel INFOIN AJA. FULL RICKS style (wowo 2026-12-07 07:32).
// Engine: Remotion + three.js (world.ts / cast.ts / people.ts), copied from the Trulek Jawa Ricks build.
// VO script (script.md, wowo's own text = FINAL, 158 kata, 13 kalimat). VO wowo DITERIMA 2026-12-06 12:00
// (audio/mix.wav, 71.45 s, Whisper small id, audio/whisper_mix.json, 158 kata terukur, kata terakhir berakhir 70.96 s).
//
// FRAME TABLE 2026-12-08 (24 shots, 2190 frames, 73.00 s; storyboard STORYBOARD.md):
// boundaries 0/66/134/202/310/431/522/601/731/809/936/1013/1091/1163/1260/1343/1448/1521/1586/1691/1777/1879/1979/2130/2190.
// Every shot has a MOVING camera (wowo: "not a slideshow"). One key per shot: the camera
// glides start -> end with glide(u), u = (f - a) / (b - a), so the framing at the mid-shot
// still is the halfway framing. Framing changes via hard cut at shot boundaries only.
// The VO, script, audio and subtitle timings are UNCHANGED and LOCKED (VO array below, Whisper).
// Mid-shot still frames: S01 f33, S02 f100, S03 f168, S04 f256, S05 f370, S06 f476, S07 f561,
// S08 f666, S09 f770, S10 f872, S11 f974, S12 f1052, S13 f1127, S14 f1211, S15 f1301,
// S16 f1395, S17 f1484, S18 f1553, S19 f1638, S20 f1734, S21 f1828, S22 f1929, S23 f2054, S24 f2160.
// No photo card in this video (no real photo is used); the "BUKAN 350 TAHUN" stamp in S20 is
// a rubber stamp drawn from code. The comment question fades in at f2130 (after the last VO word,
// f2129), over the S24 end card; Tahun350.tsx owns that overlay.
//
export const FPS = 30;
export const TOTAL = 2190;
export const SEED = 20261208;
export const D0 = 0; // ground plane y
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
/** reference camera ease: symmetric smootherstep (attack = release) */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };

// ---------------- VO segments (LOCKED, Whisper 2026-12-06) ----------------
export type VoSeg = { id: string; a: number; b: number; text: string };
export const VO: VoSeg[] = [
  { id: "SEG01", a: 0.00, b: 4.44, text: "Dalam buku pelajaran kita, Indonesia dijajah Belanda selama 350 tahun." },
  { id: "SEG02", a: 5.08, b: 6.70, text: "Tapi... benarkah begitu?" },
  { id: "SEG03", a: 7.48, b: 14.32, text: "Cerita ini bermula pada tahun 1596, ketika ekspedisi Belanda yang dipimpin Cornelis de Houtman tiba di Banten." },
  { id: "SEG04", a: 14.84, b: 16.90, text: "Awalnya mereka datang untuk berdagang rempah-rempah." },
  { id: "SEG05", a: 17.36, b: 24.34, text: "Kemudian, pada tahun 1602, VOC didirikan dan mulai memperluas monopoli serta kekuasaannya di Nusantara." },
  { id: "SEG06", a: 25.02, b: 26.94, text: "Tapi ada satu hal yang sering terlupakan." },
  { id: "SEG07", a: 26.94, b: 30.62, text: "Saat itu, Indonesia belum menjadi satu negara seperti sekarang." },
  { id: "SEG08", a: 31.16, b: 36.32, text: "Nusantara terdiri dari banyak kerajaan dan kesultanan. Belanda juga tidak langsung menguasai semuanya." },
  { id: "SEG09", a: 36.90, b: 41.96, text: "Ada wilayah yang lebih dahulu jatuh, sementara wilayah lain masih melawan hingga awal abad ke-20." },
  { id: "SEG10", a: 42.66, b: 52.82, text: "Jadi, angka 350 tahun lebih merupakan gambaran panjangnya sejarah kolonialisme Belanda, bukan berarti seluruh Indonesia dijajah secara bersamaan selama 350 tahun." },
  { id: "SEG11", a: 53.66, b: 59.20, text: "Kesimpulannya, sejarah Indonesia ternyata jauh lebih kompleks daripada satu angka di buku pelajaran." },
  { id: "SEG12", a: 59.62, b: 65.92, text: "Karena sejarah bukan cuma soal berapa lama kita dijajah, tetapi juga tentang bagaimana rakyat Nusantara terus melawan." },
  { id: "SEG13", a: 66.56, b: 70.96, text: "Menurutmu, fakta sejarah Indonesia apa lagi yang perlu kita ketahui? Tulis di komentar." },
];

export type Phase = "dawn" | "day" | "dusk" | "grey";
export type ShotDef = {
  id: number; a: number; b: number; light: Phase; vo: string; beat: string;
  chars: string; moves: string[]; text?: string;
};
// The `vo` field is advisory only: the SEG id whose words mostly fall in that shot.
export const SHOTS: ShotDef[] = [
  // ---- S01 textbook, giant 350 (SEG01, f0-65, 2.2 s) ----
  { id: 1, a: 0, b: 66, light: "day", vo: "SEG01", beat: "Textbook close-up, giant 350 on the page, slow push-in (hook: the number from frame 0)",
    chars: "none", moves: ["slow push-in", "page light"], text: "350" },
  // ---- S02 presenter with book (SEG01, f66-133, 2.2 s) ----
  { id: 2, a: 66, b: 134, light: "day", vo: "SEG01", beat: "Pull back to the presenter holding the book in the classroom",
    chars: "PRESENTER", moves: ["pull back", "presenter looks at book"] },
  // ---- S03 question beat (SEG02, f134-201, 2.2 s) ----
  { id: 3, a: 134, b: 202, light: "day", vo: "SEG02", beat: "Presenter looks up, eyebrow raised, big ? pops (question beat)",
    chars: "PRESENTER", moves: ["near-hold", "eyebrow raise", "? pops"] },
  // ---- S04 open sea, VOC ship (SEG03, f202-309, 3.6 s) ----
  { id: 4, a: 202, b: 310, light: "dawn", vo: "SEG03", beat: "Open sea at dawn, three-masted VOC ship sails in, slow push-in",
    chars: "none", moves: ["slow push-in", "ship sails", "waves", "gulls"] },
  // ---- S05 Banten landing (SEG03, f310-430, 4.0 s) ----
  { id: 5, a: 310, b: 431, light: "dawn", vo: "SEG03", beat: "Banten harbor, de Houtman steps ashore, tracking right",
    chars: "DEHOUTMAN", moves: ["tracking right", "de Houtman steps ashore", "workers watch"] },
  // ---- S06 spice market (SEG04, f431-521, 3.0 s) ----
  { id: 6, a: 431, b: 522, light: "day", vo: "SEG04", beat: "Spice market, trader pours nutmeg onto the scales, dolly-in",
    chars: "TRADER", moves: ["dolly-in", "spices pour", "market sway"] },
  // ---- S07 VOC charter (SEG05, f522-600, 2.6 s) ----
  { id: 7, a: 522, b: 601, light: "grey", vo: "SEG05", beat: "Charter document, quill signs, wax seal stamps, slow push-in",
    chars: "MERCHANT", moves: ["slow push-in", "quill signs", "seal stamps"] },
  // ---- S08 map, monopoly spreads (SEG05, f601-730, 4.3 s) ----
  { id: 8, a: 601, b: 731, light: "day", vo: "SEG05", beat: "Map of Nusantara, VOC flags pop in one by one, pull-out",
    chars: "none", moves: ["pull-out", "flags pop", "routes draw"] },
  // ---- S09 archive beat (SEG06, f731-808, 2.6 s) ----
  { id: 9, a: 731, b: 809, light: "grey", vo: "SEG06", beat: "Archive room, presenter holds up one finger, near-hold",
    chars: "PRESENTER", moves: ["near-hold", "finger up", "dust beam"] },
  // ---- S10 many kingdoms (SEG07, f809-935, 4.2 s) ----
  { id: 10, a: 809, b: 936, light: "day", vo: "SEG07", beat: "Map splits into many kingdoms, each with its own crown, dolly-out",
    chars: "none", moves: ["dolly-out", "regions split", "crowns appear"] },
  // ---- S11 kingdoms close-up (SEG08, f936-1012, 2.5 s) ----
  { id: 11, a: 936, b: 1013, light: "day", vo: "SEG08", beat: "Three palaces, sultan in gold, slow pan",
    chars: "SULTAN", moves: ["slow pan", "banners wave"] },
  // ---- S12 partial control (SEG08, f1013-1090, 2.6 s) ----
  { id: 12, a: 1013, b: 1091, light: "day", vo: "SEG08", beat: "Map again, only coastal spots shaded Dutch blue, pull-out",
    chars: "none", moves: ["pull-out", "shading reveals"] },
  // ---- S13 a fort falls (SEG09, f1091-1162, 2.4 s) ----
  { id: 13, a: 1091, b: 1163, light: "dusk", vo: "SEG09", beat: "Coastal fort at dusk, flag lowers, smoke, slow push-in",
    chars: "OFFICIAL", moves: ["slow push-in", "flag lowers", "smoke drifts"] },
  // ---- S14 jungle resistance (SEG09, f1163-1259, 3.2 s) ----
  { id: 14, a: 1163, b: 1260, light: "day", vo: "SEG09", beat: "Jungle clearing, fighters advance with keris, tracking left",
    chars: "FIGHTERS", moves: ["tracking left", "fighters advance", "torches flicker"] },
  // ---- S15 timeline, 349 (SEG10, f1260-1342, 2.7 s) ----
  { id: 15, a: 1260, b: 1343, light: "grey", vo: "SEG10", beat: "Timeline wall 1596 to 1945, 349 lights up, slow push-in",
    chars: "none", moves: ["slow push-in", "span lights up"], text: "349" },
  // ---- S16 long history (SEG10, f1343-1447, 3.5 s) ----
  { id: 16, a: 1343, b: 1448, light: "grey", vo: "SEG10", beat: "Timeline stretches, small scenes flicker along it, slow pan",
    chars: "none", moves: ["slow pan", "scenes flicker"] },
  // ---- S17 map lights up, part 1 (SEG10, f1448-1520, 2.4 s) ----
  { id: 17, a: 1448, b: 1521, light: "day", vo: "SEG10", beat: "Map lights up region by region, slowly, near-hold",
    chars: "none", moves: ["near-hold", "regions light up"] },
  // ---- S18 map lights up, part 2 (SEG10, f1521-1585, 2.1 s) ----
  { id: 18, a: 1521, b: 1586, light: "day", vo: "SEG10", beat: "Last regions light up, whole map lit at once, pull-out",
    chars: "none", moves: ["pull-out", "map fully lit"] },
  // ---- S19 return to the textbook (SEG11, f1586-1690, 3.5 s) ----
  { id: 19, a: 1586, b: 1691, light: "day", vo: "SEG11", beat: "Classroom again, presenter slowly closes the textbook, push-in",
    chars: "PRESENTER", moves: ["slow push-in", "book closes"] },
  // ---- S20 BUKAN 350 TAHUN stamp (SEG11, f1691-1776, 2.8 s) ----
  { id: 20, a: 1691, b: 1777, light: "day", vo: "SEG11", beat: "Rubber stamp slams on the book cover: BUKAN 350 TAHUN, near-hold",
    chars: "PRESENTER", moves: ["near-hold", "stamp slams"], text: "BUKAN 350 TAHUN" },
  // ---- S21 resistance montage, flag (SEG12, f1777-1878, 3.4 s) ----
  { id: 21, a: 1777, b: 1879, light: "dawn", vo: "SEG12", beat: "Fighters raise the red-and-white flag on a hill at sunrise, push-in",
    chars: "FIGHTERS", moves: ["slow push-in", "flag rises", "crowd cheers"] },
  // ---- S22 crowd and sunrise (SEG12, f1879-1978, 3.3 s) ----
  { id: 22, a: 1879, b: 1979, light: "dawn", vo: "SEG12", beat: "Crowd of many people facing the sunrise, mural behind, pull-out",
    chars: "CROWD", moves: ["pull-out", "sunrise glow"] },
  // ---- S23 presenter asks (SEG13, f1979-2129, 5.0 s) ----
  { id: 23, a: 1979, b: 2130, light: "day", vo: "SEG13", beat: "Presenter faces camera, gestures to the viewer, near-hold",
    chars: "PRESENTER", moves: ["near-hold", "gestures", "nods"] },
  // ---- S24 end card, loop to the book (tail, f2130-2189, 2.0 s) ----
  { id: 24, a: 2130, b: 2190, light: "day", vo: "SEG13", beat: "End card: the question + INFOIN AJA mark fade in over the classroom, static hold",
    chars: "none", moves: ["static hold", "question fades in"] },
];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

// ---------------- characters: position, pose, motion phases ----------------
// Characters are Ricks-oversized billboards (cast.ts BODY geometry, 600 x 1000
// units at SU 0.00216, so scale 1 is a 2.16 m tall billboard; the drawing
// fills ~85 percent of the canvas height, about 1.85 m on screen). People
// paths lerp with the same glide(u) as the cameras, so a tracking camera and
// its character ease in and out together and hold a fixed relative framing.
export type CharRole = "presenter" | "dehoutman" | "trader" | "merchant" | "sultan" | "fighter" | "official" | "crowd";
export type CharPose = "stand" | "look" | "point" | "walk" | "pour" | "sign" | "advance" | "raise" | "close" | "ask" | "idle";
export type CharSlot = { role: CharRole; pose: CharPose; x: number; y: number; z: number; scale?: number; mirror?: boolean };

/** character slots per shot: the cast.ts stage() places exactly these. */
export const charSlots = (f: number): CharSlot[] => {
  const s = shotAt(f);
  const u = glide((f - s.a) / (s.b - s.a));
  switch (s.id) {
    case 2: return [{ role: "presenter", pose: "look", x: 0.4, y: 0, z: 0, scale: 1 }];
    case 3: return [{ role: "presenter", pose: "point", x: 0.4, y: 0, z: 0, scale: 1 }];
    case 5: return [
      { role: "dehoutman", pose: "walk", x: -2.5 + 3.5 * u, y: 0, z: 0, scale: 1 },
      // Batch 1c fix: the third worker (x 0.9) was half out of frame
      // right in S05; the two workers now stand at x 0.0 and 0.5, clear
      // of the frame edge and clear of the ship.
      { role: "trader", pose: "stand", x: 0.0, y: 0, z: -0.5, scale: 0.95 },
      { role: "trader", pose: "stand", x: 0.5, y: 0, z: 0.5, scale: 0.9, mirror: true },
    ];
    case 6: return [
      { role: "trader", pose: "pour", x: -0.9, y: 0, z: 0, scale: 1 },
      // Batch 1c fix: the merchant (x 1.0) stood half-hidden behind the
      // scales post; now at x 1.3, clear of the post and in frame.
      { role: "merchant", pose: "stand", x: 1.3, y: 0, z: -0.5, scale: 1 },
    ];
    case 7: return [];
    case 9: return [{ role: "presenter", pose: "point", x: 0.4, y: 0, z: 0, scale: 1 }];
    case 11: return [{ role: "sultan", pose: "stand", x: 0.8, y: 0, z: -1.5, scale: 1.05 }];
    case 13: return [{ role: "official", pose: "stand", x: 0.6, y: 0, z: -2.0, scale: 1 }];
    case 14: return [
      { role: "fighter", pose: "advance", x: -2.5 + 3.0 * u, y: 0, z: 0.5, scale: 1 },
      { role: "fighter", pose: "advance", x: -3.5 + 3.0 * u, y: 0, z: -0.8, scale: 0.95 },
      { role: "fighter", pose: "advance", x: -1.5 + 3.0 * u, y: 0, z: -1.5, scale: 0.9 },
    ];
    case 19: return [{ role: "presenter", pose: "close", x: 0.4, y: 0, z: 0, scale: 1 }];
    case 20: return [];
    case 21: return [
      { role: "fighter", pose: "raise", x: -0.9, y: 2.05, z: -2.2, scale: 1 },
      { role: "fighter", pose: "raise", x: 0.9, y: 2.05, z: -2.2, scale: 0.95 },
    ];
    case 22: return [
      // Batch 1c fix: the five characters spanned x -1.8..1.8 (3.6 m) but
      // the S22 camera at mid-shot only framed 2.28 m wide, so the outer
      // two (trader, merchant) were cropped and only 3 read. Now they
      // span x -1.0..1.5 and the camera pulls back further (see CAMS 22),
      // so all five fit; the sultan at x 0.5 also clears the hill flag
      // pole at x 0, which used to run through his crown.
      { role: "trader", pose: "stand", x: -1.0, y: 0, z: 2.0, scale: 1 },
      { role: "fighter", pose: "stand", x: -0.5, y: 0, z: 2.0, scale: 1 },
      { role: "sultan", pose: "stand", x: 0.5, y: 0, z: 2.0, scale: 1 },
      { role: "presenter", pose: "stand", x: 1.0, y: 0, z: 2.0, scale: 1 },
      { role: "merchant", pose: "stand", x: 1.5, y: 0, z: 2.0, scale: 0.95, mirror: true },
    ];
    case 23: return [{ role: "presenter", pose: "ask", x: 0.4, y: 0, z: 0, scale: 1 }];
    default: return [];
  }
};

/** 0..1 walk cycle phase: one full cycle = 30 frames = 2 steps. S05 de Houtman
 *  steps ashore, S14 fighters advance. */
export const walkPhase = (f: number): number => {
  const s = shotAt(f);
  if (s.id === 5 || s.id === 14) return ((f - s.a) / 30) % 1;
  return 0;
};

/** 0..1 finger-raise phase (S09): the finger rises f740-770, holds to the cut. */
export const pointPhase = (f: number): number => {
  const s = shotAt(f);
  if (s.id !== 9) return 0;
  return smooth((f - 740) / 30);
};

/** 0..1 stamp slam phase (S20): the stamp comes down f1700-1720, hits at f1720
 *  (mid-shot still f1734 catches the stamped cover), holds to the cut. */
export const stampPhase = (f: number): number => {
  const s = shotAt(f);
  if (s.id !== 20) return 0;
  return smooth((f - 1700) / 20);
};

/** 0..1 flag-rise phase (S21): the flag rises f1790-1860, full height at the end. */
export const flagPhase = (f: number): number => {
  const s = shotAt(f);
  if (s.id !== 21) return 0;
  return smooth((f - 1790) / 70);
};

/** Idle breathing: a slow scale pulse (about one breath per 3 s, plus or
 *  minus 0.8 percent), so a standing character is never a frozen cutout.
 *  The scale lives on the Place (not the pool key), so breathing never
 *  re-renders the canvas. */
export const breathe = (f: number, seed: number) => 1 + 0.008 * Math.sin((f / 30) * (Math.PI * 2 / 3) + seed);

// ---------------- camera ----------------
// Grammar (Trulek 12-shot board, wowo: "not a slideshow"): every shot has ONE
// moving camera. Each shot is a start Cam -> end Cam pair, interpolated with
// glide(u), u = (f - a) / (b - a). S24 is a static hold (the end card).
// Framing changes ONLY via hard cut at shot boundaries. Projection-verified
// (proj_350tahun.py): presenter ~35% of frame height at mid-shot, ship ~30%
// at S04 end, map fills the frame in S08/S10/S12/S17/S18, timeline fills the
// frame in S15/S16, stamp ~40% wide at S20.
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const T = (f: number) => f / FPS;
/** push-in factor since f0: the subject grows ~rate per frame (rate 0 = frozen) */
export const pushK = (f: number, f0: number, rate: number) => Math.exp(-rate * Math.max(0, f - f0));
/** dolly push: camera slides toward the look point by factor k */
export const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });

/** one moving camera per shot: glide from start Cam to end Cam across the shot */
const move = (a: number, b: number, start: Cam, end: Cam): Key[] => [
  { f: a, s: () => start },
  { f: a, dur: b - a, s: () => end },
];

// Environment anchors (world.ts): classroom at (0,0,0), sea/ship at (0,0,-6),
// harbor at (0,0,-2), market at (0,0,0), charter desk at (0,0,0), map wall at
// (0,0,-4), archive at (0,0,0), fort at (0,0,-6), jungle at (0,0,-2), timeline
// wall at (0,0,-4), hill at (0,0,-4), crowd ground at (0,0,0). Every environment
// is its own group at the origin, gated visible per shot in world.ts update();
// the cameras below are framed per environment, not per world position.
const CAMS: Record<number, Key[]> = {
  // S01 textbook close-up: the book on the desk at (0, 0.9, 0.2), "350" on the page.
  // Batch 1e approach change (new approach, not a tweak): the hook is now
  // a straight top-down 2D card of the open book, nearly overhead, so the
  // frame is rug + desk + book only and the empty orange floor that filled
  // the top 30% of the 1d still is cropped out. The "350" (0.95 m wide)
  // spans 74% of the frame at the start and 87% at the end.
  1: move(0, 66, { pos: [0, 3.3, 0.9], look: [0, 0.95, 0.2], fov: 50, roll: 0 }, { pos: [0, 3.1, 0.5], look: [0, 0.95, 0.2], fov: 48, roll: 0 }),
  // S02 pull back to the presenter at (0.4, 0, 0), book on the desk.
  2: move(66, 134, { pos: [0, 1.4, 2.4], look: [0, 0.9, 0], fov: 48, roll: 0 }, { pos: [-0.5, 1.6, 5.0], look: [0.4, 1.0, 0], fov: 52, roll: 0 }),
  // S03 near-hold on the presenter face, tiny push-in.
  3: move(134, 202, { pos: [-0.3, 1.5, 4.6], look: [0.4, 1.1, 0], fov: 50, roll: 0 }, { pos: [-0.2, 1.5, 4.2], look: [0.4, 1.1, 0], fov: 50, roll: 0 }),
  // S04 sea + ship: ship sails x -8 -> +2 at z -6, camera pushes in toward it.
  4: move(202, 310, { pos: [-6, 2.5, 10], look: [-4, 1.5, -6], fov: 56, roll: 0 }, { pos: [-2, 2.0, 7], look: [0, 1.5, -6], fov: 54, roll: 0 }),
  // S05 harbor tracking right, de Houtman walks x -2.5 -> +1 at z 0.
  5: move(310, 431, { pos: [-3.5, 1.4, 5.5], look: [-2, 1.0, 0], fov: 52, roll: 0 }, { pos: [0.5, 1.4, 5.5], look: [1.5, 1.0, 0], fov: 52, roll: 0 }),
  // S06 market dolly-in to the spice table at (0, 0.8, 0).
  // Batch 1e approach change: the 3D scale is cut (see world.ts), so the
  // camera moves in (end z 5.0 to 4.4) on the trader, the merchant and the
  // spice baskets; the bottom cobble band shrinks with it.
  6: move(431, 522, { pos: [-1.8, 1.6, 6.0], look: [0, 0.9, 0], fov: 56, roll: 0 }, { pos: [-1.0, 1.4, 4.4], look: [0, 0.9, 0], fov: 54, roll: 0 }),
  // S07 charter desk close-up, seal at (-0.45, 0.9, 0.55), VOC on the doc.
  // Steep top-down push-in (batch 1 fix: the old shallow camera foreshortened
  // the document and the merchant billboard blocked the desk; the merchant is
  // removed from S07, hands only per the storyboard).
  // Batch 1d fix: the camera sat so close that the document (1.5 m wide)
  // was wider than the frame and the quill/candle at the desk edges fell
  // outside it; the camera pulls back (z 2.0-1.5 to 2.4-1.9) so the whole
  // desk set reads, and the props moved inward (see world.ts).
  7: move(522, 601, { pos: [0, 2.5, 2.4], look: [-0.15, 0.9, 0.35], fov: 55, roll: 0 }, { pos: [0, 2.2, 1.9], look: [-0.15, 0.9, 0.35], fov: 52, roll: 0 }),
  // S08 map wall at z -4 (portrait, 5.2 x 6.5, centre y 3.25), pull-out from close to wide.
  8: move(601, 731, { pos: [0, 1.8, 2.0], look: [0, 2.8, -4], fov: 50, roll: 0 }, { pos: [0, 2.2, 5.5], look: [0, 2.8, -4], fov: 56, roll: 0 }),
  // S09 archive near-hold on the presenter at (0.4, 0, 0).
  9: move(731, 809, { pos: [-0.3, 1.4, 4.2], look: [0.4, 1.05, 0], fov: 50, roll: 0 }, { pos: [-0.2, 1.4, 3.8], look: [0.4, 1.05, 0], fov: 50, roll: 0 }),
  // S10 kingdoms map, dolly-out.
  10: move(809, 936, { pos: [0, 1.8, 2.5], look: [0, 2.8, -4], fov: 50, roll: 0 }, { pos: [0, 2.2, 5.5], look: [0, 2.8, -4], fov: 56, roll: 0 }),
  // S11 palaces, slow pan left to right.
  // Batch 1d fix: the pan camera at z 5.0 put the side palaces (x +-3) at
  // the frame edges at mid-pan, so they read as fragments; the camera
  // pulls back to z 6.5 and widens to fov 56, and looks higher (y 1.6),
  // so all three palaces read whole and less foreground grass shows.
  11: move(936, 1013, { pos: [0, 1.6, 6.5], look: [-3, 1.6, -4], fov: 56, roll: 0 }, { pos: [0, 1.6, 6.5], look: [3, 1.6, -4], fov: 56, roll: 0 }),
  // S12 partial-control map, pull-out.
  12: move(1013, 1091, { pos: [0, 1.8, 2.8], look: [0, 2.8, -4], fov: 50, roll: 0 }, { pos: [0, 2.2, 5.5], look: [0, 2.8, -4], fov: 56, roll: 0 }),
  // S13 fort at (0, 0, -6), flag at (0, 3, -6), slow push-in.
  13: move(1091, 1163, { pos: [-2, 2.0, 6], look: [0, 2.0, -6], fov: 54, roll: 0 }, { pos: [-1, 1.8, 4.5], look: [0, 2.2, -6], fov: 52, roll: 0 }),
  // S14 jungle tracking left, fighters advance x -2.5 -> +0.5 at z 0.5.
  14: move(1163, 1260, { pos: [-3.25, 1.4, 5.5], look: [-2.25, 1.0, 0], fov: 52, roll: 0 }, { pos: [-0.25, 1.4, 5.5], look: [0.25, 1.0, 0], fov: 52, roll: 0 }),
  // S15 timeline wall at z -4, push-in to the 349 span.
  15: move(1260, 1343, { pos: [0, 1.6, 3.0], look: [0, 1.5, -4], fov: 50, roll: 0 }, { pos: [0, 1.6, 2.0], look: [0, 1.5, -4], fov: 48, roll: 0 }),
  // S16 timeline pan left to right along the wall.
  16: move(1343, 1448, { pos: [0, 1.6, 2.5], look: [-3, 1.5, -4], fov: 50, roll: 0 }, { pos: [0, 1.6, 2.5], look: [3, 1.5, -4], fov: 50, roll: 0 }),
  // S17 map near-hold.
  // Batch 1d fix: this camera sat closer (z 3.8-3.5) than the S08 end
  // (z 5.5), so "BANTEN" at the map's left edge clipped; it pulls back
  // to z 4.6-4.3 so the whole map, including the left edge, is in frame.
  17: move(1448, 1521, { pos: [0, 2.0, 4.6], look: [0, 2.8, -4], fov: 52, roll: 0 }, { pos: [0, 2.0, 4.3], look: [0, 2.8, -4], fov: 52, roll: 0 }),
  // S18 map pull-out.
  18: move(1521, 1586, { pos: [0, 2.0, 3.5], look: [0, 2.8, -4], fov: 52, roll: 0 }, { pos: [0, 2.2, 5.5], look: [0, 2.8, -4], fov: 56, roll: 0 }),
  // S19 classroom push-in to the book on the desk.
  19: move(1586, 1691, { pos: [-0.5, 1.6, 5.0], look: [0.4, 1.0, 0], fov: 52, roll: 0 }, { pos: [0, 1.4, 3.0], look: [0, 0.9, 0], fov: 50, roll: 0 }),
  // S20 stamp near-hold on the book cover.
  // Batch 1e approach change (new approach, not a tweak): the cover
  // (1.64 m wide) was wider than the frame at z 2.0-1.8, so the title
  // "SEJARAH INDONESIA" clipped at both edges. The camera now pulls back
  // to z 4.4-4.0 at fov 52: all four cover corners project inside the
  // frame at start, mid and end (worst case x 8.4-91.6%), the title spans
  // x 22-78%, the stamp text spans x 19-81%, the book centre stays at
  // (50, 49) and the lifted stamp at (50, 36). The proj CAMS[20] entry
  // is updated to match. The camera still sits above the stamp (y 2.6
  // vs the stamp at y 1.55), so the stamp reads from above.
  20: move(1691, 1777, { pos: [0, 2.6, 4.4], look: [0, 0.95, 0.2], fov: 52, roll: 0 }, { pos: [0, 2.6, 4.0], look: [0, 0.95, 0.2], fov: 52, roll: 0 }),
  // S21 hill + flag at (0, 0, -4), push-in.
  21: move(1777, 1879, { pos: [-2, 2.0, 8], look: [0, 2.0, -4], fov: 54, roll: 0 }, { pos: [-1, 1.8, 6], look: [0, 2.5, -4], fov: 52, roll: 0 }),
  // S22 crowd pull-out.
  // Batch 1c fix: the five characters spanned x -1.8..1.8 (3.6 m) but the
  // pull-out camera at mid-shot was only 4.25 m away (frame width
  // 2.28 m), so the outer two were cropped and only 3 read. The
  // characters now span x -1.0..1.5 and the camera pulls back further
  // (z 5.5-10.0), so all five plus the second crowd row fit in frame.
  22: move(1879, 1979, { pos: [0, 1.8, 5.5], look: [0, 1.2, 0], fov: 52, roll: 0 }, { pos: [0, 2.4, 10.0], look: [0, 1.2, -2], fov: 56, roll: 0 }),
  // S23 presenter near-hold, tiny push-in.
  23: move(1979, 2130, { pos: [-0.3, 1.5, 4.6], look: [0.4, 1.1, 0], fov: 50, roll: 0 }, { pos: [-0.2, 1.5, 4.2], look: [0.4, 1.1, 0], fov: 50, roll: 0 }),
  // S24 end card: static hold.
  24: [{ f: 2130, s: () => ({ pos: [-0.3, 1.5, 4.6], look: [0.4, 1.1, 0], fov: 50 }) }],
};
export const camAt = (id: number, f: number): Cam => run(CAMS[id], f);
/** frame at which the current key's move has finished (for picking views per key, not per frame) */
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

// ---------------- lens: depth of field ----------------
/** cInf = blur-disc radius in px at 1080x1920 for things at infinity; 0 = all sharp.
 *  Focus tracks the shot subject; S01/S07/S20 focus the book/seal on the desk,
 *  S02/S03/S09/S19/S23 focus the presenter, S04/S05 focus the ship and de Houtman,
 *  S08/S10/S12/S15/S16/S17/S18 focus the map/timeline wall, S13 the fort,
 *  S14/S21/S22 the fighters/crowd. */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 5, focus: () => [0, 0.95, 0.2] }, // S01 the textbook
  { f: 66, cInf: 5, focus: () => [0.4, 1.0, 0] }, // S02 the presenter
  { f: 134, cInf: 6, focus: () => [0.4, 1.1, 0] }, // S03 the presenter face
  { f: 202, cInf: 5, focus: (f) => { const u = glide((f - 202) / 108); return [-8 + 10 * u, 1.5, -6]; } }, // S04 the ship
  { f: 310, cInf: 5, focus: (f) => { const u = glide((f - 310) / 121); return [-2.5 + 3.5 * u, 1.0, 0]; } }, // S05 de Houtman
  { f: 431, cInf: 5, focus: () => [0, 0.8, 0] }, // S06 the spice table (batch 1e: the scale is cut, the table is the subject)
  { f: 522, cInf: 6, focus: () => [-0.15, 0.9, 0.35] }, // S07 the charter seal
  { f: 601, cInf: 5, focus: () => [0, 2.8, -4] }, // S08 the map
  { f: 731, cInf: 5, focus: () => [0.4, 1.1, 0] }, // S09 the presenter
  { f: 809, cInf: 5, focus: () => [0, 2.8, -4] }, // S10 the kingdoms map
  { f: 936, cInf: 5, focus: () => [1.2, 1.0, -0.5] }, // S11 the sultan
  { f: 1013, cInf: 5, focus: () => [0, 2.8, -4] }, // S12 the map
  { f: 1091, cInf: 5, focus: () => [0, 2.2, -6] }, // S13 the fort flag
  { f: 1163, cInf: 5, focus: (f) => { const u = glide((f - 1163) / 97); return [-2.5 + 3.0 * u, 1.0, 0.5]; } }, // S14 the lead fighter
  { f: 1260, cInf: 5, focus: () => [0, 1.5, -4] }, // S15 the timeline
  { f: 1343, cInf: 5, focus: () => [0, 1.5, -4] }, // S16 the timeline
  { f: 1448, cInf: 5, focus: () => [0, 2.8, -4] }, // S17 the map
  { f: 1521, cInf: 5, focus: () => [0, 2.8, -4] }, // S18 the map
  { f: 1586, cInf: 5, focus: () => [0, 0.9, 0] }, // S19 the textbook
  { f: 1691, cInf: 6, focus: () => [0, 0.9, 0] }, // S20 the stamp
  { f: 1777, cInf: 5, focus: () => [0, 2.5, -4] }, // S21 the flag
  { f: 1879, cInf: 5, focus: () => [0, 1.2, 0] }, // S22 the crowd
  { f: 1979, cInf: 5, focus: () => [0.4, 1.1, 0] }, // S23 the presenter
  { f: 2130, cInf: 5, focus: () => [0.4, 1.1, 0] }, // S24 the end card
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};
export { T };
