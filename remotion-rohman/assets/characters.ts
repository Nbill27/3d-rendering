// Karakter artikulasi BARU "Rohman motivator" (2026-12-12).
// Perbaikan langsung keluhan wowo pada Bowo: karakter BUKAN billboard
// satu tekstur yang cuma bob/sway. Tiap karakter dirakit dari bagian
// tubuh terpisah yang digambar di canvas: kepala (varian mata kedip),
// torso, lengan atas, lengan bawah plus tangan, paha, betis plus
// sepatu. Semua plane 2D berlapis dalam grup 3D dengan pivot bahu,
// siku, pinggul, lutut, leher. Pose digerakkan per frame dari fungsi
// gestur deterministik: target pose per beat, easing, napas 3 sampai
// 4 detik fase beda per karakter, kedip seeded 2,5 sampai 5 detik,
// reaction delay, follow-through lengan dan kepala (pose tertunda).
// Tanpa gambar AI, tanpa GLB. 2D tetap 2D.
import * as THREE from "three";
import { PAL } from "./palette";

type Ctx = CanvasRenderingContext2D;
export type CharacterId = "rohman" | "teman1" | "teman2";
export type Expression =
  | "pede" | "senyum" | "netral" | "capek" | "kaget" | "ngantuk" | "nguap" | "ragu";
export type Gesture =
  | "ceramah" | "nunjuk" | "ketikHp" | "alarmPress" | "angguk" | "minum"
  | "kibas" | "angkatBahu" | "bentang" | "geleng" | "nguap" | "jalan"
  | "raguLangkah" | "duduk" | "dudukCeramah" | "dudukReaksi" | "tidur"
  | "diam" | "tepukMeja" | "tunjukKamera" | "dadaBusung" | "ketikLaptop"
  | "komentari" | "angkatAlis" | "dudukKetik" | "cerminAngguk" | "menoleh";

interface CharDef {
  skin: string; skinShade: string; hair: string; hairStyle: "slick" | "cap" | "curly";
  shirt: string; shirtShade: string; collar: boolean; pants: string; shoe: string;
  width: number; // lebar torso relatif
}
const DEFS: Record<CharacterId, CharDef> = {
  // Rohman: kurus sedang, percaya diri, kemeja mustard motivator
  rohman: {
    skin: "#E8B078", skinShade: "#C98A52", hair: "#241A2E", hairStyle: "slick",
    shirt: "#F2B33D", shirtShade: "#D99A26", collar: true,
    pants: "#2E3A52", shoe: "#FFF3DC", width: 0.92,
  },
  // Teman 1: kaos teal, topi
  teman1: {
    skin: "#C98A52", skinShade: "#A66B38", hair: "#1C1426", hairStyle: "cap",
    shirt: "#1F7A6D", shirtShade: "#14544B", collar: false,
    pants: "#4A3A2E", shoe: "#E2483D", width: 1.0,
  },
  // Teman 2: kaos chili, rambut keriting
  teman2: {
    skin: "#EFC08A", skinShade: "#D9A066", hair: "#3A2418", hairStyle: "curly",
    shirt: "#E2483D", shirtShade: "#B02E26", collar: false,
    pants: "#33302E", shoe: "#1F7A6D", width: 0.97,
  },
};

const INK = PAL.ink;
function outline(g: Ctx, w = 9) {
  g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = "round"; g.lineCap = "round";
}
function rr(g: Ctx, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
}

// ---------- tekstur bagian tubuh (cache) ----------
const cache = new Map<string, THREE.CanvasTexture>();
function partTex(key: string, w: number, h: number, draw: (g: Ctx) => void) {
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d")!;
  draw(g);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  cache.set(key, tex);
  return tex;
}

/** Kepala 360x380: wajah bean, telinga, rambut, mata (kedip = garis),
 *  alis per ekspresi, mulut per ekspresi. Pivot leher di bawah. */
function headTex(id: CharacterId, expr: Expression, blink: boolean) {
  const d = DEFS[id];
  return partTex(`head-${id}-${expr}-${blink ? 1 : 0}`, 360, 380, (g) => {
    // leher
    g.fillStyle = d.skinShade;
    rr(g, 152, 316, 56, 64, 16); g.fill(); outline(g, 8); g.stroke();
    // telinga
    for (const s of [-1, 1]) {
      g.fillStyle = d.skin;
      g.beginPath(); g.ellipse(180 + s * 128, 196, 26, 34, 0, 0, Math.PI * 2); g.fill();
      outline(g, 8); g.stroke();
      g.fillStyle = d.skinShade;
      g.beginPath(); g.ellipse(180 + s * 128, 198, 11, 17, 0, 0, Math.PI * 2); g.fill();
    }
    // wajah bean
    const grad = g.createLinearGradient(60, 40, 300, 340);
    grad.addColorStop(0, d.skin); grad.addColorStop(1, d.skinShade);
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(180, 34);
    g.bezierCurveTo(286, 34, 316, 128, 306, 212);
    g.bezierCurveTo(296, 300, 244, 344, 180, 344);
    g.bezierCurveTo(116, 344, 64, 300, 54, 212);
    g.bezierCurveTo(44, 128, 74, 34, 180, 34);
    g.closePath(); g.fill(); outline(g, 10); g.stroke();
    // pipi
    g.fillStyle = "rgba(226,72,61,0.20)";
    for (const s of [-1, 1]) {
      g.beginPath(); g.ellipse(180 + s * 88, 246, 26, 15, 0, 0, Math.PI * 2); g.fill();
    }
    // rambut
    g.fillStyle = d.hair;
    if (d.hairStyle === "slick") {
      g.beginPath();
      g.moveTo(52, 168);
      g.bezierCurveTo(44, 60, 110, 22, 184, 22);
      g.bezierCurveTo(272, 22, 320, 76, 310, 166);
      g.bezierCurveTo(288, 104, 238, 84, 176, 88);
      g.bezierCurveTo(112, 92, 66, 116, 52, 168);
      g.closePath(); g.fill(); outline(g, 8); g.stroke();
      g.strokeStyle = "rgba(255,243,220,0.35)"; g.lineWidth = 7;
      g.beginPath(); g.moveTo(96, 66); g.bezierCurveTo(150, 40, 230, 40, 272, 78); g.stroke();
    } else if (d.hairStyle === "curly") {
      for (let i = 0; i < 9; i++) {
        const x = 66 + i * 28;
        const y = 92 - Math.sin((i / 8) * Math.PI) * 44;
        g.beginPath(); g.arc(x, y, 34, 0, Math.PI * 2); g.fill();
      }
      outline(g, 7);
      for (let i = 0; i < 9; i++) {
        const x = 66 + i * 28;
        const y = 92 - Math.sin((i / 8) * Math.PI) * 44;
        g.beginPath(); g.arc(x, y, 34, Math.PI * 0.95, Math.PI * 1.95); g.stroke();
      }
    } else {
      // topi teman1: rambut pendek di bawah topi
      g.beginPath();
      g.moveTo(56, 150); g.bezierCurveTo(60, 70, 120, 40, 180, 40);
      g.bezierCurveTo(244, 40, 302, 72, 306, 150);
      g.bezierCurveTo(250, 104, 112, 104, 56, 150);
      g.closePath(); g.fill(); outline(g, 8); g.stroke();
      g.fillStyle = PAL.chili;
      g.beginPath();
      g.moveTo(62, 118); g.bezierCurveTo(76, 34, 284, 34, 298, 118);
      g.closePath(); g.fill(); outline(g, 9); g.stroke();
      g.fillStyle = PAL.chiliDark;
      rr(g, 40, 108, 280, 30, 15); g.fill(); outline(g, 8); g.stroke();
      g.fillStyle = PAL.mustard;
      g.beginPath(); g.arc(180, 66, 17, 0, Math.PI * 2); g.fill(); outline(g, 6); g.stroke();
    }
    // alis
    const browY = expr === "kaget" || expr === "pede" ? 168 : expr === "capek" || expr === "ngantuk" ? 186 : 176;
    const browTilt = expr === "ragu" ? 14 : expr === "capek" ? -8 : 0;
    g.strokeStyle = INK; g.lineWidth = 11; g.lineCap = "round";
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(180 + s * 34, browY + (s < 0 ? browTilt : -browTilt) * 0.4);
      g.lineTo(180 + s * 82, browY - 6 - (s < 0 ? browTilt : -browTilt) * 0.4);
      g.stroke();
    }
    // mata: setengah tertutup khas cast, kedip = garis lengkung
    const closed = blink || expr === "nguap";
    for (const s of [-1, 1]) {
      const ex = 180 + s * 58;
      if (closed) {
        g.strokeStyle = INK; g.lineWidth = 10;
        g.beginPath(); g.moveTo(ex - 24, 208); g.quadraticCurveTo(ex, 220, ex + 24, 208); g.stroke();
      } else {
        g.fillStyle = "#FFFFFF";
        g.beginPath(); g.ellipse(ex, 206, 25, expr === "kaget" ? 27 : 20, 0, 0, Math.PI * 2); g.fill();
        outline(g, 7); g.stroke();
        g.fillStyle = INK;
        const look = expr === "ragu" ? 7 : 0;
        g.beginPath(); g.arc(ex + look, 210, 10, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#FFFFFF";
        g.beginPath(); g.arc(ex + look + 3, 206, 3.4, 0, Math.PI * 2); g.fill();
        // kelopak atas setengah
        g.fillStyle = d.skinShade;
        g.beginPath(); g.ellipse(ex, 192, 26, 12, 0, Math.PI, Math.PI * 2); g.fill();
      }
    }
    // hidung kecil
    g.strokeStyle = d.skinShade; g.lineWidth = 7;
    g.beginPath(); g.moveTo(184, 226); g.quadraticCurveTo(194, 244, 182, 252); g.stroke();
    // mulut per ekspresi
    g.strokeStyle = INK; g.lineWidth = 9; g.lineCap = "round";
    if (expr === "pede" || expr === "senyum") {
      g.fillStyle = "#7A3524";
      g.beginPath();
      g.moveTo(138, 282); g.quadraticCurveTo(180, 322, 224, 280);
      g.quadraticCurveTo(180, 300, 138, 282); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = "#FFFFFF";
      rr(g, 152, 284, 58, 13, 6); g.fill();
    } else if (expr === "nguap") {
      g.fillStyle = "#7A3524";
      g.beginPath(); g.ellipse(180, 292, 30, 38, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = "#E88A7A";
      g.beginPath(); g.ellipse(180, 312, 18, 12, 0, 0, Math.PI * 2); g.fill();
    } else if (expr === "kaget") {
      g.fillStyle = "#7A3524";
      g.beginPath(); g.ellipse(180, 294, 20, 26, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    } else if (expr === "capek" || expr === "ngantuk") {
      g.beginPath(); g.moveTo(150, 298); g.quadraticCurveTo(180, 286, 212, 298); g.stroke();
    } else if (expr === "ragu") {
      g.beginPath(); g.moveTo(152, 294); g.lineTo(208, 288); g.stroke();
    } else {
      g.beginPath(); g.moveTo(152, 290); g.quadraticCurveTo(180, 304, 208, 290); g.stroke();
    }
  });
}

/** Torso 320x360 pivot pinggul di bawah. Kemeja berkerah untuk Rohman. */
function torsoTex(id: CharacterId) {
  const d = DEFS[id];
  return partTex(`torso-${id}`, 320, 360, (g) => {
    const grad = g.createLinearGradient(40, 0, 280, 360);
    grad.addColorStop(0, d.shirt); grad.addColorStop(1, d.shirtShade);
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(58, 26);
    g.bezierCurveTo(110, 2, 210, 2, 262, 26);
    g.bezierCurveTo(282, 120, 274, 260, 262, 344);
    g.lineTo(58, 344);
    g.bezierCurveTo(46, 260, 38, 120, 58, 26);
    g.closePath(); g.fill(); outline(g, 10); g.stroke();
    // bayangan sisi
    g.fillStyle = "rgba(43,33,53,0.14)";
    g.beginPath();
    g.moveTo(232, 18); g.bezierCurveTo(276, 110, 272, 260, 262, 344);
    g.lineTo(216, 344); g.bezierCurveTo(226, 230, 228, 110, 232, 18);
    g.closePath(); g.fill();
    if (d.collar) {
      // kerah kemeja + kancing + saku: identitas motivator rapi
      g.fillStyle = "#FFF3DC";
      g.beginPath(); g.moveTo(126, 8); g.lineTo(160, 74); g.lineTo(194, 8);
      g.lineTo(214, 8); g.lineTo(160, 104); g.lineTo(106, 8); g.closePath();
      g.fill(); outline(g, 8); g.stroke();
      g.fillStyle = d.shirtShade;
      g.beginPath(); g.moveTo(106, 8); g.lineTo(160, 104); g.lineTo(132, 118); g.lineTo(84, 22); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(214, 8); g.lineTo(160, 104); g.lineTo(188, 118); g.lineTo(236, 22); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = "rgba(43,33,53,0.45)"; g.lineWidth = 5;
      g.beginPath(); g.moveTo(160, 110); g.lineTo(160, 340); g.stroke();
      g.fillStyle = INK;
      for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(160, 140 + i * 52, 7, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = "rgba(255,243,220,0.5)";
      rr(g, 196, 168, 52, 58, 8); g.fill(); outline(g, 6); g.stroke();
    } else {
      // kerah kaos + garis dada
      g.strokeStyle = d.shirtShade; g.lineWidth = 16;
      g.beginPath(); g.moveTo(112, 12); g.quadraticCurveTo(160, 58, 208, 12); g.stroke();
      g.fillStyle = "rgba(255,243,220,0.85)";
      rr(g, 58, 150, 204, 26, 10); g.fill();
      g.fillStyle = "rgba(43,33,53,0.18)";
      rr(g, 58, 196, 204, 14, 7); g.fill();
    }
    // lipatan kain bawah
    g.strokeStyle = "rgba(43,33,53,0.25)"; g.lineWidth = 6;
    g.beginPath(); g.moveTo(76, 316); g.quadraticCurveTo(160, 300, 244, 316); g.stroke();
  });
}

/** Lengan atas 130x240 pivot bahu di atas, lengan baju di separuh atas. */
function upperArmTex(id: CharacterId) {
  const d = DEFS[id];
  return partTex(`upper-${id}`, 130, 240, (g) => {
    g.fillStyle = d.skin;
    rr(g, 34, 60, 62, 172, 30); g.fill(); outline(g, 9); g.stroke();
    g.fillStyle = d.shirt;
    g.beginPath();
    g.moveTo(18, 26); g.bezierCurveTo(40, 2, 92, 2, 112, 26);
    g.lineTo(104, 128); g.quadraticCurveTo(65, 146, 26, 128);
    g.closePath(); g.fill(); outline(g, 9); g.stroke();
    g.fillStyle = d.shirtShade;
    rr(g, 24, 112, 82, 22, 9); g.fill();
  });
}

/** Lengan bawah + tangan 140x260 pivot siku di atas.
 *  hand: open (telapak), point (telunjuk), fist (kepal/ibu jari). */
function forearmTex(id: CharacterId, hand: "open" | "point" | "fist") {
  const d = DEFS[id];
  return partTex(`fore-${id}-${hand}`, 140, 260, (g) => {
    g.fillStyle = d.skin;
    rr(g, 38, 8, 64, 150, 30); g.fill(); outline(g, 9); g.stroke();
    g.fillStyle = "rgba(43,33,53,0.12)";
    rr(g, 78, 14, 20, 140, 10); g.fill();
    // tangan di ujung bawah
    g.fillStyle = d.skin;
    if (hand === "point") {
      rr(g, 36, 146, 68, 62, 26); g.fill(); outline(g, 9); g.stroke();
      rr(g, 56, 196, 26, 58, 13); g.fill(); outline(g, 8); g.stroke();
      g.beginPath(); g.ellipse(104, 182, 17, 24, 0.5, 0, Math.PI * 2); g.fill(); outline(g, 7); g.stroke();
    } else if (hand === "fist") {
      rr(g, 30, 144, 80, 76, 30); g.fill(); outline(g, 9); g.stroke();
      g.strokeStyle = d.skinShade; g.lineWidth = 6;
      for (let i = 0; i < 3; i++) {
        g.beginPath(); g.moveTo(48 + i * 22, 162); g.lineTo(48 + i * 22, 196); g.stroke();
      }
      g.fillStyle = d.skin;
      g.beginPath(); g.ellipse(108, 196, 16, 26, -0.4, 0, Math.PI * 2); g.fill(); outline(g, 7); g.stroke();
    } else {
      rr(g, 32, 144, 76, 66, 28); g.fill(); outline(g, 9); g.stroke();
      for (let i = 0; i < 4; i++) {
        rr(g, 36 + i * 19, 196, 16, 46 - (i === 0 || i === 3 ? 10 : 0), 8);
        g.fill(); outline(g, 6); g.stroke();
      }
      g.beginPath(); g.ellipse(112, 182, 15, 27, -0.55, 0, Math.PI * 2); g.fill(); outline(g, 7); g.stroke();
    }
  });
}

/** Paha celana 140x240 pivot pinggul di atas. */
function thighTex(id: CharacterId) {
  const d = DEFS[id];
  return partTex(`thigh-${id}`, 140, 240, (g) => {
    g.fillStyle = d.pants;
    g.beginPath();
    g.moveTo(24, 10); g.lineTo(116, 10); g.lineTo(104, 222);
    g.quadraticCurveTo(70, 238, 36, 222); g.closePath();
    g.fill(); outline(g, 9); g.stroke();
    g.fillStyle = "rgba(255,243,220,0.14)";
    rr(g, 36, 22, 18, 190, 9); g.fill();
    g.strokeStyle = "rgba(255,243,220,0.35)"; g.lineWidth = 5;
    g.beginPath(); g.moveTo(30, 52); g.quadraticCurveTo(58, 76, 88, 60); g.stroke();
  });
}

/** Betis + sepatu 150x260 pivot lutut di atas, sepatu menghadap depan. */
function shinTex(id: CharacterId) {
  const d = DEFS[id];
  return partTex(`shin-${id}`, 150, 260, (g) => {
    g.fillStyle = d.pants;
    g.beginPath();
    g.moveTo(38, 8); g.lineTo(104, 8); g.lineTo(98, 168);
    g.quadraticCurveTo(70, 182, 44, 168); g.closePath();
    g.fill(); outline(g, 9); g.stroke();
    g.fillStyle = "rgba(255,243,220,0.14)";
    rr(g, 48, 20, 14, 140, 7); g.fill();
    // kaus kaki + sepatu
    g.fillStyle = "#FFF3DC";
    rr(g, 46, 164, 52, 26, 8); g.fill(); outline(g, 7); g.stroke();
    g.fillStyle = d.shoe;
    g.beginPath();
    g.moveTo(36, 238); g.lineTo(36, 202); g.quadraticCurveTo(36, 186, 58, 186);
    g.lineTo(86, 186); g.bezierCurveTo(116, 200, 132, 214, 132, 232);
    g.lineTo(132, 244); g.closePath(); g.fill(); outline(g, 9); g.stroke();
    g.fillStyle = "#FFFFFF";
    rr(g, 30, 238, 108, 16, 8); g.fill(); outline(g, 7); g.stroke();
    g.strokeStyle = "rgba(43,33,53,0.5)"; g.lineWidth = 5;
    g.beginPath(); g.moveTo(56, 200); g.lineTo(88, 200); g.stroke();
    g.beginPath(); g.moveTo(58, 214); g.lineTo(94, 214); g.stroke();
  });
}

// ---------- rig ----------
export interface Pose {
  lean: number; headTilt: number; headTurn: number; headNod: number;
  shL: number; elL: number; shR: number; elR: number;
  hipL: number; kneeL: number; hipR: number; kneeR: number;
  hipY: number; hipX: number; chest: number; shoulderLift: number;
}
const BASE: Pose = {
  lean: 0, headTilt: 0, headTurn: 0, headNod: 0,
  shL: 0.16, elL: -0.18, shR: -0.16, elR: 0.18,
  hipL: 0.07, kneeL: -0.04, hipR: -0.07, kneeR: 0.04,
  hipY: 0, hipX: 0, chest: 1, shoulderLift: 0,
};
const P = (o: Partial<Pose>): Pose => ({ ...BASE, ...o });
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
function mixPose(a: Pose, b: Pose, u: number): Pose {
  const out = { ...a };
  (Object.keys(a) as (keyof Pose)[]).forEach((k) => { out[k] = lerp(a[k], b[k], u); });
  return out;
}
/** Osilasi halus antara dua pose dengan periode detik. */
const swing = (a: Pose, b: Pose, t: number, period: number, phase = 0) =>
  mixPose(a, b, 0.5 + 0.5 * Math.sin(((t + phase) / period) * Math.PI * 2 - Math.PI / 2));

// Duduk menghadap kamera: pinggul turun, paha membuka keluar,
 // lutut menekuk betis tegak ke lantai.
const SIT = P({
  hipY: -0.27, hipL: -0.58, kneeL: 0.52, hipR: 0.58, kneeR: -0.52,
  shL: 0.34, elL: -0.7, shR: -0.34, elR: 0.7,
});

/** Fungsi gestur deterministik: pose pada waktu t (detik sejak shot
 *  mulai) dan progres u 0..1. Semua gerak artikulasi nyata. */
export function gesturePose(gesture: Gesture, t: number, u: number): Pose {
  switch (gesture) {
    case "ceramah": {
      // nunjuk bergantian kanan kiri tiap beat, badan ikut condong
      const right = P({ lean: -0.07, headTilt: 0.08, shR: -2.25, elR: -0.25, shL: 0.55, elL: -1.15, hipX: 0.012 });
      const left = P({ lean: 0.07, headTilt: -0.08, shL: 2.25, elL: 0.25, shR: -0.55, elR: 1.15, hipX: -0.012 });
      const beat = Math.floor(t / 0.85);
      const local = ease((t - beat * 0.85) / 0.34);
      return beat % 2 === 0 ? mixPose(left, right, local) : mixPose(right, left, local);
    }
    case "dudukCeramah": {
      const right = { ...SIT, lean: -0.08, shR: -2.1, elR: -0.3, shL: 0.5, elL: -1.0, headTilt: 0.07 };
      const left = { ...SIT, lean: 0.08, shL: 2.1, elL: 0.3, shR: -0.5, elR: 1.0, headTilt: -0.07 };
      const beat = Math.floor(t / 0.9);
      const local = ease((t - beat * 0.9) / 0.36);
      return beat % 2 === 0 ? mixPose(left, right, local) : mixPose(right, left, local);
    }
    case "nunjuk":
      return swing(
        P({ lean: -0.05, shR: -1.85, elR: -0.15, shL: 0.3, elL: -0.5 }),
        P({ lean: -0.1, shR: -2.3, elR: 0.05, shL: 0.42, elL: -0.9, headTilt: 0.06 }),
        t, 1.15);
    case "tunjukKamera":
      return swing(
        P({ lean: -0.04, shR: -1.5, elR: -0.5, shL: 0.45, elL: -1.2, chest: 1.05 }),
        P({ lean: -0.09, shR: -1.72, elR: -0.18, shL: 0.55, elL: -1.35, headTilt: 0.05, chest: 1.08 }),
        t, 1.3);
    case "ketikHp": {
      // dua tangan pegang HP di depan dada, ibu jari mengetik:
      // siku bergetar kecil bergantian cepat, kepala menunduk ke HP
      const tapR = Math.max(0, Math.sin(t * Math.PI * 2 * 3.1)) * 0.16;
      const tapL = Math.max(0, Math.sin(t * Math.PI * 2 * 3.1 + Math.PI)) * 0.16;
      return P({
        lean: 0.1, headNod: 0.34, headTilt: Math.sin(t * 1.4) * 0.04,
        shL: 0.38, elL: -2.15 - tapL, shR: -0.38, elR: 2.15 + tapR,
      });
    }
    case "ketikLaptop":
    case "dudukKetik": {
      const base = gesture === "dudukKetik" ? SIT : BASE;
      const tapR = Math.max(0, Math.sin(t * Math.PI * 2 * 4.2)) * 0.22;
      const tapL = Math.max(0, Math.sin(t * Math.PI * 2 * 4.2 + 2.1)) * 0.22;
      return {
        ...base, lean: 0.13, headNod: 0.3,
        shL: 0.42, elL: -1.25 - tapL, shR: -0.42, elR: 1.25 + tapR,
      };
    }
    case "alarmPress": {
      // tangan kanan menekan alarm berulang: angkat lalu tekan turun
      const cyc = (t % 0.9) / 0.9;
      const press = cyc < 0.35 ? ease(cyc / 0.35) : 1 - ease((cyc - 0.35) / 0.3);
      return P({
        lean: 0.16, headNod: 0.22, headTilt: -0.12,
        shR: lerp(-0.9, -1.75, press), elR: lerp(0.9, 0.12, press),
        shL: 0.28, elL: -0.35, hipY: -0.02 * press,
      });
    }
    case "angguk":
    case "cerminAngguk":
      return swing(
        P({ headNod: -0.06, lean: -0.02, shL: 0.24, elL: -0.55, shR: -0.24, elR: 0.55 }),
        P({ headNod: 0.3, lean: 0.07, shL: 0.3, elL: -0.8, shR: -0.3, elR: 0.8 }),
        t, 1.25);
    case "minum": {
      const cyc = (t % 2.6) / 2.6;
      const lift = cyc < 0.3 ? ease(cyc / 0.3) : cyc < 0.62 ? 1 : 1 - ease((cyc - 0.62) / 0.3);
      return P({
        headNod: lerp(0.02, -0.22, lift), lean: lerp(0, -0.05, lift),
        shR: lerp(-0.3, -0.72, lift), elR: lerp(0.55, 2.35, lift),
        shL: 0.26, elL: -0.6,
      });
    }
    case "kibas": {
      // kibas tangan menolak: lengan kanan menyapu keluar berulang
      const sweep = Math.sin(t * Math.PI * 2 * 1.15);
      return P({
        lean: 0.05, headTurn: -0.28, headTilt: 0.1,
        shR: -1.9 + sweep * 0.55, elR: 0.35 + sweep * 0.4,
        shL: 0.5, elL: -1.1,
      });
    }
    case "angkatBahu":
      return swing(
        P({ shoulderLift: 0, shL: 0.5, elL: -0.7, shR: -0.5, elR: 0.7, headTilt: 0.05 }),
        P({ shoulderLift: 1, shL: 1.05, elL: -1.5, shR: -1.05, elR: 1.5, headTilt: -0.09, headNod: 0.08 }),
        t, 1.7);
    case "bentang":
      return swing(
        P({ shL: 1.15, elL: -0.35, shR: -1.15, elR: 0.35, chest: 1.06, headNod: -0.08 }),
        P({ shL: 2.45, elL: 0.22, shR: -2.45, elR: -0.22, chest: 1.12, headNod: -0.16, lean: -0.05 }),
        t, 2.4);
    case "geleng":
      return P({
        headTurn: Math.sin(t * Math.PI * 2 * 0.85) * 0.55,
        headTilt: Math.sin(t * Math.PI * 2 * 0.85 + 0.6) * 0.09,
        shL: 0.42, elL: -1.05, shR: -0.42, elR: 1.05, lean: 0.03,
      });
    case "nguap": {
      const cyc = (t % 3.0) / 3.0;
      const lift = cyc < 0.32 ? ease(cyc / 0.32) : cyc < 0.68 ? 1 : 1 - ease((cyc - 0.68) / 0.3);
      return P({
        headNod: lerp(0.05, -0.2, lift), lean: lerp(0.03, -0.06, lift),
        shR: lerp(-0.25, -0.55, lift), elR: lerp(0.4, 2.5, lift),
        shL: 0.22, elL: -0.4, hipY: -0.015 * lift,
      });
    }
    case "jalan": {
      // langkah kanan kiri bergantian, tanpa sway badan
      const ph = t * Math.PI * 2 * 0.95;
      const s = Math.sin(ph);
      return P({
        lean: 0.05, headNod: 0.03, hipY: Math.abs(Math.cos(ph)) * 0.022,
        hipL: s * 0.62, kneeL: -Math.max(0, -Math.cos(ph)) * 0.85 - 0.05,
        hipR: -s * 0.62, kneeR: -Math.max(0, Math.cos(ph)) * 0.85 - 0.05,
        shL: -s * 0.5, elL: -0.45 - Math.max(0, s) * 0.3,
        shR: s * 0.5, elR: 0.45 + Math.max(0, -s) * 0.3,
      });
    }
    case "raguLangkah": {
      // kaki kanan maju ragu lalu mundur lagi, badan ikut condong
      const cyc = (t % 2.2) / 2.2;
      const step = cyc < 0.4 ? ease(cyc / 0.4) : cyc < 0.58 ? 1 : 1 - ease((cyc - 0.58) / 0.34);
      return P({
        lean: lerp(-0.03, 0.1, step), headNod: 0.18, headTilt: 0.06,
        hipR: lerp(-0.06, 0.78, step), kneeR: lerp(0.04, -0.5, step),
        hipL: 0.05, kneeL: -0.06, hipY: -0.02 * step, hipX: 0.02 * step,
        shL: lerp(0.2, 0.62, step), elL: -0.9,
        shR: lerp(-0.2, -0.62, step), elR: 0.9,
      });
    }
    case "duduk":
      return { ...SIT, headTilt: Math.sin(t * 0.9) * 0.05 };
    case "dudukReaksi": {
      // teman bereaksi: angguk kecil + tepuk paha, tidak sinkron
      const nod = Math.max(0, Math.sin(t * Math.PI * 2 * 0.7)) * 0.2;
      const tap = Math.max(0, Math.sin(t * Math.PI * 2 * 1.4 + 1.2)) * 0.35;
      return {
        ...SIT, headNod: nod, lean: 0.05 + nod * 0.15,
        shR: -0.4 - tap * 0.3, elR: 0.75 + tap,
      };
    }
    case "tepukMeja": {
      const tap = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 * 1.6)), 1.5);
      return {
        ...SIT, lean: 0.14, headNod: 0.12 + tap * 0.1,
        shR: -0.85, elR: 0.35 + tap * 0.75, shL: 0.45, elL: -0.85,
      };
    }
    case "tidur": {
      // rebahan: rig diputar di level aktor, di sini napas lambat +
      // tangan sesekali menekan alarm di samping
      const cyc = (t % 1.8) / 1.8;
      const press = cyc < 0.22 ? ease(cyc / 0.22) : cyc < 0.4 ? 1 : 1 - ease((cyc - 0.4) / 0.35);
      return P({
        lean: 0.02, headTilt: 0.14, hipY: 0,
        hipL: 0.1, kneeL: -0.22, hipR: -0.04, kneeR: -0.1,
        shR: lerp(-0.25, -1.55, press), elR: lerp(0.35, 0.1, press),
        shL: 0.3, elL: -0.5,
      });
    }
    case "dadaBusung":
      return swing(
        P({ chest: 1.04, lean: -0.05, shL: 0.62, elL: -1.5, shR: -0.62, elR: 1.5, headNod: -0.1 }),
        P({ chest: 1.16, lean: -0.11, shL: 0.78, elL: -1.75, shR: -0.78, elR: 1.75, headNod: -0.2, hipY: 0.012 }),
        t, 2.0);
    case "komentari": {
      const beat = Math.floor(t / 0.7);
      const local = ease((t - beat * 0.7) / 0.3);
      const a = P({ lean: 0.06, shR: -1.35, elR: 0.5, shL: 0.4, elL: -1.2, headTilt: 0.06 });
      const b = P({ lean: -0.02, shR: -0.7, elR: 1.35, shL: 0.95, elL: -0.5, headTilt: -0.06 });
      return beat % 2 === 0 ? mixPose(b, a, local) : mixPose(a, b, local);
    }
    case "angkatAlis":
      return swing(
        { ...SIT, headNod: 0.02 },
        { ...SIT, headNod: -0.14, lean: -0.04, shL: 0.55, elL: -1.15, shR: -0.55, elR: 1.15 },
        t, 1.9);
    case "menoleh":
      return P({
        headTurn: Math.sin(clamp01(u) * Math.PI) * 0.7,
        headTilt: Math.sin(clamp01(u) * Math.PI) * 0.08,
        shL: 0.26, elL: -0.6, shR: -0.26, elR: 0.6,
      });
    case "diam":
    default:
      return P({ headTilt: Math.sin(t * 0.7) * 0.035, shL: 0.2, elL: -0.42, shR: -0.2, elR: 0.42 });
  }
}

export interface Rig {
  group: THREE.Group;
  id: CharacterId;
  expr: Expression;
  seed: number;
  breathPeriod: number;
  breathPhase: number;
  blinkTimes: number[];
  parts: {
    hips: THREE.Group; torso: THREE.Group; head: THREE.Group;
    headMesh: THREE.Mesh; headOpen: THREE.Texture; headBlink: THREE.Texture;
    shL: THREE.Group; elL: THREE.Group; shR: THREE.Group; elR: THREE.Group;
    hipL: THREE.Group; kneeL: THREE.Group; hipR: THREE.Group; kneeR: THREE.Group;
    torsoMesh: THREE.Mesh;
  };
}

function plane(tex: THREE.Texture, w: number, h: number, pivotTop: boolean) {
  const geo = new THREE.PlaneGeometry(w, h);
  if (pivotTop) geo.translate(0, -h / 2, 0);
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    map: tex, transparent: true, alphaTest: 0.08, roughness: 0.9,
    side: THREE.DoubleSide,
    // angkat warna 2D supaya tidak tenggelam di cahaya malam,
    // tetap menerima bayangan dan rim dari lampu ruangan
    emissive: "#FFFFFF", emissiveMap: tex, emissiveIntensity: 0.38,
  }));
  mesh.castShadow = true;
  return mesh;
}

// seeded pseudo random deterministik untuk kedip dan fase napas
function seeded(seed: number, i: number) {
  const x = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Bangun rig artikulasi setinggi heightM meter, kaki di y=0. */
export function buildRig(
  id: CharacterId, heightM: number,
  opts: { expr?: Expression; seed?: number; hand?: "open" | "point" | "fist" } = {},
): Rig {
  const d = DEFS[id];
  const expr = opts.expr ?? "pede";
  const seed = opts.seed ?? 1;
  const hand = opts.hand ?? "open";
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const S = heightM; // semua ukuran relatif terhadap tinggi total

  const hips = new THREE.Group();
  hips.position.y = 0.44 * S;
  body.add(hips);

  // kaki: pivot pinggul, paha, pivot lutut, betis plus sepatu
  const makeLeg = (side: 1 | -1, z: number) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.085 * S * d.width, 0, z);
    const thigh = plane(thighTex(id), 0.145 * S, 0.24 * S, true);
    hip.add(thigh);
    const knee = new THREE.Group();
    knee.position.set(0, -0.215 * S, 0.004);
    knee.add(plane(shinTex(id), 0.15 * S, 0.26 * S, true));
    hip.add(knee);
    hips.add(hip);
    return { hip, knee };
  };
  const legL = makeLeg(-1, -0.012);
  const legR = makeLeg(1, 0.012);

  // torso pivot pinggul
  const torso = new THREE.Group();
  torso.position.set(0, -0.02 * S, 0);
  const torsoMesh = plane(torsoTex(id), 0.335 * S * d.width, 0.39 * S, false);
  torsoMesh.position.y = 0.17 * S;
  torso.add(torsoMesh);
  hips.add(torso);

  // kepala pivot leher di puncak torso
  const head = new THREE.Group();
  head.position.set(0, 0.335 * S, 0.02);
  const headOpen = headTex(id, expr, false);
  const headBlink = headTex(id, expr, true);
  const headMesh = plane(headOpen, 0.34 * S, 0.36 * S, false);
  headMesh.position.y = 0.135 * S;
  head.add(headMesh);
  torso.add(head);

  // lengan: pivot bahu, lengan atas, pivot siku, lengan bawah
  const makeArm = (side: 1 | -1, z: number) => {
    const sh = new THREE.Group();
    sh.position.set(side * 0.165 * S * d.width, 0.295 * S, z);
    sh.add(plane(upperArmTex(id), 0.135 * S, 0.24 * S, true));
    const el = new THREE.Group();
    el.position.set(0, -0.205 * S, 0.006);
    el.add(plane(forearmTex(id, hand), 0.14 * S, 0.26 * S, true));
    sh.add(el);
    torso.add(sh);
    return { sh, el };
  };
  const armL = makeArm(-1, 0.025);
  const armR = makeArm(1, 0.03);

  // bayangan kontak lembut di lantai (grounding, bukan stiker)
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.30 * S, 28),
    new THREE.MeshBasicMaterial({ color: "#1C1426", transparent: true, opacity: 0.30, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.012;
  shadow.scale.set(1, 0.55, 1);
  root.add(shadow);

  const blinkTimes: number[] = [];
  let bt = 0.8 + seeded(seed, 0) * 2.2;
  for (let i = 1; i < 60; i++) {
    blinkTimes.push(bt);
    bt += 2.5 + seeded(seed, i) * 2.5; // kedip tiap 2,5 sampai 5 detik
  }
  return {
    group: root, id, expr, seed,
    breathPeriod: 3 + seeded(seed, 99) * 1, // napas 3 sampai 4 detik
    breathPhase: seeded(seed, 98) * Math.PI * 2,
    blinkTimes,
    parts: {
      hips, torso, head, headMesh, headOpen, headBlink,
      shL: armL.sh, elL: armL.el, shR: armR.sh, elR: armR.el,
      hipL: legL.hip, kneeL: legL.knee, hipR: legR.hip, kneeR: legR.knee,
      torsoMesh,
    },
  };
}

/** Terapkan pose + hidup: napas, kedip, follow-through.
 *  poseNow pose beat ini, poseLag pose 0,09 detik lalu untuk
 *  lengan bawah dan kepala supaya menyusul, bukan kaku serentak. */
export function applyPose(rig: Rig, poseNow: Pose, poseLag: Pose, t: number, heightM: number) {
  const p = rig.parts;
  const breath = Math.sin((t / rig.breathPeriod) * Math.PI * 2 + rig.breathPhase);
  const S = heightM;
  p.hips.position.y = (0.44 + poseNow.hipY) * S + breath * 0.004 * S;
  p.hips.position.x = poseNow.hipX * S;
  p.torso.rotation.z = poseNow.lean + breath * 0.008;
  p.torso.scale.set(poseNow.chest * (1 + breath * 0.012), 1 + breath * 0.016, 1);
  // kepala follow-through dari pose tertunda
  p.head.rotation.z = poseLag.headTilt + breath * 0.01;
  p.head.rotation.y = poseLag.headTurn;
  p.head.rotation.x = poseLag.headNod;
  const lift = poseNow.shoulderLift * 0.035 * S + breath * 0.006 * S;
  p.shL.position.y = 0.295 * S + lift;
  p.shR.position.y = 0.295 * S + lift;
  // Konvensi pose: shL positif = lengan kiri terangkat keluar,
  // shR negatif = lengan kanan terangkat keluar. Rotasi z three.js
  // berlawanan arah, jadi dinegasikan di sini.
  p.shL.rotation.z = -poseNow.shL;
  p.shR.rotation.z = -poseNow.shR;
  // siku follow-through: campuran pose kini dan tertunda
  p.elL.rotation.z = -lerp(poseNow.elL, poseLag.elL, 0.45);
  p.elR.rotation.z = -lerp(poseNow.elR, poseLag.elR, 0.45);
  p.hipL.rotation.z = poseNow.hipL;
  p.kneeL.rotation.z = poseNow.kneeL;
  p.hipR.rotation.z = poseNow.hipR;
  p.kneeR.rotation.z = poseNow.kneeR;
  // kedip seeded
  const blinking = rig.blinkTimes.some((bt) => t >= bt && t < bt + 0.13);
  const mat = p.headMesh.material as THREE.MeshStandardMaterial;
  const want = blinking ? rig.parts.headBlink : rig.parts.headOpen;
  if (mat.map !== want) { mat.map = want; mat.needsUpdate = true; }
}
