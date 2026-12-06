// KAWAH IJEN, API BIRU - Kenapa Api di Kawah Ijen Biru? (TEST ONLY, 45.07 s provisional, 1352 f @ 30 fps, 1080x1920).
// Kawah Ijen, Jawa Timur. Channel INFOIN AJA (test project, JANGAN upload).
// Engine: Remotion + three.js cartoon-3D (world.ts / cast.ts / toon.ts), engine
// copied from the Candi Sukuh project, new Ijen night-crater world (crater wall +
// turquoise lake + blue fire field + sulfur vents, not a pyramid + Lawu).
// VO script (script.md, 139 kata, 12 kalimat). VO Kira BELUM DITERIMA.
//
// FRAME TABLE PROVISIONAL (2026-12-06, 3,7 kata/detik + jeda 0,5 detik antar
// kalimat + hold akhir 2 detik). TOTAL 1352 frame (frame 0-1351) = 45,07 detik.
// PERINGATAN: kecepatan nyata Kira yang terukur di Sukuh adalah sekitar 2,2
// kata/detik (158 kata dalam 71,59 detik VO), jadi VO nyata naskah ini
// kemungkinan sekitar 63 detik dan frame table ini HARUS DIKUNCI ULANG dari
// timing kata terukur begitu VO diterima (pola Sukuh). Isi tiap shot (satu
// kalimat = satu shot) tidak berubah, hanya batasnya yang bergeser.
//
// FAKTA YANG DIJAGA (facts.md, terverifikasi dari Wikipedia + bayu.id +
// kawahijen.org): api biru = gas belerang menyala, sampai 600 C, api sampai
// 5 m; Ijen area api biru terbesar di dunia, tempat lain cuma Dallol,
// Ethiopia; danau selebar 1 km, toska, pH 0,5 pinggir, danau kawah paling
// asam di dunia; danau dalam 200 m, diameter kawah 722 m; penambang bawa
// belerang 70-90 kg, jalan 3 km ke Paltuding; elevasi 2.799 m; UNESCO
// Global Geopark 2023; situs buka jam 2 pagi, api biru hanya terlihat
// dalam gelap total, jendela tutup sekitar jam 4-5 pagi. TIDAK dipakai:
// angka upah (US$13 data 2010), elevasi di layar (selisih sumber),
// tahun letusan terakhir (selisih sumber).
//
// ATURAN WOWO (2026-12-03, WAJIB): setiap shot harus menggambarkan PERSIS kata VO di detik
// itu. Setiap shot di bawah mencantumkan kata VO yang digambarkannya.
//
// Camera grammar (RICKSTYLE pivot 2026-12-06, wowo chose Ricks Clips):
// Ricks Clips does NOT glide/dolly/orbit in 3D. Each shot is a STATIC
// framing, plus a slow Ken Burns zoom-in (fov narrows ~2 deg over the shot)
// and, in S11 only, a slow pan tracking the walking miner. So every B key
// below is the SAME position and look as its A key, only fov -2. Framing
// changes ONLY via hard cut, one narrative beat = one cut, NO cross-dissolves,
// NO random shake. Wind blows +x.
// Sulfur smoke drifts in the night-phase shots (fog + translucent planes, world.ts).
// The blue fire field is at (-7, 0, 4) in EVERY night shot; the lake disc is at
// (0, 0, -16), radius 15 m, in EVERY shot; the crater rim ring is at radius
// 42-55 m in EVERY wide shot. The Paltuding path runs south from the fire
// field (z 8) to the south saddle (z 42).
//
// World layout (STORYBOARD.md, fixed landmarks, same in every shot):
// crater floor y 0 (dark volcanic rock), lake disc centre (0, 0, -16) r 15 m,
// fire field centre (-7, 0, 4) with 7 flame tongues (2-5 m tall) + ceramic
// pipes + yellow sulfur slabs, second small fire cluster ("Dallol") at
// (12, 0, -10) visible ONLY in shot 6, miner work spot (-6, 0, 6.5),
// path south z 8..42, dead trees near the south rim, stars + moon.
export const FPS = 30;
export const TOTAL = 1352;
// Top place/time label (wowo 2026-12-03 22:21): the label shows ONLY in the
// first 4-5 s of the video, then never again. Long text = 5 s, short text =
// 4 s. This label ("IJEN • 02.00", 11 chars) is short text, so 4 s = 120 frames.
export const LABEL_FRAMES = 120;
export const SEED = 20261206;
export const D0 = 0; // ground plane y
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
/** reference camera ease: symmetric smootherstep (attack = release) */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };

// ---------------- VO segments (PROVISIONAL, 3,7 kata/detik, LOCKED ulang setelah VO nyata) ----------------
export type VoSeg = { id: string; a: number; b: number; text: string };
export const VO: VoSeg[] = [
  { id: "SEG01", a: 0.00, b: 2.97, text: "Api biru, 600 derajat, cuma kelihatan jam 2 sampai 5 pagi." },
  { id: "SEG02", a: 3.47, b: 6.44, text: "Ini Kawah Ijen, di ujung timur Jawa, antara Banyuwangi dan Bondowoso." },
  { id: "SEG03", a: 6.94, b: 8.83, text: "Apinya bukan lava, dan bukan cahaya biasa." },
  { id: "SEG04", a: 9.33, b: 12.84, text: "Ini gas belerang yang keluar dari retakan kawah, lalu menyala begitu kena oksigen." },
  { id: "SEG05", a: 13.34, b: 17.12, text: "Apinya bisa setinggi 5 meter, dan Ijen adalah area api biru terbesar di dunia." },
  { id: "SEG06", a: 17.62, b: 21.40, text: "Cuma ada dua tempat di dunia yang punya ini, Ijen dan Dallol di Ethiopia." },
  { id: "SEG07", a: 21.90, b: 24.87, text: "Di kawah yang sama, ada danau selebar 1 kilometer, warnanya toska." },
  { id: "SEG08", a: 25.37, b: 27.80, text: "Tapi jangan tertipu, pH-nya 0,5, hampir sekuat asam aki." },
  { id: "SEG09", a: 28.30, b: 30.73, text: "Danau ini adalah danau kawah paling asam di dunia." },
  { id: "SEG10", a: 31.23, b: 34.47, text: "Di bawah api biru itu, penambang sudah bekerja jauh sebelum turis datang." },
  { id: "SEG11", a: 34.97, b: 38.21, text: "Mereka memikul belerang 70 sampai 90 kilo, naik 3 kilometer ke Paltuding." },
  { id: "SEG12", a: 38.71, b: 43.03, text: "Jadi, kalau kamu ke Ijen, kamu lihat api biru, atau kamu lihat kerja keras mereka dulu?" },
];

export type Phase = "night" | "dawn";
export type ShotDef = {
  id: number; a: number; b: number; light: Phase; vo: string; beat: string;
  chars: string; moves: string[]; text?: string;
};
export const SHOTS: ShotDef[] = [
  // ---- SCENE 1 hook (SEG01: 0-2.97 s, f0-89) ----
  { id: 1, a: 0, b: 89, light: "night", vo: "SEG01", beat: "Hook: blue fire close-up, tongues licking; VO: Api biru, 600 derajat, cuma kelihatan jam 2 sampai 5 pagi",
    chars: "none", moves: ["Ken Burns slow zoom-in (static frame)", "flames flicker + flare", "smoke drifts"], text: "600 DERAJAT / JAM 2 SAMPAI 5 PAGI" },
  // ---- SCENE 2 the crater (SEG02: 3.47-6.44 s, f104-193) ----
  { id: 2, a: 104, b: 193, light: "night", vo: "SEG02", beat: "Wide crater at night, rim + dark lake + smoke; VO: Ini Kawah Ijen, di ujung timur Jawa, antara Banyuwangi dan Bondowoso",
    chars: "none", moves: ["Ken Burns slow zoom-in (static frame)", "smoke drifts", "stars"], text: "KAWAH IJEN" },
  // ---- SCENE 3 not lava (SEG03: 6.94-8.83 s, f208-265) ----
  { id: 3, a: 208, b: 265, light: "night", vo: "SEG03", beat: "Blue flame medium, no orange lava anywhere; VO: Apinya bukan lava, dan bukan cahaya biasa",
    chars: "none", moves: ["Ken Burns slow zoom-in (static frame)", "flames flicker"], text: "BUKAN LAVA" },
  // ---- SCENE 4 the gas (SEG04: 9.33-12.84 s, f280-385) ----
  { id: 4, a: 280, b: 385, light: "night", vo: "SEG04", beat: "Crack + ceramic pipes, gas ignites at the crack mouth; VO: Ini gas belerang yang keluar dari retakan kawah, lalu menyala begitu kena oksigen",
    chars: "none", moves: ["Ken Burns slow zoom-in (static frame)", "gas wisps", "ignition flash", "smoke drifts"], text: "GAS BELERANG" },
  // ---- SCENE 5 five metres (SEG05: 13.34-17.12 s, f400-514) ----
  { id: 5, a: 400, b: 514, light: "night", vo: "SEG05", beat: "The whole fire field wide, tall tongues; VO: Apinya bisa setinggi 5 meter, dan Ijen adalah area api biru terbesar di dunia",
    chars: "none", moves: ["Ken Burns slow zoom-out (static frame)", "tall jet rises", "flames flicker"], text: "5 METER / TERBESAR DI DUNIA" },
  // ---- SCENE 6 two places (SEG06: 17.62-21.40 s, f529-643) ----
  { id: 6, a: 529, b: 643, light: "night", vo: "SEG06", beat: "Two fire groups in one wide (Ijen big left, Dallol small far right); VO: Cuma ada dua tempat di dunia yang punya ini, Ijen dan Dallol di Ethiopia",
    chars: "none", moves: ["Ken Burns slow zoom-in (static frame)", "both fires flicker"], text: "DUA TEMPAT DI DUNIA" },
  // ---- SCENE 7 the lake (SEG07: 21.90-24.87 s, f658-747) ----
  { id: 7, a: 658, b: 747, light: "dawn", vo: "SEG07", beat: "Turquoise lake wide at dawn; VO: Di kawah yang sama, ada danau selebar 1 kilometer, warnanya toska",
    chars: "none", moves: ["Ken Burns slow zoom-in (static frame)", "dawn light rises", "lake vapour"], text: "DANAU 1 KILOMETER / TOSKA" },
  // ---- SCENE 8 the acid (SEG08: 25.37-27.80 s, f762-835) ----
  { id: 8, a: 762, b: 835, light: "dawn", vo: "SEG08", beat: "Lake close-up, acid shimmer + thin vapour; VO: Tapi jangan tertipu, pH-nya 0,5, hampir sekuat asam aki",
    chars: "none", moves: ["Ken Burns slow zoom-in (static frame)", "acid shimmer", "vapour"], text: "pH 0,5 / SEKUAT ASAM AKI" },
  // ---- SCENE 9 the payoff (SEG09: 28.30-30.73 s, f850-923) ----
  { id: 9, a: 850, b: 923, light: "dawn", vo: "SEG09", beat: "Lake payoff, full crater + dawn sky; VO: Danau ini adalah danau kawah paling asam di dunia",
    chars: "none", moves: ["Ken Burns slow zoom-in (static frame)", "dawn light", "vapour"], text: "PALING ASAM DI DUNIA" },
  // ---- SCENE 10 the miner (SEG10: 31.23-34.47 s, f938-1035) ----
  { id: 10, a: 938, b: 1035, light: "night", vo: "SEG10", beat: "The miner breaks yellow sulfur under the blue fire; VO: Di bawah api biru itu, penambang sudah bekerja jauh sebelum turis datang",
    chars: "CHAR_PENAMBANG_IJEN", moves: ["Ken Burns slow zoom-in (static frame)", "hammer strikes", "flames flicker behind", "smoke"], text: "PENAMBANG" },
  // ---- SCENE 11 the carry (SEG11: 34.97-38.21 s, f1050-1147) ----
  { id: 11, a: 1050, b: 1147, light: "night", vo: "SEG11", beat: "The miner carries two baskets up the path to Paltuding (tracking shot); VO: Mereka memikul belerang 70 sampai 90 kilo, naik 3 kilometer ke Paltuding",
    chars: "CHAR_PENAMBANG_IJEN", moves: ["slow pan tracking the miner (no dolly)", "walk cycle", "baskets sway", "smoke"], text: "70 SAMPAI 90 KILO / 3 KILOMETER" },
  // ---- SCENE 12 the loop (SEG12: 38.71-43.03 s, f1162-1352) ----
  { id: 12, a: 1162, b: 1352, light: "dawn", vo: "SEG12", beat: "End card: tourist + miner at the south rim, thin dawn; VO: Jadi, kalau kamu ke Ijen, kamu lihat api biru, atau kamu lihat kerja keras mereka dulu?",
    chars: "CHAR_TURIS_IJEN + CHAR_PENAMBANG_IJEN", moves: ["Ken Burns slow zoom-in (static frame)", "tourist points at fire, turns to miner", "dawn light"], text: "API BIRU ATAU KERJA KERAS? / TULIS DI KOMENTAR / INFOIN AJA" },
];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

// ---------------- the miner's walk in shot 11 ----------------
// The miner walks south on the Paltuding path from z 10 to z 20 over the shot
// (97 f, about 3 m/s of screen walk is too fast; 10 m in 3.2 s is a brisk
// loaded walk, kept because the shot is short and the camera tracks him).
// cast.ts and world.ts import this same helper so the walk cycle phase and
// the camera track stay in sync.
export const minerZ = (f: number) => 10 + clamp01((f - 1050) / 97) * 10;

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
// shot 1: hook close-up of the blue fire. Fire field centre (-7, 0, 4),
// tallest tongues 5 m. Camera 6.5 m south of the field, look y 2.2: the
// 5 m tips sit near the frame top, the base near the bottom.
const hookFireA = (f: number, f0: number) => dolly([-7, 1.8, 12.5], [-7, 2.6, 4], pushK(f, f0, 0.002), { fov: 50 });
const hookFireB = (f: number, f0: number) => dolly([-7, 1.8, 12.5], [-7, 2.6, 4], pushK(f, f0, 0.002), { fov: 48 }); // RICKSTYLE: Ken Burns zoom only, same pos as A
// shot 2: crater wide from the south floor. Lake (0, 0, -16) + far rim wall
// + stars + smoke in frame. FIX ROUND 1: was [0,6,32] fov 62, so 70% of
// the frame was empty dark sky + empty dark ground. Now closer and lower
// ([-3.5,4.2,24], fov 58): the lake fills the middle, the fire reads big on
// the left, the rim sits lower in frame, sky is a band, not a void.
// Camera sits 2 m west of centre so the fire field (-7,0,4) stays in
// frame at the left edge instead of sliding out (proj: x ~8%).
const craterWideA = (f: number, f0: number) => dolly([-3.5, 4.2, 24], [-2.5, 1.0, -14], pushK(f, f0, 0.001), { fov: 58 });
const craterWideB = (f: number, f0: number) => dolly([-3.5, 4.2, 24], [-2.5, 1.0, -14], pushK(f, f0, 0.001), { fov: 56 }); // RICKSTYLE: Ken Burns zoom only
// shot 3: flame medium, three-quarter from the east so it does not repeat S1.
// NO orange lava anywhere in frame.
const flameMedA = (f: number, f0: number) => dolly([-4.5, 1.8, 9.5], [-7, 2.0, 4], pushK(f, f0, 0.002), { fov: 50 });
const flameMedB = (f: number, f0: number) => dolly([-4.5, 1.8, 9.5], [-7, 2.0, 4], pushK(f, f0, 0.002), { fov: 48 }); // RICKSTYLE: Ken Burns zoom only
// shot 4: vents + ceramic pipes close-up. Low camera looking at the crack
// mouths (y ~0.5) and the flame bases.
const ventsCloseA = (f: number, f0: number) => dolly([-5, 1.2, 8], [-7, 0.8, 4], pushK(f, f0, 0.002), { fov: 48 });
const ventsCloseB = (f: number, f0: number) => dolly([-5, 1.2, 8], [-7, 0.8, 4], pushK(f, f0, 0.002), { fov: 46 }); // RICKSTYLE: Ken Burns zoom only
// shot 5: fire field wide. FIX ROUND 1: was z 19.5 fov 60, so the top
// 45% was empty dark sky and the bottom was empty dark ground. Now
// z 15.5 fov 54: the 5 m tongues read ~45% of frame height and the field
// fills the middle band.
const fieldWideA = (f: number, f0: number) => dolly([-7, 2.1, 15.5], [-7, 2.5, 4], pushK(f, f0, 0.001), { fov: 54 });
const fieldWideB = (f: number, f0: number) => dolly([-7, 2.1, 15.5], [-7, 2.5, 4], pushK(f, f0, 0.001), { fov: 52 }); // RICKSTYLE: Ken Burns zoom only
// shot 6: two fire groups. BATCH2-FIX1: was [1.5,3.5,36] look [1.5,1.5,-4]
// fov 64, so the shot was a dark wide with ~50% empty foreground, the lake
// a thin strip, and the Dallol cluster a tiny smudge at the right edge.
// Now the camera is closer, higher and wider ([1.5,8,32] look [1.5,0.8,-8]
// fov 72/70): both clusters stay in frame through the Ken Burns zoom
// (hero tip x 4.6% at the start, 0.2% at the end, Dallol 84-87%), the lake
// reads as a surface (near 54%, far 46%), the rim fills the top third, and
// the near path sits at ~90%, so the dark foreground is ~10% instead of
// ~50%. The push-in rate is 0.0005 (half the usual 0.001): at 0.001 the
// dolly-in cropped the hero tip out of frame by the end of the shot.
const twoFiresA = (f: number, f0: number) => dolly([1.5, 8, 32], [1.5, 0.8, -8], pushK(f, f0, 0.0005), { fov: 72 });
const twoFiresB = (f: number, f0: number) => dolly([1.5, 8, 32], [1.5, 0.8, -8], pushK(f, f0, 0.0005), { fov: 70 }); // RICKSTYLE: Ken Burns zoom only
// shot 7: lake wide at dawn. FIX ROUND 1: was [0,6,26] fov 60, so the
// foreground was 35% dark speckled ground and the lake was a small disc.
// Now [0,4.2,19] fov 54: the lake fills the frame edge to edge and the
// foreground is a thin strip, not a third of the shot.
const lakeWideA = (f: number, f0: number) => dolly([0, 4.2, 19], [0, 0.2, -16], pushK(f, f0, 0.001), { fov: 54 });
const lakeWideB = (f: number, f0: number) => dolly([0, 4.2, 19], [0, 0.2, -16], pushK(f, f0, 0.001), { fov: 52 }); // RICKSTYLE: Ken Burns zoom only
// shot 8: lake close-up. Low camera near the surface, vapour + acid shimmer.
// BATCH2-FIX1: was [0,1.5,2] look [0,0.3,-10], so the near shore + boulders
// sat below the frame (shore boulder S at y 107%) and the bottom half was
// one wide empty sheet of water. Now the camera pulls back to [0,1.8,5]
// look [0,0.1,-12]: the near shore + boulders enter the bottom of the frame
// (lake near y 69%, boulder S y 70%, rim top y 18%), so the water has a
// foreground edge instead of running off the bottom.
const lakeCloseA = (f: number, f0: number) => dolly([0, 1.8, 5], [0, 0.1, -12], pushK(f, f0, 0.002), { fov: 50 });
const lakeCloseB = (f: number, f0: number) => dolly([0, 1.8, 5], [0, 0.1, -12], pushK(f, f0, 0.002), { fov: 48 }); // RICKSTYLE: Ken Burns zoom only
// shot 9: lake payoff, three-quarter from the southeast.
const lakePayoffA = (f: number, f0: number) => dolly([14, 5, 18], [0, 0.5, -14], pushK(f, f0, 0.001), { fov: 58 });
const lakePayoffB = (f: number, f0: number) => dolly([14, 5, 18], [0, 0.5, -14], pushK(f, f0, 0.001), { fov: 56 }); // RICKSTYLE: Ken Burns zoom only
// shot 10: the miner at work. Miner at (-6, 0, 6.5), sulfur slabs at
// (-5, 0, 6), fire field behind-left. Camera ~4 m away, fov 50: the miner
// reads ~51% of frame height.
const minerWorkA = (f: number, f0: number) => dolly([-5.2, 1.6, 11], [-6.5, 1.1, 4.5], pushK(f, f0, 0.002), { fov: 50 });
const minerWorkB = (f: number, f0: number) => dolly([-5.2, 1.6, 11], [-6.5, 1.1, 4.5], pushK(f, f0, 0.002), { fov: 48 }); // RICKSTYLE: Ken Burns zoom only, close-up on the miner
// shot 11: the carry, tracking shot. FIX ROUND 1: was x 4.5 fov 50, so
// the miner was small against 50%+ empty dark ground and sky. Now x 4.0
// fov 48: the miner fills more of the frame and the path fire behind him
// (world.ts, S11 only) reads in the background.
const carryTrackA = (f: number, f0: number) => dolly([4.0, 1.7, minerZ(f) + 1.3], [0, 1.2, minerZ(f)], pushK(f, f0, 0.001), { fov: 48 });
const carryTrackB = (f: number, f0: number) => dolly([4.0, 1.7, minerZ(f) + 1.3], [0, 1.2, minerZ(f)], pushK(f, f0, 0.001), { fov: 46 }); // RICKSTYLE: slow pan tracking the walker, same distance as A
// shot 12: end card. Tourist (-0.9, 0, 34) + miner (0.9, 0, 34) at the south
// rim, crater + lake behind them. Camera 4 m away, fov 52: both read ~47%.
const endCardA = (f: number, f0: number) => dolly([0, 1.9, 38.5], [0, 1.3, 34], pushK(f, f0, 0.001), { fov: 52 });
const endCardB = (f: number, f0: number) => dolly([0, 1.9, 38.5], [0, 1.3, 34], pushK(f, f0, 0.001), { fov: 50 }); // RICKSTYLE: Ken Burns zoom only

const CAMS: Record<number, Key[]> = {
  // Rule (Konda/4K/Majapahit/Ratu Shima/Keumalahayati/Borobudur/Sukuh): a glide key starts 20 f BEFORE the mid-shot still frame (dur 20), so the
  // still shows the intended second framing. Frame table PROVISIONAL 2026-12-06 (1352 f, 3,7 kata/detik).
  // Mid-shot still frames: S1 f44, S2 f148, S3 f236, S4 f332, S5 f457, S6 f586, S7 f702, S8 f798, S9 f886, S10 f986, S11 f1098, S12 f1227.
  // Batch 1 stills (6): S1 f44, S2 f148, S5 f457, S7 f702, S10 f986, S11 f1098.
  1: [{ f: 0, s: (f) => hookFireA(f, 0) }, { f: 24, dur: 20, s: (f) => hookFireB(f, 24) }],
  2: [{ f: 104, s: (f) => craterWideA(f, 104) }, { f: 128, dur: 20, s: (f) => craterWideB(f, 128) }],
  3: [{ f: 208, s: (f) => flameMedA(f, 208) }, { f: 216, dur: 20, s: (f) => flameMedB(f, 216) }],
  4: [{ f: 280, s: (f) => ventsCloseA(f, 280) }, { f: 312, dur: 20, s: (f) => ventsCloseB(f, 312) }],
  5: [{ f: 400, s: (f) => fieldWideA(f, 400) }, { f: 437, dur: 20, s: (f) => fieldWideB(f, 437) }],
  6: [{ f: 529, s: (f) => twoFiresA(f, 529) }, { f: 566, dur: 20, s: (f) => twoFiresB(f, 566) }],
  7: [{ f: 658, s: (f) => lakeWideA(f, 658) }, { f: 682, dur: 20, s: (f) => lakeWideB(f, 682) }],
  8: [{ f: 762, s: (f) => lakeCloseA(f, 762) }, { f: 778, dur: 20, s: (f) => lakeCloseB(f, 778) }],
  9: [{ f: 850, s: (f) => lakePayoffA(f, 850) }, { f: 866, dur: 20, s: (f) => lakePayoffB(f, 866) }],
  10: [{ f: 938, s: (f) => minerWorkA(f, 938) }, { f: 966, dur: 20, s: (f) => minerWorkB(f, 966) }],
  11: [{ f: 1050, s: (f) => carryTrackA(f, 1050) }, { f: 1078, dur: 20, s: (f) => carryTrackB(f, 1078) }],
  12: [{ f: 1162, s: (f) => endCardA(f, 1162) }, { f: 1207, dur: 20, s: (f) => endCardB(f, 1207) }],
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
 *  DOF on close-ups only (shots 1, 3, 4, 8, 10); wides stay sharp. */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 6, focus: () => [-7, 2.2, 4] }, // the blue fire tongues
  { f: 104, cInf: 0 },
  { f: 208, cInf: 6, focus: () => [-7, 2.0, 4] }, // the flame, no lava
  { f: 280, cInf: 6, focus: () => [-7, 0.8, 4] }, // the crack mouths + pipes
  { f: 400, cInf: 0 },
  { f: 658, cInf: 0 },
  { f: 762, cInf: 6, focus: () => [0, 0.3, -10] }, // the lake surface
  { f: 850, cInf: 0 },
  { f: 938, cInf: 6, focus: () => [-6, 1.1, 6.5] }, // the miner at work
  { f: 1050, cInf: 0 },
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
