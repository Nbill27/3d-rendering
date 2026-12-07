// TRULEK JAWA - Burung yang Dinyatakan Punah 2026 (INFOIN AJA, 60.00 s LOCKED dari VO wowo, 1800 f @ 30 fps, 1080x1920).
// Trulek Jawa (Vanellus macropterus). Channel INFOIN AJA. FULL RICKS style (wowo 2026-12-07 07:32).
// Engine: Remotion + three.js (world.ts / cast.ts / bird.ts), copied from the Kawah Ijen Ricks build.
// VO script (script.md, wowo's own text = FINAL, 129 kata, 11 kalimat). VO wowo DITERIMA 2026-12-07 07:33
// (audio/vo_raw.wav, 58.30 s, Whisper small id, audio/whisper_vo.json, 129 kata terukur, kata terakhir berakhir 57.98 s).
//
// FRAME TABLE REBUILT 2026-12-07 (wowo locked a clean 12-shot board, storyboard_60s_clean.png):
// 12 shots, 1800 frames, 60.00 s, boundaries 0/120/240/360/480/600/750/900/1050/1200/1350/1500/1800.
// Every shot now has a MOVING camera (wowo: "not a slideshow"). One key per shot: the camera
// glides start -> end with glide(u), u = (f - a) / (b - a), so the framing at the mid-shot
// still is the halfway framing. Framing changes via hard cut at shot boundaries only.
// The VO, script, audio and subtitle timings are UNCHANGED and LOCKED (VO array below, Whisper).
// Mid-shot still frames: B01 f60, B02 f180, B03 f300, B04 f420, B05 f540, B06 f675, B07 f825,
// B08 f975, B09 f1125, B10 f1275, B11 f1425, B12 f1650.
// The photo card moved to B10 (f1200-1349, framed sepia 1939 specimen photo, HTML overlay,
// 3D world skipped). The comment question still fades in at f1740 (after the last VO word,
// f1739.4), now over the B12 closing wide; TrulekJawa.tsx owns that overlay.
//
//
export const FPS = 30;
export const TOTAL = 1800;
// Top place/time label (wowo 2026-12-03 22:21): the label shows ONLY in the
// first 4-5 s of the video, then never again. Long text = 5 s, short text =
// 4 s. This label ("JAWA • 1939", 11 chars) is short text, so 4 s = 120 frames.
export const LABEL_FRAMES = 120;
export const SEED = 20261207;
export const D0 = 0; // ground plane y
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
/** reference camera ease: symmetric smootherstep (attack = release) */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };

// ---------------- VO segments (LOCKED, Whisper 2026-12-07) ----------------
export type VoSeg = { id: string; a: number; b: number; text: string };
export const VO: VoSeg[] = [
  { id: "SEG01", a: 0.00, b: 6.72, text: "Trulek Jawa resmi dinyatakan punah dalam pembaruan Daftar Merah Burung 2026 oleh BirdLife International." },
  { id: "SEG02", a: 7.04, b: 11.48, text: "Tapi, bagaimana burung yang pernah hidup di Pulau Jawa ini bisa menghilang?" },
  { id: "SEG03", a: 12.08, b: 17.06, text: "Burung air berkaki panjang ini dulunya menghuni rawa dan delta sungai di pesisir Jawa." },
  { id: "SEG04", a: 17.42, b: 19.68, text: "Namun, keberadaannya semakin sulit ditemukan." },
  { id: "SEG05", a: 20.36, b: 23.98, text: "Catatan terakhir spesimen burung ini berasal dari tahun 1939." },
  { id: "SEG06", a: 25.36, b: 28.36, text: "Sejak saat itu, berbagai survei dan ekspedisi telah dilakukan." },
  { id: "SEG07", a: 28.36, b: 33.04, text: "Bahkan, pencarian selama puluhan tahun tidak berhasil menemukan satu ekor pun." },
  { id: "SEG08", a: 33.44, b: 36.60, text: "Salah satu penyebab utamanya adalah hilangnya habitat." },
  { id: "SEG09", a: 37.20, b: 41.54, text: "Rawa pesisir yang dahulu menjadi rumah mereka berubah menjadi tambak dan lahan pertanian." },
  { id: "SEG10", a: 41.94, b: 44.20, text: "Ditambah gangguan manusia serta perburuan." },
  { id: "SEG11", a: 44.92, b: 47.34, text: "Kini, Trulek Jawa dinyatakan punah." },
  { id: "SEG12", a: 47.90, b: 51.60, text: "Kisah ini menjadi pengingat bahwa ketika habitat terus dihancurkan," },
  { id: "SEG13", a: 51.96, b: 54.72, text: "ada kehidupan yang mungkin tidak akan pernah kita lihat lagi." },
  { id: "SEG14", a: 54.72, b: 57.98, text: "Mari jaga alam, sebelum semuanya terlambat." },
];

export type Phase = "dawn" | "day" | "dusk" | "grey";
export type ShotDef = {
  id: number; a: number; b: number; light: Phase; vo: string; beat: string;
  chars: string; moves: string[]; text?: string;
};
// The `vo` field is advisory only: the SEG id whose words mostly fall in that shot
// (B10 gets SEG05: the card shows the 1939 specimen photo, the SEG05 line).
export const SHOTS: ShotDef[] = [
  // ---- B01 establishing habitat (SEG01, f0-119, 4 s) ----
  { id: 1, a: 0, b: 120, light: "dawn", vo: "SEG01", beat: "Establishing habitat, slow push-in (sunrise marsh, mountain)",
    chars: "none", moves: ["slow push-in", "water ripples", "reeds sway"] },
  // ---- B02 perkenalan Trulek Jawa (SEG01, f120-239, 4 s) ----
  { id: 2, a: 120, b: 240, light: "dawn", vo: "SEG01", beat: "Perkenalan Trulek Jawa, slow push-in (bird walking, full body)",
    chars: "CHAR_TRULEK", moves: ["slow push-in", "bird walks"] },
  // ---- B03 ciri khas, gelambir di paruh (SEG02, f240-359, 4 s) ----
  { id: 3, a: 240, b: 360, light: "dawn", vo: "SEG02", beat: "Ciri khas (gelambir di paruh), dolly-in close-up (face, wattle)",
    chars: "CHAR_TRULEK", moves: ["dolly-in", "bird blinks"] },
  // ---- B04 berjalan di lahan basah (SEG03, f360-479, 4 s) ----
  { id: 4, a: 360, b: 480, light: "dawn", vo: "SEG03", beat: "Berjalan di lahan basah, tracking samping (bird walking, side tracking)",
    chars: "CHAR_TRULEK", moves: ["side tracking", "bird walks"] },
  // ---- B05 setengah tersembunyi di alang-alang (SEG04, f480-599, 4 s) ----
  // B05v2 (wowo 2026-12-07 15:08, "masa nunduknya aneh"): the old peck
  // pose is RETIRED (scored 68 in batch 6, failed twice). The scene
  // concept changes: the bird forages HALF-HIDDEN in the reeds, side
  // profile, low crouched body, head dipping to the water. The visual
  // now MEANS the narration (sentence 4: "keberadaannya semakin sulit
  // ditemukan"): the bird is hard to spot among the reeds.
  { id: 5, a: 480, b: 600, light: "day", vo: "SEG04", beat: "Setengah tersembunyi di alang-alang, close low angle (bird foraging in the reeds, head dipping to the water)",
    chars: "CHAR_TRULEK", moves: ["low push-in", "bird forages", "water ripples", "reeds sway"] },
  // ---- B06 terbang melintasi rawa (SEG05, f600-749, 5 s) ----
  { id: 6, a: 600, b: 750, light: "day", vo: "SEG05", beat: "Terbang melintasi rawa, tracking follow (bird FLYING, wings spread)",
    chars: "CHAR_TRULEK", moves: ["tracking follow", "bird flies", "wings flap"] },
  // ---- B07 kehidupan di habitat aslinya (SEG06, f750-899, 5 s) ----
  { id: 7, a: 750, b: 900, light: "day", vo: "SEG06", beat: "Kehidupan di habitat aslinya, slow pan (multiple birds in wide wetland)",
    chars: "CHAR_TRULEK", moves: ["slow pan", "birds wade"] },
  // ---- B08 perubahan dan kerusakan habitat (SEG07, f900-1049, 5 s) ----
  { id: 8, a: 900, b: 1050, light: "dusk", vo: "SEG07", beat: "Perubahan dan kerusakan habitat, pan reveal (EXCAVATOR on cleared land)",
    chars: "none", moves: ["pan reveal", "excavator arm moves", "dust drifts"] },
  // ---- B09 lahan basah yang menyusut (SEG09, f1050-1199, 5 s) ----
  { id: 9, a: 1050, b: 1200, light: "dusk", vo: "SEG09", beat: "Lahan basah yang menyusut, dolly-out (dry cracked land, distant huts)",
    chars: "none", moves: ["dolly-out", "dry cracked land"] },
  // ---- B10 catatan terakhir 1939 (SEG05, f1200-1349, 5 s) ----
  { id: 10, a: 1200, b: 1350, light: "day", vo: "SEG05", beat: "Catatan terakhir (1939), slow push-in pada foto (framed sepia photo card)",
    chars: "none", moves: ["slow push-in on photo card", "sepia photo"], text: "1939" },
  // ---- B11 kini punah, silhouette (SEG11, f1350-1499, 5 s) ----
  { id: 11, a: 1350, b: 1500, light: "dusk", vo: "SEG11", beat: "Kini, Trulek Jawa telah punah, hold + slight wind (bird SILHOUETTE against orange sunset, reeds swaying)",
    chars: "CHAR_TRULEK", moves: ["near-hold", "reeds sway", "wind"] },
  // ---- B12 pesan penutup (SEG14, f1500-1799, 10 s) ----
  { id: 12, a: 1500, b: 1800, light: "dusk", vo: "SEG14", beat: "Pesan: jaga lahan basah negeri ini, slow pull-out (wide sunset over reflective water)",
    chars: "none", moves: ["slow pull-out", "sunset reflection", "water ripples"] },
];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

// ---------------- the hero bird: position, pose, motion phases ----------------
// The bird billboard is Ricks-oversized (scale ~1.0 = ~2.16 m tall canvas, the bird
// drawing fills ~86% of it, so the bird is ~1.86 m tall on screen, head y ~1.85,
// feet y ~0.05). cast.ts places the hero bird at birdPos(f) with the pose from
// birdPoseAt(f); the walk/forage/flap phases drive the leg, neck and wing cycles.
// Bird path lerps use the same glide(u) as the cameras, so a tracking camera and
// its bird ease in and out together and hold a fixed relative framing.
export const birdPos = (f: number): V3 => {
  const s = shotAt(f);
  const u = glide((f - s.a) / (s.b - s.a));
  switch (s.id) {
    case 2: return [-1.5 + 2.0 * u, 0, 0]; // walks x -1.5 -> +0.5 at z 0
    case 4: return [-3 + 4.0 * u, 0, -1]; // walks x -3 -> +1 at z -1
    case 5: return [0, 0, 0.5]; // foraging in the reeds at (0, 0, 0.5)
    case 6: return [-8 + 16.0 * u, 3.5 + 1.0 * u, -6 - 4.0 * u]; // flies x -8 -> +8, y 3.5 -> 4.5, z -6 -> -10
    case 7: return [0, 0, -4]; // hero bird; the other two are fixed spots in cast.ts
    case 11: return [0, 0, -2]; // silhouette against the sunset
    default: return [0, 0, 0]; // B01/B08/B09/B10/B12: no hero bird
  }
};

export type BirdPose = "stand" | "walk" | "forage" | "fly" | "silhouette" | "idle";
export const birdPoseAt = (f: number): BirdPose => {
  switch (shotAt(f).id) {
    case 2: case 4: return "walk";
    case 3: return "stand"; // face close-up
    case 5: return "forage";
    case 6: return "fly";
    case 11: return "silhouette";
    default: return "idle"; // B01/B07/B08/B09/B10/B12 (B07: birds idle-wade)
  }
};

/** 0..1 walk cycle phase. B02 and B04 only: one full cycle = 30 frames = 2 steps. */
export const walkPhase = (f: number): number => {
  const s = shotAt(f);
  if (s.id === 2) return ((f - 120) / 30) % 1;
  if (s.id === 4) return ((f - 360) / 30) % 1;
  return 0;
};

/** 0..1 forage dip cycle phase. B05 only: one dip per 60 frames = 2 s.
 * B05v2 (wowo 2026-12-07 15:08): the old peck pose is retired, but the
 * dip TIMING stays (the still must catch the beak at the water). The dip
 * ease is k = (1 - cos(phase * 2pi)) / 2, whose BOTTOM (k = 1, head at
 * the water) is at phase 0.5. The phase is shifted +30 frames, so phase
 * 0.5 lands at f540 (and f510 is phase 0, f570 is phase 0), and the
 * mid-shot still catches the dip at its deepest point. The body stays
 * low and level through the whole cycle (bird.ts forageSearch/forageDip
 * share bodyDy 150); only the head and neck move. */
export const foragePhase = (f: number): number => {
  if (shotAt(f).id !== 5) return 0;
  return ((f - 480 + 30) / 60) % 1;
};

/** 0..1 wing flap phase. B06 only: one flap per 12 frames (2.5 Hz).
 * Batch 9 fix 2026-12-07 (wowo 16:47: B06 reads as SWIMMING, not
 * flapping): the old 20-frame symmetric cosine flap with a level body
 * read as a breaststroke glide, so the flap model itself changes
 * (flapModel below): a fast downstroke, a slow folded upstroke, body
 * bob + pitch. The phase is shifted +9 frames, so the mid-shot frame
 * f675 still lands at phase 0 (wings fully UP, full spread), the same
 * hero pose as the scored B06 still; only the bob (-0.11 m) and pitch
 * (-1.5 deg) move the bird slightly at that frame, so the still is
 * re-rendered + re-scored (batch 9), not assumed identical. */
export const flapPhase = (f: number): number => {
  if (shotAt(f).id !== 6) return 0;
  return ((f - 600 + 9) / 12) % 1;
};

/** Powered-flap model for the flying bird (batch 9, wowo 2026-12-07
 * 16:47, "kaya berenang ga ngepakin sayap"). The old model was one
 * symmetric cosine flap per 20 frames: the wings spent as long going
 * up as coming down, at the same spread, and the body stayed perfectly
 * level at constant speed, so the flight read as a breaststroke glide.
 * The new model is a real powered flap, phase-based so it works for
 * any flap rate (B06 uses flapPhase, the B07 distant flyers their own
 * slow phase):
 * - phase 0 = wings fully UP (top of the stroke); 0.4 = wings fully
 *   DOWN (bottom). The DOWNSTROKE (0..0.4) is fast and powerful with
 *   wings fully spread; the UPSTROKE (0.4..1) is slower and the wings
 *   FOLD (primaries tuck, spread 1 -> 0.72 mid-upstroke), so the two
 *   halves of the beat look different instead of mirror images.
 * - wing: 1 = wings up, 0 = wings down. fold: 1 = full spread.
 * - bob (metres, + = up): the body rises on the downstroke (lift) and
 *   dips on the upstroke, peaking just after the wings hit bottom.
 * - pitch (radians, + = nose up): nose up on the downstroke, nose
 *   down on the upstroke. Small on purpose (5 deg): the flight path
 *   itself (birdPos) is unchanged, only the flap animation moves. */
export const flapModel = (ph: number) => {
  const p = ((ph % 1) + 1) % 1;
  let wing: number, fold: number;
  if (p < 0.4) {
    const u = p / 0.4;
    wing = 0.5 * (1 + Math.cos(Math.PI * u));
    fold = 1;
  } else {
    const u = (p - 0.4) / 0.6;
    wing = 0.5 * (1 - Math.cos(Math.PI * u));
    fold = 1 - 0.28 * Math.sin(Math.PI * u);
  }
  const bob = 0.12 * Math.cos(Math.PI * 2 * (p - 0.45));
  const pitch = (5 * Math.PI / 180) * Math.sin(Math.PI * 2 * (p - 0.05));
  return { wing, fold, bob, pitch };
};

// ---------------- camera ----------------
// Grammar (12-shot rebuild 2026-12-07, wowo: "not a slideshow"): every shot has ONE
// moving camera. Each shot is a start Cam -> end Cam pair, interpolated with
// glide(u), u = (f - a) / (b - a). B07 is a pure pan (pos fixed, look sweeps).
// B10 is the photo card: a dummy static framing, the card itself pushes in via
// the HTML overlay. B11 is a near-hold: a very slow push-in, so it reads as a
// hold but is measurably moving. Framing changes ONLY via hard cut at shot
// boundaries. Projection-verified (proj_trulekjawa.py): B02 bird 37% of frame
// height at mid-shot, B03 head ~33% of frame WIDTH (15% of height), B04 bird
// 30% (locked at 35% x), B05 forage extent ~30% with the head at the water and
// the feet above the subtitle line at f540 (batch 6: look y 0.55-0.65),
// B06 wingspan ~30% at f675 (full spread, flap phase 0, fly scale 1.5),
// B07 birds 10-12%
// each plus two flyers in frame, B08 excavator 29% at end (revealed from the
// right edge), B09 huts in frame at f1125, B11 silhouette 34%.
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

const CAMS: Record<number, Key[]> = {
  // B01 push-in, no bird (pure landscape): start (0,6.5,22) look (0,0.5,-8) fov 58 -> end (0,4.5,16) look (0,0.8,-6) fov 56
  // Retention fix 2026-12-07 14:00 (Studio data 7 Des 2026): frame 0
  // needs a FACE, or viewers do not stay (stayed 56.1%, target >65%).
  // The old high camera (y 6.5, z 22) made every ground bird ~12% tall
  // at f0, and a bird close enough to read 20% at f0 would be behind
  // the f60 camera, so the camera comes DOWN to marsh level: start
  // (0,2.6,12) look (0,0.9,-4) fov 56 -> end (0,2.0,9) look (0,0.9,-4)
  // fov 54. Still a slow push-in (board camera type unchanged), still
  // establishing the habitat (sunrise sky, treeline, mountain above the
  // water), but now pushing in TOWARD the foreground lapwing at
  // (0.8, 0, 4) (cast.ts birdB01), ~20% of frame height at f0 growing
  // to ~31% at f60, face visible at both. The bird stands on the shrunk
  // mud disc (5.06 m from (0,-1), under the 5.2 m radius).
  1: move(0, 120, { pos: [0, 2.6, 12], look: [0, 0.9, -4], fov: 56, roll: 0 }, { pos: [0, 2.0, 9], look: [0, 0.9, -4], fov: 54, roll: 0 }),
  // B02 push-in + slight track, bird walks x -1.5 -> +0.5 at z 0: start (-1.5,1.4,5.5) look (0,1.0,0) fov 54 -> end (-0.5,1.2,4.2) look (0.3,1.0,0) fov 52
  2: move(120, 240, { pos: [-1.5, 1.4, 5.5], look: [0, 1.0, 0], fov: 54, roll: 0 }, { pos: [-0.5, 1.2, 4.2], look: [0.3, 1.0, 0], fov: 52, roll: 0 }),
  // B03 dolly-in face close-up: start (0.45,1.0,3.6) look (0.3,1.4,0) fov 38 -> end (0.4,1.1,3.5) look (0.35,1.4,0) fov 40.
  // Batch 8 fix 2026-12-07 (wowo 15:31, changed approach: CAMERA reframe, not another character redraw): the batch 6
  // camera shifted +0.35 m in x to clear the subtitle word "di", but it moved the bird too far left: the head was
  // CROPPED at the left edge at f300 (left edge x 1.1%) and f359 (-6.8%), and the torso ran off the left edge too.
  // The new end camera pulls back (z 3.0 -> 3.5) and widens (fov 37 -> 40), so the whole head clears the left edge
  // by >=5% through the whole dolly-in (verified by projection: head left edge 7.7% / 6.4% / 5.1% at f240/300/359,
  // head width ~33% at f300, still in the 30-40% bar) while the neck stays left of the word "di" (45.6-54.4%,
  // measured Poppins ExtraBold 96px; neck right edge 32.4% at f300). The dolly-in direction is kept (z 3.6 -> 3.5,
  // a shallow push, plus the fov widening). The START camera is unchanged, so f240 framing is identical to batch 6.
  // KNOWN LIMIT (flagged, not fixed here): at f232-263 the subtitle word is "bagaimana" (measured 22.7-77.3% wide)
  // and the neck (right edge ~34% at f240) sits under its first letters for ~1 s. The neck is black and the word is
  // white, so it stays readable, but the text touches the bird. Fixing it needs a NARROWER neck (a character redraw,
  // out of scope for this camera fix) or shrinking the figure below the 30% head-width bar; flagged for wowo.
  3: move(240, 360, { pos: [0.45, 1.0, 3.6], look: [0.3, 1.4, 0], fov: 38, roll: 0 }, { pos: [0.4, 1.1, 3.5], look: [0.35, 1.4, 0], fov: 40, roll: 0 }),
  // B04 side tracking, camera x follows the bird x at a constant offset (pos x = bird x, look x = bird x + 0.5, so the bird holds 35% x): start (-3,1.0,5.5) look (-2.5,0.8,-1) fov 50 -> end (1,1.0,5.5) look (1.5,0.8,-1) fov 50
  4: move(360, 480, { pos: [-3, 1.0, 5.5], look: [-2.5, 0.8, -1], fov: 50, roll: 0 }, { pos: [1, 1.0, 5.5], look: [1.5, 0.8, -1], fov: 50, roll: 0 }),
  // B05 low push-in, bird foraging in the reeds at (0,0,0.5). The camera
  // is UNCHANGED from batch 6 (pulled back and up, look y 0.55-0.65, so
  // the feet clear the subtitle line at ~67% and the head sits mid-frame).
  // B05v2 (wowo 2026-12-07 15:08): only the SCENE changes, not the
  // camera. The bird is now LOW and crouched (body top ~0.98 m, head
  // 0.42 m at the dip), half-hidden by the new reed clumps (world.ts
  // b05ReedsL at (-0.7,0.5) framing the tail side, b05ReedsBack at
  // (-1.3,-0.8) for depth; the head side stays clear, no reeds cross
  // the eye). The beak tip touches the flood water at the dip (canvas
  // y 945, world y ~0.065 m, ground (0.68, 0.17)) with the ripple ring
  // AT the beak; a second small ring sits at the legs so the wading
  // legs read as standing IN the water, not cut off.
  5: move(480, 600, { pos: [1.8, 1.2, 4.0], look: [0, 0.55, 0.5], fov: 50, roll: 0 }, { pos: [1.2, 1.0, 3.2], look: [0, 0.65, 0.5], fov: 48, roll: 0 }),
  // B06 tracking follow, bird flies x -8 -> +8, y 3.5 -> 4.5, z -6 -> -10.
  // Batch 4 fix: fov 55 -> 39 (the bird was ~13 percent of frame height,
  // now ~20 percent) and the look lead tightened from 1.5 m to 1.0 m, so
  // the bird stays framed across the sweep. Start (-8,3.0,1) look
  // (-7,3.5,-6) fov 39 -> end (4,4.0,-1) look (7,4.5,-10) fov 39.
  6: move(600, 750, { pos: [-8, 3.0, 1], look: [-7, 3.5, -6], fov: 39, roll: 0 }, { pos: [4, 4.0, -1], look: [7, 4.5, -10], fov: 39, roll: 0 }),
  // B07 slow pan, camera FIXED pos (0,2.5,12) fov 58, look sweeps (-6,1.0,-6) -> (6,1.0,-6)
  7: move(750, 900, { pos: [0, 2.5, 12], look: [-6, 1.0, -6], fov: 58, roll: 0 }, { pos: [0, 2.5, 12], look: [6, 1.0, -6], fov: 58, roll: 0 }),
  // B08 pan reveal, excavator at (14,0,-6): start (4,2.5,8) look (8,1.0,-8) fov 56 -> end (7,2.5,6) look (14,1.5,-6) fov 56.
  // Batch 5 fix 2026-12-07: the pan ran f900-1050, so at the mid-shot
  // frame f975 the camera was only 50 percent through (glide 0.5) and the
  // excavator sat at x ~91 percent, mostly off-frame, with no boom or
  // bucket visible. The pan now completes at f1000 and HOLDS to f1049:
  // at f975 glide(0.75) = 0.896, the camera is ~90 percent toward the
  // end framing and the excavator is near centre. But the pan fix alone
  // was NOT enough: the excavator arm is 5.9 m long (teeth at local x
  // 4.575) and points across the narrow portrait frame, so the boom tip
  // projected to x 104.7 percent and the bucket to x 124 percent even
  // with the body centred. Two changes together fix it: (a) the arm is
  // FOLDED into a parked pose (boom up to 1.0 rad, stick tucked, bucket
  // near the body, teeth at local x 3.425) so the machine is ~4.8 m
  // long; (b) the end camera pulls back to (7,2.5,6) fov 56 so the
  // whole machine fits (teeth edge x ~97.6 percent, counterweight
  // x ~41.8 percent, height ~21.6 percent at f1049). Verified by
  // projection in proj_trulekjawa.py before the code was changed.
  8: move(900, 1000, { pos: [4, 2.5, 8], look: [8, 1.0, -8], fov: 56, roll: 0 }, { pos: [7, 2.5, 6], look: [14, 1.5, -6], fov: 56, roll: 0 }),
  // B09 dolly-out. Batch 4 fix: the huts were ~28 degrees off-axis, out
  // of frame by angle; the huts moved to x -8..-12 (world.ts) and the end
  // camera now looks left (-2,0.5,-12) with fov 60, so the huts are
  // inside the dolly-out frame at f1125. Start (0,1.5,6) look (0,0.5,-10)
  // fov 50 -> end (0,3.5,14) look (-2,0.5,-12) fov 60.
  9: move(1050, 1200, { pos: [0, 1.5, 6], look: [0, 0.5, -10], fov: 50, roll: 0 }, { pos: [0, 3.5, 14], look: [-2, 0.5, -12], fov: 60, roll: 0 }),
  // B10 photo card: 3D world skipped (HTML overlay). Dummy static framing; the card itself pushes in via the overlay.
  10: [{ f: 1200, s: () => ({ pos: [0, 2, 14], look: [0, 0.8, 0], fov: 58 }) }],
  // B11 near-hold, very slow push-in so it reads as a hold but is measurably moving, bird silhouette at (0,0,-2): start (0,1.2,3.8) look (0,1.0,-2) fov 50 -> end (0,1.25,3.5) look (0,1.05,-2) fov 50
  11: move(1350, 1500, { pos: [0, 1.2, 3.8], look: [0, 1.0, -2], fov: 50, roll: 0 }, { pos: [0, 1.25, 3.5], look: [0, 1.05, -2], fov: 50, roll: 0 }),
  // B12 pull-out. Batch 4 fix: the end camera is raised and pulled back
  // (0,5,18, look (0,1.2,-14)) so the pull-out shows more reflective
  // water and less mud in the foreground. Start (0,2.0,8) look (0,1.0,-10)
  // fov 56 -> end (0,5.0,18) look (0,1.2,-14) fov 60.
  12: move(1500, 1800, { pos: [0, 2.0, 8], look: [0, 1.0, -10], fov: 56, roll: 0 }, { pos: [0, 5.0, 18], look: [0, 1.2, -14], fov: 60, roll: 0 }),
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
 *  Ricks uses shallow focus as a rule, and a large soft foreground in wides: the
 *  big foreground reed layer blurs while the subject stays sharp. Focus tracks the
 *  shot subject; B02/B04/B06 track the moving bird. B10 is the photo card: no 3D
 *  world, so cInf 0. */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 5, focus: () => [0.8, 1.0, 4] }, // B01 the bird at (0.8, 0, 4): was [0, 0.5, -8], the background marsh, so the bird sat ~12 m in front of the focus plane and blurred as the camera pushed in (wowo 17:51, "ko burungnya blur"); the bird is fixed in B01, so a fixed focus point on it is correct, like B03/B05
  { f: 120, cInf: 6, focus: (f) => { const p = birdPos(f); return [p[0], 1.0, p[2]]; } }, // B02 the walking bird
  { f: 240, cInf: 6, focus: () => [0, 1.4, 0] }, // B03 the bird face
  { f: 360, cInf: 5, focus: (f) => { const p = birdPos(f); return [p[0], 1.0, p[2]]; } }, // B04 the walking bird
  { f: 480, cInf: 6, focus: () => [0, 0.3, 0.5] }, // B05 the foraging bird
  { f: 600, cInf: 5, focus: (f) => birdPos(f) }, // B06 the flying bird
  { f: 750, cInf: 5, focus: () => [0, 1, -4] }, // B07 the wetland birds
  { f: 900, cInf: 5, focus: () => [14, 1.5, -6] }, // B08 the excavator
  { f: 1050, cInf: 5, focus: () => [0, 0.5, -10] }, // B09 the dry land
  { f: 1200, cInf: 0 }, // B10 photo card: no 3D world
  { f: 1350, cInf: 6, focus: () => [0, 1, -2] }, // B11 the silhouette
  { f: 1500, cInf: 5, focus: () => [0, 1, -10] }, // B12 the sunset water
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
