// KONDA — "Kebakaran Hutan di Konda, Konawe Selatan, Sulawesi Tenggara" (137 s, 4110 f @ 30 fps, 1080x1920).
// Shot plan for the Remotion + three.js rebuild (cartoon 3D world, 2D characters, all from code).
// Same engine as the Papua video (world.ts / cast.ts reused, retimed to the Konda timeline).
//
// VO (audio/cues.md — measured with faster-whisper, word timestamps, 23 sentences, all aligned):
// VO01 0.00-5.68, VO02 6.56-11.02, VO03 11.98-16.22, VO04 17.52-22.98, VO05 23.88-34.72,
// VO06 35.54-41.84, VO07 42.40-46.72, VO08 47.66-53.94, VO09 54.38-63.96, VO10 64.46-65.52,
// VO11 66.36-69.18, VO12 69.96-72.08, VO13 72.82-74.88, VO14 75.98-84.62, VO15 85.50-90.44,
// VO16 91.48-100.34, VO17 100.94-111.10, VO18 112.06-114.52, VO19 115.22-118.78, VO20 119.68-121.60,
// VO21 122.50-126.70, VO22 127.36-128.36, VO23 129.20-134.12. Last word ends f4024.
// The black closing card (shot 45) starts f4024, after the last word, like Papua shot 19.
//
// Camera grammar (from cartoon_3d_short, per the user spec): every move is a smootherstep glide,
// every hold creeps push-in (never a static hold >= 4 f), framing changes ONLY via hard cut,
// one narrative beat = one cut, NO cross-dissolves, NO random shake. Wind blows +x (screen right)
// in every shot; fire spreads right.
//
// Facts (locked, research/FACTS.md): Konda is a real district in Konawe Selatan, Sulawesi Tenggara.
// NO news report found about a fire in Konda specifically; NO verified hectare/hotspot/date figures;
// the palm-oil land-clearing allegation is UNVERIFIED; no official BPBD/pemda statement found.
// The script's own wording is cautious ("dilaporkan", "dugaan", "masih perlu diselidiki") — keep it.
// NO company/individual names. NO figures label shot (unlike Papua shot 5).
// The fire arc is HONEST about the script: the fire keeps burning through the questions section
// (the questions are unanswered), the hose crew visualises the DEMAND ("pastikan titik api
// ditangani"), it does not claim the fire was put out; the sprout/green hope is aspirational.
export const FPS = 30;
export const TOTAL = 4110;
export const SEED = 20261108;
export const D0 = 0; // ground plane y
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
/** reference camera ease: symmetric smootherstep (attack = release) */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };

// ---------------- VO segments (audio/cues.md — measured from the wowo voice note) ----------------
export type VoSeg = { id: string; a: number; text: string };
export const VO: VoSeg[] = [
  { id: "VO01", a: 0.0, text: "Bayangkan, suatu hari nanti kita hanya bisa melihat hutan ini melalui foto dan video." },
  { id: "VO02", a: 6.56, text: "Bukan karena musim berganti. Bukan pula karena bencana alam semata." },
  { id: "VO03", a: 11.98, text: "Tetapi karena hutan yang seharusnya kita jaga, kini dilalap api." },
  { id: "VO04", a: 17.52, text: "Inilah kabar kebakaran hutan dan lahan di Konda, Kabupaten Konawe Selatan, Sulawesi Tenggara." },
  { id: "VO05", a: 23.88, text: "Dalam beberapa hari terakhir, video dan laporan mengenai kebakaran ini mulai beredar di media sosial. Asap tebal terlihat membumbung, sementara kawasan hutan dilaporkan terbakar." },
  { id: "VO06", a: 35.54, text: "Bahkan, muncul dugaan bahwa kebakaran ini berkaitan dengan aktivitas pembukaan lahan untuk perkebunan kelapa sawit." },
  { id: "VO07", a: 42.4, text: "Namun, penyebab pastinya dan siapa yang bertanggung jawab masih perlu diselidiki." },
  { id: "VO08", a: 47.66, text: "Jika benar ada pihak yang sengaja membakar hutan demi kepentingan pembukaan lahan, lalu membiarkan api meluas, ini bukan sekadar tindakan yang tidak bertanggung jawab." },
  { id: "VO09", a: 54.38, text: "Ini adalah ancaman bagi lingkungan, kehidupan satwa, sumber air, dan masyarakat yang tinggal di sekitarnya." },
  { id: "VO10", a: 64.46, text: "Pertanyaannya sekarang..." },
  { id: "VO11", a: 66.36, text: "Di mana penanganan terhadap kebakaran yang sedang dilaporkan warga?" },
  { id: "VO12", a: 69.96, text: "Di mana penjelasan resmi pemerintah daerah?" },
  { id: "VO13", a: 72.82, text: "Sudah sejauh mana upaya pemadaman dilakukan?" },
  { id: "VO14", a: 75.98, text: "Hingga video ini dibuat, belum ditemukan keterangan resmi yang dapat memastikan perkembangan penanganan kebakaran terbaru ini maupun penetapan status bencana nasional." },
  { id: "VO15", a: 85.5, text: "Tetapi, apakah kita harus menunggu sampai semuanya semakin parah untuk memberikan perhatian?" },
  { id: "VO16", a: 91.48, text: "Kami meminta pemerintah daerah, pemerintah provinsi, BPBD, dinas terkait, dan aparat penegak hukum untuk segera memberikan penjelasan terbuka." },
  { id: "VO17", a: 100.94, text: "Pastikan titik api ditangani. Selidiki penyebabnya. Usut jika ditemukan unsur kesengajaan. Dan jangan biarkan hutan terus menjadi korban kepentingan manusia yang tidak bertanggung jawab." },
  { id: "VO18", a: 112.06, text: "Hutan bukan sekadar kumpulan pepohonan." },
  { id: "VO19", a: 115.22, text: "Di dalamnya ada kehidupan yang tidak bisa bersuara untuk membela dirinya sendiri." },
  { id: "VO20", a: 119.68, text: "Jangan tunggu sampai semuanya menjadi abu." },
  { id: "VO21", a: 122.5, text: "Konda membutuhkan perhatian. Sulawesi Tenggara membutuhkan tindakan nyata." },
  { id: "VO22", a: 127.36, text: "Selamatkan hutan kita." },
  { id: "VO23", a: 129.2, text: "Karena ketika hutan kehilangan kehidupan, manusia juga akan kehilangan masa depannya." },
];

// ---------------- fire model (world space, metres; wind +x, fire spreads right) ----------------
// Konda timeline constants (frames). world.ts / cast.ts import these instead of hard-coded Papua frames.
export const FIRE_START_F = 359; // small flame starts, shot 5 (VO03 "kini dilalap api")
export const ASH_START_F = 526; // ash starts drifting, shot 7 aerial
export const HOSE_A = 2920; // hose spray starts, shot 33
export const HOSE_B = 3130; // hose spray ends, flame out, shot 34
export const SPROUT_START_F = 3530; // sprout grows in, shot 39
export const HOPE_A = 3675; // sprout glow + warm beam on, shot 41
export const HOPE_B = 3900; // beam off, wide sky, shot 44
export const FIRE_ORIGIN: V3 = [8, 0, 6]; // the small flame of shot 5
export const FIRE_MAX_X = 63; // leading edge when the fire is fully spread (end of shot 18)
/** 0 = no fire yet, 1 = fully spread. Flame appears f359, spreads through f1500, then STAYS spread. */
export const fireU = (f: number) => (f < FIRE_START_F ? 0 : f < 1500 ? smooth((f - FIRE_START_F) / (1500 - FIRE_START_F)) : 1);
/** leading-edge x of the fire front at frame f (monotonic: the front never retreats) */
export const fireFrontX = (f: number) => FIRE_ORIGIN[0] + (FIRE_MAX_X - FIRE_ORIGIN[0]) * fireU(f);
/** charred ground extends from the origin to this x at frame f (monotonic: burned land never un-burns) */
export const charEndX = (f: number) => FIRE_ORIGIN[0] + (FIRE_MAX_X - FIRE_ORIGIN[0]) * Math.max(0, fireU(f) - 0.08);
/** flame intensity: full while the fire burns (shots 5-32), beaten back through shots 33-34 (the hose
 *  shots, visualising the DEMAND to handle the fire), OUT from shot 35. Only cooling embers remain. */
export const flameU = (f: number) => (f < FIRE_START_F ? 0 : f < HOSE_A ? 1 : f < HOSE_B ? 1 - (f - HOSE_A) / (HOSE_B - HOSE_A) : 0);
/** smoke density: full while the fire burns, thinning to wisps in the charred phase, a last thread in hope */
export const smokeU = (f: number) => (f < FIRE_START_F ? 0 : f < HOSE_B ? 1 : f < 3563 ? 0.35 : 0.15);

// ---------------- shots ----------------
export type Phase = "morning" | "fire" | "smoke" | "charred" | "hope";
export type ShotDef = {
  id: number; a: number; b: number; light: Phase; vo: string; beat: string;
  chars: string; moves: string[]; text?: string;
  /** Karansebes big keyword (ALL CAPS, Poppins ExtraBold 88-130px, centred).
      Shots 44 (sky tail) and 45 (black #SELAMATKANHUTAN card) have none. */
  keyword?: string;
  /** keyword vertical anchor as a fraction of frame height (default 0.40);
      moved when the default would cover a face or the main action. */
  kwY?: number;
};
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 90, light: "morning", vo: "VO01", beat: "Aerial dive over healthy forest + river, then low close-up by the water: villager strolls toward camera with a bucket",
    chars: "CHAR_WARGA_1 (bucket, strolls by the wetland)", moves: ["camera aerial dive + glide", "villager strolls toward camera", "clouds drift +x", "birds fly +x", "grass sway", "water shimmer"], keyword: "BAYANGKAN", kwY: 0.18 },
  { id: 2, a: 90, b: 180, light: "morning", vo: "VO01", beat: "Low glide through forest, villager walks frame-right, village behind",
    chars: "CHAR_WARGA_1 (bucket)", moves: ["camera low tracking glide", "villager walk cycle (R foot, L foot)", "grass sway + foreground pass", "birds", "clouds drift"], keyword: "HUTAN", kwY: 0.18 },
  { id: 3, a: 180, b: 270, light: "morning", vo: "VO02", beat: "Villager stops, looks around at the green forest; dry leaves drift past",
    chars: "CHAR_WARGA_1 (looks around)", moves: ["camera medium push-in", "villager head turn (pose snap)", "dry leaves drift +x", "grass sway", "clouds drift"], keyword: "MUSIM", kwY: 0.18 },
  { id: 4, a: 270, b: 359, light: "morning", vo: "VO02", beat: "Villager looks up at the sky; pale clouds, no rain; dry grass in the foreground",
    chars: "CHAR_WARGA_1 (looks up)", moves: ["camera low angle tilt up", "villager head turn up", "clouds drift +x", "grass sway"], keyword: "ALAM", kwY: 0.18 },
  { id: 5, a: 359, b: 450, light: "fire", vo: "VO03", beat: "Villager stops, points at a small flame starting in dry grass",
    chars: "CHAR_WARGA_1 (point)", moves: ["camera push-in", "villager stops + points (pose snap)", "flame flicker starts", "grass sway", "smoke wisp rises"], keyword: "API", kwY: 0.18 },
  { id: 6, a: 450, b: 526, light: "fire", vo: "VO03", beat: "Close-up: small fire spreading right; villager worried (expression snap), full body in frame",
    chars: "CHAR_WARGA_1 (worried)", moves: ["camera cut fire CU -> full-body medium", "fire spreads +x", "embers drift +x", "face expression snap (neutral -> worried)", "smoke drifts +x"], keyword: "DILALAP", kwY: 0.62 },
  { id: 7, a: 526, b: 610, light: "fire", vo: "VO04", beat: "Aerial pullback over burning forest + smoke columns",
    chars: "none", moves: ["camera aerial pullback", "fire wall advances +x", "smoke columns rise + drift +x", "embers rise", "grass sway"], keyword: "KONDA" },
  { id: 8, a: 610, b: 716, light: "fire", vo: "VO04", beat: "Tracking the fire wall from the front side: villager flees toward camera, flame wall behind him",
    chars: "CHAR_WARGA_1 (runs ahead of the fire, bucket)", moves: ["camera tracking glide with the front", "villager runs toward camera ahead of the front", "flame wall flickers + licks +x behind him", "embers stream +x", "smoke billows", "charred ground grows"], keyword: "KEBAKARAN", kwY: 0.18 },
  { id: 9, a: 716, b: 810, light: "fire", vo: "VO05", beat: "Smoke columns thicken, villager at the burn edge points back at the fire, birds leave",
    chars: "CHAR_WARGA_2 (points at the smoke)", moves: ["camera push-in on the watcher", "villager points at the fire (pose snap)", "smoke columns grow + drift +x", "birds fly away +x", "fire glow pulses", "ash drifts +x"], keyword: "ASAP", kwY: 0.18 },
  { id: 10, a: 810, b: 900, light: "fire", vo: "VO05", beat: "Fire front advances: tight low shot, villager flees toward camera, charred trunks + embers at the burn edge",
    chars: "CHAR_WARGA_1 (runs ahead of the fire, bucket)", moves: ["camera low tracking with the front", "villager runs toward camera ahead of the front", "fire front advances +x", "hero trees char as the front passes", "embers + ash +x", "smoke over camera"], keyword: "MELUAS", kwY: 0.68 },
  { id: 11, a: 900, b: 990, light: "fire", vo: "VO05", beat: "Wide: scale of the burn, charred ground behind the front, runner at the fire line",
    chars: "CHAR_WARGA_1 (runs at the front)", moves: ["camera slow crane up", "runner flees at the front", "fire front at full spread", "smoke sheet drifts +x", "ash falls", "charred trunks stand"], keyword: "TERBAKAR", kwY: 0.18 },
  { id: 12, a: 990, b: 1066, light: "fire", vo: "VO05", beat: "Villager at the burn edge holds his arm up toward the smoke, recording it (medsos beat)",
    chars: "CHAR_WARGA_2 (raised arm, recording)", moves: ["camera medium push-in on the watcher", "villager raised-arm pose", "smoke billows", "embers drift +x"], keyword: "MEDSOS", kwY: 0.18 },
  { id: 13, a: 1066, b: 1160, light: "fire", vo: "VO06", beat: "Aerial over the burned clearing edge, smoke wisps, ash",
    chars: "none", moves: ["camera aerial pullback", "smoke wisps drift +x", "ash drifts +x", "charred ground"], keyword: "DUGAAN" },
  { id: 14, a: 1160, b: 1272, light: "fire", vo: "VO06", beat: "Low push-in along the charred clearing edge, smoke wisps, ash, no people",
    chars: "none", moves: ["camera slow tracking", "ash drifts +x", "smoke wisp curls", "light dims"], keyword: "SAWIT" },
  { id: 15, a: 1272, b: 1360, light: "smoke", vo: "VO07", beat: "Settlement in smoke: mother closes the window, child beside her",
    chars: "CHAR_IBU, CHAR_ANAK", moves: ["camera dolly toward house", "mother closes window (arm snap)", "smoke drifts past house", "cloth / curtain sway", "ash drifts +x"], keyword: "DISELIDIKI", kwY: 0.18 },
  { id: 16, a: 1360, b: 1430, light: "smoke", vo: "VO07", beat: "Close-up: child covers nose with white cloth, mother holds his hand",
    chars: "CHAR_IBU, CHAR_ANAK", moves: ["camera push-in to faces", "child raises cloth (arm snap)", "mother reaches for hand", "smoke drifts behind", "eyes blink + worried snap"], keyword: "BUKTI", kwY: 0.18 },
  { id: 17, a: 1430, b: 1530, light: "fire", vo: "VO08", beat: "Fire wall close, embers stream; villager watches from the burn edge",
    chars: "CHAR_WARGA_2 (watches the wall)", moves: ["camera front-side tracking", "flame wall flickers + licks +x", "embers stream +x", "smoke billows"], keyword: "SENGAJA", kwY: 0.18 }, // batch 3: kwY 0.40 -> 0.18 (watcher centred under the keyword band; at 0.40 it would sit just above his head)
  { id: 18, a: 1530, b: 1631, light: "fire", vo: "VO08", beat: "Villager runs ahead of the fire, charred trunks + embers behind",
    chars: "CHAR_WARGA_1 (runs ahead of the fire, bucket)", moves: ["camera low tracking with the front", "villager runs toward camera ahead of the front", "fire front advances +x", "hero trees char as the front passes", "embers + ash +x"], keyword: "MEMBIARKAN", kwY: 0.68 },
  { id: 19, a: 1631, b: 1730, light: "smoke", vo: "VO09", beat: "Wide: smoke over the forest canopy, birds leaving",
    chars: "none", moves: ["camera high aerial drift", "smoke sheet drifts +x", "birds fly away +x", "canopy sways"], keyword: "LINGKUNGAN" },
  { id: 20, a: 1730, b: 1830, light: "smoke", vo: "VO09", beat: "Birds fly away over the smoke; empty branches in the foreground",
    chars: "none", moves: ["camera slow rise", "birds fly +x", "branches sway", "smoke drifts +x"], keyword: "SATWA", kwY: 0.18 },
  { id: 21, a: 1830, b: 1934, light: "smoke", vo: "VO09", beat: "River / wetland, water low; villager kneels at the water's edge",
    chars: "CHAR_WARGA_1 (kneels at the water)", moves: ["camera low push-in", "water shimmer", "grass sway", "birds distant"], keyword: "AIR", kwY: 0.18 },
  { id: 22, a: 1934, b: 2010, light: "smoke", vo: "VO10", beat: "Villager stands still, faces camera, dark smoke sky behind (the question beat)",
    chars: "CHAR_WARGA_1 (faces camera)", moves: ["camera medium push-in", "head turn to camera", "smoke drifts +x", "ash drifts +x"], keyword: "PERTANYAAN", kwY: 0.18 }, // batch 4: close face-CU framing (same as shot 6) — at 0.40 the keyword sat across the face (head ny 0.32, keyword band ny 0.06..0.20)
  { id: 23, a: 2010, b: 2099, light: "smoke", vo: "VO11", beat: "Village street in smoke, empty, no officials; slow push-in",
    chars: "none", moves: ["camera slow push-in", "smoke drifts +x", "ash drifts +x", "cloth sway"], keyword: "PENANGANAN", kwY: 0.18 },
  { id: 24, a: 2099, b: 2185, light: "smoke", vo: "VO12", beat: "Village houses in smoke, quiet; slow dolly toward the houses",
    chars: "none", moves: ["camera dolly", "smoke drifts +x", "ash drifts +x"], keyword: "PEMERINTAH", kwY: 0.18 },
  { id: 25, a: 2185, b: 2279, light: "smoke", vo: "VO13", beat: "Villager waits at the burn edge, smoke drifting, no crew yet",
    chars: "CHAR_WARGA_2 (waits at the burn edge)", moves: ["camera push-in on the watcher", "smoke drifts +x", "embers glow ahead", "ash drifts +x"], keyword: "PEMADAMAN", kwY: 0.18 }, // batch 5: close watcher shot, 0.40 would cover the face (same rule as S09/S11/S17)
  { id: 26, a: 2279, b: 2370, light: "smoke", vo: "VO14", beat: "Aerial over smoke-covered forest, grey, no clear view",
    chars: "none", moves: ["camera aerial drift", "smoke sheet drifts +x", "ash drifts +x"], keyword: "RESMI" },
  { id: 27, a: 2370, b: 2460, light: "smoke", vo: "VO14", beat: "Mother + child waiting at the house door in smoke",
    chars: "CHAR_IBU, CHAR_ANAK", moves: ["camera dolly toward house", "smoke drifts past house", "curtain sway", "ash drifts +x"], keyword: "MENUNGGU", kwY: 0.18 },
  { id: 28, a: 2460, b: 2565, light: "charred", vo: "VO14", beat: "Charred ground, thin smoke wisps, grey light",
    chars: "none", moves: ["camera slow tracking", "ash drifts +x", "smoke wisp curls", "light dims", "embers pulse faintly"], keyword: "STATUS" },
  { id: 29, a: 2565, b: 2640, light: "charred", vo: "VO15", beat: "Cooling embers in grey light, last smoke thread",
    chars: "none", moves: ["camera slow push-in on embers", "ember glow pulses", "smoke thread rises + drifts +x", "ash settles", "cold haze"], keyword: "PARAH" },
  { id: 30, a: 2640, b: 2744, light: "smoke", vo: "VO15", beat: "Villager looks at the burn, hands on hips, smoke behind",
    chars: "CHAR_WARGA_2 (looks at the burn)", moves: ["camera push-in on the watcher", "smoke drifts +x", "embers glow ahead", "ash drifts +x"], keyword: "PERHATIAN", kwY: 0.18 }, // batch 5: close watcher shot, 0.40 would cover the face (same rule as S09/S11/S17)
  { id: 31, a: 2744, b: 2830, light: "smoke", vo: "VO16", beat: "Officer (BPBD) walks toward camera through light smoke, crew behind him",
    chars: "CHAR_PETUGAS, CHAR_WARGA_1, CHAR_WARGA_2", moves: ["camera tracking with the crew", "walk cycles (R, L)", "smoke parts", "embers glow ahead"], keyword: "BPBD", kwY: 0.18 }, // batch 6 fix: close character shot, 0.40 covered the officer's face (head ny 0.15, keyword band ny 0.13-0.27)
  { id: 32, a: 2830, b: 2920, light: "smoke", vo: "VO16", beat: "Officer + villagers advance with hose and bucket toward the fire",
    chars: "CHAR_PETUGAS, CHAR_WARGA_1, CHAR_WARGA_2", moves: ["camera tracking with the crew", "walk cycles (R, L)", "hose drags behind", "smoke parts", "embers glow ahead"], keyword: "PETUGAS", kwY: 0.18 },
  { id: 33, a: 2920, b: 3028, light: "smoke", vo: "VO16/VO17", beat: "Water sprays onto embers, steam rises, fire beaten back",
    chars: "CHAR_PETUGAS, CHAR_WARGA_2", moves: ["camera push-in on spray", "water arc shimmers", "steam billows up", "embers dim + hiss", "officer braces (lean)"], keyword: "BERJUANG", kwY: 0.18 },
  { id: 34, a: 3028, b: 3130, light: "smoke", vo: "VO17", beat: "Hose spray continues, officer braces, embers dim",
    chars: "CHAR_PETUGAS, CHAR_WARGA_2", moves: ["camera push-in on spray, second angle", "water arc shimmers", "steam billows", "embers dim"], keyword: "DITANGANI", kwY: 0.18 },
  { id: 35, a: 3130, b: 3230, light: "charred", vo: "VO17", beat: "Officer inspects charred ground; villager points at the burn",
    chars: "CHAR_PETUGAS, CHAR_WARGA_2", moves: ["camera medium push-in", "officer lean (inspect)", "villager point (pose snap)", "smoke wisp curls", "ash settles"], keyword: "SELIDIKI", kwY: 0.10 }, // batch 6 fix round 2: 0.18 put the keyword across both heads (officer head top y 327, keyword band y 362-435) — 0.10 clears the heads (band y 192-298), top label ends y ~100
  { id: 36, a: 3230, b: 3333, light: "charred", vo: "VO17", beat: "Aerial pullback over blackened land, thin smoke wisps",
    chars: "none", moves: ["camera aerial pullback", "smoke wisps drift +x", "ash drifts +x", "charred trunks sway slightly", "cold light"], keyword: "USUT" },
  { id: 37, a: 3333, b: 3436, light: "charred", vo: "VO18", beat: "Ground level: charred trunks, ash, one fallen branch",
    chars: "none", moves: ["camera slow tracking", "ash drifts +x", "smoke wisp curls", "light dims"], keyword: "PEPOHONAN" },
  { id: 38, a: 3436, b: 3530, light: "charred", vo: "VO19", beat: "Embers cooling in the grey light, last smoke thread; a bird returns distant",
    chars: "none", moves: ["camera slow push-in on embers", "ember glow pulses", "smoke thread rises + drifts +x", "ash settles", "bird distant"], keyword: "KEHIDUPAN" },
  { id: 39, a: 3530, b: 3590, light: "hope", vo: "VO19/VO20", beat: "Close-up: one small green sprout in the ash, warm shaft of light; sprout grows in",
    chars: "none", moves: ["camera push-in to sprout", "sprout grows + sways gently", "warm light shaft brightens", "ash drifts +x", "haze lifts"], keyword: "ABU" },
  { id: 40, a: 3590, b: 3675, light: "hope", vo: "VO20/VO21", beat: "Push-in to the sprout, warm light brightens",
    chars: "none", moves: ["camera push-in to sprout, closer", "sprout sways", "warm light brightens", "ash drifts +x"], keyword: "HARAPAN", kwY: 0.18 }, // batch 7 fix: 0.40 put the keyword across the sprout's leaves (leaves top y ~800, keyword band y ~768-898)
  { id: 41, a: 3675, b: 3740, light: "hope", vo: "VO21", beat: "Crane up from the sprout: green returning at the burn edge",
    chars: "none", moves: ["camera crane up", "green edge sways", "clouds drift +x", "light warms", "birds return (distant)"], keyword: "TINDAKAN" },
  { id: 42, a: 3740, b: 3821, light: "hope", vo: "VO21", beat: "Wide: green edge + forest recovering, clouds drift, birds return",
    chars: "none", moves: ["camera slow crane up", "green sways", "clouds drift +x", "light warms", "birds fly +x"], keyword: "NYATA" },
  { id: 43, a: 3821, b: 3900, light: "hope", vo: "VO22/VO23", beat: "Wide hopeful sky over the forest, slow drift + push-in",
    chars: "none", moves: ["camera slow drift + push-in", "clouds drift +x", "birds fly +x", "grass sway", "light holds warm"], keyword: "SELAMATKAN" },
  { id: 44, a: 3900, b: 4024, light: "hope", vo: "VO23", beat: "Wide hopeful sky continues; VO23 tail plays over the sky",
    chars: "none", moves: ["camera slow drift", "clouds drift +x", "birds fly +x", "light holds warm"] },
  { id: 45, a: 4024, b: 4110, light: "hope", vo: "(silence)", beat: "Full black card, only the hashtag, centred",
    chars: "none", moves: ["hashtag fade-in over first 12 frames"],
    text: "#SELAMATKANHUTAN" },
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

// villager walk lane (shot 2): x from -10 to -4 over f90-179, z = 2
export const wargaX = (f: number) => -10 + 6 * smooth((f - 90) / 89);
// villager stroll by the wetland (shot 1, second half): x from -13 to -11.1 over f20-64, z = 7
export const wetlandX = (f: number) => -13 + (Math.max(20, f) - 20) * 0.043;
// fire crew advance (shots 31-32): x from -18 to -4 over f2744-2919
export const crewX = (f: number) => -18 + 14 * smooth((f - 2744) / 175);

// ---- shared framings (f, f0) -> Shot; f0 is the key's start frame ----
// shot 1: aerial dive over the forest + wetland (opening hook image)
const aerialDive = (f: number, f0: number) => dolly([2, 30, -42], [0, 0, 12], pushK(f, f0, 0.002), { fov: 56 });
const wetlandStroll = (f: number, f0: number) => dolly([wetlandX(f) + 4, 1.7, 4], [wetlandX(f) + 0.2, 1.0, 7], pushK(f, f0, 0.002), { fov: 42 });
// shot 2: low glide through the forest, following the villager walking +x
const walkLow = (f: number, f0: number) => { const x = wargaX(f); return dolly([x - 3.8, 1.15, -2.2], [x + 1.2, 1.1, 2], pushK(f, f0, 0.002), { fov: 46 }); };
const walkClose = (f: number, f0: number) => { const x = wargaX(f); return dolly([x - 2.15, 1.05, -1.25], [x + 0.35, 1.1, 2], pushK(f, f0, 0.0025), { fov: 44 }); }; // polish pass (shot 2): pulled back slightly (was [x-2.0,1.0,-1.1] look [x+0.3,1.1,2]) — the figure was 51% and the head filled the frame; now ~47% with ground and sky around him
// shot 3: villager stops at (-4, 0, 2), looks around
const lookAroundA = (f: number, f0: number) => dolly([-6.5, 1.6, -1.5], [-4, 1.1, 2], pushK(f, f0, 0.002), { fov: 44 });
const lookAroundB = (f: number, f0: number) => dolly([-5.8, 1.5, -1.2], [-4, 1.1, 2], pushK(f, f0, 0.0025), { fov: 42 });
// shot 4: villager looks up at the sky (low angle, look tilted up)
const skyUpA = (f: number, f0: number) => dolly([-5.5, 1.4, -2.2], [-4, 1.6, 2], pushK(f, f0, 0.002), { fov: 46 });
const skyUpB = (f: number, f0: number) => dolly([-5.0, 1.5, -1.8], [-4, 1.5, 2], pushK(f, f0, 0.002), { fov: 44 });
// shot 5: villager stops at (2, 0, 3) and points at the flame (8, 0, 6): medium 3/4
const pointA = (f: number, f0: number) => dolly([-3, 1.5, -1.5], [4, 1, 4.5], pushK(f, f0, 0.0025), { fov: 42 });
const pointB = (f: number, f0: number) => dolly([-2, 1.4, -1], [4, 1, 4.5], pushK(f, f0, 0.002), { fov: 40 });
// shot 6: fire CU, then cut to the villager's worried face CU
const fireCUA = (f: number, f0: number) => dolly([4.2, 0.9, 0.8], [8, 0.5, 6], pushK(f, f0, 0.002), { fov: 36 });
const faceCUB = (f: number, f0: number) => dolly([-4.2, 1.6, -2.0], [-2, 1.0, 2], pushK(f, f0, 0.0025), { fov: 38 });
// shots 7, 13: aerial pullback over the burning forest
// Batch 3: the old look points (18,0,8)/(15,0,8) sat mid-char, 30 m west of the fire front
// (frontX 48.3 at f1113) — only 2 of 31 flames visible, ground x 6..24, no fire edge, no green
// edge. New aim: the fire edge itself (look 44/42,0,8; positions unchanged) — ray math at f1113:
// 29/31 flames visible nx -0.22..0.97, ground x 24..80, char edge nx -0.12, fire front -0.27,
// green ahead -0.58: char + fire + green in one frame. Only shot 13 uses these (shot 7 has
// aerialBurn7A/B), so no other shot is affected.
const aerialBurnA = (f: number, f0: number) => dolly([6, 16, -16], [44, 0, 8], pushK(f, f0, 0.002), { fov: 56 });
const aerialBurnB = (f: number, f0: number) => dolly([8, 18, -18], [42, 0, 8], pushK(f, f0, 0.0015), { fov: 56 });
// shot 7 only: lower + closer aerial on the fire line (batch 2 fix — the shared aerialBurn looks
// down from y 16-18, which puts the smoke tops out of frame and the small f568 patch tiny, with
// ~45% empty grass in the foreground).
const aerialBurn7A = (f: number, f0: number) => dolly([0, 10, -20], [14, 1, 7], pushK(f, f0, 0.002), { fov: 56 });
const aerialBurn7B = (f: number, f0: number) => dolly([2, 12, -22], [16, 1, 7], pushK(f, f0, 0.0015), { fov: 56 });
// shots 8, 17: tracking the fire wall from the FRONT side (east, looking west): the runner (between
// camera and flames) is centred and the wall fills the background (Papua round 8 lesson).
// Batch 3: frontTrackA/B is now shot-17-only (shot 8 uses frontTrack8A/B). The old geometry
// (camera z -3.5/-2.2, look x-1/x+0.5) showed only 7/29 flames, all on the right half, watcher 32%.
// New geometry (same family as the polish-pass frontTrack8B, verified by ray math at f1480):
// camera [x+6, 1.6, 0] looking [x-1, 1.0, 3.5] fov 48 — 24/29 flames visible nx -1.00..1.00
// (wall spans the full width), watcher 35% at nx 0.00, centred. A is the same look with the
// frontTrack8A position/fov (x+5, 1.9, -1.0, fov 46) so the A->B glide is a gentle push.
const frontTrackA = (f: number, f0: number) => { const x = fireFrontX(f); return dolly([x + 5, 1.9, -1.0], [x - 1, 1.0, 3.5], pushK(f, f0, 0.002), { fov: 46 }); };
const frontTrackB = (f: number, f0: number) => { const x = fireFrontX(f); return dolly([x + 6, 1.6, 0], [x - 1, 1.0, 3.5], pushK(f, f0, 0.002), { fov: 48 }); };
// Polish pass (shot 8 only — frontTrackA/B is shared with shot 17 and must not change): the old
// front track sat 3.5 m south of the runner and looked along the fire line, so the wall showed
// only on the right half (7 of 12 flame slots visible) and the runner filled the frame edge.
// A grid search over front-view cameras (side view is geometrically impossible here: the wall is
// a 10 m line and the runner is a point, so no close side camera fits both) found this pair —
// camera ~6 m east of the runner, looking NW at the wall's near end: all 12 flame slots visible
// across the full width, runner 46% at nx 0.29. Both are front view (viewOf c 0.625 -> 0.895,
// above the 0.57 side threshold), so there is no mid-shot front/side pop. The camera sits at
// z 0/-1, 3 m south of the nearest flame, on green grass east of the char strip — not in the fire.
const frontTrack8A = (f: number, f0: number) => { const x = fireFrontX(f); return dolly([x + 5, 1.9, -1.0], [x + 1, 1.0, 3], pushK(f, f0, 0.002), { fov: 46 }); };
const frontTrack8B = (f: number, f0: number) => { const x = fireFrontX(f); return dolly([x + 6, 1.6, 0], [x + 1, 1.0, 3], pushK(f, f0, 0.002), { fov: 48 }); };
// shots 9, 12, 25, 30: watcher at the burn edge (front-side geometry, pulled back)
// Batch 2 fix: the old cameras sat 12-16 m WEST of the watcher looking east, so the watcher
// measured ~15% of frame height and the fire (west, behind the camera) never entered the frame.
// New geometry: camera SOUTH-EAST of the watcher, 4.5-6.5 m away, looking west-north along the
// fire wall — the watcher fills ~40-48% of the frame and the wall sits behind him, so the "points
// back at the fire" gesture reads. Round 2: the first attempt put the camera too far WEST of the
// look axis, so the watcher fell out of frame LEFT (only his arm visible). The camera is now
// shifted +1.5 m EAST of the look axis, which pulls the watcher into the left third, fully in
// frame, while the wall still fills the background. Shared by shots 9, 12, 17, 25, 30 (all
// watcher-at-the-burn-edge beats).
const watcherA = (f: number, f0: number) => { const x = fireFrontX(f); return dolly([x + 6.5, 1.9, -3.5], [x, 1.1, 3], pushK(f, f0, 0.0018), { fov: 48 }); };
const watcherB = (f: number, f0: number) => { const x = fireFrontX(f); return dolly([x + 5, 1.6, -2], [x, 1.0, 3], pushK(f, f0, 0.0015), { fov: 44 }); };
// shots 10, 18: tight low shot, runner ahead of the fire (front-side, tighter + lower)
const lowFrontA = (f: number, f0: number) => { const x = fireFrontX(f); return dolly([x + 5.5, 1.6, -3], [x + 0.5, 1.0, 3.5], pushK(f, f0, 0.002), { fov: 44 }); };
const lowFrontB = (f: number, f0: number) => { const x = fireFrontX(f); return dolly([x + 4, 1.3, -1.8], [x - 1.5, 0.9, 3.5], pushK(f, f0, 0.002), { fov: 42 }); };
// shot 11: close crane at the fire line
// Batch 2 fix: the old look points (x 52-60) sat far EAST of the fire front (frontX ~37 at f945),
// so the frame showed only healthy green forest — no fire, no char, runner a speck at the edge.
// New aim: the fire line itself (x 33-37), so one frame holds charred ground, the flame wall, the
// runner at the line, and green forest ahead.
// Fix pass (batch 2, shots 7/11): the re-aimed crane still put the camera ~27 m away, so the runner
// read ~8% of frame height (spec: min 40%, target here 25-30%) and the wall only on the right third.
// New geometry (verified by ray math at f945, character height 1.43 m): a LOW close crane south-east
// of the runner, ~6 m away, tracking the front as it advances — the runner reads ~27% of frame
// height at nx -0.35 with the flame wall filling the background behind him (flames at (36,6) dead
// centre, (36,8) left of him). Round 2 of this fix: the first close crane (camera +6.5, y 3.0)
// still read only ~20% — the character is 1.43 m tall, not 2.0 m, so the camera had to come to
// ~6 m (offset +5, y 2.2-2.6). The "scale of the burn" beat is now carried by the wall + char strip
// filling the frame behind the runner, not by a wide aerial. The foreground is the existing S6/S8
// tuft clusters, so the bottom is textured grass/char, not empty green.
const craneBurnA = (f: number, f0: number) => { const x = fireFrontX(f); return dolly([x + 5, 2.2, -3.8], [x + 2, 1.0, 2.5], pushK(f, f0, 0.002), { fov: 47 }); };
const craneBurnB = (f: number, f0: number) => { const x = fireFrontX(f); return dolly([x + 5, 2.6, -4], [x + 2, 1.0, 2.5], pushK(f, f0, 0.0018), { fov: 48 }); };
// shots 28, 37: front-side view of the charred strip from the SOUTH, looking north-east across
// the charred ground toward the green forest edge. Batch 5 fix: the old cameras looked EAST along
// the fire line from inside the char zone (y 0.2-2.0), so the flames merged into ONE dark blob and
// the frame was ~70% dark empty char (S28 round 1, 4/10). The old comment also wrongly assumed
// flameU 0: at f2460-2565 flameU is still 1 (HOSE_A 2920), so the flame band at x 37-63 is live
// and must be seen from the front-side, as a wall at the right edge, not head-on. The new cameras
// sit south of the strip (z -13/-11) at y 2.8-3.2, so the frame reads: textured char + ash
// foreground, charred trunks + green edge middle, smoke sky background.
const charTrackA = (f: number, f0: number) => dolly([20, 3.2, -13], [40, 0.4, 8], pushK(f, f0, 0.002), { fov: 50 });
const charTrackB = (f: number, f0: number) => dolly([24, 2.8, -11], [42, 0.4, 9], pushK(f, f0, 0.002), { fov: 48 });
// shot 14 ONLY: front-side low view of the charred edge. The shared charTrack looks EAST along
// the flame line, so the overlapping flames merge into ONE giant blob filling ~70% of the frame
// (batch 3 round 1 still, 3/10). These cameras sit SOUTH of the strip (z -8/-6) looking north-east
// at the fire line, so the flames read as a row: ray math at f1216 — A: 28/30 flames nx -0.94..0.96,
// B: 26/30 nx -0.99..0.87, flame tops ny ~0.2, charred ground fills the lower mid-frame.
const charTrack14A = (f: number, f0: number) => dolly([18, 3.0, -8], [38, 0.5, 6], pushK(f, f0, 0.002), { fov: 48 });
const charTrack14B = (f: number, f0: number) => dolly([20, 2.6, -6], [40, 0.8, 6], pushK(f, f0, 0.0015), { fov: 46 });
// shots 15, 27: dolly toward the stilt house (-32, 0, -8)
const houseA = (f: number, f0: number) => dolly([-38.5, 2.4, -17], [-33, 1.5, -10.5], pushK(f, f0, 0.002), { fov: 46 });
const houseB = (f: number, f0: number) => dolly([-34.9, 1.8, -13.5], [-33.6, 1.45, -11.2], pushK(f, f0, 0.0025), { fov: 52 });
// shot 16: push-in to mother + child faces at the house
const facesA = (f: number, f0: number) => dolly([-37.2, 2.0, -15.2], [-33.5, 1.2, -11.3], pushK(f, f0, 0.002), { fov: 44 });
const facesB = (f: number, f0: number) => dolly([-36.8, 1.9, -14.6], [-33.6, 1.15, -11.15], pushK(f, f0, 0.0025), { fov: 42 });
// shots 19, 26: high aerial over the smoke-covered forest
const smokeWideA = (f: number, f0: number) => dolly([0, 20, -24], [20, 4, 8], pushK(f, f0, 0.0018), { fov: 56 });
const smokeWideB = (f: number, f0: number) => dolly([4, 24, -28], [24, 4, 8], pushK(f, f0, 0.0015), { fov: 56 });
// shot 20: birds leaving, slow rise over the trees
// Batch 4: the old cameras looked at (0-2, 6-7, 6) — at f1780 all six birds were OUT of frame
// (the flock flies +x and had already passed east / sat behind the camera). New aim: the birds'
// actual f1780 positions (bird0 (42.7,19.5,8.8), bird3 (22.7,22.1,6.6)) — ray math: 3 birds in
// frame (bird0 nx -0.11, bird3 nx 0.25, bird4 nx -0.96), smoke below, charred trunks low in frame.
// Fix pass: the still showed the birds as tiny dashes (wings spanned along the flight direction,
// see world.ts) and the camera sat 40 m from bird0. Cameras moved east (8,4,-6) and the look
// dropped to y 14 so the flame/branch sliver stays in the bottom of the frame (ray math: bird3
// ny 0.81 above the keyword band, bird0 ny 0.00 centred, flame top ny -0.96).
// Shot 20 fix (batch 5): the parent re-scored it 6, not 7 — the two birds were still tiny dashes
// (40-60 px) and the smoke was a beige-grey wash. Root causes (raycheck5b/c.cjs): the flock is
// spread over a 150 m loop, so only 2 birds are ever near a camera, and each smoke column is
// 3-7x wider than the 2.4 m spacing, so they can never read as distinct columns. Fixes: 12
// birds + 1.6x scale in world.ts (span 1.74 m), shot-20-only darker (#55555e) + narrower (0.6x)
// smoke, and these cameras closer to the flock (raycheck5c candidate E): 3 birds in frame at
// 100-170 px with visible wings, charred tree tops still in the bottom band (fgTrees=2).
const birdsA = (f: number, f0: number) => dolly([9, 5.5, -7], [27, 15.5, 7], pushK(f, f0, 0.0018), { fov: 46 });
const birdsB = (f: number, f0: number) => dolly([10, 6, -6], [28, 16, 7], pushK(f, f0, 0.0015), { fov: 44 });
// shot 21: river / wetland, water low
// Batch 4: the old cameras looked at (-12, 0.6, 7) from (-8, 1.3, 1) — the puddle's near rim fell
// outside the narrow horizontal fov on both sides, so the water barely read. New aim: the kneeling
// villager on the bank with the water band directly behind him (ray math at f1882: villager
// (-12, 6.8) 27% centred, far rim in frame, no tree on the head ray).
const riverA = (f: number, f0: number) => dolly([-10.5, 1.3, 2], [-13, 0.6, 8], pushK(f, f0, 0.002), { fov: 42 });
const riverB = (f: number, f0: number) => dolly([-9.5, 1.1, 3], [-12.5, 0.5, 7.5], pushK(f, f0, 0.002), { fov: 42 });
// shot 22: villager faces camera (question beat), same framing as the worried face CU
const questionA = (f: number, f0: number) => dolly([-4.2, 1.6, -2.0], [-2, 1.0, 2], pushK(f, f0, 0.002), { fov: 38 });
const questionB = (f: number, f0: number) => dolly([-4.0, 1.5, -1.8], [-2, 1.0, 2], pushK(f, f0, 0.0025), { fov: 36 });
// shot 23: empty village street in smoke, slow push-in
// Batch 4: the old cameras sat 5.3 m from the mother's house, so ONE house filled the whole frame
// and the street + other houses never read. New aim (ray math at f2054): pulled back to ~9 m,
// looking along the settlement — house2 fully in frame at the left, mother's house big at the
// right, street ground between them.
// Fix pass: the still was STILL one wall filling the frame — the mother's house at 9 m subtends
// far more than the portrait frame, and it occluded house2. Root cause: centre-in-frame checks
// do not catch angular width or occlusion. New cameras (raycheck4fix.cjs, house-corner
// projection): from the south, 28 m out, fov 56 — all 4 houses in frame, none wider than 40% of
// the frame, zero overlap; the big shade tree sits at the right edge, clear of the houses.
const villageA = (f: number, f0: number) => dolly([-28, 3, 20], [-34, 2, -12], pushK(f, f0, 0.002), { fov: 56 });
const villageB = (f: number, f0: number) => dolly([-28, 2.8, 16], [-34, 1.8, -12], pushK(f, f0, 0.002), { fov: 56 });
// shot 24: village houses in smoke, second angle
// Batch 4: the old cameras looked at (-36, 1.5, -10) from (-28, 2.4, -16) — the look point was
// empty ground and NO house centre was in frame (mother nx -3.66, house2 nx 5.37, house3 behind
// the camera). New aim (ray math at f2142): from the south-east, looking north-west along the
// settlement — mother's house fully in frame centred, house2 fully in at the right.
// Fix pass: same wall-filling failure as shot 23 — the mother's house at 8.3 m filled the frame
// and occluded house2. New angle (raycheck4fix.cjs): from the east, low, 18 m out, fov 50 —
// mother's house 29% of frame width at the left, house2 fully in at the right, zero overlap;
// the big shade tree sits just off the right edge, clear of house2.
const village2A = (f: number, f0: number) => dolly([-12, 2.5, -2], [-38, 2, -12], pushK(f, f0, 0.002), { fov: 50 });
const village2B = (f: number, f0: number) => dolly([-12, 2.3, -2], [-38, 1.8, -12], pushK(f, f0, 0.002), { fov: 50 });
// shots 29, 38: slow push-in on the cooling ember bed, from the WEST looking east along the
// charred ground, so the ember bed sits BETWEEN the lens and the flame wall. Batch 5 fix round 2:
// the first fix put the cameras SOUTH of the bed looking north-east at the focus, but the flame
// billboards are opaque and camera-facing, so from that angle the wall (x 37-63, 5 m tall, 8-15 m
// away) filled the frame and HID the bed behind it (S29 round 2: flames everywhere, zero embers
// visible, bottom pure black). The old round-1 cameras failed the same way from inside the bed.
// From the west the bed (x 22-36) is 8-20 m ahead on-axis, the flames are 23-50 m ahead as a
// background wall, and the charred foreground is lit, not black.
const embersA = (f: number, f0: number) => dolly([14, 1.6, -2], [30, 0.3, 6], pushK(f, f0, 0.002), { fov: 48 });
const embersB = (f: number, f0: number) => dolly([17, 1.4, 0], [32, 0.3, 6], pushK(f, f0, 0.0025), { fov: 46 });
// shot 31: close on the officer walking toward camera (crewX tracks the crew midpoint)
// Batch 6 fix: the old SW cameras ([x-3,1.5,-3] look [x,1.2,1.2]) put w1/w2 at nx 1.55/2.80 —
// OUT of frame, so the "crew behind him" beat showed one man alone. A SOUTH camera looking
// north turns the z stagger into depth (officer in front, crew behind-right, same as S32's
// crewTrack): officer 35% at nx -0.61, w1 29% at nx 0.20, w2 26% at nx 0.83 (raycheck6b).
const crewCloseA = (f: number, f0: number) => { const x = crewX(f); return dolly([x - 0.5, 1.7, -4.5], [x - 0.7, 1.1, 1.8], pushK(f, f0, 0.002), { fov: 44 }); };
const crewCloseB = (f: number, f0: number) => { const x = crewX(f); return dolly([x - 0.5, 1.6, -4], [x - 0.7, 1.1, 1.8], pushK(f, f0, 0.002), { fov: 42 }); };
// shot 32: tracking with the fire crew advancing +x (south of the crew looking north: the crew
// spreads across the frame, officer left, warga2 right, all visible with the hose)
const crewTrackA = (f: number, f0: number) => { const x = crewX(f); return dolly([x - 4.4, 1.7, -7], [x - 0.9, 1.4, 2], pushK(f, f0, 0.002), { fov: 44 }); };
const crewTrackB = (f: number, f0: number) => { const x = crewX(f); return dolly([x - 3.9, 1.5, -6.2], [x - 0.9, 1.3, 2], pushK(f, f0, 0.002), { fov: 42 }); };
// shot 33: push-in on the hose spray at the ember line (front held ~x 30)
const hoseA = (f: number, f0: number) => dolly([20, 2.2, -7], [28, 1.0, 3], pushK(f, f0, 0.002), { fov: 46 });
const hoseB = (f: number, f0: number) => dolly([21, 1.8, -6], [27.9, 0.9, 2.5], pushK(f, f0, 0.0025), { fov: 42 });
// shot 34: hose spray, second angle
// Batch 6 fix: the old look [28.5,1.0,3] put w2 at nx 1.01 — half cut at the right edge.
// Look shifted west toward w2 ([27.6,1.0,3.1]): officer 20% at nx -0.53, w2 19% at nx 0.41,
// officer size unchanged (raycheck6b). Also differentiates S34 from S33's look.
const hose2A = (f: number, f0: number) => dolly([22, 2.0, -6], [27.6, 1.0, 3.1], pushK(f, f0, 0.002), { fov: 44 });
const hose2B = (f: number, f0: number) => dolly([23, 1.8, -5], [27.6, 1.0, 3.1], pushK(f, f0, 0.002), { fov: 42 });
// shot 35: officer inspects charred ground (officer at (30, 0, 3), villager at (27, 0, 4))
const inspectA = (f: number, f0: number) => dolly([24, 1.6, 0], [30, 0.4, 3], pushK(f, f0, 0.002), { fov: 42 });
const inspectB = (f: number, f0: number) => dolly([25, 1.4, 0.5], [30, 0.3, 3], pushK(f, f0, 0.002), { fov: 40 });
// shot 36: aerial pullback over charred land
// Batch 6 fix: the old low "aerial" (y 6-9) was a ground-level shot — char patch only 5/15
// points in frame, NO hills, and a foreground tree canopy blocked the bottom. A true aerial
// looking EAST along the char strip (azimuth ~20 deg, toward the near hill): char patch 12/15
// points in frame, near hill at nx 0.03/-0.44, ny 0.94/0.96 on the horizon (raycheck6b).
const charAerialA = (f: number, f0: number) => dolly([8, 14, -12], [44, 0, 6], pushK(f, f0, 0.0018), { fov: 54 });
const charAerialB = (f: number, f0: number) => dolly([4, 18, -14], [42, 0, 8], pushK(f, f0, 0.0015), { fov: 56 });
// shot 39: push-in to the sprout in the ash (sprout at (34, 0, 4))
const sproutA = (f: number, f0: number) => dolly([31.8, 0.9, 0.6], [34, 0.3, 4], pushK(f, f0, 0.002), { fov: 34 });
const sproutB = (f: number, f0: number) => dolly([32.6, 0.8, 1.2], [34, 0.3, 4], pushK(f, f0, 0.0025), { fov: 32 });
// shot 40: push-in to the sprout, closer
const sprout2A = (f: number, f0: number) => dolly([32.2, 0.85, 0.9], [34, 0.3, 4], pushK(f, f0, 0.002), { fov: 32 });
const sprout2B = (f: number, f0: number) => dolly([32.8, 0.8, 1.4], [34, 0.3, 4], pushK(f, f0, 0.0025), { fov: 30 });
// shot 41: crane up from the sprout
const craneSproutA = (f: number, f0: number) => dolly([32, 2, 0], [34, 0.3, 4], pushK(f, f0, 0.0018), { fov: 40 });
// Batch 7 fix: the old B ([32.8, 2.2, 2.0] look [34, 0.2, 4]) rose only 0.2 m, so the still was
// still a sprout close-up in a warm brown blur — no green returning, no sky (topElev -20.6 deg).
// New B (raycheck7 C3): rises to y 4 and tilts up to the green edge — sprout at the bottom
// (ny -0.57), green ground at centre (ny 0.01), sky at the top (topElev +9.9 deg).
const craneSproutB = (f: number, f0: number) => dolly([30, 4, -3], [34, 1.5, 7], pushK(f, f0, 0.0015), { fov: 46 });
// shot 42: green edge + forest recovering, slow crane up
const greenEdgeA = (f: number, f0: number) => dolly([30, 4, -2], [34, 0.5, 6], pushK(f, f0, 0.0018), { fov: 44 });
// Batch 7 fix: the old B ([28, 6, -4] look [32, 0.5, 6]) looked down at the char ground — ~70%
// dark char, no sky (topElev -4.1 deg), sprout half cut at the left edge (nx -0.99).
// New B (raycheck7 D1): higher, looking up to the green edge — sprout bottom-centre (nx -0.36),
// green + tree tops mid-upper, sky at the top (topElev +8.4 deg).
const greenEdgeB = (f: number, f0: number) => dolly([26, 9, -6], [36, 3, 10], pushK(f, f0, 0.0015), { fov: 52 });
// shots 43-44: wide hopeful sky over the forest
const skyA = (f: number, f0: number) => dolly([0, 6, -20], [10, 2.5, 10], pushK(f, f0, 0.0015), { fov: 54 });
const skyB = (f: number, f0: number) => dolly([-2, 7, -22], [8, 2.5, 10], pushK(f, f0, 0.0015), { fov: 54 });
const skyC = (f: number, f0: number) => dolly([-4, 8, -24], [6, 2.5, 10], pushK(f, f0, 0.0015), { fov: 54 });

const CAMS: Record<number, Key[]> = {
  // Rule (Papua round 2): a glide key starts 20 f BEFORE the mid-shot still frame (dur 20), so the
  // still shows the intended second framing. Shot 6 keeps its hard cut (fire CU -> face CU at f495).
  1: [{ f: 0, s: (f) => aerialDive(f, 0) }, { f: 25, dur: 20, s: (f) => wetlandStroll(f, 25) }],
  2: [{ f: 90, s: (f) => walkLow(f, 90) }, { f: 115, dur: 20, s: (f) => walkClose(f, 115) }],
  3: [{ f: 180, s: (f) => lookAroundA(f, 180) }, { f: 205, dur: 20, s: (f) => lookAroundB(f, 205) }],
  4: [{ f: 270, s: (f) => skyUpA(f, 270) }, { f: 294, dur: 20, s: (f) => skyUpB(f, 294) }],
  5: [{ f: 359, s: (f) => pointA(f, 359) }, { f: 384, dur: 20, s: (f) => pointB(f, 384) }],
  6: [{ f: 450, s: (f) => fireCUA(f, 450) }, { f: 495, cut: true, s: (f) => faceCUB(f, 495) }],
  7: [{ f: 526, s: (f) => aerialBurn7A(f, 526) }, { f: 548, dur: 20, s: (f) => aerialBurn7B(f, 548) }],
  8: [{ f: 610, s: (f) => frontTrack8A(f, 610) }, { f: 643, dur: 20, s: (f) => frontTrack8B(f, 643) }], // polish pass: shot-8-only framings (see frontTrack8A/B) — full-width flame wall
  9: [{ f: 716, s: (f) => watcherA(f, 716) }, { f: 743, dur: 20, s: (f) => watcherB(f, 743) }],
  10: [{ f: 810, s: (f) => lowFrontA(f, 810) }, { f: 835, dur: 20, s: (f) => lowFrontB(f, 835) }],
  11: [{ f: 900, s: (f) => craneBurnA(f, 900) }, { f: 925, dur: 20, s: (f) => craneBurnB(f, 925) }],
  12: [{ f: 990, s: (f) => watcherA(f, 990) }, { f: 1008, dur: 20, s: (f) => watcherB(f, 1008) }],
  13: [{ f: 1066, s: (f) => aerialBurnA(f, 1066) }, { f: 1093, dur: 20, s: (f) => aerialBurnB(f, 1093) }],
  14: [{ f: 1160, s: (f) => charTrack14A(f, 1160) }, { f: 1196, dur: 20, s: (f) => charTrack14B(f, 1196) }], // batch 3 fix: charTrackA/B (along the fire line) merged the flames into one giant blob; shot-14-only front-side cameras
  15: [{ f: 1272, s: (f) => houseA(f, 1272) }, { f: 1296, dur: 20, s: (f) => houseB(f, 1296) }],
  16: [{ f: 1360, s: (f) => facesA(f, 1360) }, { f: 1375, dur: 20, s: (f) => facesB(f, 1375) }],
  17: [{ f: 1430, s: (f) => frontTrackA(f, 1430) }, { f: 1460, dur: 20, s: (f) => frontTrackB(f, 1460) }],
  18: [{ f: 1530, s: (f) => lowFrontA(f, 1530) }, { f: 1560, dur: 20, s: (f) => lowFrontB(f, 1560) }],
  19: [{ f: 1631, s: (f) => smokeWideA(f, 1631) }, { f: 1660, dur: 20, s: (f) => smokeWideB(f, 1660) }],
  20: [{ f: 1730, s: (f) => birdsA(f, 1730) }, { f: 1760, dur: 20, s: (f) => birdsB(f, 1760) }],
  21: [{ f: 1830, s: (f) => riverA(f, 1830) }, { f: 1862, dur: 20, s: (f) => riverB(f, 1862) }],
  22: [{ f: 1934, s: (f) => questionA(f, 1934) }, { f: 1952, dur: 20, s: (f) => questionB(f, 1952) }],
  23: [{ f: 2010, s: (f) => villageA(f, 2010) }, { f: 2034, dur: 20, s: (f) => villageB(f, 2034) }],
  24: [{ f: 2099, s: (f) => village2A(f, 2099) }, { f: 2122, dur: 20, s: (f) => village2B(f, 2122) }],
  25: [{ f: 2185, s: (f) => watcherA(f, 2185) }, { f: 2212, dur: 20, s: (f) => watcherB(f, 2212) }],
  26: [{ f: 2279, s: (f) => smokeWideA(f, 2279) }, { f: 2304, dur: 20, s: (f) => smokeWideB(f, 2304) }],
  27: [{ f: 2370, s: (f) => houseA(f, 2370) }, { f: 2395, dur: 20, s: (f) => houseB(f, 2395) }],
  28: [{ f: 2460, s: (f) => charTrackA(f, 2460) }, { f: 2492, dur: 20, s: (f) => charTrackB(f, 2492) }],
  29: [{ f: 2565, s: (f) => embersA(f, 2565) }, { f: 2582, dur: 20, s: (f) => embersB(f, 2582) }],
  30: [{ f: 2640, s: (f) => watcherA(f, 2640) }, { f: 2672, dur: 20, s: (f) => watcherB(f, 2672) }],
  31: [{ f: 2744, s: (f) => crewCloseA(f, 2744) }, { f: 2767, dur: 20, s: (f) => crewCloseB(f, 2767) }],
  32: [{ f: 2830, s: (f) => crewTrackA(f, 2830) }, { f: 2855, dur: 20, s: (f) => crewTrackB(f, 2855) }],
  33: [{ f: 2920, s: (f) => hoseA(f, 2920) }, { f: 2954, dur: 20, s: (f) => hoseB(f, 2954) }],
  34: [{ f: 3028, s: (f) => hose2A(f, 3028) }, { f: 3059, dur: 20, s: (f) => hose2B(f, 3059) }],
  35: [{ f: 3130, s: (f) => inspectA(f, 3130) }, { f: 3160, dur: 20, s: (f) => inspectB(f, 3160) }],
  36: [{ f: 3230, s: (f) => charAerialA(f, 3230) }, { f: 3261, dur: 20, s: (f) => charAerialB(f, 3261) }],
  37: [{ f: 3333, s: (f) => charTrackA(f, 3333) }, { f: 3364, dur: 20, s: (f) => charTrackB(f, 3364) }],
  38: [{ f: 3436, s: (f) => embersA(f, 3436) }, { f: 3463, dur: 20, s: (f) => embersB(f, 3463) }],
  39: [{ f: 3530, s: (f) => sproutA(f, 3530) }, { f: 3540, dur: 20, s: (f) => sproutB(f, 3540) }],
  40: [{ f: 3590, s: (f) => sprout2A(f, 3590) }, { f: 3612, dur: 20, s: (f) => sprout2B(f, 3612) }],
  41: [{ f: 3675, s: (f) => craneSproutA(f, 3675) }, { f: 3687, dur: 20, s: (f) => craneSproutB(f, 3687) }],
  42: [{ f: 3740, s: (f) => greenEdgeA(f, 3740) }, { f: 3760, dur: 20, s: (f) => greenEdgeB(f, 3760) }],
  43: [{ f: 3821, s: (f) => skyA(f, 3821) }, { f: 3840, dur: 20, s: (f) => skyB(f, 3840) }],
  44: [{ f: 3900, s: (f) => skyB(f, 3900) }, { f: 3942, dur: 20, s: (f) => skyC(f, 3942) }],
  45: [{ f: 4024, s: (f) => skyC(f, 4024) }], // black card covers the frame; camera is irrelevant
};
export const camAt = (id: number, f: number): Cam => run(CAMS[id], f);
/** frame at which the current key's move has finished (for picking billboard views per key, not per frame) */
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

// ---------------- lens: depth of field ----------------
/** cInf = blur-disc radius in px at 1080x1920 for things at infinity; 0 = all sharp.
 *  DOF on close-ups only (shots 5, 6, 15, 16, 27, 33, 38, 39); wides/aerials stay sharp. */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 0 },
  { f: 359, cInf: 10, focus: () => [2, 1.2, 3] }, // villager pointing
  { f: 450, cInf: 14, focus: () => [8, 0.5, 6] }, // fire CU
  { f: 495, cInf: 12, focus: () => [-2, 1.45, 2] }, // worried face CU
  { f: 526, cInf: 0 },
  { f: 1272, cInf: 10, focus: () => [-33.4, 1.3, -11.3] }, // mother at the window
  { f: 1360, cInf: 12, focus: () => [-33.3, 1.2, -11.3] }, // child face
  { f: 1430, cInf: 0 },
  { f: 2370, cInf: 10, focus: () => [-33.4, 1.3, -11.3] }, // mother + child waiting
  { f: 2460, cInf: 0 },
  { f: 2920, cInf: 10, focus: () => [30, 0.7, 4] }, // hose spray / embers
  { f: 3130, cInf: 0 },
  { f: 3436, cInf: 4, focus: () => [36, 0.35, 6] }, // cooling embers (batch 7 fix: was 8 — the near foreground char blurred into a dark void, bottom ~50% soft blobs)
  { f: 3530, cInf: 12, focus: () => [34, 0.25, 4] }, // sprout
  { f: 3675, cInf: 0 },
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
