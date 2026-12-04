// KEUMALAHAYATI - Perempuan Aceh yang Mengalahkan Armada Belanda 1599 (73.0 s, 2190 f @ 30 fps, 1080x1920).
// Kesultanan Aceh, 1599. Channel INFOIN AJA.
// Engine: Remotion + three.js cartoon-3D (world.ts / cast.ts / toon.ts), copied from the
// Ratu Shima project, new cast + story + Aceh coastal world (sea + beach + ships + fort, not palace + crossroads).
// VO script UNCHANGED (script.md, 147 kata, estimasi 58,8 detik @150 kata/menit).
//
// FRAME TABLE LOCKED (2026-12-04, dari timing kata terukur faster-whisper,
// remotion/whisper_mix.json: VO 71,73 detik, kata terakhir berakhir 71,52).
// Total 2190 frame (frame 0-2189) = 73,00 detik (pola Ratu Shima: VO 68,56 detik
// jadi video 2100 frame / 70,00 detik, kata terakhir berakhir 68,48 + hold CTA
// ~1,5 detik; di sini hold CTA 71,52-73,00 = 1,48 detik). Shot boundaries fall
// in the gaps between VO words (midpoint of each gap, rounded to the nearest
// frame; zero-gap boundaries use floor, same as Ratu Shima frame 820).
// Still batch 1/2/3 di frame provisional TIDAK LAGI BERLAKU sebagai bukti shot:
// semua 19 frame tengah bergeser (+24 sampai +384 frame) dan 17 dari 19 frame
// still lama jatuh DI LUAR shot-nya di tabel baru; still relock di-render ulang
// di frame tengah baru dan di-QA terpisah (lihat remotion/stills/relock/).
//
// FAKTA YANG DIJAGA (facts.md, terverifikasi 2026-12-03): John Davis (sumber sezaman)
// membenarkan laksamana Aceh seorang perempuan TAPI tidak menyebut nama Malahayati
// dan tidak mengaitkannya dengan kematian Cornelis; naskah memakai fakta Davis
// sebagai jangkar, jangan klaim lebih. Nama suami TIDAK disebut. Tidak ada klaim
// "laksamana perempuan pertama di dunia" di VO.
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
// Torches burn in every palace, fort and deck shot (obor menyala, api emissive + glow,
// berkedip sin(t)). The two Dutch ships sit at (-8, -28) and (8, -30) in EVERY sea/beach
// shot, the Aceh flagship at (0, -20), never moving (except ship 1 sailing away in shot 15,
// and the loop shot 18 which replays the opening image).
//
// World layout (ENVIRONMENT_BIBLE.md, fixed landmarks, same in every shot):
// the sea lies south (z -60..-12), the beach at z -12..-2, the Sultan's palace stands
// north, x -12..12, z 12..26, facing south; the throne sits at (0, 1.2, 14.5).
// Benteng Inong Balee stands on the east headland (x 14..24, z -6..6). The village
// stilt houses stand west (x -20..-10, z 0..10). Coconut palms edge the beach.
export const FPS = 30;
export const TOTAL = 2190;
// Top place/year label (wowo 2026-12-03 22:21, corrected from 3 s): the label shows
// ONLY in the first 4-5 s of the video, then never again. Long text = 5 s, short
// text = 4 s. This label ("ACEH • 1599", 11 chars) is short text,
// so 4 s = 120 frames. Keumalahayati.tsx hides the overlay at f >= LABEL_FRAMES.
// Rule applies to all 10 history videos (each with its own label length).
export const LABEL_FRAMES = 120;
export const SEED = 20261205;
export const D0 = 0; // ground plane y
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
/** reference camera ease: symmetric smootherstep (attack = release) */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };

// ---------------- VO segments (TERUKUR faster-whisper, whisper_mix.json, LOCKED) ----------------
// Times are MEASURED from the real VO (audio/mix.wav, 71,73 detik, 20 segmen).
// Shot boundaries fall in the gaps between VO words.
export type VoSeg = { id: string; a: number; b: number; text: string };
export const VO: VoSeg[] = [
  { id: "SEG01", a: 0.00, b: 8.34, text: "Tahun 1599, dua kapal Belanda datang ke Aceh. Mereka pulang tanpa komandannya, dibunuh seorang perempuan." },
  { id: "SEG02", a: 9.16, b: 19.12, text: "Namanya Keumalahayati. Suaminya gugur melawan Portugis, dan dia tidak mau berkabung selamanya. Dia minta izin sultan membentuk pasukan dari para janda prajurit yang gugur." },
  { id: "SEG03", a: 19.72, b: 25.84, text: "Seribu janda ikut. Lalu jadi dua ribu. Mereka menamai diri Inong Balee, pasukan para janda." },
  { id: "SEG04", a: 25.84, b: 34.98, text: "Dan catatan pelaut Inggris tahun 1599 membenarkan satu hal: laksamana Aceh waktu itu memang seorang perempuan." },
  { id: "SEG05", a: 35.56, b: 41.78, text: "Bayangkan, di zaman ketika perempuan bahkan jarang disebut dalam catatan perang, dialah yang memegang komando armada." },
  { id: "SEG06", a: 42.38, b: 51.64, text: "Tanggal 11 September 1599, Inong Balee menyerbu kapal Belanda. Cornelis de Houtman tewas di geladak kapalnya sendiri, dan adiknya ditawan." },
  { id: "SEG07", a: 51.64, b: 60.14, text: "Belanda yang datang untuk berdagang lada pulang dengan kabar yang menggemparkan Eropa. Seorang janda dari Aceh baru saja mengalahkan mereka." },
  { id: "SEG08", a: 60.86, b: 71.52, text: "Tahun 2017, Indonesia mengangkatnya jadi Pahlawan Nasional. Tapi coba ingat kalimat pertama tadi: dua kapal datang, komandannya tidak pulang. Itulah Malahayati." },
];

export type Phase = "dusk" | "night";
export type ShotDef = {
  id: number; a: number; b: number; light: Phase; vo: string; beat: string;
  chars: string; moves: string[]; text?: string;
};
export const SHOTS: ShotDef[] = [
  // ---- SCENE 1 hook (SEG01: 0-8.34 s, f0-263) ----
  { id: 1, a: 0, b: 149, light: "dusk", vo: "SEG01", beat: "Wide harbour from the beach looking south to the sea: two Dutch ships at anchor, the Aceh flagship nearer, sea + evening sky; VO: Tahun 1599, dua kapal Belanda datang ke Aceh",
    chars: "CHAR_RAKYAT x3 (beach background)", moves: ["camera glide in", "sails sway", "waves", "clouds drift"], text: "DUA KAPAL BELANDA DATANG" },
  { id: 2, a: 149, b: 263, light: "dusk", vo: "SEG01", beat: "Malahayati on the beach watching the Dutch ships, rencong at her hip, her jilbab in the wind; VO: Mereka pulang tanpa komandannya, dibunuh seorang perempuan",
    chars: "CHAR_MALAHAYATI", moves: ["camera push-in", "jilbab moves", "waves", "ships rock"], text: "DIBUNUH SEORANG PEREMPUAN" },
  // ---- SCENE 2 the request (SEG02: 9.16-19.12 s, f263-583) ----
  { id: 3, a: 263, b: 324, light: "dusk", vo: "SEG02", beat: "Malahayati kneels before the Sultan on the throne, asking permission; one guard at his side; VO: Namanya Keumalahayati (2.0 s shot: continuous push-in + Malahayati bows then looks up + torches flicker)",
    chars: "CHAR_MALAHAYATI + CHAR_SULTAN + CHAR_PENJAGA x1", moves: ["camera push-in", "Malahayati bows then looks up", "torches flicker", "banners wave"], text: "NAMANYA KEUMALAHAYATI" },
  { id: 4, a: 324, b: 448, light: "night", vo: "SEG02", beat: "Malahayati alone at the water's edge at night, head bowed in mourning; widows behind her in the distance; VO: Suaminya gugur melawan Portugis, dan dia tidak mau berkabung selamanya",
    chars: "CHAR_MALAHAYATI + CHAR_INONG x2 (background)", moves: ["camera slow push-in", "waves", "jilbab moves", "fort torches"], text: "TIDAK MAU BERKABUNG" },
  { id: 5, a: 448, b: 583, light: "dusk", vo: "SEG02", beat: "Malahayati raises her rencong, the widows gather behind her; VO: Dia minta izin sultan membentuk pasukan dari para janda prajurit yang gugur",
    chars: "CHAR_MALAHAYATI + CHAR_INONG x3", moves: ["rencong rises", "widows gather", "camera push-in", "banners wave"], text: "PASUKAN PARA JANDA" },
  // ---- SCENE 3 the army (SEG03: 19.72-25.84 s, f583-775) ----
  { id: 6, a: 583, b: 626, light: "dusk", vo: "SEG03", beat: "The widows march along the beach in rows, Malahayati leading at the front; VO: Seribu janda ikut",
    chars: "CHAR_MALAHAYATI + CHAR_INONG x4 (marching)", moves: ["widows march (right then left foot)", "camera follows", "waves", "sand"], text: "SERIBU JANDA IKUT" },
  { id: 7, a: 626, b: 775, light: "dusk", vo: "SEG03", beat: "The full Inong Balee assembled on the beach, Malahayati in front, red banners; VO: Lalu jadi dua ribu. Mereka menamai diri Inong Balee, pasukan para janda",
    chars: "CHAR_MALAHAYATI + CHAR_INONG x6", moves: ["camera push-in", "banners wave", "army stands tall", "waves"], text: "JADI DUA RIBU / INONG BALEE" },
  // ---- SCENE 4 the record (SEG04: 25.84-34.98 s, f775-1058) ----
  { id: 8, a: 775, b: 905, light: "dusk", vo: "SEG04", beat: "John Davis on the Dutch deck, writing in his journal at a table, quill in hand; the Aceh coast behind him; VO: Dan catatan pelaut Inggris tahun 1599 membenarkan satu hal",
    chars: "CHAR_DAVIS + CHAR_PELAUT x1 (background)", moves: ["Davis writes", "camera push-in", "sails sway", "sea"], text: "CATATAN INGGRIS 1599" },
  { id: 9, a: 905, b: 1058, light: "dusk", vo: "SEG04", beat: "Malahayati on the Aceh flagship deck, holding command, red banner flying; VO: laksamana Aceh waktu itu memang seorang perempuan",
    chars: "CHAR_MALAHAYATI + CHAR_INONG x2", moves: ["camera push-in", "banner waves", "sea moves", "mast sways"], text: "LAKSAMANA SEORANG PEREMPUAN" },
  // ---- SCENE 5 the command (SEG05: 35.56-41.78 s, f1058-1262) ----
  { id: 10, a: 1058, b: 1199, light: "dusk", vo: "SEG05", beat: "Malahayati giving orders on deck, her crew working; VO: Bayangkan, di zaman ketika perempuan bahkan jarang disebut dalam catatan perang",
    chars: "CHAR_MALAHAYATI + CHAR_INONG x3", moves: ["Malahayati points", "crew works", "camera push-in", "waves"], text: "JARANG DISEBUT DALAM CATATAN" },
  { id: 11, a: 1199, b: 1262, light: "dusk", vo: "SEG05", beat: "Malahayati raises her rencong high, the fleet behind her; VO: dialah yang memegang komando armada",
    chars: "CHAR_MALAHAYATI + CHAR_INONG x2", moves: ["rencong rises (swordUp)", "camera push-in", "banners", "sea"], text: "DIA MEMEGANG KOMANDO" },
  // ---- SCENE 6 the attack (SEG06: 42.38-51.64 s, f1262-1549) ----
  { id: 12, a: 1262, b: 1429, light: "dusk", vo: "SEG06", beat: "The Inong Balee boats charge toward the Dutch ships, rowing fast; VO: Tanggal 11 September 1599, Inong Balee menyerbu kapal Belanda",
    chars: "CHAR_INONG x4 (in boats) + CHAR_MALAHAYATI (front boat)", moves: ["boats surge forward", "rowers lean", "waves", "camera follows"], text: "11 SEPTEMBER 1599" },
  { id: 13, a: 1429, b: 1514, light: "night", vo: "SEG06", beat: "The duel on the Dutch deck: Malahayati vs Cornelis, rencong raised, torches burning; VO: Cornelis de Houtman tewas di geladak kapalnya sendiri",
    chars: "CHAR_MALAHAYATI + CHAR_CORNELIS + CHAR_PELAUT x1", moves: ["rencong raised", "Cornelis falls back", "camera push-in", "torches flicker"], text: "CORNELIS TEWAS" },
  { id: 14, a: 1514, b: 1549, light: "dusk", vo: "SEG06", beat: "Frederik kneels on the deck, hands bound, captured; VO: dan adiknya ditawan (short 1.17 s beat)",
    chars: "CHAR_FREDERIK + CHAR_INONG x1", moves: ["Frederik kneels", "camera push-in", "sails", "sea"], text: "ADIKNYA DITAWAN" },
  // ---- SCENE 7 the payoff (SEG07: 51.64-60.14 s, f1549-1815) ----
  { id: 15, a: 1549, b: 1717, light: "dusk", vo: "SEG07", beat: "The Dutch ship sails away south, sails full, pepper sacks on deck; VO: Belanda yang datang untuk berdagang lada pulang dengan kabar yang menggemparkan Eropa",
    chars: "none", moves: ["ship moves away", "sails full", "waves", "camera follows"], text: "PULANG DENGAN KABAR" },
  { id: 16, a: 1717, b: 1815, light: "dusk", vo: "SEG07", beat: "Malahayati on the shore, wind, red banner, the payoff slows; half a second of silence before 'Seorang janda dari Aceh'; VO: Seorang janda dari Aceh baru saja mengalahkan mereka",
    chars: "CHAR_MALAHAYATI", moves: ["camera slow push-in", "jilbab moves", "waves", "banner"], text: "SEORANG JANDA DARI ACEH" },
  // ---- SCENE 8 the loop (SEG08: 60.86-71.52 s, f1815-2190) ----
  { id: 17, a: 1815, b: 1950, light: "dusk", vo: "SEG08", beat: "A memorial stone + the red-white flag on the beach; the year 2017; VO: Tahun 2017, Indonesia mengangkatnya jadi Pahlawan Nasional",
    chars: "none", moves: ["camera push-in", "flag waves", "waves", "clouds"], text: "PAHLAWAN NASIONAL 2017" },
  { id: 18, a: 1950, b: 2106, light: "dusk", vo: "SEG08", beat: "Loop: the SAME framing as shot 1, the two ships at dusk; VO: Tapi coba ingat kalimat pertama tadi: dua kapal datang, komandannya tidak pulang",
    chars: "CHAR_RAKYAT x2 (beach background)", moves: ["camera glide", "sails sway", "waves", "clouds"], text: "DUA KAPAL DATANG" },
  { id: 19, a: 2106, b: 2190, light: "dusk", vo: "SEG08", beat: "End card: INFOIN AJA logo + the answer over the harbour; VO: Itulah Malahayati",
    chars: "none", moves: ["camera slow push-in", "logo fades in", "waves", "clouds drift"], text: "ITULAH MALAHAYATI / INFOIN AJA" },
];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

// ---------------- shared motion formulas (cast.ts + world.ts use the same ones) ----------------
// Shot 12: the boats charge from the beach (z -10) toward the Dutch ships (z -22).
// Boat speed 0.11 m/f = 3.3 m/s (a fast rowing charge).
export const boatZ12 = (f: number) => -10 - (f - 1262) * 0.11;
// Shot 15: Dutch ship 1 sails away south from its anchorage (z -28).
// Ship speed 0.08 m/f = 2.4 m/s.
export const ship1Z15 = (f: number) => -28 - (f - 1549) * 0.08;
// Shot 6: the widows march east along the beach at z -6, 0.05 m/f = 1.5 m/s.
export const marchX6 = (f: number) => -2.5 + (f - 583) * 0.05;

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
// shots 1, 18, 19: the harbour wide from the beach, looking south to the sea.
// The Dutch ships (-8, -28) and (8, -30) sit at the look point; the Aceh flagship
// (0, -20) reads nearer, centre. Shots 18 and 19 reuse this framing EXACTLY
// (the loop: the story returns to its first image).
const harborA = (f: number, f0: number) => dolly([0, 2.8, 8], [0, 2.0, -28], pushK(f, f0, 0.001), { fov: 56 });
const harborB = (f: number, f0: number) => dolly([0, 2.7, 7.2], [0, 2.0, -28], pushK(f, f0, 0.001), { fov: 54 });
// shot 2: Malahayati on the beach at (2, 0, -8), facing south at the ships.
// Camera north of her looking south, so the ships read behind her.
const beachCloseA = (f: number, f0: number) => dolly([1, 1.9, -2.5], [1.5, 1.4, -8], pushK(f, f0, 0.002), { fov: 50 });
const beachCloseB = (f: number, f0: number) => dolly([1.1, 1.85, -3], [1.5, 1.4, -8], pushK(f, f0, 0.002), { fov: 48 });
// shot 3: the Sultan on the throne at (0, 1.2, 13.8). Malahayati kneels in
// supplication on the first step in FRONT of the dais (0, 0.3, 10.9), so the camera
// is pulled back to z 5.0-5.8 and the look dropped to y 1.6: the kneeling figure
// (head top 1.4 m, knees 0.3 m) reads whole in the lower frame and the enthroned
// Sultan (head top 2.7 m) reads behind her, the classic supplicant-before-the-throne
// composition. Fix round 1 (2026-12-04): the old camera (z 7.5-8.0, look y 2.6,
// fov 60) put the kneeling figure below the frame bottom, only the top of her
// jilbab showed (verified by projection: head top 91.6%, knees 133.8% out of
// frame); the storyboard's "59%" was never reachable at that distance. New
// framing verified by projection: Malahayati 55-74%, Sultan 36-56%, throne
// finial and gold dome still read at the top, gate lintel stays out of frame.
const sultanA = (f: number, f0: number) => dolly([0, 2.2, 5.0], [0, 1.6, 12.5], pushK(f, f0, 0.002), { fov: 60 });
const sultanB = (f: number, f0: number) => dolly([0, 2.15, 5.5], [0, 1.6, 12.5], pushK(f, f0, 0.002), { fov: 58 });
// shot 4: Malahayati at the water's edge at night (0, 0, -9), head bowed, the sea
// behind her; the widows stand far behind her to the north. Camera north of her.
const shoreNightA = (f: number, f0: number) => dolly([0, 1.9, -3.5], [0, 1.4, -9], pushK(f, f0, 0.002), { fov: 50 });
const shoreNightB = (f: number, f0: number) => dolly([0, 1.85, -4], [0, 1.4, -9], pushK(f, f0, 0.002), { fov: 48 });
// shot 5: Malahayati at (0, 0, -6) raises her rencong; three widows gather behind
// her at z -4..-3. Camera from the south (sea side) looking north to the beach.
const beachGroupA = (f: number, f0: number) => dolly([0, 2.0, -12], [0, 1.3, -6], pushK(f, f0, 0.001), { fov: 54 });
const beachGroupB = (f: number, f0: number) => dolly([0, 1.95, -11.5], [0, 1.3, -6], pushK(f, f0, 0.001), { fov: 52 });
// shot 6: the widows march east along the beach at z -6. Camera from the south,
// tracking the march: the march x is marchX6(f) (story.ts), the same formula the
// staging uses, so camera and staging can never drift apart.
const marchA = (f: number, f0: number) => dolly([marchX6(f), 2.0, -13], [marchX6(f), 1.2, -6], pushK(f, f0, 0.001), { fov: 54 });
const marchB = (f: number, f0: number) => dolly([marchX6(f), 1.95, -12.5], [marchX6(f), 1.2, -6], pushK(f, f0, 0.001), { fov: 52 });
// shot 7: the full army on the beach. Malahayati front centre (0, 0, -5), rows of
// widows behind her at z -3.5..-2. Camera from the south, pulled back + widened
// to fov 58 so the rows fit abreast.
const armyA = (f: number, f0: number) => dolly([0, 2.6, -14], [0, 1.4, -4], pushK(f, f0, 0.001), { fov: 58 });
const armyB = (f: number, f0: number) => dolly([0, 2.5, -13.5], [0, 1.4, -4], pushK(f, f0, 0.001), { fov: 56 });
// shot 8: Davis at his table on the Dutch deck (-8, 1.6, -26.8). Camera on the deck
// south of him, looking north along the deck to the mast and sails. The deck action
// zone is local z +1..+2.5 (world z -27..-25.5); the masts stand north of it
// (local z -1.5/-3.3), so they rise BEHIND Davis, never between him and the camera.
// Davis close-up (shot 8): pulled back from 1.7 m to ~3.0 m so his head, the
// table and the journal all read. Old framing (look y 2.2, d 1.7 m) showed
// torso only, head cut at -35%. New: head top 26%, feet 85%, table 74%,
// journal 73% at the f702 still (fix round 2, projection-verified).
const davisA = (f: number, f0: number) => dolly([-8, 3.4, -24.1], [-8, 2.65, -26.8], pushK(f, f0, 0.002), { fov: 50 });
const davisB = (f: number, f0: number) => dolly([-8, 3.35, -23.7], [-8, 2.65, -26.8], pushK(f, f0, 0.002), { fov: 48 });
// shots 9, 10, 11: the Aceh flagship deck (4, 1.4, -22). Malahayati at (4, 1.4, -20.5).
// Camera on the deck south of her, looking north to the mast and red banner.
// (The flagship sits at x 4, not x 0, so the charging sampans can pass it at x 0.)
const acehDeckA = (f: number, f0: number) => dolly([4, 3.0, -16], [4, 2.0, -20.5], pushK(f, f0, 0.002), { fov: 50 });
const acehDeckB = (f: number, f0: number) => dolly([4, 2.95, -16.5], [4, 2.0, -20.5], pushK(f, f0, 0.002), { fov: 48 });
const acehDeckC = (f: number, f0: number) => dolly([4, 2.8, -16.5], [4, 2.0, -20.5], pushK(f, f0, 0.002), { fov: 48 });
const acehDeckD = (f: number, f0: number) => dolly([4, 2.75, -17], [4, 2.0, -20.5], pushK(f, f0, 0.002), { fov: 46 });
// Shot 11 close-up: pulled back and widened (fov 44 to 50, look y 2.2 to
// 2.4) so Malahayati's head + raised fist fit. Old framing cut her head top
// (-2.8%) and her raised fist (x 92%, y 1.5%, cropped at the top-right
// corner). New: head top 16%, fist (85%, 18%), feet 88% at the f990 still
// (fix round 2, projection-verified).
const acehDeckE = (f: number, f0: number) => dolly([4, 3.05, -17.4], [4, 2.4, -20.5], pushK(f, f0, 0.002), { fov: 50 });
const acehDeckF = (f: number, f0: number) => dolly([4, 3.0, -17.9], [4, 2.4, -20.5], pushK(f, f0, 0.002), { fov: 50 });
// shot 12: the charge. The boats run from the beach (z -10) toward the Dutch ships
// (z -22); boatZ12(f) is the shared formula. Camera high on the beach, tracking
// the lead boat: its z is boatZ12(f), so camera and staging never drift apart.
const chargeA = (f: number, f0: number) => dolly([0, 3.0, boatZ12(f) + 12], [0, 1.5, boatZ12(f)], pushK(f, f0, 0.001), { fov: 58 });
const chargeB = (f: number, f0: number) => dolly([0, 2.9, boatZ12(f) + 11.5], [0, 1.5, boatZ12(f)], pushK(f, f0, 0.001), { fov: 56 });
// shot 13: the duel on the Dutch deck at night. Malahayati (-8.6, 1.6, -26.8) vs
// Cornelis (-7.4, 1.6, -27.6). Camera south of them, torches burning.
// (The duel happens in the action zone, local z +1..+2.5, clear of the masts.)
// Batch 3 projection check (proj_batch3.py): the OLD framing (1.7 m away, look y
// 2.2, fov 46-48) put BOTH duelists out of frame (Malahayati head -40%, x -49%;
// Cornelis head -21%, x 112%), the same too-close failure as old shot 8. New:
// pulled back to ~4.2-4.6 m past the bow (the bow cap sits below the frame,
// y 142%, so it never blocks the duelists), look y 2.6, fov 58-60, axis x -8.0.
// Verified: heads 31-37%, feet 65-75%, rencong tip 24%, sailor 86%, torches
// 20%/80% at the f1188 still.
const duelA = (f: number, f0: number) => dolly([-8, 3.1, -22.6], [-8, 2.6, -27.2], pushK(f, f0, 0.002), { fov: 60 });
const duelB = (f: number, f0: number) => dolly([-8, 3.0, -23.0], [-8, 2.6, -27.2], pushK(f, f0, 0.002), { fov: 58 });
// shot 14: Frederik kneels on the Dutch deck (-8, 1.6, -26.8), captured. Camera
// south of him, looking at the kneeling figure + the guard standing watch.
// Batch 3 projection check (proj_batch3.py): the OLD framing (1.5 m away, look y
// 1.9, fov 46-48) cut Frederik's kneeling head (-14.5%) and put the guard fully
// out right (x 137-185%). New: pulled back to ~3.6-4.0 m past the bow, look y
// 2.4, axis x -7.6 (between Frederik and the guard), fov 54-56. Verified:
// Frederik head 42%, knees 71%; guard head 27%, feet 65% at the f1254 still.
const captiveA = (f: number, f0: number) => dolly([-7.6, 3.1, -22.8], [-7.6, 2.4, -26.8], pushK(f, f0, 0.002), { fov: 56 });
const captiveB = (f: number, f0: number) => dolly([-7.6, 3.0, -23.2], [-7.6, 2.4, -26.8], pushK(f, f0, 0.002), { fov: 54 });
// shot 15: the Dutch ship sails away south; ship1Z15(f) is the shared formula.
// Camera on the beach, following the departing ship.
const sailA = (f: number, f0: number) => dolly([0, 2.8, 8], [-4, 2.0, ship1Z15(f) - 4], pushK(f, f0, 0.001), { fov: 56 });
const sailB = (f: number, f0: number) => dolly([0, 2.7, 7.2], [-4, 2.0, ship1Z15(f) - 4], pushK(f, f0, 0.001), { fov: 54 });
// shot 16: the payoff. Malahayati on the beach at (1, 0, -7), facing the camera,
// calm. The red banner flies behind her. Camera north of her, slow push-in.
const payoffA = (f: number, f0: number) => dolly([0.5, 1.9, -2], [1, 1.4, -7], pushK(f, f0, 0.002), { fov: 48 });
const payoffB = (f: number, f0: number) => dolly([0.55, 1.85, -2.5], [1, 1.4, -7], pushK(f, f0, 0.002), { fov: 46 });
// shot 17: the memorial stone on the beach (4, 0, -6) + the red-white flag.
// Camera from the north-west, looking south-east at the stone, sea behind it.
// Batch 3 projection check (proj_batch3.py): the OLD framing (look x 4.0,
// 4.3 m away, fov 48-50) put the flag fully out right (x 128-148%): the flag
// stands 2.08 m right of the stone. New: look x 4.9 (stone-to-flag midpoint),
// pulled back to ~6.8 m, fov 56-58. Verified: stone cap 36%, base 69%; flag
// pole 24%, flag centre 29%, flag right edge 94% at the f1566 still.
const memorialA = (f: number, f0: number) => dolly([3.2, 2.3, 0.8], [4.9, 1.5, -6], pushK(f, f0, 0.002), { fov: 58 });
const memorialB = (f: number, f0: number) => dolly([3.3, 2.2, 0.3], [4.9, 1.5, -6], pushK(f, f0, 0.002), { fov: 56 });

const CAMS: Record<number, Key[]> = {
  // Rule (Konda/4K/Majapahit/Ratu Shima): a glide key starts 20 f BEFORE the mid-shot still frame (dur 20), so the
  // still shows the intended second framing. Frame table LOCKED 2026-12-04 (2190 f, VO terukur faster-whisper).
  // Mid-shot still frames: S1 f75, S2 f206, S3 f294, S4 f386, S5 f516, S6 f605, S7 f701, S8 f840, S9 f982,
  // S10 f1129, S11 f1231, S12 f1346, S13 f1472, S14 f1532, S15 f1633, S16 f1766, S17 f1883, S18 f2028, S19 f2148.
  // Shot 14 is only 35 f long, so its glide key starts at start + 3 (f1517), as in the provisional table.
  1: [{ f: 0, s: (f) => harborA(f, 0) }, { f: 55, dur: 20, s: (f) => harborB(f, 55) }],
  2: [{ f: 149, s: (f) => beachCloseA(f, 149) }, { f: 186, dur: 20, s: (f) => beachCloseB(f, 186) }],
  3: [{ f: 263, s: (f) => sultanA(f, 263) }, { f: 274, dur: 20, s: (f) => sultanB(f, 274) }],
  4: [{ f: 324, s: (f) => shoreNightA(f, 324) }, { f: 366, dur: 20, s: (f) => shoreNightB(f, 366) }],
  5: [{ f: 448, s: (f) => beachGroupA(f, 448) }, { f: 496, dur: 20, s: (f) => beachGroupB(f, 496) }],
  6: [{ f: 583, s: (f) => marchA(f, 583) }, { f: 585, dur: 20, s: (f) => marchB(f, 585) }],
  7: [{ f: 626, s: (f) => armyA(f, 626) }, { f: 681, dur: 20, s: (f) => armyB(f, 681) }],
  8: [{ f: 775, s: (f) => davisA(f, 775) }, { f: 820, dur: 20, s: (f) => davisB(f, 820) }],
  9: [{ f: 905, s: (f) => acehDeckA(f, 905) }, { f: 962, dur: 20, s: (f) => acehDeckB(f, 962) }],
  10: [{ f: 1058, s: (f) => acehDeckC(f, 1058) }, { f: 1109, dur: 20, s: (f) => acehDeckD(f, 1109) }],
  11: [{ f: 1199, s: (f) => acehDeckE(f, 1199) }, { f: 1211, dur: 20, s: (f) => acehDeckF(f, 1211) }],
  12: [{ f: 1262, s: (f) => chargeA(f, 1262) }, { f: 1326, dur: 20, s: (f) => chargeB(f, 1326) }],
  13: [{ f: 1429, s: (f) => duelA(f, 1429) }, { f: 1452, dur: 20, s: (f) => duelB(f, 1452) }],
  14: [{ f: 1514, s: (f) => captiveA(f, 1514) }, { f: 1517, dur: 20, s: (f) => captiveB(f, 1517) }],
  15: [{ f: 1549, s: (f) => sailA(f, 1549) }, { f: 1613, dur: 20, s: (f) => sailB(f, 1613) }],
  16: [{ f: 1717, s: (f) => payoffA(f, 1717) }, { f: 1746, dur: 20, s: (f) => payoffB(f, 1746) }],
  17: [{ f: 1815, s: (f) => memorialA(f, 1815) }, { f: 1863, dur: 20, s: (f) => memorialB(f, 1863) }],
  18: [{ f: 1950, s: (f) => harborA(f, 1950) }, { f: 2008, dur: 20, s: (f) => harborB(f, 2008) }],
  19: [{ f: 2106, s: (f) => harborA(f, 2106) }, { f: 2128, dur: 20, s: (f) => harborB(f, 2128) }],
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
 *  DOF on close-ups only (shots 2, 8, 13, 16); wides and throne shots stay sharp. */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 0 },
  { f: 149, cInf: 6, focus: () => [1.5, 1.4, -8] }, // Malahayati on the beach
  { f: 263, cInf: 0 },
  { f: 775, cInf: 6, focus: () => [-8, 2.4, -26.5] }, // Davis and his journal (fix round 2: old focus z -28.5 sat 1.7 m behind Davis, blurring him ~6 px; new focus sits between Davis and the journal)
  { f: 905, cInf: 0 },
  { f: 1429, cInf: 6, focus: () => [-8, 2.6, -27.2] }, // the duel on the Dutch deck (batch 3: old focus z -28.4 sat behind the duelists; new focus is the duelists' midpoint, same as the camera look point)
  { f: 1514, cInf: 0 },
  { f: 1717, cInf: 6, focus: () => [1, 1.4, -7] }, // Malahayati at the payoff
  { f: 1815, cInf: 0 },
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
