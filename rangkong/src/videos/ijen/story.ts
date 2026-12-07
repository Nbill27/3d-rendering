// KAWAH IJEN, API BIRU - Kenapa Api di Kawah Ijen Biru? (TEST ONLY, 57.87 s LOCKED dari VO Kira, 1736 f @ 30 fps, 1080x1920).
// Kawah Ijen, Jawa Timur. Channel INFOIN AJA (test project, JANGAN upload).
// Engine: Remotion + three.js cartoon-3D (world.ts / cast.ts / toon.ts), engine
// copied from the Candi Sukuh project, new Ijen night-crater world (crater wall +
// turquoise lake + blue fire field + sulfur vents, not a pyramid + Lawu).
// VO script (script.md, 139 kata, 12 kalimat). VO Kira DITERIMA 2026-12-06 (audio/vo_kira_full.wav, 55.88 s,
// Whisper small id, audio/whisper_vo_full.json, 139 kata terukur, 2,49 kata/detik, kata terakhir berakhir 55,50 s).
//
// FRAME TABLE LOCKED 2026-12-06 dari timing kata terukur Whisper (VO Kira
// 55,88 s). Satu kalimat = satu shot; batas shot = awal tiap segmen Whisper;
// shot BERURUTAN tanpa jeda mati (b shot N = a shot N+1): jeda antar kalimat
// menahan shot yang sedang berjalan. Ini juga memperbaiki bug laten tabel
// provisional: jeda antar shot membuat shotAt() jatuh ke shot TERAKHIR (S12)
// selama tiap jeda 0,5 detik. TOTAL 1736 frame (frame 0-1735) = 57,87 detik:
// VO 55,88 s (1676 frame) + hold akhir 2 detik (60 frame). TIDAK ada
// peregangan artifisial; durasi video mengikuti VO apa adanya (di bawah
// target 60-70 detik karena Kira membaca 2,49 kata/detik, lebih cepat dari
// perkiraan 2,2 kata/detik di Sukuh).
//
//
export const FPS = 30;
export const TOTAL = 1736;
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

// ---------------- VO segments (LOCKED, Whisper 2026-12-06) ----------------
export type VoSeg = { id: string; a: number; b: number; text: string };
export const VO: VoSeg[] = [
  { id: "SEG01", a: 0.00, b: 5.10, text: "Api biru, 600 derajat, cuma kelihatan jam 2 sampai 5 pagi." },
  { id: "SEG02", a: 5.24, b: 9.88, text: "Ini Kawah Ijen, di ujung timur Jawa, antara Banyuwangi dan Bondowoso." },
  { id: "SEG03", a: 10.38, b: 12.76, text: "Apinya bukan lava, dan bukan cahaya biasa." },
  { id: "SEG04", a: 13.22, b: 17.90, text: "Ini gas belerang yang keluar dari retakan kawah, lalu menyala begitu kena oksigen." },
  { id: "SEG05", a: 18.48, b: 23.74, text: "Apinya bisa setinggi 5 meter, dan Ijen adalah area api biru terbesar di dunia." },
  { id: "SEG06", a: 24.22, b: 28.40, text: "Cuma ada dua tempat di dunia yang punya ini, Ijen dan Dallol di Ethiopia." },
  { id: "SEG07", a: 28.40, b: 33.32, text: "Di kawah yang sama, ada danau selebar 1 kilometer, warnanya toska." },
  { id: "SEG08", a: 33.70, b: 37.96, text: "Tapi jangan tertipu, pH-nya 0,5, hampir sekuat asam aki." },
  { id: "SEG09", a: 38.26, b: 41.02, text: "Danau ini adalah danau kawah paling asam di dunia." },
  { id: "SEG10", a: 41.62, b: 45.42, text: "Di bawah api biru itu, penambang sudah bekerja jauh sebelum turis datang." },
  { id: "SEG11", a: 45.76, b: 50.22, text: "Mereka memikul belerang 70 sampai 90 kilo, naik 3 kilometer ke Paltuding." },
  { id: "SEG12", a: 50.74, b: 55.50, text: "Jadi, kalau kamu ke Ijen, kamu lihat api biru, atau kamu lihat kerja keras mereka dulu?" },
];

export type Phase = "night" | "dawn";
export type ShotDef = {
  id: number; a: number; b: number; light: Phase; vo: string; beat: string;
  chars: string; moves: string[]; text?: string;
};
export const SHOTS: ShotDef[] = [
  // ---- SCENE 1 hook (SEG01: 0-5.10 s, f0-156) ----
  { id: 1, a: 0, b: 157, light: "night", vo: "SEG01", beat: "Hook: blue fire close-up, tongues licking; VO: Api biru, 600 derajat, cuma kelihatan jam 2 sampai 5 pagi",
    chars: "none", moves: ["Ken Burns slow zoom-in (static frame)", "flames flicker + flare", "smoke drifts"], text: "600 DERAJAT / JAM 2 SAMPAI 5 PAGI" },
  // ---- SCENE 2 the crater (SEG02: 5.24-9.88 s, f157-310) ----
  { id: 2, a: 157, b: 311, light: "night", vo: "SEG02", beat: "Wide crater at night, rim + dark lake + smoke; VO: Ini Kawah Ijen, di ujung timur Jawa, antara Banyuwangi dan Bondowoso",
    chars: "none", moves: ["Ken Burns slow zoom-in (static frame)", "smoke drifts", "stars"], text: "KAWAH IJEN" },
  // ---- SCENE 3 not lava (SEG03: 10.38-12.76 s, f311-396) ----
  { id: 3, a: 311, b: 397, light: "night", vo: "SEG03", beat: "Blue flame medium, no orange lava anywhere; VO: Apinya bukan lava, dan bukan cahaya biasa",
    chars: "none", moves: ["Ken Burns slow zoom-in (static frame)", "flames flicker"], text: "BUKAN LAVA" },
  // ---- SCENE 4 the gas (SEG04: 13.22-17.90 s, f397-553) ----
  { id: 4, a: 397, b: 554, light: "night", vo: "SEG04", beat: "Crack + ceramic pipes, gas ignites at the crack mouth; VO: Ini gas belerang yang keluar dari retakan kawah, lalu menyala begitu kena oksigen",
    chars: "none", moves: ["Ken Burns slow zoom-in (static frame)", "gas wisps", "ignition flash", "smoke drifts"], text: "GAS BELERANG" },
  // ---- SCENE 5 five metres (SEG05: 18.48-23.74 s, f554-726) ----
  { id: 5, a: 554, b: 727, light: "night", vo: "SEG05", beat: "The whole fire field wide, tall tongues; VO: Apinya bisa setinggi 5 meter, dan Ijen adalah area api biru terbesar di dunia",
    chars: "none", moves: ["Ken Burns slow zoom-out (static frame)", "tall jet rises", "flames flicker"], text: "5 METER / TERBESAR DI DUNIA" },
  // ---- SCENE 6 two places (SEG06: 24.22-28.40 s, f727-851) ----
  { id: 6, a: 727, b: 852, light: "night", vo: "SEG06", beat: "Two fire groups in one wide (Ijen big left, Dallol small far right); VO: Cuma ada dua tempat di dunia yang punya ini, Ijen dan Dallol di Ethiopia",
    chars: "none", moves: ["Ken Burns slow zoom-in (static frame)", "both fires flicker"], text: "DUA TEMPAT DI DUNIA" },
  // ---- SCENE 7 the lake (SEG07: 28.40-33.32 s, f852-1010) ----
  { id: 7, a: 852, b: 1011, light: "dawn", vo: "SEG07", beat: "Turquoise lake wide at dawn; VO: Di kawah yang sama, ada danau selebar 1 kilometer, warnanya toska",
    chars: "none", moves: ["Ken Burns slow zoom-in (static frame)", "dawn light rises", "lake vapour"], text: "DANAU 1 KILOMETER / TOSKA" },
  // ---- SCENE 8 the acid (SEG08: 33.70-37.96 s, f1011-1147) ----
  { id: 8, a: 1011, b: 1148, light: "dawn", vo: "SEG08", beat: "Lake close-up, acid shimmer + thin vapour; VO: Tapi jangan tertipu, pH-nya 0,5, hampir sekuat asam aki",
    chars: "none", moves: ["Ken Burns slow zoom-in (static frame)", "acid shimmer", "vapour"], text: "pH 0,5 / SEKUAT ASAM AKI" },
  // ---- SCENE 9 the payoff (SEG09: 38.26-41.02 s, f1148-1248) ----
  { id: 9, a: 1148, b: 1249, light: "dawn", vo: "SEG09", beat: "Lake payoff, full crater + dawn sky; VO: Danau ini adalah danau kawah paling asam di dunia",
    chars: "none", moves: ["Ken Burns slow zoom-in (static frame)", "dawn light", "vapour"], text: "PALING ASAM DI DUNIA" },
  // ---- SCENE 10 the miner (SEG10: 41.62-45.42 s, f1249-1372) ----
  { id: 10, a: 1249, b: 1373, light: "night", vo: "SEG10", beat: "The miner breaks yellow sulfur under the blue fire; VO: Di bawah api biru itu, penambang sudah bekerja jauh sebelum turis datang",
    chars: "CHAR_PENAMBANG_IJEN", moves: ["Ken Burns slow zoom-in (static frame)", "hammer strikes", "flames flicker behind", "smoke"], text: "PENAMBANG" },
  // ---- SCENE 11 the carry (SEG11: 45.76-50.22 s, f1373-1521) ----
  { id: 11, a: 1373, b: 1522, light: "night", vo: "SEG11", beat: "The miner carries two baskets up the path to Paltuding (tracking shot); VO: Mereka memikul belerang 70 sampai 90 kilo, naik 3 kilometer ke Paltuding",
    chars: "CHAR_PENAMBANG_IJEN", moves: ["slow pan tracking the miner (no dolly)", "walk cycle", "baskets sway", "smoke"], text: "70 SAMPAI 90 KILO / 3 KILOMETER" },
  // ---- SCENE 12 the loop (SEG12: 50.74-55.50 s, f1522-1735) ----
  { id: 12, a: 1522, b: 1736, light: "dawn", vo: "SEG12", beat: "End card: tourist + miner at the south rim, thin dawn; VO: Jadi, kalau kamu ke Ijen, kamu lihat api biru, atau kamu lihat kerja keras mereka dulu?",
    chars: "CHAR_TURIS_IJEN + CHAR_PENAMBANG_IJEN", moves: ["Ken Burns slow zoom-in (static frame)", "tourist points at fire, turns to miner", "dawn light"], text: "API BIRU ATAU KERJA KERAS? / TULIS DI KOMENTAR / INFOIN AJA" },
];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

// ---------------- the miner's walk in shot 11 ----------------
// The miner walks south on the Paltuding path from z 10 to z 20 over the shot
// (149 f, 10 m in 5.0 s is a steady loaded walk, and the camera tracks him).
// cast.ts and world.ts import this same helper so the walk cycle phase and
// the camera track stay in sync.
/** FIX 8: the carry walk is shorter and slower (z 12.3 -> 16.7, 4.4 m in
 *  149 f, ~1 m/s, was 10 -> 20, ~2 m/s): the static wide camera frames a
 *  4.4 m stretch of path, and the miner crosses it in one shot. A burdened
 *  trudge under a 90 kg load, not a brisk hike. */
export const minerZ = (f: number) => 12.3 + clamp01((f - 1373) / 149) * 4.4;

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
const hookFireA = (f: number, f0: number) => dolly([-7, 1.8, 12.5], [-7, 2.6, 4], pushK(f, f0, 0), { fov: 50 });
const hookFireB = (f: number, f0: number) => dolly([-7, 1.8, 12.5], [-7, 2.6, 4], pushK(f, f0, 0), { fov: 50 }); // FIX 8: frozen, same fov as A (pure static frame)
// shot 2: crater wide from the south floor. Lake (0, 0, -16) + far rim wall
// + stars + smoke in frame. FIX ROUND 1: was [0,6,32] fov 62, so 70% of
// the frame was empty dark sky + empty dark ground. Now closer and lower
// ([-3.5,4.2,24], fov 58): the lake fills the middle, the fire reads big on
// the left, the rim sits lower in frame, sky is a band, not a void.
// Camera sits 2 m west of centre so the fire field (-7,0,4) stays in
// frame at the left edge instead of sliding out (proj: x ~8%).
const craterWideA = (f: number, f0: number) => dolly([-3.5, 4.2, 24], [-2.5, 1.0, -14], pushK(f, f0, 0), { fov: 58 });
const craterWideB = (f: number, f0: number) => dolly([-3.5, 4.2, 24], [-2.5, 1.0, -14], pushK(f, f0, 0), { fov: 58 }); // FIX 8: frozen, same fov as A
// shot 3: flame medium, three-quarter from the east so it does not repeat S1.
// NO orange lava anywhere in frame.
const flameMedA = (f: number, f0: number) => dolly([-4.5, 1.8, 9.5], [-7, 2.0, 4], pushK(f, f0, 0), { fov: 50 });
const flameMedB = (f: number, f0: number) => dolly([-4.5, 1.8, 9.5], [-7, 2.0, 4], pushK(f, f0, 0), { fov: 50 }); // FIX 8: frozen, same fov as A
// shot 4: vents + ceramic pipes close-up. Low camera looking at the crack
// mouths (y ~0.5) and the flame bases.
const ventsCloseA = (f: number, f0: number) => dolly([-5, 1.2, 8], [-7, 0.8, 4], pushK(f, f0, 0), { fov: 48 });
const ventsCloseB = (f: number, f0: number) => dolly([-5, 1.2, 8], [-7, 0.8, 4], pushK(f, f0, 0), { fov: 48 }); // FIX 8: frozen, same fov as A
// shot 5: fire field wide. FIX ROUND 1: was z 19.5 fov 60, so the top
// 45% was empty dark sky and the bottom was empty dark ground. Now
// z 15.5 fov 54: the 5 m tongues read ~45% of frame height and the field
// fills the middle band.
const fieldWideA = (f: number, f0: number) => dolly([-7, 2.1, 15.5], [-7, 2.5, 4], pushK(f, f0, 0), { fov: 54 });
const fieldWideB = (f: number, f0: number) => dolly([-7, 2.1, 15.5], [-7, 2.5, 4], pushK(f, f0, 0), { fov: 54 }); // FIX 8: frozen, same fov as A
// shot 6: two fire groups. BATCH2-FIX1: was [1.5,3.5,36] look [1.5,1.5,-4]
// fov 64, so the shot was a dark wide with ~50% empty foreground, the lake
// a thin strip, and the Dallol cluster a tiny smudge at the right edge.
// Now the camera is closer, higher and wider ([1.5,8,32] look [1.5,0.8,-8]
// fov 72): both clusters stay in frame in the frozen wide (hero tip
// x ~4.6%, Dallol 84-87%), the lake reads as a surface (near 54%, far
// 46%), the rim fills the top third, and the near path sits at ~90%, so
// the dark foreground is ~10% instead of ~50%. FIX 8: push-in frozen
// (rate 0): the old 0.0005 dolly-in cropped the hero tip out of frame by
// the end of the shot; frozen, the tip stays at its start position.
const twoFiresA = (f: number, f0: number) => dolly([1.5, 8, 32], [1.5, 0.8, -8], pushK(f, f0, 0), { fov: 72 });
const twoFiresB = (f: number, f0: number) => dolly([1.5, 8, 32], [1.5, 0.8, -8], pushK(f, f0, 0), { fov: 72 }); // FIX 8: frozen, same fov as A
// shot 7: lake wide at dawn. FIX ROUND 1: was [0,6,26] fov 60, so the
// foreground was 35% dark speckled ground and the lake was a small disc.
// Now [0,4.2,19] fov 54: the lake fills the frame edge to edge and the
// foreground is a thin strip, not a third of the shot.
const lakeWideA = (f: number, f0: number) => dolly([0, 4.2, 19], [0, 0.2, -16], pushK(f, f0, 0), { fov: 54 });
const lakeWideB = (f: number, f0: number) => dolly([0, 4.2, 19], [0, 0.2, -16], pushK(f, f0, 0), { fov: 54 }); // FIX 8: frozen, same fov as A
// shot 8: lake close-up. Low camera near the surface, vapour + acid shimmer.
// BATCH2-FIX1: was [0,1.5,2] look [0,0.3,-10], so the near shore + boulders
// sat below the frame (shore boulder S at y 107%) and the bottom half was
// one wide empty sheet of water. Now the camera pulls back to [0,1.8,5]
// look [0,0.1,-12]: the near shore + boulders enter the bottom of the frame
// (lake near y 69%, boulder S y 70%, rim top y 18%), so the water has a
// foreground edge instead of running off the bottom.
const lakeCloseA = (f: number, f0: number) => dolly([0, 1.8, 5], [0, 0.1, -12], pushK(f, f0, 0), { fov: 50 });
const lakeCloseB = (f: number, f0: number) => dolly([0, 1.8, 5], [0, 0.1, -12], pushK(f, f0, 0), { fov: 50 }); // FIX 8: frozen, same fov as A
// shot 9: lake payoff, three-quarter from the southeast.
const lakePayoffA = (f: number, f0: number) => dolly([14, 5, 18], [0, 0.5, -14], pushK(f, f0, 0), { fov: 58 });
const lakePayoffB = (f: number, f0: number) => dolly([14, 5, 18], [0, 0.5, -14], pushK(f, f0, 0), { fov: 58 }); // FIX 8: frozen, same fov as A
// shot 10: the miner at work. Miner at (-6, 0, 6.5), sulfur lumps beside
// him at (-3.8..-2.2, 5.2..6.8) (FIX 8: no longer under his feet), fire
// field behind-left. Camera ~4 m away, fov 50: the miner reads ~51% of
// frame height. Hard cut at f1330 to a face close-up (head ~60%).
const minerWorkA = (f: number, f0: number) => dolly([-5.2, 1.6, 11], [-6.5, 1.1, 4.5], pushK(f, f0, 0), { fov: 50 });
const minerWorkB = (f: number, f0: number) => dolly([-5.2, 1.6, 11], [-6.5, 1.1, 4.5], pushK(f, f0, 0), { fov: 50 }); // FIX 8: frozen, same fov as A
// shot 10 close-up (FIX 8): the miner's face, head ~60% of frame height.
// Camera 2.4 m from his face, fov 36: the head (0.9 m) subtends ~58% of
// frame height. Hard cut at f1330, AFTER the mid still (f1311), so the
// still still shows the medium work shot and the close-up is a 1.4 s
// insert at the end of the shot. DOF focus stays on the miner (story.ts
// DOF table), so the close-up stays sharp.
const minerCloseup = (f: number, f0: number) => dolly([-5.0, 1.7, 8.7], [-6, 1.5, 6.5], pushK(f, f0, 0), { fov: 36 });
// shot 11: the carry, STATIC WIDE framing (FIX 8). The old shot tracked
// the miner (camera x 4.0 following minerZ), so the framing never changed
// and the walk read as a treadmill. Now the camera is frozen west of the
// path, looking east across it, fov 72: the miner walks z 12 -> 17 across
// a still frame (enters screen-left far, exits screen-right near, ~23% of
// frame height at mid-shot: a wide shot, like Ricks). The walk is shorter
// (5 m, was 10 m) and slower (1 m/s, was 2 m/s): a burdened trudge under
// a 90 kg load, not a brisk hike. The path fire (world.ts) moved to
// (2.5, 11.5) so it stays in the left background of this framing.
const carryStaticA = (f: number, f0: number) => dolly([-6.0, 1.7, 14.5], [0, 1.2, 14.5], pushK(f, f0, 0), { fov: 72 });
const carryStaticB = (f: number, f0: number) => dolly([-6.0, 1.7, 14.5], [0, 1.2, 14.5], pushK(f, f0, 0), { fov: 72 }); // FIX 8: frozen, same fov as A
// shot 12: end card. Tourist (-0.9, 0, 34) + miner (0.9, 0, 34) at the south
// rim, crater + lake behind them. Camera 4 m away, fov 52: both read ~47%.
const endCardA = (f: number, f0: number) => dolly([0, 1.9, 38.5], [0, 1.3, 34], pushK(f, f0, 0), { fov: 52 });
const endCardB = (f: number, f0: number) => dolly([0, 1.9, 38.5], [0, 1.3, 34], pushK(f, f0, 0), { fov: 52 }); // FIX 8: frozen, same fov as A

const CAMS: Record<number, Key[]> = {
  // Rule (Konda/4K/Majapahit/Ratu Shima/Keumalahayati/Borobudur/Sukuh): a glide key starts 20 f BEFORE the mid-shot still frame (dur 20), so the
  // still shows the intended second framing. Frame table LOCKED 2026-12-06 (1736 f, Whisper VO).
  // Mid-shot still frames: S1 f78, S2 f234, S3 f354, S4 f475, S5 f640, S6 f789, S7 f931, S8 f1079, S9 f1198, S10 f1311, S11 f1447, S12 f1629.
  // Batch 1 stills (6): S1 f78, S2 f234, S5 f640, S7 f931, S10 f1311, S11 f1447.
  1: [{ f: 0, s: (f) => hookFireA(f, 0) }, { f: 58, dur: 20, s: (f) => hookFireB(f, 58) }],
  2: [{ f: 157, s: (f) => craterWideA(f, 157) }, { f: 214, dur: 20, s: (f) => craterWideB(f, 214) }],
  3: [{ f: 311, s: (f) => flameMedA(f, 311) }, { f: 334, dur: 20, s: (f) => flameMedB(f, 334) }],
  4: [{ f: 397, s: (f) => ventsCloseA(f, 397) }, { f: 455, dur: 20, s: (f) => ventsCloseB(f, 455) }],
  5: [{ f: 554, s: (f) => fieldWideA(f, 554) }, { f: 620, dur: 20, s: (f) => fieldWideB(f, 620) }],
  6: [{ f: 727, s: (f) => twoFiresA(f, 727) }, { f: 769, dur: 20, s: (f) => twoFiresB(f, 769) }],
  7: [{ f: 852, s: (f) => lakeWideA(f, 852) }, { f: 911, dur: 20, s: (f) => lakeWideB(f, 911) }],
  8: [{ f: 1011, s: (f) => lakeCloseA(f, 1011) }, { f: 1059, dur: 20, s: (f) => lakeCloseB(f, 1059) }],
  9: [{ f: 1148, s: (f) => lakePayoffA(f, 1148) }, { f: 1178, dur: 20, s: (f) => lakePayoffB(f, 1178) }],
  10: [{ f: 1249, s: (f) => minerWorkA(f, 1249) }, { f: 1291, dur: 20, s: (f) => minerWorkB(f, 1291) }, { f: 1330, cut: true, s: (f) => minerCloseup(f, 1330) }],
  11: [{ f: 1373, s: (f) => carryStaticA(f, 1373) }, { f: 1427, dur: 20, s: (f) => carryStaticB(f, 1427) }],
  12: [{ f: 1522, s: (f) => endCardA(f, 1522) }, { f: 1609, dur: 20, s: (f) => endCardB(f, 1609) }],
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
  { f: 157, cInf: 0 },
  { f: 311, cInf: 6, focus: () => [-7, 2.0, 4] }, // the flame, no lava
  { f: 397, cInf: 6, focus: () => [-7, 0.8, 4] }, // the crack mouths + pipes
  { f: 554, cInf: 0 },
  { f: 852, cInf: 0 },
  { f: 1011, cInf: 6, focus: () => [0, 0.3, -10] }, // the lake surface
  { f: 1148, cInf: 0 },
  { f: 1249, cInf: 6, focus: () => [-6, 1.1, 6.5] }, // the miner at work
  { f: 1373, cInf: 0 },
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
