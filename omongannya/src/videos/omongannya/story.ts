// "Omongannya Miliaran, Tapi Hidupnya Dikejar Tagihan?" (INFOIN AJA)
// 147.48 s LOCKED from wowo's Kira VO, 4424 f @ 30 fps, 1080x1920.
// Frame table HYBRID v3, LOCKED FROM WHISPER (LOCKED_TIMING.md):
// VO 143.7 s file, 24 kHz, decoded to 16 kHz for Whisper; first word
// Kalian 0.00 s, last word komentar. ends 143.48 s. Subtitle words in
// words.ts (340 script words, DP-aligned to Whisper).
// Test build: only N04, N06, N13, N30 are fully built in world.tsx.
// Every other shot renders the bedroom set only as a placeholder
// (see world.tsx); those shots are NOT claimed as built. The full
// 51-shot table is here so the composition addresses every locked
// frame and the stills workflow can target any mid frame.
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

const CAMS: Record<string, Key[]> = {
  N04: [{ f: 349, s: (f) => phoneA(f, 349) }, { f: 372, dur: 20, s: (f) => phoneB(f, 372) }],
  N06: [{ f: 521, s: (f) => phoneOpenA(f, 521) }, { f: 541, dur: 20, s: (f) => phoneOpenB(f, 541) }],
  N13: [{ f: 1147, s: (f) => warungA(f, 1147) }, { f: 1159, dur: 20, s: (f) => warungB(f, 1159) }],
  N30: [{ f: 2486, s: (f) => winA(f, 2486) }, { f: 2521, dur: 20, s: (f) => winB(f, 2521) }],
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
 *  ujangkeju = black long-sleeve KDM shirt from N08; ujangkejuPlain =
 *  the same person, plain olive-khaki shirt, N01-N07; tetangga = the
 *  friend in the checkered shirt and brown cap. */
export type CharRole = "ujangkeju" | "ujangkejuPlain" | "janda" | "tetangga";
export type CharPose =
  | "ngambek" | "phone" | "shout" | "walk" | "proud" | "fish" | "tap" | "peek" | "wise" | "hangup"
  | "trudge" | "stand" | "smile" | "kneel" | "wedding" | "pockets" | "foto" | "porch" | "point"
  | "ask" | "wiseUp" | "nod" | "dismiss" | "startle" | "hope" | "cheer" | "sweet" | "scheme"
  | "pointPhone" | "laugh" | "tilt" | "basket" | "carry" | "show" | "amused" | "phoneHip" | "phoneListen";

/** DOF focus per shot (cInf = blur-disc radius in px at 1080x1920
 *  for things at infinity; 0 = all sharp). Values follow the shipped
 *  Majapahit story.ts: cInf 6 on close-ups, 0 on wides and maps
 *  (the painted bible table lists 12-14 for CU, but the shipped old
 *  code that passed QA uses 5-6, so 5-6 is what this build uses).
 *  Entries without a focus fall back to the world target (the shot
 *  look point) in Omongannya.tsx. Only the four test shots carry a
 *  fixed focus; the rest of the 51-shot board resolves to the
 *  default phone focus until their own cameras are built. */
const DOF: { f: number; cInf: number; dur?: number; focus?: () => [number, number, number] }[] = [
  { f: 0, cInf: 5, focus: () => [0, 1.0, 0.5] },
  { f: 349, cInf: 5, focus: () => [0, 1.0, 0.5] }, // N04 macro phone
  { f: 436, cInf: 5 },
  { f: 521, cInf: 5, focus: () => [0, 1.0, 0.5] }, // N06 macro phone
  { f: 602, cInf: 5 },
  { f: 1147, cInf: 5, focus: () => [0, 1.1, -0.6] }, // N13 warung pair
  { f: 1212, cInf: 5 },
  { f: 2486, cInf: 6, focus: () => [-0.75, 1.65, -0.4] }, // N30 Ujangkeju head
  { f: 2597, cInf: 5 },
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
