// KENAPA MAJAPAHIT RUNTUH? (74.84 s, 2245 f @ 30 fps, 1080x1920).
// Historical storytelling x cinematic documentary x suspense, channel INFOIN AJA.
// Same engine as the Singhasari video (world.ts / cast.ts / toon.ts), new cast + story.
// REDIRECT 2026-12-03 (wowo): visuals moved from HyperFrames (maps + timeline,
// archived in STORYBOARD-hyperframes.md) to Singhasari-style Remotion cartoon-3D.
// VO script UNCHANGED (script.md, 143 kata, ~57 detik).
//
// FRAME TABLE LOCKED 2026-12-03: VO final diukur faster-whisper
// (remotion/whisper_mix.json, audio/mix.wav 74.84 s, 16 segmen, 124 kata,
// kata terakhir berakhir 74.50 s). Setiap batas shot = awal kata VO yang
// diukur (bukan estimasi kata). Total 2245 frame (frame 0-2244).
//
// KALIMAT YANG DIPOTONG DARI VO (wowo, 2026-12-03): "Tanpa dua tokoh itu,
// pusat melemah. Tidak ada pengganti yang sekuat mereka." TIDAK lagi
// diucapkan; kalimat itu tampil sebagai TEKS DI LAYAR selama shot 9-10
// (shot 9: "TANPA DUA TOKOH ITU, / PUSAT MELEMAH", shot 10: "TIDAK ADA
// PENGGANTI"). Karena kalimat itu tidak punya detik VO sendiri, shot 9-10
// menempati jeda 31.08-33.70 s (akhir kata "1389" sampai awal segmen
// "Perang Paregreg"); kata VO "lalu datang Perang Saudara" (31.36-33.32)
// terdengar di atas kedua shot teks itu, dan shot 11 dimulai di kata
// "Perang Paregreg" (33.70 s), bukan di kata "Lalu" kedua. Ini satu-satunya
// penyimpangan dari pemetaan segmen-ke-shot awal; alasannya: antara akhir
// "1389" (31.08) dan "Lalu" kedua (31.36) hanya ada 9 frame, tidak cukup
// untuk dua shot teks yang bisa dibaca.
//
// ATURAN WOWO (2026-12-03, WAJIB): setiap shot harus menggambarkan PERSIS kata VO
// di detik itu. Contoh: "berdiri 1293" = Wijaya terlihat mendirikan; "Sumpah Palapa" =
// keris diangkat; "1364" = teks "1364" muncul di momen itu; "Demak bangkit" = pelabuhan
// terlihat bangkit. Tidak ada shot yang visualnya tidak nyambung dengan kata yang
// sedang diucapkan. Setiap shot di bawah mencantumkan baris VO yang digambarkannya.
//
// NOTE on numbering: the SHOTS below follow the STORYBOARD.md FRAME TABLE exactly (shot id,
// frames, VO segment). The frame table is the single source of truth.
//
// Camera grammar (from cartoon_3d_short, per the user spec): every move is a smootherstep glide,
// every hold creeps push-in (never a static hold >= 4 f), framing changes ONLY via hard cut,
// one narrative beat = one cut, NO cross-dissolves, NO random shake. Wind blows +x.
// Torches burn in every palace shot (obor menyala, api emissive + glow, berkedip sin(t)).
//
// World layout (ENVIRONMENT_BIBLE.md, fixed landmarks, same in every shot):
// the Trowulan palace (red-brick candi + gapura bentar + obor) stands north, x -14..14,
// z 10..26, facing south. The Paregreg plain runs south, x -50..50, z -30..0.
// The ancient-Java map table stands east, x 40..52, z -8..16, island running
// north-south (portrait frame). The Demak coast, Daha fort, Hutan Tarik and the
// Majapahit site are reused from the Singhasari world.
export const FPS = 30;
export const TOTAL = 2245;
export const SEED = 20261203;
export const D0 = 0; // ground plane y
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
/** reference camera ease: symmetric smootherstep (attack = release) */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };

// ---------------- VO segments (MEASURED faster-whisper, whisper_mix.json) ----------------
// Times are MEASURED from audio/mix.wav (74.84 s, 16 segmen, 124 kata, kata
// terakhir berakhir 74.50 s). Text is the script wording (script.md); Whisper
// misheard names are corrected here (Radhenwijaya = Raden Wijaya,
// Hayamuruk = Hayam Wuruk, Gajahmada = Gajah Mada, pare Greg = Perang
// Paregreg, Tengkono = Trenggana, dah = Daha, Radhenpatah = Raden Patah).
// NOTE: the script line "Tanpa dua tokoh itu, pusat melemah. Tidak ada
// pengganti yang sekuat mereka." was CUT from the VO (wowo, 2026-12-03) and
// is on-screen text only, during shots 9-10; it has no SEG entry here.
export type VoSeg = { id: string; a: number; b: number; text: string };
export const VO: VoSeg[] = [
  { id: "SEG00", a: 0.00, b: 5.18, text: "Majapahit pernah menguasai Nusantara. Lalu hilang begitu saja. Kenapa?" },
  { id: "SEG01", a: 5.96, b: 10.98, text: "Majapahit berdiri 1293, didirikan Raden Wijaya." },
  { id: "SEG02", a: 11.62, b: 15.48, text: "Di puncaknya, wilayahnya membentang dari Sumatra sampai Maluku." },
  { id: "SEG03", a: 15.98, b: 21.58, text: "Puncaknya saat Hayam Wuruk dan Gajah Mada, dengan Sumpah Palapa menyatukan Nusantara." },
  { id: "SEG04", a: 22.04, b: 27.18, text: "Tapi semuanya mulai retak saat Gajah Mada wafat tahun 1364," },
  { id: "SEG05", a: 27.18, b: 33.32, text: "lalu Hayam Wuruk menyusul tahun 1389, lalu datang Perang Saudara." },
  { id: "SEG06", a: 33.70, b: 39.94, text: "Perang Paregreg, 1404 sampai 1406, barat melawan timur." },
  { id: "SEG07", a: 40.48, b: 42.44, text: "Majapahit menang, tapi luka dalam." },
  { id: "SEG08", a: 43.02, b: 45.46, text: "Daerah-daerah mulai melepaskan diri satu per satu." },
  { id: "SEG09", a: 46.00, b: 51.84, text: "Sementara itu di pesisir, Demak bangkit. Didirikan Raden Patah, putra raja Majapahit sendiri." },
  { id: "SEG10", a: 52.66, b: 54.34, text: "Perdagangan pindah ke pelabuhan Islam." },
  { id: "SEG11", a: 54.88, b: 57.06, text: "Majapahit di pedalaman makin tertinggal." },
  { id: "SEG12", a: 57.68, b: 62.80, text: "Tahun 1527, Demak di bawah Sultan Trenggana menaklukkan Daha." },
  { id: "SEG13", a: 63.22, b: 64.60, text: "Majapahit pun berakhir." },
  { id: "SEG14", a: 65.26, b: 70.48, text: "Bukan satu perang yang menjatuhkannya, tapi retakan dari dalam selama seratus tahun." },
  { id: "SEG15", a: 71.12, b: 74.50, text: "Jadi menurutmu, apa yang paling bikin kerajaan besar runtuh?" },
];

// ---------------- movement lanes ----------------
// Ship A (nearest junk, shots 15-17): SINGLE source of truth for its position.
// world.ts places the junk here; cast.ts stands the deck crew on it (deckCrew computes
// the crew from this + fixed local offsets along the keel). Move the ship by editing
// this one constant, never the crew coordinates.
export const SHIP_A = { x: -73, z: -5, yaw: -0.15 } as const;
export type Phase = "dusk" | "night";
export type ShotDef = {
  id: number; a: number; b: number; light: Phase; vo: string; beat: string;
  chars: string; moves: string[]; text?: string;
};
export const SHOTS: ShotDef[] = [
  // ---- SCENE 1 hook (SEG00: 0-5.18 s, f0-179) ----
  { id: 1, a: 0, b: 75, light: "night", vo: "SEG00", beat: "Ancient Java map; VO: Majapahit pernah menguasai Nusantara",
    chars: "none (map only)", moves: ["camera high glide over the map", "Majapahit territory glows", "torch glow at the map edges", "sea shimmer", "clouds drift"] },
  { id: 2, a: 75, b: 179, light: "dusk", vo: "SEG00", beat: "Silent Majapahit temple at dusk + big text; VO: Lalu hilang begitu saja. Kenapa?",
    chars: "none", moves: ["camera slow push-in", "banners wave", "birds"], text: "LALU HILANG BEGITU SAJA?" },
  // ---- SCENE 2 kejayaan (SEG01-SEG03: 5.96-21.58 s, f179-661) ----
  { id: 3, a: 179, b: 349, light: "dusk", vo: "SEG01", beat: "Raden Wijaya at Hutan Tarik + big text 1293; VO: Majapahit berdiri 1293, didirikan Raden Wijaya",
    chars: "CHAR_WIJAYA", moves: ["camera medium push-in", "Wijaya scans the horizon", "leaves sway", "dusk light"], text: "1293" },
  { id: 4, a: 349, b: 479, light: "night", vo: "SEG02", beat: "Map: territory lights up Sumatra to Maluku; VO: wilayahnya membentang dari Sumatra sampai Maluku",
    chars: "none (map only)", moves: ["camera high glide over the map", "regions light one by one", "torch glow"] },
  { id: 5, a: 479, b: 564, light: "dusk", vo: "SEG03", beat: "Hayam Wuruk + Gajah Mada on the throne terrace; VO: Puncaknya saat Hayam Wuruk dan Gajah Mada",
    chars: "CHAR_HAYAMWURUK + CHAR_GAJAHMADA", moves: ["camera medium push-in", "king and patih turn to camera", "torches flicker", "banners wave"] },
  { id: 6, a: 564, b: 661, light: "dusk", vo: "SEG03", beat: "Gajah Mada raises his keris + big text; VO: dengan Sumpah Palapa menyatukan Nusantara",
    chars: "CHAR_GAJAHMADA (keris raised)", moves: ["camera push-in to the raised keris", "keris glints", "torches flicker"], text: "SUMPAH PALAPA / 1336" },
  // ---- SCENE 3 retak (SEG04-SEG05: 22.04-33.32 s, f661-1011) ----
  { id: 7, a: 661, b: 815, light: "dusk", vo: "SEG04", beat: "Old Gajah Mada bows his head, torch dims + big text; VO: Gajah Mada wafat tahun 1364",
    chars: "CHAR_GAJAHMADA (old, bowing)", moves: ["camera medium push-in", "head bows", "torch dims", "dust motes"], text: "1364" },
  { id: 8, a: 815, b: 932, light: "dusk", vo: "SEG05", beat: "Hayam Wuruk bows before the empty throne + big text; VO: lalu Hayam Wuruk menyusul tahun 1389",
    chars: "CHAR_HAYAMWURUK (bowing)", moves: ["camera slow push-in on the throne", "king bows", "one torch flickers"], text: "1389" },
  // Shots 9-10: NO VO. The cut sentence (old VO05) is on-screen text only.
  // VO during these shots: "lalu datang Perang Saudara" (SEG05 tail, 31.36-33.32 s).
  { id: 9, a: 932, b: 973, light: "night", vo: "TEKS", beat: "Empty throne, silent palace + big text; TEKS LAYAR (kalimat dipotong dari VO): Tanpa dua tokoh itu, pusat melemah. VO saat itu: lalu datang (SEG05 tail)",
    chars: "none", moves: ["camera slow push-in on the empty throne", "one torch flickers", "dust motes"], text: "TANPA DUA TOKOH ITU, / PUSAT MELEMAH" },
  { id: 10, a: 973, b: 1011, light: "dusk", vo: "TEKS", beat: "Three officials argue in the yard + big text; TEKS LAYAR (kalimat dipotong dari VO): Tidak ada pengganti yang sekuat mereka. VO saat itu: Perang Saudara (SEG05 tail)",
    chars: "CHAR_PEJABAT x3", moves: ["camera medium push-in", "officials gesture", "torches flicker"], text: "TIDAK ADA PENGGANTI" },
  // ---- SCENE 4 Perang Paregreg (SEG06-SEG08: 33.70-45.46 s, f1011-1380) ----
  // Shot 11 starts at "Perang Paregreg" (33.70 s), not at the second "Lalu"
  // (31.36 s): the 9 frames between the end of "1389" and that "Lalu" cannot
  // hold shots 9-10, so the map split lands on the war being named instead.
  { id: 11, a: 1011, b: 1058, light: "night", vo: "SEG06", beat: "Map: Java splits into two camps (west blue, east red); VO: Perang Paregreg",
    chars: "none (map only)", moves: ["camera high glide over the map", "crack spreads across Java", "torch glow"] },
  { id: 12, a: 1058, b: 1214, light: "dusk", vo: "SEG06", beat: "Two kings face off + big text; VO: 1404 sampai 1406, barat melawan timur",
    chars: "CHAR_WIKRAMA (blue, west) + CHAR_WIRABHUMI (red, east)", moves: ["camera medium push-in", "swords clash", "banners wave", "dust"], text: "PERANG PAREGREG / 1404-1406" },
  { id: 13, a: 1214, b: 1291, light: "dusk", vo: "SEG07", beat: "Battle at the gate, blue vs red; VO: Majapahit menang, tapi luka dalam",
    chars: "CHAR_WIKRAMA, CHAR_WIRABHUMI, CHAR_PRAJURIT_BARAT, CHAR_PRAJURIT_TIMUR", moves: ["camera medium push-in", "swords clash", "torches flicker", "banners wave"] },
  { id: 14, a: 1291, b: 1380, light: "night", vo: "SEG08", beat: "Map: regions go dark one by one (Palembang, Brunei, Sulu); VO: Daerah-daerah mulai melepaskan diri satu per satu",
    chars: "none (map only)", moves: ["camera high glide over the map", "region dots fade out", "torch glow"] },
  // ---- SCENE 5 Demak bangkit (SEG09-SEG11: 46.00-57.06 s, f1380-1730) ----
  { id: 15, a: 1380, b: 1463, light: "dusk", vo: "SEG09", beat: "Demak port + sailing ships, green-gold flags; VO: Sementara itu di pesisir, Demak bangkit",
    chars: "CHAR_PRAJURIT_DEMAK", moves: ["camera glide along the coast", "ships bob", "waves", "gulls"] },
  { id: 16, a: 1463, b: 1580, light: "dusk", vo: "SEG09", beat: "Close-up: Raden Patah, white sorban; VO: Didirikan Raden Patah, putra raja Majapahit sendiri",
    chars: "CHAR_RADENPATAH", moves: ["camera push-in to the white sorban", "sea behind him", "waves"] },
  { id: 17, a: 1580, b: 1646, light: "dusk", vo: "SEG10", beat: "Ships sail, trade arrows move to the coast; VO: Perdagangan pindah ke pelabuhan Islam",
    chars: "none (ships + arrows)", moves: ["camera glide along the coast", "ships sail", "trade arrows grow", "waves"] },
  { id: 18, a: 1646, b: 1730, light: "night", vo: "SEG11", beat: "Majapahit palace quiet and dimming; VO: Majapahit di pedalaman makin tertinggal",
    chars: "none (palace only)", moves: ["camera wide glide over the palace", "torches dim", "clouds drift"] },
  // ---- SCENE 6 akhir (SEG12-SEG15: 57.68-74.50 s, f1730-2245) ----
  { id: 19, a: 1730, b: 1897, light: "dusk", vo: "SEG12", beat: "Sultan Trenggana + Demak troops attack Daha; VO: Tahun 1527, Demak di bawah Sultan Trenggana menaklukkan Daha",
    chars: "CHAR_TRENGGANA + CHAR_PRAJURIT_DEMAK", moves: ["camera medium push-in", "charge forward", "banners wave", "dust"] },
  // Shot 20 text "1527" is an echo of the year named in shot 19 (SEG12);
  // the shot itself covers "Majapahit pun berakhir" (SEG13). Unchanged from
  // the approved storyboard.
  { id: 20, a: 1897, b: 1958, light: "dusk", vo: "SEG13", beat: "Ruins + big text 1527; VO: Majapahit pun berakhir",
    chars: "none", moves: ["camera slow crane up", "temple stones settle", "birds"], text: "1527" },
  { id: 21, a: 1958, b: 2134, light: "dusk", vo: "SEG14", beat: "Cracked temple + big text; VO: Bukan satu perang yang menjatuhkannya, tapi retakan dari dalam selama seratus tahun",
    chars: "none", moves: ["camera slow push-in", "crack glints", "banners wave"], text: "RETAKAN DARI DALAM" },
  { id: 22, a: 2134, b: 2245, light: "dusk", vo: "SEG15", beat: "INFOIN AJA logo + comment question over the temple; VO: Jadi menurutmu, apa yang paling bikin kerajaan besar runtuh?",
    chars: "none", moves: ["camera slow push-in", "logo fades in", "banners wave"], text: "INFOIN AJA" },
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
// shot 1, 11, 14: ancient Java map table, x 40..52, z -8..16, centre (46, 4); camera high, looking down ~45 deg.
// (Singhasari mapA/mapB, verified batch 1: whole 24 m table + all labels fit.)
const mapA = (f: number, f0: number) => dolly([46, 13, -14], [46, 0.5, 0], pushK(f, f0, 0.001), { fov: 52 });
const mapB = (f: number, f0: number) => dolly([46, 12.6, -13.4], [46, 0.5, 0.4], pushK(f, f0, 0.001), { fov: 51.5 });
// shot 4 ONLY: the same map, but a LOW OBLIQUE view from the south-east corner,
// so shot 4 reads as a different shot from shot 1, not a duplicate frame.
// FIX fix-round-2 (wowo): shots 1 and 4 were near-identical framings. mapC
// stands at the table's south-east corner and looks north-west across the
// island, so the lit dots run diagonally up the frame and the south sea
// (compass rose + island chain) fills the foreground.
// Iteration 2 (still check): the first mapC was too close/low, so LAUT JAWA,
// PALEMBANG, SAMUDRA and MALUKU were cropped at the frame edges. Pulled back
// + raised (54, 11, -13) with a wider fov so the peripheral labels fit.
const mapC = (f: number, f0: number) => dolly([54, 11, -13], [45.5, 0.5, 4], pushK(f, f0, 0.001), { fov: 52 });
const mapD = (f: number, f0: number) => dolly([53.5, 10.8, -12.5], [45.5, 0.5, 4.5], pushK(f, f0, 0.001), { fov: 51 });
// shot 2: Majapahit temple wide at dusk. FIX fix-round-2 (wowo): the old
// majaWideA/B was a frontal wide from due south, the same framing as
// Singhasari's temple wides. majaWideC/D shoot from the SOUTH-WEST corner,
// a 3/4 view: the split gate reads at an angle, the west side shrine frames
// the left edge, and the dusk sun sits in a different part of the sky.
// (Shots 21/22 keep majaWideA/B: their end-card framing was verified in the
// HyperFrames storyboard and is not part of batch 1.)
const majaWideC = (f: number, f0: number) => dolly([33, 5.5, -47], [46, 3.5, -22], pushK(f, f0, 0.001), { fov: 54 });
const majaWideD = (f: number, f0: number) => dolly([33.5, 5.2, -46], [46, 3.5, -22], pushK(f, f0, 0.001), { fov: 52 });
// shots 21 (kept): the old frontal temple wide, still used by the end-card shots.
const majaWideA = (f: number, f0: number) => dolly([46, 4.5, -54], [46, 3.0, -20], pushK(f, f0, 0.001), { fov: 56 });
const majaWideB = (f: number, f0: number) => dolly([46, 4.2, -52], [46, 3.0, -20], pushK(f, f0, 0.001), { fov: 54 });
// shot 3: Wijaya at the forest edge (Hutan Tarik), standing at (-24.3, 0, -22.5) in profile
// facing north toward the palace. Tighter than Singhasari's forest framing: Wijaya
// is the subject here (not a vista), so the camera stands ~5.5 m off and he fills
// ~40% of frame height. The Tarik cluster (z -12..-9) frames him from behind.
const forestA = (f: number, f0: number) => dolly([-28, 2.3, -26], [-23.2, 1.8, -20], pushK(f, f0, 0.001), { fov: 52 });
const forestB = (f: number, f0: number) => dolly([-27.5, 2.2, -25.5], [-23.2, 1.8, -20], pushK(f, f0, 0.001), { fov: 51 });
// shot 5, 7: king + patih on the terrace at (0, 1.2, 13.8), LOW HERO angle.
// FIX fix-round-2 (wowo): the old kingA/B was a frontal wide at eye level,
// the same framing as Singhasari shot 6 (Kertanegara on the throne). kingC/D
// shoot LOW, from 1.6 m, looking UP at 2.8 m: a hero angle, and the ornate
// throne + arched door + gold finial loom above the leads instead of reading
// as a flat wall.
// Iteration 2 (still check): the first kingC/D (z 6.5, fov 50) framed the
// leads at only ~25% of frame height AND cut them at the left/right edges
// (the guards were fully out of frame). Dolly-in to z 9.2 (4.6 m from the
// leads, ~40% frame height) + wider fov 56: the two leads fill the frame
// and the throne looms between them. The camera stands just south of the
// gate (pillars z 9.5-10.5, ~40 deg off-axis, outside the frame).
const kingC = (f: number, f0: number) => dolly([0, 1.6, 9.2], [0, 2.8, 13.8], pushK(f, f0, 0.002), { fov: 56 });
const kingD = (f: number, f0: number) => dolly([0, 1.7, 9.5], [0, 2.8, 13.8], pushK(f, f0, 0.002), { fov: 54 });
// shot 7 ONLY: same low-hero terrace framing as kingC/D, but the camera stands
// 1 m further back (z 8.2): the lone bowed Gajah Mada shrinks to ~41% and his
// feet clear the big "1364" text at the bottom (v1: the text crossed his shoes).
const kingE = (f: number, f0: number) => dolly([0, 1.6, 8.2], [0, 2.8, 13.8], pushK(f, f0, 0.002), { fov: 56 });
const kingF = (f: number, f0: number) => dolly([0, 1.7, 8.5], [0, 2.8, 13.8], pushK(f, f0, 0.002), { fov: 54 });
// (kingA/B removed: the old frontal wide was shot-for-shot Singhasari shot 6.)
// shot 6: Gajah Mada's oath, moved to the GATE (0, 0, 8), close-up facing south.
// FIX fix-round-2 (wowo): the old oathA/B was a close-up against the flat brick
// terrace wall, the same shot as Singhasari shot 10 (Meng Chi close-up).
// oathC/D put the split-gate pillars + arched door + gold finial + dusk sky
// behind him, so the close-up cannot be mistaken for Singhasari.
// Iteration 2 (still check): the big "SUMPAH PALAPA" text crossed his shins
// (he stood too low in frame). Pulled back 0.5 m + look lowered to 1.5 m so
// his feet clear the bottom text.
const oathC = (f: number, f0: number) => dolly([0, 2.2, 1.0], [0, 1.5, 8], pushK(f, f0, 0.002), { fov: 44 });
const oathD = (f: number, f0: number) => dolly([0, 2.15, 1.3], [0, 1.5, 8], pushK(f, f0, 0.002), { fov: 42 });
// (oathA/B removed: the old brick-wall close-up was shot-for-shot Singhasari.)
// shot 8, 9: empty throne (0, 1.2, 14.2..15.0) (Singhasari throneA/throneB, verified batch 2 fix).
const throneA = (f: number, f0: number) => dolly([0, 2.3, 2.5], [0, 2.0, 14.5], pushK(f, f0, 0.001), { fov: 46 });
const throneB = (f: number, f0: number) => dolly([0, 2.2, 4.0], [0, 1.9, 14.5], pushK(f, f0, 0.001), { fov: 44 });
// shot 8 ONLY: Hayam Wuruk bows beside the empty throne (0, 1.2, 13.8).
// FIX batch-2 fix round (parent score 6): the shared throneA/B put the king
// at ~29% of frame height, small at the right edge, with ~50% empty stairs
// below. throne8A/B stand closer (z 7.2, ~6.6 m from the king) and aim at
// x -0.7, between king and throne, so the king fills ~40% and the throne
// stays beside him. Shot 9 keeps throneA/B (its empty-throne wide was
// verified in batch 2).
const throne8A = (f: number, f0: number) => dolly([-1.0, 1.9, 7.2], [-0.7, 2.3, 14.0], pushK(f, f0, 0.001), { fov: 52 });
const throne8B = (f: number, f0: number) => dolly([-1.0, 1.8, 7.9], [-0.7, 2.2, 14.0], pushK(f, f0, 0.001), { fov: 50 });
// shot 10: three officials in the palace yard (0, 0, 6), camera south looking north.
// Closer than Singhasari's wait framing: the officials ARE the subject here
// (not a waiting beat), so the camera stands ~11 m off and each fills ~19%.
// FIX batch-2 fix round (self-QA, parent score 7): each official was only
// ~17% with ~35% empty orange floor below. Dolly-in so each fills ~20-22%
// and the floor shrinks; the gate + throne + banner stay behind them.
// Shot-10-only camera (waitA/B), no other shot uses it.
// Iteration 2 (still check): the first dolly-in (z -1, fov 52) CROPPED the
// two side officials at the frame edges (camera too close + too narrow).
// Split the difference with v1 (z -4, fov 54): z -2.5, fov 54, so all three
// stay in frame with margin while growing ~1.2x.
const waitA = (f: number, f0: number) => dolly([3.5, 2.3, -2.5], [0, 1.7, 6.3], pushK(f, f0, 0.001), { fov: 54 });
const waitB = (f: number, f0: number) => dolly([3.2, 2.2, -2.0], [0, 1.7, 6.3], pushK(f, f0, 0.001), { fov: 53 });
// shot 12, 13: two kings face off / battle at the gate (0, 0, 8), frontal from the walkway
// (Singhasari battleA/battleB, verified batch 2).
// FIX batch 3 (self-QA): shot 13's battle line moved 4 m south (cast.ts), so the
// outer soldiers (x +/-4.5, z 5.5) sat at 16.9 deg off-axis and were CROPPED at
// the frame edges at fov 60/58 (horizontal half-fov ~18 deg). Widened to
// fov 66/64 (horizontal half-fov ~20 deg) so the whole line fits with margin.
// battleA/B are shot-13-only (shot 12 uses battle12A/B), so no other shot is affected.
const battleA = (f: number, f0: number) => dolly([0, 3.0, -10], [0, 1.6, 8.5], pushK(f, f0, 0.001), { fov: 66 });
const battleB = (f: number, f0: number) => dolly([0, 2.8, -9], [0, 1.6, 8.5], pushK(f, f0, 0.001), { fov: 64 });
// shot 12 ONLY: the face-off. FIX batch-2 fix round (parent score 7): the
// shared battleA/B put each king at ~20% of frame height with ~35% empty
// walkway below. battle12A/B stand closer (z -6.5, ~12 m from the kings at
// z 5.5) so each king fills ~26%, and the kings step forward to z 5.5
// (cast.ts faceOff12) so the gate + banners stay behind them. Shot 13 keeps
// battleA/B (its staging was verified in batch 2).
// Iteration 2 (still check): the first battle12A/B (fov 57/55) cropped BOTH
// banners at the frame edges (banners at x +/-4.2, z 9.4: outer edge 16.9 deg
// off-axis vs 17.0 deg horizontal half-fov). Widened to fov 64/62 (horizontal
// half-fov ~19 deg) so the banners fit with margin; the kings stay ~1.25x
// bigger than v1.
const battle12A = (f: number, f0: number) => dolly([0, 2.6, -6.5], [0, 1.9, 8], pushK(f, f0, 0.001), { fov: 64 });
const battle12B = (f: number, f0: number) => dolly([0, 2.5, -5.7], [0, 1.9, 8], pushK(f, f0, 0.001), { fov: 62 });
// shot 15: the Demak fleet at anchor off the coast. Ships lie x -70..-56, z -16..3;
// camera stands south-east on the plain looking north-west at the fleet centre.
// FIX batch 3 (self-QA): v1 stood too far back (-18, 5.5, -32): the fleet
// filled only ~15% and the beach was ~50% empty foreground. v2 stood closer
// (-32, 3.5, -20) but CROPPED the third junk at the right edge and lost a
// beach walker. v3 (-30, 4, -22, fov 64) fits all three junks + both beach
// walkers + the two deck soldiers; the fleet fills ~22%, the sand is ~40%
// but textured (accepted, same level as the map shots). v4 tried the
// waterline (-30, 4, -14) but a coastal tree filled the left third of the
// frame and hid the first junk, so v4 was reverted to v3. coastA/B are
// shot-15-only (shot 17 moved to the map camera).
const coastA = (f: number, f0: number) => dolly([-30, 4, -22], [-60, 4.5, -6], pushK(f, f0, 0.001), { fov: 64 });
const coastB = (f: number, f0: number) => dolly([-30.5, 3.8, -21.5], [-60, 4.5, -6], pushK(f, f0, 0.001), { fov: 63 });
// shot 16: close-up Raden Patah on the beach at (-45, 0, -12), camera from the south-east
// looking north-west, sea behind him. Close on purpose: ~6 m off, so the white
// sorban fills ~45% of frame height (a true close-up, not a medium shot).
const patahA = (f: number, f0: number) => dolly([-41, 2.0, -16.5], [-45, 1.4, -12], pushK(f, f0, 0.002), { fov: 44 });
const patahB = (f: number, f0: number) => dolly([-41.3, 1.9, -16], [-45, 1.4, -12], pushK(f, f0, 0.002), { fov: 42 });
// shot 18: palace wide at dusk (Singhasari widePalaceA/widePalaceB, verified batch 1 fix:
// foreground dark cut from ~30% to ~8%).
const widePalaceA = (f: number, f0: number) => dolly([0, 4.5, -10], [0, 2.5, 12], pushK(f, f0, 0.001), { fov: 54 });
const widePalaceB = (f: number, f0: number) => dolly([0, 4.2, -9], [0, 2.5, 12], pushK(f, f0, 0.001), { fov: 53 });
// shot 19: Trenggana + Demak troops attack the Daha fort gate (x 44..47, z 40).
// Camera looks NORTH along the gate axis (x 45.5) from behind the wedge, so the
// whole 5-man wedge + the fort gate read in one frame.
// FIX batch 4 (self-QA, v1 scored 6): the first gate-axis camera stood at
// z 17-18, so Trenggana filled only ~14% and the bottom ~45% was empty grass.
// The camera now stands closer (z 21) and lower (y 2.2), aiming at the lead
// (look y 1.6, z 33): Trenggana ~20%, the tightened wedge fits at fov 60/58,
// and the gate wall + towers loom behind the charge. The fort gate stays in
// frame behind the wedge; the tree band on the gate axis is cleared in
// world.ts, so nothing blocks the sightline.
const dahaA = (f: number, f0: number) => dolly([45.5, 2.2, 21], [45.5, 1.6, 33], pushK(f, f0, 0.001), { fov: 60 });
const dahaB = (f: number, f0: number) => dolly([45.5, 2.1, 21.5], [45.5, 1.6, 33], pushK(f, f0, 0.001), { fov: 60 });
// shot 20: ruins in the south foreground, temple behind; crane up over the ruins
// (Singhasari ruinsA/ruinsB, verified batch 5).
const ruinsA = (f: number, f0: number) => dolly([46, 3.5, -52], [46, 2.5, -20], pushK(f, f0, 0.001), { fov: 56 });
const ruinsB = (f: number, f0: number) => dolly([46, 5.5, -50], [46, 2.5, -20], pushK(f, f0, 0.001), { fov: 54 });
// shot 22: push-in on the temple under the INFOIN AJA logo + question overlay
// (Singhasari logoA/logoB, verified batch 5).
const logoA = (f: number, f0: number) => dolly([46, 3.5, -50], [46, 3.0, -20], pushK(f, f0, 0.001), { fov: 50 });
const logoB = (f: number, f0: number) => dolly([46, 3.2, -47], [46, 3.0, -20], pushK(f, f0, 0.001), { fov: 48 });

const CAMS: Record<number, Key[]> = {
  // Rule (Konda/4K): a glide key starts 20 f BEFORE the mid-shot still frame (dur 20), so the
  // still shows the intended second framing. Frame table LOCKED 2026-12-03 (2245 f).
  // Mid-shot still frames: S1 f37, S2 f127, S3 f264, S4 f414, S5 f521, S6 f612,
  // S7 f738, S8 f873, S9 f952, S10 f992, S11 f1034, S12 f1136, S13 f1252, S14 f1335,
  // S15 f1421, S16 f1521, S17 f1613, S18 f1688, S19 f1813, S20 f1927, S21 f2046, S22 f2189.
  // Short shots 9-10 (41 f / 38 f): the glide key lands on the shot start, so the
  // glide completes at the mid-shot still frame.
  1: [{ f: 0, s: (f) => mapA(f, 0) }, { f: 17, dur: 20, s: (f) => mapB(f, 17) }],
  2: [{ f: 75, s: (f) => majaWideC(f, 75) }, { f: 107, dur: 20, s: (f) => majaWideD(f, 107) }],
  3: [{ f: 179, s: (f) => forestA(f, 179) }, { f: 244, dur: 20, s: (f) => forestB(f, 244) }],
  4: [{ f: 349, s: (f) => mapC(f, 349) }, { f: 394, dur: 20, s: (f) => mapD(f, 394) }],
  5: [{ f: 479, s: (f) => kingC(f, 479) }, { f: 501, dur: 20, s: (f) => kingD(f, 501) }],
  6: [{ f: 564, s: (f) => oathC(f, 564) }, { f: 592, dur: 20, s: (f) => oathD(f, 592) }],
  7: [{ f: 661, s: (f) => kingE(f, 661) }, { f: 718, dur: 20, s: (f) => kingF(f, 718) }],
  8: [{ f: 815, s: (f) => throne8A(f, 815) }, { f: 853, dur: 20, s: (f) => throne8B(f, 853) }],
  9: [{ f: 932, s: (f) => throneA(f, 932) }, { f: 932, dur: 20, s: (f) => throneB(f, 932) }],
  10: [{ f: 973, s: (f) => waitA(f, 973) }, { f: 973, dur: 20, s: (f) => waitB(f, 973) }],
  11: [{ f: 1011, s: (f) => mapA(f, 1011) }, { f: 1014, dur: 20, s: (f) => mapB(f, 1014) }],
  12: [{ f: 1058, s: (f) => battle12A(f, 1058) }, { f: 1116, dur: 20, s: (f) => battle12B(f, 1116) }],
  13: [{ f: 1214, s: (f) => battleA(f, 1214) }, { f: 1232, dur: 20, s: (f) => battleB(f, 1232) }],
  14: [{ f: 1291, s: (f) => mapA(f, 1291) }, { f: 1315, dur: 20, s: (f) => mapB(f, 1315) }],
  15: [{ f: 1380, s: (f) => coastA(f, 1380) }, { f: 1401, dur: 20, s: (f) => coastB(f, 1401) }],
  16: [{ f: 1463, s: (f) => patahA(f, 1463) }, { f: 1501, dur: 20, s: (f) => patahB(f, 1501) }],
  // shot 17: trade moves to the coast. FIX batch 3 (self-QA): the first CAMS
  // entry used coastA/B, but the trade arrow (world.ts arrowTrade, a flat gold
  // arrow ON THE MAP TABLE) and the lit Demak/Majapahit dots are invisible
  // from the coast camera (the map stands behind it), so the shot was a
  // near-duplicate of shot 15 with the ships moved 0.5 m. Shot 17 now uses
  // the map camera (mapA/B): the gold arrow growing from Sulu down to Demak
  // + the two lit dots read the VO line "Perdagangan pindah ke pelabuhan
  // Islam" at a glance. The map state (arrow + 2 dots) keeps it distinct
  // from shots 1/11/14.
  17: [{ f: 1580, s: (f) => mapA(f, 1580) }, { f: 1593, dur: 20, s: (f) => mapB(f, 1593) }],
  18: [{ f: 1646, s: (f) => widePalaceA(f, 1646) }, { f: 1668, dur: 20, s: (f) => widePalaceB(f, 1668) }],
  19: [{ f: 1730, s: (f) => dahaA(f, 1730) }, { f: 1793, dur: 20, s: (f) => dahaB(f, 1793) }],
  20: [{ f: 1897, s: (f) => ruinsA(f, 1897) }, { f: 1907, dur: 20, s: (f) => ruinsB(f, 1907) }],
  21: [{ f: 1958, s: (f) => majaWideA(f, 1958) }, { f: 2026, dur: 20, s: (f) => majaWideB(f, 2026) }],
  22: [{ f: 2134, s: (f) => logoA(f, 2134) }, { f: 2169, dur: 20, s: (f) => logoB(f, 2169) }],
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
 *  DOF on close-ups only (shots 6, 16); wides and maps stay sharp. */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 0 },
  { f: 564, cInf: 6, focus: () => [0, 1.8, 8] }, // Gajah Mada raises his keris at the gate (FIX fix-round-2: was [0, 2.0, 13.8] on the terrace)
  { f: 661, cInf: 0 },
  { f: 1463, cInf: 6, focus: () => [-45, 1.4, -12] }, // Raden Patah close-up
  { f: 1580, cInf: 0 },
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
