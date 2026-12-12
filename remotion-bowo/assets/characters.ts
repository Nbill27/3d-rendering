// Karakter 2D BARU "Bowo self-love" (library baru, 2026-12-12).
// Bean-head dari kode canvas vektor, dipakai sebagai tekstur billboard
// di dunia 3D three.js. Tanpa gambar AI, tanpa GLB.
// Bowo: badan lebar dan tembem, kaos teal bergambar hati + tulisan
// SELF LOVE, celana pendek, sandal. Kepala sekitar 52 persen tinggi
// badan, tanpa hidung, outline tinta plum, pipi tembem, dagu berlipat.
import * as THREE from "three";
import { PAL, FONT } from "./palette";

export type Expression =
  | "pede" | "santai" | "ngotot" | "capek" | "kaget" | "ngantuk" | "netral" | "senyum";
export type Pose =
  | "stand" | "rebahan" | "makanGeprek" | "minumKopi" | "jalanMalas"
  | "lariPromo" | "komentarHP" | "ceramah" | "dudukTongkrongan"
  | "kagetTubuh" | "tidurBerantakan"
  | "nasehatin" | "geleng" | "duduk" | "menjelaskan";
export type CharacterId = "bowo" | "teman1" | "teman2" | "dokter";
export type CharacterView = "front" | "back" | "side";

export interface CharOpts {
  pose?: Pose;
  expr?: Expression;
  view?: CharacterView;
  /** fase jalan atau lari 0..1 */
  phase?: number;
  scale?: number;
}

type Ctx = CanvasRenderingContext2D;
const INK = PAL.ink;
export const CHAR_W = 720;
export const CHAR_H = 1080;

interface Spec {
  headR: number;
  bodyW: number; // setengah lebar perut
  shoulderW: number;
  skin: string;
  skinShade: string;
  shirt: string;
  shirtShade: string;
  pants: string;
  hair: "bowo" | "cepak" | "keriting" | "rapi";
  hairColor: string;
  glasses: boolean;
  tembem: boolean;
  coat: boolean; // jas putih dokter
  hoodie: boolean;
  shorts: boolean;
}
const SPECS: Record<CharacterId, Spec> = {
  bowo: {
    headR: 160, bodyW: 210, shoulderW: 170, skin: PAL.skin, skinShade: PAL.skinShade,
    shirt: PAL.teal, shirtShade: PAL.tealDark, pants: "#7A5A38",
    hair: "bowo", hairColor: "#241E2E", glasses: false, tembem: true,
    coat: false, hoodie: false, shorts: true,
  },
  teman1: {
    headR: 126, bodyW: 104, shoulderW: 104, skin: "#C68642", skinShade: "#9E652C",
    shirt: PAL.mustard, shirtShade: "#D18F22", pants: "#33304A",
    hair: "cepak", hairColor: "#1C1826", glasses: false, tembem: false,
    coat: false, hoodie: false, shorts: false,
  },
  teman2: {
    headR: 132, bodyW: 118, shoulderW: 116, skin: "#E8B07A", skinShade: "#C98A4E",
    shirt: "#F0E2C8", shirtShade: "#D8C4A0", pants: PAL.tealDark,
    hair: "keriting", hairColor: "#3A2A1E", glasses: true, tembem: false,
    coat: false, hoodie: true, shorts: false,
  },
  dokter: {
    headR: 128, bodyW: 112, shoulderW: 118, skin: "#EFC08A", skinShade: "#C98A4E",
    shirt: "#FFFFFF", shirtShade: "#DCE6E2", pants: "#2E3448",
    hair: "rapi", hairColor: "#4A3423", glasses: true, tembem: false,
    coat: true, hoodie: false, shorts: false,
  },
};

function rr(g: Ctx, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
}
function limb(g: Ctx, pts: [number, number][], w: number, color: string) {
  g.strokeStyle = color; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round";
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.stroke();
}
function limbOut(g: Ctx, pts: [number, number][], w: number, color: string) {
  limb(g, pts, w + 10, INK);
  limb(g, pts, w, color);
}
function hand(g: Ctx, x: number, y: number, ang: number, skin: string, grip = false) {
  g.save(); g.translate(x, y); g.rotate(ang);
  g.fillStyle = skin; g.strokeStyle = INK; g.lineWidth = 5;
  g.beginPath(); g.ellipse(0, 0, 25, 29, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  const fl = grip ? [14, 18, 16, 12] : [24, 30, 28, 20];
  for (let i = 0; i < 4; i++) {
    const fx = -17 + i * 11.5;
    limbOut(g, [[fx, -21], [fx + (i - 1.5) * 3, -21 - fl[i]]], 10.5, skin);
  }
  limbOut(g, [[21, 6], [36, -8]], 11.5, skin);
  g.restore();
}
function sandal(g: Ctx, x: number, y: number, flip = 1) {
  g.save(); g.translate(x, y); g.scale(flip, 1);
  g.fillStyle = PAL.chili; g.strokeStyle = INK; g.lineWidth = 5;
  g.beginPath(); g.ellipse(16, 0, 52, 17, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = "round";
  g.beginPath(); g.moveTo(-6, -4); g.lineTo(24, -20); g.lineTo(46, -2); g.stroke();
  g.restore();
}
function shoe(g: Ctx, x: number, y: number, col: string, flip = 1) {
  g.save(); g.translate(x, y); g.scale(flip, 1);
  g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 5;
  g.beginPath();
  g.moveTo(-40, 6); g.lineTo(-40, -22);
  g.bezierCurveTo(-14, -30, 8, -26, 30, -12);
  g.bezierCurveTo(54, -2, 62, 2, 62, 8);
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#FFFFFF";
  rr(g, -42, 4, 106, 14, 7); g.fill(); g.stroke();
  g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    g.beginPath(); g.moveTo(-16 + i * 16, -24 + i * 5); g.lineTo(-4 + i * 16, -14 + i * 5); g.stroke();
  }
  g.restore();
}
function phone2d(g: Ctx, x: number, y: number, ang: number, screen = "#BFE3F2") {
  g.save(); g.translate(x, y); g.rotate(ang);
  g.fillStyle = PAL.chili; g.strokeStyle = INK; g.lineWidth = 6;
  rr(g, -44, -88, 88, 176, 18); g.fill(); g.stroke();
  g.fillStyle = screen;
  rr(g, -35, -76, 70, 144, 12); g.fill();
  // baris komentar mini di layar
  g.fillStyle = "rgba(255,255,255,0.9)";
  for (let i = 0; i < 3; i++) { rr(g, -26, -58 + i * 40, 52, 26, 9); g.fill(); }
  g.fillStyle = PAL.chili;
  g.beginPath(); g.arc(-16, -45, 6, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(-16, -5, 6, 0, Math.PI * 2); g.fill();
  g.fillStyle = "rgba(255,255,255,0.4)";
  g.beginPath();
  g.moveTo(-35, 34); g.lineTo(4, -76); g.lineTo(35, -76); g.lineTo(-4, 68); g.lineTo(-35, 68);
  g.closePath(); g.fill();
  g.fillStyle = INK;
  g.beginPath(); g.arc(0, -66, 5, 0, Math.PI * 2); g.fill();
  g.restore();
}
function esKopi2d(g: Ctx, x: number, y: number, s = 1, ang = 0) {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
  // sedotan
  g.strokeStyle = PAL.chili; g.lineWidth = 13; g.lineCap = "round";
  g.beginPath(); g.moveTo(14, -96); g.lineTo(-4, -18); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 3;
  // gelas plastik
  g.fillStyle = "rgba(255,255,255,0.55)"; g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath();
  g.moveTo(-52, -44); g.lineTo(52, -44); g.lineTo(40, 84); g.lineTo(-40, 84);
  g.closePath(); g.fill(); g.stroke();
  // lapisan: susu, kopi, gula aren
  g.fillStyle = "#F3E0BC";
  g.beginPath(); g.moveTo(-48, -30); g.lineTo(48, -30); g.lineTo(44, 30); g.lineTo(-44, 30); g.closePath(); g.fill();
  g.fillStyle = "#8A5A34";
  g.beginPath(); g.moveTo(-44, 30); g.lineTo(44, 30); g.lineTo(42, 58); g.lineTo(-42, 58); g.closePath(); g.fill();
  g.fillStyle = "#4A2C14";
  g.beginPath(); g.moveTo(-42, 58); g.lineTo(42, 58); g.lineTo(40, 84); g.lineTo(-40, 84); g.closePath(); g.fill();
  // es batu
  g.fillStyle = "rgba(255,255,255,0.85)";
  for (const [ex, ey, a] of [[-24, -8, 0.4], [16, 4, -0.3], [-6, -26, 0.2]] as const) {
    g.save(); g.translate(ex, ey); g.rotate(a); rr(g, -15, -15, 30, 30, 7); g.fill(); g.restore();
  }
  // tutup
  g.fillStyle = "rgba(255,255,255,0.8)"; g.strokeStyle = INK; g.lineWidth = 5;
  rr(g, -58, -58, 116, 20, 9); g.fill(); g.stroke();
  g.restore();
}
function piringGeprek2d(g: Ctx, x: number, y: number, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = "#FFFFFF"; g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.ellipse(0, 0, 118, 44, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = "#E8EEF2";
  g.beginPath(); g.ellipse(0, -4, 92, 32, 0, 0, Math.PI * 2); g.fill();
  // nasi
  g.fillStyle = "#FFFDF4"; g.strokeStyle = "rgba(43,33,53,0.35)"; g.lineWidth = 3;
  g.beginPath(); g.ellipse(-48, -22, 46, 30, 0, Math.PI, 0); g.fill(); g.stroke();
  // ayam geprek
  g.fillStyle = "#C97A34"; g.strokeStyle = INK; g.lineWidth = 5;
  g.beginPath(); g.ellipse(38, -26, 56, 36, -0.15, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = "#E09A4A";
  for (const [dx, dy] of [[8, -40], [38, -50], [66, -34], [26, -18], [56, -14]] as const) {
    g.beginPath(); g.arc(dx, dy, 11, 0, Math.PI * 2); g.fill();
  }
  // sambal merah level sepuluh
  g.fillStyle = PAL.chili;
  g.beginPath(); g.ellipse(38, -44, 42, 20, -0.1, 0, Math.PI * 2); g.fill();
  g.fillStyle = PAL.chiliDark;
  for (const [dx, dy] of [[14, -48], [40, -54], [62, -40]] as const) {
    g.beginPath(); g.arc(dx, dy, 7, 0, Math.PI * 2); g.fill();
  }
  // cabai utuh + lalapan
  g.strokeStyle = PAL.chiliDark; g.lineWidth = 7; g.lineCap = "round";
  g.beginPath(); g.moveTo(78, -8); g.quadraticCurveTo(98, -22, 104, -40); g.stroke();
  g.fillStyle = PAL.leaf;
  g.beginPath(); g.ellipse(-88, -10, 22, 11, 0.5, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(92, 4, 20, 10, -0.4, 0, Math.PI * 2); g.fill();
  g.restore();
}
function heart2d(g: Ctx, x: number, y: number, s: number, col: string) {
  g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 5;
  g.beginPath();
  g.moveTo(x, y + s * 0.85);
  g.bezierCurveTo(x - s * 1.15, y + s * 0.1, x - s * 0.78, y - s * 0.85, x - s * 0.34, y - s * 0.85);
  g.bezierCurveTo(x - s * 0.1, y - s * 0.85, x, y - s * 0.64, x, y - s * 0.5);
  g.bezierCurveTo(x, y - s * 0.64, x + s * 0.1, y - s * 0.85, x + s * 0.34, y - s * 0.85);
  g.bezierCurveTo(x + s * 0.78, y - s * 0.85, x + s * 1.15, y + s * 0.1, x, y + s * 0.85);
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "rgba(255,255,255,0.55)";
  g.beginPath(); g.ellipse(x - s * 0.42, y - s * 0.42, s * 0.2, s * 0.12, -0.6, 0, Math.PI * 2); g.fill();
}
function sweat(g: Ctx, x: number, y: number, s = 1) {
  g.fillStyle = "#7FC8E8"; g.strokeStyle = INK; g.lineWidth = 3.5;
  g.beginPath();
  g.moveTo(x, y - 20 * s);
  g.bezierCurveTo(x + 13 * s, y + 2 * s, x + 12 * s, y + 16 * s, x, y + 18 * s);
  g.bezierCurveTo(x - 12 * s, y + 16 * s, x - 13 * s, y + 2 * s, x, y - 20 * s);
  g.closePath(); g.fill(); g.stroke();
}
function bangku(g: Ctx, cx: number, seatY: number, w = 330) {
  g.fillStyle = PAL.wood; g.strokeStyle = INK; g.lineWidth = 6;
  rr(g, cx - w / 2, seatY, w, 34, 12); g.fill(); g.stroke();
  g.fillStyle = PAL.woodDark;
  for (const s of [-1, 1]) {
    rr(g, cx + s * (w / 2 - 44) - 17, seatY + 30, 34, 196, 10); g.fill(); g.stroke();
  }
  g.strokeStyle = "rgba(62,38,20,0.6)"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(cx - w / 2 + 14, seatY + 17); g.lineTo(cx + w / 2 - 14, seatY + 17); g.stroke();
}

/** Kepala bean tembem atau biasa, wajah sesuai ekspresi. */
function head(g: Ctx, spec: Spec, cx: number, cy: number, expr: Expression,
  view: CharacterView, tilt = 0) {
  const r = spec.headR;
  const ry = r * (spec.tembem ? 1.0 : 1.08);
  const fx = cx + (view === "side" ? r * 0.3 : 0);
  g.save();
  g.translate(cx, cy); g.rotate(tilt); g.translate(-cx, -cy);
  // telinga
  for (const s of [-1, 1]) {
    if (view === "side" && s < 0) continue;
    g.fillStyle = spec.skin; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.ellipse(cx + s * r * 0.97, cy + ry * 0.14, r * 0.16, r * 0.23, 0, 0, Math.PI * 2);
    g.fill(); g.stroke();
    g.strokeStyle = spec.skinShade; g.lineWidth = 4;
    g.beginPath(); g.arc(cx + s * r * 0.97, cy + ry * 0.14, r * 0.075, -1.2, 1.2); g.stroke();
  }
  // wajah gradien, pipi lebar untuk Bowo
  const grad = g.createRadialGradient(cx - r * 0.35, cy - ry * 0.4, r * 0.2, cx, cy, r * 1.55);
  grad.addColorStop(0, PAL.skinLight);
  grad.addColorStop(0.55, spec.skin);
  grad.addColorStop(1, spec.skinShade);
  g.fillStyle = grad; g.strokeStyle = INK; g.lineWidth = 7;
  const jaw = spec.tembem ? 0.88 : 0.55;
  g.beginPath();
  g.moveTo(cx - r, cy - ry * 0.25);
  g.bezierCurveTo(cx - r, cy - ry * 1.02, cx - r * 0.45, cy - ry * 1.12, cx, cy - ry * 1.12);
  g.bezierCurveTo(cx + r * 0.45, cy - ry * 1.12, cx + r, cy - ry * 1.02, cx + r, cy - ry * 0.25);
  g.bezierCurveTo(cx + r, cy + ry * 0.62, cx + r * jaw, cy + ry * 1.04, cx, cy + ry * 1.05);
  g.bezierCurveTo(cx - r * jaw, cy + ry * 1.04, cx - r, cy + ry * 0.62, cx - r, cy - ry * 0.25);
  g.closePath(); g.fill(); g.stroke();
  if (view === "back") {
    // belakang kepala: rambut menutup hampir semua
    g.fillStyle = spec.hairColor; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath();
    g.moveTo(cx - r * 0.99, cy + ry * 0.55);
    g.bezierCurveTo(cx - r * 1.02, cy - ry * 1.05, cx - r * 0.4, cy - ry * 1.16, cx, cy - ry * 1.16);
    g.bezierCurveTo(cx + r * 0.4, cy - ry * 1.16, cx + r * 1.02, cy - ry * 1.05, cx + r * 0.99, cy + ry * 0.55);
    g.bezierCurveTo(cx + r * 0.6, cy + ry * 0.38, cx - r * 0.6, cy + ry * 0.38, cx - r * 0.99, cy + ry * 0.55);
    g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = "rgba(255,255,255,0.3)"; g.lineWidth = 7; g.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.moveTo(cx - r * (0.55 - i * 0.3), cy - ry * (0.9 - i * 0.06));
      g.quadraticCurveTo(cx, cy - ry * 1.04, cx + r * (0.5 - i * 0.14), cy - ry * (0.84 - i * 0.1));
      g.stroke();
    }
    g.restore();
    return;
  }
  // pipi merona
  g.fillStyle = "rgba(224,110,80,0.38)";
  for (const s of [-1, 1]) {
    g.beginPath();
    g.ellipse(fx + s * r * (spec.tembem ? 0.66 : 0.6), cy + ry * 0.36,
      r * (spec.tembem ? 0.24 : 0.19), r * 0.12, 0, 0, Math.PI * 2);
    g.fill();
  }
  // rambut per karakter
  g.fillStyle = spec.hairColor; g.strokeStyle = INK; g.lineWidth = 6;
  if (spec.hair === "bowo") {
    // belah samping dengan jambul kecil tegak
    g.beginPath();
    g.moveTo(cx - r * 1.0, cy - ry * 0.3);
    g.bezierCurveTo(cx - r * 1.02, cy - ry * 1.08, cx - r * 0.35, cy - ry * 1.2, cx + r * 0.25, cy - ry * 1.14);
    g.bezierCurveTo(cx + r * 0.85, cy - ry * 1.08, cx + r * 1.02, cy - ry * 0.8, cx + r * 1.0, cy - ry * 0.36);
    g.bezierCurveTo(cx + r * 0.6, cy - ry * 0.66, cx + r * 0.1, cy - ry * 0.56, cx - r * 0.35, cy - ry * 0.78);
    g.bezierCurveTo(cx - r * 0.7, cy - ry * 0.94, cx - r * 0.92, cy - ry * 0.66, cx - r * 1.0, cy - ry * 0.3);
    g.closePath(); g.fill(); g.stroke();
    g.beginPath();
    g.moveTo(cx + r * 0.18, cy - ry * 1.12);
    g.quadraticCurveTo(cx + r * 0.42, cy - ry * 1.38, cx + r * 0.62, cy - ry * 1.3);
    g.quadraticCurveTo(cx + r * 0.5, cy - ry * 1.14, cx + r * 0.42, cy - ry * 1.08);
    g.closePath(); g.fill(); g.stroke();
  } else if (spec.hair === "cepak") {
    g.beginPath();
    g.moveTo(cx - r * 1.0, cy - ry * 0.52);
    g.bezierCurveTo(cx - r * 1.0, cy - ry * 1.14, cx + r * 1.0, cy - ry * 1.14, cx + r * 1.0, cy - ry * 0.52);
    g.bezierCurveTo(cx + r * 0.5, cy - ry * 0.72, cx - r * 0.5, cy - ry * 0.72, cx - r * 1.0, cy - ry * 0.52);
    g.closePath(); g.fill(); g.stroke();
  } else if (spec.hair === "keriting") {
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.08 + i * 0.105);
      const hx = cx - Math.cos(a) * r * 0.92;
      const hy = cy - ry * 0.42 - Math.sin(a) * ry * 0.62;
      g.beginPath(); g.arc(hx, hy, r * 0.3, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    // topi teal terbalik
    g.fillStyle = PAL.teal;
    g.beginPath();
    g.moveTo(cx - r * 0.62, cy - ry * 0.98);
    g.bezierCurveTo(cx - r * 0.5, cy - ry * 1.34, cx + r * 0.5, cy - ry * 1.34, cx + r * 0.62, cy - ry * 0.98);
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = PAL.tealDark;
    g.beginPath(); g.ellipse(cx - r * 0.78, cy - ry * 0.96, r * 0.42, r * 0.13, -0.12, 0, Math.PI * 2);
    g.fill(); g.stroke();
    g.fillStyle = PAL.mustard;
    g.beginPath(); g.arc(cx, cy - ry * 1.16, r * 0.11, 0, Math.PI * 2); g.fill();
  } else {
    // rapi belah tengah dokter
    g.beginPath();
    g.moveTo(cx - r * 1.0, cy - ry * 0.34);
    g.bezierCurveTo(cx - r * 1.02, cy - ry * 1.1, cx - r * 0.4, cy - ry * 1.18, cx, cy - ry * 1.14);
    g.bezierCurveTo(cx + r * 0.4, cy - ry * 1.18, cx + r * 1.02, cy - ry * 1.1, cx + r * 1.0, cy - ry * 0.34);
    g.bezierCurveTo(cx + r * 0.55, cy - ry * 0.78, cx + r * 0.22, cy - ry * 0.72, cx, cy - ry * 0.9);
    g.bezierCurveTo(cx - r * 0.22, cy - ry * 0.72, cx - r * 0.55, cy - ry * 0.78, cx - r * 1.0, cy - ry * 0.34);
    g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 6; g.lineCap = "round";
    g.beginPath();
    g.moveTo(cx - r * 0.55, cy - ry * 0.98);
    g.quadraticCurveTo(cx - r * 0.2, cy - ry * 1.08, cx + r * 0.3, cy - ry * 1.0);
    g.stroke();
  }
  // alis
  const browY = cy - ry * 0.06;
  const brow = (s: number, dy: number, tiltB: number) => {
    g.strokeStyle = INK; g.lineWidth = 11; g.lineCap = "round";
    g.beginPath();
    g.moveTo(fx + s * r * 0.16, browY + dy + tiltB * s);
    g.quadraticCurveTo(fx + s * r * 0.42, browY + dy - 13, fx + s * r * 0.68, browY + dy - tiltB * s);
    g.stroke();
  };
  if (expr === "pede" || expr === "senyum") { brow(-1, -16, 5); brow(1, -16, 5); }
  else if (expr === "kaget") { brow(-1, -30, -15); brow(1, -30, -15); }
  else if (expr === "ngotot") { brow(-1, 4, 20); brow(1, 4, 20); }
  else if (expr === "capek" || expr === "ngantuk") { brow(-1, -4, -14); brow(1, -4, -14); }
  else if (expr === "santai") { brow(-1, -10, 2); brow(1, -10, 2); }
  else { brow(-1, -10, 0); brow(1, -10, 0); }
  // mata setengah tertutup
  const eyeY = cy + ry * 0.16;
  for (const s of [-1, 1]) {
    const ex = fx + s * r * 0.42;
    if (expr === "ngantuk" || expr === "santai") {
      g.strokeStyle = INK; g.lineWidth = 9; g.lineCap = "round";
      g.beginPath();
      g.arc(ex, eyeY - 8, r * 0.17, Math.PI * 0.15, Math.PI * 0.85);
      g.stroke();
      // bulu mata
      g.lineWidth = 6;
      for (let i = -1; i <= 1; i++) {
        g.beginPath();
        g.moveTo(ex + i * r * 0.12, eyeY + r * 0.07);
        g.lineTo(ex + i * r * 0.14, eyeY + r * 0.15);
        g.stroke();
      }
    } else {
      const open = expr === "kaget" ? 0.95 : expr === "capek" ? 0.34 : expr === "pede" ? 0.5 : 0.46;
      g.fillStyle = "#FFFFFF"; g.strokeStyle = INK; g.lineWidth = 6;
      g.beginPath();
      g.ellipse(ex, eyeY, r * 0.17, r * 0.19 * open + 3, 0, 0, Math.PI * 2);
      g.fill(); g.stroke();
      g.fillStyle = INK;
      g.beginPath();
      g.ellipse(ex + (expr === "pede" ? s * 3 : 0), eyeY + 2, r * 0.09, r * 0.12 * open + 3, 0, 0, Math.PI * 2);
      g.fill();
      if (expr !== "kaget") {
        // kelopak kulit menutup bagian atas mata
        g.fillStyle = spec.skin;
        g.beginPath();
        g.ellipse(ex, eyeY - r * 0.085, r * 0.175, r * 0.1, 0, Math.PI, 0);
        g.closePath(); g.fill();
      }
      // kelopak atas tebal
      g.strokeStyle = INK; g.lineWidth = 10; g.lineCap = "round";
      g.beginPath();
      g.arc(ex, eyeY - 2, r * 0.17, Math.PI * 1.08, Math.PI * 1.92);
      g.stroke();
      if (expr === "capek") {
        g.strokeStyle = "rgba(43,33,53,0.45)"; g.lineWidth = 5;
        g.beginPath(); g.arc(ex, eyeY + 6, r * 0.17, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
      }
    }
  }
  if (spec.glasses) {
    g.strokeStyle = INK; g.lineWidth = 7;
    for (const s of [-1, 1]) {
      g.beginPath(); g.arc(fx + s * r * 0.42, eyeY, r * 0.3, 0, Math.PI * 2); g.stroke();
    }
    g.beginPath(); g.moveTo(fx - r * 0.12, eyeY - 4); g.lineTo(fx + r * 0.12, eyeY - 4); g.stroke();
    g.beginPath(); g.moveTo(fx - r * 0.72, eyeY - 6); g.lineTo(cx - r * 0.98, eyeY - 14); g.stroke();
    g.beginPath(); g.moveTo(fx + r * 0.72, eyeY - 6); g.lineTo(cx + r * 0.98, eyeY - 14); g.stroke();
  }
  // mulut
  const my = cy + ry * 0.58;
  g.strokeStyle = INK; g.lineCap = "round";
  if (expr === "pede") {
    g.lineWidth = 10;
    g.beginPath(); g.arc(fx + 8, my - 26, r * 0.34, Math.PI * 0.18, Math.PI * 0.78); g.stroke();
    g.fillStyle = "#FFFFFF"; g.lineWidth = 5;
    g.beginPath();
    g.moveTo(fx - r * 0.24, my - 8);
    g.quadraticCurveTo(fx + 8, my + r * 0.2, fx + r * 0.36, my - 14);
    g.quadraticCurveTo(fx + 8, my + 2, fx - r * 0.24, my - 8);
    g.closePath(); g.fill(); g.stroke();
  } else if (expr === "senyum" || expr === "santai") {
    g.lineWidth = 9;
    g.beginPath(); g.arc(fx, my - 20, r * 0.27, Math.PI * 0.22, Math.PI * 0.78); g.stroke();
  } else if (expr === "ngotot") {
    g.lineWidth = 10;
    g.beginPath();
    g.moveTo(fx - r * 0.26, my + 8);
    g.quadraticCurveTo(fx, my - 8, fx + r * 0.28, my + 2);
    g.stroke();
  } else if (expr === "kaget") {
    g.fillStyle = "#7A2E2E"; g.lineWidth = 6;
    g.beginPath(); g.ellipse(fx, my + 4, r * 0.15, r * 0.2, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#E88A8A";
    g.beginPath(); g.ellipse(fx, my + r * 0.13, r * 0.09, r * 0.07, 0, 0, Math.PI * 2); g.fill();
  } else if (expr === "ngantuk") {
    g.fillStyle = "#7A2E2E"; g.lineWidth = 6;
    g.beginPath(); g.ellipse(fx, my + 2, r * 0.2, r * 0.16, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  } else if (expr === "capek") {
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(fx - r * 0.24, my + 6);
    g.quadraticCurveTo(fx - r * 0.08, my - 6, fx + r * 0.06, my + 6);
    g.quadraticCurveTo(fx + r * 0.18, my + 16, fx + r * 0.28, my + 2);
    g.stroke();
  } else {
    g.lineWidth = 8;
    g.beginPath(); g.moveTo(fx - r * 0.2, my); g.lineTo(fx + r * 0.2, my); g.stroke();
  }
  // dagu berlipat Bowo
  if (spec.tembem) {
    g.strokeStyle = "rgba(150,95,50,0.65)"; g.lineWidth = 6;
    g.beginPath(); g.arc(cx, cy + ry * 0.72, r * 0.42, Math.PI * 0.25, Math.PI * 0.75); g.stroke();
  }
  g.restore();
}

/** Torso: kaos longgar Bowo membulat di perut, jas dokter, hoodie. */
function torso(g: Ctx, id: CharacterId, spec: Spec, cx: number, shoulderY: number,
  hemY: number, view: CharacterView, lean = 0) {
  const sw = spec.shoulderW * (view === "side" ? 0.72 : 1);
  const bw = spec.bodyW * (view === "side" ? 0.8 : 1);
  g.save();
  g.translate(cx, shoulderY); g.rotate(lean); g.translate(-cx, -shoulderY);
  const grad = g.createLinearGradient(cx - bw, shoulderY, cx + bw, hemY);
  grad.addColorStop(0, spec.shirt);
  grad.addColorStop(1, spec.shirtShade);
  g.fillStyle = grad; g.strokeStyle = INK; g.lineWidth = 7;
  g.beginPath();
  g.moveTo(cx - sw, shoulderY + 26);
  g.bezierCurveTo(cx - sw - 14, shoulderY + 90, cx - bw, hemY - 120, cx - bw + 8, hemY - 26);
  g.quadraticCurveTo(cx - bw + 10, hemY, cx - bw + 44, hemY);
  g.lineTo(cx + bw - 44, hemY);
  g.quadraticCurveTo(cx + bw - 10, hemY, cx + bw - 8, hemY - 26);
  g.bezierCurveTo(cx + bw, hemY - 120, cx + sw + 14, shoulderY + 90, cx + sw, shoulderY + 26);
  g.quadraticCurveTo(cx, shoulderY - 34, cx - sw, shoulderY + 26);
  g.closePath(); g.fill(); g.stroke();
  // kerah
  g.strokeStyle = INK; g.lineWidth = 7;
  g.beginPath(); g.arc(cx, shoulderY + 6, 52, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  // lipatan kain
  g.strokeStyle = "rgba(43,33,53,0.28)"; g.lineWidth = 5; g.lineCap = "round";
  for (const [dx, dy, len] of [[-bw * 0.62, 120, 90], [bw * 0.6, 140, 80], [-bw * 0.4, hemY - shoulderY - 70, 60]] as const) {
    g.beginPath();
    g.moveTo(cx + dx, shoulderY + dy);
    g.quadraticCurveTo(cx + dx + 14, shoulderY + dy + len / 2, cx + dx + 4, shoulderY + dy + len);
    g.stroke();
  }
  if (id === "bowo" && view !== "side") {
    if (view === "back") {
      heart2d(g, cx, shoulderY + 150, 62, PAL.chili);
      g.fillStyle = "#FFFFFF";
      g.font = `800 54px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText("SELF LOVE", cx, shoulderY + 272);
      g.font = `600 30px ${FONT}`;
      g.fillStyle = PAL.mustardLight;
      g.fillText("versi aku sendiri", cx, shoulderY + 322);
    } else {
      heart2d(g, cx, shoulderY + 118, 50, PAL.chili);
      g.fillStyle = "#FFFFFF";
      g.font = `800 37px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText("SELF LOVE", cx, shoulderY + 212);
    }
  }
  if (spec.hoodie && view === "front") {
    // kantong kanguru + tali hoodie
    g.strokeStyle = INK; g.lineWidth = 6;
    g.fillStyle = spec.shirtShade;
    g.beginPath();
    g.moveTo(cx - 74, hemY - 96); g.lineTo(cx + 74, hemY - 96);
    g.lineTo(cx + 56, hemY - 18); g.lineTo(cx - 56, hemY - 18);
    g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = PAL.chili; g.lineWidth = 8;
    for (const s of [-1, 1]) {
      g.beginPath(); g.moveTo(cx + s * 26, shoulderY + 44);
      g.quadraticCurveTo(cx + s * 34, shoulderY + 96, cx + s * 28, shoulderY + 132); g.stroke();
      g.fillStyle = PAL.chili;
      g.beginPath(); g.arc(cx + s * 28, shoulderY + 138, 9, 0, Math.PI * 2); g.fill();
    }
  }
  if (id === "teman1" && view === "front") {
    // kancing kemeja + saku
    g.fillStyle = INK;
    for (let i = 0; i < 4; i++) {
      g.beginPath(); g.arc(cx, shoulderY + 84 + i * 62, 8, 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = "rgba(43,33,53,0.5)"; g.lineWidth = 5;
    rr(g, cx + 44, shoulderY + 96, 58, 62, 8); g.stroke();
  }
  if (spec.coat) {
    // kaos dalam teal + lapel jas putih + stetoskop
    g.fillStyle = PAL.teal; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath();
    g.moveTo(cx - 52, shoulderY + 30); g.lineTo(cx + 52, shoulderY + 30);
    g.lineTo(cx + 40, hemY); g.lineTo(cx - 40, hemY);
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#FFFFFF";
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(cx + s * 52, shoulderY + 30);
      g.lineTo(cx + s * 96, shoulderY + 58);
      g.lineTo(cx + s * 62, shoulderY + 168);
      g.lineTo(cx + s * 44, hemY);
      g.lineTo(cx + s * 40, hemY);
      g.closePath(); g.fill(); g.stroke();
    }
    // saku jas + pulpen
    g.strokeStyle = "rgba(43,33,53,0.45)"; g.lineWidth = 5;
    rr(g, cx - bw + 34, hemY - 108, 62, 66, 8); g.stroke();
    g.strokeStyle = PAL.chili; g.lineWidth = 8;
    g.beginPath(); g.moveTo(cx + bw - 66, shoulderY + 150); g.lineTo(cx + bw - 60, shoulderY + 196); g.stroke();
    // stetoskop melingkar di leher
    g.strokeStyle = INK; g.lineWidth = 11; g.lineCap = "round";
    g.beginPath();
    g.moveTo(cx - 58, shoulderY + 26);
    g.bezierCurveTo(cx - 84, shoulderY + 150, cx - 40, shoulderY + 216, cx + 26, shoulderY + 222);
    g.stroke();
    g.beginPath();
    g.moveTo(cx + 58, shoulderY + 26);
    g.bezierCurveTo(cx + 88, shoulderY + 130, cx + 84, shoulderY + 190, cx + 58, shoulderY + 238);
    g.stroke();
    g.fillStyle = "#C9D4DA"; g.lineWidth = 6;
    g.beginPath(); g.arc(cx + 56, shoulderY + 262, 27, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = PAL.teal;
    g.beginPath(); g.arc(cx + 56, shoulderY + 262, 14, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

function arm(g: Ctx, spec: Spec, shoulder: [number, number], elbow: [number, number],
  wrist: [number, number], sleeveCol?: string) {
  // lengan baju pendek di pangkal, sisanya kulit
  const mx = shoulder[0] + (elbow[0] - shoulder[0]) * 0.52;
  const my = shoulder[1] + (elbow[1] - shoulder[1]) * 0.52;
  limbOut(g, [shoulder, elbow, wrist], 46, spec.skin);
  limbOut(g, [shoulder, [mx, my]], 58, sleeveCol ?? spec.shirt);
}
function legStand(g: Ctx, spec: Spec, hip: [number, number], knee: [number, number],
  ankle: [number, number], foot: "sandal" | "shoe", shoeCol = PAL.chili) {
  if (spec.shorts) {
    const mx = hip[0] + (knee[0] - hip[0]) * 0.55;
    const my = hip[1] + (knee[1] - hip[1]) * 0.55;
    limbOut(g, [hip, knee, ankle], spec.tembem ? 66 : 52, spec.skin);
    limbOut(g, [hip, [mx, my]], spec.tembem ? 88 : 72, spec.pants);
  } else {
    limbOut(g, [hip, knee, ankle], 50, spec.pants);
  }
  if (foot === "sandal") sandal(g, ankle[0], ankle[1] + 16, ankle[0] < 360 ? -1 : 1);
  else shoe(g, ankle[0], ankle[1] + 14, shoeCol, ankle[0] < 360 ? -1 : 1);
}

function drawLying(g: Ctx, spec: Spec, expr: Expression, tidur: boolean) {
  // bantal miring
  g.save();
  g.translate(168, 700); g.rotate(tidur ? -0.14 : -0.05);
  g.fillStyle = "#FFF6E0"; g.strokeStyle = INK; g.lineWidth = 6;
  rr(g, -128, -58, 256, 116, 44); g.fill(); g.stroke();
  g.strokeStyle = "rgba(180,150,100,0.6)"; g.lineWidth = 4;
  rr(g, -104, -38, 208, 76, 32); g.stroke();
  g.restore();
  // kasur alas
  g.fillStyle = "#EAD9B8"; g.strokeStyle = INK; g.lineWidth = 6;
  rr(g, 36, 752, 648, 74, 26); g.fill(); g.stroke();
  g.fillStyle = PAL.tealLight;
  rr(g, 36, 752, 648, 26, 13); g.fill();
  // kaki selonjor, satu tertekuk kalau tidur berantakan
  if (tidur) {
    limbOut(g, [[470, 712], [580, 640], [640, 716]], 54, spec.skin);
    limbOut(g, [[470, 712], [540, 660]], 74, spec.pants);
    sandal(g, 648, 730, 1);
    limbOut(g, [[460, 740], [576, 748], [656, 738]], 54, spec.skin);
    limbOut(g, [[460, 740], [530, 744]], 74, spec.pants);
  } else {
    limbOut(g, [[470, 716], [580, 706], [656, 720]], 54, spec.skin);
    limbOut(g, [[470, 716], [540, 710]], 74, spec.pants);
    sandal(g, 664, 734, 1);
    limbOut(g, [[462, 748], [566, 756], [640, 748]], 54, spec.skin);
    limbOut(g, [[462, 748], [528, 752]], 74, spec.pants);
    sandal(g, 648, 762, 1);
  }
  // torso horizontal membulat
  const grad = g.createLinearGradient(240, 580, 520, 780);
  grad.addColorStop(0, spec.shirt); grad.addColorStop(1, spec.shirtShade);
  g.fillStyle = grad; g.strokeStyle = INK; g.lineWidth = 7;
  g.beginPath();
  g.moveTo(252, 612);
  g.bezierCurveTo(340, 556, 470, 584, 512, 662);
  g.bezierCurveTo(534, 716, 500, 768, 430, 776);
  g.lineTo(300, 776);
  g.bezierCurveTo(238, 768, 218, 668, 252, 612);
  g.closePath(); g.fill(); g.stroke();
  heart2d(g, 392, 650, 40, PAL.chili);
  if (tidur) {
    // selimut bergaris menutupi separuh badan, miring berantakan
    g.save();
    g.translate(430, 730); g.rotate(0.09);
    g.fillStyle = PAL.teal; g.strokeStyle = INK; g.lineWidth = 6;
    rr(g, -190, -78, 400, 140, 34); g.fill(); g.stroke();
    const cols = [PAL.mustard, PAL.cream, PAL.chili];
    cols.forEach((c, i) => {
      g.fillStyle = c; g.fillRect(-190, -44 + i * 40, 400, 16);
    });
    g.restore();
    // lengan terkulai ke lantai
    arm(g, spec, [282, 660], [226, 760], [196, 838]);
    hand(g, 192, 852, 2.6, spec.skin);
    // HP jatuh di lantai
    phone2d(g, 120, 838, 1.35);
  } else {
    // dua lengan ke atas memegang HP di depan wajah
    arm(g, spec, [282, 640], [252, 512], [300, 428]);
    arm(g, spec, [316, 676], [330, 540], [352, 448]);
    phone2d(g, 330, 392, 0.12);
    hand(g, 296, 424, -0.4, spec.skin, true);
    hand(g, 356, 446, 0.5, spec.skin, true);
  }
  head(g, spec, 196, 628, expr, "front", tidur ? 0.1 : -0.06);
  if (tidur) {
    g.fillStyle = PAL.tealDark;
    g.font = `800 64px ${FONT}`; g.textAlign = "center";
    g.fillText("Z", 330, 470);
    g.font = `800 88px ${FONT}`;
    g.fillText("Z", 408, 392);
    g.font = `800 116px ${FONT}`;
    g.fillText("Z", 510, 292);
  }
}

/** Gambar karakter ke canvas 720x1080, kaki di sekitar y 1010. */
export function drawCharacter(g: Ctx, id: CharacterId, opts: CharOpts = {}) {
  const spec = SPECS[id];
  const pose: Pose = opts.pose ?? "stand";
  const expr: Expression = opts.expr ?? "netral";
  const view: CharacterView = opts.view ?? "front";
  const phase = opts.phase ?? 0.18;
  const cx = 360;
  g.save();
  if (opts.scale) {
    g.translate(cx, 540); g.scale(opts.scale, opts.scale); g.translate(-cx, -540);
  }

  if (pose === "rebahan" || pose === "tidurBerantakan") {
    g.translate(0, 178);
    drawLying(g, spec, expr, pose === "tidurBerantakan");
    g.restore();
    return;
  }

  const sitting = pose === "makanGeprek" || pose === "dudukTongkrongan" || pose === "duduk";
  const headCy = sitting ? 252 : 286;
  const shoulderY = sitting ? 428 : 462;
  const hemY = sitting ? 700 : 748;
  const hipY = sitting ? 688 : 728;
  const foot = id === "bowo" ? "sandal" : "shoe";
  const shoeCol = id === "dokter" ? "#2E3448" : id === "teman1" ? PAL.teal : PAL.chili;
  const lean = pose === "lariPromo" ? 0.13 : pose === "jalanMalas" ? -0.06 : 0;
  const headTilt = pose === "geleng" ? 0.16 : pose === "jalanMalas" ? 0.1
    : pose === "lariPromo" ? -0.05 : pose === "kagetTubuh" ? -0.04 : 0;

  if (sitting) bangku(g, cx, 700, id === "bowo" ? 380 : 320);
  if (pose === "kagetTubuh") {
    // timbangan badan di bawah kaki
    g.fillStyle = "#E8EEF2"; g.strokeStyle = INK; g.lineWidth = 6;
    rr(g, cx - 170, 962, 340, 58, 22); g.fill(); g.stroke();
    g.fillStyle = PAL.ink; rr(g, cx - 74, 972, 148, 38, 12); g.fill();
    g.fillStyle = PAL.mustardLight;
    g.font = `800 34px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("?!?", cx, 993);
  }

  // blok celana pendek menyatukan kedua kaki
  if (spec.shorts && !sitting) {
    g.fillStyle = spec.pants; g.strokeStyle = INK; g.lineWidth = 6;
    rr(g, cx - 152, hipY - 42, 304, 128, 34); g.fill(); g.stroke();
    g.strokeStyle = "rgba(43,33,53,0.45)"; g.lineWidth = 5;
    g.beginPath(); g.moveTo(cx, hipY + 18); g.lineTo(cx, hipY + 82); g.stroke();
  }
  // kaki
  if (sitting) {
    const spread = id === "bowo" ? 128 : 96;
    legStand(g, spec, [cx - spread * 0.72, hipY], [cx - spread - 26, hipY + 66], [cx - spread - 6, 972], foot, shoeCol);
    if (pose === "dudukTongkrongan") {
      legStand(g, spec, [cx + spread * 0.72, hipY], [cx + spread + 66, hipY + 96], [cx + spread + 118, 966], foot, shoeCol);
    } else {
      legStand(g, spec, [cx + spread * 0.72, hipY], [cx + spread + 26, hipY + 66], [cx + spread + 6, 972], foot, shoeCol);
    }
  } else if (pose === "jalanMalas" || pose === "lariPromo") {
    const s = Math.sin(phase * Math.PI * 2);
    const stride = pose === "lariPromo" ? 150 : 84;
    const lift = pose === "lariPromo" ? 92 : 34;
    legStand(g, spec,
      [cx - 74, hipY],
      [cx - 74 + s * stride * 0.7, hipY + 128 - Math.max(0, s) * lift * 0.5],
      [cx - 84 + s * stride, 976 - Math.max(0, s) * lift], foot, shoeCol);
    legStand(g, spec,
      [cx + 74, hipY],
      [cx + 74 - s * stride * 0.7, hipY + 128 - Math.max(0, -s) * lift * 0.5],
      [cx + 84 - s * stride, 976 - Math.max(0, -s) * lift], foot, shoeCol);
  } else {
    const spread = id === "bowo" ? 122 : 76;
    legStand(g, spec, [cx - spread * 0.8, hipY], [cx - spread, hipY + 128], [cx - spread - 8, 976], foot, shoeCol);
    legStand(g, spec, [cx + spread * 0.8, hipY], [cx + spread, hipY + 128], [cx + spread + 8, 976], foot, shoeCol);
  }

  torso(g, id, spec, cx, shoulderY, hemY, view, lean);
  const shL: [number, number] = [cx - spec.shoulderW + 16, shoulderY + 52];
  const shR: [number, number] = [cx + spec.shoulderW - 16, shoulderY + 52];

  // lengan + prop per pose (digambar setelah torso, sebelum kepala
  // untuk pose yang tangannya jauh dari wajah)
  const drawArms = () => {
    switch (pose) {
      case "ceramah": {
        arm(g, spec, shL, [cx - 196, shoulderY + 196], [cx - 96, shoulderY + 210]);
        hand(g, cx - 88, shoulderY + 206, 1.2, spec.skin);
        arm(g, spec, shR, [cx + 216, shoulderY + 92], [cx + 206, shoulderY - 92]);
        hand(g, cx + 204, shoulderY - 108, 0, spec.skin);
        // telunjuk menunjuk ke atas
        limbOut(g, [[cx + 204, shoulderY - 128], [cx + 204, shoulderY - 196]], 15, spec.skin);
        break;
      }
      case "minumKopi": {
        arm(g, spec, shL, [cx - 210, shoulderY + 210], [cx - 150, shoulderY + 96]);
        hand(g, cx - 146, shoulderY + 84, 0.4, spec.skin);
        // jempol
        limbOut(g, [[cx - 146, shoulderY + 62], [cx - 146, shoulderY + 6]], 16, spec.skin);
        arm(g, spec, shR, [cx + 222, shoulderY + 190], [cx + 128, shoulderY + 66]);
        esKopi2d(g, cx + 96, shoulderY + 18, 1.05, -0.1);
        hand(g, cx + 122, shoulderY + 72, 0.8, spec.skin, true);
        break;
      }
      case "makanGeprek": {
        arm(g, spec, shL, [cx - 214, shoulderY + 216], [cx - 128, shoulderY + 252]);
        piringGeprek2d(g, cx - 58, shoulderY + 238, 1.12);
        hand(g, cx - 132, shoulderY + 256, 1.1, spec.skin, true);
        // tangan kanan menyuap potongan ayam ke mulut
        arm(g, spec, shR, [cx + 228, shoulderY + 180], [cx + 92, shoulderY + 30]);
        g.fillStyle = "#C97A34"; g.strokeStyle = INK; g.lineWidth = 5;
        g.beginPath(); g.ellipse(cx + 66, shoulderY - 6, 40, 28, -0.4, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = PAL.chili;
        g.beginPath(); g.ellipse(cx + 58, shoulderY - 20, 28, 14, -0.4, 0, Math.PI * 2); g.fill();
        hand(g, cx + 96, shoulderY + 34, 0.7, spec.skin, true);
        sweat(g, cx + spec.headR + 34, headCy - 30, 1);
        sweat(g, cx - spec.headR - 30, headCy + 16, 0.8);
        break;
      }
      case "komentarHP": {
        arm(g, spec, shL, [cx - 216, shoulderY + 226], [cx - 84, shoulderY + 196]);
        arm(g, spec, shR, [cx + 216, shoulderY + 226], [cx + 84, shoulderY + 196]);
        phone2d(g, cx, shoulderY + 150, 0);
        hand(g, cx - 80, shoulderY + 200, 1.2, spec.skin, true);
        hand(g, cx + 80, shoulderY + 200, -1.2, spec.skin, true);
        // gelembung omelan
        g.fillStyle = "#FFFFFF"; g.strokeStyle = INK; g.lineWidth = 6;
        rr(g, cx + 62, 96, 262, 92, 30); g.fill(); g.stroke();
        g.beginPath();
        g.moveTo(cx + 118, 184); g.lineTo(cx + 78, 244); g.lineTo(cx + 168, 188);
        g.closePath(); g.fill(); g.stroke();
        g.fillStyle = PAL.chiliDark;
        g.font = `800 37px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
        g.fillText("body shaming!", cx + 193, 144);
        break;
      }
      case "kagetTubuh": {
        arm(g, spec, shL, [cx - 228, shoulderY + 210], [cx - 128, shoulderY + 252]);
        arm(g, spec, shR, [cx + 228, shoulderY + 210], [cx + 128, shoulderY + 252]);
        hand(g, cx - 122, shoulderY + 254, 1.4, spec.skin);
        hand(g, cx + 122, shoulderY + 254, -1.4, spec.skin);
        // garis getar di perut + tanda seru
        g.strokeStyle = PAL.chili; g.lineWidth = 9; g.lineCap = "round";
        for (const s of [-1, 1]) {
          g.beginPath();
          g.arc(cx + s * (spec.bodyW + 26), shoulderY + 238, 44, s < 0 ? Math.PI * 0.65 : Math.PI * 1.35, s < 0 ? Math.PI * 1.35 : Math.PI * 0.65, s > 0);
          g.stroke();
        }
        g.fillStyle = PAL.chili; g.strokeStyle = INK; g.lineWidth = 5;
        rr(g, cx + spec.headR + 22, 96, 40, 118, 18); g.fill(); g.stroke();
        g.beginPath(); g.arc(cx + spec.headR + 42, 256, 24, 0, Math.PI * 2); g.fill(); g.stroke();
        sweat(g, cx - spec.headR - 36, headCy - 44, 1.1);
        break;
      }
      case "jalanMalas": {
        arm(g, spec, shL, [cx - 206, shoulderY + 216], [cx - 196, shoulderY + 348]);
        hand(g, cx - 194, shoulderY + 362, 2.8, spec.skin);
        arm(g, spec, shR, [cx + 206, shoulderY + 216], [cx + 196, shoulderY + 348]);
        hand(g, cx + 194, shoulderY + 362, -2.8, spec.skin);
        sweat(g, cx + spec.headR + 30, headCy - 20, 0.95);
        break;
      }
      case "lariPromo": {
        const s = Math.sin(phase * Math.PI * 2);
        arm(g, spec, shL, [cx - 220, shoulderY + 150 + s * 40], [cx - 150, shoulderY + 52 + s * 52]);
        hand(g, cx - 144, shoulderY + 44 + s * 52, 0.3, spec.skin, true);
        arm(g, spec, shR, [cx + 224, shoulderY + 170 - s * 40], [cx + 168, shoulderY + 66 - s * 52]);
        phone2d(g, cx + 176, shoulderY - 6 - s * 52, 0.18, "#FFE9B0");
        hand(g, cx + 168, shoulderY + 70 - s * 52, -0.6, spec.skin, true);
        // garis gerak
        g.strokeStyle = "rgba(31,122,109,0.65)"; g.lineWidth = 10; g.lineCap = "round";
        for (let i = 0; i < 4; i++) {
          const y = shoulderY + 60 + i * 84;
          g.beginPath(); g.moveTo(28, y); g.lineTo(128 - i * 14, y); g.stroke();
        }
        break;
      }
      case "dudukTongkrongan":
      case "duduk": {
        arm(g, spec, shL, [cx - 204, shoulderY + 204], [cx - 148, shoulderY + 258]);
        hand(g, cx - 142, shoulderY + 264, 1.3, spec.skin);
        arm(g, spec, shR, [cx + 212, shoulderY + 196], [cx + 146, shoulderY + 148]);
        esKopi2d(g, cx + 152, shoulderY + 104, 0.92, 0.06);
        hand(g, cx + 148, shoulderY + 152, -0.9, spec.skin, true);
        break;
      }
      case "nasehatin": {
        arm(g, spec, shL, [cx - 196, shoulderY + 200], [cx - 170, shoulderY + 318]);
        hand(g, cx - 168, shoulderY + 332, 2.9, spec.skin);
        arm(g, spec, shR, [cx + 208, shoulderY + 150], [cx + 196, shoulderY + 6]);
        hand(g, cx + 194, shoulderY - 12, -0.2, spec.skin);
        break;
      }
      case "geleng": {
        // tangan di pinggang, kepala miring, busur gerakan geleng
        arm(g, spec, shL, [cx - 216, shoulderY + 170], [cx - 118, shoulderY + 252]);
        hand(g, cx - 112, shoulderY + 254, 1.5, spec.skin);
        arm(g, spec, shR, [cx + 216, shoulderY + 170], [cx + 118, shoulderY + 252]);
        hand(g, cx + 112, shoulderY + 254, -1.5, spec.skin);
        g.strokeStyle = "rgba(43,33,53,0.55)"; g.lineWidth = 8; g.lineCap = "round";
        for (const s of [-1, 1]) {
          g.beginPath();
          g.arc(cx, headCy, spec.headR + 42, s < 0 ? Math.PI * 0.78 : Math.PI * 1.72, s < 0 ? Math.PI * 1.1 : Math.PI * 2.04);
          g.stroke();
        }
        break;
      }
      case "menjelaskan": {
        arm(g, spec, shL, [cx - 200, shoulderY + 206], [cx - 104, shoulderY + 238]);
        hand(g, cx - 96, shoulderY + 238, 1.2, spec.skin);
        arm(g, spec, shR, [cx + 216, shoulderY + 128], [cx + 228, shoulderY - 22]);
        hand(g, cx + 228, shoulderY - 40, -0.1, spec.skin);
        break;
      }
      default: { // stand
        if (view === "side") {
          arm(g, spec, [cx + 62, shoulderY + 56], [cx + 128, shoulderY + 216], [cx + 96, shoulderY + 340]);
          hand(g, cx + 94, shoulderY + 354, 2.9, spec.skin);
        } else {
          arm(g, spec, shL, [cx - spec.shoulderW - 62, shoulderY + 206], [cx - spec.shoulderW - 34, shoulderY + 332]);
          hand(g, cx - spec.shoulderW - 32, shoulderY + 346, 2.9, spec.skin);
          arm(g, spec, shR, [cx + spec.shoulderW + 62, shoulderY + 206], [cx + spec.shoulderW + 34, shoulderY + 332]);
          hand(g, cx + spec.shoulderW + 32, shoulderY + 346, -2.9, spec.skin);
        }
      }
    }
  };
  drawArms();
  head(g, spec, cx + (pose === "lariPromo" ? 22 : 0), headCy, expr, view, headTilt);
  g.restore();
}

export function characterTexture(id: CharacterId, opts: CharOpts = {}): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = CHAR_W; c.height = CHAR_H;
  drawCharacter(c.getContext("2d")!, id, opts);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Billboard 2D di dunia 3D. Origin di tanah di bawah kaki, plus
 *  bayangan blob elips supaya karakter berpijak, tidak melayang. */
export function characterBillboard(id: CharacterId, heightM: number, opts: CharOpts = {}): THREE.Group {
  const g = new THREE.Group();
  const w = heightM * (CHAR_W / CHAR_H);
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(w, heightM),
    new THREE.MeshStandardMaterial({
      map: characterTexture(id, opts),
      transparent: true,
      alphaTest: 0.04,
      roughness: 0.9,
      side: THREE.DoubleSide,
    }),
  );
  plane.position.y = heightM / 2;
  const blob = new THREE.Mesh(
    new THREE.CircleGeometry(w * 0.34, 28),
    new THREE.MeshBasicMaterial({ color: "#1E1626", transparent: true, opacity: 0.32, depthWrite: false }),
  );
  blob.rotation.x = -Math.PI / 2;
  blob.scale.set(1.25, 0.55, 1);
  blob.position.y = 0.015;
  g.add(blob, plane);
  g.userData.plane = plane;
  return g;
}
