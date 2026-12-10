// "Omongannya Miliaran, Tapi Hidupnya Dikejar Tagihan?" (INFOIN AJA)
// 147.48 s LOCKED from wowo's Kira VO, 4424 f @ 30 fps, 1080x1920.
// Frame table HYBRID v3, LOCKED FROM WHISPER (LOCKED_TIMING.md):
// VO 143.7 s file, 24 kHz, decoded to 16 kHz for Whisper; first word
// Kalian 0.00 s, last word komentar. ends 143.48 s. Subtitle words in
// words.ts (340 script words, DP-aligned to Whisper).
// Test build: N04, N06, N13, N30 are fully built in world.tsx, and
// BLOK KAMAR (2026-12-10) built N01, N02, N03, N05, N07, N08, N34,
// N35, N43, N46, N47, N48. BLOK TERAS/JALAN (2026-12-10) built N09,
// N10, N11, N12, N15, N37, N38, N39, N41, N42, N49, N50. BLOK
// HP/PINJOL (2026-12-10) built N16, N17, N18, N19, N20, N21, N29,
// N31, N32, N33, N40, N45. Every other shot still renders the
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

/** BLOK TERAS/JALAN (built 2026-12-10, wowo "gas kelarin semuanya"
 *  phase 2): the 12 terrace/street shots that were still
 *  placeholders: N09, N10, N11, N12, N15, N37, N38, N39, N41, N42,
 *  N49, N50. Mid frame = (a + b) / 2 from LOCKED_TIMING.md v3.
 *  Subtitle word at the mid, from words.ts (script words, Whisper
 *  times); a null means the mid lands in a Whisper inter-word gap,
 *  not a layering bug. N10 f918: gap between "kerja," (ends 30.56 s)
 *  and "jawabannya" (starts 30.80 s). N11 f1011: gap between
 *  "bisnis." (ends 33.24 s) and "Bisnis" (starts 34.10 s). */
export const BLOK_TERAS_SHOTS: TestShot[] = [
  { id: "N09", midFrame: 841, midSeconds: 28.03, subtitleWordAtMid: "uang", subject: "Medium Ujangkeju kaos KDM di pagar bambu, senyum paksa, tangan tetangga serahkan uang tipis, topi di tangan" },
  { id: "N10", midFrame: 918, midSeconds: 30.6, subtitleWordAtMid: null, subject: "Close-up Ujangkeju kaos KDM angkat bahu dan geleng, tetangga blur di latar" },
  { id: "N11", midFrame: 1011, midSeconds: 33.7, subtitleWordAtMid: null, subject: "Medium Ujangkeju kaos KDM di teras, satu tangan di saku, satu tangan angkat bahu, senyum pede" },
  { id: "N12", midFrame: 1104, midSeconds: 36.8, subtitleWordAtMid: "rekening", subject: "Close-up Ujangkeju kaos KDM tunjuk kamera, alis naik, senyum kecil" },
  { id: "N15", midFrame: 1327, midSeconds: 44.23, subtitleWordAtMid: "katanya", subject: "Medium jalan kampung, teman tagih utang, Ujangkeju angkat bahu tunjuk HP" },
  { id: "N37", midFrame: 3064, midSeconds: 102.13, subtitleWordAtMid: "kalau", subject: "Wide senja jalan kampung, tetangga di pagar menoleh, penagih jauh berjalan mendekat" },
  { id: "N38", midFrame: 3139, midSeconds: 104.63, subtitleWordAtMid: "utang.", subject: "Medium senja penagih di pagar pegang kertas tagihan, tetangga sodorkan kertas tawaran kerja, gorden jendela bergoyang" },
  { id: "N39", midFrame: 3239, midSeconds: 107.97, subtitleWordAtMid: "bantu", subject: "Medium Ujangkeju duduk di teras angkat bahu dua kali, ibu di pintu bawa sapu, tetangga di pagar" },
  { id: "N41", midFrame: 3431, midSeconds: 114.37, subtitleWordAtMid: "setinggi", subject: "Close-up senja Ujangkeju tunjuk tinggi ke langit, satu tangan ke tanah" },
  { id: "N42", midFrame: 3500, midSeconds: 116.67, subtitleWordAtMid: "serendah", subject: "Close-up senja Ujangkeju tunjuk ke bawah ke tanah, angguk dua kali" },
  { id: "N49", midFrame: 4210, midSeconds: 140.33, subtitleWordAtMid: "miliaran,", subject: "Medium senja Ujangkeju di teras buka telapak tangan, tunjuk ke bawah dua kali, penagih lewat jauh di latar blur" },
  { id: "N50", midFrame: 4272, midSeconds: 142.4, subtitleWordAtMid: "Tulis", subject: "Medium senja Ujangkeju tunjuk ke bawah ke kolom komentar, angguk" },
];

/** BLOK HP/PINJOL (built 2026-12-10, wowo "gas kelarin semuanya"
 *  phase 3): the 12 phone/pinjol shots that were still
 *  placeholders: N16, N17, N18, N19, N20, N21, N29, N31, N32,
 *  N33, N40, N45. Mid frame = (a + b) / 2 from LOCKED_TIMING.md v3
 *  (floor). Subtitle word at the mid, from words.ts (script words,
 *  Whisper times); a null means the mid lands in a Whisper
 *  inter-word gap, not a layering bug. N17 f1522: gap between
 *  "teman," (ends 50.52 s) and "dia" (starts 50.74 s). N40 f3346:
 *  gap between "judi," (ends 111.46 s) and "tangannya" (starts
 *  111.72 s). */
export const BLOK_HP_SHOTS: TestShot[] = [
  { id: "N16", midFrame: 1417, midSeconds: 47.23, subtitleWordAtMid: "nomor", subject: "Close-up Ujangkeju kaos KDM, HP chat WA teman + tombol BLOKIR, senyum lega" },
  { id: "N17", midFrame: 1522, midSeconds: 50.73, subtitleWordAtMid: null, subject: "Medium malam Ujangkeju duduk di kasur, HP formulir pinjol DISETUJUI, tunjuk dompet kosong" },
  { id: "N18", midFrame: 1620, midSeconds: 54.0, subtitleWordAtMid: "aplikasi", subject: "Macro layar HP dua aplikasi pinjol generik, satu BELUM LUNAS, satu BARU" },
  { id: "N19", midFrame: 1700, midSeconds: 56.67, subtitleWordAtMid: "buat", subject: "Close-up malam Ujangkeju kaos KDM, jari memutar dua kali, senyum yakin" },
  { id: "N20", midFrame: 1771, midSeconds: 59.03, subtitleWordAtMid: "uangnya", subject: "Macro layar HP transfer 500.000 MASUK dari PINJOL" },
  { id: "N21", midFrame: 1842, midSeconds: 61.4, subtitleWordAtMid: "tanpa", subject: "Close-up malam Ujangkeju kaos KDM, HP saldo nol, wajah datar, angkat bahu" },
  { id: "N29", midFrame: 2447, midSeconds: 81.57, subtitleWordAtMid: "server", subject: "Close-up malam Ujangkeju kaos KDM, HP layar KALAH di tangan kiri, tunjuk ke atas" },
  { id: "N31", midFrame: 2641, midSeconds: 88.03, subtitleWordAtMid: "strategi", subject: "Medium malam Ujangkeju angkat HP tinggi seperti piala, tunjuk dada sendiri" },
  { id: "N32", midFrame: 2734, midSeconds: 91.13, subtitleWordAtMid: "ribu.", subject: "Close-up malam Ujangkeju tunjuk angka 500.000 di layar HP, dompet di latar" },
  { id: "N33", midFrame: 2811, midSeconds: 93.7, subtitleWordAtMid: "deposit", subject: "Close-up malam Ujangkeju ketuk tombol DEPOSIT, tunjuk dompet" },
  { id: "N40", midFrame: 3346, midSeconds: 111.53, subtitleWordAtMid: null, subject: "Macro tangan Ujangkeju ketuk tombol ISI SALDO tiga kali cepat, saldo naik" },
  { id: "N45", midFrame: 3779, midSeconds: 125.97, subtitleWordAtMid: "mencari", subject: "Close-up malam Ujangkeju kaos KDM, HP pola kemenangan, mata ikuti pola" },
];

/** BLOK WARUNG (built 2026-12-10, wowo "gas kelarin semuanya"
 *  phase 4): the 9 warung kopi shots that were still placeholders:
 *  N14, N22, N23, N24, N25, N26, N27, N28, N44. Mid frame = (a + b) / 2
 *  from LOCKED_TIMING.md v3 (floor). Subtitle word at the mid, from
 *  words.ts (script words, Whisper times), verified programmatically
 *  before writing this table; a null means the mid lands in a
 *  Whisper inter-word gap, not a layering bug. N14 f1251: gap between
 *  "nggak?" (ends 41.54 s) and "Besok" (starts 41.96 s). N22 f1925:
 *  gap between "nongkrong." (ends 63.98 s) and "Ceritanya" (starts
 *  64.34 s). N44 f3662: gap between "hari," (ends 121.80 s) and
 *  "teman-temannya" (starts 122.22 s). N26 "sama" (74.64-74.74 s)
 *  ends 0.01 s after the mid, so the word still shows at f2242. */
export const BLOK_WARUNG_SHOTS: TestShot[] = [
  { id: "N14", midFrame: 1251, midSeconds: 41.7, subtitleWordAtMid: null, subject: "Close-up warung Ujangkeju kaos KDM telapak tangan memelas pinjam uang, teman pegang uang gajian" },
  { id: "N22", midFrame: 1925, midSeconds: 64.17, subtitleWordAtMid: null, subject: "Wide warung Ujangkeju kaos KDM sombong cerita sampai luar negeri, dua teman dengarkan di meja" },
  { id: "N23", midFrame: 2011, midSeconds: 67.03, subtitleWordAtMid: "investasi,", subject: "Medium warung Ujangkeju kaos KDM jelaskan investasi dan bisnis properti, teman dengarkan" },
  { id: "N24", midFrame: 2081, midSeconds: 69.37, subtitleWordAtMid: "beli", subject: "Close-up warung Ujangkeju kaos KDM pegang setir mobil sport, senyum lebar bermimpi" },
  { id: "N25", midFrame: 2163, midSeconds: 72.1, subtitleWordAtMid: "sendiri,", subject: "Medium warung Ujangkeju kaos KDM hitung rencana rumah sendiri mobil sendiri, teman dengarkan" },
  { id: "N26", midFrame: 2242, midSeconds: 74.73, subtitleWordAtMid: "sama", subject: "Close-up warung Ujangkeju kaos KDM tangan berdoa umrah sama keluarga, tumpukan struk di meja" },
  { id: "N27", midFrame: 2305, midSeconds: 76.83, subtitleWordAtMid: "punya", subject: "Medium warung teman tunjuk Ujangkeju tanya aset apa, Ujangkeju angkat bahu, struk di meja" },
  { id: "N28", midFrame: 2373, midSeconds: 79.1, subtitleWordAtMid: "cicilan.", subject: "Close-up warung Ujangkeju kaos KDM senyum dipaksakan tangan di saku, jawabannya cuma cicilan, sisi meja kosong" },
  { id: "N44", midFrame: 3662, midSeconds: 122.07, subtitleWordAtMid: null, subject: "Medium warung malam Ujangkeju duduk tatap HP berdering PINJOL di meja, dua teman berjalan menjauh" },
];

/** BLOK AKHIR (built 2026-12-10, wowo "gas kelarin semuanya" final
 *  phase): the last 2 shots: N36 kitchen + mother, N51 end card.
 *  Mid frame = (a + b) / 2 from LOCKED_TIMING.md v3 (floor).
 *  Subtitle word at the mid, from words.ts (script words, Whisper
 *  times). N36 f3001 (100.03 s): "bosan" (99.60-100.04 s) shows.
 *  N51 has no VO at all (143.48-147.48 s, end card text is a DOM
 *  overlay in Omongannya.tsx, not a subtitle word), so null. */
export const BLOK_AKHIR_SHOTS: TestShot[] = [
  { id: "N36", midFrame: 3001, midSeconds: 100.03, subtitleWordAtMid: "bosan", subject: "Medium dapur Ujangkeju kaos KDM duduk di kursi menunduk, ibu di pintu dapur tangan di pinggang bosan dengar janji, uap panci naik" },
  { id: "N51", midFrame: 4363, midSeconds: 145.43, subtitleWordAtMid: null, subject: "Wide senja rumah Ujangkeju dari jalan, HP dan struk utang di meja teras, teks akhir judul + ajakan komentar + mark INFOIN AJA" },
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
// ---- BLOK WARUNG cameras (2026-12-10) ----
// Warung geometry the framings are built on (world.tsx): table top
// y 0.78 at z -0.25..0.85, front panel z 0.88, stools front z 1.25,
// glasses at x +/-1.0 on the table, back wall z -2.6, roof y 3.4.
// Characters stand behind the table at z -0.6 (their lower bodies
// hide behind the solid front panel, the FIX-MEJA2 lesson: never
// stage a character inside the table depth). Every subject stays
// within ~+-15 deg of the view axis (horizontal half-FOV ~15 deg,
// FIX-TERAS1): close-ups sit 2.8-3.3 m out, mediums 3.6-4.2 m,
// the N22 wide 4.8-5.2 m, N44 from the left so the empty foreground
// stool and both departing friends share the frame. Glide keys start
// 20 f before the mid still frame (Konda rule), dur 20.
// N14 close-up, pleading palm: slightly from the right so the
// pleading hand reaches toward the friend with the pay money.
const warungCU14A = (f: number, f0: number) => dolly([0.35, 1.5, 3.3], [0.15, 1.2, -0.6], pushK(f, f0, 0.001), { fov: 50 });
const warungCU14B = (f: number, f0: number) => dolly([0.2, 1.45, 3.0], [0.15, 1.2, -0.6], pushK(f, f0, 0.001), { fov: 48 });
// N22 wide, the boast: far back so Ujangkeju centre and both friends
// at x +/-1.0 stay inside the cone, roof + string lights + road read.
const warungWideA = (f: number, f0: number) => dolly([0, 1.6, 5.2], [0, 1.1, -0.6], pushK(f, f0, 0.001), { fov: 54 });
const warungWideB = (f: number, f0: number) => dolly([0, 1.55, 4.8], [0, 1.1, -0.6], pushK(f, f0, 0.001), { fov: 52 });
// N23 medium, investments: from the left, so the explaining hand
// rises on the open side and the listening friend sits right.
const warungMed23A = (f: number, f0: number) => dolly([-0.6, 1.5, 4.2], [0, 1.1, -0.6], pushK(f, f0, 0.001), { fov: 52 });
const warungMed23B = (f: number, f0: number) => dolly([-0.4, 1.45, 3.8], [0, 1.1, -0.6], pushK(f, f0, 0.001), { fov: 50 });
// N24 close-up, sports car dream: straight-on, tight, so the
// steering-wheel hands and the big grin fill the frame.
const warungCU24A = (f: number, f0: number) => dolly([0, 1.5, 3.1], [0, 1.2, -0.6], pushK(f, f0, 0.001), { fov: 48 });
const warungCU24B = (f: number, f0: number) => dolly([0, 1.45, 2.8], [0, 1.2, -0.6], pushK(f, f0, 0.001), { fov: 46 });
// N25 medium, the list: from the right, mirroring N23, so the two
// medium beats read as different angles, not the same frame.
const warungMed25A = (f: number, f0: number) => dolly([0.4, 1.5, 4.2], [0, 1.1, -0.6], pushK(f, f0, 0.001), { fov: 52 });
const warungMed25B = (f: number, f0: number) => dolly([0.2, 1.45, 3.8], [0, 1.1, -0.6], pushK(f, f0, 0.001), { fov: 50 });
// N26 close-up, umrah prayer: slightly from the left, so the receipt
// stacks on the table read at the bottom of frame beside his hands.
const warungCU26A = (f: number, f0: number) => dolly([-0.25, 1.5, 3.1], [0, 1.25, -0.6], pushK(f, f0, 0.001), { fov: 48 });
const warungCU26B = (f: number, f0: number) => dolly([-0.1, 1.45, 2.8], [0, 1.25, -0.6], pushK(f, f0, 0.001), { fov: 46 });
// N27 medium, "punya aset apa": from the right, the pointing friend
// on the open side, Ujangkeju shrugging left, stacks on the table.
const warungMed27A = (f: number, f0: number) => dolly([0.3, 1.5, 4.0], [0.05, 1.1, -0.6], pushK(f, f0, 0.001), { fov: 52 });
const warungMed27B = (f: number, f0: number) => dolly([0.1, 1.45, 3.6], [0.05, 1.1, -0.6], pushK(f, f0, 0.001), { fov: 50 });
// N28 close-up, the punchline: slightly from the right, Ujangkeju
// left of centre so the empty right side of the table (untouched
// glass, no friend) reads beside his forced smile.
const warungCU28A = (f: number, f0: number) => dolly([0.35, 1.5, 3.2], [-0.1, 1.2, -0.6], pushK(f, f0, 0.001), { fov: 48 });
const warungCU28B = (f: number, f0: number) => dolly([0.2, 1.45, 2.9], [-0.1, 1.2, -0.6], pushK(f, f0, 0.001), { fov: 46 });
// N44 medium, friends leaving: from the left, so the empty foreground
// stool (left edge), Ujangkeju at the table, the ringing phone and
// both friends walking right share one frame; the look stays between
// Ujangkeju and the friends so nobody crosses the ~15 deg edge.
const warungLeaveA = (f: number, f0: number) => dolly([-1.6, 1.55, 4.6], [0.2, 1.05, -0.3], pushK(f, f0, 0.001), { fov: 54 });
const warungLeaveB = (f: number, f0: number) => dolly([-1.4, 1.5, 4.2], [0.2, 1.05, -0.3], pushK(f, f0, 0.001), { fov: 52 });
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

// ---- BLOK TERAS/JALAN cameras (2026-12-10) ----
// Teras world layout (world.tsx): house wall z -2.2, terrace floor
// z -2.2..0.7 (top y 0.18), steps z 0.7..1.15, yard z 1.15..2.2,
// woven bamboo fence z 2.2 (top y 0.85), dirt street z 2.2..5.2
// running along x, far houses/treeline z 8..12. Street shots use a
// diagonal camera from the +x side looking down the road (-x), so a
// motor or a debt collector far down the street stays inside the
// narrow 1080x1920 cone; a straight-on street camera would push
// anything far to the side out of frame.
// FIX-TERAS1 (2026-12-10): horizontal half-FOV is ~15 deg, not
// ~38-41 deg (tan(h) = tan(vertical half) x aspect 0.5625), so
// frame width at distance d is ~0.52 x d (fov 50). Close terrace
// cameras pulled back to ~3.5-4.8 m so characters read 50-60% of
// frame height, and every important character/prop moved within
// ~+-15 deg of the view axis. N09 Ujangkeju to solid fence x -1.6;
// N10 neighbour to (1.1, 0.18, -1.5); N15 Ujangkeju (-0.2, 0, 1.6)
// friend (-2.1, 0, 1.4), camera back to 4.8 m; N37 camera back to
// 4.8 m, penagih path x -4.5 to -3.2, neighbour (-1.8, 0, 1.9);
// N38 camera to 6.5 m frontal, penagih (0.8, 0, 2.2), tetangga
// (1.4, 0, 2.2) mirrored; N39 Ujangkeju sits on the terrace floor
// (0.2, 0.18, -0.3), ibu (0.7, 0.18, -1.2), neighbour dropped;
// N41/N42 Ujangkeju to the yard (0.3, 0, 1.6), N41 low camera up
// at the sky, N42 higher camera down at the ground; N49 penagih
// N49 penagih path 1.8 to 1.0, N50 path 1.8 to 1.2 (FIX-TERAS2: was 1.0 to 0.2,
// the collector ended up hidden behind Ujangkeju). FIX-TERAS3 (2026-12-10,
// run #2 QA: only N50 failed 7.0, collector half-cut at the left frame
// edge): shifting x alone cannot work, the collector at z 3.8 sits ~14.5 deg
// off-axis against a ~14.7 deg horizontal half-FOV, so his body already
// crosses the edge; and moving his path to z 2.2-2.6 would hide his legs
// behind the 0.85 m fence (sightline over the fence top is only y ~0.8
// at z 2.4). The fix is a pure look rotation of the N50-only cameras:
// terasBackC/D look moves +x 0.2 to 0.48 (about +4.6 deg), camera x stays
// 0/0.2. Camera translation was tried first and REJECTED: translating the
// camera +x shifts the near Ujangkeju (+11 deg) far more than the far
// collector (+6 deg), so Ujangkeju ended up half-cut at the right edge
// instead. With the pure rotation both land fully in frame (collector
// ~-9 deg, Ujangkeju ~+5 deg off-axis, ~2 deg margin each side) and the
// path 1.6 to 1.2 keeps him clear of Ujangkeju at the end of the shot.
// N49 (A/B) untouched, it passed at 8.0.
// N09 medium at the fence: camera on the street side, the woven
// fence (0.85 m) crosses the frame at his waist, so he reads
// waist-up leaning at the fence; the sightline to his waist clears
// the fence top (1.11 m at the fence plane), the knees hide behind
// it, which is the natural fence lean, not a clipping bug.
const terasFenceA = (f: number, f0: number) => dolly([-1.2, 1.55, 4.6], [-1.6, 1.0, 1.6], pushK(f, f0, 0.001), { fov: 52 });
const terasFenceB = (f: number, f0: number) => dolly([-1.4, 1.45, 4.1], [-1.6, 1.0, 1.6], pushK(f, f0, 0.001), { fov: 50 });
// N10 close-up shrug: straight-on to the terrace, neighbour blurred
// at the house wall behind him (DOF focus on Ujangkeju).
const terasCUA = (f: number, f0: number) => dolly([-1.5, 1.5, 3.8], [0, 1.15, -0.3], pushK(f, f0, 0.001), { fov: 50 });
const terasCUB = (f: number, f0: number) => dolly([-1.3, 1.45, 3.4], [0, 1.15, -0.3], pushK(f, f0, 0.001), { fov: 48 });
// N11 medium on the terrace: pedestal fan turns in the blurred
// background right, window curtain sways left.
// FIX-TERAS2: closer (was 4.2/3.8 m): the old framing left ~40-55%
// of the frame as bare cream wall above the character.
const terasMedA = (f: number, f0: number) => dolly([-1.3, 1.45, 3.8], [0, 1.1, -0.3], pushK(f, f0, 0.001), { fov: 52 });
const terasMedB = (f: number, f0: number) => dolly([-1.1, 1.4, 3.5], [0, 1.1, -0.3], pushK(f, f0, 0.001), { fov: 50 });
// N12 close-up point at camera.
const terasPointA = (f: number, f0: number) => dolly([-1.2, 1.5, 3.4], [0, 1.1, -0.3], pushK(f, f0, 0.001), { fov: 48 });
const terasPointB = (f: number, f0: number) => dolly([-1.0, 1.45, 3.0], [0, 1.1, -0.3], pushK(f, f0, 0.001), { fov: 46 });
// N15 medium on the street: diagonal down the road, Ujangkeju near
// (right), friend further down the road (left), motor far at the
// end of the street inside the cone.
const terasStreetA = (f: number, f0: number) => dolly([3.2, 1.6, 5.2], [-0.5, 1.0, 1.5], pushK(f, f0, 0.001), { fov: 52 });
const terasStreetB = (f: number, f0: number) => dolly([2.8, 1.6, 4.8], [-0.5, 1.0, 1.5], pushK(f, f0, 0.001), { fov: 50 });
// N37 wide dusk: diagonal down the road, neighbour at the fence
// near (44% of frame height), debt collector far down the road at
// scale 0.6 (~14% of frame height, DOF-blurred).
const terasWideA = (f: number, f0: number) => dolly([3.2, 1.9, 5.2], [-1.8, 1.0, 2.2], pushK(f, f0, 0.001), { fov: 54 });
const terasWideB = (f: number, f0: number) => dolly([2.9, 1.85, 4.8], [-1.8, 1.0, 2.2], pushK(f, f0, 0.001), { fov: 52 });
// N38 medium dusk: frontal from the street, debt collector at the
// fence centre-left with the bill paper, neighbour mirrored at the
// fence centre-right, window curtain and leaning broom behind.
const terasBillA = (f: number, f0: number) => dolly([1.2, 1.7, 6.8], [0.8, 1.05, 2.2], pushK(f, f0, 0.001), { fov: 52 });
const terasBillB = (f: number, f0: number) => dolly([1.0, 1.7, 6.5], [0.8, 1.05, 2.2], pushK(f, f0, 0.001), { fov: 50 });
// N39 medium, two people: street-side camera, Ujangkeju sitting
// on the terrace floor centre, ibu at the door right with the
// broom (FIX-TERAS1: neighbour dropped, he was out of frame).
const terasThreeA = (f: number, f0: number) => dolly([0, 1.6, 4.0], [0, 1.05, -0.5], pushK(f, f0, 0.001), { fov: 54 });
const terasThreeB = (f: number, f0: number) => dolly([0, 1.55, 3.6], [0, 1.05, -0.5], pushK(f, f0, 0.001), { fov: 52 });
// N41 close-up, hand to the sky: camera low looking up, so the roof
// edge and a strip of dusk sky with clouds sit above his raised hand.
const terasSkyA = (f: number, f0: number) => dolly([0.3, 0.75, 5.8], [0.3, 1.6, 1.6], pushK(f, f0, 0.001), { fov: 50 });
const terasSkyB = (f: number, f0: number) => dolly([0.3, 0.7, 5.5], [0.3, 1.6, 1.6], pushK(f, f0, 0.001), { fov: 48 });
// N42 close-up, hand to the ground: camera slightly high looking
// down, terrace floor and yard in the background.
// FIX-TERAS2: closer (was 5.0/4.6 m) and look raised to y 1.0: the
// old framing left ~40% of the frame as bare cream wall on top.
const terasGroundA = (f: number, f0: number) => dolly([0.3, 1.85, 4.6], [0.3, 1.0, 1.6], pushK(f, f0, 0.001), { fov: 48 });
const terasGroundB = (f: number, f0: number) => dolly([0.3, 1.8, 4.3], [0.3, 1.0, 1.6], pushK(f, f0, 0.001), { fov: 46 });
// N49/N50 medium dusk, camera on the terrace looking out to the
// street: Ujangkeju at the yard edge, fence and street behind him,
// debt collector passing far on the street, DOF-blurred.
const terasBackA = (f: number, f0: number) => dolly([0, 1.7, -1.5], [0.2, 1.05, 2.0], pushK(f, f0, 0.001), { fov: 52 });
const terasBackB = (f: number, f0: number) => dolly([0, 1.65, -1.2], [0.2, 1.05, 2.0], pushK(f, f0, 0.001), { fov: 50 });
const terasBackC = (f: number, f0: number) => dolly([0, 1.7, -1.5], [0.48, 1.05, 2.0], pushK(f, f0, 0.001), { fov: 52 }); // FIX-TERAS3: look rotated toward the collector (was look x 0.2); camera x NOT moved (translation cut Ujangkeju instead)
const terasBackD = (f: number, f0: number) => dolly([0.2, 1.65, -1.2], [0.48, 1.05, 2.0], pushK(f, f0, 0.001), { fov: 50 }); // FIX-TERAS3: look x 0.48 (was 0.2)

// ---- BLOK HP/PINJOL cameras (2026-12-10) ----
// All 12 shots stage on the bedroom set (the same room as BLOK
// KAMAR: floor mattress back-left, desk right, fan + clock + window
// on the back wall). Macro shots reuse the phoneCard hero prop at
// (0, 1.2, 0.5) with a new screen state per shot (world.tsx); the
// macro cameras arc from alternating sides so N18/N20/N40 read as
// different beats, not the same frame as N04/N06. Close-ups keep
// the character within ~+-15 deg of the view axis (horizontal
// half-FOV ~15 deg at fov 50) and the phone at the side (x 430
// design units) inside the frame. Glide keys start 20 f before the
// mid still frame (Konda rule), dur 20.
// N16 close-up, WA blocked: from the right, a touch lower than N07
// so the chat phone at his side reads beside the KDM shirt.
const hpCUA = (f: number, f0: number) => dolly([0.45, 1.45, 2.6], [0, 1.45, -0.6], pushK(f, f0, 0.001), { fov: 50 });
const hpCUB = (f: number, f0: number) => dolly([0.25, 1.4, 2.35], [0, 1.45, -0.6], pushK(f, f0, 0.001), { fov: 48 });
// N17 medium sitting, night: from the right, so the cut from N16
// (close-up, right) lands on a new angle; the empty wallet on the
// floor reads at his feet.
const hpSitMedA = (f: number, f0: number) => dolly([0.7, 1.3, 3.4], [-1.0, 0.7, -0.5], pushK(f, f0, 0.001), { fov: 52 });
const hpSitMedB = (f: number, f0: number) => dolly([0.5, 1.25, 3.0], [-1.0, 0.65, -0.4], pushK(f, f0, 0.001), { fov: 50 });
// N18 macro, two pinjol apps: arcs across the phone from the left
// (like N06) so the app tiles read as a new beat.
const phoneAppsA = (f: number, f0: number) => dolly([-0.45, 1.3, 3.8], [0, 1.0, 0.5], pushK(f, f0, 0.001), { fov: 50 });
const phoneAppsB = (f: number, f0: number) => dolly([-0.15, 1.12, 3.25], [0, 1.0, 0.5], pushK(f, f0, 0.001), { fov: 48 });
// N19 close-up, finger circling: from the left, closer than N01,
// so the circling finger at the right of the frame reads big.
const hpSpinA = (f: number, f0: number) => dolly([-0.45, 1.55, 2.5], [0, 1.5, -0.6], pushK(f, f0, 0.001), { fov: 50 });
const hpSpinB = (f: number, f0: number) => dolly([-0.25, 1.5, 2.3], [0, 1.5, -0.6], pushK(f, f0, 0.001), { fov: 48 });
// N20 macro, transfer in: arcs across the phone from the right,
// mirroring N18, so the transfer receipt reads as a new beat.
const phoneTransferA = (f: number, f0: number) => dolly([0.45, 1.3, 3.8], [0, 1.0, 0.5], pushK(f, f0, 0.001), { fov: 50 });
const phoneTransferB = (f: number, f0: number) => dolly([0.15, 1.12, 3.25], [0, 1.0, 0.5], pushK(f, f0, 0.001), { fov: 48 });
// N21 close-up, balance gone: straight-on, closer than N01, so the
// flat face and the zero phone fill the frame.
const hpZeroA = (f: number, f0: number) => dolly([0, 1.55, 2.45], [0, 1.5, -0.6], pushK(f, f0, 0.001), { fov: 50 });
const hpZeroB = (f: number, f0: number) => dolly([0.05, 1.5, 2.25], [0, 1.5, -0.6], pushK(f, f0, 0.001), { fov: 48 });
// N29 close-up, KALAH: from the LEFT (FIX-HP1: the first version
// shot from the right with the same pose/expression as N16, so the
// two shots read as one frame), so the point-up arm and the KALAH
// phone in the left hand read as a new beat; the night lamp glows
// behind him.
const hpLoseA = (f: number, f0: number) => dolly([-0.4, 1.55, 2.6], [0, 1.5, -0.6], pushK(f, f0, 0.001), { fov: 50 });
const hpLoseB = (f: number, f0: number) => dolly([-0.2, 1.5, 2.35], [0, 1.5, -0.6], pushK(f, f0, 0.001), { fov: 48 });
// N31 medium, phone raised like a trophy: from the right, wider
// than the close-ups, so the raised phone and the chest point both
// read.
const hpRaiseA = (f: number, f0: number) => dolly([0.5, 1.45, 4.0], [0, 1.3, -0.6], pushK(f, f0, 0.001), { fov: 52 });
const hpRaiseB = (f: number, f0: number) => dolly([0.25, 1.4, 3.6], [0, 1.3, -0.6], pushK(f, f0, 0.001), { fov: 50 });
// N32 close-up, 500.000: like the N30 win framing (character left,
// hero phone right) but a touch closer and in the bedroom, so the
// big number reads while the empty wallet blurs behind him.
// FIX-HP1: look moved to x 0 and camera pulled left (was look
// -0.1/-0.2, pos x 0.55/0.3): the first version cut ~30% of the
// hero phone at the right frame edge.
const hpWinA = (f: number, f0: number) => dolly([0.45, 1.45, 4.3], [0, 1.15, -0.3], pushK(f, f0, 0.001), { fov: 52 });
const hpWinB = (f: number, f0: number) => dolly([0.25, 1.35, 4.0], [0, 1.15, -0.3], pushK(f, f0, 0.001), { fov: 50 });
// N33 close-up, deposit again: from the left, mirroring N29, so the
// deposit tap reads as the answer to the loss beat.
const hpDepositA = (f: number, f0: number) => dolly([-0.45, 1.55, 2.6], [0, 1.5, -0.6], pushK(f, f0, 0.001), { fov: 50 });
const hpDepositB = (f: number, f0: number) => dolly([-0.25, 1.5, 2.35], [0, 1.5, -0.6], pushK(f, f0, 0.001), { fov: 48 });
// N40 macro, ISI SALDO tapped three times: straight-on, tighter
// than N04/N06, so the gold button fills the frame.
const phoneTopupA = (f: number, f0: number) => dolly([0, 1.25, 3.6], [0, 1.0, 0.5], pushK(f, f0, 0.001), { fov: 50 });
const phoneTopupB = (f: number, f0: number) => dolly([0, 1.12, 3.1], [0, 1.0, 0.5], pushK(f, f0, 0.001), { fov: 48 });
// N45 close-up, hunting the win pattern: straight-on, like N21,
// so the pattern phone at his side and the focused eyes share the
// frame.
const hpPatternA = (f: number, f0: number) => dolly([0, 1.55, 2.55], [0, 1.5, -0.6], pushK(f, f0, 0.001), { fov: 50 });
const hpPatternB = (f: number, f0: number) => dolly([0.1, 1.5, 2.3], [0, 1.5, -0.6], pushK(f, f0, 0.001), { fov: 48 });

// ---- BLOK AKHIR cameras (2026-12-10) ----
// Kitchen geometry the framings are built on (world.tsx): back wall
// z -3, window x -0.95, stove + pot on the back counter x -0.7,
// wall clock x 0.55, plate rack x 1.0, door x 1.75, small table
// x -1.0, foreground counter z 2.0. Ujangkeju sits on the chair at
// (-0.1, 0, -0.6), ibu stands at the door at (1.2, 0, -1.4). Both
// stay within ~+-15 deg of the view axis (horizontal half-FOV ~15
// deg, FIX-TERAS1): at the B key the ibu centre sits ~8 deg
// off-axis, Ujangkeju ~8.5 deg the other way. Glide keys start 20 f
// before the mid still frame (Konda rule), dur 20.
// N36 medium, mother bored of promises: straight-on push-in, both
// figures share the frame, kitchen reads around them.
// N51 wide end card, house at dusk from the street: far back, slow
// push-in (the scene table asks for a wide static hold with a very
// slow breathing drift); the house fills the frame width, roof +
// chimney smoke + fireflies read, end-card text sits in the DOM
// above the house. FIX-AKHIR1: look x 0 to 0.25 so the terrace fan
// (x 1.9) sits fully in frame instead of sliced at the right edge,
// look y 2.0 to 2.2 so the title sits over purple sky, not on the
// roof band.
const dapurMedA = (f: number, f0: number) => dolly([0.3, 1.5, 3.6], [0.5, 1.05, -0.9], pushK(f, f0, 0.001), { fov: 52 });
const dapurMedB = (f: number, f0: number) => dolly([0.25, 1.45, 3.3], [0.5, 1.05, -0.9], pushK(f, f0, 0.001), { fov: 50 });
const endCardA = (f: number, f0: number) => dolly([0, 1.7, 6.8], [0.25, 2.2, -2.2], pushK(f, f0, 0.001), { fov: 54 });
const endCardB = (f: number, f0: number) => dolly([0, 1.65, 6.4], [0.25, 2.2, -2.2], pushK(f, f0, 0.001), { fov: 52 });

const CAMS: Record<string, Key[]> = {
  N01: [{ f: 0, s: (f) => bedCUA(f, 0) }, { f: 38, dur: 20, s: (f) => bedCUB(f, 38) }],
  N02: [{ f: 117, s: (f) => bedMedA(f, 117) }, { f: 154, dur: 20, s: (f) => bedMedB(f, 154) }],
  N03: [{ f: 233, s: (f) => bedWideA(f, 233) }, { f: 270, dur: 20, s: (f) => bedWideB(f, 270) }],
  N04: [{ f: 349, s: (f) => phoneA(f, 349) }, { f: 372, dur: 20, s: (f) => phoneB(f, 372) }],
  N05: [{ f: 436, s: (f) => bedWakeA(f, 436) }, { f: 458, dur: 20, s: (f) => bedWakeB(f, 458) }],
  N06: [{ f: 521, s: (f) => phoneOpenA(f, 521) }, { f: 541, dur: 20, s: (f) => phoneOpenB(f, 541) }],
  N07: [{ f: 602, s: (f) => bedCUrA(f, 602) }, { f: 634, dur: 20, s: (f) => bedCUrB(f, 634) }],
  N08: [{ f: 707, s: (f) => bedSitMedA(f, 707) }, { f: 735, dur: 20, s: (f) => bedSitMedB(f, 735) }],
  N09: [{ f: 805, s: (f) => terasFenceA(f, 805) }, { f: 821, dur: 20, s: (f) => terasFenceB(f, 821) }],
  N10: [{ f: 878, s: (f) => terasCUA(f, 878) }, { f: 898, dur: 20, s: (f) => terasCUB(f, 898) }],
  N11: [{ f: 960, s: (f) => terasMedA(f, 960) }, { f: 991, dur: 20, s: (f) => terasMedB(f, 991) }],
  N12: [{ f: 1063, s: (f) => terasPointA(f, 1063) }, { f: 1084, dur: 20, s: (f) => terasPointB(f, 1084) }],
  N13: [{ f: 1147, s: (f) => warungA(f, 1147) }, { f: 1159, dur: 20, s: (f) => warungB(f, 1159) }],
  N14: [{ f: 1212, s: (f) => warungCU14A(f, 1212) }, { f: 1231, dur: 20, s: (f) => warungCU14B(f, 1231) }],
  N15: [{ f: 1291, s: (f) => terasStreetA(f, 1291) }, { f: 1307, dur: 20, s: (f) => terasStreetB(f, 1307) }],
  N16: [{ f: 1364, s: (f) => hpCUA(f, 1364) }, { f: 1397, dur: 20, s: (f) => hpCUB(f, 1397) }],
  N17: [{ f: 1472, s: (f) => hpSitMedA(f, 1472) }, { f: 1502, dur: 20, s: (f) => hpSitMedB(f, 1502) }],
  N18: [{ f: 1574, s: (f) => phoneAppsA(f, 1574) }, { f: 1600, dur: 20, s: (f) => phoneAppsB(f, 1600) }],
  N19: [{ f: 1667, s: (f) => hpSpinA(f, 1667) }, { f: 1680, dur: 20, s: (f) => hpSpinB(f, 1680) }],
  N20: [{ f: 1735, s: (f) => phoneTransferA(f, 1735) }, { f: 1751, dur: 20, s: (f) => phoneTransferB(f, 1751) }],
  N21: [{ f: 1808, s: (f) => hpZeroA(f, 1808) }, { f: 1822, dur: 20, s: (f) => hpZeroB(f, 1822) }],
  N22: [{ f: 1877, s: (f) => warungWideA(f, 1877) }, { f: 1905, dur: 20, s: (f) => warungWideB(f, 1905) }],
  N23: [{ f: 1975, s: (f) => warungMed23A(f, 1975) }, { f: 1991, dur: 20, s: (f) => warungMed23B(f, 1991) }],
  N24: [{ f: 2048, s: (f) => warungCU24A(f, 2048) }, { f: 2061, dur: 20, s: (f) => warungCU24B(f, 2061) }],
  N25: [{ f: 2116, s: (f) => warungMed25A(f, 2116) }, { f: 2143, dur: 20, s: (f) => warungMed25B(f, 2143) }],
  N26: [{ f: 2211, s: (f) => warungCU26A(f, 2211) }, { f: 2222, dur: 20, s: (f) => warungCU26B(f, 2222) }],
  N27: [{ f: 2274, s: (f) => warungMed27A(f, 2274) }, { f: 2285, dur: 20, s: (f) => warungMed27B(f, 2285) }],
  N28: [{ f: 2337, s: (f) => warungCU28A(f, 2337) }, { f: 2353, dur: 20, s: (f) => warungCU28B(f, 2353) }],
  N29: [{ f: 2410, s: (f) => hpLoseA(f, 2410) }, { f: 2427, dur: 20, s: (f) => hpLoseB(f, 2427) }],
  N30: [{ f: 2486, s: (f) => winA(f, 2486) }, { f: 2521, dur: 20, s: (f) => winB(f, 2521) }],
  N31: [{ f: 2597, s: (f) => hpRaiseA(f, 2597) }, { f: 2621, dur: 20, s: (f) => hpRaiseB(f, 2621) }],
  N32: [{ f: 2687, s: (f) => hpWinA(f, 2687) }, { f: 2714, dur: 20, s: (f) => hpWinB(f, 2714) }],
  N33: [{ f: 2782, s: (f) => hpDepositA(f, 2782) }, { f: 2791, dur: 20, s: (f) => hpDepositB(f, 2791) }],
  N34: [{ f: 2842, s: (f) => bedNightMedA(f, 2842) }, { f: 2855, dur: 20, s: (f) => bedNightMedB(f, 2855) }],
  N35: [{ f: 2909, s: (f) => bedDropA(f, 2909) }, { f: 2918, dur: 20, s: (f) => bedDropB(f, 2918) }],
  N36: [{ f: 2969, s: (f) => dapurMedA(f, 2969) }, { f: 2981, dur: 20, s: (f) => dapurMedB(f, 2981) }],
  N37: [{ f: 3034, s: (f) => terasWideA(f, 3034) }, { f: 3044, dur: 20, s: (f) => terasWideB(f, 3044) }],
  N38: [{ f: 3096, s: (f) => terasBillA(f, 3096) }, { f: 3119, dur: 20, s: (f) => terasBillB(f, 3119) }],
  N39: [{ f: 3184, s: (f) => terasThreeA(f, 3184) }, { f: 3219, dur: 20, s: (f) => terasThreeB(f, 3219) }],
  N40: [{ f: 3295, s: (f) => phoneTopupA(f, 3295) }, { f: 3326, dur: 20, s: (f) => phoneTopupB(f, 3326) }],
  N41: [{ f: 3398, s: (f) => terasSkyA(f, 3398) }, { f: 3411, dur: 20, s: (f) => terasSkyB(f, 3411) }],
  N42: [{ f: 3466, s: (f) => terasGroundA(f, 3466) }, { f: 3480, dur: 20, s: (f) => terasGroundB(f, 3480) }],
  N43: [{ f: 3536, s: (f) => bedRingWideA(f, 3536) }, { f: 3550, dur: 20, s: (f) => bedRingWideB(f, 3550) }],
  N44: [{ f: 3605, s: (f) => warungLeaveA(f, 3605) }, { f: 3642, dur: 20, s: (f) => warungLeaveB(f, 3642) }],
  N45: [{ f: 3720, s: (f) => hpPatternA(f, 3720) }, { f: 3759, dur: 20, s: (f) => hpPatternB(f, 3759) }],
  N46: [{ f: 3839, s: (f) => bedCUlA(f, 3839) }, { f: 3875, dur: 20, s: (f) => bedCUlB(f, 3875) }],
  N47: [{ f: 3952, s: (f) => bedDeskA(f, 3952) }, { f: 3991, dur: 20, s: (f) => bedDeskB(f, 3991) }],
  N48: [{ f: 4072, s: (f) => bedLoopA(f, 4072) }, { f: 4105, dur: 20, s: (f) => bedLoopB(f, 4105) }],
  N49: [{ f: 4180, s: (f) => terasBackA(f, 4180) }, { f: 4190, dur: 20, s: (f) => terasBackB(f, 4190) }],
  N50: [{ f: 4241, s: (f) => terasBackC(f, 4241) }, { f: 4252, dur: 20, s: (f) => terasBackD(f, 4252) }],
  N51: [{ f: 4304, s: (f) => endCardA(f, 4304) }, { f: 4343, dur: 20, s: (f) => endCardB(f, 4343) }],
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
export type CharRole = "ujangkeju" | "ujangkejuPlain" | "janda" | "tetangga" | "teman" | "ibu" | "penagih";
export type CharPose =
  | "ngambek" | "phone" | "shout" | "walk" | "proud" | "fish" | "tap" | "peek" | "wise" | "hangup"
  | "trudge" | "stand" | "smile" | "kneel" | "wedding" | "pockets" | "foto" | "porch" | "point"
  | "ask" | "wiseUp" | "nod" | "dismiss" | "startle" | "hope" | "cheer" | "sweet" | "scheme"
  | "pointPhone" | "laugh" | "tilt" | "basket" | "carry" | "show" | "amused" | "phoneHip" | "phoneListen"
  | "lounge" | "wake" | "chest" | "sitPhone" | "shrugPhone" | "dropPhone" | "watch" | "pointTable" | "pointZero"
  | "begMoney" | "shrugStand" | "pocketsConf" | "pointSmall" | "shrugPhoneStand" | "flatStand" | "billHold" | "offerPaper" | "sitShrug" | "broomCarry" | "pointUp" | "pointDown" | "pointComment"
  | "blockWa" | "register" | "spin" | "zeroStare" | "losePoint" | "raisePhone" | "pointWin" | "tapDeposit" | "patternTap"
  | "begPalm" | "cashShow" | "boast" | "explain" | "steer" | "listBoth" | "pray" | "pocketSheep" | "watchStand"
  | "bowSit" | "ibuHip";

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
  { f: 805, cInf: 5, focus: () => [-1.6, 1.0, 1.6] }, // N09 fence, Ujangkeju waist-up above fence
  { f: 878, cInf: 6, focus: () => [0, 1.2, -0.3] }, // N10 close-up shrug
  { f: 960, cInf: 5, focus: () => [0, 1.1, -0.3] }, // N11 medium terrace
  { f: 1063, cInf: 6, focus: () => [0, 1.1, -0.3] }, // N12 close-up point
  { f: 1147, cInf: 5, focus: () => [0, 1.1, -0.6] }, // N13 warung pair
  { f: 1212, cInf: 5, focus: () => [-0.15, 1.2, -0.6] }, // N14 close-up, pleading Ujangkeju head
  { f: 1291, cInf: 5, focus: () => [-0.2, 1.0, 1.6] }, // N15 street, Ujangkeju near
  // BLOK HP/PINJOL (2026-12-10): macro phone focus is the hero
  // phoneCard at (0, 1.0, 0.5); close-up focus is Ujangkeju's head;
  // N17/N32 focus is the sitting/pointing figure.
  { f: 1364, cInf: 5, focus: () => [0, 1.5, -0.6] }, // N16 close-up head
  { f: 1472, cInf: 5, focus: () => [-1.1, 0.75, -0.4] }, // N17 sitting on mattress
  { f: 1574, cInf: 5, focus: () => [0, 1.0, 0.5] }, // N18 macro phone
  { f: 1667, cInf: 6, focus: () => [0, 1.5, -0.6] }, // N19 close-up head
  { f: 1735, cInf: 5, focus: () => [0, 1.0, 0.5] }, // N20 macro phone
  { f: 1808, cInf: 6, focus: () => [0, 1.5, -0.6] }, // N21 close-up head
  // BLOK WARUNG (2026-12-10): close-up focus is Ujangkeju's head,
  // medium focus the pair, N22 wide all sharp so the whole warung
  // (roof, lights, road) stays readable.
  { f: 1877, cInf: 0, focus: () => [0, 1.1, -0.6] }, // N22 wide, all sharp
  { f: 1975, cInf: 5, focus: () => [-0.2, 1.1, -0.6] }, // N23 medium, explaining Ujangkeju
  { f: 2048, cInf: 6, focus: () => [0, 1.5, -0.6] }, // N24 close-up head
  { f: 2116, cInf: 5, focus: () => [-0.1, 1.1, -0.6] }, // N25 medium, listing Ujangkeju
  { f: 2211, cInf: 6, focus: () => [0, 1.5, -0.6] }, // N26 close-up head
  { f: 2274, cInf: 5, focus: () => [-0.25, 1.1, -0.6] }, // N27 medium, shrugging Ujangkeju
  { f: 2337, cInf: 6, focus: () => [-0.3, 1.5, -0.6] }, // N28 close-up head
  { f: 2410, cInf: 6, focus: () => [0, 1.5, -0.6] }, // N29 close-up head
  { f: 2486, cInf: 6, focus: () => [-0.75, 1.65, -0.4] }, // N30 Ujangkeju head
  { f: 2597, cInf: 5, focus: () => [0, 1.3, -0.6] }, // N31 medium, raised phone
  { f: 2687, cInf: 6, focus: () => [-0.75, 1.65, -0.1] }, // N32 Ujangkeju head, win500 phone right
  { f: 2782, cInf: 6, focus: () => [0, 1.5, -0.6] }, // N33 close-up head
  { f: 2842, cInf: 5, focus: () => [-1.1, 0.75, -0.4] }, // N34 sitting, night
  { f: 2909, cInf: 5, focus: () => [-0.8, 0.5, -0.9] }, // N35 phone on mattress
  { f: 2969, cInf: 5, focus: () => [0.5, 1.1, -0.9] }, // N36 medium kitchen, focus between the two figures
  { f: 3034, cInf: 5, focus: () => [-1.8, 1.1, 1.9] }, // N37 wide, neighbour at fence
  { f: 3096, cInf: 5, focus: () => [0.8, 1.1, 2.2] }, // N38 penagih at fence
  { f: 3184, cInf: 5, focus: () => [0.2, 1.0, -0.3] }, // N39 Ujangkeju sitting on terrace
  { f: 3295, cInf: 5, focus: () => [0, 1.0, 0.5] }, // N40 macro phone
  { f: 3398, cInf: 6, focus: () => [0.3, 1.3, 1.6] }, // N41 close-up sky
  { f: 3466, cInf: 6, focus: () => [0.3, 1.1, 1.6] }, // N42 close-up ground
  { f: 3536, cInf: 0, focus: () => [-1.1, 0.7, -0.5] }, // N43 wide night, all sharp
  { f: 3605, cInf: 5, focus: () => [-0.6, 1.1, -0.6] }, // N44 medium, Ujangkeju at the table + ringing phone
  { f: 3720, cInf: 6, focus: () => [0, 1.5, -0.6] }, // N45 close-up head
  { f: 3839, cInf: 5, focus: () => [0, 1.5, -0.6] }, // N46 close-up head
  { f: 3952, cInf: 5, focus: () => [1.0, 1.0, -0.8] }, // N47 desk + stacks
  { f: 4072, cInf: 5, focus: () => [0, 1.5, -0.6] }, // N48 close-up head
  { f: 4180, cInf: 5, focus: () => [0.3, 1.1, 1.6] }, // N49 terrace, Ujangkeju at yard edge
  { f: 4241, cInf: 5, focus: () => [0.3, 1.1, 1.6] }, // N50 terrace, Ujangkeju at yard edge
  { f: 4304, cInf: 0, focus: () => [0.25, 2.2, -2.2] }, // N51 wide end card, all sharp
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
