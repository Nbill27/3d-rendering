// "Omongannya Miliaran, Tapi Hidupnya Dikejar Tagihan?" (INFOIN AJA)
// 147.48 s LOCKED from wowo's Kira VO, 4424 f @ 30 fps, 1080x1920.
// Frame table HYBRID v3, LOCKED FROM WHISPER (LOCKED_TIMING.md):
// VO 143.7 s file, 24 kHz, decoded to 16 kHz for Whisper; first word
// Kalian 0.00 s, last word komentar. ends 143.48 s. Subtitle words in
// words.ts (340 script words, DP-aligned to Whisper).
// Test build: N04, N06, N13, N30 are fully built in world.tsx, and
// BLOK KAMAR (2026-12-10) built N01, N02, N03, N05, N07, N08, N34,
// N35, N43, N46, N47, N48. Every other shot still renders the
// bedroom set only as a placeholder (see world.tsx); those shots are
// NOT claimed as built. The full 51-shot table is here so the
// composition addresses every locked frame and the stills workflow
// can target any mid frame.
// REBUILD-OLD 2026-12-09 (wowo 22:02 WIB): visuals = OLD cartoon-3D
// style, whole look (world, characters, camera, movement per the old
// production law); subtitles stay Full Ricks (see Omongannya.tsx).
// Camera grammar below follows Majapahit / Konda story.ts: every move
// is a symmetric smootherstep glide of 18-40 f, every hold creeps
// push-in (never a static hold of 4 f or more), framing changes ONLY
// via hard cut, one narrative beat = one cut. No em dash.
export const FPS = 30;
export const TOTAL = 4424;

export type Light = "morning" | "day" | "dusk" | "night";
export type ShotDef = {
  id: string;
  a: number; // start frame, 0-based, inclusive
  b: number; // end frame, 0-based, inclusive
  light: Light;
  vo: string;
  framing: "Macro" | "Medium" | "Close-up" | "Wide";
};

// Start/end frames from LOCKED_TIMING.md v3 (start = round(s*30),
// end = round(e*30) - 1). Shot ids N01-N50 VO + N51 end card.
export const SHOTS: ShotDef[] = [
  { id: "N01", a: 0, b: 116, light: "morning", vo: "Kalian pasti punya satu teman yang kerja kagak mau, ngutang", framing: "Close-up" },
  { id: "N02", a: 117, b: 232, light: "morning", vo: "paling rajin, tapi omongannya sudah kayak pemilik perusahaan.", framing: "Medium" },
  { id: "N03", a: 233, b: 348, light: "morning", vo: "Namanya Ujangkeju. Kerjaannya rebahan, main HP,", framing: "Wide" },
  { id: "N04", a: 349, b: 435, light: "morning", vo: "sama nunggu keberuntungan datang dari Kake zeus.", framing: "Macro" },
  { id: "N05", a: 436, b: 520, light: "morning", vo: "Bangun tidur bukannya mandi atau cari kerja,", framing: "Close-up" },
  { id: "N06", a: 521, b: 601, light: "morning", vo: "langsung buka aplikasi ngasih makan kake zeus.", framing: "Macro" },
  { id: "N07", a: 602, b: 706, light: "morning", vo: "Katanya hari ini feeling-nya bagus, bakal jackpot besar.", framing: "Close-up" },
  { id: "N08", a: 707, b: 804, light: "day", vo: "Padahal kemarin baru kalah dua juta, minggu lalu kalah tiga juta,", framing: "Medium" },
  { id: "N09", a: 805, b: 877, light: "day", vo: "bulan lalu sampai pinjam uang tetangga.", framing: "Medium" },
  { id: "N10", a: 878, b: 959, light: "day", vo: "Kalau ditanya kapan mau kerja, jawabannya selalu sama.", framing: "Close-up" },
  { id: "N11", a: 960, b: 1062, light: "day", vo: "Lagi cari peluang bisnis. Bisnis apaan?", framing: "Medium" },
  { id: "N12", a: 1063, b: 1146, light: "day", vo: "Bisnis menghabiskan saldo rekening orang lain.", framing: "Close-up" },
  { id: "N13", a: 1147, b: 1211, light: "dusk", vo: "Temannya baru gajian, langsung ditanya.", framing: "Medium" },
  { id: "N14", a: 1212, b: 1290, light: "dusk", vo: "Bro, bisa pinjam dulu nggak? Besok gue balikin.", framing: "Close-up" },
  { id: "N15", a: 1291, b: 1363, light: "day", vo: "Besoknya ditagih, katanya lagi ada kendala.", framing: "Medium" },
  { id: "N16", a: 1364, b: 1471, light: "day", vo: "Lusa ditagih lagi, malah nomor WhatsApp temannya diblokir.", framing: "Close-up" },
  { id: "N17", a: 1472, b: 1573, light: "night", vo: "Belum selesai urusan utang teman, dia sudah daftar pinjaman online.", framing: "Medium" },
  { id: "N18", a: 1574, b: 1666, light: "night", vo: "Aplikasi satu belum lunas, aplikasi lain sudah dicoba.", framing: "Macro" },
  { id: "N19", a: 1667, b: 1734, light: "night", vo: "Katanya pinjol cuma buat modal muter uang.", framing: "Close-up" },
  { id: "N20", a: 1735, b: 1807, light: "night", vo: "Padahal uangnya diputar ke situs judi,", framing: "Macro" },
  { id: "N21", a: 1808, b: 1876, light: "night", vo: "terus hilang tanpa jejak.", framing: "Close-up" },
  { id: "N22", a: 1877, b: 1974, light: "night", vo: "Paling hebat kalau lagi nongkrong. Ceritanya bisa sampai ke luar negeri,", framing: "Wide" },
  { id: "N23", a: 1975, b: 2047, light: "night", vo: "ngomongin investasi, bisnis properti,", framing: "Medium" },
  { id: "N24", a: 2048, b: 2115, light: "night", vo: "sampai rencana beli mobil sport.", framing: "Close-up" },
  { id: "N25", a: 2116, b: 2210, light: "night", vo: "Katanya tahun depan mau punya rumah sendiri, mobil sendiri,", framing: "Medium" },
  { id: "N26", a: 2211, b: 2273, light: "night", vo: "bahkan mau berangkat umrah sama keluarga.", framing: "Close-up" },
  { id: "N27", a: 2274, b: 2336, light: "night", vo: "Ditanya sekarang punya aset apa,", framing: "Medium" },
  { id: "N28", a: 2337, b: 2409, light: "night", vo: "jawabannya cuma punya banyak cicilan.", framing: "Close-up" },
  { id: "N29", a: 2410, b: 2485, light: "night", vo: "Kalau kalah, katanya server lagi nggak berpihak.", framing: "Close-up" },
  { id: "N30", a: 2486, b: 2596, light: "night", vo: "Kalau kalah lagi, katanya bandar curang. Tapi kalau menang seratus ribu,", framing: "Close-up" },
  { id: "N31", a: 2597, b: 2686, light: "night", vo: "langsung merasa dirinya ahli strategi keuangan.", framing: "Medium" },
  { id: "N32", a: 2687, b: 2781, light: "night", vo: "Pernah sekali menang lima ratus ribu. Bukannya disimpan buat bayar", framing: "Close-up" },
  { id: "N33", a: 2782, b: 2841, light: "night", vo: "utang, malah dipakai deposit lagi.", framing: "Close-up" },
  { id: "N34", a: 2842, b: 2908, light: "night", vo: "Katanya modal harus dikembangkan.", framing: "Medium" },
  { id: "N35", a: 2909, b: 2968, light: "night", vo: "Ujung-ujungnya habis lagi.", framing: "Medium" },
  { id: "N36", a: 2969, b: 3033, light: "day", vo: "Ibunya sudah bosan mendengar janji.", framing: "Medium" },
  { id: "N37", a: 3034, b: 3095, light: "dusk", vo: "Tetangga sudah hafal kalau ada orang datang,", framing: "Wide" },
  { id: "N38", a: 3096, b: 3183, light: "dusk", vo: "pasti nyari Ujangkeju buat nagih utang. Ditawari", framing: "Medium" },
  { id: "N39", a: 3184, b: 3294, light: "day", vo: "kerja, gengsi. Disuruh bantu orang tua, banyak alasan.", framing: "Medium" },
  { id: "N40", a: 3295, b: 3397, light: "day", vo: "Tapi kalau disuruh isi saldo judi, tangannya paling cepat.", framing: "Macro" },
  { id: "N41", a: 3398, b: 3465, light: "dusk", vo: "Omongannya setinggi langit,", framing: "Close-up" },
  { id: "N42", a: 3466, b: 3535, light: "dusk", vo: "tanggung jawabnya serendah tanah.", framing: "Close-up" },
  { id: "N43", a: 3536, b: 3604, light: "night", vo: "Sekarang utangnya sudah ke mana-mana.", framing: "Wide" },
  { id: "N44", a: 3605, b: 3719, light: "night", vo: "Pinjol menelepon setiap hari, teman-temannya mulai menjauh,", framing: "Medium" },
  { id: "N45", a: 3720, b: 3838, light: "night", vo: "sementara dia masih sibuk mencari pola kemenangan.", framing: "Close-up" },
  { id: "N46", a: 3839, b: 3951, light: "dusk", vo: "Katanya, sebentar lagi hidupnya bakal berubah. Memang bakal", framing: "Close-up" },
  { id: "N47", a: 3952, b: 4071, light: "dusk", vo: "berubah. Dari punya utang sedikit, jadi punya utang banyak.", framing: "Medium" },
  { id: "N48", a: 4072, b: 4179, light: "dusk", vo: "Di lingkungan kalian ada juga yang kelakuannya kayak Ujangkeju?", framing: "Close-up" },
  { id: "N49", a: 4180, b: 4240, light: "dusk", vo: "Omongannya miliaran, tapi hidupnya dikejar", framing: "Medium" },
  { id: "N50", a: 4241, b: 4303, light: "dusk", vo: "tagihan? Tulis di komentar.", framing: "Medium" },
  { id: "N51", a: 4304, b: 4423, light: "dusk", vo: "", framing: "Wide" },
];

export const shotAt = (f: number): ShotDef => {
  for (const s of SHOTS) {
    if (f >= s.a && f <= s.b) return s;
  }
  return SHOTS[SHOTS.length - 1];
};

/** The 4 test shots of this build. Mid frame = (a + b) / 2, LOCKED.
 *  Subtitle word at the mid, from words.ts (script words, Whisper times):
 *  N04 f392 "dari", N06 f561 "ngasih", N30 f2541 "curang.".
 *  N13 f1179 lands in a 0.06 s Whisper inter-word gap (gajian, ends
 *  39.30 s, langsung starts 39.36 s), so no subtitle word shows at that
 *  exact frame. That is a Whisper gap, not a layering bug (Ujangkeju 1e
 *  precedent). The N13 motion clip proves the subtitle words around it.
 */
export type TestShot = {
  id: string;
  midFrame: number;
  midSeconds: number;
  subtitleWordAtMid: string | null;
  subject: string;
};
export const TEST_SHOTS: TestShot[] = [
  { id: "N04", midFrame: 392, midSeconds: 13.07, subtitleWordAtMid: "dari", subject: "Macro layar HP Kakek Zeus generik, saldo kecil" },
  { id: "N06", midFrame: 561, midSeconds: 18.7, subtitleWordAtMid: "ngasih", subject: "Macro buka aplikasi ngasih makan kake zeus" },
  { id: "N13", midFrame: 1179, midSeconds: 39.3, subtitleWordAtMid: null, subject: "Medium warung kopi, teman baru gajian, langsung ditanya" },
  { id: "N30", midFrame: 2541, midSeconds: 84.7, subtitleWordAtMid: "curang", subject: "Close-up Ujangkeju, HP layar menang seratus ribu" },
];

/** BLOK KAMAR (built 2026-12-10, wowo "gas kelarin semuanya" phase 1):
 *  the 12 bedroom shots that were still placeholders: N01, N02, N03,
 *  N05, N07, N08, N34, N35, N43, N46, N47, N48. Mid frame = (a + b) / 2
 *  from LOCKED_TIMING.md v3. Subtitle word at the mid, from words.ts
 *  (script words, Whisper times); a null means the mid lands in a
 *  Whisper inter-word gap, not a layering bug. N07 f654: gap between
 *  "bagus," (ends 21.52 s) and "bakal" (starts 21.88 s). N08 f755:
 *  gap between "juta," (ends 25.02 s) and "minggu" (starts 25.36 s).
 *  N47 f4011: gap between "sedikit," (ends 133.50 s) and "jadi"
 *  (starts 133.76 s). */
export const BLOK_KAMAR_SHOTS: TestShot[] = [
  { id: "N01", midFrame: 58, midSeconds: 1.93, subtitleWordAtMid: "kerja", subject: "Close-up Ujangkeju kaos KDM, hook, geleng, telapak tangan terbuka" },
  { id: "N02", midFrame: 174, midSeconds: 5.8, subtitleWordAtMid: "sudah", subject: "Medium Ujangkeju kaos KDM, tunjuk ke udara, telapak tangan pemilik perusahaan" },
  { id: "N03", midFrame: 290, midSeconds: 9.67, subtitleWordAtMid: "Kerjaannya", subject: "Wide Ujangkeju rebahan di kasur lantai, angkat HP, main HP" },
  { id: "N05", midFrame: 478, midSeconds: 15.93, subtitleWordAtMid: "mandi", subject: "Close-up Ujangkeju baru bangun, menguap, gosok mata, raih HP di samping bantal" },
  { id: "N07", midFrame: 654, midSeconds: 21.8, subtitleWordAtMid: null, subject: "Close-up Ujangkeju kaos KDM, tunjuk dada, angguk yakin, telapak tangan jackpot" },
  { id: "N08", midFrame: 755, midSeconds: 25.17, subtitleWordAtMid: null, subject: "Medium Ujangkeju kaos KDM duduk di kasur, dompet kosong, struk kalah" },
  { id: "N34", midFrame: 2875, midSeconds: 95.83, subtitleWordAtMid: "harus", subject: "Medium malam Ujangkeju duduk di kasur, HP saldo nol, angkat bahu" },
  { id: "N35", midFrame: 2938, midSeconds: 97.93, subtitleWordAtMid: "lagi.", subject: "Medium malam Ujangkeju tunjuk layar saldo nol, HP jatuh ke kasur" },
  { id: "N43", midFrame: 3570, midSeconds: 119.0, subtitleWordAtMid: "utangnya", subject: "Wide malam Ujangkeju duduk di kasur, HP berdering Pinjol menelepon, HP kedua di lantai" },
  { id: "N46", midFrame: 3895, midSeconds: 129.83, subtitleWordAtMid: "berubah.", subject: "Close-up Ujangkeju kaos KDM, angguk yakin, tunjuk ke depan" },
  { id: "N47", midFrame: 4011, midSeconds: 133.7, subtitleWordAtMid: null, subject: "Medium Ujangkeju di depan meja, tunjuk struk sedikit kiri dan struk banyak kanan" },
  { id: "N48", midFrame: 4125, midSeconds: 137.5, subtitleWordAtMid: "juga", subject: "Close-up Ujangkeju tunjuk kamera, HP saldo nol di tangan, loop ke N01" },
];

// ---------------- camera (old style) ----------------
// Grammar (cartoon_3d_short bible/camera.md, Majapahit / Konda
// story.ts): every move is a symmetric smootherstep glide of 18-40 f;
// a reframe bigger than about half a frame width or 40 percent zoom
// is a hard cut on its key frame. Holds push in (dolly toward the
// look point): 0.15-0.35 percent per frame. Rolls of 4-5 deg max,
// only on emphasis. No hand-held float. No static hold of 4 f or
// more: the camera glides in 90 percent of the frames.
// Konda/4K rule: a glide key starts 20 f BEFORE the mid-shot still
// frame (dur 20), so the still shows the intended second framing.
// Mid-shot still frames: N04 f392, N06 f561, N13 f1179, N30 f2541.
export type V3 = [number, number, number];
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3,
  look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k,
  roll: a.roll + (b.roll - a.roll) * k,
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
/** push-in factor since f0: the subject grows ~rate per frame */
const pushK = (f: number, f0: number, rate: number) => Math.exp(-rate * Math.max(0, f - f0));
/** dolly push: camera slides toward the look point by factor k */
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });

// ---- shared framings (f, f0) -> Shot; f0 is the key's start frame ----
// N04 macro phone: wide room first, then a slow push-in so the phone
// fills ~70 percent of frame height while the bedroom still reads
// around it (window, clock, fan, bed corner).
const phoneA = (f: number, f0: number) => dolly([0, 1.35, 3.9], [0, 1.0, 0.5], pushK(f, f0, 0.001), { fov: 50 });
const phoneB = (f: number, f0: number) => dolly([0, 1.12, 3.25], [0, 1.0, 0.5], pushK(f, f0, 0.001), { fov: 48 });
// N06 macro phone, app opens: the camera arcs across the phone from
// the left while pushing in, so the feed state reads as a new beat,
// not the same frame as N04.
const phoneOpenA = (f: number, f0: number) => dolly([-0.4, 1.3, 3.8], [0, 1.0, 0.5], pushK(f, f0, 0.001), { fov: 50 });
const phoneOpenB = (f: number, f0: number) => dolly([0.18, 1.1, 3.25], [0, 1.0, 0.5], pushK(f, f0, 0.001), { fov: 48 });
// N13 medium warung: a centred push-in toward the pair, so the
// table, the two characters and the road behind them read in depth.
// FIX-N13: was a lateral tracking glide to the right (warungA x -0.8
// to warungB x 0.4) with the pair at x +/-1.15; at f1179 the camera
// sat at x 0.4, so Ujangkeju's centre was 20.7 deg off-axis against
// a ~15.3 deg horizontal half-FOV and he was half out of frame, and
// at the glide start the friend was out instead. A lateral track
// cannot keep both ends of a 2.3 m pair in a 1080x1920 frame. The
// push-in keeps the camera on the pair's centre line and the pair
// moved in to x +/-0.65, so both read head-to-waist above the table.
const warungA = (f: number, f0: number) => dolly([0, 1.5, 4.3], [0, 1.05, -0.6], pushK(f, f0, 0.001), { fov: 54 });
const warungB = (f: number, f0: number) => dolly([0, 1.35, 3.8], [0, 1.05, -0.6], pushK(f, f0, 0.001), { fov: 52 });
// N30 close-up: dolly-in plus a slow pan left, from the raised phone
// toward Ujangkeju, so the win and the winner share one moving shot.
const winA = (f: number, f0: number) => dolly([0.65, 1.5, 4.6], [-0.1, 1.1, -0.3], pushK(f, f0, 0.001), { fov: 52 });
const winB = (f: number, f0: number) => dolly([0.25, 1.3, 4.1], [-0.2, 1.15, -0.3], pushK(f, f0, 0.001), { fov: 50 });

// ---- BLOK KAMAR cameras (2026-12-10) ----
// Bedroom geometry the framings are built on: the floor mattress
// (kasur lantai) sits back-left, head at the wall, foot toward the
// camera (x -2.15..-0.45, z -2.5..-0.3, top y 0.18); a sitting
// figure on it is only ~1.10 m tall (crown at slot y + 1.10), so
// sitting shots use closer cameras than the same framing standing
// (standing figure 1.85 m). Standing shots put Ujangkeju at
// (0, 0, -0.6) like the warung pair; sitting shots put him at the
// mattress foot edge (-1.1, 0, -0.28), his legs hanging over the
// edge toward the camera, never inside the mattress. The desk with
// the receipt stacks (N47) is right of centre (x 1.7, z -1.0).
// Glide keys start 20 f before the mid still frame (Konda rule),
// dur 20, so the still shows the intended second framing.
// N01 close-up standing, hook: straight-on, eye level.
const bedCUA = (f: number, f0: number) => dolly([0, 1.55, 2.7], [0, 1.55, -0.6], pushK(f, f0, 0.001), { fov: 50 });
const bedCUB = (f: number, f0: number) => dolly([0.1, 1.5, 2.4], [0, 1.5, -0.6], pushK(f, f0, 0.001), { fov: 48 });
// N02 medium standing: a slow arc left to right, so the hook close-up
// and this medium read as different framings, not the same frame.
const bedMedA = (f: number, f0: number) => dolly([0.2, 1.45, 4.1], [0, 1.3, -0.6], pushK(f, f0, 0.001), { fov: 52 });
const bedMedB = (f: number, f0: number) => dolly([-0.15, 1.4, 3.7], [0, 1.3, -0.6], pushK(f, f0, 0.001), { fov: 50 });
// FIX-BLOKKAMAR2 (2026-12-10): closer still (was pos [-0.1, 1.45, 4.1],
// fov 52): the foreground slab filled the bottom ~30% and the
// subtitle covered the feet. At z 3.8 the slab top sits ~86% (14%),
// at the B key ~98% (a thin band only).
const bedWideA = (f: number, f0: number) => dolly([-0.05, 1.4, 3.8], [-1.05, 0.68, -1.05], pushK(f, f0, 0.001), { fov: 50 });
// FIX-BLOKKAMAR: tightened (was pos [0.1, 1.35, 3.9], fov 52) so the
// sitting character fills more of the frame and the lowered
// foreground slab stays ~15% of the bottom.
// FIX-BLOKKAMAR2: tighter still (was pos [0.1, 1.35, 3.6], fov 50):
// character ~38% of frame height (was ~23%), slab a thin band at
// the very bottom edge, feet below the subtitle band so
// "Kerjaannya" no longer covers them.
const bedWideB = (f: number, f0: number) => dolly([0.0, 1.3, 3.2], [-1.05, 0.7, -1.0], pushK(f, f0, 0.001), { fov: 48 });
// N05 close-up sitting up in bed: angled from the left so the
// bathroom door and the towel chair read in the background right,
// while the face stays large.
// FIX-BLOKKAMAR2 (2026-12-10): look lowered (was y 0.9) so the
// whole figure shifts ~9% up in frame: KDM clears the locked
// subtitle band ("mandi" covered the top of KDM), the stretched
// leg and the bedside phone come fully into frame, head still
// well clear of the top edge. Pose untouched (yawn + round palm).
const bedWakeA = (f: number, f0: number) => dolly([-1.7, 1.2, 2.3], [-0.8, 0.75, -0.9], pushK(f, f0, 0.001), { fov: 50 });
const bedWakeB = (f: number, f0: number) => dolly([-1.5, 1.15, 2.0], [-0.9, 0.68, -0.8], pushK(f, f0, 0.001), { fov: 48 });
// N07 close-up standing, jackpot: same distance as N01 but from the
// right, so the cut from N06 (macro) lands on a new angle.
const bedCUrA = (f: number, f0: number) => dolly([0.35, 1.55, 2.7], [0, 1.5, -0.6], pushK(f, f0, 0.001), { fov: 50 });
const bedCUrB = (f: number, f0: number) => dolly([0.15, 1.5, 2.4], [0, 1.5, -0.6], pushK(f, f0, 0.001), { fov: 48 });
// N08 medium sitting, wallet + receipts on the floor in front of the
// mattress: look low enough that the floor props read at the bottom.
// FIX (diag round 2): the first medium (z 3.9) let the foreground
// bed corner fill the bottom 30% and hid the wallet/receipts behind
// its far edge. Closer (z 3.0): the slab's near edge drops below the
// frame, its far edge sits ~15 deg below the look axis, and the
// receipts at his feet land ~21 deg below it, in frame.
// FIX (diag round 3): even at z 3.0 the flat receipts were unreadable
// (a floor plane seen at ~15 deg is a thin sliver) and the slab still
// took ~25%. High angle instead (camera y 1.8, look down at the
// floor): the receipts read as white rectangles from above, the slab
// shrinks to a thin band at the bottom edge, and the character stays
// ~32% of frame height. A high angle fits the defeated mood.
const bedSitMedA = (f: number, f0: number) => dolly([0, 1.85, 3.6], [-1.0, 0.5, -0.4], pushK(f, f0, 0.001), { fov: 52 });
const bedSitMedB = (f: number, f0: number) => dolly([0, 1.8, 3.2], [-1.0, 0.4, -0.3], pushK(f, f0, 0.001), { fov: 50 });
// N34 medium sitting, night: same bed as N08, a touch closer.
const bedNightMedA = (f: number, f0: number) => dolly([-0.5, 1.3, 3.3], [-1.0, 0.7, -0.5], pushK(f, f0, 0.001), { fov: 52 });
// FIX-BLOKKAMAR: modest tighten (was pos [-0.7, 1.25, 3.0], fov 50)
// so the shrug and the "0" phone fill the frame better.
const bedNightMedB = (f: number, f0: number) => dolly([-0.6, 1.25, 2.8], [-1.0, 0.65, -0.4], pushK(f, f0, 0.001), { fov: 50 });
// N35 medium sitting, phone on the mattress: look down a touch more
// so the flat phone on the bed reads beside the pointing hand.
// Same closer treatment as N08/N34 (diag round 2).
const bedDropA = (f: number, f0: number) => dolly([-0.4, 1.25, 3.4], [-1.0, 0.65, -0.8], pushK(f, f0, 0.001), { fov: 52 });
const bedDropB = (f: number, f0: number) => dolly([-0.6, 1.2, 2.9], [-1.0, 0.6, -0.7], pushK(f, f0, 0.001), { fov: 50 });
// N43 wide night, ringing phones: wide enough to hold the mattress
// (left) and the side table with the ringing phone (right) in one
// frame; the look point sits right of centre to keep the table in.
// FIX (diag round 2): the first wide (z 5.0, look x 0.5, fov 58)
// put Ujangkeju's centre exactly on the left frame edge, so only a
// sliver of him showed. Wider (fov 60), look recentered to x 0.1,
// and his slot moved to x -0.7 (still on the mattress): his left
// edge now sits ~0.17 m inside the frame and the table phone ~0.11 m
// inside the right edge.
// FIX-BLOKKAMAR2 (2026-12-10): pushed in hard (was pos [0.4, 1.5,
// 4.7] / [0.25, 1.45, 4.4], fov 58): character was ~21% of frame
// with ~30% empty floor below, a red slab corner at bottom-left
// and a purple sky band over the wall top (wall top y 4.2). At
// z 3.3-3.7, fov 50-51, look y ~1.2: character ~39% tall, feet
// ~90% (floor band ~10%), top ray stays under the wall top so no
// sky shows, foreground slab drops below the bottom edge.
// Trade-off, measured: the wall clock (1.9, 2.7) and the
// side-table phone fall out of this tighter frame; the big leaning
// PINJOL phone in front of him stays big, lit and glowing, and the
// clock itself is unchanged (still a real clock in N02/N47).
const bedRingWideA = (f: number, f0: number) => dolly([0.3, 1.5, 3.7], [-0.25, 1.22, -1.05], pushK(f, f0, 0.001), { fov: 51 });
// FIX-BLOKKAMAR: brought closer and narrower (was pos [0.3, 1.45,
// 4.7], fov 60): the character was a small figure at the left edge
// with a third of empty floor below. The slot moved to x -0.45 and
// the floor phone is now big and leaning, so the wide holds both.
// FIX-BLOKKAMAR2: see bedRingWideA note above.
const bedRingWideB = (f: number, f0: number) => dolly([0.2, 1.5, 3.3], [-0.3, 1.18, -1.0], pushK(f, f0, 0.001), { fov: 50 });
// N46 close-up standing, dusk: from the left, mirroring N07's right.
const bedCUlA = (f: number, f0: number) => dolly([-0.3, 1.55, 2.6], [0, 1.5, -0.6], pushK(f, f0, 0.001), { fov: 50 });
const bedCUlB = (f: number, f0: number) => dolly([-0.1, 1.5, 2.3], [0, 1.5, -0.6], pushK(f, f0, 0.001), { fov: 48 });
// N47 medium at the desk: character left of centre, desk with the two
// receipt stacks right of him, both in frame.
// FIX (diag round 2): the first medium (z 3.7, look x 1.05) cut the
// big stack in half at the right frame edge. Pulled back (z 4.2),
// look x 1.0, and his slot moved to x 0.7 (still in front of the
// desk's left end): his left edge sits ~0.31 m inside the frame and
// the big stack's right edge ~0.23 m inside it.
// FIX-BLOKKAMAR2 (2026-12-10): tighter still (was pos [0.9, 1.4,
// 4.2] / [0.9, 1.3, 3.9], fov 52): feet were ~79% with ~30% empty
// floor below and the character small. At z 3.4-3.7, fov 50-51:
// feet ~84% (floor band ~16%), no sky over the wall top, big
// stack right edge ~0.18 m inside the frame, desk right leg out
// of frame (acceptable: the desk reads as extending past it).
const bedDeskA = (f: number, f0: number) => dolly([0.85, 1.32, 3.7], [1.05, 1.12, -0.9], pushK(f, f0, 0.001), { fov: 51 });
// FIX-BLOKKAMAR: pulled in (was pos [0.9, 1.35, 4.2], look y 1.0)
// so the layered receipt stacks on the desk fill the frame with
// the character, instead of reading as white cubes at the edge.
// FIX-BLOKKAMAR2: see bedDeskA note above.
const bedDeskB = (f: number, f0: number) => dolly([0.85, 1.28, 3.4], [1.1, 1.15, -0.9], pushK(f, f0, 0.001), { fov: 50 });
// N48 close-up standing, loop: straight-on like N01, so the loop
// back to the hook reads as the same face.
const bedLoopA = (f: number, f0: number) => dolly([0, 1.55, 2.5], [0, 1.5, -0.6], pushK(f, f0, 0.001), { fov: 50 });
const bedLoopB = (f: number, f0: number) => dolly([0.05, 1.5, 2.25], [0, 1.5, -0.6], pushK(f, f0, 0.001), { fov: 48 });

const CAMS: Record<string, Key[]> = {
  N01: [{ f: 0, s: (f) => bedCUA(f, 0) }, { f: 38, dur: 20, s: (f) => bedCUB(f, 38) }],
  N02: [{ f: 117, s: (f) => bedMedA(f, 117) }, { f: 154, dur: 20, s: (f) => bedMedB(f, 154) }],
  N03: [{ f: 233, s: (f) => bedWideA(f, 233) }, { f: 270, dur: 20, s: (f) => bedWideB(f, 270) }],
  N04: [{ f: 349, s: (f) => phoneA(f, 349) }, { f: 372, dur: 20, s: (f) => phoneB(f, 372) }],
  N05: [{ f: 436, s: (f) => bedWakeA(f, 436) }, { f: 458, dur: 20, s: (f) => bedWakeB(f, 458) }],
  N06: [{ f: 521, s: (f) => phoneOpenA(f, 521) }, { f: 541, dur: 20, s: (f) => phoneOpenB(f, 541) }],
  N07: [{ f: 602, s: (f) => bedCUrA(f, 602) }, { f: 634, dur: 20, s: (f) => bedCUrB(f, 634) }],
  N08: [{ f: 707, s: (f) => bedSitMedA(f, 707) }, { f: 735, dur: 20, s: (f) => bedSitMedB(f, 735) }],
  N13: [{ f: 1147, s: (f) => warungA(f, 1147) }, { f: 1159, dur: 20, s: (f) => warungB(f, 1159) }],
  N30: [{ f: 2486, s: (f) => winA(f, 2486) }, { f: 2521, dur: 20, s: (f) => winB(f, 2521) }],
  N34: [{ f: 2842, s: (f) => bedNightMedA(f, 2842) }, { f: 2855, dur: 20, s: (f) => bedNightMedB(f, 2855) }],
  N35: [{ f: 2909, s: (f) => bedDropA(f, 2909) }, { f: 2918, dur: 20, s: (f) => bedDropB(f, 2918) }],
  N43: [{ f: 3536, s: (f) => bedRingWideA(f, 3536) }, { f: 3550, dur: 20, s: (f) => bedRingWideB(f, 3550) }],
  N46: [{ f: 3839, s: (f) => bedCUlA(f, 3839) }, { f: 3875, dur: 20, s: (f) => bedCUlB(f, 3875) }],
  N47: [{ f: 3952, s: (f) => bedDeskA(f, 3952) }, { f: 3991, dur: 20, s: (f) => bedDeskB(f, 3991) }],
  N48: [{ f: 4072, s: (f) => bedLoopA(f, 4072) }, { f: 4105, dur: 20, s: (f) => bedLoopB(f, 4105) }],
};
// Placeholder framing for shots not built yet: a slow push-in on the
// bedroom set. Never claimed as a built shot.
const DEFAULT_KEYS: Key[] = [
  { f: 0, s: (f) => dolly([0, 1.3, 3.6], [0, 1.0, 0], pushK(f, 0, 0.001), { fov: 50 }) },
];
export const camAt = (id: string, f: number): Cam => run(CAMS[id] ?? DEFAULT_KEYS, f);
/** frame at which the current key's move has finished (for picking views per key, not per frame) */
export const keyEnd = (id: string, f: number) => {
  let e = 0;
  for (const k of CAMS[id] ?? DEFAULT_KEYS) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};
export const D0 = 0; // ground plane y
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => {
  const u = clamp01(x);
  return u * u * (3 - 2 * u);
};
/** Symmetric smootherstep (6t^5 - 15t^4 + 10t^3) for camera glides:
 *  zero velocity at both ends, so a glide starts and lands softly. */
export const glide = (x: number) => {
  const u = clamp01(x);
  return u * u * u * (u * (u * 6 - 15) + 10);
};
/** Idle breathing: a slow scale pulse, 3 s period, amplitude 0.8%. */
export const breathe = (f: number, seed: number) => 1 + 0.008 * Math.sin((f / 30) * (Math.PI * 2 / 3) + seed);
/** Roles and poses of the original cast (people.ts ROLES / POSE).
 *  ujangkeju = black long-sleeve KDM shirt from N01 to the end
 *  (FIX-KDM 2026-12-10, wowo: plain shirt never appears in this
 *  video); ujangkejuPlain = the same person, plain olive-khaki
 *  shirt, kept as a legacy role but no longer staged anywhere;
 *  tetangga = the friend in the checkered shirt and brown cap. */
export type CharRole = "ujangkeju" | "ujangkejuPlain" | "janda" | "tetangga";
export type CharPose =
  | "ngambek" | "phone" | "shout" | "walk" | "proud" | "fish" | "tap" | "peek" | "wise" | "hangup"
  | "trudge" | "stand" | "smile" | "kneel" | "wedding" | "pockets" | "foto" | "porch" | "point"
  | "ask" | "wiseUp" | "nod" | "dismiss" | "startle" | "hope" | "cheer" | "sweet" | "scheme"
  | "pointPhone" | "laugh" | "tilt" | "basket" | "carry" | "show" | "amused" | "phoneHip" | "phoneListen"
  | "lounge" | "wake" | "chest" | "sitPhone" | "shrugPhone" | "dropPhone" | "watch" | "pointTable" | "pointZero";

/** DOF focus per shot (cInf = blur-disc radius in px at 1080x1920
 *  for things at infinity; 0 = all sharp). Values follow the shipped
 *  Majapahit story.ts: cInf 6 on close-ups, 0 on wides and maps
 *  (the painted bible table lists 12-14 for CU, but the shipped old
 *  code that passed QA uses 5-6, so 5-6 is what this build uses).
 *  Entries without a focus fall back to the world target (the shot
 *  look point) in Omongannya.tsx. The four test shots plus the 12
 *  blok kamar shots carry a fixed focus; the rest of the 51-shot
 *  board resolves to the default phone focus until their own
 *  cameras are built. */
const DOF: { f: number; cInf: number; dur?: number; focus?: () => [number, number, number] }[] = [
  { f: 0, cInf: 5, focus: () => [0, 1.55, -0.6] }, // N01 close-up head
  { f: 117, cInf: 5, focus: () => [0, 1.3, -0.6] }, // N02 medium
  { f: 233, cInf: 0, focus: () => [-1.1, 0.7, -0.5] }, // N03 wide, all sharp
  { f: 349, cInf: 5, focus: () => [0, 1.0, 0.5] }, // N04 macro phone
  { f: 436, cInf: 5, focus: () => [-1.1, 0.95, -0.4] }, // N05 close-up in bed
  { f: 521, cInf: 5, focus: () => [0, 1.0, 0.5] }, // N06 macro phone
  { f: 602, cInf: 5, focus: () => [0, 1.5, -0.6] }, // N07 close-up head
  { f: 707, cInf: 5, focus: () => [-1.1, 0.75, -0.4] }, // N08 sitting on mattress
  { f: 1147, cInf: 5, focus: () => [0, 1.1, -0.6] }, // N13 warung pair
  { f: 1212, cInf: 5 },
  { f: 2486, cInf: 6, focus: () => [-0.75, 1.65, -0.4] }, // N30 Ujangkeju head
  { f: 2597, cInf: 5 },
  { f: 2842, cInf: 5, focus: () => [-1.1, 0.75, -0.4] }, // N34 sitting, night
  { f: 2909, cInf: 5, focus: () => [-0.8, 0.5, -0.9] }, // N35 phone on mattress
  { f: 3536, cInf: 0, focus: () => [-1.1, 0.7, -0.5] }, // N43 wide night, all sharp
  { f: 3839, cInf: 5, focus: () => [0, 1.5, -0.6] }, // N46 close-up head
  { f: 3952, cInf: 5, focus: () => [1.0, 1.0, -0.8] }, // N47 desk + stacks
  { f: 4072, cInf: 5, focus: () => [0, 1.5, -0.6] }, // N48 close-up head
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export const focusAt = (id: string, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus() : camAt(id, f).look;
};
