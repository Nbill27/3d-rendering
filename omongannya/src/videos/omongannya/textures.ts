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
  tex(`phone-${state}`, 640, 1024, (g) => {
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
    g.fillStyle = "#F5F0E8";
    g.beginPath();
    g.ellipse(320, 560, 190, 220, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#D9A878";
    g.beginPath();
    g.arc(320, 380, 110, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#0B0B0B";
    g.lineWidth = 8;
    g.stroke();
    // Beard.
    g.fillStyle = "#FFFFFF";
    g.beginPath();
    g.ellipse(320, 470, 120, 110, 0, 0, Math.PI);
    g.fill();
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.arc(240 + i * 40, 520, 34, 0, Math.PI * 2);
      g.fill();
    }
    // Mouth: closed in wait, open in feed.
    g.fillStyle = "#5A2A1A";
    if (state === "feed") {
      g.beginPath();
      g.ellipse(320, 470, 34, 44, 0, 0, Math.PI * 2);
      g.fill();
    } else {
      g.fillRect(296, 462, 48, 10);
    }
    // Half-closed eyes.
    g.strokeStyle = "#0B0B0B";
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(268, 380);
    g.lineTo(308, 380);
    g.moveTo(332, 380);
    g.lineTo(372, 380);
    g.stroke();
    // Balance readout.
    g.fillStyle = "#F5F0E8";
    g.font = "800 44px Poppins, sans-serif";
    g.textAlign = "center";
    g.fillText("SALDO", 320, 780);
    g.font = "800 84px Poppins, sans-serif";
    if (state === "win100") {
      g.fillStyle = "#F5C86A";
      g.fillText("100.000", 320, 880);
      g.fillStyle = "#FFFFFF";
      g.font = "800 56px Poppins, sans-serif";
      g.fillText("MENANG", 320, 960);
    } else {
      g.fillText("12.500", 320, 880);
    }
    // Loading ring only while feeding.
    if (state === "feed") {
      g.strokeStyle = "#F5C86A";
      g.lineWidth = 12;
      g.beginPath();
      g.arc(320, 512, 250, -0.6, 1.4);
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
      g.fillText("KDM", 256, 570);
      g.fillStyle = "#F5F0E8";
      g.font = "800 30px Poppins, sans-serif";
      g.fillText("SILIWANGI", 256, 616);
      // Simplified white tiger, sitting, drawn from code.
      g.fillStyle = "#F5F0E8";
      g.beginPath();
      g.ellipse(256, 690, 62, 48, 0, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.arc(256, 640, 34, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#F08A1E";
      g.beginPath();
      g.moveTo(228, 616);
      g.lineTo(238, 596);
      g.lineTo(248, 616);
      g.closePath();
      g.fill();
      g.beginPath();
      g.moveTo(264, 616);
      g.lineTo(274, 596);
      g.lineTo(284, 616);
      g.closePath();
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
