// "Omongannya Miliaran, Tapi Hidupnya Dikejar Tagihan?" (INFOIN AJA)
// 147.48 s LOCKED from wowo's Kira VO, 4424 f @ 30 fps, 1080x1920.
// Frame table HYBRID v3, LOCKED FROM WHISPER (LOCKED_TIMING.md):
// VO 143.7 s file, 24 kHz, decoded to 16 kHz for Whisper; first word
// Kalian 0.00 s, last word komentar. ends 143.48 s. Subtitle words in
// words.ts (340 script words, DP-aligned to Whisper).
// Test build: only N04, N06, N13, N30 are fully built in world.tsx.
// Every other shot renders a dark painted backdrop only (see world.tsx);
// those shots are NOT claimed as built. The full 51-shot table is here
// so the composition addresses every locked frame and the stills
// workflow can target any mid frame. No em dash.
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

/** Slow Ken Burns drift inside a shot, mostly STATIC camera. u is the
 *  shot-local progress 0..1. Drift is at most ~2% of frame width. */
export const kenBurns = (shot: ShotDef, f: number): number => {
  const u = Math.max(0, Math.min(1, (f - shot.a) / Math.max(1, shot.b - shot.a)));
  return (u - 0.5) * 0.04;
};
