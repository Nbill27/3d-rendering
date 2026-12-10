// Phone screen, thumb, fan, motor and glint textures for
// "Omongannya Miliaran, Tapi Hidupnya Dikejar Tagihan?"
// REBUILD-OLD 2026-12-09 (wowo 22:02 WIB): every texture here goes
// through paint.ts ctex (the shared cartoon_3d_short seeded canvas
// cache), and the phone screen follows the old mahjongTex layout
// discipline: the balance readout lives on its own dark panel, rows
// are baked per state so a state change is a clean texture swap, and
// no glow plane ever sits in front of a label (the S10 tile washout
// lesson: glow goes BEHIND the content, never over it).
// Backdrops are real 3D sets in world.tsx (sky dome, treeline,
// twoTone-lit geometry) and characters are drawPerson billboards
// through cast.ts, the old cartoon-3D cast system.
// Generic Kakek Zeus phone screen: a generic old man with a white
// beard, a generic draped toga, a generic lightning bolt. No brand,
// no game name, no logo, no URL, no bonus text, no invitation to play.
// The only text is a balance readout and a neutral state word.
// No images, no GLB, no AI art, no external URLs. No em dash.
import { ctex } from "./paint";

export type PhoneState = "wait" | "feed" | "win100" | "zero" | "apps" | "transfer" | "win500" | "topup";
/** Generic Kakek Zeus phone screen, 640x1024.
 *  Layout discipline (old mahjongTex): the Kakek figure ends at
 *  y 700; the dark balance panel runs y 740-990, so SALDO, the number
 *  and MENANG are never on the white toga and never clipped by the
 *  screen edge. The toga is a draped shoulder shape with fold lines,
 *  not a giant white oval (the old oval read as an egg and swallowed
 *  the SALDO baseline). The "zero" state is the same screen with the
 *  balance at 0 (N34/N35/N48: the money is gone again, no win, no
 *  feed animation, the old man just stares).
 *  BLOK HP (2026-12-10): four more states, all generic, no brand,
 *  no game name, no logo, no URL, no bonus, no invitation to play.
 *  "apps" (N18): home screen with two generic pinjol app tiles, one
 *  tagged BELUM LUNAS, one BARU. "transfer" (N20): transfer receipt,
 *  500.000 in from PINJOL. "win500" (N32): same Kakek layout as
 *  win100, number 500.000. "topup" (N40): Kakek layout, SALDO
 *  500.000, gold ISI SALDO button. */
export const phoneScreen = (state: PhoneState) =>
  ctex(`phone-${state}-rebuild`, 640, 1024, (g) => {
    if (state === "apps" || state === "transfer") {
      const bg = g.createLinearGradient(0, 0, 0, 1024);
      bg.addColorStop(0, "#1A2340");
      bg.addColorStop(1, "#141A2E");
      g.fillStyle = bg;
      g.fillRect(0, 0, 640, 1024);
      g.fillStyle = "#F5F0E8";
      g.font = "800 44px Poppins, sans-serif";
      g.textAlign = "center";
      if (state === "apps") {
        g.fillText("APLIKASI", 320, 120);
        // Two generic pinjol app tiles, side by side: left one
        // tagged BELUM LUNAS (red), right one BARU (green). No
        // brand, no logo, just the generic word PINJOL.
        const tile = (x: number, col: string, tag: string, tagCol: string) => {
          g.fillStyle = col;
          g.beginPath();
          g.roundRect(x, 220, 240, 300, 28);
          g.fill();
          g.fillStyle = "#F5F0E8";
          g.font = "800 40px Poppins, sans-serif";
          g.fillText("PINJOL", x + 120, 340);
          g.fillStyle = tagCol;
          g.beginPath();
          g.roundRect(x + 30, 400, 180, 64, 32);
          g.fill();
          g.fillStyle = "#FFFFFF";
          g.font = "800 26px Poppins, sans-serif";
          g.fillText(tag, x + 120, 442);
        };
        tile(40, "#3A2A4A", "BELUM LUNAS", "#C03A2E");
        tile(360, "#2A3A2E", "BARU", "#2E8A4A");
        g.fillStyle = "#B8C0D0";
        g.font = "400 30px Poppins, sans-serif";
        g.fillText("Satu belum lunas,", 320, 640);
        g.fillText("yang lain sudah dicoba.", 320, 690);
      } else {
        // Transfer receipt: a pale card with the amount, a green
        // MASUK stamp and the generic sender word PINJOL.
        g.fillText("TRANSFER", 320, 120);
        g.fillStyle = "#F5F0E8";
        g.beginPath();
        g.roundRect(70, 220, 500, 420, 28);
        g.fill();
        g.fillStyle = "#2E8A4A";
        g.beginPath();
        g.arc(320, 320, 52, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = "#FFFFFF";
        g.lineWidth = 10;
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(292, 320);
        g.lineTo(314, 344);
        g.lineTo(352, 296);
        g.stroke();
        g.fillStyle = "#141A2E";
        g.font = "800 76px Poppins, sans-serif";
        g.fillText("500.000", 320, 470);
        g.fillStyle = "#2E8A4A";
        g.font = "800 44px Poppins, sans-serif";
        g.fillText("MASUK", 320, 540);
        g.fillStyle = "#B8C0D0";
        g.font = "400 30px Poppins, sans-serif";
        g.fillText("DARI PINJOL", 320, 700);
      }
      return;
    }
    const bg = g.createLinearGradient(0, 0, 0, 1024);
    bg.addColorStop(0, "#1A2340");
    bg.addColorStop(0.6, "#2E2440");
    bg.addColorStop(1, "#141A2E");
    g.fillStyle = bg;
    g.fillRect(0, 0, 640, 1024);
    // Lightning bolt, generic, top right.
    g.fillStyle = "#F5C86A";
    g.beginPath();
    g.moveTo(430, 80);
    g.lineTo(340, 250);
    g.lineTo(395, 250);
    g.lineTo(305, 420);
    g.lineTo(465, 215);
    g.lineTo(405, 215);
    g.closePath();
    g.fill();
    // Draped toga: shoulders, not an oval. Off-white with ink rim
    // and fold lines, bottom edge y 700, clear of the panel at 740.
    g.fillStyle = "#F5F0E8";
    g.strokeStyle = "#0B0B0B";
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(150, 700);
    g.quadraticCurveTo(160, 520, 320, 500);
    g.quadraticCurveTo(480, 520, 490, 700);
    g.closePath();
    g.fill();
    g.stroke();
    g.strokeStyle = "rgba(11,11,11,0.35)";
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(250, 540); g.quadraticCurveTo(240, 620, 250, 690);
    g.moveTo(390, 540); g.quadraticCurveTo(400, 620, 390, 690);
    g.stroke();
    // Head: skin circle, ink outline, half-closed eyes, small mouth.
    g.fillStyle = "#D9A878";
    g.beginPath();
    g.arc(320, 350, 100, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#0B0B0B";
    g.lineWidth = 8;
    g.stroke();
    // White beard: scalloped half-ellipse under the chin, ink rim.
    g.fillStyle = "#FFFFFF";
    g.beginPath();
    g.ellipse(320, 420, 105, 80, 0, 0, Math.PI);
    g.fill();
    g.stroke();
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.arc(240 + i * 40, 470, 28, 0, Math.PI * 2);
      g.fill();
    }
    // Mouth: closed in wait/win, open in feed.
    g.fillStyle = "#5A2A1A";
    if (state === "feed") {
      g.beginPath();
      g.ellipse(320, 435, 28, 34, 0, 0, Math.PI * 2);
      g.fill();
    } else {
      g.fillRect(300, 432, 40, 9);
    }
    // Half-closed eyes.
    g.strokeStyle = "#0B0B0B";
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(268, 352);
    g.lineTo(308, 352);
    g.moveTo(332, 352);
    g.lineTo(372, 352);
    g.stroke();
    // Balance readout on its own dark panel, never on the toga.
    g.fillStyle = "#10182E";
    g.beginPath();
    g.roundRect(70, 740, 500, 250, 24);
    g.fill();
    g.strokeStyle = "#2E3A5A";
    g.lineWidth = 4;
    g.stroke();
    g.fillStyle = "#F5F0E8";
    g.font = "800 40px Poppins, sans-serif";
    g.textAlign = "center";
    g.fillText("SALDO", 320, 795);
    g.font = "800 76px Poppins, sans-serif";
    if (state === "win100") {
      g.fillStyle = "#F5C86A";
      g.fillText("100.000", 320, 890);
      g.fillStyle = "#FFFFFF";
      g.font = "800 52px Poppins, sans-serif";
      g.fillText("MENANG", 320, 965);
    } else if (state === "win500") {
      // Same Kakek layout as win100, number 500.000 (N32: pernah
      // sekali menang lima ratus ribu). Gold number, MENANG below.
      g.fillStyle = "#F5C86A";
      g.fillText("500.000", 320, 890);
      g.fillStyle = "#FFFFFF";
      g.font = "800 52px Poppins, sans-serif";
      g.fillText("MENANG", 320, 965);
    } else if (state === "topup") {
      // N40: disuruh isi saldo, tangannya paling cepat. The balance
      // is filled again and the gold ISI SALDO button sits below it.
      g.fillStyle = "#F5C86A";
      g.fillText("500.000", 320, 880);
      g.fillStyle = "#C9A227";
      g.beginPath();
      g.roundRect(170, 910, 300, 64, 32);
      g.fill();
      g.fillStyle = "#141A2E";
      g.font = "800 36px Poppins, sans-serif";
      g.fillText("ISI SALDO", 320, 954);
    } else if (state === "zero") {
      // Saldo nol: the number is a flat white 0, no gold, no MENANG.
      // The old man keeps his closed mouth from the wait state.
      g.fillStyle = "#FFFFFF";
      g.fillText("0", 320, 890);
    } else {
      g.fillText("12.500", 320, 890);
    }
    // Loading ring only while feeding, on the right side only, clear
    // of the panel and of the face.
    if (state === "feed") {
      g.strokeStyle = "#F5C86A";
      g.lineWidth = 12;
      g.beginPath();
      g.arc(320, 480, 230, -0.6, 1.4);
      g.stroke();
    }
  });

/** Ringing pinjol call screen (N43): a generic incoming-call screen,
 *  320x512. No brand, no app name, no logo, no URL: just the generic
 *  word PINJOL and "menelepon...", a generic avatar circle, and the
 *  green accept / red decline buttons. Used on the 3D ringing phones
 *  in the bedroom (side table + floor), never on the hero phoneCard. */
export const pinjolCallScreen = () =>
  ctex("pinjol-call", 320, 512, (g) => {
    g.fillStyle = "#141A2E";
    g.fillRect(0, 0, 320, 512);
    // Generic avatar: dark circle with a pale head-and-shoulders.
    g.fillStyle = "#2E3A5A";
    g.beginPath();
    g.arc(160, 140, 62, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#D9A878";
    g.beginPath();
    g.arc(160, 128, 26, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.arc(160, 190, 34, Math.PI, 0);
    g.fill();
    g.fillStyle = "#F5F0E8";
    g.font = "800 40px Poppins, sans-serif";
    g.textAlign = "center";
    g.fillText("PINJOL", 160, 268);
    g.fillStyle = "#B8C0D0";
    g.font = "400 26px Poppins, sans-serif";
    g.fillText("menelepon...", 160, 306);
    // Green accept (left) / red decline (right).
    g.fillStyle = "#2E8A4A";
    g.beginPath();
    g.arc(96, 420, 34, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#C03A2E";
    g.beginPath();
    g.arc(224, 420, 34, 0, Math.PI * 2);
    g.fill();
    // Phone handset glyphs, drawn from code (no emoji, no icon font).
    g.strokeStyle = "#FFFFFF";
    g.lineWidth = 6;
    g.lineCap = "round";
    g.beginPath();
    g.arc(96, 420, 16, Math.PI * 0.15, Math.PI * 0.85);
    g.stroke();
    g.beginPath();
    g.arc(224, 420, 16, Math.PI * 1.15, Math.PI * 1.85);
    g.stroke();
  });

/** The old thumb (thumbTex, fix rounds 2/1e/1f/1h):
 *  a real thumb, not a capsule. Tapered, wide at the knuckle,
 *  narrowing to a rounded tip, asymmetric (left side straighter,
 *  right side fuller, tip slightly right of centre), a muted almond
 *  nail near the tip and two creases. The path is defined inside the
 *  save/translate block so shape, nail and creases land together.
 *  Skin #D9A878, Ujangkeju's tone from people.ts. */
export const thumbTexture = () =>
  ctex("thumbUjang", 256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    g.fillStyle = "#D9A878"; g.strokeStyle = "#1A140E"; g.lineWidth = 6;
    g.save(); g.translate(128, 128);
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

/** Small radial glint for dust motes in the window light shaft and
 *  for steam over the coffee glasses (old glintTex).
 *  Warm white, soft edge. */
export const glintTex = () =>
  ctex("glintUjang", 128, 128, (g) => {
    g.clearRect(0, 0, 128, 128);
    const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,244,214,0.95)"); gr.addColorStop(0.4, "rgba(255,244,214,0.5)"); gr.addColorStop(1, "rgba(255,244,214,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  });

/** Wall clock face (bedroom, all shots): a warm white face with a
 *  dark rim, 12 tick marks, 12/3/6/9 numerals and fixed hour/minute
 *  hands at 10:10. The old face was a plain Lambert disc: under the
 *  dusk preset the camera-facing side fell to the cool purple fill
 *  and read as a plain purple blob with one tick (the 3D second
 *  hand). A painted face on a Basic material reads as a clock in
 *  any light, morning or dusk. The 3D second hand in world.tsx
 *  keeps moving over it. */
export const clockFace = () =>
  ctex("clock-face", 256, 256, (g) => {
    g.fillStyle = "#F5F0E8";
    g.beginPath();
    g.arc(128, 128, 126, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#1A1A22";
    g.lineWidth = 10;
    g.beginPath();
    g.arc(128, 128, 120, 0, Math.PI * 2);
    g.stroke();
    // 12 tick marks, longer at the quarters.
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const r0 = i % 3 === 0 ? 92 : 102, r1 = 114;
      g.strokeStyle = "#1A1A22";
      g.lineWidth = i % 3 === 0 ? 8 : 5;
      g.beginPath();
      g.moveTo(128 + Math.sin(a) * r0, 128 - Math.cos(a) * r0);
      g.lineTo(128 + Math.sin(a) * r1, 128 - Math.cos(a) * r1);
      g.stroke();
    }
    // Numerals at the quarters.
    g.fillStyle = "#1A1A22";
    g.font = "800 34px Poppins, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("12", 128, 52);
    g.fillText("3", 206, 130);
    g.fillText("6", 128, 208);
    g.fillText("9", 50, 130);
    // Fixed hour/minute hands at 10:10 (the 3D second hand moves).
    const hand = (ang: number, len: number, w: number) => {
      g.strokeStyle = "#1A1A22";
      g.lineWidth = w;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(128, 128);
      g.lineTo(128 + Math.sin(ang) * len, 128 - Math.cos(ang) * len);
      g.stroke();
    };
    hand((-50 * Math.PI) / 180, 58, 10);
    hand((60 * Math.PI) / 180, 84, 8);
    g.fillStyle = "#1A1A22";
    g.beginPath();
    g.arc(128, 128, 9, 0, Math.PI * 2);
    g.fill();
  });

/** Receipt top sheet (N47 stacks, N08 loose receipts): white paper
 *  with printed lines, like a shop receipt. Lines only, no numbers,
 *  no brand, no total: the paper must read as a receipt, not as a
 *  blank white box. */
export const receiptSheet = () =>
  ctex("receipt-sheet", 256, 256, (g) => {
    g.fillStyle = "#FFFFFF";
    g.fillRect(0, 0, 256, 256);
    // Header bar.
    g.fillStyle = "#2A2A2E";
    g.fillRect(48, 22, 160, 14);
    // Printed text lines, varying lengths, like receipt rows.
    g.fillStyle = "#4A4A4E";
    const rows: [number, number][] = [
      [28, 130], [28, 96], [28, 150], [28, 112], [28, 138],
      [28, 88], [28, 122], [28, 104], [28, 142], [28, 76],
    ];
    rows.forEach(([y, w], i) => {
      g.fillRect(28 + (i % 3) * 8, y + 44, w, 7);
    });
    // Dashed separator near the bottom.
    g.fillStyle = "#4A4A4E";
    for (let x = 28; x < 228; x += 16) g.fillRect(x, 224, 9, 6);
  });

/** Fan blades, drawn from code, on a transparent card. */
export const fanBlades = () =>
  ctex("fan", 256, 256, (g) => {
    g.strokeStyle = "#0B0B0B";
    g.fillStyle = "#C9C2B8";
    g.lineWidth = 6;
    for (let i = 0; i < 3; i++) {
      g.save();
      g.translate(128, 128);
      g.rotate((i * Math.PI * 2) / 3);
      g.beginPath();
      g.ellipse(0, -62, 30, 62, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.restore();
    }
    g.fillStyle = "#17181A";
    g.beginPath();
    g.arc(128, 128, 22, 0, Math.PI * 2);
    g.fill();
  });

/** Warung wall poster (BLOK WARUNG, N14/N22-N28/N44 only): a small
 *  framed dusk landscape painted from code, 320x448. Warm orange
 *  sky, low sun, dark hill silhouettes, no text, no brand, so the
 *  warung back wall is never a flat empty plane in the new shots.
 *  Gated per-shot in world.tsx, so N13/N30 stay byte-identical. */
export const warungPoster = () =>
  ctex("warung-poster", 320, 448, (g) => {
    const sky = g.createLinearGradient(0, 0, 0, 448);
    sky.addColorStop(0, "#E8A878");
    sky.addColorStop(0.55, "#D88A5A");
    sky.addColorStop(1, "#8A5A4A");
    g.fillStyle = sky;
    g.fillRect(0, 0, 320, 448);
    // Low sun.
    g.fillStyle = "#FFE8B0";
    g.beginPath();
    g.arc(160, 190, 42, 0, Math.PI * 2);
    g.fill();
    // Two hill ridges, darker as they come nearer.
    g.fillStyle = "#6A4A3A";
    g.beginPath();
    g.moveTo(0, 448);
    g.lineTo(0, 300);
    g.quadraticCurveTo(90, 250, 170, 300);
    g.quadraticCurveTo(250, 340, 320, 290);
    g.lineTo(320, 448);
    g.closePath();
    g.fill();
    g.fillStyle = "#3E2E26";
    g.beginPath();
    g.moveTo(0, 448);
    g.lineTo(0, 360);
    g.quadraticCurveTo(110, 310, 210, 360);
    g.quadraticCurveTo(280, 390, 320, 350);
    g.lineTo(320, 448);
    g.closePath();
    g.fill();
    // A few palm silhouettes on the near ridge.
    g.strokeStyle = "#3E2E26";
    g.lineWidth = 6;
    g.lineCap = "round";
    for (const [px, py] of [[70, 352], [250, 356]] as const) {
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(px, py - 42);
      g.stroke();
      for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
        g.beginPath();
        g.moveTo(px, py - 42);
        g.lineTo(px + Math.sin(a) * 26, py - 42 - Math.cos(a) * 16);
        g.stroke();
      }
    }
  });

/** A motorbike silhouette, drawn from code on a transparent card:
 *  two wheels, a body and a rider, dark, with a headlight. In the
 *  rebuilt world it rides ON the road far behind the warung table
 *  (z -6, 1.4 m wide), so it reads as a real motor at distance, not
 *  the floating yellow slip of the old build. */
export const motorBike = () =>
  ctex("motor-fix1", 256, 128, (g) => {
    g.clearRect(0, 0, 256, 128);
    const wheel = (x: number) => {
      g.fillStyle = "#0B0B0B";
      g.beginPath();
      g.arc(x, 96, 26, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#F5F0E8";
      g.beginPath();
      g.arc(x, 96, 8, 0, Math.PI * 2);
      g.fill();
    };
    wheel(56);
    wheel(200);
    g.strokeStyle = "#2E3440";
    g.lineWidth = 12;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(56, 96);
    g.lineTo(120, 62);
    g.lineTo(200, 96);
    g.stroke();
    g.beginPath();
    g.moveTo(120, 62);
    g.lineTo(150, 58);
    g.stroke();
    g.strokeStyle = "#17181A";
    g.lineWidth = 14;
    g.beginPath();
    g.moveTo(150, 58);
    g.lineTo(128, 18);
    g.stroke();
    g.fillStyle = "#17181A";
    g.beginPath();
    g.arc(124, 10, 12, 0, Math.PI * 2);
    g.fill();
    g.lineWidth = 10;
    g.beginPath();
    g.moveTo(140, 56);
    g.lineTo(168, 92);
    g.stroke();
    g.fillStyle = "#F5C86A";
    g.beginPath();
    g.arc(206, 78, 7, 0, Math.PI * 2);
    g.fill();
  });
