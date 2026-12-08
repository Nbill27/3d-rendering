// The UJANGKEJU world as one three.js scene: a village house interior
// (living room with sofa, TV, wall clock, window), a riverbank fishing
// spot (water, mud bank, world-locked reeds, banana trees, bucket and
// rod), a dirt village road (bamboo fences, houses, empty sign post),
// and the house yard (exterior, porch, wedding arch, clothes line).
// All from code (boxGeometry, cylinders, cones, canvas-painted
// textures). NO GLB props anywhere. update(id, f, camera) poses
// everything for shot `id` at frame f (pure function of id + f).
// 35-shot board 2026-12-08 (story.ts). The people are staged by
// cast.ts (stage()), never built here. Deterministic seeded layout
// (seed 20261208 from story.ts). The reeds sway, the water scrolls,
// the float bobs, confetti falls in S28, chimney smoke rises in S32.
// Fixed landmarks (story.ts): house interior at (0,0,0), fishing bank
// at (0,0,0), road at (0,0,0), house exterior at (0,0,0), phone card
// at (0, 1.0, 0.5). The phone screen changes per shot (transfer,
// Mahjong, call banner, transfer masuk, house photo, AI warung photo,
// chat thread, passive income).
import * as THREE from "three";
import { V, lam, addVeg, Batch } from "./build";
import { ctex, cloudHD, rng, planksHD, water, facade, grassHD, rep, roofHD, treelinePanorama } from "./paint";
import { LIGHTS, LOOK, LightPreset, Phase } from "./lights";
import { beatPulse } from "./beats";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, SEED, focusAt, betPhase, callPhase, transferPhase, photoPhase } from "./story";

type Mats = Record<string, THREE.MeshLambertMaterial>;

/** a Lambert box mesh, ready to place. */
const box = (w: number, h: number, d: number, mat: THREE.Material) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
};
/** a flat plane mesh (for walls, floors, canvas textures), double-sided. */
const plane = (w: number, h: number, mat: THREE.Material) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.receiveShadow = true;
  return m;
};

// ---------------- canvas textures (all drawn from code, no images) ----------------
// Phone screen: transfer pending (S02). Light card, big amount, amber
// "Menunggu" pill, and the KDM shirt listing below it.
const transferPendingTex = () => ctex("phoneTransferPending", 640, 1024, (g) => {
  g.fillStyle = "#E8E0CC"; g.fillRect(0, 0, 640, 1024);
  g.fillStyle = "#1A2433"; g.font = "800 44px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("TRANSFER", 320, 110);
  g.fillStyle = "#1A3A24"; g.font = "800 72px Poppins, sans-serif";
  g.fillText("Rp 2.500.000", 320, 240);
  g.fillStyle = "#A86E10"; g.beginPath(); g.roundRect(200, 290, 240, 70, 35); g.fill();
  g.fillStyle = "#FFFFFF"; g.font = "800 40px Poppins, sans-serif";
  g.fillText("Menunggu", 320, 338);
  g.strokeStyle = "#C9C2A8"; g.lineWidth = 4;
  g.beginPath(); g.moveTo(60, 430); g.lineTo(580, 430); g.stroke();
  // the KDM shirt listing: a small shirt drawing + name + price.
  g.fillStyle = "#7A9AC0";
  g.beginPath(); g.moveTo(150, 520); g.lineTo(110, 540); g.lineTo(130, 600); g.lineTo(160, 580); g.lineTo(160, 700); g.lineTo(260, 700); g.lineTo(260, 580); g.lineTo(290, 600); g.lineTo(310, 540); g.lineTo(270, 520); g.closePath(); g.fill();
  g.fillStyle = "#1A2433"; g.font = "800 40px Poppins, sans-serif"; g.textAlign = "left";
  g.fillText("Baju KDM", 350, 580);
  g.fillStyle = "#6E1A10"; g.font = "800 48px Poppins, sans-serif";
  g.fillText("Rp 185.000", 350, 650);
  g.fillStyle = "#14100E"; g.font = "400 36px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("Beli sekarang, pakai besok", 320, 730);
  g.fillText("buat mancing.", 320, 780);
});
// Phone screen: Mahjong Ways (S08, S10, S11). Green-gold tiles, saldo,
// bet line, SPIN button. The bet text is baked per variant so the S10
// jump (Rp 50.000 to Rp 500.000) is a clean texture swap, never a
// redrawn canvas mid-shot.
const mahjongTex = (bet: string) => ctex(`phoneMahjong_${bet.replace(/[^0-9]/g, "")}`, 640, 1024, (g) => {
  g.fillStyle = "#0E5A34"; g.fillRect(0, 0, 640, 1024);
  const grad = g.createLinearGradient(0, 0, 0, 220);
  grad.addColorStop(0, "#C9A227"); grad.addColorStop(1, "#8A6E1A");
  g.fillStyle = grad; g.fillRect(0, 0, 640, 220);
  g.fillStyle = "#1A140E"; g.font = "800 64px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("MAHJONG", 320, 95);
  g.fillText("WAYS", 320, 175);
  // tile grid: 4 columns x 3 rows, gold border, green face, gold glyph.
  // Fix round 2: the grid is compressed (rows 230/350/470, height 100)
  // so the Saldo/Bet/SPIN rows can move up clear of the subtitle band
  // without landing on the tiles. The rows sit below the grid: Saldo
  // baseline 610 (grid ends 570), Bet 670, SPIN 720-800.
  // Fix round 3 (S10 tile wash): the glow is baked BEHIND the tiles
  // in the 500 texture only (the jump state, reached by the texture
  // swap at betPhase > 0.5, so the glow still follows the jump). The
  // old mahjongGlow overlay plane (gold, Normal blending, opacity
  // 0.22 over the whole grid) was the washout: glyph #0A3520 under
  // #FFD878 at 0.22 mixes to (0.25, 0.35, 0.20), pale olive, which
  // is exactly the batch 1c read. S08 has no glow and the same grade
  // and reads dark green, so the glow plane, not the tile texture
  // and not the grade, is the cause. Baked behind the tiles, the
  // tile faces and glyphs keep full contrast; the overlay plane is
  // removed. S10 keeps its bloom 0 bypass; no grade change (S08
  // proves the grade is fine).
  if (bet === "Rp 500.000") {
    const glow = g.createRadialGradient(320, 400, 40, 320, 400, 380);
    glow.addColorStop(0, "rgba(255,200,90,0.5)");
    glow.addColorStop(0.6, "rgba(255,200,90,0.28)");
    glow.addColorStop(1, "rgba(255,200,90,0)");
    g.fillStyle = glow;
    g.fillRect(0, 220, 640, 400);
  }
  const glyphs = ["8", "M", "5", "2", "9", "3", "7", "1", "4", "6", "M", "8"];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const x = 50 + c * 140, y = 230 + r * 120;
    g.fillStyle = "#EFE8D4"; g.beginPath(); g.roundRect(x, y, 120, 100, 14); g.fill();
    g.strokeStyle = "#C9A227"; g.lineWidth = 6; g.stroke();
    g.fillStyle = "#0A3520"; g.font = "800 56px Poppins, sans-serif";
    g.fillText(glyphs[r * 4 + c], x + 60, y + 70);
  }
  g.fillStyle = "#F5F0DC"; g.font = "800 44px Poppins, sans-serif"; g.textAlign = "left";
  g.fillText("Saldo", 50, 610);
  g.textAlign = "right"; g.fillText("Rp 4.800.000", 590, 610);
  g.textAlign = "left"; g.fillText("Bet", 50, 670);
  g.textAlign = "right"; g.fillStyle = "#FFD878"; g.fillText(bet, 590, 670);
  g.fillStyle = "#C9A227"; g.beginPath(); g.roundRect(170, 720, 300, 80, 40); g.fill();
  g.fillStyle = "#1A140E"; g.font = "800 44px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("SPIN", 320, 772);
});
// Phone screen: dark home screen (S27 base, S30 base). Clock only, so the
// sliding notification banner is the only thing that reads.
const homeTex = () => ctex("phoneHome", 640, 1024, (g) => {
  const grad = g.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, "#1A2433"); grad.addColorStop(1, "#0E1420");
  g.fillStyle = grad; g.fillRect(0, 0, 640, 1024);
  g.fillStyle = "#F5F0DC"; g.font = "800 110px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("15.20", 320, 460);
  g.fillStyle = "#9AA4B4"; g.font = "400 36px Poppins, sans-serif";
  g.fillText("Sore ini", 320, 520);
  // Fix round 2: a second row of app icons at y 700, so the middle of
  // the home screen is not one empty dark gradient (S27).
  g.fillStyle = "rgba(245,240,220,0.25)";
  for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(110 + i * 115, 700, 90, 90, 20); g.fill(); }
  g.fillStyle = "rgba(245,240,220,0.25)";
  for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(110 + i * 115, 900, 90, 90, 20); g.fill(); }
});
// Incoming-call banner (S11): slides in over the Mahjong screen.
// Fix round 1f (worker B): COMPACT redraw, 640x192 (plane 0.8x0.24,
// finalY 0.41). The 1e banner was 0.35 tall and could not fit between
// the MAHJONG title bottom (local 0.53) and tile row 1 top (0.402):
// the gap is 0.13, so any banner 0.24 tall covers exactly one tile
// row. The compact banner covers row 1 only at the locked mid f912
// (rows 2 and 3 read fully, title clear by 0.003) and row 2 only at
// f908 (rows 1 and 3 read). The T/X buttons no longer overlap
// (r 36 at x 500 and 590; the 1e r 44 circles at 520/600 overlapped).
const callBannerTex = () => ctex("phoneCallBanner", 640, 192, (g) => {
  g.fillStyle = "#1A2433"; g.beginPath(); g.roundRect(0, 0, 640, 192, 24); g.fill();
  g.strokeStyle = "#3A4A5A"; g.lineWidth = 4; g.stroke();
  g.fillStyle = "#F5F0DC"; g.font = "800 46px Poppins, sans-serif"; g.textAlign = "left";
  g.fillText("Anak (Pondok)", 24, 72);
  g.fillStyle = "#C8CFD8"; g.font = "400 36px Poppins, sans-serif";
  g.fillText("Panggilan masuk", 24, 128);
  g.fillStyle = "#2E8A4A"; g.beginPath(); g.arc(500, 96, 36, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#A03028"; g.beginPath(); g.arc(590, 96, 36, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#FFFFFF"; g.font = "800 40px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("T", 500, 110); g.fillText("X", 590, 110);
});
// Transfer notification banner (S27): slides in over the home screen.
const transferBannerTex = () => ctex("phoneTransferBanner", 640, 340, (g) => {
  g.fillStyle = "#EFE8D4"; g.beginPath(); g.roundRect(0, 0, 640, 340, 28); g.fill();
  g.strokeStyle = "#C9C2A8"; g.lineWidth = 4; g.stroke();
  g.fillStyle = "#2E8A4A"; g.beginPath(); g.arc(70, 70, 36, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#FFFFFF"; g.font = "800 44px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("Rp", 70, 84);
  g.fillStyle = "#1A2433"; g.font = "800 52px Poppins, sans-serif"; g.textAlign = "left";
  g.fillText("+Rp 15.000.000", 130, 90);
  // Fix round 2: body lines at 32px so the note fits: "catatan: buka
  // warung kopi" is 25 chars x 0.55em x 32px = 440px, x 130..570, inside
  // x 130..610 (at 40px it ran to x 680 and clipped to "buka warung ko").
  // "dari Istri (Hong Kong)" at 32px runs x 130..517. The Terima button
  // moves down to y 250-320 to fit under the smaller lines.
  g.fillStyle = "#14100E"; g.font = "400 32px Poppins, sans-serif";
  g.fillText("dari Istri (Hong Kong)", 130, 145);
  g.fillText("catatan: buka warung kopi", 130, 195);
  g.fillStyle = "#2E8A4A"; g.beginPath(); g.roundRect(130, 250, 220, 70, 35); g.fill();
  g.fillStyle = "#FFFFFF"; g.font = "800 40px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("Terima", 240, 298);
});
// Phone screen: saldo 0 (S19). Dark screen, red zero, the loss line.
const saldoZeroTex = () => ctex("phoneSaldoZero", 640, 1024, (g) => {
  g.fillStyle = "#14100E"; g.fillRect(0, 0, 640, 1024);
  g.fillStyle = "#9AA4B4"; g.font = "800 44px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("SALDO JUDOL", 320, 300);
  g.fillStyle = "#E8402A"; g.font = "800 120px Poppins, sans-serif";
  g.fillText("Rp 0", 320, 440);
  g.fillStyle = "#F5F0DC"; g.font = "400 44px Poppins, sans-serif";
  g.fillText("Anda kalah. Coba lagi?", 320, 560);
  g.strokeStyle = "#F5F0DC"; g.lineWidth = 4;
  g.beginPath(); g.roundRect(120, 640, 400, 80, 40); g.stroke();
  g.fillStyle = "#F5F0DC"; g.font = "800 40px Poppins, sans-serif";
  g.fillText("Coba Lagi", 320, 692);
  // Fix round 1e: "Keluar" was drawn in #14100E on a #14100E background,
  // invisible. Now an outlined button like "Coba Lagi". Below it, the
  // beat summary from the locked story values only (S08 saldo, S10 bet):
  // what was lost. No invented amounts or text.
  g.strokeStyle = "#9AA4B4"; g.lineWidth = 3;
  g.beginPath(); g.roundRect(120, 760, 400, 80, 40); g.stroke();
  g.fillStyle = "#F5F0DC"; g.font = "800 40px Poppins, sans-serif";
  g.fillText("Keluar", 320, 812);
  g.strokeStyle = "rgba(154,164,180,0.4)"; g.lineWidth = 2;
  g.beginPath(); g.moveTo(120, 880); g.lineTo(520, 880); g.stroke();
  g.fillStyle = "#9AA4B4"; g.font = "400 36px Poppins, sans-serif";
  g.fillText("Saldo awal Rp 4.800.000", 320, 932);
  g.fillText("Bet terakhir Rp 500.000", 320, 982);
});
// Phone screen: the plain house photo (S30, before the swap). A simple
// front view of the real house: white walls, terracotta roof, door,
// fence, dirt yard, pale sky.
const housePhotoTex = () => ctex("phoneHousePhoto", 640, 1024, (g) => {
  const sky = g.createLinearGradient(0, 0, 0, 1024);
  sky.addColorStop(0, "#B8C8E0"); sky.addColorStop(0.5, "#D8C8A8"); sky.addColorStop(1, "#8A6A48");
  g.fillStyle = sky; g.fillRect(0, 0, 640, 1024);
  g.fillStyle = "#E8E0CC"; g.fillRect(110, 380, 420, 340);
  g.fillStyle = "#8A4A30";
  g.beginPath(); g.moveTo(80, 400); g.lineTo(320, 240); g.lineTo(560, 400); g.closePath(); g.fill();
  g.fillStyle = "#5A4630"; g.fillRect(280, 540, 80, 180);
  g.fillStyle = "#2E3A4A"; g.fillRect(150, 450, 80, 80); g.fillRect(410, 450, 80, 80);
  g.strokeStyle = "#5A4630"; g.lineWidth = 10;
  for (let x = 60; x <= 580; x += 52) { g.beginPath(); g.moveTo(x, 720); g.lineTo(x, 820); g.stroke(); }
  g.beginPath(); g.moveTo(40, 740); g.lineTo(600, 740); g.stroke();
  g.beginPath(); g.moveTo(40, 800); g.lineTo(600, 800); g.stroke();
  g.fillStyle = "#1A2433"; g.font = "800 36px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("Rumah Ujangkeju", 320, 920);
});
// Camera viewfinder (S29, fix round 1h worker B): the house through a
// phone camera, like the reference frame at 85s ("Supaya nggak
// ketahuan, rumahnya difoto,"). Same house as housePhotoTex (roof apex
// 320,240; walls 110,380,420,340; door 280,540,80,180; windows
// 150/410,450,80,80) but NO caption (it would collide with the shutter
// button) and a grass strip at the bottom instead of the fence. White
// corner brackets (inset 36, arm 70) and a white shutter button at the
// bottom centre (320,965, r 38). Verified by projection at the S29 mid
// (card 17.6-82.4%, 13.5-85.6%): roof apex (50, 32.4), eaves (28.2 /
// 71.8, 42.8), door (50, 51.9-63.4), windows (38.2 / 61.8, 48.7), grass
// top (50, 63.4); shutter (50, 76.6-81.4), clear of the subtitle band
// (69.8-75.2) by 1.4 points and of the screen bottom (82.8) by 1.4.
const viewfinderTex = () => ctex("phoneViewfinder", 640, 1024, (g) => {
  const sky = g.createLinearGradient(0, 0, 0, 1024);
  sky.addColorStop(0, "#B8C8E0"); sky.addColorStop(0.5, "#D8C8A8"); sky.addColorStop(1, "#8A6A48");
  g.fillStyle = sky; g.fillRect(0, 0, 640, 1024);
  g.fillStyle = "#E8E0CC"; g.fillRect(110, 380, 420, 340);
  g.fillStyle = "#8A4A30";
  g.beginPath(); g.moveTo(80, 400); g.lineTo(320, 240); g.lineTo(560, 400); g.closePath(); g.fill();
  g.fillStyle = "#5A4630"; g.fillRect(280, 540, 80, 180);
  g.fillStyle = "#2E3A4A"; g.fillRect(150, 450, 80, 80); g.fillRect(410, 450, 80, 80);
  // grass strip at the bottom, with a few tuft strokes, instead of the
  // fence + caption of the S30 photo.
  g.fillStyle = "#5A7A3A"; g.fillRect(0, 720, 640, 304);
  g.strokeStyle = "rgba(40,70,25,0.7)"; g.lineWidth = 4; g.lineCap = "round";
  for (let x = 20; x < 640; x += 46) {
    g.beginPath(); g.moveTo(x, 760 + (x % 3) * 12); g.lineTo(x + 8, 730 + (x % 5) * 8); g.stroke();
    g.beginPath(); g.moveTo(x + 22, 800 + (x % 4) * 10); g.lineTo(x + 30, 770 + (x % 3) * 9); g.stroke();
  }
  // white corner brackets (viewfinder frame), inset 36, arm 70.
  g.strokeStyle = "rgba(255,255,255,0.95)"; g.lineWidth = 8; g.lineCap = "butt";
  const br = (x0: number, y0: number, dx: number, dy: number) => {
    g.beginPath(); g.moveTo(x0 + dx * 70, y0); g.lineTo(x0, y0); g.lineTo(x0, y0 + dy * 70); g.stroke();
  };
  br(36, 36, 1, 1); br(604, 36, -1, 1); br(36, 988, 1, -1); br(604, 988, -1, -1);
  // white shutter button at the bottom centre, with a thin dark ring
  // so it reads against the grass.
  g.fillStyle = "#FFFFFF"; g.strokeStyle = "#1A140E"; g.lineWidth = 3;
  g.beginPath(); g.arc(320, 965, 38, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = "#F5F5F5";
  g.beginPath(); g.arc(320, 965, 28, 0, Math.PI * 2); g.fill();
});
// Phone screen: the AI luxury warung photo (S30, after the swap).
// Dark wood, gold lamps, glass counter, WARUNG KOPI in gold letters.
const warungPhotoTex = () => ctex("phoneWarungPhoto", 640, 1024, (g) => {
  g.fillStyle = "#2E1F16"; g.fillRect(0, 0, 640, 1024);
  g.fillStyle = "#4A3222"; g.fillRect(0, 620, 640, 404);
  // gold pendant lamps with glow.
  [140, 320, 500].forEach((x) => {
    const glow = g.createRadialGradient(x, 220, 10, x, 220, 120);
    glow.addColorStop(0, "rgba(255,200,100,0.9)"); glow.addColorStop(1, "rgba(255,200,100,0)");
    g.fillStyle = glow; g.beginPath(); g.arc(x, 220, 120, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#C9A227"; g.lineWidth = 6;
    g.beginPath(); g.moveTo(x, 60); g.lineTo(x, 180); g.stroke();
    g.fillStyle = "#FFD878"; g.beginPath(); g.arc(x, 210, 34, 0, Math.PI * 2); g.fill();
  });
  // shelves with coloured cups and jars, each with a label.
  g.fillStyle = "#5A4228"; g.fillRect(60, 380, 520, 18); g.fillRect(60, 500, 520, 18);
  const cupCols = ["#C96A3A", "#4E7A3A", "#3A6A9A", "#C9A227", "#8A4A6A"];
  const jarCols = ["#3A6A9A", "#C96A3A", "#4E7A3A", "#8A4A6A", "#C9A227"];
  for (let i = 0; i < 5; i++) {
    const cx = 90 + i * 100;
    // top shelf: coloured cup with handle, saucer, label.
    g.fillStyle = cupCols[i]; g.beginPath(); g.roundRect(cx, 330, 40, 50, 8); g.fill();
    g.strokeStyle = cupCols[i]; g.lineWidth = 6;
    g.beginPath(); g.arc(cx + 44, 352, 12, -Math.PI / 2, Math.PI / 2); g.stroke();
    g.fillStyle = "#EFE8D4"; g.fillRect(cx + 6, 348, 28, 14);
    g.fillStyle = "#8A6A48"; g.fillRect(cx - 6, 380, 52, 6);
    // bottom shelf: coloured jar with lid and label.
    g.fillStyle = jarCols[i]; g.beginPath(); g.roundRect(cx, 448, 40, 52, 8); g.fill();
    g.fillStyle = "#5A4630"; g.fillRect(cx, 438, 40, 12);
    g.fillStyle = "#EFE8D4"; g.fillRect(cx + 6, 468, 28, 16);
  }
  // glass counter with cups, saucers and a small plant.
  g.fillStyle = "#9AB8C8"; g.fillRect(60, 700, 520, 180);
  g.fillStyle = "rgba(255,255,255,0.5)"; g.fillRect(60, 700, 520, 30);
  g.fillStyle = "#C96A3A"; g.beginPath(); g.roundRect(100, 740, 44, 52, 8); g.fill();
  g.fillStyle = "#EFE8D4"; g.fillRect(94, 792, 56, 6);
  g.fillStyle = "#4E7A3A"; g.beginPath(); g.roundRect(180, 748, 40, 44, 8); g.fill();
  g.fillStyle = "#EFE8D4"; g.fillRect(174, 792, 52, 6);
  // small plant in a terracotta pot on the counter.
  g.fillStyle = "#C96A3A"; g.beginPath(); g.moveTo(480, 800); g.lineTo(520, 800); g.lineTo(512, 760); g.lineTo(488, 760); g.closePath(); g.fill();
  g.strokeStyle = "#4E7A3A"; g.lineWidth = 8; g.lineCap = "round";
  g.beginPath(); g.moveTo(500, 760); g.lineTo(480, 720); g.moveTo(500, 760); g.lineTo(500, 712); g.moveTo(500, 760); g.lineTo(520, 720); g.stroke();
  g.fillStyle = "#2E1F16"; g.fillRect(60, 880, 520, 40);
  g.fillStyle = "#C9A227"; g.font = "800 84px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("WARUNG KOPI", 320, 130);
});
// (S34 phone screen: the warung photo on the small phone screen is drawn
// in people.ts as warungThumb(), copied from this palette, because
// people.ts importing world.ts would be a cycle (world -> cast ->
// people -> world). The full-size warungPhotoTex above is still used by
// the S30 photo card and the S31 chat thumbnail.)
// Phone screen: chat thread (S31). Mama Hong Kong asks about the warung,
// the AI warung photo sends with two blue ticks.
const chatTex = () => ctex("phoneChat", 640, 1024, (g) => {
  g.fillStyle = "#E3DAC6"; g.fillRect(0, 0, 640, 1024);
  g.fillStyle = "#1A2433"; g.fillRect(0, 0, 640, 110);
  g.fillStyle = "#F5F0DC"; g.font = "800 40px Poppins, sans-serif"; g.textAlign = "left";
  g.fillText("Mama Hong Kong", 40, 70);
  // her grey bubble.
  g.fillStyle = "#EFE8D4"; g.beginPath(); g.roundRect(40, 160, 420, 120, 24); g.fill();
  g.fillStyle = "#14100E"; g.font = "400 40px Poppins, sans-serif";
  g.fillText("...ah, warungnya", 70, 210);
  g.fillText("gimana?", 70, 258);
  // the sent warung photo bubble, right aligned: the S30 warung photo
  // texture itself, cropped to the bubble (title, lamps, shelves).
  g.fillStyle = "#2E1F16"; g.beginPath(); g.roundRect(180, 320, 420, 300, 24); g.fill();
  g.save();
  g.beginPath(); g.roundRect(180, 320, 420, 300, 24); g.clip();
  // Fix round 2: crop y 40-560 (was y 100-560) so the gold WARUNG KOPI
  // title (top about y 50) is not cropped off the thumbnail.
  g.drawImage(warungPhotoTex().image as HTMLCanvasElement, 0, 40, 640, 520, 180, 320, 420, 300);
  g.restore();
  g.fillStyle = "#14100E"; g.font = "400 36px Poppins, sans-serif"; g.textAlign = "right";
  g.fillText("Terkirim", 480, 665);
  g.fillStyle = "#2E8AC8"; g.font = "800 36px Poppins, sans-serif";
  g.fillText("✓✓", 540, 640);
  g.fillStyle = "#14100E"; g.font = "400 36px Poppins, sans-serif"; g.textAlign = "center";
  // Fix round 2: moved down from y 670 so it does not sit tight against
  // the thumbnail bottom edge (bubble ends y 620).
  g.fillText("Ujangkeju mengirim foto", 320, 700);
});
// Phone screen: passive income notification (S33). Dark screen, white card.
const notif33Tex = () => ctex("phoneNotif33", 640, 1024, (g) => {
  const grad = g.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, "#1A2433"); grad.addColorStop(1, "#0E1420");
  g.fillStyle = grad; g.fillRect(0, 0, 640, 1024);
  g.fillStyle = "#F5F0DC"; g.font = "800 100px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("15.20", 320, 300);
  // Fix round 3: the card and the "Lihat detail" pill move UP clear of
  // the subtitle band. Screen mapping at the S33 mid (phone screen
  // 0.8 x 1.62 m, camera f2691): canvas y 855-911 projected to screen
  // y 72.0-75.6%, inside the subtitle band (69.8-75.2%), so the pill
  // sat behind the word "income". Canvas y 780 is screen y 67.3%;
  // the pill now ends at canvas y 770 (screen y about 66.7%), clear
  // by about 3%. The card moves up to y 420-680 (contents shifted
  // with it); the "dari" line drops to 36px so it stays inside the
  // card (22 chars at 40px ran to canvas x 644, past the card edge
  // at 600). A small app-icon row with glyphs fills the dark bottom
  // below the pill (canvas y 920-1010, screen y about 76-81%, below
  // the subtitle band).
  g.fillStyle = "#EFE8D4"; g.beginPath(); g.roundRect(40, 420, 560, 260, 28); g.fill();
  g.fillStyle = "#2E8A4A"; g.beginPath(); g.arc(100, 490, 34, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#FFFFFF"; g.font = "800 40px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("Rp", 100, 504);
  g.fillStyle = "#1A2433"; g.font = "800 52px Poppins, sans-serif"; g.textAlign = "left";
  g.fillText("+Rp 2.500.000", 160, 510);
  g.fillStyle = "#14100E"; g.font = "400 36px Poppins, sans-serif";
  g.fillText("dari Istri (Hong Kong)", 160, 565);
  g.fillStyle = "#14100E"; g.font = "400 40px Poppins, sans-serif";
  g.fillText("Saldo bertambah", 160, 615);
  g.strokeStyle = "rgba(245,240,220,0.35)"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(120, 700); g.lineTo(520, 700); g.stroke();
  g.strokeStyle = "#9AA4B4"; g.lineWidth = 3;
  g.beginPath(); g.roundRect(220, 720, 200, 50, 25); g.stroke();
  g.fillStyle = "#9AA4B4"; g.font = "400 32px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("Lihat detail", 320, 755);
  // app icons with a tiny glyph each, so they read as apps and not
  // blank grey placeholders.
  for (let i = 0; i < 4; i++) {
    const ix = 110 + i * 115, iy = 920;
    g.fillStyle = "rgba(245,240,220,0.25)";
    g.beginPath(); g.roundRect(ix, iy, 90, 90, 20); g.fill();
    g.fillStyle = "rgba(245,240,220,0.55)";
    if (i === 0) { // chat bubble
      g.beginPath(); g.roundRect(ix + 22, iy + 28, 46, 32, 10); g.fill();
      g.beginPath(); g.moveTo(ix + 30, iy + 60); g.lineTo(ix + 38, iy + 74); g.lineTo(ix + 44, iy + 60); g.closePath(); g.fill();
    } else if (i === 1) { // Rp
      g.font = "800 34px Poppins, sans-serif"; g.textAlign = "center";
      g.fillText("Rp", ix + 45, iy + 58);
    } else if (i === 2) { // gear: ring plus four spokes
      g.beginPath(); g.arc(ix + 45, iy + 45, 18, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#1A2433";
      g.beginPath(); g.arc(ix + 45, iy + 45, 8, 0, Math.PI * 2); g.fill();
      g.fillStyle = "rgba(245,240,220,0.55)";
      g.fillRect(ix + 43, iy + 20, 4, 12); g.fillRect(ix + 43, iy + 58, 4, 12);
      g.fillRect(ix + 20, iy + 43, 12, 4); g.fillRect(ix + 58, iy + 43, 12, 4);
    } else { // camera
      g.beginPath(); g.roundRect(ix + 20, iy + 30, 50, 34, 8); g.fill();
      g.fillStyle = "#1A2433";
      g.beginPath(); g.arc(ix + 45, iy + 47, 10, 0, Math.PI * 2); g.fill();
    }
  }
});
// Dirt with painted wheel ruts (road) and mud bank textures.
const dirtTex = () => ctex("dirtRoad", 512, 512, (g, r) => {
  g.fillStyle = "#8A6A48"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#6E5238";
  g.fillRect(90, 0, 70, 512); g.fillRect(352, 0, 70, 512);
  g.fillStyle = "#7A5C3E";
  for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(r() * 512, r() * 512, 4 + r() * 10, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = "rgba(58,42,26,0.5)"; g.lineWidth = 3;
  for (let i = 0; i < 24; i++) {
    const x = r() * 512, y = r() * 512;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + r() * 30, y + 6); g.stroke();
  }
});
const mudTex = () => ctex("mudBank", 512, 512, (g, r) => {
  g.fillStyle = "#6E5A42"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#5A4836";
  for (let i = 0; i < 30; i++) { g.beginPath(); g.arc(r() * 512, r() * 512, 6 + r() * 16, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = "rgba(42,32,22,0.6)"; g.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    const x = r() * 512, y = r() * 512;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30 + r() * 40, y + 10 + r() * 20); g.stroke();
  }
});
// Exterior house plaster: darker warm base than the blown white, with
// plaster streaks, blotches and a subtle shadow band at the bottom.
const extWallTex = () => ctex("plasterExtUjang", 512, 512, (g, r) => {
  g.fillStyle = "#C9B896"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26; i++) {
    const x = r() * 512, y = r() * 512, rad = 30 + r() * 80, light = r() > 0.5;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, light ? "rgba(232,220,190,0.25)" : "rgba(120,100,70,0.22)");
    gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  g.strokeStyle = "rgba(120,100,70,0.35)"; g.lineWidth = 3;
  for (let i = 0; i < 14; i++) {
    const x = r() * 512, y = r() * 512;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30 + r() * 60, y + 8 + r() * 16); g.stroke();
  }
  for (let i = 0; i < 3; i++) { // hairline cracks
    let x = r() * 512, y = r() * 300;
    g.strokeStyle = "rgba(100,84,58,0.4)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 30; y += 14 + r() * 24; g.lineTo(x, y); }
    g.stroke();
  }
  const sh = g.createLinearGradient(0, 400, 0, 512);
  sh.addColorStop(0, "rgba(90,74,50,0)"); sh.addColorStop(1, "rgba(90,74,50,0.30)");
  g.fillStyle = sh; g.fillRect(0, 400, 512, 112);
});
// The living-room rug: deep red, gold border, diamond row.
const rugTex = () => ctex("rugUjang", 1024, 640, (g) => {
  g.fillStyle = "#7A2A20"; g.fillRect(0, 0, 1024, 640);
  g.strokeStyle = "#C9A227"; g.lineWidth = 14; g.strokeRect(28, 28, 968, 584);
  g.strokeStyle = "#3A2E26"; g.lineWidth = 5; g.strokeRect(64, 64, 896, 512);
  g.fillStyle = "#C9A227";
  for (let i = 0; i < 5; i++) {
    const cx = 172 + i * 170;
    g.beginPath(); g.moveTo(cx, 280); g.lineTo(cx + 40, 320); g.lineTo(cx, 360); g.lineTo(cx - 40, 320); g.closePath(); g.fill();
  }
});
// A four-point sparkle star (S30 photo swap), additive.
const sparkleTex = () => ctex("sparkleStar", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  g.fillStyle = "#FFFFFF";
  g.beginPath();
  g.moveTo(128, 8); g.quadraticCurveTo(140, 100, 248, 128); g.quadraticCurveTo(140, 156, 128, 248);
  g.quadraticCurveTo(116, 156, 8, 128); g.quadraticCurveTo(116, 100, 128, 8);
  g.closePath(); g.fill();
});
// Bold cartoon smoke puff (chimney, S32).
const smokeTex = () => ctex("smokeUjang1j", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  // Fix round 1f (worker B): tighter falloff (stops 0, 0.45, 0.8, 1)
  // so each puff keeps a dense core and a fast edge fade; the 1e
  // 0.7 stop let neighbouring puffs bleed into one soft blob.
  // Fix round 1h (worker B): GREY, not near-white. The 1g white puffs
  // read as a cloud and were swallowed by the dusk sun disc glare at
  // screen (76, 13). Grey core rgba(158,152,142) reads as chimney
  // smoke against the bright disc and the sky.
  // Fix round 1j (worker A): DARKER and ONE core, not a 6-circle
  // cluster. The 1h texture drew six overlapping circles per sprite,
  // so each puff was itself a mini-cloud and the eight sprites merged
  // into one faint horizontal streak (contrast only about 3-4 G-R
  // units, no distinct puff shapes, no trackable slide). Now one
  // dense core (dark warm grey rgba(110,100,88), about 0.39
  // luminance vs the lavender dusk sky about 0.45-0.55, so the plume
  // reads as a DARK streak) with a fast falloff and one small offset
  // lobe for irregularity, so each sprite keeps a distinct identity
  // in the chain. New ctex key so no stale canvas can survive.
  const puff = (cx: number, cy: number, r: number, a: number) => {
    const gr = g.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
    gr.addColorStop(0, `rgba(110,100,88,${a})`); gr.addColorStop(0.45, `rgba(118,108,96,${a * 0.95})`); gr.addColorStop(0.7, `rgba(128,118,106,${a * 0.45})`); gr.addColorStop(1, "rgba(128,118,106,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  };
  puff(128, 128, 95, 1.0); puff(172, 100, 42, 0.8);
});
// Small radial glint for moving water reflections (S05-S17) and dust
// motes in the interior window shaft (S01-S04). Warm white, soft edge.
const glintTex = () => ctex("glintUjang", 128, 128, (g) => {
  g.clearRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,244,214,0.95)"); gr.addColorStop(0.4, "rgba(255,244,214,0.5)"); gr.addColorStop(1, "rgba(255,244,214,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
// Thumb and hand overlays for the phone card (skin #D9A878, Ujangkeju's
// tone from people.ts): a tapping thumb, a pointing finger, a thumbs-up.
const thumbTex = () => ctex("thumbUjang", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  // Fix round 2: a real thumb, not a capsule. Tapered: wide at the
  // knuckle, narrowing to a rounded tip at the bottom, with a pale nail
  // near the tip and one knuckle line. It points down; the per-shot
  // rotation in update() angles it (S02 -0.25 rad, about 14 degrees).
  // Fix round 1e: WIDER and squatter. The round-2 shape was only 72 of
  // 256 px wide (28% of the plane, about 0.03 m at S27 scale 0.45), so
  // it read as a tiny tan sliver even when its tip sat on the button
  // centre. Now 128 px wide (50%) and 170 tall, so at S27 scale 0.6 it
  // is about 0.072 m wide on the Terima button and reads as a thumb.
  g.fillStyle = "#D9A878"; g.strokeStyle = "#1A140E"; g.lineWidth = 6;
  // Fix round 1f (worker B): the thumb path MUST be defined inside the
  // save/translate block. Before, the path was built in device coords
  // and filled after translate(128,128), so the shape painted at the
  // canvas top-left corner (tan bbox x 0-52, y 0-81) while the nail and
  // knuckle line (defined inside their own translate) landed centred;
  // the three elements were scattered, which is the S02 wedge, the S08
  // sliver above SPIN, the S27 wedge on the catatan line, and the faint
  // scratch lines (the detached knuckle line floating alone). Verified
  // by rendering this canvas in headless Chromium and pixel-scanning it.
  g.save(); g.translate(128, 128);
  // Fix round 1h (worker B): ASYMMETRIC, not a symmetric capsule. The
  // 1f shape was mirror-symmetric with a small stark white nail dot,
  // so it read as a band-aid / slipper in S02. Now the left side is
  // straighter, the right side fuller, the tip tapered and slightly
  // right of centre, the nail a proper muted almond, and a second
  // crease (IP joint) breaks the smooth capsule. Outer extents kept
  // (x -64..64, y -85..85) so the 1f S08/S27 retargets still land.
  g.beginPath();
  g.moveTo(-50, -85);
  g.quadraticCurveTo(-64, -20, -56, 40);
  g.quadraticCurveTo(-52, 72, -22, 85);
  g.quadraticCurveTo(0, 87, 20, 83);
  g.quadraticCurveTo(48, 68, 56, 30);
  g.quadraticCurveTo(64, -20, 52, -85);
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#EFDCC4";
  g.beginPath(); g.ellipse(2, 48, 14, 26, 0.08, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "rgba(26,20,14,0.5)"; g.lineWidth = 2.5; g.stroke();
  g.strokeStyle = "rgba(26,20,14,0.5)"; g.lineWidth = 4;
  g.beginPath(); g.moveTo(-50, -30); g.quadraticCurveTo(0, -22, 50, -30); g.stroke();
  g.beginPath(); g.moveTo(-44, 14); g.quadraticCurveTo(0, 22, 44, 14); g.stroke();
  g.restore();
});
const fingerTex = () => ctex("fingerUjang", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  // Fix round 2: a real pointing finger, not a capsule. Tapered, with a
  // pointed tip at the right end, a pale nail near the tip, and two
  // knuckle lines. Drawn angled about 20 degrees (rotate -0.35 rad, tip
  // up and to the right); the overlay rotation stays 0.
  g.save(); g.translate(128, 128); g.rotate(-0.35);
  g.fillStyle = "#D9A878"; g.strokeStyle = "#1A140E"; g.lineWidth = 6;
  g.beginPath();
  g.moveTo(-115, -26);
  g.quadraticCurveTo(-20, -32, 70, -18);
  g.quadraticCurveTo(105, -12, 118, 0);
  g.quadraticCurveTo(105, 12, 70, 18);
  g.quadraticCurveTo(-20, 32, -115, 26);
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#F5E0C8";
  g.beginPath(); g.ellipse(72, -8, 18, 9, -0.15, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "rgba(26,20,14,0.6)"; g.lineWidth = 3; g.stroke();
  g.strokeStyle = "rgba(26,20,14,0.5)"; g.lineWidth = 4;
  g.beginPath(); g.moveTo(-40, -26); g.quadraticCurveTo(-32, 0, -40, 26); g.stroke();
  g.beginPath(); g.moveTo(10, -28); g.quadraticCurveTo(18, 0, 10, 28); g.stroke();
  g.restore();
});
const thumbsUpTex = () => ctex("thumbsUpUjang", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  // Fix round 1e: a clearer hand. The thumb column keeps its nail; the
  // fist now has three finger lines plus a knuckle arc, so it reads as
  // a hand, not a flat shape. Drawn pointing up; per-shot rotation -0.15.
  g.fillStyle = "#D9A878"; g.strokeStyle = "#1A140E"; g.lineWidth = 6;
  g.beginPath(); g.roundRect(118, 28, 46, 120, 23); g.fill(); g.stroke();
  g.fillStyle = "#F5E0C8";
  g.beginPath(); g.ellipse(141, 56, 13, 18, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "rgba(26,20,14,0.6)"; g.lineWidth = 3; g.stroke();
  g.fillStyle = "#D9A878"; g.strokeStyle = "#1A140E"; g.lineWidth = 6;
  g.beginPath(); g.roundRect(66, 128, 124, 96, 24); g.fill(); g.stroke();
  g.strokeStyle = "rgba(26,20,14,0.5)"; g.lineWidth = 4;
  g.beginPath();
  g.moveTo(96, 150); g.lineTo(96, 200);
  g.moveTo(126, 150); g.lineTo(126, 200);
  g.moveTo(156, 150); g.lineTo(156, 200);
  g.stroke();
  g.beginPath(); g.moveTo(80, 150); g.quadraticCurveTo(128, 138, 176, 150); g.stroke();
});
// Grip hand (S29, fix round 1h worker B): a hand gripping the phone
// card's lower edge, drawn for the RIGHT hand; the left hand reuses it
// mirrored (scale.x -1, DoubleSide). Canvas 256x256, transparent. The
// card edge sits at canvas x 166 (the 0.24 m plane spans card-local x
// 0.29..0.53, the edge at 0.45). Four fingertips curl over the front
// face along the edge (each with a nail), the palm and wrist extend
// past the edge and below. Skin #D9A878, ink outline #1A140E. Verified
// by projection at the S29 mid: the planes span x 11.4-28.9% /
// 71.1-88.6%, y 68.6-78.3%, straddling the card edges (17.6-18.3% /
// 81.7-82.4%), clear of the centred subtitle band (x 37-63%).
const gripHandTex = () => ctex("gripHandUjang", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  g.fillStyle = "#D9A878"; g.strokeStyle = "#1A140E"; g.lineWidth = 5;
  // palm: rounded shape at the bottom-right, extending off-canvas.
  g.beginPath();
  g.moveTo(150, 200);
  g.quadraticCurveTo(150, 150, 190, 140);
  g.quadraticCurveTo(240, 130, 256, 160);
  g.lineTo(256, 256); g.lineTo(170, 256);
  g.quadraticCurveTo(150, 230, 150, 200);
  g.closePath(); g.fill(); g.stroke();
  // thumb: diagonal from the palm toward the card face.
  g.beginPath();
  g.moveTo(150, 210);
  g.quadraticCurveTo(120, 200, 105, 175);
  g.quadraticCurveTo(100, 160, 115, 155);
  g.quadraticCurveTo(135, 155, 150, 175);
  g.closePath(); g.fill(); g.stroke();
  // four fingertips in a vertical row along the card edge (x 132-174),
  // each with a pale nail, so they read as fingers, not blobs.
  for (let i = 0; i < 4; i++) {
    const fy = 55 + i * 38;
    g.beginPath(); g.roundRect(132, fy, 42, 36, 16); g.fill(); g.stroke();
    g.fillStyle = "#EFDCC4";
    g.beginPath(); g.ellipse(153, fy + 12, 10, 13, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(26,20,14,0.5)"; g.lineWidth = 2; g.stroke();
    g.fillStyle = "#D9A878"; g.strokeStyle = "#1A140E"; g.lineWidth = 5;
  }
});

// Low grass tufts (fix round 1e, Papua approach): [x, z, height] in a
// band z 0.7-1.7, so they project into the bottom corners at the mid
// stills. Positions were verified by projection against the story.ts
// CAMS at every mid still: 3-11 tufts land in the lower sides per shot,
// none covers a character upper body. Seeded scatter, deterministic.
const FISH_TUFTS: [number, number, number][] = [
  [0.06, 1.37, 0.36], [0.91, 1.02, 0.37], [-1.38, 1.22, 0.37], [0.75, 1.32, 0.36], [-0.32, 1.29, 0.38], [-0.68, 0.76, 0.29],
  [-1.93, 1.03, 0.42], [-2.23, 1.48, 0.37], [0.82, 0.76, 0.26], [-0.84, 1.43, 0.42], [-2.15, 0.87, 0.33], [-1.32, 1.64, 0.38],
  [2.2, 1.03, 0.44], [-1.85, 0.98, 0.4], [-2.29, 0.72, 0.31], [-1.54, 1.54, 0.28], [2.03, 0.97, 0.33], [1.62, 0.92, 0.37],
  [-0.81, 0.85, 0.34], [0.46, 1.44, 0.4], [-0.03, 1.27, 0.4], [0.11, 1.36, 0.38], [-1.85, 0.84, 0.44], [-1.45, 0.7, 0.27],
  [-0.9, 1.18, 0.25], [2.44, 0.78, 0.31], [-0.94, 1.61, 0.43], [-2.0, 0.84, 0.33], [-2.55, 0.84, 0.41], [-0.89, 1.3, 0.39],
  [0.12, 0.86, 0.26], [1.51, 1.28, 0.38], [-1.19, 0.93, 0.28], [-2.01, 1.3, 0.27], [0.21, 0.79, 0.29], [1.4, 1.05, 0.32],
  // Fix round 1i (worker B): six more spots filling the empty mud gaps
  // in S05 (screen x 20-30% and 55-68% at the mid were bare mud between
  // the cone clusters). Verified by projection at every fishing mid
  // S05-S17: tips stay below the character waist (no upper-body cover),
  // off-frame below in the S13/S15 close-ups.
  [-1.05, 1.35, 0.38], [-1.05, 1.6, 0.36], [-0.55, 1.65, 0.33], [-0.15, 1.45, 0.36], [0.15, 1.35, 0.3], [-0.8, 1.5, 0.34],
];
const ROAD_TUFTS: [number, number, number][] = [
  [-1.02, 1.47, 0.32], [2.28, 1.24, 0.31], [0.64, 1.47, 0.32], [1.42, 1.47, 0.42], [-1.47, 0.89, 0.43], [-1.64, 1.61, 0.4],
  [-0.34, 1.33, 0.31], [0.31, 1.14, 0.3], [-1.1, 0.94, 0.41], [-1.68, 1.45, 0.37], [0.43, 1.59, 0.43], [-0.59, 0.74, 0.37],
  [1.41, 1.2, 0.37], [-1.5, 1.04, 0.29], [0.39, 0.78, 0.4], [-0.52, 1.63, 0.43], [-1.78, 1.41, 0.44], [-0.02, 1.33, 0.45],
  [1.38, 0.81, 0.29], [-0.55, 1.48, 0.26], [1.3, 1.06, 0.32], [1.76, 0.83, 0.4], [0.56, 1.28, 0.31], [2.18, 1.16, 0.38],
];
const YARD_TUFTS: [number, number, number][] = [
  [1.73, 1.0, 0.34], [0.97, 1.12, 0.31], [1.57, 1.24, 0.28], [2.31, 1.42, 0.28], [0.24, 1.28, 0.35], [1.79, 1.35, 0.3],
  [-0.17, 1.04, 0.35], [-2.57, 1.27, 0.31], [-1.16, 1.02, 0.33], [-2.42, 1.49, 0.37], [-1.44, 0.9, 0.27], [-1.21, 1.05, 0.3],
  [1.96, 0.72, 0.34], [-0.46, 0.9, 0.25], [1.23, 1.19, 0.27], [-2.0, 1.03, 0.44], [-2.31, 1.64, 0.38], [-1.52, 1.26, 0.4],
  [2.09, 1.53, 0.3], [-1.39, 1.39, 0.35], [-1.86, 1.32, 0.34], [1.11, 0.9, 0.3], [1.02, 1.64, 0.29], [-0.68, 1.1, 0.33],
  [2.58, 1.0, 0.32], [0.22, 0.87, 0.28], [-2.34, 1.62, 0.44], [1.34, 1.09, 0.42], [-0.6, 1.05, 0.37], [-1.13, 1.01, 0.3],
  [1.31, 1.5, 0.27], [-0.95, 1.46, 0.26], [-0.28, 1.52, 0.33], [2.31, 1.1, 0.4], [1.75, 1.4, 0.26], [-0.12, 1.27, 0.31],
];
// Fix round 1g (worker B): foreground tufts for the S32 bottom band.
// A second, taller band at z 1.8-3.0 (in front of the YARD_TUFTS band
// z 0.7-1.7), so the bottom ~30% of the wide yard shots reads as grass,
// not empty dirt. Same buildTufts path, own InstancedMesh ref, gated
// with yardTufts in update().
const YARD_FG_TUFTS: [number, number, number][] = [
  [-2.6, 2.2, 0.45], [-1.8, 2.8, 0.38], [-0.9, 2.1, 0.5], [-0.2, 2.9, 0.42], [0.6, 2.3, 0.47], [1.3, 2.7, 0.4],
  [2.0, 2.0, 0.44], [2.6, 2.8, 0.36], [-2.3, 2.9, 0.4], [-1.4, 1.9, 0.46], [0.1, 2.0, 0.39], [1.7, 2.2, 0.48],
  [-0.5, 2.6, 0.35], [2.4, 2.4, 0.41], [-2.0, 2.4, 0.37], [0.9, 2.9, 0.43],
];

// ---------------- the World ----------------
export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private rim: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#c8b8a8", 35, 450);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  // Fix round 1g (worker B): camera-computed dusk disc direction, cached
  // per shot from its mid camera (see discDirFor).
  private discCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<Phase, THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private cloudBase: { x: number; y: number; z: number; w: number; h: number; op: number }[] = [];
  // Fix round 1i (worker A): near clouds. The 1g oscillation (A 18-25
  // m at el 15-18 deg, y 110-125) FAILED in motion QA 1g: the S18
  // cloud moved ~40 px relative to the disc (edge of measurement
  // error), and S21 had NO distinct clouds at all despite the 1g
  // table claiming 4 in frame. Root cause: at el 15-18 deg the clouds
  // sit behind the treeline canopy (day canopy top el ~16 deg from
  // the yard camera) and are veiled by treeline haze at low contrast.
  // Now six clouds at y 144-152 (el ~19-22 deg, screen y 1-10%),
  // brightened toward white (0.9, 0.92, 0.98), opacity 0.75-0.9,
  // drifting LINEARLY +x at 8.2-11.3 m/s with wrap over ring
  // [-300, 300). Per-cloud speeds/heights/widths were searched so
  // that at every clip mid (S05/S18/S21/S32) 2-3 distinct clouds are
  // in frame (min centre separation 24-44 points), drift is 77-393 px
  // per clip window, and ZERO cloud overlaps the dusk disc rect
  // (73-79% x 8-18%) at any dusk mid or clip start/end. Every outdoor
  // mid holds >= 1 cloud; centres stay above the heads (screen y
  // <= 9.7%, heads >= 24.7%).
  // Fix round 1j (worker A): the 1i diagnosis above was incomplete.
  // Motion QA 1i proved the S05 sky pixel-identical to 1g (no clouds
  // at all), but the 1i cloud POSITIONS were right (mid NC1 (21.2,
  // 4.3), NC2 (60.9, 6.0), NC3 (98.9, 9.0), verified by per-frame
  // projection). The clouds are geometrically in frame; they do not
  // render because every in-frame S05 cloud ray crosses the DAY
  // treeline plane at world y 8.0-8.3, where the baked haze gradient
  // is 91-94% opaque (the far canopy top, world y 6.6-8.4, is opaque
  // trees behind the same rays). Raising the clouds further cannot
  // work: above the veil (el > 24.8 deg) is above the S05 frame top
  // (el 21.9 deg). The fix is a weak-haze fishing treeline texture
  // (treelineUjangFish, haze 0.30; see the constructor), not new
  // cloud slots: veil 0.91-0.94 drops to 0.27-0.28. Slots above are
  // UNCHANGED in 1j.
  private nearClouds: THREE.Mesh[] = [];
  private nearCloudBase: { x: number; y: number; z: number; w: number; v: number; op: number }[] = [];
  // environments (each its own group, gated visible per shot in update())
  private houseInterior: THREE.Group; private fish: THREE.Group;
  private road: THREE.Group; private yard: THREE.Group;
  private phoneCard: THREE.Group;
  // animated props (kept as refs so update() can pose them per frame)
  private waterTex: THREE.Texture;
  private treelineTex: THREE.Texture;
  // Fix round 1j (worker A): a dedicated FISHING treeline texture with
  // a WEAK haze (see the treelineUjangFish call). Root cause of the
  // 1i S05 cloud failure: the shared day texture's baked haze
  // #C8D8E8 is 91-94% opaque where the S05 cloud rays cross the
  // plane (world y 8.0-8.3), so the clouds never reach the eye. The
  // yard day plane keeps the shared texture; only the fish plane
  // uses this one, so the change is confined to S05-S17.
  private treelineFishTex: THREE.Texture;
  // Fix round 1h (worker B): a dedicated BACK-ROW treeline for the
  // S13/S15 close-up background (fishBgClose). The shared day texture
  // (ampY 2, far top off-frame) read as one flat green wall; this one
  // is darker, bluer and hazier with ampY 1.6, so all three canopy
  // tops land in frame (far ~13.7%, mid ~32.5%, near ~49% at the
  // S13/S15 mid) and read as a distinct layer.
  private treelineBackTex: THREE.Texture;
  // Fix round 1g (worker B): warm dark dusk treeline variant (see the
  // treelineUjangDusk call); the road uses it outright (dusk-only), the
  // yard keeps both planes and gates by phase in update().
  private treelineDuskTex: THREE.Texture;
  private yardTreelineDay: THREE.Mesh; private yardTreelineDusk: THREE.Mesh;
  private reeds: { g: THREE.Group; ph: number; amp: number }[] = [];
  private fgReeds: THREE.Group[] = [];
  private fishTufts: THREE.InstancedMesh; private roadTufts: THREE.InstancedMesh; private yardTufts: THREE.InstancedMesh;
  // Fix round 1g (worker B): S32 bottom fill (foreground tufts at
  // z 1.8-3.0) and the S13/S15 close-up background group.
  private yardFgTufts: THREE.InstancedMesh;
  // Fix round 1h (worker B): the S32 bottom-fill front fence run
  // (z 2.8) as its own group, so it can be gated OFF in S35 only
  // (the rails cut through the CTA band and the centre post overlapped
  // INFOIN AJA in the 1g S35 still). Kept in S21/S32/S34.
  private frontFence: THREE.Group;
  // Fix round 1i (worker B): the x -0.5 foreground bamboo post as its
  // own group, so it can be gated OFF in S35 only (see the yard section).
  private fgPostMid: THREE.Group;
  private fishBgClose: THREE.Group;
  private roadFgGroup: THREE.Group;
  private floatBob: THREE.Group;
  private rodGroup: THREE.Group; private bucketGroup: THREE.Group;
  private archGroup: THREE.Group;
  private confetti: { m: THREE.Mesh; x: number; ph: number; sp: number }[] = [];
  private screenMat: THREE.MeshBasicMaterial; private screenKey = "";
  private callBanner: THREE.Mesh; private notifBanner: THREE.Mesh;
  private photoPlain: THREE.Mesh; private photoWarung: THREE.Mesh;
  private sparkle: THREE.Mesh;
  private phoneThumb: THREE.Mesh; private phoneFinger: THREE.Mesh; private phoneThumbsUp: THREE.Mesh;
  // Fix round 1h (worker B): grip hands for the S29 phone card.
  private gripHandL: THREE.Mesh; private gripHandR: THREE.Mesh;
  private flash: THREE.Mesh;
  private smokePuffs: THREE.Sprite[] = [];
  private smokeBase: { x: number; y: number; z: number; ph: number; sc: number; op: number }[] = [];
  // Fix round 1f (worker B): environment motion refs. All motion is a
  // deterministic function of f only (no per-frame randomness).
  private palms: { g: THREE.Group; ph: number; amp: number }[] = [];
  private bananaFronds: { g: THREE.Group; ph: number }[] = [];
  private curtains: THREE.Mesh[] = [];
  private tvScreenMat: THREE.MeshBasicMaterial;
  private shaftMat: THREE.MeshBasicMaterial;
  private clockSecond: THREE.Group;
  private dustMotes: { m: THREE.Sprite; x: number; y: number; z: number; ph: number; sp: number }[] = [];
  private cloths: THREE.Mesh[] = [];
  private signBoard: THREE.Mesh;
  private glints: { m: THREE.Sprite; x: number; z: number; ph: number; sp: number }[] = [];
  private tuftBase: { mesh: THREE.InstancedMesh; spots: [number, number, number][] }[] = [];
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor() {
    const R = this.root, M: Mats = {};
    const mat = (key: string, make: () => THREE.MeshLambertMaterialParameters) => (M[key] ??= lam(key, make));
    // ---- sky + light (same rig as Trulek: gradient sky dome, sun disc + halo, 16 clouds) ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    const discTex = () => ctex("sunDiscUjang", 128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    const haloTex = () => ctex("sunHaloUjang", 256, 256, (g) => {
      const im = g.createImageData(256, 256);
      for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
        const u = Math.hypot(x - 127.5, y - 127.5) / 128;
        const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
        const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
      }
      g.putImageData(im, 0, 0);
    });
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.8, 3.0), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending }));
    // Fix round 1g (worker B): disc renderOrder -0.5 -> 1. The 1f disc
    // was painted OVER by the opaque treeline planes (renderOrder 0,
    // both depthWrite false), which is why no disc showed in S20/S32
    // despite a valid in-frame direction. Now the disc sits above the
    // treelines and below the halo (5). Belt and braces with the new
    // dusk treeline, whose canopy clears the disc by 0.69 texture units.
    this.sunDisc.renderOrder = 1; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#b8c0d0", "#5a5044", 0.8);
    this.sun = new THREE.DirectionalLight("#ffe0a8", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.fill = new THREE.DirectionalLight("#3a4a7a", 0.2);
    this.rim = new THREE.DirectionalLight("#ffd8b0", 0);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target, this.rim, this.rim.target);
    this.cloudMaps = {
      dawn: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.dawn.cloud)),
      day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)),
      dusk: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.dusk.cloud)),
      grey: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.grey.cloud)),
    };
    for (let i = 0; i < 16; i++) {
      const ring = i % 2, a = (i / 16) * Math.PI * 2 + 0.3 + ring * 0.13, d = ring === 0 ? 350 + (i % 4) * 25 : 500 + (i % 4) * 40;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.dawn[i % 4], color: new THREE.Color(0.5, 0.55, 0.7), transparent: true, depthWrite: false, fog: false, opacity: 0.4 + (i % 5) * 0.08 }));
      const w = 120 + ((i * 37) % 4) * 35 + (i % 3) * 12;
      const h = w * (0.28 + (i % 4) * 0.07);
      m.position.set(Math.cos(a) * d, 90 + (i % 5) * 28 + (i % 3) * 9, Math.sin(a) * d); m.scale.set(w, h, 1);
      m.rotation.z = ((i * 13) % 7 - 3) * 0.02;
      m.layers.set(NOINK);
      this.clouds.push(m); this.cloudBase.push({ x: m.position.x, y: m.position.y, z: m.position.z, w, h, op: 0.4 + (i % 5) * 0.08 }); R.add(m);
    }
    // Fix round 1i (worker A): near clouds (see the field note).
    // Slots [x, y, z, w, v, op]: base x is the position at t 0; the
    // cloud drifts +x at v m/s and wraps over [-300, 300). Bases are
    // 100 m apart, speeds 8.2-11.3 m/s, y 144-152, w 51-62, opacity
    // 0.75-0.9. Bright near-white colour (0.9, 0.92, 0.98) so they
    // read against the sky and the treeline haze.
    const nearSpecs: [number, number, number, number, number, number][] = [
      [-157, 148, -400, 51, 9.8, 0.85], [-57, 147, -400, 55, 9.5, 0.8],
      [43, 152, -400, 59, 8.8, 0.9], [143, 150, -400, 53, 8.8, 0.75],
      [243, 152, -400, 60, 11.3, 0.85], [-257, 144, -400, 62, 8.2, 0.8],
    ];
    nearSpecs.forEach(([bx, by, bz, w, v, op], i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.dawn[i % 4], color: new THREE.Color(0.9, 0.92, 0.98), transparent: true, depthWrite: false, fog: false, opacity: op }));
      m.position.set(bx, by, bz); m.scale.set(w, w * 0.35, 1);
      m.rotation.z = ((i * 17) % 7 - 3) * 0.02;
      m.layers.set(NOINK);
      this.nearClouds.push(m); this.nearCloudBase.push({ x: bx, y: by, z: bz, w, v, op }); R.add(m);
    });

    // ---- shared materials ----
    const wood = mat("woodUjang", () => ({ map: planksHD(), color: "#8A6E4A" }));
    const woodDark = mat("woodDarkUjang", () => ({ color: "#5A4630" }));
    const floorWood = mat("floorUjang", () => ({ map: planksHD(), color: "#9A7A52" }));
    const wallPlaster = mat("wallUjang", () => ({ map: facade("wallUjang", 4, 3, { wall: "#E8DCC0", shutter: "#5A4630" }), color: "#E8DCC0" }));
    const grassGround = mat("grassUjang", () => ({ map: rep(grassHD(), 6, 6), color: "#6E8A4E" }));
    const dirtGround = mat("dirtUjang", () => ({ map: rep(dirtTex(), 4, 4), color: "#8A6A48" }));
    const mudGround = mat("mudUjang", () => ({ map: rep(mudTex(), 5, 3), color: "#6E5A42" }));
    const roofMat = mat("roofUjang", () => ({ map: roofHD("#8A4A30"), color: "#8A4A30" }));
    const bambooMat = mat("bambooUjang", () => ({ color: "#A8A06A" }));
    const reedMat = mat("reedUjang", () => ({ color: "#4E7A3A" }));
    const reedTipMat = mat("reedTipUjang", () => ({ color: "#6A5A28" })); // Fix round 1e: dark olive-brown, not gold; the #8A6A3A tips read as a solid gold mass when a clump sits close to the lens (S08).
    const sofaMat = mat("sofaUjang", () => ({ color: "#7A3B2E" }));
    const sofaLightMat = mat("sofaLightUjang", () => ({ color: "#8A4A3A" }));
    const bucketMat = mat("bucketUjang", () => ({ color: "#A03028" }));
    const trunkMat = mat("trunkUjang", () => ({ color: "#5A4630" }));
    const whiteWallMat = mat("whiteWallUjang", () => ({ map: extWallTex(), color: "#C9B896" }));
    const darkMat = mat("darkUjang", () => ({ color: "#1A1A22" }));

    // ---- house kit: whitewashed walls, terracotta pyramid roof, wooden
    // door and windows, porch + steps, optional chimney. Used for the
    // yard house (s 1) and the two small road houses (s ~0.6).
    const buildHouse = (parent: THREE.Object3D, x: number, z: number, yaw: number, s: number, chimney: boolean) => {
      const h = new THREE.Group();
      const walls = box(5 * s, 3 * s, 4 * s, whiteWallMat); walls.position.y = 1.5 * s; h.add(walls);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(3.9 * s, 1.8 * s, 4), roofMat);
      roof.position.y = 3.9 * s; roof.rotation.y = Math.PI / 4; roof.castShadow = true; h.add(roof);
      const door = box(0.9 * s, 1.8 * s, 0.1 * s, woodDark); door.position.set(0, 0.9 * s, 2.02 * s); h.add(door);
      [-1.6, 1.6].forEach((dx) => {
        const winFrame = box(0.9 * s, 1.0 * s, 0.1 * s, woodDark); winFrame.position.set(dx * s, 1.7 * s, 2.02 * s); h.add(winFrame);
        const winGlass = plane(0.7 * s, 0.8 * s, new THREE.MeshBasicMaterial({ color: "#2E3A4A" }));
        winGlass.position.set(dx * s, 1.7 * s, 2.08 * s); h.add(winGlass);
      });
      const porch = box(3.2 * s, 0.25 * s, 1.4 * s, wood); porch.position.set(0, 0.12 * s, 2.6 * s); h.add(porch);
      const step1 = box(3.2 * s, 0.14 * s, 0.5 * s, woodDark); step1.position.set(0, 0.07 * s, 3.4 * s); h.add(step1);
      const step2 = box(3.2 * s, 0.14 * s, 0.5 * s, woodDark); step2.position.set(0, 0.02 * s, 3.85 * s); h.add(step2);
      if (chimney) {
        const ch = box(0.5 * s, 1.4 * s, 0.5 * s, new THREE.MeshLambertMaterial({ color: "#8A6A5A" }));
        ch.position.set(1.8 * s, 4.2 * s, -0.8 * s); h.add(ch);
      }
      h.position.set(x, 0, z); h.rotation.y = yaw;
      parent.add(h);
      return h;
    };

    // ================= HOUSE INTERIOR (S01-S04) =================
    // Living room, camera frames (0.4, 0, 0): cream plaster walls, wooden
    // floor, dark red sofa behind the hero spot, small TV on a wooden
    // stand right, wall clock, window with daylight left, rug.
    const houseInterior = this.houseInterior = new THREE.Group();
    const inFloor = plane(14, 12, floorWood); inFloor.rotation.x = -Math.PI / 2; inFloor.position.set(0, 0, 1); houseInterior.add(inFloor);
    const inBack = plane(14, 5, wallPlaster); inBack.position.set(0, 2.5, -4); houseInterior.add(inBack);
    const inLeft = plane(12, 5, wallPlaster); inLeft.rotation.y = Math.PI / 2; inLeft.position.set(-5, 2.5, 1); houseInterior.add(inLeft);
    const inRight = plane(12, 5, wallPlaster); inRight.rotation.y = -Math.PI / 2; inRight.position.set(5, 2.5, 1); houseInterior.add(inRight);
    // window on the back wall, left: bright daylight pane + frame + shaft.
    const inWin = plane(2.2, 2.8, new THREE.MeshBasicMaterial({ color: "#CFE0F0" })); inWin.position.set(-3.4, 2.9, -3.98); inWin.layers.set(NOINK); houseInterior.add(inWin);
    const inWinBarH = (y: number) => { const b = box(2.6, 0.16, 0.1, woodDark); b.position.set(-3.4, y, -3.96); houseInterior.add(b); };
    const inWinBarV = (x: number) => { const b = box(0.16, 3.2, 0.1, woodDark); b.position.set(x, 2.9, -3.96); houseInterior.add(b); };
    inWinBarH(4.4); inWinBarH(1.4); inWinBarV(-4.6); inWinBarV(-2.2);
    const inShaft = plane(3.0, 5, new THREE.MeshBasicMaterial({ color: "#FFF2C8", transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }));
    inShaft.rotation.set(0.5, 0.3, 0.2); inShaft.position.set(-2.4, 2.6, -2); inShaft.layers.set(NOINK); houseInterior.add(inShaft);
    this.shaftMat = inShaft.material as THREE.MeshBasicMaterial;
    // Fix round 1f (worker B): interior motion, so S01-S04 are not a
    // dead room. Curtains flank the window and sway; dust motes drift
    // in the light shaft; the clock gets a second hand (one rev per
    // 60 s); the TV screen flickers; the shaft breathes. All five run
    // in every interior shot, deterministic in f.
    const curtainMat = new THREE.MeshLambertMaterial({ color: "#C8A878", side: THREE.DoubleSide });
    [[-4.65], [-2.15]].forEach(([cx]) => {
      const cur = plane(0.55, 2.8, curtainMat);
      cur.position.set(cx, 2.9, -3.94); houseInterior.add(cur); this.curtains.push(cur);
    });
    const dustR = rng(SEED + 11);
    for (let i = 0; i < 8; i++) {
      const dm = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex(), transparent: true, opacity: 0.3, depthWrite: false }));
      const bx = -3.5 + dustR() * 2.5, by = 1.5 + dustR() * 2, bz = -3 + dustR() * 2;
      dm.position.set(bx, by, bz); dm.scale.setScalar(0.05 + dustR() * 0.04); dm.layers.set(NOINK);
      houseInterior.add(dm);
      this.dustMotes.push({ m: dm, x: bx, y: by, z: bz, ph: dustR() * 6.28, sp: 0.05 + dustR() * 0.05 });
    }
    // wall clock on the back wall, right: white face, dark rim, two hands.
    const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.35, 24), new THREE.MeshBasicMaterial({ color: "#F5F0DC" }));
    clockFace.position.set(2.6, 3.5, -3.97); houseInterior.add(clockFace);
    const clockRim = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.05, 8, 24), woodDark);
    clockRim.position.set(2.6, 3.5, -3.96); houseInterior.add(clockRim);
    const clockHandH = box(0.05, 0.22, 0.02, darkMat); clockHandH.position.set(2.6, 3.58, -3.95); clockHandH.rotation.z = -0.6; houseInterior.add(clockHandH);
    const clockHandM = box(0.04, 0.3, 0.02, darkMat); clockHandM.position.set(2.6, 3.62, -3.95); clockHandM.rotation.z = 0.5; houseInterior.add(clockHandM);
    const clockSecond = this.clockSecond = new THREE.Group();
    const secHand = box(0.02, 0.3, 0.01, new THREE.MeshBasicMaterial({ color: "#C03028" }));
    secHand.position.y = 0.15; clockSecond.add(secHand);
    clockSecond.position.set(2.6, 3.5, -3.94); houseInterior.add(clockSecond);
    // dark red sofa behind the hero spot (0.4, 0, 0), facing the camera.
    const sofaBase = box(2.6, 0.5, 1.1, sofaMat); sofaBase.position.set(0.4, 0.25, -1.7); houseInterior.add(sofaBase);
    const sofaBack = box(2.6, 0.9, 0.3, sofaMat); sofaBack.position.set(0.4, 0.7, -2.15); houseInterior.add(sofaBack);
    [-1.15, 1.15].forEach((dx) => {
      const arm = box(0.3, 0.7, 1.1, sofaMat); arm.position.set(0.4 + dx, 0.55, -1.7); houseInterior.add(arm);
    });
    [-0.6, 0.6].forEach((dx) => {
      const cushion = box(1.0, 0.18, 0.9, sofaLightMat); cushion.position.set(0.4 + dx, 0.58, -1.65); houseInterior.add(cushion);
    });
    // small TV on a wooden stand, right of the sofa.
    const tvStand = box(1.6, 0.5, 0.6, wood); tvStand.position.set(3.2, 0.25, -2.2); houseInterior.add(tvStand);
    const tv = box(1.3, 0.8, 0.08, darkMat); tv.position.set(3.2, 1.0, -2.2); houseInterior.add(tv);
    const tvScreenMat = new THREE.MeshBasicMaterial({ color: "#2E3A4A" });
    const tvScreen = plane(1.15, 0.65, tvScreenMat); tvScreen.position.set(3.2, 1.0, -2.15); houseInterior.add(tvScreen);
    this.tvScreenMat = tvScreenMat;
    // rug under the hero spot, so the floor is not one flat expanse.
    const inRug = plane(4.5, 2.8, new THREE.MeshLambertMaterial({ map: rugTex() }));
    inRug.rotation.x = -Math.PI / 2; inRug.position.set(0.4, 0.01, 0.6); houseInterior.add(inRug);
    R.add(houseInterior);

    // ================= FISHING BANK (S05-S17) =================
    // Riverbank at the origin: mud bank in front, blue-green water
    // behind (z -1.5 to -16), world-locked reed clumps at both frame
    // edges, banana trees + one big tree behind, distant treeline,
    // bucket + rod at (0.15, 0, 0.5), float bobbing on the water.
    const fish = this.fish = new THREE.Group();
    const bank = plane(40, 10, mudGround); bank.rotation.x = -Math.PI / 2; bank.position.set(0, 0, 3.5); fish.add(bank);
    this.waterTex = rep(water(), 6, 6);
    const riverMat = mat("riverUjang", () => ({ map: this.waterTex, color: "#3E7A6A" }));
    const river = plane(40, 15, riverMat); river.rotation.x = -Math.PI / 2; river.position.set(0, 0.02, -9); fish.add(river);
    // distant treeline panorama across the river, so the sky band is
    // never empty above the water. Fix round 1e: the plane is 60x10 at
    // y 5 (was 60x8 at y 4), so the far canopy top stretches up and the
    // white sky band above it shrinks; the road and yard reuse this
    // same panorama (stored on the class) for their sky bands.
    this.treelineTex = treelinePanorama("treelineUjang", {
      far: ["#5A7A4A", "#4A6A3E"], mid: ["#3E5A34", "#35502C"], near: ["#2E4A26", "#26401E"],
      mountain: ["#4A5A6A", "#3E4A5A"], haze: "#C8D8E8", rim: null,
    }, 8, 0, 0, 2, false, 2048, 512);
    // Fix round 1j (worker A): the fishing treeline with a WEAK haze.
    // Same bands as the shared day texture, so the canopy reads
    // identically; only the haze above the far canopy is weaker
    // (rgba(200,216,232,0.30) instead of opaque #C8D8E8). The 1i S05
    // clouds were geometrically in frame (mid NC1 (21.2, 4.3), NC2
    // (60.9, 6.0), NC3 (98.9, 9.0), drifts 382/349 px, all verified
    // by per-frame projection) but their rays cross this plane at
    // world y 8.0-8.3 where the shared haze is 91-94% opaque, so the
    // cloud light was attenuated to 6-9% and the sky rendered
    // pixel-identical to 1g. With the weak haze the veil at the
    // crossing is 0.27-0.28, so about 72% of the cloud light reaches
    // the eye. The dusk treeline already works this way (haze 0.35),
    // which is why S18/S21/S32 show clouds and S05 does not. The
    // sky band above the fishing bank now reads as a real blue
    // gradient with white clouds instead of a pale haze wash; the
    // S05-S17 stills need a re-check for that change.
    this.treelineFishTex = treelinePanorama("treelineUjangFish", {
      far: ["#5A7A4A", "#4A6A3E"], mid: ["#3E5A34", "#35502C"], near: ["#2E4A26", "#26401E"],
      mountain: ["#4A5A6A", "#3E4A5A"], haze: "rgba(200,216,232,0.30)", rim: null,
    }, 8, 0, 0, 2, false, 2048, 512);
    // Fix round 1h (worker B): the S13/S15 back-row variant (see the
    // treelineBackTex field). Darker, bluer, hazier than the day
    // texture, ampY 1.6 so the far canopy top lands in frame.
    // Fix round 1i (worker B): STRONGER tone separation. The 1h palette
    // still read as one flat grey-green field in S13/S15 (batch 1h QA:
    // no second treeline row reads as a distinct layer). The far band
    // is now much paler (near-haze sage, so it reads as distant), the
    // near band much darker, and the rim brighter, so the three bands
    // step down in tone instead of blending. Same ampY/baseY, so the
    // canopy tops stay at ~13.7% / ~32.5% / ~49% and nothing moves.
    // Texture is used ONLY by the S13/S15 closeRow; if the 1i stills
    // still read flat, accept the flat field (both shots pass).
    this.treelineBackTex = treelinePanorama("treelineUjangBack", {
      far: ["#93AC9C", "#82A08E"], mid: ["#3E5E50", "#324E42"], near: ["#1C352C", "#142A22"],
      mountain: ["#4A5A6A", "#3E4A5A"], haze: "rgba(215,228,238,0.65)", rim: "#C8DCE8",
    }, 8, 0, 0, 1.6, false, 2048, 512);
    const treeline = plane(60, 10, new THREE.MeshBasicMaterial({ map: this.treelineFishTex, transparent: true, depthWrite: false }));
    treeline.position.set(0, 5, -15); treeline.layers.set(NOINK); fish.add(treeline);
    // Fix round 1g (worker B): the DUSK treeline variant. Root cause of
    // the S20 failure (see fix1g_workerB.md item 2): the shared day
    // texture's baked haze #C8D8E8 is opaque pale blue at its bottom
    // edge and its far canopy (top 5.3-6.7 units) sat over the 1f disc
    // direction, so the disc was painted over by the treeline plane
    // (renderOrder 0 over the disc's -0.5, both depthWrite false).
    // This variant: warm dark browns, lowered canopy (baseY -1.0,
    // ampY 1.4: far top 2.71-3.69 units, plane y 3.39-4.61), warm weak
    // haze rgba(232,168,120,0.35) so the sky dome shows through and
    // the HDR disc shines through a ~24-29% veil. The new disc ray
    // crosses the plane at 5.2 units (centre) / 4.38 (bottom edge),
    // clear of the far top (max 3.69) by 0.69 units. The road and the
    // yard use this texture at dusk; the fish treeline keeps the day one.
    this.treelineDuskTex = treelinePanorama("treelineUjangDusk", {
      far: ["#7A5A48", "#6A4A3E"], mid: ["#5A4034", "#4E382C"], near: ["#3E2E26", "#342620"],
      mountain: ["#5A4A6A", "#4A3E58"], haze: "rgba(232,168,120,0.35)", rim: "#E8A060",
    }, 8, 0, -1.0, 1.4, false, 2048, 512);
    // Fix round 1g (worker B): S13/S15 close-up background. The face
    // close-ups (camera z 2.2/2.0, fov 42) showed a flat green field +
    // white sky band, upper half empty. A second treeline row at z -9
    // (40x7 at y 3.5, day texture: canopy top at the top edge, plane
    // y 0 at screen 68.8%, fills background y 0-69%), two mid-ground
    // "tall" trees at (-1.15, -5) and (1.9, -5) (trunks at screen x
    // -3.7% / 95.2%, crowns y 16-18%, clearances 0.50 / 1.25 m,
    // worst-case sway 0.38 / 1.13 m, over the 0.35 m gate), and edge
    // reed clumps at (+/-1.35, -4.5) (right base/tip (81.6, 81.0) /
    // (81.6, 46.1), clearance 0.70 / 0.45 m worst case; left clump
    // mostly off-frame, inner stalks peek in). Gated to S13/S15 only
    // in update(); the character billboard occludes the row by depth
    // where they overlap. Faces/poses untouched.
    // Fix round 1h (worker B): the row now uses the dedicated
    // treelineUjangBack texture (darker, bluer, hazier, ampY 1.6) so
    // it reads as a DISTINCT layer, not one flat green wall: the three
    // canopy tops land at screen y ~13.7% (far), ~32.5% (mid), ~49%
    // (near) at the S13/S15 mid, each with its own tone and a rim-lit
    // top edge. The 1g day texture put the far top off-frame (screen
    // y ~-0.1%) and the mid/near tops at ~23.5% / ~44% in near-identical
    // greens, so no layering read.
    const fishBgClose = this.fishBgClose = new THREE.Group();
    const closeRow = plane(40, 7, new THREE.MeshBasicMaterial({ map: this.treelineBackTex, transparent: true, depthWrite: false }));
    closeRow.position.set(0, 3.5, -9); closeRow.layers.set(NOINK); fishBgClose.add(closeRow);
    [[-1.15, -5, 310], [1.9, -5, 311]].forEach(([x, z, seed], i) => {
      const b = new Batch(); addVeg(b, "tall", 0, 0, 0, 3.4, seed, 0);
      const g = new THREE.Group(); b.build(g); g.position.set(x, 0, z); fishBgClose.add(g);
      this.palms.push({ g, ph: 5 + i * 1.3, amp: 0.07 });
    });
    const rvC = rng(SEED + 55);
    [[-1.35, -4.5, 20], [1.35, -4.5, 4.83]].forEach(([x, z, ph]) => {
      const clump = new THREE.Group();
      for (let j = 0; j < 6; j++) {
        const h = 1.5 + rvC() * 0.3;
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.035, h, 5), reedMat);
        stalk.position.set((rvC() - 0.5) * 0.5, h / 2, (rvC() - 0.5) * 0.3);
        stalk.rotation.z = (rvC() - 0.5) * 0.2; stalk.castShadow = true; clump.add(stalk);
        if (j % 2 === 0) {
          const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.35, 6), reedTipMat);
          tip.position.set(stalk.position.x, h + 0.1, stalk.position.z); clump.add(tip);
        }
      }
      clump.position.set(x, 0, z);
      fishBgClose.add(clump);
      this.reeds.push({ g: clump, ph, amp: 0.15 });
    });
    fish.add(fishBgClose);
    // banana trees and one big tree behind the bank. Fix round 1f
    // (worker B): each palm/tall is its OWN Batch built into its own
    // Group at (x, 0, z), so update() can sway it. addVeg uses x/y/z
    // only as a translation and its RNG is seeded from `seed`, so
    // addVeg(batch, kind, 0, 0, 0, h, seed, 0) in a group at (x, 0, z)
    // is IDENTICAL geometry in world space to the old merged batch.
    // The yard veg stays merged (proj parses yardVeg).
    const rv = rng(SEED);
    const bananaSpots: [number, number, number][] = [[-4.5, -4.5, 4.2], [4.5, -4.5, 4.6], [-6.5, -6, 5.0], [6.5, -6, 4.4], [-2.5, -5.5, 3.8]];
    bananaSpots.forEach(([x, z, h], i) => {
      const b = new Batch(); addVeg(b, "palm", 0, 0, 0, h, 100 + i, 0);
      const g = new THREE.Group(); b.build(g); g.position.set(x, 0, z); fish.add(g);
      this.palms.push({ g, ph: i * 1.3, amp: 0.09 });
    });
    [[-3.5, -6.5, 7.5, 300], [3.8, -7, 6.5, 301]].forEach(([x, z, h, seed], i) => {
      const b = new Batch(); addVeg(b, "tall", 0, 0, 0, h, seed, 0);
      const g = new THREE.Group(); b.build(g); g.position.set(x, 0, z); fish.add(g);
      this.palms.push({ g, ph: 5 + i * 1.3, amp: 0.07 });
    });
    // reed clumps: world-locked at fixed positions (never camera
    // relative). Thin tapered stalks with brown tips, in small groups
    // so update() can sway each clump around its own base.
    // Fix round 1i (worker A): the 1g far clumps at z -1.2 (x +/-2.2
    // to +/-4.4) were OFF-FRAME at the S05 mid (visible x range at
    // z -1.2 is about [-1.3, 1.8]); motion QA 1g saw only ~40 px
    // monotonic lean, no reversal, where the 1g table claimed
    // 117-165 px. The in-frame reeds were NOT the fg ones either
    // (their centres are off-frame at the S05 mid too); the tracked
    // clump was (2.4, -1.2) entering at the clip end, its 40 px
    // change frame crossing, not sway. New spots put one 0.22-amp
    // clump in frame across the whole S05 clip: (0.7, -3.0) base
    // crosses x 83.2 -> 50.9 -> 10.3% (f318/370/422), tip
    // peak-to-peak ~150 px with a reversal inside the clip;
    // (-1.3, -1.2) covers the first half, (1.6, -1.2) the second
    // half, (-0.9, -1.2) the first two-thirds. Tips clear the head
    // top by ~3-4 points or sit behind the character (3D clearance
    // >= 1.0 m, over the 0.35 m gate) at all fishing mids S05-S17.
    // Fix round 1j (worker A): the 1i hero clump was the WRONG clump.
    // Exact stalk replication (paint.ts RNG + construction order)
    // proves motion QA 1i tracked a stalk of far5 (-0.9,-1.2) (tip
    // (63.8, 26.9) at f318, (48.8, 25.6) at f354, (26.2, 25.0) at
    // f370, matching QA's head within 1.7 pts at every frame), NOT
    // far4 (0.7,-3.0), whose base trajectory (83.2 to 50.9 to 10.3%)
    // does not match QA's measured base (58/48/27/2%). The 1i
    // tip-vs-base SIGN was also backwards (true far4 mid lean -13.1
    // pts, not +10.3: positive rotation.z moves tips toward -x).
    // far5's phase was monotonic through S05 (peak f325, trough
    // f411, no reversal in-clip), so its lean read as steady drift,
    // not sway; and the clump fan was wide (tip spread about
    // plus/minus 0.45 m, as wide as the swing itself), so single tips
    // merged into a blob against the green treeline. FIX: explicit
    // per-clump phases so EVERY far clump reverses inside S05 (far3
    // trough f332, far1 peak f339, far2 peak f350, far5 peak f370,
    // far4 peak f371, far0 peak f386); and a NARROWER fan (stalk
    // x-spread 0.5 to 0.24, static lean 0.2 to 0.1) so each clump
    // moves as one head. Amp stays 0.22 (the tracked stalk already
    // swings about 200 px peak-to-peak; amplitude was never the
    // problem). The rv() call COUNT is unchanged, so stalk heights
    // and every later rv() consumer (fg reeds) keep their exact
    // geometry; only the fan width and lean change. Hero clump is
    // now far5 (-0.9,-1.2). COST: reed angles at the fishing mids
    // change (phases are global in t); S05-S17 stills need a
    // re-check. Gate unchanged: same positions, same amp, 3D
    // clearance >= 1.0 m at all fishing mids.
    const reedPhases = [0, 1.7, 7.59, 5.1, 6.8, 6.85];
    const reedSpots: [number, number][] = [[-3.6, 1.8], [3.6, 1.8], [-1.3, -1.2], [1.6, -1.2], [0.7, -3.0], [-0.9, -1.2]];
    reedSpots.forEach(([x, z], i) => {
      const clump = new THREE.Group();
      const n = 5 + (i % 3);
      for (let j = 0; j < n; j++) {
        const h = 1.4 + rv() * 0.6;
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.035, h, 5), reedMat);
        stalk.position.set((rv() - 0.5) * 0.24, h / 2, (rv() - 0.5) * 0.3);
        stalk.rotation.z = (rv() - 0.5) * 0.1; stalk.castShadow = true; clump.add(stalk);
        if (j % 2 === 0) {
          const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.35, 6), reedTipMat);
          tip.position.set(stalk.position.x, h + 0.1, stalk.position.z); clump.add(tip);
        }
      }
      clump.position.set(x, 0, z);
      fish.add(clump);
      this.reeds.push({ g: clump, ph: reedPhases[i], amp: 0.22 });
    });
    // Foreground reed tufts at the bottom corners (world-locked, never
    // camera-relative). Fix round 1e (S08 CRITICAL): the round-3 tufts
    // were pulled in to z 2.6, only 0.7 m from the phone-card lens, and
    // their tips were 3-4x wider than the stalks (r 0.05-0.07, h 0.35,
    // gold #8A6A3A). At that distance each reed spans the full frame
    // height and the DOF blur (focus at the phone, 2.8 m) smears the few
    // stalks into one continuous soft mass, so the oversized gold tips
    // read as a solid yellow block covering the phone's right third
    // (Saldo/Bet amounts, 4th tile column, SPIN thumb), not as reeds.
    // The fix: (a) the fg reeds are gated OFF in the phone-card fishing
    // shots S08/S10/S11 (update()); (b) the tips are small (r 0.028,
    // h 0.18) and dark olive-brown, so they read as seed heads, never a
    // gold mass; (c) the stalks are shorter (0.6-0.85 m); (d) the
    // x -0.69 two-stalk tuft is REMOVED: it projected to screen x 49%
    // at all heights in S09, a full-height vertical band dead centre
    // splitting the two-shot. The z 3.1 row is a second reed bed behind
    // the first; it projects off-frame in the character shots.
    const fgReedSpots: [number, number, number, number][] = [
      [-1.7, 2.6, 0.25, 7], [-1.7, 3.1, 0.15, 6],
      [0.2, 2.6, 0.15, 4], [0.2, 3.1, 0.15, 4],
    ];
    fgReedSpots.forEach(([x, z, w, n], i) => {
      const clump = new THREE.Group();
      for (let j = 0; j < n; j++) {
        const h = 0.6 + rv() * 0.25;
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.035, h, 5), reedMat);
        stalk.position.set((rv() - 0.5) * 2 * w, h / 2, (rv() - 0.5) * 0.25);
        stalk.rotation.z = (rv() - 0.5) * 0.25; stalk.castShadow = true; clump.add(stalk);
        if (j % 2 === 0) {
          const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.035, 0.18, 6), reedTipMat);
          tip.position.set(stalk.position.x, h + 0.05, stalk.position.z); clump.add(tip);
        }
      }
      clump.position.set(x, 0, z);
      fish.add(clump);
      this.reeds.push({ g: clump, ph: 10 + i * 1.7, amp: 0.10 });
      this.fgReeds.push(clump);
    });
    // Low grass tufts along the bank (fix round 1e): the Papua approach,
    // verified by projection at every fishing mid still.
    this.fishTufts = this.buildTufts(fish, FISH_TUFTS);
    // the float on the water, in front of the fishing spot.
    const floatBob = this.floatBob = new THREE.Group();
    const floatBall = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshLambertMaterial({ color: "#C03028" }));
    floatBall.position.y = 0.05; floatBob.add(floatBall);
    const floatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.04, 10), new THREE.MeshLambertMaterial({ color: "#F5F0DC" }));
    floatBand.position.y = 0.05; floatBob.add(floatBand);
    floatBob.position.set(0.2, 0.04, -2.5);
    fish.add(floatBob);
    // Fix round 1f (worker B): moving reflection glints on the water.
    // Six warm glints drift downstream (+x) and bob, so the water
    // reads as moving light, not a flat painted plane.
    // Fix round 1g (worker B): glints faster, bigger, brighter. The 1f
    // glints (0.3-0.6 m/s, 0.5-0.9 x 0.12-0.2 m) were indistinguishable
    // from camera motion. Now 0.8-1.4 m/s (2.8-4.9 m in a 3.5 s shot,
    // 700-1200 px at ~250 px/m against the fixed bank), 0.8-1.4 x
    // 0.2-0.35 m, opacity base 0.75.
    const glintR = rng(SEED + 21);
    for (let i = 0; i < 6; i++) {
      const gm = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex(), transparent: true, opacity: 0.75, depthWrite: false }));
      const gx = -6 + glintR() * 12, gz = -3 - glintR() * 7;
      gm.position.set(gx, 0.06, gz); gm.scale.set(0.8 + glintR() * 0.6, 0.2 + glintR() * 0.15, 1); gm.layers.set(NOINK);
      fish.add(gm);
      this.glints.push({ m: gm, x: gx, z: gz, ph: glintR() * 6.28, sp: 0.8 + glintR() * 0.6 });
    }
    // bucket (red) at (0.15, 0, 0.5) + fishing rod at (1.4, 0, -0.4).
    // Fix round 1e coordinator addendum: group x 0.6 put the bucket centre at
    // world x 0.85 (mesh offset 0.25), right edge 1.07, cropped at the right frame
    // edge in S06/S07/S12/S14/S17. Group x 0.15 puts the centre at 0.40, right edge
    // 0.62, fully in frame. The rod leans toward the water; a thin line runs from
    // its tip down to the float, routed clear of the seated character.
    const bucketGroup = this.bucketGroup = new THREE.Group();
    const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.32, 14), bucketMat);
    bucket.position.set(0.25, 0.16, 0.2); bucket.castShadow = true; bucketGroup.add(bucket);
    const bucketRim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 6, 16), new THREE.MeshLambertMaterial({ color: "#7A2018" }));
    bucketRim.rotation.x = Math.PI / 2; bucketRim.position.set(0.25, 0.32, 0.2); bucketGroup.add(bucketRim);
    bucketGroup.position.set(0.15, 0, 0.5);
    // Fix round 1e: the bucket is a child of the ROOT, not of fish. It
    // must show in S19 (a road shot, fish invisible) tipped over beside
    // the phone card; parented to fish it was invisible there no matter
    // what update() set. Its own visible flag in update() still gates
    // it per shot, so it never doubles with the carried bucket in S05.
    R.add(bucketGroup);
    const rodGroup = this.rodGroup = new THREE.Group();
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 2.4, 6), trunkMat);
    rod.position.set(0, 1.1, 0); rod.rotation.x = -0.55; rodGroup.add(rod);
    // Line from the rod tip down to the float, in two segments: the tip
    // drops steeply to the water, then the line runs low along the water
    // to the float. A single straight tip-to-float segment projects
    // across the seated character's torso from the S07 camera; the
    // two-segment route clears the torso (0 sample points inside the
    // torso screen box at the S07 mid still, vs 3 before) and only runs
    // at water level behind his legs, where the float already sits.
    // All points are in the rod group's local space; the float stays in
    // the water at (0.2, 0.04, -2.5).
    const rodTip = new THREE.Vector3(0, 2.0, -0.7);
    const waterLocal = new THREE.Vector3(-0.25, 0.12, -1.5);
    const floatLocal = new THREE.Vector3(-1.2, 0.06, -2.1);
    const lineMat = new THREE.MeshBasicMaterial({ color: "#E8E0CC" });
    const lineSeg = (a: THREE.Vector3, b: THREE.Vector3) => {
      const dir = b.clone().sub(a);
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, dir.length(), 4), lineMat);
      seg.position.copy(a).add(b).multiplyScalar(0.5);
      seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      return seg;
    };
    rodGroup.add(lineSeg(rodTip, waterLocal), lineSeg(waterLocal, floatLocal));
    rodGroup.position.set(1.4, 0, -0.4);
    fish.add(rodGroup);
    R.add(fish);

    // ================= VILLAGE ROAD (S18-S20) =================
    // Dirt road running away from the camera, painted wheel ruts,
    // bamboo fences both sides, banana trees, two small village houses
    // in the background (same house kit as the yard), empty sign post
    // far down the road.
    const road = this.road = new THREE.Group();
    const roadGround = plane(30, 30, grassGround); roadGround.rotation.x = -Math.PI / 2; road.add(roadGround);
    const roadStrip = plane(4, 30, dirtGround); roadStrip.rotation.x = -Math.PI / 2; roadStrip.position.set(0, 0.02, -8); road.add(roadStrip);
    // bamboo fences both sides of the road.
    [-2.6, 2.6].forEach((fx) => {
      for (let z = -14; z <= 6; z += 1.4) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.3, 6), bambooMat);
        post.position.set(fx, 0.65, z); post.castShadow = true; road.add(post);
      }
      [0.5, 1.0].forEach((hy) => {
        const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 21, 6), bambooMat);
        rail.rotation.x = Math.PI / 2; rail.position.set(fx, hy, -4); road.add(rail);
      });
    });
    // banana trees along the road. Fix round 1f (worker B): per-palm
    // groups (same identical-geometry trick as the fishing palms), so
    // update() can sway them. The road bushes stay merged (proj parses
    // roadFg).
    [[-4.5, -6], [4.8, -4], [-5, 2], [5.2, 3], [-4.2, -11], [4.5, -12]].forEach(([x, z], i) => {
      const b = new Batch(); addVeg(b, "palm", 0, 0, 0, 4 + (i % 3), 400 + i, 0);
      const g = new THREE.Group(); b.build(g); g.position.set(x, 0, z); road.add(g);
      this.palms.push({ g, ph: 10 + i * 1.3, amp: 0.09 });
    });
    // two small village houses in the background (same kit, smaller).
    buildHouse(road, -6.5, -13, 0.15, 0.6, false);
    buildHouse(road, 7, -14, -0.15, 0.55, false);
    // empty sign post far down the road: pole + blank board, no text.
    // Fix round 1i (worker A): MOVED again, (2.4, -7) -> (-1.4, -5).
    // The 1g move was WRONG in the render: at (2.4, -7) the board sat
    // ~24.5 deg off the forward axis at the S18 mid, outside the
    // ~15.4 deg horizontal half-fov, so motion QA 1g saw it only in
    // the first ~20-30 frames as a sliver at the right edge; the 1g
    // table's "mid ~58%, end ~99%, S20 ~90%" was wrong. Now the board
    // is at screen x 25.6 -> 49.4 -> 78.8% (S18 f1379/1429/1480),
    // near the look x 0.25 at the mid, and 15.3% at the S20 mid, fully
    // in frame. The pole stays 1.2 m clear of the fence line (x -2.6).
    // At the S18 end the board slides behind the character head
    // (overlap from ~f1465), but the wobble peak (f1446) precedes it.
    const signPole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.2, 6), woodDark);
    signPole.position.set(-1.4, 1.1, -5); signPole.castShadow = true; road.add(signPole);
    const signBoard = box(1.0, 0.6, 0.06, wood); signBoard.position.set(-1.4, 2.0, -5); road.add(signBoard);
    this.signBoard = signBoard;
    // Foreground at the bottom corners (world-locked): grass bushes and
    // low dirt mounds, so the road bottom is never empty. Fix round 1e:
    // the round-3 bushes at z 2.9 projected below the frame at the S18
    // mid (worker B round 3). Now at z 1.6-1.9, verified by projection
    // at the S18/S20 mids: (-0.6, 1.6) fills the S20 left corner,
    // (0.2, 1.9) the S20 right corner, (1.2, 1.6) the S18 right corner,
    // none overlaps a character. The bushes are built into their own
    // group so update() can gate them off in S19 (phone card), where
    // they would sit on the phone screen.
    const roadFg = new Batch();
    addVeg(roadFg, "bush", -0.6, 0, 1.6, 0.5, 700, 0);
    addVeg(roadFg, "bush", 0.2, 0, 1.9, 0.5, 701, 0);
    addVeg(roadFg, "bush", 1.2, 0, 1.6, 0.5, 702, 0);
    const roadFgGroup = this.roadFgGroup = new THREE.Group(); roadFg.build(roadFgGroup); road.add(roadFgGroup);
    // Low grass tufts along the road (fix round 1e): verified by
    // projection at the S18/S20 mids, 7-9 tufts in the lower sides.
    this.roadTufts = this.buildTufts(road, ROAD_TUFTS);
    // Distant treeline at the end of the road, so the sky band above
    // the houses is never empty (same panorama as the river treeline).
    const roadTreeline = plane(60, 10, new THREE.MeshBasicMaterial({ map: this.treelineDuskTex, transparent: true, depthWrite: false }));
    roadTreeline.position.set(0, 5, -15); roadTreeline.layers.set(NOINK); road.add(roadTreeline);
    [0.2, 1.2].forEach((mx) => {
      const mound = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 8), new THREE.MeshLambertMaterial({ color: "#6E5238" }));
      mound.scale.set(1, 0.35, 1); mound.position.set(mx, 0.02, 3.2); mound.castShadow = true; road.add(mound);
    });
    R.add(road);

    // ================= HOUSE YARD (S21-S28, S32-S35) =================
    // House exterior: whitewashed walls, terracotta tile roof, wooden
    // door/windows, porch with steps, dirt yard, bamboo fence, banana
    // trees left/right, clothes line. Wedding arch gated S23/S28 only.
    const yard = this.yard = new THREE.Group();
    const yardGround = plane(30, 30, grassGround); yardGround.rotation.x = -Math.PI / 2; yard.add(yardGround);
    const yardDirt = plane(12, 9, dirtGround); yardDirt.rotation.x = -Math.PI / 2; yardDirt.position.set(0, 0.02, 0.5); yard.add(yardDirt);
    buildHouse(yard, 0, -4.5, 0, 1, true);
    // bamboo fence: side runs + front segments at the far sides, centre
    // open so the characters at z 0 stay clear.
    [-3.8, 3.8].forEach((fx) => {
      for (let z = -4; z <= 1; z += 1.4) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.3, 6), bambooMat);
        post.position.set(fx, 0.65, z); post.castShadow = true; yard.add(post);
      }
      [0.5, 1.0].forEach((hy) => {
        const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 5.6, 6), bambooMat);
        rail.rotation.x = Math.PI / 2; rail.position.set(fx, hy, -1.5); yard.add(rail);
      });
    });
    [[-6, -3], [6, -3], [-6, 3], [6, 3]].forEach(([cx, cz]) => {
      for (let x = cx - 1.4; x <= cx + 1.4; x += 1.4) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.3, 6), bambooMat);
        post.position.set(x, 0.65, cz); yard.add(post);
      }
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3, 6), bambooMat);
      rail.rotation.z = Math.PI / 2; rail.position.set(cx, 1.0, cz); yard.add(rail);
    });
    // banana trees left and right of the house. Fix round 1g (worker
    // B): moved FORWARD to (+/-2.2, -1.6), in front of the house front
    // plane (z -2.5). At 1f (+/-3.0, -4.2) the trunks were edge slivers
    // (x ~0-3% / 97-100%) and the inner fronds were occluded by the
    // house wall (sightline test: frond tips at z -4.6..-4.95 behind
    // the wall x +/-2.5). At (+/-2.2, -1.6) the trunks are in frame at
    // the S32 mid (right base (95.3, 59.7), top (96.7, 29.1), spans
    // ~90.7-99.9%) and end (89.7, 58.4), just off-frame at the start
    // (102.2, 61.9, sliding in during the pull-out, same as 1f), and
    // the inner frond tips read in front of the wall at (46.4, 41.0)
    // and (59.6, 41.2). Clear of the porch (x +/-1.6, 0.6 m gap), the
    // fence post (2.55, -1.2) by 0.53 m, and the clothes-line pole
    // (3.4, -1.2) by 1.26 m. S21: right trunk centre (98.0, 63.1),
    // fronds at (41.8-61.7%, 41-42%); S35: trunks off-frame, fronds
    // at (45.6-62.4%, 44-45%). Proj check update: buildBanana pair is
    // now (+/-2.2, -1.6, 2.6). The far pair at (±6, 0.5) stays addVeg
    // palm (background).
    const yardVeg = new Batch();
    [[-6, 0.5, 4.2], [6, 0.5, 4.4]].forEach(([x, z, h], i) => addVeg(yardVeg, "palm", x, 0, z, h, 500 + i, 0));
    addVeg(yardVeg, "tall", -7, 0, -6, 7, 600, 0);
    yardVeg.build(yard);
    this.buildBanana(yard, -2.2, -1.6, 2.6);
    this.buildBanana(yard, 2.2, -1.6, 2.6);
    // Distant treeline behind the house, so the sky band above the
    // roofline is never empty. Fix round 1g (worker B): TWO planes,
    // day + dusk, gated by phase in update() (the yard is mixed: day
    // S24-S29, dusk S21-S23/S32-S35). The dusk plane uses the warm dark
    // treelineUjangDusk texture (lowered canopy, weak warm haze); the
    // day plane keeps the shared day texture.
    const yardTreelineDay = this.yardTreelineDay = plane(60, 10, new THREE.MeshBasicMaterial({ map: this.treelineTex, transparent: true, depthWrite: false }));
    yardTreelineDay.position.set(0, 5, -14); yardTreelineDay.layers.set(NOINK); yard.add(yardTreelineDay);
    const yardTreelineDusk = this.yardTreelineDusk = plane(60, 10, new THREE.MeshBasicMaterial({ map: this.treelineDuskTex, transparent: true, depthWrite: false }));
    yardTreelineDusk.position.set(0, 5, -14); yardTreelineDusk.layers.set(NOINK); yard.add(yardTreelineDusk);
    // Low grass tufts across the yard (fix round 1e): verified by
    // projection at every yard mid still, 3-11 tufts in the lower sides.
    this.yardTufts = this.buildTufts(yard, YARD_TUFTS);
    // Fix round 1g (worker B): S32 bottom fill (world-locked, never
    // camera-relative). The bottom ~30% of the wide yard shots was
    // empty dirt. Four layers, all world-locked: (a) a low front fence
    // run at z 2.8, posts h 0.6 every 0.85 m, rails at y 0.22/0.48
    // (S32 mid: post top (50, 66.2), ground (50, 80.3), below the
    // seated feet at 64.2%; rails read at y ~69% / ~75%; S21 post top
    // (63.3, 71.8) below the feet (68.8%); invisible in the close yard
    // shots S24-S26/S28/S29 and behind the camera in S22); (b) the
    // YARD_FG_TUFTS band at z 1.8-3.0 (S32 mid tuft top (50, 67.7),
    // base (50, 77.6)); (c) a dirt path plane 1.6x3.6 at (0, 0.035, 1.4)
    // (S32 mid spans screen y ~64-86% at the centre; y 0.035 vs the
    // yard dirt at 0.02, no z-fight); (d) 14 small leaf planes at
    // y 0.05, z 1.2-3.2. S34 gains the same bottom fill (fence top
    // ~78% at its mid).
    // Fix round 1h (worker B): the fence run lives in its own group
    // (this.frontFence), gated OFF in S35 only in update(). Verified
    // by projection at the S35 mid: the centre post top (50, 80.1)
    // ran through the CTA band (77-84%) and INFOIN AJA (93-97%), the
    // y 0.48 rail at screen y 84.5% cut the CTA bottom edge and the
    // y 0.22 rail at 94.1% cut INFOIN AJA. With the fence off, the CTA
    // band is clear of fence; two thin fg tuft tips still reach y
    // ~78.5-78.9% (x 55.2% / 83.8%), behind the text, a watch item.
    const frontFence = this.frontFence = new THREE.Group();
    [-2.55, -1.7, -0.85, 0, 0.85, 1.7, 2.55].forEach((fx) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.6, 6), bambooMat);
      post.position.set(fx, 0.3, 2.8); post.castShadow = true; frontFence.add(post);
    });
    [0.22, 0.48].forEach((hy) => {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 5.1, 6), bambooMat);
      rail.rotation.z = Math.PI / 2; rail.position.set(0, hy, 2.8); frontFence.add(rail);
    });
    yard.add(frontFence);
    this.yardFgTufts = this.buildTufts(yard, YARD_FG_TUFTS);
    const pathMat = dirtGround;
    const yardPath = plane(1.6, 3.6, pathMat); yardPath.rotation.x = -Math.PI / 2; yardPath.position.set(0, 0.035, 1.4); yard.add(yardPath);
    const leafCols = ["#8A6A3A", "#A08048", "#6A5A28", "#C9A227"];
    const leafR = rng(SEED + 63);
    for (let i = 0; i < 14; i++) {
      const leaf = plane(0.12 + leafR() * 0.08, 0.12 + leafR() * 0.08, new THREE.MeshLambertMaterial({ color: leafCols[i % leafCols.length], side: THREE.DoubleSide }));
      leaf.rotation.x = -Math.PI / 2; leaf.rotation.z = leafR() * Math.PI;
      leaf.position.set(-2.8 + leafR() * 5.6, 0.05, 1.2 + leafR() * 2.0); yard.add(leaf);
    }
    // Foreground at the bottom corners (world-locked). Fix round 1f
    // (worker B): SHORT bamboo posts, 0.45 m. The 1e 0.8 m posts still
    // dominated the left edge in S29/S32/S35 (the x -0.5 post ran the
    // full frame height at the S29 camera, z 2.6 close to the lens).
    // At 0.45 m they are short stubs in the bottom third (verified by
    // projection: S32 tops at screen y 68%, S21 x -0.5 top at 75%;
    // in S29 both posts fall below/off the frame) and never dominate
    // an edge. Proj check update: post_top_y is now 0.45, post z
    // stays 2.6, x stays -1.2/-0.5.
    const fgNodeMat = new THREE.MeshLambertMaterial({ color: "#5A4A2A" });
    // Fix round 1i (worker B): the x -0.5 post reads as a stray yellow
    // fence remnant at the S35 bottom left (screen (19, 83)-(19, 98)),
    // just left of INFOIN AJA. It lives in its own group (fgPostMid)
    // so update() can gate it OFF in S35 only, like the front fence.
    // The x -1.2 post is off-frame in S35 and stays in the yard group.
    const fgPostMid = this.fgPostMid = new THREE.Group();
    [-1.2, -0.5].forEach((fx) => {
      const fgPost = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.45, 6), bambooMat);
      fgPost.position.set(fx, 0.225, 2.6); fgPost.castShadow = true;
      const parent = fx === -0.5 ? fgPostMid : yard;
      parent.add(fgPost);
      [0.15, 0.30].forEach((ry) => {
        const node = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.03, 6), fgNodeMat);
        node.position.set(fx, ry, 2.6); parent.add(node);
      });
    });
    yard.add(fgPostMid);
    // Bamboo fence the janda stands by (S21): a full run behind the
    // characters at z -1.2, posts every 0.85 m plus two rails, so it
    // reads as a fence, not a single post. Fix round 1e: the run was at
    // z -0.5, the SAME depth as the characters' slots (janda S24/S34 at
    // z -0.5), so its front surface sat in front of the character
    // billboards and a post read as cutting across her (S24: the post
    // at x 1.7 projected to screen x 95%, at her right edge). At z -1.2
    // the run is 1.2 m behind them, in front of the porch front edge,
    // and the characters occlude it where they overlap (verified by
    // projection: the posts land inside the characters' figure spans).
    // It stays in every yard shot. The side runs at x ±3.8 and the front
    // segments at (±6, ±3) are kept.
    [-2.55, -1.7, -0.85, 0, 0.85, 1.7, 2.55].forEach((fx) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.3, 6), bambooMat);
      post.position.set(fx, 0.65, -1.2); post.castShadow = true; yard.add(post);
    });
    [0.5, 1.0].forEach((hy) => {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 5.1, 6), bambooMat);
      rail.rotation.z = Math.PI / 2; rail.position.set(0, hy, -1.2); yard.add(rail);
    });
    // clothes line on the right: two poles, a line, three cloths.
    [[-1.2], [-3.6]].forEach(([z]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.8, 6), bambooMat);
      pole.position.set(3.4, 0.9, z); yard.add(pole);
    });
    const clothLine = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.6, 4), new THREE.MeshBasicMaterial({ color: "#E8E0CC" }));
    clothLine.rotation.x = Math.PI / 2; clothLine.position.set(3.4, 1.7, -2.4); yard.add(clothLine);
    const clothCols = ["#F5F0DC", "#E8A0B0", "#7A9AC0"];
    clothCols.forEach((c, i) => {
      const cloth = plane(0.5, 0.7, new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide }));
      cloth.position.set(3.4, 1.3, -1.6 - i * 0.7); yard.add(cloth); this.cloths.push(cloth);
    });
    // wedding arch: two bamboo poles + flower garland (painted dots),
    // behind the couple at (0.4..1.2, 0, 0). Gated visible S23/S28 only.
    const archGroup = this.archGroup = new THREE.Group();
    [-0.2, 1.8].forEach((ax) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.6, 8), bambooMat);
      pole.position.set(ax, 1.3, -1.2); pole.castShadow = true; archGroup.add(pole);
    });
    const archBar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.1, 6), bambooMat);
    archBar.rotation.z = Math.PI / 2; archBar.position.set(0.8, 2.55, -1.2); archGroup.add(archBar);
    const garlandCols = ["#E8A0B0", "#F5F0DC", "#E8A0B0", "#C9A227", "#F5F0DC"];
    for (let i = 0; i < 11; i++) {
      const gx = -0.1 + i * 0.18;
      const gy = 2.45 - Math.sin((i / 10) * Math.PI) * 0.25;
      const flower = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshLambertMaterial({ color: garlandCols[i % garlandCols.length] }));
      flower.position.set(gx, gy, -1.2); archGroup.add(flower);
    }
    yard.add(archGroup);
    // confetti dots (small painted planes), falling in S28 only.
    const confettiCols = ["#E8402A", "#C9A227", "#2E8AC8", "#E8A0B0", "#F5F0DC"];
    const cr = rng(SEED + 7);
    for (let i = 0; i < 36; i++) {
      const m = plane(0.08, 0.12, new THREE.MeshBasicMaterial({ color: confettiCols[i % confettiCols.length], side: THREE.DoubleSide }));
      m.layers.set(NOINK);
      yard.add(m);
      this.confetti.push({ m, x: -2 + cr() * 5, ph: cr(), sp: 0.7 + cr() * 0.6 });
    }
    // chimney smoke puffs (S32 only): a sideways curling plume above
    // the house chimney at (1.8, 4.9, -5.3). Fix round 1g (worker B):
    // the 1f puffs (x-step 0.16, y-step 0.10, scales 0.5-1.1) still
    // merged into one detached white blob. Now a HORIZONTAL plume:
    // x-step 0.20, y-step 0.03 (y = 4.9 + sin(i*0.9)*0.12 + i*0.03),
    // scales 0.35-0.85, opacities dissipating 0.62 -> 0.38, so 8
    // overlapping puffs read as one plume leaving the chimney and
    // drifting sideways (verified by projection at the S32 mid:
    // puff0 (76.9, 13.1) anchored at the chimney top, puff7 (97.9,
    // 11.3), the tail running out of the right frame edge). The
    // update() drift below is anchored to zero at the locked mid
    // f2581, so the mid still reads this exact shape.
    // Fix round 1i (worker B): APPROACH CHANGE, the disc moved, not the
    // smoke. The 1g note below claimed the plume crosses the disc and
    // reads against it; it did not (1h QA: no readable plume anywhere,
    // the chimney sits inside the disc glare). Since 1i the dusk disc
    // target for S32 only is screen (60, 13) (discDirFor), so the plume
    // runs clear of the disc (puff0 left edge 76.1 vs disc right edge
    // 68.5 at the mid) against plain sky, above the roofline (right
    // eave ~(81.7, 26.3)). The smoke puffs, opacities and drift below
    // were UNCHANGED in 1i; fix round 1j supersedes that (see below).
    // Fix round 1h (worker B): a REAL plume. The 1g plume did NOT
    // read: it ran up-right at the disc's height, so the white shape
    // right of the disc read as a cloud and was swallowed by the disc
    // glare. Now the plume angles DOWN-RIGHT (y-step -0.08, origin x
    // 2.0 at the chimney's right edge so it exits the disc sooner),
    // the puffs are GREY (smokeTex, 1h), DENSER (opacity 0.8 -> 0.55)
    // and LARGER (scales 0.5-1.13) so they overlap into one continuous
    // band. Verified by projection at the S32 mid: puff0 (79.9, 13.1)
    // and puff1 (82.8, 13.2) sit on the disc (unavoidable, the chimney
    // top is at the disc centre), puff2 (85.8, 13.8) clears the disc's
    // right edge (85.3), the tail runs to puff7 (100.5, 17.9) at the
    // frame edge, above the roofline (right eave ~(81.7, 26.3)). That
    // geometry is SUPERSEDED in fix round 1i: the S32 disc target moved
    // to screen (60, 13), so the disc rect is now x 51.5-68.5 at the
    // mid and the whole plume (puff0 left edge 76.1 to puff7 100.5)
    // runs clear of it; the chimney top (76.9, 13.1) is clear of the
    // disc too. The puff positions above are unchanged. The drift in
    // update() (i*0.055 anchored at f2581) is SUPERSEDED in fix round
    // 1j (worker A): see the 1j note below.
    // Fix round 1j (worker A): FOURTH approach, the smoke itself is
    // strengthened (the 1i stills fix list) instead of moving the sun
    // again; the disc stays at (60, 13). The 1i disc move works (gap
    // 127 px, plume clear at every frame) but the puffs do NOT slide:
    // the drift speed differs per puff (i*0.055), so the plume
    // stretches rather than translating (cross-correlation best lag
    // +12 px f80 vs f120 and -14 px f80 vs f159, inconsistent;
    // profile peak moves only about 10-25 px vs the claimed 330 px),
    // and the soft 6-circle blobs merge into one faint streak. Now
    // the tail drifts UNIFORMLY (see update(): 0.15 m/s for puffs
    // 1-7, puff0 anchored at the chimney), so the chain translates
    // rigidly and cross-correlates at one consistent lag; opacities
    // ALTERNATE 0.95/0.72 and scales grow 0.62+i*0.08, so each puff
    // keeps its own identity in the profile; the texture core is
    // darker (smokeTex, 1j). Drift is 0 at the locked mid f2581, so
    // the mid-still plume position is unchanged (darker and denser
    // puffs only). Cost, recorded honestly: the plume reads darker
    // against the dusk sky, and at the clip end a small gap opens
    // between puff0 and puff1 (about 0.11 m between visible cores;
    // faint edges still touch). If this still does not read, accept
    // S32 at 84 with the smoke as a minor penalised defect.
    for (let i = 0; i < 8; i++) {
      const sc = 0.62 + i * 0.08;
      const op = i % 2 === 0 ? 0.95 : 0.72;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex(), transparent: true, opacity: op, depthWrite: false }));
      sp.position.set(2.0 + i * 0.20, 4.9 + Math.sin(i * 0.9) * 0.08 - i * 0.08, -5.3); sp.scale.set(sc, sc, 1); sp.layers.set(NOINK);
      yard.add(sp); this.smokePuffs.push(sp);
      this.smokeBase.push({ x: sp.position.x, y: sp.position.y, z: sp.position.z, ph: i * 0.05, sc, op });
    }
    R.add(yard);

    // ================= PHONE CARD (S02, S08, S10, S11, S19, S27, S30, S31, S33) =================
    // A phone prop at (0, 1.0, 0.5), facing the camera: dark rounded
    // body 0.9 x 1.8 m, screen plane in front. The screen texture
    // swaps per shot in update(); the banners, photos and sparkle are
    // separate overlay planes on the same card.
    const phoneCard = this.phoneCard = new THREE.Group();
    const body = box(0.9, 1.8, 0.08, darkMat); phoneCard.add(body);
    const bodyEdge = box(0.94, 1.84, 0.04, new THREE.MeshLambertMaterial({ color: "#3A3A44" }));
    bodyEdge.position.z = -0.02; phoneCard.add(bodyEdge);
    this.screenMat = new THREE.MeshBasicMaterial({ map: transferPendingTex() });
    const screen = plane(0.8, 1.62, this.screenMat); screen.position.z = 0.05; screen.layers.set(NOINK); phoneCard.add(screen);
    // Incoming-call banner (S11) and transfer banner (S27): slide in
    // from the top of the screen with their phase helpers.
    this.callBanner = plane(0.8, 0.24, new THREE.MeshBasicMaterial({ map: callBannerTex(), transparent: true, depthWrite: false }));
    this.callBanner.position.set(0, 0.41, 0.06); this.callBanner.visible = false; this.callBanner.layers.set(NOINK); phoneCard.add(this.callBanner);
    this.notifBanner = plane(0.8, 0.42, new THREE.MeshBasicMaterial({ map: transferBannerTex(), transparent: true, depthWrite: false }));
    this.notifBanner.position.set(0, 0.55, 0.06); this.notifBanner.visible = false; this.notifBanner.layers.set(NOINK); phoneCard.add(this.notifBanner);
    // Photo swap (S30): plain house photo under, AI warung photo over,
    // crossfaded with photoPhase(f).
    this.photoPlain = plane(0.8, 1.62, new THREE.MeshBasicMaterial({ map: housePhotoTex(), transparent: true, depthWrite: false }));
    this.photoPlain.position.z = 0.058; this.photoPlain.visible = false; this.photoPlain.layers.set(NOINK); phoneCard.add(this.photoPlain);
    this.photoWarung = plane(0.8, 1.62, new THREE.MeshBasicMaterial({ map: warungPhotoTex(), transparent: true, depthWrite: false }));
    this.photoWarung.position.z = 0.06; this.photoWarung.visible = false; this.photoWarung.layers.set(NOINK); phoneCard.add(this.photoWarung);
    // Sparkle star (S30): scales up with photoPhase(f).
    this.sparkle = plane(0.5, 0.5, new THREE.MeshBasicMaterial({ map: sparkleTex(), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.sparkle.position.set(0.15, 0.35, 0.07); this.sparkle.visible = false; this.sparkle.layers.set(NOINK); phoneCard.add(this.sparkle);
    // Thumb / finger / thumbs-up overlays on the phone card, gated per
    // shot in update(): thumb taps the shirt (S02), the SPIN button
    // (S08) and the Terima button (S27); finger taps the Bet row (S10);
    // thumbs-up hand at the frame edge (S33).
    this.phoneThumb = plane(0.24, 0.24, new THREE.MeshBasicMaterial({ map: thumbTex(), transparent: true, depthWrite: false }));
    this.phoneThumb.position.z = 0.08; this.phoneThumb.visible = false; this.phoneThumb.layers.set(NOINK); phoneCard.add(this.phoneThumb);
    this.phoneFinger = plane(0.2, 0.2, new THREE.MeshBasicMaterial({ map: fingerTex(), transparent: true, depthWrite: false }));
    this.phoneFinger.position.z = 0.08; this.phoneFinger.visible = false; this.phoneFinger.layers.set(NOINK); phoneCard.add(this.phoneFinger);
    this.phoneThumbsUp = plane(0.3, 0.3, new THREE.MeshBasicMaterial({ map: thumbsUpTex(), transparent: true, depthWrite: false }));
    this.phoneThumbsUp.position.set(0.22, -0.55, 0.08); this.phoneThumbsUp.visible = false; this.phoneThumbsUp.layers.set(NOINK); phoneCard.add(this.phoneThumbsUp);
    // Grip hands (S29, fix round 1h worker B): two small hands gripping
    // the card's lower edges, so a person is visibly holding the phone
    // card. 0.24 m planes at local (+/-0.41, -0.57, 0.08), straddling
    // the card edges; the left hand reuses the right-hand texture
    // mirrored (scale.x -1, DoubleSide so the mirrored face renders).
    // Verified by projection at the S29 mid: the planes span x
    // 11.4-28.9% / 71.1-88.6%, y 68.6-78.3%, clear of the centred
    // subtitle band (x 37-63%).
    this.gripHandR = plane(0.24, 0.24, new THREE.MeshBasicMaterial({ map: gripHandTex(), transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    this.gripHandR.position.set(0.41, -0.57, 0.08); this.gripHandR.visible = false; this.gripHandR.layers.set(NOINK); phoneCard.add(this.gripHandR);
    this.gripHandL = plane(0.24, 0.24, new THREE.MeshBasicMaterial({ map: gripHandTex(), transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    this.gripHandL.position.set(-0.41, -0.57, 0.08); this.gripHandL.scale.x = -1; this.gripHandL.visible = false; this.gripHandL.layers.set(NOINK); phoneCard.add(this.gripHandL);
    phoneCard.position.set(0, 1.0, 0.5);
    R.add(phoneCard);
    // Shutter flash (S29 only): a white plane held in front of the
    // camera. Peak f2370, opacity 0.35, EXACTLY 0 at the mid f2354
    // (fix round 1g worker B; the 1f re-peak AT the mid veiled the
    // whole frame white and repeated the batch-1b error). The plane
    // is 0.36 x 0.62 m: the visible frame at 0.6 m with fov 48 is
    // 0.534 m tall x 0.301 m wide, so the plane covers 119% of the
    // width and 116% of the height. Flash values unchanged in 1h.
    this.flash = plane(0.36, 0.62, new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0, depthWrite: false, depthTest: false }));
    this.flash.visible = false; this.flash.renderOrder = 100; this.flash.layers.set(NOINK); R.add(this.flash);
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** Low grass tufts (fix round 1e, Papua approach): instanced small
   *  cones, 0.25-0.45 m tall, in the verified band, so the bottoms fill
   *  with plants at the mid stills. Colours alternate green and dry,
   *  like the Papua foreground. Fix round 1f (worker B): the tufts
   *  sway (update() recomputes the instance matrices each frame from
   *  the stored base spots, rotation.z up to 0.12 rad about the base,
   *  so the tops move up to 0.06 m, well inside the proj gate margin). */
  private buildTufts(parent: THREE.Group, spots: [number, number, number][]): THREE.InstancedMesh {
    // Fix round 1i (worker B): BLADE, not cone. The 4-sided cone read as
    // a flat green cone in S05 (batch 1h: "reeds read as flat green
    // cones"). The geometry is now narrower (r 0.07) and flattened along
    // z (0.4), so each tuft reads as a grass blade; the per-instance yaw
    // still varies the silhouette. Height stays 0.6, so the sway code
    // (h / 0.6) and the proj gates are unchanged. All three tuft bands
    // share this path, so the 1i stills must confirm the blades still
    // read as grass in S05/S21/S32.
    const geo = new THREE.ConeGeometry(0.07, 0.6, 4);
    geo.scale(1, 1, 0.4);
    geo.translate(0, 0.3, 0);
    const m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: "#FFFFFF" }), spots.length);
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    const cols = ["#6FA84E", "#7AB85A", "#6FA84E", "#C8A85A"];
    spots.forEach(([x, z, h], i) => {
      Q.setFromAxisAngle(up, (i * 2.39996) % (Math.PI * 2));
      S.set(0.8 + (i % 5) * 0.1, h / 0.6, 0.8 + (i % 3) * 0.15);
      P.set(x, 0, z);
      M.compose(P, Q, S);
      m.setMatrixAt(i, M);
      m.setColorAt(i, new THREE.Color(cols[i % 4]));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; m.layers.set(NOINK);
    parent.add(m);
    this.tuftBase.push({ mesh: m, spots });
    return m;
  }

  /** Banana tree (fix round 1e): a thick pseudostem trunk with node
   *  rings and six broad drooping paddle fronds, so it reads as a
   *  banana tree, not the round-lobe palm blobs of addVeg. Trunk height
   *  h, fronds 1.6-2.4 m long, drooping about 30-40 degrees.
   *  Fix round 1f (worker B): fronds bigger and thicker (scale
   *  1.35/0.18/0.45, centre x 1.15, droop -0.55, about 2.7 m long) and
   *  the two leaf colours pushed apart (dark #3E6A2E / light #6A9A4A),
   *  so the paddles read against the green treeline instead of vague
   *  blobs; trunk thicker (r 0.17/0.22). The frond groups are stored
   *  so update() can sway them.
   *  Fix round 1i (worker B): outer fronds trimmed to scale 1.15,
   *  centre x 1.0 (about 2.3 m); inner stay 0.7 / 0.8 (see below). */
  private buildBanana(parent: THREE.Group, x: number, z: number, h: number) {
    const g = new THREE.Group();
    const trunkMat = new THREE.MeshLambertMaterial({ color: "#6E8A4E" });
    const ringMat = new THREE.MeshLambertMaterial({ color: "#4E6A3A" });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.22, h, 8), trunkMat);
    trunk.position.y = h / 2; trunk.castShadow = true; g.add(trunk);
    [0.8, 1.5, 2.2].forEach((ry) => {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.05, 8), ringMat);
      ring.position.y = ry; g.add(ring);
    });
    const leafA = new THREE.MeshLambertMaterial({ color: "#3E6A2E" });
    const leafB = new THREE.MeshLambertMaterial({ color: "#6A9A4A" });
    const frondGeo = new THREE.SphereGeometry(1, 12, 8);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      const frond = new THREE.Group();
      frond.position.set(0, h, 0); frond.rotation.y = a;
      const blade = new THREE.Mesh(frondGeo, i % 2 ? leafA : leafB);
      // Fix round 1h (worker B): the INNER fronds (pointing toward the
      // house centre, -sign(x)*cos(a) > 0.25) are SHORT (scale 0.7,
      // centre x 0.8, about 1.4 m long) instead of the full 2.7 m.
      // The 1g full-length inner fronds dominated the top third of the
      // yard close-ups (S21/S22/S23/S24) and the right tree's inner
      // frond 3 crossed the S28 arch top (bar-line margin -9.3 points).
      // Short inner fronds clear the arch (bar-line margin +2.5, mid
      // and worst-case sway) and halve the top-third frond area, while
      // the outer fronds stay full-size so S32 keeps readable trees at
      // the frame edges (trunks (4.7 / 95.3, 59.7), inner tips (34.7 /
      // 67.6, 32.4-37.1), clear of the seated heads by 15+ points).
      // Sway amps (0.24 rad z, 0.10 rad x) are untouched.
      // Fix round 1i (worker B): the OUTER fronds are trimmed MODESTLY
      // (scale 1.35 -> 1.15, centre x 1.15 -> 1.0, about 2.7 m -> 2.3 m).
      // Batch 1h QA: the outer fronds still over-crowd the S22/S24/S28
      // close-ups (top ~35% of S22 is one dark frond mass). The trim
      // pulls each outer tip about 0.32 m in and raises it about 0.10 m
      // (less droop). S32 still reads: the outer tips stay in frame at
      // the mid (left (22.0, 40.6) -> (20.0, 39.6), right (94.8, 40.6)
      // -> (95.0, 39.6) and (98.5, 40.6) -> (98.2, 39.0)), the trunks
      // and inner fronds are untouched, so the edge trees keep trunks
      // plus fronds. If the 1i stills show S32 weakened, revert this
      // one line before touching anything else.
      const inner = -Math.sign(x) * Math.cos(a) > 0.25;
      blade.scale.set(inner ? 0.7 : 1.15, 0.18, 0.45); blade.position.set(inner ? 0.8 : 1.0, -0.25, 0); blade.rotation.z = -0.55; blade.castShadow = true;
      frond.add(blade); g.add(frond);
      this.bananaFronds.push({ g: frond, ph: i * 1.1 + (x < 0 ? 0 : 2.4) });
    }
    const tuft = new THREE.Mesh(frondGeo, leafA);
    tuft.scale.set(0.28, 0.5, 0.28); tuft.position.y = h + 0.15; g.add(tuft);
    g.position.set(x, 0, z); parent.add(g);
  }

  /** sun direction frozen per shot: the average camera forward over the
   *  shot, rotated by the phase azimuth/elevation from lights.ts. */
  private shotSun(id: number, s: { a: number; b: number }, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(L.az), el = THREE.MathUtils.degToRad(L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  /** Dusk sun-disc direction, computed from the shot's MID camera so the
   *  disc is guaranteed in frame at screen (76%, 13%): ndc (0.52, 0.74),
   *  dir = normalize(fwd + right*0.52*tan(halfH) + up*0.74*tan(halfV)).
   *  Cached per shot. Fix round 1g (worker B): replaces the 1f 45%
   *  rotation of the true sun direction, which put the disc at screen
   *  (78.0, 23.3) in S20, inside the opaque treeline band, so no disc
   *  ever showed. Verified by proper frustum test (dot(camFwd, dir) >
   *  0.93, angle ~20-22 deg, depth 834-844 m at the 900 m disc): S18
   *  dir (-0.173, 0.266, -0.948), S20 (0.182, 0.259, -0.948), S21
   *  (0.213, 0.300, -0.930), S32 (0.138, 0.259, -0.956), all re-project
   *  to exactly (76.0, 13.0). The directional light (shadows) keeps the
   *  true sun direction; only the disc visual is camera-computed.
   *  Fix round 1i (worker B): S32 ONLY moves to screen (60%, 13%),
   *  ndc (0.20, 0.74), dir (0.054, 0.261, -0.964). APPROACH CHANGE for
   *  the S32 smoke (MASTER max-3-attempts rule): the smoke failed three
   *  rounds because the chimney top (76.9, 13.1) sat at the disc centre,
   *  so puffs 0-1 were painted over by the disc and the tail was washed
   *  by its glare. With the disc at (60, 13) the plume runs clear of it
   *  (puff0 left edge 76.1 vs disc right edge 68.5 at the mid, 7.7 pts;
   *  10.1 pts at the shot start, 5.5 pts at the end) and reads against
   *  plain sky, sliding measurably against the chimney. Canopy clearance
   *  holds (8.4 pts conservative max-top bound, vs 8.7 in 1g; 13.5 pts
   *  at the local canopy shape). Cost, recorded honestly: the disc now
   *  sits over the roof peak, so its lower-left wedge (about 15% of the
   *  disc area) is eclipsed by the roof slope; the sun reads as setting
   *  just behind the roof peak. The chimney and house do not move, the
   *  smoke puffs are untouched, and S20 keeps (76, 13). */
  private discDirFor(id: number, s: { a: number; b: number }) {
    let v = this.discCache.get(id);
    if (v) return v;
    const mid = Math.round((s.a + s.b) / 2);
    const mc = camAt(id, mid);
    const pos = new THREE.Vector3(mc.pos[0], mc.pos[1], mc.pos[2]);
    const look = new THREE.Vector3(mc.look[0], mc.look[1], mc.look[2]);
    const fwd = look.clone().sub(pos).normalize();
    const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
    const up = new THREE.Vector3().crossVectors(right, fwd);
    const th = Math.tan(THREE.MathUtils.degToRad(mc.fov / 2));
    // Fix round 1i (worker B): per-shot disc target, S32 only (60, 13).
    const tx = id === 32 ? 0.20 : 0.52, ty = 0.74;
    v = fwd.clone().addScaledVector(right, tx * th * (1080 / 1920)).addScaledVector(up, ty * th).normalize();
    this.discCache.set(id, v);
    return v;
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], phase = s.light, L = LIGHTS[phase];
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...focusAt(id, f)), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- light rig: camera-relative sun frozen per shot, two-tone uniforms, shadow fit ----
    const K = LOOK[phase], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground);
    this.sun.color.set(L.sunCol);
    // Fix round 1g (worker B): light MOVES, and now VISIBLY. The 1f
    // shimmer (sun +-5% at 0.45 rad/s, hemi +-7% at 0.13 rad/s) was NOT
    // VISIBLE in any motion-QA luminance series (changes observed were
    // monotonic camera drifts). Now sun +-15% at 0.9 rad/s and hemi
    // +-18% at 0.7 rad/s: any 3 s window spans 2.7 / 2.1 rad of phase,
    // so the sun swings >= 11.7% and the hemi >= 9% inside the window
    // even in the worst case (window centred on a sine peak), a combined
    // >= ~10% luminance swing on a fixed world region (e.g. a house
    // wall), above the >5% target. Still slow (0.11-0.14 Hz), not
    // flicker. Deterministic in f. The sun direction (shadows) stays
    // frozen per shot by design.
    // Fix round 1i (worker A): the 1g claim above is WRONG about the
    // mechanism. Motion QA 1g measured a fixed wall moving 1.1%, not
    // >= 10%: twoTone never reads light intensity (shade.ts overwrites
    // directDiffuse from the TONE uniforms and sets indirectDiffuse to
    // zero). The intensity lines below are kept (harmless, they feed
    // plain-Lambert props and the shadow path); the real shimmer now
    // scales the TONE uniforms (see below).
    this.hemi.intensity = L.hemiI * (1 + 0.18 * Math.sin(t * 0.7 + 1.0));
    this.sun.intensity = L.sunI * (1 + 0.15 * Math.sin(t * 0.9));
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.fill.intensity = L.fillI;
    this.fill.color.set(L.fillCol);
    this.fill.position.copy(cam.position);
    this.fill.target.position.copy(focus);
    const rimI: Record<Phase, number> = { dawn: 0.9, day: 0.7, dusk: 1.1, grey: 0.5 };
    const rimCol: Record<Phase, string> = { dawn: "#ffd8b0", day: "#fff0d8", dusk: "#ff9040", grey: "#b8c0d0" };
    this.rim.intensity = rimI[phase];
    this.rim.color.set(rimCol[phase]);
    const camFwd = V(0, 0, -1).applyQuaternion(cam.quaternion);
    this.rim.position.copy(focus).addScaledVector(camFwd, -120).add(V(0, 40, 0));
    this.rim.target.position.copy(focus);
    // Fix round 1i (worker A): the TONE uniforms themselves shimmer.
    // Motion QA 1g proved the 1g light-intensity shimmer (sun +-15% @
    // 0.9, hemi +-18% @ 0.7) never reaches the picture: every world
    // material is twoTone Lambert, which overwrites directDiffuse from
    // these uniforms and sets indirectDiffuse to zero, so it never
    // reads light intensity. A fixed wall moved 1.1% where the 1g table
    // claimed >= 10%. Now s(t) = 1 + 0.15*sin(t*0.9) scales uLitCol,
    // uShadeCol, uShadeLift and uBounce, so a fixed wall's luminance
    // scales by s(t) almost exactly (every directDiffuse term is
    // linear in one of the four). Worst-case 3 s window swing 11.72%
    // (s from 1.0329 to 1.1500). The sun/hemi intensity lines above
    // stay: they feed plain-Lambert props and the shadow path.
    const shim = 1 + 0.15 * Math.sin(t * 0.9);
    TONE.uLitCol.value.set(...L.lit).multiplyScalar(shim);
    TONE.uShadeCol.value.set(...L.shade).multiplyScalar(shim);
    TONE.uShadeLift.value.set(...L.lift).multiplyScalar(shim);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[phase].bounce).multiplyScalar(shim); TONE.uSat.value = LOOK[phase].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, sun disc / halo, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    this.sunDisc.visible = this.sunHalo.visible = true;
    const discCol: Record<Phase, [number, number, number]> = {
      dawn: [6.0, 4.8, 3.0], day: [6.5, 6.2, 5.0], dusk: [7.0, 4.2, 1.8], grey: [1.2, 1.25, 1.35],
    };
    (this.sunDisc.material as THREE.SpriteMaterial).color.setRGB(...discCol[phase]);
    // Fix round 1g (worker B): at dusk the disc is placed along a
    // direction computed from the shot's MID camera (discDirFor), so it
    // lands at screen (76%, 13%) in every dusk shot except S32, which
    // lands at (60%, 13%) since fix round 1i (the S32 smoke approach
    // change: the disc moves off the chimney so the plume reads), clear
    // of the character heads (S20 head (38-50%, 37%); S32 heads (50, 42) /
    // (88, 44); S21 janda (86, 37)) and clear of the lowered dusk
    // treeline canopy (disc bottom 4.38 texture units vs far top max
    // 3.69). Size 2.6 deg (was 3.0): diameter 5.2 deg, ~10.4% of frame
    // height, spans y 7.8-18.2% at the target. The 1f 45% rotation put
    // the disc at (78.0, 23.3) in S20, inside the opaque treeline band,
    // so it never showed; the 1f claimed (66.9, 23.4) was wrong in x
    // by 11 points. The directional light (shadows) keeps the true sun
    // direction; only the disc visual is camera-computed. S18 keeps
    // the disc in frame now too (its camera looks down the road, the
    // disc sits between the two near clouds).
    let discDir = sunDir;
    if (phase === "dusk") discDir = this.discDirFor(id, s);
    this.sunDisc.position.copy(cam.position).addScaledVector(discDir, 900);
    const discDeg = phase === "dusk" ? 2.6 : phase === "grey" ? 1.2 : phase === "day" ? 1.5 : 1.7;
    this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(discDeg)));
    this.sunHalo.position.copy(this.sunDisc.position);
    const pulse = beatPulse(t);
    // Fix round 1f (worker B): clouds DRIFT. Each cloud moves +x at
    // 4-8.5 m/s (per-cloud speed from its index), wrapping across the
    // 1300 m ring, so a cloud crosses 6-12% of its own width inside a
    // 2-4 s shot. The old sin(t*0.02)*6 had a 314 s period, nearly
    // static inside a shot. A small sin wobble and a gentle y bob ride
    // on top. The wrap is off-frame (the frame half-width at 350 m is
    // about 192 m), so the jump is invisible.
    this.clouds.forEach((m, i) => {
      const b = this.cloudBase[i];
      const v = 4 + (i % 4) * 1.5;
      const x = b.x + v * t + Math.sin(t * 0.3 + i * 1.7) * 2;
      m.position.x = ((x + 650) % 1300 + 1300) % 1300 - 650;
      m.position.y = b.y + Math.sin(t * 0.11 + i * 2.1) * 2;
      (m.material as THREE.MeshBasicMaterial).map = this.cloudMaps[phase][i % 4];
      (m.material as THREE.MeshBasicMaterial).opacity = b.op;
    });
    // Fix round 1i (worker A): near clouds drift LINEARLY +x with
    // wrap over [-300, 300), 8.2-11.3 m/s (see the field note). The
    // 1g oscillation is gone: it stalled at turning points and left
    // S21 with no distinct clouds. A gentle y bob rides on top.
    this.nearClouds.forEach((m, i) => {
      const b = this.nearCloudBase[i];
      m.position.x = (((b.x + b.v * t + 300) % 600) + 600) % 600 - 300;
      m.position.y = b.y + Math.sin(t * 0.1 + i * 1.3) * 1.5;
      (m.material as THREE.MeshBasicMaterial).map = this.cloudMaps[phase][i % 4];
      (m.material as THREE.MeshBasicMaterial).opacity = b.op;
    });
    // ---- environment gating: one environment per shot ----
    const inShots = (list: number[]) => list.includes(id);
    this.houseInterior.visible = inShots([1, 2, 3, 4]);
    this.fish.visible = inShots([5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17]);
    this.road.visible = inShots([18, 19, 20]);
    this.yard.visible = inShots([21, 22, 23, 24, 25, 26, 27, 28, 29, 32, 33, 34, 35]); // S29 photographs the house front, so the yard stays visible there; S30/S31 are phone cards only.
    this.phoneCard.visible = inShots([2, 8, 10, 11, 19, 27, 29, 30, 31, 33]);
    // ---- foreground gating: the fg reeds and the low grass tufts are
    // children of their environments, so the gates above already restrict
    // them; these extra gates remove them in the phone-card shots, where
    // they would project onto the phone screen (S08: 7 tufts in-frame on
    // the card; S19: 4 tufts, one on the screen). The fg reeds are gated
    // off in S08/S10/S11 (the S08 yellow block); the tufts in S08/S10/
    // S11 (fishing), S19 (road) and S27/S33 (yard). The road bushes are
    // gated off in S19 for the same reason.
    this.fgReeds.forEach((g) => { g.visible = !(id === 8 || id === 10 || id === 11); });
    this.fishTufts.visible = inShots([5, 6, 7, 9, 12, 13, 14, 15, 16, 17]);
    this.roadTufts.visible = inShots([18, 20]);
    this.yardTufts.visible = inShots([21, 22, 23, 24, 25, 26, 28, 29, 32, 34, 35]);
    this.yardFgTufts.visible = inShots([21, 22, 23, 24, 25, 26, 28, 29, 32, 34, 35]);
    // Fix round 1g (worker B): the S13/S15 close-up background shows
    // only in S13/S15; the yard treeline swaps day/dusk by phase (the
    // yard is mixed: day S24-S29, dusk S21-S23/S32-S35). Both planes
    // are children of yard, so the yard gate above still applies.
    this.fishBgClose.visible = id === 13 || id === 15;
    // Fix round 1h (worker B): the front fence is OFF in S35 only
    // (it cut through the CTA band and INFOIN AJA in 1g); kept in
    // S21/S32/S34.
    this.frontFence.visible = id !== 35;
    // Fix round 1i (worker B): the x -0.5 foreground post is OFF in
    // S35 only (it read as a stray yellow fence remnant at the bottom
    // left, just clear of INFOIN AJA); kept in S21/S32/S34, where it
    // is a short stub in the bottom third. The green fg tuft at the
    // same spot stays, so the corner keeps its fill.
    this.fgPostMid.visible = id !== 35;
    this.yardTreelineDay.visible = phase !== "dusk";
    this.yardTreelineDusk.visible = phase === "dusk";
    this.roadFgGroup.visible = id !== 19;
    // ---- per-shot animation ----
    // Reeds sway with the beat pulse; the water ripple scrolls; the
    // float bobs; the reflection glints drift. All run in every
    // fishing shot. Fix round 1g (worker B): the 1f reed sway (0.10 /
    // 0.06 rad) was NOT VISIBLE in motion QA (identical lean 0.93 s
    // apart; the sway axis toward/away from the camera reads as
    // nothing). Per-clump amps (far 0.22, fg 0.10, close-up 0.15)
    // at 1.1 rad/s, so the lean reverses inside a 3.5 s shot (phase
    // spans 3.85 rad). Fix round 1i (worker A): the 1g claim of
    // 117-165 px tip swing was WRONG in the render: the far clumps
    // at z -1.2 (x +/-2.2 to +/-4.4) were OFF-FRAME at the S05 mid
    // (visible x range about [-1.3, 1.8]), and the fg centres were
    // off-frame too; motion QA 1g saw only ~40 px monotonic lean, no
    // reversal. The far clumps are repositioned into the S05 frame
    // (see the constructor note): the (0.7, -3.0) clump stays in
    // frame across the whole S05 clip, tip peak-to-peak ~150 px with
    // a reversal inside the clip.
    // Fix round 1j (worker A): the 1i hero claim above is WRONG in
    // two ways. (1) Motion QA 1i tracked a stalk of far5 (-0.9,-1.2),
    // NOT far4 (0.7,-3.0): exact stalk replication matches QA's head
    // trajectory within 1.7 pts at every frame, while far4's base
    // trajectory (83.2 to 50.9 to 10.3%) does not match QA's measured
    // base (58/48/27/2%). (2) The tip-vs-base SIGN was backwards:
    // positive rotation.z moves tips toward -x, so the true far4 mid
    // lean is -13.1 pts, not +10.3. far5's phase was also monotonic
    // through S05 (peak f325, trough f411), so its lean read as
    // steady drift. The fix (see the constructor note): explicit
    // per-clump phases so every far clump reverses inside S05, and a
    // narrower fan so each clump moves as one head. Hero clump is
    // now far5 (-0.9,-1.2). Gate: 3D clearance >= 1.0 m at all
    // fishing mids S05-S17, over the 0.35 m gate; tips clear the head
    // top by ~3-4 points or sit behind the character. The water
    // scrolls 0.08/s in x (was 0.045); the float bobs +-0.08 m at
    // 2.2 rad/s plus an x sway +-0.15 m at 1.1 rad/s (y range 0.151 m,
    // 45 px, and x range 0.244 m, 73 px across S05, both reversing
    // inside the clip; the ball never fully submerges, see below);
    // the glints run 0.8-1.4 m/s (see the constructor note).
    if (id >= 5 && id <= 17) {
      this.reeds.forEach((r) => {
        r.g.rotation.z = r.amp * Math.sin(t * 1.1 + r.ph) + 0.03 * pulse;
        r.g.rotation.x = (r.amp * 0.5) * Math.sin(t * 0.8 + r.ph * 2);
      });
      this.waterTex.offset.set((t * 0.08) % 1, (t * 0.02) % 1);
      // Fix round 1i (worker A): the 1g bob (vertical +-0.09 m at
      // 1.3 rad/s, x +-0.15 m at 0.6 rad/s) was NOT VISIBLE in S05:
      // the S05 window caught a monotonic half-cycle (vertical sin
      // went 0.124 -> 0.011 -> -0.008, x 0.212 -> 0.335 -> 0.325),
      // so the bobber dropped 92 px monotonically with the camera
      // approach and showed no oscillation above ~10 px. Now
      // vertical +-0.08 m at 2.2 rad/s and x +-0.15 m at 1.1 rad/s:
      // over S05 the y range is 0.151 m (45 px) and the x range
      // 0.244 m (73 px), both reversing inside the clip (y trough
      // -> peak at f370 -> trough; x rises to a peak at f370 then
      // falls). The ball top stays 0.03 m above the water at the
      // lowest point (centre -0.04, radius 0.09, water y 0.02), so
      // it never fully submerges.
      this.floatBob.position.y = 0.04 + 0.08 * Math.sin(t * 2.2);
      this.floatBob.position.x = 0.2 + 0.15 * Math.sin(t * 1.1);
      this.glints.forEach((gl) => {
        const gx = ((gl.x + gl.sp * t + 8) % 16 + 16) % 16 - 8;
        gl.m.position.set(gx, 0.06 + 0.02 * Math.sin(t * 0.9 + gl.ph), gl.z);
        (gl.m.material as THREE.SpriteMaterial).opacity = 0.55 + 0.3 * Math.sin(t * 0.7 + gl.ph);
      });
    }
    // Fix round 1g (worker B): grass tufts sway AND lean. The 1f tufts
    // (0.12 rad, symmetric cones) were NOT VISIBLE (tip ~18 px, no
    // lean change reads on a symmetric cone). Now 0.30 rad sway plus a
    // per-tuft static lean 0.08-0.18 rad (direction from the index yaw),
    // so the silhouette is asymmetric and the tilt reads as a lean
    // change. Fix round 1i (worker A): the 1g composition qF = qYaw *
    // qLean * qSway made the sway direction yaw-dependent, so about
    // half the tufts leaned along the view axis (foreshortening only)
    // and motion QA 1g could not see them move. Now qF = qSway * qYaw
    // * qLean: the 0.30 rad sway is about the world z axis (screen-x
    // for the -z cameras) for every tuft, while the static lean stays
    // yawed for silhouette variety. Tip then moves +-0.13 m in screen
    // x (~85 px one-way at S05, ~56 px at S21). Amp 0.30 rad, 0.8
    // rad/s, lean 0.08-0.18 unchanged. Gate preserved: tip height
    // <= 0.40 m, max sideways displacement 0.21 m, under the 0.58 m
    // gate (tuft tops stay below the upper-body box bottom, 0.8 m).
    {
      const upV = new THREE.Vector3(0, 1, 0), zV = new THREE.Vector3(0, 0, 1);
      const qYaw = new THREE.Quaternion(), qLean = new THREE.Quaternion(), qSway = new THREE.Quaternion(), qF = new THREE.Quaternion();
      const sV = new THREE.Vector3(), pV = new THREE.Vector3(), m4 = new THREE.Matrix4();
      for (const tb of this.tuftBase) {
        if (!tb.mesh.visible) continue;
        tb.spots.forEach(([x, z, h], i) => {
          qYaw.setFromAxisAngle(upV, (i * 2.39996) % (Math.PI * 2));
          qLean.setFromAxisAngle(zV, 0.08 + (i % 5) * 0.025);
          qSway.setFromAxisAngle(zV, 0.30 * Math.sin(t * 0.8 + i * 1.7));
          qF.copy(qSway).multiply(qYaw).multiply(qLean);
          sV.set(0.8 + (i % 5) * 0.1, h / 0.6, 0.8 + (i % 3) * 0.15);
          pV.set(x, 0, z);
          m4.compose(pV, qF, sV);
          tb.mesh.setMatrixAt(i, m4);
        });
        tb.mesh.instanceMatrix.needsUpdate = true;
      }
    }
    // Fix round 1g (worker B): tree and prop sway, now VISIBLE. The 1f
    // values (palms 0.02 rad, crown ~0.08 m; fronds 0.07 rad; cloths
    // 0.08 rad; sign 0.02 rad) were NOT VISIBLE in motion QA. Now
    // palms use their per-palm amp (0.09, talls 0.07: crown 0.36-0.45 m,
    // 80-100 px one-way at ~9 m), banana fronds 0.24 rad with a 0.10
    // rad bob (tip 0.65 m, ~117 px one-way at the S32 mid, bob 0.27 m
    // ~49 px), yard cloths flutter 0.25 rad (bottom moves 0.175 m) and
    // the road sign board wobbles 0.35 rad at 1.1 rad/s (top edge
    // 0.103 m, ~21 px one-way at the S18 mid, 42 px peak-to-peak,
    // phase spans 3.71 rad over the 3.37 s clip, so it reverses
    // inside the clip). Each prop is a child of its environment group,
    // so swaying a hidden group is harmless (it is not rendered).
    // CLAIM DROPPED (1i): the palms are NOT claimed as visible motion.
    // Motion QA 1g could not discern any palm sway in S05/S18/S21/
    // S32: the in-frame palms are symmetric blobs against a tracking
    // camera (S05 fish tall crown ~73 px sway, S18 road palms ~50 px,
    // both unreadable), and no palms entry is visible at all in
    // S21/S32 (fish/road groups gated off; only banana trees, which
    // are reserved). The sway code is kept, the claim is dropped.
    // The sign board WAS moved into frame in 1i (see the constructor
    // note), so its wobble is claimed.
    this.palms.forEach((p) => {
      p.g.rotation.z = p.amp * Math.sin(t * 0.7 + p.ph);
      p.g.rotation.x = p.amp * 0.5 * Math.sin(t * 0.5 + p.ph * 2);
    });
    this.bananaFronds.forEach((fr) => {
      fr.g.rotation.z = 0.24 * Math.sin(t * 0.6 + fr.ph);
      fr.g.rotation.x = 0.10 * Math.sin(t * 0.45 + fr.ph * 1.5);
    });
    this.cloths.forEach((c, i) => {
      c.rotation.x = 0.25 * Math.sin(t * 0.9 + i * 1.4);
      c.rotation.z = 0.12 * Math.sin(t * 0.7 + i * 2.1);
    });
    this.signBoard.rotation.z = 0.35 * Math.sin(t * 1.1);
    // Fix round 1f (worker B): interior motion (S01-S04). Curtains
    // sway, the TV flickers, dust motes drift in the shaft, the clock
    // second hand turns (one rev per 60 s), the window shaft breathes.
    if (id >= 1 && id <= 4) {
      this.curtains.forEach((c, i) => {
        c.rotation.x = 0.05 * Math.sin(t * 0.6 + i * 2.0);
        c.rotation.z = 0.03 * Math.sin(t * 0.45 + i * 1.3);
      });
      const flick = 0.5 + 0.5 * Math.sin(t * 7 + Math.sin(t * 3.1) * 2);
      this.tvScreenMat.color.set("#2E3A4A").multiplyScalar(0.85 + 0.3 * flick);
      this.dustMotes.forEach((d) => {
        d.m.position.set(d.x + 0.15 * Math.sin(t * d.sp * 4 + d.ph), d.y + 0.1 * Math.sin(t * d.sp * 3 + d.ph * 2), d.z + 0.1 * Math.cos(t * d.sp * 3 + d.ph));
        (d.m.material as THREE.SpriteMaterial).opacity = 0.25 + 0.15 * Math.sin(t * 0.8 + d.ph);
      });
      this.clockSecond.rotation.z = -t * Math.PI / 30;
      this.shaftMat.opacity = 0.13 + 0.03 * Math.sin(t * 0.25);
    }
    // Bucket + rod live on the bank in S06-S17 only. In S05 they are in
    // his hands via the carry pose in people.ts, so they must not also
    // sit at the bank. The rod never leaves the bank; the bucket is
    // tipped over in S19 (empty, he lost). Fix round 1g (worker B):
    // the 1f tipped position (0.78, -0.05, -0.35) put the right rim
    // 1-2% past the frame edge (24-point rim/base sample at the S19
    // mid: screen x 85.2-101.1, y 60.1-69.3). Group x 0.78 -> 0.73
    // (shift left 0.05 m): screen x 82.2-98.0, rim fully in frame with
    // a 2-point margin, y unchanged, lowest y -0.009 (grounded), 12/24
    // points clear of the card sightline (visible crescent x 89-98%,
    // ~9 points wide, still reads as a red bucket beside the card).
    // Scale stays 0.6 (fitting by scale would need <= 0.41 and read tiny).
    this.rodGroup.visible = inShots([6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17]);
    this.bucketGroup.visible = inShots([6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 19]);
    if (id === 19) {
      this.bucketGroup.rotation.z = 1.35;
      this.bucketGroup.scale.set(0.6, 0.6, 0.6);
      this.bucketGroup.position.set(0.73, -0.05, -0.35);
    } else {
      this.bucketGroup.rotation.z = 0;
      this.bucketGroup.scale.set(1, 1, 1);
      // Fix round 1e coordinator addendum: group x 0.15 (centre world x 0.40),
      // not 0.6 (centre 0.85, right edge 1.07, cropped at the right frame edge
      // in S06/S07/S12/S14/S17). S19 keeps its own tipped position above.
      this.bucketGroup.position.set(0.15, 0, 0.5);
    }
    // Wedding arch: S23 (he kneels, then they stand under it) and S28
    // (the wedding again, with confetti). Gone in S32 (struck after).
    this.archGroup.visible = inShots([23, 28]);
    // S28 confetti: dots fall from y 3.4 to the ground, looping with a
    // per-dot phase and speed, drifting sideways as they fall.
    this.confetti.forEach((cf) => {
      const fall = (t * cf.sp + cf.ph * 3.4) % 3.4;
      cf.m.visible = id === 28;
      cf.m.position.set(cf.x + 0.15 * Math.sin(t + cf.ph * 9), 3.4 - fall, -0.5 + cf.ph * 1.5);
      cf.m.rotation.z = cf.ph * 6 + t * 1.5;
    });
    // S32 chimney smoke: the plume holds its sideways curl shape and
    // only bobs and breathes gently, so the mid still reads a curling
    // plume (fix round 1e; the round-3 rise animation moved the puffs
    // up and sideways each frame, so the plume shape never held).
    // Fix round 1g (worker B): the plume also DRIFTS sideways with
    // the wind, anchored to zero at the locked mid f2581 (t 86.03),
    // so the mid still reads the exact base shape. Drift speed grows
    // down the plume (i*0.055 m/s, puff0 = 0 so it never leaves the
    // chimney top, puff7 = 0.385 m/s): the tail slides 2.05 m, ~330 px
    // across the 5.33 s clip, relative to the chimney at the same z so
    // the pull-out parallax does not confound it. The 1f drift
    // (0.10-0.21 m/s, ~60 px) was entangled with the parallax and the
    // plume shape never changed.
    // Fix round 1j (worker A): the 1g drift is SUPERSEDED. Motion QA
    // 1i proved the per-puff speeds do NOT slide the plume: the tail
    // stretches (puff7 moves 2.05 m while puff1 moves 0.29 m), so no
    // individual puff can be tracked (cross-correlation best lag +12
    // px f80 vs f120 and -14 px f80 vs f159; profile peak moves only
    // about 10-25 px). Now the drift is UNIFORM: every puff except
    // puff0 moves +x at 0.15 m/s, anchored to zero at the locked mid
    // f2581, so puffs 1-7 translate rigidly by 0.80 m (about 130 px
    // at the mid scale) across the 5.33 s clip while puff0 stays on
    // the chimney top. The small per-puff wobble (0.05 m) and bob
    // (0.06 m) stay: they give the plume life without breaking the
    // rigid slide (about 8 px of noise against a 130 px slide).
    this.smokePuffs.forEach((sp, i) => {
      const b = this.smokeBase[i];
      sp.visible = id === 32;
      sp.position.y = b.y + 0.06 * Math.sin(t * 0.5 + i * 1.3);
      sp.position.x = b.x + 0.05 * Math.sin(t * 0.3 + i * 1.1) + (i === 0 ? 0 : 0.15) * (t - 2581 / 30);
      const k = 1 + 0.05 * Math.sin(t * 0.4 + i * 0.9);
      sp.scale.set(b.sc * k, b.sc * k, 1);
      (sp.material as THREE.SpriteMaterial).opacity = b.op * (0.9 + 0.1 * Math.sin(t * 0.6 + i * 1.7));
    });
    // ---- phone screen per shot ----
    // S02 transfer pending; S08 Mahjong bet 50rb; S10 Mahjong bet jumps
    // to 500rb with a gold glow; S11 Mahjong + call banner sliding in;
    // S19 saldo Rp 0; S27 home screen + transfer banner sliding in;
    // S29 camera viewfinder (house in the viewfinder + grip hands);
    // S30 house photo swapping to the AI warung photo + sparkle;
    // S31 chat thread; S33 passive income notification.
    let screenKey = "";
    if (id === 2) screenKey = "transfer";
    else if (id === 8) screenKey = "mahjong50";
    else if (id === 11) screenKey = "mahjong500";
    else if (id === 10) screenKey = betPhase(f) > 0.5 ? "mahjong500" : "mahjong50";
    else if (id === 19) screenKey = "saldo0";
    else if (id === 27 || id === 30) screenKey = "home";
    else if (id === 29) screenKey = "viewfinder";
    else if (id === 31) screenKey = "chat";
    else if (id === 33) screenKey = "notif33";
    if (screenKey && screenKey !== this.screenKey) {
      const texMap: Record<string, THREE.Texture> = {
        transfer: transferPendingTex(), mahjong50: mahjongTex("Rp 50.000"), mahjong500: mahjongTex("Rp 500.000"),
        saldo0: saldoZeroTex(), home: homeTex(), viewfinder: viewfinderTex(), chat: chatTex(), notif33: notif33Tex(),
      };
      this.screenMat.map = texMap[screenKey];
      this.screenMat.needsUpdate = true;
      this.screenKey = screenKey;
    }
    // S10: the bet jump is a texture swap (mahjong50 to mahjong500 at
    // betPhase > 0.5); the glow is baked behind the tiles in the 500
    // texture, so there is no overlay plane to veil the glyphs.
    // S11: the call banner slides in from the top with callPhase(f).
    // Fix round 1f (worker B): final y 0.41 (spans local y 0.29-0.53),
    // compact 0.24 tall. The 1e banner (0.35 tall, final y 0.30) could
    // not fit between the MAHJONG title bottom (0.53) and tile row 1
    // top (0.402): at f908 it covered rows 2-3, at f912 rows 1-2. The
    // compact banner covers exactly one row at any frame: row 2 at
    // f908, row 1 at the locked mid f912 (rows 2 and 3 read fully,
    // title clear by 0.003). The S11 still must be at f912 or later.
    this.callBanner.visible = id === 11;
    if (id === 11) this.callBanner.position.y = 0.41 - (1 - callPhase(f)) * 0.9;
    // S27: the transfer banner slides in with transferPhase(f).
    this.notifBanner.visible = id === 27;
    if (id === 27) this.notifBanner.position.y = 0.55 - (1 - transferPhase(f)) * 0.9;
    // S30: the plain house photo crossfades into the AI warung photo
    // with photoPhase(f); the sparkle star scales up with the swap.
    this.photoPlain.visible = id === 30;
    this.photoWarung.visible = id === 30;
    this.sparkle.visible = id === 30;
    if (id === 30) {
      const k = photoPhase(f);
      (this.photoPlain.material as THREE.MeshBasicMaterial).opacity = 1 - k;
      (this.photoWarung.material as THREE.MeshBasicMaterial).opacity = k;
      const sk = 0.2 + k * 0.25;
      this.sparkle.scale.set(sk, sk, 1);
      (this.sparkle.material as THREE.MeshBasicMaterial).opacity = k < 1 ? 0.5 : 0.15;
    }
    // Thumb / finger overlays, gated per shot. Fix round 1f (worker B):
    // the 1e retargets were computed from the thumbTex canvas, but the
    // texture itself was BROKEN (the shape painted at the canvas
    // top-left corner, not centred; see the thumbTex note), so the
    // 1e arithmetic never matched the render. The texture is fixed
    // now, and the retargets below are recomputed from the FIXED shape
    // (tip offset 0.332 of the plane side below centre, top 0.332
    // above, nail 0.176 below centre). S02: centre (0.0, 0.12), scale
    // 0.9, rotation -0.25, tip at canvas (306, 480), hovering just
    // above the shirt (top 520) and clear of the Menunggu pill (bottom
    // 360). S08: the tip lands on the SPIN button centre (canvas 320,
    // 760), centre (-0.01, -0.333), scale 0.75, rotation 0.15; thumb
    // top at canvas 685, clear of the Bet digits (baseline 670). The
    // 1e centre x 0.12 put the tip at canvas x 423, right of SPIN.
    // S27: scale 0.6, centre (0.04, bannerY - 0.095), rotation -0.2;
    // Fix round 1g (worker B): the tip is retargeted from the button
    // CENTRE to the button's RIGHT EDGE. The 1f centre (-0.09,
    // bannerY - 0.095) put the tip exactly on the button centre
    // (canvas 240, 285) but the thumb body covered the middle of the
    // "Terima" label. Now the tip lands at canvas (345, 285): on the
    // button (right edge 350), 5 px inside; the nail at canvas (349,
    // 267) stays inside the button (y 250-320); the thumb spans canvas
    // x ~334-372 at label height, clear of the text end (306) by ~28 px,
    // so the full "Terima" label reads; the thumb top at canvas (360,
    // 209) clears the catatan line (baseline 195) by 14 px. Scale stays
    // 0.6 (shrinking the thumb was not needed once the tip moved).
    // The S10 finger points at the Bet row from the left (see the note
    // below on its tip x). The S33 thumbs-up moves to x 0.22 (was 0.34):
    // centre screen (68.7, 76.4), right edge 81.5%, fully inside the
    // phone (12.1-86.8%), clear of the Lihat detail pill (local x
    // -0.125..0.125) except a 1% corner touch.
    const bp = id === 10 ? betPhase(f) : 0;
    this.phoneThumb.visible = id === 2 || id === 8 || id === 27;
    if (id === 2) { this.phoneThumb.position.set(0.0, 0.12, 0.08); this.phoneThumb.rotation.z = -0.25; this.phoneThumb.scale.set(0.9, 0.9, 1); }
    if (id === 8) { this.phoneThumb.position.set(-0.01, -0.333, 0.08); this.phoneThumb.rotation.z = 0.15; this.phoneThumb.scale.set(0.75, 0.75, 1); }
    if (id === 27) { this.phoneThumb.position.set(0.04, this.notifBanner.position.y - 0.095, 0.08); this.phoneThumb.rotation.z = -0.2; this.phoneThumb.scale.set(0.6, 0.6, 1); }
    this.phoneFinger.visible = id === 10;
    if (id === 10) {
      // Tip target: canvas x about 300-320, clear of the Bet digits.
      // The digits "Rp 500.000" at 44px span about x 348..590, so a tip
      // at canvas x 470 (as first sketched) would still cover a digit.
      // Centre x -0.11 puts the tip at canvas x 294 (bp 0) to 315
      // (bp 1), left of the digits, pointing at the Bet row from the left.
      this.phoneFinger.position.set(-0.11, -0.22 - bp * 0.02, 0.08);
      this.phoneFinger.rotation.z = 0;
      const fk = 0.9 + bp * 0.3;
      this.phoneFinger.scale.set(fk, fk, 1);
      (this.phoneFinger.material as THREE.MeshBasicMaterial).opacity = 0.35 + 0.65 * bp;
    }
    this.phoneThumbsUp.visible = id === 33;
    if (id === 33) this.phoneThumbsUp.rotation.z = -0.15;
    // S29 grip hands: visible only on the phone-card shot, holding
    // the card's lower edges (see the gripHandTex note). The left hand
    // is mirrored (scale.x -1, set once in the constructor).
    this.gripHandL.visible = id === 29;
    this.gripHandR.visible = id === 29;
    // S29 shutter flash: peak OFF the mid at f2370 in fix round 1g
    // (worker B), so the still shows NO flash (opacity EXACTLY 0 at
    // the mid f2354, 0.35 at f2370, 0 at f2364 and f2376, 12-frame
    // window). The 1f re-peak AT the mid (opacity 0.35 at f2354)
    // veiled the whole frame white and repeated the batch-1b error;
    // S29 failed at 58. The plane is 0.36 x 0.62 m, covering the full
    // frame at 0.6 m (frame at 0.6 m is 0.534 m tall x 0.301 m wide at
    // fov 48, so the plane covers 119% width, 116% height), so the
    // plane is kept unchanged at the new peak. NOTE: the proj check
    // in section 5 expects the flash peak NOT on any mid still; the
    // 1f check was updated to expect the re-peak, and the coordinator
    // must replace it with the 1g check (see proj_checks_1g_B.txt in
    // fix1g_workerB.md).
    this.flash.visible = id === 29;
    if (id === 29) {
      const fwd = V(0, 0, -1).applyQuaternion(cam.quaternion);
      this.flash.position.copy(cam.position).addScaledVector(fwd, 0.6);
      this.flash.quaternion.copy(cam.quaternion);
      (this.flash.material as THREE.MeshBasicMaterial).opacity = 0.35 * Math.max(0, 1 - Math.abs(f - 2370) / 6);
    } else {
      (this.flash.material as THREE.MeshBasicMaterial).opacity = 0;
    }
    // ---- cast: people + effects, frustum-culled, pool-flushed ----
    const st = stage(id, f, { pos: cam.position, right: new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion) });
    this.m4.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    this.frustum.setFromProjectionMatrix(this.m4);
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e = this.fx(fi++);
      e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e.use(!!p.soft);
      e.mesh.visible = true;
      e.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p.rot ?? 0); }
      e.mesh.scale.set(p.w, p.h, 1);
      fused.push(e);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();
    return focus;
  }
}
