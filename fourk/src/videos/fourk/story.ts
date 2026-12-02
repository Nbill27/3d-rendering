// 4K - "Indonesia 4K" satire (110 s, 3300 f @ 30 fps, 1080x1920).
// Shot plan for the Remotion + three.js rebuild (cartoon 3D town, 2D characters, all from code).
// Same engine as the Konda video (world.ts / cast.ts reused, retimed to the 4K timeline).
//
// VO (audio/cues.md - measured with faster-whisper, word timestamps, 27 sentences, all aligned):
// VO01 0.00-4.52, VO02 5.24-11.06, VO03 11.60-14.28, VO04 15.12-19.40, VO05 20.34-21.90,
// VO06 22.88-24.68, VO07 25.62-27.78, VO08 28.48-30.12, VO09 30.58-34.10, VO10 34.78-38.02,
// VO11 38.72-39.44, VO12 40.10-43.08, VO13 43.60-45.90, VO14 46.64-48.50, VO15 49.02-57.18,
// VO16 57.78-63.78, VO17 64.54-70.12, VO18 70.88-71.76, VO19 72.66-75.68, VO20 76.26-79.74,
// VO21 80.10-87.24, VO22 87.78-90.64, VO23 91.20-94.28, VO24 94.92-99.16, VO25 99.38-100.72,
// VO26 101.56-102.38, VO27 103.10-107.66. Last word ends f3230.
// The black closing card (shot 36) starts f3230, after the last word.
//
// NOTE on numbering: the SHOTS below follow the STORYBOARD.md FRAME TABLE exactly (shot id,
// frames, VO label). The narrative beat list in the same file numbers the same beats differently
// (e.g. the VO03 hand-on-chest beat is frame-table shot 5, not 4); the frame table wins.
//
// Camera grammar (from cartoon_3d_short, per the user spec): every move is a smootherstep glide,
// every hold creeps push-in (never a static hold >= 4 f), framing changes ONLY via hard cut,
// one narrative beat = one cut, NO cross-dissolves, NO random shake. Wind blows +x (screen right)
// in every shot. No fire model anywhere: no flames, no smoke, no charred ground.
//
// Town layout (ENVIRONMENT_BIBLE.md, fixed landmarks, same in every shot):
// the street runs east-west along x, road z -1..7, sidewalk north z 7..9.5. North side:
// shophouses x -38..-6 (4K television on the wall at x -14, JANJI poster at x -30),
// service office x 16..36 (columns, counter, queue rail, announcement board),
// market stalls x 40..58 (striped awnings, price tag boards). South side, opposite the
// office: the town square (alun-alun) x 19..31, z -13..-4, with the PROGRAM BERHASIL
// banner on its terracotta backdrop wall (a DIFFERENT place from the office front, fix 14:
// the banner used to hang across the office front and covered the office sign from the
// eastern cameras). Houses west x -58..-42 and east x 62..72. Laundry lines on the
// south verge. The narrator walks east along the road, z = 2.
export const FPS = 30;
export const TOTAL = 3300;
export const SEED = 20261202;
export const D0 = 0; // ground plane y
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
/** reference camera ease: symmetric smootherstep (attack = release) */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };

// ---------------- VO segments (audio/cues.md - measured from the wowo voice note) ----------------
export type VoSeg = { id: string; a: number; text: string };
export const VO: VoSeg[] = [
  { id: "VO01", a: 0.0, text: "Kalian pernah nggak sih merasa kalau Indonesia ini sebenarnya negara yang luar biasa?" },
  { id: "VO02", a: 5.24, text: "Bukan karena semuanya sudah sempurna, tapi karena rakyatnya punya satu kemampuan yang luar biasa..." },
  { id: "VO03", a: 11.6, text: "Yaitu kemampuan untuk terus bersabar." },
  { id: "VO04", a: 15.12, text: "Bayangkan saja, setiap ada masalah, kita selalu mendengar kalimat yang sama." },
  { id: "VO05", a: 20.34, text: "Tenang, sedang diperbaiki." },
  { id: "VO06", a: 22.88, text: "Tenang, sedang dievaluasi." },
  { id: "VO07", a: 25.62, text: "Tenang, pemerintah sedang bekerja." },
  { id: "VO08", a: 28.48, text: "Wah, luar biasa ya." },
  { id: "VO09", a: 30.58, text: "Saking seringnya mendengar kata bekerja, saya sampai punya teori sendiri." },
  { id: "VO10", a: 34.78, text: "Indonesia sebenarnya punya standar kualitas 4K." },
  { id: "VO11", a: 38.72, text: "Apa itu 4K?" },
  { id: "VO12", a: 40.1, text: "Katanya... Kerja, Kerja, Kerja." },
  { id: "VO13", a: 43.6, text: "Tapi ada satu hal yang sering terlupakan." },
  { id: "VO14", a: 46.64, text: "Rakyat juga ingin melihat hasilnya." },
  { id: "VO15", a: 49.02, text: "Coba bayangkan, jalan rusak disuruh bersabar. Pelayanan lambat diminta memahami. Harga kebutuhan naik, rakyat diminta berhemat." },
  { id: "VO16", a: 57.78, text: "Lama-lama rakyat bukan cuma harus kuat secara mental, tapi juga harus punya kemampuan bertahan hidup tingkat tinggi." },
  { id: "VO17", a: 64.54, text: "Lucunya, kalau ada keberhasilan, biasanya kita langsung mendengar betapa hebatnya program tersebut." },
  { id: "VO18", a: 70.88, text: "Tapi kalau ada masalah?" },
  { id: "VO19", a: 72.66, text: "Mohon bersabar, masih dalam proses evaluasi." },
  { id: "VO20", a: 76.26, text: "Mungkin memang benar, membangun negara itu tidak mudah." },
  { id: "VO21", a: 80.1, text: "Tapi bukankah pemerintah memang diberi kepercayaan untuk menyelesaikan masalah, bukan sekadar menjelaskan kenapa masalah itu belum selesai?" },
  { id: "VO22", a: 87.78, text: "Kami tidak meminta negara ini sempurna dalam semalam." },
  { id: "VO23", a: 91.2, text: "Kami cuma ingin melihat janji berubah menjadi kenyataan." },
  { id: "VO24", a: 94.92, text: "Karena kalau terus-terusan hanya mendengar kerja, kerja, kerja..." },
  { id: "VO25", a: 99.38, text: "Pertanyaannya sederhana." },
  { id: "VO26", a: 101.56, text: "Hasilnya mana?" },
  { id: "VO27", a: 103.1, text: "Atau jangan-jangan, yang sudah mencapai kualitas 4K cuma janji-janjinya saja?" },
];

// ---------------- narrator walk lanes ----------------
// shot 1: x from -12 to -9.5 over f0-70, z = 2
export const narWalk1X = (f: number) => -12 + 2.5 * smooth(f / 70);
// shot 6: x from 0 to 1.5 over f454-520, z = 2 (potholes ahead at x 4, 7, 10)
export const narWalk6X = (f: number) => 0 + 1.5 * smooth((f - 454) / 66);
// shot 7: x from 1.5 to 3 over f520-610, z = 2 (same cracked road, second angle)
export const narWalk7X = (f: number) => 1.5 + 1.5 * smooth((f - 520) / 90);
// shot 18: x from 2 to 4.5 over f1471-1569, z = 2 (Batch 3 fix: was 2 to 2.5, too short to
// reach the potholes, so the "steps around the potholes" beat never happened; 2.5 m at
// 0.026 m/f matches the 15 f leg cycle, and he ends beside the pothole at (5.5, 2.5))
export const narWalk18X = (f: number) => 2 + 2.5 * smooth((f - 1471) / 98);
// shot 21: x from -9 to -6.5 over f1733-1819, z = 2 (Batch 4 fix: the walk function used
// start frame 1569, so smooth() saturated and he marched in place at x -6.5 while the
// static camera dollied in and pushed him out the left edge; 2.5 m at 0.029 m/f, same
// rate as shot 18, and he ends at the crossing's east edge)
export const narWalk21X = (f: number) => -9 + 2.5 * smooth((f - 1733) / 86);
// shot 32: x from -4 to -1 over f2848-2914, z = 2 (worker sweeps behind at x 4)
export const narWalk32X = (f: number) => -4 + 3 * smooth((f - 2848) / 66);
// shot 33: x from -1 to 1 over f2914-2981, z = 2 (echo of the same walk)
export const narWalk33X = (f: number) => -1 + 2 * smooth((f - 2914) / 67);

// ---------------- shots ----------------
export type Phase = "day" | "dusk";
export type ShotDef = {
  id: number; a: number; b: number; light: Phase; vo: string; beat: string;
  chars: string; moves: string[]; text?: string;
};
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 70, light: "day", vo: "VO01a", beat: "Wide town street, narrator walks toward camera",
    chars: "CHAR_NARATOR (walks toward camera)", moves: ["camera slow glide in", "narrator walk cycle (R foot, L foot)", "neighbours pass", "laundry sways", "clouds drift"] },
  { id: 2, a: 70, b: 157, light: "day", vo: "VO01b", beat: "Narrator stops, looks around at neighbours",
    chars: "CHAR_NARATOR (stops, looks around)", moves: ["camera medium push-in", "narrator head turn", "neighbour crosses with groceries", "trees sway", "birds"] },
  { id: 3, a: 157, b: 255, light: "day", vo: "VO02a", beat: "Narrator gestures at the town",
    chars: "CHAR_NARATOR (gestures at the town)", moves: ["camera tracking glide", "narrator gesture", "laundry sways", "child runs past in background", "clouds drift"] },
  { id: 4, a: 255, b: 348, light: "day", vo: "VO02b", beat: "Narrator gestures, 'kemampuan yang luar biasa'",
    chars: "CHAR_NARATOR (gestures)", moves: ["camera closer push-in", "narrator gesture", "neighbours pass", "trees sway", "clouds drift"] },
  { id: 5, a: 348, b: 454, light: "day", vo: "VO03", beat: "Hand on chest, 'terus bersabar'",
    chars: "CHAR_NARATOR (hand on chest, patient smile)", moves: ["camera slow push-in to face", "hand-to-chest snap", "blink", "neighbours pass behind", "trees sway"] },
  { id: 6, a: 454, b: 520, light: "day", vo: "VO04a", beat: "'Bayangkan saja,' narrator walks, cracked road ahead",
    chars: "CHAR_NARATOR (walks, looks at potholes)", moves: ["camera tracking glide", "narrator walk", "potholes pass in foreground", "motorbike passes far behind", "clouds drift"] },
  { id: 7, a: 520, b: 610, light: "day", vo: "VO04b", beat: "'setiap ada masalah, kita selalu mendengar kalimat yang sama', cracked road continues",
    chars: "CHAR_NARATOR (walks the cracked road)", moves: ["camera low tracking glide", "narrator walk", "potholes in foreground", "grass sways", "clouds drift"] },
  { id: 8, a: 610, b: 686, light: "day", vo: "VO05", beat: "'Tenang, sedang diperbaiki.' road + sign, no workers",
    chars: "CHAR_NARATOR (waits by the sign)", moves: ["camera medium, sign + narrator in frame", "narrator looks at sign, looks at empty road, shrugs", "grass sways", "clouds drift"] },
  { id: 9, a: 686, b: 769, light: "day", vo: "VO06", beat: "'Tenang, sedang dievaluasi.' counter queue",
    chars: "CHAR_ANTRE + queue citizens; CHAR_PETUGAS_LOKET (background, stamping)", moves: ["camera slow dolly along the queue", "queue shuffle", "clerk stamps", "citizen checks the time", "fan sways"] },
  { id: 10, a: 769, b: 854, light: "day", vo: "VO07", beat: "'Tenang, pemerintah sedang bekerja.' office exterior",
    chars: "CHAR_NARATOR (looks up at the building)", moves: ["camera low angle tilt up", "narrator head tilt up", "flag sways", "clouds drift", "citizen passes with a form"] },
  { id: 11, a: 854, b: 917, light: "day", vo: "VO08", beat: "'Wah, luar biasa ya.' ironic smile close-up",
    chars: "CHAR_NARATOR (ironic smile)", moves: ["camera push-in to face", "smile snap", "nod", "blink", "background neighbours pass", "trees sway"] },
  { id: 12, a: 917, b: 1023, light: "day", vo: "VO09", beat: "Thinking pose, 'saya sampai punya teori sendiri'",
    chars: "CHAR_NARATOR (thinking)", moves: ["camera tracking glide", "narrator walk", "thinking gesture snap", "neighbours pass", "clouds drift"] },
  { id: 13, a: 1023, b: 1141, light: "day", vo: "VO10", beat: "'standar kualitas 4K', 4K television",
    chars: "CHAR_NARATOR (points at the poster)", moves: ["camera medium, poster + narrator in frame", "narrator point at poster", "poster flutters slightly", "passersby", "clouds drift"] },
  { id: 14, a: 1141, b: 1203, light: "day", vo: "VO11", beat: "'Apa itu 4K?' question beat",
    chars: "CHAR_NARATOR (open hands)", moves: ["camera push-in", "head tilt", "open hands snap", "blink", "background movement", "trees sway"] },
  { id: 15, a: 1203, b: 1308, light: "day", vo: "VO12", beat: "'Katanya... Kerja, Kerja, Kerja.' three finger counts",
    chars: "CHAR_NARATOR (counts three fingers); CHAR_PEKERJA (sweeps); CHAR_PETUGAS_LOKET (background)", moves: ["camera medium, slow push-in", "three finger-count snaps", "broom sweeps", "stamp stamps", "clouds drift"] },
  { id: 16, a: 1308, b: 1399, light: "day", vo: "VO13", beat: "'Tapi ada satu hal yang sering terlupakan.' narrator pauses",
    chars: "CHAR_NARATOR (stops, looks at camera)", moves: ["camera medium push-in", "stop snap", "head turn to camera", "neighbours pass", "trees sway"] },
  { id: 17, a: 1399, b: 1471, light: "day", vo: "VO14", beat: "'Rakyat juga ingin melihat hasilnya.' wide gesture, road + office + market visible",
    chars: "CHAR_NARATOR (wide gesture)", moves: ["camera slow crane up", "wide gesture", "market activity behind", "queue visible at the office", "clouds drift"] },
  { id: 18, a: 1471, b: 1569, light: "day", vo: "VO15a", beat: "'jalan rusak disuruh bersabar', narrator steps around the potholes",
    chars: "CHAR_NARATOR (careful steps)", moves: ["camera low tracking glide", "narrator careful steps", "potholes pass in foreground", "neighbour hops over a puddle", "clouds drift"] },
  { id: 19, a: 1569, b: 1648, light: "day", vo: "VO15b", beat: "'pelayanan lambat diminta memahami', queue (same queue as shot 9, NOT moved)",
    chars: "CHAR_ANTRE + queue citizens; CHAR_PETUGAS_LOKET (background)", moves: ["camera medium push-in on the queue", "queue shuffle", "clerk stamp", "citizen fans himself with the form", "fan sways"] },
  { id: 20, a: 1648, b: 1733, light: "day", vo: "VO15c", beat: "'harga kebutuhan naik, rakyat diminta berhemat', market stall with price tag boards",
    chars: "CHAR_IBU_PASAR (counts money); CHAR_NARATOR (watches)", moves: ["camera medium, tags + mother in frame", "mother counts money", "stall keeper weighs goods", "awning flutters", "passersby"] },
  { id: 21, a: 1733, b: 1819, light: "day", vo: "VO16a", beat: "'bukan cuma harus kuat secara mental...', narrator carries heavy grocery bags",
    chars: "CHAR_NARATOR (carries bags)", moves: ["camera tracking glide", "narrator walk with bags", "laundry sways", "neighbour carries water", "clouds drift"] },
  { id: 22, a: 1819, b: 1936, light: "day", vo: "VO16b", beat: "'...kemampuan bertahan hidup tingkat tinggi', worker fixes his own roof, mother mends clothes",
    chars: "CHAR_PEKERJA (fixes roof); CHAR_IBU_PASAR (mends clothes)", moves: ["camera medium push-in", "hammer taps", "mending hands", "laundry sways", "trees sway"] },
  { id: 23, a: 1936, b: 2020, light: "day", vo: "VO17a", beat: "'Lucunya, kalau ada keberhasilan...', PROGRAM BERHASIL banner at the town square, narrator ironic",
    chars: "CHAR_NARATOR (ironic look at the banner)", moves: ["camera medium, banner + narrator in frame", "banner flutters", "narrator ironic look", "citizen applauds politely", "clouds drift"] },
  { id: 24, a: 2020, b: 2104, light: "day", vo: "VO17b", beat: "'...betapa hebatnya program tersebut', citizens applauding at the town square, narrator raised eyebrow",
    chars: "CHAR_NARATOR (raised eyebrow); citizens applauding", moves: ["camera push-in", "applause", "banner flutter", "narrator eyebrow snap"] },
  { id: 25, a: 2104, b: 2180, light: "day", vo: "VO18", beat: "'Tapi kalau ada masalah?' question beat, open hands",
    chars: "CHAR_NARATOR (open hands)", moves: ["camera push-in", "head tilt", "open hands snap", "background still", "trees sway"] },
  { id: 26, a: 2180, b: 2288, light: "day", vo: "VO19", beat: "'Mohon bersabar, masih dalam proses evaluasi.' counter sign + queue still waiting",
    chars: "CHAR_ANTRE + queue citizens; CHAR_PETUGAS_LOKET (background)", moves: ["camera medium, sign + queue in frame", "queue shuffle", "clerk stamps", "sign in frame", "fan sways"] },
  { id: 27, a: 2288, b: 2403, light: "day", vo: "VO20", beat: "'Mungkin memang benar, membangun negara itu tidak mudah.' narrator nods, acknowledging",
    chars: "CHAR_NARATOR (nod)", moves: ["camera medium push-in", "nod snap", "neighbours pass", "trees sway", "clouds drift"] },
  { id: 28, a: 2403, b: 2511, light: "day", vo: "VO21a", beat: "'...diberi kepercayaan untuk menyelesaikan masalah...', narrator gestures toward the office",
    chars: "CHAR_NARATOR (gestures toward the office)", moves: ["camera tracking glide", "gesture toward the office", "flag sways", "citizen passes", "clouds drift"] },
  { id: 29, a: 2511, b: 2633, light: "day", vo: "VO21b", beat: "'...bukan sekadar menjelaskan kenapa masalah itu belum selesai?' direct to camera, firm but calm",
    chars: "CHAR_NARATOR (firm gesture)", moves: ["camera push-in to face", "firm gesture snap", "blink", "background neighbours pass", "trees sway"] },
  { id: 30, a: 2633, b: 2736, light: "day", vo: "VO22", beat: "'Kami tidak meminta negara ini sempurna dalam semalam.' narrator with neighbours, calm together",
    chars: "CHAR_NARATOR + CHAR_IBU_PASAR + CHAR_ANTRE", moves: ["camera medium, slow dolly", "neighbours nod", "laundry sways", "child runs past", "clouds drift"] },
  { id: 31, a: 2736, b: 2848, light: "day", vo: "VO23", beat: "'Kami cuma ingin melihat janji berubah menjadi kenyataan.' JANJI poster, then the real street",
    chars: "CHAR_NARATOR (looks at poster, then at the road)", moves: ["camera pan from poster to street", "narrator head turn", "poster flutters", "neighbours pass", "clouds drift"] },
  { id: 32, a: 2848, b: 2914, light: "day", vo: "VO24a", beat: "'Karena kalau terus-terusan hanya mendengar kerja, kerja, kerja...' narrator walks, worker sweeps behind",
    chars: "CHAR_NARATOR (walks); CHAR_PEKERJA (sweeps)", moves: ["camera tracking glide", "narrator walk", "broom sweeps", "neighbours pass", "clouds drift"] },
  { id: 33, a: 2914, b: 2981, light: "day", vo: "VO24b", beat: "'...kerja, kerja, kerja' (echo), same walk continues",
    chars: "CHAR_NARATOR (walks); CHAR_PEKERJA (sweeps)", moves: ["camera tracking glide", "narrator walk", "broom sweeps", "clouds drift"] },
  { id: 34, a: 2981, b: 3093, light: "day", vo: "VO25+VO26", beat: "'Pertanyaannya sederhana.' then 'Hasilnya mana?' (two pose snaps, one shot)",
    chars: "CHAR_NARATOR (quiet, then open hands)", moves: ["camera push-in", "head turn to camera", "open hands snap", "blink", "background neighbours pass"] },
  { id: 35, a: 3093, b: 3230, light: "dusk", vo: "VO27", beat: "'Atau jangan-jangan, yang sudah mencapai kualitas 4K cuma janji-janjinya saja?' television, warm late light",
    chars: "CHAR_NARATOR (ironic smile, closing irony)", moves: ["camera medium, poster + narrator in frame, slow push-in", "look at poster, turn to camera", "ironic smile snap", "poster flutters", "clouds drift"] },
  { id: 36, a: 3230, b: 3300, light: "dusk", vo: "(silence)", beat: "Full black card, only the hashtag, centred",
    chars: "none", moves: ["hashtag fade-in over first 12 frames"],
    text: "#HASILNYAMANA" },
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
// shot 1: wide town street, narrator walks +x (z = 2)
const streetWideA = (f: number, f0: number) => { const x = narWalk1X(f); return dolly([x - 4, 2.8, -7], [x + 2, 1.6, 2], pushK(f, f0, 0.002), { fov: 52 }); };
const streetWideB = (f: number, f0: number) => { const x = narWalk1X(f); return dolly([x - 3.5, 2.4, -3.5], [x + 0.5, 1.5, 2], pushK(f, f0, 0.002), { fov: 50 }); };
// shot 2: narrator stops at (-6, 0, 2), looks around
const lookAroundA = (f: number, f0: number) => dolly([-9.5, 1.7, -3], [-6, 1.1, 2], pushK(f, f0, 0.002), { fov: 46 });
const lookAroundB = (f: number, f0: number) => dolly([-8.8, 1.6, -2.4], [-6, 1.1, 2], pushK(f, f0, 0.0025), { fov: 44 });
// shots 3-4: narrator gestures at the town at (-4, 0, 2); shot 4 is the closer angle
const gestureA = (f: number, f0: number) => dolly([-8, 1.8, -3.5], [-4, 1.1, 2], pushK(f, f0, 0.002), { fov: 46 });
const gestureB = (f: number, f0: number) => dolly([-7.2, 1.6, -2.6], [-4, 1.1, 2], pushK(f, f0, 0.002), { fov: 44 });
const gestureCloseA = (f: number, f0: number) => dolly([-7, 1.6, -2.6], [-4, 1.2, 2], pushK(f, f0, 0.002), { fov: 42 });
const gestureCloseB = (f: number, f0: number) => dolly([-6.6, 1.55, -2.1], [-4, 1.2, 2], pushK(f, f0, 0.0025), { fov: 40 });
// shot 5: medium close-up, hand on chest, narrator at (-2, 0, 2)
const chestA = (f: number, f0: number) => dolly([-5, 1.6, -1.5], [-2, 1.2, 2], pushK(f, f0, 0.002), { fov: 42 });
const chestB = (f: number, f0: number) => dolly([-4.6, 1.55, -1.2], [-2, 1.2, 2], pushK(f, f0, 0.0025), { fov: 40 });
// shot 6: narrator walks the cracked road, potholes ahead at x 4, 7, 10
const roadWalkA = (f: number, f0: number) => { const x = narWalk6X(f); return dolly([x - 3, 1.6, -2.5], [x + 0.5, 1, 2], pushK(f, f0, 0.002), { fov: 44 }); };
const roadWalkB = (f: number, f0: number) => { const x = narWalk6X(f); return dolly([x - 2.5, 1.5, -2], [x + 0.5, 1, 2], pushK(f, f0, 0.002), { fov: 42 }); };
// shot 7: same cracked road, second angle, narrator x 1.5 -> 3
// (Batch 2 fix: the camera used to look 1 m ahead of the narrator, which pushed him to the
// right edge and cut him off; it now looks AT him and sits 0.5 m further back.)
const roadWalk7A = (f: number, f0: number) => { const x = narWalk7X(f); return dolly([x - 3.5, 1.2, -3], [x + 0.2, 0.9, 2], pushK(f, f0, 0.002), { fov: 46 }); };
const roadWalk7B = (f: number, f0: number) => { const x = narWalk7X(f); return dolly([x - 3, 1.1, -2.5], [x + 0.3, 0.9, 2], pushK(f, f0, 0.002), { fov: 44 }); };
// shot 8: narrator (3, 0, 2) beside the SEDANG DIPERBAIKI sign at (5.2, 0, 1.0)
// (Batch 2 fix: the sign moved 0.8 m closer to the narrator and the camera moved west with a
// fixed x and a gentle push-in, so both stay in frame for the whole shot; was broken.)
// (Batch 2 fix pass 2: the narrator moved from x 4 to x 3 because at x 4 he stood in the
// pothole at (4, 2.5); the camera look and the DOF focus moved with him to the new midpoint
// [4.1, 1, 1.5]. The sign now faces west, so the camera reads it face-on, not edge-on.
// FOV widened 50/49 to 54/53: at fov 50 the narrator's body reached sx 0.997 by the end of
// the push-in, essentially touching the right edge; at fov 54 he ends at sx 0.955 and the
// sign's south edge stays in frame at sx 0.052.)
const signA = (f: number, f0: number) => dolly([-2, 1.6, -2.5], [4.1, 1, 1.5], pushK(f, f0, 0.001), { fov: 54 });
const signB = (f: number, f0: number) => dolly([-2, 1.55, -2.2], [4.1, 1, 1.5], pushK(f, f0, 0.001), { fov: 53 });
// shots 9, 19, 26: service counter queue (counter z 13, queue z 11.5, x 20..27)
// (Batch 2 fix: diagonal from the south-west, further back, gentle push-in, aimed at x 23.5 so
// all four queue citizens, the counter, the clerk, the board and the office sign fit; the
// straight-on test overflowed both ends and the old diagonal cut ANTRE and the board off.)
const queueA = (f: number, f0: number) => dolly([14, 1.8, 0], [23.5, 1.3, 12], pushK(f, f0, 0.001), { fov: 54 });
const queueB = (f: number, f0: number) => dolly([15, 1.7, 1.5], [23.5, 1.3, 12], pushK(f, f0, 0.001), { fov: 52 });
// shot 26: service counter queue, wider than shots 9/19 (Fix 11: queueA/B at fov 54/52 cut
// the queue at both ends (q14 and q13 out of frame) and hid the clerk behind the x 20.5
// column. The new camera stands further back and west at fov 58 with a zoom-only B key
// (same position, fov 57: the dolly push-in walked the sight lines east and hid q5 behind
// the x 26 column), so all 7 heads fit, the clerk clears col20.5, and the sabar
// sign and board read whole. (Fix 14: the banner no longer hangs at the office front;
// it moved to the town square.) One marginal graze remains: q13's head-centre ray clips the
// x 30 column's corner by ~0.1 m; ~85% of his head is visible. queueA/B untouched.)
// (Fix 12: look y raised 1.4 -> 1.55 to shrink the empty road band at the bottom;
// the checker score is unchanged, still only the known col30 graze on queue x32.5.)
const queue26A = (f: number, f0: number) => dolly([10, 1.9, -4], [24, 1.55, 12], pushK(f, f0, 0.0002), { fov: 58 });
const queue26B = (f: number, f0: number) => dolly([10, 1.9, -4], [24, 1.55, 12], pushK(f, f0, 0.0002), { fov: 57 });
// shot 10: narrator (20, 0, 2) looks up at the office building (low angle, gentle tilt)
// (Batch 2 fix: the old tilt-up looked at [22, 4..5, 12] and pushed the narrator below the
// frame; the new camera looks at [23.5, 2.3..2.4, 10] with a fixed x and a gentle push-in,
// so the narrator stays in frame (29-36% height, growing) with the office
// sign whole. (Fix 14: the banner no longer hangs at the office front.) The flag pole stays at x 37: it is 17.75 m east of the narrator, so no framing
// that keeps him prominent can include it; it still sways in shots 17, 23, 24, 28.)
const officeUpA = (f: number, f0: number) => dolly([16, 1.1, -4.5], [23.5, 2.3, 10], pushK(f, f0, 0.001), { fov: 52 });
const officeUpB = (f: number, f0: number) => dolly([16, 1.2, -4], [23.5, 2.4, 10], pushK(f, f0, 0.001), { fov: 51 });
// shots 11, 14, 25, 29, 34: narrator face / upper-body close-ups at (nx, 0, 2)
const faceAt = (nx: number) => ({
  A: (f: number, f0: number) => dolly([nx - 3, 1.6, -1.5], [nx, 1.2, 2], pushK(f, f0, 0.002), { fov: 42 }),
  B: (f: number, f0: number) => dolly([nx - 2.6, 1.55, -1.2], [nx, 1.2, 2], pushK(f, f0, 0.0025), { fov: 40 }),
});
const face11 = faceAt(20); const face14 = faceAt(-10);
const face29 = faceAt(16); const face34 = faceAt(-10);
// shot 25: narrator asks the question at (7, 0, 2)
// (Fix 11: the old faceAt(10) camera stood south-west looking north-east, which put the
// narrator's feet on the pothole at (10, 1.5), parked the shade tree at (10.5, 8.2)
// directly on his head, and cut the announcement board at the left edge. The new camera
// stands south-east looking north-west, so the trees and the office front are behind the
// lens, the narrator stands on clear road (1.6 m from the nearest pothole rim), and the
// shophouse front fills the background. proj_fix11: bad=0 for nx 6.5-8, SE mode.)
// (Fix 12: look y raised 1.2 -> 1.35 to shrink the empty road band at the bottom;
// the checker confirms the narrator's feet stay in frame, sy 0.93-0.95.)
const face25A = (f: number, f0: number) => dolly([10.5, 1.6, -1.5], [7, 1.35, 2], pushK(f, f0, 0.002), { fov: 42 });
const face25B = (f: number, f0: number) => dolly([10.1, 1.55, -1.2], [7, 1.35, 2], pushK(f, f0, 0.0025), { fov: 40 });
// shot 12: narrator walking + thinking at x 22
const thinkA = (f: number, f0: number) => dolly([18, 1.7, -3], [22, 1.1, 2], pushK(f, f0, 0.002), { fov: 46 });
const thinkB = (f: number, f0: number) => dolly([18.8, 1.6, -2.4], [22, 1.1, 2], pushK(f, f0, 0.002), { fov: 44 });
// shots 13, 35: 4K television on the shophouse wall (x -14, z 8.9), narrator at (-12, 0, 2)
// (Batch 3 fix: the old camera sat at x -18 looking at x -13, which put the narrator
// off-frame left for the whole shot, cut the billboard's west end ("4K") off, and parked
// the lens 0.3 m from a laundry cloth that filled the right 60% of the frame at f1030.
// New camera stands south at x -11, centred on the television, gentle push (rate 0.001)
// so the narrator's feet stay in frame to the end; the shade tree moved x -16 to -20 and
// the laundry line moved x -20..-10 to -58..-48, so neither occludes the television.
// TV change 2026-12-02: the billboard became a television showing only "4K"; the dusk
// cameras (shot 35) now mirror the day cameras exactly, same framing, same push.)
const tvA = (f: number, f0: number) => dolly([-11, 1.8, -6], [-14, 3.0, 9], pushK(f, f0, 0.001), { fov: 54 });
const tvB = (f: number, f0: number) => dolly([-11, 1.8, -5.5], [-14, 3.0, 9], pushK(f, f0, 0.001), { fov: 53 });
const tvDuskA = (f: number, f0: number) => dolly([-11, 1.8, -6], [-14, 3.0, 9], pushK(f, f0, 0.001), { fov: 54 });
const tvDuskB = (f: number, f0: number) => dolly([-11, 1.8, -5.5], [-14, 3.0, 9], pushK(f, f0, 0.001), { fov: 53 });
// shot 15: narrator counts fingers at (-6, 0, 2), worker sweeps behind at (2, 0, 3)
// (Batch 3 fix: the old camera looked 2 m east of the narrator, so he sat half out of the
// right edge and the counting hand was invisible; the new camera looks AT him from a
// slightly higher position, which also keeps the zebra crossing out of the lower frame.)
const countA = (f: number, f0: number) => dolly([-9.5, 2.0, -3.5], [-6, 1.35, 2], pushK(f, f0, 0.002), { fov: 46 });
const countB = (f: number, f0: number) => dolly([-9.0, 1.95, -3.0], [-6, 1.35, 2], pushK(f, f0, 0.002), { fov: 44 });
// shot 16: narrator pauses at (-4, 0, 2), looks at camera
const pauseA = (f: number, f0: number) => dolly([-7.5, 1.7, -3], [-4, 1.1, 2], pushK(f, f0, 0.002), { fov: 46 });
const pauseB = (f: number, f0: number) => dolly([-7, 1.6, -2.4], [-4, 1.1, 2], pushK(f, f0, 0.002), { fov: 44 });
// shot 17: wide crane up, road + office + market all visible, narrator at (0, 0, 2)
// (Batch 3 fix: the old crane looked 8-10 m east of the narrator, so he was a sliver at
// the right edge for the whole shot; the new crane rises the same way but the look stays
// near him with only a gentle east pan, so he stays centred while the town stays behind.
// The office sign at x 26 is out of frame now; the office west edge and the house still
// read as the town, and the sign was fragmented in the old framing anyway.)
const craneA = (f: number, f0: number) => dolly([-8, 1.8, -8], [0, 1.3, 2], pushK(f, f0, 0.0018), { fov: 54 });
const craneB = (f: number, f0: number) => dolly([-7, 3.5, -9], [2, 1.4, 4], pushK(f, f0, 0.0015), { fov: 54 });
// shot 18: low tracking glide past the potholes, narrator steps around them at (2, 0, 2)
// (Batch 3 fix: the old camera looked 1.5-2 m ahead of the narrator from a fixed spot, so
// the glide outran him and he was a sliver at the right edge, and the SEDANG DIPERBAIKI
// sign was cut off at the left edge. The new camera tracks narWalk18X (x 2 to 4.5) from
// further back and looks 2 m ahead, so he stays in frame, the potholes pass in front of
// him, and the sign is whole for the whole shot.)
const potholeA = (f: number, f0: number) => { const x = narWalk18X(f); return dolly([x - 6, 1.4, -6], [x + 2, 0.9, 2.5], pushK(f, f0, 0.002), { fov: 50 }); };
const potholeB = (f: number, f0: number) => { const x = narWalk18X(f); return dolly([x - 5.5, 1.35, -5.5], [x + 2, 0.9, 2.5], pushK(f, f0, 0.002), { fov: 48 }); };
// shot 19: service counter queue, closer than shot 9 (Batch 4 fix: queueClose sat
// 5 m from the x 22 column, so the column filled the centre 35% of the frame top to
// bottom and split the queue; the new camera stands back on the south sidewalk at
// x 12, like shot 9's diagonal, so the column is a thin stripe in the gap between
// q3 and q4, the whole queue + clerk + sabar sign + board fit, and the push-in is
// gentle (rate 0.001) so nothing drifts out by the end of the shot.)
const queue19A = (f: number, f0: number) => dolly([12, 1.9, -3], [23.5, 1.4, 12], pushK(f, f0, 0.001), { fov: 56 });
const queue19B = (f: number, f0: number) => dolly([12.8, 1.85, -2], [23.5, 1.4, 12], pushK(f, f0, 0.001), { fov: 55 });
// shot 20: market stall, mother counts money at (46, 0, 12), narrator watches at (42, 0, 10)
// (Batch 4 fix: the old camera looked at (45, 1.2, 12) from (40, 1.8, 4), which put the
// narrator at sx 0.97, a sliver at the right edge, and the push-in walked him out in the
// first seconds; the new camera stands further back and west and looks between the two,
// so both stay in frame, and the look is higher so the awning top stays clear of the label.)
const marketFixA = (f: number, f0: number) => dolly([38, 2.0, 2], [44.5, 1.4, 11.5], pushK(f, f0, 0.001), { fov: 54 });
const marketFixB = (f: number, f0: number) => dolly([38.3, 1.95, 2.3], [44.5, 1.4, 11.5], pushK(f, f0, 0.001), { fov: 53 });
// shot 21: residential street, narrator carries heavy bags at (narWalk21X, 0, 2)
// (Batch 4 fix: the old camera was static while he marched in place, so the dolly
// push-in pushed him out the left edge; the new camera tracks narWalk21X from behind,
// like the shot-18 pothole fix, so he stays in frame while walking the crossing.)
const bagsFixA = (f: number, f0: number) => { const x = narWalk21X(f); return dolly([x - 5.5, 2.0, -6.5], [x + 0.8, 1.1, 2], pushK(f, f0, 0.001), { fov: 48 }); };
const bagsFixB = (f: number, f0: number) => { const x = narWalk21X(f); return dolly([x - 5.2, 1.95, -6], [x + 0.8, 1.1, 2], pushK(f, f0, 0.001), { fov: 47 }); };
// shot 22: house yard, worker fixes the roof at (-48, 4.07, 12), mother mends at (-45, 0, 12)
// (Batch 4 fix: the old push-in (fov 48 -> 46, look y 1.2) pushed the worker's head out
// of the top of the frame by f1877 and he was gone by f1925, and the roof eave crossed
// the top label; the new camera stands further back, looks UP at the roof (look y 2.6-2.8),
// and pushes in gently (rate 0.0008), so the worker stays in frame and the eave sits
// well below the label. The look rises with the push-in (2.6 -> 2.8) because the worker's
// head would otherwise drift up into the top-label band by the end frame (checker:
// headSy 0.10 -> 0.04 at look y 2.4; at look y 2.6-2.8 it stays at 0.12-0.14). The worker
// also stands ON the roof now (y 4.07, the slope height at z 12; he was at y 3.4, under
// the slope and hidden by the front wall).)
const yardFixA = (f: number, f0: number) => dolly([-53, 2.0, 3], [-46.5, 2.6, 12], pushK(f, f0, 0.0008), { fov: 50 });
const yardFixB = (f: number, f0: number) => dolly([-52.5, 1.95, 3.5], [-46.5, 2.8, 12], pushK(f, f0, 0.0008), { fov: 49.5 });
// shots 23, 24: the town square (alun-alun) with the PROGRAM BERHASIL banner
// (Fix 14, wowo: "tempat kantor pelayanan dan program berhasil jangan satu tempat buat
// beda tempat" - the office front and the celebration are TWO different places now. The
// banner used to hang across the office front (z 9.2) and covered the office sign from
// the eastern cameras (fix 13: the binding occluder, not the columns); it now hangs on
// the square's terracotta backdrop wall (z -12.5, facing north). The cameras stand on the
// road north of the square looking south, so the narrator (plaza z -6/-4), the citizens
// and the banner all stay in frame with the same medium + push-in grammar as the old
// office-front cameras. The square is x 19..31, z -13..-4, opposite the office across
// the street; the narrator faces the camera (north) with the banner up behind him, and
// the ironic look reads through headTilt + lookUp exactly as it did at the office.)
// (Fix 14, checker round 3: the first plaza cameras stood too close and too far west, so
// the narrator fell out the left edge and the citizens out the right. The final cameras
// stand further back on the road (z 1 / z 0) and look south-east at the square: plazaA
// base (20, 1.9, 1), look (24.5, 2.0, -9.5), fov 56, B base (20.4, 1.9, 0.15) is the
// dolly position at the end frame, fov 55; plazaCloseA base (17, 2.0, 0), look
// (24, 1.9, -9), fov 60, B base (17.5, 1.95, -0.6), fov 59. proj_fix14: banner 100% in
// frame at start/mid/end in both shots, narrator 25% (shot 23) / 34-38% (shot 24) height,
// all citizens in frame.)
const plazaA = (f: number, f0: number) => dolly([20, 1.9, 1], [24.5, 2.0, -9.5], pushK(f, f0, 0.001), { fov: 56 });
const plazaB = (f: number, f0: number) => dolly([20.4, 1.9, 0.15], [24.5, 2.0, -9.5], pushK(f, f0, 0.001), { fov: 55 });
const plazaCloseA = (f: number, f0: number) => dolly([17, 2.0, 0], [24, 1.9, -9], pushK(f, f0, 0.0008), { fov: 60 });
const plazaCloseB = (f: number, f0: number) => dolly([17.5, 1.95, -0.6], [24, 1.9, -9], pushK(f, f0, 0.0008), { fov: 59 });
// shot 27: narrator nods at (8.5, 0, 2), town behind
// (Fix 11: the old nodA/B camera shot through the SEDANG DIPERBAIKI sign, so the narrator
// was hidden behind it for the whole shot, and the shade tree at (10.5, 8.2) sat on his
// head. The new staging moves him east of the sign (x 8.5, 3.3 m clear of it) and the new
// camera stands further west at x 4, so the sign is out of the camera-to-narrator line
// (it falls out of frame to the right; the nod beat does not need it) and the narrator is
// fully visible; the tree canopy now sits behind his head's upper edge rather than on it
// (proj_fix11: sign occlusion 0, tree overlap 0.065-0.099, down from 0.16-0.20).)
// (Fix 12: camera moved east/south and widened so the office sign (moved to centre x 25)
// and the announcement board read whole without the x16 canopy on the narrator's head:
// pos (5.3, -2.8) / (5.5, -2.5), look (9.5, 1.25, 2), fov 50/49. Look y raised 1.1 -> 1.25
// to shrink the empty road band at the bottom. The board is hidden in shot 27 only (see
// world.ts): it cannot sit whole between the col18/col20.5 shadows from this camera, and
// moving it would break the five approved office shots where it reads whole.)
const nodFixA = (f: number, f0: number) => dolly([5.3, 1.7, -2.8], [9.5, 1.25, 2], pushK(f, f0, 0.002), { fov: 50 });
const nodFixB = (f: number, f0: number) => dolly([5.5, 1.65, -2.5], [9.5, 1.25, 2], pushK(f, f0, 0.002), { fov: 49 });
// shot 28: narrator gestures toward the office at (18, 0, 2)
// (Fix 11: the old officeGestA/B camera looked 2 m east of the narrator at the office
// (look [20, 1.5, 8]) and its dolly push-in shifted the frame right, so the narrator
// walked out the left edge (half out by f2457, ~95% out by f2505). The new camera looks
// AT the narrator (look [18, 1.4, 3]) from further back and west, so he stays centred
// for the whole shot while the office front, board and sabar sign stay whole
// behind him. (Fix 14: the banner no longer hangs at the office front; it moved to the
// town square.) proj_fix11: bad=0 at f2410/f2457/f2505.)
// (Fix 12: look y raised 1.4 -> 1.55 to shrink the empty road band at the bottom;
// the camera stays at z -4 so the office sign keeps its whole read.)
const officeGestFixA = (f: number, f0: number) => dolly([12, 1.8, -4], [18, 1.55, 3], pushK(f, f0, 0.001), { fov: 52 });
const officeGestFixB = (f: number, f0: number) => dolly([12.5, 1.75, -3.5], [18, 1.55, 3], pushK(f, f0, 0.001), { fov: 51 });
// shot 30: residential street, narrator + mother + antre at (-2.5, 0, 2)
// (Fix 11: the old togetherA/B camera sat at (-8.5, 1.8, -3.5) looking at (-4, 1.1, 2),
// which put IBU_PASAR (x -6.5) out of frame for the whole shot and ANTRE half out at the
// mid and end frames, with the zebra crossing under the group's feet filling the lower
// ~45%. The new group tightens around the narrator at (-2.5, 0, 2) (IBU at (-3.3, 0, 2.6),
// ANTRE at (-1.7, 0, 1.4), all east of the zebra's east edge x -3.5) and the new camera
// stands further back and wider (fov 50) with a zoom-only B key, so all three stay in
// frame; a laundry line now hangs at x -2..4, z 8.5 behind them and a child runs past on
// the sidewalk. proj_fix11: bad=1, only the child at the very first frame.)
const togetherFixA = (f: number, f0: number) => dolly([-7, 1.9, -3.5], [-2.5, 1.2, 2.5], pushK(f, f0, 0.001), { fov: 50 });
const togetherFixB = (f: number, f0: number) => dolly([-7, 1.9, -3.5], [-2.5, 1.2, 2.5], pushK(f, f0, 0.001), { fov: 48 });
// shot 31: JANJI poster on the wall at (-30, z 8.9), narrator at (-26, 0, 2); pan poster -> street
const janjiA = (f: number, f0: number) => dolly([-33, 1.8, -3], [-29, 2.5, 9], pushK(f, f0, 0.002), { fov: 46 });
const janjiB = (f: number, f0: number) => dolly([-29, 1.7, -2.5], [-26, 1.2, 3], pushK(f, f0, 0.002), { fov: 46 });
// shots 32-33: narrator walks, worker sweeps behind at (4, 0, 3)
const walk32A = (f: number, f0: number) => { const x = narWalk32X(f); return dolly([x - 4, 1.7, -3], [x + 1, 1.1, 2.5], pushK(f, f0, 0.002), { fov: 46 }); };
const walk32B = (f: number, f0: number) => { const x = narWalk32X(f); return dolly([x - 3.4, 1.6, -2.4], [x + 1, 1.1, 2.5], pushK(f, f0, 0.002), { fov: 44 }); };
const walk33A = (f: number, f0: number) => { const x = narWalk33X(f); return dolly([x - 4, 1.7, -3], [x + 1, 1.1, 2.5], pushK(f, f0, 0.002), { fov: 46 }); };
const walk33B = (f: number, f0: number) => { const x = narWalk33X(f); return dolly([x - 3.4, 1.6, -2.4], [x + 1, 1.1, 2.5], pushK(f, f0, 0.002), { fov: 44 }); };

const CAMS: Record<number, Key[]> = {
  // Rule (Konda): a glide key starts 20 f BEFORE the mid-shot still frame (dur 20), so the
  // still shows the intended second framing. Batch 1 still frames: S1 f35, S2 f115, S3 f205,
  // S4 f300, S5 f400, S6 f487.
  1: [{ f: 0, s: (f) => streetWideA(f, 0) }, { f: 15, dur: 20, s: (f) => streetWideB(f, 15) }],
  2: [{ f: 70, s: (f) => lookAroundA(f, 70) }, { f: 95, dur: 20, s: (f) => lookAroundB(f, 95) }],
  3: [{ f: 157, s: (f) => gestureA(f, 157) }, { f: 185, dur: 20, s: (f) => gestureB(f, 185) }],
  4: [{ f: 255, s: (f) => gestureCloseA(f, 255) }, { f: 280, dur: 20, s: (f) => gestureCloseB(f, 280) }],
  5: [{ f: 348, s: (f) => chestA(f, 348) }, { f: 380, dur: 20, s: (f) => chestB(f, 380) }],
  6: [{ f: 454, s: (f) => roadWalkA(f, 454) }, { f: 467, dur: 20, s: (f) => roadWalkB(f, 467) }],
  7: [{ f: 520, s: (f) => roadWalk7A(f, 520) }, { f: 545, dur: 20, s: (f) => roadWalk7B(f, 545) }],
  8: [{ f: 610, s: (f) => signA(f, 610) }, { f: 633, dur: 20, s: (f) => signB(f, 633) }],
  9: [{ f: 686, s: (f) => queueA(f, 686) }, { f: 711, dur: 20, s: (f) => queueB(f, 711) }],
  10: [{ f: 769, s: (f) => officeUpA(f, 769) }, { f: 794, dur: 20, s: (f) => officeUpB(f, 794) }],
  11: [{ f: 854, s: (f) => face11.A(f, 854) }, { f: 872, dur: 20, s: (f) => face11.B(f, 872) }],
  12: [{ f: 917, s: (f) => thinkA(f, 917) }, { f: 945, dur: 20, s: (f) => thinkB(f, 945) }],
  13: [{ f: 1023, s: (f) => tvA(f, 1023) }, { f: 1050, dur: 20, s: (f) => tvB(f, 1050) }],
  14: [{ f: 1141, s: (f) => face14.A(f, 1141) }, { f: 1155, dur: 20, s: (f) => face14.B(f, 1155) }],
  15: [{ f: 1203, s: (f) => countA(f, 1203) }, { f: 1230, dur: 20, s: (f) => countB(f, 1230) }],
  16: [{ f: 1308, s: (f) => pauseA(f, 1308) }, { f: 1335, dur: 20, s: (f) => pauseB(f, 1335) }],
  17: [{ f: 1399, s: (f) => craneA(f, 1399) }, { f: 1418, dur: 20, s: (f) => craneB(f, 1418) }],
  18: [{ f: 1471, s: (f) => potholeA(f, 1471) }, { f: 1495, dur: 20, s: (f) => potholeB(f, 1495) }],
  19: [{ f: 1569, s: (f) => queue19A(f, 1569) }, { f: 1585, dur: 20, s: (f) => queue19B(f, 1585) }],
  20: [{ f: 1648, s: (f) => marketFixA(f, 1648) }, { f: 1675, dur: 20, s: (f) => marketFixB(f, 1675) }],
  21: [{ f: 1733, s: (f) => bagsFixA(f, 1733) }, { f: 1750, dur: 20, s: (f) => bagsFixB(f, 1750) }],
  22: [{ f: 1819, s: (f) => yardFixA(f, 1819) }, { f: 1850, dur: 20, s: (f) => yardFixB(f, 1850) }],
  23: [{ f: 1936, s: (f) => plazaA(f, 1936) }, { f: 1965, dur: 20, s: (f) => plazaB(f, 1965) }],
  24: [{ f: 2020, s: (f) => plazaCloseA(f, 2020) }, { f: 2045, dur: 20, s: (f) => plazaCloseB(f, 2045) }],
  25: [{ f: 2104, s: (f) => face25A(f, 2104) }, { f: 2125, dur: 20, s: (f) => face25B(f, 2125) }],
  26: [{ f: 2180, s: (f) => queue26A(f, 2180) }, { f: 2210, dur: 20, s: (f) => queue26B(f, 2210) }],
  27: [{ f: 2288, s: (f) => nodFixA(f, 2288) }, { f: 2310, dur: 20, s: (f) => nodFixB(f, 2310) }],
  28: [{ f: 2403, s: (f) => officeGestFixA(f, 2403) }, { f: 2430, dur: 20, s: (f) => officeGestFixB(f, 2430) }],
  29: [{ f: 2511, s: (f) => face29.A(f, 2511) }, { f: 2540, dur: 20, s: (f) => face29.B(f, 2540) }],
  30: [{ f: 2633, s: (f) => togetherFixA(f, 2633) }, { f: 2660, dur: 20, s: (f) => togetherFixB(f, 2660) }],
  31: [{ f: 2736, s: (f) => janjiA(f, 2736) }, { f: 2765, dur: 20, s: (f) => janjiB(f, 2765) }],
  32: [{ f: 2848, s: (f) => walk32A(f, 2848) }, { f: 2865, dur: 20, s: (f) => walk32B(f, 2865) }],
  33: [{ f: 2914, s: (f) => walk33A(f, 2914) }, { f: 2935, dur: 20, s: (f) => walk33B(f, 2935) }],
  34: [{ f: 2981, s: (f) => face34.A(f, 2981) }, { f: 3010, dur: 20, s: (f) => face34.B(f, 3010) }],
  35: [{ f: 3093, s: (f) => tvDuskA(f, 3093) }, { f: 3130, dur: 20, s: (f) => tvDuskB(f, 3130) }],
  36: [{ f: 3230, s: (f) => tvDuskB(f, 3230) }], // black card covers the frame; camera is irrelevant
};
export const camAt = (id: number, f: number): Cam => run(CAMS[id], f);
/** frame at which the current key's move has finished (for picking TV views per key, not per frame) */
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

// ---------------- lens: depth of field ----------------
/** cInf = blur-disc radius in px at 1080x1920 for things at infinity; 0 = all sharp.
 *  DOF on close-ups only (shots 5, 8, 11, 14, 29, 34, 35); wides stay sharp. */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 0 },
  { f: 348, cInf: 10, focus: () => [-2, 1.3, 2] }, // hand on chest, medium close-up
  { f: 454, cInf: 0 },
  { f: 610, cInf: 8, focus: () => [4.1, 1, 1.5] }, // sign + narrator (Batch 2 pass 2: focus moved to the new midpoint; narrator at x 3, sign at x 5.2)
  { f: 686, cInf: 0 },
  { f: 854, cInf: 12, focus: () => [20, 1.3, 2] }, // ironic smile close-up
  { f: 917, cInf: 0 },
  { f: 1141, cInf: 10, focus: () => [-10, 1.3, 2] }, // question beat
  { f: 1203, cInf: 0 },
  { f: 2511, cInf: 10, focus: () => [16, 1.3, 2] }, // firm face
  { f: 2633, cInf: 0 },
  { f: 2981, cInf: 12, focus: () => [-10, 1.3, 2] }, // "Hasilnya mana?" face
  { f: 3093, cInf: 8, focus: () => [-12, 1.3, 2] }, // closing irony at the television
  { f: 3230, cInf: 0 },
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
