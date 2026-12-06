// CANDI SUKUH - Ada Piramida di Jawa? Ini Candi Sukuh (73.00 s, 2190 f @ 30 fps, 1080x1920).
// Lawu, Jawa Tengah, 1437. Channel INFOIN AJA.
// Engine: Remotion + three.js cartoon-3D (world.ts / cast.ts / toon.ts), copied from the
// Borobudur project, new cast + story + Sukuh pyramid world (3 terraces + Lawu +
// pine forest + sengkala gate, not 9 terraces + stupas + Merapi).
// VO script v2 (script-v2-dec5-rules.md, 158 kata, 12 kalimat).
//
// FRAME TABLE LOCKED (2026-12-06, dari timing kata terukur faster-whisper,
// remotion/run_whisper.py, audio/whisper_mix.json: VO 71,59 detik, 13 segmen,
// 158/158 kata, semua 12 baris cocok berurutan, kata pertama "Tahun" mulai 0,00,
// kata terakhir "komentar." berakhir 71,10).
// Total 2190 frame (frame 0-2189) = 73,00 detik (pola Ratu Shima: VO 71,59 detik
// jadi video 2190 frame / 73,00 detik, kata terakhir berakhir 71,10 + hold CTA
// 1,90 detik). Shot boundaries fall in the gaps between VO words (midpoint of each
// gap, rounded to the nearest frame; zero-gap boundaries use floor, same as Ratu
// Shima frame 820). Semua 21 batas diverifikasi ulang dari word timing Whisper.
//
// FAKTA YANG DIJAGA (facts.md, terverifikasi): piramida terpancung 3 teras,
// Karanganyar, lereng barat Lawu, mirip piramida Maya (bentuk saja, BUKAN
// kontak). Sengkala gapura 1359 Saka = 1437 M. Pembangunan ~1437-1456, akhir
// Majapahit. Lingga raksasa 1,82 m, kini di Museum Nasional. Pembangun DIDUGA
// kubu oposisi bangsawan Kediri (bukan keraton). Punden berundak = pemujaan
// leluhur pra-Hindu. TIDAK dipakai: mitos tes keperawanan, teori kontak Maya,
// klaim "candi termuda", klaim UNESCO 1995.
//
// ATURAN WOWO (2026-12-03, WAJIB): setiap shot harus menggambarkan PERSIS kata VO di detik
// itu. Setiap shot di bawah mencantumkan kata VO yang digambarkannya.
//
// NOTE on numbering: the SHOTS below follow the STORYBOARD.md FRAME TABLE exactly (shot id,
// frames, VO segment). The frame table is the single source of truth.
//
// Camera grammar (from cartoon_3d_short, per the user spec): every move is a smootherstep glide,
// every hold creeps push-in (never a static hold >= 4 f), framing changes ONLY via hard cut,
// one narrative beat = one cut, NO cross-dissolves, NO random shake. Wind blows +x.
// Mist drifts in the mist-phase shots only (fog + translucent planes, world.ts).
// The pyramid stands at (0, 0, -4) in EVERY shot, the clearing south (z 8..20) is
// the ground action zone, Lawu stands at (0, 0, -120) in EVERY wide shot.
//
// World layout (ENVIRONMENT_BIBLE.md, fixed landmarks, same in every shot):
// the pyramid is centred at (0, 0, -4), base 18 m wide (x -9..9, z -13..5),
// 3 TAPERED terraces (FIX v2: 18 -> 16.6 / 14 -> 12.6 / 10 -> 8.6 m, 2.6 m
// each, inset 0.7 m per side, slope ~15 deg) + top platform 0.6 m (~8.4 m
// total). Rough stone #8A7A68 + moss patches. Centre stairs on the front face.
// The sengkala gate at (0, 0, 5.5): two pillars + lintel with the kala relief.
// Lawu ridge at (0, 0, -120), ~200 m wide, ~48 m tall at the peak. Pine forest all around.
// FIX v2 landmarks (shot-gated, world.ts): carved relief panels on the
// terrace-1 face (x +-3.5); the tall Prambanan-like temple at (-9, 0, -24),
// shot 6 only; the Majapahit royal standard in the clearing, leaning in
// S5/S14, fallen flat in S15/S20/S21.
export const FPS = 30;
export const TOTAL = 2190;
// Top place/year label (wowo 2026-12-03 22:21, corrected from 3 s): the label shows
// ONLY in the first 4-5 s of the video, then never again. Long text = 5 s, short
// text = 4 s. This label ("LAWU • 1437", 11 chars) is short text,
// so 4 s = 120 frames. CandiSukuh.tsx hides the overlay at f >= LABEL_FRAMES.
// Rule applies to all 10 history videos (each with its own label length).
export const LABEL_FRAMES = 120;
export const SEED = 20261206;
export const D0 = 0; // ground plane y
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
/** reference camera ease: symmetric smootherstep (attack = release) */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };

// ---------------- VO segments (TERUKUR faster-whisper, whisper_mix.json, LOCKED) ----------------
// Times are MEASURED from the real VO (audio/mix.wav, 71,59 detik, 13 segmen).
// Shot boundaries fall in the gaps between VO words.
export type VoSeg = { id: string; a: number; b: number; text: string };
export const VO: VoSeg[] = [
  { id: "SEG01", a: 0.00, b: 4.58, text: "Tahun 1437, ada piramida suku Maya di tengah Jawa." },
  { id: "SEG02", a: 5.14, b: 11.48, text: "Candi ini bentuknya piramida, isinya gambar vulgar, dan ada di lereng Gunung Lawu, bukan di Meksiko." },
  { id: "SEG03", a: 12.20, b: 16.88, text: "Namanya Candi Sukuh, dibangun saat Majapahit menghitung hari menuju runtuh." },
  { id: "SEG04", a: 17.48, b: 23.66, text: "Bayangkan, di zaman ketika candi lain menjulang megah, orang malah membangun piramida pendek dari batu kasar." },
  { id: "SEG05", a: 23.66, b: 30.00, text: "Di gerbangnya ada raksasa yang memangsa manusia, itu angka tahun, ditulis dengan gambar." },
  { id: "SEG06", a: 30.70, b: 36.96, text: "Masuk ke dalam, kamu menemukan relief lingga dan yoni, simbol kesuburan, diukir terang-terangan di lantai." },
  { id: "SEG07", a: 37.52, b: 42.36, text: "Ada juga patung lingga raksasa setinggi hampir dua meter, sekarang di Museum Nasional." },
  { id: "SEG08", a: 43.04, b: 49.68, text: "Para arkeolog menduga pembangunnya bukan keraton, tapi kubu oposisi dari bangsawan Kediri yang melawan Majapahit." },
  { id: "SEG09", a: 49.68, b: 54.86, text: "Mereka kembali ke punden berundak, candi leluhur dari zaman sebelum Hindu datang." },
  { id: "SEG10", a: 55.38, b: 59.88, text: "Jadi Sukuh bukan candi yang gagal megah, ini protes dalam bentuk batu." },
  { id: "SEG11", a: 60.42, b: 65.30, text: "Candi yang dibangun saat kerajaan besar sekarat, dan justru itu yang membuatnya abadi." },
  { id: "SEG12", a: 65.98, b: 71.10, text: "Menurutmu, ini protes dalam bentuk batu, atau candi yang gagal megah? Tulis di komentar." },
];

export type Phase = "day" | "mist" | "dusk" | "dust";
export type ShotDef = {
  id: number; a: number; b: number; light: Phase; vo: string; beat: string;
  chars: string; moves: string[]; text?: string;
};
export const SHOTS: ShotDef[] = [
  // ---- SCENE 1 hook (SEG01: 0-4.58 s, f0-146) ----
  { id: 1, a: 0, b: 146, light: "mist", vo: "SEG01", beat: "The pyramid in the Lawu mist, three-quarter wide; VO: Tahun 1437, ada piramida suku Maya di tengah Jawa",
    chars: "none", moves: ["camera glide in", "mist drifts", "birds", "clouds"], text: "1437" },
  // ---- SCENE 2 the form (SEG02: 5.14-11.48 s, f146-355) ----
  { id: 2, a: 146, b: 255, light: "day", vo: "SEG02", beat: "The pyramid form, three-quarter push; the carved relief panels on the terrace-1 face read as the VO says 'gambar vulgar'; VO: Candi ini bentuknya piramida, isinya gambar vulgar",
    chars: "none", moves: ["camera push-in", "birds", "clouds"], text: "PIRAMIDA DI JAWA" },
  { id: 3, a: 255, b: 355, light: "day", vo: "SEG02", beat: "The Lawu slope + pine forest, context; VO: dan ada di lereng Gunung Lawu, bukan di Meksiko",
    chars: "none", moves: ["camera glide in", "pines frame the edges", "birds"], text: "BUKAN DI MEKSIKO" },
  // ---- SCENE 3 the name (SEG03: 12.20-16.88 s, f355-515) ----
  { id: 4, a: 355, b: 412, light: "dust", vo: "SEG03", beat: "Builders carving stone at the pyramid base; VO: Namanya Candi Sukuh",
    chars: "CHAR_PEMBANGUN_SUKUH_1 + CHAR_PEMBANGUN_SUKUH_2", moves: ["camera push-in", "hammers strike", "dust puffs", "birds"], text: "CANDI SUKUH" },
  { id: 5, a: 412, b: 515, light: "dust", vo: "SEG03", beat: "The builders at work before the rising pyramid, wider; the Majapahit royal standard leans beside them, its golden sun still up; VO: dibangun saat Majapahit menghitung hari menuju runtuh",
    chars: "CHAR_PEMBANGUN_SUKUH_1 + CHAR_PEMBANGUN_SUKUH_2", moves: ["camera glide in", "hammers strike", "dust puffs", "birds"], text: "MENUJU RUNTUH" },
  // ---- SCENE 4 the contrast (SEG04: 17.48-23.66 s, f515-709) ----
  { id: 6, a: 515, b: 621, light: "dust", vo: "SEG04", beat: "The contrast: the tall pointed temple towers at the left, the squat Sukuh pyramid at the right, builders look up; VO: Bayangkan, di zaman ketika candi lain menjulang megah",
    chars: "CHAR_PEMBANGUN_SUKUH_1 + CHAR_PEMAHAT_SUKUH", moves: ["builders look up", "camera push-in", "dust"], text: "MENJULANG MEGAH" },
  { id: 7, a: 621, b: 709, light: "dust", vo: "SEG04", beat: "Close-up of the rough stone wall, the carver at work; VO: orang malah membangun piramida pendek dari batu kasar",
    chars: "CHAR_PEMAHAT_SUKUH + CHAR_PEMBANGUN_SUKUH_2", moves: ["camera push-in", "hammer strikes", "stone details", "dust"], text: "BATU KASAR" },
  // ---- SCENE 5 the gate (SEG05: 23.66-30.00 s, f709-911) ----
  { id: 8, a: 709, b: 814, light: "day", vo: "SEG05", beat: "Approaching the sengkala gate + the stairs; VO: Di gerbangnya ada raksasa yang memangsa manusia",
    chars: "none", moves: ["camera glide in", "birds"], text: "DI GERBANGNYA" },
  { id: 9, a: 814, b: 911, light: "day", vo: "SEG05", beat: "The monster relief close-up: kala face + the small devoured figure; VO: itu angka tahun, ditulis dengan gambar",
    chars: "none", moves: ["camera push-in", "relief details"], text: "ANGKA TAHUN" },
  // ---- SCENE 6 inside (SEG06: 30.70-36.96 s, f911-1117) ----
  { id: 10, a: 911, b: 1002, light: "day", vo: "SEG06", beat: "Entering the terrace, the floor slabs; VO: Masuk ke dalam, kamu menemukan relief lingga dan yoni",
    chars: "none", moves: ["camera glide in", "birds"], text: "MASUK KE DALAM" },
  { id: 11, a: 1002, b: 1117, light: "day", vo: "SEG06", beat: "The floor relief close-up, low camera; VO: simbol kesuburan, diukir terang-terangan di lantai",
    chars: "none", moves: ["camera push-in", "relief details"], text: "LINGGA DAN YONI" },
  // ---- SCENE 7 the giant lingga (SEG07: 37.52-42.36 s, f1117-1281) ----
  { id: 12, a: 1117, b: 1212, light: "day", vo: "SEG07", beat: "The giant lingga on the pyramid top, low angle; VO: Ada juga patung lingga raksasa setinggi hampir dua meter",
    chars: "none", moves: ["camera push-in", "birds", "clouds"], text: "LINGGA RAKSASA" },
  { id: 13, a: 1212, b: 1281, light: "day", vo: "SEG07", beat: "The museum: the lingga on its plinth + brass plaque + rope barrier; VO: sekarang di Museum Nasional",
    chars: "none", moves: ["camera push-in"], text: "MUSEUM NASIONAL" },
  // ---- SCENE 8 the debate (SEG08: 43.04-49.68 s, f1281-1490) ----
  { id: 14, a: 1281, b: 1375, light: "day", vo: "SEG08", beat: "Two archaeologists debate with a notebook in the clearing; the palace's royal standard leans behind them, the kingdom they say did not build this; VO: Para arkeolog menduga pembangunnya bukan keraton",
    chars: "CHAR_ARKEOLOG_1 + CHAR_ARKEOLOG_2", moves: ["camera push-in", "archaeologist points", "notebook", "birds"], text: "BUKAN KERATON" },
  { id: 15, a: 1375, b: 1490, light: "day", vo: "SEG08", beat: "The Kediri nobles confer at the pyramid base, the royal standard lying fallen at their feet: the kingdom they oppose; VO: tapi kubu oposisi dari bangsawan Kediri yang melawan Majapahit",
    chars: "CHAR_BANGSAWAN_KEDIRI_1 + CHAR_BANGSAWAN_KEDIRI_2", moves: ["camera push-in", "noble points", "kris", "dust"], text: "KUBU OPOSISI" },
  // ---- SCENE 9 the punden (SEG09: 49.68-54.86 s, f1490-1654) ----
  { id: 16, a: 1490, b: 1565, light: "day", vo: "SEG09", beat: "The punden wide: standing stones + altar + flower offerings on the top terrace; VO: Mereka kembali ke punden berundak",
    chars: "none", moves: ["camera glide in", "birds", "clouds"], text: "PUNDEN BERUNDAK" },
  { id: 17, a: 1565, b: 1654, light: "day", vo: "SEG09", beat: "The punden close-up, looking up at the top terrace; VO: candi leluhur dari zaman sebelum Hindu datang",
    chars: "none", moves: ["camera push-in", "birds"], text: "CANDI LELUHUR" },
  // ---- SCENE 10 the payoff (SEG10: 55.38-59.88 s, f1654-1805) ----
  { id: 18, a: 1654, b: 1745, light: "day", vo: "SEG10", beat: "The payoff snap, the pyramid + the text; VO: Jadi Sukuh bukan candi yang gagal megah",
    chars: "none", moves: ["camera push-in", "text snaps", "birds"], text: "BUKAN GAGAL MEGAH" },
  { id: 19, a: 1745, b: 1805, light: "day", vo: "SEG10", beat: "The affirmation: the pyramid standing firm; VO: ini protes dalam bentuk batu",
    chars: "none", moves: ["camera push-in", "birds", "clouds"], text: "PROTES DALAM BENTUK BATU" },
  // ---- SCENE 11 dusk (SEG11: 60.42-65.30 s, f1805-1969) ----
  { id: 20, a: 1805, b: 1890, light: "dusk", vo: "SEG11", beat: "Dusk: the pyramid + visitors looking up; the royal standard lies fallen in the dusk: the kingdom died, the pyramid did not; VO: Candi yang dibangun saat kerajaan besar sekarat",
    chars: "CHAR_WARGA_1 + CHAR_IBU", moves: ["camera glide in", "visitors look up", "birds", "clouds"], text: "KERAJAAN BESAR SEKARAT" },
  { id: 21, a: 1890, b: 1969, light: "dusk", vo: "SEG11", beat: "The enduring pyramid, visitors in the clearing; the fallen standard still behind them: the pyramid outlives the kingdom; VO: dan justru itu yang membuatnya abadi",
    chars: "CHAR_WARGA_1 + CHAR_IBU", moves: ["camera glide in", "visitors look up", "birds"], text: "ABADI" },
  // ---- SCENE 12 the loop (SEG12: 65.98-71.10 s, f1969-2190) ----
  // FIX v3 (wowo 2026-12-06 19:58, "iyaaa gtu"): the loop-back is GONE. The
  // last ~7 s is the framed showcase of 3 REAL photos (CandiSukuh.tsx
  // EndFrame, mockup photos-real/MOCKUP_endframe_3foto.jpg): near-black
  // card, title + subtitle, pyramid 2007 big on top, relief + kala head
  // small below, each in a white frame; photos pop in one by one, then the
  // closing question. S1 keeps the pyramid-wide framing; S22 no longer
  // reuses it, so the S1/S22 loop-back note below is history.
  { id: 22, a: 1969, b: 2190, light: "mist", vo: "SEG12", beat: "End frame: 3 REAL photos in white frames on a near-black card (pyramid 2007, relief, kala head) pop in one by one, then the closing question; VO: Menurutmu, ini protes dalam bentuk batu, atau candi yang gagal megah? Tulis di komentar",
    chars: "none", moves: ["title fades in", "pyramid photo pops in", "relief photo pops in", "kala photo pops in", "question fades in"] },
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
// shot 1: the pyramid wide from the clearing, looking north. The pyramid
// (0, 0, -4, ~8.4 m tall, 18 m wide) sits at the look point. Shot 18 reuses
// this framing (the payoff snap). FIX v3 (wowo 2026-12-06 19:58): shot 22
// NO LONGER uses this framing; the S1/S22 loop-back is replaced by the
// real-photo end frame (CandiSukuh.tsx EndFrame).
// FIX fix-round-1 (batch 1 stills scored 7.0): at z 15-16 the 18 m base sits
// far outside the portrait frame, so the pyramid read as a flat grey WALL,
// not a pyramid. Pulled back to z 24-26, fov 62-64, look y 5.2: terrace 2
// and 3 front-top corners + the platform are all in frame, so the stepped
// profile reads; verified by proj_candisukuh.py (T2 at x ~1-7%, T3 at
// ~18-22%, platform top y ~38-40%, base y ~68-70%). The pyramid is smaller
// in frame than before, but the Lawu ridge + mist read behind it.
// FIX fix-round-2: fix round 1 pulled back to z 26/24 but the harness only
// checked centre points, so T1/T2 front corners stayed out of frame and the
// pyramid still read as a wall. z 35/33 + fov 68/66 puts the T1 corners
// (x +-9, z 5) at ~5% from the frame edges at the S1 still frame, so the
// full stepped silhouette reads (T1 5% / T2 17% / T3 28% / platform 33%).
// The pyramid is smaller in frame (~21% of height) but that is what a
// wide establishing shot is: small pyramid against the big Lawu ridge.
// FIX v2 (wowo 2026-12-06: the pyramid still read as a flat wall in the real
// render): the frontal camera was the problem, not the distance. The tiers
// are now TAPERED (world.ts: each tier's top 1.4 m narrower than its bottom,
// so the silhouette is a stepped trapezoid) AND the wide is shot from a
// three-quarter angle (camera x 12, azimuth ~15 deg, z 40/38, fov 64/62,
// look y 4.8): the side faces + step depth read, so the pyramid reads as a
// 3D stepped pyramid, not a wall. Verified by proj_candisukuh.py (T1 corners
// x ~10-76%, T2 ~23-67%, T3 ~32-61%, platform front y ~43%, Lawu peak in
// frame at x ~78%, y ~29%). S1/S18 share this framing exactly. (FIX v3:
// S22 no longer shares it; the loop-back is replaced by the photo end frame.)
const pyramidWideA = (f: number, f0: number) => dolly([12, 4.5, 40], [0, 4.8, -4], pushK(f, f0, 0.001), { fov: 64 });
const pyramidWideB = (f: number, f0: number) => dolly([11.5, 4.4, 38], [0, 4.8, -4], pushK(f, f0, 0.001), { fov: 62 });
// shot 2: the pyramid form. A push into the truncated trapezoid shape.
// FIX fix-round-1 (batch 1 stills scored 7.0): at z 14-15 the pyramid top
// was cropped and the terraces read as a flat wall. Pulled back to z 21-22,
// fov 62-64, look y 4.0: terrace 3 + platform in frame (T3 at x ~13-16%),
// top y ~32-34%, so the form reads; closer than shot 1, so the push-in
// from the wide still registers.
// FIX fix-round-2: same corner problem as pyramidWide. z 28/27 + fov 66/64
// puts the T2 front corners (x +-7, z 3) at ~7% from the frame edges at
// the S2 still frame, so all three terraces read. S2 stays closer than S1
// (pyramid ~28% of frame height vs ~21%).
// FIX v2 (wowo 2026-12-06): same frontal-wall problem as S1, plus the VO
// says "isinya gambar vulgar" here and v1 showed only the bare wall. The
// form shot is now three-quarter (camera x 12, z 32, fov 62, look y 4.2)
// and the carved relief panels on the terrace-1 face (world.ts, x +-3.5)
// read at x ~21%/54%, y ~58% at the still: the reliefs are visible when
// the words are spoken. T1 top corner just in frame (x ~2.5%), T2/T3
// corners comfortable.
const pyramidFormA = (f: number, f0: number) => dolly([12.5, 3.9, 33], [0, 4.2, -4], pushK(f, f0, 0.001), { fov: 63 });
const pyramidFormB = (f: number, f0: number) => dolly([12, 3.8, 32], [0, 4.2, -4], pushK(f, f0, 0.001), { fov: 62 });
// shot 3: the Lawu context. The camera is pulled back into the south grass
// (z 26) with dedicated pine-edge trees at (+-3.6, 0, 12) (world.ts,
// shot-3-only) framing the edges, so the pyramid reads small against the
// towering Lawu ridge behind it and the pine forest dominates. Verified by
// proj_candisukuh.py: Lawu peak at y ~34%, pyramid top at ~38%, so the ridge
// towers above the pyramid; the ridge peak is 48 m so it clears the pyramid
// top edge from this pulled-back camera.
const lawuContextA = (f: number, f0: number) => dolly([0, 1.8, 26], [0, 5.5, -4], pushK(f, f0, 0.001), { fov: 60 });
const lawuContextB = (f: number, f0: number) => dolly([0, 1.75, 25], [0, 5.5, -4], pushK(f, f0, 0.001), { fov: 58 });
// shot 4: the builders carving at the pyramid base. The builders stand at
// (1, 0, 9.5) and (1.9, 0, 9.8) facing the camera, hammers raised; the rough
// stone wall reads behind them. Camera ~4.5 m away, fov 48: the builders
// read head y ~40%, feet 89-93%, spanning x 22-73% (verified by
// proj_candisukuh.py).
const buildersA = (f: number, f0: number) => dolly([1.5, 1.8, 14], [1.5, 1.2, 8.5], pushK(f, f0, 0.002), { fov: 48 });
const buildersB = (f: number, f0: number) => dolly([1.55, 1.75, 13.5], [1.5, 1.2, 8.5], pushK(f, f0, 0.002), { fov: 46 });
// shot 5: the builders wide. The same builders at work, the camera pulled
// back so the pyramid rises behind them: the building, not just the carving.
// Look y 2.4 (not 2.6): tilting down brings both builders' feet into frame
// (verified by proj_candisukuh.py; at look 2.6 builder2's feet sat at 101%).
// FIX v2 (wowo 2026-12-06): the VO says "Majapahit menghitung hari menuju
// runtuh" here and v1 showed only the builders. The camera is pulled back
// further (z 20/19.2, look (2.5, 2.8, -6)) so the Majapahit royal STANDARD
// (world.ts, leaning 10 deg at (1.8, 0, 9.3)) reads at the right
// (x ~65-77%, finial y ~35%, base y ~75%) while the builders (x ~23-44%,
// heads y ~58%, feet y ~74%, ~16% tall by design for a wide) and the
// pyramid top (x ~33%, y ~22%) stay in frame. Verified by proj_candisukuh.py.
const buildersWideA = (f: number, f0: number) => dolly([0, 2.3, 20], [2.5, 2.8, -6], pushK(f, f0, 0.001), { fov: 54 });
const buildersWideB = (f: number, f0: number) => dolly([0, 2.25, 19.2], [2.5, 2.8, -6], pushK(f, f0, 0.001), { fov: 52 });
// shot 6: the contrast. FIX v2 (wowo 2026-12-06): the VO says "candi lain
// menjulang megah" and v1 showed only the squat Sukuh wall with two builders;
// NO tall temple was ever shown, so the contrast the sentence builds on had
// no image. The camera is re-aimed at the TALL TEMPLE (world.ts, (-9, 0, -24),
// Prambanan-like pointed tower ~28 m, shot 6 only): the temple towers at the
// left (x ~14-43%, y ~14-72%), the squat Sukuh pyramid at the right (top
// x ~53%, y ~37%), the builder + carver bottom-centre (heads y ~70%, feet
// y ~86-87%) looking up. The Lawu peak reads at the right (x ~67%, y ~36%).
// Verified by proj_candisukuh.py.
const contrastA = (f: number, f0: number) => dolly([2, 2.0, 20], [-2, 8, -14], pushK(f, f0, 0.001), { fov: 54 });
const contrastB = (f: number, f0: number) => dolly([1.8, 1.95, 19], [-2, 8, -14], pushK(f, f0, 0.001), { fov: 52 });
// shot 7: the rough-stone close-up. The carver at (0, 0, 9.5) leans into the
// stone wall (tilt 14, the Borobudur S6 pattern), hammer striking; the second
// builder at (0.6, 0, 9.8) works beside him. Camera ~4.5 m away, fov 52/50,
// pushK 0.001 (not 0.002): the slower push-in keeps the second builder's
// head + body edges in frame at the shot end (verified by proj_candisukuh.py;
// at pushK 0.002 his head right edge left the frame by f708).
const stoneCloseA = (f: number, f0: number) => dolly([0.5, 1.6, 13.5], [0, 1.2, 8.5], pushK(f, f0, 0.001), { fov: 52 });
const stoneCloseB = (f: number, f0: number) => dolly([0.55, 1.55, 13], [0, 1.2, 8.5], pushK(f, f0, 0.001), { fov: 50 });
// shot 8: the gate approach. The sengkala gate at (0, 0, 5.5) + the centre
// stairs, camera gliding in from the south.
const gateApproachA = (f: number, f0: number) => dolly([0, 1.8, 13], [0, 1.5, 9], pushK(f, f0, 0.001), { fov: 52 });
const gateApproachB = (f: number, f0: number) => dolly([0, 1.75, 12.5], [0, 1.5, 9], pushK(f, f0, 0.001), { fov: 50 });
// shot 9: the monster relief close-up. The kala face on the gate lintel
// (y ~2.2-3.4, z 5.5): round face + open mouth + the small devoured figure
// must read. Camera ~4.5 m from the lintel, fov 48/46: the 1.6 m face spans
// ~94% of the frame width, both edges in frame (verified by
// proj_candisukuh.py; at z 9.0 / fov 44 the face edges were cut).
const monsterCloseA = (f: number, f0: number) => dolly([0, 1.7, 10.0], [0, 2.2, 6.5], pushK(f, f0, 0.002), { fov: 48 });
const monsterCloseB = (f: number, f0: number) => dolly([0, 1.65, 9.5], [0, 2.2, 6.5], pushK(f, f0, 0.002), { fov: 46 });
// shot 10: entering the terrace. The floor slabs at terrace 1 (z 6.5), camera
// gliding in low from the south. FIX fix-round-1: look y 1.2 -> 1.4 so the
// kala face top (cropped at the frame top in batch 1) sits at y ~4-9%; the
// slabs move to y ~74-78%, still clear of the big text.
const enterTerraceA = (f: number, f0: number) => dolly([0, 1.6, 12], [0, 1.4, 8], pushK(f, f0, 0.001), { fov: 50 });
const enterTerraceB = (f: number, f0: number) => dolly([0, 1.55, 11.5], [0, 1.4, 8], pushK(f, f0, 0.001), { fov: 48 });
// shot 11: the floor relief close-up. The geometric lingga-yoni motifs must
// read. FIX fix-round-1 (batch 1 stills scored 7.0): the low camera (y 0.85,
// look y 0.7) saw the flat slabs nearly edge-on, so they were a thin band
// at the frame bottom and the motifs were too small to be the subject. The
// camera now looks DOWN at the slabs (y 2.6-2.8, look y 0.1-0.15, fov
// 50-52): the slabs span ~89% of the frame width and ~12% of its height
// (near edge y ~57%, far edge y ~45%), so the circle + triangle motifs read.
// Outer edges stay in frame (x ~6-14% / ~86-94%, verified by
// proj_candisukuh.py); the kala face is out of frame, as a close-up should.
// FIX fix-round-2: fix round 1 (y 2.6-2.8, z 11-12, look y 0.1) still
// looked AT the stairs, so the slabs were a thin ~9% band. This camera
// sits ~2.5 m above the slabs and ~1.5 m in front of them, looking steeply
// down: the two middle slabs span ~90% of the frame width with motifs
// ~15% of frame width, the slab band is ~20% of frame height, and the
// stairs/kala leave the frame. A flat 4.8 x 0.8 m row can never fill a
// 9:16 frame vertically; ~20% band height with large motifs IS the
// close-up. Verified with the harness slab-band check (rule bi).
const floorReliefA = (f: number, f0: number) => dolly([0, 3.0, 8.8], [0, 0, 6.5], pushK(f, f0, 0.001), { fov: 60 });
const floorReliefB = (f: number, f0: number) => dolly([0, 3.0, 8.0], [0, 0, 6.5], pushK(f, f0, 0.001), { fov: 58 });
// shot 12: the giant lingga, low angle. The lingga stands at the pyramid
// top front edge (0, 7.8, -1); the camera looks up at it so it reads
// towering. FIX fix-round-3 (batch 2 QA 6.5): the old low camera (z 12,
// look y 5.0) made the column only 15% of frame height and the kala face
// dominated. New camera sits close (z 5, y 5, just south of the gate,
// above the lintel) and looks up at the column itself (look y 9.5).
// FIX fix-round-4 (fix3 QA 7.0): fix round 3 measured ~28% in the harness
// but the real still showed the column only ~16-20% tall, because the
// platform front edge hides the column base from the low y-5 camera, so
// only cap-to-edge reads. Raised camera to y 6.0-6.1 (above the stairs,
// between gate and pyramid) + narrower fov 44/42: the platform edge drops
// to y ~60% so the visible column (cap ~30% to edge ~60%) spans ~30% of
// frame height, centred, kala out of frame (verified by
// proj_candisukuh.py rule bj).
const linggaLowA = (f: number, f0: number) => dolly([0, 6.1, 4.7], [0, 9.5, -1], pushK(f, f0, 0.001), { fov: 44 });
const linggaLowB = (f: number, f0: number) => dolly([0, 6.0, 4.5], [0, 9.5, -1], pushK(f, f0, 0.001), { fov: 42 });
// shot 13: the museum. The lingga on its plinth at (0, 0, 8) + the brass
// plaque + the rope barrier; the back wall at z 6 hides the pyramid from
// this camera (the camera is INSIDE the room, rule ba). Camera pulled back
// to z 14.5/13.9 so both rope posts (+-1.0) stay in frame (verified by
// proj_candisukuh.py; at z 13 the posts sat at -20% / +120%).
const museumA = (f: number, f0: number) => dolly([0, 1.6, 14.5], [0, 1.4, 8], pushK(f, f0, 0.001), { fov: 50 });
const museumB = (f: number, f0: number) => dolly([0, 1.55, 13.9], [0, 1.4, 8], pushK(f, f0, 0.001), { fov: 48 });
// shot 14: the debate. Two archaeologists in the clearing at (+-0.6, 0, 10),
// the pyramid behind them. Camera ~5 m away, fov 52: both fit abreast.
// Camera axis x 0.3 (not 0.5): shifted left so arkeolog1's head left edge
// stays in frame at the shot end (verified by proj_candisukuh.py; at
// axis 0.5 his head edge sat at -5% by f1374).
const debateA = (f: number, f0: number) => dolly([0.3, 1.9, 16], [0.3, 1.3, 10], pushK(f, f0, 0.002), { fov: 52 });
const debateB = (f: number, f0: number) => dolly([0.35, 1.85, 15.5], [0.3, 1.3, 10], pushK(f, f0, 0.002), { fov: 50 });
// shot 15: the Kediri nobles confer at the pyramid base (+-0.6, 0, 9.5),
// dust at their feet. Camera ~5 m away, fov 52.
const kediriA = (f: number, f0: number) => dolly([0, 1.9, 15], [0, 1.3, 9.5], pushK(f, f0, 0.002), { fov: 52 });
const kediriB = (f: number, f0: number) => dolly([0, 1.85, 14.5], [0, 1.3, 9.5], pushK(f, f0, 0.002), { fov: 50 });
// shot 16: the punden wide. Standing stones (x -1.2/0/1.2, y 8.4-10,
// z -1.8/-2.3) + altar (0, 8.75, -0.8) + flower offerings on the top
// platform. FIX fix-round-3 (batch 2 QA 6.5): the old ground camera
// (z 14, look y 5) made the stones tiny blocks on the terrace edge
// (tops at y ~19%). New camera sits up at platform height (y 8, z 6)
// and looks at the stones themselves (look y 9.0): stones now span
// y ~39-58%, altar + flowers readable at y ~45% (verified by
// proj_candisukuh.py rule bk).
const pundenWideA = (f: number, f0: number) => dolly([0, 8.0, 6.0], [0, 9.0, -1.5], pushK(f, f0, 0.001), { fov: 52 });
const pundenWideB = (f: number, f0: number) => dolly([0, 7.9, 5.8], [0, 9.0, -1.5], pushK(f, f0, 0.001), { fov: 50 });
// shot 17: the punden close-up. FIX fix-round-3 (batch 2 QA 6.5): same
// problem as S16 (altar + offerings tiny at y ~20%, staircase dominated).
// New camera closer still (y 8.5, z 4.5, look y 9.3): stones span
// y ~40-67%, altar at y ~51% (verified by proj_candisukuh.py rule bk).
const pundenCloseA = (f: number, f0: number) => dolly([0, 8.5, 4.5], [0, 9.3, -1.5], pushK(f, f0, 0.001), { fov: 48 });
const pundenCloseB = (f: number, f0: number) => dolly([0, 8.4, 4.3], [0, 9.3, -1.5], pushK(f, f0, 0.001), { fov: 46 });
// shot 18: the payoff snap. Same pyramid wide as shot 1.
const payoffSnapA = pyramidWideA;
const payoffSnapB = pyramidWideB;
// shot 19: the affirmation. FIX fix-round-3 (batch 2 QA 7.0): the old
// camera was another gate close-up, nearly identical to S12/S16. The brief
// asks for a true wide pyramid, slightly different angle from S18
// (straight-on wide). New camera is a three-quarter view from the
// southeast (x 16, z 30, look at the pyramid centre): the pyramid spans
// ~81% of frame width with its east face visible, clearly different from
// S18 (verified by proj_candisukuh.py rule bl).
const affirmA = (f: number, f0: number) => dolly([16, 5, 30], [0, 5, -4], pushK(f, f0, 0.001), { fov: 60 });
const affirmB = (f: number, f0: number) => dolly([15.5, 4.9, 29], [0, 5, -4], pushK(f, f0, 0.001), { fov: 58 });
// shot 20: dusk visitors. Two visitors at (+-0.9, 0, 9), looking up. Wide +
// low: camera (0, 2.2, 18), look (0, 4.5, -4), fov 64. The pyramid top reads
// ~29%, the visitors read head ~65%, feet ~84% (verified by
// proj_candisukuh.py; 15% tall, correct scale figures for a wide shot,
// exempt from the 40% rule).
const duskVisitorsA = (f: number, f0: number) => dolly([0, 2.2, 18], [0, 4.5, -4], pushK(f, f0, 0.001), { fov: 64 });
const duskVisitorsB = (f: number, f0: number) => dolly([0, 2.15, 17.2], [0, 4.5, -4], pushK(f, f0, 0.001), { fov: 62 });
// shot 21: the enduring pyramid. Same wide + low family as shot 20, slightly
// tighter (fov 60) so it does not feel like a repeat.
const enduringA = (f: number, f0: number) => dolly([0, 2.2, 18.5], [0, 4.5, -4], pushK(f, f0, 0.001), { fov: 60 });
const enduringB = (f: number, f0: number) => dolly([0, 2.15, 17.7], [0, 4.5, -4], pushK(f, f0, 0.001), { fov: 58 });

const CAMS: Record<number, Key[]> = {
  // Rule (Konda/4K/Majapahit/Ratu Shima/Keumalahayati/Borobudur): a glide key starts 20 f BEFORE the mid-shot still frame (dur 20), so the
  // still shows the intended second framing. Frame table LOCKED 2026-12-06 (2190 f, VO terukur faster-whisper).
  // Mid-shot still frames: S1 f73, S2 f200, S3 f305, S4 f383, S5 f463, S6 f568, S7 f665, S8 f761, S9 f862, S10 f956,
  // S11 f1059, S12 f1164, S13 f1246, S14 f1328, S15 f1432, S16 f1527, S17 f1609, S18 f1699, S19 f1775, S20 f1847,
  // S21 f1929, S22 f2079.
  // Short shots S4 (key f363), S13 (f1226), S19 (f1755): the glide key lands a few frames after the shot start, which is fine.
  1: [{ f: 0, s: (f) => pyramidWideA(f, 0) }, { f: 53, dur: 20, s: (f) => pyramidWideB(f, 53) }],
  2: [{ f: 146, s: (f) => pyramidFormA(f, 146) }, { f: 180, dur: 20, s: (f) => pyramidFormB(f, 180) }],
  3: [{ f: 255, s: (f) => lawuContextA(f, 255) }, { f: 285, dur: 20, s: (f) => lawuContextB(f, 285) }],
  4: [{ f: 355, s: (f) => buildersA(f, 355) }, { f: 363, dur: 20, s: (f) => buildersB(f, 363) }],
  5: [{ f: 412, s: (f) => buildersWideA(f, 412) }, { f: 443, dur: 20, s: (f) => buildersWideB(f, 443) }],
  6: [{ f: 515, s: (f) => contrastA(f, 515) }, { f: 548, dur: 20, s: (f) => contrastB(f, 548) }],
  7: [{ f: 621, s: (f) => stoneCloseA(f, 621) }, { f: 645, dur: 20, s: (f) => stoneCloseB(f, 645) }],
  8: [{ f: 709, s: (f) => gateApproachA(f, 709) }, { f: 741, dur: 20, s: (f) => gateApproachB(f, 741) }],
  9: [{ f: 814, s: (f) => monsterCloseA(f, 814) }, { f: 842, dur: 20, s: (f) => monsterCloseB(f, 842) }],
  10: [{ f: 911, s: (f) => enterTerraceA(f, 911) }, { f: 936, dur: 20, s: (f) => enterTerraceB(f, 936) }],
  11: [{ f: 1002, s: (f) => floorReliefA(f, 1002) }, { f: 1039, dur: 20, s: (f) => floorReliefB(f, 1039) }],
  12: [{ f: 1117, s: (f) => linggaLowA(f, 1117) }, { f: 1144, dur: 20, s: (f) => linggaLowB(f, 1144) }],
  13: [{ f: 1212, s: (f) => museumA(f, 1212) }, { f: 1226, dur: 20, s: (f) => museumB(f, 1226) }],
  14: [{ f: 1281, s: (f) => debateA(f, 1281) }, { f: 1308, dur: 20, s: (f) => debateB(f, 1308) }],
  15: [{ f: 1375, s: (f) => kediriA(f, 1375) }, { f: 1412, dur: 20, s: (f) => kediriB(f, 1412) }],
  16: [{ f: 1490, s: (f) => pundenWideA(f, 1490) }, { f: 1507, dur: 20, s: (f) => pundenWideB(f, 1507) }],
  17: [{ f: 1565, s: (f) => pundenCloseA(f, 1565) }, { f: 1589, dur: 20, s: (f) => pundenCloseB(f, 1589) }],
  18: [{ f: 1654, s: (f) => payoffSnapA(f, 1654) }, { f: 1679, dur: 20, s: (f) => payoffSnapB(f, 1679) }],
  19: [{ f: 1745, s: (f) => affirmA(f, 1745) }, { f: 1755, dur: 20, s: (f) => affirmB(f, 1755) }],
  20: [{ f: 1805, s: (f) => duskVisitorsA(f, 1805) }, { f: 1827, dur: 20, s: (f) => duskVisitorsB(f, 1827) }],
  21: [{ f: 1890, s: (f) => enduringA(f, 1890) }, { f: 1909, dur: 20, s: (f) => enduringB(f, 1909) }],
  22: [{ f: 1969, s: (f) => pyramidWideA(f, 1969) }, { f: 2059, dur: 20, s: (f) => pyramidWideB(f, 2059) }],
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
 *  DOF on close-ups only (shots 7, 9, 11, 13, 14); wides stay sharp. */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 0 },
  { f: 621, cInf: 6, focus: () => [0, 1.2, 8.5] }, // the carver at the stone wall
  { f: 709, cInf: 0 },
  { f: 814, cInf: 6, focus: () => [0, 2.8, 5.5] }, // the kala relief on the gate lintel
  { f: 911, cInf: 0 },
  { f: 1002, cInf: 6, focus: () => [0, 0.3, 6.5] }, // the floor relief slabs
  { f: 1117, cInf: 0 },
  { f: 1212, cInf: 6, focus: () => [0, 1.0, 8] }, // the lingga on its museum plinth
  { f: 1281, cInf: 6, focus: () => [0, 1.3, 10] }, // the two archaeologists
  { f: 1375, cInf: 0 },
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
