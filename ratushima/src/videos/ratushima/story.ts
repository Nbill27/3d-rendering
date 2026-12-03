// RATU SHIMA - Emas 3 Tahun di Jalan, Tak Ada yang Berani Ambil (59.2 s, 1776 f @ 30 fps, 1080x1920).
// Kerajaan Kalingga, Jawa Tengah, 674. Channel INFOIN AJA.
// Engine: Remotion + three.js cartoon-3D (world.ts / cast.ts / toon.ts), copied from the
// Majapahit project, new cast + story + Kalingga world (sandstone + teak + ijuk, not red brick).
// VO script UNCHANGED (script.md, 148 kata, ~59.2 detik).
//
// FRAME TABLE PROVISIONAL (VO belum ada): Google TTS 403 (lihat MEMORY.md), jadi frame table
// ini dibangun dari tabel waktu script.md (@150 kata/menit, 8 baris VO, 148 kata). Begitu VO
// final ada dan diukur faster-whisper, frame table DIKUNCI ULANG dari timing kata yang terukur
// (seperti Majapahit: whisper_mix.json), dan shot yang bergeser di-render ulang. Stills di
// bawah memakai frame table provisional ini. Total 1776 frame (frame 0-1775).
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
export const TOTAL = 1776;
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

// ---------------- VO segments (ESTIMASI script.md @150 kata/menit, PROVISIONAL) ----------------
// Times are ESTIMATED from script.md (148 kata @150 kata/menit = 59.2 s). The VO has not been
// generated yet (Google TTS 403). Once the final VO is measured with faster-whisper, this
// table is re-locked from the measured word timings and the frame table below is re-locked too.
export type VoSeg = { id: string; a: number; b: number; text: string };
export const VO: VoSeg[] = [
  { id: "SEG00", a: 0.00, b: 6.40, text: "Emas tergeletak di tengah jalan selama tiga tahun. Tidak ada satu orang pun yang berani menyentuhnya." },
  { id: "SEG01", a: 6.40, b: 14.80, text: "Ini bukan dongeng. Tahun 674, di Kerajaan Kalingga, Jawa Tengah, Ratu Shima bikin hukum paling keras se-Jawa: ketahuan mencuri, tangan dipotong." },
  { id: "SEG02", a: 14.80, b: 24.40, text: "Seorang raja Arab dengar kabar itu, dan dia tidak percaya. Jadi dia taruh sekantong emas di persimpangan jalan, persis di depan mata semua orang." },
  { id: "SEG03", a: 24.40, b: 30.80, text: "Berbulan-bulan lewat. Setahun lewat. Tiga tahun lewat. Kantong itu tetap di sana, tidak bergeser sejengkal pun." },
  { id: "SEG04", a: 30.80, b: 38.40, text: "Sampai suatu hari, yang menyentuhnya justru putra mahkota. Anak kandung sang ratu sendiri. Kakinya tidak sengaja menginjak kantong itu." },
  { id: "SEG05", a: 38.40, b: 42.00, text: "Ratu Shima tidak ragu. Anak sendiri tetap dihukum mati." },
  { id: "SEG06", a: 42.00, b: 48.40, text: "Seluruh menteri berlutut memohon. Akhirnya hukuman itu diringankan. Bukan dibebaskan, kakinya yang menyentuh emas itu dipotong." },
  { id: "SEG07", a: 48.40, b: 59.20, text: "Jadi kalau kamu lewat jalan itu hari ini, tanya dirimu sendiri: beranikah kamu menyentuh emas yang bukan milikmu? Ratu Shima sudah menjawabnya, lebih dari 1300 tahun lalu." },
];

export type Phase = "dusk" | "night";
export type ShotDef = {
  id: number; a: number; b: number; light: Phase; vo: string; beat: string;
  chars: string; moves: string[]; text?: string;
};
export const SHOTS: ShotDef[] = [
  // ---- SCENE 1 hook (SEG00: 0-6.4 s, f0-192) ----
  { id: 1, a: 0, b: 75, light: "dusk", vo: "SEG00", beat: "Wide crossroads; the gold bag glows in the middle; rakyat pass at a distance; VO: Emas tergeletak di tengah jalan selama tiga tahun",
    chars: "CHAR_RAKYAT x4 (background)", moves: ["camera glide in", "gold glow pulses", "rakyat walk", "clouds drift"], text: "EMAS DI TENGAH JALAN" },
  { id: 2, a: 75, b: 192, light: "dusk", vo: "SEG00", beat: "Closer to the bag; a walker's feet stop, hesitate, then turn back; VO: Tidak ada satu orang pun yang berani menyentuhnya",
    chars: "CHAR_RAKYAT x1 (walker)", moves: ["camera push-in to the bag", "feet stop then turn back", "gold glow", "grass sways"], text: "TAK ADA YANG BERANI AMBIL" },
  // ---- SCENE 2 the law (SEG01: 6.4-14.8 s, f192-444) ----
  { id: 3, a: 192, b: 300, light: "dusk", vo: "SEG01", beat: "Ratu Shima on the throne, two guards at her sides; sandstone + teak palace; VO: Tahun 674, di Kerajaan Kalingga, Jawa Tengah, Ratu Shima",
    chars: "CHAR_SHIMA + CHAR_PENJAGA x2", moves: ["camera push-in low-hero", "Shima turns to camera", "torches flicker", "banners wave"], text: "TAHUN 674" },
  { id: 4, a: 300, b: 380, light: "dusk", vo: "SEG01", beat: "Shima raises her hand in decree; two ministers bow listening; VO: bikin hukum paling keras se-Jawa",
    chars: "CHAR_SHIMA + CHAR_MENTERI x2", moves: ["Shima's hand rises", "ministers bow", "camera push-in", "torches flicker"], text: "HUKUM PALING KERAS" },
  { id: 5, a: 380, b: 444, light: "dusk", vo: "SEG01", beat: "Close-up: a hand reaches for gold coins on a stone table, a guard's keris lies across it, the hand pulls back; VO: ketahuan mencuri, tangan dipotong",
    chars: "CHAR_RAKYAT x1 (thief, hand only in frame)", moves: ["hand reaches then pulls back", "keris across the table", "camera push-in", "coins glint"], text: "TANGAN DIPOTONG" },
  // ---- SCENE 3 the test (SEG02: 14.8-24.4 s, f444-732) ----
  { id: 6, a: 444, b: 540, light: "dusk", vo: "SEG02", beat: "The Arab king leans forward, unbelieving, hand raised in doubt; VO: Seorang raja Arab dengar kabar itu, dan dia tidak percaya",
    chars: "CHAR_RAJAARAB", moves: ["camera push-in", "king shakes his head slowly", "robe moves", "torches flicker"], text: "DIA TIDAK PERCAYA" },
  { id: 7, a: 540, b: 640, light: "dusk", vo: "SEG02", beat: "The Arab king sets the gold bag down at the crossroads, in front of everyone; rakyat watch from the sides; VO: Jadi dia taruh sekantong emas di persimpangan jalan",
    chars: "CHAR_RAJAARAB + CHAR_RAKYAT x4", moves: ["king bends to place the bag", "rakyat turn to watch", "camera glide", "gold glow"] },
  { id: 8, a: 640, b: 732, light: "dusk", vo: "SEG02", beat: "The crowd stares at the bag from a distance, nobody moves; VO: persis di depan mata semua orang",
    chars: "CHAR_RAKYAT x6", moves: ["camera glide along the crowd", "heads turn to the bag", "gold glow", "leaves fall"] },
  // ---- SCENE 4 time passes (SEG03: 24.4-30.8 s, f732-924) ----
  // Shots 9-11 use the SAME framing as shot 1 (the only deliberate repeat: time passes, the place does not change).
  { id: 9, a: 732, b: 800, light: "dusk", vo: "SEG03", beat: "Same framing as shot 1; the sky shifts, leaves fall, the bag stays; VO: Berbulan-bulan lewat",
    chars: "none", moves: ["sky changes", "leaves fall", "camera creep push-in", "gold glow"], text: "BERBULAN-BULAN LEWAT" },
  { id: 10, a: 800, b: 860, light: "night", vo: "SEG03", beat: "Same framing; rain falls, puddles on the road, the wet bag stays put; VO: Setahun lewat",
    chars: "none", moves: ["rain falls", "puddles glint", "camera creep", "gold glow dimmed"], text: "SETAHUN LEWAT" },
  { id: 11, a: 860, b: 924, light: "dusk", vo: "SEG03", beat: "Same framing; wild grass grows around the bag, dust settles on it, still unmoved; VO: Tiga tahun lewat. Kantong itu tetap di sana, tidak bergeser sejengkal pun",
    chars: "none", moves: ["wild grass sways", "camera creep", "dust drifts", "gold glow"], text: "TIGA TAHUN LEWAT" },
  // ---- SCENE 5 the twist (SEG04: 30.8-38.4 s, f924-1152) ----
  { id: 12, a: 924, b: 1010, light: "dusk", vo: "SEG04", beat: "The crown prince walks the road toward the crossroads, approaching the bag; VO: Sampai suatu hari, yang menyentuhnya justru putra mahkota",
    chars: "CHAR_PANGERAN", moves: ["prince walks (right then left foot)", "camera follows", "torches", "grass"] },
  { id: 13, a: 1010, b: 1090, light: "dusk", vo: "SEG04", beat: "Close-up: the prince's foot steps on the gold bag; VO: Anak kandung sang ratu sendiri. Kakinya tidak sengaja menginjak kantong itu",
    chars: "CHAR_PANGERAN (feet + lower body)", moves: ["foot steps then presses down", "bag squashes slightly", "camera push-in", "dust"], text: "ANAK KANDUNG SANG RATU" },
  { id: 14, a: 1090, b: 1152, light: "dusk", vo: "SEG04", beat: "The prince freezes, staring at his foot on the bag; rakyat at the sides gasp; VO: (beat holds, no new words)",
    chars: "CHAR_PANGERAN + CHAR_RAKYAT x3", moves: ["prince freezes then bows his head", "rakyat hands to mouths", "camera push-in"] },
  // ---- SCENE 6 the verdict (SEG05-SEG06: 38.4-48.4 s, f1152-1452) ----
  { id: 15, a: 1152, b: 1260, light: "night", vo: "SEG05", beat: "Shima on the throne, cold and still, raises one hand to pass the sentence; VO: Ratu Shima tidak ragu. Anak sendiri tetap dihukum mati",
    chars: "CHAR_SHIMA + CHAR_PENJAGA x2", moves: ["camera push-in", "Shima's hand rises", "torches dim", "banners still"], text: "HUKUMAN MATI" },
  { id: 16, a: 1260, b: 1360, light: "dusk", vo: "SEG06", beat: "The ministers kneel begging, hands raised toward the throne; VO: Seluruh menteri berlutut memohon",
    chars: "CHAR_MENTERI x3", moves: ["ministers kneel", "begging hands rise", "camera push-in", "torches flicker"] },
  { id: 17, a: 1360, b: 1452, light: "dusk", vo: "SEG06", beat: "Shima's hand lowers in mercy; the prince kneels, head bowed, foot forward; VO: Akhirnya hukuman itu diringankan. Bukan dibebaskan, kakinya yang menyentuh emas itu dipotong",
    chars: "CHAR_SHIMA + CHAR_PANGERAN", moves: ["Shima's hand lowers", "prince kneels", "camera push-in", "torches flicker"], text: "BUKAN DIBEBASKAN / KAKI DIPOTONG" },
  // ---- SCENE 7 the loop (SEG07: 48.4-59.2 s, f1452-1776) ----
  { id: 18, a: 1452, b: 1560, light: "dusk", vo: "SEG07", beat: "Back to the crossroads; the gold bag; a traveller passes, glances, keeps walking; VO: Jadi kalau kamu lewat jalan itu hari ini",
    chars: "CHAR_RAKYAT x1 (traveller)", moves: ["traveller walks then glances", "camera glide", "gold glow", "leaves fall"] },
  { id: 19, a: 1560, b: 1680, light: "dusk", vo: "SEG07", beat: "Shima stands at the roadside, looking at the viewer, calm; VO: Ratu Shima sudah menjawabnya, lebih dari 1300 tahun lalu",
    chars: "CHAR_SHIMA", moves: ["camera slow push-in", "Shima looks at camera", "robe moves", "torches"], text: "LEBIH DARI 1300 TAHUN LALU" },
  { id: 20, a: 1680, b: 1776, light: "dusk", vo: "SEG07", beat: "End card: INFOIN AJA logo + question to the viewer over the crossroads; VO: beranikah kamu menyentuh emas yang bukan milikmu?",
    chars: "none", moves: ["camera slow push-in", "logo fades in", "gold glow", "clouds drift"], text: "INFOIN AJA" },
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
export const princeZ12 = (f: number) => -11 + (f - 924) * 0.05;
const followA = (f: number, f0: number) => dolly([0, 2.0, princeZ12(f) - 5], [0, 1.25, princeZ12(f) + 0.3], pushK(f, f0, 0.001), { fov: 54 });
const followB = (f: number, f0: number) => dolly([0, 1.95, princeZ12(f) - 4.6], [0, 1.25, princeZ12(f) + 0.3], pushK(f, f0, 0.001), { fov: 52 });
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
// shot 16: three ministers kneeling before the terrace (x -1.0/0/1.0, z 11.5).
// Kneeling figures are short by nature; the camera stands close (3.8 m) so the
// group still fills the frame, with the throne looming behind them.
const kneelA = (f: number, f0: number) => dolly([0, 1.6, 8.0], [0, 1.2, 11.8], pushK(f, f0, 0.001), { fov: 56 });
const kneelB = (f: number, f0: number) => dolly([0, 1.55, 8.3], [0, 1.2, 11.8], pushK(f, f0, 0.001), { fov: 54 });
// shot 17: mercy. Shima on the throne (0, 1.2, 14.2) + the prince kneeling at
// (0.7, 0, 11.8), foot forward. Same low-hero family as the decree shot.
const mercyA = (f: number, f0: number) => dolly([0, 1.7, 8.6], [0, 2.2, 13.5], pushK(f, f0, 0.002), { fov: 56 });
const mercyB = (f: number, f0: number) => dolly([0, 1.75, 8.9], [0, 2.2, 13.5], pushK(f, f0, 0.002), { fov: 54 });
// shot 19: Shima at the roadside (1.5, 0, -6), looking south at the camera. The
// bag reads low in the frame behind her, 4 m north.
const roadA = (f: number, f0: number) => dolly([0.8, 1.8, -11.5], [1.3, 1.5, -6], pushK(f, f0, 0.002), { fov: 46 });
const roadB = (f: number, f0: number) => dolly([0.85, 1.75, -11], [1.3, 1.5, -6], pushK(f, f0, 0.002), { fov: 44 });

const CAMS: Record<number, Key[]> = {
  // Rule (Konda/4K/Majapahit): a glide key starts 20 f BEFORE the mid-shot still frame (dur 20), so the
  // still shows the intended second framing. Frame table PROVISIONAL 2026-12-03 (1776 f).
  // Mid-shot still frames: S1 f37, S2 f133, S3 f246, S4 f340, S5 f412, S6 f492, S7 f590, S8 f686,
  // S9 f766, S10 f830, S11 f892, S12 f967, S13 f1050, S14 f1121, S15 f1206, S16 f1310, S17 f1406,
  // S18 f1506, S19 f1620, S20 f1728.
  1: [{ f: 0, s: (f) => crossA(f, 0) }, { f: 17, dur: 20, s: (f) => crossB(f, 17) }],
  2: [{ f: 75, s: (f) => crossC(f, 75) }, { f: 113, dur: 20, s: (f) => crossD(f, 113) }],
  3: [{ f: 192, s: (f) => throneA(f, 192) }, { f: 226, dur: 20, s: (f) => throneB(f, 226) }],
  4: [{ f: 300, s: (f) => decreeA(f, 300) }, { f: 320, dur: 20, s: (f) => decreeB(f, 320) }],
  5: [{ f: 380, s: (f) => tableA(f, 380) }, { f: 392, dur: 20, s: (f) => tableB(f, 392) }],
  6: [{ f: 444, s: (f) => arabA(f, 444) }, { f: 472, dur: 20, s: (f) => arabB(f, 472) }],
  7: [{ f: 540, s: (f) => placeA(f, 540) }, { f: 570, dur: 20, s: (f) => placeB(f, 570) }],
  8: [{ f: 640, s: (f) => crowdA(f, 640) }, { f: 666, dur: 20, s: (f) => crowdB(f, 666) }],
  9: [{ f: 732, s: (f) => crossA(f, 732) }, { f: 746, dur: 20, s: (f) => crossB(f, 746) }],
  10: [{ f: 800, s: (f) => crossA(f, 800) }, { f: 810, dur: 20, s: (f) => crossB(f, 810) }],
  11: [{ f: 860, s: (f) => crossA(f, 860) }, { f: 872, dur: 20, s: (f) => crossB(f, 872) }],
  12: [{ f: 924, s: (f) => followA(f, 924) }, { f: 947, dur: 20, s: (f) => followB(f, 947) }],
  13: [{ f: 1010, s: (f) => footA(f, 1010) }, { f: 1030, dur: 20, s: (f) => footB(f, 1030) }],
  14: [{ f: 1090, s: (f) => freezeA(f, 1090) }, { f: 1101, dur: 20, s: (f) => freezeB(f, 1101) }],
  15: [{ f: 1152, s: (f) => throneA(f, 1152) }, { f: 1186, dur: 20, s: (f) => throneB(f, 1186) }],
  16: [{ f: 1260, s: (f) => kneelA(f, 1260) }, { f: 1290, dur: 20, s: (f) => kneelB(f, 1290) }],
  17: [{ f: 1360, s: (f) => mercyA(f, 1360) }, { f: 1386, dur: 20, s: (f) => mercyB(f, 1386) }],
  18: [{ f: 1452, s: (f) => crossA(f, 1452) }, { f: 1486, dur: 20, s: (f) => crossB(f, 1486) }],
  19: [{ f: 1560, s: (f) => roadA(f, 1560) }, { f: 1600, dur: 20, s: (f) => roadB(f, 1600) }],
  20: [{ f: 1680, s: (f) => crossA(f, 1680) }, { f: 1708, dur: 20, s: (f) => crossB(f, 1708) }],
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
  { f: 380, cInf: 6, focus: () => [0, 0.9, 6] }, // the coins on the stone table
  { f: 444, cInf: 0 },
  { f: 1010, cInf: 6, focus: () => [0, 0.3, -2] }, // the foot on the gold bag
  { f: 1090, cInf: 0 },
  { f: 1560, cInf: 6, focus: () => [1.5, 1.5, -6] }, // Shima at the roadside
  { f: 1680, cInf: 0 },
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
