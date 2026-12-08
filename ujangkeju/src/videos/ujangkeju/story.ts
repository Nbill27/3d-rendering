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
  // Fix round 1h: PHONE-CARD shot (was a medium shot of the character holding
  // the phone up). The phone fills the frame, its screen shows the house
  // through a camera viewfinder, two hands grip the card's lower edges.
  { id: 29, a: 2320, b: 2389, light: "day", vo: "SEG26", beat: "Phone-card shot: the phone fills the frame, its screen shows the house through a camera viewfinder (mini house + corner brackets + shutter button), two hands grip the card's lower edges",
    chars: "UJANGKEJU hands only", moves: ["near-hold", "aims", "taps", "shutter"] },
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
export type CharRole = "ujangkeju" | "ujangkejuPlain" | "janda" | "tetangga";
export type CharPose = "ngambek" | "phone" | "shout" | "walk" | "proud" | "fish" | "tap" | "peek" | "wise" | "hangup" | "trudge" | "stand" | "smile" | "kneel" | "wedding" | "pockets" | "foto" | "porch" | "point" | "ask" | "wiseUp" | "nod" | "dismiss" | "startle" | "hope" | "cheer" | "sweet" | "scheme" | "pointPhone" | "laugh" | "tilt" | "basket" | "carry" | "show" | "amused" | "phoneHip" | "phoneListen";
export type CharSlot = { role: CharRole; pose: CharPose; x: number; y: number; z: number; scale?: number; mirror?: boolean };

/** character slots per shot: the cast.ts stage() places exactly these. */
export const charSlots = (f: number): CharSlot[] => {
  const s = shotAt(f);
  const u = glide((f - s.a) / (s.b - s.a));
  switch (s.id) {
    case 1: return [{ role: "ujangkejuPlain", pose: "ngambek", x: 0.4, y: 0, z: 0, scale: 1 }];
    case 3: return [{ role: "ujangkejuPlain", pose: "phoneHip", x: 0.4, y: 0, z: 0, scale: 1 }];
    // Fix round 1h: slot x 0.4 to 0.31 (see CAMS[4]): the pointing finger tip
    // was off-frame right in 1g, and the slot shift plus the camera pull-back
    // bring it back with margin while the phone stays in frame left.
    case 4: return [{ role: "ujangkejuPlain", pose: "shout", x: 0.31, y: 0, z: 0, scale: 1 }];
    case 5: return [{ role: "ujangkejuPlain", pose: "carry", x: -2.5 + 3.5 * u, y: 0, z: 0, scale: 1 }];
    case 6: return [{ role: "ujangkeju", pose: "proud", x: 0, y: 0, z: 0, scale: 1 }];
    case 7: return [{ role: "ujangkeju", pose: "fish", x: 0, y: 0, z: 0, scale: 1 }];
    case 9: return [
      // Fix round 1e: slots moved together (Ujangkeju -0.05, tetangga -0.9) so the two-shot reads as one
      // scene: heads (68.0, 34.6) and (35.3, 39.0), gap 32.7 points (was 57.2). The middle foreground tuft
      // (-0.69, z 2.6) that split the two-shot was REMOVED by worker B in 1e, so the gap is clean; the
      // torso edges are (40.9% / 61.1%) and the show phone (66.4, 37.1) is in frame. Camera unchanged:
      // a z tighten would widen the screen gap again, so the gap fix takes priority over the bottom.
      // Fix round 1f: pose "show" to "tap". The show pose draws the phone at face height on the SAME
      // billboard canvas as the face (design (245, 345), head centre design ~329), so the phone covered
      // the lower-left half of his face at the mid (phone (66.4, 37.1) vs head (68.0, 34.6)); no camera
      // or slot move can separate two marks on one flat billboard, so the pose itself had to change.
      // The tap pose holds the phone low at chest height with both hands (design (300, 520), world
      // (-0.05, 1.037, 0), screen (72.1, 46.1) at the mid, 4.6 points BELOW the chin (67.9, 41.5)),
      // so his whole face reads while the tetangga still peeks at the screen from the left. Slots and
      // camera unchanged. Alternative, if QA finds the bowed head wrong for the beat: worker A lowers
      // the phone in the show pose to chest height instead, and this slot goes back to "show".
      { role: "ujangkeju", pose: "tap", x: -0.05, y: 0, z: 0, scale: 1 },
      { role: "tetangga", pose: "peek", x: -0.9, y: 0, z: -0.5, scale: 0.95 },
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
      // Fix round 1e: Ujangkeju slot -1.2 to -1.0 so he reads fully in frame (batch 1d: head and torso cut
      // at the left edge). Mid (old-cast head: centre 1.448, top 1.688): head left edge 7.8%, head top
      // (14.3, 39.7), left hang hand 11.4%, torso left edge 11.7%; janda head right edge 90.0%. The
      // startle pose has no outstretched left arm in the old code (the left arm is a hang arm); the
      // leftmost extent is the tilted head. Camera unchanged: widening it would drop the feet to about
      // 67% and enlarge the empty dirt bottom.
      { role: "ujangkeju", pose: "startle", x: -1.0, y: 0, z: 0, scale: 1 },
      { role: "janda", pose: "basket", x: 1.2, y: 0, z: 0, scale: 0.95 },
    ];
    case 22: return [{ role: "janda", pose: "tilt", x: 1.2, y: 0, z: 0, scale: 1 }];
    case 23: return [
      // First half he kneels, second half they stand holding hands under the arch.
      // Fix round 1f: the kneel reads f1779-1835 only (u < 0.5, switch at f1836 where glide(0.5) = 0.5),
      // so the mid still f1836 shows the wedding half, both standing, and 1e QA rightly saw no knee
      // down at the mid. Best kneel frame is f1807, the midpoint of the kneel half; QA should check
      // the kneel there, not at the mid. The switch at f1836 is a one-frame pose pop (kneel to
      // wedding, no blend); that is the existing discrete-pose system, not a staging bug.
      { role: "ujangkeju", pose: u < 0.5 ? "kneel" : "wedding", x: 0.4, y: 0, z: 0, scale: 1 },
      { role: "janda", pose: "wedding", x: 1.2, y: 0, z: 0, scale: 0.95 },
    ];
    case 24: return [
      // Fix round 1e: janda slot 1.2 to 1.35 so she is no longer half hidden behind the back-fence post at
      // x 0.85 (batch 1d): the post right edge reads at 63.8%, her torso left edge at 73.4%, a 9.6-point
      // clearance; her basket (hang hand) at (72.3, 54.8) clears it too. Worker B also moved the whole
      // fence run to z -1.2 (behind the characters) in 1e, so the post no longer cuts across her at all.
      // Her head right edge is 86.8% (still in frame). Camera tightened z 3.6/3.3 to 3.4/3.1.
      { role: "ujangkeju", pose: "pockets", x: 0.4, y: 0, z: 0, scale: 1 },
      { role: "janda", pose: "amused", x: 1.35, y: 0, z: -0.5, scale: 0.95 },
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
    // Fix round 1h: S29 is a PHONE-CARD shot now (see CAMS[29] and
    // STORYBOARD.md): no character slot, the phone card fills the frame like
    // S08/S27. The character-holding-phone staging failed three attempts
    // (1e, 1f, 1g); the "foto" pose is retired. No case 29 here on purpose:
    // the switch falls through to the default, which returns [].
    // (The retired 1f note: slot scale 1.1, head top (50.0, 27.7), phone
    // centre (50.0, 40.8) just above the chin. That staging is gone.)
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
  // S01 hook: TRUE face close-up (head + shoulders only), same camera as S03
  // (the hook deserves the S03 treatment). Fix round 1g: tightened from
  // z 2.2/2.0, look y 1.6 to z 1.27/1.21, look (0.28, 1.37, 0), fov 42.
  // The head geometry is identical to S03 (same seed, tilt -10, slot x 0.4),
  // so the framing matches S03 exactly: TRUE face span 50.2% at mid f43
  // (49.0% start, 51.4% end; was 28.8%), head centre (49.1, 42.1), head
  // left/right edges 3.9/94.4% (fully in frame with margin), chin (56.9, 67.2),
  // 2.6 points clear of the subtitle band top (69.8%). Head top 17.0% at mid
  // (17.8% start, 16.2% end), well clear of the JAWA BARAT label (spans
  // y 4.7-7.3%, top 90px, 40px font). Crossed arms: shoulders (28.9, 77.7)
  // and (89.2, 71.7), forearms enter from the bottom edge, left hand below
  // the frame (104.6%), right hand dot centred on the bottom edge at mid
  // (99.9%; 98.7% start, 101.1% end). That reads as the crossed-arms beat
  // anchoring the bottom of a head-and-shoulders close-up, same class as
  // S03's half-in-frame phone at the right edge, not an awkward intrusion.
  1: move(0, 87, { pos: [0.28, 1.37, 1.27], look: [0.28, 1.37, 0], fov: 42, roll: 0 }, { pos: [0.28, 1.37, 1.21], look: [0.28, 1.37, 0], fov: 42, roll: 0 }),
  // S02 phone card at (0, 1.0, 0.5): the transfer pending screen fills the frame.
  2: move(87, 156, { pos: [0, 1.1, 3.4], look: [0, 1.0, 0.5], fov: 48, roll: 0 }, { pos: [0, 1.1, 3.2], look: [0, 1.0, 0.5], fov: 48, roll: 0 }),
  // S03 face close-up (head + shoulders only), Ujangkeju on the sofa at (0.4, 0, 0), phone to his ear.
  // Fix round 1e: TRUE close-up. Batch 1d QA measured the face at about 32%, not the round-2 claim of 56.6%
  // (that claim measured head-top-to-neck, not head-top-to-chin). Re-aimed at the OLD-cast head (worker A lift):
  // head centre world (0.275, 1.445), head top 1.684, chin 1.206. Frontal camera (pos x = look x 0.28,
  // look y 1.37), z 1.27/1.21: TRUE face span 50.2% at mid (49.0% start, 51.4% end), head fully in frame
  // (3.8/94.4% mid, 2.7/95.5% end), head centre (49.1, 42.1), chin (57.0, 67.2) clear of the subtitle band.
  // The phone at his right ear is OFF-frame entirely (centre 117.6%, left edge 106.7%): the old phoneEarR
  // sits at the unrotated head edge (world x 0.642) while the head tilts left, so a true 50% face close-up
  // cannot show it. The beat reads from the subtitle and the S02/S04 context.
  3: move(156, 208, { pos: [0.28, 1.37, 1.27], look: [0.28, 1.37, 0], fov: 42, roll: 0 }, { pos: [0.28, 1.37, 1.21], look: [0.28, 1.37, 0], fov: 42, roll: 0 }),
  // S04 MEDIUM-CLOSE (was a full-body medium at z 3.6/3.3, fov 50, look y 0.9;
  // batch 1f QA: still full body, face span 14.9%, NOT the storyboarded face
  // close-up). Fix round 1g: tightened to z 2.2/2.0, fov 44, look (0.5, 1.35, 0).
  // CORRECTION, fix round 1h: the 1g check measured the WRONG point for the
  // finger. Its world point (0.931, 1.329) is the hand dot centre (design
  // (546, 360) after the 8 deg lean), not the finger tip. The true tip is the
  // rotated pointHand plus pointDir * 30u, world (1.057, 1.417), which projects
  // to (102.4, 46.4) at the still f267, off-frame across the whole shot
  // (100.2% start, 104.1% end). Batch 1g QA was right: the finger is cropped.
  // Fix round 1h: slot x 0.4 to 0.31 (see charSlots) and camera pulled back
  // slightly, z 2.2/2.0 to 2.4/2.2, look (0.5, 1.35, 0) and fov 44 unchanged.
  // At the still f267: TRUE face span 25.6% (24.4% start, 26.6% end; band
  // 25-30%, mid_cam 25.4%), head centre (41.7, 44.7), head top (44.8, 32.0),
  // chin (38.5, 57.6), 12.2 points clear of the subtitle band top (69.8%).
  // Pointing finger tip (91.1, 46.6), 8.9 points of right-edge margin, and
  // the hand dot right edge (85.1, 49.1). Phone at the left ear, centre
  // (8.7, 44.2), left edge (3.1, 44.1). Across the whole shot the finger runs
  // 89.5-92.4% (margin 7.6 or more) and the phone left edge 1.3-5.3%, so both
  // stay in frame from f208 to f317. The head sits left of centre (41.7%):
  // phone left, face centre-left, finger right is the composition now. Feet
  // leave the frame (medium-close, expected). Distinct from S03's 50.2% true
  // close-up by 24.8 points; the 1e decision to break the S03/S04 duplicate
  // stands. STORYBOARD.md S04 says medium-close, face about 26%.
  4: move(208, 318, { pos: [0, 1.35, 2.4], look: [0.5, 1.35, 0], fov: 44, roll: 0 }, { pos: [0, 1.35, 2.2], look: [0.5, 1.35, 0], fov: 44, roll: 0 }),
  // S05 riverbank wide, tracking right, Ujangkeju walks x -2.5 -> +1 at z 0.
  // Fix round 3: tightened (z 5.5 to 4.0) against the empty mud bottom (35% in batch 1c);
  // mid: head 25.9%, chest 50.3%, feet 72.6% (was 32.4/50.1/66.6). Pulled-in reeds
  // (worker C, x -1.7/+0.2 at z 2.6) read at the corners at mid: left clump right edge
  // (0.5, 57.8), clear of the character. (The thin middle tuft at -0.69 was removed by
  // worker B in fix round 1e; it split the S09 two-shot.)
  5: move(318, 423, { pos: [-3.5, 1.2, 4.0], look: [-2, 0.9, 0], fov: 52, roll: 0 }, { pos: [0.5, 1.2, 4.0], look: [1.5, 0.9, 0], fov: 52, roll: 0 }),
  // S06 medium shot, pede in the KDM shirt at (0, 0, 0). Fix round 2: tightened (z 4.8/4.4 to 4.2/3.9) against the empty mud bottom; head 25.8%, feet 72.2% at mid.
  // Fix round 3: tightened further (z 4.2/3.9 to 3.55/3.25); mid: head 21.1%, feet 76.1%, bottom band 24%.
  // Fix round 1e: bucket crop BLOCKED (see S07 note); camera unchanged.
  6: move(423, 481, { pos: [-0.5, 1.2, 3.55], look: [0, 0.9, 0], fov: 52, roll: 0 }, { pos: [-0.4, 1.2, 3.25], look: [0, 0.9, 0], fov: 52, roll: 0 }),
  // S07 medium shot, sitting on the bank at (0, 0, 0), float still.
  // Fix round 3: tightened (z 4.6/4.3 to 4.05/3.75) against the empty mud bottom; mid: seated head top 36.1%, feet 73.3%.
  // Fix round 1e: bucket BLOCKED, camera unchanged. The bank bucket (world (0.85, 0.16, 0.7)) reads with its
  // centre at (99.6, 73.6) but its right edge at 111.1% (rim about 112.6%): the round-3 note "stays in"
  // measured only the centre. A camera pan to bring it in is geometrically blocked: the right reed clump
  // (x 0.05-0.35, z 2.6) sits 1.3 m from the camera and swings about 2.5x faster than the bucket (3.2 m),
  // so a +0.3 pan drags the reed to 56.8% across the seated character. Fix needs world.ts: move the bucket
  // to x about 0.40 (right edge then 96.9% at this framing) or move the right reed clump right.
  // Same blocker for S06/S12/S14/S17 (bucket right edge 121.4/125.9% at their framings).
  7: move(481, 579, { pos: [-0.5, 1.2, 4.05], look: [0, 0.9, 0], fov: 52, roll: 0 }, { pos: [-0.4, 1.2, 3.75], look: [0, 0.9, 0], fov: 52, roll: 0 }),
  // S08 phone card: Mahjong Ways screen.
  8: move(579, 672, { pos: [0, 1.1, 3.4], look: [0, 1.0, 0.5], fov: 48, roll: 0 }, { pos: [0, 1.1, 3.2], look: [0, 1.0, 0.5], fov: 48, roll: 0 }),
  // S09 two-shot: Ujangkeju at (-0.05, 0, 0), tetangga peeking at (-0.9, 0, -0.5). Fix round 2: tightened (z 5.0/4.6 to 4.6/4.2) against the empty mud bottom; both heads keep margin at mid.
  // Fix round 3: tightened further (z 4.6/4.2 to 3.7/3.3) and look x -0.4 to -0.5 to centre the pair.
  // Fix round 1e: slots moved together (see charSlots) so the pair reads as one scene; camera unchanged.
  // Mid: Ujangkeju head (68.0, 34.6), feet 74.1%, tetangga head (35.3, 39.0), feet 70.6%; head gap 32.7
  // points (was 57.2); the gap tuft is gone (worker B removed it); show phone (66.4, 37.1) in frame.
  9: move(672, 751, { pos: [-0.8, 1.2, 3.7], look: [-0.5, 0.9, 0], fov: 54, roll: 0 }, { pos: [-0.7, 1.2, 3.3], look: [-0.5, 0.9, 0], fov: 54, roll: 0 }),
  // S10 phone card: bet jumps, tiles glow.
  10: move(751, 855, { pos: [0, 1.1, 3.4], look: [0, 1.0, 0.5], fov: 48, roll: 0 }, { pos: [0, 1.1, 3.2], look: [0, 1.0, 0.5], fov: 48, roll: 0 }),
  // S11 phone card: almost jackpot, call banner slides in.
  11: move(855, 969, { pos: [0, 1.1, 3.4], look: [0, 1.0, 0.5], fov: 48, roll: 0 }, { pos: [0, 1.1, 3.2], look: [0, 1.0, 0.5], fov: 48, roll: 0 }),
  // S12 medium shot, listening at (0, 0, 0). Fix round 2: tightened (z 4.6/4.2 to 4.0/3.7) against the empty mud bottom; head 23.2%, feet 74.4% at mid.
  // Fix round 3: tightened further (z 4.0/3.7 to 3.5/3.2); mid: head 19.1%, feet 77.8%, bottom band 22%. Pulled-in right reed (worker C, x 0.0 at z 2.6) projects to (97.2, 68.0), at the right edge, clear of the character.
  // Fix round 1e: bucket crop BLOCKED (see S07 note); camera unchanged.
  12: move(969, 1062, { pos: [-0.3, 1.2, 3.5], look: [0, 0.9, 0], fov: 50, roll: 0 }, { pos: [-0.2, 1.2, 3.2], look: [0, 0.9, 0], fov: 50, roll: 0 }),
  // S13 face close-up (head + shoulders only), wise face, hand rising.
  13: move(1062, 1125, { pos: [-0.2, 1.6, 2.2], look: [0, 1.6, 0], fov: 42, roll: 0 }, { pos: [-0.2, 1.6, 2.0], look: [0, 1.6, 0], fov: 42, roll: 0 }),
  // S14 medium shot, wise, hand raised. Fix round 2: tightened (z 4.6/4.2 to 4.0/3.7) against the empty mud bottom; head 23.2%, feet 74.4% at mid.
  // Fix round 3: tightened further (z 4.0/3.7 to 3.5/3.2); mid: head 19.1%, feet 77.8%, raised hand (70.0, 22.6) in frame.
  // Fix round 1e: bucket crop BLOCKED (see S07 note); camera unchanged.
  14: move(1125, 1205, { pos: [-0.3, 1.2, 3.5], look: [0, 0.9, 0], fov: 50, roll: 0 }, { pos: [-0.2, 1.2, 3.2], look: [0, 0.9, 0], fov: 50, roll: 0 }),
  // S15 face close-up (head + shoulders only), slow nod.
  15: move(1205, 1265, { pos: [-0.2, 1.6, 2.2], look: [0, 1.6, 0], fov: 42, roll: 0 }, { pos: [-0.2, 1.6, 2.0], look: [0, 1.6, 0], fov: 42, roll: 0 }),
  // S16 medium shot, hangs up.
  16: move(1265, 1330, { pos: [-0.3, 1.2, 4.6], look: [0, 0.9, 0], fov: 50, roll: 0 }, { pos: [-0.2, 1.2, 4.2], look: [0, 0.9, 0], fov: 50, roll: 0 }),
  // S17 medium shot, dismissive wave, back to the rod. Fix round 2: tightened (z 4.6/4.2 to 4.0/3.7) against the empty mud bottom; head 23.2%, feet 74.4% at mid.
  // Fix round 3: tightened further (z 4.0/3.7 to 3.5/3.2); mid: head 19.1%, feet 77.8%.
  // Fix round 1e: bucket crop BLOCKED (see S07 note); camera unchanged.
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
  // S21 wide shot: Ujangkeju at (-1.0, 0, 0), janda at (1.2, 0, 0) by the fence. Fix round 2: tightened (z 6.5/6.2 to 6.2/5.9); heads keep about 15% side margin at mid.
  // Fix round 3: gentle only (z 6.2/5.9 to 5.8/5.5) plus camera raised (pos y 1.2 to 1.4, look y 0.9 to 1.1) to shift the couple down;
  // mid: heads (12.3, 36.8) and (86.4, 37.1), feet 69.2/68.4% (was 64.7/64.1). A wider pull would push the heads past the side margins;
  // the dirt bottom (40% in batch 1c) depends on the bamboo fence (worker C item 9), not the camera.
  // Fix round 1e: Ujangkeju slot -1.2 to -1.0 (see charSlots); mid (old-cast heads, centres 1.448/1.401):
  // Ujangkeju head left edge 7.8%, hand 11.4%, feet 69.1%; janda head right edge 90.0%, feet 68.4%.
  // Fix round 1i (motion QA 1g): STATIC hold, no drift. The 1g move drifted
  // pos x 0.1 m and z 0.3 m and measured +26 px roof drift in the clip, so
  // the camera is now a single static key at the exact mid values of the
  // old move (pos (-0.45, 1.4, 5.65)), so the f1680 mid framing is unchanged.
  21: [{ f: 1634, s: () => ({ pos: [-0.45, 1.4, 5.65], look: [0, 1.1, 0], fov: 54 }) }],
  // S22 face close-up (head + shoulders only) of the janda at (1.2, 0, 0).
  22: move(1726, 1779, { pos: [0.6, 1.6, 2.2], look: [1.2, 1.6, 0], fov: 42, roll: 0 }, { pos: [0.6, 1.6, 2.0], look: [1.2, 1.6, 0], fov: 42, roll: 0 }),
  // S23 medium shot in the yard, couple at (0.4..1.2, 0, 0), wedding arch behind.
  23: move(1779, 1893, { pos: [-0.5, 1.2, 5.0], look: [0.5, 0.9, 0], fov: 52, roll: 0 }, { pos: [-0.4, 1.2, 4.6], look: [0.5, 0.9, 0], fov: 52, roll: 0 }),
  // S24 medium shot, empty pockets, couple at (0.4..1.35, 0, 0). Fix round 2: tightened (z 4.8/4.4 to 4.2/3.9) against the empty dirt bottom; Ujangkeju feet 72.1% at mid.
  // Fix round 3: tightened further (z 4.2/3.9 to 3.6/3.3); mid: Ujangkeju head (44.8, 21.9), feet 75.6%, janda head (75.7, 25.0), feet 70.3%.
  // Fix round 1e: tightened further (z 3.6/3.3 to 3.4/3.1) and janda slot 1.2 to 1.35 (see charSlots); mid:
  // Ujangkeju head (39.1, 32.9), feet 77.0%, janda head (76.7, 35.9), head right edge 86.8%, feet 70.9%;
  // fence post right edge 63.8% vs her torso 73.4%; fence run moved to z -1.2 by worker B.
  24: move(1893, 1978, { pos: [-0.3, 1.2, 3.4], look: [0.5, 0.9, 0], fov: 52, roll: 0 }, { pos: [-0.2, 1.2, 3.1], look: [0.5, 0.9, 0], fov: 52, roll: 0 }),
  // S25 medium shot on the porch steps at (0, 0, 0), janda at (1.1, 0, -0.3); widened (fov 54, look x 0.3) to keep her in frame.
  // Fix round 3: tightened (z 4.6/4.3 to 3.55/3.25); mid: Ujangkeju head (34.6, 22.3), feet 75.3%, janda head (83.2, 24.8), feet 71.1%.
  // Fix round 1e: camera unchanged; DOF only (see DOF list): cInf 18, focus [0, 1.6, 0]. Mid (old-cast heads):
  // Ujangkeju head (39.9, 34.3), feet 75.3%, janda head (78.4, 38.4), head right edge 87.8%, feet 71.1%.
  // CoC at mid: Ujangkeju head 0.17 px and phone 0.68 px (sharp), janda head 2.35 px (soft), house 10.3 px.
  // Fix round 1f: DOF MECHANISM diagnosis. The 1e numbers were computed right but the threshold was wrong:
  // CoC = cInf * |1 - focus/depth|, and the janda sits only ~0.5 m behind the focus plane at ~3.4-3.9 m,
  // so the depth ratio is 0.87 and even cInf 18 gives just 2.35 px of blur radius on her face, a 4.7 px
  // disc on a ~210 px face, invisible at still scale. The lens code (lensblur.ts, Ujangkeju.tsx focus
  // from dofAt) is correct; the cInf number was simply too small for this geometry. cInf 18 to 50:
  // mid focus depth 3.36 m; Ujangkeju head depth 3.39 m, CoC 0.47 px (sharp, under the old 0.5 bar);
  // his phone depth 3.49 m, CoC 1.90 px (sub-visible on a ~70 px phone, the old 1.0 bar moves to 2.5);
  // janda head depth 3.87 m, CoC 6.52 px (a 13 px disc on her ~210 px face, clearly soft); house
  // (depth 7.81 m) CoC 28.5 px, clamped to maxCoC 24 (very soft background, the intended shallow-focus look).
  25: move(1978, 2061, { pos: [-0.4, 1.2, 3.55], look: [0.3, 0.9, 0], fov: 54, roll: 0 }, { pos: [-0.3, 1.2, 3.25], look: [0.3, 0.9, 0], fov: 54, roll: 0 }),
  // S26 medium-close (was a face close-up), sweet talk into the phone. Fix round 2: pulled back and widened
  // (z 2.2/2.0 to 2.6/2.4, fov 42 to 46) so the crossed fingers behind the back (design x about 120,
  // world x about -0.33, y about 0.81) fall inside the frame at the left edge (screen x 22.6%, y 87.5% at mid).
  // Fix round 1e: pulled back further and lowered the camera (pos/look y 1.6 to 1.2, z 2.6/2.4 to 3.2/3.0,
  // fov 46 to 44) so the LEGS read (batch 1d: body cropped, no legs in frame). Mid (old-cast head: top 1.684,
  // chin 1.206): head top (41.7, 30.4), chin (45.9, 49.6), feet (50.0, 97.8%), head-top-to-chest span 31.6%
  // (the old 35-50% band was calibrated to the round-3 head top 1.85 m; the shot is still a medium, not a
  // close-up, and the proj check band is updated to match), crossed fingers (24.0, 67.8%) clear of the
  // subtitle band, phone right edge 98.8% (in frame, thin margin).
  26: move(2061, 2162, { pos: [-0.2, 1.2, 3.2], look: [0, 1.2, 0], fov: 44, roll: 0 }, { pos: [-0.2, 1.2, 3.0], look: [0, 1.2, 0], fov: 44, roll: 0 }),
  // S27 phone card: +Rp 15.000.000 transfer.
  // Fix round 3: tightened (z 3.4/3.2 to 3.0/2.8) against the empty dark bottom; mid: card corners (12.0, 7.3) to (88.0, 7.3), bottom (13.2, 91.4) to (86.8, 91.4), card fills 76% width, 84% height.
  27: move(2162, 2249, { pos: [0, 1.1, 3.0], look: [0, 1.0, 0.5], fov: 48, roll: 0 }, { pos: [0, 1.1, 2.8], look: [0, 1.0, 0.5], fov: 48, roll: 0 }),
  // S28 medium shot, wedding arch again, couple at (0.4..1.2, 0, 0), confetti.
  // Fix round 3: tightened (z 5.0/4.6 to 3.8/3.4); mid: Ujangkeju head (45.2, 23.3), feet 74.4%, janda head (82.1, 24.3), feet 72.7%, joined hands (64.2, 22.4), arch bar (49.4, 13.0) in frame.
  // Fix round 1e: tightened further (z 3.8/3.4 to 3.5/3.1); mid (old-cast heads): Ujangkeju head (52.9, 34.0),
  // feet 76.3%, janda head (77.0, 35.7), head right edge 87.8%, feet 74.2%, joined hands meet at (65.7, 21.8),
  // arch bar (48.2, 10.5) in frame. (The janda leans toward him in the old cheer pose, so her head sits
  // further left than the round-3 numbers; both heads are fully in frame.)
  28: move(2249, 2320, { pos: [-0.5, 1.2, 3.5], look: [0.5, 0.9, 0], fov: 52, roll: 0 }, { pos: [-0.4, 1.2, 3.1], look: [0.5, 0.9, 0], fov: 52, roll: 0 }),
  // S29 PHONE-CARD shot (fix round 1h, approach change; see STORYBOARD.md).
  // The character-holding-phone staging failed three attempts (1e, 1f, 1g):
  // in 1g the phone sat diagonal across the lower face/mouth, covered the
  // mouth and the K of KDM, and read as selfie/front-facing, so the action
  // shown was not the action scripted (critical override). The reference
  // video stages this beat as a full-screen phone with the house inside the
  // viewfinder, not as the character holding a phone. S29 now uses the
  // proven phone-card pattern, camera verbatim from CAMS[8] (pos [0, 1.1, 3.4]
  // to [0, 1.1, 3.2], look [0, 1.0, 0.5], fov 48, near-hold, not a glide).
  // No character slot in S29 (see charSlots): the card is the whole shot.
  // At the mid still f2354 the card centre is (50.0, 50.0), corners top-left
  // (17.6, 13.6), top-right (82.4, 13.6), bottom-left (18.3, 85.6),
  // bottom-right (81.7, 85.6): the card fills 64.8% of the width and 72.0%
  // of the height, identical to S08 at its mid f625. The viewfinder content
  // (mini house, corner brackets, shutter button, grip hands) is worker B's
  // world.ts card geometry; this camera only frames the shared phone card.
  // The old 1f medium-shot framing (z 3.8/3.5, fov 52, slot scale 1.1, phone
  // centre (50.0, 40.8) just above the chin) is retired with the pose.
  29: move(2320, 2389, { pos: [0, 1.1, 3.4], look: [0, 1.0, 0.5], fov: 48, roll: 0 }, { pos: [0, 1.1, 3.2], look: [0, 1.0, 0.5], fov: 48, roll: 0 }),
  // S30 phone card: plain house photo swaps to the AI luxury warung.
  30: move(2389, 2464, { pos: [0, 1.1, 3.4], look: [0, 1.0, 0.5], fov: 48, roll: 0 }, { pos: [0, 1.1, 3.2], look: [0, 1.0, 0.5], fov: 48, roll: 0 }),
  // S31 phone card: chat thread, photo sends with two blue ticks.
  31: move(2464, 2501, { pos: [0, 1.1, 3.4], look: [0, 1.0, 0.5], fov: 48, roll: 0 }, { pos: [0, 1.1, 3.2], look: [0, 1.0, 0.5], fov: 48, roll: 0 }),
  // S32 wide pull-out: house exterior at golden hour, couple on the porch steps. The pull-out (start z 6.0,
  // end z 7.5, look y 1.0 to 0.9) keeps the seated couple (heads about 270 px lower than standing, head centres
  // y about 0.87/0.84) readable at the end framing.
  // Fix round 3: REVERTED to the round-2 framing (start z 4.5, end z 6.5, look x 0). The tighter
  // candidate (4.3/5.9, look x 0.2) pushed worker C's banana palms (trunks at x +/-2.6, z -4.2)
  // off-frame at mid (left trunk -4.8%) and the roof apex to y 3.6%; at this framing both trunks
  // read in frame at mid (3.8/96.2%) and end (10.0/90.0%), apex at y 6.0%, janda head top 88.1%
  // (inside the 90% margin). Mid: house (50.0, 40.0), Ujangkeju head top (50.0, 42.5), janda head
  // top (88.1, 43.8), feet 67.4%; end: house (50.0, 40.9), heads (50.0, 44.3) and (80.8, 45.3).
  // Porch front edge projects at y about 61%, steps at y about 64%. Bottom stays about 33%: the
  // porch, steps, yard posts and banana palms fill it, not the camera.
  // Fix round 1e: pulled back (start z 4.5 to 6.0, end z 6.5 to 7.5) so the janda arm reads: her right
  // hand was at (99.2, 65.5) at mid, half cut by the frame edge (batch 1d). Now her hand reads at start
  // (95.9, 64.9), mid (88.8, 62.6) and end (83.4, 61.0); palms in frame at start (3.9/96.1%), mid
  // (9.0/91.0%) and end (13.3/86.7%); apex in frame (9.1/12.0/15.2%); seated heads in the middle band
  // at mid (51.9/52.3%) and end (51.9/52.2%); feet 64.2% mid (bottom about 36%, the cost of the pull-back).
  // Worker B verified the new banana trees against this framing: trunks 9.0/91.0% at mid, inner frond tips
  // 40.4/59.6% at y about 40%, smoke plume (76.9, 13.1) to (90.6, 9.2) in frame.
  32: move(2501, 2661, { pos: [0, 1.4, 6.0], look: [0, 1.0, 0], fov: 52, roll: 0 }, { pos: [0, 1.9, 7.5], look: [0, 0.9, -1], fov: 56, roll: 0 }),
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
  // roof apex (at z 4.5 it projects to y -1.1). The yard fg post at x -0.5 (z 2.6) read at (18.6, 47.9)
  // in round 3; in fix round 1e the posts are short (0.8 m, worker B), so the x -0.5 post top now reads
  // at (18.8, 70.8%), a fence post in the bottom third. The x -1.2 post is off-frame.
  // The dirt below the steps (about 31%) is filled by the porch, steps, post and palms.
  // Fix round 1e: look y 1.2 to 1.3 to shift the house further down and shrink the dirt band; house centre (50.0, 53.7),
  // roof apex (50.0, 12.0) in frame, porch front edge at y 66.7%, steps at y 73.4% (dirt below the steps about 27%),
  // palms still in frame at the edges (1.4/98.6%). z stays 5.5: the palms and apex set the limit, not the dirt.
  35: [{ f: 2818, s: () => ({ pos: [0, 1.5, 5.5], look: [0, 1.3, 0], fov: 52 }) }],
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
  { f: 1978, cInf: 50, focus: () => [0, 1.6, 0] }, // S25 Ujangkeju (fix round 1f: the 1e cInf 18 left the janda sharp because the CoC was only 2.35 px; see the S25 camera note for the mechanism)
  { f: 2061, cInf: 6, focus: () => [0, 1.6, 0] }, // S26 Ujangkeju face
  { f: 2162, cInf: 5, focus: () => [0, 1.0, 0.5] }, // S27 phone card
  { f: 2249, cInf: 5, focus: () => [0.8, 1.1, 0] }, // S28 the couple
  { f: 2320, cInf: 5, focus: () => [0, 1.0, 0.5] }, // S29 phone card (fix round 1h: was the Ujangkeju face focus, now the card like S08/S27)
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
