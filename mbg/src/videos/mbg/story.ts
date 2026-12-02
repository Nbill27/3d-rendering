// MBG - "Makan Bergizi Gratis" (148.1 s, 4444 f @ 30 fps, 1080x1920).
// Shot plan for the Remotion + three.js rebuild (school world, 2D characters, all from code).
// Same engine as the Konda and 4K videos (world.ts / cast.ts reused, retimed to the MBG timeline).
//
// VO (audio/cues.md - measured with faster-whisper, word timestamps, 30 sentences):
// VO01 0.00-5.68, VO02 6.36-13.34, VO03 14.20-15.58, VO04 16.40-26.00, VO05 26.88-37.40,
// VO06 37.98-39.80, VO07 40.36-42.50, VO08 43.08-44.46, VO09 45.14-52.42, VO10 52.90-54.00,
// VO11 54.96-57.24, VO12 57.94-70.18, VO13 70.70-74.92, VO14 75.84-79.80, VO15 80.36-84.18,
// VO16 84.80-86.60, VO17 87.12-88.68, VO18 89.36-91.14, VO19 91.96-96.84, VO20 97.30-101.14,
// VO21 101.58-105.04, VO22 105.46-113.12, VO23 113.80-121.58, VO24 122.28-123.90,
// VO25 123.90-126.20, VO26 126.20-131.42, VO27 132.14-135.10, VO28 135.54-141.62,
// VO29 142.18-145.36, VO30 146.02-147.78. Last word ends f4433 (147.78 s).
// The video ends at f4444 (shot 40), after the last word + 11 f silence.
// No closing card (wowo 2026-12-02: delete the card, end at shot 40).
//
// NOTE on numbering: the SHOTS below follow the STORYBOARD.md FRAME TABLE exactly (shot id,
// frames, VO label). The narrative beat list in the same file numbers the same beats the same
// way; the frame table wins if they ever disagree.
//
// Camera grammar (cartoon_3d_short): every move is a symmetric smootherstep glide of 18-40 f; a reframe bigger than
// about half a frame width or 40 % zoom is a hard cut on its key frame. Holds push in (dolly toward the look
// point or a fov zoom): 0.15-0.35 %/f. Rolls of 4-5 deg max, only on emphasis. No hand-held float.
export const FPS = 30;
export const TOTAL = 4444;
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
  { id: "VO01", a: 0.0, text: "Programnya makan bergizi gratis. Tapi kok ada anak-anak yang justru harus dirawat setelah makan?" },
  { id: "VO02", a: 6.36, text: "Bayangkan, program yang katanya ingin bikin anak-anak Indonesia lebih sehat, justru punya persoalan mendasar soal keamanan makanan." },
  { id: "VO03", a: 14.2, text: "Agak ironis, ya?" },
  { id: "VO04", a: 16.4, text: "Anak-anak berangkat sekolah untuk belajar dan mendapatkan makanan bergizi. Tapi di sejumlah daerah, muncul kasus dugaan keracunan setelah mereka mengonsumsi makanan dari program ini." },
  { id: "VO05", a: 26.88, text: "Bahkan, data Kementerian Kesehatan yang dilaporkan media internasional mencatat lebih dari 50 ribu orang terdampak dalam 560 kejadian terkait MBG hingga September 2026." },
  { id: "VO06", a: 37.98, text: "Ini bukan angka yang bisa dianggap sepele." },
  { id: "VO07", a: 40.36, text: "Dan masalahnya bukan cuma soal makanan." },
  { id: "VO08", a: 43.08, text: "Sekarang kita bicara anggaran." },
  { id: "VO09", a: 45.14, text: "Dalam prioritas APBN 2026, alokasi program MBG tercantum mencapai 335 triliun rupiah." },
  { id: "VO10", a: 52.9, text: "Angka yang luar biasa besar." },
  { id: "VO11", a: 54.96, text: "Sementara itu, kita masih punya banyak pekerjaan rumah." },
  { id: "VO12", a: 57.94, text: "Masih ada sekolah dengan bangunan yang memprihatinkan. Masih ada anak-anak yang kesulitan mengakses pendidikan berkualitas. Pemerataan fasilitas pendidikan belum selesai. Fasilitas kesehatan di sejumlah daerah juga masih membutuhkan perhatian." },
  { id: "VO13", a: 70.7, text: "Belum lagi kebutuhan mitigasi bencana dan pemulihan wilayah yang terdampak bencana alam." },
  { id: "VO14", a: 75.84, text: "Tentu saja, memberi makanan bergizi kepada anak bukan sesuatu yang salah." },
  { id: "VO15", a: 80.36, text: "Tapi pertanyaannya, apakah pelaksanaannya sudah benar-benar siap?" },
  { id: "VO16", a: 84.8, text: "Apakah dapurnya memenuhi standar?" },
  { id: "VO17", a: 87.12, text: "Apakah bahan makanannya aman?" },
  { id: "VO18", a: 89.36, text: "Apakah distribusinya diawasi dengan baik?" },
  { id: "VO19", a: 91.96, text: "Dan yang paling penting, apakah anggaran sebesar itu sudah digunakan dengan cara yang paling efektif?" },
  { id: "VO20", a: 97.3, text: "Karena pemerintah menyebut program ini sebagai investasi untuk generasi masa depan." },
  { id: "VO21", a: 101.58, text: "Tapi investasi masa depan bukan cuma soal mengisi perut anak-anak." },
  { id: "VO22", a: 105.46, text: "Mereka juga membutuhkan sekolah yang layak, guru yang sejahtera, fasilitas kesehatan, lingkungan yang aman, dan kesempatan pendidikan yang merata." },
  { id: "VO23", a: 113.8, text: "Jangan sampai kita terlalu sibuk menghitung berapa banyak porsi makanan yang berhasil dibagikan, sampai lupa menghitung berapa banyak masalah dasar yang belum diselesaikan." },
  { id: "VO24", a: 122.28, text: "Gratis memang." },
  { id: "VO25", a: 123.9, text: "Tapi anggarannya bukan gratis." },
  { id: "VO26", a: 126.2, text: "Uangnya berasal dari Pajak rakyat, dan pada akhirnya harus dipertanggungjawabkan kepada rakyat." },
  { id: "VO27", a: 132.14, text: "Jadi, kalau memang tujuannya membangun generasi emas..." },
  { id: "VO28", a: 135.54, text: "Pastikan mereka mendapatkan makanan yang aman, pendidikan yang layak, dan masa depan yang benar-benar terjamin." },
  { id: "VO29", a: 142.18, text: "Karena generasi emas tidak dibangun hanya dengan sepiring makanan." },
  { id: "VO30", a: 146.02, text: "Tetapi juga dengan kebijakan yang tepat." },
];

// ---------------- narrator walk lanes ----------------
// shot 1: x from -10 to -7.5 over f0-73, z = 2
export const narWalk1X = (f: number) => -10 + 2.5 * smooth(f / 73);
// shot 6: narrator walks north through the gate with the children, x = -3.5, z from -4 to 3 over f492-616
export const narWalk6Z = (f: number) => -4 + 7 * smooth((f - 492) / 124);
// shot 6: children walk north through the gate, z from -6 to 4 over f492-616
export const kidWalk6Z = (f: number) => -6 + 10 * smooth((f - 492) / 124);
// shot 16: narrator walks east toward the old block, x from 34 to 42 over f1649-1738, z = 2
export const narWalk16X = (f: number) => 34 + 8 * smooth((f - 1649) / 89);
// shot 18: children + mother walk east along the road toward the gate, x from -22 to -2 over f1822-2010, z = -5
export const roadWalkX = (f: number) => -22 + 20 * smooth((f - 1822) / 188);
// shot 25: staff carries food boxes east along the road toward the gate, x from -20 to -8 over f2681-2759, z = -5
export const staffWalk25X = (f: number) => -20 + 12 * smooth((f - 2681) / 78);
// shot 29: narrator walks west along the yard past the school, terrace and clinic, x from 8 to -22 over f3164-3272, z = 3
export const narWalk29X = (f: number) => 8 - 30 * smooth((f - 3164) / 108);
// shot 30: children + mother walk west along the road toward home, x from -26 to -36 over f3272-3414, z = -5
export const walk30X = (f: number) => -26 - 10 * smooth((f - 3272) / 142);
// shot 35: worker walks east along the road outside the gate, x from -12 to -2 over f3786-3854, z = -5
export const workerWalk35X = (f: number) => -12 + 10 * smooth((f - 3786) / 68);

// ---------------- shots ----------------
export type Phase = "morning" | "midday" | "golden";
export type ShotDef = {
  id: number; a: number; b: number; light: Phase; vo: string; beat: string;
  chars: string; moves: string[]; text?: string;
};
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 73, light: "morning", vo: "VO01a", beat: "School yard, lunch table, 'Programnya makan bergizi gratis.'",
    chars: "CHAR_NARATOR_WARGA (walks toward camera); CHAR_ANAK_SD + CHAR_ANAK_2 (eat at the table)", moves: ["camera slow glide in", "narrator walk cycle (R foot, L foot)", "children eat", "flag sways", "clouds drift"] },
  { id: 2, a: 73, b: 191, light: "morning", vo: "VO01b", beat: "Clinic queue, 'Tapi kok ada anak-anak yang justru harus dirawat setelah makan?'",
    chars: "CHAR_IBU + CHAR_ANAK_SD in the calm clinic queue; CHAR_NARATOR_WARGA looks on, concerned", moves: ["camera medium push-in", "narrator head turn", "mother pats the child's shoulder", "queue shuffle", "trees sway"] },
  { id: 3, a: 191, b: 324, light: "morning", vo: "VO02a", beat: "Classroom terrace, 'program yang katanya ingin bikin anak-anak Indonesia lebih sehat...'",
    chars: "CHAR_GURU at the door; CHAR_ANAK_SD + CHAR_ANAK_2 eat at the desks", moves: ["camera tracking glide", "children eat", "teacher gestures warmly", "a child raises a hand", "clouds drift outside"] },
  { id: 4, a: 324, b: 426, light: "morning", vo: "VO02b", beat: "Yard facing the kitchen, '...justru punya persoalan mendasar soal keamanan makanan.'",
    chars: "CHAR_NARATOR_WARGA (stops, looks at the kitchen); CHAR_PETUGAS_DAPUR carries trays (background)", moves: ["camera medium push-in", "narrator stop snap", "head turn to the kitchen", "staff carries trays in the background", "trees sway"] },
  { id: 5, a: 426, b: 492, light: "morning", vo: "VO03", beat: "'Agak ironis, ya?' narrator face close-up, quiet head shake",
    chars: "CHAR_NARATOR_WARGA (quiet head shake, small ironic look)", moves: ["camera push-in to face", "head-shake snap", "blink", "children pass behind", "flag sways"] },
  { id: 6, a: 492, b: 616, light: "morning", vo: "VO04a", beat: "School gate morning, 'Anak-anak berangkat sekolah untuk belajar dan mendapatkan makanan bergizi.'",
    chars: "CHAR_ANAK_SD + CHAR_ANAK_2 walk through the gate with backpacks; CHAR_IBU waves; CHAR_NARATOR_WARGA walks beside them", moves: ["camera tracking glide", "children walk (R foot, L foot)", "mother waves", "flag sways", "clouds drift"] },
  { id: 7, a: 616, b: 806, light: "morning", vo: "VO04b", beat: "Lunch table, 'muncul kasus dugaan keracunan setelah mereka mengonsumsi makanan dari program ini.'",
    chars: "CHAR_ANAK_SD looks down at the tray; CHAR_NARATOR_WARGA leans in, concerned; CHAR_GURU nearby", moves: ["camera medium push-in", "narrator lean-in snap", "teacher's hand on the table", "other children still", "trees sway"] },
  { id: 8, a: 806, b: 915, light: "midday", vo: "VO05a", beat: "Number board, 'lebih dari 50 ribu orang terdampak...'",
    chars: "CHAR_NARATOR_WARGA (gestures at the board)", moves: ["camera medium, board + narrator in frame", "narrator point at the board", "board in frame", "children pass behind", "clouds drift"] },
  { id: 9, a: 915, b: 1139, light: "midday", vo: "VO05b", beat: "Number board close, '...dalam 560 kejadian terkait MBG hingga September 2026.'",
    chars: "CHAR_NARATOR_WARGA (hand on the board)", moves: ["camera push-in on the board", "narrator hand snap", "board steady in frame", "flag sways", "clouds drift"] },
  { id: 10, a: 1139, b: 1211, light: "midday", vo: "VO06", beat: "'Ini bukan angka yang bisa dianggap sepele.' narrator faces camera, firm",
    chars: "CHAR_NARATOR_WARGA (firm, direct)", moves: ["camera push-in to face", "firm gesture snap", "blink", "children pass behind", "trees sway"] },
  { id: 11, a: 1211, b: 1292, light: "midday", vo: "VO07", beat: "'Dan masalahnya bukan cuma soal makanan.' narrator turns toward the old classroom block",
    chars: "CHAR_NARATOR_WARGA (turn and gesture)", moves: ["camera tracking glide", "head turn", "gesture toward the old building", "laundry sways", "clouds drift"] },
  { id: 12, a: 1292, b: 1354, light: "midday", vo: "VO08", beat: "'Sekarang kita bicara anggaran.' number board, open hands",
    chars: "CHAR_NARATOR_WARGA (open hands, topic changes)", moves: ["camera medium push-in", "open hands snap", "head turn to camera", "children pass", "trees sway"] },
  { id: 13, a: 1354, b: 1504, light: "midday", vo: "VO09a", beat: "Budget board '335 TRILIUN', 'Dalam prioritas APBN 2026, alokasi program MBG tercantum mencapai...'",
    chars: "CHAR_NARATOR_WARGA (gestures at the board)", moves: ["camera medium, board + narrator in frame", "narrator point at the board", "board flutters slightly", "passersby", "clouds drift"] },
  { id: 14, a: 1504, b: 1587, light: "midday", vo: "VO09b", beat: "Board close, '...335 triliun rupiah.'",
    chars: "CHAR_NARATOR_WARGA (looks at the number, then at camera)", moves: ["camera push-in", "look at board, turn to camera", "blink", "flag sways"] },
  { id: 15, a: 1587, b: 1649, light: "midday", vo: "VO10", beat: "'Angka yang luar biasa besar.' wide gesture",
    chars: "CHAR_NARATOR_WARGA (wide open hands)", moves: ["camera slow crane up", "wide gesture", "school + yard visible", "children in the yard", "clouds drift"] },
  { id: 16, a: 1649, b: 1738, light: "midday", vo: "VO11", beat: "'Sementara itu, kita masih punya banyak pekerjaan rumah.' walking toward the old block",
    chars: "CHAR_NARATOR_WARGA (walks, looks at the old building)", moves: ["camera tracking glide", "narrator walk", "old building comes into frame", "grass sways", "clouds drift"] },
  { id: 17, a: 1738, b: 1822, light: "midday", vo: "VO12a", beat: "Dilapidated classroom block, 'Masih ada sekolah dengan bangunan yang memprihatinkan.'",
    chars: "CHAR_NARATOR_WARGA (stands beside it)", moves: ["camera medium, building + narrator in frame", "narrator gesture at the crack", "a loose shutter sways", "grass sways", "clouds drift"] },
  { id: 18, a: 1822, b: 2010, light: "midday", vo: "VO12b", beat: "Road outside the gate, 'Masih ada anak-anak yang kesulitan mengakses pendidikan berkualitas. Pemerataan fasilitas pendidikan belum selesai.'",
    chars: "CHAR_ANAK_SD + CHAR_ANAK_2 walk the road with backpacks; CHAR_IBU walks with them", moves: ["camera tracking glide", "children walk", "mother walks", "trees sway", "clouds drift"] },
  { id: 19, a: 2010, b: 2121, light: "midday", vo: "VO12c", beat: "Clinic queue, 'Fasilitas kesehatan di sejumlah daerah juga masih membutuhkan perhatian.'",
    chars: "CHAR_IBU + CHAR_ANAK_SD wait on the bench; the queue in the same order as shot 2", moves: ["camera medium push-in on the queue", "queue shuffle", "a citizen checks the time", "trees sway", "clouds drift"] },
  { id: 20, a: 2121, b: 2275, light: "midday", vo: "VO13", beat: "Hills + sign, 'Belum lagi kebutuhan mitigasi bencana dan pemulihan wilayah yang terdampak bencana alam.'",
    chars: "CHAR_NARATOR_WARGA (looks toward the hills)", moves: ["camera slow crane up", "narrator head turn", "sign in frame", "trees sway", "clouds drift"] },
  { id: 21, a: 2275, b: 2411, light: "midday", vo: "VO14", beat: "Lunch table happy, 'Tentu saja, memberi makanan bergizi kepada anak bukan sesuatu yang salah.'",
    chars: "CHAR_NARATOR_WARGA (nods); CHAR_GURU serves; CHAR_ANAK_SD + CHAR_ANAK_2 eat", moves: ["camera medium push-in", "nod snap", "teacher serves", "children eat", "flag sways"] },
  { id: 22, a: 2411, b: 2544, light: "midday", vo: "VO15", beat: "Yard facing the kitchen, 'Tapi pertanyaannya, apakah pelaksanaannya sudah benar-benar siap?'",
    chars: "CHAR_NARATOR_WARGA (question beat, open hands)", moves: ["camera push-in", "head tilt", "open hands snap", "background still", "trees sway"] },
  { id: 23, a: 2544, b: 2614, light: "midday", vo: "VO16", beat: "Kitchen doorway, 'Apakah dapurnya memenuhi standar?'",
    chars: "CHAR_NARATOR_WARGA (looks at the kitchen); CHAR_PETUGAS_DAPUR carries trays inside (background)", moves: ["camera medium, kitchen + narrator in frame", "narrator point at the kitchen", "trays move inside", "steam rises from a pot", "clouds drift"] },
  { id: 24, a: 2614, b: 2681, light: "midday", vo: "VO17", beat: "Food crates, 'Apakah bahan makanannya aman?'",
    chars: "CHAR_NARATOR_WARGA (looks at the crates); staff stacks boxes (background)", moves: ["camera medium push-in", "narrator gesture at the crates", "boxes stack", "trees sway", "clouds drift"] },
  { id: 25, a: 2681, b: 2759, light: "midday", vo: "VO18", beat: "Road, food boxes carried, 'Apakah distribusinya diawasi dengan baik?'",
    chars: "CHAR_NARATOR_WARGA (watches the boxes pass); staff carries them (background)", moves: ["camera tracking glide", "boxes pass in foreground", "narrator head turn", "trees sway", "clouds drift"] },
  { id: 26, a: 2759, b: 2919, light: "midday", vo: "VO19", beat: "Number board, 'Dan yang paling penting, apakah anggaran sebesar itu sudah digunakan dengan cara yang paling efektif?'",
    chars: "CHAR_NARATOR_WARGA (firm, direct to camera)", moves: ["camera push-in to face", "firm gesture snap", "blink", "children pass behind", "trees sway"] },
  { id: 27, a: 2919, b: 3047, light: "midday", vo: "VO20", beat: "School + children, 'Karena pemerintah menyebut program ini sebagai investasi untuk generasi masa depan.'",
    chars: "CHAR_NARATOR_WARGA (gestures at the school and the children)", moves: ["camera medium, slow dolly", "gesture at the school", "children play in the yard", "flag sways", "clouds drift"] },
  { id: 28, a: 3047, b: 3164, light: "midday", vo: "VO21", beat: "Lunch table, 'Tapi investasi masa depan bukan cuma soal mengisi perut anak-anak.'",
    chars: "CHAR_NARATOR_WARGA (gestures at the tray, then past it)", moves: ["camera medium push-in", "gesture snap", "children eat", "teacher passes behind", "trees sway"] },
  { id: 29, a: 3164, b: 3272, light: "midday", vo: "VO22a", beat: "Glide across landmarks, 'Mereka juga membutuhkan sekolah yang layak, guru yang sejahtera, fasilitas kesehatan...'",
    chars: "CHAR_NARATOR_WARGA (walks the glide, pointing at each)", moves: ["camera long tracking glide", "narrator walk", "point snaps at each landmark", "children in the yard", "clouds drift"] },
  { id: 30, a: 3272, b: 3414, light: "midday", vo: "VO22b", beat: "Safe street, '...lingkungan yang aman, dan kesempatan pendidikan yang merata.'",
    chars: "CHAR_ANAK_SD + CHAR_ANAK_2 walk home with CHAR_IBU; CHAR_NARATOR_WARGA watches", moves: ["camera tracking glide", "children walk", "mother waves", "laundry sways", "clouds drift"] },
  { id: 31, a: 3414, b: 3559, light: "midday", vo: "VO23a", beat: "Counting trays, 'Jangan sampai kita terlalu sibuk menghitung berapa banyak porsi makanan yang berhasil dibagikan...'",
    chars: "CHAR_NARATOR_WARGA (counts trays on his fingers)", moves: ["camera medium push-in", "finger-count snaps", "trays stack", "children eat", "clouds drift"] },
  { id: 32, a: 3559, b: 3668, light: "midday", vo: "VO23b", beat: "Turn to the old building, '...sampai lupa menghitung berapa banyak masalah dasar yang belum diselesaikan.'",
    chars: "CHAR_NARATOR_WARGA (head turn, the counting stops)", moves: ["camera push-in", "head turn snap", "gesture at the old building", "trees sway", "clouds drift"] },
  { id: 33, a: 3668, b: 3717, light: "midday", vo: "VO24", beat: "Lunch table, 'Gratis memang.' calm nod",
    chars: "CHAR_NARATOR_WARGA (calm nod, accepting the point)", moves: ["camera medium push-in", "nod snap", "children eat", "teacher passes", "trees sway"] },
  { id: 34, a: 3717, b: 3786, light: "midday", vo: "VO25", beat: "Number board, 'Tapi anggarannya bukan gratis.' firm, direct",
    chars: "CHAR_NARATOR_WARGA (firm, direct)", moves: ["camera push-in to face", "firm gesture snap", "blink", "children pass behind", "trees sway"] },
  { id: 35, a: 3786, b: 3854, light: "midday", vo: "VO26a", beat: "Street, workers, 'Uangnya berasal dari Pajak rakyat...'",
    chars: "CHAR_NARATOR_WARGA (gestures at the street); citizens walk and work", moves: ["camera tracking glide", "gesture at the street", "a worker carries goods", "laundry sways", "clouds drift"] },
  { id: 36, a: 3854, b: 3964, light: "midday", vo: "VO26b", beat: "Narrator direct, '...dan pada akhirnya harus dipertanggungjawabkan kepada rakyat.'",
    chars: "CHAR_NARATOR_WARGA (direct to camera, firm but calm)", moves: ["camera push-in to face", "firm gesture snap", "blink", "background neighbours pass", "trees sway"] },
  { id: 37, a: 3964, b: 4066, light: "golden", vo: "VO27", beat: "Golden yard, 'Jadi, kalau memang tujuannya membangun generasi emas...'",
    chars: "CHAR_NARATOR_WARGA with CHAR_ANAK_SD + CHAR_ANAK_2 beside him", moves: ["camera medium, slow dolly", "children nod", "flag sways in warm light", "trees sway", "clouds drift"] },
  { id: 38, a: 4066, b: 4265, light: "golden", vo: "VO28", beat: "Golden lunch + classroom, 'Pastikan mereka mendapatkan makanan yang aman, pendidikan yang layak, dan masa depan yang benar-benar terjamin.'",
    chars: "CHAR_GURU serves lunch; CHAR_ANAK_SD + CHAR_ANAK_2 eat; CHAR_NARATOR_WARGA watches", moves: ["camera medium push-in", "teacher serves", "children eat", "narrator nod", "warm light shifts"] },
  { id: 39, a: 4265, b: 4381, light: "golden", vo: "VO29", beat: "Tray close, golden, 'Karena generasi emas tidak dibangun hanya dengan sepiring makanan.'",
    chars: "CHAR_NARATOR_WARGA (gestures at the tray, then past it toward the school)", moves: ["camera push-in", "gesture snap", "tray in frame", "school behind", "clouds drift"] },
  { id: 40, a: 4381, b: 4444, light: "golden", vo: "VO30", beat: "Wide golden yard, 'Tetapi juga dengan kebijakan yang tepat.'",
    chars: "CHAR_NARATOR_WARGA stands with the children, calm and firm", moves: ["camera slow crane up", "children stand tall", "flag sways", "trees sway", "clouds drift in warm light"] },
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
// shot 1: wide school yard, narrator walks +x at z = 2, lunch table behind at z 5.
// 2026-12-02 foreground fix: camera closer + lower (z -2.5 -> -1.2, y 2.2 -> 1.7) so the
// narrator grows 0.36 -> 0.44 of frame height and the bare paving band below his feet
// shrinks to ~13%; the lunch table now spans the full frame width as the foreground layer.
const yardWideA = (f: number, f0: number) => { const x = narWalk1X(f); return dolly([x - 3.5, 2.2, -4], [x + 1.5, 1.6, 2], pushK(f, f0, 0.002), { fov: 54 }); };
const yardWideB = (f: number, f0: number) => { const x = narWalk1X(f); return dolly([x - 2.8, 1.7, -1.2], [x + 0.2, 1.55, 2], pushK(f, f0, 0.002), { fov: 54 }); };
// shot 2: clinic queue at (-30..-27, 0, 8.5), narrator at (-27.5, 0, 6) looking on.
// 2026-12-02 foreground fix: camera moved to the EAST side of the clinic path
// (was far south-west, grass filled 40-45% of the lower frame). From (-26, 2) the queue
// is 6.5 m away instead of 12.5 m: narrator 0.15 -> 0.41 of frame height, sign still fully
// in frame, a bush at (-27, 5) breaks up the foreground grass. Characters are 2D cards
// that always face the camera, so the side change does not show their backs.
const clinicA = (f: number, f0: number) => dolly([-24.5, 1.8, -1.5], [-28.5, 1.3, 8], pushK(f, f0, 0.001), { fov: 56 });
const clinicB = (f: number, f0: number) => dolly([-26, 1.6, 2.0], [-28.5, 1.4, 8], pushK(f, f0, 0.001), { fov: 56 });
// shot 3: classroom terrace, desks at (-7, -5, -3, 0.4, 10.4), teacher at the third desk (-3, 0.4, 11.6).
// 2026-12-02 foreground fix: camera pushed in to z 2.5 (was z 0) and tilted up (look y -0.3 -> 0.6):
// the lunch table (z 4.8) is now 2 m ahead and fills the lower frame as the foreground layer,
// the flat grey wall top is cropped out and the window at x -6.5..-4.5 reads, narrator 0.35 -> 0.49.
const terraceA = (f: number, f0: number) => dolly([-1.5, 1.45, 0.5], [-4.5, 0.3, 9.5], pushK(f, f0, 0.002), { fov: 44 });
const terraceB = (f: number, f0: number) => dolly([-2, 1.5, 2.5], [-4.5, 0.6, 10], pushK(f, f0, 0.002), { fov: 44 });
// shot 4: narrator (17, 0, 2) stops, looks east at the kitchen (x 24..36).
// 2026-12-02 foreground fix: camera closer + look shifted east (look x 21.5 -> 23, fov 50 -> 56)
// so the narrator grows 0.31 -> 0.42 and the bare yard band below his feet shrinks to ~18%,
// while the DAPUR SPPG sign, door and counter stay in frame; two crates at (18.5, 4) / (19.8, 4.6)
// add foreground in the lower frame.
const kitchenLookA = (f: number, f0: number) => dolly([14.8, 1.65, 0.8], [22.5, 1.35, 7], pushK(f, f0, 0.002), { fov: 54 });
const kitchenLookB = (f: number, f0: number) => dolly([15.5, 1.5, 2.2], [23, 1.35, 7], pushK(f, f0, 0.002), { fov: 56 });
// shot 5: narrator face close-up at (8, 0, 2), camera from the east so the data board stays out of frame.
// 2026-12-02 foreground fix (minor): small dolly-in (z 7 -> 6.5, y 1.7 -> 1.65), narrator 0.43 -> 0.48,
// paving band below his feet ~20% -> ~16%; DOF close-up and passerby unchanged.
const face5A = (f: number, f0: number) => dolly([5.3, 1.7, 7.0], [8, 1.3, 2], pushK(f, f0, 0.002), { fov: 42 });
const face5B = (f: number, f0: number) => dolly([5.5, 1.65, 6.5], [8, 1.32, 2], pushK(f, f0, 0.0025), { fov: 42 });
// shot 6: school gate, children walk north through the gate (z -6 -> 4); camera tracks
// north-east of them, looking south-west at the group + the gate pillar + the road
const gateA = (f: number, f0: number) => { const z = kidWalk6Z(f); return dolly([6.5, 2.1, z - 5], [-2, 1.1, z + 1], pushK(f, f0, 0.002), { fov: 48 }); };
const gateB = (f: number, f0: number) => { const z = kidWalk6Z(f); return dolly([7, 2.0, z - 4.5], [-2, 1.1, z + 1.5], pushK(f, f0, 0.002), { fov: 46 }); };
// ---- batch 2 (2026-12-02): shots 7-12, framing verified with scripts/proj_check_b2.py ----
// shot 7: lunch table, quiet child at (-6.9, 4.2) on the SOUTH side of the table (full body
// visible, not hidden behind it), narrator leans in at (-5.8, 3.2), teacher at (-4.6, 6.3).
// Camera and group shifted east (was x -7) so the potted shrub at (-7, 2.2) is out of
// frame instead of covering the narrator's feet. Narrator 0.42 of frame height, feet in
// frame; the table spans the frame width as the foreground layer, school windows behind.
// 2026-12-02 fix round 3: look x -5 -> -5.9 (rotates the view west so the school sign's
// west end, which read as a cut "RI" at the top-left, exits the frame cleanly) and the
// trio re-staged west to compensate (narrator -5 -> -5.8, child -6 -> -6.9, teacher
// -3.5 -> -4.6); verified with proj_check: sign sx -0.08 (out), blackboard window
// sx 0.33, posters in frame, teacher sx 0.16.
const lunchQuietA = (f: number, f0: number) => dolly([-5, 1.8, -3], [-5.9, 1.2, 5.5], pushK(f, f0, 0.002), { fov: 54 });
const lunchQuietB = (f: number, f0: number) => dolly([-5, 1.7, -1.5], [-5.9, 1.25, 5.5], pushK(f, f0, 0.002), { fov: 52 });
// shot 8: data board (cx 12) + narrator at (10, 1) gesturing at it. Camera back at z -3.5 so
// the narrator's feet stay in frame (0.45 height) and the whole 3.6 m board fits (sx 0.11..0.65).
const dataBoardA = (f: number, f0: number) => dolly([10.5, 1.9, -4.5], [11.2, 1.6, 8.5], pushK(f, f0, 0.002), { fov: 56 });
const dataBoardB = (f: number, f0: number) => dolly([10.5, 1.8, -3.5], [11.2, 1.6, 8.5], pushK(f, f0, 0.002), { fov: 54 });
// shot 9: same camera position, fov zoom 54 -> 44 onto the board centre; board still fully in
// frame (sx 0.17..0.85), narrator has stepped to (10.2, 5.5) beside the board.
const dataBoardCloseA = (f: number, f0: number) => dolly([10.5, 1.8, -3.5], [11.2, 1.65, 8.5], pushK(f, f0, 0.002), { fov: 54 });
const dataBoardCloseB = (f: number, f0: number) => dolly([10.5, 1.8, -3.5], [12.0, 1.9, 8.44], pushK(f, f0, 0.002), { fov: 44 });
// shot 10: narrator face close-up at (10, 0, 5), DOF on (like shot 5); body crops below the
// frame, which is normal for a face close-up; passerby behind at z 8.
const face10A = (f: number, f0: number) => dolly([10, 1.6, 0.8], [10, 1.35, 5], pushK(f, f0, 0.002), { fov: 42 });
const face10B = (f: number, f0: number) => dolly([10, 1.55, 1.8], [10, 1.4, 5], pushK(f, f0, 0.002), { fov: 40 });
// shot 11: narrator at (51, 0, 4) turns toward the old block (x 42..54). Camera EAST of the
// block looking north-west (was south-west, where the shade tree at (43, 8.5) covered the
// crack and most of the front wall): now the tree is out of frame, and door, crack, broken
// window and both roof slopes are in frame; narrator 0.33, feet in frame. The sagging east
// slope reads at the left of the frame. Grass field below the block is the environment.
// 2026-12-02 fix round 3: look x 48 -> 47.3 (rotates the view ~2 deg toward the door so
// its west edge, cut at sx 1.00, lands at sx 0.98, fully in frame; the broken window's
// east edge is nicked by 0.03 in exchange, a window not a sign).
const oldBlockA = (f: number, f0: number) => dolly([55, 1.8, -3], [47.3, 2.2, 10], pushK(f, f0, 0.002), { fov: 48 });
const oldBlockB = (f: number, f0: number) => dolly([55, 1.8, -2], [47.3, 2.2, 10], pushK(f, f0, 0.002), { fov: 46 });
// shot 12: budget board (cx -14) + narrator at (-12, 1). Mirror of shot 8 about x -1 (the
// budget board sits 2 m further west than the data board, so the camera shifts west too).
const budgetBoardA = (f: number, f0: number) => dolly([-12.5, 1.9, -4.5], [-13.2, 1.6, 8.5], pushK(f, f0, 0.002), { fov: 56 });
const budgetBoardB = (f: number, f0: number) => dolly([-12.5, 1.8, -3.5], [-13.2, 1.6, 8.5], pushK(f, f0, 0.002), { fov: 54 });

// ---- batch 3 (2026-12-02): shots 13-18, framing verified with scripts/proj_check_b3.py ----
// shot 13: budget board again (VO09a), same framing as shot 12 (budgetBoardA/B reused);
// the narrator points at the board this time (cast.ts) and a second passerby walks the north paving.
// shot 14: same camera position, fov zoom 54 -> 44 onto the budget board centre;
// mirror of shot 9 about x -1. Narrator has stepped to the board's west edge (-12.2, 5.5).
const budgetBoardCloseA = (f: number, f0: number) => dolly([-12.5, 1.8, -3.5], [-13.2, 1.6, 8.5], pushK(f, f0, 0.002), { fov: 54 });
const budgetBoardCloseB = (f: number, f0: number) => dolly([-12.5, 1.8, -3.5], [-14.0, 1.9, 8.44], pushK(f, f0, 0.002), { fov: 44 });
// shot 15: wide gesture south of the lunch table, narrator at (-4.5, 3), children eat at
// the table behind him; slow crane up (camera y 1.9 -> 2.6) so the school wall + roof read
// behind the yard. 2026-12-02 fix: look (-4.2 -> -3.4) so the school sign reads fully
// ("SEKOLAH DASAR NEGERI", was cut to "LAH DASAR NEGERI"); camera moved east to (-7.5, -1.5)
// so the narrator stays 0.31 of frame height with the sign in frame.
const wideGestureA = (f: number, f0: number) => dolly([-7.5, 1.9, -1.5], [-3.4, 1.5, 6.5], pushK(f, f0, 0.002), { fov: 54 });
const wideGestureB = (f: number, f0: number) => dolly([-7.5, 2.6, -2], [-3.4, 1.6, 7], pushK(f, f0, 0.002), { fov: 52 });
// shot 16: narrator walks +x at z 2 toward the old block; camera tracks south-west of him,
// look point just past him (x+4, z 7) so he stays centred and the block's west wall +
// crack stay in frame. 2026-12-02 fix: camera closer (x-5 -> x-4, z -2.5 -> -2) so the
// narrator grows to 0.32 and the shade tree moves right of centre instead of dominating it.
const oldWalkA = (f: number, f0: number) => { const x = narWalk16X(f); return dolly([x - 4, 1.7, -2], [x + 4, 1.5, 7], pushK(f, f0, 0.002), { fov: 54 }); };
const oldWalkB = (f: number, f0: number) => { const x = narWalk16X(f); return dolly([x - 3.5, 1.7, -1.5], [x + 4, 1.5, 7], pushK(f, f0, 0.002), { fov: 52 }); };
// shot 17: old block again, closer than shot 11 (camera (54, 1.8, -1.5), look 47.8):
// door, crack, broken window and both roof slopes in frame; narrator at (51, 4) points
// at the crack with a finger (cast.ts). 2026-12-02 fix: fov 52 -> 54, 50 -> 52, so the
// old door's west jamb (cut ~28% at fov 50) lands fully in frame.
const oldBlockCloseA = (f: number, f0: number) => dolly([54.5, 1.8, -2.5], [47.8, 2.0, 10], pushK(f, f0, 0.002), { fov: 54 });
const oldBlockCloseB = (f: number, f0: number) => dolly([54, 1.8, -1.5], [47.8, 2.0, 10], pushK(f, f0, 0.002), { fov: 52 });
// shot 18: long road to school; children + mother walk east in a line at z -5, camera looks
// WEST along the road from 6 m east of the lead child, so the group recedes in depth
// instead of spreading across the narrow portrait frame. 2026-12-02 fix: camera NORTH of
// the low yard fence (z -4.5, was -7): the fence is a solid 1.1 m wall at z -6.2..-5.8,
// and from z -7 its top face filled the foreground as a giant beige slab; from the north
// side the fence sits behind the group as a thin background line and cannot block their legs.
const roadWalkCamA = (f: number, f0: number) => { const x = roadWalkX(f); return dolly([x + 6, 1.9, -4.5], [x - 4, 1.2, -5.5], pushK(f, f0, 0.002), { fov: 48 }); };
const roadWalkCamB = (f: number, f0: number) => { const x = roadWalkX(f); return dolly([x + 5.5, 1.85, -4.2], [x - 4, 1.2, -5.5], pushK(f, f0, 0.002), { fov: 46 }); };

// ---- batch 4 cameras (2026-12-02, verified with scripts/proj_check_b4.py) ----
// shot 20: SIAGA BENCANA sign + hills; slow crane up, camera on the road looking
// north, look shifted 7 deg west (42 vs 44) so the big north hill's ridge
// (centred x -10) sits in frame left of the old block instead of hidden behind
// it. The two village houses (x -50/62) cannot fit in the same frame as the sign
// at this fov; the old block + kitchen read as the settlement below the hills.
// 2026-12-02 fix: due-north look (44) was tried first: the hill ridge sat as a
// thin fog-washed band behind the block, visible only at the right edge.
const siagaA = (f: number, f0: number) => dolly([44, 1.8, -8], [42, 2.2, 8], pushK(f, f0, 0.002), { fov: 54 });
const siagaB = (f: number, f0: number) => dolly([44, 2.6, -8.5], [42, 2.6, 8], pushK(f, f0, 0.002), { fov: 50 });
// shot 21: lunch table happy; shot 15's wideGesture position, but the look is
// shifted east (-3.4 -> -2.8) and the fov widened (54/52 -> 56/54) so the school
// sign reads fully: with the shot-15 look the sign's east end (the "S") sat at
// sx ~0.03, half cut at the left edge (batch 3 accepted residual, not repeated).
const lunchHappyA = (f: number, f0: number) => dolly([-7.5, 1.9, -1.5], [-2.8, 1.5, 6.5], pushK(f, f0, 0.002), { fov: 56 });
const lunchHappyB = (f: number, f0: number) => dolly([-7.5, 2.6, -2], [-2.8, 1.6, 7], pushK(f, f0, 0.002), { fov: 54 });
// shot 23: kitchen doorway; camera SW looking NE, view axis ~48 deg toward +x so
// the DAPUR SPPG sign, door, counter and lunch boxes all sit near the axis.
const kitchenDoorA = (f: number, f0: number) => dolly([17, 1.7, 0], [27, 1.8, 9], pushK(f, f0, 0.002), { fov: 54 });
const kitchenDoorB = (f: number, f0: number) => dolly([17.5, 1.6, 1], [27.5, 1.8, 9.5], pushK(f, f0, 0.002), { fov: 52 });
// shot 24: food crates by the door; camera EAST of the kitchen looking west along
// the front wall, so the door, east crate stack, counter and sign lie in a row
// and the foreground is only the grass east of the kitchen. The west-side camera
// was tried first: the yard crates (21, 5.5)/(22.5, 6.5) sat between the camera
// and the narrator and hid his feet. The pull-back camera (z -6, fov 60) was
// tried before that: ~45% empty grass and tiny crates. The west crate stack sits
// behind the narrator from this angle (accepted: the east stack is the subject).
const cratesA = (f: number, f0: number) => dolly([40, 1.7, 4], [29, 1.2, 9.5], pushK(f, f0, 0.002), { fov: 56 });
const cratesB = (f: number, f0: number) => dolly([40, 1.6, 4.5], [29.5, 1.2, 9.5], pushK(f, f0, 0.002), { fov: 54 });

// ---- batch 5 cameras (2026-12-02, verified with scripts/proj_check_b5.py) ----
// shot 25: road tracking; the staff walks east at z -5 toward the gate, camera
// east of him looking west along the road (shot-18 geometry). Narrator stands
// on the road's north edge at (-12, -4). Look z -5.0 (was -5.5): the narrator
// sits at sx 0.27 instead of the left edge (0.16), staff at sx 0.63. Look y 0.7
// (was 1.2, 2026-12-02 fix): the camera tilts down so the empty sky drops below
// 25% of the frame (was 29.4% measured on the f2754 still).
const roadTrack25A = (f: number, f0: number) => { const x = staffWalk25X(f); return dolly([x + 6, 1.9, -4.5], [x - 4, 0.7, -5.0], pushK(f, f0, 0.002), { fov: 48 }); };
const roadTrack25B = (f: number, f0: number) => { const x = staffWalk25X(f); return dolly([x + 5.5, 1.85, -4.2], [x - 4, 0.7, -5.0], pushK(f, f0, 0.002), { fov: 46 }); };
// shot 26: keys 1-2 reuse the budget-board cameras (shot 12, proven); key 3
// pushes in to the face, narrator stays at (-12, 1), board blurred behind his
// head (DOF from f2861).
const face26 = (f: number, f0: number) => dolly([-12, 1.6, -2.2], [-12, 1.4, 1], pushK(f, f0, 0.002), { fov: 40 });
// shot 27: school + children; slow dolly-in (camera (-9, -2.5) -> (-8.5, -2.0)).
// The lunchHappy framing (shot 21) put kid1 at sx 0.97-1.08 (out of frame
// right); this camera sits 1 m further west so kid1 lands at sx 0.95 and the
// school sign reads with margin (sx 0.19..0.86).
const schoolPointA = (f: number, f0: number) => dolly([-9, 1.9, -2.5], [-2.8, 1.5, 6.5], pushK(f, f0, 0.002), { fov: 56 });
const schoolPointB = (f: number, f0: number) => dolly([-8.5, 1.9, -2.0], [-2.8, 1.5, 6.5], pushK(f, f0, 0.002), { fov: 54 });
// shot 28: lunch table; reuses the lunchQuiet cameras (shot 7, proven).
// shot 29: long tracking glide west; narrator walks x 8 -> -22 at z 3, camera
// tracks 7 m east of him looking 5 m west of him, so the school, the terrace
// and the clinic pass through the frame in order.
const glide29A = (f: number, f0: number) => { const x = narWalk29X(f); return dolly([x + 7, 1.9, -3], [x - 5, 1.5, 8], pushK(f, f0, 0.002), { fov: 54 }); };
const glide29B = (f: number, f0: number) => { const x = narWalk29X(f); return dolly([x + 6.5, 1.85, -2.8], [x - 5, 1.5, 8], pushK(f, f0, 0.002), { fov: 52 }); };
// shot 30: safe street; children walk west at z -5 (x -26 -> -36), camera east
// of them looking west along the road. Look z -4.2 and fov 58/56 (was -3.5/48):
// at fov 48 the lead child sat at sx 0.98 (half cut) and the narrator at 0.17;
// now the lead is at 0.76, the sign reads whole (0.33..0.62) and the narrator
// at 0.12, clear of the sign. The LINGKUNGAN AMAN sign moved west to x -42
// (world.ts) so the mother cannot cover its south end.
const roadTrack30A = (f: number, f0: number) => { const x = walk30X(f); return dolly([x + 6, 1.9, -4.5], [x - 5, 1.2, -4.2], pushK(f, f0, 0.002), { fov: 58 }); };
const roadTrack30B = (f: number, f0: number) => { const x = walk30X(f); return dolly([x + 5.5, 1.85, -4.2], [x - 5, 1.2, -4.2], pushK(f, f0, 0.002), { fov: 56 }); };

// ---- batch 6 cameras (2026-12-02, verified with scripts/proj_check_b6.py) ----
// shot 31: counting trays at the lunch table; reuses the lunchHappy cameras
// (shot 21, proven: school sign reads fully, narrator 0.31, kids in frame).
// shot 32: turn to the old block; reuses the oldBlock cameras (shot 11, proven).
// shot 33: lunch table, calm nod; reuses the lunchHappy cameras (shot 21).
// shot 34: number board, firm direct; keys 1-2 reuse the budget-board cameras
// (shot 12, proven), key 3 pushes in to the face (face26, shot 26) with DOF
// from f3731, like shot 26. Passerby on the south paving (cast.ts).
// shot 35: street outside the gate; camera NORTH of the road (on the yard
// verge, z -1.5) looking south-east along the road, so the narrator stands
// mid-frame with the gate pillars + SEKOLAH sign behind him to the east and
// the worker walks east toward the gate in front of him. The west camera
// (z -4.2, looking east) was tried first: from there the narrator sits 15 deg
// off the gate-sign bearing and the two cannot share one portrait frame, and
// the worker stood beside the camera. The north-side camera puts narrator and
// sign only 3 deg apart in bearing. Verified with proj_check_b6.py.
// shot 36: narrator direct to camera; reuses the face5 cameras (shot 5, proven)
// with DOF from f3854.
const street35A = (f: number, f0: number) => dolly([-12.5, 1.75, -1.5], [-7, 1.35, -4], pushK(f, f0, 0.002), { fov: 54 });
const street35B = (f: number, f0: number) => dolly([-12, 1.7, -1.3], [-7, 1.35, -4], pushK(f, f0, 0.002), { fov: 52 });

// ---- batch 7 cameras (2026-12-02, verified with scripts/proj_check_b7.py) ----
// shot 37: golden yard, narrator + two kids beside him; reuse schoolPoint
// cameras (shot 27, proven: sign sx 0.19..0.86, narrator sx 0.34, kids 0.17/0.79).
// shot 38: golden lunch table; reuse lunchHappy cameras (shot 21, proven:
// sign reads fully, narrator 0.32, kids + teacher in frame).
// shot 39: tray close, golden; new closer cameras on the tray stack (-4, 5.45).
// Camera sits south-west of the table looking north-east: narrator at (-4.5, 3)
// lands screen-left (sx 0.13, 0.51 of frame height), tray centre-left
// (sx 0.26), school wall + roof behind. The school sign cannot read whole
// from this close (needs fov ~90); the wall + roof read as "school behind"
// (same accepted class as the APBN-board cut in face close-ups, shots 26/34).
// First try (camera (-5.74, 1.53, 0.5)) was rejected: narrator projected
// sx 1.19, out of frame right.
// shot 40: wide golden yard, slow crane up; new wide cameras (camera closer
// than the first try at (-9, 2.0, -3): narrator 0.23 -> 0.27 of frame height,
// sign sx 0.05..0.73, kids 0.18/0.79).
const trayCloseA = (f: number, f0: number) => dolly([-6.5, 1.7, -2], [-4.8, 1.2, 5.5], pushK(f, f0, 0.002), { fov: 50 });
const trayCloseB = (f: number, f0: number) => dolly([-6, 1.65, -1], [-4.8, 1.25, 5.5], pushK(f, f0, 0.002), { fov: 48 });
const wideGoldenA = (f: number, f0: number) => dolly([-8, 1.9, -2.5], [-3, 1.6, 7], pushK(f, f0, 0.002), { fov: 56 });
const wideGoldenB = (f: number, f0: number) => dolly([-8, 2.6, -3], [-3, 1.7, 7], pushK(f, f0, 0.002), { fov: 54 });

const CAMS: Record<number, Key[]> = {
  // Rule (Konda): a glide key starts 20 f BEFORE the mid-shot still frame (dur 20), so the
  // still shows the intended second framing. Batch 1 still frames: S1 f36, S2 f132, S3 f257,
  // S4 f375, S5 f459, S6 f554.
  1: [{ f: 0, s: (f) => yardWideA(f, 0) }, { f: 16, dur: 20, s: (f) => yardWideB(f, 16) }],
  2: [{ f: 73, s: (f) => clinicA(f, 73) }, { f: 112, dur: 20, s: (f) => clinicB(f, 112) }],
  3: [{ f: 191, s: (f) => terraceA(f, 191) }, { f: 237, dur: 20, s: (f) => terraceB(f, 237) }],
  4: [{ f: 324, s: (f) => kitchenLookA(f, 324) }, { f: 355, dur: 20, s: (f) => kitchenLookB(f, 355) }],
  5: [{ f: 426, s: (f) => face5A(f, 426) }, { f: 439, dur: 20, s: (f) => face5B(f, 439) }],
  6: [{ f: 492, s: (f) => gateA(f, 492) }, { f: 534, dur: 20, s: (f) => gateB(f, 534) }],
  // Batch 2 still frames: S7 f711, S8 f860, S9 f1027, S10 f1175, S11 f1251, S12 f1323.
  7: [{ f: 616, s: (f) => lunchQuietA(f, 616) }, { f: 691, dur: 20, s: (f) => lunchQuietB(f, 691) }],
  8: [{ f: 806, s: (f) => dataBoardA(f, 806) }, { f: 840, dur: 20, s: (f) => dataBoardB(f, 840) }],
  9: [{ f: 915, s: (f) => dataBoardCloseA(f, 915) }, { f: 1007, dur: 20, s: (f) => dataBoardCloseB(f, 1007) }],
  10: [{ f: 1139, s: (f) => face10A(f, 1139) }, { f: 1155, dur: 20, s: (f) => face10B(f, 1155) }],
  11: [{ f: 1211, s: (f) => oldBlockA(f, 1211) }, { f: 1231, dur: 20, s: (f) => oldBlockB(f, 1231) }],
  12: [{ f: 1292, s: (f) => budgetBoardA(f, 1292) }, { f: 1303, dur: 20, s: (f) => budgetBoardB(f, 1303) }],
  // Batch 3 still frames: S13 f1429, S14 f1545, S15 f1618, S16 f1693, S17 f1780, S18 f1916.
  13: [{ f: 1354, s: (f) => budgetBoardA(f, 1354) }, { f: 1409, dur: 20, s: (f) => budgetBoardB(f, 1409) }],
  14: [{ f: 1504, s: (f) => budgetBoardCloseA(f, 1504) }, { f: 1525, dur: 20, s: (f) => budgetBoardCloseB(f, 1525) }],
  15: [{ f: 1587, s: (f) => wideGestureA(f, 1587) }, { f: 1598, dur: 20, s: (f) => wideGestureB(f, 1598) }],
  16: [{ f: 1649, s: (f) => oldWalkA(f, 1649) }, { f: 1673, dur: 20, s: (f) => oldWalkB(f, 1673) }],
  17: [{ f: 1738, s: (f) => oldBlockCloseA(f, 1738) }, { f: 1760, dur: 20, s: (f) => oldBlockCloseB(f, 1760) }],
  18: [{ f: 1822, s: (f) => roadWalkCamA(f, 1822) }, { f: 1896, dur: 20, s: (f) => roadWalkCamB(f, 1896) }],
  // Batch 4 still frames: S19 f2065, S20 f2198, S21 f2343, S22 f2477, S23 f2579, S24 f2647.
  // S19 reuses the shot-2 clinic cameras (same queue, same visit); S22 reuses the
  // shot-4 kitchen-look cameras (same spot, question beat).
  19: [{ f: 2010, s: (f) => clinicA(f, 2010) }, { f: 2045, dur: 20, s: (f) => clinicB(f, 2045) }],
  20: [{ f: 2121, s: (f) => siagaA(f, 2121) }, { f: 2178, dur: 20, s: (f) => siagaB(f, 2178) }],
  21: [{ f: 2275, s: (f) => lunchHappyA(f, 2275) }, { f: 2323, dur: 20, s: (f) => lunchHappyB(f, 2323) }],
  22: [{ f: 2411, s: (f) => kitchenLookA(f, 2411) }, { f: 2457, dur: 20, s: (f) => kitchenLookB(f, 2457) }],
  23: [{ f: 2544, s: (f) => kitchenDoorA(f, 2544) }, { f: 2559, dur: 20, s: (f) => kitchenDoorB(f, 2559) }],
  24: [{ f: 2614, s: (f) => cratesA(f, 2614) }, { f: 2627, dur: 20, s: (f) => cratesB(f, 2627) }],
  // Batch 5 still frames: S25 f2754, S26 f2881, S27 f3001, S28 f3140, S29 f3259, S30 f3345.
  25: [{ f: 2681, s: (f) => roadTrack25A(f, 2681) }, { f: 2734, dur: 20, s: (f) => roadTrack25B(f, 2734) }],
  26: [{ f: 2759, s: (f) => budgetBoardA(f, 2759) }, { f: 2779, dur: 20, s: (f) => budgetBoardB(f, 2779) }, { f: 2861, dur: 20, s: (f) => face26(f, 2861) }],
  27: [{ f: 2919, s: (f) => schoolPointA(f, 2919) }, { f: 2981, dur: 20, s: (f) => schoolPointB(f, 2981) }],
  28: [{ f: 3047, s: (f) => lunchQuietA(f, 3047) }, { f: 3120, dur: 20, s: (f) => lunchQuietB(f, 3120) }],
  29: [{ f: 3164, s: (f) => glide29A(f, 3164) }, { f: 3239, dur: 20, s: (f) => glide29B(f, 3239) }],
  30: [{ f: 3272, s: (f) => roadTrack30A(f, 3272) }, { f: 3325, dur: 20, s: (f) => roadTrack30B(f, 3325) }],
  // Batch 6 still frames: S31 f3486, S32 f3613, S33 f3692, S34 f3751, S35 f3820, S36 f3909.
  31: [{ f: 3414, s: (f) => lunchHappyA(f, 3414) }, { f: 3466, dur: 20, s: (f) => lunchHappyB(f, 3466) }],
  32: [{ f: 3559, s: (f) => oldBlockA(f, 3559) }, { f: 3593, dur: 20, s: (f) => oldBlockB(f, 3593) }],
  33: [{ f: 3668, s: (f) => lunchHappyA(f, 3668) }, { f: 3672, dur: 20, s: (f) => lunchHappyB(f, 3672) }],
  34: [{ f: 3717, s: (f) => budgetBoardA(f, 3717) }, { f: 3731, dur: 20, s: (f) => face26(f, 3731) }],
  35: [{ f: 3786, s: (f) => street35A(f, 3786) }, { f: 3800, dur: 20, s: (f) => street35B(f, 3800) }],
  36: [{ f: 3854, s: (f) => face5A(f, 3854) }, { f: 3889, dur: 20, s: (f) => face5B(f, 3889) }],
  // Batch 7 still frames: S37 f4015, S38 f4165, S39 f4323, S40 f4412.
  // S37 reuses the shot-27 school-point cameras, S38 the shot-21 lunchHappy cameras.
  37: [{ f: 3964, s: (f) => schoolPointA(f, 3964) }, { f: 3995, dur: 20, s: (f) => schoolPointB(f, 3995) }],
  38: [{ f: 4066, s: (f) => lunchHappyA(f, 4066) }, { f: 4145, dur: 20, s: (f) => lunchHappyB(f, 4145) }],
  39: [{ f: 4265, s: (f) => trayCloseA(f, 4265) }, { f: 4303, dur: 20, s: (f) => trayCloseB(f, 4303) }],
  40: [{ f: 4381, s: (f) => wideGoldenA(f, 4381) }, { f: 4392, dur: 20, s: (f) => wideGoldenB(f, 4392) }],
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
 *  DOF on close-ups only (shots 5 and 10); wides stay sharp. */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 0 },
  { f: 426, cInf: 10, focus: () => [8, 1.3, 2] }, // ironic face close-up
  { f: 492, cInf: 0 },
  { f: 1139, cInf: 10, focus: () => [10, 1.4, 5] }, // shot 10 firm face close-up
  { f: 1211, cInf: 0 },
  { f: 2861, cInf: 10, focus: () => [-12, 1.4, 1] }, // shot 26 face push-in
  { f: 2919, cInf: 0 },
  { f: 3731, cInf: 10, focus: () => [-12, 1.4, 1] }, // shot 34 face push-in
  { f: 3786, cInf: 0 },
  { f: 3854, cInf: 10, focus: () => [8, 1.3, 2] }, // shot 36 firm face close-up
  { f: 3964, cInf: 0 },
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
