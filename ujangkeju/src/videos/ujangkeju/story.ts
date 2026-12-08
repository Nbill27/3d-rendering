// UJANGKEJU DAN BAJU KDM (INFOIN AJA, 97.00 s LOCKED from wowo's Kira VO,
// 2910 f @ 30 fps, 1080x1920). Channel INFOIN AJA. FULL RICKS style
// (wowo 2026-12-07 07:32). Engine: Remotion + three.js (world.ts / cast.ts
// / people.ts), copied from the 350 Tahun Ricks build.
// Script (script.md, LOCKED adaptation, 31 VO lines, 245 words). VO wowo
// (audio/vo_raw.wav, 96.79 s, Kira) Whisper-verified 2026-12-08
// (audio/whisper_vo.json, 27 segments, 253 Whisper words aligned to 245
// script words by lock_frames.py). VO order: line 15 "Nanti telepon lagi
// ya, Bapak lagi sibuk." comes BEFORE line 14 "Lalu dia menutup
// telepon."; closing line says "selanjutnya", "pasif income" as spoken.
//
// FRAME TABLE 2026-12-08 LOCKED (35 shots, 2910 frames, 97.00 s;
// storyboard STORYBOARD.md):
// boundaries 0/87/156/208/318/423/481/579/672/751/855/969/1062/1125/1205/1265/1330/1379/1480/1563/1634/1726/1779/1893/1978/2061/2162/2249/2320/2389/2464/2501/2661/2722/2818/2910.
// Every shot has a mostly STATIC camera with a slow Ken Burns drift (Ricks
// standard: not a slideshow, not constant gliding). Framing changes ONLY
// via hard cut at shot boundaries.
// Mid-shot still frames: S01 f43, S02 f121, S03 f182, S04 f263, S05 f370, S06 f452, S07 f530, S08 f625, S09 f711, S10 f803, S11 f912, S12 f1015, S13 f1093, S14 f1165, S15 f1235, S16 f1297, S17 f1354, S18 f1429, S19 f1521, S20 f1598, S21 f1680, S22 f1752, S23 f1836, S24 f1935, S25 f2019, S26 f2111, S27 f2205, S28 f2284, S29 f2354, S30 f2426, S31 f2482, S32 f2581, S33 f2691, S34 f2770, S35 f2864.
// Label "JAWA BARAT" first 4s only (f0-119), then gone. The closing CTA fades in at f2895
// (after the last word ends f2894), over the S35 end card; Ujangkeju.tsx owns that overlay.
// Acting (adjudication 2026-12-08 20:40, wowo): Ricks LOOK, OLD movement rules:
// dynamic pose min 2 of 4 per shot, min 3 purposeful movements per shot,
// lean + weight shift + contrapposto + head tilt, hand acting exactly on
// the stressed word, expression change per beat, never the same upright
// default stance twice in a row.
//
export const FPS = 30;
export const TOTAL = 2910;
export const SEED = 20261208;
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
  { id: "SEG01", a: 0.00, b: 5.04, text: "Ujangkeju lagi ngambek sama istrinya yang kerja di Hong Kong karena belum ditransfer buat beli baju KDM." },
  { id: "SEG02", a: 5.36, b: 6.74, text: "Dia langsung menelepon istrinya." },
  { id: "SEG03", a: 7.14, b: 10.34, text: "Pokoknya transfer sekarang, besok bajunya mau aku pakai mancing." },
  { id: "SEG04", a: 10.84, b: 15.82, text: "Besoknya, Ujangkeju berangkat mancing dengan penuh percaya diri memakai baju KDM." },
  { id: "SEG05", a: 16.22, b: 19.12, text: "Tapi sudah berjam-jam, umpannya nggak dimakan ikan satu pun." },
  { id: "SEG06", a: 19.46, b: 22.18, text: "Karena bosan, Ujangkeju akhirnya main judol." },
  { id: "SEG07", a: 22.64, b: 24.80, text: "Orang di sebelahnya yang ngintip layar langsung nyeletuk." },
  { id: "SEG08", a: 25.28, b: 28.18, text: "Ah, bednya naikin dong, bentar lagi naganya keluar itu!" },
  { id: "SEG09", a: 28.82, b: 32.10, text: "Pas lagi hampir jackpot, tiba-tiba anaknya yang mondok menelepon." },
  { id: "SEG10", a: 32.50, b: 35.16, text: "Pak, jemput aku dong, aku nggak betah di pondok." },
  { id: "SEG11", a: 35.64, b: 37.32, text: "Ujangkeju langsung memasang suara bijak." },
  { id: "SEG12", a: 37.66, b: 39.98, text: "Sabar, Nak, hidup itu memang penuh cobaan." },
  { id: "SEG13", a: 40.36, b: 41.92, text: "Kamu harus kuat menghadapi semuanya." },
  { id: "SEG15", a: 42.38, b: 44.08, text: "Nanti telepon lagi ya, Bapak lagi sibuk." },
  { id: "SEG14", a: 44.56, b: 45.68, text: "Lalu dia menutup telepon." },
  { id: "SEG16", a: 46.24, b: 49.22, text: "Sore harinya, Ujangkeju pulang dengan tangan kosong." },
  { id: "SEG17", a: 49.48, b: 51.90, text: "Mancing nggak dapat ikan, judol juga kalah." },
  { id: "SEG18", a: 52.28, b: 54.48, text: "Tapi nasib baik ternyata masih berpihak kepadanya." },
  { id: "SEG19", a: 54.48, b: 59.26, text: "Di dekat rumah, dia melihat seorang janda desa yang cantiknya setara goyounjung." },
  { id: "SEG20", a: 59.36, b: 62.76, text: "Tanpa pikir panjang, Ujangkeju langsung mendekatinya dan menikahinya." },
  { id: "SEG21", a: 63.44, b: 65.68, text: "Masalahnya, Ujangkeju nggak punya modal." },
  { id: "SEG22", a: 66.20, b: 68.42, text: "Akhirnya dia menelepon istrinya di Hong Kong dan bilang," },
  { id: "SEG23", a: 69.00, b: 71.80, text: "Mah, kirimin uang dong, Bapak mau buka warung kopi." },
  { id: "SEG24", a: 72.32, b: 74.84, text: "Begitu uang ditransfer, bukannya buka warung kopi," },
  { id: "SEG25", a: 75.12, b: 77.16, text: "Ujangkeju malah menikahi janda tersebut." },
  { id: "SEG26", a: 77.54, b: 82.00, text: "Supaya nggak ketahuan, rumahnya difoto, diedit pakai AI jadi warung kopi mewah," },
  { id: "SEG27", a: 82.28, b: 83.38, text: "lalu dikirim ke istrinya." },
  { id: "SEG28", a: 83.38, b: 88.70, text: "Dan begitulah, kisah sukses Ujangkeju menjalani slow living di pedesaan Jawa Barat" },
  { id: "SEG29", a: 88.70, b: 90.64, text: "dengan pasif income dari Hong Kong." },
  { id: "SEG30", a: 90.84, b: 93.62, text: "Ujangkeju sekarang punya warung kopi, tapi cuma di foto." },
  { id: "SEG31", a: 94.22, b: 96.46, text: "Share dan follow untuk kisah bahagia selanjutnya." },
];

export type Phase = "dawn" | "day" | "dusk" | "grey";
export type ShotDef = {
  id: number; a: number; b: number; light: Phase; vo: string; beat: string;
  chars: string; moves: string[]; text?: string;
};
// The `vo` field is advisory only: the SEG id whose words mostly fall in that shot.
export const SHOTS: ShotDef[] = [
  // ---- S01 hook, ngambek close-up (f0-86, 2.90 s) ----
  { id: 1, a: 0, b: 87, light: "day", vo: "SEG01", beat: "Face close-up (head + shoulders only), Ujangkeju ngambek, label JAWA BARAT first 4s (hook: the face)",
    chars: "UJANGKEJU", moves: ["near-hold", "brow twitch", "head shake"], text: "JAWA BARAT" },
  // ---- S02 transfer pending phone card (f87-155, 2.30 s) ----
  { id: 2, a: 87, b: 156, light: "day", vo: "SEG01", beat: "Phone screen close-up: Transfer Rp 2.500.000 Menunggu + KDM shirt Rp 185.000 listing, thumb taps, nothing changes",
    chars: "UJANGKEJU hand", moves: ["near-hold", "thumb taps"], text: "Rp 2.500.000" },
  // ---- S03 calls his wife (f156-207, 1.73 s) ----
  { id: 3, a: 156, b: 208, light: "day", vo: "SEG02", beat: "Medium shot, Ujangkeju on the sofa, phone to his ear, still ngambek",
    chars: "UJANGKEJU", moves: ["near-hold", "phone rises to ear"] },
  // ---- S04 "Transfer sekarang!" (f208-317, 3.67 s) ----
  { id: 4, a: 208, b: 318, light: "day", vo: "SEG03", beat: "Face close-up, Ujangkeju shouts into the phone, finger pointing up, near-hold push-in",
    chars: "UJANGKEJU", moves: ["near-hold", "shout", "finger jab"] },
  // ---- S05 walks to the river (f318-422, 3.50 s) ----
  { id: 5, a: 318, b: 423, light: "day", vo: "SEG04", beat: "Wide shot, Ujangkeju carries the rod over his shoulder and the bucket in his hand, walking the riverbank path toward the fishing spot, tracking right",
    chars: "UJANGKEJU", moves: ["tracking right", "walks", "reeds sway"] },
  // ---- S06 pede in the KDM shirt (f423-480, 1.93 s) ----
  { id: 6, a: 423, b: 481, light: "day", vo: "SEG04", beat: "Medium shot, chest out, thumbs hooked in the shirt, big smile, KDM centred in frame",
    chars: "UJANGKEJU", moves: ["near-hold", "chest out", "smile"], text: "KDM" },
  // ---- S07 no bite (f481-578, 3.27 s) ----
  { id: 7, a: 481, b: 579, light: "day", vo: "SEG05", beat: "Medium shot, Ujangkeju sits on the bank, rod in the water, float still, smile gone, stares at the float",
    chars: "UJANGKEJU", moves: ["near-hold", "stares at float", "sighs"] },
  // ---- S08 judol Mahjong screen (f579-671, 3.10 s) ----
  { id: 8, a: 579, b: 672, light: "day", vo: "SEG06", beat: "Phone screen close-up: Mahjong Ways, green-gold tiles, saldo Rp 4.800.000, bet Rp 50.000, thumb taps SPIN",
    chars: "UJANGKEJU hand", moves: ["near-hold", "tiles spin"], text: "Rp 4.800.000" },
  // ---- S09 neighbour peeks (f672-750, 2.63 s) ----
  { id: 9, a: 672, b: 751, light: "day", vo: "SEG07", beat: "Two-shot, Ujangkeju holds the phone out showing the screen, the TETANGGA leans in from the left, peeking at it, one eyebrow raised",
    chars: "UJANGKEJU, TETANGGA", moves: ["near-hold", "leans in", "peeks"] },
  // ---- S10 "Naganya keluar!" (f751-854, 3.47 s) ----
  { id: 10, a: 751, b: 855, light: "day", vo: "SEG08", beat: "Phone close-up, bet jumps Rp 50.000 to Rp 500.000, tiles glow, tetangga finger points, Ujangkeju grins",
    chars: "UJANGKEJU, TETANGGA hand", moves: ["near-hold", "bet jumps", "tiles glow"], text: "Rp 500.000" },
  // ---- S11 almost jackpot, call comes in (f855-968, 3.80 s) ----
  { id: 11, a: 855, b: 969, light: "day", vo: "SEG09", beat: "Phone screen: Mahjong tiles almost line up, then the incoming-call banner slides in (Anak Pondok), grin freezes",
    chars: "UJANGKEJU hand", moves: ["near-hold", "call banner slides in"], text: "Anak (Pondok)" },
  // ---- S12 "Jemput aku dong" (f969-1061, 3.10 s) ----
  { id: 12, a: 969, b: 1062, light: "day", vo: "SEG10", beat: "Medium shot, Ujangkeju holds the phone to his ear, listening, eyes wide, rod forgotten",
    chars: "UJANGKEJU", moves: ["near-hold", "listens", "eyes widen"] },
  // ---- S13 puts on the wise voice (f1062-1124, 2.10 s) ----
  { id: 13, a: 1062, b: 1125, light: "day", vo: "SEG11", beat: "Face close-up, Ujangkeju straightens up, brows level, small calm smile, right hand rising palm-out",
    chars: "UJANGKEJU", moves: ["near-hold", "hand rises", "wise face"] },
  // ---- S14 "Sabar, Nak" (f1125-1204, 2.67 s) ----
  { id: 14, a: 1125, b: 1205, light: "day", vo: "SEG12", beat: "Medium shot, Ujangkeju stands tall, hand rising palm-out on 'Sabar', calm smile, river and reeds behind",
    chars: "UJANGKEJU", moves: ["near-hold", "hand steady", "speaks slowly"] },
  // ---- S15 "Kamu harus kuat" (f1205-1264, 2.00 s) ----
  { id: 15, a: 1205, b: 1265, light: "day", vo: "SEG13", beat: "Face close-up, Ujangkeju nods slowly, wise smile, eyes half closed, hand still raised from S14",
    chars: "UJANGKEJU", moves: ["near-hold", "slow nod"] },
  // ---- S16 "Bapak lagi sibuk" (f1265-1329, 2.17 s) ----
  { id: 16, a: 1265, b: 1330, light: "day", vo: "SEG15", beat: "Medium shot, Ujangkeju waves the phone dismissively, turns back to the rod, game screen dark (VO order: this line comes BEFORE the hang-up)",
    chars: "UJANGKEJU", moves: ["near-hold", "dismissive wave", "turns away"] },
  // ---- S17 hangs up (f1330-1378, 1.63 s) ----
  { id: 17, a: 1330, b: 1379, light: "day", vo: "SEG14", beat: "Medium shot, Ujangkeju lowers the phone, the wise face drops instantly back to bored (VO order: the hang-up comes AFTER the dismissive line)",
    chars: "UJANGKEJU", moves: ["near-hold", "phone lowers", "face drops"] },
  // ---- S18 walks home empty-handed (f1379-1479, 3.37 s) ----
  { id: 18, a: 1379, b: 1480, light: "dusk", vo: "SEG16", beat: "Wide shot, Ujangkeju trudges the village road at dusk, rod over shoulder, empty bucket, shoulders down, tracking left",
    chars: "UJANGKEJU", moves: ["tracking left", "trudges", "long shadow"] },
  // ---- S19 empty bucket, saldo 0 (f1480-1562, 2.77 s) ----
  { id: 19, a: 1480, b: 1563, light: "dusk", vo: "SEG17", beat: "Close-up of the tipped-over empty bucket, then the phone: Saldo Judol Rp 0, Anda kalah. Coba lagi?",
    chars: "UJANGKEJU hand", moves: ["near-hold", "phone shows Rp 0"], text: "Rp 0" },
  // ---- S20 luck turns (f1563-1633, 2.37 s) ----
  { id: 20, a: 1563, b: 1634, light: "dusk", vo: "SEG18", beat: "Medium shot, Ujangkeju walks on, head lifts, small hopeful smile, dusk light warms his face",
    chars: "UJANGKEJU", moves: ["near-hold", "head lifts", "smile grows"] },
  // ---- S21 sees the widow, wide (f1634-1725, 3.07 s) ----
  { id: 21, a: 1634, b: 1726, light: "dusk", vo: "SEG19", beat: "Wide shot, the JANDA stands by the bamboo fence near the house, long hair, pink kebaya, basket in hand. Ujangkeju freezes mid-step at the left edge, startled, hand to his chest",
    chars: "UJANGKEJU, JANDA", moves: ["near-hold", "he stops", "stares"] },
  // ---- S22 widow close-up (f1726-1778, 1.77 s) ----
  { id: 22, a: 1726, b: 1779, light: "dusk", vo: "SEG19", beat: "Face close-up of the JANDA: calm smile, long hair framing her face, soft dusk light, fence blurred behind",
    chars: "JANDA", moves: ["near-hold", "head tilt", "smile"] },
  // ---- S23 approaches and marries her (f1779-1892, 3.80 s) ----
  { id: 23, a: 1779, b: 1893, light: "dusk", vo: "SEG20", beat: "Medium shot in the yard, Ujangkeju kneels before the janda, then both stand, joined hands raised together under the wedding arch, leaning toward each other",
    chars: "UJANGKEJU, JANDA", moves: ["near-hold", "kneels", "stands", "hands join"] },
  // ---- S24 no capital (f1893-1977, 2.83 s) ----
  { id: 24, a: 1893, b: 1978, light: "day", vo: "SEG21", beat: "Medium shot, Ujangkeju turns his pockets inside out, both empty, shrugging, the janda watches, amused",
    chars: "UJANGKEJU, JANDA", moves: ["near-hold", "pockets out", "shrug"] },
  // ---- S25 calls his wife in Hong Kong (f1978-2060, 2.77 s) ----
  { id: 25, a: 1978, b: 2061, light: "day", vo: "SEG22", beat: "Medium shot, Ujangkeju on the porch steps, phone to his ear, scheming smile, the janda behind him out of focus",
    chars: "UJANGKEJU, JANDA", moves: ["near-hold", "dials", "scheming grin"] },
  // ---- S26 "Buka warung kopi" (f2061-2161, 3.37 s) ----
  { id: 26, a: 2061, b: 2162, light: "day", vo: "SEG23", beat: "Face close-up, Ujangkeju speaks sweetly into the phone, eyebrows up, innocent smile, finger crossed behind his back",
    chars: "UJANGKEJU", moves: ["near-hold", "sweet talk", "finger crossed"] },
  // ---- S27 transfer arrives (f2162-2248, 2.90 s) ----
  { id: 27, a: 2162, b: 2249, light: "day", vo: "SEG24", beat: "Phone screen close-up: +Rp 15.000.000 dari Istri (Hong Kong), catatan: buka warung kopi. Thumb taps Terima",
    chars: "UJANGKEJU hand", moves: ["near-hold", "notification slides in"], text: "+Rp 15.000.000" },
  // ---- S28 marries the widow instead (f2249-2319, 2.37 s) ----
  { id: 28, a: 2249, b: 2320, light: "day", vo: "SEG25", beat: "Medium shot, the wedding arch again, Ujangkeju and the janda with joined hands raised high, both grinning and leaning in, confetti dots falling",
    chars: "UJANGKEJU, JANDA", moves: ["near-hold", "hands raised", "confetti"] },
  // ---- S29 photographs the house (f2320-2388, 2.30 s) ----
  { id: 29, a: 2320, b: 2389, light: "day", vo: "SEG26", beat: "Medium shot, Ujangkeju holds the phone up, photographing the plain house front",
    chars: "UJANGKEJU", moves: ["near-hold", "aims", "taps", "shutter"] },
  // ---- S30 AI luxury warung (f2389-2463, 2.50 s) ----
  { id: 30, a: 2389, b: 2464, light: "day", vo: "SEG26", beat: "Phone screen close-up: the plain house photo sparkles and swaps into a glossy modern coffee shop, WARUNG KOPI in gold letters",
    chars: "UJANGKEJU hand", moves: ["near-hold", "sparkle", "photo swaps"], text: "WARUNG KOPI" },
  // ---- S31 sends it to his wife (f2464-2500, 1.23 s) ----
  { id: 31, a: 2464, b: 2501, light: "day", vo: "SEG27", beat: "Phone screen close-up: chat thread, Mama Hong Kong asks about the warung, the AI warung photo sends with two blue ticks",
    chars: "none", moves: ["near-hold", "photo sends", "ticks appear"], text: "Terkirim" },
  // ---- S32 slow living wide (f2501-2660, 5.33 s) ----
  { id: 32, a: 2501, b: 2661, light: "dusk", vo: "SEG28", beat: "Wide shot, the house exterior at golden hour, Ujangkeju sits on the porch steps with the janda beside him, both relaxed, slow pull-out",
    chars: "UJANGKEJU, JANDA", moves: ["slow pull-out", "porch sit", "chimney smoke"] },
  // ---- S33 passive income (f2661-2721, 2.03 s) ----
  { id: 33, a: 2661, b: 2722, light: "dusk", vo: "SEG29", beat: "Phone screen close-up: +Rp 2.500.000 dari Istri (Hong Kong). Ujangkeju's hand gives a thumbs up at the frame edge",
    chars: "UJANGKEJU hand", moves: ["near-hold", "notification slides in", "thumb up"], text: "+Rp 2.500.000" },
  // ---- S34 punchline, only in a photo (f2722-2817, 3.20 s) ----
  { id: 34, a: 2722, b: 2818, light: "dusk", vo: "SEG30", beat: "Medium shot, Ujangkeju points at the phone (the AI warung photo), then at the plain house behind him, grinning. The janda laughs",
    chars: "UJANGKEJU, JANDA", moves: ["near-hold", "points at phone", "points at house", "grin"] },
  // ---- S35 end card, CTA (f2818-2909, 3.07 s) ----
  { id: 35, a: 2818, b: 2910, light: "dusk", vo: "SEG31", beat: "End card: Share dan follow untuk kisah bahagia lainnya + INFOIN AJA mark, CTA fades in only after the last word ends (f2895), over the house exterior at dusk, static hold, loop back to shot 1's house",
    chars: "none", moves: ["static hold", "CTA fades in"] },
];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

// ---------------- characters: position, pose, motion phases ----------------
// Characters are Ricks-oversized billboards (cast.ts BODY geometry, 600 x 1000
// units at SU 0.00216, so scale 1 is a 2.16 m tall billboard; the drawing
// fills ~85 percent of the canvas height, about 1.85 m on screen). People
// paths lerp with the same glide(u) as the cameras, so a tracking camera and
// its character ease in and out together and hold a fixed relative framing.
export type CharRole = "ujangkeju" | "janda" | "tetangga";
export type CharPose = "ngambek" | "phone" | "shout" | "walk" | "proud" | "fish" | "tap" | "peek" | "wise" | "hangup" | "trudge" | "stand" | "smile" | "kneel" | "wedding" | "pockets" | "foto" | "porch" | "point" | "ask" | "wiseUp" | "nod" | "dismiss" | "startle" | "hope" | "cheer" | "sweet" | "scheme" | "pointPhone" | "laugh" | "tilt" | "basket" | "carry" | "show" | "amused" | "phoneHip" | "phoneListen";
export type CharSlot = { role: CharRole; pose: CharPose; x: number; y: number; z: number; scale?: number; mirror?: boolean };

/** character slots per shot: the cast.ts stage() places exactly these. */
export const charSlots = (f: number): CharSlot[] => {
  const s = shotAt(f);
  const u = glide((f - s.a) / (s.b - s.a));
  switch (s.id) {
    case 1: return [{ role: "ujangkeju", pose: "ngambek", x: 0.4, y: 0, z: 0, scale: 1 }];
    case 3: return [{ role: "ujangkeju", pose: "phoneHip", x: 0.4, y: 0, z: 0, scale: 1 }];
    case 4: return [{ role: "ujangkeju", pose: "shout", x: 0.4, y: 0, z: 0, scale: 1 }];
    case 5: return [{ role: "ujangkeju", pose: "carry", x: -2.5 + 3.5 * u, y: 0, z: 0, scale: 1 }];
    case 6: return [{ role: "ujangkeju", pose: "proud", x: 0, y: 0, z: 0, scale: 1 }];
    case 7: return [{ role: "ujangkeju", pose: "fish", x: 0, y: 0, z: 0, scale: 1 }];
    case 9: return [
      { role: "ujangkeju", pose: "show", x: 0, y: 0, z: 0, scale: 1 },
      { role: "tetangga", pose: "peek", x: -1.2, y: 0, z: -0.5, scale: 0.95 },
    ];
    case 12: return [{ role: "ujangkeju", pose: "phoneListen", x: 0, y: 0, z: 0, scale: 1 }];
    case 13: return [{ role: "ujangkeju", pose: "wise", x: 0, y: 0, z: 0, scale: 1 }];
    case 14: return [{ role: "ujangkeju", pose: "wiseUp", x: 0, y: 0, z: 0, scale: 1 }];
    case 15: return [{ role: "ujangkeju", pose: "nod", x: 0, y: 0, z: 0, scale: 1 }];
    case 16: return [{ role: "ujangkeju", pose: "dismiss", x: 0, y: 0, z: 0, scale: 1 }];
    case 17: return [{ role: "ujangkeju", pose: "hangup", x: 0, y: 0, z: 0, scale: 1 }];
    case 18: return [{ role: "ujangkeju", pose: "trudge", x: 2.5 - 3.5 * u, y: 0, z: 0, scale: 1 }];
    case 20: return [{ role: "ujangkeju", pose: "hope", x: -1 + 1.5 * u, y: 0, z: 0, scale: 1 }];
    case 21: return [
      { role: "ujangkeju", pose: "startle", x: -1.2, y: 0, z: 0, scale: 1 },
      { role: "janda", pose: "basket", x: 1.2, y: 0, z: 0, scale: 0.95 },
    ];
    case 22: return [{ role: "janda", pose: "tilt", x: 1.2, y: 0, z: 0, scale: 1 }];
    case 23: return [
      // First half he kneels, second half they stand holding hands under the arch.
      { role: "ujangkeju", pose: u < 0.5 ? "kneel" : "wedding", x: 0.4, y: 0, z: 0, scale: 1 },
      { role: "janda", pose: "wedding", x: 1.2, y: 0, z: 0, scale: 0.95 },
    ];
    case 24: return [
      { role: "ujangkeju", pose: "pockets", x: 0.4, y: 0, z: 0, scale: 1 },
      { role: "janda", pose: "amused", x: 1.2, y: 0, z: -0.5, scale: 0.95 },
    ];
    case 25: return [
      { role: "ujangkeju", pose: "scheme", x: 0, y: 0, z: 0, scale: 1 },
      { role: "janda", pose: "stand", x: 1.1, y: 0, z: -0.3, scale: 0.9 },
    ];
    case 26: return [{ role: "ujangkeju", pose: "sweet", x: 0, y: 0, z: 0, scale: 1 }];
    case 28: return [
      { role: "ujangkeju", pose: "cheer", x: 0.4, y: 0, z: 0, scale: 1 },
      { role: "janda", pose: "cheer", x: 1.2, y: 0, z: 0, scale: 0.95 },
    ];
    case 29: return [{ role: "ujangkeju", pose: "foto", x: 0, y: 0, z: 0, scale: 1 }];
    case 32: return [
      { role: "ujangkeju", pose: "porch", x: 0, y: 0, z: 0, scale: 1 },
      { role: "janda", pose: "porch", x: 1.2, y: 0, z: 0, scale: 0.95 },
    ];
    case 34: return [
      { role: "ujangkeju", pose: "pointPhone", x: 0, y: 0, z: 0, scale: 1 },
      { role: "janda", pose: "laugh", x: 1.2, y: 0, z: -0.5, scale: 0.95 },
    ];
    default: return [];
  }
};

/** 0..1 walk cycle phase: one full cycle = 30 frames = 2 steps. S05 he walks
 *  to the river, S18 he trudges home, S20 he walks on with hope. */
export const walkPhase = (f: number): number => {
  const s = shotAt(f);
  if (s.id === 5 || s.id === 18 || s.id === 20) return ((f - s.a) / 30) % 1;
  return 0;
};

/** 0..1 wise-hand phase (S13): the hand rises f1068-1098, holds to the cut. */
export const wisePhase = (f: number): number => {
  const s = shotAt(f);
  if (s.id !== 13) return 0;
  return smooth((f - 1068) / 30);
};

/** 0..1 bet-jump phase (S10): the bet jumps Rp 50.000 to Rp 500.000 f764-794, on the words bednya (f764-776) naikin (f776-790); fully jumped by the mid still f803. */
export const betPhase = (f: number): number => {
  const s = shotAt(f);
  if (s.id !== 10) return 0;
  return smooth((f - 764) / 30);
};

/** 0..1 call-banner phase (S11): the incoming-call banner slides in f887-917, as the jackpot is almost hit; nearly in by the mid still f912. */
export const callPhase = (f: number): number => {
  const s = shotAt(f);
  if (s.id !== 11) return 0;
  return smooth((f - 887) / 30);
};

/** 0..1 transfer phase (S27): the +Rp 15.000.000 notification slides in f2180-2210, on the word ditransfer; nearly in by the mid still f2205. */
export const transferPhase = (f: number): number => {
  const s = shotAt(f);
  if (s.id !== 27) return 0;
  return smooth((f - 2180) / 30);
};

/** 0..1 photo-swap phase (S30): the plain house photo sparkles and swaps to the AI luxury warung f2395-2425, on the words diedit (f2395-2409) AI (f2419-2429); fully swapped by the mid still f2426. */
export const photoPhase = (f: number): number => {
  const s = shotAt(f);
  if (s.id !== 30) return 0;
  return smooth((f - 2395) / 30);
};

/** Idle breathing: a slow scale pulse (about one breath per 3 s, plus or
 *  minus 0.8 percent), so a standing character is never a frozen cutout.
 *  The scale lives on the Place (not the pool key), so breathing never
 *  re-renders the canvas. */
export const breathe = (f: number, seed: number) => 1 + 0.008 * Math.sin((f / 30) * (Math.PI * 2 / 3) + seed);

// ---------------- camera ----------------
// Grammar (Ricks standard, wowo: "not a slideshow" but mostly static): every
// shot has ONE near-hold camera with a slow Ken Burns drift (tiny push-in or
// a slow tracking move on the walking shots). Each shot is a start Cam -> end
// Cam pair, interpolated with glide(u), u = (f - a) / (b - a), so the framing
// at the mid-shot still is the halfway framing. Framing changes ONLY via hard
// cut at shot boundaries. S35 is a static hold (the end card).
// Projection to verify with proj_ujangkeju.py before any camera change:
// face ~55-65% of frame height at mid-shot in face close-ups (head +
// shoulders only), ~40-45% in medium shots.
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

// Environment anchors (world.ts): house interior at (0,0,0), fishing bank at
// (0,0,0), road at (0,0,0), house exterior at (0,0,0), phone card at (0,1.0,0.5).
// Every environment is its own group at the origin, gated visible per shot in
// world.ts update(); the cameras below are framed per environment, not per world position.
const CAMS: Record<number, Key[]> = {
  // S01 hook: face close-up (head + shoulders only), Ujangkeju at (0.4, 0, 0), head centre ~1.65 m.
  1: move(0, 87, { pos: [-0.2, 1.6, 2.2], look: [0.4, 1.6, 0], fov: 42, roll: 0 }, { pos: [-0.2, 1.6, 2.0], look: [0.4, 1.6, 0], fov: 42, roll: 0 }),
  // S02 phone card at (0, 1.0, 0.5): the transfer pending screen fills the frame.
  2: move(87, 156, { pos: [0, 1.1, 3.4], look: [0, 1.0, 0.5], fov: 48, roll: 0 }, { pos: [0, 1.1, 3.2], look: [0, 1.0, 0.5], fov: 48, roll: 0 }),
  // S03 face close-up (head + shoulders only) like S01/S04, Ujangkeju on the sofa at (0.4, 0, 0), phone to his ear.
  // Fix round 2: was a medium shot (fov 50, z 4.6) that rendered a tiny full body; face span 56.6% now.
  3: move(156, 208, { pos: [-0.2, 1.6, 2.2], look: [0.4, 1.6, 0], fov: 42, roll: 0 }, { pos: [-0.2, 1.6, 2.0], look: [0.4, 1.6, 0], fov: 42, roll: 0 }),
  // S04 face close-up (head + shoulders only), shouting into the phone, finger up.
  4: move(208, 318, { pos: [-0.2, 1.6, 2.2], look: [0.4, 1.6, 0], fov: 42, roll: 0 }, { pos: [-0.2, 1.6, 2.0], look: [0.4, 1.6, 0], fov: 42, roll: 0 }),
  // S05 riverbank wide, tracking right, Ujangkeju walks x -2.5 -> +1 at z 0.
  // Fix round 3: tightened (z 5.5 to 4.0) against the empty mud bottom (35% in batch 1c);
  // mid: head 25.9%, chest 50.3%, feet 72.6% (was 32.4/50.1/66.6). Pulled-in reeds
  // (worker C, x -1.7/+0.2 at z 2.6, thin tuft at -0.69) read at the corners at mid:
  // left clump right edge (0.5, 57.8), middle tuft (85.7-95.8, 55.5), clear of the character.
  5: move(318, 423, { pos: [-3.5, 1.2, 4.0], look: [-2, 0.9, 0], fov: 52, roll: 0 }, { pos: [0.5, 1.2, 4.0], look: [1.5, 0.9, 0], fov: 52, roll: 0 }),
  // S06 medium shot, pede in the KDM shirt at (0, 0, 0). Fix round 2: tightened (z 4.8/4.4 to 4.2/3.9) against the empty mud bottom; head 25.8%, feet 72.2% at mid.
  // Fix round 3: tightened further (z 4.2/3.9 to 3.55/3.25); mid: head 21.1%, feet 76.1%, bottom band 24%.
  6: move(423, 481, { pos: [-0.5, 1.2, 3.55], look: [0, 0.9, 0], fov: 52, roll: 0 }, { pos: [-0.4, 1.2, 3.25], look: [0, 0.9, 0], fov: 52, roll: 0 }),
  // S07 medium shot, sitting on the bank at (0, 0, 0), float still.
  // Fix round 3: tightened (z 4.6/4.3 to 4.05/3.75) against the empty mud bottom; mid: seated head top 36.1%, feet 73.3%.
  // Gentle on purpose: tighter would push the bank bucket (world (0.85, 0.16, 0.7)) off the right edge; at this framing it stays in at (99.6, 73.6).
  7: move(481, 579, { pos: [-0.5, 1.2, 4.05], look: [0, 0.9, 0], fov: 52, roll: 0 }, { pos: [-0.4, 1.2, 3.75], look: [0, 0.9, 0], fov: 52, roll: 0 }),
  // S08 phone card: Mahjong Ways screen.
  8: move(579, 672, { pos: [0, 1.1, 3.4], look: [0, 1.0, 0.5], fov: 48, roll: 0 }, { pos: [0, 1.1, 3.2], look: [0, 1.0, 0.5], fov: 48, roll: 0 }),
  // S09 two-shot: Ujangkeju at (0, 0, 0), tetangga peeking at (-1.2, 0, -0.5). Fix round 2: tightened (z 5.0/4.6 to 4.6/4.2) against the empty mud bottom; both heads keep margin at mid.
  // Fix round 3: tightened further (z 4.6/4.2 to 3.7/3.3) and look x -0.4 to -0.5 to centre the pair; mid: Ujangkeju head (75.0, 23.2), feet 74.1%, tetangga head (17.1, 25.1), feet 70.8%.
  9: move(672, 751, { pos: [-0.8, 1.2, 3.7], look: [-0.5, 0.9, 0], fov: 54, roll: 0 }, { pos: [-0.7, 1.2, 3.3], look: [-0.5, 0.9, 0], fov: 54, roll: 0 }),
  // S10 phone card: bet jumps, tiles glow.
  10: move(751, 855, { pos: [0, 1.1, 3.4], look: [0, 1.0, 0.5], fov: 48, roll: 0 }, { pos: [0, 1.1, 3.2], look: [0, 1.0, 0.5], fov: 48, roll: 0 }),
  // S11 phone card: almost jackpot, call banner slides in.
  11: move(855, 969, { pos: [0, 1.1, 3.4], look: [0, 1.0, 0.5], fov: 48, roll: 0 }, { pos: [0, 1.1, 3.2], look: [0, 1.0, 0.5], fov: 48, roll: 0 }),
  // S12 medium shot, listening at (0, 0, 0). Fix round 2: tightened (z 4.6/4.2 to 4.0/3.7) against the empty mud bottom; head 23.2%, feet 74.4% at mid.
  // Fix round 3: tightened further (z 4.0/3.7 to 3.5/3.2); mid: head 19.1%, feet 77.8%, bottom band 22%. Pulled-in right reed (worker C, x 0.0 at z 2.6) projects to (97.2, 68.0), at the right edge, clear of the character.
  12: move(969, 1062, { pos: [-0.3, 1.2, 3.5], look: [0, 0.9, 0], fov: 50, roll: 0 }, { pos: [-0.2, 1.2, 3.2], look: [0, 0.9, 0], fov: 50, roll: 0 }),
  // S13 face close-up (head + shoulders only), wise face, hand rising.
  13: move(1062, 1125, { pos: [-0.2, 1.6, 2.2], look: [0, 1.6, 0], fov: 42, roll: 0 }, { pos: [-0.2, 1.6, 2.0], look: [0, 1.6, 0], fov: 42, roll: 0 }),
  // S14 medium shot, wise, hand raised. Fix round 2: tightened (z 4.6/4.2 to 4.0/3.7) against the empty mud bottom; head 23.2%, feet 74.4% at mid.
  // Fix round 3: tightened further (z 4.0/3.7 to 3.5/3.2); mid: head 19.1%, feet 77.8%, raised hand (70.0, 22.6) in frame.
  14: move(1125, 1205, { pos: [-0.3, 1.2, 3.5], look: [0, 0.9, 0], fov: 50, roll: 0 }, { pos: [-0.2, 1.2, 3.2], look: [0, 0.9, 0], fov: 50, roll: 0 }),
  // S15 face close-up (head + shoulders only), slow nod.
  15: move(1205, 1265, { pos: [-0.2, 1.6, 2.2], look: [0, 1.6, 0], fov: 42, roll: 0 }, { pos: [-0.2, 1.6, 2.0], look: [0, 1.6, 0], fov: 42, roll: 0 }),
  // S16 medium shot, hangs up.
  16: move(1265, 1330, { pos: [-0.3, 1.2, 4.6], look: [0, 0.9, 0], fov: 50, roll: 0 }, { pos: [-0.2, 1.2, 4.2], look: [0, 0.9, 0], fov: 50, roll: 0 }),
  // S17 medium shot, dismissive wave, back to the rod. Fix round 2: tightened (z 4.6/4.2 to 4.0/3.7) against the empty mud bottom; head 23.2%, feet 74.4% at mid.
  // Fix round 3: tightened further (z 4.0/3.7 to 3.5/3.2); mid: head 19.1%, feet 77.8%.
  17: move(1330, 1379, { pos: [-0.3, 1.2, 3.5], look: [0, 0.9, 0], fov: 50, roll: 0 }, { pos: [-0.2, 1.2, 3.2], look: [0, 0.9, 0], fov: 50, roll: 0 }),
  // S18 road wide, tracking left, Ujangkeju trudges x 2.5 -> -1 at z 0.
  // Fix round 3: tightened (z 5.5 to 3.8) against the empty dirt bottom (30% in batch 1c);
  // mid: head 24.7%, chest 50.3%, feet 73.8% (was 32.4/50.1/66.6). Pulled-in road bushes
  // (worker C, x -1.7/0.0 at z 2.6) project off-frame at mid, clear of the character.
  18: move(1379, 1480, { pos: [3.5, 1.2, 3.8], look: [2, 0.9, 0], fov: 52, roll: 0 }, { pos: [-0.5, 1.2, 3.8], look: [-1.5, 0.9, 0], fov: 52, roll: 0 }),
  // S19 close-up: tipped-over empty bucket, then the phone (saldo Rp 0).
  19: move(1480, 1563, { pos: [0, 1.0, 3.0], look: [0, 0.6, 0], fov: 50, roll: 0 }, { pos: [0, 1.0, 2.7], look: [0, 0.6, 0], fov: 50, roll: 0 }),
  // S20 medium shot, hopeful walk at (0, 0, 0).
  20: move(1563, 1634, { pos: [-0.3, 1.2, 4.6], look: [0, 0.9, 0], fov: 50, roll: 0 }, { pos: [-0.2, 1.2, 4.2], look: [0, 0.9, 0], fov: 50, roll: 0 }),
  // S21 wide shot: Ujangkeju at (-1.2, 0, 0), janda at (1.2, 0, 0) by the fence. Fix round 2: tightened (z 6.5/6.2 to 6.2/5.9); heads keep about 15% side margin at mid.
  // Fix round 3: gentle only (z 6.2/5.9 to 5.8/5.5) plus camera raised (pos y 1.2 to 1.4, look y 0.9 to 1.1) to shift the couple down;
  // mid: heads (12.3, 36.8) and (86.4, 37.1), feet 69.2/68.4% (was 64.7/64.1). A wider pull would push the heads past the side margins;
  // the dirt bottom (40% in batch 1c) depends on the bamboo fence (worker C item 9), not the camera.
  21: move(1634, 1726, { pos: [-0.5, 1.4, 5.8], look: [0, 1.1, 0], fov: 54, roll: 0 }, { pos: [-0.4, 1.4, 5.5], look: [0, 1.1, 0], fov: 54, roll: 0 }),
  // S22 face close-up (head + shoulders only) of the janda at (1.2, 0, 0).
  22: move(1726, 1779, { pos: [0.6, 1.6, 2.2], look: [1.2, 1.6, 0], fov: 42, roll: 0 }, { pos: [0.6, 1.6, 2.0], look: [1.2, 1.6, 0], fov: 42, roll: 0 }),
  // S23 medium shot in the yard, couple at (0.4..1.2, 0, 0), wedding arch behind.
  23: move(1779, 1893, { pos: [-0.5, 1.2, 5.0], look: [0.5, 0.9, 0], fov: 52, roll: 0 }, { pos: [-0.4, 1.2, 4.6], look: [0.5, 0.9, 0], fov: 52, roll: 0 }),
  // S24 medium shot, empty pockets, couple at (0.4..1.2, 0, 0). Fix round 2: tightened (z 4.8/4.4 to 4.2/3.9) against the empty dirt bottom; Ujangkeju feet 72.1% at mid.
  // Fix round 3: tightened further (z 4.2/3.9 to 3.6/3.3); mid: Ujangkeju head (44.8, 21.9), feet 75.6%, janda head (75.7, 25.0), feet 70.3%.
  24: move(1893, 1978, { pos: [-0.3, 1.2, 3.6], look: [0.5, 0.9, 0], fov: 52, roll: 0 }, { pos: [-0.2, 1.2, 3.3], look: [0.5, 0.9, 0], fov: 52, roll: 0 }),
  // S25 medium shot on the porch steps at (0, 0, 0), janda at (1.1, 0, -0.3); widened (fov 54, look x 0.3) to keep her in frame.
  // Fix round 3: tightened (z 4.6/4.3 to 3.55/3.25); mid: Ujangkeju head (34.6, 22.3), feet 75.3%, janda head (83.2, 24.8), feet 71.1%.
  25: move(1978, 2061, { pos: [-0.4, 1.2, 3.55], look: [0.3, 0.9, 0], fov: 54, roll: 0 }, { pos: [-0.3, 1.2, 3.25], look: [0.3, 0.9, 0], fov: 54, roll: 0 }),
  // S26 medium-close (was a face close-up), sweet talk into the phone. Fix round 2: pulled back and widened
  // (z 2.2/2.0 to 2.6/2.4, fov 42 to 46) so the crossed fingers behind the back (design x about 120,
  // world x about -0.33, y about 0.81) fall inside the frame at the left edge (screen x 22.6%, y 87.5% at mid).
  26: move(2061, 2162, { pos: [-0.2, 1.6, 2.6], look: [0, 1.6, 0], fov: 46, roll: 0 }, { pos: [-0.2, 1.6, 2.4], look: [0, 1.6, 0], fov: 46, roll: 0 }),
  // S27 phone card: +Rp 15.000.000 transfer.
  // Fix round 3: tightened (z 3.4/3.2 to 3.0/2.8) against the empty dark bottom; mid: card corners (12.0, 7.3) to (88.0, 7.3), bottom (13.2, 91.4) to (86.8, 91.4), card fills 76% width, 84% height.
  27: move(2162, 2249, { pos: [0, 1.1, 3.0], look: [0, 1.0, 0.5], fov: 48, roll: 0 }, { pos: [0, 1.1, 2.8], look: [0, 1.0, 0.5], fov: 48, roll: 0 }),
  // S28 medium shot, wedding arch again, couple at (0.4..1.2, 0, 0), confetti.
  // Fix round 3: tightened (z 5.0/4.6 to 3.8/3.4); mid: Ujangkeju head (45.2, 23.3), feet 74.4%, janda head (82.1, 24.3), feet 72.7%, joined hands (64.2, 22.4), arch bar (49.4, 13.0) in frame.
  28: move(2249, 2320, { pos: [-0.5, 1.2, 3.8], look: [0.5, 0.9, 0], fov: 52, roll: 0 }, { pos: [-0.4, 1.2, 3.4], look: [0.5, 0.9, 0], fov: 52, roll: 0 }),
  // S29 medium shot, photographing the house front at (0, 0, 0).
  29: move(2320, 2389, { pos: [-0.5, 1.2, 4.8], look: [0, 0.9, 0], fov: 52, roll: 0 }, { pos: [-0.4, 1.2, 4.4], look: [0, 0.9, 0], fov: 52, roll: 0 }),
  // S30 phone card: plain house photo swaps to the AI luxury warung.
  30: move(2389, 2464, { pos: [0, 1.1, 3.4], look: [0, 1.0, 0.5], fov: 48, roll: 0 }, { pos: [0, 1.1, 3.2], look: [0, 1.0, 0.5], fov: 48, roll: 0 }),
  // S31 phone card: chat thread, photo sends with two blue ticks.
  31: move(2464, 2501, { pos: [0, 1.1, 3.4], look: [0, 1.0, 0.5], fov: 48, roll: 0 }, { pos: [0, 1.1, 3.2], look: [0, 1.0, 0.5], fov: 48, roll: 0 }),
  // S32 wide pull-out: house exterior at golden hour, couple on the porch steps. End closer (pos z 7.0 to 6.5, look y 1.1 to 0.9)
  // so the seated couple (heads 220 px lower than standing, head centres y about 1.23/1.17) stays readable at the end framing.
  // Fix round 3: REVERTED to the round-2 framing (start z 4.5, end z 6.5, look x 0). The tighter
  // candidate (4.3/5.9, look x 0.2) pushed worker C's banana palms (trunks at x +/-2.6, z -4.2)
  // off-frame at mid (left trunk -4.8%) and the roof apex to y 3.6%; at this framing both trunks
  // read in frame at mid (3.8/96.2%) and end (10.0/90.0%), apex at y 6.0%, janda head top 88.1%
  // (inside the 90% margin). Mid: house (50.0, 40.0), Ujangkeju head top (50.0, 42.5), janda head
  // top (88.1, 43.8), feet 67.4%; end: house (50.0, 40.9), heads (50.0, 44.3) and (80.8, 45.3).
  // Porch front edge projects at y about 61%, steps at y about 64%. Bottom stays about 33%: the
  // porch, steps, yard posts and banana palms fill it, not the camera.
  32: move(2501, 2661, { pos: [0, 1.4, 4.5], look: [0, 1.0, 0], fov: 52, roll: 0 }, { pos: [0, 1.9, 6.5], look: [0, 0.9, -1], fov: 56, roll: 0 }),
  // S33 phone card: +Rp 2.500.000 passive income notification.
  // Fix round 3: tightened (z 3.4/3.2 to 3.0/2.8) against the empty dark bottom; mid: card corners (12.0, 7.3) to (88.0, 7.3), bottom (13.2, 91.4) to (86.8, 91.4).
  // Coordination for worker C (item 13, "Lihat detail" pill): under this camera a card point at world y 0.43 projects to screen y 76.4%
  // (inside the subtitle band), world y 0.67 to 65.3% (clear above it); put the pill centre at world y 0.67 or higher.
  33: move(2661, 2722, { pos: [0, 1.1, 3.0], look: [0, 1.0, 0.5], fov: 48, roll: 0 }, { pos: [0, 1.1, 2.8], look: [0, 1.0, 0.5], fov: 48, roll: 0 }),
  // S34 medium shot, punchline: points at the phone, then at the plain house.
  34: move(2722, 2818, { pos: [-0.3, 1.2, 4.8], look: [0.3, 0.9, 0], fov: 52, roll: 0 }, { pos: [-0.2, 1.2, 4.4], look: [0.3, 0.9, 0], fov: 52, roll: 0 }),
  // S35 end card: static hold over the house exterior at dusk.
  // Fix round 3: tightened (z 6.0 to 5.5) and look y 1.0 to 1.2 to shift the house down; house centre (50.0, 44.4), roof apex (50.0, 9.9)
  // in frame, porch front edge at y 65.4%, steps at y 68.8% (was 60.1/66.1). At z 5.0 the banana palms (worker C, trunks at x +/-2.6,
  // z -4.2) projected just off-frame (-1.1/101.1%); at z 5.5 they read in frame at the edges (1.5/98.5%). Tighter would crop the
  // roof apex (at z 4.5 it projects to y -1.1). The yard fg post at x -0.5 (z 2.6) reads at (18.6, 47.9), the x -1.2 post is off-frame.
  // The dirt below the steps (about 31%) is filled by the porch, steps, post and palms.
  35: [{ f: 2818, s: () => ({ pos: [0, 1.5, 5.5], look: [0, 1.2, 0], fov: 52 }) }],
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
 *  Focus tracks the shot subject; phone-card shots focus the phone at (0, 1.0, 0.5),
 *  face shots focus the character head, wide shots focus the couple or the house. */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 5, focus: () => [0.4, 1.6, 0] }, // S01 Ujangkeju face
  { f: 87, cInf: 5, focus: () => [0, 1.0, 0.5] }, // S02 phone card
  { f: 156, cInf: 6, focus: () => [0.4, 1.6, 0] }, // S03 Ujangkeju face (fix round 2: close-up band, focus moved 1.1 to 1.6 with the camera)
  { f: 208, cInf: 6, focus: () => [0.4, 1.6, 0] }, // S04 Ujangkeju face
  { f: 318, cInf: 5, focus: (f) => { const u = glide((f - 318) / 105); return [-2.5 + 3.5 * u, 1.0, 0]; } }, // S05 Ujangkeju walking
  { f: 423, cInf: 5, focus: () => [0, 1.1, 0] }, // S06 Ujangkeju
  { f: 481, cInf: 5, focus: () => [0, 0.8, 0] }, // S07 Ujangkeju sitting
  { f: 579, cInf: 5, focus: () => [0, 1.0, 0.5] }, // S08 phone card
  { f: 672, cInf: 5, focus: () => [-0.4, 1.0, 0] }, // S09 the two men
  { f: 751, cInf: 5, focus: () => [0, 1.0, 0.5] }, // S10 phone card
  { f: 855, cInf: 5, focus: () => [0, 1.0, 0.5] }, // S11 phone card
  { f: 969, cInf: 5, focus: () => [0, 1.1, 0] }, // S12 Ujangkeju
  { f: 1062, cInf: 6, focus: () => [0, 1.6, 0] }, // S13 Ujangkeju face
  { f: 1125, cInf: 5, focus: () => [0, 1.1, 0] }, // S14 Ujangkeju
  { f: 1205, cInf: 6, focus: () => [0, 1.6, 0] }, // S15 Ujangkeju face
  { f: 1265, cInf: 5, focus: () => [0, 1.1, 0] }, // S16 Ujangkeju
  { f: 1330, cInf: 5, focus: () => [0, 1.1, 0] }, // S17 Ujangkeju
  { f: 1379, cInf: 5, focus: (f) => { const u = glide((f - 1379) / 101); return [2.5 - 3.5 * u, 1.0, 0]; } }, // S18 Ujangkeju trudging
  { f: 1480, cInf: 5, focus: () => [0, 0.6, 0] }, // S19 bucket + phone
  { f: 1563, cInf: 5, focus: () => [0, 1.1, 0] }, // S20 Ujangkeju
  { f: 1634, cInf: 5, focus: () => [0.5, 1.1, 0] }, // S21 the couple
  { f: 1726, cInf: 6, focus: () => [1.2, 1.6, 0] }, // S22 janda face
  { f: 1779, cInf: 5, focus: () => [0.8, 1.1, 0] }, // S23 the couple
  { f: 1893, cInf: 5, focus: () => [0.4, 1.1, 0] }, // S24 Ujangkeju
  { f: 1978, cInf: 5, focus: () => [0, 1.1, 0] }, // S25 Ujangkeju
  { f: 2061, cInf: 6, focus: () => [0, 1.6, 0] }, // S26 Ujangkeju face
  { f: 2162, cInf: 5, focus: () => [0, 1.0, 0.5] }, // S27 phone card
  { f: 2249, cInf: 5, focus: () => [0.8, 1.1, 0] }, // S28 the couple
  { f: 2320, cInf: 5, focus: () => [0, 1.1, 0] }, // S29 Ujangkeju
  { f: 2389, cInf: 5, focus: () => [0, 1.0, 0.5] }, // S30 phone card
  { f: 2464, cInf: 5, focus: () => [0, 1.0, 0.5] }, // S31 phone card
  { f: 2501, cInf: 5, focus: () => [0, 1.1, 0] }, // S32 the house + couple
  { f: 2661, cInf: 5, focus: () => [0, 1.0, 0.5] }, // S33 phone card
  { f: 2722, cInf: 5, focus: () => [0, 1.1, 0] }, // S34 Ujangkeju
  { f: 2818, cInf: 5, focus: () => [0, 1.1, 0] }, // S35 the end card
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
