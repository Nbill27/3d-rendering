// Our own flat 2D cartoon cast (riflemen, officer, townsfolk, kid, parent) + 2D effects, drawn on a canvas.
// Construction v2 (characters.md, our own cast): superellipse heads (pointed crown 1.75 / full jaw 2.3, chin taper,
// seeded side bulge + tilt), bean torsos, single-stroke limbs with ink-dot hands, a thick-thin plum outline weighted
// away from the light, soft painted crescents, deadpan lidded eyes, no blush, no catchlights.
// Design space 600 x 1000 units (soles at y = 975); the canvas transform scales it.
export const INK = "#241726";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
type C3 = [number, number, number];
const SH_SKIN: C3 = [0.96, 0.86, 0.84]; // measured shadow/lit ratio on skin heads
const SH_CLOTH: C3 = [0.64, 0.66, 0.74]; // torsos: lit side -> far side ~0.65
const SH_FELT: C3 = [0.62, 0.62, 0.7];

export type Build = "adult" | "stout" | "kid";
export type Outfit = {
  jacket: string; pants: string; boots: string; hat?: string | null; belt?: string | null; buttons?: string; rifle?: boolean;
  sash?: string; sword?: boolean; moustache?: string; skin?: string; head?: number; cap?: string; hair?: string; dress?: string;
  // Ujangkeju (fix round batch 1e): noButtons suppresses the 4 centre buttons where the
  // KDM text / checks go; checks draws the tetangga checkered grid clipped to the torso
  // blob; chestText draws text (KDM) on the chest, clipped to the torso blob like the buttons.
  // Ujangkeju (fix round batch 1f): chestKdm draws the full KDM shirt chest (big orange
  // "KDM", white "SILIWANGI", white sitting tiger with orange stripes), clipped to the
  // torso blob; it replaces chestText for Ujangkeju (the single-string mechanism cannot
  // draw three elements). chestText stays for compat, nothing sets it now.
  noButtons?: boolean; checks?: boolean; chestText?: string; chestTextCol?: string; chestKdm?: boolean;
  build?: Build; cloth?: boolean; // cloth: white cloth held over nose + mouth (smoke protection)
  scar?: boolean; // Singhasari: red gash + stitches on the cheek (CHAR_MENGCHI, Yuan Shi record)
  beard?: string; // Majapahit: grey beard under the mouth (CHAR_GAJAHMADA, the old Mahapatih)
  hatCol?: string; // Majapahit: colour of the udeng / sorban headcloth (hat "udeng", "udeng_tall", "sorban")
  headlamp?: boolean; // Ijen: a real headlamp on the cap forehead (CHAR_TURIS_IJEN). Without it the
  // cap peak + shading read as dark sunglasses across the eyes (S12, fix 8).
};
type P2 = [number, number];

const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const mul = (c: string, m: C3) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c: string, k: number) => mul(c, [k, k, k]);
export const mix = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
/** deterministic per-character random in [0, 1) */
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const rotAbout = (q: P2, a: number, c: P2): P2 => rotPts([q], a, c[0], c[1])[0];
const lerp2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** smooth curve from a through (near) k to b, as a polyline */
const curve = (a: P2, k: P2, b: P2, n = 10): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

export const RIFLEMAN: Outfit = { jacket: "#357650", pants: "#3d4440", boots: INK, hat: "shako", belt: "#f1efe6", buttons: "#d9dde0", rifle: true };
export const OFFICER: Outfit = { ...RIFLEMAN, hat: "shako_tall", buttons: "#e8c45a", sash: "#c0353a", sword: true, moustache: "#4a3020", rifle: false, belt: null, build: "stout" };
export const KID: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid" };
export const PARENT: Outfit = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a" };
export const SKINS = [SKIN, "#f5c9a0", "#ecd0b6", "#c99067"];

// ---------------- Papua Selatan cast (CHARACTER_BIBLE, locked colours) ----------------
export const PAPUA_SKIN = "#8A5A3B";
/** CHAR_WARGA_1: deep-blue shirt, straw farmer's cap, stockier build - Konda look (differentiation
 *  pass, 2026-12-02): the old green shirt + black hair was the SAME villager as Papua. Blue reads
 *  against green forest and orange fire; the cap + stout build make him a different person. */
export const WARGA_1: Outfit = { jacket: "#2E4A7A", pants: "#3A2E26", boots: "#4A3426", skin: PAPUA_SKIN, hat: "cap", cap: "#C8A84A", hair: "#1A1A1A", build: "stout" };
/** CHAR_WARGA_2: terracotta shirt, dark pants - was the same grey shirt as the Papua villager */
export const WARGA_2: Outfit = { jacket: "#B04A2E", pants: "#2E2A26", boots: "#4A3426", skin: PAPUA_SKIN, hat: "hair", hair: "#1A1A1A" };
/** CHAR_IBU: teal top, purple long skirt - was dark-blue + brown, the same as the Papua mother */
export const IBU: Outfit = { jacket: "#2E6B5A", pants: "#4A3A4A", boots: "#4A3426", skin: PAPUA_SKIN, hat: "hair", hair: "#1A1A1A", dress: "#7A3A6B" };
/** CHAR_ANAK: red-orange shirt, dark-green pants, white cloth over nose - was yellow + blue like Papua */
export const ANAK: Outfit = { jacket: "#D94A2E", pants: "#2E4A3A", boots: "#4A3426", skin: PAPUA_SKIN, hat: "hair", hair: "#1A1A1A", build: "kid", cloth: true };
/** CHAR_PETUGAS: deeper orange-red uniform, navy pants, yellow helmet, hose - BPBD crew, kept
 *  recognisable; shade shifted from Papua's brighter orange */
export const PETUGAS: Outfit = { jacket: "#C84A1A", pants: "#2A3A4A", boots: "#1A1A1A", skin: PAPUA_SKIN, hat: "helmet" };

// ---------------- 4K cast (CHARACTER_BIBLE, locked colours) ----------------
// The narrator is an ORDINARY CITIZEN, not an official. Government appears only as background
// (office building, counter, announcement board, signs), never as a main character.
/** CHAR_NARATOR: cream shirt, slate trousers, slim adult build, black hair, no cap */
export const NARATOR: Outfit = { jacket: "#E8E0D0", pants: "#3A4A5A", boots: "#4A3426", skin: PAPUA_SKIN, hat: "hair", hair: "#1A1A1A", build: "adult" };
/** CHAR_IBU_PASAR: pink top, dark skirt, market basket prop */
export const IBU_PASAR: Outfit = { jacket: "#C85A7A", pants: "#3A3A4A", boots: "#4A3426", skin: PAPUA_SKIN, hat: "hair", hair: "#1A1A1A", dress: "#3A3A4A" };
/** CHAR_ANTRE: olive shirt, dark trousers, brown cap, holds a paper form */
export const ANTRE: Outfit = { jacket: "#5A7A3A", pants: "#2E2A26", boots: "#4A3426", skin: PAPUA_SKIN, hat: "cap", cap: "#7A5A2A", hair: "#1A1A1A" };
/** CHAR_PEKERJA: pekerja Jawa 1814, penebang pohon. FIX ROUND 1 (identitas
 *  Borobudur, wowo 2026-12-05): BUKAN lagi baju kerja oranye modern + topi
 *  (itu seragam restorator masa kini). Kain tenun cokelat tanah + udeng
 *  gelap + kapak (wave): buruh Jawa abad ke-19. */
export const PEKERJA: Outfit = { jacket: "#A88A5A", pants: "#3A3A3A", boots: "#4A3426", skin: PAPUA_SKIN, hat: "udeng", hatCol: "#4A3426", hair: "#1A1A1A" };
/** CHAR_PETUGAS_LOKET: grey-blue uniform, BACKGROUND ONLY, behind the counter, stamps slowly */
export const PETUGAS_LOKET: Outfit = { jacket: "#6A7A8A", pants: "#3A3A4A", boots: "#1A1A1A", skin: PAPUA_SKIN, hat: "hair", hair: "#1A1A1A" };

// ---------------- Singhasari cast (CHARACTER_BIBLE, locked colours) ----------------
// Skin: Jawa PAPUA_SKIN #8A5A3B; Mongol #E8C8A0 (lighter, northern origin).
export const MONGOL_SKIN = "#E8C8A0";
/** CHAR_KERTANEGARA: raja Singhasari, mahkota emas, jubah merah gelap, build stout, scale 1.08 */
export const KERTANEGARA: Outfit = { jacket: "#7A1A1A", pants: "#3A2A1A", boots: "#2A1A10", skin: PAPUA_SKIN, hat: "crown", sash: "#D9A441", sword: true, moustache: "#1A1A1A", build: "stout" };
/** CHAR_MENGCHI: utusan Mongol Meng-qi, topi Mongol berbulu, wajah dilukai (scar) */
export const MENGCHI: Outfit = { jacket: "#3A4A6A", pants: "#2E2A26", boots: "#1A1A1A", skin: MONGOL_SKIN, hat: "mongol", sash: "#C8A84A", scar: true };
/** CHAR_JAYAKATWANG: raja prajurit Kediri, zirah perunggu, helm, pedang, build stout.
 *  FIX fix-batch-2 (parent score 6, shot 13): the bronze helm read the same as the
 *  soldiers' helms, so the leader vanished in the column. He now wears a GOLD CROWN
 *  (he is a king, penguasa Daha) + scale 1.25 in the march/battle staging, so the
 *  leader reads at a glance. */
export const JAYAKATWANG: Outfit = { jacket: "#4A3A2A", pants: "#2E2A26", boots: "#1A1A1A", skin: PAPUA_SKIN, hat: "crown", sword: true, sash: "#8A2A2A", moustache: "#1A1A1A", build: "stout" };
/** CHAR_WIJAYA: Raden Wijaya muda, zirah ringan hijau, helm, pedang, ramping */
export const WIJAYA: Outfit = { jacket: "#2E6B4A", pants: "#2E2A26", boots: "#2A1A10", skin: PAPUA_SKIN, hat: "helm", sword: true };
/** CHAR_MONGOL: prajurit Mongol generik, topi Mongol, busur (rifle slot = busur) */
export const MONGOL: Outfit = { jacket: "#5A4A3A", pants: "#2E2A26", boots: "#1A1A1A", skin: MONGOL_SKIN, hat: "mongol", rifle: true };
/** CHAR_PRAJURIT_JAWA: prajurit Jawa Syailendra, zirah PERUNGGU + helm + pedang
 *  + selempang emas. FIX ROUND 1: jaket cokelat generik (#6B4A2A, sama dengan
 *  tukang/pelaut video lain) diganti perunggu #7A4A1A: prajurit perunggu Jawa
 *  abad ke-9, langsung beda dari prajurit video lain. */
export const PRAJURIT_JAWA: Outfit = { jacket: "#7A4A1A", pants: "#2E2A26", boots: "#2A1A10", skin: PAPUA_SKIN, hat: "helm", sword: true, sash: "#D9A441" };
/** CHAR_PRAJURIT_KEDIRI: penyerang Kediri, jaket abu-biru gelap + selempang merah (vs penjaga
 *  Singhasari: jaket cokelat + selempang emas) - kedua pihak harus langsung kebaca beda
 *  di frame pertempuran (fix batch 1, wowo: visual harus cocok dengan kata VO). */
export const PRAJURIT_KEDIRI: Outfit = { jacket: "#3A4A5A", pants: "#2E2A26", boots: "#2A1A10", skin: PAPUA_SKIN, hat: "helm", sword: true, sash: "#C82A2A" };

// ---------------- Majapahit cast (CHARACTER_BIBLE, locked colours) ----------------
// Aturan wowo (2026-12-03): tiap tokoh HARUS langsung bisa dibedakan: palet + penutup
// kepala + prop + ciri wajah sendiri. Tidak boleh ada dua tokoh utama yang berbagi
// kombinasi warna + penutup kepala + prop yang sama.
/** CHAR_GAJAHMADA: Mahapatih tua, paling besar (scale 1.12 di cast.ts), jubah ungu-marun,
 *  udeng tinggi marun + pita emas, JANGGUT ABU-ABU (satu-satunya tokoh berjanggut), keris. */
export const GAJAHMADA: Outfit = { jacket: "#4A2A4A", pants: "#2E2A26", boots: "#2A1A10", skin: PAPUA_SKIN, hat: "udeng_tall", hatCol: "#5A1A1A", sash: "#D9A441", sword: true, moustache: "#8A8A8A", beard: "#8A8A8A", build: "stout" };
/** CHAR_HAYAMWURUK: raja di puncak jaya, jubah merah terang + mahkota emas, kumis tipis. */
export const HAYAMWURUK: Outfit = { jacket: "#A82A2A", pants: "#3A2A1A", boots: "#2A1A10", skin: PAPUA_SKIN, hat: "crown", sash: "#D9A441", sword: true, moustache: "#1A1A1A", build: "adult" };
/** CHAR_WIKRAMA: Wikramawardhana, istana barat, BIRU = barat, mahkota emas permata biru. */
export const WIKRAMA: Outfit = { jacket: "#2E3A6A", pants: "#2E2A26", boots: "#1A1A10", skin: PAPUA_SKIN, hat: "crown", sash: "#D9A441", sword: true, moustache: "#1A1A1A", build: "stout" };
/** CHAR_WIRABHUMI: Bhre Wirabhumi, istana timur, MERAH = timur, udeng merah pendek
 *  (bukan tall, tanpa pita emas), selempang PERAK (bukan emas), kumis tebal. */
export const WIRABHUMI: Outfit = { jacket: "#6A1A1A", pants: "#2E2A26", boots: "#1A1A10", skin: PAPUA_SKIN, hat: "udeng", hatCol: "#8A1A1A", sash: "#C8CCD2", sword: true, moustache: "#1A1A1A", build: "stout" };
/** CHAR_RADENPATAH: pendiri Demak, jubah PUTIH panjang + sorban PUTIH pita hijau,
 *  tanpa senjata, tanpa kumis, ramping. Putih-hijau = Demak / pesisir. */
export const RADENPATAH: Outfit = { jacket: "#E8E4D8", pants: "#2E2A26", boots: "#2A1A10", skin: PAPUA_SKIN, hat: "sorban", hatCol: "#E8E4D8", sash: "#2E6B4A", dress: "#E8E4D8" };
/** CHAR_TRENGGANA: Sultan Demak, jubah + sorban HIJAU GELAP pita emas, pedang, kumis.
 *  Bedakan dari Raden Patah: hijau gelap (bukan putih) + pedang + kumis + stout. */
export const TRENGGANA: Outfit = { jacket: "#1E5A3A", pants: "#2E2A26", boots: "#1A1A10", skin: PAPUA_SKIN, hat: "sorban", hatCol: "#1E5A3A", sash: "#D9A441", sword: true, moustache: "#1A1A1A", build: "stout" };
/** CHAR_PRAJURIT_MAJAPAHIT: penjaga istana Trowulan, zirah merah-bata + helm + selempang emas. */
export const PRAJURIT_MAJAPAHIT: Outfit = { jacket: "#8A2A20", pants: "#2E2A26", boots: "#2A1A10", skin: PAPUA_SKIN, hat: "helm", sword: true, sash: "#D9A441" };
/** CHAR_PRAJURIT_BARAT: kubu Wikramawardhana, zirah biru + helm + selempang emas. */
export const PRAJURIT_BARAT: Outfit = { jacket: "#2E3A6A", pants: "#2E2A26", boots: "#1A1A10", skin: PAPUA_SKIN, hat: "helm", sword: true, sash: "#D9A441" };
/** CHAR_PRAJURIT_TIMUR: kubu Wirabhumi, zirah merah + helm + selempang perak. */
export const PRAJURIT_TIMUR: Outfit = { jacket: "#6A1A1A", pants: "#2E2A26", boots: "#1A1A10", skin: PAPUA_SKIN, hat: "helm", sword: true, sash: "#C8CCD2" };
/** CHAR_PRAJURIT_DEMAK: pasukan Demak, tunik putih + kopiah putih + selempang hijau. */
export const PRAJURIT_DEMAK: Outfit = { jacket: "#E8E4D8", pants: "#2E2A26", boots: "#1A1A10", skin: PAPUA_SKIN, hat: "cap", cap: "#FFFFFF", sword: true, sash: "#2E6B4A" };
/** CHAR_PEJABAT: pejabat istana (dewan tiga orang, shot 10): jubah dasar ungu + udeng
 *  cokelat, tanpa senjata. Dipakai dengan 3 varian warna jaket di cast.ts. */
export const PEJABAT: Outfit = { jacket: "#5A3A6A", pants: "#2E2A26", boots: "#2A1A10", skin: PAPUA_SKIN, hat: "udeng", hatCol: "#4A3426" };

// ---------------- Ratu Shima cast (CHARACTER_BIBLE, locked colours) ----------------
// Aturan wowo (2026-12-03): tiap tokoh HARUS langsung bisa dibedakan: palet + penutup
// kepala + prop + ciri wajah sendiri. Kalingga abad ke-7: batu pasir + kayu + ijuk,
// BUKAN bata merah Majapahit. Cast Majapahit/Singhasari TIDAK dipakai sebagai tokoh
// utama di sini (hanya WARGA_1/WARGA_2/IBU/PRAJURIT_JAWA untuk kerumunan dan latar).
/** CHAR_SHIMA: Ratu Shima, ratu Kalingga (674-695). Satu-satunya tokoh PEREMPUAN:
 *  jubah ungu tua + rok panjang + selendang emas + MAHKOTA EMAS TINGGI (permata merah),
 *  tanpa pedang, ekspresi stern/dingin. Scale 1.08 di cast.ts. */
export const SHIMA: Outfit = { jacket: "#4A2440", pants: "#2E2A26", boots: "#2A1A10", skin: PAPUA_SKIN, hat: "crown", sash: "#D9A441", dress: "#4A2440" };
/** CHAR_PANGERAN: Putra Mahkota Narayana, anak kandung Shima. Satu-satunya tokoh HIJAU
 *  ZAMRUD muda: tunik hijau zamrud + ikat kepala emas (udeng) + keris di pinggang,
 *  tanpa kumis. Scale 1.00, paling ramping di antara tokoh utama. */
export const PANGERAN: Outfit = { jacket: "#1E6B4A", pants: "#2E2A26", boots: "#2A1A10", skin: PAPUA_SKIN, hat: "udeng", hatCol: "#D9A441", sword: true };
/** CHAR_RAJAARAB: raja Arab, raja asing penguji kejujuran Kalingga. Satu-satunya tokoh
 *  BERJANGGUT HITAM + sorban putih besar + putih-emas. Jubah luar emas (jaket emas)
 *  di atas jubah putih panjang (dress putih). PALING BESAR, scale 1.12 di cast.ts. */
export const RAJAARAB: Outfit = { jacket: "#C8A84A", pants: "#2E2A26", boots: "#2A1A10", skin: PAPUA_SKIN, hat: "sorban", hatCol: "#E8E4D8", sash: "#D9A441", dress: "#E8E4D8", beard: "#1A1A1A", build: "stout" };
/** CHAR_MENTERI (tiga orang, shot 16): para menteri Kalingga. Udeng cokelat + tanpa
 *  senjata, tiga varian warna jaket supaya ketiganya tidak kembar. */
export const MENTERI_1: Outfit = { jacket: "#2E5A5A", pants: "#2E2A26", boots: "#2A1A10", skin: PAPUA_SKIN, hat: "udeng_tall", hatCol: "#6A1A1A", sash: "#D9A441" };
export const MENTERI_2: Outfit = { jacket: "#6A4A2A", pants: "#2E2A26", boots: "#2A1A10", skin: PAPUA_SKIN, hat: "udeng", hatCol: "#4A3426" };
export const MENTERI_3: Outfit = { jacket: "#5A3A6A", pants: "#2E2A26", boots: "#2A1A10", skin: PAPUA_SKIN, hat: "udeng", hatCol: "#4A3426" };

// ---- Keumalahayati (Aceh, 1599): new cast, CHARACTER_BIBLE.md ----
// MALAHAYATI: Laksamana Keumalahayati. Satu-satunya tokoh JILBAB MARUN + selendang
// emas + rencong (sword: true, bilah luk bergelombang engine dibaca sebagai rencong).
// Scale 1.08 di cast.ts.
export const MALAHAYATI: Outfit = { jacket: "#7A1A2A", pants: "#2E2A26", boots: "#2A1A10", skin: PAPUA_SKIN, hat: "jilbab", hatCol: "#7A1A2A", sash: "#D9A441", dress: "#7A1A2A", sword: true };
// INONG BALEE: pasukan para janda. Jilbab + baju tiga warna supaya tidak kembar;
// tanpa selendang emas (hanya Malahayati), rencong di pinggang.
export const INONG_1: Outfit = { jacket: "#2E6B5A", pants: "#2E2A26", boots: "#2A1A10", skin: PAPUA_SKIN, hat: "jilbab", hatCol: "#2E6B5A", dress: "#2E6B5A", sword: true };
export const INONG_2: Outfit = { jacket: "#2E4A2A", pants: "#2E2A26", boots: "#2A1A10", skin: PAPUA_SKIN, hat: "jilbab", hatCol: "#2E4A2A", dress: "#2E4A2A", sword: true };
export const INONG_3: Outfit = { jacket: "#6A4A2A", pants: "#2E2A26", boots: "#2A1A10", skin: PAPUA_SKIN, hat: "jilbab", hatCol: "#6A4A2A", dress: "#6A4A2A", sword: true };
// SULTAN: Sultan Alauddin Riayat Syah. Sorban putih besar + janggut ABU-ABU (sudah tua),
// jubah putih-emas. PALING BESAR, scale 1.12 di cast.ts.
export const SULTAN: Outfit = { jacket: "#C8A84A", pants: "#2E2A26", boots: "#2A1A10", skin: PAPUA_SKIN, hat: "sorban", hatCol: "#E8E4D8", sash: "#D9A441", dress: "#E8E4D8", beard: "#8A8A8A", build: "stout" };
// CORNELIS (Borobudur): H.C. Cornelius, insinyur Raffles 1814. FIX ROUND 1:
// BUKAN komandan Belanda bersenjata (versi Keumalahayati: jaket biru gelap +
// selempang putih + pedang + stout). Insinyur kolonial: jas abu-biru pudar +
// topi lebar + kumis, TANPA pedang/selempang, memegang peta (cast.ts hold).
// Siluet sama sekali beda dari prajurit: topi lebar + jas panjang, bukan helm.
export const CORNELIS: Outfit = { jacket: "#4A5A6A", pants: "#2E2A26", boots: "#1A1A10", skin: PAPUA_SKIN, hat: "widebrim", hatCol: "#2E2A26", moustache: "#1A1A1A" };
// FREDERIK: Frederik de Houtman, adik Cornelis. Biru muda + topi lebar cokelat,
// tanpa kumis, lebih muda dan lebih kecil dari kakaknya.
export const FREDERIK: Outfit = { jacket: "#4A5A7A", pants: "#2E2A26", boots: "#1A1A10", skin: PAPUA_SKIN, hat: "widebrim", hatCol: "#4A3426", sword: true };
// DAVIS: John Davis, navigator Inggris (sumber sezaman 1599). Janggut cokelat pendek +
// jaket cokelat + topi lebar, tanpa pedang (dia penulis jurnal, bukan petarung).
export const DAVIS: Outfit = { jacket: "#6A4A2A", pants: "#2E2A26", boots: "#2A1A10", skin: PAPUA_SKIN, hat: "widebrim", hatCol: "#3A2A1A", beard: "#6A4A2A" };
// PELAUT: pelaut Belanda generik (latar geladak). Topi lebar/cap gelap + jaket dingin.
export const PELAUT_1: Outfit = { jacket: "#3A4A5A", pants: "#2E2A26", boots: "#1A1A10", skin: PAPUA_SKIN, hat: "widebrim", hatCol: "#2E2A26" };
export const PELAUT_2: Outfit = { jacket: "#5A4A3A", pants: "#2E2A26", boots: "#1A1A10", skin: PAPUA_SKIN, hat: "cap", cap: "#2E2A26" };
// RAKYAT ACEH: laki-laki kampung, songkok hitam + baju warna tanah.
export const RAKYAT_ACEH: Outfit = { jacket: "#B04A2E", pants: "#2E2A26", boots: "#4A3426", skin: PAPUA_SKIN, hat: "cap", cap: "#1A1A1A" };
// IBU ACEH: perempuan kampung, jilbab warna tanah pudar, tanpa rencong.
export const IBU_ACEH: Outfit = { jacket: "#8A6A5A", pants: "#4A3A4A", boots: "#4A3426", skin: PAPUA_SKIN, hat: "jilbab", hatCol: "#8A6A5A", dress: "#5A6A4A" };

// ---- BOROBUDUR outfits (CHARACTER_BIBLE.md) ----
// IDENTITAS BOROBUDUR (wowo 2026-12-05): tiap tokoh HARUS langsung bisa
// dibedakan dari tokoh video lain (Ratu Shima / Keumalahayati / Majapahit):
// palet + penutup kepala + prop + ciri wajah sendiri. Aturan lama (cokelat
// generik #6A4A2A / #5A4A3A / #6B5A4A) membuat tukang Borobudur bisa ditukar
// dengan menteri Kalingga, pelaut Aceh, atau prajurit Singhasari. Palet baru:
// INDIGO + krem + merah (tukang), HIJAU HUTAN + udeng tinggi + ikat emas
// (pemahat master), BIRU + KAIN MERAH + emas (Samaratungga), MARUN ANGGUR +
// emas (Sindok), PERUNGGU + helm (pengawal), PUTIH kolonial (Raffles),
// ABU-BIRU insinyur (Cornelius), TENUN cokelat (pekerja 1814), ORANYE-MERAH
// + helm kuning (restorator modern). Tidak ada dua tokoh utama yang berbagi
// kombinasi warna + penutup kepala + prop yang sama.
// SAMARATUNGGA: Raja Syailendra 825. Biru tua + KAIN MERAH + mahkota + sash
// emas + ikat pinggang emas + kancing emas + pedang, stout. Beda dari
// MPU_SINDOK: biru + merah vs marun; beda dari WIKRAMA (Majapahit, biru +
// celana gelap tanpa emas): kain merah + ikat/kancing emas.
export const SAMARATUNGGA: Outfit = { jacket: "#1E3A6A", pants: "#6A1A1A", boots: "#2A1A10", skin: PAPUA_SKIN, hat: "crown", sash: "#D9A441", belt: "#D9A441", buttons: "#D9A441", sword: true, moustache: "#1A1A1A", build: "stout" };
// MPU_SINDOK: raja 928, pindah ibu kota. MARUN ANGGUR + mahkota + sash emas +
// ikat pinggang emas + kancing emas + pedang, stout. Beda dari SAMARATUNGGA:
// marun vs biru + merah. Beda dari SHIMA (ungu #4A2440): marun anggur, lebih
// gelap dan lebih merah.
export const MPU_SINDOK: Outfit = { jacket: "#5A1A2A", pants: "#2E2A26", boots: "#2A1A10", skin: PAPUA_SKIN, hat: "crown", sash: "#D9A441", belt: "#D9A441", buttons: "#D9A441", sword: true, moustache: "#1A1A1A", build: "stout" };
// PEMBANGUN_1: tukang batu pemahat kasar. INDIGO (celup nila Jawa) + udeng
// KREM + selempang MERAH, prop hammer. Indigo + krem + merah: tidak ada di
// video lain (tukang lain semua cokelat).
export const PEMBANGUN_1: Outfit = { jacket: "#2E3A5A", pants: "#2E2A26", boots: "#4A3426", skin: PAPUA_SKIN, hat: "udeng", hatCol: "#D8C8A8", sash: "#A83A2A" };
// PEMBANGUN_2: tukang batu pengangkut. TERAKOTA (tanah liat bakar) + udeng
// cokelat gelap, prop hammer. Beda dari PEMBANGUN_1: terakota vs indigo,
// tanpa selempang merah.
export const PEMBANGUN_2: Outfit = { jacket: "#A85A2E", pants: "#2E2A26", boots: "#4A3426", skin: PAPUA_SKIN, hat: "udeng", hatCol: "#3A2A1A" };
// PEMAHAT: pengukir relief, master artisan. HIJAU HUTAN + UDENG TINGGI krem +
// kumis + IKAT PINGGANG EMAS, prop hammer. Udeng tinggi + ikat emas =
// penanda master (bukan tukang biasa); hijau hutan beda dari indigo/terakota.
export const PEMAHAT: Outfit = { jacket: "#2E4A2A", pants: "#2E2A26", boots: "#4A3426", skin: PAPUA_SKIN, hat: "udeng_tall", hatCol: "#D8C8A8", belt: "#D9A441", moustache: "#1A1A1A" };
// SEJARAWAN_1: sejarawan tua, jaket hijau zaitun + udeng abu-abu + janggut abu-abu,
// prop "form" (gulungan naskah).
export const SEJARAWAN_1: Outfit = { jacket: "#4A5A3A", pants: "#2E2A26", boots: "#2A1A10", skin: PAPUA_SKIN, hat: "udeng", hatCol: "#5A5A4A", beard: "#8A8A8A" };
// SEJARAWAN_2: sejarawan tua, jaket biru kelabu + rambut abu-abu + janggut abu-abu.
export const SEJARAWAN_2: Outfit = { jacket: "#3A4A5A", pants: "#2E2A26", boots: "#2A1A10", skin: PAPUA_SKIN, hat: "hair", hair: "#8A8A8A", beard: "#8A8A8A" };
// RAFFLES: Sir Thomas Stamford Raffles 1814, setelan putih + topi lebar putih +
// kumis + ikat pinggang kulit gelap, kulit lebih terang (MONGOL_SKIN). Siluet
// kolonial: putih + topi lebar, sama sekali beda dari tokoh Jawa. Beda dari
// CORNELIS: putih vs abu-biru, ikat pinggang vs tanpa ikat.
export const RAFFLES: Outfit = { jacket: "#E8E4D8", pants: "#E8E4D8", boots: "#4A3426", skin: MONGOL_SKIN, hat: "widebrim", hatCol: "#E8E4D8", belt: "#3A2A1A", moustache: "#1A1A1A" };

// ---- CANDI SUKUH outfits (CHARACTER_BIBLE.md) ----
// IDENTITAS SUKUH (wowo 2026-12-05): tiap tokoh HARUS langsung bisa dibedakan
// dari tokoh video lain (Ratu Shima / Keumalahayati / Majapahit / Borobudur):
// palet + penutup kepala + prop + ciri wajah sendiri. Sukuh adalah candi akhir
// Majapahit yang kasar dan aneh, dibangun bukan oleh keraton tapi diduga kubu
// oposisi Kediri, dengan tukang desa (bukan tukang batu keraton). Jadi
// karakternya harus terbaca DESA dan KASAR, bukan istana yang rapi. Palet baru:
// SLATE + selempang KARAT (tukang), KULIT KAYU + IKAT KEPALA MERAH + ikat emas
// (pemahat master desa), MERAH TUA + UDENG HITAM + selempang emas + keris
// (bangsawan Kediri), KHAKI + TOPI RIMBA + buku catatan (arkeolog modern).
// Tidak ada dua tokoh utama yang berbagi kombinasi warna + penutup kepala +
// prop yang sama.
// PEMBANGUN_SUKUH_1: tukang batu desa. SLATE (abu-biru gelap) + ikat kepala
// GELAP + selempang KARAT, prop hammer. Beda dari PEMBANGUN_SUKUH_2: slate +
// karat vs krem + cokelat. Beda dari tukang Borobudur (indigo/terakota/hijau
// hutan): slate, bukan indigo.
export const PEMBANGUN_SUKUH_1: Outfit = { jacket: "#4A4A52", pants: "#2E2A26", boots: "#4A3426", skin: PAPUA_SKIN, hat: "udeng", hatCol: "#2A2A2A", sash: "#A83A1A" };
// PEMBANGUN_SUKUH_2: tukang batu desa. KREM TAK BERWARNA + ikat kepala GELAP +
// selempang COKELAT TUA, prop hammer. Beda dari PEMBANGUN_SUKUH_1: krem +
// cokelat vs slate + karat.
export const PEMBANGUN_SUKUH_2: Outfit = { jacket: "#D8C8A8", pants: "#2E2A26", boots: "#4A3426", skin: PAPUA_SKIN, hat: "udeng", hatCol: "#2A2A2A", sash: "#4A3426" };
// PEMAHAT_SUKUH: pengukir relief, master desa. KULIT KAYU + IKAT KEPALA MERAH +
// IKAT PINGGANG EMAS, prop hammer. Ikat kepala merah + ikat emas = master desa.
// Beda dari pemahat Borobudur (hijau hutan + udeng tinggi krem + ikat emas):
// Sukuh pakai ikat kepala merah, bukan udeng tinggi.
export const PEMAHAT_SUKUH: Outfit = { jacket: "#5A3A22", pants: "#2E2A26", boots: "#4A3426", skin: PAPUA_SKIN, hat: "udeng", hatCol: "#7A1A1A", belt: "#D9A441", moustache: "#1A1A1A" };
// BANGSAWAN_KEDIRI_1: bangsawan oposisi Kediri. MERAH TUA + UDENG HITAM +
// selempang EMAS + keris (sword), build stout, scale 1.08 di cast.ts. Beda dari
// KEDIRI_2: stout + keris vs ramping + menunjuk. Beda dari Mpu Sindok (marun
// anggur + mahkota emas): Kediri pakai udeng hitam, bukan mahkota; merah tua,
// bukan marun anggur.
export const BANGSAWAN_KEDIRI_1: Outfit = { jacket: "#7A1A1A", pants: "#2E2A26", boots: "#2A1A10", skin: PAPUA_SKIN, hat: "udeng", hatCol: "#1A1A1A", sash: "#D9A441", sword: true, moustache: "#1A1A1A", build: "stout" };
// BANGSAWAN_KEDIRI_2: bangsawan oposisi Kediri. MERAH COKELAT + UDENG HITAM +
// selempang EMAS, menunjuk (point 1 di cast.ts). Beda dari KEDIRI_1: ramping +
// menunjuk vs stout + keris.
export const BANGSAWAN_KEDIRI_2: Outfit = { jacket: "#6A2A1A", pants: "#2E2A26", boots: "#2A1A10", skin: PAPUA_SKIN, hat: "udeng", hatCol: "#1A1A1A", sash: "#D9A441", moustache: "#1A1A1A" };
// ARKEOLOG_1: arkeolog modern. KHAKI lapangan + TOPI RIMBA cokelat + rambut
// abu-abu (tua), prop "form" (buku catatan). Beda dari Raffles (putih kolonial
// + topi lebar putih) dan Cornelius (abu-biru insinyur): arkeolog pakai khaki,
// bukan putih atau abu-biru. Rule (ao): prop "form" HARUS digambar lewat
// cabang lengan front:true (pelajaran SEJARAWAN_1 Borobudur: form tidak pernah
// tergambar karena kedua lengannya front:false). cast.ts memberi ARKEOLOG_1
// prop "form" tanpa point, jadi bodyFront memilih cabang prop "form" yang
// front:true dan form tergambar di depan pinggang.
export const ARKEOLOG_1: Outfit = { jacket: "#8A7A5A", pants: "#2E2A26", boots: "#4A3426", skin: PAPUA_SKIN, hat: "widebrim", hatCol: "#6A4A2A", hair: "#8A8A8A" };
// ARKEOLOG_2: arkeolog modern. KHAKI ZAITUN + TOPI RIMBA cokelat, menunjuk
// (point 1 di cast.ts). Beda dari ARKEOLOG_1: khaki zaitun vs khaki, menunjuk
// vs buku catatan.
export const ARKEOLOG_2: Outfit = { jacket: "#6A6A4A", pants: "#2E2A26", boots: "#4A3426", skin: PAPUA_SKIN, hat: "widebrim", hatCol: "#6A4A2A", hair: "#8A8A8A" };

// ---------------- Kawah Ijen cast (CHARACTER_BIBLE, locked colours) ----------------
// Aturan wowo (2026-12-03): tiap tokoh HARUS langsung bisa dibedakan: palet +
// penutup kepala + prop + ciri wajah sendiri. Ijen malam: penambang dan turis
// harus beda dalam gelap biru, jadi penambang hangat (cokelat tanah + kuning
// belerang) dan turis dingin (biru tua + headlamp putih).
/** CHAR_PENAMBANG_IJEN: penambang belerang Ijen. Jaket COKELAT TANAH lusuh +
 *  ikat kepala GELAP + celana gelap + boots, prop hammer (S10) dan basket
 *  belerang kuning (S11, side prop "basket"). Kulit sawo matang, tanpa kumis.
 *  Beda dari turis: hangat + ikat kepala + keranjang kuning. */
/** RICKSTYLE: pale head (#F2E8D8, like a Ricks Clips figure), flat block
 *  jacket, no shading detail on the clothes. Role marker stays the yellow
 *  sulfur sash. */
export const PENAMBANG_IJEN: Outfit = { jacket: "#7A4A22", pants: "#2E2A26", boots: "#2A1A10", skin: "#F2E8D8", hat: "udeng", hatCol: "#2A2A2A", sash: "#C8A83A" };
/** CHAR_TURIS_IJEN: turis malam Ijen. Jaket BIRU TUA + celana gelap + boots,
 *  headlamp putih di dahi (digambar sebagai titik terang di topi, lihat
 *  cast.ts S12), masker gas di leher (bukan di wajah: wajah harus terbaca),
 *  kamera kecil di tangan (S12, prop "form" diganti kamera di staging).
 *  Beda dari penambang: dingin + headlamp + tanpa keranjang. */
/** RICKSTYLE: pale head (#F2E8D8), flat block navy jacket. Role marker
 *  stays the white cap / headlamp. */
export const TURIS_IJEN: Outfit = { jacket: "#20486E", pants: "#2A2E36", boots: "#1A1A1A", skin: "#F2E8D8", hat: "cap", cap: "#E8E8E8", hair: "#1A1A1A", headlamp: true };

export const soldier = (v = 0, extra: Partial<Outfit> = {}): Outfit => {
  const o: Outfit = { ...RIFLEMAN, skin: SKINS[v % 4] };
  if (v % 4 === 1) o.moustache = "#4a3426";
  if (v % 4 === 3) o.moustache = "#2a201a";
  return { ...o, ...extra };
};

export const townsfolk = (v = 0): Outfit => {
  const coats = ["#3f6fb5", "#8c3b4a", "#5d7a3a", "#b5653f", "#2f5f6a", "#7b5ac9"];
  const o: Outfit = { jacket: coats[v % 6], pants: "#3b3f52", boots: "#4a3426", skin: SKINS[v % 4] };
  return v % 2 ? { ...o, hat: "bonnet", dress: ["#d9a441", "#c25a7a", "#5a8fc2"][v % 3] } : { ...o, hat: "tophat" };
};

export class Pen {
  g: CanvasRenderingContext2D;
  ol = 12;
  /** [angle, cx, cy] rotation about (cx, cy), optional post-translation [.., dx, dy] */
  rot: number[] | null = null;
  constructor(g: CanvasRenderingContext2D) { this.g = g; }
  P(x: number, y: number): P2 {
    if (!this.rot) return [x, y];
    const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = this.P(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (close) g.closePath();
  }
  /** filled shape with an ink outline; fill=null draws the outline only */
  poly(pts: P2[], fill: string | null, ol?: number) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, ol?: number, a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  /** thick round-capped limb with an ink rim (effects, rope) */
  line(pts: P2[], fill: string, w: number, ink = true) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    if (ink) { this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * this.ol * 0.9; g.stroke(); }
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  stroke(pts: P2[], w: number, fill = INK) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, fill = INK) {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    this.stroke(pts, w, fill);
  }
  dot(cx: number, cy: number, r: number, fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fillStyle = fill; this.g.fill();
  }
  /** draw with a closed shape as clip */
  clip(pts: P2[], fn: () => void) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  /** flat fill + soft crescent on the side away from the light (light = canvas angle the light comes FROM).
   *  Radial ramp centred `shift` R toward the light: flat out to ~0.6 R on the far side, full shadow by ~0.8 R. */
  shadedFill(pts: P2[], base: string, shadow: string, light: number, R: number, shift = 0.45, r0 = 1.05, r1 = 1.25) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base); gr.addColorStop(r0 / r1, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** broad gradient across a shape along the light: lit edge = base, far edge = shadow (torsos, coats) */
  gradFill(pts: P2[], base: string, shadow: string, light: number, flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base); gr.addColorStop(flat, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** thick-thin ink ring: w(θ) = w0 (1 + k cos(θ − thick)), θ from the contour centroid (canvas angles) */
  inkRing(pts: P2[], w0: number, thick: number, k = 0.45, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out: P2[] = [], inn: P2[] = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0]; // outward normal for clockwise-on-screen contours
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r: P2[]) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
  }
  /** flat strap with a thin ink rim (cross belts, sash, rifle, handles) */
  band(pts: P2[], fill: string, w: number, rim: number, cap: CanvasLineCap = "butt") {
    const g = this.g; g.lineCap = cap; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * rim; g.stroke();
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    g.lineCap = "round";
  }
}

const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 48): P2[] => {
  const r = rad(rot), pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};

const rrect = (x0: number, y0: number, x1: number, y1: number, r: number, n = 8): P2[] => {
  const pts: P2[] = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) pts.push([cx + r * Math.cos(rad(a + (90 * i) / n)), cy + r * Math.sin(rad(a + (90 * i) / n))]);
  return pts;
};

/** tapered stroke, thick end at a: brows, moustache halves */
const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

// ---------------- contours ----------------
export type Blob = { a: number; b: number; nTop: number; nBot: number; egg: number; asym: number; rot: number; noise: number; seed: number };

/** superellipse "bean": separate crown / jaw exponents, egg taper (neg = narrower chin), one-side bulge, soft noise.
 *  Points run right -> down -> left -> up (clockwise on screen). */
export const blobPts = (cx: number, cy: number, B: Blob, n = 72): P2[] => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};

/** measured head: H/W 0.94, slightly pointed crown (1.75), fuller jaw (2.3), chin taper -0.12, 8 % bulge to the facing side */
export const headBlob = (seed: number, a = 118, facing = 0): Blob => ({
  a, b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
  nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5), nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
  egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
  asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
  rot: rad(8 * (rnd(seed, 7) - 0.5)), noise: 0.008, seed,
});

/** thickest outline direction: away from the light, pulled toward the ground (64 deg measured for upper-left light) */
export const thickAngle = (light: number) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);

// ---------------- faces ----------------
export type Expr = "neutral" | "stern" | "grin" | "laugh" | "whistle" | "nervous" | "shock" | "relief" | "relief_open" | "dazed"
  | "pained" | "smile" | "smile_closed" | "lick" | "sceptic" | "scheming" | "shout" | "sad" | "bored" | "hopeful" | "listen";
type EyeK = "dot" | "small" | "lid" | "slit" | "happy" | "dash" | "squeeze" | "shock" | "shockHalf" | "spiral";
type MouthK = "dash" | "frown" | "smirk" | "smirk2" | "smile" | "smileWide" | "grin" | "laugh" | "o" | "O" | "wave" | "teeth" | "lick";
/** eyes [back, front], brows [inner, outer] offsets in u (+ = down), mouth kind.
 *  browDrop lowers both brows by that many u (only the sceptic uses it: with lookUp the
 *  brows are lifted to cy - 29u, above the hairline at cy - 20u, where the dark brow on the
 *  black hair is invisible; dropping them 12u puts them on the skin, so the raised brow
 *  actually reads). */
const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; mouth: MouthK; browDrop?: number }> = {
  // Batch 1f browDrop correction: the hair cut sits at cy - 19u (crown + 0.3*HH),
  // so the default brow line at cy - 20u lies INSIDE the hair, where dark INK on
  // dark hair is invisible (S13/S15 close-ups: no brows at all). browDrop 8 puts
  // the brow centre at cy - 12u, fully on skin below the hairline (scallop dips
  // reach cy - 15u), clear of the eye tops (cy - 7u). Same recorded pattern as
  // sceptic 12 / hopeful 18 / listen 16, applied to every entry Ujangkeju uses
  // that had no drop. Shock keeps its arc brows (S21 medium shot, not flagged).
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash", browDrop: 8 },
  stern: { eye: ["lid", "lid"], brow: [3, -2], mouth: "frown", browDrop: 8 },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin", browDrop: 8 },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh", browDrop: 8 },
  whistle: { eye: ["dash", "dash"], brow: [-2, -4], mouth: "o" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  relief: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" },
  relief_open: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "grin" },
  dazed: { eye: ["spiral", "spiral"], brow: [-3, 2], mouth: "wave" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile", browDrop: 8 },
  lick: { eye: ["dot", "dot"], brow: [0, -1], mouth: "lick" },
  // Batch 4: the sceptical look for the narrator in shot 24, foreground before the
  // PROGRAM BERHASIL banner: one eyebrow raised, the other flat, a half smirk.
  // (Fix 10: the brow asymmetry was too subtle to read at shot scale, so it went from
  // [-6, 1] to [-9, 2]; the raised brow now reads clearly against the celebrating crowd.)
  // (Fix 10c: the [-9, 2] slant alone did nothing, because with lookUp the brows sit at
  // cy - 29u, above the hairline, where the dark brow on the black hair is invisible (the
  // face is drawn after the hair, but dark-on-dark). browDrop 12 puts both brows on the
  // skin, so the raised brow finally reads.)
  sceptic: { eye: ["lid", "lid"], brow: [-9, 2], mouth: "smirk", browDrop: 12 },
  // Fix round 1j (S25 scheme only): the sceptic mouth is a small symmetric
  // curve, so the scheming smile never read as sly. "scheming" copies the
  // sceptic's lid eyes, raised brow and browDrop, but the mouth is "smirk2",
  // an asymmetric smile arc with the right end kicked up. The peek pose
  // (S09) keeps sceptic, untouched.
  scheming: { eye: ["lid", "lid"], brow: [-9, 2], mouth: "smirk2", browDrop: 12 },
  // Ujangkeju (fix round batch 1e): new expressions built ONLY from old EyeK/MouthK kinds.
  // shout: stern brows + open O mouth (S04). sad: lid eyes + nervous brow + frown (S18).
  // bored: slit eyes + flat mouth (S07/S17). hopeful/listen use lookUp, so browDrop must
  // clear the hairline (cut = cy - 19u, lookUp puts brows at cy - 29u, in the hair):
  // hopeful 18 puts the brow centre at cy - 11u (span cy - 16u..cy - 15u, on skin),
  // listen 16 puts it at cy - 13u (on skin). 12 would leave both brows in the hair.
  shout: { eye: ["lid", "lid"], brow: [3, -2], mouth: "O", browDrop: 8 },
  sad: { eye: ["lid", "lid"], brow: [-3, 2], mouth: "frown", browDrop: 8 },
  bored: { eye: ["slit", "slit"], brow: [2, 0], mouth: "dash", browDrop: 8 },
  hopeful: { eye: ["happy", "happy"], brow: [-5, -4], mouth: "smileWide", browDrop: 18 },
  listen: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash", browDrop: 16 },
};
const halfLid = (k: EyeK): EyeK => (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k);
const eyeKind = (k: EyeK, lid: number): EyeK =>
  lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b: boolean | number | undefined) => (b === true ? 1 : Number(b) || 0);

const eye = (p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number, skin: string) => {
  const lx = x + look * 3 * u, lw = 3.8 * u;
  switch (kind) {
    case "dot": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); break;
    case "small": p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0); break;
    case "lid": p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw); break;
    case "slit": p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "dash": p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    case "shock": case "shockHalf":
      // Batch 1h (S12 pupils): the pupil sat at lx - side*1.5u, i.e. 1.5u toward
      // the midline for BOTH eyes, so the pupils read slightly cross-eyed. Now
      // lx + side*0.5u: essentially centred, a hair outward. Shared by S12
      // (phoneListen) and S21 (startle); both use the shock FACE entry.
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u); p.dot(lx + side * 0.5 * u, ey + 1.5 * u, 3 * u);
      if (kind === "shockHalf") { p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360); p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.6 * u); }
      break;
    default: {
      const s: P2[] = [];
      for (let t = 1; t < 15; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]);
      p.stroke(s, 2.4 * u);
    }
  }
};

/** open "D" mouth with a white teeth band (+ tongue) */
const dmouth = (p: Pen, mx: number, y: number, rx: number, ry: number, u: number, tongue = false) => {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};

const mouth = (p: Pen, kind: MouthK, mx: number, my: number, u: number, k = 1) => {
  const mw = 4 * u;
  switch (kind) {
    case "dash": p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw); break;
    case "smirk2": // asymmetric sly smirk (S25 scheme only): smile arc with the right end kicked up
      p.arc(mx + u, my - 3 * u, 8 * u * k, 4.5 * u, 15, 155, mw);
      p.stroke([[mx + 8.5 * u * k, my - 2 * u], [mx + 11.5 * u * k, my - 7.5 * u]], mw);
      break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u * k, 8 * u, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u * k, 11 * u, u, true); break;
    case "o": p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u); break;
    case "wave": { const s: P2[] = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3)]); p.stroke(s, 3 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u);
      break;
    case "lick": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u); break;
  }
};

/** face v2 (front / 3-4). u = 1 % of the head path width W. Eyes 26u apart on the centre line, brows 20u up, mouth 20u
 *  down, everything slid toward the facing side. No blush, no catchlights. */
const faceFront = (p: Pen, cx: number, cy: number, W: number, expr: Expr, facing: number, look: number, lid: number, brim: boolean,
  skin: string, moustache?: string, stout = false, cloth = false, lookUp = 0, scar = false, beard?: string) => {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing;
  // Polish pass (shot 4): looking up - the eyes open (kind "dot" instead of the neutral half-closed
  // "lid") and shift up by lookUp*6u, and the brows rise an extra lookUp*3u, so the face itself reads
  // as looking up. The neutral "lid" eyes read as level/sleepy in front view, which is why the beat
  // only read through the arm and the camera tilt. The mouth and chin do not move (the head tilt
  // back, from headTilt, rotates the whole head about the chin).
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy - lookUp * 6 * u;
  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    const kind = lookUp > 0 ? "dot" : eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
    eye(p, kind, x, ey, u, side, look, skin);
    const [dI, dO] = F.brow, by = ey - (brim ? 17 : 20) * u - lookUp * 3 * u + (F.browDrop || 0) * u;
    if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 5 * u, 2.5 * u);
  }
  const mx = cx + 8 * u * facing, my = cy + 20 * u;
  mouth(p, F.mouth, mx, my, u);
  // Singhasari: red gash on the left cheek + stitch ticks (Mengchi, Yuan Shi record)
  if (scar) {
    p.stroke([[fx - 34 * u, cy + 2 * u], [fx - 22 * u, cy + 14 * u]], 3 * u, "#A82A2A");
    p.stroke([[fx - 30 * u, cy + 6 * u], [fx - 26 * u, cy + 2 * u]], 1.6 * u, "#A82A2A");
    p.stroke([[fx - 27 * u, cy + 10 * u], [fx - 23 * u, cy + 6 * u]], 1.6 * u, "#A82A2A");
  }
  // white cloth held over nose + mouth (smoke): a CURVED mask (ellipse), not a box - covers nose + mouth only, straps end inside the head silhouette
  if (cloth) {
    p.ell(mx, cy + 15 * u, 15 * u, 11 * u, "#F4F1EA", 2.5 * u);
    p.stroke([[mx, cy + 12 * u], [mx, cy + 18 * u]], 2 * u, "#D8D2C4"); // centre fold
    p.stroke([[mx - 14 * u, cy + 12 * u], [mx - 28 * u, cy + 9 * u]], 2 * u, "#D8D2C4");
    p.stroke([[mx + 14 * u, cy + 12 * u], [mx + 28 * u, cy + 9 * u]], 2 * u, "#D8D2C4");
  }
  if (moustache) for (const s of [-1, 1])
    taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * (stout ? 19 : 15) * u, cy + (stout ? 10.5 : 15) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  // Majapahit: grey beard under the mouth (CHAR_GAJAHMADA, the old Mahapatih) - a chin
  // beard, drawn below the mouth so the mouth stays visible above it.
  // FIX fix-round-2 (parent score 8, shot 6): the old beard was a GREY BALL
  // (an ellipse) on the chin. Now a TAPERED beard: wide under the mouth,
  // narrowing to a point below the chin, so it reads as a beard, not a ball.
  if (beard) p.poly([[mx - 13 * u, cy + 26 * u], [mx + 13 * u, cy + 26 * u], [mx + 6 * u, cy + 40 * u], [mx, cy + 50 * u], [mx - 6 * u, cy + 40 * u]], beard, 2.5 * u);
  if (expr === "nervous") p.ell(cx + 40 * u * (facing || 1), cy - 12 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u); // sweat, on the face (below the hairline)
};

/** profile face (facing screen-right): one eye, brow, nose tick, mouth near the front edge; no skin bump nose, no ear */
const faceSide = (p: Pen, hx: number, hy: number, W: number, expr: Expr, lid: number, brim: boolean, skin: string, moustache?: string, stout = false, cloth = false, scar = false, beard?: string) => {
  const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
  const kind = eyeKind(F.eye[1], lid);
  eye(p, kind, ex, ey, u, 1, 0.6, skin);
  const by = ey - (brim ? 17 : 20) * u + (F.browDrop || 0) * u, [dI, dO] = F.brow;
  if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
  else taper(p, [ex + 8 * u, by + dI * u], [ex - 7 * u, by - u + dO * u], 5 * u, 2.5 * u);
  p.stroke([[hx + 44 * u, hy + 4 * u], [hx + 47.5 * u, hy + 9 * u], [hx + 43 * u, hy + 10 * u]], 3 * u);
  mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
  // Singhasari: red gash on the cheek + stitch ticks (Mengchi, Yuan Shi record)
  if (scar) {
    p.stroke([[hx + 26 * u, hy + 4 * u], [hx + 36 * u, hy + 16 * u]], 3 * u, "#A82A2A");
    p.stroke([[hx + 30 * u, hy + 8 * u], [hx + 34 * u, hy + 4 * u]], 1.6 * u, "#A82A2A");
    p.stroke([[hx + 33 * u, hy + 12 * u], [hx + 37 * u, hy + 8 * u]], 1.6 * u, "#A82A2A");
  }
  if (cloth) {
    // white cloth over nose + mouth in profile: curved mask hugging the front of the face, strap ending inside the head
    p.ell(hx + 36 * u, hy + 16 * u, 13 * u, 11 * u, "#F4F1EA", 2.5 * u);
    p.stroke([[hx + 36 * u, hy + 13 * u], [hx + 36 * u, hy + 19 * u]], 2 * u, "#D8D2C4");
    p.stroke([[hx + 26 * u, hy + 12 * u], [hx - 6 * u, hy + 8 * u]], 2 * u, "#D8D2C4");
  }
  if (moustache) taper(p, [hx + 41 * u, hy + 13.5 * u], [hx + 25 * u, hy + (stout ? 11.5 : 16) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  // Majapahit: grey beard under the mouth in profile (CHAR_GAJAHMADA).
  // FIX fix-round-2: the old profile beard was a grey ball too. Same tapered
  // shape as the front view: wide under the mouth, point hanging below the jaw.
  if (beard) p.poly([[hx + 22 * u, hy + 28 * u], [hx + 42 * u, hy + 28 * u], [hx + 38 * u, hy + 38 * u], [hx + 30 * u, hy + 47 * u], [hx + 24 * u, hy + 38 * u]], beard, 2.5 * u);
  if (expr === "nervous") p.ell(hx + 42 * u, hy - 14 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u); // sweat, on the face (below the hairline)
};

// ---------------- hats ----------------
const BONNET = "#e9cf8f", BONNET_BRIM = "#d6b46a";
/** parts of a hat that sit behind the head (bonnet) */
const hatBehind = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, thick: number, ow: number, side: boolean) => {
  if (o.hat !== "bonnet") return;
  const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, { ...H, a: H.a * 1.17, b: H.b * 1.13, asym: 0, egg: 0.04, seed: H.seed + 3 });
  p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
  p.inkRing(bb, ow * 0.85, thick);
};

const hatOn = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, seed: number, facing: number, side: boolean) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
  const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5)); // tilt with the head, +-2 deg extra
  const R = (pts: P2[]) => rotPts(pts, a, cx, hc);
  const sag = (yb: number, wb: number): P2[] => {
    const base: P2[] = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; base.push([cx + wb * (2 * t - 1), yb + 3 * u * (1 - (2 * t - 1) ** 2)]); }
    return base;
  };
  if (o.hat === "shako" || o.hat === "shako_tall") {
    const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
    if (tall) p.clip(body, () => p.band(R([[cx - wt - 5 * u, yb - ht + 0.07 * HH], [cx + wt + 5 * u, yb - ht + 0.07 * HH]]), "#e8c45a", 0.06 * HH, 1.5 * u));
    p.poly(body, null, ow);
    const deg = (a * 180) / Math.PI;
    if (side) {
      p.poly(R([[cx + 36 * u, yb - 1 * u], [cx + 60 * u, yb + 8 * u], [cx + 34 * u, yb + 6 * u]]), "#16171b", 2.5 * u);
      const [tx, ty] = R([[cx + 24 * u, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
    } else {
      const [px, py] = R([[cx + 3 * u * facing, yb + 3 * u]])[0];
      p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, deg); // peak
      const [bx, by] = R([[cx, yb - 0.45 * ht]])[0];
      p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg); // badge plate
      p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
      const [tx, ty] = R([[cx, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u); // green tuft
    }
  } else if (o.hat === "cap" || o.hat === "hair") {
    const cut = crown + (o.hat === "cap" ? 0.3 : 0.3) * HH; // hair sits above the eyes (was 0.42: read as a black bowl)
    const keep = (x: number, y: number) => y < cut || (side && o.hat === "hair" && x < cx - 6 * u && y < hc + 0.42 * H.b);
    // start the arc at the first kept point after a dropped one, so the kept run is contiguous and the cut closes it
    const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
      .map(([x, y]) => [cx + (x - cx) * 1.03, hc + (y - hc) * 1.03] as P2);
    if (arc.length < 3) return;
    if (o.hat === "hair") { // scalloped lower edge
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
      for (let i = 1; i < 6; i++) arc.push([x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6 + (i % 2 ? 4 * u : 0)]);
    }
    const col = o.hat === "cap" ? o.cap! : o.hair!;
    p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
    p.poly(arc, null, ow);
    if (o.hat === "hair") {
      const s = side ? -1 : facing || 1;
      p.stroke([[cx + s * 10 * u, cut - 30 * u], [cx + s * 2 * u, cut - 12 * u]], 1.2 * u);
    }
    if (o.hat === "cap") {
      const deg = (a * 180) / Math.PI;
      if (side) p.poly(R([[cx + 40 * u, cut - 2 * u], [cx + 74 * u, cut + 4 * u], [cx + 40 * u, cut + 6 * u]]), shade(col, 0.8), ow);
      else {
        const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([[cx + s * 4 * u, cut + 1.5 * u]])[0];
        p.ell(px, py, 32 * u, 0.06 * HH, shade(col, 0.8), ow, 0, 180, deg);
      }
      if (o.headlamp) {
        // FIX 8: a REAL headlamp on the forehead, so the cap never reads as
        // dark sunglasses (S12). Dark strap across the cap + a bright
        // warm-white lamp box with a glow, sitting ON the cap above the eye
        // line. The lamp is the brightest thing on the face, so the eye
        // reads the forehead as "lamp", not "shades".
        if (side) {
          p.stroke([[cx - 30 * u, cut - 14 * u], [cx + 44 * u, cut - 14 * u]], 3 * u, "#2A2A2A");
          const [lx, ly] = R([[cx + 30 * u, cut - 14 * u]])[0];
          p.ell(lx, ly, 7 * u, 6 * u, "#FFF6C8", 2 * u);
          p.dot(lx, ly, 3 * u, "#FFFFFF");
        } else {
          p.stroke([[cx - 34 * u, cut - 14 * u], [cx + 34 * u, cut - 14 * u]], 3 * u, "#2A2A2A");
          const [lx, ly] = R([[cx, cut - 14 * u]])[0];
          p.ell(lx, ly, 13 * u, 9 * u, "rgba(255,246,200,0.35)", 0); // soft glow, no outline
          p.ell(lx, ly, 8 * u, 6 * u, "#FFF6C8", 2 * u); // lamp box
          p.dot(lx, ly, 3 * u, "#FFFFFF"); // bulb
        }
      }
    }
  } else if (o.hat === "helmet") {
    // firefighter helmet: yellow dome + wide brim + centre ridge (Papua CHAR_PETUGAS)
    const cut = crown + 0.34 * HH, col = "#F2C230";
    const arc = hp.filter(([, y]) => y < cut).map(([x, y]) => [cx + (x - cx) * 1.04, hc + (y - hc) * 1.04] as P2);
    if (arc.length >= 3) {
      p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
      p.poly(arc, null, ow);
      // centre ridge along the dome
      p.stroke([[cx, crown - 0.06 * HH], [cx, cut - 0.1 * HH]], 5 * u, shade(col, 0.75));
      const deg = (a * 180) / Math.PI;
      const [bx, by] = R([[cx, cut + 1.5 * u]])[0];
      p.ell(bx, by, 0.52 * W, 0.05 * HH, shade(col, 0.82), ow, 0, 180, deg); // brim
      if (side) p.poly(R([[cx + 40 * u, cut - 2 * u], [cx + 74 * u, cut + 4 * u], [cx + 40 * u, cut + 6 * u]]), shade(col, 0.82), ow);
    }
  } else if (o.hat === "crown") {
    // golden royal crown (CHAR_KERTANEGARA): band across the forehead + three points + red gem
    const yb = crown + 0.30 * HH, wb = 0.46 * W;
    const band = R([[cx - wb, yb], [cx + wb, yb], [cx + wb, yb - 0.14 * HH], [cx - wb, yb - 0.14 * HH]]);
    p.shadedFill(band, "#D9A441", mul("#D9A441", SH_FELT), light, wb, 0.4);
    p.poly(band, null, ow);
    for (const [px, ph] of [[-0.30, 0.16], [0, 0.26], [0.30, 0.16]] as const) {
      const tip: P2 = [cx + px * W, yb - 0.14 * HH - ph * HH];
      p.poly(R([[cx + (px - 0.09) * W, yb - 0.14 * HH], tip, [cx + (px + 0.09) * W, yb - 0.14 * HH]]), "#D9A441", ow);
    }
    const [gx, gy] = R([[cx, yb - 0.07 * HH]])[0];
    p.ell(gx, gy, 4 * u, 5 * u, "#C82A2A", 2 * u);
  } else if (o.hat === "mongol") {
    // fur-trimmed Mongol cap (CHAR_MENGCHI, CHAR_MONGOL): dark dome + pale fur band + topknot
    const cut = crown + 0.30 * HH, col = "#4A3426", fur = "#8A6A4A";
    const arc = hp.filter(([, y]) => y < cut).map(([x, y]) => [cx + (x - cx) * 1.05, hc + (y - hc) * 1.05] as P2);
    if (arc.length >= 3) {
      p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
      p.poly(arc, null, ow);
      const [bx, by] = R([[cx, cut]])[0];
      p.ell(bx, by, 0.52 * W, 0.06 * HH, fur, ow, 0, 180, (a * 180) / Math.PI);
      for (let i = -3; i <= 3; i++) p.dot(cx + i * 0.14 * W, cut + 0.02 * HH, 3.5 * u, shade(fur, 0.8));
      const [tx, ty] = R([[cx, crown - 0.04 * HH]])[0];
      p.ell(tx, ty, 5 * u, 7 * u, "#2A2018", 2 * u);
    }
  } else if (o.hat === "helm") {
    // bronze warrior helmet (CHAR_JAYAKATWANG, CHAR_WIJAYA, CHAR_PRAJURIT_JAWA): dome + brim + crest + nose guard
    const cut = crown + 0.32 * HH, col = "#8A6A3A";
    const arc = hp.filter(([, y]) => y < cut).map(([x, y]) => [cx + (x - cx) * 1.04, hc + (y - hc) * 1.04] as P2);
    if (arc.length >= 3) {
      p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
      p.poly(arc, null, ow);
      p.stroke([[cx, crown - 0.04 * HH], [cx, cut - 0.08 * HH]], 6 * u, shade(col, 0.7));
      const deg = (a * 180) / Math.PI;
      const [bx, by] = R([[cx, cut + 1.5 * u]])[0];
      p.ell(bx, by, 0.52 * W, 0.05 * HH, shade(col, 0.82), ow, 0, 180, deg);
      if (!side) p.stroke([[cx, cut - 0.05 * HH], [cx, cut + 0.12 * HH]], 4 * u, shade(col, 0.75));
    }
  } else if (o.hat === "udeng" || o.hat === "udeng_tall") {
    // Majapahit: Javanese folded headcloth (CHAR_GAJAHMADA tall + gold band,
    // CHAR_WIRABHUMI short crimson, CHAR_PEJABAT brown). Dome + fold band + side knot.
    const tall = o.hat === "udeng_tall", col = o.hatCol ?? "#7A1A1A";
    const cut = crown + 0.30 * HH;
    const arc = hp.filter(([, y]) => y < cut).map(([x, y]) => [cx + (x - cx) * 1.04, hc + (y - hc) * 1.04] as P2);
    if (arc.length >= 3) {
      p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
      p.poly(arc, null, ow);
      const deg = (a * 180) / Math.PI;
      const [bx, by] = R([[cx, cut + 1.5 * u]])[0];
      p.ell(bx, by, 0.52 * W, 0.05 * HH, shade(col, 0.78), ow, 0, 180, deg); // fold band
      const [kx, ky] = R([[cx + 0.38 * W, cut - 0.05 * HH]])[0];
      p.ell(kx, ky, 7 * u, 6 * u, shade(col, 0.85), 2 * u); // side knot
      if (tall) { // extra height above the crown + gold band (the old Mahapatih)
        const top = R([[cx - 0.30 * W, crown + 0.06 * HH], [cx - 0.36 * W, crown - 0.20 * HH], [cx + 0.36 * W, crown - 0.20 * HH], [cx + 0.30 * W, crown + 0.06 * HH]]);
        p.shadedFill(top, col, mul(col, SH_FELT), light, 0.36 * W, 0.4);
        p.poly(top, null, ow);
        p.band(R([[cx - 0.34 * W, crown - 0.08 * HH], [cx + 0.34 * W, crown - 0.08 * HH]]), o.sash ?? "#D9A441", 0.05 * HH, 1.2 * u);
      }
    }
  } else if (o.hat === "sorban") {
    // Majapahit: turban (CHAR_RADENPATAH white + green band, CHAR_TRENGGANA dark green
    // + gold band). Puffed dome + two fold bands + a tail drape at the side.
    const col = o.hatCol ?? "#E8E4D8", bandCol = o.sash ?? shade(col, 0.7);
    const cut = crown + 0.34 * HH;
    const arc = hp.filter(([, y]) => y < cut).map(([x, y]) => [cx + (x - cx) * 1.08, hc + (y - hc) * 1.08] as P2);
    if (arc.length >= 3) {
      p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a * 1.08, 0.35);
      p.poly(arc, null, ow);
      p.band(R([[cx - 0.48 * W, crown + 0.10 * HH], [cx + 0.48 * W, crown + 0.10 * HH]]), bandCol, 0.045 * HH, 1.2 * u);
      p.band(R([[cx - 0.50 * W, crown + 0.20 * HH], [cx + 0.50 * W, crown + 0.20 * HH]]), bandCol, 0.045 * HH, 1.2 * u);
      p.poly(R([[cx + 0.40 * W, cut - 0.02 * HH], [cx + 0.52 * W, cut + 0.02 * HH], [cx + 0.48 * W, cut + 0.20 * HH], [cx + 0.36 * W, cut + 0.16 * HH]]), shade(col, 0.85), ow); // tail drape
    }
  } else if (o.hat === "tophat") {
    const yb = crown + 0.22 * HH, ht = 0.8 * HH, wb = 0.31 * W, wt = 0.33 * W, col = "#2e2a36";
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[cx - wt - 4 * u, yb - 0.13 * HH], [cx + wt + 4 * u, yb - 0.13 * HH]]), shade(o.jacket, 0.9), 0.14 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.45 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "bonnet") {
    const [bx, by] = R([[cx + (side ? 6 * u : 0), crown + 0.16 * HH]])[0];
    p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
    p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
    const cy = hc + H.b * 0.98;
    p.stroke([[cx - 14 * u, cy - 4 * u], [cx, cy + 2 * u], [cx + 14 * u, cy - 4 * u]], 2 * u, BONNET_BRIM);
  } else if (o.hat === "jilbab") {
    // Keumalahayati: headscarf (CHAR_MALAHAYATI, CHAR_INONG, perempuan Aceh).
    // Dome over the hair + drapes falling past the chin to the shoulders, so the
    // face reads framed by cloth, never bare hair. Front view: two drapes framing
    // the face. Profile: one drape down the BACK of the head (screen-left, behind
    // the face), never across the face.
    const col = o.hatCol ?? o.jacket, cut = crown + 0.34 * HH;
    const arc = hp.filter(([, y]) => y < cut).map(([x, y]) => [cx + (x - cx) * 1.06, hc + (y - hc) * 1.06] as P2);
    if (arc.length >= 3) {
      p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a * 1.06, 0.35);
      p.poly(arc, null, ow);
      p.band(R([[cx - 0.46 * W, crown + 0.12 * HH], [cx + 0.46 * W, crown + 0.12 * HH]]), shade(col, 0.8), 0.05 * HH, 1.2 * u); // forehead fold
      if (side) {
        p.poly(R([[cx - 0.52 * W, cut - 0.02 * HH], [cx - 0.42 * W, cut - 0.02 * HH], [cx - 0.38 * W, cut + 0.34 * HH], [cx - 0.56 * W, cut + 0.34 * HH]]), shade(col, 0.88), ow);
      } else {
        p.poly(R([[cx - 0.52 * W, cut - 0.02 * HH], [cx - 0.44 * W, cut - 0.02 * HH], [cx - 0.40 * W, cut + 0.34 * HH], [cx - 0.56 * W, cut + 0.34 * HH]]), shade(col, 0.88), ow);
        p.poly(R([[cx + 0.44 * W, cut - 0.02 * HH], [cx + 0.52 * W, cut - 0.02 * HH], [cx + 0.56 * W, cut + 0.34 * HH], [cx + 0.40 * W, cut + 0.34 * HH]]), shade(col, 0.88), ow);
      }
    }
  } else if (o.hat === "widebrim") {
    // Keumalahayati: wide-brim sailor hat, Europe 1599 (CHAR_CORNELIS, CHAR_FREDERIK,
    // CHAR_DAVIS, CHAR_PELAUT). Low dome + wide flat brim, reads as a seaman's hat.
    const col = o.hatCol ?? "#2E2A26", cut = crown + 0.30 * HH;
    const arc = hp.filter(([, y]) => y < cut).map(([x, y]) => [cx + (x - cx) * 1.02, hc + (y - hc) * 1.02] as P2);
    if (arc.length >= 3) {
      p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
      p.poly(arc, null, ow);
      const deg = (a * 180) / Math.PI;
      const [bx, by] = R([[cx, cut + 1.5 * u]])[0];
      p.ell(bx, by, 0.62 * W, 0.05 * HH, shade(col, 0.82), ow, 0, 180, deg); // wide brim
    }
  }
};

// ---------------- bodies ----------------
export type Arms = [P2[], P2[]];
/** held prop; for the hammer the number is the strike 0 (raised) .. 1 (struck); for money/mend the
 *  number is the flick/stitch pulse 0..1 (Batch 4: the mother's money-counting and mending) */
export type Prop = null | "icecream" | "shako" | "bucket" | "basket" | "yoke" | "hose" | "form" | "bags" | ["hammer", number] | ["money", number] | ["mend", number];

const BUILD: Record<Build, { a: number; torso: number; legs: number; tw: number }> = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 },
  kid: { a: 112, torso: 0.85, legs: 1.0, tw: 0.72 },
};

export type FrontOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stroll" | "stand" | "sit" | "fall" | "run" | "kneel"; look?: number; blink?: boolean | number; lift?: number;
  prop?: Prop; tilt?: number; headTilt?: number; wave?: number;
  /** swordUp: 0..1 - the right arm raises HIGH gripping the sword, so the blade
   *  (drawn from the raised hand in the sword pass below) reads as a raised sword
   *  strike, not a wave. FIX fix-batch-2 (parent score 7, shot 14): the wave arm
   *  read as waving hello in the middle of a battle. */
  swordUp?: number;
  /** open hands: 0..1 - BOTH arms spread wide, hands open at shoulder height, for the
   *  "Hasilnya mana?" snap (shot 34: one raised hand read as a floating dark ball beside
   *  the head; two hands out to the sides at chest height, clearly attached to the arms,
   *  read as an open-handed shrug) */
  openHands?: number;
  /** look up: 0..1 - eyes open and shifted up, brows raised (shot 4: the "looking up" beat must read
   *  from the face alone, not only from the arm and the camera tilt; the neutral "lid" eyes read as level) */
  lookUp?: number;
  /** point: 0..1 - the right arm extends diagonally up-out toward the fire/smoke with a pointing
   *  finger, instead of the vertical wave beside the head (shot 9: the raised arm read as waving) */
  point?: number;
  /** reaching arm: which side reaches + the hand's target in final canvas units (600x1000 design
   *  space, 300 = centre, 975 = sole). Batch 3 (shot 11): the mother holds the child's hand. */
  hold?: { side: -1 | 1; at: [number, number] };
  /** second reaching arm (Ujangkeju batch 1e): same pattern as hold, for poses that need BOTH
   *  arms to reach (crossed arms, phone + hip hand, foto, pockets, porch, wise + phone). */
  hold2?: { side: -1 | 1; at: [number, number] };
  /** holdBehind (Ujangkeju batch 1i, S07 fish only): draw the hold reach arm BEHIND
   *  the torso (SIT branch) instead of over it, so a reaching arm cannot cover chest
   *  art (the S07 left arm ran straight down the KDM K and the SILIWANGI S). Only
   *  the hold arm goes behind; hold2 stays in front. Poses that do not set it are
   *  unchanged (S32 porch keeps both arms in front). */
  holdBehind?: boolean;
  /** draw the map in the reaching hand (Keumalahayati Cornelius). Ujangkeju never holds a map,
   *  so this is opt-in; without it a hold hand stays an empty ink dot. */
  holdMap?: boolean;
  /** canvas angle the key light comes FROM (painted crescent + thick outline side) */
  light?: number; facing?: -1 | 0 | 1; seed?: number;
};

const footStroke = (p: Pen, a: P2, b: P2, w: number, col: string) => {
  if (col !== INK) p.stroke([a, b], w + 3, INK);
  p.stroke([a, b], w, col);
};

export const bodyFront = (p: Pen, o: Outfit, opts: FrontOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave, swordUp, hold, hold2, holdMap, holdBehind,
    lookUp = 0, point, openHands, light = DEF_LIGHT, facing = 0, seed = 1 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  // body bob 5 % (march) / 3 % (stroll) of the height, lowest at contact (phase 0 and 0.5); run bounces harder (7 %)
  const bob = (mode === "march" ? 0.025 : mode === "run" ? 0.035 : mode === "stroll" ? 0.015 : 0) * tall * Math.cos(2 * two * phase);
  // Batch 1h (S23 kneel): the kneel mode lowers the torso to sole - 0.5*Bd.legs*HH
  // (hips drop about half a leg length, the physically correct kneel). The 1e/1g
  // value was the stand value (sole - Bd.legs*HH), so the figure stood at full
  // height in a wide-legged lunge. The kneel legs branch below is redrawn to match.
  const torsoBot = mode === "sit" ? sole - 0.2 * HH : mode === "kneel" ? sole - 0.5 * Bd.legs * HH : sole - Bd.legs * HH + bob;
  const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u;
  const legCol = mix(o.pants, INK, 0.35), armCol = mix(o.jacket, INK, 0.35), footCol = o.boots; // thick filled tubes (TikTok spec), not thin dark lines
  const legW = 20 * u, footW = 13 * u;
  // ---- legs + feet (not rotated) ----
  p.rot = null;
  if (mode === "sit") {
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * 36 * u, hipY + 0.2 * HH], f: P2 = [300 + side * 44 * u, sole - 8 * u];
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, [f[0] - side * 2 * u, f[1]], [f[0] + side * 12 * u, f[1] - 5 * u], footW, footCol);
    }
  } else if (mode === "fall") {
    const legs: [P2, P2, P2][] = [
      [[300 - 15 * u, hipY], [300 - 46 * u, hipY + 0.5 * HH], [300 - 70 * u, hipY + 0.72 * HH]],
      [[300 + 15 * u, hipY], [300 + 50 * u, hipY + 0.45 * HH], [300 + 76 * u, hipY + 0.22 * HH]],
    ];
    legs.forEach(([h, k, f], i) => {
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, f, [f[0] + (i ? 14 : -14) * u, f[1] + (i ? -6 : 4) * u], footW, footCol);
    });
  } else if (mode === "kneel") {
    // Ujangkeju batch 1h (S23): REAL kneel. The 1e branch kept torsoBot at the stand
    // value, so 1g read as a standing wide-legged lunge (knee at sole - 30u, foot
    // kicked out sideways, head at wedding-half height). torsoBot is now
    // sole - 0.5*Bd.legs*HH, so hipY sits at 790.8 and the legs are redrawn to
    // match: LEFT leg kneels, knee ON the ground (knee point at sole - 10u, so
    // the 20u stroke bottom touches the sole exactly) with the shin along the
    // ground and the foot pointing back; RIGHT leg plants the foot flat with the
    // knee up (hipY + 0.2*HH, well above the ground). Same curve + 20u stroke +
    // footStroke pattern as the other leg modes.
    p.stroke(curve([300 - 15 * u, hipY], [300 - 42 * u, sole - 10 * u], [300 - 80 * u, sole - 4 * u]), legW, legCol);
    footStroke(p, [300 - 80 * u, sole - 4 * u], [300 - 95 * u, sole - 4 * u], footW, footCol);
    p.stroke(curve([300 + 15 * u, hipY], [300 + 48 * u, hipY + 0.2 * HH], [300 + 62 * u, sole - 4 * u]), legW, legCol);
    footStroke(p, [300 + 62 * u - 3 * u, sole - 4 * u], [300 + 62 * u + 13 * u, sole - 4 * u + 0.5 * u], footW, footCol);
  } else if (o.dress) {
    for (const side of [-1, 1]) {
      const fx = 300 + side * 12 * u, fy = sole - 4 * u;
      // legs start high (0.7*HH) so they run under the bell dress and emerge below its hem - no gap
      p.stroke([[fx, sole - 0.7 * HH], [fx + side * u, fy]], legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 12 * u, fy + u], footW, footCol);
    }
  } else {
    const L = mode === "march" || mode === "run" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
      const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;
      const k: P2 = [(hx + fx) / 2 + side * (1.5 * u + up * 0.16), (hipY + fy) / 2 - up * 0.08];
      p.stroke(curve([hx, hipY], k, [fx, fy]), legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u], footW, footCol);
    }
  }
  // ---- upper body: rotates about the hips (tilt + a small weight-shift sway on every step) ----
  const sway = mode === "march" || mode === "run" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const dress = !!o.dress && mode !== "sit" && mode !== "fall";
  const T: Blob = { a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: o.build === "stout" ? 0.17 : 0.12,
    asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side: number): P2 => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const hang = (side: number, fwd: number): [P2, P2, P2] => {
    const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
    const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
    return [S, [ex, S[1] + 0.48 * HH], [hx, chin + 1.04 * HH - Math.abs(fwd) * 9 * u]];
  };
  const sw = mode === "march" || mode === "stroll" || mode === "run" ? Math.sin(two * phase) : 0;
  // rifle at the order: butt by the right hip, held by the hanging right hand, muzzle past the crown
  const R0: P2 = [300 + 47 * u, torsoBot + 0.12 * HH], R1: P2 = [300 + 64 * u, crown - 0.32 * HH];
  const rifle = !!o.rifle && (mode === "march" || mode === "stand" || mode === "stroll");
  type Arm = { pts: [P2, P2, P2]; front: boolean };
  const arms: Arm[] = [];
  // open hands (shot 34): hand positions for the finger fans drawn in the behind-arm pass below
  const openHandList: { hand: P2; side: number }[] = [];
  // Polish pass (shot 9): the pointing arm's hand + direction, for the finger drawn in the behind-arm pass below.
  let pointArm: Arm | null = null, pointHand: P2 | null = null, pointDir: P2 = [1, 0];
  // raised-sword hand (swordUp): the hand that grips the raised blade, for the
  // blade drawn in the sword pass below.
  let swordHand: P2 | null = null;
  // reaching arm (hold): the hand target is in FINAL canvas units, but the arm is drawn inside the
  // upper-body lean rotation - undo it (same pattern as SideOpts.hand), so the hand lands on target.
  const unrot = (pt: P2): P2 => {
    if (!A) return pt;
    const th = -rad(A), dx = pt[0] - 300, dy = pt[1] - hipY;
    return [300 + dx * Math.cos(th) - dy * Math.sin(th), hipY + dx * Math.sin(th) + dy * Math.cos(th)];
  };
  const reachArm = (side: -1 | 1): [P2, P2, P2] => {
    const S = sh(side), H = unrot(hold!.at);
    return [S, [(S[0] + H[0]) / 2 + side * 0.2 * T.a, (S[1] + H[1]) / 2 + 0.08 * HH], H];
  };
  // second reaching arm (Ujangkeju batch 1e): same pattern as reachArm, for hold2.
  const reachArm2 = (side: -1 | 1): [P2, P2, P2] => {
    const S = sh(side), H = unrot(hold2!.at);
    return [S, [(S[0] + H[0]) / 2 + side * 0.2 * T.a, (S[1] + H[1]) / 2 + 0.08 * HH], H];
  };
  // Ujangkeju batch 1e: a reaching arm wins over the resting sit arm, so S07 (fish) and
  // S32 (porch) can reach while seated; otherwise the sit arm rests on the thigh.
  if (mode === "sit") for (const side of [-1, 1] as const) {
    if (hold?.side === side) arms.push({ pts: reachArm(side), front: holdBehind ? false : true });
    else if (hold2?.side === side) arms.push({ pts: reachArm2(side), front: true });
    else arms.push({ pts: [sh(side), [tcx + side * (1.1 * T.a + 6 * u), sh(side)[1] + 0.4 * HH], [tcx + side * (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH]], front: false });
  }
  else if (mode === "fall") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.15 * T.a + 12 * u), sh(side)[1] - 0.25 * HH], [tcx + side * (1.3 * T.a + 24 * u), sh(side)[1] - 0.68 * HH]], front: false });
  else if (openHands !== undefined) {
    // shot 34 "Hasilnya mana?": both hands open, spread wide at shoulder height.
    // Hands sit below the chin and out to the sides, clearly attached to the arms,
    // never beside the head where a hand reads as a floating dark ball.
    for (const side of [-1, 1] as const) {
      const S = sh(side), k = clamp(openHands, 0, 1);
      const Hh: P2 = [tcx + side * (1.4 * T.a + 20 * u * k), S[1] - 0.28 * HH * k];
      arms.push({ pts: [S, [tcx + side * (1.1 * T.a + 8 * u), S[1] - 0.1 * HH * k], Hh], front: false });
      openHandList.push({ hand: Hh, side });
    }
  } else {
    arms.push({ pts: hold?.side === -1 ? reachArm(-1) : hold2?.side === -1 ? reachArm2(-1) : prop === "shako" ? hang(-1, 0) : hang(-1, -sw), front: hold?.side === -1 || hold2?.side === -1 || prop === "bags" });
    if (rifle) {
      const G = lerp2(R0, R1, 0.1);
      arms.push({ pts: [sh(1), [tcx + 1.12 * T.a + 5 * u, sh(1)[1] + 0.45 * HH], G], front: false });
    } else if (hold?.side === 1) {
      arms.push({ pts: reachArm(1), front: true });
    } else if (hold2?.side === 1) {
      arms.push({ pts: reachArm2(1), front: true });
    } else if (point !== undefined) {
    // Polish pass (shot 9): the raised arm read as a wave (hand beside the head, mostly vertical).
    // The point arm extends diagonally up-out from the shoulder (hand 38u out, 0.5*HH above the
    // shoulder, ~20 deg above horizontal) with a pointing finger, so it reads as pointing at the
    // fire/smoke wall, not waving at the camera. front: false like the wave arm (behind the torso).
    const S = sh(1), E: P2 = [tcx + 1.15 * T.a + 18 * u * point, S[1] - 0.25 * HH], Hh: P2 = [tcx + 1.3 * T.a + 38 * u * point, S[1] - 0.5 * HH];
    pointArm = { pts: [S, E, Hh], front: false };
    arms.push(pointArm);
    const d = [Hh[0] - E[0], Hh[1] - E[1]], dl = Math.hypot(d[0], d[1]) || 1;
    pointDir = [d[0] / dl, d[1] / dl]; pointHand = Hh;
  } else if (swordUp !== undefined) {
    // raised sword (battle, fix-batch-2): the arm reaches up-out beside the head
    // like the wave, but the hand grips the sword, so the blade (drawn in the sword
    // pass below) extends diagonally up-out from the hand. The hand sits higher and
    // further out than the wave hand (0.95*HH up, 1.25*T.a out), so the raised
    // sword reads as a strike, never as a wave.
    const S = sh(1);
    const Hh: P2 = [tcx + 1.25 * T.a + 20 * u * swordUp, S[1] - 0.95 * HH * swordUp];
    swordHand = Hh;
    arms.push({ pts: [S, [tcx + 1.15 * T.a + 12 * u, S[1] - 0.5 * HH], Hh], front: false });
  } else if (wave !== undefined) {
      const S = sh(1);
      // raised arm reaches HIGH (0.85*HH above the shoulder, not 0.6) so the mother can reach toward the window shutter
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.35 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.85 * HH]], front: false });
    } else if (prop === "icecream") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.05 * T.a + 4 * u, S[1] + 0.45 * HH], [tcx + 0.5 * T.a, S[1] + 0.4 * HH]], front: true });
    } else if (prop === "bucket" || prop === "basket" || prop === "bags") {
      arms.push({ pts: hang(1, sw * 0.4), front: true }); // hangs at the side, bucket/basket/bag below the hand
    } else if (prop === "hose") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.25 * T.a, S[1] + 0.3 * HH], [tcx + 1.5 * T.a, S[1] + 0.55 * HH]], front: true });
    } else if (Array.isArray(prop)) {
      const S = sh(1), k = clamp(prop[1], 0, 1);
      if (prop[0] === "money") {
        // both hands hold the stack of notes in front of the waist and flick the top note
        arms.push({ pts: [S, [tcx + 1.05 * T.a, S[1] + 0.25 * HH], [tcx + 0.85 * T.a, S[1] + 0.45 * HH]], front: true });
      } else if (prop[0] === "mend") {
        // the hand holds the cloth out in front and the needle bobs with the stitch pulse
        arms.push({ pts: [S, [tcx + 1.1 * T.a, S[1] + 0.3 * HH], [tcx + 0.7 * T.a, S[1] + 0.55 * HH + k * 0.04 * HH]], front: true });
      } else {
        // hammer: the arm raises the hammer and strikes down with k
        const E = lerp2([tcx + 1.1 * T.a + 10 * u, S[1] - 0.15 * HH], [tcx + 1.2 * T.a + 10 * u, S[1] + 0.3 * HH], k);
        const Hd = lerp2([tcx + 1.15 * T.a + 14 * u, S[1] - 0.55 * HH], [tcx + 1.45 * T.a + 22 * u, S[1] + 0.35 * HH], k);
        arms.push({ pts: [S, E, Hd], front: true });
      }
    } else if (prop === "form") {
      // the hand holds the scroll out in front of the waist, front: true, so
      // the form is drawn in the front-arm prop pass below.
      // FIX ROUND 2: SEJARAWAN_1's scroll never rendered in the batch 2 still
      // (both arms were front:false, so the form drawing code never ran).
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.05 * T.a, S[1] + 0.25 * HH], [tcx + 0.85 * T.a, S[1] + 0.45 * HH]], front: true });
    } else arms.push({ pts: hang(1, sw), front: false });
  }
  const drawArm = (a: Arm) => { p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 15 * u, armCol); p.dot(a.pts[2][0], a.pts[2][1], 13 * u); };
  // behind the body: rifle, sword, arms
  if (rifle) {
    p.band([R0, R1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(R0, R1, 0.6), R1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  if (o.sword && mode !== "sit") {
    if (swordUp !== undefined && swordHand) {
      // raised keris: a WAVY luk blade (the Majapahit keris waves), not a straight
      // needle, with a gold collar at the base.
      // FIX fix-round-2 (parent score 8, shot 6): the old blade was a straight
      // 3.5u band that read as a NEEDLE. 8 samples along hand-to-tip, lateral
      // offset 2.5u * sin(t*PI*3) * (1-0.6t), half-width tapering 3.2u -> 0.8u.
      // FIX batch-2 fix round (parent score 7, shot 12): at ~20% of frame
      // height the 3.2u blade was still only a thin white scratch. Half-width
      // now 4.8u -> 1.4u (ink 1.6u), wave amplitude 3.0u so the luk reads from
      // a distance; the collar bar widens to match. Same shape, just bolder.
      const [hx, hy] = swordHand;
      const tip: P2 = [hx + 0.45 * HH, hy - 0.8 * HH];
      const dx = tip[0] - hx, dy = tip[1] - hy, L = Math.hypot(dx, dy) || 1;
      const px = -dy / L, py = dx / L; // perpendicular to the blade
      const left: P2[] = [], right: P2[] = [];
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        const amp = 3.0 * u * Math.sin(t * Math.PI * 3) * (1 - 0.6 * t);
        const ccx = hx + dx * t + px * amp, ccy = hy + dy * t + py * amp;
        const w = (4.8 - 3.4 * t) * u;
        left.push([ccx - px * w, ccy - py * w]);
        right.push([ccx + px * w, ccy + py * w]);
      }
      p.poly([...left, ...right.reverse()], "#c9ccd2", 1.6 * u);
      // gold collar at the blade base (t = 0.08), a short bar across the blade
      const t0 = 0.08, amp0 = 3.0 * u * Math.sin(t0 * Math.PI * 3) * (1 - 0.6 * t0);
      const bx = hx + dx * t0 + px * amp0, by = hy + dy * t0 + py * amp0;
      p.band([[bx - px * 5.5 * u, by - py * 5.5 * u], [bx + px * 5.5 * u, by + py * 5.5 * u]], "#D9A441", 2.2 * u, 1 * u, "round");
    } else {
      const s0: P2 = [tcx - 0.75 * T.a, torsoBot - 0.2 * HH];
      p.band([s0, [s0[0] - Math.sin(rad(25)) * 0.8 * HH, s0[1] + Math.cos(rad(25)) * 0.8 * HH]], "#c9ccd2", 4 * u, 1.2 * u, "round");
    }
  }
  for (const a of arms) if (!a.front) {
    drawArm(a);
    if (a === pointArm && pointHand) {
      // pointing finger: a tapered stroke from the hand dot along the arm direction.
      // Batch 1f DIAGNOSIS (S04/S34 read as an ink dot, no finger): the old finger
      // ran 14u from the hand CENTRE, but the hand dot has radius 13u, so only
      // ~1u poked past the dot. The finger now starts at 10u (inside the dot, so
      // no gap) and runs to 30u, leaving ~17u of visible finger past the dot edge
      // (about 40 design units, ~7 percent of the body width). The hand sits at
      // x ~505, clear of the torso edge (~389), so the finger was never hidden
      // behind the torso; it was swallowed by its own hand dot.
      // FIX-TERAS2: the old finger was a 4.5u->2u INK spike (20u long)
      // and read as an antenna/duri (N12/N41). Now a skin finger,
      // thicker (6.5u->3.5u) and a touch shorter, like the pointDown
      // cup finger (9u->4u skin) that already reads well.
      taper(p, [pointHand[0] + pointDir[0] * 8 * u, pointHand[1] + pointDir[1] * 8 * u],
        [pointHand[0] + pointDir[0] * 28 * u, pointHand[1] + pointDir[1] * 28 * u], 6.5 * u, 3.5 * u, skin);
    }
  }
  for (const oh of openHandList) {
    // open palm: three short finger strokes fanning up-out from the hand dot, so the
    // hand reads as an open palm, not a ball (shot 34)
    for (const [dx, dy] of [[0.75, -0.66], [0.98, -0.2], [0.4, -0.91]] as const) {
      taper(p, oh.hand, [oh.hand[0] + oh.side * dx * 20 * u, oh.hand[1] + dy * 20 * u], 3.5 * u, 2 * u);
    }
  }
  // torso / dress: shaded fill -> clothing clipped to it -> thick-thin ink ring
  if (dress) {
    // BELL dress (fix pass): narrow shoulders (0.41*W vs the old 0.49*W sack), flared rounded hem
    // ending above the knees (sole - 0.55*HH) so the lower legs + feet show - the old long oval to the sole read as a brown sack
    const D: Blob = { a: 0.5 * W * 0.82, b: 0.5 * ((sole - 0.55 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0.03 * facing, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(300, sole - 0.55 * HH - D.b, D);
    p.gradFill(dp, o.dress!, mul(o.dress!, SH_CLOTH), light);
    p.inkRing(dp, ow, thick);
    const Sw: Blob = { a: 0.37 * W, b: 0.3 * HH, nTop: 2.2, nBot: 2.4, egg: 0.1, asym: 0, rot: 0, noise: 0.006, seed: seed + 8 };
    const sp = blobPts(300, chin + 0.12 * HH, Sw);
    p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.inkRing(sp, ow * 0.9, thick);
  } else {
    p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.clip(tp, () => {
      if (o.belt) {
        for (const s of [-1, 1]) p.band([[tcx - s * 0.75 * T.a, chin - 0.05 * HH], [tcx + s * 0.8 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
        const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
        p.poly([[xc - 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc + 3.5 * u], [xc - 3.5 * u, yc + 3.5 * u]], "#d9dde0", 1.5 * u);
      }
      if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
      if (!o.noButtons) for (let i = 0; i < 4; i++) {
        const y = chin + 0.12 * HH + i * 0.2 * HH;
        if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
        p.dot(tcx + 2 * u * facing, y, 2.2 * u + 0.8 * u, INK); p.dot(tcx + 2 * u * facing, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
      }
      if (o.checks) {
        // Ujangkeju batch 1e (tetangga): checkered shirt, grid clipped to the torso blob.
        for (let x = tcx - T.a; x <= tcx + T.a; x += 34) p.stroke([[x, chin - 0.1 * HH], [x, torsoBot]], 4, "#5A4630");
        for (let y = chin - 0.1 * HH; y <= torsoBot; y += 34) p.stroke([[tcx - T.a, y], [tcx + T.a, y]], 4, "#5A4630");
      }
      if (o.chestKdm) {
        // Ujangkeju batch 1f: the full KDM shirt chest, clipped to the torso blob
        // (same clip as the buttons). Reference video verified 2026-12-09 (wowo
        // lock): BLACK shirt, big ORANGE "KDM", white "SILIWANGI", white sitting
        // tiger with orange stripes. Layout verified for seed 11 (HH 224.7,
        // chin 413.3, torsoBot 660.5, torso half-width 86 at the KDM line, 89 at
        // the SILIWANGI line, narrowing to ~47 at y 638, so the tiger tapers
        // with the torso and the clip never cuts it): KDM bold 64px at
        // chin+0.25*HH (y 469.5, 166 wide in DejaVu Bold, fits the 174 slot
        // with ~4u per side; 66px measured 172 wide, too tight against the
        // blob edge, so 64px not 66px); SILIWANGI bold
        // 22px at chin+0.45*HH (y 514.4, ~130 wide, fits the 178 slot); tiger
        // y chin+0.65*HH..chin+1.00*HH (about 559-638), x tcx-40..tcx+51. The
        // proud hooked hands sit at y 540, between the SILIWANGI line (514)
        // and the tiger ears (about 559), so no hand covers any element.
        // White sits above the bloom threshold 0.55 and picks up some halo;
        // accepted (white Full Ricks subtitles read fine with bloom on).
        const KDM_ORANGE = "#F08A1E", KDM_WHITE = "#F5F0E8";
        const kdmText = (text: string, y: number, font: string, fill: string) => {
          const g = p.g, [tx, ty] = p.P(tcx + 2 * u * facing, y);
          g.save(); g.font = font; g.textAlign = "center"; g.textBaseline = "middle";
          g.fillStyle = fill;
          if (p.rot) { g.translate(tx, ty); g.rotate(p.rot[0]); g.fillText(text, 0, 0); }
          else g.fillText(text, tx, ty);
          g.restore();
        };
        kdmText("KDM", chin + 0.25 * HH, "bold 64px sans-serif", KDM_ORANGE);
        kdmText("SILIWANGI", chin + 0.45 * HH, "bold 22px sans-serif", KDM_WHITE);
        // sitting tiger, facing forward: tail curl at the right flank, haunch
        // body, head with ears above it, paws at the bottom. Bold simple shapes
        // that read at render scale; all inside the torso clip.
        // Batch 1h (tiger legibility, wowo eye call): the 1g tiger read as a white
        // blob / crab, because the ears were tiny (5x6), the tail a thin curl, the
        // stripes thin (3u) and the rims thin (2-2.5u), so all the white forms
        // merged into one mass. Now: ears bigger (8x10) with an orange inner ear,
        // tail bigger (rx 16) and bolder (10u ink / 6.5u white) with thicker orange
        // tip bands, body + head stripes thicker (4.5u / 3.5u), rims thicker
        // (body/head 3.5u, paws/ears 3u) so the head, body and paws read as
        // separate forms. KDM (y 470) and SILIWANGI (y 514) are NOT moved; the
        // tiger stays y 549-638, ears to 549, clear of SILIWANGI by 24u.
        p.arc(tcx + 40, chin + 0.92 * HH, 16, 13, -90, 180, 10 * u, INK);
        p.arc(tcx + 40, chin + 0.92 * HH, 16, 13, -90, 180, 6.5 * u, KDM_WHITE);
        p.stroke([[tcx + 46, chin + 0.88 * HH], [tcx + 50, chin + 0.93 * HH]], 4.5 * u, KDM_ORANGE);
        p.stroke([[tcx + 34, chin + 0.97 * HH], [tcx + 42, chin + 0.99 * HH]], 4.5 * u, KDM_ORANGE);
        p.ell(tcx, chin + 0.84 * HH, 40, 26, KDM_WHITE, 3.5 * u);
        p.stroke([[tcx - 38, chin + 0.80 * HH], [tcx - 30, chin + 0.86 * HH]], 4.5 * u, KDM_ORANGE);
        p.stroke([[tcx - 39, chin + 0.90 * HH], [tcx - 31, chin + 0.95 * HH]], 4.5 * u, KDM_ORANGE);
        p.stroke([[tcx + 38, chin + 0.80 * HH], [tcx + 30, chin + 0.86 * HH]], 4.5 * u, KDM_ORANGE);
        p.stroke([[tcx + 39, chin + 0.90 * HH], [tcx + 31, chin + 0.95 * HH]], 4.5 * u, KDM_ORANGE);
        p.poly([[tcx - 16, chin + 0.90 * HH], [tcx - 4, chin + 0.90 * HH], [tcx - 4, chin + 1.00 * HH], [tcx - 16, chin + 1.00 * HH]], KDM_WHITE, 3 * u);
        p.poly([[tcx + 4, chin + 0.90 * HH], [tcx + 16, chin + 0.90 * HH], [tcx + 16, chin + 1.00 * HH], [tcx + 4, chin + 1.00 * HH]], KDM_WHITE, 3 * u);
        p.ell(tcx - 14, chin + 0.65 * HH, 8, 10, KDM_WHITE, 3 * u);
        p.ell(tcx + 14, chin + 0.65 * HH, 8, 10, KDM_WHITE, 3 * u);
        p.ell(tcx - 14, chin + 0.65 * HH, 3.5, 5, KDM_ORANGE, 0);
        p.ell(tcx + 14, chin + 0.65 * HH, 3.5, 5, KDM_ORANGE, 0);
        p.ell(tcx, chin + 0.72 * HH, 15, 13.5, KDM_WHITE, 3.5 * u);
        p.stroke([[tcx - 7, chin + 0.68 * HH], [tcx - 7, chin + 0.72 * HH]], 3.5 * u, KDM_ORANGE);
        p.stroke([[tcx, chin + 0.67 * HH], [tcx, chin + 0.71 * HH]], 3.5 * u, KDM_ORANGE);
        p.stroke([[tcx + 7, chin + 0.68 * HH], [tcx + 7, chin + 0.72 * HH]], 3.5 * u, KDM_ORANGE);
        p.dot(tcx - 6, chin + 0.72 * HH, 2.2 * u);
        p.dot(tcx + 6, chin + 0.72 * HH, 2.2 * u);
        p.dot(tcx, chin + 0.755 * HH, 2 * u);
      }
      if (o.chestText) {
        // Ujangkeju batch 1e: "KDM" on the chest, clipped to the torso blob (same clip
        // pattern as the buttons). y chin + 0.25*HH sits above the crossed-arms line.
        // The text follows the body rotation like the buttons do (p.P + g.rotate).
        const g = p.g, [tx, ty] = p.P(tcx + 2 * u * facing, chin + 0.25 * HH);
        g.save(); g.font = "bold 46px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
        g.fillStyle = o.chestTextCol ?? "#1E2A44";
        if (p.rot) { g.translate(tx, ty); g.rotate(p.rot[0]); g.fillText(o.chestText, 0, 0); }
        else g.fillText(o.chestText, tx, ty);
        g.restore();
      }
    });
    if (o.sash) { const s = facing || 1; p.poly([[tcx + s * 0.55 * T.a, torsoBot - 0.3 * HH], [tcx + s * 0.75 * T.a, torsoBot + 0.05 * HH], [tcx + s * 0.45 * T.a, torsoBot + 0.02 * HH]], o.sash, 1.6 * u); }
    p.inkRing(tp, ow, thick);
  }
  // in front of the body: hands holding props
  for (const a of arms) if (a.front) {
    drawArm(a);
    const [hx, hy] = a.pts[2];
    if (prop === "icecream") {
      p.poly([[hx - 8 * u, hy - 12 * u], [hx + 8 * u, hy - 12 * u], [hx, hy + 7 * u]], "#e0a35a", 1.8 * u);
      p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop)) {
      const k = clamp(prop[1], 0, 1);
      if (prop[0] === "money") {
        // a stack of banknotes held flat in the hand: three notes, the top one flicking
        // up with the pulse as she counts (Batch 4: the mother counts money in shot 20)
        p.poly([[hx - 20 * u, hy - 6 * u], [hx + 20 * u, hy - 6 * u], [hx + 20 * u, hy + 10 * u], [hx - 20 * u, hy + 10 * u]], "#C9D6A8", 2 * u);
        p.poly([[hx - 18 * u, hy - 2 * u], [hx + 18 * u, hy - 2 * u], [hx + 18 * u, hy + 14 * u], [hx - 18 * u, hy + 14 * u]], "#B7C48F", 2 * u);
        p.poly([[hx - 16 * u, hy - 8 * u - k * 8 * u], [hx + 16 * u, hy - 8 * u - k * 8 * u], [hx + 16 * u, hy + 4 * u], [hx - 16 * u, hy + 4 * u]], "#DDE6C0", 2 * u);
        p.ell(hx, hy - 2 * u - k * 8 * u, 4 * u, 4 * u, "#7A9A4A", 0);
        p.stroke([[hx - 12 * u, hy + 9 * u], [hx + 12 * u, hy + 9 * u]], 1.8 * u, "#7A9A4A");
        p.dot(hx, hy, 5.5 * u);
        // the market basket still hangs from her other hand, so she reads as a shopper
        const [bx, by] = arms[0].pts[2];
        p.arc(bx, by + 4 * u, 14 * u, 8 * u, 180, 360, 2.2 * u);
        p.poly([[bx - 15 * u, by + 4 * u], [bx + 15 * u, by + 4 * u], [bx + 11 * u, by + 30 * u], [bx - 11 * u, by + 30 * u]], "#A8763E", 2.2 * u);
        p.stroke([[bx - 14 * u, by + 13 * u], [bx + 14 * u, by + 13 * u]], 1.8 * u, "#7A5426");
        p.stroke([[bx - 13 * u, by + 22 * u], [bx + 13 * u, by + 22 * u]], 1.8 * u, "#7A5426");
      } else if (prop[0] === "mend") {
        // a folded cloth held in the hand, the needle stitching through it with the pulse
        // (Batch 4: the mother mends clothes in shot 22)
        p.poly([[hx - 18 * u, hy - 4 * u], [hx + 18 * u, hy - 4 * u], [hx + 14 * u, hy + 18 * u], [hx - 14 * u, hy + 18 * u]], "#7FA8C9", 2 * u);
        p.stroke([[hx - 16 * u, hy + 2 * u], [hx + 16 * u, hy + 2 * u]], 1.6 * u, "#4A6A8A");
        p.stroke([[hx - 15 * u, hy + 8 * u], [hx + 15 * u, hy + 8 * u]], 1.6 * u, "#4A6A8A");
        p.stroke([[hx - 15 * u, hy + 14 * u], [hx + 15 * u, hy + 14 * u]], 1.6 * u, "#4A6A8A");
        p.stroke([[hx + 8 * u, hy - 16 * u - k * 6 * u], [hx + 2 * u, hy + 2 * u]], 2.2 * u, "#C9CCD2");
        p.dot(hx + 8 * u, hy - 16 * u - k * 6 * u, 3 * u);
        p.dot(hx, hy, 5.5 * u);
      } else {
        // hammer: the head rotates around the hand with the strike
        const ang = rad(-70 + 105 * k);
        const Rh = (pts: P2[]) => rotPts(pts, ang, hx, hy);
        p.band(Rh([[hx, hy + 12 * u], [hx, hy - 44 * u]]), "#8a5a34", 5 * u, 1.5 * u, "round");
        p.poly(Rh([[hx - 12 * u, hy - 58 * u], [hx + 20 * u, hy - 58 * u], [hx + 20 * u, hy - 42 * u], [hx - 12 * u, hy - 42 * u]]), "#7d848c", 2.2 * u);
        p.dot(hx, hy, 5.5 * u);
      }
    } else if (prop === "bags") {
      // a heavy grocery bag at the hand: paper bag with a baguette and leafy greens
      // poking out of the top, so the "carries heavy bags" beat reads at a glance
      p.stroke([[hx - 5 * u, hy - 14 * u], [hx + 5 * u, hy - 14 * u]], 3 * u, "#8A5A34");
      p.poly([[hx - 17 * u, hy - 6 * u], [hx + 17 * u, hy - 6 * u], [hx + 14 * u, hy + 34 * u], [hx - 14 * u, hy + 34 * u]], "#B98A4A", 2.5 * u);
      p.stroke([[hx - 16 * u, hy + 8 * u], [hx + 16 * u, hy + 8 * u]], 2 * u, "#8A5A34");
      p.stroke([[hx - 15 * u, hy + 20 * u], [hx + 15 * u, hy + 20 * u]], 2 * u, "#8A5A34");
      p.band([[hx - 8 * u, hy - 6 * u], [hx + 2 * u, hy - 26 * u]], "#D9A45A", 5 * u, 1.5 * u, "round");
      p.stroke([[hx + 8 * u, hy - 6 * u], [hx + 4 * u, hy - 22 * u]], 3.5 * u, "#4A7A3A");
      p.stroke([[hx + 12 * u, hy - 6 * u], [hx + 14 * u, hy - 18 * u]], 3.5 * u, "#5A8A4A");
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "bucket") {
      // metal bucket hanging from the hand: handle arc over the hand, water glint on top
      p.arc(hx, hy + 4 * u, 16 * u, 9 * u, 180, 360, 2.5 * u);
      p.poly([[hx - 17 * u, hy + 4 * u], [hx + 17 * u, hy + 4 * u], [hx + 13 * u, hy + 36 * u], [hx - 13 * u, hy + 36 * u]], "#5A7A8C", 2.5 * u);
      p.ell(hx, hy + 5 * u, 16 * u, 4 * u, "#7FB2C9", 2 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "basket") {
      // woven market basket hanging from the hand: handle arc over the hand, weave bands on the body
      p.arc(hx, hy + 4 * u, 16 * u, 9 * u, 180, 360, 2.5 * u);
      p.poly([[hx - 17 * u, hy + 4 * u], [hx + 17 * u, hy + 4 * u], [hx + 13 * u, hy + 34 * u], [hx - 13 * u, hy + 34 * u]], "#A8763E", 2.5 * u);
      p.stroke([[hx - 16 * u, hy + 14 * u], [hx + 16 * u, hy + 14 * u]], 2 * u, "#7A5426");
      p.stroke([[hx - 15 * u, hy + 24 * u], [hx + 15 * u, hy + 24 * u]], 2 * u, "#7A5426");
      p.ell(hx, hy + 5 * u, 15 * u, 4 * u, "#C89A5A", 2 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "hose") {
      // nozzle in the hand, hose curving down behind to the ground
      p.band([[hx, hy], [hx + 26 * u, hy + 10 * u]], "#8d949c", 5 * u, 1.5 * u, "round");
      p.line(curve([hx - 4 * u, hy + 6 * u], [hx - 34 * u, hy + 70 * u], [hx - 78 * u, sole - 8 * u]), "#3A3A3A", 9 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "form") {
      // a white form held upright in the hand: paper + three ruled lines (shot 10)
      p.poly([[hx - 13 * u, hy - 30 * u], [hx + 13 * u, hy - 30 * u], [hx + 13 * u, hy + 6 * u], [hx - 13 * u, hy + 6 * u]], "#F5F2EA", 2 * u);
      p.stroke([[hx - 8 * u, hy - 20 * u], [hx + 8 * u, hy - 20 * u]], 2 * u, "#8A8A8A");
      p.stroke([[hx - 8 * u, hy - 10 * u], [hx + 8 * u, hy - 10 * u]], 2 * u, "#8A8A8A");
      p.stroke([[hx - 8 * u, hy], [hx + 2 * u, hy]], 2 * u, "#8A8A8A");
      p.dot(hx, hy, 5.5 * u);
    } else if (hold && holdMap) {
      // a map held in the reaching hand, gripped at its left edge and held
      // out to the right. The "hold" mechanism only moves the arm to the
      // target, it never draws the object, so the map is drawn here.
      // FIX ROUND 2: Cornelius held nothing in the batch 2 still and
      // Raffles pointed at empty air. A prop branch always wins over hold
      // (this branch is last), so a character with a real prop is unaffected.
      // Ujangkeju batch 1e: gated on holdMap (opt-in); without it a hold hand
      // stays an empty ink dot, so phone/hip/crossed-arm poses draw no map.
      p.poly([[hx - 30 * u, hy - 55 * u], [hx + 130 * u, hy - 55 * u], [hx + 130 * u, hy + 55 * u], [hx - 30 * u, hy + 55 * u]], "#F5EED8", 2.2 * u);
      p.stroke([[hx - 15 * u, hy - 35 * u], [hx + 25 * u, hy - 22 * u], [hx + 65 * u, hy - 32 * u], [hx + 110 * u, hy - 15 * u]], 2 * u, "#3A5A6A");
      p.stroke([[hx - 10 * u, hy + 12 * u], [hx + 35 * u, hy + 28 * u], [hx + 80 * u, hy + 10 * u], [hx + 115 * u, hy + 25 * u]], 2 * u, "#3A5A6A");
      p.stroke([[hx - 5 * u, hy - 25 * u], [hx + 35 * u, hy], [hx + 75 * u, hy - 12 * u], [hx + 105 * u, hy + 18 * u]], 2.4 * u, "#A83A2A");
      p.stroke([[hx + 97 * u, hy + 10 * u], [hx + 113 * u, hy + 26 * u]], 2.4 * u, "#A83A2A");
      p.stroke([[hx + 97 * u, hy + 26 * u], [hx + 113 * u, hy + 10 * u]], 2.4 * u, "#A83A2A");
      p.dot(hx, hy, 5.5 * u);
    }
  }
  if (prop === "shako") { // carried by the left hand
    const [hx, hy] = arms[0].pts[2];
    p.poly([[hx - 14 * u, hy + 3 * u], [hx + 14 * u, hy + 3 * u], [hx + 16 * u, hy + 30 * u], [hx - 16 * u, hy + 30 * u]], "#3a3d47", 2.2 * u);
    p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
    p.dot(hx, hy, 5.5 * u);
  }
  // ---- head: rotates with the body, plus its own tilt about the chin ----
  const Ah = A + headTilt, [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  hatBehind(p, o, H, 300, hc, light, thick, ow, false);
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
  faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout", !!o.cloth, lookUp, !!o.scar, o.beard);
  p.rot = null;
};

export type SideOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stand" | "swing" | "push" | "run"; blink?: boolean | number; stomp?: number; pose?: number;
  /** step length as a multiple of 0.8 m (370 units): matches 1.6 m/s at 2 steps/s; scale by the view's foreshortening */
  stride?: number; light?: number; seed?: number;
  /** push mode: where the hands land at pose 1, in final canvas units (e.g. the swing kid's back) */
  hand?: [number, number];
  /** held prop in side view: bucket hangs from the near hand, hose aims forward from it, form is carried upright in it;
   *  bags: a heavy grocery bag hangs from each hand, so the "carries heavy bags" beat reads in the walk;
   *  broom: a push-broom held in the near hand, handle down-forward to a straw fan on the ground, so the
   *  "sweeps the street" beat reads (Fix 16, shots 32-33: the push pose had no broom at all) */
  prop?: "bucket" | "hose" | "form" | "bags" | "broom" | "basket" | "yoke";
};

/** two-bone leg, knee bending forward (+x) */
const ik = (hip: P2, ank: P2, l1: number, l2: number): P2 => {
  const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
  return [hip[0] + l1 * Math.cos(k), hip[1] + l1 * Math.sin(k)];
};

/** hip height of the seated kid in `swing` mode (design units); swingKid seats the torso bottom on the plank */
const SWING_HIP = 733;

/** side view facing screen-right; march footfalls land at phase 0 (near foot) and 0.5 (far foot), like the front view.
 *  The stance foot is planted: it slides back at exactly the walking speed while the hip rises and falls over it. */
export const bodySide = (p: Pen, o: Outfit, opts: SideOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, pose = 0, stride = 1, light = DEF_LIGHT, seed = 1, prop = null } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H: Blob = { ...headBlob(seed, Bd.a, 1), asym: 0.12, rot: rad(3 + 3 * (rnd(seed, 7) - 0.5)) };
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
  const thick = thickAngle(light), ow = 5 * u;
  const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
  const nearCol = mix(o.pants, INK, 0.35), farCol = mix(o.pants, INK, 0.55), footCol = o.boots;
  type LegS = { ank: P2; pitch: number; near: boolean };
  const legs: LegS[] = [];
  let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
  if (mode === "march" || mode === "run") {
    // "run" (polish pass, shots 8/11): the march cycloid with a high knee (liftH 95, ~0.4 m) and a
    // constant 12 deg forward lean, so the pose reads as running in a single still - at phase 0.25
    // (the S08/S11 still frames) one leg is planted and the other is at peak lift. March keeps its
    // low lift (40) and 1-7 deg lean. Both use the same footfall timing (phase 0 / 0.5).
    const S = 370 * stride, liftH = mode === "run" ? 95 : Math.max(22, 40 + 70 * (stomp - 1));
    const st = (ph: number) => {
      const c = (((phase + ph) % 1) + 1) % 1;
      if (c < 0.5) { const s = c / 0.5; return { x: S / 2 - S * s, h: 0, stance: true, s }; }
      const s = (c - 0.5) / 0.5; // swing: cycloid in world space, so the foot leaves and lands at zero ground speed
      return { x: -S / 2 + S * s - (S / Math.PI) * Math.sin(2 * Math.PI * s), h: liftH * Math.sin(Math.PI * s), stance: false, s };
    };
    const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
    const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s));
    hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
    for (const [L, near] of [[fL, false], [nL, true]] as const)
      legs.push({ ank: [300 + L.x, ankY - L.h], pitch: L.stance ? 0 : rad(35 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)), near });
    lean = mode === "run" ? 12 : 4 + 3 * Math.cos(2 * two * phase); // run: constant 12 deg forward lean; march: 7 deg at contact, 1 deg at passing
    nearFwd = nL.x / (S / 2);
  } else if (mode === "push") {
    hipY = ankY - 0.87 * legLen;
    legs.push({ ank: [300 - 0.5 * legLen, ankY], pitch: rad(-8), near: false }, { ank: [300 + 0.32 * legLen, ankY], pitch: 0, near: true });
    lean = 14 * pose;
  } else if (mode === "swing") {
    hipY = SWING_HIP;
    const a = rad(60 * pose);
    for (const [dx, near] of [[-6, false], [0, true]] as const) {
      const knee: P2 = [300 + l1 * 0.98 + dx * u, hipY + 6 * u];
      legs.push({ ank: [knee[0] + l2 * Math.sin(a), knee[1] + l2 * Math.cos(a)], pitch: -a * 0.5, near });
    }
  } else {
    legs.push({ ank: [300 - 4 * u, ankY], pitch: 0, near: false }, { ank: [300 + 4 * u, ankY], pitch: 0, near: true });
  }
  const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hip: P2 = [300, hipY];
  p.rot = null;
  for (const L of legs) {
    const knee = mode === "swing" ? ([300 + l1 * 0.98 + (L.near ? 0 : -6 * u), hipY + 6 * u] as P2) : ik(hip, L.ank, l1, l2);
    const hp0: P2 = [300 + (L.near ? 0 : -5 * u), hipY];
    p.stroke([hp0, knee, L.ank], 20 * u, L.near ? nearCol : farCol);
    const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
    footStroke(p, [L.ank[0] - 3 * u * c, L.ank[1] - 3 * u * s], [L.ank[0] + 13 * u * c, L.ank[1] + 13 * u * s + 0.5 * u],
      13 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
  }
  // ---- upper body leans about the hip ----
  p.rot = lean ? [rad(lean), 300, hipY] : null;
  const T: Blob = { a: (o.build === "stout" ? 0.36 : 0.31) * W, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.5, egg: 0.1, asym: 0.06,
    rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const armCol = mix(o.jacket, INK, 0.35), farArm = mix(o.jacket, INK, 0.5);
  const S: P2 = [tcx + 0.05 * T.a, chin + 0.14 * HH], aLen = 0.95 * HH;
  const swingArm = (ang: number): [P2, P2, P2] => {
    const e: P2 = [S[0] + Math.sin(ang) * aLen * 0.5, S[1] + Math.cos(ang) * aLen * 0.5], a2 = ang + rad(16) * Math.sign(ang || 1);
    return [S, e, [e[0] + Math.sin(a2) * aLen * 0.5, e[1] + Math.cos(a2) * aLen * 0.5]];
  };
  const rifle = !!o.rifle && (mode === "march" || mode === "stand");
  const B0: P2 = [tcx + 0.72 * T.a, chin + 0.58 * HH], B1: P2 = [tcx - 0.95 * T.a - 22 * u, crown - 0.4 * HH];
  let near: [P2, P2, P2], far: [P2, P2, P2] | null;
  if (mode === "swing") { near = [S, [S[0] + 12 * u, S[1] - 0.16 * HH], [300 + 6 * u, chin - 0.3 * HH]]; far = [S, [S[0] + 8 * u, S[1] - 0.18 * HH], [300 + 2 * u, chin - 0.36 * HH]]; }
  else if (mode === "push") {
    const reach = 0.55 * HH + 0.45 * HH * pose;
    let hN: P2 = [S[0] + reach, S[1] + 0.06 * HH];
    if (opts.hand) {
      // target is in final canvas units; the arm is drawn inside the lean rotation, so undo it
      const th = -rad(lean), dx = opts.hand[0] - 300, dy = opts.hand[1] - hipY;
      const tg: P2 = [300 + dx * Math.cos(th) - dy * Math.sin(th), hipY + dx * Math.sin(th) + dy * Math.cos(th)];
      hN = [hN[0] + (tg[0] - hN[0]) * pose, hN[1] + (tg[1] - hN[1]) * pose];
    }
    near = [S, [(S[0] + hN[0]) / 2, (S[1] + hN[1]) / 2 + 0.06 * HH], hN];
    far = swingArm(rad(8)); // far arm hangs: only one arm points (two parallel arms read as a double arm)
  } else if (rifle) { near = [S, [S[0] - 4 * u, S[1] + 0.42 * HH], B0]; far = mode === "march" ? swingArm(rad(30) * nearFwd) : swingArm(0); }
  else if (mode === "run") { near = swingArm(rad(-10)); far = swingArm(rad(35) * Math.sin(two * phase)); } // run: near arm carries the bucket low, far arm pumps with the stride
  else if (prop === "bucket" || prop === "bags" || prop === "basket") { near = swingArm(rad(10)); far = swingArm(rad(-8)); }
  else if (prop === "yoke") {
    // shoulder pole: both hands grip the pole just above shoulder height,
    // near hand forward, far hand back. Custom two-segment arms: the
    // swingArm helper cannot bend the elbow back up to the pole (its
    // forearm continues the upper arm's direction, always downward).
    const hN: P2 = [S[0] + 0.52 * HH, S[1] - 0.10 * HH];
    const hF: P2 = [S[0] - 0.52 * HH, S[1] - 0.10 * HH];
    near = [S, [(S[0] + hN[0]) / 2, (S[1] + hN[1]) / 2 + 0.08 * HH], hN];
    far = [S, [(S[0] + hF[0]) / 2, (S[1] + hF[1]) / 2 + 0.08 * HH], hF];
  }
  else if (prop === "form") { near = swingArm(rad(10)); far = swingArm(rad(-8)); } // paper carried at waist level
  else if (prop === "hose") {
    const reach = 0.6 * HH;
    near = [S, [S[0] + reach * 0.5, S[1] + 0.22 * HH], [S[0] + reach, S[1] + 0.34 * HH]];
    far = [S, [S[0] + reach * 0.4, S[1] + 0.12 * HH], [S[0] + reach * 0.85, S[1] + 0.22 * HH]];
  }
  else { near = swingArm(rad(-30) * nearFwd); far = mode === "march" ? swingArm(rad(30) * nearFwd) : null; }
  if (far) { p.stroke(curve(far[0], far[1], far[2]), 15 * u, farArm); p.dot(far[2][0], far[2][1], 13 * u); }
  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (o.belt) p.band([[tcx - 0.65 * T.a, chin - 0.05 * HH], [tcx + 0.75 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
    if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
    if (!o.dress) for (let i = 0; i < 3; i++) { const y = chin + 0.16 * HH + i * 0.24 * HH; p.dot(tcx + 0.8 * T.a, y, 3 * u, INK); p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7)); }
  });
  p.inkRing(tp, ow, thick);
  if (rifle) {
    p.band([B0, B1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(B0, B1, 0.6), B1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  p.stroke(curve(near[0], near[1], near[2]), 15 * u, armCol); p.dot(near[2][0], near[2][1], 13 * u);
  if (prop === "bucket") {
    const [hx, hy] = near[2];
    p.arc(hx, hy + 4 * u, 16 * u, 9 * u, 180, 360, 2.5 * u);
    p.poly([[hx - 17 * u, hy + 4 * u], [hx + 17 * u, hy + 4 * u], [hx + 13 * u, hy + 36 * u], [hx - 13 * u, hy + 36 * u]], "#5A7A8C", 2.5 * u);
    p.ell(hx, hy + 5 * u, 16 * u, 4 * u, "#7FB2C9", 2 * u);
    p.dot(hx, hy, 5.5 * u);
  } else if (prop === "broom") {
    // push-broom in the near hand: wooden handle from the hand down-forward to a straw
    // fan on the ground just ahead of the front foot, dust kicked up ahead of it.
    // (Fix 16, shots 32-33: the push pose had no broom, so the sweeping read as
    // standing by a traffic cone. The fan stays inside the 600-wide card: the hand
    // sits at ~450-500, so the fan lands at ~+0.32*HH, leaning forward.)
    const [hx, hy] = near[2];
    const bx = hx + 0.32 * HH, by = sole - 8 * u;
    p.band([[hx, hy], [bx, by]], "#8a5a34", 4.5 * u, 1.5 * u, "round");
    p.poly([[bx - 4 * u, by - 26 * u], [bx + 20 * u, by - 26 * u], [bx + 32 * u, by + 2 * u], [bx - 12 * u, by + 2 * u]], "#C8A84A", 2 * u);
    p.stroke([[bx + 2 * u, by - 22 * u], [bx + 26 * u, by - 22 * u]], 1.8 * u, "#A8823A");
    p.stroke([[bx + 6 * u, by - 14 * u], [bx + 24 * u, by - 14 * u]], 1.8 * u, "#A8823A");
    p.dot(bx + 40 * u, by - 4 * u, 3 * u, "#D8C890");
    p.dot(bx + 50 * u, by - 9 * u, 2.2 * u, "#D8C890");
    p.dot(hx, hy, 5.5 * u);
  } else if (prop === "hose") {
    const [hx, hy] = near[2];
    p.band([[hx, hy], [hx + 26 * u, hy + 10 * u]], "#8d949c", 5 * u, 1.5 * u, "round");
    p.line(curve([hx - 4 * u, hy + 6 * u], [hx - 34 * u, hy + 70 * u], [hx - 78 * u, sole - 8 * u]), "#3A3A3A", 9 * u);
    p.dot(hx, hy, 5.5 * u);
  } else if (prop === "bags") {
    // heavy grocery bags at both hands: the near bag is big with a baguette and leafy
    // greens poking out, the far bag is smaller behind the torso (Batch 4, shot 21)
    const [hx, hy] = near[2];
    p.stroke([[hx - 5 * u, hy - 14 * u], [hx + 5 * u, hy - 14 * u]], 3 * u, "#8A5A34");
    p.poly([[hx - 17 * u, hy - 6 * u], [hx + 17 * u, hy - 6 * u], [hx + 14 * u, hy + 34 * u], [hx - 14 * u, hy + 34 * u]], "#B98A4A", 2.5 * u);
    p.stroke([[hx - 16 * u, hy + 8 * u], [hx + 16 * u, hy + 8 * u]], 2 * u, "#8A5A34");
    p.stroke([[hx - 15 * u, hy + 20 * u], [hx + 15 * u, hy + 20 * u]], 2 * u, "#8A5A34");
    p.band([[hx - 8 * u, hy - 6 * u], [hx + 2 * u, hy - 26 * u]], "#D9A45A", 5 * u, 1.5 * u, "round");
    p.stroke([[hx + 8 * u, hy - 6 * u], [hx + 4 * u, hy - 22 * u]], 3.5 * u, "#4A7A3A");
    p.stroke([[hx + 12 * u, hy - 6 * u], [hx + 14 * u, hy - 18 * u]], 3.5 * u, "#5A8A4A");
    p.dot(hx, hy, 5.5 * u);
    if (far) {
      const [fx, fy] = far[2];
      p.stroke([[fx - 4 * u, fy - 12 * u], [fx + 4 * u, fy - 12 * u]], 2.5 * u, "#8A5A34");
      p.poly([[fx - 14 * u, fy - 5 * u], [fx + 14 * u, fy - 5 * u], [fx + 11 * u, fy + 28 * u], [fx - 11 * u, fy + 28 * u]], "#A87A3E", 2.2 * u);
      p.stroke([[fx - 13 * u, fy + 6 * u], [fx + 13 * u, fy + 6 * u]], 1.8 * u, "#7A5426");
      p.band([[fx - 6 * u, fy - 5 * u], [fx, fy - 20 * u]], "#C9984F", 4 * u, 1.2 * u, "round");
      p.dot(fx, fy, 5.5 * u);
    }
  } else if (prop === "basket") {
    // woven sulfur basket hanging from the near hand (Ijen S11): handle arc
    // over the hand, weave bands, YELLOW sulfur chunks heaped on top, so the
    // "carries sulfur" beat reads at a glance. Same drawing as the front-view
    // basket, plus yellow lumps instead of a plain top.
    // FIX ROUND 1 (wowo: kaku): the two baskets were mirror-perfect
    // trapezoids with level heaps. Now the near basket leans and bulges
    // (asymmetric sides, slanted weave bands, heap piled to one side) and
    // the far basket is smaller, darker and tilted the other way, so the
    // pair reads as two handmade baskets under a load, not a copy-paste.
    const [hx, hy] = near[2];
    p.arc(hx, hy + 4 * u, 16 * u, 9 * u, 180, 360, 2.5 * u);
    p.poly([[hx - 17 * u, hy + 4 * u], [hx + 15 * u, hy + 4 * u], [hx + 11 * u, hy + 36 * u], [hx - 13 * u, hy + 36 * u]], "#A8763E", 2.5 * u);
    p.stroke([[hx - 16 * u, hy + 14 * u], [hx + 15 * u, hy + 16 * u]], 2 * u, "#7A5426");
    p.stroke([[hx - 15 * u, hy + 24 * u], [hx + 14 * u, hy + 26 * u]], 2 * u, "#7A5426");
    p.ell(hx - 2 * u, hy + 5 * u, 15 * u, 4 * u, "#E8C83A", 2 * u);
    p.dot(hx - 8 * u, hy - 1 * u, 5.5 * u, "#E8C83A"); p.dot(hx + 4 * u, hy - 3 * u, 4 * u, "#D8B828");
    p.dot(hx - 1 * u, hy - 2 * u, 5 * u);
    if (far) {
      const [fx, fy] = far[2];
      p.arc(fx, fy + 4 * u, 13 * u, 7 * u, 180, 360, 2.2 * u);
      p.poly([[fx - 12 * u, fy + 4 * u], [fx + 14 * u, fy + 4 * u], [fx + 12 * u, fy + 30 * u], [fx - 9 * u, fy + 30 * u]], "#96703A", 2.2 * u);
      p.ell(fx + 2 * u, fy + 5 * u, 12 * u, 3.5 * u, "#E8C83A", 2 * u);
      p.dot(fx + 3 * u, fy, 5 * u);
    }
  } else if (prop === "yoke") {
    // FIX 8: pikulan bahu (shoulder pole) with two BIG woven baskets, one
    // hanging in front of the chest, one behind the back, yellow sulfur
    // heaped on top of each. Replaces the two small hand baskets (the old
    // S11 read as "carrying shopping bags", not a sulfur miner carrying a
    // 90 kg load). The pole rests across the shoulders; the hands grip it
    // (arm endpoints set in the "yoke" arm branch above).
    const py = S[1] - 0.06 * HH; // pole height, just above the shoulders
    const px0 = S[0] - 0.62 * HH, px1 = S[0] + 0.62 * HH;
    for (const [rx, dir] of [[px0, -1], [px1, 1]] as const) // ropes, behind the baskets
      p.stroke([[rx, py], [rx + dir * 2 * u, py + 0.30 * HH]], 2 * u, "#6A4A2A");
    p.band([[px0, py + 2 * u], [S[0], py - 3 * u]], "#8A6A3A", 5 * u, 1.5 * u, "round");
    p.band([[S[0], py - 3 * u], [px1, py + 2 * u]], "#8A6A3A", 5 * u, 1.5 * u, "round");
    p.dot(S[0] + 0.52 * HH, py - 1 * u, 5.5 * u); // near hand grips the pole
    p.dot(S[0] - 0.52 * HH, py - 1 * u, 5.5 * u); // far hand grips the pole
    for (const [bx, dark] of [[px0, true], [px1, false]] as const) { // two big baskets
      const by = py + 0.30 * HH;
      p.poly([[bx - 22 * u, by], [bx + 22 * u, by], [bx + 17 * u, by + 38 * u], [bx - 17 * u, by + 38 * u]], dark ? "#96703A" : "#A8763E", 2.5 * u);
      p.stroke([[bx - 21 * u, by + 13 * u], [bx + 21 * u, by + 13 * u]], 2 * u, "#7A5426");
      p.stroke([[bx - 19 * u, by + 25 * u], [bx + 19 * u, by + 25 * u]], 2 * u, "#7A5426");
      p.ell(bx, by + 1 * u, 20 * u, 5 * u, "#E8C83A", 2 * u);
      p.dot(bx - 8 * u, by - 4 * u, 6 * u, "#E8C83A"); p.dot(bx + 7 * u, by - 5 * u, 5 * u, "#D8B828"); p.dot(bx, by - 2 * u, 5 * u, "#F0D84A");
    }
  } else if (prop === "form") {
    // white form carried upright in the near hand: paper + three ruled lines (shot 10)
    const [hx, hy] = near[2];
    p.poly([[hx - 10 * u, hy - 32 * u], [hx + 14 * u, hy - 32 * u], [hx + 14 * u, hy + 4 * u], [hx - 10 * u, hy + 4 * u]], "#F5F2EA", 2 * u);
    p.stroke([[hx - 5 * u, hy - 22 * u], [hx + 9 * u, hy - 22 * u]], 2 * u, "#8A8A8A");
    p.stroke([[hx - 5 * u, hy - 12 * u], [hx + 9 * u, hy - 12 * u]], 2 * u, "#8A8A8A");
    p.stroke([[hx - 5 * u, hy - 2 * u], [hx + 4 * u, hy - 2 * u]], 2 * u, "#8A8A8A");
    p.dot(hx, hy, 5.5 * u);
  }
  // ---- head ----
  const hx = 300 + 4 * u;
  hatBehind(p, o, H, hx, hc, light, thick, ow, true);
  const hp = blobPts(hx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
  faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout", !!o.cloth, !!o.scar, o.beard);
  p.rot = null;
};

/** rope + seat + seated kid on a 700 x 2300 canvas; the pivot is design (350, 20); kid drawn at 0.92 scale */
export const swingKid = (p: Pen, o: Outfit, kick: number, expr: Expr, light = DEF_LIGHT, blink: number = 0) => {
  const rope = 1830, k = 1.1, HH = 2 * headBlob(5, BUILD[o.build ?? "adult"].a, 1).b;
  // two ropes from the pivot to the ends of a wide plank, the kid framed between them: a single rope behind the kid
  // ended at the cap and read as a hanging. Far rope behind the kid, near rope drawn over (clear of the face).
  const seat = rope + 18, x0 = 150, x1 = 550;
  p.line([[350, 20], [x0 + 16, seat + 4]], "#a07a4c", 10);
  p.poly(rrect(x0, seat, x1, seat + 36, 10), "#b5653f", 9);
  const g = p.g;
  g.save();
  g.translate(350 - 300 * k, rope + 18 - (SWING_HIP + 0.12 * HH) * k);
  g.scale(k, k);
  bodySide(new Pen(g), o, { expr, mode: "swing", pose: kick, light, seed: 5, blink });
  g.restore();
  p.line([[350, 20], [x1 - 16, seat + 4]], "#a07a4c", 10);
};

// ---------------- effects ----------------
export const fxNote = (p: Pen, kind: number, col = "#1f2a44") => {
  p.ell(70, 200, 46, 34, col, 8, 0, 360, -20);
  p.stroke([[110, 190], [110, 40]], 14);
  if (kind === 0) p.poly([[110, 40], [170, 70], [170, 110], [110, 82]], col, 8);
  else {
    p.ell(150, 170, 40, 30, col, 8, 0, 360, -20);
    p.stroke([[186, 160], [186, 20]], 14);
    p.poly([[110, 40], [186, 20], [186, 50], [110, 70]], col, 8);
  }
};

/** spark / impact star on a 500 x 500 canvas; t in 0..1 */
export const fxBurst = (p: Pen, t: number, col = "#fff3b0", rays = 10, r0 = 40, r1 = 230) => {
  const c = 250, e = 1 - (1 - t) ** 3;
  for (let i = 0; i < rays; i++) {
    const a = rad((i * 360) / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
    p.poly([[c + r0 * 0.5 * Math.cos(a + 0.18), c + r0 * 0.5 * Math.sin(a + 0.18)], [c + ra * Math.cos(a), c + ra * Math.sin(a)],
      [c + r0 * 0.5 * Math.cos(a - 0.18), c + r0 * 0.5 * Math.sin(a - 0.18)]], col, Math.max(3, 8 * (1 - t)));
  }
  if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};

/** water splash crown on an 800 x 800 canvas; t in 0..1 */
export const fxSplash = (p: Pen, t: number) => {
  const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
  const blue = "#bfe8ff", deep = "#6cc0f0";
  if (rise > 0.02) {
    const pts: P2[] = [];
    for (let i = 0; i < 19; i++) {
      const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
      pts.push([c - 330 + (660 * i) / 18, size - 120 - h]);
    }
    p.poly([...pts, [c + 330, size - 90], [c - 330, size - 90]], blue, 10);
    p.ell(c, size - 100, 360, 46, deep, 10);
  }
  for (let i = 0; i < 8; i++) {
    const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
    if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
  }
};

/** dust puff on a 300 x 300 canvas; t in 0..1 */
export const fxPuff = (p: Pen, t: number) => {
  for (let i = 0; i < 5; i++) {
    const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
    p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${(1 - t).toFixed(3)})`, 0);
  }
};

/** circling stars on a 420 x 210 canvas */
export const fxStars = (p: Pen, t: number) => {
  for (let i = 0; i < 4; i++) {
    const a = t * Math.PI * 2 + (i * Math.PI) / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts: P2[] = [];
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90); pts.push([x + r * Math.cos(b), y + r * Math.sin(b)]); }
    p.poly(pts, "#ffd84a", 6);
  }
};

/** three jittering strain ticks on a 300 x 300 canvas */
export const fxCreak = (p: Pen, t: number) => {
  const j = 6 * Math.sin(t * 40);
  for (const a of [-30, 0, 30]) {
    const b = rad(a - 90);
    p.stroke([[150 + 70 * Math.cos(b) + j, 230 + 70 * Math.sin(b)], [150 + 100 * Math.cos(b) + 10 + j, 230 + 100 * Math.sin(b)],
      [150 + 130 * Math.cos(b) + j, 230 + 130 * Math.sin(b)]], 10);
  }
};

/** flat water ring (drawn top-down) on a 600 x 600 canvas; t in 0..1 */
export const fxRing = (p: Pen, t: number) => {
  // thin light water rings (white crest, pale blue trailing rings), thinning as they spread
  const g = p.g;
  for (let k = 0; k < 3; k++) {
    const u = t - k * 0.22;
    if (u <= 0 || u >= 1) continue;
    g.beginPath(); g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
    g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa"; g.lineWidth = 9 * (1 - u) + 3; g.stroke();
  }
};

/** text-free sign on a 700 x 520 canvas: "no marching in step on the bridge". A bridge (deck + arch + piers), four
 *  identical pairs of marching legs in the same stride (in step), a bold red X over all of it. */
export const fxSign = (p: Pen) => {
  const g = p.g, RED = "#d42f2f";
  p.poly(rrect(14, 14, 686, 506, 40), "#f6ecd2", 0);
  p.poly(rrect(14, 14, 686, 506, 40), null, 14);
  // bridge: deck, stone arch underneath, two piers
  p.poly(rrect(70, 352, 630, 384, 8), "#8a5a3a", 9);
  g.beginPath(); g.moveTo(112, 470); g.quadraticCurveTo(350, 300, 588, 470);
  g.strokeStyle = INK; g.lineWidth = 16; g.lineCap = "round"; g.stroke();
  for (const x of [88, 612]) p.poly(rrect(x - 16, 384, x + 16, 470, 4), "#8a5a3a", 9);
  // four identical soldiers' legs mid-stride: same leg forward on every one = in step
  for (const x of [150, 278, 406, 534]) {
    p.poly(rrect(x - 30, 150, x + 30, 214, 14), "#357650", 9);                  // coat hem
    p.stroke([[x - 8, 210], [x + 34, 262], [x + 46, 338]], 15, INK);           // front leg
    p.stroke([[x + 6, 210], [x - 12, 274], [x - 36, 336]], 15, INK);           // back leg
    p.poly(rrect(x + 30, 330, x + 74, 350, 9), INK, 0);                          // boots point forward
    p.poly(rrect(x - 52, 328, x - 8, 348, 9), INK, 0);
  }
  // big red X
  for (const [a, b] of [[[96, 70], [604, 452]], [[604, 70], [96, 452]]] as [[number, number], [number, number]][]) {
    p.stroke([a, b], 58, "#ffffff");
    p.stroke([a, b], 42, RED);
  }
};

/** soft cartoon cloud on a 600 x 300 canvas */
export const fxCloud = (p: Pen, seed: number) => {
  const blobs: [number, number, number][] = [[150, 190, 80], [250, 150, 105], [360, 160, 95], [450, 195, 70], [300, 210, 90]];
  for (const [x, y, r] of blobs) p.ell(x + ((seed * 37) % 20) - 10, y, r, r * 0.8, "#ffffff", 0);
  p.ell(300, 235, 230, 40, "#ffffff", 0);
};

/** cast shadow on a 128 x 256 canvas: dark soft contact pool at the feet (y 205) and a softer tail that runs up the
 *  canvas = away from the sun, fading with distance; multiply colour (sRGB-encoded linear ratio), white = no change */
export const fxShadow = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 256);
  g.save(); g.filter = "blur(9px)";
  const lg = g.createLinearGradient(0, 205, 0, 22);
  lg.addColorStop(0, mix(col, WHITE, 0.08)); lg.addColorStop(0.55, mix(col, WHITE, 0.3)); lg.addColorStop(1, mix(col, WHITE, 0.85));
  g.fillStyle = lg;
  g.beginPath(); g.moveTo(40, 205); g.bezierCurveTo(36, 120, 46, 50, 64, 30); g.bezierCurveTo(82, 50, 92, 120, 88, 205); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2); g.fill();
  g.restore();
};

/** tight contact shadow right under the feet on a 128 x 128 canvas: dark core, short fall-off (multiply colour) */
export const fxContact = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.32, 0.02], [0.5, 0.22], [0.66, 0.58], [0.82, 0.88], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

/** floating wooden plank, side-on, on a 320 x 110 canvas */
export const fxPlank = (p: Pen) => {
  p.poly(rrect(14, 30, 306, 78, 10), "#a8744a", 9);
  p.line([[40, 46], [150, 44], [270, 50]], "#7d5234", 4);
  p.line([[60, 62], [200, 64], [284, 60]], "#7d5234", 4);
  p.dot(36, 54, 5, INK); p.dot(284, 54, 5, INK);
};

/** floating marching drum (no text) on a 260 x 240 canvas: white shell, red hoops, ink zig-zag cord */
export const fxDrum = (p: Pen) => {
  p.poly(rrect(40, 70, 220, 190, 16), "#f1ece0", 9);
  p.poly(rrect(32, 58, 228, 86, 12), "#c9373a", 8);
  p.poly(rrect(32, 176, 228, 204, 12), "#c9373a", 8);
  p.line([[52, 88], [82, 172], [112, 88], [142, 172], [172, 88], [202, 172]], INK, 6);
  p.ell(130, 58, 98, 18, "#f7f3ea", 8);
};

/** soft ground contact blob on a 128 x 128 canvas, multiply colour (sRGB-encoded linear ratio) in the centre */
export const fxBlob = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  // soft contact shadow: flat core, then a long smooth (roughly gaussian) fall-off to white = no change
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.5, 0.04], [0.64, 0.18], [0.76, 0.42], [0.87, 0.72], [0.95, 0.92], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};
