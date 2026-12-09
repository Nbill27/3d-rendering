// All textures are drawn from code with the 2D canvas API. No images,
// no GLB, no AI art, no external URLs. Every texture is cached by key
// so a frame re-render does not redraw the canvas. No em dash.
import * as THREE from "three";

const cache = new Map<string, THREE.CanvasTexture>();

const canvas = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
};

const tex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture => {
  const hit = cache.get(key);
  if (hit) return hit;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  if (!g) throw new Error(`no 2d context for texture ${key}`);
  draw(g);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  cache.set(key, t);
  return t;
};

/** Deterministic pseudo-random from an integer seed, for painted texture. */
const rng = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};

const speckle = (g: CanvasRenderingContext2D, w: number, h: number, seed: number, n: number, colors: string[], aMax: number) => {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    g.fillStyle = colors[Math.floor(r() * colors.length)];
    g.globalAlpha = 0.05 + r() * aMax;
    const s = 2 + r() * 14;
    g.fillRect(r() * w, r() * h, s, s * (0.4 + r() * 0.8));
  }
  g.globalAlpha = 1;
};

/** Painted room backdrop: plaster wall, window with morning light, wood floor. */
export const roomBackdrop = (light: "morning" | "night"): THREE.CanvasTexture =>
  tex(`room-${light}`, 1080, 1920, (g) => {
    const sky = g.createLinearGradient(0, 0, 0, 1920);
    if (light === "morning") {
      sky.addColorStop(0, "#3A4A6B");
      sky.addColorStop(0.45, "#8A6E4A");
      sky.addColorStop(0.62, "#D8C9A8");
      sky.addColorStop(0.63, "#6B4A2A");
      sky.addColorStop(1, "#4A3220");
    } else {
      sky.addColorStop(0, "#141A2E");
      sky.addColorStop(0.5, "#2E2440");
      sky.addColorStop(0.62, "#8A6E4A");
      sky.addColorStop(0.63, "#3A2A18");
      sky.addColorStop(1, "#241A12");
    }
    g.fillStyle = sky;
    g.fillRect(0, 0, 1080, 1920);
    speckle(g, 1080, 1200, 41, 500, ["#000000", "#FFFFFF", "#8A6E4A"], 0.12);
    // Window, left, with light spilling in.
    g.fillStyle = "#0B0B0B";
    g.fillRect(90, 260, 340, 520);
    const win = g.createLinearGradient(90, 260, 430, 780);
    win.addColorStop(0, light === "morning" ? "#F5E6B8" : "#2A3550");
    win.addColorStop(1, light === "morning" ? "#C9A86A" : "#141A2E");
    g.fillStyle = win;
    g.fillRect(110, 280, 300, 480);
    g.strokeStyle = "#0B0B0B";
    g.lineWidth = 14;
    g.beginPath();
    g.moveTo(260, 280);
    g.lineTo(260, 760);
    g.moveTo(110, 520);
    g.lineTo(410, 520);
    g.stroke();
    // Wall clock.
    g.fillStyle = "#F5F0E8";
    g.beginPath();
    g.arc(840, 380, 90, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#0B0B0B";
    g.lineWidth = 8;
    g.stroke();
    g.beginPath();
    g.moveTo(840, 380);
    g.lineTo(840, 320);
    g.moveTo(840, 380);
    g.lineTo(890, 400);
    g.stroke();
    // Floor planks.
    g.fillStyle = "#5A3A22";
    g.fillRect(0, 1210, 1080, 710);
    g.strokeStyle = "#3A2412";
    g.lineWidth = 6;
    for (let y = 1210; y < 1920; y += 118) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(1080, y);
      g.stroke();
    }
    // Foreground blur band at the bottom (a dark out-of-focus edge).
    const fg = g.createLinearGradient(0, 1680, 0, 1920);
    fg.addColorStop(0, "rgba(10,8,6,0)");
    fg.addColorStop(1, "rgba(10,8,6,0.85)");
    g.fillStyle = fg;
    g.fillRect(0, 1680, 1080, 240);
  });

/** Painted warung backdrop at dusk: deep blue sky, purple horizon,
 *  banana trees, road, string lights. No brand, no real place name. */
export const warungBackdrop = (): THREE.CanvasTexture =>
  tex("warung-dusk", 1080, 1920, (g) => {
    const sky = g.createLinearGradient(0, 0, 0, 1920);
    sky.addColorStop(0, "#141A3A");
    sky.addColorStop(0.35, "#3A2A5A");
    sky.addColorStop(0.55, "#7A4A3A");
    sky.addColorStop(0.62, "#4A3220");
    sky.addColorStop(1, "#241A12");
    g.fillStyle = sky;
    g.fillRect(0, 0, 1080, 1920);
    speckle(g, 1080, 1100, 77, 400, ["#FFFFFF", "#F5C86A"], 0.2);
    // String lights.
    g.strokeStyle = "#0B0B0B";
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(0, 420);
    g.quadraticCurveTo(540, 560, 1080, 420);
    g.stroke();
    for (let i = 0; i < 9; i++) {
      const x = 60 + i * 120;
      const y = 430 + Math.sin((i / 8) * Math.PI) * 110;
      g.fillStyle = "#F5C86A";
      g.beginPath();
      g.arc(x, y + 26, 16, 0, Math.PI * 2);
      g.fill();
    }
    // Banana trees, dark green silhouettes.
    const tree = (x: number, h: number) => {
      g.strokeStyle = "#16240F";
      g.lineWidth = 22;
      g.beginPath();
      g.moveTo(x, 1250);
      g.lineTo(x, 1250 - h);
      g.stroke();
      g.fillStyle = "#1E3A14";
      for (let k = 0; k < 5; k++) {
        g.beginPath();
        g.ellipse(x + (k - 2) * 70, 1250 - h - 40 + (k % 2) * 50, 130, 34, (k - 2) * 0.35, 0, Math.PI * 2);
        g.fill();
      }
    };
    tree(120, 420);
    tree(960, 380);
    // Road.
    g.fillStyle = "#4A3220";
    g.fillRect(0, 1250, 1080, 670);
    g.fillStyle = "#6B4A2A";
    for (let i = 0; i < 8; i++) {
      g.fillRect(500 + ((i % 2) * 40 - 20), 1300 + i * 80, 36, 10);
    }
    const fg = g.createLinearGradient(0, 1680, 0, 1920);
    fg.addColorStop(0, "rgba(10,8,6,0)");
    fg.addColorStop(1, "rgba(10,8,6,0.85)");
    g.fillStyle = fg;
    g.fillRect(0, 1680, 1080, 240);
  });

export type PhoneState = "wait" | "feed" | "win100";
/** Generic Kakek Zeus phone screen. A generic old man with a white
 *  beard, a generic toga, a generic lightning bolt. No brand, no game
 *  name, no logo, no URL, no bonus text, no invitation to play. The
 *  only text is a balance readout and a neutral state word. */
export const phoneScreen = (state: PhoneState): THREE.CanvasTexture =>
  tex(`phone-${state}-fix1`, 640, 1024, (g) => {
    const bg = g.createLinearGradient(0, 0, 0, 1024);
    bg.addColorStop(0, "#1A2340");
    bg.addColorStop(0.6, "#2E2440");
    bg.addColorStop(1, "#141A2E");
    g.fillStyle = bg;
    g.fillRect(0, 0, 640, 1024);
    // Lightning bolt, generic.
    g.fillStyle = "#F5C86A";
    g.beginPath();
    g.moveTo(420, 90);
    g.lineTo(330, 260);
    g.lineTo(390, 260);
    g.lineTo(300, 430);
    g.lineTo(460, 220);
    g.lineTo(400, 220);
    g.closePath();
    g.fill();
    // Old man: generic white beard and toga, no face detail, no name.
    // FIX1: toga shrunk and moved up (was a 190x220 oval centred at
    // y560, its bottom edge sat exactly on the SALDO baseline and the
    // white SALDO text on the white toga was invisible). Toga now ends
    // at y690, well above the balance panel at y740.
    g.fillStyle = "#F5F0E8";
    g.beginPath();
    g.ellipse(320, 520, 175, 170, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#D9A878";
    g.beginPath();
    g.arc(320, 360, 100, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#0B0B0B";
    g.lineWidth = 8;
    g.stroke();
    // Beard.
    g.fillStyle = "#FFFFFF";
    g.beginPath();
    g.ellipse(320, 440, 110, 95, 0, 0, Math.PI);
    g.fill();
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.arc(240 + i * 40, 490, 30, 0, Math.PI * 2);
      g.fill();
    }
    // Mouth: closed in wait, open in feed.
    g.fillStyle = "#5A2A1A";
    if (state === "feed") {
      g.beginPath();
      g.ellipse(320, 445, 30, 38, 0, 0, Math.PI * 2);
      g.fill();
    } else {
      g.fillRect(298, 440, 44, 9);
    }
    // Half-closed eyes.
    g.strokeStyle = "#0B0B0B";
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(268, 360);
    g.lineTo(308, 360);
    g.moveTo(332, 360);
    g.lineTo(372, 360);
    g.stroke();
    // Balance readout on a dark panel, never on the white toga.
    // FIX1: dark rounded panel y740-990 behind SALDO + number + MENANG,
    // number shrunk 84px to 76px so "100.000" fits inside the screen.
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
    } else {
      g.fillText("12.500", 320, 890);
    }
    // Loading ring only while feeding.
    if (state === "feed") {
      g.strokeStyle = "#F5C86A";
      g.lineWidth = 12;
      g.beginPath();
      g.arc(320, 480, 230, -0.6, 1.4);
      g.stroke();
    }
  });

export type Shirt = "plain" | "kdm" | "teman";
/** 2D bean-head character card, drawn from code. Old Ujangkeju design:
 *  round bean head 45-50% of body height, no nose, half-closed eyes,
 *  thick black ink outline, small body, thick arms and real hands.
 *  Shirt lock: plain olive-khaki for N01-N07, KDM black from N08.
 *  KDM shirt: orange KDM, white SILIWANGI, white tiger (simplified
 *  sitting shape, drawn from code). Teman: dark blue plain shirt. */
export const charCard = (kind: "ujangkeju", shirt: Shirt): THREE.CanvasTexture =>
  tex(`char-${kind}-${shirt}`, 512, 1024, (g) => {
    const ink = "#0B0B0B";
    // Legs.
    g.fillStyle = "#2E3440";
    g.strokeStyle = ink;
    g.lineWidth = 9;
    g.beginPath();
    g.roundRect(196, 760, 52, 190, 20);
    g.fill();
    g.stroke();
    g.beginPath();
    g.roundRect(264, 760, 52, 190, 20);
    g.fill();
    g.stroke();
    // Sandals.
    g.fillStyle = "#17181A";
    g.fillRect(180, 940, 84, 26);
    g.fillRect(248, 940, 84, 26);
    // Torso / shirt.
    const shirtFill = shirt === "plain" ? "#9C906A" : shirt === "kdm" ? "#17181A" : "#2E4A6B";
    g.fillStyle = shirtFill;
    g.beginPath();
    g.roundRect(148, 470, 216, 300, 60);
    g.fill();
    g.strokeStyle = ink;
    g.lineWidth = 10;
    g.stroke();
    if (shirt === "kdm") {
      g.fillStyle = "#F08A1E";
      g.font = "800 64px Poppins, sans-serif";
      g.textAlign = "center";
      g.fillText("KDM", 256, 560);
      g.fillStyle = "#F5F0E8";
      g.font = "800 28px Poppins, sans-serif";
      g.fillText("SILIWANGI", 256, 600);
      // FIX1: tiger moved below SILIWANGI with a clear gap (was head at
      // y640 overlapping the text at y616, and a white blob body). Now
      // an orange striped tiger: head at y660, body at y720, tail
      // curving up on the right, black stripes, white muzzle.
      // Tail, orange with a black tip, curving up.
      g.strokeStyle = "#F08A1E";
      g.lineWidth = 14;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(306, 724);
      g.quadraticCurveTo(344, 706, 338, 664);
      g.stroke();
      g.strokeStyle = "#0B0B0B";
      g.lineWidth = 14;
      g.beginPath();
      g.moveTo(338, 664);
      g.lineTo(334, 678);
      g.stroke();
      // Body, orange with black stripes.
      g.fillStyle = "#F08A1E";
      g.beginPath();
      g.ellipse(256, 720, 58, 34, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "#0B0B0B";
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(226, 700);
      g.lineTo(226, 736);
      g.moveTo(256, 692);
      g.lineTo(256, 748);
      g.moveTo(286, 700);
      g.lineTo(286, 736);
      g.stroke();
      // Head, orange, with ears and a white muzzle.
      g.fillStyle = "#F08A1E";
      g.beginPath();
      g.moveTo(230, 646);
      g.lineTo(222, 622);
      g.lineTo(244, 636);
      g.closePath();
      g.fill();
      g.beginPath();
      g.moveTo(282, 646);
      g.lineTo(290, 622);
      g.lineTo(268, 636);
      g.closePath();
      g.fill();
      g.beginPath();
      g.arc(256, 660, 26, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#F5F0E8";
      g.beginPath();
      g.ellipse(256, 670, 16, 10, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#0B0B0B";
      g.beginPath();
      g.arc(246, 654, 3, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.arc(266, 654, 3, 0, Math.PI * 2);
      g.fill();
    }
    // Arms, thick, hands open.
    g.strokeStyle = "#D9A878";
    g.lineWidth = 34;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(170, 520);
    g.lineTo(120, 660);
    g.stroke();
    g.beginPath();
    g.moveTo(342, 520);
    g.lineTo(392, 660);
    g.stroke();
    g.fillStyle = "#D9A878";
    g.strokeStyle = ink;
    g.lineWidth = 8;
    g.beginPath();
    g.arc(118, 678, 30, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.beginPath();
    g.arc(394, 678, 30, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    // Neck.
    g.fillStyle = "#D9A878";
    g.fillRect(232, 430, 48, 50);
    // Bean head, wider than tall.
    g.fillStyle = "#D9A878";
    g.beginPath();
    g.ellipse(256, 300, 158, 132, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = ink;
    g.lineWidth = 11;
    g.stroke();
    // Short dark hair with two tufts.
    g.fillStyle = "#20242A";
    g.beginPath();
    g.ellipse(256, 196, 150, 62, 0, Math.PI, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(200, 170);
    g.lineTo(190, 120);
    g.lineTo(226, 158);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(300, 168);
    g.lineTo(318, 118);
    g.lineTo(330, 162);
    g.closePath();
    g.fill();
    // Half-closed eyes.
    g.strokeStyle = ink;
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(168, 300);
    g.quadraticCurveTo(196, 314, 224, 300);
    g.moveTo(288, 300);
    g.quadraticCurveTo(316, 314, 344, 300);
    g.stroke();
    // Thin brows.
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(168, 268);
    g.lineTo(224, 262);
    g.moveTo(288, 262);
    g.lineTo(344, 268);
    g.stroke();
    // Small smile.
    g.beginPath();
    g.moveTo(226, 360);
    g.quadraticCurveTo(256, 378, 286, 360);
    g.stroke();
  });

/** Soft round sprite for dust / steam points. */
export const softDot = (): THREE.CanvasTexture =>
  tex("soft-dot", 64, 64, (g) => {
    const grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, "rgba(255,255,255,0.9)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
  });

/** FIX1: a readable thumb, drawn from code on a transparent card.
 *  Was a plain tan box in world.tsx, read as a wooden plank. Now an
 *  elongated oval with a rounded tip, a nail, an ink outline and a
 *  finger crease, so it reads as a thumb pressing the screen. */
export const thumbTexture = (): THREE.CanvasTexture =>
  tex("thumb-fix1", 256, 512, (g) => {
    g.clearRect(0, 0, 256, 512);
    // Thumb body: elongated capsule, skin with ink outline.
    g.fillStyle = "#D9A878";
    g.strokeStyle = "#0B0B0B";
    g.lineWidth = 8;
    g.beginPath();
    g.roundRect(84, 70, 88, 340, 44);
    g.fill();
    g.stroke();
    // Nail at the tip.
    g.fillStyle = "#F5D9B8";
    g.beginPath();
    g.ellipse(128, 138, 28, 48, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    // Finger crease.
    g.strokeStyle = "#8A6E4A";
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(96, 260);
    g.quadraticCurveTo(128, 276, 160, 260);
    g.stroke();
    // Soft highlight down the thumb.
    g.fillStyle = "rgba(255,255,255,0.25)";
    g.beginPath();
    g.ellipse(108, 240, 12, 90, 0, 0, Math.PI * 2);
    g.fill();
  });

/** FIX1: a motorbike silhouette, drawn from code on a transparent
 *  card. Was a featureless yellow plane at y -1.2 in the middle of the
 *  frame in N13, read as a floating yellow slip. Now two wheels, a
 *  body and a rider, dark, riding on the road. */
export const motorBike = (): THREE.CanvasTexture =>
  tex("motor-fix1", 256, 128, (g) => {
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
    // Body and seat.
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
    // Rider: leaning torso, head, leg to the pedal.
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
    // Headlight.
    g.fillStyle = "#F5C86A";
    g.beginPath();
    g.arc(206, 78, 7, 0, Math.PI * 2);
    g.fill();
  });

/** Fan blades, drawn from code, on a transparent card. */
export const fanBlades = (): THREE.CanvasTexture =>
  tex("fan", 256, 256, (g) => {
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
