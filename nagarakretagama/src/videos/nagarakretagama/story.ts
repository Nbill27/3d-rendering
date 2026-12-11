// NAGARAKRETAGAMA: KITAB MAJAPAHIT HAMPIR TERBAKAR DI LOMBOK 1894
// (INFOIN AJA, 65.73 s LOCKED from wowo's Kira VO Whisper, 1972 f @ 30 fps,
// 1080x1920). Channel INFOIN AJA. GAYA LAMA (preseden VOC dan Blambangan,
// keputusan wowo 2026-12-09): visual gaya lama utuh, subtitle Full Ricks
// (wowo 2026-12-07 07:32). Engine: Remotion + three.js (world.ts /
// cast.ts / people.ts), copied from the Blambangan build.
// Script (script.md, LOCKED, 10 kalimat VO, 142 kata). VO Kira
// (audio/vo_raw.wav, 65.27 detik); Whisper audio/whisper_vo.json,
// 19 segmen, 142 kata, kata pertama "Kitab" 0.00 dtk, kata terakhir
// "Nasional." berakhir 65.02 dtk (f1951). Frame table LOCKED dari
// Whisper (lock_frames_nagarakretagama.py, locked_table.json).
// TOTAL LOCKED 1972 frame (65.73 detik):
// VO 1951 frame (65.02 detik) + ekor CTA 21 frame (0.70 detik).
//
// FRAME TABLE LOCKED (19 shot, 1972 frame, 65.73 detik):
// boundaries 0/111/204/302/397/437/518/647/751/856/961/1029/1151/1322/1407/1543/1623/1745/1827/1972.
// SPLIT S11 2026-12-11: S11 lama f961-1150 (6.33 dtk, di luar band
// 1.2-6.0 dtk) dipecah di titik tengah jeda 0.74 dtk antara
// "twistnya," (berakhir 33.92) dan "Naskah" (mulai 34.66): batas
// baru f1029. S11a f961-1028 (2.27 dtk), S11b f1029-1150 (4.07 dtk).
// Semua 19 shot kini di dalam band 1.2-6.0 dtk; band_exceptions kosong.
// Every shot has ONE purposeful gliding camera (OLD LAW: gaya lama,
// kamera gliding 90 persen, bukan static hold). Framing changes ONLY
// via hard cut at shot boundaries. Subtitle tetap Full Ricks
// (Nagarakretagama.tsx, tidak diubah).
// Mid-shot still frames (LOCKED, tiap mid jatuh di dalam kata VO yang
// sedang diucapkan): S01 f55, S02 f157, S03 f253, S04 f360, S05 f425,
// S06 f477, S07 f590, S08 f699, S09 f803, S10 f908, S11a f1010
// ("twistnya,"), S11b f1081 ("Brandes"), S13 f1240, S14 f1364,
// S15 f1475, S16 f1583, S17 f1705, S18 f1786, S19 f1877.
// Mid S11a mentah f994 jatuh di "ini", digeser ke "twistnya,";
// mid S11b mentah f1090 jatuh di filler "itu", digeser ke "Brandes".
// Label "LOMBOK • 1894" first 4.47 s only (f0-134), then gone.
// The closing CTA fades in at f1951 (first frame after the last word
// ends 65.02 dtk, f1950), over the S19 end card; Nagarakretagama.tsx
// owns that overlay.
// Acting: old cast design (round bean head, half-closed eyes, no nose,
// ink outline, volumed body, real hands); min 3 purposeful environment
// movements per shot, background and props moving from the first second.
// Facts (facts.md, terverifikasi): Nagarakretagama kakawin Mpu Prapanca
// 1365; ekspedisi Belanda 1894 lawan Cakranegara Lombok, istana
// dihancurkan, kebakaran dipicu ledakan stok mesiu; Brandes ikut
// ekspedisi KNIL 1894, dikreditkan menyelamatkan koleksi naskah
// perpustakaan kerajaan Lombok dari kebakaran (ratusan lontar); yang
// diselamatkan BUKAN asli 1365 melainkan salinan Bali Timur 1740 oleh
// Artha Pamasah; isi pupuh 13-14 daftar wilayah Sumatra sampai Papua,
// pupuh 8 ibu kota bertembok bata merah, upacara dan perjalanan raja;
// naskah dikembalikan ke Indonesia 1970, kini di Perpustakaan Nasional
// RI kode NB 9. Angka korban 1894 TIDAK dipakai; tahun UNESCO dan 1902
// TIDAK disebut.

export const FPS = 30;
export const TOTAL = 1972;
export const SEED = 20261211;
export const D0 = 0; // ground plane y
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
/** reference camera ease: symmetric smootherstep (attack = release) */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };

// ---------------- VO segments (LOCKED, Whisper audio/whisper_vo.json) ----------------
export type VoSeg = { id: string; a: number; b: number; text: string };
export const VO: VoSeg[] = [
  { id: "SEG01", a: 0.00, b: 6.44, text: "Kitab ini hampir terbakar di Lombok tahun 1894, padahal isinya seluruh sejarah Majapahit." },
  { id: "SEG02", a: 7.14, b: 12.88, text: "Tahun itu, istana Cakranegara diserbu Belanda, gudang mesiu meledak, dan api melahap semuanya." },
  { id: "SEG03", a: 13.58, b: 16.86, text: "Tapi di tengah api itu, siapa yang malah lari sendiri ke perpustakaan?" },
  { id: "SEG04", a: 17.70, b: 24.72, text: "Orang itu bernama Brandes, sarjana Belanda yang ikut ekspedisi itu, dan dia menyelamatkan ratusan lontar dari kobaran api." },
  { id: "SEG05", a: 25.38, b: 31.72, text: "Kitab yang paling penting di antaranya adalah Nagarakretagama, ditulis Mpu Prapanca tahun 1365." },
  { id: "SEG06", a: 32.34, b: 38.20, text: "Dan ini twistnya, naskah yang diselamatkan Brandes itu bukan tulisan asli Prapanca." },
  { id: "SEG07", a: 38.54, b: 46.44, text: "Itu salinan tahun 1740, dibuat seorang penyalin Bali bernama Artha Pamasah, hampir empat ratus tahun setelah kitabnya ditulis." },
  { id: "SEG08", a: 47.38, b: 53.68, text: "Di dalamnya ada daftar wilayah Majapahit, dari Sumatra sampai Papua, plus gambaran istana dan upacara rajanya." },
  { id: "SEG09", a: 54.50, b: 57.80, text: "Tanpa kitab ini, kita tidak akan tahu Majapahit sebesar apa." },
  { id: "SEG10", a: 58.52, b: 65.02, text: "Kitab itu pulang tahun 1970, dan yang hampir terbakar di Lombok itu kini tersimpan di Perpustakaan Nasional." },
];

export type Phase = "dawn" | "day" | "dusk" | "grey";
export type ShotDef = {
  id: number; a: number; b: number; light: Phase; vo: string; beat: string;
  chars: string; moves: string[]; text?: string;
};
// The `vo` field is advisory only: the SEG id whose words mostly fall in that shot.
export const SHOTS: ShotDef[] = [
  // ---- S01 hook, lontar di tangan, puri terbakar (f0-110, 3.70 s) ----
  { id: 1, a: 0, b: 111, light: "grey", vo: "SEG01", beat: "HOOK. Close-up lontar cokelat muda di tangan, tepi agak hangus, di belakangnya puri Cakranegara terbakar, api kecil di satu sudut, asap tipis, label LOMBOK 1894 first 4.47 s",
    chars: "none", moves: ["push-in on the lontar", "fire flickers", "smoke rises", "palm leaves sway"], text: "LOMBOK 1894" },
  // ---- S02 isi sejarah Majapahit terbayang di lontar (f111-203, 3.10 s) ----
  { id: 2, a: 111, b: 204, light: "day", vo: "SEG01", beat: "Lontar makin dekat, di atas permukaannya terbayang ibu kota Majapahit: tembok bata merah, istana, panji. Api puri masih di tepi frame, kecil. Label LOMBOK 1894 masih tampil sampai f134",
    chars: "none", moves: ["push-in on the lontar", "capital vision fades in", "banners wave", "smoke drifts"], text: "MAJAPAHIT" },
  // ---- S03 istana diserbu (f204-301, 3.27 s) ----
  { id: 3, a: 204, b: 302, light: "grey", vo: "SEG02", beat: "Gerbang puri Cakranegara: tembok bata merah, 2 prajurit KNIL maju ke halaman, penjaga puri berdiri di gerbang dengan tongkat. Gudang mesiu kecil terlihat di halaman timur",
    chars: "KNIL x2, PENJAGA PURI", moves: ["tracking right with the soldiers", "soldiers march", "banner waves", "smoke rises"] },
  // ---- S04 gudang mesiu meledak (f302-396, 3.17 s) ----
  { id: 4, a: 302, b: 397, light: "grey", vo: "SEG02", beat: "Gudang mesiu meledak: bola api oranye besar, asap tebal, bata beterbangan, tembok retak, penjaga puri lari menjauh dari ledakan. Tanpa tubuh, tanpa darah, hanya puing dan api",
    chars: "PENJAGA PURI", moves: ["pull-out as the blast grows", "blast grows", "smoke bursts up", "bricks fall"] },
  // ---- S05 Brandes lari ke perpustakaan (f397-436, 1.33 s) ----
  { id: 5, a: 397, b: 437, light: "grey", vo: "SEG03", beat: "Koridor puri terbakar, api di kedua sisi. Satu sosok (Brandes, topi tropis putih, kemeja putih) lari dari kiri ke kanan ke arah perpustakaan, tangan kosong. Penjaga puri lari berlawanan arah di latar",
    chars: "BRANDES, PENJAGA PURI", moves: ["tracking right with Brandes", "Brandes runs", "fire roars both sides", "guard runs the other way"] },
  // ---- S06 Brandes sampai di pintu perpustakaan (f437-517, 2.70 s) ----
  { id: 6, a: 437, b: 518, light: "grey", vo: "SEG03", beat: "Brandes sampai di pintu perpustakaan, masuk dari kiri. Di dalam: rak lontar penuh. Api menjalar di ambang pintu, asap masuk dari celah",
    chars: "BRANDES", moves: ["push-in on the door", "Brandes enters", "fire creeps at the threshold", "lamp flickers"] },
  // ---- S07 Brandes diperkenalkan (f518-646, 4.30 s) ----
  { id: 7, a: 518, b: 647, light: "grey", vo: "SEG04", beat: "Brandes di tengah rak lontar perpustakaan, memeluk tumpukan lontar. Di latar, prajurit KNIL menjaga jarak di luar pintu. Api di belakang rak, asap tebal. Brandes menoleh ke kamera sebentar",
    chars: "BRANDES, KNIL x2", moves: ["push-in on Brandes", "Brandes hugs the lontar", "fire roars behind", "a lontar leaf falls"] },
  // ---- S08 Brandes menyelamatkan ratusan lontar (f647-750, 3.47 s) ----
  { id: 8, a: 647, b: 751, light: "grey", vo: "SEG04", beat: "Rak sebagian terbakar, Brandes membawa tumpukan lontar keluar dari kobaran api, satu rak selamat di kanan frame. Lontar jatuh dari rak terbakar di kiri. Asap tebal, cahaya api oranye",
    chars: "BRANDES", moves: ["tracking right with Brandes", "Brandes carries the lontar out", "fire roars", "leaves fall from the burning rack"] },
  // ---- S09 lontar Nagarakretagama diangkat (f751-855, 3.50 s) ----
  { id: 9, a: 751, b: 856, light: "dusk", vo: "SEG05", beat: "Brandes berdiri di samping rak selamat, mengangkat satu lontar (PROP_LONTAR_SELAMAT) ke cahaya. Api meredup di latar, asap menipis. Lontar terangkat adalah pusat frame",
    chars: "BRANDES", moves: ["push-in on the raised lontar", "lontar rises slowly", "fire dies down", "smoke thins"] },
  // ---- S10 Prapanca menulis 1365 (f856-960, 3.50 s) ----
  { id: 10, a: 856, b: 961, light: "day", vo: "SEG05", beat: "Lompat waktu mundur. Halaman istana Majapahit pagi, terang, tanpa api. Prapanca duduk menulis di balai kecil kiri halaman, pena bambu dan lembar lontar di tangan. Tembok bata merah di belakang, raja kecil di latar jauh. Angka 1365 besar di tepi",
    chars: "PRAPANCA, RAJA MAJAPAHIT", moves: ["push-in on Prapanca", "Prapanca writes", "banners wave", "incense smoke rises"], text: "1365" },
  // ---- S11a TWIST, BAGIAN 1: setup twist (f961-1028, 2.27 s) ----
  // Lontar asli utuh di hadapan siluet ingatan Prapanca (staging lama
  // S11, tidak diubah: tanpa karakter hidup, hanya prop lontar asli
  // + salinan + siluet di world.ts). Push-in pelan ke lontar.
  { id: 11, a: 961, b: 1029, light: "day", vo: "SEG06", beat: "TWIST, BAGIAN 1. Lontar asli utuh, belum memudar, di hadapan siluet ingatan Prapanca. Cahaya dingin, bukan api. Penonton menahan napas sebelum twist diucapkan",
    chars: "none", moves: ["push-in on the lontar", "original lontar holds still", "silhouette holds", "clouds drift"] },
  // ---- S11b TWIST, BAGIAN 2: bukan tulisan asli (f1029-1150, 4.07 s) ----
  { id: 12, a: 1029, b: 1151, light: "day", vo: "SEG06", beat: "TWIST, BAGIAN 2. Lontar asli di tangan Prapanca memudar dan hilang seperti asap (bukan terbakar, melainkan menghilang). Di tempatnya muncul bayangan lontar salinan yang lebih terang. Prapanca menjadi siluet ingatan, lalu hilang. Cahaya dingin, bukan api",
    chars: "none", moves: ["pull-out as the original fades", "original lontar fades", "copy shadow appears", "clouds drift"] },
  // ---- S13 salinan 1740, Artha menyalin (f1151-1321, 5.70 s) ----
  { id: 13, a: 1151, b: 1322, light: "dusk", vo: "SEG07", beat: "Pondok penyalin Bali senja hangat. Artha duduk menyalin di meja rendah, pisau pangrupak di tangan kanan, lembar lontar di tangan kiri. Tumpukan kosong di kiri meja, tumpukan selesai di kanan. Lampu minyak di meja. Angka 1740 besar di tepi",
    chars: "ARTHA", moves: ["push-in on the copying desk", "Artha copies", "lamp flickers", "banana leaves sway"], text: "1740" },
  // ---- S14 hampir 400 tahun: 1365 ke 1740 (f1322-1406, 2.83 s) ----
  { id: 14, a: 1322, b: 1407, light: "dusk", vo: "SEG07", beat: "Garis waktu di depan pondok: 1365 di kiri, 1740 di kanan, panah emas berjalan dari kiri ke kanan. Artha berdiri di samping salinan selesai di ujung kanan garis waktu. Pondok di belakang, senja hangat",
    chars: "ARTHA", moves: ["tracking right with the gold arrow", "gold arrow walks", "Artha stands tall", "dusk clouds drift"], text: "1365 1740" },
  // ---- S15 peta Nusantara (f1407-1542, 4.53 s) ----
  { id: 15, a: 1407, b: 1543, light: "day", vo: "SEG08", beat: "Peta Nusantara lebar: kertas tua, pulau hijau, laut biru. Kilau emas berjalan dari Sumatra (kiri) ke Papua (kanan) mengikuti daftar wilayah. Label SUMATRA di kiri, PAPUA di kanan",
    chars: "none", moves: ["tracking right with the gold shimmer", "gold shimmer walks", "sea rolls", "compass turns"], text: "SUMATRA PAPUA" },
  // ---- S16 istana dan upacara raja (f1543-1622, 2.67 s) ----
  { id: 16, a: 1543, b: 1623, light: "day", vo: "SEG08", beat: "Balai upacara Majapahit: raja generik berdiri tegak di tengah, panji merah-emas berkibar, gamelan kecil di tepi, tembok bata merah di belakang, cahaya pagi hangat",
    chars: "RAJA MAJAPAHIT", moves: ["push-in on the king", "banners wave", "king stands tall", "incense smoke rises"] },
  // ---- S17 PAYOFF: tanpa kitab ini (f1623-1744, 4.07 s) ----
  { id: 17, a: 1623, b: 1745, light: "dawn", vo: "SEG09", beat: "PAYOFF. Kembali ke Lombok 1894, api sudah padam, asap tipis terakhir. Lontar selamat di tangan Brandes, diangkat ke cahaya pagi. Di belakangnya puri hangus yang tenang, bukan terbakar lagi. Lontar adalah pusat frame, tepi hangusnya terlihat",
    chars: "BRANDES", moves: ["push-in on the lontar, then rest", "lontar rises slowly", "last smoke drifts", "morning light breathes"] },
  // ---- S18 kitab pulang 1970 (f1745-1826, 2.73 s) ----
  { id: 18, a: 1745, b: 1827, light: "day", vo: "SEG10", beat: "Peta Nusantara lagi: garis pulang emas dari luar peta ke Indonesia, panah bergerak, angka 1970 di ujung garis. Laut bergulir, langit terang. Jeda hening 0.72 detik di batas S17/S18 (f1734-1756), S18 mulai dengan 11 frame hening (f1745-1755, tanpa VO) sebelum kata pertama Kitab",
    chars: "none", moves: ["tracking with the return line", "return line draws", "sea rolls", "clouds drift"], text: "1970" },
  // ---- S19 end card, Perpusnas, etalase NB 9 (f1827-1950 + ekor f1951-1971, 4.13 + 0.70 s) ----
  { id: 19, a: 1827, b: 1972, light: "day", vo: "SEG10", beat: "END CARD. Perpustakaan Nasional modern, terang dan tenang. Etalase kaca di tengah, lontar NB 9 di atas kain beludru gelap, label NB 9 kecil di bawahnya. Pustakawan generik berdiri di kanan etalase, tangan terbuka menyambut. Rak buku di belakang. CTA fade-in di ekor f1951-1971",
    chars: "PUSTAKAWAN", moves: ["push-in on the etalase, then rest", "spotlight breathes", "dust motes drift", "plant leaves sway"], text: "NB 9" },
];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

// ---------------- characters: position, pose, motion phases ----------------
// Characters are Ricks-oversized billboards (cast.ts BODY geometry, 600 x 1000
// units at SU 0.00216, so scale 1 is a 2.16 m tall billboard; the drawing
// fills ~85 percent of the canvas height, about 1.85 m on screen). People
// paths lerp with the same glide(u) as the cameras, so a tracking camera and
// its character ease in and out together and hold a fixed relative framing.
export type CharRole = "prapanca" | "brandes" | "artha" | "knil" | "penjaga" | "raja" | "pustakawan";
export type CharPose = "write" | "run" | "carry" | "stand" | "march" | "lift" | "welcome";
export type CharSlot = { role: CharRole; pose: CharPose; x: number; y: number; z: number; scale?: number; mirror?: boolean };

/** character slots per shot: the cast.ts stage() places exactly these. */
export const charSlots = (f: number): CharSlot[] => {
  const s = shotAt(f);
  const u = (f - s.a) / (s.b - s.a);
  switch (s.id) {
    // S03: 2 KNIL march into the courtyard, the palace guard stands at the gate.
    // Round 2: guard pulled in to (0.8, 0, -0.6); batch 2 he was half
    // out of frame right (x 1.1, z -0.8, frame edge ~x 1.13).
    case 3: return [
      { role: "knil", pose: "march", x: -0.9 + 0.5 * glide(u), y: 0, z: -0.3, scale: 1 },
      { role: "knil", pose: "march", x: -0.1 + 0.5 * glide(u), y: 0, z: -0.6, scale: 0.95 },
      { role: "penjaga", pose: "stand", x: 0.8, y: 0, z: -0.6, scale: 1 },
    ];
    // S04: the guard flees the blast, running away from the powder house
    // (east, x +2.2) toward the west (x decreases). Round 2: path pulled
    // in (x 1.0 - 1.2 x glide, z -0.3); batch 2 he ran at the left frame
    // edge, small and cut.
    case 4: return [{ role: "penjaga", pose: "run", x: 0.55 - 1.0 * glide(u), y: 0, z: 0.35, scale: 1.12 }]; // batch 7: bigger, run reads
    // S05: Brandes runs left to right toward the library (Continuity
    // Bible: gerbang timur ke perpustakaan barat, selalu kiri ke kanan);
    // the guard runs the opposite way in the background.
    case 5: return [
      { role: "brandes", pose: "run", x: -1.3 + 2.2 * glide(u), y: 0, z: 0.15, scale: 1.15 }, // batch 7: bigger
      { role: "penjaga", pose: "run", x: -0.1 - 1.3 * glide(u), y: 0, z: -1.7, scale: 0.72, mirror: true }, // batch 7: far background, no ghost face
    ];
    // S06: Brandes runs in through the library door from the left.
    case 6: return [{ role: "brandes", pose: "run", x: -1.2 + 0.8 * glide(u), y: 0, z: -0.5, scale: 1.05 }];
    // S07: Brandes in the middle of the racks, hugging the lontar stack;
    // two KNIL keep their distance outside the door in the background.
    case 7: return [
      { role: "brandes", pose: "carry", x: 0, y: 0, z: 0, scale: 1.1 },
      { role: "knil", pose: "stand", x: -0.85, y: 0, z: -1.2, scale: 0.9 },
      { role: "knil", pose: "stand", x: 0.85, y: 0, z: -1.2, scale: 0.9 },
    ];
    // S08: Brandes carries the stack out toward the saved rack (right).
    case 8: return [{ role: "brandes", pose: "carry", x: -0.8 + 1.2 * glide(u), y: 0, z: 0, scale: 1.1 }];
    // S09: Brandes stands by the saved rack, lifting one lontar (lift pose,
    // right arm points up; the 3D lontar sits at the pointing hand).
    case 9: return [{ role: "brandes", pose: "lift", x: 0.3, y: 0, z: -0.5, scale: 1.1 }];
    // S10: Prapanca writes at the small balai (left of the courtyard);
    // the king is small in the far background.
    case 10: return [
      { role: "prapanca", pose: "write", x: -0.85, y: 0, z: 0.05, scale: 1.18 }, // batch 7: writing centre
      { role: "raja", pose: "stand", x: 1.2, y: 0, z: -1.6, scale: 0.8 },
    ];
    // S11a/S11b RESTAGING batch 5 (wowo ganti pendekatan): twist as a
    // real scene. S11a Prapanca lifts the lontar under the 1365 plate;
    // S11b same framing, Artha lifts the same lontar under 1740 with
    // Brandes as witness. The person + year swap on the cut is the twist.
    case 11: return [{ role: "prapanca", pose: "lift", x: -0.1, y: 0, z: -0.3, scale: 1.1 }];
    case 12: return [
      { role: "artha", pose: "lift", x: -0.35, y: 0, z: -0.3, scale: 1.05 },
      { role: "brandes", pose: "stand", x: 0.82, y: 0, z: -0.45, scale: 0.95 },
    ];
    // S13: Artha copies at the low desk.
    case 13: return [{ role: "artha", pose: "write", x: 0, y: 0, z: 0.1, scale: 1.15 }]; // batch 7
    // S14: Artha stands at the right end of the timeline, by the finished copy.
    // Round 2: pulled in to (0.75, 0, -0.3); batch 2 he was half out of
    // frame right (x 1.0, z -0.3, frame edge ~x 1.13 at that depth).
    case 14: return [{ role: "artha", pose: "stand", x: -0.6, y: 0, z: -0.35, scale: 1.08 }]; // batch 7: off the left edge
    // S16: the generic king stands at the ceremony hall.
    case 16: return [{ role: "raja", pose: "stand", x: -0.15, y: 0, z: 0.1, scale: 1.28 }]; // batch 7
    // S17: Brandes lifts the saved lontar to the morning light (payoff).
    // Round 2: x 0.2 -> 0.35 (batch 2 his wide hat was cut at the left
    // frame edge, head at x 0.2, frame edge ~x -0.10).
    case 17: return [{ role: "brandes", pose: "lift", x: 0.02, y: 0, z: 0, scale: 1.12 }]; // batch 7: lontar inside right edge
    // S19: the librarian stands right of the etalase, hands open toward it.
    // Round 2: pulled in to (0.85, 0, -0.4); batch 2 he was half out of
    // frame right (x 1.1, z -0.6, frame edge ~x 1.13 at that depth).
    case 19: return [{ role: "pustakawan", pose: "welcome", x: 0.48, y: 0, z: -0.3, scale: 1.12 }]; // batch 7
    default: return [];
  }
};

/** Idle breathing: a slow scale pulse (about one breath per 3 s, plus or
 *  minus 0.8 percent), so a standing character is never a frozen cutout.
 *  The scale lives on the Place (not the pool key), so breathing never
 *  re-renders the canvas. */
export const breathe = (f: number, seed: number) => 1 + 0.008 * Math.sin((f / 30) * (Math.PI * 2 / 3) + seed);

// ---------------- locked phases (frame offsets from shot start, locked_table.json) ----------------
/** 0..1 explosion phase (S04): the powder-house blast grows f311-337 (offsets 9-35, kata gudang sampai meledak,). */
export const explosionPhase = (f: number): number => {
  const s = shotAt(f);
  if (s.id !== 4) return 0;
  return smooth((f - (s.a + 9)) / 26);
};
/** 0..1 fade phase (S11b): the original 1365 lontar fades out f1040-1146 (offsets 11-117, kata naskah sampai Prapanca.). Split S11 2026-12-11: fade pindah dari S11 lama ke S11b. */
export const fadePhase = (f: number): number => {
  const s = shotAt(f);
  if (s.id !== 12) return 0;
  return smooth((f - (s.a + 11)) / 106);
};
/** 0..1 gold phase (S15): the gold shimmer walks Sumatra to Papua f1421-1535 (offsets 14-128, kata Di sampai Papua,). */
export const goldPhase = (f: number): number => {
  const s = shotAt(f);
  if (s.id !== 15) return 0;
  return smooth((f - (s.a + 14)) / 114);
};
/** 0..1 return phase (S18): the gold return line draws f1756-1815 (offsets 11-70, after the 11-frame silence). */
export const returnPhase = (f: number): number => {
  const s = shotAt(f);
  if (s.id !== 18) return 0;
  return smooth((f - (s.a + 11)) / 59);
};

// ---------------- camera (one gliding camera per shot) ----------------
// Per-shot camera move: start and end pose, each a fixed triple
// (position x, y, z; look-at x, y, z; roll deg; fov). The framing only
// changes with the hard cut at the next shot boundary (OLD LAW).
// Camera scale follows the VOC world: characters are ~1.85 m tall at
// z 0, cameras at z 3.4-11, look y 1.0-1.35. The 2 * jarak * tan(fov/2)
// * (9/16) rule keeps text and cards inside the frame (VOC batch 1
// lesson: text was cut because the plane was wider than the frustum).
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
/** push-in factor since f0: the subject grows ~rate per frame (rate 0 = frozen) */
export const pushK = (f: number, f0: number, rate: number) => Math.exp(-rate * Math.max(0, f - f0));
/** dolly push: camera slides toward the look point by factor k */
export const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });

/** one gliding camera per shot: glide from start Cam to end Cam across the shot */
const move = (a: number, b: number, start: Cam, end: Cam): Key[] => [
  { f: a, s: () => start },
  { f: a, dur: b - a, s: () => end },
];

// Environment anchors (world.ts): every environment is its own group at the
// origin, gated visible per shot in world.ts update(); the cameras below are
// framed per environment, not per world position. The lontar close-up prop
// sits at (0, 1.15, 0.8) in S01/S02; the library door is at (-2, 1.2, -1.5);
// the saved rack is at (1.4, 0, -2.5); the map table centre is (0, 0.26, -1.5);
// the etalase is at (0, 0.9, -1).
const CAMS: Record<number, Key[]> = {
  // S01 hook: close on the lontar in the hand, the burning puri behind it.
  1: move(0, 111, { pos: [0.16, 1.5, 2.95], look: [0, 1.1, 0.3], fov: 44, roll: 0 }, { pos: [0.1, 1.46, 2.75], look: [0, 1.1, 0.3], fov: 44, roll: 0 }), // batch 7: closer, cut empty floor
  // S02: push-in further on the lontar, the capital vision above it.
  // Round 2: look y 1.25 -> 1.35 (the vision was lowered to y 1.8,
  // so the camera looks up a little more to keep it in frame).
  2: move(111, 204, { pos: [0.1, 1.52, 2.9], look: [0, 1.36, 0.1], fov: 43, roll: 0 }, { pos: [0.06, 1.48, 2.7], look: [0, 1.36, 0.1], fov: 43, roll: 0 }), // batch 7: closer
  // S03: tracking right with the KNIL soldiers at the gate.
  3: move(204, 302, { pos: [-2.2, 1.5, 4.6], look: [-0.4, 1.25, -2], fov: 48, roll: 0 }, { pos: [0.4, 1.5, 4.6], look: [0.6, 1.25, -2], fov: 48, roll: 0 }),
  // S04: pull-out as the powder house explodes (east, x 2.2).
  4: move(302, 397, { pos: [0.35, 1.55, 4.35], look: [0.95, 1.12, -2], fov: 50, roll: 0 }, { pos: [0.35, 1.7, 5.0], look: [0.95, 1.12, -2], fov: 50, roll: 0 }), // batch 7: closer, cut sky/floor
  // S05: tracking right with Brandes running to the library.
  5: move(397, 437, { pos: [-1.7, 1.42, 3.3], look: [-0.35, 1.18, -1.5], fov: 47, roll: 0 }, { pos: [0.35, 1.42, 3.3], look: [0.75, 1.18, -1.5], fov: 47, roll: 0 }), // batch 7: closer
  // S06: push-in on the library door (left), Brandes running in.
  6: move(437, 518, { pos: [-1.1, 1.35, 3.3], look: [-1.1, 1.25, -1.5], fov: 47, roll: 0 }, { pos: [-0.9, 1.35, 2.9], look: [-0.9, 1.25, -1.5], fov: 47, roll: 0 }),
  // S07: push-in on Brandes in the middle of the racks.
  7: move(518, 647, { pos: [0, 1.45, 4.0], look: [0, 1.2, -2], fov: 47, roll: 0 }, { pos: [0, 1.45, 3.6], look: [0, 1.2, -2], fov: 47, roll: 0 }),
  // S08: tracking right with Brandes carrying the stack to the saved rack.
  8: move(647, 751, { pos: [-2.0, 1.3, 4.0], look: [0, 1.15, -2], fov: 46, roll: 0 }, { pos: [0.2, 1.3, 3.6], look: [0.6, 1.15, -2], fov: 46, roll: 0 }),
  // S09: push-in on the raised lontar (Brandes by the saved rack; the
  // lifted lontar sits at (0.95, 1.52, -0.3), world.ts buildProps).
  9: move(751, 856, { pos: [0.25, 1.45, 3.5], look: [0.58, 1.32, -0.5], fov: 48, roll: 0 }, { pos: [0.25, 1.45, 3.25], look: [0.58, 1.32, -0.5], fov: 48, roll: 0 }),
  // S10: push-in on Prapanca writing at the small balai (left courtyard).
  10: move(856, 961, { pos: [-1.25, 1.3, 2.7], look: [-0.85, 1.02, -1.5], fov: 47, roll: 0 }, { pos: [-1.18, 1.3, 2.5], look: [-0.85, 1.02, -1.5], fov: 47, roll: 0 }), // batch 7: closer, writing is centre
  // S11a: push-in on the still-intact original lontar (setup twist).
  // Ends at z 3.2, where S11b starts, so the cut keeps the framing.
  11: move(961, 1029, { pos: [0, 1.42, 4.3], look: [0, 1.24, -0.3], fov: 46, roll: 0 }, { pos: [0, 1.4, 4.1], look: [0, 1.24, -0.3], fov: 46, roll: 0 }),
  // S11b: pull-out as the original lontar fades (cold light, no fire).
  12: move(1029, 1151, { pos: [0, 1.4, 4.1], look: [0, 1.24, -0.3], fov: 46, roll: 0 }, { pos: [0, 1.42, 4.35], look: [0, 1.24, -0.3], fov: 46, roll: 0 }),
  // S13: push-in on the copying desk (Artha, low desk, dusk).
  13: move(1151, 1322, { pos: [0, 1.32, 2.5], look: [0, 0.78, -0.5], fov: 45, roll: 0 }, { pos: [0, 1.32, 2.3], look: [0, 0.78, -0.5], fov: 45, roll: 0 }), // batch 7: closer, subject above subtitle zone
  // S14: tracking right with the gold arrow on the timeline (1365 to 1740).
  14: move(1322, 1407, { pos: [-1.25, 1.32, 3.6], look: [-0.1, 1.2, -1.2], fov: 48, roll: 0 }, { pos: [0.15, 1.32, 3.6], look: [0.3, 1.2, -1.2], fov: 48, roll: 0 }), // batch 7: closer
  // S15: top-down over the Nusantara map, tracking right with the gold shimmer.
  // Round 2: camera down to y 4.5, z 2.0, fov 45, pan lookX -1.5 -> 1.5
  // (batch 2 the map was a thin band ~25% of frame height with ~75%
  // empty sea; mid-frame now sits on the map centre, SUMATRA at the
  // start, PAPUA at the end).
  15: move(1407, 1543, { pos: [-0.35, 2.02, 4.05], look: [0, 1.95, -2.2], fov: 46, roll: 0 }, { pos: [0.35, 1.98, 3.9], look: [0, 1.95, -2.2], fov: 46, roll: 0 }), // batch 7: panel fills frame
  // S16: push-in on the king at the ceremony hall.
  16: move(1543, 1623, { pos: [0, 1.5, 3.55], look: [0, 1.34, -2.5], fov: 47, roll: 0 }, { pos: [0, 1.5, 3.35], look: [0, 1.34, -2.5], fov: 47, roll: 0 }), // batch 7: closer
  // S17: push-in on the saved lontar in the morning light, then rest.
  // The lifted lontar sits at (0.95, 1.52, 0.2), world.ts buildProps.
  // Round 2: look left and down (0.45, 1.15) and camera pulled back
  // (batch 2 Brandes' head was cut at the left edge and his feet at
  // the bottom).
  17: move(1623, 1745, { pos: [0.05, 1.4, 3.4], look: [0.12, 1.18, 0], fov: 45, roll: 0 }, { pos: [0.05, 1.4, 3.2], look: [0.12, 1.18, 0], fov: 45, roll: 0 }), // batch 7: closer + look left, lontar in frame
  // S18: top-down over the map again, tracking the gold return line.
  // Round 2: camera down to y 4.5, z 2.0, fov 45, pan lookX 1.2 -> -1.2
  // following the return line from Bali back to Jakarta.
  18: move(1745, 1827, { pos: [0.3, 2.02, 4.1], look: [0, 1.95, -2.2], fov: 46, roll: 0 }, { pos: [-0.25, 1.98, 3.9], look: [0, 1.95, -2.2], fov: 46, roll: 0 }), // batch 7: panel fills frame
  // S19: push-in on the etalase, then rest (end card + CTA).
  // Round 2: camera closer (z 4.0/3.6 -> 3.5/3.2) and look right
  // (batch 2 the frame was ~59% empty white wall/floor and the
  // librarian was half out of frame right).
  19: move(1827, 1972, { pos: [0, 1.45, 3.55], look: [0.18, 1.22, -1], fov: 47, roll: 0 }, { pos: [0, 1.45, 3.35], look: [0.18, 1.22, -1], fov: 47, roll: 0 }), // batch 7: closer, cut wall/carpet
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
 *  Focus tracks the shot subject; close-ups focus the character head or the
 *  prop, wide shots focus the gate or the town. */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 6, focus: () => [0, 1.15, 0.8] }, // S01 lontar in hand
  { f: 111, cInf: 6, focus: () => [0, 1.25, 0.4] }, // S02 lontar + vision
  { f: 204, cInf: 5, focus: () => [0, 1.2, -2] }, // S03 gate
  { f: 302, cInf: 5, focus: () => [2.2, 0.8, -2] }, // S04 powder house blast
  { f: 397, cInf: 6, focus: () => [0, 1.4, 0] }, // S05 Brandes face (running)
  { f: 437, cInf: 6, focus: () => [-0.8, 1.4, -0.5] }, // S06 Brandes at the door
  { f: 518, cInf: 6, focus: () => [0, 1.5, 0] }, // S07 Brandes face
  { f: 647, cInf: 5, focus: () => [0, 1.2, -1] }, // S08 Brandes carrying
  { f: 751, cInf: 6, focus: () => [0.95, 1.5, -0.3] }, // S09 raised lontar
  { f: 856, cInf: 6, focus: () => [-0.9, 1.1, -0.3] }, // S10 Prapanca face
  { f: 961, cInf: 5, focus: () => [0.2, 1.4, -0.3] }, // S11a Prapanca + lontar
  { f: 1029, cInf: 5, focus: () => [0.1, 1.4, -0.3] }, // S11b Artha + lontar
  { f: 1151, cInf: 6, focus: () => [0, 0.9, 0] }, // S13 Artha face
  { f: 1322, cInf: 5, focus: () => [0, 1.0, -1] }, // S14 timeline
  { f: 1407, cInf: 3, focus: () => [0, 1.9, -2.2] }, // S15 relief map panel
  { f: 1543, cInf: 6, focus: () => [0, 1.6, 0] }, // S16 king face
  { f: 1623, cInf: 6, focus: () => [0.9, 1.5, 0.2] }, // S17 saved lontar
  { f: 1745, cInf: 3, focus: () => [0, 1.9, -2.2] }, // S18 relief map panel
  { f: 1827, cInf: 5, focus: () => [0, 1.1, -1] }, // S19 etalase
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
