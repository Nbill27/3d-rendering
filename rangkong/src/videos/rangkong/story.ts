// RANGKONG GADING, BURUNG PENJAGA HUTAN YANG DIBURU MANUSIA (TEST ONLY, 60.00 s LOCKED dari VO Kira, 1800 f @ 30 fps, 1080x1920).
// Hutan hujan tropis Sumatra dan Kalimantan. Channel INFOIN AJA (test project, JANGAN upload).
// Engine: Remotion + three.js (world.ts / bird.ts / paint.ts), gaya Ijen / Ricks Clips
// (baca ~/workspace/PROJECT_IJEN_TEST/RICKSTYLE.md). Karakter 2D dari kode,
// latar ilustrasi lukis dari kode, kamera mostly statis + hard cut + slow Ken Burns + close-up.
// VO script (script.md, 123 kata, 11 kalimat). VO Kira DITERIMA 2026-12-07 (audio/vo_kira_full.wav, 56.51 s,
// Whisper small id, audio/whisper_vo_full.json, 123 kata terukur, kata terakhir berakhir 56.14 s).
//
// FRAME TABLE LOCKED 2026-12-07 dari timing kata terukur Whisper (VO Kira
// 56.51 s). Satu kalimat = satu shot; batas shot = awal tiap segmen Whisper;
// shot BERURUTAN tanpa jeda mati. TOTAL 1800 frame (frame 0-1799) = 60.00 detik:
// VO 56.51 s (1695 frame) + hold akhir 115 frame pada frame penutup S11.
// TIDAK ada peregangan artifisial; durasi video mengikuti VO apa adanya.
// Mid frame tiap shot (dari remotion/frame_table.json): S01 f85, S02 f205,
// S03 f362, S04 f556, S05 f701, S06 f836, S07 f984, S08 f1149, S09 f1305,
// S10 f1466, S11 f1673. S10 mid frame f1466 jatuh di jeda antar kata
// (48.60-49.12 s), jadi subtitle kosong sesaat di frame itu, wajar.

export const FPS = 30;
export const TOTAL = 1800;
// Top place label (wowo 2026-12-03 22:21): the label shows ONLY in the
// first 4-5 s of the video, then never again. This label ("SUMATRA • KALIMANTAN",
// 21 chars) is long text, so 5 s would apply. RETENSI 7 Des 2026: the label
// moved from f0-119 to f51-171 (still 120 frames = 4.0 s, still inside the
// first 5.73 s shot, but AFTER 1.7 s of pure close-up, so the grab frame
// is never covered by the label); keep LABEL_FRAMES = 120, LABEL_START = 51.
export const LABEL_FRAMES = 120;
export const LABEL_START = 51;
export const LABEL_TEXT = "SUMATRA • KALIMANTAN";
export const SEED = 20261207;
export const D0 = 0; // ground plane y
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
/** reference camera ease: symmetric smootherstep (attack = release) */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };

// ---------------- VO segments (LOCKED, Whisper 2026-12-07) ----------------
export type VoSeg = { id: string; a: number; b: number; text: string };
export const VO: VoSeg[] = [
  { id: "SEG01", a: 0.00, b: 5.73, text: "Di hutan Indonesia, ada seekor burung unik yang justru diburu karena bagian tubuhnya sendiri." },
  { id: "SEG02", a: 5.72, b: 7.97, text: "Namanya Rangkong Gading." },
  { id: "SEG03", a: 7.98, b: 16.23, text: "Burung besar yang hidup di hutan Sumatra dan Kalimantan ini memiliki ciri khas berupa balung padat berwarna merah dan oranye di atas paruhnya." },
  { id: "SEG04", a: 16.22, b: 20.87, text: "Namun, keunikan itulah yang menjadi ancaman terbesar bagi kehidupannya." },
  { id: "SEG05", a: 20.88, b: 25.93, text: "Bagian balung tersebut diburu untuk dijadikan ukiran dan diperjualbelikan secara ilegal." },
  { id: "SEG06", a: 25.92, b: 29.87, text: "Padahal, Rangkong Gading punya peran penting bagi hutan." },
  { id: "SEG07", a: 29.86, b: 35.80, text: "Dengan memakan buah dan menyebarkan bijinya, burung ini membantu regenerasi pepohonan di hutan tropis." },
  { id: "SEG08", a: 35.80, b: 40.83, text: "Sayangnya, perburuan dan kerusakan habitat membuat populasinya terus terancam." },
  { id: "SEG09", a: 40.82, b: 46.23, text: "Kini, Rangkong Gading masuk kategori Kritis atau Critically Endangered." },
  { id: "SEG10", a: 46.22, b: 51.57, text: "Seekor penjaga hutan yang seharusnya terbang bebas, justru harus berjuang agar tidak menghilang selamanya." },
  { id: "SEG11", a: 51.58, b: 60.00, text: "Karena ketika hutan kehilangan penjaganya, kita semua ikut kehilangan." },
];

export type Phase = "morning" | "tense" | "carve" | "ruin" | "dark";
export type ShotDef = {
  id: number; a: number; b: number; light: Phase; vo: string; beat: string;
  chars: string; moves: string[]; text?: string;
};
export const SHOTS: ShotDef[] = [
  // ---- SCENE 1 hook (SEG01: 0-5.73 s, f0-171) ----
  // RETENSI 7 Des 2026: opening INVERTED. f0 is an extreme head close-up
  // (casque filling the upper frame, eye on camera), then a slow Ken Burns
  // pull-back to the perched medium-wide by f171. Label f51-171.
  { id: 1, a: 0, b: 172, light: "morning", vo: "SEG01", beat: "Hook (RETENSI 7 Des 2026): extreme head close-up at f0, three-quarter head facing the camera (perch34), casque filling the upper frame, eye on camera, then slow Ken Burns pull-back to the perched medium-wide by f171; VO: Di hutan Indonesia, ada seekor burung unik yang justru diburu karena bagian tubuhnya sendiri",
    chars: "CHAR_RANGKONG_JANTAN", moves: ["Ken Burns slow pull-back f0-171 (static frame)", "mist drifts", "bird turns its head slightly", "tail sways"], text: "SUMATRA • KALIMANTAN" },
  // ---- SCENE 2 the name (SEG02: 5.72-7.97 s, f172-238) ----
  { id: 2, a: 172, b: 239, light: "morning", vo: "SEG02", beat: "Head close-up: solid red casque fills a third of the frame width; VO: Namanya Rangkong Gading",
    chars: "CHAR_RANGKONG_JANTAN", moves: ["Ken Burns very slow zoom-in (static frame)", "one blink", "throat pouch breathes", "one leaf falls in foreground blur"], text: "RANGKONG GADING" },
  // ---- SCENE 3 meet the bird (SEG03: 7.98-16.23 s, f239-486) ----
  { id: 3, a: 239, b: 487, light: "morning", vo: "SEG03", beat: "Hornbill flies across the canopy, wings fully spread, white-tipped flight feathers, very long tail; approaches the camera in the second half; MICRO-LOOP f450 (RETENSI 7 Des 2026): the casque catches a sunbeam flash for a beat, callback to the f0 close-up (B-camera azimuth-tracks the bird so it is centred at the beat); VO: Burung besar yang hidup di hutan Sumatra dan Kalimantan ini memiliki ciri khas berupa balung padat berwarna merah dan oranye di atas paruhnya",
    chars: "CHAR_RANGKONG_JANTAN", moves: ["slow pan following the flight", "wings beat slow and rhythmic", "long tail sways", "push-in as the bird nears"], text: "BALUNG PADAT MERAH DAN ORANYE" },
  // ---- SCENE 4 the threat (SEG04: 16.22-20.87 s, f487-625) ----
  { id: 4, a: 487, b: 626, light: "tense", vo: "SEG04", beat: "Perched again, tighter framing, light dimming; alert head turns left and right; VO: Namun, keunikan itulah yang menjadi ancaman terbesar bagi kehidupannya",
    chars: "CHAR_RANGKONG_JANTAN", moves: ["Ken Burns slow zoom-in to the casque", "head turns alert", "leaves sway faster", "light dims gradually"], text: "ANCAMAN TERBESAR" },
  // ---- SCENE 5 the carving (SEG05: 20.88-25.93 s, f626-777) ----
  { id: 5, a: 626, b: 778, light: "carve", vo: "SEG05", beat: "Casque close-up, then the same casque as a carved illustration on dark cloth, like traded goods; VO: Bagian balung tersebut diburu untuk dijadikan ukiran dan diperjualbelikan secara ilegal",
    chars: "CHAR_RANGKONG_JANTAN", moves: ["slow push-in to the casque", "hard swap to the carved casque at f695", "sheen moves slowly over the carving", "forest fades to dark behind"], text: "UKIRAN ILEGAL" },
  // ---- SCENE 6 the role (SEG06: 25.92-29.87 s, f778-895) ----
  { id: 6, a: 778, b: 896, light: "morning", vo: "SEG06", beat: "Back in bright forest, perched on a fig branch, a red fig in its yellow-orange bill; VO: Padahal, Rangkong Gading punya peran penting bagi hutan",
    chars: "CHAR_RANGKONG_JANTAN", moves: ["Ken Burns slow zoom-in to the fig in the bill", "bird swallows a fig", "throat pouch moves", "a fig falls from the branch"], text: "PENJAGA HUTAN" },
  // ---- SCENE 7 spreading seeds (SEG07: 29.86-35.80 s, f896-1073) ----
  { id: 7, a: 896, b: 1074, light: "morning", vo: "SEG07", beat: "Low flight over the forest floor, seeds dropping from the bill, seedlings and young trees below; MICRO-LOOP f900 (RETENSI 7 Des 2026): the bird turns its head toward the camera briefly in the f0 three-quarter pose (TRUE head turn, fly34_* pose, f892-908, plus a ~7 deg bank; V2 POLISH 2026-12-07: turned head drawn 1.15x so the turn reads at phone size) while seeds fall, then continues flying; VO: Dengan memakan buah dan menyebarkan bijinya, burung ini membantu regenerasi pepohonan di hutan tropis",
    chars: "CHAR_RANGKONG_JANTAN", moves: ["slow pan following the flight left to right", "seeds fall in sequence", "seedlings sway", "morning light sweeps the floor"], text: "MENYEBAR BIJI" },
  // ---- SCENE 8 damaged habitat (SEG08: 35.80-40.83 s, f1074-1224) ----
  { id: 8, a: 1074, b: 1225, light: "ruin", vo: "SEG08", beat: "The same forest damaged: fallen trees, stumps, brown open land, thin smoke; the bird small and alone on a dead branch; VO: Sayangnya, perburuan dan kerusakan habitat membuat populasinya terus terancam",
    chars: "CHAR_RANGKONG_JANTAN", moves: ["slow pull-back so the damaged land widens", "thin smoke drifts", "one dry leaf falls", "bird bows its head"], text: "HABITAT RUSAK" },
  // ---- SCENE 9 critically endangered (SEG09: 40.82-46.23 s, f1225-1386) ----
  { id: 9, a: 1225, b: 1387, light: "dark", vo: "SEG09", beat: "Medium close-up, bird facing the camera; on-screen text KRITIS + CRITICALLY ENDANGERED appears when the word Kritis is spoken (f1288); VO: Kini, Rangkong Gading masuk kategori Kritis atau Critically Endangered",
    chars: "CHAR_RANGKONG_JANTAN", moves: ["very slow push-in to the face", "KRITIS text pops in at f1288", "one blink", "background dims slightly"], text: "KRITIS" },
  // ---- SCENE 10 fighting to fly free (SEG10: 46.22-51.57 s, f1387-1546) ----
  { id: 10, a: 1387, b: 1547, light: "morning", vo: "SEG10", beat: "The bird flies up from the branch toward the bright morning sky, wings fully spread, long tail trailing; VO: Seekor penjaga hutan yang seharusnya terbang bebas, justru harus berjuang agar tidak menghilang selamanya",
    chars: "CHAR_RANGKONG_JANTAN", moves: ["slow tilt-up following the bird rising", "wings beat strongly", "long tail sways", "morning clouds drift"], text: "TERBANG BEBAS" },
  // ---- SCENE 11 the loop (SEG11: 51.58-60.00 s, f1547-1799) ----
  { id: 11, a: 1547, b: 1800, light: "morning", vo: "SEG11", beat: "Wide calm morning forest; the bird flies away, shrinking to a small silhouette, then gone behind the canopy; last frame: empty green morning forest; END CARD f1740-1799 (RETENSI 7 Des 2026, wowo picked 14:08): on-screen question 'Pernah lihat Rangkong Gading langsung?', fade-in, lower-middle; VO: Karena ketika hutan kehilangan penjaganya, kita semua ikut kehilangan",
    chars: "CHAR_RANGKONG_JANTAN", moves: ["slow pull-back as the bird recedes", "bird fades out f1720-1760", "leaves sway gently", "morning mist drifts"], text: "KEHILANGAN" },
];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

// ---------------- bird flight paths (shared by story.ts cameras and world.ts) ----------------
// Perched bird (S1, S2, S4, S6, S9): on the fig branch at (0, 3.4, -6.2).
export const PERCH: V3 = [0, 3.4, -6.2];
// S3 flight: x -8.5 -> +5.5, z -7 -> -4.5, y 4.2. FIX 4: a lateral bow
// (+2.5 m at mid-shot) moves the bird off the fig trunk line (trunk x -1.5):
// the old linear path put the bird at x -1.53 at f362, exactly on the trunk,
// so the trunk bisected the bird and it read as clinging to the trunk
// instead of flying. Entry/exit unchanged (bow is 0 at u 0 and 1).
export const fly3 = (f: number): V3 => {
  const u = clamp01((f - 239) / 247);
  return [-8.5 + u * 14 + 2.5 * Math.sin(u * Math.PI), 4.2 + 0.15 * Math.sin(u * Math.PI * 2), -7 + u * 2.5];
};
// S7 low flight: x -7.5 -> +4.5, z -6 -> -3, y 2.6. FIX 4b: a lateral bow
// (+2.0 m at mid-shot) moves the bird off the fig trunk line (trunk x -1.5),
// same defect as S3: at f984 the bird sat at x -1.53, bisected by the trunk.
export const fly7 = (f: number): V3 => {
  const u = clamp01((f - 896) / 177);
  return [-7.5 + u * 12 + 2.0 * Math.sin(u * Math.PI), 2.6 + 0.12 * Math.sin(u * Math.PI * 2), -6 + u * 3];
};
// S10 rising flight: (-2, 1.8, -5) -> (2.5, 6.5, -9). FIX 3: was x -3 -> 1.5,
// the bird's tail and wing hid behind the fig trunk at mid-shot.
export const fly10 = (f: number): V3 => {
  const u = clamp01((f - 1387) / 159);
  return [-2 + u * 4.5, 1.8 + u * 4.7, -5 - u * 4];
};
// S11 flying away: (0, 4, -6) -> (-3, 7, -38); fades out f1720-1760.
// FIX 4: the old linear path had the bird already 22 m away at the f362
// mid still (u 0.5), so it rendered ~5% of the frame, half hidden behind
// the fig trunk (same x -1.5). The eased path (u^2.2) keeps the bird near
// the camera through the first half (mid: z -13, x +0.5, clear of the
// trunk) and only rushes away in the second half, so the mid still shows
// a medium-large bird before it vanishes. World scale 2.55x (world.ts)
// brings the mid bird to ~25% of frame height.
export const fly11 = (f: number): V3 => {
  const u = clamp01((f - 1547) / 252);
  const ue = Math.pow(u, 2.2);
  return [1.5 - 4.5 * ue, 4 + 3 * ue, -6 - 32 * ue];
};
export const fade11 = (f: number) => 1 - smooth((f - 1720) / 40);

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
// shot 1: perched hornbill, medium-wide (the pull-back END framing).
// Bird at (0, 3.4, -6.2), 2.3 m tall. Camera 5 m away, fov 43 -> visible
// height 3.94 m, bird ~54% of frame height (sprite height; drawn bird
// ~44%). FIX 4: was fov 50/47; the wider frame left a flat grey fog
// band across the middle and the bird under 50%.
const perchMedB = (f: number, f0: number) => dolly([0.2, 3.5, -1.2], [0, 3.5, -6.2], pushK(f, f0, 0.0006), { fov: 43 });
// shot 1 RETENSI 7 Des 2026: the opening is INVERTED. f0 is an extreme
// head close-up, then ONE slow Ken Burns pull-back glide (CAMS key f1,
// dur 170) to perchMedB across f0-171. The close-up uses the perched bird
// sprite (world.ts id 1), so there is no sprite swap mid-shot: the camera
// sits 1.2 m in front of the DRAWN head centre (canvas (650,290) on the
// 1000x1200 perch canvas -> world (0.29, 4.16, -6.2)), fov 38. Projected
// (proj_rangkong.py): casque top y 8.9% (fills the upper frame), eye at
// (52%, 43%) on camera, casque front just at the right edge; the bill tip
// and crest spikes crop by design in an extreme close-up. The `turn`
// head-pose option cannot give a true three-quarter here: in bird.ts it
// only shifts the eye by 6 canvas px, and no turn=+1 perch pose exists
// (bird.ts NOT edited), so f0 keeps the standard perch pose and the eye
// still reads on camera. The glide target keeps pushK f0 65, so the f171
// end framing is bit-identical to the old one; the mid still f85 lands at
// 73% drawn bird height with feet in frame.
const headExtremeA = (f: number, f0: number) => dolly([0.29, 4.16, -5.0], [0.29, 4.16, -6.2], pushK(f, f0, 0), { fov: 38 });
// shot 2: head close-up. PERCHFIX: the head card is now drawn bigger in
// its canvas (scale 1.9) and the sprite is 2.2 m, so the camera must fit a
// 1.95 m wide head: pulled back to z -1.9 and fov 50/48 (visible width
// ~2.26 m, head ~86% wide, ~31% tall, the most height the head's 1.58:1
// aspect allows with crest + bill tip fully in frame; fov 48/46 put the
// bill tip at 99.1% of frame width, too close to the edge). Look y 3.95 puts
// the head centre in the upper 2/3 and the chin (~59% from top) above the
// subtitle line (~70%). A closer camera + narrower fov would crop the
// enlarged head, so the pull-back is deliberate, not a mistake.
const headCloseA = (f: number, f0: number) => dolly([0.3, 3.95, -1.9], [0.05, 3.95, -6.2], pushK(f, f0, 0.0004), { fov: 50 });
const headCloseB = (f: number, f0: number) => dolly([0.3, 3.95, -1.9], [0.05, 3.95, -6.2], pushK(f, f0, 0.0004), { fov: 48 });
// shot 3: flight across the canopy, camera tracks the bird (FIX 3: was
// 0.75, the tail left the frame at mid-shot once the bird flew closer to
// the camera). flyWideA (f239-342) tracks the bird's x at 0.9 rate for the
// entrance sweep; flyWideB (f342-486) tracks the bird's AZIMUTH (RETENSI
// fix round 2, see below), so the close pass stays centred.
const flyWideA = (f: number, f0: number) => { const b = fly3(f); return dolly([0, 4.0, 1.5], [b[0] * 0.9, 4.1, -8], pushK(f, f0, 0), { fov: 58 }); };
// RETENSI fix round 2: flyWideB tracks the bird's AZIMUTH, not its x * 0.9.
// The 0.9 rate under-tracks once the bird flies closer than the look plane
// (z -4.5 vs -8): measured, the bird drifts to screen x 86% at f450 with
// the bill tip OFF frame (104.8%), so the f450 flash could not land on a
// readable casque. Re-timing the flash alone was measured and is not
// enough (best frame in f420-460 is f420: centre 78%, bill 98.6%), and a
// flight-path warp would have to send the bird BACKWARDS (it is already at
// x 2.17 by f380 and must be near x 0 to centre at f450). The look point is
// put on the camera-to-bird ray at the look plane z -8 (t = 9.5 / (1.5 -
// bird_z)), so the bird pins at screen centre 50% for the whole close pass
// (f362-486: head ~57-60%, bill ~65-74%, tail ~5-15%, all in frame) while
// the world slides behind it. The flash stays at f450 (15.0 s) and the
// flight path is untouched.
const flyWideB = (f: number, f0: number) => { const b = fly3(f); const t = 9.5 / (1.5 - b[2]); return dolly([0, 4.0, 1.5], [t * b[0], 4 + t * (b[1] - 4), -8], pushK(f, f0, 0), { fov: 56 }); };
// shot 4: perched, tighter and tenser. Camera 3.8 m away, fov 44.
const perchTenseA = (f: number, f0: number) => dolly([0.3, 3.9, -2.4], [0.05, 4.0, -6.2], pushK(f, f0, 0.0008), { fov: 44 });
const perchTenseB = (f: number, f0: number) => dolly([0.3, 3.9, -2.4], [0.05, 4.0, -6.2], pushK(f, f0, 0.0008), { fov: 41 });
// shot 5: the carving. Carving card 2.2 m wide at (0, 1.6, -3), camera 4.8 m
// away, fov 50: visible height 4.47 m, visible width 2.51 m, carving ~88% wide.
const carveA = (f: number, f0: number) => dolly([0, 1.7, 1.8], [0, 1.6, -3], pushK(f, f0, 0.0004), { fov: 50 });
const carveB = (f: number, f0: number) => dolly([0, 1.7, 1.8], [0, 1.6, -3], pushK(f, f0, 0.0004), { fov: 48 });
// shot 6: perched with a fig in the bill, from a slightly different angle.
const perchFigA = (f: number, f0: number) => dolly([-0.6, 3.5, -1.0], [0, 3.45, -6.2], pushK(f, f0, 0.0006), { fov: 50 });
const perchFigB = (f: number, f0: number) => dolly([-0.6, 3.5, -1.0], [0, 3.45, -6.2], pushK(f, f0, 0.0006), { fov: 47 });
// shot 7: low flight over the forest floor, camera tracks the bird.
const flyLowA = (f: number, f0: number) => { const b = fly7(f); return dolly([0, 2.4, 2.5], [b[0] * 0.75, 2.5, -4.5], pushK(f, f0, 0), { fov: 58 }); };
const flyLowB = (f: number, f0: number) => { const b = fly7(f); return dolly([0, 2.4, 2.5], [b[0] * 0.75, 2.5, -4.5], pushK(f, f0, 0), { fov: 56 }); };
// shot 8: damaged forest. Bird small on a dead branch at (0.5, 2.4, -13).
// Camera 5 m away, fov 60: visible height 5.77 m, bird ~40% of frame height.
// FIX 3: the old camera sat at z -5.5, so the hero perch branch (z -5.6..-8.5)
// filled the top of the frame and hid the bird; the new camera sits at
// z -8, behind the hero branch and trunk, looking straight at the ruin bird.
// The first attempt (z -9, fov 55) cropped the stump below the frame edge.
const ruinWideA = (f: number, f0: number) => dolly([0.5, 3.5, -8.0], [0.5, 3.0, -13], pushK(f, f0, -0.0004), { fov: 60 });
const ruinWideB = (f: number, f0: number) => dolly([0.5, 3.5, -8.0], [0.5, 3.0, -13], pushK(f, f0, -0.0004), { fov: 60 });
// PERCHFIX: ruinWide look/pos y raised 2.6/3.2 to 3.0/3.5 because the ruin
// bird centre rises to y 3.64 (feet on the dead branch at y 2.96); without
// the raise the bird would sit too high in the frame.
// shot 9: medium close-up, bird left of centre so the KRITIS text fits right.
// PERCHFIX reframe: camera pulled back (pos z -2.2 to -1.7), fov 50/48 to
// 54/52, and the bird is scaled 0.9x in world.ts, so the tail tip stays
// inside the left frame edge. FIX ROUND 2: look (0.45, 3.85) put the bill
// tip INSIDE the CRITICALLY ENDANGERED text band (measured: bill tip x
// 634 px, text x 487-1016, y 740-825, overlap 147 px). Look is now
// (0.6, 4.0): the bird sits lower + further left, so the bill tip lands
// below the text with 30+ px clearance and the feet clear the subtitle.
const perchKritisA = (f: number, f0: number) => dolly([0.2, 4.0, -1.7], [0.6, 4.0, -6.2], pushK(f, f0, 0.0004), { fov: 54 });
const perchKritisB = (f: number, f0: number) => dolly([0.2, 4.0, -1.7], [0.6, 4.0, -6.2], pushK(f, f0, 0.0004), { fov: 52 });
// shot 10: rising flight, camera tilts up following the bird.
const flyUpA = (f: number, f0: number) => { const b = fly10(f); return dolly([0, 3.0, 2.0], [b[0] * 0.6, b[1], -7], pushK(f, f0, 0), { fov: 58 }); };
const flyUpB = (f: number, f0: number) => { const b = fly10(f); return dolly([0, 3.0, 2.0], [b[0] * 0.6, b[1], -7], pushK(f, f0, 0), { fov: 56 }); };
// shot 11: wide calm forest, bird flies away and shrinks.
const flyAwayA = (f: number, f0: number) => dolly([0, 4.5, 4], [0, 4, -12], pushK(f, f0, -0.0003), { fov: 60 });
const flyAwayB = (f: number, f0: number) => dolly([0, 4.5, 4], [0, 4, -12], pushK(f, f0, -0.0003), { fov: 62 });

const CAMS: Record<number, Key[]> = {
  // A glide key starts 20 f BEFORE the mid-shot still frame (dur 20), so the
  // still shows the intended second framing. EXCEPTION: shot 1 (RETENSI
  // 7 Des 2026) is one long pull-back glide, key f1 dur 170, from the f0
  // extreme head close-up to the medium-wide end framing.
  // Frame table LOCKED 2026-12-07 (1800 f, Whisper VO).
  // Mid-shot still frames: S1 f85, S2 f205, S3 f362, S4 f556, S5 f701, S6 f836, S7 f984, S8 f1149, S9 f1305, S10 f1466, S11 f1673.
  1: [{ f: 0, s: (f) => headExtremeA(f, 0) }, { f: 1, dur: 170, s: (f) => perchMedB(f, 65) }],
  2: [{ f: 172, s: (f) => headCloseA(f, 172) }, { f: 185, dur: 20, s: (f) => headCloseB(f, 185) }],
  3: [{ f: 239, s: (f) => flyWideA(f, 239) }, { f: 342, dur: 20, s: (f) => flyWideB(f, 342) }],
  4: [{ f: 487, s: (f) => perchTenseA(f, 487) }, { f: 536, dur: 20, s: (f) => perchTenseB(f, 536) }],
  5: [{ f: 626, s: (f) => carveA(f, 626) }, { f: 681, dur: 20, s: (f) => carveB(f, 681) }],
  6: [{ f: 778, s: (f) => perchFigA(f, 778) }, { f: 816, dur: 20, s: (f) => perchFigB(f, 816) }],
  7: [{ f: 896, s: (f) => flyLowA(f, 896) }, { f: 964, dur: 20, s: (f) => flyLowB(f, 964) }],
  8: [{ f: 1074, s: (f) => ruinWideA(f, 1074) }, { f: 1129, dur: 20, s: (f) => ruinWideB(f, 1129) }],
  9: [{ f: 1225, s: (f) => perchKritisA(f, 1225) }, { f: 1285, dur: 20, s: (f) => perchKritisB(f, 1285) }],
  10: [{ f: 1387, s: (f) => flyUpA(f, 1387) }, { f: 1446, dur: 20, s: (f) => flyUpB(f, 1446) }],
  11: [{ f: 1547, s: (f) => flyAwayA(f, 1547) }, { f: 1653, dur: 20, s: (f) => flyAwayB(f, 1653) }],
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
 *  DOF on close-ups only (shots 1, 2, 4, 5, 6, 9); wides stay sharp. */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 6, focus: () => [0, 3.5, -6.2] }, // the perched bird
  { f: 172, cInf: 8, focus: () => [0, 4.2, -6.2] }, // the head + casque (PERCHFIX: new head centre)
  { f: 239, cInf: 0 },
  { f: 487, cInf: 6, focus: () => [0, 4.0, -6.2] }, // the casque, tense
  { f: 626, cInf: 6, focus: () => [0, 1.6, -3] }, // the carved casque
  { f: 778, cInf: 6, focus: () => [0, 3.45, -6.2] }, // the fig in the bill
  { f: 896, cInf: 0 },
  { f: 1074, cInf: 0 },
  { f: 1225, cInf: 6, focus: () => [0, 3.6, -6.2] }, // the face + KRITIS
  { f: 1387, cInf: 0 },
  { f: 1547, cInf: 0 },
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

// ---------------- on-screen text ----------------
// "Kritis" is spoken 42.92-43.64 s (words.ts), so the KRITIS screen text
// appears at f1288 (42.92 s) and stays until the end of shot 9 (f1386).
export const KRITIS_START = 1288;
// End card (RETENSI 7 Des 2026, wowo picked 14:08): the comment question
// appears as on-screen text during the final hold f1740-1799 (60 f = 2.0 s),
// 10-frame fade-in (fully opaque from f1750, 1.67 s readable; V2 check
// 2026-12-07: shipped v1 was already 10-frame, the 60-frame claim in the
// verify report was wrong, so the /15 change was reverted), white
// with thick black outline, lower-middle. NOT narration;
// the script, frame table, words.ts and VO are untouched.
export const ENDCARD_START = 1740;
export const ENDCARD_TEXT = "Pernah lihat Rangkong Gading langsung?";
export { T };
