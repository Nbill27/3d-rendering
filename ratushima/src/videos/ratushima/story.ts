// RATU SHIMA - Emas 3 Tahun di Jalan, Tak Ada yang Berani Ambil (70.0 s, 2100 f @ 30 fps, 1080x1920).
// Kerajaan Kalingga, Jawa Tengah, 674. Channel INFOIN AJA.
// Engine: Remotion + three.js cartoon-3D (world.ts / cast.ts / toon.ts), copied from the
// Majapahit project, new cast + story + Kalingga world (sandstone + teak + ijuk, not red brick).
// VO script UNCHANGED (script.md, 148 kata, 68.56 detik).
//
// FRAME TABLE LOCKED (2026-12-03, dari VO final yang diukur faster-whisper,
// whisper_mix.json: 68.56 detik, 148 kata, kata terakhir berakhir 68.48 detik).
// Total 2100 frame (frame 0-2099) = 70.00 detik. Shot 19/20 DIBALIK dari tabel
// provisional: pertanyaan "Beranikah kamu menyentuh emas yang bukan milikmu?"
// diucapkan 61.62-64.06 detik (shot 19), BARU LALU "Ratu Shima sudah
// menjawabnya, lebih dari 1300 tahun lalu" 64.54-68.48 detik (shot 20), karena
// visual WAJIB mengikuti urutan kata yang diucapkan (aturan wowo).
// Tabel provisional lama (dari estimasi @150 kata/menit, VO belum ada)
// sudah digantikan tabel ini; still batch 1/2 lama di-frame lama, still baru
// di-render dari frame baru (lihat FRAMES_BATCH3.md untuk mapping frame fix).
//
// FAKTA YANG DIJAGA (facts.md, terverifikasi 2026-12-03): BUKAN Shima yang menaruh emas
// (raja Arab penguji); pangeran MENGINJAK (bukan mengambil) kantong; hukuman mati
// DIRINGANKAN jadi potong kaki setelah para menteri memohon.
//
// ATURAN WOWO (2026-12-03, WAJIB): setiap shot harus menggambarkan PERSIS kata VO di detik
// itu. Setiap shot di bawah mencantumkan baris VO yang digambarkannya.
//
// NOTE on numbering: the SHOTS below follow the STORYBOARD.md FRAME TABLE exactly (shot id,
// frames, VO segment). The frame table is the single source of truth.
//
// Camera grammar (from cartoon_3d_short, per the user spec): every move is a smootherstep glide,
// every hold creeps push-in (never a static hold >= 4 f), framing changes ONLY via hard cut,
// one narrative beat = one cut, NO cross-dissolves, NO random shake. Wind blows +x.
// Torches burn in every palace and crossroads shot (obor menyala, api emissive + glow,
// berkedip sin(t)). The gold bag sits at (0, 0, -2) in EVERY road shot, never moving.
//
// World layout (ENVIRONMENT_BIBLE.md, fixed landmarks, same in every shot):
// the Kalingga palace (sandstone + teak + ijuk roof) stands north, x -12..12, z 12..26,
// facing south; the throne sits at (0, 1.2, 14.5). The crossroads stand at (0, 0, -2):
// the north-south road runs x -2..2, z -30..12, the east-west road x -30..30, z -4..0.
// The market stalls stand at (-8, -8), (8, -8), (-8, 4). The alun-alun runs x -20..20,
// z -14..8. Palms and bamboo edge the square, never on the roads.
export const FPS = 30;
export const TOTAL = 2100;
// Top place/year label (wowo 2026-12-03 22:21, corrected from 3 s): the label shows
// ONLY in the first 4-5 s of the video, then never again. Long text = 5 s, short
// text = 4 s. This label ("KALINGGA • JAWA TENGAH • 674", 26 chars) is long text,
// so 5 s = 150 frames. RatuShima.tsx hides the overlay at f >= LABEL_FRAMES.
// Rule applies to all 10 history videos (each with its own label length).
export const LABEL_FRAMES = 150;
export const SEED = 20261204;
export const D0 = 0; // ground plane y
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
/** reference camera ease: symmetric smootherstep (attack = release) */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };

// ---------------- VO segments (TERUKUR faster-whisper, whisper_mix.json, LOCKED) ----------------
// Times are MEASURED from the final VO (68.56 s, 148 kata, last word ends 68.48 s).
// Shot boundaries fall in the gaps between spoken words.
export type VoSeg = { id: string; a: number; b: number; text: string };
export const VO: VoSeg[] = [
  { id: "SEG00", a: 0.00, b: 5.88, text: "Emas tergeletak di tengah jalan selama tiga tahun. Tidak ada satu orang pun yang berani menyentuhnya." },
  { id: "SEG01", a: 6.60, b: 17.78, text: "Ini bukan dongeng. Tahun 674, di Kerajaan Kalingga, Jawa Tengah, Ratu Shima bikin hukum paling keras se-Jawa: ketahuan mencuri, tangan dipotong." },
  { id: "SEG02", a: 18.34, b: 27.34, text: "Seorang raja Arab dengar kabar itu, dan dia tidak percaya. Jadi dia taruh sekantong emas di persimpangan jalan, persis di depan mata semua orang." },
  { id: "SEG03", a: 27.34, b: 35.50, text: "Berbulan-bulan lewat. Setahun lewat. Tiga tahun lewat. Kantong itu tetap di sana, tidak bergeser sejengkal pun." },
  { id: "SEG04", a: 36.04, b: 44.32, text: "Sampai suatu hari, yang menyentuhnya justru putra mahkota. Anak kandung sang ratu sendiri. Kakinya tidak sengaja menginjak kantong itu." },
  { id: "SEG05", a: 44.86, b: 48.72, text: "Ratu Shima tidak ragu. Anak sendiri tetap dihukum mati." },
  { id: "SEG06", a: 49.32, b: 57.22, text: "Seluruh menteri berlutut memohon. Akhirnya hukuman itu diringankan. Bukan dibebaskan, kakinya yang menyentuh emas itu dipotong." },
  { id: "SEG07", a: 57.54, b: 68.48, text: "Jadi kalau kamu lewat jalan itu hari ini, tanya dirimu sendiri: beranikah kamu menyentuh emas yang bukan milikmu? Ratu Shima sudah menjawabnya, lebih dari 1300 tahun lalu." },
];

export type Phase = "dusk" | "night";
export type ShotDef = {
  id: number; a: number; b: number; light: Phase; vo: string; beat: string;
  chars: string; moves: string[]; text?: string;
};
export const SHOTS: ShotDef[] = [
  // ---- SCENE 1 hook (SEG00: 0-5.88 s, f0-192) ----
  { id: 1, a: 0, b: 102, light: "dusk", vo: "SEG00", beat: "Wide crossroads; the gold bag glows in the middle; rakyat pass at a distance; VO: Emas tergeletak di tengah jalan selama tiga tahun",
    chars: "CHAR_RAKYAT x4 (background)", moves: ["camera glide in", "gold glow pulses", "rakyat walk", "clouds drift"], text: "EMAS DI TENGAH JALAN" },
  { id: 2, a: 102, b: 192, light: "dusk", vo: "SEG00", beat: "Closer to the bag; a walker's feet stop, hesitate, then turn back; VO: Tidak ada satu orang pun yang berani menyentuhnya",
    chars: "CHAR_RAKYAT x1 (walker)", moves: ["camera push-in to the bag", "feet stop then turn back", "gold glow", "grass sways"], text: "TAK ADA YANG BERANI AMBIL" },
  // ---- SCENE 2 the law (SEG01: 6.6-17.78 s, f192-543) ----
  { id: 3, a: 192, b: 403, light: "dusk", vo: "SEG01", beat: "Ratu Shima on the throne, two guards at her sides; sandstone + teak palace; VO: Tahun 674, di Kerajaan Kalingga, Jawa Tengah, Ratu Shima (long 7.0 s shot: continuous push-in + Shima turns + torches flicker)",
    chars: "CHAR_SHIMA + CHAR_PENJAGA x2", moves: ["camera push-in low-hero", "Shima turns to camera", "torches flicker", "banners wave"], text: "TAHUN 674" },
  { id: 4, a: 403, b: 472, light: "dusk", vo: "SEG01", beat: "Shima raises her hand in decree; two ministers bow listening; VO: bikin hukum paling keras se-Jawa",
    chars: "CHAR_SHIMA + CHAR_MENTERI x2", moves: ["Shima's hand rises", "ministers bow", "camera push-in", "torches flicker"], text: "HUKUM PALING KERAS" },
  { id: 5, a: 472, b: 543, light: "dusk", vo: "SEG01", beat: "Close-up: the crown prince's hand reaches for gold coins on a stone table, a guard's keris lies across it, the hand pulls back; VO: ketahuan mencuri, tangan dipotong",
    chars: "CHAR_PANGERAN (figure behind the table)", moves: ["hand reaches then pulls back", "keris across the table", "camera push-in", "coins glint"], text: "TANGAN DIPOTONG" },
  // ---- SCENE 3 the test (SEG02: 18.34-27.34 s, f543-820) ----
  { id: 6, a: 543, b: 669, light: "dusk", vo: "SEG02", beat: "The Arab king leans forward, unbelieving, hand raised in doubt; VO: Seorang raja Arab dengar kabar itu, dan dia tidak percaya",
    chars: "CHAR_RAJAARAB", moves: ["camera push-in", "king shakes his head slowly", "robe moves", "torches flicker"], text: "DIA TIDAK PERCAYA" },
  { id: 7, a: 669, b: 761, light: "dusk", vo: "SEG02", beat: "The Arab king sets the gold bag down at the crossroads, in front of everyone; rakyat watch from the sides; VO: Jadi dia taruh sekantong emas di persimpangan jalan",
    chars: "CHAR_RAJAARAB + CHAR_RAKYAT x4", moves: ["king bends to place the bag", "rakyat turn to watch", "camera glide", "gold glow"] },
  { id: 8, a: 761, b: 820, light: "dusk", vo: "SEG02", beat: "The crowd stares at the bag from a distance, nobody moves; VO: persis di depan mata semua orang (short 1.97 s reaction beat)",
    chars: "CHAR_RAKYAT x6", moves: ["camera glide along the crowd", "heads turn to the bag", "gold glow", "leaves fall"] },
  // ---- SCENE 4 time passes (SEG03: 27.34-35.5 s, f820-1077) ----
  // Shots 9-11 use the SAME framing as shot 1 (the only deliberate repeat: time passes, the place does not change).
  { id: 9, a: 820, b: 873, light: "dusk", vo: "SEG03", beat: "Same framing as shot 1; the sky shifts, leaves fall, the bag stays; VO: Berbulan-bulan lewat",
    chars: "none", moves: ["sky changes", "leaves fall", "camera creep push-in", "gold glow"], text: "BERBULAN-BULAN LEWAT" },
  { id: 10, a: 873, b: 926, light: "night", vo: "SEG03", beat: "Same framing; rain falls, puddles on the road, the wet bag stays put; VO: Setahun lewat",
    chars: "none", moves: ["rain falls", "puddles glint", "camera creep", "gold glow dimmed"], text: "SETAHUN LEWAT" },
  { id: 11, a: 926, b: 1077, light: "dusk", vo: "SEG03", beat: "Same framing; wild grass grows around the bag, dust settles on it, still unmoved; VO: Tiga tahun lewat. Kantong itu tetap di sana, tidak bergeser sejengkal pun",
    chars: "none", moves: ["wild grass sways", "camera creep", "dust drifts", "gold glow"], text: "TIGA TAHUN LEWAT" },
  // ---- SCENE 5 the twist (SEG04: 36.04-44.32 s, f1077-1346) ----
  { id: 12, a: 1077, b: 1194, light: "dusk", vo: "SEG04", beat: "The crown prince walks the road toward the crossroads, approaching the bag; VO: Sampai suatu hari, yang menyentuhnya justru putra mahkota",
    chars: "CHAR_PANGERAN", moves: ["prince walks (right then left foot)", "camera follows", "torches", "grass"] },
  { id: 13, a: 1194, b: 1300, light: "dusk", vo: "SEG04", beat: "Close-up: the prince's foot steps on the gold bag; VO: Anak kandung sang ratu sendiri. Kakinya tidak sengaja menginjak kantong itu",
    chars: "CHAR_PANGERAN (feet + lower body)", moves: ["foot steps then presses down", "bag squashes slightly", "camera push-in", "dust"], text: "ANAK KANDUNG SANG RATU" },
  { id: 14, a: 1300, b: 1346, light: "dusk", vo: "SEG04", beat: "The prince's foot finishes the step in the first ~0.5 s of the shot, then he freezes, staring at his foot on the bag; rakyat at the sides gasp; VO: (beat holds, no new words)",
    chars: "CHAR_PANGERAN + CHAR_RAKYAT x3", moves: ["prince freezes then bows his head", "rakyat hands to mouths", "camera push-in"] },
  // ---- SCENE 6 the verdict (SEG05-SEG06: 44.86-57.22 s, f1346-1722) ----
  { id: 15, a: 1346, b: 1467, light: "night", vo: "SEG05", beat: "Shima on the throne, cold and still, raises one hand to pass the sentence; VO: Ratu Shima tidak ragu. Anak sendiri tetap dihukum mati",
    chars: "CHAR_SHIMA + CHAR_PENJAGA x2", moves: ["camera push-in", "Shima's hand rises", "torches dim", "banners still"], text: "HUKUMAN MATI" },
  { id: 16, a: 1467, b: 1533, light: "dusk", vo: "SEG06", beat: "The ministers kneel begging, hands raised toward the throne; VO: Seluruh menteri berlutut memohon",
    chars: "CHAR_MENTERI x3", moves: ["ministers kneel", "begging hands rise", "camera push-in", "torches flicker"] },
  { id: 17, a: 1533, b: 1722, light: "dusk", vo: "SEG06", beat: "Shima's hand lowers in mercy; the prince kneels, head bowed, foot forward; VO: Akhirnya hukuman itu diringankan. Bukan dibebaskan, kakinya yang menyentuh emas itu dipotong (long 6.3 s shot: Shima's hand lowers + the prince kneels)",
    chars: "CHAR_SHIMA + CHAR_PANGERAN", moves: ["Shima's hand lowers", "prince kneels", "camera push-in", "torches flicker"], text: "BUKAN DIBEBASKAN / KAKI DIPOTONG" },
  // ---- SCENE 7 the loop (SEG07: 57.54-68.48 s, f1722-2100) ----
  { id: 18, a: 1722, b: 1830, light: "dusk", vo: "SEG07", beat: "Back to the crossroads; the gold bag; a traveller passes, glances, keeps walking; VO: Jadi kalau kamu lewat jalan itu hari ini",
    chars: "CHAR_RAKYAT x1 (traveller)", moves: ["traveller walks then glances", "camera glide", "gold glow", "leaves fall"] },
  { id: 19, a: 1830, b: 1929, light: "dusk", vo: "SEG07", beat: "Shima stands at the roadside, looking at the viewer, calm, while the question is spoken; VO: beranikah kamu menyentuh emas yang bukan milikmu?",
    chars: "CHAR_SHIMA", moves: ["camera slow push-in", "Shima looks at camera", "robe moves", "torches"], text: "BERANIKAH KAMU?" },
  { id: 20, a: 1929, b: 2100, light: "dusk", vo: "SEG07", beat: "End card: INFOIN AJA logo + the answer over the crossroads; VO: Ratu Shima sudah menjawabnya, lebih dari 1300 tahun lalu",
    chars: "none", moves: ["camera slow push-in", "logo fades in", "gold glow", "clouds drift"], text: "LEBIH DARI 1300 TAHUN LALU / INFOIN AJA" },
];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

// ---------------- camera ----------------
// Grammar (cartoon_3d_short): every move is a symmetric smootherstep glide of 18-40 f; a reframe bigger than
// about half a frame width or 40 % zoom is a hard cut on its key frame. Holds push in (dolly toward the look
// point or a fov zoom): 0.15-0.35 %/f. Rolls of 4-5 deg max, only on emphasis. No hand-held float.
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
/** push-in factor since f0: the subject grows ~rate per frame */
const pushK = (f: number, f0: number, rate: number) => Math.exp(-rate * Math.max(0, f - f0));
/** dolly push: camera slides toward the look point by factor k */
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });

// ---- shared framings (f, f0) -> Shot; f0 is the key's start frame ----
// shots 1, 9, 10, 11, 18, 20: the crossroads wide from the south, looking north.
// The gold bag (0, 0, -2) sits at the look point; the palace rises behind it.
// Shots 9-11 reuse this framing EXACTLY (same keys, same offsets): time passes, the place does not change.
// FIX fix-round batch 1 (parent score 7.5, shot 1): the old camera (y 3.2, look y 0.8)
// left ~40% of the frame as empty near road below the bag. The camera now sits
// lower (y 2.8) and looks more level (look y 2.4), so the bag sits at ~65% of the
// frame height and the empty road below it shrinks to ~35%, filled by the new
// foreground road props (world.ts). Gate top still in frame (~33% from top).
const crossA = (f: number, f0: number) => dolly([0, 2.8, -16], [0, 2.4, -2], pushK(f, f0, 0.001), { fov: 56 });
const crossB = (f: number, f0: number) => dolly([0, 2.7, -15.2], [0, 2.4, -2], pushK(f, f0, 0.001), { fov: 54 });
// shot 2: closer push-in on the bag, the hesitant walker at frame-left (x -2, z -2).
// FIX fix-round batch 1 (parent score 7.5, shot 2): same empty-road problem as shot 1
// (~45% below the bag). Camera lower + closer, look raised, so the walker fills
// 36-65% of the frame height and the bag sits at ~61%.
const crossC = (f: number, f0: number) => dolly([0, 1.7, -9.2], [0, 1.1, -2], pushK(f, f0, 0.001), { fov: 56 });
const crossD = (f: number, f0: number) => dolly([0, 1.65, -8.6], [0, 1.1, -2], pushK(f, f0, 0.001), { fov: 54 });
// shots 3, 15: Shima on the throne at (0, 1.2, 13.8), LOW HERO angle from 1.6 m,
// looking UP at 2.8 m, so the ornate throne + gold finial loom above her.
// (Same grammar as Majapahit kingC/D, verified: the leads fill ~40% of frame height.)
const throneA = (f: number, f0: number) => dolly([0, 1.6, 9.2], [0, 2.8, 13.8], pushK(f, f0, 0.002), { fov: 56 });
const throneB = (f: number, f0: number) => dolly([0, 1.7, 9.5], [0, 2.8, 13.8], pushK(f, f0, 0.002), { fov: 54 });
// shot 4: the decree. Same low-hero throne framing, pulled back 0.6 m and widened
// to fov 58 so Shima (centre) + two bowed ministers (x +-1.1) all fit abreast.
const decreeA = (f: number, f0: number) => dolly([0, 1.6, 8.6], [0, 2.7, 13.8], pushK(f, f0, 0.002), { fov: 58 });
const decreeB = (f: number, f0: number) => dolly([0, 1.7, 8.9], [0, 2.7, 13.8], pushK(f, f0, 0.002), { fov: 56 });
// shot 5: close-up on the stone table (0, 0.9, 6.2) in the palace yard. The thief
// stands behind the table at (0, 0, 7.5); the camera looks slightly DOWN at the
// coins, so the table top + coins + keris fill the lower frame and the thief's
// head clears the top edge (verified by the angle: head top sits ~17 deg above
// the look axis vs 22 deg vertical half-fov).
const tableA = (f: number, f0: number) => dolly([0, 1.8, 2.6], [0, 1.0, 6.2], pushK(f, f0, 0.002), { fov: 44 });
const tableB = (f: number, f0: number) => dolly([0, 1.75, 2.9], [0, 1.0, 6.2], pushK(f, f0, 0.002), { fov: 42 });
// shot 6: the Arab king close-up at (1.2, 0, -5.5), camera from the south-west so
// the gold bag reads behind him at frame-right, fully in the frame, low in the frame.
// FIX fix-round batch 1 (parent score 7.5, shot 6): the old framing (look x 0.9,
// fov 46) put the bag centre 14.3 deg off-axis vs 13.4 deg half-fov, so the bag was
// cut in half at the right edge. Look shifted toward the bag (x 0.55, z -5.2) and
// fov widened to 50, so the bag sits ~7 deg off-axis and fits whole with margin;
// the king shifts ~7 deg left of centre and stays the biggest figure. Look raised
// (y 1.7) so the empty road below the king's feet shrinks to ~15%.
const arabA = (f: number, f0: number) => dolly([-0.6, 1.9, -10.8], [0.55, 1.7, -5.2], pushK(f, f0, 0.002), { fov: 50 });
const arabB = (f: number, f0: number) => dolly([-0.5, 1.85, -10.3], [0.55, 1.7, -5.2], pushK(f, f0, 0.002), { fov: 48 });
// shot 7: the king places the bag. Wide enough for the king (south of the bag) +
// four watching rakyat (north of the bag, x +-2.6, where the portrait frame fits them).
const placeA = (f: number, f0: number) => dolly([0, 2.3, -11], [0, 0.7, -2.5], pushK(f, f0, 0.001), { fov: 54 });
const placeB = (f: number, f0: number) => dolly([0, 2.2, -10.5], [0, 0.7, -2.5], pushK(f, f0, 0.001), { fov: 52 });
// shot 8: the crowd. Two profile watchers flank the bag at x +-2.5 (the widest the
// portrait frame fits at this depth) + four more behind the bag to the north, so
// the crowd reads as a ring around the gold, not a line across the frame.
const crowdA = (f: number, f0: number) => dolly([0, 2.2, -10.5], [0, 1.0, -0.5], pushK(f, f0, 0.001), { fov: 56 });
const crowdB = (f: number, f0: number) => dolly([0, 2.1, -10], [0, 1.0, -0.5], pushK(f, f0, 0.001), { fov: 54 });
// shot 12: the prince walks north up the road. The camera TRACKS him: his z is a
// pure function of f (cast.ts princeWalk12 uses the same formula), so the camera
// keys below and the staging can never drift apart. Walk speed 0.05 m/f = 1.5 m/s.
// FIX fix-round 2: the follow camera sits 0.9 m WEST of the prince (pos x -0.9,
// look x 0), so by parallax the gold bag (x 0, z -2, 6 m ahead of the prince)
// reads WEST of his silhouette instead of hiding directly behind him on the
// same line. At the still (f1136) the bag's east edge sits ~0.8 deg clear of
// the prince's west edge, the whole bag visible.
export const princeZ12 = (f: number) => -11 + (f - 1077) * 0.05;
const followA = (f: number, f0: number) => dolly([-0.9, 2.0, princeZ12(f) - 5], [0, 1.25, princeZ12(f) + 0.3], pushK(f, f0, 0.001), { fov: 54 });
const followB = (f: number, f0: number) => dolly([-0.9, 1.95, princeZ12(f) - 4.6], [0, 1.25, princeZ12(f) + 0.3], pushK(f, f0, 0.001), { fov: 52 });
// shot 13: the foot on the bag. LOW close-up from the east side: the camera looks
// west-northwest at ground level, so the prince's legs (side view, walking north)
// + the bag fill the frame. The bag sits 0.4 m north of his standing spot, so
// his forward foot overlaps it in screen space.
const footA = (f: number, f0: number) => dolly([2.2, 0.5, -4.2], [-0.2, 0.3, -2.2], pushK(f, f0, 0.002), { fov: 44 });
const footB = (f: number, f0: number) => dolly([2.0, 0.48, -3.9], [-0.2, 0.3, -2.2], pushK(f, f0, 0.002), { fov: 42 });
// shot 14: the prince frozen over the bag + the gasping crowd. The prince stands
// at (0, 0, -2.6); the three rakyat cluster near the bag (x +-1.5, z -2 and one
// north of the bag) because the portrait frame cannot fit a wide crowd at this depth.
const freezeA = (f: number, f0: number) => dolly([0, 1.9, -8.5], [0, 1.0, -2.5], pushK(f, f0, 0.001), { fov: 52 });
const freezeB = (f: number, f0: number) => dolly([0, 1.85, -8.1], [0, 1.0, -2.5], pushK(f, f0, 0.001), { fov: 50 });
// shot 16: three ministers kneeling ON the second stair step (x -0.8/0/0.8,
// y 0.9, z 12.5), the throne looming behind them. The camera pulls back to
// z 8.5 and widens to fov 60 so all three fit abreast (outer edge 15.7 deg vs
// 18.0 deg horizontal half-fov) at 44-61% of the frame height, jackets readable,
// the sun disc at ~6% and the throne back towering behind them; the foreground
// below them is the textured staircase, not empty yard.
// FIX fix-round 3 (parent score 6.5, shot 16): the old camera (pos y 1.6,
// z 8.0, look y 1.2, fov 56) was too close for the group width (side ministers
// cut at the frame edges) and, with the ministers buried in the step, only
// their heads cleared the stone.
const kneelA = (f: number, f0: number) => dolly([0, 1.75, 8.0], [0, 1.45, 12.5], pushK(f, f0, 0.001), { fov: 62 });
const kneelB = (f: number, f0: number) => dolly([0, 1.7, 8.5], [0, 1.4, 12.5], pushK(f, f0, 0.001), { fov: 60 });
// shot 17: mercy. Shima on the throne (0, 1.2, 14.2) + the prince kneeling ON
// the first stair step (0.7, 0.6, 11.8), foot forward. The camera pulls back
// to z 7.6 and its look drops to y 1.7 and shifts east (x 0.35, toward the
// prince), so the prince reads whole at 57-74% of the frame height, clear of
// the big text band, while Shima stays centre-right with her head at ~36%
// (was 42%) and the throne sun disc at ~15%.
// FIX fix-round 3 (parent score 7.5, shot 17): the old camera (pos y 1.7,
// z 8.6, look y 2.2, fov 56) looked UP at the throne, so the low kneeling
// prince fell below the bottom edge and only his head showed, bottom-left.
const mercyA = (f: number, f0: number) => dolly([0, 1.65, 7.4], [0.35, 1.75, 13.0], pushK(f, f0, 0.002), { fov: 58 });
const mercyB = (f: number, f0: number) => dolly([0, 1.6, 7.6], [0.35, 1.7, 13.0], pushK(f, f0, 0.002), { fov: 56 });
// shot 19: Shima at the roadside (1.5, 0, -6), looking south at the camera. The
// bag reads low in the frame behind her, 4 m north.
const roadA = (f: number, f0: number) => dolly([0.8, 1.8, -11.5], [1.3, 1.5, -6], pushK(f, f0, 0.002), { fov: 46 });
const roadB = (f: number, f0: number) => dolly([0.85, 1.75, -11], [1.3, 1.5, -6], pushK(f, f0, 0.002), { fov: 44 });

const CAMS: Record<number, Key[]> = {
  // Rule (Konda/4K/Majapahit): a glide key starts 20 f BEFORE the mid-shot still frame (dur 20), so the
  // still shows the intended second framing. Frame table LOCKED 2026-12-03 (2100 f, VO terukur).
  // Mid-shot still frames: S1 f51, S2 f147, S3 f298, S4 f438, S5 f508, S6 f606, S7 f715, S8 f791,
  // S9 f847, S10 f900, S11 f1002, S12 f1136, S13 f1247, S14 f1323, S15 f1407, S16 f1500, S17 f1628,
  // S18 f1776, S19 f1880, S20 f2015.
  1: [{ f: 0, s: (f) => crossA(f, 0) }, { f: 31, dur: 20, s: (f) => crossB(f, 31) }],
  2: [{ f: 102, s: (f) => crossC(f, 102) }, { f: 127, dur: 20, s: (f) => crossD(f, 127) }],
  3: [{ f: 192, s: (f) => throneA(f, 192) }, { f: 278, dur: 20, s: (f) => throneB(f, 278) }],
  4: [{ f: 403, s: (f) => decreeA(f, 403) }, { f: 418, dur: 20, s: (f) => decreeB(f, 418) }],
  5: [{ f: 472, s: (f) => tableA(f, 472) }, { f: 488, dur: 20, s: (f) => tableB(f, 488) }],
  6: [{ f: 543, s: (f) => arabA(f, 543) }, { f: 586, dur: 20, s: (f) => arabB(f, 586) }],
  7: [{ f: 669, s: (f) => placeA(f, 669) }, { f: 695, dur: 20, s: (f) => placeB(f, 695) }],
  8: [{ f: 761, s: (f) => crowdA(f, 761) }, { f: 771, dur: 20, s: (f) => crowdB(f, 771) }],
  9: [{ f: 820, s: (f) => crossA(f, 820) }, { f: 827, dur: 20, s: (f) => crossB(f, 827) }],
  10: [{ f: 873, s: (f) => crossA(f, 873) }, { f: 880, dur: 20, s: (f) => crossB(f, 880) }],
  11: [{ f: 926, s: (f) => crossA(f, 926) }, { f: 982, dur: 20, s: (f) => crossB(f, 982) }],
  12: [{ f: 1077, s: (f) => followA(f, 1077) }, { f: 1116, dur: 20, s: (f) => followB(f, 1116) }],
  13: [{ f: 1194, s: (f) => footA(f, 1194) }, { f: 1227, dur: 20, s: (f) => footB(f, 1227) }],
  14: [{ f: 1300, s: (f) => freezeA(f, 1300) }, { f: 1303, dur: 20, s: (f) => freezeB(f, 1303) }],
  15: [{ f: 1346, s: (f) => throneA(f, 1346) }, { f: 1387, dur: 20, s: (f) => throneB(f, 1387) }],
  16: [{ f: 1467, s: (f) => kneelA(f, 1467) }, { f: 1480, dur: 20, s: (f) => kneelB(f, 1480) }],
  17: [{ f: 1533, s: (f) => mercyA(f, 1533) }, { f: 1608, dur: 20, s: (f) => mercyB(f, 1608) }],
  18: [{ f: 1722, s: (f) => crossA(f, 1722) }, { f: 1756, dur: 20, s: (f) => crossB(f, 1756) }],
  19: [{ f: 1830, s: (f) => roadA(f, 1830) }, { f: 1860, dur: 20, s: (f) => roadB(f, 1860) }],
  20: [{ f: 1929, s: (f) => crossA(f, 1929) }, { f: 1995, dur: 20, s: (f) => crossB(f, 1995) }],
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
 *  DOF on close-ups only (shots 5, 13, 19); wides and throne shots stay sharp. */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 0 },
  { f: 472, cInf: 6, focus: () => [0, 0.9, 6] }, // the coins on the stone table
  { f: 543, cInf: 0 },
  { f: 1194, cInf: 6, focus: () => [0, 0.3, -2] }, // the foot on the gold bag
  { f: 1300, cInf: 0 },
  { f: 1830, cInf: 6, focus: () => [1.5, 1.5, -6] }, // Shima at the roadside
  { f: 1929, cInf: 0 },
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
