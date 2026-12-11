// Karakter 2D BARU seri sarkas Ujangkeju (library v2, 2026-12-11).
// Desain dari nol, bukan cast Judol: bean-head dengan shading gradien,
// rambut berlapis kilau, telinga, mata setengah tertutup berbulu mata,
// tangan berjari, lipatan pakaian. Digambar vektor di canvas, dipakai
// sebagai tekstur billboard di dunia 3D Remotion + three.js.
// Kepala sekitar 52 persen tinggi badan, tanpa hidung, outline tinta.
// Baju KDM Ujangkeju sesuai referensi foto asli wowo 2026-12-11:
// DEPAN kaos hitam lengan panjang, dada tulisan "Siliwangi" kaligrafi
// emas, lengan kanan pemakai bendera merah putih + "I Love Kdm",
// lengan kiri "Bapak Aing" + kepala harimau putih mengaum.
// BELAKANG "KANG DEDI MULYADI" kecil, "KDM" besar gradasi oranye
// kuning, emblem sayap emas + wajah kartun berikat kepala putih +
// harimau putih. Pakai opts.view "front" | "back" | "side".
import * as THREE from "three";
import { PAL, FONT } from "./palette";

export type Expression =
  | "pede" | "senyum" | "netral" | "panik" | "sedih" | "malu" | "kangen" | "kesal" | "kaget";
export type Pose =
  | "stand" | "boast" | "pointUp" | "ceramah" | "beg" | "phoneStare" | "panicPhone"
  | "call" | "selfie" | "shrug" | "sitSad" | "sitPhone" | "walk" | "walkPhone"
  | "hip" | "coverFace" | "holdFolder" | "leave" | "dig" | "postCoffee";
export type CharacterId = "ujangkeju" | "ibu" | "teman1" | "teman2" | "tetangga" | "penagih";
/** Arah hadap karakter. "back" menampilkan desain punggung baju KDM,
 *  "side" tiga per empat dengan detail lengan dekat yang menonjol. */
export type CharacterView = "front" | "back" | "side";

export interface CharOpts {
  pose?: Pose;
  expr?: Expression;
  /** arah hadap, default "front". Desain baju KDM depan/belakang. */
  view?: CharacterView;
  /** fase jalan 0..1 untuk pose walk/walkPhone/leave */
  phase?: number;
  /** sepatu branded generik (Ujangkeju luar rumah mulai P05) */
  brandedShoes?: boolean;
  /** HP casing oranye di tangan (mulai P09) */
  orangeCase?: boolean;
  scale?: number;
}

type Ctx = CanvasRenderingContext2D;
const INK = PAL.ink;

function rr(g: Ctx, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}
function limb(g: Ctx, pts: [number, number][], w: number, color: string) {
  g.strokeStyle = color;
  g.lineWidth = w;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.stroke();
  // outline tipis di sisi: garis tinta lebih lebar di belakang sudah digambar pemanggil
}
function limbOut(g: Ctx, pts: [number, number][], w: number, color: string) {
  limb(g, pts, w + 9, INK);
  limb(g, pts, w, color);
}
function hand(g: Ctx, x: number, y: number, ang: number, skin: string, grip = false) {
  g.save();
  g.translate(x, y);
  g.rotate(ang);
  // telapak
  g.fillStyle = skin;
  g.strokeStyle = INK;
  g.lineWidth = 5;
  g.beginPath();
  g.ellipse(0, 0, 26, 30, 0, 0, Math.PI * 2);
  g.fill(); g.stroke();
  // jari
  const fl = grip ? [16, 20, 18, 13] : [26, 32, 30, 22];
  for (let i = 0; i < 4; i++) {
    const fx = -18 + i * 12;
    limbOut(g, [[fx, -22], [fx + (i - 1.5) * 3, -22 - fl[i]]], 11, skin);
  }
  // jempol
  limbOut(g, [[22, 6], [38, -8]], 12, skin);
  g.restore();
}
function phoneInHand(g: Ctx, x: number, y: number, ang: number, orangeCase: boolean, screen = "#BFE3F2") {
  g.save();
  g.translate(x, y);
  g.rotate(ang);
  g.fillStyle = orangeCase ? PAL.orange : "#2A2F3A";
  g.strokeStyle = INK;
  g.lineWidth = 6;
  rr(g, -42, -86, 84, 168, 18); g.fill(); g.stroke();
  g.fillStyle = screen;
  rr(g, -33, -74, 66, 140, 12); g.fill();
  g.fillStyle = "rgba(255,255,255,0.55)";
  g.beginPath();
  g.moveTo(-33, 30); g.lineTo(6, -74); g.lineTo(33, -74); g.lineTo(-6, 66); g.lineTo(-33, 66);
  g.closePath(); g.fill();
  g.fillStyle = INK;
  g.beginPath(); g.arc(0, -64, 5, 0, Math.PI * 2); g.fill();
  g.restore();
}

/** Kepala bean dengan wajah; cx,cy pusat, r jari-jari horizontal. */
function head(g: Ctx, cx: number, cy: number, r: number, skin: string, expr: Expression,
  hair: "sweep" | "bun" | "cap" | "hat" | "flat" | "grey", hairColor = "#23262E",
  faceShift = 0) {
  const ry = r * 1.08;
  const fx = cx + faceShift; // geser fitur wajah untuk tampak samping
  // telinga
  for (const s of [-1, 1]) {
    g.fillStyle = skin; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.ellipse(cx + s * r * 0.98, cy + ry * 0.12, r * 0.17, r * 0.24, 0, 0, Math.PI * 2);
    g.fill(); g.stroke();
    g.strokeStyle = PAL.skinShade; g.lineWidth = 4;
    g.beginPath(); g.arc(cx + s * r * 0.98, cy + ry * 0.12, r * 0.08, -1.2, 1.2); g.stroke();
  }
  // wajah gradien
  const grad = g.createRadialGradient(cx - r * 0.35, cy - ry * 0.4, r * 0.2, cx, cy, r * 1.5);
  grad.addColorStop(0, "#EFC08A");
  grad.addColorStop(0.55, skin);
  grad.addColorStop(1, PAL.skinShade);
  g.fillStyle = grad; g.strokeStyle = INK; g.lineWidth = 7;
  g.beginPath();
  // bean: dahi lebar, dagu membulat menyempit
  g.moveTo(cx - r, cy - ry * 0.25);
  g.bezierCurveTo(cx - r, cy - ry * 1.02, cx - r * 0.45, cy - ry * 1.12, cx, cy - ry * 1.12);
  g.bezierCurveTo(cx + r * 0.45, cy - ry * 1.12, cx + r, cy - ry * 1.02, cx + r, cy - ry * 0.25);
  g.bezierCurveTo(cx + r, cy + ry * 0.55, cx + r * 0.55, cy + ry * 1.02, cx, cy + ry * 1.04);
  g.bezierCurveTo(cx - r * 0.55, cy + ry * 1.02, cx - r, cy + ry * 0.55, cx - r, cy - ry * 0.25);
  g.closePath(); g.fill(); g.stroke();
  // pipi
  g.fillStyle = "rgba(224,122,80,0.35)";
  for (const s of [-1, 1]) {
    g.beginPath(); g.ellipse(fx + s * r * 0.62, cy + ry * 0.34, r * 0.2, r * 0.12, 0, 0, Math.PI * 2); g.fill();
  }
  // rambut / penutup kepala
  g.fillStyle = hairColor; g.strokeStyle = INK; g.lineWidth = 6;
  if (hair === "sweep" || hair === "flat" || hair === "grey") {
    g.beginPath();
    g.moveTo(cx - r * 1.01, cy - ry * 0.28);
    g.bezierCurveTo(cx - r * 1.02, cy - ry * 1.06, cx - r * 0.4, cy - ry * 1.2, cx + r * 0.1, cy - ry * 1.16);
    g.bezierCurveTo(cx + r * 0.75, cy - ry * 1.12, cx + r * 1.02, cy - ry * 0.85, cx + r * 1.0, cy - ry * 0.34);
    // garis rambut bergelombang menyapu ke kanan
    g.bezierCurveTo(cx + r * 0.72, cy - ry * 0.62, cx + r * 0.4, cy - ry * 0.5, cx + r * 0.08, cy - ry * 0.66);
    g.bezierCurveTo(cx - r * 0.3, cy - ry * 0.84, cx - r * 0.62, cy - ry * 0.6, cx - r * 0.88, cy - ry * 0.52);
    g.bezierCurveTo(cx - r * 0.98, cy - ry * 0.46, cx - r * 1.0, cy - ry * 0.38, cx - r * 1.01, cy - ry * 0.28);
    g.closePath(); g.fill(); g.stroke();
    // kilau rambut
    g.strokeStyle = hair === "grey" ? "#C9CDD6" : "rgba(255,255,255,0.35)";
    g.lineWidth = 7; g.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.moveTo(cx - r * (0.55 - i * 0.28), cy - ry * (0.98 - i * 0.05));
      g.quadraticCurveTo(cx - r * (0.1 - i * 0.28), cy - ry * 1.08, cx + r * (0.35 + i * 0.12), cy - ry * (0.94 - i * 0.1));
      g.stroke();
    }
    if (hair === "grey") { // uban di pelipis
      g.strokeStyle = "#E8EAF0"; g.lineWidth = 5;
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
        g.beginPath();
        g.moveTo(cx + s * r * 0.92, cy - ry * (0.42 - i * 0.1));
        g.lineTo(cx + s * r * 0.8, cy - ry * (0.3 - i * 0.1));
        g.stroke();
      }
    }
  } else if (hair === "bun") {
    g.beginPath(); g.arc(cx, cy - ry * 1.14, r * 0.34, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = "rgba(255,255,255,0.4)"; g.lineWidth = 5;
    g.beginPath(); g.arc(cx - r * 0.08, cy - ry * 1.18, r * 0.2, Math.PI * 0.9, Math.PI * 1.7); g.stroke();
    g.fillStyle = hairColor; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath();
    g.moveTo(cx - r * 1.0, cy - ry * 0.2);
    g.bezierCurveTo(cx - r * 1.0, cy - ry * 1.05, cx - r * 0.4, cy - ry * 1.14, cx, cy - ry * 1.14);
    g.bezierCurveTo(cx + r * 0.4, cy - ry * 1.14, cx + r * 1.0, cy - ry * 1.05, cx + r * 1.0, cy - ry * 0.2);
    g.bezierCurveTo(cx + r * 0.55, cy - ry * 0.52, cx - r * 0.55, cy - ry * 0.52, cx - r * 1.0, cy - ry * 0.2);
    g.closePath(); g.fill(); g.stroke();
    // anting
    g.fillStyle = PAL.orange;
    for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * r * 0.99, cy + ry * 0.42, 8, 0, Math.PI * 2); g.fill(); }
  } else if (hair === "cap") {
    g.beginPath();
    g.moveTo(cx - r * 1.02, cy - ry * 0.42);
    g.bezierCurveTo(cx - r * 1.0, cy - ry * 1.14, cx + r * 1.0, cy - ry * 1.14, cx + r * 1.02, cy - ry * 0.42);
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = PAL.orange;
    g.beginPath(); g.ellipse(cx + r * 0.55, cy - ry * 0.42, r * 0.72, r * 0.16, 0.06, 0, Math.PI * 2);
    g.fill(); g.stroke();
    g.fillStyle = "#FFF";
    g.beginPath(); g.arc(cx, cy - ry * 0.82, r * 0.13, 0, Math.PI * 2); g.fill();
  } else if (hair === "hat") {
    g.fillStyle = "#7A5A38";
    g.beginPath(); g.ellipse(cx, cy - ry * 0.52, r * 1.32, r * 0.3, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath();
    g.moveTo(cx - r * 0.78, cy - ry * 0.55);
    g.bezierCurveTo(cx - r * 0.75, cy - ry * 1.22, cx + r * 0.75, cy - ry * 1.22, cx + r * 0.78, cy - ry * 0.55);
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = PAL.wood;
    g.fillRect(cx - r * 0.79, cy - ry * 0.72, r * 1.58, r * 0.17);
    g.strokeRect(cx - r * 0.79, cy - ry * 0.72, r * 1.58, r * 0.17);
  }
  // alis
  const browY = cy - ry * 0.08;
  const brow = (s: number, dy: number, tilt: number) => {
    g.strokeStyle = INK; g.lineWidth = 10; g.lineCap = "round";
    g.beginPath();
    g.moveTo(fx + s * r * 0.18, browY + dy + tilt * s);
    g.quadraticCurveTo(fx + s * r * 0.42, browY + dy - 12, fx + s * r * 0.66, browY + dy - tilt * s);
    g.stroke();
  };
  if (expr === "pede" || expr === "senyum") { brow(-1, -14, 4); brow(1, -14, 4); }
  else if (expr === "panik" || expr === "kaget") { brow(-1, -26, -14); brow(1, -26, -14); }
  else if (expr === "sedih" || expr === "kangen" || expr === "malu") { brow(-1, -6, -16); brow(1, -6, -16); }
  else if (expr === "kesal") { brow(-1, 2, 18); brow(1, 2, 18); }
  else { brow(-1, -8, 0); brow(1, -8, 0); }
  // mata setengah tertutup
  const eyeY = cy + ry * 0.14;
  const open = expr === "kaget" || expr === "panik" ? 1 : expr === "sedih" || expr === "kangen" ? 0.45 : 0.62;
  for (const s of [-1, 1]) {
    const ex = fx + s * r * 0.42;
    g.fillStyle = "#FFF"; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath();
    g.ellipse(ex, eyeY, r * 0.21, r * 0.21 * open, 0, 0, Math.PI * 2);
    g.fill(); g.stroke();
    g.fillStyle = "#2A2118";
    g.beginPath(); g.arc(ex + (expr === "malu" ? -s * 8 : 0), eyeY + r * 0.03, r * 0.1, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#FFF";
    g.beginPath(); g.arc(ex + r * 0.035, eyeY - r * 0.02, r * 0.035, 0, Math.PI * 2); g.fill();
    // kelopak atas tebal + bulu mata
    g.strokeStyle = INK; g.lineWidth = 9; g.lineCap = "round";
    g.beginPath();
    g.moveTo(ex - r * 0.22, eyeY - r * 0.05);
    g.quadraticCurveTo(ex, eyeY - r * (0.1 + 0.16 * open), ex + r * 0.22, eyeY - r * 0.05);
    g.stroke();
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(ex + s * r * 0.22, eyeY - r * 0.05);
    g.lineTo(ex + s * r * 0.3, eyeY - r * 0.13);
    g.stroke();
  }
  // mulut
  const my = cy + ry * 0.58;
  g.strokeStyle = INK; g.lineCap = "round";
  if (expr === "pede") { // senyum lebar miring + gigi
    g.fillStyle = "#7A3B2E"; g.lineWidth = 6;
    g.beginPath();
    g.moveTo(fx - r * 0.34, my - 8);
    g.quadraticCurveTo(fx + r * 0.05, my + r * 0.34, fx + r * 0.4, my - r * 0.12);
    g.quadraticCurveTo(fx, my + r * 0.08, fx - r * 0.34, my - 8);
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#FFF";
    g.beginPath();
    g.moveTo(fx - r * 0.3, my - 6);
    g.quadraticCurveTo(fx + r * 0.05, my + r * 0.16, fx + r * 0.36, my - r * 0.1);
    g.quadraticCurveTo(fx, my + r * 0.02, fx - r * 0.3, my - 6);
    g.closePath(); g.fill();
  } else if (expr === "senyum" || expr === "kangen") {
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(fx - r * 0.26, my);
    g.quadraticCurveTo(fx, my + r * (expr === "kangen" ? 0.14 : 0.24), fx + r * 0.26, my - 4);
    g.stroke();
  } else if (expr === "panik" || expr === "kaget") {
    g.fillStyle = "#7A3B2E"; g.lineWidth = 6;
    g.beginPath(); g.ellipse(fx, my + 8, r * 0.17, r * 0.21, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#C96A5A";
    g.beginPath(); g.ellipse(fx, my + r * 0.16, r * 0.11, r * 0.08, 0, 0, Math.PI); g.fill();
  } else if (expr === "sedih" || expr === "malu") {
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(fx - r * 0.2, my + r * 0.14);
    g.quadraticCurveTo(fx, my - r * 0.06, fx + r * 0.2, my + r * 0.14);
    g.stroke();
  } else if (expr === "kesal") {
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(fx - r * 0.24, my + 6);
    g.quadraticCurveTo(fx - r * 0.08, my - 6, fx + r * 0.08, my + 6);
    g.quadraticCurveTo(fx + r * 0.16, my + 12, fx + r * 0.24, my + 2);
    g.stroke();
  } else {
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(fx - r * 0.18, my);
    g.quadraticCurveTo(fx, my + r * 0.08, fx + r * 0.18, my);
    g.stroke();
  }
  if (expr === "panik") { // keringat
    g.fillStyle = "#7FC4E8"; g.strokeStyle = INK; g.lineWidth = 4;
    for (const [dx, dy] of [[-1.12, -0.1], [1.14, 0.18], [-1.05, 0.42]] as const) {
      const x = cx + dx * r, y = cy + dy * ry;
      g.beginPath();
      g.moveTo(x, y - 26);
      g.bezierCurveTo(x + 16, y + 4, x + 14, y + 22, x, y + 24);
      g.bezierCurveTo(x - 14, y + 22, x - 16, y + 4, x, y - 26);
      g.closePath(); g.fill(); g.stroke();
    }
  }
}

/** Kepala harimau. white=true untuk harimau putih baju KDM asli,
 *  roar=true mulut mengaum terbuka bertaring. */
function tiger(g: Ctx, cx: number, cy: number, s: number, white = false, roar = false) {
  g.save(); g.translate(cx, cy); g.scale(s, s);
  g.strokeStyle = INK; g.lineWidth = 5;
  // telinga
  for (const sd of [-1, 1]) {
    g.fillStyle = white ? "#F4F1EA" : PAL.orange;
    g.beginPath(); g.arc(sd * 34, -34, 17, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = white ? "#D8D2C4" : "#FFF";
    g.beginPath(); g.arc(sd * 34, -34, 8, 0, Math.PI * 2); g.fill();
  }
  const grad = g.createRadialGradient(-14, -18, 8, 0, 0, 62);
  if (white) { grad.addColorStop(0, "#FFFFFF"); grad.addColorStop(1, "#D9D2C2"); }
  else { grad.addColorStop(0, "#FFB84D"); grad.addColorStop(1, PAL.orange); }
  g.fillStyle = grad;
  g.beginPath(); g.ellipse(0, 0, 52, 46, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  // moncong putih
  g.fillStyle = "#FFF";
  g.beginPath(); g.ellipse(0, 20, 30, 20, 0, 0, Math.PI * 2); g.fill();
  // belang
  g.strokeStyle = white ? "#4A4A52" : INK; g.lineWidth = 6; g.lineCap = "round";
  for (const [x1, y1, x2, y2] of [[-14, -44, -10, -26], [0, -46, 0, -28], [14, -44, 10, -26],
    [-50, -8, -34, -2], [50, -8, 34, -2], [-48, 12, -34, 14], [48, 12, 34, 14]] as const) {
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
  }
  // mata garang
  for (const sd of [-1, 1]) {
    g.fillStyle = "#FFF";
    g.beginPath(); g.ellipse(sd * 20, -8, 11, 8, sd * -0.3, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = INK;
    g.beginPath(); g.arc(sd * 20, -8, 4.5, 0, Math.PI * 2); g.fill();
    g.lineWidth = 6;
    g.beginPath(); g.moveTo(sd * 32, -22); g.lineTo(sd * 10, -14); g.stroke();
  }
  // hidung + mulut
  g.fillStyle = "#B03A2E";
  g.beginPath();
  g.moveTo(-9, 12); g.lineTo(9, 12); g.lineTo(0, 22); g.closePath(); g.fill();
  g.strokeStyle = INK; g.lineWidth = 4.5;
  g.beginPath(); g.moveTo(0, 22); g.lineTo(0, 28); g.stroke();
  g.beginPath(); g.moveTo(0, 28); g.quadraticCurveTo(-12, 36, -20, 28); g.stroke();
  g.beginPath(); g.moveTo(0, 28); g.quadraticCurveTo(12, 36, 20, 28); g.stroke();
  if (roar) { // mulut mengaum: rongga merah + taring putih
    g.fillStyle = "#8E2F24"; g.strokeStyle = INK; g.lineWidth = 4.5;
    g.beginPath(); g.ellipse(0, 30, 19, 14, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#C96A5A";
    g.beginPath(); g.ellipse(0, 38, 11, 6, 0, 0, Math.PI); g.fill();
    g.fillStyle = "#FFF";
    for (const sd of [-1, 1]) {
      g.beginPath();
      g.moveTo(sd * 15 - 5, 20); g.lineTo(sd * 15 + 5, 20); g.lineTo(sd * 15, 33);
      g.closePath(); g.fill();
      g.beginPath();
      g.moveTo(sd * 11 - 4, 42); g.lineTo(sd * 11 + 4, 42); g.lineTo(sd * 11, 33);
      g.closePath(); g.fill();
    }
  }
  // kumis
  g.lineWidth = 3.5;
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.moveTo(sd * 26, 16 + i * 7);
    g.quadraticCurveTo(sd * 48, 12 + i * 9, sd * 64, 8 + i * 11);
    g.stroke();
  }
  g.restore();
}

function goldGrad(g: Ctx, y0: number, y1: number) {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  gr.addColorStop(0, "#FFE9A8");
  gr.addColorStop(0.45, "#E9B64C");
  gr.addColorStop(0.75, "#B97E1E");
  gr.addColorStop(1, "#F2C14E");
  return gr;
}

/** Tulisan "Siliwangi" kaligrafi ornamen emas di dada depan baju KDM. */
function siliwangiChest(g: Ctx, cx: number, cy: number, w: number) {
  g.save();
  g.translate(cx, cy);
  const u = w / 230;
  g.scale(u, u);
  // ornamen mahkota kecil di atas tulisan
  g.fillStyle = goldGrad(g, -78, -44);
  g.strokeStyle = "#6E4A0E"; g.lineWidth = 3;
  g.beginPath();
  g.moveTo(-34, -46);
  g.quadraticCurveTo(-30, -70, -14, -58);
  g.quadraticCurveTo(-8, -80, 0, -62);
  g.quadraticCurveTo(8, -80, 14, -58);
  g.quadraticCurveTo(30, -70, 34, -46);
  g.quadraticCurveTo(0, -36, -34, -46);
  g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.arc(0, -84, 6, 0, Math.PI * 2); g.fill(); g.stroke();
  // tulisan kaligrafi: serif miring tebal, diskala pas lebar dada
  g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "italic 900 74px 'Noto Serif Display', 'DejaVu Serif', Georgia, serif";
  const tw = g.measureText("Siliwangi").width;
  g.save();
  g.scale(228 / tw, 1);
  g.lineWidth = 7; g.strokeStyle = "#4A3008"; g.lineJoin = "round";
  g.strokeText("Siliwangi", 0, 0);
  g.fillStyle = goldGrad(g, -38, 38);
  g.fillText("Siliwangi", 0, 0);
  g.restore();
  // sulur ornamen kiri kanan + garis bawah melengkung
  g.strokeStyle = goldGrad(g, 30, 70); g.lineWidth = 6; g.lineCap = "round";
  for (const sd of [-1, 1]) {
    g.beginPath();
    g.moveTo(sd * 62, 34);
    g.bezierCurveTo(sd * 96, 26, sd * 118, 40, sd * 104, 56);
    g.bezierCurveTo(sd * 94, 68, sd * 82, 58, sd * 90, 48);
    g.stroke();
    g.beginPath();
    g.moveTo(sd * 30, 44);
    g.quadraticCurveTo(sd * 58, 62, sd * 88, 52);
    g.stroke();
  }
  // belah ketupat kecil di tengah bawah
  g.fillStyle = goldGrad(g, 44, 72);
  g.strokeStyle = "#6E4A0E"; g.lineWidth = 3;
  g.beginPath();
  g.moveTo(0, 42); g.lineTo(13, 58); g.lineTo(0, 74); g.lineTo(-13, 58);
  g.closePath(); g.fill(); g.stroke();
  g.restore();
}

/** Sayap emas emblem punggung, satu sisi. */
function emblemWing(g: Ctx, cx: number, cy: number, sd: number) {
  for (let i = 0; i < 4; i++) {
    g.save();
    g.translate(cx + sd * 30, cy + 6 - i * 4);
    g.rotate(sd * (-0.05 - i * 0.27));
    const len = 104 - i * 12, wid = 27 - i * 3;
    const gr = g.createLinearGradient(0, 0, sd * len, 0);
    gr.addColorStop(0, "#8A5A1E"); gr.addColorStop(0.55, "#D99A35"); gr.addColorStop(1, "#F2C14E");
    g.fillStyle = gr; g.strokeStyle = "#4A3008"; g.lineWidth = 3.5;
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(sd * len * 0.55, -wid, sd * len, -wid * 0.25);
    g.quadraticCurveTo(sd * len * 0.6, wid * 0.55, 0, wid * 0.5);
    g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = "rgba(74,48,8,0.65)"; g.lineWidth = 3;
    g.beginPath();
    g.moveTo(sd * 10, 2);
    g.quadraticCurveTo(sd * len * 0.55, -wid * 0.4, sd * (len - 14), -wid * 0.22);
    g.stroke();
    g.restore();
  }
}

/** Wajah kartun generik berikat kepala putih di tengah emblem. */
function emblemFace(g: Ctx, cx: number, cy: number, r: number) {
  g.save(); g.translate(cx, cy);
  // bahu baju putih
  g.fillStyle = "#F4F1EA"; g.strokeStyle = INK; g.lineWidth = 4;
  g.beginPath();
  g.moveTo(-r * 1.05, r * 1.35);
  g.quadraticCurveTo(-r * 0.95, r * 0.55, -r * 0.4, r * 0.42);
  g.lineTo(r * 0.4, r * 0.42);
  g.quadraticCurveTo(r * 0.95, r * 0.55, r * 1.05, r * 1.35);
  g.closePath(); g.fill(); g.stroke();
  // wajah
  const gr = g.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.2, 0, 0, r * 1.4);
  gr.addColorStop(0, "#EFC08A"); gr.addColorStop(1, PAL.skinShade);
  g.fillStyle = gr;
  g.beginPath(); g.ellipse(0, 0, r * 0.82, r * 0.95, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  // ikat kepala putih (iket) + simpul
  g.fillStyle = "#FFFFFF";
  g.beginPath();
  g.moveTo(-r * 0.86, -r * 0.28);
  g.quadraticCurveTo(-r * 0.8, -r * 1.02, 0, -r * 1.04);
  g.quadraticCurveTo(r * 0.8, -r * 1.02, r * 0.86, -r * 0.28);
  g.quadraticCurveTo(r * 0.4, -r * 0.52, 0, -r * 0.46);
  g.quadraticCurveTo(-r * 0.4, -r * 0.52, -r * 0.86, -r * 0.28);
  g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = "#B9B2A2"; g.lineWidth = 3.5;
  g.beginPath();
  g.moveTo(-r * 0.7, -r * 0.62);
  g.quadraticCurveTo(0, -r * 0.86, r * 0.7, -r * 0.62);
  g.stroke();
  g.fillStyle = "#FFFFFF"; g.strokeStyle = INK; g.lineWidth = 4;
  g.beginPath(); g.ellipse(r * 0.62, -r * 0.78, r * 0.3, r * 0.17, 0.5, 0, Math.PI * 2);
  g.fill(); g.stroke();
  // mata, alis, senyum tenang
  g.strokeStyle = INK; g.lineCap = "round";
  for (const sd of [-1, 1]) {
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(sd * r * 0.16, -r * 0.08);
    g.quadraticCurveTo(sd * r * 0.36, -r * 0.17, sd * r * 0.54, -r * 0.08);
    g.stroke();
    g.fillStyle = INK;
    g.beginPath(); g.ellipse(sd * r * 0.36, r * 0.1, r * 0.09, r * 0.12, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#FFF";
    g.beginPath(); g.arc(sd * r * 0.39, r * 0.05, r * 0.03, 0, Math.PI * 2); g.fill();
  }
  g.strokeStyle = INK; g.lineWidth = 5;
  g.beginPath();
  g.moveTo(-r * 0.26, r * 0.48);
  g.quadraticCurveTo(0, r * 0.66, r * 0.26, r * 0.48);
  g.stroke();
  g.restore();
}

/** Harimau putih badan depan di bawah wajah emblem. */
function emblemTiger(g: Ctx, cx: number, cy: number, s: number) {
  g.save(); g.translate(cx, cy); g.scale(s, s);
  g.strokeStyle = INK; g.lineWidth = 5;
  // ekor melengkung
  g.strokeStyle = "#E9E2D2"; g.lineWidth = 17; g.lineCap = "round";
  g.beginPath();
  g.moveTo(58, 34);
  g.quadraticCurveTo(104, 22, 98, -26);
  g.stroke();
  g.strokeStyle = "#4A4A52"; g.lineWidth = 6;
  for (const t of [0.25, 0.55, 0.85]) {
    const x = 58 + (98 - 58) * t + Math.sin(t * 3) * 8, y = 34 - 60 * t;
    g.beginPath(); g.moveTo(x - 8, y); g.lineTo(x + 8, y - 4); g.stroke();
  }
  // badan
  const gr = g.createRadialGradient(-20, -6, 12, 0, 26, 105);
  gr.addColorStop(0, "#FFFFFF"); gr.addColorStop(1, "#D9D2C2");
  g.fillStyle = gr; g.strokeStyle = INK; g.lineWidth = 5;
  g.beginPath(); g.ellipse(0, 34, 76, 56, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  // belang badan
  g.strokeStyle = "#4A4A52"; g.lineWidth = 7;
  for (const [x, y, dx] of [[-62, 8, 20], [-68, 34, 22], [62, 8, -20], [68, 34, -22], [-44, 62, 16], [44, 62, -16]] as const) {
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + dx * 0.6, y + 8, x + dx, y + 4); g.stroke();
  }
  // kaki depan + cakar
  for (const sd of [-1, 1]) {
    g.fillStyle = "#F4F1EA"; g.strokeStyle = INK; g.lineWidth = 5;
    rr(g, sd * 44 - 21, 52, 42, 58, 18); g.fill(); g.stroke();
    g.strokeStyle = "#4A4A52"; g.lineWidth = 5;
    g.beginPath(); g.moveTo(sd * 44 - 20, 74); g.lineTo(sd * 44 + 20, 74); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 4;
    for (const off of [-11, 0, 11]) {
      g.beginPath();
      g.moveTo(sd * 44 + off, 96); g.lineTo(sd * 44 + off, 108);
      g.stroke();
    }
  }
  // kepala harimau putih mengaum di tengah badan
  tiger(g, 0, -8, 0.92, true, true);
  g.restore();
}

/** Desain punggung baju KDM: nama kecil, KDM besar, emblem sayap harimau. */
function kdmBack(g: Ctx, topY: number, botY: number) {
  const cx = 360;
  g.textAlign = "center"; g.textBaseline = "middle";
  // nama kecil putih
  g.font = `800 22px ${FONT}`;
  try { (g as unknown as { letterSpacing: string }).letterSpacing = "2px"; } catch { /* abaikan */ }
  g.fillStyle = "#FFFFFF";
  const nameW = g.measureText("KANG DEDI MULYADI").width + 32;
  g.save();
  g.translate(cx, topY + 52);
  g.scale(Math.min(1, 176 / nameW), 1);
  g.fillText("KANG DEDI MULYADI", 0, 0);
  g.restore();
  try { (g as unknown as { letterSpacing: string }).letterSpacing = "0px"; } catch { /* abaikan */ }
  // KDM sangat besar gradasi oranye ke kuning
  g.font = `900 100px ${FONT}`;
  g.lineJoin = "round";
  g.lineWidth = 12; g.strokeStyle = "#3A1E04";
  g.strokeText("KDM", cx, topY + 120);
  const kg = g.createLinearGradient(0, topY + 72, 0, topY + 178);
  kg.addColorStop(0, "#FFE45E");
  kg.addColorStop(0.5, "#F28C1E");
  kg.addColorStop(1, "#C95E0A");
  g.fillStyle = kg;
  g.fillText("KDM", cx, topY + 120);
  // emblem: perisai + pedang silang + sayap + wajah + harimau
  const ey = Math.min(botY - 102, topY + 262);
  for (const sd of [-1, 1]) { // pedang silang di belakang perisai
    g.save();
    g.translate(cx, ey + 6);
    g.rotate(sd * 0.72);
    g.fillStyle = "#C9CDD6"; g.strokeStyle = INK; g.lineWidth = 3.5;
    g.beginPath();
    g.moveTo(-7, -86); g.lineTo(0, -112); g.lineTo(7, -86); g.lineTo(7, 62); g.lineTo(-7, 62);
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = goldGrad(g, 58, 92);
    g.fillRect(-20, 62, 40, 10); g.strokeRect(-20, 62, 40, 10);
    g.fillStyle = "#6E4630";
    g.fillRect(-6, 72, 12, 26); g.strokeRect(-6, 72, 12, 26);
    g.restore();
  }
  // perisai perak
  const sg = g.createLinearGradient(cx - 80, ey - 90, cx + 80, ey + 100);
  sg.addColorStop(0, "#E8EAF0"); sg.addColorStop(0.5, "#9AA3B5"); sg.addColorStop(1, "#6E7789");
  g.fillStyle = sg; g.strokeStyle = "#2E3442"; g.lineWidth = 5;
  g.beginPath();
  g.moveTo(cx - 78, ey - 82);
  g.quadraticCurveTo(cx, ey - 104, cx + 78, ey - 82);
  g.bezierCurveTo(cx + 78, ey + 10, cx + 52, ey + 72, cx, ey + 104);
  g.bezierCurveTo(cx - 52, ey + 72, cx - 78, ey + 10, cx - 78, ey - 82);
  g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = "rgba(46,52,66,0.55)"; g.lineWidth = 3;
  g.beginPath();
  g.moveTo(cx - 62, ey - 68);
  g.quadraticCurveTo(cx, ey - 86, cx + 62, ey - 68);
  g.bezierCurveTo(cx + 62, ey + 8, cx + 42, ey + 60, cx, ey + 86);
  g.bezierCurveTo(cx - 42, ey + 60, cx - 62, ey + 8, cx - 62, ey - 68);
  g.closePath(); g.stroke();
  emblemWing(g, cx, ey - 22, -1);
  emblemWing(g, cx, ey - 22, 1);
  emblemFace(g, cx, ey - 26, 38);
  emblemTiger(g, cx, ey + 46, 0.78);
}

/** Kepala tampak belakang: rambut menutup seluruh kepala, tanpa wajah. */
function headBack(g: Ctx, cx: number, cy: number, r: number, skin: string, hairColor = "#23262E") {
  const ry = r * 1.08;
  for (const s of [-1, 1]) {
    g.fillStyle = skin; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.ellipse(cx + s * r * 0.98, cy + ry * 0.12, r * 0.17, r * 0.24, 0, 0, Math.PI * 2);
    g.fill(); g.stroke();
  }
  const grad = g.createRadialGradient(cx - r * 0.35, cy - ry * 0.45, r * 0.2, cx, cy, r * 1.5);
  grad.addColorStop(0, "#3A3F4A"); grad.addColorStop(0.6, hairColor); grad.addColorStop(1, "#14161C");
  g.fillStyle = grad; g.strokeStyle = INK; g.lineWidth = 7;
  g.beginPath();
  g.moveTo(cx - r, cy - ry * 0.25);
  g.bezierCurveTo(cx - r, cy - ry * 1.02, cx - r * 0.45, cy - ry * 1.12, cx, cy - ry * 1.12);
  g.bezierCurveTo(cx + r * 0.45, cy - ry * 1.12, cx + r, cy - ry * 1.02, cx + r, cy - ry * 0.25);
  g.bezierCurveTo(cx + r, cy + ry * 0.55, cx + r * 0.55, cy + ry * 1.02, cx, cy + ry * 1.04);
  g.bezierCurveTo(cx - r * 0.55, cy + ry * 1.02, cx - r, cy + ry * 0.55, cx - r, cy - ry * 0.25);
  g.closePath(); g.fill(); g.stroke();
  // garis rambut belakang + kilau
  g.strokeStyle = "rgba(255,255,255,0.18)"; g.lineWidth = 7; g.lineCap = "round";
  for (let i = 0; i < 2; i++) {
    g.beginPath();
    g.moveTo(cx - r * (0.68 - i * 0.18), cy - ry * (0.78 - i * 0.2));
    g.quadraticCurveTo(cx, cy - ry * (1.02 - i * 0.2), cx + r * (0.68 - i * 0.18), cy - ry * (0.78 - i * 0.2));
    g.stroke();
  }
  g.strokeStyle = "rgba(255,255,255,0.16)"; g.lineWidth = 6;
  for (const sd of [-1, 1]) {
    g.beginPath();
    g.moveTo(cx + sd * r * 0.78, cy - ry * 0.3);
    g.quadraticCurveTo(cx + sd * r * 0.86, cy + ry * 0.25, cx + sd * r * 0.62, cy + ry * 0.66);
    g.stroke();
  }
  g.strokeStyle = "rgba(0,0,0,0.45)"; g.lineWidth = 6;
  g.beginPath();
  g.moveTo(cx - r * 0.72, cy + ry * 0.62);
  g.quadraticCurveTo(cx, cy + ry * 0.9, cx + r * 0.72, cy + ry * 0.62);
  g.stroke();
}

type ArmPt = [number, number];
/** Titik + sudut pada garis lengan bahu-siku-pergelangan, t 0..1. */
function sleevePoint(sh: ArmPt, el: ArmPt, wr: ArmPt, t: number): [number, number, number] {
  const l1 = Math.hypot(el[0] - sh[0], el[1] - sh[1]);
  const l2 = Math.hypot(wr[0] - el[0], wr[1] - el[1]);
  const d = t * (l1 + l2);
  if (d <= l1) {
    const k = l1 === 0 ? 0 : d / l1;
    return [sh[0] + (el[0] - sh[0]) * k, sh[1] + (el[1] - sh[1]) * k,
      Math.atan2(el[1] - sh[1], el[0] - sh[0])];
  }
  const k = l2 === 0 ? 0 : (d - l1) / l2;
  return [el[0] + (wr[0] - el[0]) * k, el[1] + (wr[1] - el[1]) * k,
    Math.atan2(wr[1] - el[1], wr[0] - el[0])];
}
/** Teks putih vertikal per huruf mengikuti lekuk lengan, terbaca
 *  dari pergelangan ke bahu seperti sablon lengan baju aslinya. */
function sleeveText(g: Ctx, sh: ArmPt, el: ArmPt, wr: ArmPt, t: number, text: string, size: number) {
  const total = Math.hypot(el[0] - sh[0], el[1] - sh[1]) +
    Math.hypot(wr[0] - el[0], wr[1] - el[1]);
  g.font = `800 ${size}px ${FONT}`;
  const widths = [...text].map((ch) => g.measureText(ch).width);
  const textW = widths.reduce((a, b) => a + b, 0);
  // arah baca mengikuti vektor teks: lengan kiri layar terbaca dari
  // pergelangan naik ke bahu, lengan kanan layar dari bahu turun.
  const flip = Math.cos(Math.atan2(wr[1] - sh[1], wr[0] - sh[0])) < 0;
  let arc = flip ? t * total + textW / 2 : t * total - textW / 2;
  g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 5; g.strokeStyle = "rgba(20,22,28,0.85)"; g.lineJoin = "round";
  [...text].forEach((ch, i) => {
    arc += (flip ? -1 : 1) * widths[i] / 2;
    const [x, y, ang] = sleevePoint(sh, el, wr, Math.max(0, Math.min(1, arc / total)));
    const a = flip ? ang + Math.PI : ang;
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.strokeText(ch, 0, 0);
    g.fillStyle = "#FFFFFF";
    g.fillText(ch, 0, 0);
    g.restore();
    arc += (flip ? -1 : 1) * widths[i] / 2;
  });
}
/** Path poligon lengan untuk memotong dekor supaya tidak melayang
 *  di luar lengan pada pose lengan menekuk ke depan badan. */
function armClipPath(g: Ctx, sh: ArmPt, el: ArmPt, wr: ArmPt, half = 29) {
  const off = (a: ArmPt, b: ArmPt): ArmPt => {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    return [-dy / l * half, dx / l * half];
  };
  const o1 = off(sh, el), o2 = off(el, wr);
  const om: ArmPt = [(o1[0] + o2[0]) / 2, (o1[1] + o2[1]) / 2];
  g.moveTo(sh[0] + o1[0], sh[1] + o1[1]);
  g.lineTo(el[0] + om[0], el[1] + om[1]);
  g.lineTo(wr[0] + o2[0], wr[1] + o2[1]);
  g.lineTo(wr[0] - o2[0], wr[1] - o2[1]);
  g.lineTo(el[0] - om[0], el[1] - om[1]);
  g.lineTo(sh[0] - o1[0], sh[1] - o1[1]);
  g.closePath();
}
/** Dekor lengan baju KDM asli. kind "love": bendera merah putih +
 *  "I Love Kdm". kind "bapak": "Bapak" + harimau putih + "Aing". */
function sleeveDecor(g: Ctx, sh: ArmPt, el: ArmPt, wr: ArmPt, kind: "love" | "bapak" | "flag") {
  if (kind === "love" || kind === "flag") {
    const [x, y, ang] = sleevePoint(sh, el, wr, 0.24);
    g.save();
    g.translate(x, y);
    g.rotate(ang);
    g.strokeStyle = INK; g.lineWidth = 3;
    g.fillStyle = "#D63A2F";
    g.fillRect(-17, -27, 17, 54); g.strokeRect(-17, -27, 17, 54);
    g.fillStyle = "#FFFFFF";
    g.fillRect(0, -27, 17, 54); g.strokeRect(0, -27, 17, 54);
    g.restore();
    if (kind === "love") sleeveText(g, sh, el, wr, 0.55, "I Love Kdm", 24);
  } else {
    sleeveText(g, sh, el, wr, 0.32, "Bapak", 24);
    const [x, y] = sleevePoint(sh, el, wr, 0.6);
    tiger(g, x, y, 0.44, true, true);
    sleeveText(g, sh, el, wr, 0.74, "Aing", 24);
  }
}

interface Outfit {
  top: string; topShade: string; sleeve: "long" | "short";
  pants: string; skin: string; hair: "sweep" | "bun" | "cap" | "hat" | "flat" | "grey";
  hairColor?: string; dress?: boolean; plaid?: boolean; sarong?: boolean; lanyard?: boolean;
}
const OUTFITS: Record<CharacterId, Outfit> = {
  ujangkeju: { top: "#23262E", topShade: "#14161C", sleeve: "long", pants: "#2E3A55", skin: PAL.skin, hair: "sweep" },
  ibu: { top: "#2F6B5E", topShade: "#215046", sleeve: "short", pants: "#2F6B5E", skin: "#C98F5A", hair: "bun", dress: true },
  teman1: { top: "#4E7A3D", topShade: "#3A5C2D", sleeve: "short", pants: "#3A4A63", skin: "#C98F5A", hair: "flat" },
  teman2: { top: "#D9C9A3", topShade: "#B8A67E", sleeve: "short", pants: "#5A4632", skin: PAL.skin, hair: "cap", hairColor: "#3A5C8A" },
  tetangga: { top: "#8A4A3A", topShade: "#6E3A2E", sleeve: "short", pants: "#4A3A5E", skin: "#B97F47", hair: "hat", plaid: true, sarong: true },
  penagih: { top: "#2E3A55", topShade: "#212B40", sleeve: "long", pants: "#23262E", skin: PAL.skin, hair: "flat", lanyard: true },
};

type Pt = [number, number];
interface Skeleton {
  headC: Pt; headR: number; neck: Pt;
  shL: Pt; shR: Pt; elL: Pt; elR: Pt; wrL: Pt; wrR: Pt;
  hipL: Pt; hipR: Pt; kneeL: Pt; kneeR: Pt; ankL: Pt; ankR: Pt;
  lean: number; sit: boolean;
}
function skeleton(pose: Pose, phase = 0): Skeleton {
  // kanvas 720x1080, tanah y=1020
  const s: Skeleton = {
    headC: [360, 268], headR: 168, neck: [360, 452],
    shL: [252, 492], shR: [468, 492],
    elL: [196, 612], elR: [524, 612], wrL: [208, 736], wrR: [512, 736],
    hipL: [312, 742], hipR: [408, 742],
    kneeL: [300, 878], kneeR: [420, 878], ankL: [296, 1002], ankR: [424, 1002],
    lean: 0, sit: false,
  };
  const sw = Math.sin(phase * Math.PI * 2);
  switch (pose) {
    case "boast":
      s.elL = [150, 560]; s.wrL = [118, 668]; s.elR = [570, 560]; s.wrR = [602, 668];
      s.headC = [360, 252]; break;
    case "pointUp":
      s.elR = [548, 452]; s.wrR = [560, 318]; s.elL = [210, 640]; s.wrL = [300, 700]; break;
    case "ceramah":
      s.elR = [560, 520]; s.wrR = [636, 452]; s.elL = [196, 600]; s.wrL = [268, 668]; break;
    case "beg":
      s.elL = [216, 626]; s.wrL = [300, 690]; s.elR = [504, 626]; s.wrR = [420, 690]; break;
    case "phoneStare": case "panicPhone":
      s.headC = [360, 292]; s.elL = [232, 640]; s.wrL = [318, 700];
      s.elR = [488, 640]; s.wrR = [402, 700]; break;
    case "call":
      s.elR = [556, 560]; s.wrR = [512, 372]; s.elL = [206, 624]; s.wrL = [226, 742]; break;
    case "selfie": case "postCoffee":
      s.elR = [566, 470]; s.wrR = [622, 356]; s.elL = [210, 630]; s.wrL = [300, 692]; break;
    case "shrug":
      s.elL = [168, 586]; s.wrL = [140, 472]; s.elR = [552, 586]; s.wrR = [580, 472];
      s.headC = [360, 282]; break;
    case "hip":
      s.elL = [158, 598]; s.wrL = [248, 700]; s.elR = [562, 598]; s.wrR = [472, 700]; break;
    case "coverFace":
      s.elR = [540, 580]; s.wrR = [452, 360]; s.elL = [196, 620]; s.wrL = [216, 742];
      s.headC = [352, 286]; break;
    case "holdFolder":
      s.elL = [214, 632]; s.wrL = [316, 706]; s.elR = [506, 632]; s.wrR = [404, 706]; break;
    case "sitSad": case "sitPhone":
      s.sit = true; s.headC = [360, 330]; s.neck = [360, 512];
      s.shL = [256, 550]; s.shR = [464, 550];
      s.hipL = [308, 796]; s.hipR = [412, 796];
      s.kneeL = [252, 838]; s.kneeR = [468, 838];
      s.ankL = [262, 1000]; s.ankR = [458, 1000];
      if (pose === "sitSad") { s.elL = [216, 700]; s.wrL = [300, 812]; s.elR = [504, 700]; s.wrR = [420, 812]; }
      else { s.elL = [238, 706]; s.wrL = [322, 772]; s.elR = [482, 706]; s.wrR = [398, 772]; }
      break;
    case "walk": case "walkPhone": case "leave": {
      const a = sw, b = -sw;
      s.kneeL = [312 + a * 46, 872 - Math.max(0, a) * 42];
      s.ankL = [300 + a * 84, 1002 - Math.max(0, a) * 58];
      s.kneeR = [408 + b * 46, 872 - Math.max(0, b) * 42];
      s.ankR = [420 + b * 84, 1002 - Math.max(0, b) * 58];
      s.headC = [360, 262 - Math.abs(Math.cos(phase * Math.PI * 2)) * 8];
      if (pose === "walkPhone") {
        s.elR = [540, 600]; s.wrR = [486, 478];
        s.elL = [204 + b * 30, 616]; s.wrL = [196 + b * 52, 730];
      } else {
        s.elL = [200 + b * 34, 612]; s.wrL = [196 + b * 58, 734];
        s.elR = [520 + a * 34, 612]; s.wrR = [524 + a * 58, 734];
      }
      break;
    }
    case "dig":
      s.headC = [330, 300]; s.neck = [336, 478]; s.shL = [238, 516]; s.shR = [434, 516];
      s.elL = [300, 660]; s.wrL = [392, 742]; s.elR = [520, 640]; s.wrR = [500, 770];
      s.kneeL = [288, 880]; s.kneeR = [436, 866]; s.ankL = [272, 1002]; s.ankR = [452, 1002];
      break;
    default: break;
  }
  return s;
}

function shoe(g: Ctx, x: number, y: number, branded: boolean, flip = 1) {
  g.save(); g.translate(x, y); g.scale(flip, 1);
  g.strokeStyle = INK; g.lineWidth = 6;
  if (branded) {
    g.fillStyle = "#FFF";
    g.beginPath();
    g.moveTo(-44, 6); g.lineTo(-44, -26);
    g.quadraticCurveTo(-44, -44, -22, -44);
    g.quadraticCurveTo(16, -40, 44, -18);
    g.quadraticCurveTo(62, -6, 60, 6);
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = PAL.orange;
    g.beginPath();
    g.moveTo(-44, 6); g.lineTo(60, 6); g.lineTo(60, 20); g.lineTo(-44, 20);
    g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = PAL.orange; g.lineWidth = 9; g.lineCap = "round";
    g.beginPath(); g.moveTo(-30, -8); g.quadraticCurveTo(4, -26, 34, -12); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      g.beginPath(); g.moveTo(-26 + i * 16, -38 + i * 5); g.lineTo(-12 + i * 16, -30 + i * 5); g.stroke();
    }
  } else {
    // sandal jepit
    g.fillStyle = "#E8DCC0";
    g.beginPath(); g.ellipse(4, 12, 56, 15, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = "#2E5E8A"; g.lineWidth = 10; g.lineCap = "round";
    g.beginPath(); g.moveTo(28, 6); g.lineTo(-6, -18); g.stroke();
    g.beginPath(); g.moveTo(28, 6); g.lineTo(-30, -6); g.stroke();
  }
  g.restore();
}

export function drawCharacter(g: Ctx, id: CharacterId, opts: CharOpts = {}) {
  const pose = opts.pose ?? "stand";
  const expr = opts.expr ?? "netral";
  const view: CharacterView = opts.view ?? "front";
  const isU = id === "ujangkeju";
  const o = OUTFITS[id];
  const s = skeleton(pose, opts.phase ?? 0.25);
  g.save();
  if (opts.scale) { g.translate(360, 1080); g.scale(opts.scale, opts.scale); g.translate(-360, -1080); }
  // bayangan tanah
  g.fillStyle = "rgba(30,36,48,0.28)";
  g.beginPath(); g.ellipse(360, 1032, 190, 30, 0, 0, Math.PI * 2); g.fill();

  const armColor = o.sleeve === "long" ? o.top : o.skin;
  const drawArm = (sh: Pt, el: Pt, wr: Pt, behind: boolean) => {
    if (o.sleeve === "long") {
      limbOut(g, [sh, el, wr], 54, o.top);
      // manset
      limb(g, [el, wr], 56, "rgba(0,0,0,0)");
    } else {
      limbOut(g, [sh, el], 58, o.top); // lengan baju pendek
      limbOut(g, [el, wr], 46, o.skin);
    }
    void behind;
  };
  // kaki
  if (o.dress) {
    limbOut(g, [s.kneeL, s.ankL], 48, o.skin);
    limbOut(g, [s.kneeR, s.ankR], 48, o.skin);
  } else if (o.sarong) {
    limbOut(g, [s.kneeL, s.ankL], 46, o.skin);
    limbOut(g, [s.kneeR, s.ankR], 46, o.skin);
  } else {
    limbOut(g, [s.hipL, s.kneeL, s.ankL], 66, o.pants);
    limbOut(g, [s.hipR, s.kneeR, s.ankR], 66, o.pants);
    // lipatan celana
    g.strokeStyle = "rgba(255,255,255,0.18)"; g.lineWidth = 6; g.lineCap = "round";
    g.beginPath(); g.moveTo(s.kneeL[0] - 12, s.kneeL[1] - 60); g.lineTo(s.ankL[0] - 10, s.ankL[1] - 30); g.stroke();
    g.beginPath(); g.moveTo(s.kneeR[0] + 12, s.kneeR[1] - 60); g.lineTo(s.ankR[0] + 10, s.ankR[1] - 30); g.stroke();
  }
  shoe(g, s.ankL[0], s.ankL[1], !!opts.brandedShoes, -1);
  shoe(g, s.ankR[0], s.ankR[1], !!opts.brandedShoes, 1);

  // lengan kiri (belakang torso sebagian)
  drawArm(s.shL, s.elL, s.wrL, true);

  // torso
  const topY = s.neck[1] - 6;
  const botY = s.sit ? 822 : 768;
  const grad = g.createLinearGradient(220, topY, 500, botY);
  grad.addColorStop(0, o.top); grad.addColorStop(1, o.topShade);
  g.fillStyle = grad; g.strokeStyle = INK; g.lineWidth = 7;
  const torsoPath = () => {
    if (o.dress) {
      g.moveTo(s.shL[0] - 26, topY + 30);
      g.quadraticCurveTo(360, topY - 26, s.shR[0] + 26, topY + 30);
      g.bezierCurveTo(s.shR[0] + 66, 640, 520, 820, 528, 908);
      g.quadraticCurveTo(360, 948, 192, 908);
      g.bezierCurveTo(200, 820, s.shL[0] - 66, 640, s.shL[0] - 26, topY + 30);
    } else {
      g.moveTo(s.shL[0] - 34, topY + 36);
      g.quadraticCurveTo(360, topY - 30, s.shR[0] + 34, topY + 36);
      g.bezierCurveTo(s.shR[0] + 44, 600, 478, 700, 472, botY);
      g.quadraticCurveTo(360, botY + 26, 248, botY);
      g.bezierCurveTo(242, 700, s.shL[0] - 44, 600, s.shL[0] - 34, topY + 36);
    }
    g.closePath();
  };
  g.beginPath(); torsoPath(); g.fill(); g.stroke();
  // lipatan kain
  g.strokeStyle = "rgba(255,255,255,0.14)"; g.lineWidth = 7; g.lineCap = "round";
  g.beginPath(); g.moveTo(286, topY + 120); g.quadraticCurveTo(276, 620, 288, botY - 60); g.stroke();
  g.beginPath(); g.moveTo(440, topY + 130); g.quadraticCurveTo(450, 620, 438, botY - 70); g.stroke();

  if (o.dress) {
    // motif bunga daster + sash oranye
    g.save();
    g.beginPath();
    g.moveTo(s.shL[0] - 26, topY + 30);
    g.quadraticCurveTo(360, topY - 26, s.shR[0] + 26, topY + 30);
    g.bezierCurveTo(s.shR[0] + 66, 640, 520, 820, 528, 908);
    g.quadraticCurveTo(360, 948, 192, 908);
    g.bezierCurveTo(200, 820, s.shL[0] - 66, 640, s.shL[0] - 26, topY + 30);
    g.closePath(); g.clip();
    for (let i = 0; i < 26; i++) {
      const fx = 218 + ((i * 173 + 41) % 292), fy = 492 + ((i * 269 + 97) % 428);
      g.fillStyle = i % 3 === 0 ? PAL.orange : "#F3E9D2";
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        g.beginPath();
        g.ellipse(fx + Math.cos(a) * 11, fy + Math.sin(a) * 11, 9, 6, a, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = PAL.orange;
      g.beginPath(); g.arc(fx, fy, 5, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = PAL.orange;
    g.save(); g.translate(360, 688); g.rotate(-0.06); g.fillRect(-190, -26, 380, 52); g.restore();
    g.strokeStyle = INK; g.lineWidth = 5;
    g.save(); g.translate(360, 688); g.rotate(-0.06); g.strokeRect(-190, -26, 380, 52); g.restore();
    g.restore();
  }
  if (o.plaid) {
    g.save();
    g.beginPath(); g.rect(210, topY, 300, botY - topY + 30); g.clip();
    g.strokeStyle = "rgba(243,233,210,0.5)"; g.lineWidth = 10;
    for (let x = 230; x < 520; x += 52) { g.beginPath(); g.moveTo(x, topY); g.lineTo(x, botY + 30); g.stroke(); }
    for (let y = topY + 40; y < botY + 30; y += 52) { g.beginPath(); g.moveTo(210, y); g.lineTo(510, y); g.stroke(); }
    g.restore();
    // sarung kotak
    g.fillStyle = "#4A3A5E"; g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath();
    g.moveTo(252, 742); g.lineTo(468, 742); g.lineTo(452, 918);
    g.quadraticCurveTo(360, 940, 268, 918); g.closePath(); g.fill(); g.stroke();
    g.save();
    g.beginPath(); g.rect(252, 742, 216, 190); g.clip();
    g.strokeStyle = "rgba(242,140,30,0.65)"; g.lineWidth = 8;
    for (let x = 270; x < 480; x += 44) { g.beginPath(); g.moveTo(x, 742); g.lineTo(x, 932); g.stroke(); }
    for (let y = 762; y < 932; y += 44) { g.beginPath(); g.moveTo(252, y); g.lineTo(468, y); g.stroke(); }
    g.restore();
  }
  if (isU) {
    // kerah kaos hitam polos
    g.strokeStyle = "#3A3F4A"; g.lineWidth = 10;
    g.beginPath(); g.arc(360, topY + 6, 52, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
    g.save();
    g.beginPath(); torsoPath(); g.clip();
    if (view === "back") {
      kdmBack(g, topY, botY);
    } else if (view === "side") {
      // dada terlihat sebagian dari samping, kaligrafi bergeser ke depan
      siliwangiChest(g, 376, topY + 138, 156);
    } else {
      siliwangiChest(g, 360, topY + 138, 222);
    }
    g.restore();
    // dekor lengan kiri layar, dipotong di luar torso supaya tidak
    // melayang di atas dada pada pose lengan di belakang badan.
    // Depan: lengan kanan pemakai (bendera + I Love Kdm) di kiri layar.
    // Belakang: lengan kiri pemakai (Bapak Aing) di kiri layar.
    g.save();
    g.beginPath();
    armClipPath(g, s.shL, s.elL, s.wrL);
    g.clip();
    g.beginPath();
    g.rect(0, 0, 720, 1080);
    torsoPath();
    g.clip("evenodd");
    sleeveDecor(g, s.shL, s.elL, s.wrL,
      view === "back" ? "bapak" : view === "side" ? "flag" : "love");
    g.restore();
  }
  if (o.lanyard) {
    g.strokeStyle = PAL.orange; g.lineWidth = 9;
    g.beginPath(); g.moveTo(322, topY + 14); g.lineTo(360, 640); g.lineTo(398, topY + 14); g.stroke();
    g.fillStyle = "#FFF"; g.strokeStyle = INK; g.lineWidth = 5;
    rr(g, 322, 640, 76, 98, 10); g.fill(); g.stroke();
    g.fillStyle = "#B9C4D6"; rr(g, 336, 654, 48, 40, 6); g.fill();
    g.fillStyle = INK;
    g.fillRect(336, 706, 48, 7); g.fillRect(336, 720, 34, 7);
  }
  if (id === "teman1" || id === "teman2") {
    g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 8;
    g.beginPath(); g.arc(360, topY + 4, 48, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
    g.fillStyle = "rgba(255,255,255,0.85)";
    g.beginPath(); g.arc(360, 610, 34, 0, Math.PI * 2); g.fill();
    g.fillStyle = id === "teman1" ? PAL.leaf : PAL.wood;
    g.font = `900 44px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(id === "teman1" ? "K" : "R", 360, 614);
  }

  // leher + kepala
  g.fillStyle = o.skin; g.strokeStyle = INK; g.lineWidth = 6;
  rr(g, 332, s.headC[1] + s.headR * 0.78, 56, 84, 18); g.fill(); g.stroke();
  if (view === "back") {
    headBack(g, s.headC[0], s.headC[1], s.headR, o.skin, o.hairColor);
  } else {
    head(g, s.headC[0], s.headC[1], s.headR, o.skin, expr, o.hair, o.hairColor,
      view === "side" ? 36 : 0);
  }

  // lengan kanan di depan
  drawArm(s.shR, s.elR, s.wrR, false);
  if (isU) {
    // Depan/samping: lengan kiri pemakai (Bapak Aing) di kanan layar.
    // Belakang: lengan kanan pemakai (bendera + I Love Kdm) di kanan layar.
    g.save();
    g.beginPath();
    armClipPath(g, s.shR, s.elR, s.wrR);
    g.clip();
    sleeveDecor(g, s.shR, s.elR, s.wrR, view === "back" ? "love" : "bapak");
    g.restore();
  }

  // properti tangan + tangan
  const phonePoses: Pose[] = ["phoneStare", "panicPhone", "sitPhone", "call", "selfie", "walkPhone", "postCoffee"];
  if (pose === "holdFolder") {
    g.save(); g.translate(360, 716); g.rotate(-0.05);
    g.fillStyle = "#D9C9A3"; g.strokeStyle = INK; g.lineWidth = 6;
    rr(g, -104, -76, 208, 156, 12); g.fill(); g.stroke();
    g.fillStyle = "#FFF"; rr(g, -88, -60, 176, 124, 8); g.fill(); g.stroke();
    g.fillStyle = PAL.red; g.font = `800 34px ${FONT}`;
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("TAGIHAN", 0, -28);
    g.fillStyle = INK;
    g.fillRect(-64, 2, 128, 9); g.fillRect(-64, 24, 96, 9); g.fillRect(-64, 46, 112, 9);
    g.restore();
  }
  if (pose === "dig") {
    // sekop
    g.save(); g.translate(452, 800); g.rotate(0.5);
    g.strokeStyle = PAL.wood; g.lineWidth = 20; g.lineCap = "round";
    g.beginPath(); g.moveTo(0, -190); g.lineTo(0, 90); g.stroke();
    g.fillStyle = "#8A93A6"; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath();
    g.moveTo(-42, 84); g.lineTo(42, 84); g.quadraticCurveTo(40, 176, 0, 206);
    g.quadraticCurveTo(-40, 176, -42, 84); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#6E4630";
    g.beginPath(); g.ellipse(0, 96, 44, 20, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  if (phonePoses.includes(pose)) {
    const px = pose === "phoneStare" || pose === "panicPhone" || pose === "sitPhone" ? 360 : s.wrR[0] + 8;
    const py = pose === "phoneStare" || pose === "panicPhone" ? 668 : pose === "sitPhone" ? 736 : s.wrR[1] - 30;
    const ang = pose === "call" ? 0.22 : pose === "selfie" || pose === "postCoffee" ? -0.18 : 0.05;
    phoneInHand(g, px, py, ang, !!opts.orangeCase,
      view === "back" ? "#23262E" : pose === "panicPhone" ? "#F6C9C0" : "#BFE3F2");
  }
  if (pose === "postCoffee") {
    // cup kopi di tangan kiri
    g.save(); g.translate(s.wrL[0], s.wrL[1] - 40);
    g.fillStyle = "#FFF"; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath();
    g.moveTo(-40, -58); g.lineTo(40, -58); g.lineTo(30, 66); g.lineTo(-30, 66);
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = PAL.wood; g.fillRect(-44, -76, 88, 22); g.strokeRect(-44, -76, 88, 22);
    g.fillStyle = PAL.orange; g.fillRect(-37, -16, 74, 40);
    g.fillStyle = "#FFF"; g.font = `800 22px ${FONT}`;
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("KOPI", 0, 5);
    g.strokeStyle = PAL.red; g.lineWidth = 9; g.lineCap = "round";
    g.beginPath(); g.moveTo(14, -74); g.lineTo(38, -128); g.stroke();
    g.restore();
  }
  const handFlip = view === "back" ? Math.PI : 0;
  hand(g, s.wrL[0], s.wrL[1], (pose === "beg" ? 2.9 : 0.25) + handFlip, o.skin,
    pose === "dig" || pose === "holdFolder");
  hand(g, s.wrR[0], s.wrR[1], (pose === "pointUp" ? 0.1 : pose === "beg" ? -2.9 : -0.25) + handFlip, o.skin,
    phonePoses.includes(pose) || pose === "dig" || pose === "holdFolder");
  g.restore();
}

const cache = new Map<string, THREE.CanvasTexture>();
export function characterTexture(id: CharacterId, opts: CharOpts = {}): THREE.CanvasTexture {
  const key = `${id}|${opts.pose}|${opts.expr}|${opts.view ?? "front"}|${opts.phase ?? ""}|${opts.brandedShoes}|${opts.orangeCase}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = 720; c.height = 1080;
  const g = c.getContext("2d")!;
  drawCharacter(g, id, opts);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  cache.set(key, t);
  return t;
}

/** Billboard karakter siap pasang di set 3D, tinggi dalam meter. */
export function characterBillboard(id: CharacterId, heightM: number, opts: CharOpts = {}): THREE.Mesh {
  const tex = characterTexture(id, opts);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(heightM * (720 / 1080), heightM), mat);
  mesh.castShadow = true;
  return mesh;
}
