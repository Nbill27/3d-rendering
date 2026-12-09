// VOC DAGANG ATAU MENJAJAH? (INFOIN AJA, 76.00 s LOCKED from wowo's Kira VO,
// 2280 f @ 30 fps, 1080x1920). Channel INFOIN AJA. FULL RICKS style
// (wowo 2026-12-07 07:32). Engine: Remotion + three.js (world.ts / cast.ts
// / people.ts), copied from the Ujangkeju Ricks build.
// Script (script.md, LOCKED, 14 VO lines, 157 words). VO wowo
// (audio/vo_raw.wav, 75.46 s, Kira) Whisper-verified 2026-12-09
// (audio/whisper_vo.json, 18 segments, 157 Whisper words aligned to 157
// script words by lock_frames.py). Hook line 1 is the Contrarian Flip
// version; lines play in script order (no swap).
//
// FRAME TABLE 2026-12-09 LOCKED (21 shots, 2280 frames, 76.00 s;
// storyboard STORYBOARD.md):
// boundaries 0/85/178/326/470/585/702/756/886/939/1103/1235/1289/1368/1546/1613/1716/1878/2021/2116/2231/2280.
// Every shot has a mostly STATIC camera with a slow Ken Burns drift (Ricks
// standard: not a slideshow, not constant gliding). Framing changes ONLY
// via hard cut at shot boundaries.
// Mid-shot still frames: S01 f42, S02 f131, S03 f252, S04 f398, S05 f527, S06 f643, S07 f729, S08 f821, S09 f912, S10 f1021, S11 f1169, S12 f1262, S13 f1328, S14 f1457, S15 f1579, S16 f1664, S17 f1797, S18 f1949, S19 f2068, S20 f2173, S21 f2255.
// Label "MALUKU • 1602" first 4.47 s only (f0-134), then gone. The closing CTA fades in at f2258
// (after the last word ends f2257), over the S21 end card; Voc.tsx owns that overlay.
// Shot numbers follow STORYBOARD.md (locked). CHARACTER_BIBLE.md and
// ENVIRONMENT_BIBLE.md number some shots one lower (their S03/S07/S09/S11
// are the storyboard S04/S08/S10/S12); the storyboard wins wherever they
// disagree, and the character appearances below use storyboard numbers.
// Acting: old cast design (round bean head, half-closed eyes, no nose,
// ink outline, volumed body, real hands); min 3 purposeful environment
// movements per shot, background and props moving from the first second.
//
export const FPS = 30;
export const TOTAL = 2280;
export const SEED = 20261209;
export const D0 = 0; // ground plane y
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
/** reference camera ease: symmetric smootherstep (attack = release) */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };

// ---------------- VO segments (LOCKED, wowo's VO Whisper timings) ----------------
export type VoSeg = { id: string; a: number; b: number; text: string };
export const VO: VoSeg[] = [
  { id: "SEG01", a: 0.00, b: 5.70, text: "Katanya Belanda datang ke Indonesia cuma buat dagang. Salah, perusahaan mereka datang bawa tentara sendiri." },
  { id: "SEG02", a: 6.20, b: 10.64, text: "Rempah dibeli murah di Maluku, dijual sampai tujuh belas kali lipat di Eropa." },
  { id: "SEG03", a: 11.12, b: 15.34, text: "Pelakunya bukan kerajaan, tapi perusahaan dagang bernama VOC." },
  { id: "SEG04", a: 15.98, b: 19.20, text: "Belanda datang 1596, awalnya cuma mau dagang." },
  { id: "SEG05", a: 19.80, b: 25.20, text: "1602 enam perusahaan kecil digabung jadi VOC, monopoli dua puluh satu tahun." },
  { id: "SEG06", a: 25.20, b: 31.04, text: "VOC boleh berperang, bikin perjanjian, membangun benteng, bahkan mencetak uang sendiri." },
  { id: "SEG07", a: 31.54, b: 36.46, text: "Ibukota di Jayakarta, 1619 direbut dan diganti nama jadi Batavia." },
  { id: "SEG08", a: 37.08, b: 42.72, text: "Pala, fuli, dan cengkih, tiga rempah yang cuma tumbuh di Maluku, dikunci habis-habisan." },
  { id: "SEG09", a: 43.20, b: 51.16, text: "Puncaknya di Banda, 1621, dari lima belas ribu warga Banda, hanya sekitar seribu yang tersisa demi monopoli pala." },
  { id: "SEG10", a: 51.89, b: 56.94, text: "Dari dagang, jadi monopoli. Dari monopoli, jadi penguasa lewat perang dan penaklukan." },
  { id: "SEG11", a: 57.48, b: 62.16, text: "Hampir dua ratus tahun VOC berkuasa, sampai bangkrut dan bubar 1799." },
  { id: "SEG12", a: 63.02, b: 67.22, text: "Utang dan wilayahnya diambil alih pemerintah Belanda 1800." },
  { id: "SEG13", a: 67.50, b: 70.28, text: "Jadi VOC itu dagang atau menjajah?" },
  { id: "SEG14", a: 70.78, b: 75.24, text: "Menurutmu, perusahaan sebesar itu boleh punya tentara sendiri atau tidak? Tulis di komentar." },
];

export type Phase = "dawn" | "day" | "dusk" | "grey";
export type ShotDef = {
  id: number; a: number; b: number; light: Phase; vo: string; beat: string;
  chars: string; moves: string[]; text?: string;
};
// The `vo` field is advisory only: the SEG id whose words mostly fall in that shot.
export const SHOTS: ShotDef[] = [
  // ---- S01 hook, giant 17x over nutmeg (f0-84, 2.83 s) ----
  { id: 1, a: 0, b: 85, light: "day", vo: "SEG01", beat: "HOOK. Giant gold 17x over a nutmeg and mace close-up, warm light, dark textured background, label MALUKU 1602 first 4.47 s",
    chars: "none", moves: ["near-hold", "17x pulses once", "nutmeg turns slowly"], text: "17x" },
  // ---- S02 flip, VOC soldiers march (f85-177, 3.10 s) ----
  { id: 2, a: 85, b: 178, light: "day", vo: "SEG01", beat: "FLIP. VOC soldiers in dark blue march with rifles, VOC flag above, cannon behind; DAGANG? crossed out, replaced by MENJAJAH?",
    chars: "TENTARA VOC (background, silhouette)", moves: ["near-hold", "flag waves", "text swaps"], text: "DAGANG? MENJAJAH?" },
  // ---- S03 spice route map Maluku to Europe (f178-325, 4.93 s) ----
  { id: 3, a: 178, b: 326, light: "day", vo: "SEG02", beat: "3D sea map: Maluku lower right, VOC fluyt sails upper left to Europe, gold route line draws itself, 17x appears at the Europe end",
    chars: "none", moves: ["slow tracking follows the ship", "route draws", "waves roll"], text: "17x" },
  // ---- S04 not a kingdom, a company (f326-469, 4.80 s) ----
  { id: 4, a: 326, b: 470, light: "day", vo: "SEG03", beat: "VOC flag (orange-white-blue, monogram) waves on a pole; below it a trade table with scales, coins, spice sacks; PEDAGANG MALUKU points at the flag, puzzled",
    chars: "PEDAGANG MALUKU", moves: ["near-hold", "pedagang points", "shakes head"] },
  // ---- S05 Dutch arrive 1596 (f470-584, 3.83 s) ----
  { id: 5, a: 470, b: 585, light: "dawn", vo: "SEG04", beat: "Wide shot, four Dutch sailing ships dock at Banten harbour, wooden pier, pepper sacks, local traders welcome them; big 1596 in the corner, morning sky",
    chars: "PEDAGANG MALUKU, PELAUT BELANDA (background)", moves: ["slow tracking right", "ships dock", "sails lower"], text: "1596" },
  // ---- S06 six small companies (f585-701, 3.90 s) ----
  { id: 6, a: 585, b: 702, light: "day", vo: "SEG05", beat: "Six small ships from six towns (Amsterdam, Middelburg, Delft, Rotterdam, Hoorn, Enkhuizen) sail together, each with its own town flag, clearly small",
    chars: "none", moves: ["wide slow push-in", "ships close ranks", "waves roll"] },
  // ---- S07 merged into one VOC, 21-year monopoly (f702-755, 1.80 s) ----
  { id: 7, a: 702, b: 756, light: "day", vo: "SEG05", beat: "The six small ships merge into ONE big VOC ship with the monogram flag, far bigger than before; a big charter seal 21 TAHUN appears beside it, red stamp",
    chars: "none", moves: ["near-hold", "ships merge", "seal appears"], text: "21 TAHUN" },
  // ---- S08 fort and treaty (f756-885, 4.33 s) ----
  { id: 8, a: 756, b: 886, light: "day", vo: "SEG06", beat: "VOC fort 3D by the sea, cannon on the wall; in front a treaty table: PEJABAT VOC and RAJA MALUKU sign the document, red wax seal",
    chars: "PEJABAT VOC, RAJA MALUKU", moves: ["near-hold", "pejabat signs", "raja nods"] },
  // ---- S09 minting their own money (f886-938, 1.77 s) ----
  { id: 9, a: 886, b: 939, light: "day", vo: "SEG06", beat: "Close-up of PEJABAT VOC hand holding a gold VOC-monogram coin, more coins falling onto a pile, coin press and coin stacks behind, gold glint",
    chars: "PEJABAT VOC (hand only)", moves: ["near-hold on the coin", "coin drops", "glint"] },
  // ---- S10 Jayakarta 1619 becomes Batavia (f939-1102, 5.47 s) ----
  { id: 10, a: 939, b: 1103, light: "dusk", vo: "SEG07", beat: "Wide shot of Jayakarta town by the river, VOC ships dock, then the same town rebuilt: new fort, VOC flag, BATAVIA sign put up, big 1619, golden evening light",
    chars: "PELAUT BELANDA (background)", moves: ["slow tracking right", "town rebuilds", "sign goes up"], text: "1619 BATAVIA" },
  // ---- S11 three spices (f1103-1234, 4.40 s) ----
  { id: 11, a: 1103, b: 1235, light: "day", vo: "SEG08", beat: "Close-up of three spices in a row on dark wood: brown nutmeg, red-orange mace, dark clove buds, each with a small label: PALA, FULI, CENGKIH, warm side light",
    chars: "none", moves: ["slow tracking left to right", "spices pass"], text: "PALA FULI CENGKIH" },
  // ---- S12 locked away (f1235-1288, 1.80 s) ----
  { id: 12, a: 1235, b: 1289, light: "day", vo: "SEG08", beat: "A wooden spice chest closes and is locked with a big VOC-monogram padlock, chains around it; PEJABAT VOC holds the key, smiling; behind, one nutmeg tree falls",
    chars: "PEJABAT VOC", moves: ["near-hold", "chest closes", "padlock locks"] },
  // ---- S13 Banda 1621, fleet arrives (f1289-1367, 2.63 s) ----
  { id: 13, a: 1289, b: 1368, light: "grey", vo: "SEG09", beat: "Wide shot of the Banda islands from the sea: smoking Gunung Api volcano behind, green island, then a VOC fleet (13 ships) approaches, full sails, sky darkens, tension",
    chars: "none", moves: ["slow push-in toward the fleet", "sky darkens", "smoke rises"], text: "1621" },
  // ---- S14 empty village, population counter (f1368-1545, 5.93 s) ----
  { id: 14, a: 1368, b: 1546, light: "grey", vo: "SEG09", beat: "TWIST. Empty Banda village: leaf-roofed houses with no one, an overturned boat on the beach, one nutmeg tree alone; a big counter in the middle: 15.000 changes to 1.000. No graphic violence, no blood; absence only",
    chars: "none", moves: ["static hold", "counter counts down", "waves roll"], text: "15.000 1.000" },
  // ---- S15 from trade to monopoly (f1546-1612, 2.23 s) ----
  { id: 15, a: 1546, b: 1613, light: "day", vo: "SEG10", beat: "Three panels in one shot (hard wipe): trade scales, then the monopoly padlock, then the Maluku map with the VOC seal on it; colour warms to cold",
    chars: "none", moves: ["static", "wipe to padlock", "wipe to sealed map"] },
  // ---- S16 from monopoly to ruler (f1613-1715, 3.43 s) ----
  { id: 16, a: 1613, b: 1716, light: "day", vo: "SEG10", beat: "VOC fort, cannon fires (white smoke, no victims visible), VOC flag above; below, a Nusantara map with small VOC forts appearing one by one",
    chars: "none", moves: ["slow pull-out", "cannon fires", "forts appear"] },
  // ---- S17 almost two hundred years, bankrupt 1799 (f1716-1877, 5.40 s) ----
  { id: 17, a: 1716, b: 1878, light: "dusk", vo: "SEG11", beat: "A giant timeline 1602 to 1799 crosses the frame, a VOC ship sails above it, then cracks and sinks slowly, the timeline breaks at 1799, big dim 1799, light fades",
    chars: "none", moves: ["slow tracking right", "ship sails", "ship cracks and sinks"], text: "1799" },
  // ---- S18 taken over 1800 (f1878-2020, 4.77 s) ----
  { id: 18, a: 1878, b: 2021, light: "grey", vo: "SEG12", beat: "Office desk: VOC documents stacked, the Dutch government stamp (1800) pressed on them, the VOC flag lowered and the Dutch flag raised on the Batavia pole, cold office light",
    chars: "PEJABAT VOC (hand only)", moves: ["near-hold", "stamp presses", "flags swap"], text: "1800" },
  // ---- S19 trade or colonise? (f2021-2115, 3.17 s) ----
  { id: 19, a: 2021, b: 2116, light: "grey", vo: "SEG13", beat: "Big question card in the middle: DAGANG on the left (gold, scales) and MENJAJAH? on the right (dark red, cannon), a big question mark in the middle, dark textured background",
    chars: "none", moves: ["static hold", "question mark pulses"] },
  // ---- S20 may a company have its own army? (f2116-2230, 3.83 s) ----
  { id: 20, a: 2116, b: 2231, light: "day", vo: "SEG14", beat: "Medium shot: PEJABAT VOC stands before a row of VOC soldiers (background, silhouette), then the camera turns to PEDAGANG MALUKU looking at the camera, shrugging, asking with his expression; two worlds in one frame",
    chars: "PEJABAT VOC, PEDAGANG MALUKU, TENTARA VOC (background)", moves: ["near-hold", "turn to the pedagang", "shoulders rise"] },
  // ---- S21 end card, CTA (f2231-2279, 1.63 s) ----
  { id: 21, a: 2231, b: 2280, light: "dusk", vo: "SEG14", beat: "End card over the Maluku sea at dusk: Tulis di komentar. in big text + INFOIN AJA mark, fade in; a small VOC ship sails slowly in the distance, looping back to the sea of shot 2, warm dusk light",
    chars: "none", moves: ["static hold", "CTA fades in"] },
];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

// ---------------- characters: position, pose, motion phases ----------------
// Characters are Ricks-oversized billboards (cast.ts BODY geometry, 600 x 1000
// units at SU 0.00216, so scale 1 is a 2.16 m tall billboard; the drawing
// fills ~85 percent of the canvas height, about 1.85 m on screen). People
// paths lerp with the same glide(u) as the cameras, so a tracking camera and
// its character ease in and out together and hold a fixed relative framing.
export type CharRole = "pedagang" | "pejabat" | "raja" | "pelaut" | "tentara";
export type CharPose = "point" | "greet" | "ask" | "sign" | "signSit" | "coin" | "lock" | "stand" | "haul" | "carry" | "march";
export type CharSlot = { role: CharRole; pose: CharPose; x: number; y: number; z: number; scale?: number; mirror?: boolean };

/** character slots per shot: the cast.ts stage() places exactly these. */
export const charSlots = (f: number): CharSlot[] => {
  const s = shotAt(f);
  switch (s.id) {
    case 2: return [
      { role: "tentara", pose: "march", x: -1.2, y: 0, z: -0.5, scale: 0.95 },
      { role: "tentara", pose: "march", x: 0, y: 0, z: -0.7, scale: 0.95 },
      { role: "tentara", pose: "march", x: 1.2, y: 0, z: -0.5, scale: 0.95 },
    ];
    case 4: return [{ role: "pedagang", pose: "point", x: 0.4, y: 0, z: 0, scale: 1 }];
    case 5: return [
      { role: "pedagang", pose: "greet", x: -0.6, y: 0, z: 0, scale: 1 },
      { role: "pelaut", pose: "haul", x: 1.1, y: 0, z: -0.5, scale: 0.9 },
      { role: "pelaut", pose: "carry", x: 1.7, y: 0, z: -0.8, scale: 0.9 },
    ];
    case 8: return [
      { role: "pejabat", pose: "sign", x: -0.5, y: 0, z: 0, scale: 1 },
      { role: "raja", pose: "signSit", x: 0.9, y: 0, z: -0.3, scale: 1 },
    ];
    case 9: return [{ role: "pejabat", pose: "coin", x: 0, y: 0, z: 0, scale: 1 }];
    case 10: return [{ role: "pelaut", pose: "stand", x: 1.4, y: 0, z: -0.6, scale: 0.9 }];
    case 12: return [{ role: "pejabat", pose: "lock", x: 0, y: 0, z: 0, scale: 1 }];
    case 20: return [
      { role: "pejabat", pose: "stand", x: -0.9, y: 0, z: -0.3, scale: 1 },
      { role: "tentara", pose: "march", x: -1.6, y: 0, z: -1.0, scale: 0.9 },
      { role: "tentara", pose: "march", x: -1.2, y: 0, z: -1.2, scale: 0.9 },
      { role: "pedagang", pose: "ask", x: 0.7, y: 0, z: 0, scale: 1 },
    ];
    default: return [];
  }
};

/** Idle breathing: a slow scale pulse (about one breath per 3 s, plus or
 *  minus 0.8 percent), so a standing character is never a frozen cutout.
 *  The scale lives on the Place (not the pool key), so breathing never
 *  re-renders the canvas. */
export const breathe = (f: number, seed: number) => 1 + 0.008 * Math.sin((f / 30) * (Math.PI * 2 / 3) + seed);

// ---------------- locked phases (frame offsets from shot start, locked_table.json) ----------------
/** 0..1 seal phase (S07): the 21 TAHUN seal stamps in f707-722 (offsets 5-20). */
export const sealPhase = (f: number): number => {
  const s = shotAt(f);
  if (s.id !== 7) return 0;
  return smooth((f - (s.a + 5)) / 15);
};
/** 0..1 counter phase (S14): the population counter runs 15.000 to 1.000 f1378-1474 (offsets 10-106). */
export const counterPhase = (f: number): number => {
  const s = shotAt(f);
  if (s.id !== 14) return 0;
  return smooth((f - (s.a + 10)) / 96);
};
/** 0..1 cannon phase (S16): the fort cannon fires f1667-1678 (offsets 54-65). */
export const cannonPhase = (f: number): number => {
  const s = shotAt(f);
  if (s.id !== 16) return 0;
  return smooth((f - (s.a + 54)) / 11);
};
/** 0..1 stamp phase (S18): the 1800 government stamp presses f1969-2017 (offsets 91-139). */
export const stampPhase = (f: number): number => {
  const s = shotAt(f);
  if (s.id !== 18) return 0;
  return smooth((f - (s.a + 91)) / 48);
};

// ---------------- camera ----------------
// Grammar (Ricks standard, wowo: "not a slideshow" but mostly static): every
// shot has ONE near-hold camera with a slow Ken Burns drift (tiny push-in or
// a slow tracking move on the travelling shots). Each shot is a start Cam -> end
// Cam pair, interpolated with glide(u), u = (f - a) / (b - a), so the framing
// at the mid-shot still is the halfway framing. Framing changes ONLY via hard
// cut at shot boundaries. S19 and S21 are static holds (the question card
// and the end card).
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

/** one near-hold camera per shot: glide from start Cam to end Cam across the shot */
const move = (a: number, b: number, start: Cam, end: Cam): Key[] => [
  { f: a, s: () => start },
  { f: a, dur: b - a, s: () => end },
];

// Environment anchors (world.ts): every environment is its own group at the
// origin, gated visible per shot in world.ts update(); the cameras below are
// framed per environment, not per world position. The spice table is at
// (0, 0.9, 0), the treaty table at (0, 0.8, 0), the coin pile at (0, 0.9, 0),
// the chest at (0, 0.5, 0), the counter at (0, 1.2, 0), the question card
// at (0, 1.1, 0), the timeline at (0, 1.0, 0).
const CAMS: Record<number, Key[]> = {
  // S01 hook: near-hold tiny push-in on the giant 17x and the nutmeg close-up.
  1: move(0, 85, { pos: [0, 1.0, 2.6], look: [0, 1.0, 0], fov: 44, roll: 0 }, { pos: [0, 1.0, 2.4], look: [0, 1.0, 0], fov: 44, roll: 0 }),
  // S02 soldiers: near-hold tiny push-in on the marching row.
  2: move(85, 178, { pos: [0, 1.2, 5.5], look: [0, 1.0, 0], fov: 50, roll: 0 }, { pos: [0, 1.2, 5.1], look: [0, 1.0, 0], fov: 50, roll: 0 }),
  // S03 map: slow tracking following the ship from Maluku to Europe.
  3: move(178, 326, { pos: [-2.5, 1.4, 5.0], look: [-1.0, 0.8, 0], fov: 52, roll: 0 }, { pos: [1.5, 1.4, 5.0], look: [1.0, 0.8, 0], fov: 52, roll: 0 }),
  // S04 flag + pedagang: near-hold tiny push-in.
  4: move(326, 470, { pos: [-0.3, 1.2, 3.6], look: [0, 1.0, 0], fov: 50, roll: 0 }, { pos: [-0.2, 1.2, 3.3], look: [0, 1.0, 0], fov: 50, roll: 0 }),
  // S05 harbour: slow tracking right following the ships in.
  5: move(470, 585, { pos: [-3.0, 1.4, 5.5], look: [-1.5, 1.0, 0], fov: 54, roll: 0 }, { pos: [0.5, 1.4, 5.5], look: [1.0, 1.0, 0], fov: 54, roll: 0 }),
  // S06 six ships: wide slow push-in.
  6: move(585, 702, { pos: [0, 1.6, 7.0], look: [0, 1.0, 0], fov: 52, roll: 0 }, { pos: [0, 1.6, 6.2], look: [0, 1.0, 0], fov: 52, roll: 0 }),
  // S07 one big ship + seal: near-hold tiny push-in on the seal.
  7: move(702, 756, { pos: [0, 1.2, 3.2], look: [0, 1.1, 0], fov: 48, roll: 0 }, { pos: [0, 1.2, 3.0], look: [0, 1.1, 0], fov: 48, roll: 0 }),
  // S08 fort + treaty table: near-hold tiny push-in.
  8: move(756, 886, { pos: [-0.4, 1.2, 4.2], look: [0, 1.0, 0], fov: 52, roll: 0 }, { pos: [-0.3, 1.2, 3.9], look: [0, 1.0, 0], fov: 52, roll: 0 }),
  // S09 coin: near-hold on the coin in the hand.
  9: move(886, 939, { pos: [0, 1.0, 2.2], look: [0, 1.0, 0], fov: 44, roll: 0 }, { pos: [0, 1.0, 2.0], look: [0, 1.0, 0], fov: 44, roll: 0 }),
  // S10 Batavia: slow tracking right, then near-hold on the BATAVIA sign.
  10: move(939, 1103, { pos: [-3.0, 1.6, 6.0], look: [-1.0, 1.2, 0], fov: 54, roll: 0 }, { pos: [0, 1.6, 5.0], look: [0.5, 1.2, 0], fov: 54, roll: 0 }),
  // S11 spices: slow tracking left to right past the three spices.
  11: move(1103, 1235, { pos: [-1.5, 1.0, 3.0], look: [-0.8, 0.8, 0], fov: 48, roll: 0 }, { pos: [1.5, 1.0, 3.0], look: [0.8, 0.8, 0], fov: 48, roll: 0 }),
  // S12 chest: near-hold tiny push-in on the padlock.
  12: move(1235, 1289, { pos: [0, 1.0, 2.8], look: [0, 0.9, 0], fov: 48, roll: 0 }, { pos: [0, 1.0, 2.6], look: [0, 0.9, 0], fov: 48, roll: 0 }),
  // S13 Banda: slow push-in toward the approaching fleet.
  13: move(1289, 1368, { pos: [0, 1.8, 8.0], look: [0, 1.2, 0], fov: 52, roll: 0 }, { pos: [0, 1.8, 6.5], look: [0, 1.2, 0], fov: 52, roll: 0 }),
  // S14 empty village: static hold, then tiny push-in on the counter.
  14: move(1368, 1546, { pos: [0, 1.2, 5.0], look: [0, 1.0, 0], fov: 50, roll: 0 }, { pos: [0, 1.2, 4.6], look: [0, 1.1, 0], fov: 50, roll: 0 }),
  // S15 three panels: static, wipe between panels (world.ts).
  15: move(1546, 1613, { pos: [0, 1.1, 3.4], look: [0, 1.0, 0], fov: 48, roll: 0 }, { pos: [0, 1.1, 3.2], look: [0, 1.0, 0], fov: 48, roll: 0 }),
  // S16 fort: slow pull-out from the fort to the Nusantara map.
  16: move(1613, 1716, { pos: [0, 1.4, 3.5], look: [0, 1.2, 0], fov: 50, roll: 0 }, { pos: [0, 1.8, 6.5], look: [0, 1.0, 0], fov: 54, roll: 0 }),
  // S17 timeline: slow tracking right following the timeline.
  17: move(1716, 1878, { pos: [-3.0, 1.2, 5.0], look: [-1.5, 1.0, 0], fov: 52, roll: 0 }, { pos: [2.0, 1.2, 5.0], look: [1.5, 1.0, 0], fov: 52, roll: 0 }),
  // S18 stamp: near-hold tiny push-in on the 1800 stamp.
  18: move(1878, 2021, { pos: [0, 1.1, 2.8], look: [0, 1.0, 0], fov: 46, roll: 0 }, { pos: [0, 1.1, 2.6], look: [0, 1.0, 0], fov: 46, roll: 0 }),
  // S19 question card: static hold.
  19: [{ f: 2021, s: () => ({ pos: [0, 1.1, 3.4], look: [0, 1.0, 0], fov: 48 }) }],
  // S20 two worlds: near-hold tiny push-in on the pedagang.
  20: move(2116, 2231, { pos: [-0.4, 1.2, 3.6], look: [0.2, 1.0, 0], fov: 52, roll: 0 }, { pos: [-0.3, 1.2, 3.3], look: [0.2, 1.0, 0], fov: 52, roll: 0 }),
  // S21 end card: static hold over the dusk sea.
  21: [{ f: 2231, s: () => ({ pos: [0, 1.2, 5.5], look: [0, 1.1, 0], fov: 52 }) }],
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
 *  Focus tracks the shot subject; close-ups focus the character head or the
 *  prop, wide shots focus the ship or the town. */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 5, focus: () => [0, 1.0, 0] }, // S01 nutmeg + 17x
  { f: 85, cInf: 5, focus: () => [0, 1.0, 0] }, // S02 soldiers
  { f: 178, cInf: 5, focus: () => [0, 0.8, 0] }, // S03 the ship on the map
  { f: 326, cInf: 6, focus: () => [0.4, 1.6, 0] }, // S04 pedagang face
  { f: 470, cInf: 5, focus: () => [0, 1.0, 0] }, // S05 harbour ships
  { f: 585, cInf: 5, focus: () => [0, 1.0, 0] }, // S06 six ships
  { f: 702, cInf: 6, focus: () => [0, 1.1, 0] }, // S07 big ship + seal
  { f: 756, cInf: 5, focus: () => [-0.5, 1.1, 0] }, // S08 pejabat signing
  { f: 886, cInf: 6, focus: () => [0, 1.0, 0] }, // S09 coin
  { f: 939, cInf: 5, focus: () => [0, 1.2, 0] }, // S10 Batavia town
  { f: 1103, cInf: 6, focus: () => [0, 0.8, 0] }, // S11 spices
  { f: 1235, cInf: 6, focus: () => [0, 0.9, 0] }, // S12 padlock
  { f: 1289, cInf: 5, focus: () => [0, 1.2, 0] }, // S13 Banda fleet
  { f: 1368, cInf: 5, focus: () => [0, 1.2, 0] }, // S14 counter
  { f: 1546, cInf: 5, focus: () => [0, 1.0, 0] }, // S15 panels
  { f: 1613, cInf: 5, focus: () => [0, 1.2, 0] }, // S16 fort
  { f: 1716, cInf: 5, focus: () => [0, 1.0, 0] }, // S17 timeline
  { f: 1878, cInf: 6, focus: () => [0, 1.0, 0] }, // S18 stamp
  { f: 2021, cInf: 5, focus: () => [0, 1.1, 0] }, // S19 question card
  { f: 2116, cInf: 18, focus: () => [0.7, 1.6, 0] }, // S20 pedagang face (pejabat + soldiers behind go soft)
  { f: 2231, cInf: 5, focus: () => [0, 1.1, 0] }, // S21 end card sea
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
