// SINGHASARI: RUNTUH SEBELUM MONGOL TIBA? (106.10 s, 3183 f @ 30 fps, 1080x1920).
// Historical storytelling x cinematic documentary x suspense, channel INFOIN AJA.
// Same engine as the 4K/Konda videos (world.ts / cast.ts / toon.ts), new world + cast.
//
// VO v2 (Google TTS, dibuat parent 2026-12-03 atas permintaan wowo): 106.10 s,
// 40 segmen, 233 kata, diukur dengan faster-whisper (audio/cues.md,
// remotion/whisper_mix.json). Frame table ini DIKUNCI dari timings v2.
// v1 (105.81 s, 42 segmen) punya 2 cacat: judul dibacakan di awal, tahun 1294;
// keduanya SUDAH HILANG di v2 (kalimat pembuka di 0.00, tahun 1293 di 85.68-88.78).
// Keputusan wowo 2026-12-03: pakai durasi yang ada, komposisi final ~106 detik.
//
// ATURAN WOWO (2026-12-03, WAJIB): setiap shot harus menggambarkan PERSIS kata VO
// di detik itu. Contoh: "utusan datang" = utusan terlihat datang; "wajah dilukai" =
// close-up luka; "1292" = teks "1292 M" muncul di momen itu; "kapal tiba di pesisir" =
// kapal terlihat tiba. Tidak ada shot yang visualnya tidak nyambung dengan kata yang
// sedang diucapkan. Setiap shot di bawah mencantumkan segmen VO yang digambarkannya.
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
// the palace (candi + gapura + obor) stands north, x -14..14, z 10..26, facing south.
// The cavalry plain runs south, x -50..50, z -30..0. The ancient-Java map table stands
// east, x 40..52, z -8..16, island running north-south (portrait frame). The coast,
// Daha, Hutan Tarik and Majapahit sites are built in later batches (shots 29-34 cameras
// are wide placeholders until then; shots 12-28 cameras are final).
export const FPS = 30;
export const TOTAL = 3183;
export const SEED = 20261203;
export const D0 = 0; // ground plane y
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
/** reference camera ease: symmetric smootherstep (attack = release) */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };

// ---------------- VO segments (MEASURED from VO v2 audio, faster-whisper) ----------------
// Times are the v2 audio. Text is the CORRECT script wording (Whisper mishearings fixed:
// Monggol = Mongol, Singhosari = Singhasari, Kerta Negara = Kertanegara,
// Kubilayakhan = Kubilai Khan, kekuasan = kekuasaan, acaman = ancaman,
// Selanghan = Serangan, senjara = sejarah, JN News = jenius, "berat tahun" = pada tahun).
// v2 (2026-12-03): opening sentence at 0.00, year 1293 at 85.68-88.78; v1 defects gone.
export type VoSeg = { id: string; a: number; b: number; text: string };
export const VO: VoSeg[] = [
  { id: "VO00", a: 0.00, b: 2.90, text: "Mongol datang ke Jawa untuk menghukum Kerajaan Singhasari." },
  { id: "VO01", a: 3.46, b: 4.76, text: "Tapi saat pasukan itu tiba," },
  { id: "VO02", a: 5.30, b: 6.22, text: "rajanya sudah tewas." },
  { id: "VO03", a: 6.56, b: 7.88, text: "Dan yang membunuhnya," },
  { id: "VO04", a: 8.60, b: 9.70, text: "bukan bangsa Mongol." },
  { id: "VO05", a: 11.08, b: 12.20, text: "Pada akhir abad ke-13," },
  { id: "VO06", a: 12.72, b: 14.84, text: "Raja Kertanegara memimpin Kerajaan Singhasari." },
  { id: "VO07", a: 15.44, b: 18.70, text: "Saat utusan Kubilai Khan datang menuntut pengakuan kekuasaan Mongol," },
  { id: "VO08", a: 19.12, b: 21.12, text: "Kertanegara justru memberikan penghinaan berat." },
  { id: "VO09", a: 21.78, b: 23.42, text: "Bahkan, menurut catatan sejarah Yuan," },
  { id: "VO10", a: 24.00, b: 25.22, text: "wajah sang utusan dilukai." },
  { id: "VO11", a: 26.10, b: 28.24, text: "Kubilai Khan pun mengirim pasukan menuju Jawa." },
  { id: "VO12", a: 29.20, b: 30.62, text: "Namun, sebelum pasukan Mongol tiba," },
  { id: "VO13", a: 31.20, b: 33.42, text: "ancaman lain justru datang dari dalam Jawa." },
  { id: "VO14", a: 34.18, b: 35.00, text: "Jayakatwang," },
  { id: "VO15", a: 35.46, b: 36.94, text: "penguasa Daha atau Kediri," },
  { id: "VO16", a: 37.30, b: 40.76, text: "melancarkan serangan terhadap Singhasari pada tahun 1292." },
  { id: "VO17", a: 41.62, b: 43.60, text: "Serangan itu berhasil mengalahkan Kertanegara" },
  { id: "VO18", a: 43.60, b: 45.70, text: "dan mengakhiri kekuasaan Singhasari." },
  { id: "VO19", a: 46.30, b: 48.50, text: "Ketika pasukan Mongol akhirnya tiba di Jawa," },
  { id: "VO20", a: 49.08, b: 50.20, text: "situasinya sudah berubah total." },
  { id: "VO21", a: 50.86, b: 51.98, text: "Kertanegara telah tewas." },
  { id: "VO22", a: 52.54, b: 53.78, text: "Singhasari sudah runtuh." },
  { id: "VO23", a: 54.40, b: 57.22, text: "Dan Jayakatwang kini menguasai kekuasaan di wilayah tersebut." },
  { id: "VO24", a: 58.06, b: 61.10, text: "Bayangkan, pasukan yang dikirim untuk menghukum seorang raja." },
  { id: "VO25", a: 61.66, b: 63.38, text: "Datang setelah raja itu sudah tidak ada." },
  { id: "VO26", a: 64.02, b: 65.46, text: "Tapi cerita belum selesai." },
  { id: "VO27", a: 66.30, b: 69.22, text: "Raden Wijaya, menantu Kertanegara, berhasil bertahan" },
  { id: "VO28", a: 69.22, b: 72.38, text: "dan kemudian bekerja sama dengan pasukan Mongol untuk mengalahkan Jayakatwang." },
  { id: "VO29", a: 73.14, b: 74.66, text: "Setelah Jayakatwang kalah," },
  { id: "VO30", a: 75.18, b: 77.56, text: "Raden Wijaya justru berbalik menyerang pasukan Mongol." },
  { id: "VO31", a: 78.34, b: 81.06, text: "Serangan balasan itu membuat pasukan Mongol meninggalkan Jawa." },
  { id: "VO32", a: 82.02, b: 83.06, text: "Dari peristiwa itu," },
  { id: "VO33", a: 83.44, b: 85.68, text: "Raden Wijaya kemudian mendirikan Kerajaan Majapahit" },
  { id: "VO34", a: 85.68, b: 88.78, text: "dan menjadi raja pertamanya pada tahun 1293." },
  { id: "VO35", a: 89.50, b: 93.78, text: "Jadi, runtuhnya Singhasari bukan akhir kisah kerajaan di Jawa." },
  { id: "VO36", a: 94.54, b: 96.06, text: "Justru dari kekacauan itulah," },
  { id: "VO37", a: 96.36, b: 99.86, text: "lahir kerajaan yang kelak menjadi salah satu kekuatan besar dalam sejarah Nusantara." },
  { id: "VO38", a: 100.54, b: 103.80, text: "Menurut kamu, Raden Wijaya ini jenius dalam strategi atau" },
  { id: "VO39", a: 103.80, b: 105.82, text: "sekadar memanfaatkan kesempatan." },
];

// ---------------- movement lanes ----------------
// shot 2: Mongol cavalry rides +x across the night plain, z -12, gallop 0.25 m/f
// (v2 frame lock: origin 90 -> 116, so the riders sit at the same world x at the
// new mid still f132 as at the approved v1 still f105)
export const riderX = (f: number) => -28 + 0.25 * (f - 116);
/** cavalry formation: staggered z so the four riders do not overlap from the SE camera */
export const RIDER_Z = [-12, -13.8, -11.5, -13.2];
// shot 7: envoy Mengchi walks from the gate (0, 0, 8) to (1.5, 0, 9.5) over f463-563
// (stops on the yard ground before the stairs, never on the steps)
export const mengchiX = (f: number) => 1.5 * smooth((f - 463) / 100);
export const mengchiZ = (f: number) => 8 + 1.5 * smooth((f - 463) / 100);

// shot 13: Jayakatwang's army marches +x on the plain south of the gate (z -6),
// from x -10 to x -1 over f946-1036 (0.1 m/f = 3 m/s, a fast advance, 0.75 m stride
// at the 2-steps/s march cycle). FIX batch 2 round 2: the first lane started at
// x -12, so at the still the column sat too far west; shifted +2 m east so the
// column centres in the frame with the gate behind it to the north-east.
export const jayaMarchX = (f: number) => -10 + 0.1 * (f - 946);
// shot 19: Mongol soldiers wade ashore at z -5, from shallow water (x -54.5, in
// the sea) onto the sand (x -28) over f1463-1544 (0.1 m/f = 3 m/s, a brisk wade).
// FIX batch 3: the lane used to start at x -40, so at the still (f1515) the men
// stood on dry sand at x -35.5 and never waded. Now they start at x -54.5, so at
// the still (f1508) they are at x -50, at the waterline, wading through the shallows.
export const landX = (f: number) => -54.5 + 0.1 * (f - 1463);
// shot 24: Wijaya + the Mongols charge +x on the dirt road (z -6), from x -14 to
// x -2 over f2001-2121 (0.1 m/f = 3 m/s, a charge). Same lane + speed as the
// shot-13 march, so the proven close tracking camera works unchanged.
export const wijayaChargeX = (f: number) => -14 + 0.1 * (f - 2001);
// shot 26: Wijaya turns on the Mongols and charges +x on the same lane (z -6),
// from x -8 to x -1.25 over f2204-2294 (0.075 m/f). At the still (f2249) he is
// at x -4.6, closing on the two Mongols standing at x -2.5 and x -1.9 (FIX
// fix-batch-4: moved west off the palace walkway, x -1/0 before).
// turnMidX: the midpoint between Wijaya and the first Mongol - the camera tracks
// the CONFRONTATION (both sides), not Wijaya alone, or the Mongols fall off the
// frame's right edge (checker round 1: sx 1.33/1.89 with the camera on Wijaya).
export const turnX = (f: number) => -8 + 0.075 * (f - 2204);
// FIX fix-batch-4 (parent score 6): the first Mongol moved west off the walkway
// (x -1 -> -2.5), so the midpoint follows him: (turnX - 2.5) / 2.
export const turnMidX = (f: number) => (turnX(f) - 2.5) / 2;
// shot 27: the Mongols retreat WEST along the landing lane (z -5), from the sand
// (x -28) back toward the ships (x -36) over f2304-2384 (0.1 m/f, a march, not a
// run: they leave in order). At the still (f2344) they are at x -32, the ships
// 30 m behind them to the west. The lane is the shot-19 lane run backwards.
export const retreatX = (f: number) => -28 - 0.1 * (f - 2304);
// Ship A (nearest junk, shots 18-19): SINGLE source of truth for its position.
// world.ts places the junk here; cast.ts stands the deck crew on it (deckCrew18
// computes the crew from this + fixed local offsets along the keel). Move the
// ship by editing this one constant, never the crew coordinates. The old bug:
// fixed world crew x -54.5/-57 while the ship had moved to x -73, so the crew
// floated over open water in shot 18.
export const SHIP_A = { x: -73, z: -5, yaw: -0.15 } as const;
export type Phase = "dusk" | "night";
export type ShotDef = {
  id: number; a: number; b: number; light: Phase; vo: string; beat: string;
  chars: string; moves: string[]; text?: string;
};
export const SHOTS: ShotDef[] = [
  // ---- SCENE 1 hook (VO v2: 0.00-11.08 s, f0-332) ----
  { id: 1, a: 0, b: 104, light: "night", vo: "VO00", beat: "Ancient Java map; VO: Mongol datang ke Jawa untuk menghukum Singhasari",
    chars: "none (map only)", moves: ["camera high glide over the map", "Yuan arrow grows (Mongol datang ke Jawa)", "torch glow at the map edges", "sea shimmer", "clouds drift"] },
  { id: 2, a: 104, b: 159, light: "night", vo: "VO01", beat: "Mongol cavalry silhouettes ride +x; VO: saat pasukan itu tiba",
    chars: "CHAR_MONGOL x4 on horseback (silhouette)", moves: ["camera tracking glide with the riders", "horses trot (legs alternate)", "dust puffs", "moon behind the riders", "grass sways"] },
  { id: 3, a: 159, b: 215, light: "dusk", vo: "VO02-VO03", beat: "Palace under attack by Javanese (Kediri) soldiers; VO: rajanya sudah tewas / yang membunuhnya (bukan Mongol, so attackers are Javanese, NOT Mongol)",
    chars: "CHAR_PRAJURIT_JAWA x5 (guards + Kediri attackers)", moves: ["camera medium push-in on the fight", "swords clash", "torches flicker", "banners wave", "dust"] },
  { id: 4, a: 215, b: 332, light: "dusk", vo: "VO03-VO04", beat: "Big text: SINGHASARI SUDAH RUNTUH? over the palace at dusk; VO: Dan yang membunuhnya, bukan bangsa Mongol",
    chars: "none", moves: ["camera slow crane up", "torch flames flicker", "smoke wisps rise", "clouds drift"],
    text: "SINGHASARI SUDAH RUNTUH?" },
  // ---- SCENE 2 awal konflik (VO v2: 11.08-29.12 s, f332-874) ----
  { id: 5, a: 332, b: 387, light: "dusk", vo: "VO05", beat: "Palace wide at dusk, era establishing; VO: Pada akhir abad ke-13",
    chars: "none (palace only)", moves: ["camera wide glide over the palace", "torches flicker", "banners wave", "clouds drift"] },
  { id: 6, a: 387, b: 463, light: "dusk", vo: "VO06", beat: "Kertanegara on his throne, crowned, frontal; VO: Raja Kertanegara memimpin Kerajaan Singhasari",
    chars: "CHAR_KERTANEGARA + 2 guards", moves: ["camera medium push-in", "Kertanegara turns to camera", "torches flicker", "banners wave", "guards stand"] },
  { id: 7, a: 463, b: 574, light: "dusk", vo: "VO07", beat: "Envoy Mengchi walks in through the gate; VO: Saat utusan Kubilai Khan datang menuntut pengakuan kekuasaan Mongol",
    chars: "CHAR_MENGCHI (walks in), CHAR_KERTANEGARA", moves: ["camera tracking glide with the envoy", "envoy walks (R foot, L foot)", "Kertanegara dismissive gesture", "torches flicker"] },
  { id: 8, a: 574, b: 653, light: "dusk", vo: "VO08", beat: "Kertanegara stern, points at the envoy (the insult); VO: Kertanegara justru memberikan penghinaan berat",
    chars: "CHAR_KERTANEGARA (points), CHAR_MENGCHI", moves: ["camera medium push-in", "king points", "envoy stands still", "torches flicker"] },
  { id: 9, a: 653, b: 720, light: "night", vo: "VO09", beat: "Map, YUAN label; VO: Bahkan, menurut catatan sejarah Yuan",
    chars: "none (map only)", moves: ["camera high glide over the map", "torch glow at the edges", "sea shimmer"] },
  { id: 10, a: 720, b: 783, light: "dusk", vo: "VO10", beat: "Close-up: Mengchi's scarred cheek; VO: wajah sang utusan dilukai",
    chars: "CHAR_MENGCHI (scar visible), CHAR_KERTANEGARA (behind)", moves: ["camera push-in to the scarred face", "scar reads in the torch light", "Kertanegara turns away", "torch flickers"] },
  { id: 11, a: 783, b: 874, light: "dusk", vo: "VO11", beat: "Map + Yuan arrow grows + big text KUBILAI KHAN MURKA; VO: Kubilai Khan pun mengirim pasukan menuju Jawa",
    chars: "none (map only)", moves: ["camera slow push-in", "arrow grows north to south", "red glow pulses", "clouds drift"],
    text: "KUBILAI KHAN MURKA" },
  // ---- SCENE 3 serangan Kediri (VO v2: 29.12-46.30 s, f874-1389) - batch 2 ----
  { id: 12, a: 874, b: 946, light: "night", vo: "VO12-VO13", beat: "Map: Kediri arrow toward Singhasari; VO: sebelum pasukan Mongol tiba, ancaman lain datang dari dalam Jawa",
    chars: "none (map only)", moves: ["camera high glide over the map", "red arrow grows", "torch glow"] },
  { id: 13, a: 946, b: 1036, light: "dusk", vo: "VO14-VO15", beat: "Jayakatwang's army marches on Singhasari; VO: Jayakatwang, penguasa Daha atau Kediri",
    chars: "CHAR_JAYAKATWANG + CHAR_PRAJURIT_JAWA", moves: ["camera tracking glide", "army marches", "banners wave", "dust"] },
  { id: 14, a: 1036, b: 1147, light: "dusk", vo: "VO16", beat: "Palace in chaos, battle at the gate; VO: melancarkan serangan terhadap Singhasari",
    chars: "CHAR_JAYAKATWANG, CHAR_PRAJURIT_JAWA", moves: ["camera medium push-in", "swords clash", "torches flicker", "banners wave"] },
  { id: 15, a: 1147, b: 1249, light: "dusk", vo: "VO16", beat: "Big text: 1292 M over the battle; VO: pada tahun 1292 (the year is spoken inside this shot)",
    chars: "none", moves: ["camera slow crane up", "embers glow", "clouds drift"],
    text: "1292 M" },
  { id: 16, a: 1249, b: 1308, light: "dusk", vo: "VO17", beat: "Kertanegara falls in the palace; VO: Serangan itu berhasil mengalahkan Kertanegara",
    chars: "CHAR_KERTANEGARA", moves: ["camera push-in", "king falls", "torch drops", "guards react"] },
  { id: 17, a: 1308, b: 1389, light: "dusk", vo: "VO18", beat: "Empty throne, fallen crown, silent palace; VO: dan mengakhiri kekuasaan Singhasari",
    chars: "none", moves: ["camera slow push-in on the empty throne", "one torch flickers", "dust motes"] },
  // ---- SCENE 4 Mongol terlambat (VO v2: 46.30-64.02 s, f1389-1921) - batch 3 ----
  { id: 18, a: 1389, b: 1472, light: "dusk", vo: "VO19", beat: "Mongol expedition ships arrive at the coast; VO: Ketika pasukan Mongol akhirnya tiba di Jawa",
    chars: "CHAR_MONGOL", moves: ["camera glide along the coast", "ships bob", "waves", "gulls"] },
  { id: 19, a: 1472, b: 1544, light: "dusk", vo: "VO20-VO21", beat: "Soldiers disembark onto a quiet beach; VO: situasinya sudah berubah total / Kertanegara telah tewas",
    chars: "CHAR_MONGOL x3", moves: ["camera tracking glide", "soldiers wade ashore", "waves", "banners"] },
  { id: 20, a: 1544, b: 1668, light: "night", vo: "VO21-VO23", beat: "Map: power shifts Singhasari to Daha; VO: Kertanegara telah tewas, Singhasari sudah runtuh, Jayakatwang kini menguasai",
    chars: "none (map only)", moves: ["camera high glide over the map", "markers change", "torch glow"] },
  { id: 21, a: 1668, b: 1790, light: "night", vo: "VO23-VO24", beat: "Empty throne, silent palace; VO: Jayakatwang kini menguasai / Bayangkan, pasukan yang dikirim untuk menghukum seorang raja",
    chars: "none", moves: ["camera slow push-in on the empty throne", "one torch flickers", "dust motes"] },
  { id: 22, a: 1790, b: 1921, light: "night", vo: "VO25", beat: "Mongol soldiers wait at the empty palace, no one to punish; VO: datang setelah raja itu sudah tidak ada",
    chars: "CHAR_MONGOL x3", moves: ["camera slow push-in", "soldiers look around", "torches flicker"] },
  // ---- SCENE 5 strategi Wijaya (VO v2: 64.02-82.02 s, f1921-2461) - batch 4 ----
  { id: 23, a: 1921, b: 2009, light: "night", vo: "VO26-VO27", beat: "Raden Wijaya watches the war from the forest edge; VO: Tapi cerita belum selesai / Raden Wijaya, menantu Kertanegara",
    chars: "CHAR_WIJAYA", moves: ["camera medium push-in", "Wijaya scans the horizon", "leaves sway", "fireflies"] },
  { id: 24, a: 2009, b: 2113, light: "dusk", vo: "VO27-VO28", beat: "Wijaya + Mongol forces attack Kediri together; VO: berhasil bertahan dan bekerja sama dengan pasukan Mongol",
    chars: "CHAR_WIJAYA, CHAR_MONGOL x2", moves: ["camera tracking glide", "charge forward", "banners wave", "dust"] },
  { id: 25, a: 2113, b: 2194, light: "dusk", vo: "VO28-VO29", beat: "Battle at Kali Mas, siege of Daha; VO: untuk mengalahkan Jayakatwang / Setelah Jayakatwang kalah",
    chars: "CHAR_WIJAYA, CHAR_JAYAKATWANG", moves: ["camera medium push-in", "swords clash", "river glints", "banners"] },
  { id: 26, a: 2194, b: 2303, light: "dusk", vo: "VO30", beat: "Wijaya turns and attacks the Mongols; VO: Raden Wijaya justru berbalik menyerang pasukan Mongol",
    chars: "CHAR_WIJAYA, CHAR_MONGOL x2", moves: ["camera push-in", "Wijaya sword snap", "Mongols recoil", "dust"] },
  { id: 27, a: 2303, b: 2384, light: "dusk", vo: "VO31", beat: "Mongol forces retreat to their ships; VO: Serangan balasan itu membuat pasukan Mongol meninggalkan Jawa",
    chars: "CHAR_MONGOL x3", moves: ["camera tracking glide", "retreat march", "ships wait", "waves"] },
  { id: 28, a: 2384, b: 2461, light: "night", vo: "VO31", beat: "Map: Mongol movement leaves Java; VO: pasukan Mongol meninggalkan Jawa",
    chars: "none (map only)", moves: ["camera high glide over the map", "arrow leaves north", "torch glow"] },
  // ---- SCENE 6 payoff + penutup (VO v2: 82.02-106.10 s, f2461-3183) - batch 5 ----
  { id: 29, a: 2461, b: 2570, light: "dusk", vo: "VO32-VO33", beat: "Ruins dissolve into the Majapahit temple complex; VO: Dari peristiwa itu, Raden Wijaya kemudian mendirikan Kerajaan Majapahit",
    chars: "none", moves: ["camera slow crane up", "temple stones settle", "birds", "clouds drift"] },
  { id: 30, a: 2570, b: 2663, light: "dusk", vo: "VO34", beat: "Wijaya crowned at Majapahit, first king; VO: dan menjadi raja pertamanya pada tahun 1293",
    chars: "CHAR_WIJAYA (crowned)", moves: ["camera medium push-in", "crown glints", "banners wave", "crowd kneels"] },
  { id: 31, a: 2663, b: 2789, light: "night", vo: "VO34-VO35", beat: "Big text: 1293 MAJAPAHIT + East Java map; VO: pada tahun 1293 / Jadi, runtuhnya Singhasari bukan akhir kisah kerajaan di Jawa",
    chars: "none", moves: ["camera high glide over the map", "torch glow", "clouds drift"],
    text: "1293 / MAJAPAHIT" },
  { id: 32, a: 2789, b: 2869, light: "dusk", vo: "VO36", beat: "Majapahit temple wide at dusk; VO: Justru dari kekacauan itulah",
    chars: "none", moves: ["camera slow push-in", "banners wave", "birds"] },
  { id: 33, a: 2869, b: 2964, light: "dusk", vo: "VO37", beat: "Majapahit city rising, people, markets; VO: lahir kerajaan yang kelak menjadi salah satu kekuatan besar dalam sejarah Nusantara",
    chars: "CHAR_WIJAYA, CHAR_PRAJURIT_JAWA", moves: ["camera crane up over the city", "people move", "banners wave"] },
  { id: 34, a: 2964, b: 3183, light: "dusk", vo: "VO38-VO39", beat: "INFOIN AJA logo + comment question over the temple; VO: Menurut kamu, Raden Wijaya ini jenius dalam strategi atau sekadar memanfaatkan kesempatan?",
    chars: "none", moves: ["camera slow push-in", "logo fades in", "banners wave"],
    text: "INFOIN AJA" },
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
// shot 1: ancient Java map table, x 40..52, z -8..16, centre (46, 4); camera high, looking down ~45 deg.
// FIX round 1: closer + lower so the map fills the frame (was: too much dark grass at the top).
const mapA = (f: number, f0: number) => dolly([46, 13, -14], [46, 0.5, 0], pushK(f, f0, 0.001), { fov: 52 }); // FIX batch 1 round 2: was [46,13,-9] fov 50 - the island tips + SINGHASARI label were STILL cut at the frame edges and SAMUDRA HINDIA below the bottom (the camera was 1 m south of the table's near edge, so the near third of the table was cropped). Pulled 5 m further south: the whole 24 m table + all labels fit (verified by projection: table spans 13-94% of frame height, island tips inside).
const mapB = (f: number, f0: number) => dolly([46, 12.6, -13.4], [46, 0.5, 0.4], pushK(f, f0, 0.001), { fov: 51.5 }); // FIX batch 1 round 2: was [46,12.4,-8.4] fov 50 - same fix as mapA (slight push-in).
// shot 2: cavalry on the night plain, riders at z -12 moving +x; camera tracks them from the south.
// FIX round 2: pulled back + centred on the formation (was: camera inside the formation, one horse filled the frame).
const cavalryA = (f: number, f0: number) => { const x = riderX(f); return dolly([x + 3.6, 3.4, -30], [x + 3.6, 1.8, -12.5], pushK(f, f0, 0.001), { fov: 50 }); };
const cavalryB = (f: number, f0: number) => { const x = riderX(f); return dolly([x + 3.6, 3.3, -29.5], [x + 3.6, 1.8, -12.5], pushK(f, f0, 0.001), { fov: 49 }); };
// shot 3: palace gate under attack, fight at (0, 0, 8); camera south-west looking north
const attackA = (f: number, f0: number) => dolly([-10, 3, -6], [0, 1.6, 10], pushK(f, f0, 0.001), { fov: 56 }); // FIX batch 1 round 2: was [-8.5,2.8,-4] look [2,1.6,10] fov 54 - the right banner was a sliver at the edge (occluded by the right gate pillar from the diagonal west camera). Pulled back + look centred on the gate (x 0): both banners clear their pillars and fit the frame (banners moved to ±4.2, see world.ts).
const attackB = (f: number, f0: number) => dolly([-9, 2.8, -5], [0, 1.6, 10], pushK(f, f0, 0.001), { fov: 54 }); // FIX batch 1 round 2: was [-7.5,2.6,-2.5] look [2,1.6,10] fov 52 - same fix as attackA.
// shot 4: big text over the palace at dusk, wide crane up
const runtuhA = (f: number, f0: number) => dolly([0, 2.6, -8], [0, 3.5, 16], pushK(f, f0, 0.001), { fov: 56 }); // FIX batch 1: was [0,3,-6] fov 54 - the banners at the frame edges were cut. Pulled back + wider fov.
const runtuhB = (f: number, f0: number) => dolly([0, 4.5, -9], [0, 3.5, 16], pushK(f, f0, 0.001), { fov: 56 }); // FIX batch 1: was [0,4.5,-7] fov 54 - same fix as runtuhA.
// shot 5: palace wide at dusk (era establishing)
const widePalaceA = (f: number, f0: number) => dolly([0, 4.5, -10], [0, 2.5, 12], pushK(f, f0, 0.001), { fov: 54 });
const widePalaceB = (f: number, f0: number) => dolly([0, 4.2, -9], [0, 2.5, 12], pushK(f, f0, 0.001), { fov: 53 });
// shot 6: Kertanegara on the terrace at (0, 1.2, 13.8), FRONTAL (FIX round 2: the diagonal
// camera put a huge blurred banner across a third of the frame).
const kingA = (f: number, f0: number) => dolly([0, 3.0, 0], [0, 2.2, 13.8], pushK(f, f0, 0.002), { fov: 44 });
const kingB = (f: number, f0: number) => dolly([0, 2.8, 1.5], [0, 2.2, 13.8], pushK(f, f0, 0.002), { fov: 42 });
// shot 7: envoy walks gate (0, 8) -> (1.5, 9.5), Kertanegara at (0, 1.2, 13.8); camera tracks the envoy
const envoyA = (f: number, f0: number) => { const x = mengchiX(f), z = mengchiZ(f); return dolly([x + 4, 1.9, z - 6], [x + 0.5, 1.3, z + 1.5], pushK(f, f0, 0.001), { fov: 50 }); };
const envoyB = (f: number, f0: number) => { const x = mengchiX(f), z = mengchiZ(f); return dolly([x + 3.4, 1.8, z - 5], [x + 0.5, 1.3, z + 1.5], pushK(f, f0, 0.001), { fov: 48 }); };
// shot 8: Kertanegara points at the envoy (the insult); king (0, 1.2, 13.8), envoy (1.5, 0, 9.5)
const kingReactA = (f: number, f0: number) => dolly([4, 1.6, 6], [0.5, 1.4, 12], pushK(f, f0, 0.002), { fov: 47 }); // FIX batch 1 round 2: was [4,1.7,6] look [0.5,1.5,12] fov 46 - Mengchi's feet were in frame but right at the bottom edge (98%). Lowered camera + look, wider fov: a few percent of margin under his shoes.
const kingReactB = (f: number, f0: number) => dolly([3.6, 1.55, 6.5], [0.5, 1.4, 12], pushK(f, f0, 0.002), { fov: 46 }); // FIX batch 1 round 2: was [3.6,1.65,6.5] look [0.5,1.5,12] fov 45 - same fix as kingReactA.
// shot 9: map again, YUAN label; same table, slightly different glide
const mapYuanA = (f: number, f0: number) => dolly([46, 13, -14], [46, 0.5, 0], pushK(f, f0, 0.001), { fov: 52 }); // FIX batch 1 round 2: same as mapA.
const mapYuanB = (f: number, f0: number) => dolly([46, 12.6, -13.4], [46, 0.5, 0.4], pushK(f, f0, 0.001), { fov: 51.5 }); // FIX batch 1 round 2: same as mapB.
// shot 10: close-up Mengchi at (1.5, 0, 9.8), Kertanegara behind at (0, 1.2, 13.8)
const scarA = (f: number, f0: number) => dolly([4, 1.7, 5.5], [1.5, 1.35, 9.8], pushK(f, f0, 0.002), { fov: 40 });
const scarB = (f: number, f0: number) => dolly([3.8, 1.65, 6], [1.5, 1.35, 9.8], pushK(f, f0, 0.002), { fov: 38 });
// shot 11: murka text over the map, lower + closer than shot 1
const murkaA = (f: number, f0: number) => dolly([46, 13, -14], [46, 0.5, 0], pushK(f, f0, 0.001), { fov: 52 }); // FIX batch 1 round 2: was [46,12,-13] fov 52 - SINGHASARI was still cut right and SAMUDRA HINDIA sat under the KUBILAI KHAN MURKA text. Same pull-back as mapA: SAMUDRA moves up to ~64% of the frame, clear of the big text.
const murkaB = (f: number, f0: number) => dolly([46, 12.6, -13.4], [46, 0.5, 0.4], pushK(f, f0, 0.001), { fov: 51.5 }); // FIX batch 1 round 2: was [46,11.4,-12.4] fov 52 - same fix as murkaA.

// shot 13: Jayakatwang's column marches +x on the plain (z -6), gate behind to the
// north-east. FIX batch 2 (checker): the first tracking camera looked north-west
// and put the gate off-frame, and the two-rank column was too wide for the frame;
// the z -28 camera still clipped the last soldier, and the z -34 camera left the
// column tiny (~110 px) over a bare foreground. FIX batch 2 round 2: the z -26
// camera centred the look on the leader, so the last soldier sat exactly on the
// frame edge; now the camera pulls back to z -28 and the look shifts west to the
// column's centre (x -7), so the whole column + gate fit with the column ~190 px.
// FIX fix-batch-2 (parent score 6): that still left the bottom half of the frame
// bare dark dirt (~50% empty) with a tiny column. The camera now comes CLOSE and
// LOW and TRACKS the leader (like the cavalry camera): 8 m from the column, so
// Jayakatwang (scale 1.25) spans ~35% of the frame height and the dirt foreground
// below his feet is only ~15%. The gate stays in the upper-left background.
const marchA = (f: number, f0: number) => { const x = jayaMarchX(f); return dolly([x + 0.5, 2.6, -16], [x, 2.4, -6], pushK(f, f0, 0.001), { fov: 52 }); };
const marchB = (f: number, f0: number) => { const x = jayaMarchX(f); return dolly([x + 0.5, 2.4, -14.5], [x, 2.3, -6], pushK(f, f0, 0.001), { fov: 50 }); };
// shot 14: battle at the gate, frontal from the walkway (shot 3 was diagonal from the
// west; this is the head-on charge view). FIX batch 2 (checker): the offset camera
// pushed the east (right) banner off-frame left; a centred camera on the walkway
// axis (x 0) fits the whole melee + both banners + gate.
const battleA = (f: number, f0: number) => dolly([0, 3.0, -10], [0, 1.6, 8.5], pushK(f, f0, 0.001), { fov: 60 });
const battleB = (f: number, f0: number) => dolly([0, 2.8, -9], [0, 1.6, 8.5], pushK(f, f0, 0.001), { fov: 58 });
// shot 16: Kertanegara falls on the terrace (0, 1.2, 13.8), frontal push-in. FIX batch 2
// (checker): the first camera aimed at the feet and cut the rolled head off-frame
// right; the look now centres on the fallen body (x -1.1) and the camera pulls back.
// FIX batch 2 round 2: the camera stood 7.5 m from the gate, so the gate's left
// pillar showed as a sliver at the frame's right edge and the lintel banded the top;
// the camera moves 1.5 m east (x 1.5), which pushes the west pillar and the lintel
// out of the frame while the king stays centred on the look point.
// FIX fix-batch-2 (parent score 7): the king was small in the frame and the foreground
// walkway blurred heavily (DOF cInf 8). The camera now comes 4 m closer + fov 42,
// so the fallen king spans ~40% of the frame width; DOF cInf 8 -> 3 (see below).
const fallA = (f: number, f0: number) => dolly([1.2, 2.4, 1.5], [-1.1, 1.8, 13.8], pushK(f, f0, 0.002), { fov: 44 });
const fallB = (f: number, f0: number) => dolly([1.2, 2.2, 3.0], [-1.1, 1.7, 13.8], pushK(f, f0, 0.002), { fov: 42 });
// shot 17: empty throne (0, 1.2, 14.2..15.0) + fallen crown on the terrace floor.
// FIX batch 2 (checker): the first camera was too close and the crown (x 1.7, east =
// screen-left) sat at the frame edge; pulled back and widened to fov 48.
// FIX fix-batch-2 (parent score 7): the crown read as a yellow blob, so it is rebuilt
// bigger + upright (see world.ts) and the camera comes 1 m closer so the crown
// (~0.7 m wide) reads at ~180 px.
const throneA = (f: number, f0: number) => dolly([0, 2.3, 2.5], [0, 2.0, 14.5], pushK(f, f0, 0.001), { fov: 46 });
const throneB = (f: number, f0: number) => dolly([0, 2.2, 4.0], [0, 1.9, 14.5], pushK(f, f0, 0.001), { fov: 44 });

// ---- batch 3: scene 4, the coast (shots 18-19) + empty palace at night (21-22) ----
// shot 18: the Mongol fleet at anchor off the Java coast. Ships lie x -70..-56,
// z -16..3 (bow east, toward the beach); the camera stands south-east on the
// plain looking north-west AT the fleet centre, so the ships' south faces + sails
// read face-on and the sand beach fills the foreground. The palace is far east,
// out of frame. (Checker round 1: the first camera looked at (-48, -4), east of
// the fleet centre, so ship C fell off-frame right; the look now centres on the
// fleet and the camera pulls back to ~50 m.)
const coastA = (f: number, f0: number) => dolly([-18, 5.5, -32], [-61, 2.5, -6], pushK(f, f0, 0.001), { fov: 58 });
const coastB = (f: number, f0: number) => dolly([-19, 5.2, -31], [-61, 2.5, -6], pushK(f, f0, 0.001), { fov: 57 });
// shot 19: soldiers wade ashore at z -5; the camera tracks them from the east
// looking DUE WEST along the landing lane (like the cavalry camera), so the
// soldiers walk toward the camera and ship A stands on the same axis behind them.
// (Checker round 1: the first camera looked north-west, so the ships - due west
// of the soldiers - fell off-frame right; a due-west look puts soldiers + ship A
// on one axis.)
// (Fix shot 19, 2026-12-03: after ship A moved to (-60,-5) its mast top was cut
// at the top edge (sy -0.144 at f1515). Parent option (a) pulled the camera back
// 2 m east (x+8 -> x+10, x+7.5 -> x+9.5); checker said mast top improves only to
// sy -0.057 at f1515, still cut, and soldiers shrank to ~20% - no pullback value
// satisfies both conditions, so the pullback was REVERTED (x+10 -> x+8,
// x+9.5 -> x+7.5) and ship A moved WEST to (-73,-5) instead: the ship shrinks
// in frame while the soldiers stay ~25%, so mast top + main sail tip clear the
// label at f1470/f1515/f1559. See SCORES.md "Tindak lanjut shot 19".)
const landA = (f: number, f0: number) => { const x = landX(f); return dolly([x + 8, 2.2, -5], [x - 2, 1.2, -5], pushK(f, f0, 0.001), { fov: 52 }); };
const landB = (f: number, f0: number) => { const x = landX(f); return dolly([x + 7.5, 2.1, -5], [x - 2, 1.2, -5], pushK(f, f0, 0.001), { fov: 51 }); };
// shot 22: three Mongol soldiers wait in the palace yard at night, in profile
// facing north toward the empty throne (crown + fallen torch in the background).
// Camera south, slightly east, looking north across the yard at the soldiers.
// (Checker round 1: the first camera stood too far east and looked too far west,
// so two soldiers fell off-frame right; the camera now stands south of the yard
// and the look centres on the soldiers.)
const waitA = (f: number, f0: number) => dolly([6, 2.8, -10], [0, 1.6, 8], pushK(f, f0, 0.001), { fov: 54 });
const waitB = (f: number, f0: number) => dolly([5.5, 2.7, -9], [0, 1.6, 8.5], pushK(f, f0, 0.001), { fov: 53 });

// ---- batch 4: scene 5, Wijaya (shots 23-27) + the Mongols leave (28) ----
// shot 23: Wijaya at the forest edge (Hutan Tarik, south band), standing at
// (-25, 0, -22) in profile facing north toward the palace, 10 m from the camera.
// The camera stands SOUTH-WEST of him looking NORTH-EAST past him toward the
// palace, so Wijaya lands right of centre (he looks left, toward the palace)
// and the palace gate + torches glow in the background top while the Tarik trees
// frame him. (Checker round 1: the first camera stood south-east looking
// north-west past him, and he fell off-frame right at sx 1.69 - the look point
// was 16 m north of him, so the narrow horizontal fov missed him entirely.)
// FIX fix-batch-4 (parent score 6): the bottom ~40% of the frame was near-black
// ground (the Tarik trees' moon-shadows land right in front of the old camera,
// z -26..-24) and Wijaya was small (~25%). The camera moves 2-3 m north, closer
// to him, so the shadow centres fall below the frame's bottom edge (checker:
// shadow centres sy > 1.0) and he spans ~34% of the frame height. The look
// rises slightly (1.8 -> 1.9) to keep the gate + shrine in the background.
const forestA = (f: number, f0: number) => dolly([-30, 2.5, -28], [-20, 1.9, -14], pushK(f, f0, 0.001), { fov: 52 });
const forestB = (f: number, f0: number) => dolly([-29.5, 2.3, -27], [-20, 1.9, -14], pushK(f, f0, 0.001), { fov: 51 });
// shot 24: the charge on the dirt road (z -6). Same close low tracking camera as
// the shot-13 march (verified, score 8): 8 m from the column, so Wijaya (scale
// 0.98) spans ~35% of the frame height and the palace gate stands behind them
// to the north-east.
const chargeA = (f: number, f0: number) => { const x = wijayaChargeX(f); return dolly([x + 0.5, 2.6, -16], [x, 2.4, -6], pushK(f, f0, 0.001), { fov: 52 }); };
const chargeB = (f: number, f0: number) => { const x = wijayaChargeX(f); return dolly([x + 0.5, 2.4, -14.5], [x, 2.3, -6], pushK(f, f0, 0.001), { fov: 50 }); };
// shot 25: the duel on the west bank of Kali Mas (Wijaya at (21.5, 0, 24),
// Jayakatwang at (24, 0, 24)), the river behind them to the east and the Daha
// fort beyond it to the north-east. The camera stands south-west of the duel
// looking north-east, 13.5 m from the duelists, so they span ~15% of the frame
// height (a wide battle shot: the duel + river + fort all fit) while the river
// and fort still read. The camera sits at x 15 (not x 12) so the palace torch
// at (13, 12) stays out of the frame's left edge.
// (Checker round 1: the first camera stood 17 m away and the duelists were
// only ~12% of the frame; the two background fighters fell off-frame right,
// so they are cut - the duel + river + fort is the shot.)
// FIX fix-batch-4 (parent score 6): the bottom ~40% was empty dark grass, the
// river read as a dark slab, and the fort's EAST tower fell off-frame left
// (sx -0.218). The camera drops to y 2.4 and the look rises to 2.0, so the
// empty foreground shrinks; the camera moves WEST to x 14-14.5 (parallax: the
// distant fort swings into the frame while the nearby duelists barely move -
// the east tower lands at sx ~0.13, Wijaya stays at ~0.78). Shifting the look
// east alone does NOT work: it pushes Wijaya off-frame right (sx 1.07,
// checker sweep 2026-12-03), so the look stays on the duelists.
const riverA = (f: number, f0: number) => dolly([14, 2.4, 14], [23, 2.0, 23], pushK(f, f0, 0.001), { fov: 54 });
const riverB = (f: number, f0: number) => dolly([14.5, 2.4, 15], [23, 2.0, 23], pushK(f, f0, 0.001), { fov: 53 });
// shot 26: the turn. Wijaya charges +x at the two standing Mongols on the same
// lane (z -6), but the camera now stands NORTH of the lane looking south (the
// shot-24 camera stood south looking north). The charge therefore moves
// screen-LEFT (the opposite direction to shot 24's rightward charge), and the
// palace is behind the camera, so the background is the open south plain: the
// reversal reads in the framing itself, not only in the staging. The camera
// tracks turnMidX (the confrontation's midpoint, 14 m from the lane) so both
// sides fit: Wijaya left, the two Mongols right, facing each other across the
// frame. (Checker round 1: the camera tracked Wijaya alone from 10 m and both
// Mongols fell off-frame right at sx 1.33/1.89.)
// FIX fix-batch-4 (parent score 6): the two Mongols stood ON the palace
// walkway (x -1/0, slabs x -1.5..1.5), so the yellow slabs read as a stage
// under them. The camera comes 1 m closer (z 6 -> 5) so the characters grow
// and the walkway mostly leaves the frame right.
const turnA = (f: number, f0: number) => { const x = turnMidX(f); return dolly([x + 0.5, 2.6, 5], [x, 2.4, -6], pushK(f, f0, 0.001), { fov: 54 }); };
const turnB = (f: number, f0: number) => { const x = turnMidX(f); return dolly([x + 0.5, 2.4, 6], [x, 2.3, -6], pushK(f, f0, 0.001), { fov: 52 }); };
// shot 27: the retreat west along the landing lane (z -5), same camera grammar as
// the shot-19 landing (camera east looking due west along the lane), so the
// soldiers walk away from the camera toward the ships standing on the same axis
// behind them. The ships are ~40 m west at the still, smaller than in shot 19
// but their sails (9.6 m) still read.
// FIX fix-batch-4 (parent score 7): the bottom ~35% was empty dark dirt. The
// camera comes 2 m closer along the lane (x+8 -> x+6), so the soldiers grow to
// ~37% of the frame and the bare ground band between camera and soldiers
// shrinks below ~25%.
const retreatA = (f: number, f0: number) => { const x = retreatX(f); return dolly([x + 6, 2.2, -5], [x - 2, 1.2, -5], pushK(f, f0, 0.001), { fov: 52 }); };
const retreatB = (f: number, f0: number) => { const x = retreatX(f); return dolly([x + 5.5, 2.1, -5], [x - 2, 1.2, -5], pushK(f, f0, 0.001), { fov: 51 }); };

// ---- batch 5: scene 6, the Majapahit site (shots 29-34) ----
// The site stands south-east (x 34..58, z -46..-12), facing south: a candi
// bentar (split gate, NO lintel - so the shrine shows cleanly through the gap)
// at z -30, terraces rising north to z -16, shrine on top. All batch-5 cameras
// stand south of the site looking north, on the site axis (x 46).
// shot 29: ruins in the south foreground, temple behind; crane up over the ruins.
const ruinsA = (f: number, f0: number) => dolly([46, 3.5, -52], [46, 2.5, -20], pushK(f, f0, 0.001), { fov: 56 });
const ruinsB = (f: number, f0: number) => dolly([46, 5.5, -50], [46, 2.5, -20], pushK(f, f0, 0.001), { fov: 54 });
// shot 30: the coronation on terrace 2 (Wijaya at (46, 2.4, -21.5), kneelers on
// terrace 1 at z -22.5). The camera stands just north of the gate gap
// (z -35/-34), so the gate halves (x 42.5..44.5 / 47.5..49.5, z -31..-29) sit
// beside the lens, off-frame, and Wijaya spans ~24% of the frame height at
// 12.5 m. FIX v1 stills: the first camera (z -33/-31.5) was too close - the
// temple filled the frame and Wijaya (then on terrace 1, hidden behind terrace
// 2's wall) showed only his head. The camera now stands 2 m further back and
// 0.4 m higher, and Wijaya stands on terrace 2, so his full body reads.
const coronaA = (f: number, f0: number) => dolly([46, 3.6, -35], [46, 3.2, -20], pushK(f, f0, 0.001), { fov: 46 });
const coronaB = (f: number, f0: number) => dolly([46, 3.4, -34], [46, 3.2, -20], pushK(f, f0, 0.001), { fov: 44 });
// shot 32: the temple wide at dusk (same grammar as shot 29, no ruins in frame).
const majaWideA = (f: number, f0: number) => dolly([46, 4.5, -54], [46, 3.0, -20], pushK(f, f0, 0.001), { fov: 56 });
const majaWideB = (f: number, f0: number) => dolly([46, 4.2, -52], [46, 3.0, -20], pushK(f, f0, 0.001), { fov: 54 });
// shot 33: the city rising, market in the plaza; crane up over the stalls.
// FIX checker round 1: the first camera (z -52/-50, crane to y 6.5) put all
// four stall roofs + two market people OFF FRAME - the near stalls (z -42)
// sit only 8 m ahead of the lens, outside the narrow 9:16 frame. The camera
// now stands 2 m further back (z -54/-52) and cranes only to y 5.0, and the
// stalls move toward the axis, so the market reads at the frame edges.
const marketCamA = (f: number, f0: number) => dolly([46, 3.5, -54], [46, 3.0, -22], pushK(f, f0, 0.001), { fov: 56 });
const marketCamB = (f: number, f0: number) => dolly([46, 5.0, -52], [46, 3.0, -22], pushK(f, f0, 0.001), { fov: 54 });
// shot 34: push-in on the temple under the INFOIN AJA logo + question overlay.
const logoA = (f: number, f0: number) => dolly([46, 3.5, -50], [46, 3.0, -20], pushK(f, f0, 0.001), { fov: 50 });
const logoB = (f: number, f0: number) => dolly([46, 3.2, -47], [46, 3.0, -20], pushK(f, f0, 0.001), { fov: 48 });

const CAMS: Record<number, Key[]> = {
  // Rule (Konda/4K): a glide key starts 20 f BEFORE the mid-shot still frame (dur 20), so the
  // still shows the intended second framing. Batch 1 still frames: S1 f52, S2 f132, S3 f187,
  // S5 f360, S6 f425, S7 f518, S10 f752.
  1: [{ f: 0, s: (f) => mapA(f, 0) }, { f: 17, dur: 20, s: (f) => mapB(f, 17) }],
  2: [{ f: 104, s: (f) => cavalryA(f, 104) }, { f: 114, dur: 20, s: (f) => cavalryB(f, 114) }],
  3: [{ f: 159, s: (f) => attackA(f, 159) }, { f: 169, dur: 20, s: (f) => attackB(f, 169) }],
  4: [{ f: 215, s: (f) => runtuhA(f, 215) }, { f: 235, dur: 20, s: (f) => runtuhB(f, 235) }],
  5: [{ f: 332, s: (f) => widePalaceA(f, 332) }, { f: 345, dur: 20, s: (f) => widePalaceB(f, 345) }],
  6: [{ f: 387, s: (f) => kingA(f, 387) }, { f: 411, dur: 20, s: (f) => kingB(f, 411) }],
  7: [{ f: 463, s: (f) => envoyA(f, 463) }, { f: 500, dur: 20, s: (f) => envoyB(f, 500) }],
  8: [{ f: 574, s: (f) => kingReactA(f, 574) }, { f: 601, dur: 20, s: (f) => kingReactB(f, 601) }],
  9: [{ f: 653, s: (f) => mapYuanA(f, 653) }, { f: 676, dur: 20, s: (f) => mapYuanB(f, 676) }],
  10: [{ f: 720, s: (f) => scarA(f, 720) }, { f: 729, dur: 20, s: (f) => scarB(f, 729) }],
  11: [{ f: 783, s: (f) => murkaA(f, 783) }, { f: 804, dur: 20, s: (f) => murkaB(f, 804) }],
  12: [{ f: 874, s: (f) => mapA(f, 874) }, { f: 899, dur: 20, s: (f) => mapB(f, 899) }], // mapA/mapB verified batch 1 (all labels whole); Kediri arrow grows f882-914
  13: [{ f: 946, s: (f) => marchA(f, 946) }, { f: 971, dur: 20, s: (f) => marchB(f, 971) }], // still f991 (mid)
  14: [{ f: 1036, s: (f) => battleA(f, 1036) }, { f: 1061, dur: 20, s: (f) => battleB(f, 1061) }], // still f1092 (mid)
  15: [{ f: 1147, s: (f) => runtuhA(f, 1147) }, { f: 1172, dur: 20, s: (f) => runtuhB(f, 1172) }], // still f1198 (mid); runtuh crane verified batch 1 (shot 4)
  16: [{ f: 1249, s: (f) => fallA(f, 1249) }, { f: 1264, dur: 20, s: (f) => fallB(f, 1264) }], // still f1278 (mid)
  17: [{ f: 1308, s: (f) => throneA(f, 1308) }, { f: 1326, dur: 20, s: (f) => throneB(f, 1326) }], // still f1348 (mid)
  18: [{ f: 1389, s: (f) => coastA(f, 1389) }, { f: 1401, dur: 20, s: (f) => coastB(f, 1401) }], // still f1430 (mid); fleet at anchor off the coast
  19: [{ f: 1472, s: (f) => landA(f, 1472) }, { f: 1497, dur: 20, s: (f) => landB(f, 1497) }], // still f1508 (mid); soldiers wade ashore
  20: [{ f: 1544, s: (f) => mapA(f, 1544) }, { f: 1584, dur: 20, s: (f) => mapB(f, 1584) }], // still f1606 (mid); mapA/mapB verified batch 1; power-shift arrow grows f1554-1606
  21: [{ f: 1668, s: (f) => throneA(f, 1668) }, { f: 1708, dur: 20, s: (f) => throneB(f, 1708) }], // still f1729 (mid); throneA/B verified batch 2 fix, now at night
  22: [{ f: 1790, s: (f) => waitA(f, 1790) }, { f: 1834, dur: 20, s: (f) => waitB(f, 1834) }], // still f1856 (mid); Mongols wait at the empty palace
  23: [{ f: 1921, s: (f) => forestA(f, 1921) }, { f: 1942, dur: 20, s: (f) => forestB(f, 1942) }], // still f1965 (mid); Wijaya at the forest edge
  24: [{ f: 2009, s: (f) => chargeA(f, 2009) }, { f: 2049, dur: 20, s: (f) => chargeB(f, 2049) }], // still f2061 (mid); Wijaya + Mongols charge Kediri
  25: [{ f: 2113, s: (f) => riverA(f, 2113) }, { f: 2138, dur: 20, s: (f) => riverB(f, 2138) }], // still f2154 (mid); duel at Kali Mas, Daha fort beyond the river
  26: [{ f: 2194, s: (f) => turnA(f, 2194) }, { f: 2219, dur: 20, s: (f) => turnB(f, 2219) }], // still f2248 (mid); Wijaya turns on the Mongols (camera from the north)
  27: [{ f: 2303, s: (f) => retreatA(f, 2303) }, { f: 2323, dur: 20, s: (f) => retreatB(f, 2323) }], // still f2344 (mid); Mongols retreat west to the ships
  28: [{ f: 2384, s: (f) => mapA(f, 2384) }, { f: 2393, dur: 20, s: (f) => mapB(f, 2393) }], // still f2422 (mid); mapA/mapB verified batch 1; leave arrow grows f2387-2424
  29: [{ f: 2461, s: (f) => ruinsA(f, 2461) }, { f: 2497, dur: 20, s: (f) => ruinsB(f, 2497) }], // still f2516 (mid); ruins in the foreground, temple behind
  30: [{ f: 2570, s: (f) => coronaA(f, 2570) }, { f: 2595, dur: 20, s: (f) => coronaB(f, 2595) }], // still f2616 (mid); Wijaya crowned on terrace 2
  31: [{ f: 2663, s: (f) => mapA(f, 2663) }, { f: 2698, dur: 20, s: (f) => mapB(f, 2698) }], // still f2726 (mid); mapA/mapB verified batch 1; big text "1293 / MAJAPAHIT"
  32: [{ f: 2789, s: (f) => majaWideA(f, 2789) }, { f: 2814, dur: 20, s: (f) => majaWideB(f, 2814) }], // still f2829 (mid); temple wide at dusk
  33: [{ f: 2869, s: (f) => marketCamA(f, 2869) }, { f: 2894, dur: 20, s: (f) => marketCamB(f, 2894) }], // still f2916 (mid); city rising, market in the plaza
  34: [{ f: 2964, s: (f) => logoA(f, 2964) }, { f: 3004, dur: 20, s: (f) => logoB(f, 3004) }], // still f3074 (mid); logo + question over the temple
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
 *  DOF on close-ups only (shots 6, 10); wides and maps stay sharp. */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 0 },
  { f: 387, cInf: 6, focus: () => [0, 1.9, 13.8] }, // Kertanegara on the terrace
  { f: 463, cInf: 0 },
  { f: 720, cInf: 10, focus: () => [1.5, 1.35, 9.8] }, // Mengchi's scarred face
  { f: 783, cInf: 0 },
  { f: 1249, cInf: 3, focus: () => [0, 1.9, 13.8] }, // Kertanegara falls on the terrace (FIX fix-batch-2: was cInf 8 - the foreground walkway blurred to a heavy smear over ~35% of the frame; 3 keeps a hint of depth while the king + walkway stay readable)
  { f: 1308, cInf: 0 },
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
