// Layar HP generik BARU (library v2). Tanpa brand, logo, URL, bonus,
// atau ajakan meminjam. Nominal hanya dari narasi: 500.000, 1.000.000,
// 2.000.000, 100.000. Canvas 640x1280, tekstur untuk makro + prop HP.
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
  g.fillStyle = "rgba(30,36,48,0.18)";
  rr(g, x + 4, y + 8, w, h, 30); g.fill();
  g.fillStyle = fill;
  rr(g, x, y, w, h, 30); g.fill();
  g.strokeStyle = "rgba(30,36,48,0.25)"; g.lineWidth = 3; g.stroke();
}
function base(g: Ctx, header: string, sub?: string) {
  const grad = g.createLinearGradient(0, 0, 0, 1280);
  grad.addColorStop(0, "#F7F1E2"); grad.addColorStop(1, "#EADFC6");
  g.fillStyle = grad; g.fillRect(0, 0, 640, 1280);
  // status bar
  g.fillStyle = INK; g.fillRect(0, 0, 640, 54);
  txt(g, "19.47", 36, 29, 30, "#FFF", "left", 700);
  for (let i = 0; i < 4; i++) {
    g.fillStyle = i < 3 ? "#FFF" : "rgba(255,255,255,0.4)";
    g.fillRect(492 + i * 20, 36 - i * 7, 13, 8 + i * 7);
  }
  g.strokeStyle = "#FFF"; g.lineWidth = 3;
  rr(g, 580, 16, 44, 24, 6); g.stroke();
  g.fillStyle = PAL.orange; g.fillRect(584, 20, 26, 16);
  // header gradien ungu-oranye
  const hg = g.createLinearGradient(0, 54, 640, 250);
  hg.addColorStop(0, PAL.dusk); hg.addColorStop(1, "#6B4A7A");
  g.fillStyle = hg; g.fillRect(0, 54, 640, 196);
  g.fillStyle = "rgba(242,140,30,0.5)";
  g.beginPath(); g.arc(612, 66, 58, 0, Math.PI * 2); g.fill();
  g.fillStyle = "rgba(255,255,255,0.14)";
  g.beginPath(); g.arc(70, 230, 70, 0, Math.PI * 2); g.fill();
  txt(g, header, 320, sub ? 132 : 152, 56, "#FFFFFF");
  if (sub) txt(g, sub, 320, 196, 32, "#F3E9D2", "center", 600);
}
function badge(g: Ctx, s: string, x: number, y: number, bg: string) {
  g.font = `800 28px ${FONT}`;
  const w = g.measureText(s).width + 44;
  g.fillStyle = bg; rr(g, x - w / 2, y - 26, w, 52, 26); g.fill();
  txt(g, s, x, y + 2, 28, "#FFF");
}
function bell(g: Ctx, x: number, y: number, r: number, bg: string) {
  g.fillStyle = bg;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#FFF";
  g.beginPath();
  g.moveTo(x - r * 0.42, y + r * 0.34);
  g.quadraticCurveTo(x - r * 0.4, y - r * 0.3, x, y - r * 0.52);
  g.quadraticCurveTo(x + r * 0.4, y - r * 0.3, x + r * 0.42, y + r * 0.34);
  g.closePath(); g.fill();
  g.fillRect(x - r * 0.52, y + r * 0.3, r * 1.04, r * 0.14);
  g.beginPath(); g.arc(x, y + r * 0.58, r * 0.16, 0, Math.PI * 2); g.fill();
}

export type ScreenId =
  | "apps" | "formDisetujui" | "transferMasuk" | "panggilan" | "notifTagihan"
  | "jatuhTempo500" | "jatuhTempo1jt" | "jatuhTempo2jt" | "limitDitolak" | "sepi";

const DRAW: Record<ScreenId, (g: Ctx) => void> = {
  apps(g) {
    base(g, "PINJOL", "Dua aplikasi, dua tagihan");
    const apps: [string, string, string][] = [
      ["Aplikasi A", "BELUM LUNAS", PAL.red],
      ["Aplikasi B", "BARU", PAL.leaf],
    ];
    apps.forEach(([name, st, color], i) => {
      const y = 310 + i * 330;
      card(g, 48, y, 544, 290);
      g.fillStyle = i === 0 ? PAL.orange : PAL.dusk;
      rr(g, 84, y + 44, 120, 120, 30); g.fill();
      txt(g, "Rp", 144, y + 106, 56, "#FFF");
      txt(g, name, 240, y + 82, 46, INK, "left");
      txt(g, i === 0 ? "Tagihan berjalan" : "Limit tersedia", 240, y + 140, 32, "#7A6F5C", "left", 600);
      badge(g, st, 320, y + 226, color);
    });
    txt(g, "Total tagihan bulan ini", 320, 1030, 34, "#7A6F5C", "center", 600);
    txt(g, "Rp1.500.000", 320, 1106, 72, PAL.red);
  },
  formDisetujui(g) {
    base(g, "PINJOL", "Pengajuan pinjaman");
    card(g, 48, 310, 544, 560);
    txt(g, "Jumlah pinjaman", 96, 386, 34, "#7A6F5C", "left", 600);
    txt(g, "Rp500.000", 320, 472, 84, INK);
    g.strokeStyle = "#E3D7BC"; g.lineWidth = 4;
    g.beginPath(); g.moveTo(96, 552); g.lineTo(544, 552); g.stroke();
    txt(g, "Keperluan", 96, 600, 30, "#7A6F5C", "left", 600);
    txt(g, "Kebutuhan mendesak", 544, 646, 34, INK, "right", 700);
    txt(g, "Jatuh tempo", 96, 706, 30, "#7A6F5C", "left", 600);
    txt(g, "30 hari lagi", 544, 706, 34, INK, "right", 700);
    txt(g, "Bunga", 96, 782, 30, "#7A6F5C", "left", 600);
    txt(g, "Jalan terus", 544, 782, 34, PAL.red, "right", 700);
    g.fillStyle = PAL.leaf; rr(g, 96, 930, 448, 116, 58); g.fill();
    txt(g, "DISETUJUI", 320, 990, 52, "#FFF");
    txt(g, "Dana dikirim ke rekening", 320, 1120, 34, "#7A6F5C", "center", 600);
  },
  transferMasuk(g) {
    base(g, "TRANSFER", "Dana masuk");
    g.fillStyle = PAL.leaf;
    g.beginPath(); g.arc(320, 470, 110, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#FFF"; g.lineWidth = 26; g.lineCap = "round"; g.lineJoin = "round";
    g.beginPath(); g.moveTo(262, 472); g.lineTo(306, 520); g.lineTo(386, 420); g.stroke();
    txt(g, "Rp500.000", 320, 700, 92, INK);
    txt(g, "MASUK", 320, 786, 44, PAL.leaf);
    card(g, 88, 880, 464, 220);
    txt(g, "Saldo sekarang", 320, 946, 34, "#7A6F5C", "center", 600);
    txt(g, "Rp512.000", 320, 1024, 62, INK);
  },
  panggilan(g) {
    const grad = g.createLinearGradient(0, 0, 0, 1280);
    grad.addColorStop(0, PAL.dusk); grad.addColorStop(1, INK);
    g.fillStyle = grad; g.fillRect(0, 0, 640, 1280);
    g.fillStyle = "rgba(242,140,30,0.25)";
    g.beginPath(); g.arc(320, 430, 230, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(242,140,30,0.35)";
    g.beginPath(); g.arc(320, 430, 168, 0, Math.PI * 2); g.fill();
    bell(g, 320, 430, 118, PAL.orange);
    txt(g, "PINJOL", 320, 690, 76, "#FFF");
    txt(g, "Nomor tidak dikenal", 320, 762, 38, "#CFC4E8", "center", 600);
    txt(g, "Panggilan masuk...", 320, 826, 34, "#9A8FB8", "center", 600);
    // tombol tolak / angkat
    g.fillStyle = PAL.red;
    g.beginPath(); g.arc(170, 1080, 78, 0, Math.PI * 2); g.fill();
    g.fillStyle = PAL.leaf;
    g.beginPath(); g.arc(470, 1080, 78, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#FFF"; g.lineWidth = 20; g.lineCap = "round";
    g.beginPath(); g.arc(170, 1052, 44, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
    g.beginPath(); g.arc(470, 1112, 44, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
  },
  notifTagihan(g) {
    base(g, "NOTIFIKASI", "Hari ini");
    const rows = [
      "Tagihan jatuh tempo hari ini.",
      "Mohon segera bayar tagihan.",
      "Ini pengingat ketiga.",
      "Kontak darurat dihubungi.",
    ];
    rows.forEach((msg, i) => {
      const y = 300 + i * 228;
      card(g, 40, y, 560, 196);
      bell(g, 118, y + 98, 52, PAL.red);
      txt(g, "Nomor tidak dikenal", 196, y + 58, 34, INK, "left");
      txt(g, msg, 196, y + 122, 26, "#7A6F5C", "left", 600);
      txt(g, `${8 + i}.0${i * 7 % 10}`, 568, y + 36, 24, "#A89B82", "right", 600);
    });
  },
  jatuhTempo500(g) { jatuhTempo(g, "Rp500.000", "Jatuh tempo hari ini", 1); },
  jatuhTempo1jt(g) { jatuhTempo(g, "Rp1.000.000", "Ditutup pinjaman baru", 2); },
  jatuhTempo2jt(g) { jatuhTempo(g, "Rp2.000.000", "Bunga tetap berjalan", 3); },
  limitDitolak(g) {
    base(g, "PINJOL", "Pengajuan ditolak");
    g.fillStyle = PAL.red;
    g.beginPath(); g.arc(320, 452, 104, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#FFF"; g.lineWidth = 28; g.lineCap = "round";
    g.beginPath(); g.moveTo(272, 404); g.lineTo(368, 500); g.stroke();
    g.beginPath(); g.moveTo(368, 404); g.lineTo(272, 500); g.stroke();
    const rows: [string, string][] = [
      ["LIMIT HABIS", PAL.red], ["SKOR RENDAH", PAL.orange], ["DAFTAR HITAM", INK],
    ];
    rows.forEach(([s, c], i) => {
      const y = 660 + i * 150;
      card(g, 88, y, 464, 118);
      g.fillStyle = c;
      g.beginPath(); g.arc(158, y + 59, 30, 0, Math.PI * 2); g.fill();
      txt(g, "!", 158, y + 61, 42, "#FFF");
      txt(g, s, 216, y + 61, 46, INK, "left");
    });
    txt(g, "Semua aplikasi menolak", 320, 1168, 36, "#7A6F5C", "center", 600);
  },
  sepi(g) {
    base(g, "NOTIFIKASI", "Tidak ada yang baru");
    g.strokeStyle = "#C9B992"; g.lineWidth = 10;
    g.beginPath(); g.arc(320, 560, 130, 0, Math.PI * 2); g.stroke();
    bell(g, 320, 560, 84, "#D8CBA9");
    txt(g, "Sepi.", 320, 810, 64, "#7A6F5C");
    txt(g, "Tidak ada panggilan.", 320, 896, 36, "#A89B82", "center", 600);
    txt(g, "Tidak ada tagihan.", 320, 952, 36, "#A89B82", "center", 600);
  },
};

function jatuhTempo(g: Ctx, nominal: string, note: string, level: number) {
  base(g, "JATUH TEMPO", note);
  card(g, 48, 310, 544, 420);
  bell(g, 320, 440, 66, PAL.red);
  txt(g, "Tagihan harus dibayar", 320, 566, 36, "#7A6F5C", "center", 600);
  txt(g, nominal, 320, 656, nominal.length > 10 ? 76 : 88, PAL.red);
  // tangga utang
  const steps = ["500 rb", "1 jt", "2 jt"];
  steps.forEach((s, i) => {
    const x = 110 + i * 150, h = 90 + i * 70, y = 1080 - h;
    g.fillStyle = i < level ? PAL.orange : "#E3D7BC";
    rr(g, x, y, 130, h, 16); g.fill();
    g.strokeStyle = "rgba(30,36,48,0.3)"; g.lineWidth = 3; g.stroke();
    txt(g, s, x + 65, y - 36, 36, i < level ? INK : "#A89B82");
  });
  txt(g, "Gali lubang, tutup lubang", 320, 1160, 36, "#7A6F5C", "center", 600);
}

const cache = new Map<ScreenId, THREE.CanvasTexture>();
export function screenTexture(id: ScreenId): THREE.CanvasTexture {
  const hit = cache.get(id);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = 640; c.height = 1280;
  DRAW[id](c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  cache.set(id, t);
  return t;
}
export function drawScreen(g: Ctx, id: ScreenId) { DRAW[id](g); }
export const SCREEN_IDS = Object.keys(DRAW) as ScreenId[];
