// TRULEK JAWA - Burung yang Dinyatakan Punah 2026 (INFOIN AJA, 60.00 s LOCKED dari VO wowo, 1800 f @ 30 fps, 1080x1920).
// Trulek Jawa (Vanellus macropterus). Channel INFOIN AJA. FULL RICKS style (wowo 2026-12-07 07:32).
// Engine: Remotion + three.js (world.ts / cast.ts / bird.ts), copied from the Kawah Ijen Ricks build.
// VO script (script.md, wowo's own text = FINAL, 129 kata, 11 kalimat). VO wowo DITERIMA 2026-12-07 07:33
// (audio/vo_raw.wav, 58.30 s, Whisper small id, audio/whisper_vo.json, 129 kata terukur, kata terakhir berakhir 57.98 s).
//
// FRAME TABLE LOCKED 2026-12-07 dari timing kata terukur Whisper. Satu kalimat = satu shot (kalimat panjang
// dipecah jadi dua shot); batas shot = awal tiap segmen Whisper; shot BERURUTAN tanpa jeda mati
// (b shot N = a shot N+1): jeda antar kalimat menahan shot yang sedang berjalan. TOTAL 1800 frame
// (frame 0-1799) = 60.00 detik: VO 58.30 s (1749 frame) + hold akhir 2 detik (60 frame).
// Shot 19 adalah end card (ilustrasi asli berbingkai, pola Sukuh v3): CTA "Mari jaga alam..." diucapkan
// di atas end card (f1642-1739), pertanyaan komentar muncul di f1740 setelah kata terakhir.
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
export const SHOTS: ShotDef[] = [
  // ---- SCENE 1 hook (SEG01 part 1: 0-3.33 s, f0-100) ----
  { id: 1, a: 0, b: 101, light: "dawn", vo: "SEG01", beat: "Hook: wide dawn marsh, Trulek standing in shallow water, head up, reed foreground blur; VO: Trulek Jawa resmi dinyatakan punah dalam",
    chars: "CHAR_TRULEK", moves: ["frozen frame", "water ripples", "reeds sway", "bird head up"], text: "TRULEK JAWA" },
  // ---- SCENE 2 face close-up (SEG01 part 2: 3.37-7.03 s, f101-211) ----
  { id: 2, a: 101, b: 212, light: "dawn", vo: "SEG01", beat: "Face close-up: black head + pale wattle, head ~50% frame height; red list book prop at frame edge; VO: pembaruan Daftar Merah Burung 2026 oleh BirdLife International",
    chars: "CHAR_TRULEK", moves: ["frozen frame", "bird blinks", "book pages still"], text: "DAFTAR MERAH 2026" },
  // ---- SCENE 3 the question 1 (SEG02 part 1: 7.07-9.57 s, f212-287) ----
  { id: 3, a: 212, b: 288, light: "dawn", vo: "SEG02", beat: "Bird looks around the empty marsh, head turning; VO: Tapi bagaimana burung yang pernah",
    chars: "CHAR_TRULEK", moves: ["frozen frame", "head turns", "water ripples"], text: "BAGAIMANA BISA HILANG?" },
  // ---- SCENE 4 the question 2 (SEG02 part 2: 9.60-12.07 s, f288-362) ----
  { id: 4, a: 288, b: 363, light: "dawn", vo: "SEG02", beat: "Bird turns to camera, empty sky behind; VO: hidup di Pulau Jawa ini bisa menghilang?",
    chars: "CHAR_TRULEK", moves: ["frozen frame", "bird faces camera"], text: "PULAU JAWA" },
  // ---- SCENE 5 wading (SEG03 part 1: 12.10-14.73 s, f363-442) ----
  { id: 5, a: 363, b: 443, light: "dawn", vo: "SEG03", beat: "Bird wading in shallow marsh water, long yellow legs visible; VO: Burung air berkaki panjang ini dulunya menghuni",
    chars: "CHAR_TRULEK", moves: ["frozen frame", "water ripples around legs", "bird wades one step"], text: "BURUNG AIR" },
  // ---- SCENE 6 delta wide (SEG03 part 2: 14.77-17.40 s, f443-522) ----
  { id: 6, a: 443, b: 523, light: "dawn", vo: "SEG03", beat: "Reeds + river delta wide behind the bird; VO: rawa dan delta sungai di pesisir Jawa",
    chars: "CHAR_TRULEK", moves: ["frozen frame", "delta water shimmers", "reeds sway"], text: "RAWA DAN DELTA" },
  // ---- SCENE 7 hard to find (SEG04: 17.43-20.33 s, f523-610) ----
  { id: 7, a: 523, b: 611, light: "dawn", vo: "SEG04", beat: "Bird half-hidden by reeds, hard to spot; VO: Namun, keberadaannya semakin sulit ditemukan",
    chars: "CHAR_TRULEK", moves: ["frozen frame", "reeds in front", "bird still"], text: "SULIT DITEMUKAN" },
  // ---- SCENE 8 the 1939 record (SEG05: 20.37-23.97 s, f611-719) ----
  { id: 8, a: 611, b: 720, light: "day", vo: "SEG05", beat: "Museum drawer top-down: vintage specimen tag 1939 + feather; VO: Catatan terakhir spesimen burung ini berasal dari tahun 1939",
    chars: "none", moves: ["frozen frame", "tag still", "dust motes"], text: "1939" },
  // ---- SCENE 9 the search (SEG06: 24.00-28.33 s, f720-850) ----
  { id: 9, a: 720, b: 851, light: "day", vo: "SEG06", beat: "Researchers in a boat with binoculars searching the marsh, slow pan; hard cut at f785 to a close two-shot as one lowers the binoculars and the other points; VO: Sejak saat itu, berbagai survei dan ekspedisi telah dilakukan",
    chars: "CHAR_PENELITI", moves: ["frozen frame", "boat drifts", "researcher scans with binoculars"], text: "SURVEI DAN EKSPEDISI" },
  // ---- SCENE 10 searching reeds (SEG07 part 1: 28.37-31.00 s, f851-930) ----
  { id: 10, a: 851, b: 931, light: "day", vo: "SEG07", beat: "Searchers walking through reeds, empty; VO: Bahkan pencarian selama puluhan tahun tidak",
    chars: "CHAR_PENELITI", moves: ["frozen frame", "searchers walk through reeds"], text: "PULUHAN TAHUN" },
  // ---- SCENE 11 empty nest (SEG07 part 2: 31.03-33.43 s, f931-1002) ----
  { id: 11, a: 931, b: 1003, light: "day", vo: "SEG07", beat: "Empty nest, lone feather; VO: berhasil menemukan satu ekor pun",
    chars: "none", moves: ["frozen frame", "feather still"], text: "TIDAK SATU EKOR PUN" },
  // ---- SCENE 12 habitat loss (SEG08: 33.47-37.17 s, f1003-1115) ----
  { id: 12, a: 1003, b: 1116, light: "dusk", vo: "SEG08", beat: "Marsh edge, dry cracked mud, distant smoke; VO: Salah satu penyebab utamanya adalah hilangnya habitat",
    chars: "none", moves: ["frozen frame", "smoke drifts", "mud cracks"], text: "HABITAT HILANG" },
  // ---- SCENE 13 tambak (SEG09 part 1: 37.20-39.77 s, f1116-1193) ----
  { id: 13, a: 1116, b: 1194, light: "dusk", vo: "SEG09", beat: "Marsh turning into rectangular tambak ponds; VO: Rawa pesisir yang dahulu menjadi rumah mereka berubah",
    chars: "none", moves: ["frozen frame", "pond water still", "berms"], text: "RAWA JADI TAMBAK" },
  // ---- SCENE 14 farmland (SEG09 part 2: 39.80-41.93 s, f1194-1258) ----
  { id: 14, a: 1194, b: 1259, light: "dusk", vo: "SEG09", beat: "Farmland wide, rows stretching to the treeline (tambak already shown in S13); VO: menjadi tambak dan lahan pertanian",
    chars: "none", moves: ["frozen frame", "field rows"], text: "LAHAN PERTANIAN" },
  // ---- SCENE 15 hunting (SEG10: 41.97-44.90 s, f1259-1347) ----
  { id: 15, a: 1259, b: 1348, light: "dusk", vo: "SEG10", beat: "Hunter silhouette at dusk, distant dark figure with rifle; VO: Ditambah gangguan manusia serta perburuan",
    chars: "CHAR_PEMBURU", moves: ["frozen frame", "hunter still", "dusk light"], text: "PERBURUAN" },
  // ---- SCENE 16 the twist (SEG11: 44.93-47.33 s, f1348-1420) ----
  { id: 16, a: 1348, b: 1421, light: "dusk", vo: "SEG11", beat: "Twist: empty marsh at dusk, PUNAH 2026 document stamp prop on the mud; VO: Kini, Trulek Jawa dinyatakan punah",
    chars: "none", moves: ["frozen frame", "stamp document on mud", "dusk light"], text: "PUNAH 2026" },
  // ---- SCENE 17 the reminder (SEG12: 47.37-51.60 s, f1421-1548) ----
  { id: 17, a: 1421, b: 1549, light: "grey", vo: "SEG12", beat: "Cracked earth, lone feather falling, grey sky; hard cut at f1484 to a close-up of the falling feather; VO: Kisah ini menjadi pengingat bahwa ketika habitat terus dihancurkan",
    chars: "none", moves: ["frozen frame", "feather falls slowly", "grey sky"], text: "PENGINGAT" },
  // ---- SCENE 18 never again (SEG13: 51.63-54.70 s, f1549-1641) ----
  { id: 18, a: 1549, b: 1642, light: "grey", vo: "SEG13", beat: "Feather on the water seen from above, open water, last light; VO: ada kehidupan yang mungkin tidak akan pernah kita lihat lagi",
    chars: "none", moves: ["frozen frame", "feather drifts on water"], text: "TIDAK AKAN PERNAH LAGI" },
  // ---- SCENE 19 end card (SEG14: 54.73-60.00 s, f1642-1799) ----
  { id: 19, a: 1642, b: 1800, light: "dawn", vo: "SEG14", beat: "END CARD (Sukuh v3 pattern, no 3D world): framed real illustration, title TRULEK JAWA, caption Vanellus macropterus - Punah 2026; CTA spoken over it; comment question fades in at f1740 after the last word; VO: Mari jaga alam, sebelum semuanya terlambat",
    chars: "none", moves: ["end card hold", "illustration framed", "comment question fades in at f1740"], text: "TRULEK JAWA / PUNAH 2026" },
];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

// ---------------- the bird's wade in shot 5 ----------------
// The bird wades one slow step forward in the shallow water during S05
// (f363-442): z 0.4 -> -0.2, 0.6 m in 2.67 s, a slow wader step.
// cast.ts and world.ts import this same helper so the step phase and the
// water ripples stay in sync.
export const birdZ = (f: number) => 0.4 + clamp01((f - 363) / 80) * -0.6;

// ---------------- the falling feather in shot 17 ----------------
// The lone feather falls from y 2.2 to y 0.4 over S17 (f1421-1548), swaying
// side to side. cast.ts uses this for the feather Fx placement.
export const featherY = (f: number) => 2.2 + clamp01((f - 1421) / 128) * -1.8;
export const featherX = (f: number) => 0.6 * Math.sin((f - 1421) / 128 * Math.PI * 2);

// ---------------- camera ----------------
// Grammar (cartoon_3d_short + Ricks FIX 8): cameras are FROZEN per shot
// (A and B identical, pushK rate 0); framing changes ONLY via hard cut.
// A glide key starts 20 f BEFORE the mid-shot still frame (dur 20), so the
// still shows the intended framing (the key does nothing: A == B, frozen).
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
const pushK = (f: number, f0: number, rate: number) => Math.exp(-rate * Math.max(0, f - f0));
/** dolly push: camera slides toward the look point by factor k */
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });

// ---- shared framings (f, f0) -> Shot; f0 is the key's start frame ----
// The bird anchor is (0, 0, 0) in the marsh. The real bird stands ~0.55 m tall, but the Ricks billboard is drawn OVERSIZED (scale ~1.0 = ~2.16 m tall canvas): the cameras above are framed for that billboard, and the bird never stands next to a human, so no scale clash is visible.
// S01 hook wide: bird full body in shallow water, reeds at the frame edges. Camera 5.2 m: bird ~32% of frame height (was 26% at 6.5 m; pulled closer for a character-forward hook).
const hookWideA = (f: number, f0: number) => dolly([0, 1.6, 5.2], [0, 1.4, 0], pushK(f, f0, 0), { fov: 58 });
const hookWideB = (f: number, f0: number) => dolly([0, 1.6, 5.2], [0, 1.4, 0], pushK(f, f0, 0), { fov: 58 });
// S02 face close-up: head ~46% frame height. Camera 3.6 m from the head (head centre y ~1.4 on the oversized billboard), nearly on-axis (x 0.1) so the sight line threads the gap between the two S07 reed clumps (fix1 2026-12-07: the old camera at x 0.6 put the right S07 clump 0.3 m from the lens, blurring it into a dark band over the right quarter of the frame and hiding the book; the old camera also cut the beak off at the left edge, beak tip at x -7.6%).
const faceCloseA = (f: number, f0: number) => dolly([0.1, 1.0, 3.6], [-0.05, 1.4, 0], pushK(f, f0, 0), { fov: 38 });
const faceCloseB = (f: number, f0: number) => dolly([0.1, 1.0, 3.6], [-0.05, 1.4, 0], pushK(f, f0, 0), { fov: 38 });
// S03 three-quarter: bird looking around. Ricks fix item 11: higher camera
// (y 2.2) looking down, so the horizon sits lower than in S01/S05/S07.
const lookAroundA = (f: number, f0: number) => dolly([-2.5, 2.2, 5.5], [0, 1.2, 0], pushK(f, f0, 0), { fov: 50 });
const lookAroundB = (f: number, f0: number) => dolly([-2.5, 2.2, 5.5], [0, 1.2, 0], pushK(f, f0, 0), { fov: 50 });
// S04 low angle: bird turns to camera, empty sky behind.
const turnCamA = (f: number, f0: number) => dolly([0, 0.6, 4.5], [0, 0.7, 0], pushK(f, f0, 0), { fov: 50 });
const turnCamB = (f: number, f0: number) => dolly([0, 0.6, 4.5], [0, 0.7, 0], pushK(f, f0, 0), { fov: 50 });
// S05 wading: low camera near the water, legs visible. Ricks fix item 11:
// water-level low angle (y 0.35), so the horizon sits high, unlike S03.
const wadeA = (f: number, f0: number) => dolly([2.0, 0.35, 5.0], [0, 0.6, 0], pushK(f, f0, 0), { fov: 52 });
const wadeB = (f: number, f0: number) => dolly([2.0, 0.35, 5.0], [0, 0.6, 0], pushK(f, f0, 0), { fov: 52 });
// S06 delta wide: reeds + channels behind the bird. Ricks fix items 5 and
// 11: camera pulled in (12 m -> 9 m, fov 60 -> 54) so the bird reads at
// ~15-18% of frame height instead of 10%, and a higher vantage (y 2.0)
// so the horizon differs from S01/S03/S05/S07.
const deltaWideA = (f: number, f0: number) => dolly([-4, 2.0, 9], [2, 0.5, -8], pushK(f, f0, 0), { fov: 54 });
const deltaWideB = (f: number, f0: number) => dolly([-4, 2.0, 9], [2, 0.5, -8], pushK(f, f0, 0), { fov: 54 });
// S07 half-hidden: reeds in the foreground between camera and bird. Ricks
// fix item 11: higher camera (y 1.8) looking down slightly more.
const hiddenA = (f: number, f0: number) => dolly([1.2, 1.8, 3.8], [0, 1.1, 0], pushK(f, f0, 0), { fov: 48 });
const hiddenB = (f: number, f0: number) => dolly([1.2, 1.8, 3.8], [0, 1.1, 0], pushK(f, f0, 0), { fov: 48 });
// S08 drawer top-down: museum drawer at (-25, 0, 12), steep down angle.
const drawerA = (f: number, f0: number) => dolly([-25, 5.2, 14.2], [-25, 0, 12], pushK(f, f0, 0), { fov: 42 });
const drawerB = (f: number, f0: number) => dolly([-25, 5.2, 14.2], [-25, 0, 12], pushK(f, f0, 0), { fov: 42 });
// S09 boat: researchers at (12, 0, 6). Ricks fix item 5: camera pulled in
// (5.8 m -> 3.8 m, fov 55 -> 48) so the researchers read at ~40-50% of
// frame height instead of 25-30%. Ricks fix item 14: a hard cut at f785
// (the mid-shot still frame) to a close two-shot as researcher 1 lowers
// the binoculars and researcher 2 points (cast.ts gesture snap). Fix
// round 2: boatC pulled back 1.5 m and widened (fov 46 -> 50): the old
// close two-shot put researcher 1's face at 3% (half-cropped) and the
// pointing hand at 103% (off frame entirely), so the gesture could not
// render. Projection-verified: faces at 25% / 70%, hand at 83%.
const boatA = (f: number, f0: number) => dolly([10.5, 1.6, 9.5], [12, 1.3, 6], pushK(f, f0, 0), { fov: 48 });
const boatB = (f: number, f0: number) => dolly([10.5, 1.6, 9.5], [12, 1.3, 6], pushK(f, f0, 0), { fov: 48 });
const boatC = (f: number, f0: number) => dolly([10.7, 1.6, 9.9], [12, 1.4, 6], pushK(f, f0, 0), { fov: 50 });
// S10 searchers in reeds: researchers walking at (10, 0, 2).
const searchA = (f: number, f0: number) => dolly([7.5, 1.5, 7], [10, 0.7, 2], pushK(f, f0, 0), { fov: 50 });
const searchB = (f: number, f0: number) => dolly([7.5, 1.5, 7], [10, 0.7, 2], pushK(f, f0, 0), { fov: 50 });
// S11 empty nest: nest at (-8, 0, -4).
const nestA = (f: number, f0: number) => dolly([-6.5, 1.0, -1.5], [-8, 0.15, -4], pushK(f, f0, 0), { fov: 46 });
const nestB = (f: number, f0: number) => dolly([-6.5, 1.0, -1.5], [-8, 0.15, -4], pushK(f, f0, 0), { fov: 46 });
// S12 marsh edge: cracked mud, distant smoke.
const edgeA = (f: number, f0: number) => dolly([-4, 1.8, 10], [-2, 0.2, -6], pushK(f, f0, 0), { fov: 56 });
const edgeB = (f: number, f0: number) => dolly([-4, 1.8, 10], [-2, 0.2, -6], pushK(f, f0, 0), { fov: 56 });
// S13 tambak grids: ponds at (18..45, 0, -8..15), camera looking at (30, 0, -2).
const tambakA = (f: number, f0: number) => dolly([14, 5.5, 16], [30, 0, -2], pushK(f, f0, 0), { fov: 58 });
const tambakB = (f: number, f0: number) => dolly([14, 5.5, 16], [30, 0, -2], pushK(f, f0, 0), { fov: 58 });
// S14 farmland wide: rows + ponds.
const farmA = (f: number, f0: number) => dolly([-8, 5, 2], [-20, 0, -20], pushK(f, f0, 0), { fov: 62 });
const farmB = (f: number, f0: number) => dolly([-8, 5, 2], [-20, 0, -20], pushK(f, f0, 0), { fov: 62 });
// S15 hunter at dusk: hunter at (22, 0, -18). Ricks fix item 5: camera
// pulled in (11.7 m -> 7.2 m, fov 50 -> 44) so the hunter reads at ~30% of
// frame height instead of 15%. Fix round 2: the look point shifts 1.2 m
// left of the hunter (22 -> 20.8), so the hunter sits right of centre and
// his legs clear the centred subtitle word at ~72% frame height.
const hunterA = (f: number, f0: number) => dolly([18, 1.5, -12], [20.8, 1.8, -18], pushK(f, f0, 0), { fov: 44 });
const hunterB = (f: number, f0: number) => dolly([18, 1.5, -12], [20.8, 1.8, -18], pushK(f, f0, 0), { fov: 44 });
// S16 document on mud: paper at (2, 0, -3), low close camera. Ricks fix
// item 5: camera pulled in (2.7 m -> 2.0 m, fov 44 -> 38) so the document
// reads at ~15-20% of frame width instead of 8%.
const docA = (f: number, f0: number) => dolly([1.5, 0.6, -1.2], [2, 0.05, -3], pushK(f, f0, 0), { fov: 38 });
const docB = (f: number, f0: number) => dolly([1.5, 0.6, -1.2], [2, 0.05, -3], pushK(f, f0, 0), { fov: 38 });
// S17 cracked earth + falling feather. Ricks fix item 5: camera pulled in
// (8 m -> 6.5 m, fov 54 -> 48) and the feather is 1.2 m now (cast.ts), so
// it reads at ~15-20% of frame height. Ricks fix item 14: a hard cut at
// f1484 (the mid-shot still frame) to a close-up of the falling feather.
const crackA = (f: number, f0: number) => dolly([-1.5, 1.6, 6.5], [0, 0.5, -4], pushK(f, f0, 0), { fov: 48 });
const crackB = (f: number, f0: number) => dolly([-1.5, 1.6, 6.5], [0, 0.5, -4], pushK(f, f0, 0), { fov: 48 });
const crackC = (f: number, f0: number) => dolly([-0.8, 1.0, 3.5], [0, 0.8, -1], pushK(f, f0, 0), { fov: 44 });
// S18 feather on water, empty sky. Fix2 2026-12-07: the old camera
// (0, 1.5, 6) looked almost level at the water, so the flat feather at
// (0, 0.05, -2) was foreshortened to a speck (batch 1 QA S18 6.5). The new
// camera looks down ~19 deg at the feather, so the vane reads on the water;
// a sliver of sky/treeline still shows at the top of the frame. Ricks fix
// item 5: camera pulled in (7.4 m -> 5.4 m, fov 56 -> 48) and the feather
// is 1.0 m now (cast.ts), so it reads at ~20% of frame height.
const featherSkyA = (f: number, f0: number) => dolly([0, 2.0, 3.0], [0, 0.2, -3], pushK(f, f0, 0), { fov: 48 });
const featherSkyB = (f: number, f0: number) => dolly([0, 2.0, 3.0], [0, 0.2, -3], pushK(f, f0, 0), { fov: 48 });
// S19 end card: no 3D camera (HTML overlay only, Sukuh v3 pattern).
// A dummy framing is kept so camAt never crashes if called.
const endCardA = (f: number, f0: number) => dolly([0, 2.2, 14], [0, 0.8, 0], pushK(f, f0, 0), { fov: 58 });
const endCardB = (f: number, f0: number) => dolly([0, 2.2, 14], [0, 0.8, 0], pushK(f, f0, 0), { fov: 58 });

const CAMS: Record<number, Key[]> = {
  // Rule: a glide key starts 20 f BEFORE the mid-shot still frame (dur 20), so the
  // still shows the intended framing. Frame table LOCKED 2026-12-07 (1800 f, Whisper VO).
  // Mid-shot still frames: S1 f50, S2 f156, S3 f250, S4 f325, S5 f402, S6 f482, S7 f566, S8 f665, S9 f785, S10 f890, S11 f966, S12 f1059, S13 f1154, S14 f1226, S15 f1303, S16 f1384, S17 f1484, S18 f1595, S19 f1700.
  // Stills batch 0 (prove the look): S1 f50, S2 f156. Batch 1: the other 17.
  1: [{ f: 0, s: (f) => hookWideA(f, 0) }, { f: 30, dur: 20, s: (f) => hookWideB(f, 30) }],
  2: [{ f: 101, s: (f) => faceCloseA(f, 101) }, { f: 136, dur: 20, s: (f) => faceCloseB(f, 136) }],
  3: [{ f: 212, s: (f) => lookAroundA(f, 212) }, { f: 230, dur: 20, s: (f) => lookAroundB(f, 230) }],
  4: [{ f: 288, s: (f) => turnCamA(f, 288) }, { f: 305, dur: 20, s: (f) => turnCamB(f, 305) }],
  5: [{ f: 363, s: (f) => wadeA(f, 363) }, { f: 382, dur: 20, s: (f) => wadeB(f, 382) }],
  6: [{ f: 443, s: (f) => deltaWideA(f, 443) }, { f: 462, dur: 20, s: (f) => deltaWideB(f, 462) }],
  7: [{ f: 523, s: (f) => hiddenA(f, 523) }, { f: 546, dur: 20, s: (f) => hiddenB(f, 546) }],
  8: [{ f: 611, s: (f) => drawerA(f, 611) }, { f: 645, dur: 20, s: (f) => drawerB(f, 645) }],
  9: [{ f: 720, s: (f) => boatA(f, 720) }, { f: 765, dur: 20, s: (f) => boatB(f, 765) }, { f: 785, cut: true, s: (f) => boatC(f, 785) }],
  10: [{ f: 851, s: (f) => searchA(f, 851) }, { f: 870, dur: 20, s: (f) => searchB(f, 870) }],
  11: [{ f: 931, s: (f) => nestA(f, 931) }, { f: 946, dur: 20, s: (f) => nestB(f, 946) }],
  12: [{ f: 1003, s: (f) => edgeA(f, 1003) }, { f: 1039, dur: 20, s: (f) => edgeB(f, 1039) }],
  13: [{ f: 1116, s: (f) => tambakA(f, 1116) }, { f: 1134, dur: 20, s: (f) => tambakB(f, 1134) }],
  14: [{ f: 1194, s: (f) => farmA(f, 1194) }, { f: 1206, dur: 20, s: (f) => farmB(f, 1206) }],
  15: [{ f: 1259, s: (f) => hunterA(f, 1259) }, { f: 1283, dur: 20, s: (f) => hunterB(f, 1283) }],
  16: [{ f: 1348, s: (f) => docA(f, 1348) }, { f: 1364, dur: 20, s: (f) => docB(f, 1364) }],
  17: [{ f: 1421, s: (f) => crackA(f, 1421) }, { f: 1464, dur: 20, s: (f) => crackB(f, 1464) }, { f: 1484, cut: true, s: (f) => crackC(f, 1484) }],
  18: [{ f: 1549, s: (f) => featherSkyA(f, 1549) }, { f: 1575, dur: 20, s: (f) => featherSkyB(f, 1575) }],
  19: [{ f: 1642, s: (f) => endCardA(f, 1642) }, { f: 1680, dur: 20, s: (f) => endCardB(f, 1680) }],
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
 *  Ricks fix item 4: DOF is on for ALL shots now (was close-ups only: 2, 8,
 *  11, 16). Ricks uses shallow focus as a rule, and a large soft foreground
 *  in wides: the big foreground reed layer blurs while the subject stays
 *  sharp. Focus tracks the shot subject; S17 tracks the falling feather. */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 6, focus: () => [0, 1.4, 0] }, // S01 hook wide: the bird
  { f: 101, cInf: 6, focus: () => [0, 1.4, 0] }, // S02 the bird face
  { f: 212, cInf: 6, focus: () => [0, 1.2, 0] }, // S03 the bird
  { f: 288, cInf: 6, focus: () => [0, 0.7, 0] }, // S04 the bird
  { f: 363, cInf: 6, focus: () => [0, 0.6, 0] }, // S05 the bird
  { f: 443, cInf: 5, focus: () => [0, 1.0, 0] }, // S06 the bird in the delta wide
  { f: 523, cInf: 6, focus: () => [0, 1.1, 0] }, // S07 the bird
  { f: 611, cInf: 6, focus: () => [-25, 0, 12] }, // S08 the specimen tag
  { f: 720, cInf: 6, focus: () => [12, 1.3, 6] }, // S09 the researchers
  { f: 851, cInf: 6, focus: () => [10, 0.7, 2] }, // S10 the searchers
  { f: 931, cInf: 6, focus: () => [-8, 0.15, -4] }, // S11 the empty nest
  { f: 1003, cInf: 5, focus: () => [4.4, 0.9, -35] }, // S12 the fire front
  { f: 1116, cInf: 5, focus: () => [30, 0, -2] }, // S13 the tambak ponds
  { f: 1194, cInf: 5, focus: () => [-20, 0, -20] }, // S14 the farmland
  { f: 1259, cInf: 6, focus: () => [22, 1.8, -18] }, // S15 the hunter
  { f: 1348, cInf: 6, focus: () => [2, 0.05, -3] }, // S16 the PUNAH document
  { f: 1421, cInf: 6, focus: (f) => [featherX(f), featherY(f), -1] }, // S17 the falling feather
  { f: 1549, cInf: 6, focus: () => [0, 0.05, -2] }, // S18 the resting feather
  { f: 1642, cInf: 0 }, // S19 end card: no 3D world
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
