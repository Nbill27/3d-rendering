// Layar HP generik untuk "Rohman motivator" (adaptasi pola Bowo). Tanpa brand, logo, URL.
// Canvas 640x1280, tekstur untuk makro + prop HP.
import * as THREE from "three";
import { PAL, FONT } from "./palette";

type Ctx = CanvasRenderingContext2D;
const INK = PAL.ink;

function rr(g: Ctx, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
}
function txt(g: Ctx, s: string, x: number, y: number, size: number, color: string,
  align: CanvasTextAlign = "center", weight = 800) {
  g.fillStyle = color;
  g.font = `${weight} ${size}px ${FONT}`;
  g.textAlign = align; g.textBaseline = "middle";
  g.fillText(s, x, y);
}
function card(g: Ctx, x: number, y: number, w: number, h: number, fill = "#FFFFFF") {
  g.fillStyle = "rgba(43,33,53,0.16)";
  rr(g, x + 4, y + 8, w, h, 30); g.fill();
  g.fillStyle = fill;
  rr(g, x, y, w, h, 30); g.fill();
  g.strokeStyle = "rgba(43,33,53,0.22)"; g.lineWidth = 3; g.stroke();
}
function statusBar(g: Ctx, time: string) {
  g.fillStyle = INK; g.fillRect(0, 0, 640, 54);
  txt(g, time, 36, 29, 30, "#FFF", "left", 700);
  for (let i = 0; i < 4; i++) {
    g.fillStyle = i < 3 ? "#FFF" : "rgba(255,255,255,0.4)";
    g.fillRect(492 + i * 20, 36 - i * 7, 13, 8 + i * 7);
  }
  g.strokeStyle = "#FFF"; g.lineWidth = 3;
  rr(g, 580, 16, 44, 24, 6); g.stroke();
  g.fillStyle = PAL.mustard; g.fillRect(584, 20, 26, 16);
}
function base(g: Ctx, header: string, sub: string, time = "21.14") {
  const grad = g.createLinearGradient(0, 0, 0, 1280);
  grad.addColorStop(0, "#FFF8EA"); grad.addColorStop(1, "#F3E4C6");
  g.fillStyle = grad; g.fillRect(0, 0, 640, 1280);
  statusBar(g, time);
  const hg = g.createLinearGradient(0, 54, 640, 250);
  hg.addColorStop(0, PAL.tealDark); hg.addColorStop(1, PAL.teal);
  g.fillStyle = hg; g.fillRect(0, 54, 640, 196);
  g.fillStyle = "rgba(242,179,61,0.45)";
  g.beginPath(); g.arc(612, 66, 58, 0, Math.PI * 2); g.fill();
  g.fillStyle = "rgba(255,255,255,0.14)";
  g.beginPath(); g.arc(70, 230, 70, 0, Math.PI * 2); g.fill();
  txt(g, header, 320, 132, 54, "#FFFFFF");
  txt(g, sub, 320, 196, 32, PAL.mustardLight, "center", 600);
}
function avatar(g: Ctx, x: number, y: number, r: number, col: string, label: string) {
  g.fillStyle = col;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "rgba(43,33,53,0.3)"; g.lineWidth = 3; g.stroke();
  txt(g, label, x, y + 2, r * 0.95, "#FFF");
}
function heart(g: Ctx, x: number, y: number, s: number, col: string) {
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(x, y + s * 0.85);
  g.bezierCurveTo(x - s * 1.1, y + s * 0.1, x - s * 0.75, y - s * 0.8, x - s * 0.32, y - s * 0.8);
  g.bezierCurveTo(x - s * 0.1, y - s * 0.8, x, y - s * 0.62, x, y - s * 0.5);
  g.bezierCurveTo(x, y - s * 0.62, x + s * 0.1, y - s * 0.8, x + s * 0.32, y - s * 0.8);
  g.bezierCurveTo(x + s * 0.75, y - s * 0.8, x + s * 1.1, y + s * 0.1, x, y + s * 0.85);
  g.closePath(); g.fill();
}

export type ScreenId = "kesehatan" | "komentar" | "promo" | "chatTeman" | "alarmTidur" | "upload" | "kataBijak" | "podcast" | "riset";

const DRAW: Record<ScreenId, (g: Ctx) => void> = {
  kesehatan(g) {
    base(g, "KONTEN SEHAT", "yang lewat di beranda Rohman");
    card(g, 44, 292, 552, 470);
    // ilustrasi: gelas es kopi dengan tanda silang gula
    g.fillStyle = "#F7E3BC"; rr(g, 74, 322, 492, 300, 24); g.fill();
    g.fillStyle = "rgba(255,255,255,0.75)";
    g.beginPath();
    g.moveTo(262, 372); g.lineTo(378, 372); g.lineTo(362, 596); g.lineTo(278, 596);
    g.closePath(); g.fill();
    g.fillStyle = "#7A4A28";
    g.beginPath();
    g.moveTo(268, 420); g.lineTo(372, 420); g.lineTo(362, 596); g.lineTo(278, 596);
    g.closePath(); g.fill();
    g.fillStyle = "#4A2C14";
    g.beginPath();
    g.moveTo(278, 540); g.lineTo(362, 540); g.lineTo(362, 596); g.lineTo(278, 596);
    g.closePath(); g.fill();
    g.strokeStyle = PAL.chili; g.lineWidth = 17; g.lineCap = "round";
    g.beginPath(); g.moveTo(352, 356); g.lineTo(322, 470); g.stroke();
    g.strokeStyle = PAL.chili; g.lineWidth = 15;
    g.beginPath(); g.moveTo(222, 386); g.lineTo(418, 578); g.stroke();
    g.beginPath(); g.moveTo(418, 386); g.lineTo(222, 578); g.stroke();
    txt(g, "Gula berlebih tiap hari", 320, 678, 40, INK);
    txt(g, "bisa bikin badan cepat capek", 320, 726, 32, "#7A6F5C", "center", 600);
    card(g, 44, 800, 552, 190);
    avatar(g, 126, 895, 44, PAL.teal, "S");
    txt(g, "Jalan kaki 20 menit", 196, 862, 38, INK, "left");
    txt(g, "sehari saja sudah membantu", 196, 916, 31, "#7A6F5C", "left", 600);
    g.fillStyle = PAL.chili; rr(g, 44, 1030, 552, 104, 28); g.fill();
    txt(g, "Rohman: ini pasti haters", 320, 1084, 42, "#FFFFFF");
    txt(g, "geser, tidak usah dibaca", 320, 1196, 30, "#9A8A6E", "center", 600);
  },
  komentar(g) {
    base(g, "KOLOM KOMENTAR", "postingan motivasi Rohman");
    const rows: [string, string, string, string][] = [
      ["R", PAL.teal, "rani.makan", "semangat, sehat selalu ya"],
      ["D", PAL.mustard, "dimas.jalan", "sesekali jalan pagi yuk"],
      ["R", PAL.mustard, "rohman.motivasi", "mindset dulu, kawan!"],
      ["R", PAL.mustard, "rohman.motivasi", "proses tidak mengkhianati hasil."],
      ["S", "#7A5AA8", "sinta.lari", "kami cuma khawatir"],
    ];
    rows.forEach(([ini, col, name, msg], i) => {
      const y = 300 + i * 172;
      const mine = name === "rohman.motivasi";
      card(g, 44, y, 552, 148, mine ? "#FFF0D6" : "#FFFFFF");
      avatar(g, 116, y + 74, 40, col, ini);
      txt(g, name, 178, y + 44, 34, INK, "left");
      txt(g, msg, 178, y + 98, 29, "#5A4E3E", "left", 600);
      heart(g, 548, y + 62, 20, mine ? PAL.chili : "#D8C9AE");
      txt(g, mine ? "212" : "8", 548, y + 112, 26, "#9A8A6E", "center", 600);
    });
    g.fillStyle = "#FFFFFF"; rr(g, 44, 1172, 552, 72, 36); g.fill();
    g.strokeStyle = "rgba(43,33,53,0.25)"; g.lineWidth = 3; g.stroke();
    txt(g, "Rohman mengetik balasan...", 84, 1210, 30, "#9A8A6E", "left", 600);
  },
  promo(g) {
    base(g, "PROMO HARI INI", "notifikasi yang ditunggu Rohman", "11.58");
    card(g, 44, 292, 552, 560);
    g.fillStyle = PAL.mustard; rr(g, 74, 322, 492, 330, 24); g.fill();
    g.fillStyle = PAL.chili;
    for (let i = 0; i < 12; i++) {
      g.save(); g.translate(320, 487); g.rotate((i / 12) * Math.PI * 2);
      g.fillRect(-13, -210, 26, 76); g.restore();
    }
    g.fillStyle = "#FFFFFF"; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.arc(320, 487, 112, 0, Math.PI * 2); g.fill(); g.stroke();
    txt(g, "BELI 1", 320, 448, 56, PAL.chiliDark);
    txt(g, "GRATIS 1", 320, 516, 56, INK);
    txt(g, "Ayam geprek + es kopi", 320, 716, 42, INK);
    txt(g, "berlaku sampai malam ini", 320, 770, 32, "#7A6F5C", "center", 600);
    g.fillStyle = PAL.chili; rr(g, 44, 896, 552, 116, 30); g.fill();
    txt(g, "PESAN SEKARANG", 320, 956, 46, "#FFFFFF");
    card(g, 44, 1052, 552, 132);
    txt(g, "Rohman langsung berdiri", 320, 1100, 36, PAL.tealDark);
    txt(g, "lari pun jadi semangat", 320, 1148, 30, "#7A6F5C", "center", 600);
  },
  chatTeman(g) {
    base(g, "CHAT TEMAN", "tongkrongan sebelah rumah", "20.03");
    const bubbles: [string, boolean, number][] = [
      ["Wo, besok jalan pagi yuk", false, 300],
      ["santai, mindset dulu", true, 472],
      ["mindset juga butuh aksi", false, 644],
      ["kalian ini haters semua", true, 816],
      ["kami temanmu, bukan hater", false, 988],
    ];
    bubbles.forEach(([msg, mine, y]) => {
      g.font = `600 31px ${FONT}`;
      const w = Math.min(500, g.measureText(msg).width + 60);
      const x = mine ? 596 - w : 44;
      g.fillStyle = mine ? PAL.teal : "#FFFFFF";
      rr(g, x, y, w, 118, 30); g.fill();
      if (!mine) { g.strokeStyle = "rgba(43,33,53,0.2)"; g.lineWidth = 3; g.stroke(); }
      txt(g, msg, x + w / 2, y + 60, 31, mine ? "#FFFFFF" : INK, "center", 600);
    });
    g.fillStyle = "#FFFFFF"; rr(g, 44, 1156, 440, 76, 38); g.fill();
    g.strokeStyle = "rgba(43,33,53,0.25)"; g.lineWidth = 3; g.stroke();
    txt(g, "Ketik pesan", 84, 1196, 30, "#9A8A6E", "left", 600);
    g.fillStyle = PAL.chili;
    g.beginPath(); g.arc(548, 1194, 40, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#FFF";
    g.beginPath();
    g.moveTo(530, 1176); g.lineTo(572, 1194); g.lineTo(530, 1212); g.lineTo(538, 1194);
    g.closePath(); g.fill();
  },
  alarmTidur(g) {
    const grad = g.createLinearGradient(0, 0, 0, 1280);
    grad.addColorStop(0, PAL.night); grad.addColorStop(1, "#332A52");
    g.fillStyle = grad; g.fillRect(0, 0, 640, 1280);
    statusBar(g, "05.00");
    g.fillStyle = PAL.mustardLight;
    const stars: [number, number][] = [[80, 180], [540, 150], [130, 420], [520, 470], [70, 760], [570, 820], [300, 130]];
    for (const [x, y] of stars) { g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2); g.fill(); }
    // bulan sabit
    g.fillStyle = PAL.mustardLight;
    g.beginPath(); g.arc(320, 330, 92, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#241E40";
    g.beginPath(); g.arc(368, 302, 80, 0, Math.PI * 2); g.fill();
    txt(g, "05.00", 320, 560, 130, "#FFFFFF");
    txt(g, "target bangun pagi ini", 320, 656, 36, PAL.tealLight, "center", 600);
    card(g, 64, 736, 512, 220, "rgba(255,255,255,0.96)");
    txt(g, "Waktunya bangun, Man", 320, 806, 42, INK);
    txt(g, "alarm ini sudah bunyi 5 kali", 320, 868, 32, "#7A6F5C", "center", 600);
    g.fillStyle = PAL.chili; rr(g, 64, 1000, 512, 104, 30); g.fill();
    txt(g, "TUNDA LAGI", 320, 1054, 44, "#FFFFFF");
    txt(g, "lima menit lagi saja...", 320, 1170, 32, "rgba(255,255,255,0.75)", "center", 600);
  },
  upload(g) {
    base(g, "UPLOAD KONTEN", "video motivasi hari ini", "07.12");
    card(g, 44, 292, 552, 430);
    g.fillStyle = PAL.mustard; rr(g, 74, 322, 492, 260, 24); g.fill();
    g.fillStyle = "#FFFFFF";
    g.beginPath(); g.moveTo(288, 392); g.lineTo(288, 512); g.lineTo(392, 452); g.closePath(); g.fill();
    txt(g, "5 KEBIASAAN ORANG SUKSES", 320, 636, 36, INK);
    txt(g, "yang nomor 3 paling penting", 320, 682, 30, "#7A6F5C", "center", 600);
    card(g, 44, 760, 552, 170);
    txt(g, "Mengunggah...", 320, 818, 38, INK);
    g.fillStyle = "#EAD9B8"; rr(g, 84, 862, 472, 26, 13); g.fill();
    g.fillStyle = PAL.teal; rr(g, 84, 862, 330, 26, 13); g.fill();
    g.fillStyle = PAL.chili; rr(g, 44, 976, 552, 104, 28); g.fill();
    txt(g, "POSTING SEKARANG", 320, 1030, 42, "#FFFFFF");
    txt(g, "penonton menunggu nasihatmu", 320, 1150, 30, "#9A8A6E", "center", 600);
  },
  kataBijak(g) {
    base(g, "KATA BIJAK PAGI", "diketik sebelum sarapan", "05.47");
    card(g, 44, 292, 552, 520, "#FFF0D6");
    txt(g, "DISIPLIN", 320, 392, 74, PAL.chiliDark);
    txt(g, "adalah jembatan antara", 320, 482, 36, INK, "center", 600);
    txt(g, "target dan hasil.", 320, 536, 36, INK, "center", 600);
    txt(g, "Bangun pagi. Kerja keras.", 320, 632, 34, PAL.tealDark);
    txt(g, "Jangan menunda.", 320, 684, 34, PAL.tealDark);
    txt(g, "- Rohman", 500, 762, 32, "#7A6F5C", "center", 600);
    g.fillStyle = PAL.teal; rr(g, 44, 856, 552, 104, 28); g.fill();
    txt(g, "BAGIKAN KE SEMUA", 320, 910, 42, "#FFFFFF");
    card(g, 44, 1000, 552, 150);
    avatar(g, 126, 1075, 42, PAL.mustard, "R");
    txt(g, "pengikut bertambah 12", 196, 1052, 34, INK, "left");
    txt(g, "dompet belum ikut bertambah", 196, 1104, 29, "#7A6F5C", "left", 600);
  },
  podcast(g) {
    base(g, "PODCAST SUKSES", "episode mindset pengusaha", "21.40");
    card(g, 44, 292, 552, 470);
    g.fillStyle = PAL.ink; rr(g, 74, 322, 492, 300, 24); g.fill();
    g.fillStyle = PAL.mustard;
    g.beginPath(); g.arc(320, 452, 74, 0, Math.PI * 2); g.fill();
    g.fillStyle = INK;
    rr(g, 300, 398, 40, 92, 20); g.fill();
    g.strokeStyle = "#FFFFFF"; g.lineWidth = 9;
    g.beginPath(); g.arc(320, 452, 62, 0.25, Math.PI - 0.25); g.stroke();
    txt(g, "Mindset dulu, modal belakangan", 320, 678, 34, INK);
    txt(g, "didengarkan sambil rebahan", 320, 726, 30, "#7A6F5C", "center", 600);
    card(g, 44, 800, 552, 180);
    txt(g, "Putar episode berikutnya", 320, 862, 36, INK);
    g.fillStyle = "#EAD9B8"; rr(g, 84, 918, 472, 22, 11); g.fill();
    g.fillStyle = PAL.chili; rr(g, 84, 918, 410, 22, 11); g.fill();
    txt(g, "sudah 3 jam menonton, belum mulai", 320, 1080, 30, "#9A8A6E", "center", 600);
  },
  riset(g) {
    base(g, "RISET BISNIS", "tab terbuka sejak dua tahun lalu", "23.58");
    const rows = ["cara mulai usaha tanpa modal", "bisnis yang pasti untung", "mindset orang kaya", "cara cepat kaya 2026", "usaha sampingan modal kecil"];
    rows.forEach((r, i) => {
      const y = 292 + i * 158;
      card(g, 44, y, 552, 128);
      avatar(g, 116, y + 64, 38, [PAL.teal, PAL.mustard, PAL.chili, "#7A5AA8", PAL.leaf][i], String(i + 1));
      txt(g, r, 178, y + 50, 31, INK, "left");
      txt(g, i === 0 ? "dibuka 214 kali" : "belum dipraktikkan", 178, y + 96, 28, "#7A6F5C", "left", 600);
    });
    txt(g, "riset dulu, mulai nanti", 320, 1140, 32, PAL.chiliDark);
  },
};

export function screenTexture(id: ScreenId): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 640; c.height = 1280;
  DRAW[id](c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
export function drawScreen(g: Ctx, id: ScreenId) { DRAW[id](g); }
export const SCREEN_IDS = Object.keys(DRAW) as ScreenId[];
