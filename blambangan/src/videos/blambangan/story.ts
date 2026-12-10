// BLAMBANGAN: 80.000 JADI 8.000, KERAJAAN APA YANG LENYAP?
// (INFOIN AJA, 78.50 s LOCKED from wowo's Kira VO, 2355 f @ 30 fps,
// 1080x1920). Channel INFOIN AJA. GAYA LAMA (preseden VOC, wowo
// 2026-12-09 10:37; dikonfirmasi 2026-12-09 22:02: visual gaya lama
// utuh, subtitle gaya Ricks) untuk semuanya, subtitle tetap Full Ricks
// (wowo 2026-12-07 07:32). Engine: Remotion + three.js (world.ts /
// cast.ts / people.ts), copied from the VOC build.
// Script (script-v2-dec6-rules.md, LOCKED, 13 VO lines, 159 words).
// VO wowo (audio/vo_raw.wav, 77.97 s, Kira) Whisper-verified 2026-12-09
// (audio/whisper_vo.json, 15 segments, 155 Whisper words aligned to
// 159 script words by lock_frames_blambangan.py). TOTAL 2355 frames
// (78.50 s, bukan 2340): kata terakhir berakhir 77.80 s (f2334) dan
// CTA butuh fade-in 15 frame sesudahnya (preseden VOC: ekor ~0.76 s).
//
// FRAME TABLE 2026-12-09 LOCKED (24 shots, 2355 frames, 78.50 s):
// boundaries 0/130/197/324/423/507/659/718/812/896/1006/1083/1196/1263/1361/1444/1547/1673/1789/1894/1964/2056/2169/2275/2355.
// Every shot has ONE purposeful gliding camera (OLD LAW: gaya lama,
// kamera gliding 90 persen, bukan static hold). Framing changes ONLY
// via hard cut at shot boundaries. Subtitle tetap Full Ricks
// (Blambangan.tsx, tidak diubah); grafis layar besar (80.000, counter,
// kartu pertanyaan) ikut gaya lama.
// Mid-shot still frames (fix 1b, 2026-12-10): S01 f65, S02 f163, S03 f260, S04 f360, S05 f465,
// S06 f583, S07 f688, S08 f750, S09 f854, S10 f956, S11 f1044, S12 f1139,
// S13 f1229, S14 f1305, S15 f1402, S16 f1506, S17 f1623, S18 f1731,
// S19 f1841, S20 f1929, S21 f2010, S22 f2112, S23 f2222, S24 f2315.
// (S04/S08/S10/S14/S16/S17 moved to a frame where a subtitle word is on
// screen; S16 f1506 sits inside clashPhase f1501-1513. Extra test still
// S24 f2345 for the CTA + INFOIN AJA mark, after the fade-in at f2335.)
// Label "UJUNG TIMUR JAWA • 1478" first 4.47 s only (f0-134), then
// gone. The closing CTA fades in at f2335 (after the last word ends
// f2334), over the S24 end card; Blambangan.tsx owns that overlay.
// Acting: old cast design (round bean head, half-closed eyes, no nose,
// ink outline, volumed body, real hands); min 3 purposeful environment
// movements per shot, background and props moving from the first second.
// Facts (facts.md, terverifikasi): Blambangan kerajaan Hindu terakhir
// di Jawa, berdiri 1478 setelah Majapahit runtuh, dijepit Demak dan
// Bali, Trenggana tewas di Panarukan 1546 setelah mengepung seratus
// hari, Mataram menyerang 1638-1639 (putra mahkota tawanan), Tawang
// Alun II menyatakan merdeka 1652 di depan Sultan Mataram, Puputan
// Bayu 1771 dipimpin Pangeran Jagapati, penduduk 80.000 jadi 8.000
// (angka satu sumber jurnalistik, dikutip, bukan sensus).

export const FPS = 30;
export const TOTAL = 2355;
export const SEED = 20261210;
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
  { id: "SEG01", a: 0.00, b: 3.90, text: "Delapan puluh ribu jadi delapan ribu, dalam satu perang." },
  { id: "SEG02", a: 4.80, b: 10.40, text: "Saat seluruh Jawa sudah Islam, satu kerajaan di ujung timur menolak tunduk. Kenapa?" },
  { id: "SEG03", a: 11.22, b: 16.52, text: "Namanya Blambangan, di ujung timur Jawa, tempat yang sekarang kamu kenal sebagai Banyuwangi." },
  { id: "SEG04", a: 17.30, b: 23.62, text: "Sejak Majapahit runtuh tahun 1478, Blambangan berdiri, dijepit Demak dan Bali." },
  { id: "SEG05", a: 24.22, b: 29.74, text: "Demak menyerang, dan rajanya sendiri tewas di depan benteng Panarukan setelah mengepung seratus hari." },
  { id: "SEG06", a: 30.00, b: 35.86, text: "Mataram menyerang, rajanya melarikan diri ke timur gunung, dan putra mahkotanya dibawa sebagai tawanan." },
  { id: "SEG07", a: 36.36, b: 41.68, text: "Tapi Blambangan tetap bertahan, rajanya berani menyatakan merdeka di depan Sultan Mataram." },
  { id: "SEG08", a: 42.52, b: 47.90, text: "Lalu datang VOC, dan perang terakhirnya jadi yang paling berdarah dalam sejarah VOC." },
  { id: "SEG09", a: 48.40, b: 55.40, text: "Namanya Puputan Bayu, perang sampai habis, tahun 1771, dipimpin Pangeran Jagapati." },
  { id: "SEG10", a: 56.14, b: 59.28, text: "Dari delapan puluh ribu penduduk, tersisa delapan ribu saja." },
  { id: "SEG11", a: 60.00, b: 64.98, text: "Blambangan hilang dari peta, tapi namanya hidup, di kota yang kamu sebut Banyuwangi." },
  { id: "SEG12", a: 65.92, b: 71.80, text: "Kerajaan Hindu terakhir di Jawa, bertahan hampir tiga ratus tahun, lalu jatuh dengan tragis." },
  { id: "SEG13", a: 72.78, b: 77.80, text: "Menurutmu, bertahan hampir tiga ratus tahun itu kemenangan atau tragedi? Tulis di komentar." },
];

export type Phase = "dawn" | "day" | "dusk" | "grey";
export type ShotDef = {
  id: number; a: number; b: number; light: Phase; vo: string; beat: string;
  chars: string; moves: string[]; text?: string;
};
// The `vo` field is advisory only: the SEG id whose words mostly fall in that shot.
export const SHOTS: ShotDef[] = [
  // ---- S01 hook, giant 80.000 jadi 8.000 over east Java (f0-129, 4.33 s) ----
  { id: 1, a: 0, b: 130, light: "day", vo: "SEG01", beat: "HOOK. Giant gold 80.000 jadi 8.000 over a 3D map of east Java, the east tip glowing, dark textured background, label UJUNG TIMUR JAWA 1478 first 4.47 s",
    chars: "none", moves: ["near-hold", "numbers pulse once", "map glow breathes"], text: "80.000 8.000" },
  // ---- S02 Java already Islamic (f130-196, 2.23 s) ----
  { id: 2, a: 130, b: 197, light: "day", vo: "SEG02", beat: "Wide 3D map of Java: the west is green Islamic sultanates, the east tip stays Hindu gold, a slow push toward the east tip",
    chars: "none", moves: ["slow push-in", "west dims", "east tip glows"], text: "JAWA" },
  // ---- S03 one kingdom refuses (f197-323, 4.23 s) ----
  { id: 3, a: 197, b: 324, light: "day", vo: "SEG02", beat: "Close on the east tip: a Blambangan warrior stands defiant with a spear, a big KENAPA? card rises behind him, sky darkens slightly",
    chars: "PRAJURIT BLAMBANGAN", moves: ["slow push-in", "warrior raises spear", "card rises"], text: "KENAPA?" },
  // ---- S04 name reveal (f324-422, 3.30 s) ----
  { id: 4, a: 324, b: 423, light: "day", vo: "SEG03", beat: "The Blambangan court: candi bentar split gate, red-gold pavilion, RAJA BLAMBANGAN greets with open hands, a BLAMBANGAN sign on the gate",
    chars: "RAJA BLAMBANGAN", moves: ["near-hold", "raja greets", "banners wave"], text: "BLAMBANGAN" },
  // ---- S05 Banyuwangi today (f423-506, 2.80 s) ----
  { id: 5, a: 423, b: 507, light: "day", vo: "SEG03", beat: "The same land today: Banyuwangi village, leaf-roofed houses, green rice fields, a villager greets, the sea behind, warm morning light",
    chars: "RAKYAT BANYUWANGI, PRAJURIT BLAMBANGAN", moves: ["slow tracking right", "villager greets", "fields sway"] },
  // ---- S06 Majapahit falls 1478 (f507-658, 5.07 s) ----
  { id: 6, a: 507, b: 659, light: "dusk", vo: "SEG04", beat: "A great Majapahit temple cracks and darkens, the sun sets behind it; below, the Blambangan king stands as a new small court rises, big 1478",
    chars: "RAJA BLAMBANGAN", moves: ["slow pull-out", "temple darkens", "new court rises"], text: "1478" },
  // ---- S07 squeezed by Demak and Bali (f659-717, 1.97 s) ----
  { id: 7, a: 659, b: 718, light: "day", vo: "SEG04", beat: "The king stands in the middle, squeezed: SULTAN DEMAK presses from the west, a Balinese guard from the east, the map closes in on both sides",
    chars: "RAJA BLAMBANGAN, SULTAN DEMAK, PENJAGA BALI", moves: ["near-hold", "sides close in", "king stands firm"] },
  // ---- S08 Demak attacks, Trenggana falls (f718-811, 3.13 s) ----
  { id: 8, a: 718, b: 812, light: "grey", vo: "SEG05", beat: "Demak troops march on the Panarukan fort; the sultan falls before the wall, his banner drops, the Blambangan warrior holds the gate",
    chars: "SULTAN DEMAK, PRAJURIT BLAMBANGAN", moves: ["slow push-in", "banner drops", "warrior holds gate"], text: "PANARUKAN" },
  // ---- S09 siege of a hundred days (f812-895, 2.80 s) ----
  { id: 9, a: 812, b: 896, light: "grey", vo: "SEG05", beat: "The fort under siege: tents and ladders outside the wall, a war drum beats, the warrior watches from the wall, grey tense sky",
    chars: "PRAJURIT BLAMBANGAN, SULTAN DEMAK", moves: ["near-hold", "drum beats", "banners wave"], text: "100 HARI" },
  // ---- S10 Mataram attacks, the king flees east (f896-1005, 3.67 s) ----
  { id: 10, a: 896, b: 1006, light: "dusk", vo: "SEG06", beat: "Mataram troops advance through the Alas Purwo forest; the king flees east toward the mountain, a warrior carries the royal bundle, dusk light",
    chars: "RAJA BLAMBANGAN, PRAJURIT BLAMBANGAN", moves: ["slow tracking right", "king flees", "forest sways"] },
  // ---- S11 the crown prince taken (f1006-1082, 2.57 s) ----
  { id: 11, a: 1006, b: 1083, light: "dusk", vo: "SEG06", beat: "A captive column marches west: the young prince walks between two guards, head bowed, the forest closes behind them",
    chars: "PANGERAN BLAMBANGAN, PRAJURIT BLAMBANGAN x2", moves: ["slow tracking left", "column marches", "forest sways"] },
  // ---- S12 still standing (f1083-1195, 3.77 s) ----
  { id: 12, a: 1083, b: 1196, light: "day", vo: "SEG07", beat: "The king stands tall again in the court, arms open, defiant; the candi bentar behind him, banners wave, bright morning light",
    chars: "RAJA BLAMBANGAN", moves: ["slow push-in", "king stands tall", "banners wave"] },
  // ---- S13 independence before the Sultan (f1196-1262, 2.23 s) ----
  { id: 13, a: 1196, b: 1263, light: "day", vo: "SEG07", beat: "The Mataram court: the king declares independence before SULTAN MATARAM, who sits stern on a throne; the Blambangan banner rises behind the king",
    chars: "RAJA BLAMBANGAN, SULTAN MATARAM", moves: ["near-hold", "banner rises", "sultan frowns"] },
  // ---- S14 VOC arrives (f1263-1360, 3.27 s) ----
  { id: 14, a: 1263, b: 1361, light: "day", vo: "SEG08", beat: "A VOC fluyt sails into the east Java bay, PEJABAT VOC stands on the beach with soldiers behind him, the VOC flag goes up",
    chars: "PEJABAT VOC, TENTARA VOC", moves: ["slow push-in", "ship docks", "flag goes up"], text: "VOC" },
  // ---- S15 the bloodiest war (f1361-1443, 2.77 s) ----
  { id: 15, a: 1361, b: 1444, light: "grey", vo: "SEG08", beat: "The VOC fort by the sea, cannon on the wall; below, a Nusantara map with small VOC forts appearing; the pejabat watches, grey sky",
    chars: "PEJABAT VOC, TENTARA VOC", moves: ["slow pull-out", "forts appear", "flag waves"] },
  // ---- S16 Puputan Bayu (f1444-1546, 3.43 s) ----
  { id: 16, a: 1444, b: 1547, light: "grey", vo: "SEG09", beat: "BATTLE. Puputan Bayu: Blambangan warriors with spears clash with VOC soldiers, dust and smoke, a war cry burst on the word perang; no blood, no bodies, motion only",
    chars: "PRAJURIT BLAMBANGAN, TENTARA VOC", moves: ["slow push-in", "spears clash", "dust bursts"], text: "PUPUTAN BAYU" },
  // ---- S17 1771, Jagapati leads (f1547-1672, 4.20 s) ----
  { id: 17, a: 1547, b: 1673, light: "dusk", vo: "SEG09", beat: "PANGERAN JAGAPATI stands on a hill at dusk, spear raised, warriors behind him, the VOC fort below, big 1771, golden evening light",
    chars: "PRAJURIT BLAMBANGAN, TENTARA VOC", moves: ["slow push-in", "spear rises", "banners wave"], text: "1771" },
  // ---- S18 counter 80.000 to 8.000 (f1673-1788, 3.87 s) ----
  { id: 18, a: 1673, b: 1789, light: "grey", vo: "SEG10", beat: "TWIST. Empty Banyuwangi village: leaf-roofed houses with no one, an overturned boat on the beach, one waringin tree alone; a big counter in the middle: 80.000 changes to 8.000. No graphic violence, no blood; absence only",
    chars: "none", moves: ["static hold", "counter counts down", "waves roll"], text: "80.000 8.000" },
  // ---- S19 gone from the map (f1789-1893, 3.50 s) ----
  { id: 19, a: 1789, b: 1894, light: "grey", vo: "SEG11", beat: "Top-down on the Java map filling the whole frame: the east tip is already faded grey and empty, the red BLAMBANGAN name lingers where it was",
    chars: "none", moves: ["slow push-in", "east tip faded grey", "red name lingers"], text: "BLAMBANGAN" },
  // ---- S20 the name lives in Banyuwangi (f1894-1963, 2.33 s) ----
  { id: 20, a: 1894, b: 1964, light: "day", vo: "SEG11", beat: "Banyuwangi today, alive: the villager greets at the market, colourful stalls, the sea behind, children and banners, warm morning light",
    chars: "RAKYAT BANYUWANGI", moves: ["slow tracking right", "villager greets", "banners wave"] },
  // ---- S21 the last Hindu kingdom (f1964-2055, 3.07 s) ----
  { id: 21, a: 1964, b: 2056, light: "day", vo: "SEG12", beat: "A giant timeline 1478 to 1771 crosses the frame, the candi bentar stands at the start, a VOC ship sails above it, warm light",
    chars: "none", moves: ["slow tracking right", "timeline draws", "ship sails"], text: "1478 1771" },
  // ---- S22 three hundred years, then the fall (f2056-2168, 3.77 s) ----
  { id: 22, a: 2056, b: 2169, light: "dusk", vo: "SEG12", beat: "The timeline breaks at 1771, the temple darkens and the sun sets behind it, the last banner falls slowly, dusk light",
    chars: "none", moves: ["slow push-in", "timeline breaks", "banner falls"], text: "300 TAHUN" },
  // ---- S23 victory or tragedy? (f2169-2274, 3.53 s) ----
  { id: 23, a: 2169, b: 2275, light: "day", vo: "SEG13", beat: "The villager looks at the camera and shrugs: was surviving almost three hundred years a victory or a tragedy? A big question card behind him",
    chars: "RAKYAT BANYUWANGI", moves: ["near-hold", "villager shrugs", "card pulses"], text: "MENANG ATAU TRAGEDI?" },
  // ---- S24 end card, CTA (f2275-2354, 2.67 s) ----
  { id: 24, a: 2275, b: 2355, light: "dusk", vo: "SEG13", beat: "End card over the Banyuwangi beach at dusk: Tulis di komentar. in big text + INFOIN AJA mark, fade in; a small fishing boat sails slowly in the distance, looping back to the sea of shot 2, warm dusk light",
    chars: "none", moves: ["static hold", "CTA fades in"] },
];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

// ---------------- characters: position, pose, motion phases ----------------
// Characters are Ricks-oversized billboards (cast.ts BODY geometry, 600 x 1000
// units at SU 0.00216, so scale 1 is a 2.16 m tall billboard; the drawing
// fills ~85 percent of the canvas height, about 1.85 m on screen). People
// paths lerp with the same glide(u) as the cameras, so a tracking camera and
// its character ease in and out together and hold a fixed relative framing.
export type CharRole = "raja" | "prajurit" | "sultan" | "pejabat" | "tentara" | "rakyat" | "pangeran" | "bali";
export type CharPose = "greet" | "ask" | "stand" | "carry" | "march" | "fight" | "sit";
export type CharSlot = { role: CharRole; pose: CharPose; x: number; y: number; z: number; scale?: number; mirror?: boolean };

/** character slots per shot: the cast.ts stage() places exactly these. */
export const charSlots = (f: number): CharSlot[] => {
  const s = shotAt(f);
  switch (s.id) {
    case 3: return [{ role: "prajurit", pose: "fight", x: 0.2, y: 0, z: 0, scale: 1.05 }];
    case 4: return [{ role: "raja", pose: "greet", x: 0.2, y: 0, z: 0, scale: 1.12 }];
    case 5: return [
      { role: "rakyat", pose: "greet", x: -0.6, y: 0, z: 0, scale: 1 },
      { role: "prajurit", pose: "stand", x: 0.8, y: 0, z: -0.5, scale: 0.95 },
    ];
    // S06 (fix 1b): the raja steps forward (z 1.0) toward the camera so he
    // reads ~40% of the frame height against the temple behind him.
    case 6: return [{ role: "raja", pose: "stand", x: 0, y: 0, z: 1.0, scale: 1.15 }];
    // S07 (fix 1b): the Bali guard on the east side, so the king is
    // squeezed from both sides as the beat says.
    case 7: return [
      { role: "sultan", pose: "stand", x: -0.9, y: 0, z: -0.3, scale: 1 },
      { role: "raja", pose: "stand", x: 0, y: 0, z: 0, scale: 1.05 },
      { role: "bali", pose: "stand", x: 1.0, y: 0, z: -0.3, scale: 1 },
    ];
    // S08 (fix 1b): the prajurit moves left (x 0.35) so his spear (x 0.85)
    // and his head clear the fort flag pole (now hidden in S08 anyway).
    case 8: return [
      { role: "sultan", pose: "stand", x: -0.7, y: 0, z: -0.3, scale: 1 },
      { role: "prajurit", pose: "fight", x: 0.35, y: 0, z: 0, scale: 1.05 },
    ];
    case 9: return [
      { role: "prajurit", pose: "stand", x: 0.2, y: 0, z: 0, scale: 1 },
      { role: "sultan", pose: "march", x: -1.0, y: 0, z: -0.6, scale: 0.95 },
    ];
    // S10 (fix 1b): both characters enlarged so they read >= 40% of the
    // frame height against the forest and the mountain.
    case 10: return [
      { role: "raja", pose: "stand", x: -0.5, y: 0, z: 0, scale: 1.25 },
      { role: "prajurit", pose: "carry", x: 0.7, y: 0, z: -0.5, scale: 1.2 },
    ];
    // S11 (fix 1b): the captive column of three, the prince (no helm, no
    // sword, ochre-gold) between two helmed prajurit guards.
    case 11: return [
      { role: "prajurit", pose: "march", x: -0.9, y: 0, z: -0.3, scale: 1 },
      { role: "pangeran", pose: "march", x: 0, y: 0, z: 0, scale: 1.05 },
      { role: "prajurit", pose: "march", x: 0.9, y: 0, z: -0.3, scale: 1 },
    ];
    case 12: return [{ role: "raja", pose: "stand", x: 0, y: 0, z: 0, scale: 1.1 }];
    // S13 (fix 1b): Istana Mataram. The sultan SITS on the throne dais
    // (slot y 0.35 = the dais top, scale 1.2 so his seated head clears
    // the throne back); the raja stands on the floor before him.
    case 13: return [
      { role: "raja", pose: "stand", x: -0.5, y: 0, z: 0, scale: 1 },
      { role: "sultan", pose: "sit", x: 0.6, y: 0.35, z: -0.85, scale: 1.2 },
    ];
    // S14 (fix 1b): the pejabat enlarged so he is not dwarfed by the ship.
    case 14: return [
      { role: "pejabat", pose: "stand", x: -0.4, y: 0, z: 0, scale: 1.15 },
      { role: "tentara", pose: "march", x: 0.7, y: 0, z: -0.6, scale: 0.9 },
      { role: "tentara", pose: "march", x: 1.1, y: 0, z: -0.9, scale: 0.9 },
    ];
    case 15: return [
      { role: "pejabat", pose: "stand", x: -0.5, y: 0, z: 0, scale: 1 },
      { role: "tentara", pose: "march", x: 0.6, y: 0, z: -0.6, scale: 0.9 },
    ];
    case 16: return [
      { role: "prajurit", pose: "fight", x: -0.85, y: 0, z: 0, scale: 1.05 },
      { role: "tentara", pose: "march", x: 0.1, y: 0, z: -0.4, scale: 0.95 },
      { role: "prajurit", pose: "fight", x: 0.8, y: 0, z: -0.3, scale: 1.05 },
    ];
    // S17 (fix 1b): Jagapati with two prajurit behind him, so the hill
    // reads as a war band, not one man plus one soldier.
    case 17: return [
      { role: "prajurit", pose: "fight", x: 0, y: 0, z: 0, scale: 1.1 },
      { role: "prajurit", pose: "fight", x: -0.8, y: 0, z: -0.8, scale: 0.95 },
      { role: "prajurit", pose: "fight", x: 0.9, y: 0, z: -0.9, scale: 0.95 },
      { role: "tentara", pose: "march", x: -1.0, y: 0, z: -0.6, scale: 0.9 },
    ];
    case 20: return [{ role: "rakyat", pose: "greet", x: 0, y: 0, z: 0, scale: 1.05 }];
    case 23: return [{ role: "rakyat", pose: "ask", x: 0.2, y: 0, z: 0, scale: 1.05 }];
    default: return [];
  }
};

/** Idle breathing: a slow scale pulse (about one breath per 3 s, plus or
 *  minus 0.8 percent), so a standing character is never a frozen cutout.
 *  The scale lives on the Place (not the pool key), so breathing never
 *  re-renders the canvas. */
export const breathe = (f: number, seed: number) => 1 + 0.008 * Math.sin((f / 30) * (Math.PI * 2 / 3) + seed);

// ---------------- locked phases (frame offsets from shot start, locked_table.json) ----------------
/** 0..1 counter phase (S18): the population counter runs 80.000 to 8.000 f1684-1778 (offsets 11-105). */
export const counterPhase = (f: number): number => {
  const s = shotAt(f);
  if (s.id !== 18) return 0;
  return smooth((f - (s.a + 11)) / 94);
};
/** 0..1 clash phase (S16): the Puputan Bayu clash burst fires f1501-1513 (offsets 57-69). */
export const clashPhase = (f: number): number => {
  const s = shotAt(f);
  if (s.id !== 16) return 0;
  return smooth((f - (s.a + 57)) / 12);
};

// ---------------- camera (one gliding camera per shot) ----------------
// Per-shot camera move: start and end pose, each a fixed triple
// (position x, y, z; look-at x, y, z; roll deg; fov). The framing only
// changes with the hard cut at the next shot boundary (OLD LAW).
// Camera scale follows the VOC world: characters are ~1.85 m tall at
// z 0, cameras at z 3.4-11, look y 1.0-1.35. The 2 * jarak * tan(fov/2)
// * (9/16) rule keeps text and cards inside the frame (VOC batch 1
// lesson: text was cut because the plane was wider than the frustum).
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

/** one gliding camera per shot: glide from start Cam to end Cam across the shot */
const move = (a: number, b: number, start: Cam, end: Cam): Key[] => [
  { f: a, s: () => start },
  { f: a, dur: b - a, s: () => end },
];

// Environment anchors (world.ts): every environment is its own group at the
// origin, gated visible per shot in world.ts update(); the cameras below are
// framed per environment, not per world position. The big numbers are at
// (0, 1.8, 0), the counter at (0, 1.2, 0), the question card at (0, 1.1, 0),
// the timeline at (0, 1.0, 0).
const CAMS: Record<number, Key[]> = {
  // S01 hook (fix 1b): high camera looking down at the map table, the
  // giant numbers top-left, the whole island + gold east tip in frame.
  // Verified with the projection script (map corners x -0.36..0.93).
  1: move(0, 130, { pos: [-0.8, 3.2, 6.0], look: [-0.5, 0.8, -1.2], fov: 48, roll: 0 }, { pos: [-0.4, 3.6, 6.4], look: [-0.1, 0.8, -1.2], fov: 48, roll: 0 }),
  // S02 Java map (fix 1b): steep top-down view, the whole island fits
  // (corners x 0.01..0.93), BLAMBANGAN label and gold tip inside.
  2: move(130, 197, { pos: [-0.7, 9.5, 5.5], look: [-0.4, 0, -1.5], fov: 56, roll: 0 }, { pos: [0.3, 9.5, 5.5], look: [0, 0, -1.5], fov: 56, roll: 0 }),
  // S03 warrior refuses (fix 1b): closer, the warrior reads ~43% of the
  // frame height, the KENAPA? card above his head, the map behind him.
  3: move(197, 324, { pos: [0.2, 2.0, 4.8], look: [0.2, 1.0, -1.0], fov: 50, roll: 0 }, { pos: [0.2, 2.4, 4.4], look: [0.2, 1.0, -1.0], fov: 50, roll: 0 }),
  // S04 court: slow push-in + drift right on the raja greeting.
  4: move(324, 423, { pos: [-0.7, 1.25, 4.4], look: [-0.3, 1.05, 0], fov: 50, roll: 0 }, { pos: [-0.3, 1.15, 4.0], look: [-0.3, 1.05, 0], fov: 50, roll: 0 }),
  // S05 Banyuwangi village: slow tracking right.
  5: move(423, 507, { pos: [-3.2, 1.5, 6.8], look: [-1.5, 1.0, 0], fov: 54, roll: 0 }, { pos: [0.7, 1.4, 6.2], look: [1.0, 1.0, 0], fov: 54, roll: 0 }),
  // S06 Majapahit falls 1478 (fix 1b): closer (z 10-11 to 6.5-7.0) so the
  // raja, stepped forward to z 1.0, reads ~40% of the frame height.
  6: move(507, 659, { pos: [0, 1.65, 6.5], look: [0, 1.1, 0], fov: 52, roll: 0 }, { pos: [0, 1.75, 7.0], look: [0, 1.1, 0], fov: 52, roll: 0 }),
  // S07 squeezed (fix 1b): closer so three characters fit at ~40% height.
  7: move(659, 718, { pos: [0.4, 1.35, 5.4], look: [0, 1.1, 0], fov: 48, roll: 0 }, { pos: [-0.3, 1.3, 4.9], look: [0, 1.1, 0], fov: 48, roll: 0 }),
  // S08 Demak attacks the fort (fix 1b): pulled back a touch so the
  // corner towers read at the frame edges.
  8: move(718, 812, { pos: [0.3, 1.85, 4.3], look: [0, 1.35, -0.5], fov: 52, roll: 0 }, { pos: [-0.3, 1.75, 3.8], look: [0, 1.35, -0.5], fov: 52, roll: 0 }),
  // S09 siege of a hundred days: slow push-in on the fort and the drum.
  9: move(812, 896, { pos: [0.2, 1.45, 6.5], look: [0, 1.25, 0], fov: 50, roll: 0 }, { pos: [-0.2, 1.4, 6.0], look: [0, 1.25, 0], fov: 50, roll: 0 }),
  // S10 Mataram in the forest (fix 1b): much closer (z 8.5-7.5 to 5.5-5.0)
  // so the enlarged raja and prajurit read >= 40% of the frame height.
  10: move(896, 1006, { pos: [-1.5, 1.8, 5.5], look: [-0.5, 1.0, -4], fov: 54, roll: 0 }, { pos: [1.0, 1.7, 5.0], look: [0.5, 1.0, -4], fov: 54, roll: 0 }),
  // S11 captive column (fix 1b): lower angle so the yellow path stops
  // dominating the lower frame, the column of three stays centred.
  11: move(1006, 1083, { pos: [0.8, 1.6, 5.8], look: [0.6, 1.1, 0], fov: 50, roll: 0 }, { pos: [-0.8, 1.6, 5.8], look: [-0.6, 1.1, 0], fov: 50, roll: 0 }),
  // S12 still standing (fix 1b): look y raised 1.6 to 1.8 so the raja's
  // feet sit above the subtitle zone.
  12: move(1083, 1196, { pos: [0, 2.0, 6.2], look: [0, 1.8, 0], fov: 50, roll: 0 }, { pos: [0, 1.9, 5.6], look: [0, 1.8, 0], fov: 50, roll: 0 }),
  // S13 independence before the Sultan (fix 1b): look y 1.5 splits the
  // standing raja and the seated sultan on his dais.
  13: move(1196, 1263, { pos: [0, 1.9, 6.4], look: [0, 1.5, 0], fov: 50, roll: 0 }, { pos: [0, 1.9, 6.0], look: [0, 1.5, 0], fov: 50, roll: 0 }),
  // S14 VOC arrives (fix 1b): closer (z 7.0-6.4 to 5.2-4.8), look y 1.2,
  // so the enlarged pejabat reads ~42% and the ship stays visible.
  14: move(1263, 1361, { pos: [0.2, 2.0, 5.2], look: [0, 1.2, 0], fov: 52, roll: 0 }, { pos: [0, 1.9, 4.8], look: [0, 1.2, 0], fov: 52, roll: 0 }),
  // S15 VOC fort by the sea: slow pull-out from the fort to the bay.
  15: move(1361, 1444, { pos: [0, 2.0, 6.0], look: [0, 1.35, -1], fov: 54, roll: 0 }, { pos: [0, 2.6, 8.5], look: [0, 1.15, -1], fov: 54, roll: 0 }),
  // S16 Puputan Bayu battle: slow push-in on the clash.
  16: move(1444, 1547, { pos: [0.2, 2.0, 6.6], look: [0, 1.6, 0], fov: 50, roll: 0 }, { pos: [0, 1.9, 6.0], look: [0, 1.6, 0], fov: 50, roll: 0 }),
  // S17 Jagapati on the hill at dusk: slow push-in, spear raised.
  17: move(1547, 1673, { pos: [0.2, 2.2, 6.8], look: [0, 1.7, 0], fov: 50, roll: 0 }, { pos: [0, 2.0, 6.2], look: [0, 1.7, 0], fov: 50, roll: 0 }),
  // S18 counter 80.000 to 8.000: slow push-in on the empty village + counter.
  18: move(1673, 1789, { pos: [0.2, 1.45, 6.5], look: [0, 1.25, 0], fov: 50, roll: 0 }, { pos: [-0.2, 1.4, 6.0], look: [0, 1.25, 0], fov: 50, roll: 0 }),
  // S19 gone from the map (fix 1b): same steep top-down re-stage as S02,
  // the east tip fades across the shot (world.ts drives the fade veil).
  // Fix 1c: that top-down view made the map a thin 28%-high band with
  // ~64% empty table (QA batch 1b). The camera now closes in on the
  // east tip (pos (0.8, 6.5, 2.5) to (1.6, 6.5, 2.5), look (0.9, 0.2,
  // -1.5) to (1.3, 0.2, -1.5)) with the map tilted up and scaled to 1.0
  // (world.ts), so the map fills ~65% of the frame height (verified
  // with the projection script: 64.7% at the start, 64.1% at the mid,
  // 67.7% at the end; the west end bleeds off the left edge, which is
  // fine: the east tip is the subject of this shot).
  // Fix 1d: the 1c claim did NOT hold in pixels (QA batch 1c measured
  // ~45% of the frame height, labels cut, veil a blotch in bright
  // gold). NEW approach, not a camera move: the map itself is restaged
  // as a PORTRAIT map (world.ts mapMesh19, 5x8 m, same coastline
  // rotated 90 deg, faded tip baked into the texture, glow 0 the whole
  // shot), and the camera goes straight top-down over the map centre
  // with a slow push-in (pos y 9.05 to 8.45, look fixed on the centre,
  // z offset 0.3 so the up vector never degenerates). Verified with
  // proj_1d.py: map 96.5% wide / 85.5% high at the start, 100.1% /
  // 88.5% at the mid (f1841), 103.8% / 91.8% at the end; every label
  // whole inside the frame, none in the subtitle band; skyLife out of
  // frame. The thin dark table slivers at the top and bottom of the
  // frame are the only table left in shot.
  19: move(1789, 1894, { pos: [-0.5, 9.05, -1.2], look: [-0.5, 0.26, -1.5], fov: 56, roll: 0 }, { pos: [-0.5, 8.45, -1.2], look: [-0.5, 0.26, -1.5], fov: 56, roll: 0 }),
  // S20 Banyuwangi alive: slow tracking right through the market.
  20: move(1894, 1964, { pos: [-3.2, 1.5, 6.8], look: [-1.5, 1.0, 0], fov: 54, roll: 0 }, { pos: [0.7, 1.4, 6.2], look: [1.0, 1.0, 0], fov: 54, roll: 0 }),
  // S21 timeline 1478-1771: slow tracking right following the timeline.
  21: move(1964, 2056, { pos: [-3.0, 1.2, 7.0], look: [-1.5, 1.0, 0], fov: 52, roll: 0 }, { pos: [2.0, 1.2, 7.0], look: [1.5, 1.0, 0], fov: 52, roll: 0 }),
  // S22 the fall: slow push-in as the timeline breaks at 1771.
  22: move(2056, 2169, { pos: [0, 1.2, 5.6], look: [0, 1.1, 0], fov: 52, roll: 0 }, { pos: [0, 1.2, 5.2], look: [0, 1.1, 0], fov: 52, roll: 0 }),
  // S23 victory or tragedy: slow push-in on the villager + question card.
  23: move(2169, 2275, { pos: [0, 1.1, 5.0], look: [0, 1.1, 0], fov: 48, roll: 0 }, { pos: [0, 1.1, 4.4], look: [0, 1.1, 0], fov: 48, roll: 0 }),
  // S24 end card: slow push-in over the Banyuwangi beach at dusk.
  24: move(2275, 2355, { pos: [0, 1.2, 5.6], look: [0, 1.1, 0], fov: 52, roll: 0 }, { pos: [0, 1.2, 5.2], look: [0, 1.1, 0], fov: 52, roll: 0 }),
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
  { f: 0, cInf: 5, focus: () => [0, 1.0, 0] }, // S01 big numbers
  { f: 130, cInf: 5, focus: () => [0, 0.8, 0] }, // S02 Java map
  { f: 197, cInf: 6, focus: () => [0.2, 1.5, 0] }, // S03 warrior face (fix 1b: warrior moved x 0.6 to 0.2)
  { f: 324, cInf: 6, focus: () => [0.2, 1.6, 0] }, // S04 raja face
  { f: 423, cInf: 5, focus: () => [0, 1.0, 0] }, // S05 village
  { f: 507, cInf: 5, focus: () => [0, 1.2, 0] }, // S06 temple
  { f: 659, cInf: 6, focus: () => [0, 1.6, 0] }, // S07 king face
  { f: 718, cInf: 5, focus: () => [0, 1.2, 0] }, // S08 fort
  { f: 812, cInf: 5, focus: () => [0, 1.2, 0] }, // S09 siege
  { f: 896, cInf: 5, focus: () => [0, 1.2, 0] }, // S10 forest flight
  { f: 1006, cInf: 5, focus: () => [0, 1.2, 0] }, // S11 captive column
  { f: 1083, cInf: 6, focus: () => [0, 1.6, 0] }, // S12 king face
  { f: 1196, cInf: 6, focus: () => [-0.5, 1.5, 0] }, // S13 raja face (fix 1b: look y 1.5)
  { f: 1263, cInf: 5, focus: () => [0, 1.2, 0] }, // S14 VOC beach
  { f: 1361, cInf: 5, focus: () => [0, 1.2, 0] }, // S15 VOC fort
  { f: 1444, cInf: 5, focus: () => [0, 1.2, 0] }, // S16 battle
  { f: 1547, cInf: 6, focus: () => [0, 1.7, 0] }, // S17 Jagapati face
  { f: 1673, cInf: 5, focus: () => [0, 1.2, 0] }, // S18 counter
  { f: 1789, cInf: 5, focus: () => [-0.5, 0.26, -1.5] }, // S19 map fade (fix 1d: focus on the map centre, the top-down camera looks straight at it)
  { f: 1894, cInf: 5, focus: () => [0, 1.0, 0] }, // S20 market
  { f: 1964, cInf: 5, focus: () => [0, 1.0, 0] }, // S21 timeline
  { f: 2056, cInf: 5, focus: () => [0, 1.0, 0] }, // S22 the fall
  { f: 2169, cInf: 6, focus: () => [0.2, 1.6, 0] }, // S23 villager face
  { f: 2275, cInf: 5, focus: () => [0, 1.1, 0] }, // S24 end card sea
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
