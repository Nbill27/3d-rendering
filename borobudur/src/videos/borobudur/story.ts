// BOROBUDUR - Candi Buddha Terbesar di Dunia, Hilang 800 Tahun (84.0 s, 2520 f @ 30 fps, 1080x1920).
// Magelang, Jawa Tengah, 825-1991. Channel INFOIN AJA.
// Engine: Remotion + three.js cartoon-3D (world.ts / cast.ts / toon.ts), copied from the
// Keumalahayati project, new cast + story + Borobudur temple world (9 terraces + 72 stupas
// + jungle + Merapi, not palace + ships).
// VO script UNCHANGED (script.md, 146 kata, 18 baris).
//
// FRAME TABLE LOCKED (2026-12-04, dari timing kata terukur faster-whisper,
// remotion/whisper_mix.json: VO 82,49 detik, kata terakhir berakhir 82,12).
// Total 2520 frame (frame 0-2519) = 84,00 detik (pola Ratu Shima: VO 82,49 detik
// jadi video 2520 frame / 84,00 detik, kata terakhir berakhir 82,12 + hold CTA
// 1,88 detik). Shot boundaries fall in the gaps between VO words (midpoint of each
// gap, rounded to the nearest frame; zero-gap boundaries use floor, same as Ratu
// Shima frame 820). Semua 27 batas diverifikasi ulang dari word timing Whisper.
//
// FAKTA YANG DIJAGA (facts.md, terverifikasi): 825 adalah estimasi dari relief +
// prasasti, BUKAN tanggal prasasti. Alasan ditinggalkan TIDAK DIKETAHUI dan masih
// diperdebatkan sejarawan. Teori letusan kataklismik Merapi DIBANTAH penelitian
// UNESCO (Bahar awal 1980-an; Voute dan Nossin 1985-86). Letusan Merapi terjadi
// sebelum, selama, dan sesudah pembangunan; kerusakan hanya "diduga" ikut
// berkontribusi pada pindah 928 (Newhall dkk 2000). Naskah TIDAK mengklaim
// letusan mengubur candi. "800 tahun hilang" adalah pembulatan dari ~abad ke-10
// ke 1814, bukan angka pasti.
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
// Mist drifts in every mist-phase shot (fog + translucent planes, world.ts).
// The temple stands at (0, 0, -4) in EVERY shot, the clearing south (z 8..20) is
// the ground action zone, Merapi stands at (-70, 0, -130) in EVERY north-west shot.
//
// World layout (ENVIRONMENT_BIBLE.md, fixed landmarks, same in every shot):
// the temple is centred at (0, 0, -4), base 24 m wide (x -12..12, z -16..8),
// 6 square terraces (24/21/18/15/12/9 m, 1.4 m each) + 3 circular terraces
// (r 4.4/3.6/2.8 m, 1.1 m each) + the great stupa on top (~15 m total).
// 72 perforated stupas in rings 32/24/16 on the circular terraces. 6 seated
// Buddha statues in niches on the south face of terrace 1. Jungle all around,
// denser near the temple. Merapi far north-west. Bamboo scaffolding on the
// south face (shots 20-21 only). The UNESCO plaque at (2.5, 0, 11.5) (shots 22-27).
export const FPS = 30;
export const TOTAL = 2520;
// Top place/year label (wowo 2026-12-03 22:21, corrected from 3 s): the label shows
// ONLY in the first 4-5 s of the video, then never again. Long text = 5 s, short
// text = 4 s. This label ("MAGELANG • 825", 14 chars) is short text,
// so 4 s = 120 frames. Borobudur.tsx hides the overlay at f >= LABEL_FRAMES.
// Rule applies to all 10 history videos (each with its own label length).
export const LABEL_FRAMES = 120;
export const SEED = 20261204;
export const D0 = 0; // ground plane y
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
/** reference camera ease: symmetric smootherstep (attack = release) */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };

// ---------------- VO segments (TERUKUR faster-whisper, whisper_mix.json, LOCKED) ----------------
// Times are MEASURED from the real VO (audio/mix.wav, 82,49 detik, 30 segmen).
// Shot boundaries fall in the gaps between VO words.
export type VoSeg = { id: string; a: number; b: number; text: string };
export const VO: VoSeg[] = [
  { id: "SEG01", a: 0.00, b: 5.82, text: "Candi terbesar di dunia ini hilang 800 tahun, tertutup hutan dan abu vulkanik." },
  { id: "SEG02", a: 6.30, b: 9.90, text: "Ini Borobudur, candi Buddha terbesar di dunia." },
  { id: "SEG03", a: 10.34, b: 15.96, text: "Dibangun abad kesembilan, masa Wangsa Syailendra, selesai sekitar tahun 825." },
  { id: "SEG04", a: 16.72, b: 21.92, text: "Isinya 2.672 panel relief dan 504 arca Buddha." },
  { id: "SEG05", a: 22.46, b: 23.88, text: "Lalu kenapa ditinggalkan?" },
  { id: "SEG06", a: 24.42, b: 26.42, text: "Tapi ada yang ketinggalan." },
  { id: "SEG07", a: 26.42, b: 30.38, text: "Sekitar abad kesepuluh, pusat kerajaan pindah ke Jawa Timur." },
  { id: "SEG08", a: 30.82, b: 33.90, text: "Mpu Sindok pindah ibu kota tahun 928." },
  { id: "SEG09", a: 34.72, b: 38.88, text: "Abu Merapi jatuh berkali-kali, tapi tidak ada letusan yang menguburnya sekaligus." },
  { id: "SEG10", a: 39.38, b: 42.58, text: "Sejarawan sampai hari ini masih memperdebatkan alasan pastinya." },
  { id: "SEG11", a: 43.32, b: 44.86, text: "Yang ketiga mengubah semuanya." },
  { id: "SEG12", a: 45.50, b: 49.84, text: "Hutan tumbuh, batu tertutup tanah, candi ini hilang dari ingatan." },
  { id: "SEG13", a: 50.46, b: 55.98, text: "Delapan ratus tahun kemudian, 1814, Raffles mengirim insinyur Cornelius." },
  { id: "SEG14", a: 56.46, b: 59.70, text: "Dua ratus pekerja menebang pohon 45 hari." },
  { id: "SEG15", a: 60.16, b: 65.98, text: "UNESCO memugarnya besar-besaran, 1973 sampai 1983." },
  { id: "SEG16", a: 66.76, b: 71.78, text: "Tahun 1991, Borobudur resmi jadi Situs Warisan Dunia." },
  { id: "SEG17", a: 72.34, b: 76.80, text: "Jadi jawabannya: pusat kekuasaan pindah, lalu alam menutupnya perlahan." },
  { id: "SEG18", a: 77.28, b: 82.12, text: "Candi yang hilang 800 tahun, sekarang berdiri lagi. Kamu sudah pernah ke sana?" },
];

export type Phase = "day" | "mist" | "dusk" | "dust" | "ash";
export type ShotDef = {
  id: number; a: number; b: number; light: Phase; vo: string; beat: string;
  chars: string; moves: string[]; text?: string;
};
export const SHOTS: ShotDef[] = [
  // ---- SCENE 1 hook (SEG01: 0-5.82 s, f0-182) ----
  { id: 1, a: 0, b: 104, light: "mist", vo: "SEG01", beat: "The temple lost in mist and jungle, silent; VO: Candi terbesar di dunia ini hilang 800 tahun",
    chars: "none", moves: ["camera glide in", "mist drifts", "birds", "clouds"], text: "800 TAHUN" },
  { id: 2, a: 104, b: 182, light: "mist", vo: "SEG01", beat: "Dense forest, ash falling slowly through the mist; VO: tertutup hutan dan abu vulkanik",
    chars: "none", moves: ["camera push-in", "ash falls", "mist drifts", "trees sway"], text: "" },
  // ---- SCENE 2 the reveal (SEG02: 6.30-9.90 s, f182-304) ----
  { id: 3, a: 182, b: 304, light: "day", vo: "SEG02", beat: "The reveal: the great temple in morning sun, mist lifting; VO: Ini Borobudur, candi Buddha terbesar di dunia (one wide reveal, 4.07 s)",
    chars: "none", moves: ["camera glide in", "mist lifts", "birds", "sun breaks through"], text: "CANDI BUDDHA TERBESAR DI DUNIA" },
  // ---- SCENE 3 the building (SEG03: 10.34-15.96 s, f304-490) ----
  { id: 4, a: 304, b: 403, light: "dust", vo: "SEG03", beat: "Builders carving stone at the temple base, stone blocks + ramp; VO: Dibangun abad kesembilan, masa Wangsa Syailendra",
    chars: "CHAR_PEMBANGUN_1 + CHAR_PEMBANGUN_2", moves: ["camera push-in", "hammers strike", "dust puffs", "birds"], text: "DIBANGUN ABAD KESEMBILAN" },
  { id: 5, a: 403, b: 490, light: "dust", vo: "SEG03", beat: "King Samaratungga watches the temple rise, builders hauling stone; VO: selesai sekitar tahun 825",
    chars: "CHAR_SAMARATUNGGA + CHAR_PEMBANGUN_1/2", moves: ["king points up", "builders look up", "camera push-in", "dust"], text: "SELESAI 825" },
  // ---- SCENE 4 the contents (SEG04: 16.72-21.92 s, f490-666) ----
  { id: 6, a: 490, b: 597, light: "dust", vo: "SEG04", beat: "Close-up of the relief wall, the carver at work; VO: Isinya 2.672 panel relief",
    chars: "CHAR_PEMAHAT + CHAR_PEMBANGUN_2", moves: ["camera push-in", "hammer strikes", "relief details", "dust"], text: "2.672 PANEL RELIEF" },
  { id: 7, a: 597, b: 666, light: "dust", vo: "SEG04", beat: "A row of seated Buddha statues in their niches; VO: dan 504 arca Buddha",
    chars: "none (statues are world props)", moves: ["camera glide", "statues still", "birds", "light shifts"], text: "504 ARCA BUDDHA" },
  // ---- SCENE 5 the question (SEG05+06: 22.46-26.42 s, f666-792) ----
  { id: 8, a: 666, b: 792, light: "dusk", vo: "SEG05+SEG06", beat: "The temple empty at dusk, a forgotten offering on the ground; VO: Lalu kenapa ditinggalkan? Tapi ada yang ketinggalan (4.2 s, two lines)",
    chars: "none", moves: ["camera slow push-in", "mist drifts", "birds leave", "light fades"], text: "LALU KENAPA DITINGGALKAN? / TAPI ADA YANG KETINGGALAN" },
  // ---- SCENE 6 the move (SEG07+08: 26.42-33.90 s, f792-1029) ----
  { id: 9, a: 792, b: 918, light: "dusk", vo: "SEG07", beat: "The royal procession leaves east along the clearing, Mpu Sindok leading; VO: Sekitar abad kesepuluh, pusat kerajaan pindah ke Jawa Timur",
    chars: "CHAR_MPU_SINDOK + CHAR_MENTERI_1 + CHAR_PRAJURIT_JAWA", moves: ["procession marches (right then left foot)", "camera follows", "banners", "dust"], text: "PUSAT KERAJAAN PINDAH" },
  { id: 10, a: 918, b: 1029, light: "dusk", vo: "SEG08", beat: "Mpu Sindok close-up, walking east, the temple behind him; VO: Mpu Sindok pindah ibu kota tahun 928",
    chars: "CHAR_MPU_SINDOK + CHAR_MENTERI_1", moves: ["camera follows", "Sindok marches", "dust", "light fades"], text: "MPU SINDOK 928" },
  // ---- SCENE 7 the ash (SEG09: 34.72-38.88 s, f1029-1174) ----
  { id: 11, a: 1029, b: 1092, light: "day", vo: "SEG09", beat: "Merapi smoking in the distance, ash falling; VO: Abu Merapi jatuh berkali-kali",
    chars: "none", moves: ["camera push-in", "smoke drifts", "ash falls", "clouds"], text: "ABU MERAPI JATUH" },
  { id: 12, a: 1092, b: 1174, light: "ash", vo: "SEG09", beat: "Ash settling on the temple, but not burying it; VO: tapi tidak ada letusan yang menguburnya sekaligus",
    chars: "none", moves: ["camera push-in", "ash settles", "birds", "light holds"], text: "TIDAK MENGUBURNYA SEKALIGUS" },
  // ---- SCENE 8 the debate (SEG10: 39.38-42.58 s, f1174-1289) ----
  { id: 13, a: 1174, b: 1289, light: "day", vo: "SEG10", beat: "Two historians debate with scrolls in the clearing, the temple behind them; VO: Sejarawan sampai hari ini masih memperdebatkan alasan pastinya",
    chars: "CHAR_SEJARAWAN_1 + CHAR_SEJARAWAN_2", moves: ["camera push-in", "historian points", "scroll unrolls", "birds"], text: "MASIH DIPERDEBATKAN" },
  // ---- SCENE 9 the swallowing (SEG11+12: 43.32-49.84 s, f1289-1505) ----
  { id: 14, a: 1289, b: 1355, light: "mist", vo: "SEG11", beat: "Vines sprout on the temple wall; VO: Yang ketiga mengubah semuanya",
    chars: "none", moves: ["camera push-in", "vines grow", "mist drifts", "leaves rustle"], text: "YANG KETIGA MENGUBAH SEMUANYA" },
  { id: 15, a: 1355, b: 1442, light: "mist", vo: "SEG12", beat: "Vines cover the reliefs; VO: Hutan tumbuh, batu tertutup tanah",
    chars: "none", moves: ["camera glide", "vines spread", "mist thickens", "trees sway"], text: "HUTAN TUMBUH" },
  { id: 16, a: 1442, b: 1505, light: "mist", vo: "SEG12", beat: "The temple swallowed by jungle and mist; VO: candi ini hilang dari ingatan",
    chars: "none", moves: ["camera glide in", "mist closes in", "trees sway", "birds leave"], text: "HILANG DARI INGATAN" },
  // ---- SCENE 10 the rediscovery (SEG13+14: 50.46-59.70 s, f1505-1798) ----
  { id: 17, a: 1505, b: 1556, light: "day", vo: "SEG13", beat: "The mist lifts, the light changes, time has passed; VO: Delapan ratus tahun kemudian, 1814",
    chars: "none", moves: ["camera push-in", "mist lifts", "light brightens", "birds return"], text: "800 TAHUN KEMUDIAN / 1814" },
  { id: 18, a: 1556, b: 1687, light: "day", vo: "SEG13", beat: "Raffles and Cornelius at the jungle edge with a map; VO: Raffles mengirim insinyur Cornelius",
    chars: "CHAR_RAFFLES + CHAR_CORNELIS + CHAR_PEKERJA", moves: ["camera push-in", "Cornelius holds the map", "worker clears brush", "birds"], text: "RAFFLES MENGIRIM CORNELIUS" },
  { id: 19, a: 1687, b: 1798, light: "day", vo: "SEG14", beat: "Two hundred workers fell trees, the temple emerges; VO: Dua ratus pekerja menebang pohon 45 hari",
    chars: "CHAR_PEKERJA x4", moves: ["axes swing", "trees fall", "camera push-in", "dust"], text: "200 PEKERJA / 45 HARI" },
  // ---- SCENE 11 the restoration (SEG15+16: 60.16-71.78 s, f1798-2162) ----
  { id: 20, a: 1798, b: 1864, light: "day", vo: "SEG15", beat: "Bamboo scaffolding against the temple face, restorers at work; VO: UNESCO memugarnya besar-besaran",
    chars: "CHAR_PETUGAS x3", moves: ["camera push-in", "restorers work", "scaffold sways", "dust"], text: "UNESCO MEMUGARNYA" },
  { id: 21, a: 1864, b: 1991, light: "day", vo: "SEG15", beat: "Stones being reset into the wall; VO: 1973 sampai 1983",
    chars: "CHAR_PETUGAS x2 + CHAR_PEKERJA", moves: ["camera push-in", "stones set", "hammers tap", "birds"], text: "1973-1983" },
  { id: 22, a: 1991, b: 2060, light: "day", vo: "SEG16", beat: "The UNESCO plaque, an official and a restorer; VO: Tahun 1991, Borobudur resmi jadi",
    chars: "CHAR_PETUGAS + CHAR_PEJABAT", moves: ["camera push-in", "plaque gleams", "birds", "light holds"], text: "TAHUN 1991" },
  { id: 23, a: 2060, b: 2162, light: "day", vo: "SEG16", beat: "The restored temple in sunlight, visitors looking up; VO: Situs Warisan Dunia",
    chars: "CHAR_WARGA_1 + CHAR_IBU", moves: ["camera glide in", "visitors look up", "birds", "clouds"], text: "SITUS WARISAN DUNIA" },
  // ---- SCENE 12 the payoff (SEG17: 72.34-76.80 s, f2162-2311) ----
  { id: 24, a: 2162, b: 2206, light: "day", vo: "SEG17", beat: "The answer snap, the temple + the text; VO: Jadi jawabannya (1.47 s shot)",
    chars: "none", moves: ["camera push-in", "text snaps", "birds", "light holds"], text: "JADI JAWABANNYA" },
  { id: 25, a: 2206, b: 2311, light: "day", vo: "SEG17", beat: "The payoff wide: temple + jungle + Merapi; VO: pusat kekuasaan pindah, lalu alam menutupnya perlahan",
    chars: "none", moves: ["camera slow push-in", "mist drifts", "birds", "clouds"], text: "PUSAT KEKUASAAN PINDAH / ALAM MENUTUPNYA PERLAHAN" },
  // ---- SCENE 13 the loop (SEG18: 77.28-82.12 s, f2311-2520) ----
  { id: 26, a: 2311, b: 2427, light: "day", vo: "SEG18", beat: "The temple standing again, visitors in the clearing; VO: Candi yang hilang 800 tahun, sekarang berdiri lagi",
    chars: "CHAR_WARGA_1 + CHAR_IBU", moves: ["camera glide in", "visitors look up", "birds", "clouds"], text: "CANDI YANG HILANG 800 TAHUN / SEKARANG BERDIRI LAGI" },
  { id: 27, a: 2427, b: 2520, light: "mist", vo: "SEG18", beat: "End card: the SAME framing as shot 1, the temple in mist; VO: Kamu sudah pernah ke sana?",
    chars: "none", moves: ["camera slow push-in", "logo fades in", "mist drifts", "birds"], text: "KAMU SUDAH PERNAH KE SANA? / INFOIN AJA" },
];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

// ---------------- shared motion formulas (cast.ts + world.ts use the same ones) ----------------
// Shot 9-10: the royal procession marches east along the clearing at z 10, 0.05 m/f = 1.5 m/s.
// marchX9(f) is the shared formula (story.ts + cast.ts + world.ts), so camera and
// staging can never drift apart. Shot 9 runs f792-918 (x -6 -> 0.3); shot 10
// continues f918-1029 (x 0.3 -> 5.85).
export const marchX9 = (f: number) => -6 + (f - 792) * 0.05;
// Shot 19: the two felled trees rotate from standing to fallen across the shot.
// treeFall9(f) is 0 at f1687 (standing) and 1 at f1798 (fallen, ~78 deg).
export const treeFall19 = (f: number) => smooth((f - 1687) / 111);
// Shot 14-15: the vines grow across shots 14-15 (0 at f1289, 1 at f1442).
export const vineGrow = (f: number) => smooth(clamp01((f - 1289) / 153));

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
// shots 1, 27: the temple wide from the clearing, looking north. The temple
// (0, 0, -4, ~15 m tall, 24 m wide) sits at the look point. Shots 1 and 27
// reuse this framing EXACTLY (the loop: the story returns to its first image).
const templeWideA = (f: number, f0: number) => dolly([0, 3.0, 16], [0, 6.5, -4], pushK(f, f0, 0.001), { fov: 58 });
const templeWideB = (f: number, f0: number) => dolly([0, 2.9, 15.2], [0, 6.5, -4], pushK(f, f0, 0.001), { fov: 56 });
// shot 2: the forest + ash. FIX ROUND 1: the old camera sat in the tree-free
// clearing corridor (z 13), so S2 looked identical to S1. The camera is pulled
// back into the south grass (z 26) with dedicated forest-edge trees at
// (+-3.6, 0, 12) (world.ts, shot-2-only) framing the edges, so the temple
// reads small and misty behind them and the forest + falling ash dominate.
const forestA = (f: number, f0: number) => dolly([0, 1.8, 26], [0, 5.5, -4], pushK(f, f0, 0.001), { fov: 60 });
const forestB = (f: number, f0: number) => dolly([0, 1.75, 25], [0, 5.5, -4], pushK(f, f0, 0.001), { fov: 58 });
// shot 3: the reveal. Same temple wide, pulled back + higher, so the whole
// temple reads against the morning sky.
const revealA = (f: number, f0: number) => dolly([0, 3.2, 16], [0, 6.5, -4], pushK(f, f0, 0.001), { fov: 58 });
const revealB = (f: number, f0: number) => dolly([0, 3.1, 15.2], [0, 6.5, -4], pushK(f, f0, 0.001), { fov: 56 });
// shot 4: the builders carving at the south face of terrace 1 (z 8). The carvers
// stand at (2, 0, 9.5) facing the camera, hammers raised; the relief wall reads
// behind them. Camera ~4.5 m away, fov 48: visible height ~4 m at the wall,
// so the carvers (head top ~1.8 m) read head 25-27%, feet 85-90%.
const carveA = (f: number, f0: number) => dolly([2, 1.8, 14], [2, 1.2, 8.5], pushK(f, f0, 0.002), { fov: 48 });
const carveB = (f: number, f0: number) => dolly([2.1, 1.75, 13.5], [2, 1.2, 8.5], pushK(f, f0, 0.002), { fov: 46 });
// shot 5: the temple rising. King Samaratungga + builders before the stone wall.
// Medium shot: a wide from z 16 put the king below the frame entirely (proj
// check 2026-12-04), so the king reads centre-frame at (0, 0, 9), builders at
// (+-0.7, 0, 9.5), the temple wall looming behind them; "SELESAI 825" carries it.
const risingA = (f: number, f0: number) => dolly([0, 1.9, 14], [0, 1.3, 9], pushK(f, f0, 0.001), { fov: 50 });
const risingB = (f: number, f0: number) => dolly([0, 1.85, 13.5], [0, 1.3, 9], pushK(f, f0, 0.001), { fov: 48 });
// shot 6: the relief close-up. The carver at (0, 0, 9.5) leans over the relief
// wall (z 8); camera ~4.5 m away, fov 50: visible width ~2.4 m at the wall,
// so the carver (x 0) and the second builder (x 0.7) both fit.
const reliefA = (f: number, f0: number) => dolly([0.5, 1.6, 14], [0, 1.2, 8.5], pushK(f, f0, 0.002), { fov: 52 });
const reliefB = (f: number, f0: number) => dolly([0.55, 1.55, 13.5], [0, 1.2, 8.5], pushK(f, f0, 0.002), { fov: 50 });
// shot 7: the Buddha statues in their niches on the south face of terrace 1.
// FIX ROUND 1 (revised): the first diagonal attempt (camera x -4.5, look x 1.5)
// put the nearest statue at x -39% (out of frame): the look point was too far
// right for a camera that close. The camera is pulled back and the look point
// moved left so the whole 4 m row fits: nearest statue ~11% from the left
// edge, farthest ~95%, nearest ~26% tall (statues scaled 1.15x, ~1.55 m, the
// real niche-Buddha height), farthest ~18%. The row recedes across the frame.
const statuesA = (f: number, f0: number) => dolly([-4.1, 1.65, 13.8], [-0.5, 1.1, 8.2], pushK(f, f0, 0.002), { fov: 62 });
const statuesB = (f: number, f0: number) => dolly([-3.93, 1.62, 13.19], [-0.5, 1.1, 8.2], pushK(f, f0, 0.002), { fov: 60 });
// shot 8: the empty temple at dusk. Same temple wide as shot 1, dusk light.
const emptyA = (f: number, f0: number) => dolly([0, 3.0, 16], [0, 6.5, -4], pushK(f, f0, 0.001), { fov: 58 });
const emptyB = (f: number, f0: number) => dolly([0, 2.9, 15.2], [0, 6.5, -4], pushK(f, f0, 0.001), { fov: 56 });
// shot 9: the procession marches east along the clearing at z 10. Camera from
// the south, tracking the march: the march x is marchX9(f) (story.ts), the same
// formula the staging uses, so camera and staging can never drift apart.
// FIX ROUND 1: the old camera (z 15/14.5, fov 56/54) was too tight: the three
// marchers stacked (heads at x 22%/32%/50%, bodies overlapping). The camera is
// pulled back (z 18/17.5) and widened (fov 62/60) and the marchers are spread
// (minister -1.0, guard -1.9, all z 10), so all three read fully.
const marchA = (f: number, f0: number) => dolly([marchX9(f), 2.0, 18], [marchX9(f), 1.2, 10], pushK(f, f0, 0.001), { fov: 62 });
const marchB = (f: number, f0: number) => dolly([marchX9(f), 1.95, 17.5], [marchX9(f), 1.2, 10], pushK(f, f0, 0.001), { fov: 60 });
// shot 10: Mpu Sindok close-up, still marching east. Camera at z 14 (4 m from
// the march line), fov 54: visible width ~2.3 m, so Sindok (x marchX) and the
// follower (x marchX - 0.7) both fit. BATCH 2 FIX: the camera axis sits 0.15 m
// LEFT of the march line (marchX - 0.15): at the still the minister's head
// left edge projected to x 0.0% (touching the frame edge) and his head drifted
// to 11.5% by the end of the shot. Shifting the axis left puts Sindok at
// ~58% and the minister's head centre at ~22% (head left edge ~7%). Moving the
// minister toward Sindok instead would overlap their bodies (only 2.5% gap).
const sindokA = (f: number, f0: number) => dolly([marchX9(f) - 0.15, 1.8, 14], [marchX9(f) - 0.15, 1.4, 10], pushK(f, f0, 0.002), { fov: 54 });
const sindokB = (f: number, f0: number) => dolly([marchX9(f) - 0.15, 1.85, 13.8], [marchX9(f) - 0.15, 1.4, 10], pushK(f, f0, 0.002), { fov: 52 });
// shot 11: Merapi in the distance. Camera sits WEST of the temple and looks
// north-west at the cone (-70, 0, -130). The temple is OUT of frame by design
// (the cone fills the frame, peak ~31% / base ~66%); the shot is pure Merapi
// + smoke + ash + distant forest.
// FIX ROUND 2: the old camera sat SOUTH of the temple (0, 2.5, 12) looking
// north-west THROUGH it; the dolly only slides ~2% toward the look point, so
// at f1061 the camera was 1.3 m from terrace 3's south face and the sightline
// to the Merapi apex pierced terrace 3. The point projection never tested
// occlusion, so its "peak 30.8% / base 64.1%" was false. The new west camera
// is verified by ray-vs-temple-AABB across the whole shot (f1029-1092):
// apex (30.8%, 43.0%), base y 66.3%, 0 temple corners in frame, smoke in
// frame, distant tree line at the horizon. Nearest bush 14.5 m from the path.
const merapiA = (f: number, f0: number) => dolly([-16, 2.5, 6], [-55.3, 25.0, -139.0], pushK(f, f0, 0.001), { fov: 58 });
const merapiB = (f: number, f0: number) => dolly([-18, 2.5, 4], [-55.3, 25.0, -139.0], pushK(f, f0, 0.001), { fov: 56 });
// shot 12: ash settling on the temple. Same temple wide (the old close camera
// at z 10 sat inside the temple wall and cut the stupa top).
const ashA = (f: number, f0: number) => dolly([0, 3.0, 16], [0, 6.5, -4], pushK(f, f0, 0.001), { fov: 58 });
const ashB = (f: number, f0: number) => dolly([0, 2.9, 15.2], [0, 6.5, -4], pushK(f, f0, 0.001), { fov: 56 });
// shot 13: the historians debate in the clearing at (0.5, 0, 10), the temple
// behind them. Camera ~5 m away, fov 50: both historians fit abreast.
const debateA = (f: number, f0: number) => dolly([0.5, 1.9, 16], [0.5, 1.3, 10], pushK(f, f0, 0.002), { fov: 52 });
const debateB = (f: number, f0: number) => dolly([0.55, 1.85, 15.5], [0.5, 1.3, 10], pushK(f, f0, 0.002), { fov: 50 });
// shot 14: vines sprouting on the terrace wall. Close-up, fov 46.
const vinesA = (f: number, f0: number) => dolly([0.5, 1.5, 12], [0.5, 1.2, 8.15], pushK(f, f0, 0.002), { fov: 46 });
const vinesB = (f: number, f0: number) => dolly([0.5, 1.45, 11.5], [0.5, 1.2, 8.15], pushK(f, f0, 0.002), { fov: 44 });
// shot 15: vines covering the reliefs. Camera pulled back, looking at the
// temple's south face from the south-west.
const coveringA = (f: number, f0: number) => dolly([-3, 2.0, 13], [0, 3.5, -2], pushK(f, f0, 0.001), { fov: 52 });
const coveringB = (f: number, f0: number) => dolly([-2.9, 1.95, 12.5], [0, 3.5, -2], pushK(f, f0, 0.001), { fov: 50 });
// shot 16: the temple swallowed by jungle. Same temple wide, mist phase.
const swallowedA = (f: number, f0: number) => dolly([0, 3.0, 16], [0, 6.5, -4], pushK(f, f0, 0.001), { fov: 58 });
const swallowedB = (f: number, f0: number) => dolly([0, 2.9, 15.2], [0, 6.5, -4], pushK(f, f0, 0.001), { fov: 56 });
// shot 17: time passes. The mist lifts; the temple reads in clear morning light.
const timepassA = (f: number, f0: number) => dolly([0, 3.0, 16], [0, 6.5, -4], pushK(f, f0, 0.001), { fov: 58 });
const timepassB = (f: number, f0: number) => dolly([0, 2.9, 15.2], [0, 6.5, -4], pushK(f, f0, 0.001), { fov: 56 });
// shot 18: Raffles and Cornelius at the jungle edge (1.5, 0, 12), the temple
// behind them. BATCH 2 FIX: the old camera (z 17.5, fov 52) put the worker's
// head right edge at 99.2% (touching the frame edge, waving arm would clip)
// AND his head overlapped Cornelius's head by ~7% (only 0.3 m lateral gap,
// worker 0.5 m behind). The group is spread (Raffles 0.8 -> 0.5, worker
// 2.3 -> 2.7, 0.7 m from Cornelius) and the camera pulled back (z 19,
// fov 56) so all three heads read separated with the worker's right edge
// clear of the frame. Camera ~6 m away, fov 56: visible width ~4.2 m.
const rafflesA = (f: number, f0: number) => dolly([1, 1.9, 19], [1.5, 1.3, 12], pushK(f, f0, 0.002), { fov: 56 });
const rafflesB = (f: number, f0: number) => dolly([1.05, 1.85, 18.5], [1.5, 1.3, 12], pushK(f, f0, 0.002), { fov: 54 });
// shot 19: the workers fell trees in the clearing (0, 0, 12). Camera at z 20
// (8 m from the work line), fov 60: visible width ~5.4 m, so the falling trees
// (x +-1.9) and the workers (x +-1.5) all fit.
const fellingA = (f: number, f0: number) => dolly([0, 2.2, 20], [0, 1.5, 12], pushK(f, f0, 0.001), { fov: 60 });
const fellingB = (f: number, f0: number) => dolly([0, 2.15, 19.2], [0, 1.5, 12], pushK(f, f0, 0.001), { fov: 58 });
// shot 20: the scaffolding on the temple's south face. Camera straight north
// (axis x 0): the two platform restorers (x +-0.7, y 2.8) and the ground
// restorer (x 0, y 0) read centre-frame.
const scaffoldA = (f: number, f0: number) => dolly([0, 2.5, 18], [0, 4, -2], pushK(f, f0, 0.001), { fov: 60 });
const scaffoldB = (f: number, f0: number) => dolly([0, 2.4, 17.5], [0, 4, -2], pushK(f, f0, 0.001), { fov: 58 });
// shot 21: stones being reset into the south face. Camera pulled back to
// z 16 (6.5 m from the wall), fov 52, so all three men fit with feet in frame.
// BATCH 3 FIX: the old camera (z 14.5, pushK 0.002) put the worker's head
// right edge at 105.9% (out of frame) on the still and 105.1% by the end of
// the shot; the dolly tightens the framing ~22% across this 127 f shot. The
// camera is pulled back 1.5 m and pushK is 0.001, so the worker's head right
// edge reads 92.5% on the still and 96.2% at the end of the shot.
const resetA = (f: number, f0: number) => dolly([1, 1.9, 16], [0, 1.2, 8], pushK(f, f0, 0.001), { fov: 52 });
const resetB = (f: number, f0: number) => dolly([1.05, 1.85, 15.5], [0, 1.2, 8], pushK(f, f0, 0.001), { fov: 50 });
// shot 22: the UNESCO plaque at (2.5, 0, 11.5), a standing slab 1.0 m wide and
// 1.6 m tall with a gold plate, flanked by the restorer and the official.
// BATCH 3 FIX: the old plaque at (2.5, 0, 6) sat INSIDE terrace 1 (solid block
// x -12..12, y 0-1.4, z -16..8), so the plaque and the characters' legs were
// hidden behind the terrace face (ray-vs-AABB: OCCLUDED BY TEMPLE). The plaque
// moves south into the clearing (z 11.5, characters at z 12) and the camera
// moves back with it (z 18.2/17.7, ~6 m from the plaque) so the framing is
// kept; pushK is 0.001 so the heads stay in frame to the end of the shot.
// The plaque at z 11.5 is verified OUT of frame in shots 23-27 (S23/S26 left
// edge x 107%, S24/S25/S27 x 161-204%), so the S27 loop-back framing = S1.
const plaqueA = (f: number, f0: number) => dolly([2.5, 1.8, 18.2], [2.5, 1.2, 11.5], pushK(f, f0, 0.001), { fov: 52 });
const plaqueB = (f: number, f0: number) => dolly([2.55, 1.75, 17.7], [2.5, 1.2, 11.5], pushK(f, f0, 0.001), { fov: 50 });
// shot 23: the restored temple in sunlight, visitors looking up. The temple is
// 15 m tall, so a normal wide (fov 56, look y 6) would cut the visitors at the
// knees: the camera looks up at the temple while they stand at its base. Wide
// + low instead: camera (0, 2.2, 18), look (0, 4.5, -4), fov 64. The temple
// top reads ~12%, the visitors at (0, 0, 9) read head ~62%, feet ~77%
// (15% tall, correct scale figures for a wide shot, exempt from the 40% rule).
const restoredA = (f: number, f0: number) => dolly([0, 2.2, 18], [0, 4.5, -4], pushK(f, f0, 0.001), { fov: 64 });
const restoredB = (f: number, f0: number) => dolly([0, 2.15, 17.2], [0, 4.5, -4], pushK(f, f0, 0.001), { fov: 62 });
// shot 24: the answer snap. Temple + text, 1.47 s.
const answerA = (f: number, f0: number) => dolly([0, 3.0, 16], [0, 6.5, -4], pushK(f, f0, 0.001), { fov: 58 });
const answerB = (f: number, f0: number) => dolly([0, 2.9, 15.2], [0, 6.5, -4], pushK(f, f0, 0.001), { fov: 56 });
// shot 25: the payoff wide. Temple + jungle. (Merapi sits NW and is out of frame
// from the north-facing wide; the payoff is the temple.)
const payoffWideA = (f: number, f0: number) => dolly([0, 3.0, 16], [0, 6.5, -4], pushK(f, f0, 0.001), { fov: 58 });
const payoffWideB = (f: number, f0: number) => dolly([0, 2.9, 15.2], [0, 6.5, -4], pushK(f, f0, 0.001), { fov: 56 });
// shot 26: the temple standing again, visitors in the clearing. Same wide + low
// family as shot 23, slightly tighter (fov 60) so it does not feel like a repeat.
const standingA = (f: number, f0: number) => dolly([0, 2.2, 18.5], [0, 4.5, -4], pushK(f, f0, 0.001), { fov: 60 });
const standingB = (f: number, f0: number) => dolly([0, 2.15, 17.7], [0, 4.5, -4], pushK(f, f0, 0.001), { fov: 58 });

const CAMS: Record<number, Key[]> = {
  // Rule (Konda/4K/Majapahit/Ratu Shima/Keumalahayati): a glide key starts 20 f BEFORE the mid-shot still frame (dur 20), so the
  // still shows the intended second framing. Frame table LOCKED 2026-12-04 (2520 f, VO terukur faster-whisper).
  // Mid-shot still frames: S1 f52, S2 f143, S3 f243, S4 f354, S5 f447, S6 f544, S7 f632, S8 f729, S9 f855,
  // S10 f974, S11 f1061, S12 f1133, S13 f1232, S14 f1322, S15 f1399, S16 f1474, S17 f1531, S18 f1622,
  // S19 f1743, S20 f1831, S21 f1928, S22 f2026, S23 f2111, S24 f2184, S25 f2259, S26 f2369, S27 f2474.
  // Shot 24 is only 44 f long, so its glide key starts at start + 3 (f2165), as in Keumalahayati shot 14.
  1: [{ f: 0, s: (f) => templeWideA(f, 0) }, { f: 32, dur: 20, s: (f) => templeWideB(f, 32) }],
  2: [{ f: 104, s: (f) => forestA(f, 104) }, { f: 123, dur: 20, s: (f) => forestB(f, 123) }],
  3: [{ f: 182, s: (f) => revealA(f, 182) }, { f: 223, dur: 20, s: (f) => revealB(f, 223) }],
  4: [{ f: 304, s: (f) => carveA(f, 304) }, { f: 334, dur: 20, s: (f) => carveB(f, 334) }],
  5: [{ f: 403, s: (f) => risingA(f, 403) }, { f: 427, dur: 20, s: (f) => risingB(f, 427) }],
  6: [{ f: 490, s: (f) => reliefA(f, 490) }, { f: 524, dur: 20, s: (f) => reliefB(f, 524) }],
  7: [{ f: 597, s: (f) => statuesA(f, 597) }, { f: 612, dur: 20, s: (f) => statuesB(f, 612) }],
  8: [{ f: 666, s: (f) => emptyA(f, 666) }, { f: 709, dur: 20, s: (f) => emptyB(f, 709) }],
  9: [{ f: 792, s: (f) => marchA(f, 792) }, { f: 835, dur: 20, s: (f) => marchB(f, 835) }],
  10: [{ f: 918, s: (f) => sindokA(f, 918) }, { f: 954, dur: 20, s: (f) => sindokB(f, 954) }],
  11: [{ f: 1029, s: (f) => merapiA(f, 1029) }, { f: 1041, dur: 20, s: (f) => merapiB(f, 1041) }],
  12: [{ f: 1092, s: (f) => ashA(f, 1092) }, { f: 1113, dur: 20, s: (f) => ashB(f, 1113) }],
  13: [{ f: 1174, s: (f) => debateA(f, 1174) }, { f: 1212, dur: 20, s: (f) => debateB(f, 1212) }],
  14: [{ f: 1289, s: (f) => vinesA(f, 1289) }, { f: 1302, dur: 20, s: (f) => vinesB(f, 1302) }],
  15: [{ f: 1355, s: (f) => coveringA(f, 1355) }, { f: 1379, dur: 20, s: (f) => coveringB(f, 1379) }],
  16: [{ f: 1442, s: (f) => swallowedA(f, 1442) }, { f: 1454, dur: 20, s: (f) => swallowedB(f, 1454) }],
  17: [{ f: 1505, s: (f) => timepassA(f, 1505) }, { f: 1511, dur: 20, s: (f) => timepassB(f, 1511) }],
  18: [{ f: 1556, s: (f) => rafflesA(f, 1556) }, { f: 1602, dur: 20, s: (f) => rafflesB(f, 1602) }],
  19: [{ f: 1687, s: (f) => fellingA(f, 1687) }, { f: 1723, dur: 20, s: (f) => fellingB(f, 1723) }],
  20: [{ f: 1798, s: (f) => scaffoldA(f, 1798) }, { f: 1811, dur: 20, s: (f) => scaffoldB(f, 1811) }],
  21: [{ f: 1864, s: (f) => resetA(f, 1864) }, { f: 1908, dur: 20, s: (f) => resetB(f, 1908) }],
  22: [{ f: 1991, s: (f) => plaqueA(f, 1991) }, { f: 2006, dur: 20, s: (f) => plaqueB(f, 2006) }],
  23: [{ f: 2060, s: (f) => restoredA(f, 2060) }, { f: 2091, dur: 20, s: (f) => restoredB(f, 2091) }],
  24: [{ f: 2162, s: (f) => answerA(f, 2162) }, { f: 2165, dur: 20, s: (f) => answerB(f, 2165) }],
  25: [{ f: 2206, s: (f) => payoffWideA(f, 2206) }, { f: 2239, dur: 20, s: (f) => payoffWideB(f, 2239) }],
  26: [{ f: 2311, s: (f) => standingA(f, 2311) }, { f: 2349, dur: 20, s: (f) => standingB(f, 2349) }],
  27: [{ f: 2427, s: (f) => templeWideA(f, 2427) }, { f: 2454, dur: 20, s: (f) => templeWideB(f, 2454) }],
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
 *  DOF on close-ups only (shots 4, 6, 10, 13, 18, 22); wides stay sharp. */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 0 },
  { f: 304, cInf: 6, focus: () => [2, 1.2, 8.5] }, // the carvers at the relief wall
  { f: 403, cInf: 0 },
  { f: 490, cInf: 6, focus: () => [0, 1.2, 8.5] }, // the carver at the relief close-up
  { f: 597, cInf: 0 },
  { f: 918, cInf: 6, focus: (f) => [marchX9(f), 1.4, 10] }, // Mpu Sindok marching east
  { f: 1029, cInf: 0 },
  { f: 1174, cInf: 6, focus: () => [0.5, 1.3, 10] }, // the two historians
  { f: 1289, cInf: 0 },
  { f: 1556, cInf: 6, focus: () => [1.5, 1.3, 12] }, // Raffles and Cornelius
  { f: 1687, cInf: 0 },
  { f: 1991, cInf: 6, focus: () => [2.5, 1.2, 11.5] }, // the UNESCO plaque
  { f: 2060, cInf: 0 },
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
