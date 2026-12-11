// Hand-painted look textures drawn on canvases (cached): grass, cobbles, stone courses, deck planks, water,
// river bed, roof tiles, bricks, plaster facades with windows/doors/timber frames, iron chain links.
import * as THREE from "three";

export const rng = (seed: number) => {
  let s = (seed * 9301 + 49297) % 233280 || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
};
const cache = new Map<string, THREE.CanvasTexture>();
export const ctex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void) => {
  let t = cache.get(key);
  if (!t) {
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    draw(cv.getContext("2d")!, rng(key.length * 131 + key.charCodeAt(0)));
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    cache.set(key, t);
  }
  return t;
};
/** clone with its own repeat */
export const rep = (t: THREE.Texture, x: number, y: number) => {
  const c = t.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c;
};
const pick = <T,>(r: () => number, a: T[]) => a[Math.floor(r() * a.length) % a.length];
const INKL = "rgba(40,30,40,0.85)";
const _jc = new THREE.Color(), _hsl = { h: 0, s: 0, l: 0 };
/** per-tile colour jitter in sRGB HSL: lightness x(1 +- dv), hue +- dh degrees, saturation x(1 +- ds) -> css hex.
 *  (MAT pass: reviewer saw tiled brick / cobbles / blocks; about +-10 % per tile breaks the repetition) */
export const jit = (r: () => number, hex: string, dv = 0.1, dh = 5, ds = 0.15) => {
  _jc.set(hex).getHSL(_hsl);
  const k = (a: number) => 1 + (r() * 2 - 1) * a;
  _jc.setHSL((_hsl.h + ((r() * 2 - 1) * dh) / 360 + 1) % 1, Math.min(1, _hsl.s * k(ds)), Math.min(0.97, _hsl.l * k(dv)));
  return "#" + _jc.getHexString();
};

export const grass = () => ctex("grass", 512, 512, (g, r) => {
  g.fillStyle = "#79b950"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 70; i++) { g.fillStyle = pick(r, ["rgba(96,160,60,.35)", "rgba(140,205,95,.3)"]); g.beginPath(); g.ellipse(r() * 512, r() * 512, 30 + r() * 60, 18 + r() * 30, r() * 3, 0, 7); g.fill(); }
  g.lineCap = "round";
  for (let i = 0; i < 2600; i++) {
    const x = r() * 512, y = r() * 512, l = 5 + r() * 8;
    g.strokeStyle = pick(r, ["#5f9c3d", "#8fcc5f", "#6aa844", "#9ad46a"]); g.lineWidth = 2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - l); g.stroke();
  }
  for (let i = 0; i < 30; i++) { g.fillStyle = pick(r, ["#fff7d0", "#ffe066", "#ffb3c8"]); g.beginPath(); g.arc(r() * 512, r() * 512, 3, 0, 7); g.fill(); }
});

export const cobble = () => ctex("cobble", 512, 512, (g, r) => {
  // Batch 1c fix: the old cobble drew a 16x16 grid of light ellipses with
  // a white highlight spot on a darker ground, which read as shiny coins
  // at a low camera angle. Now it is interlocking rounded-rectangle
  // stones in staggered courses with dark mortar gaps and no white
  // highlight, so it reads as a cobbled street, not a pile of coins.
  g.fillStyle = "#6e5f4c"; g.fillRect(0, 0, 512, 512);
  const rows = 8, rh = 512 / rows;
  for (let row = 0; row < rows; row++) {
    const y = row * rh;
    let x = row % 2 ? -40 : 0;
    while (x < 512) {
      const w = 70 + r() * 40;
      g.fillStyle = pick(r, ["#b8a684", "#a8946e", "#c4b294", "#9c8a66"]);
      rr(g, x + 3, y + 3, w - 6, rh - 6, 10); g.fill();
      g.fillStyle = "rgba(0,0,0,0.10)";
      rr(g, x + 3, y + rh - 12, w - 6, 9, 6); g.fill();
      x += w;
    }
  }
});

export const stone = (key = "stone", cols = ["#cbbfa6", "#bdb197", "#d4c8ae", "#b3a88f"]) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = "#5d5446"; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 8; row++) {
    let x = row % 2 ? -60 : 0;
    while (x < 512) {
      const w = 90 + r() * 70;
      g.fillStyle = pick(r, cols);
      g.fillRect(x + 3, row * 64 + 3, w - 6, 58);
      g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(x + 3, row * 64 + 3, w - 6, 8);
      g.fillStyle = "rgba(0,0,0,.08)"; for (let k = 0; k < 6; k++) g.fillRect(x + 6 + r() * (w - 16), row * 64 + 10 + r() * 44, 4, 3);
      x += w;
    }
  }
});

export const planks = () => ctex("planks", 512, 512, (g, r) => {
  for (let i = 0; i < 16; i++) {
    g.fillStyle = pick(r, ["#c68a52", "#b97c46", "#d39a5f", "#bf8550"]);
    g.fillRect(0, i * 32, 512, 32);
    g.strokeStyle = "rgba(120,70,35,.35)"; g.lineWidth = 1.5;
    for (let k = 0; k < 3; k++) { const y = i * 32 + 6 + r() * 20; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + 4, 340, y - 4, 512, y + (r() - 0.5) * 4); g.stroke(); }
    g.fillStyle = "#4a2f1c"; g.fillRect(0, i * 32, 512, 3);
    const cut = r() * 512; g.fillRect(cut, i * 32, 3, 32);
    g.fillStyle = "#3b2618"; for (const x of [20, 492]) { g.beginPath(); g.arc(x, i * 32 + 16, 2.5, 0, 7); g.fill(); }
  }
});

export const beam = () => ctex("beam", 256, 256, (g, r) => {
  g.fillStyle = "#a8743f"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(85,48,20,.16)"; g.lineWidth = 2.5;
  for (let i = 0; i < 22; i++) { const y = r() * 256; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(90, y + 5, 170, y - 5, 256, y); g.stroke(); }
});

export const water = () => ctex("water", 512, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#3d92da"); gr.addColorStop(0.5, "#3487d0"); gr.addColorStop(1, "#3d92da");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.lineCap = "round";
  // Round 1f (FASE 1, global sea): the 1e sea still read as a flat blue
  // band because the crests were thin (lineWidth 3-6, alpha ~0.5) and the
  // sea material colour (#2E5A6A) multiplied them dark. Now 170 long
  // bold crests (lineWidth 4-9, alpha 0.55-0.75) + 50 bright glints, so
  // the wave texture reads at still distance. The 30 soft-blue speckles
  // are REMOVED: they read as dark dots floating on the sea (S03 QA).
  for (let i = 0; i < 170; i++) {
    const x = r() * 512, y = r() * 512, l = 40 + r() * 110;
    g.strokeStyle = pick(r, ["rgba(150,210,248,.75)", "rgba(120,190,242,.7)", "rgba(225,246,255,.75)"]); g.lineWidth = 4 + r() * 5;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 8, x + l, y); g.stroke();
  }
  for (let i = 0; i < 50; i++) {
    const x = r() * 512, y = r() * 512, l = 20 + r() * 40;
    g.strokeStyle = "rgba(235,248,255,.8)"; g.lineWidth = 2 + r() * 1.5;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y - 2); g.stroke();
  }
});

export const bed = () => ctex("bed", 512, 512, (g, r) => {
  g.fillStyle = "#a88f62"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { g.fillStyle = pick(r, ["#8f7a52", "#bca37a", "#9c8a66", "#7d6c4c"]); g.beginPath(); g.ellipse(r() * 512, r() * 512, 4 + r() * 9, 3 + r() * 6, r() * 3, 0, 7); g.fill(); }
});

export const roof = (col: string) => ctex("roof" + col, 512, 512, (g, r) => {
  g.fillStyle = "#3b2a2a"; g.fillRect(0, 0, 512, 512);
  const base = new THREE.Color(col);
  for (let row = 0; row < 16; row++) for (let i = -1; i < 9; i++) {
    const x = i * 64 + (row % 2) * 32, y = row * 32, c = base.clone().offsetHSL(0, 0, (r() - 0.5) * 0.08);
    g.fillStyle = `#${c.getHexString()}`; g.strokeStyle = INKL; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(x + 2, y); g.lineTo(x + 62, y); g.lineTo(x + 62, y + 22); g.quadraticCurveTo(x + 32, y + 36, x + 2, y + 22); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(x + 6, y + 3, 50, 5);
  }
});

/** MAT round 3: brick colour with strong per-brick value variation (lightness +-24 %), plus ~1 in 8 dark clinker
 *  and ~1 in 10 pale, sun-bleached bricks, so a wall reads as hand-laid bricks rather than a flat red print */
const brickCol = (r: () => number) => {
  const c = jit(r, pick(r, ["#c0583a", "#b44f35", "#c8643f", "#a94a33", "#cf6e45", "#b9603f"]), 0.24, 6, 0.15), u = r();
  return u < 0.12 ? dim(c, 0.68) : u > 0.9 ? dim(c, 1.22) : c;
};
/** scale the HSL lightness of a hex colour */
const dim = (hex: string, k: number) => {
  _jc.set(hex).getHSL(_hsl);
  _jc.setHSL(_hsl.h, _hsl.s, Math.min(0.92, _hsl.l * k));
  return "#" + _jc.getHexString();
};
export const brick = () => ctex("brick", 512, 512, (g, r) => {
  g.fillStyle = "#e6d3b3"; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 16; row++) for (let i = 0; i < 8; i++) {
    const c = brickCol(r);
    const x = i * 64 + (row % 2) * 32 + 2, y = row * 32 + 2;
    for (const ox of [0, -512]) { // seamless in x
      g.fillStyle = c; g.fillRect(x + ox, y, 60, 28);
      g.fillStyle = "rgba(255,235,210,0.16)"; g.fillRect(x + ox + 2, y, 56, 3); // light top lip
      g.fillStyle = "rgba(70,30,20,0.14)"; g.fillRect(x + ox + 2, y + 25, 56, 3);
    }
  }
  for (let i = 0; i < 9; i++) { // sparse soot / weathering blotches
    const x = r() * 512, y = r() * 512, rad = 30 + r() * 70;
    for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) {
      g.save(); g.translate(x + ox, y + oy); g.scale(1.3, 1);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, rad);
      gr.addColorStop(0, "rgba(70,45,35,0.13)"); gr.addColorStop(1, "rgba(70,45,35,0)");
      g.fillStyle = gr; g.fillRect(-rad, -rad, 2 * rad, 2 * rad); g.restore();
    }
  }
});

export const chainTex = () => ctex("chain", 128, 512, (g) => {
  g.fillStyle = "#2c2f36"; g.fillRect(0, 0, 128, 512);
  for (let i = 0; i < 8; i++) {
    g.strokeStyle = "#565c66"; g.lineWidth = 14;
    g.beginPath(); g.ellipse(64, i * 64 + 32, 34, 26, 0, 0, 7); g.stroke();
    g.strokeStyle = "rgba(255,255,255,.22)"; g.lineWidth = 4;
    g.beginPath(); g.ellipse(64, i * 64 + 32, 34, 26, 0, 3.6, 5.4); g.stroke();
  }
});

/** plaster/brick facade, w x h metres at 48 px/m: floors of shuttered windows, optional door + timber frame */
export const facade = (key: string, wm: number, hm: number, o: { wall: string; shutter: string; door?: boolean; timber?: boolean; brick?: boolean }) =>
  ctex("fac" + key, Math.round(wm * 48), Math.round(hm * 48), (g, r) => {
    const W = Math.round(wm * 48), H = Math.round(hm * 48);
    if (o.brick) { g.fillStyle = g.createPattern(brick().image as HTMLCanvasElement, "repeat")!; g.fillRect(0, 0, W, H); }
    else {
      g.fillStyle = o.wall; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "0,0,0"},.05)`; g.beginPath(); g.ellipse(r() * W, r() * H, 20 + r() * 40, 10 + r() * 20, 0, 0, 7); g.fill(); }
    }
    const floors = Math.max(1, Math.floor(hm / 2.8));
    if (o.timber) {
      g.fillStyle = "#5b3a24";
      g.fillRect(0, 0, 10, H); g.fillRect(W - 10, 0, 10, H); g.fillRect(0, 0, W, 10);
      for (let fl = 1; fl < floors; fl++) g.fillRect(0, H - fl * 2.8 * 48 - 5, W, 10);
    }
    g.fillStyle = "rgba(60,45,40,.35)"; g.fillRect(0, H - 22, W, 22);
    const nWin = Math.max(1, Math.floor(wm / 2.2));
    for (let fl = 0; fl < floors; fl++) for (let i = 0; i < nWin; i++) {
      const cx = ((i + 0.5) * W) / nWin, by = H - fl * 2.8 * 48 - 0.9 * 48;
      if (o.door && fl === 0 && i === Math.floor(nWin / 2)) {
        const dw = 1.1 * 48, dh = 2.1 * 48;
        g.fillStyle = "#7a4a2c"; g.strokeStyle = INKL; g.lineWidth = 3;
        g.beginPath(); g.moveTo(cx - dw / 2, H); g.lineTo(cx - dw / 2, H - dh + dw / 2); g.arc(cx, H - dh + dw / 2, dw / 2, Math.PI, 0); g.lineTo(cx + dw / 2, H); g.fill(); g.stroke();
        g.fillStyle = "#e8c45a"; g.beginPath(); g.arc(cx + dw / 3, H - dh / 2, 3.5, 0, 7); g.fill();
        continue;
      }
      const ww = 0.9 * 48, wh = 1.3 * 48, x0 = cx - ww / 2, y0 = by - wh;
      g.fillStyle = o.shutter; g.strokeStyle = INKL; g.lineWidth = 2.5;
      for (const sx of [x0 - ww / 2 - 2, x0 + ww + 2]) { g.fillRect(sx, y0, ww / 2, wh); g.strokeRect(sx, y0, ww / 2, wh); }
      g.fillStyle = "#f4efe2"; g.fillRect(x0 - 4, y0 - 4, ww + 8, wh + 8);
      const gg = g.createLinearGradient(x0, y0, x0 + ww, y0 + wh); gg.addColorStop(0, "#8fd0f5"); gg.addColorStop(1, "#3f7fc0");
      g.fillStyle = gg; g.fillRect(x0, y0, ww, wh);
      g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.moveTo(x0 + 6, y0 + wh * 0.55); g.lineTo(x0 + ww * 0.55, y0 + 6); g.lineTo(x0 + ww * 0.75, y0 + 6); g.lineTo(x0 + 6, y0 + wh * 0.8); g.fill();
      g.fillStyle = "#f4efe2"; g.fillRect(cx - 2, y0, 4, wh); g.fillRect(x0, y0 + wh / 2 - 2, ww, 4);
      g.strokeRect(x0 - 4, y0 - 4, ww + 8, wh + 8);
      g.fillStyle = "#e6dccb"; g.fillRect(x0 - 8, by, ww + 16, 7); g.strokeRect(x0 - 8, by, ww + 16, 7);
    }
  });

// ---------------- HD painters (textures.md 5.1, from compare/textures/proto/paint_recipe.ts) ----------------
type R = () => number;
type G = CanvasRenderingContext2D;
const U = (r: R, a: number, b: number) => a + (b - a) * r();
const TAU = Math.PI * 2;

/** run fn at x and again one tile over when [x, x + w] crosses the left / right edge (seamless repeat in x) */
const wrapX = (W: number, x: number, w: number, fn: (x: number) => void) => {
  fn(x);
  if (x + w > W) fn(x - W);
  if (x < 0) fn(x + W);
};
/** same for a scattered mark of radius rad, in x and y */
const wrap2 = (W: number, H: number, x: number, y: number, rad: number, fn: (x: number, y: number) => void) => {
  for (const ox of [0, -W, W]) for (const oy of [0, -H, H]) {
    const X = x + ox, Y = y + oy;
    if (X + rad > 0 && X - rad < W && Y + rad > 0 && Y - rad < H) fn(X, Y);
  }
};
/** rounded-rectangle path */
const rr = (g: G, x: number, y: number, w: number, h: number, k: number) => {
  k = Math.max(0, Math.min(k, w / 2, h / 2));
  g.beginPath();
  g.moveTo(x + k, y);
  g.arcTo(x + w, y, x + w, y + h, k); g.arcTo(x + w, y + h, x, y + h, k);
  g.arcTo(x, y + h, x, y, k); g.arcTo(x, y, x + w, y, k);
  g.closePath();
};
/** soft elliptical blotch (radial gradient) stretched sx along x */
const blotch = (g: G, x: number, y: number, rad: number, sx: number, rgb: string, a: number) => {
  g.save(); g.translate(x, y); g.scale(sx, 1);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, rad);
  gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(-rad, -rad, rad * 2, rad * 2);
  g.restore();
};
/** long, soft wood-grain stroke along +x; random offsets drawn once so the wrapped copy matches */
const grain = (g: G, r: R, W: number, x: number, y: number, len: number, amp: number, lw: number, col: string) => {
  const n = Math.max(2, Math.round(len / 180));
  const dy = Array.from({ length: n + 1 }, () => (r() - 0.5) * 2 * amp);
  wrapX(W, x, len, (xx) => {
    g.strokeStyle = col; g.lineWidth = lw; g.lineCap = "round";
    g.beginPath(); g.moveTo(xx, y + dy[0]);
    for (let i = 1; i <= n; i++) {
      const x1 = xx + (len * i) / n;
      g.quadraticCurveTo(x1 - len / n / 2, y + (dy[i - 1] + dy[i]) / 2 + (i % 2 ? 0.3 : -0.3) * amp, x1, y + dy[i]);
    }
    g.stroke();
  });
};
/** nail / bolt head with a small painted glint (ref: dark dots with a white catch-light) */
const nail = (g: G, x: number, y: number, rad: number, col = "#3a2212") => {
  g.fillStyle = col; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill();
  g.fillStyle = "rgba(255,240,215,0.55)"; g.beginPath(); g.arc(x - rad * 0.32, y - rad * 0.32, rad * 0.36, 0, TAU); g.fill();
};

// ---------------------------------------------------------------------------------------------------------------
/** Deck top, transverse boards. 2048 px = 2 m x 2 m (1024 texels/m: the 0.5 m lens then magnifies ~5.8 px per
 *  texel, the same as the reference's closest deck shot, 10-90 % edge ramp ~4.8 px at 1080p).
 *  Canvas y runs along the bridge (z): 8 boards of 0.25 m = 256 px. world.ts deckTop uv -> [0, z / 2, 2.5, z / 2].
 *  Ref: board-to-board L* std 1.2-4.2 (ours 5-6), within-board 1.3-2.6, gaps ~4 % of the pitch (FWHM) dark brown
 *  #571e00-#6b2903 (dL* 40-48), sunlit lip +4..7 L*, shaded lip -3..-6 L*, nails + rare knots. */
export const planksHD = () => ctex("planksHD", 2048, 2048, (g, r) => {
  const S = 2048, B = 256, GAP = 12;
  // albedo: under the current day light sunlit boards must then measure L* 72-80 on screen (ref #f8bb60, #dea04b,
  // #e28c29, #ffab49). MAT round 3: the merged grade lifts deck chroma ~x1.4 and hue ~+10 deg (the #eaa45a set landed
  // as lemon #f1b333, C* 70, h 80), so these are ochre / tan albedos (Lab L 61-69, C* 31-35, h 64-70): on screen
  // ochre wood about C* 45, h 72-78
  const fills = ["#c99669", "#c18e64", "#d19f6e", "#bb8961", "#c69466", "#c79b6f"];
  for (let i = 0; i < 8; i++) {
    const y = i * B;
    g.save(); g.beginPath(); g.rect(0, y, S, B); g.clip();
    g.fillStyle = jit(r, pick(r, fills), 0.05, 3, 0.08); g.fillRect(0, y, S, B);
    for (let k = 0; k < 5; k++) { // broad tone drift along the board, +-2 L*
      const x = U(r, 0, S), rad = U(r, 120, 260), light = r() > 0.5;
      wrapX(S, x - rad * 3, rad * 6, (xx) => blotch(g, xx + rad * 3, y + B / 2, rad, 3, light ? "255,236,200" : "110,60,25", light ? 0.12 : 0.1));
    }
    for (let k = 0; k < 18; k++) { // grain: long, thin, clearly visible; never as dark or as wide as a seam
      const light = r() < 0.25;
      grain(g, r, S, U(r, 0, S), y + U(r, 16, B - 16), U(r, 500, 1600), U(r, 2, 8), U(r, 2, 4),
        light ? "rgba(255,232,195,0.2)" : "rgba(95,48,18,0.3)");
    }
    for (let k = 0; k < 4; k++) // a few longer figure lines (darker, still thinner than a seam)
      grain(g, r, S, U(r, 0, S), y + U(r, 30, B - 30), U(r, 900, 1900), U(r, 4, 10), 3.5, "rgba(70,32,10,0.4)");
    if (r() < 0.35) { // knot, about one board in three
      const kx = U(r, 120, S - 120), ky = y + U(r, 70, B - 70), rx = U(r, 14, 24), ry = rx * U(r, 0.45, 0.6);
      g.strokeStyle = "rgba(140,82,36,0.20)"; g.lineWidth = 2;
      g.beginPath(); g.ellipse(kx, ky, rx * 2.3, ry * 1.9, 0, 0, TAU); g.stroke();
      g.fillStyle = "rgba(150,88,38,0.30)"; g.beginPath(); g.ellipse(kx, ky, rx, ry, 0, 0, TAU); g.fill();
      g.strokeStyle = "rgba(105,55,22,0.55)"; g.lineWidth = 2.5; g.stroke();
    }
    for (let k = 0; k < 3; k++) blotch(g, U(r, 100, S - 100), y + U(r, 40, B - 40), U(r, 40, 110), 1.6, "120,70,30", 0.06); // wear
    // board edges: sunlit lip on one side, soft darkening on the other
    g.fillStyle = "rgba(255,238,200,0.35)"; g.fillRect(0, y + GAP / 2 + 1, S, 3);
    const sh = g.createLinearGradient(0, y + B - GAP / 2 - 18, 0, y + B - GAP / 2);
    sh.addColorStop(0, "rgba(80,35,10,0)"); sh.addColorStop(1, "rgba(80,35,10,0.24)");
    g.fillStyle = sh; g.fillRect(0, y + B - GAP / 2 - 18, S, 18);
    // one butt joint per board per tile (staggered), nailed both sides; joist nails every 1 m
    const jx = U(r, 90, S - 90);
    g.fillStyle = "#24110a"; g.fillRect(jx - 3, y, 7, B);
    g.fillStyle = "rgba(255,238,200,0.30)"; g.fillRect(jx + 4, y, 2, B);
    for (const nx of [jx - 24, jx + 24]) for (const f of [0.28, 0.72]) nail(g, nx, y + B * f, 5, "#22140c");
    for (const nx of [512, 1536]) for (const f of [0.3, 0.7]) nail(g, nx + U(r, -3, 3), y + B * f, 5, "#22140c");
    g.restore();
  }
  for (let i = 0; i <= 8; i++) { // seams last: 12 px near-black core + 3 px soft rim (~5 % of the pitch: survives mips)
    g.fillStyle = "rgba(40,18,8,0.6)"; g.fillRect(0, i * B - GAP / 2 - 3, S, GAP + 6);
    g.fillStyle = "#1c0c05"; g.fillRect(0, i * B - GAP / 2, S, GAP);
  }
});

/** Deck side beams / stringers: 1024 x 512 = 3 m along the beam x 1 m (matches the side uv: z / 3, height in m).
 *  Ours rendered #231001 (L* 7, reads as a black hole); ref timber in shade stays at L* 27-34 (#77331b, #632918). */
export const beamHD = () => ctex("beamHD", 1024, 512, (g, r) => {
  const W = 1024, H = 512, T = H / 7; // 0.143 m timbers
  for (let k = 0; k < 7; k++) {
    const y = k * T;
    g.save(); g.beginPath(); g.rect(0, y, W, T); g.clip();
    g.fillStyle = pick(r, ["#a8743f", "#9e6b39", "#b07a44"]); g.fillRect(0, y, W, T);
    for (let i = 0; i < 6; i++) {
      const light = r() < 0.3;
      grain(g, r, W, U(r, 0, W), y + U(r, 8, T - 8), U(r, 250, 700), U(r, 1.5, 4), U(r, 1.5, 3), light ? "rgba(255,232,190,0.12)" : "rgba(85,48,20,0.16)");
    }
    g.fillStyle = "rgba(255,235,195,0.30)"; g.fillRect(0, y + 3, W, 3);
    const sh = g.createLinearGradient(0, y + T - 12, 0, y + T);
    sh.addColorStop(0, "rgba(60,28,8,0)"); sh.addColorStop(1, "rgba(60,28,8,0.26)");
    g.fillStyle = sh; g.fillRect(0, y + T - 12, W, 12);
    const jx = U(r, 120, W - 120);
    g.fillStyle = "#4a2510"; g.fillRect(jx - 2, y, 4, T);
    for (const bx of [jx - 30, jx + 30]) nail(g, bx, y + T / 2, 7, "#2f2a2a");
    g.restore();
    g.fillStyle = "#4a2510"; g.fillRect(0, y - 1.5, W, 3); // seam between timbers
  }
});

/** Ashlar courses, 1024 px per tile: with boxGeo tile 2 (towers) courses are 0.25 m at 512 texels/m; with the 4 m
 *  quad tile (quay walls) 0.5 m blocks. Ref: blocks #c2b2a5 / #cdbdb0 (C* 5-12), mortar dL* -14..-20 and only
 *  2.8-3.6 px wide at 1080p (ours #503f26, 5.4 px, yellow C* 18), top bevel +5 L*, bottom -3 L*, 2-4 px speckles,
 *  hairline cracks. Joint = 7 px = 5.5 % of a course. */
/** MAT pass: warm palettes per key. The two-tone shade multiplies by a blue-violet (shade.ts), so the old neutral
 *  greys rendered lavender on every shaded tower / quay face; warm sandstone / cream albedos stay warm in shade. */
// MAT round 3: saturation -35 % (HSL) on every stone palette -> neutral warm grey / beige, not cream-pink
const STONE_PAL: Record<string, { cols: string[]; mortar: string }> = {
  stoneHD: { cols: ["#d6c4a8", "#cbb89c", "#decfb5", "#c2ae91", "#d0bea2"], mortar: "#a08e76" },
  towerHD: { cols: ["#d6c4a8", "#cbb89c", "#decfb5", "#c2ae91", "#d0bea2"], mortar: "#a08e76" },
  tstoneHD: { cols: ["#e2d5bc", "#d7c8ac", "#e9dec9", "#ccbca1"], mortar: "#a69881" },
  wallHD: { cols: ["#c3b198", "#b8a68b", "#cdbda3", "#af9c83", "#beac94"], mortar: "#887762" },
  copeHD: { cols: ["#e5d9c1", "#dbcdb5", "#ebe1ce", "#d3c4ac"], mortar: "#a99982" },
};
/** keys painted on a 2048 canvas shown at repeat 0.5: same block size and texel density, half as many repeats */
const STONE_BIG = new Set(["towerHD", "tstoneHD", "wallHD", "stoneHD"]);
export const stoneHD = (key = "stoneHD", cols = ["#ddd0bf", "#d3c5b3", "#e5d9c9", "#cabba8"], mortar = "#a39584") => {
  const pal = STONE_PAL[key];
  if (pal) { cols = pal.cols; mortar = pal.mortar; }
  const S = STONE_BIG.has(key) ? 2048 : 1024;
  const t = ctex(key, S, S, (g, r) => {
    const RH = 128, J = 7;
    g.fillStyle = mortar; g.fillRect(0, 0, S, S);
    for (let row = 0; row < S / RH; row++) {
      const y = row * RH, ws: number[] = [];
      let sum = 0;
      while (sum < S) { const w = U(r, 200, 360); ws.push(w); sum += w; }
      const k = S / sum; // stretch so every course closes exactly on the tile width
      let x = (row % 2) * 140 + U(r, 0, 60);
      for (const w0 of ws) {
        const w = w0 * k, col = jit(r, pick(r, cols), 0.1, 5, 0.18), dl = U(r, -1, 1);
        const sp = Array.from({ length: 16 }, () => [r(), r(), U(r, 1, 2.2), r() < 0.6 ? 1 : 0]);
        const crack = r() < 0.15 ? Array.from({ length: 4 }, () => [r(), r()]) : null;
        wrapX(S, x % S, w, (xx) => {
          const X = xx + J / 2, Y = y + J / 2, BW = w - J, BH = RH - J;
          rr(g, X, Y, BW, BH, 5); g.fillStyle = col; g.fill();
          g.fillStyle = dl > 0 ? `rgba(255,252,245,${0.07 * dl})` : `rgba(70,55,45,${-0.06 * dl})`; g.fill();
          g.fillStyle = "rgba(255,252,245,0.22)"; g.fillRect(X + 3, Y, BW - 6, 6);        // top bevel
          g.fillStyle = "rgba(255,252,245,0.10)"; g.fillRect(X, Y + 4, 4, BH - 8);        // left bevel
          g.fillStyle = "rgba(70,55,45,0.14)"; g.fillRect(X + 3, Y + BH - 5, BW - 6, 5); // bottom shade
          for (const [u, v, s, dark] of sp) {
            g.fillStyle = dark ? "rgba(95,82,72,0.38)" : "rgba(255,255,255,0.35)";
            g.beginPath(); g.arc(X + 6 + u * (BW - 12), Y + 8 + v * (BH - 16), s, 0, TAU); g.fill();
          }
          if (crack) {
            g.strokeStyle = "rgba(110,90,70,0.45)"; g.lineWidth = 1.2; g.beginPath();
            crack.forEach(([u, v], i) => { const px = X + 10 + u * (BW - 20), py = Y + 10 + v * (BH - 20); if (i) g.lineTo(px, py); else g.moveTo(px, py); });
            g.stroke();
          }
        });
        x += w;
      }
    }
    // sparse grime: soft dirt patches across several blocks and a few rain streaks (break the tile repetition)
    const n = (S / 1024) ** 2;
    for (let i = 0; i < 14 * n; i++) {
      const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 50, 170), dark = r() < 0.75;
      wrap2(S, S, x, y, rad * 1.4, (xx, yy) => blotch(g, xx, yy, rad, 1.4, dark ? "105,82,55" : "255,246,225", dark ? U(r, 0.07, 0.13) : 0.09));
    }
    for (let i = 0; i < 8 * n; i++) {
      const x = U(r, 0, S), y = U(r, 0, S * 0.8), w = U(r, 8, 26), h = U(r, 90, 300);
      const gr = g.createLinearGradient(0, y, 0, y + h);
      gr.addColorStop(0, "rgba(95,75,52,0.14)"); gr.addColorStop(1, "rgba(95,75,52,0)");
      wrapX(S, x, w, (xx) => { g.fillStyle = gr; g.fillRect(xx, y, w, h); });
    }
    for (let i = 0; i < 160 * n; i++) { // pebble-size dark / light pits
      const x = U(r, 0, S), y = U(r, 0, S), s = U(r, 1.2, 3), d = r() < 0.65;
      g.fillStyle = d ? "rgba(90,70,50,0.32)" : "rgba(255,248,230,0.35)";
      g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill();
    }
  });
  t.repeat.set(1024 / S, 1024 / S);
  return t;
};

/** Cobbled quay: granite setts in staggered courses, 1024 px = 4 m (256 texels/m; setts 0.19-0.28 x 0.167 m).
 *  Replaces the polka-dot ellipses (ours: regular grid, dark rims, L* std 20): low tone spread, sand-coloured
 *  joints, a soft top-left light and bottom-right shade per sett, no outline ring. */
export const cobbleHD = () => { const t = ctex("cobbleHD", 2048, 2048, (g, r) => {
  // MAT pass: 2048 px = 8 m shown at repeat 0.5 (same sett size, half the repeats), warm granite (neutral greys went
  // lavender in shade), +-10 % per-sett value / hue jitter, sparse dirt, pebbles in the joints
  const S = 2048, N = 48, CH = S / N, J = 5;
  g.fillStyle = "#867967"; g.fillRect(0, 0, S, S);
  const cols = ["#c4b6a0", "#b8aa93", "#cdc1ab", "#af9f88", "#c7baa3", "#bdb19b", "#b8ad9c"]; // round 3: sat -35 %
  for (let row = 0; row < N; row++) {
    const y = row * CH, ws: number[] = [];
    let sum = 0;
    while (sum < S) { const w = U(r, 48, 72); ws.push(w); sum += w; }
    const k = S / sum;
    let x = U(r, 0, 60);
    for (const w0 of ws) {
      const w = w0 * k, col = jit(r, pick(r, cols), 0.1, 6, 0.2), dy = U(r, -1.5, 1.5), rad = U(r, 7, 12);
      const sp = Array.from({ length: 3 }, () => [r(), r(), r() < 0.5 ? 1 : 0]);
      wrapX(S, x % S, w, (xx) => {
        const X = xx + J / 2, Y = y + J / 2 + dy, W = w - J, H = CH - J;
        rr(g, X, Y, W, H, rad); g.fillStyle = col; g.fill();
        g.save(); rr(g, X, Y, W, H, rad); g.clip();
        const gr = g.createLinearGradient(X, Y, X + W * 0.6, Y + H);
        gr.addColorStop(0, "rgba(255,250,240,0.20)"); gr.addColorStop(0.5, "rgba(255,250,240,0)"); gr.addColorStop(1, "rgba(70,58,45,0.16)");
        g.fillStyle = gr; g.fillRect(X, Y, W, H);
        g.restore();
        for (const [u, v, d] of sp) {
          g.fillStyle = d ? "rgba(90,80,68,0.35)" : "rgba(255,255,255,0.3)";
          g.beginPath(); g.arc(X + 5 + u * (W - 10), Y + 5 + v * (H - 10), 1.4, 0, TAU); g.fill();
        }
      });
      x += w;
    }
  }
  for (let i = 0; i < 40; i++) { // damp / worn / sun-bleached patches
    const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 60, 220), d = r() < 0.7;
    wrap2(S, S, x, y, rad * 1.3, (xx, yy) => blotch(g, xx, yy, rad, 1.3, d ? "90,70,48" : "255,244,220", d ? U(r, 0.06, 0.12) : 0.1));
  }
  for (let i = 0; i < 260; i++) { // pebbles and grit dabs (ref: sparse cream pebble dabs), some dark
    const x = U(r, 0, S), y = U(r, 0, S), rx = U(r, 2, 5), d = r() < 0.4;
    wrap2(S, S, x, y, 8, (xx, yy) => {
      g.fillStyle = d ? "rgba(95,78,58,0.55)" : pick(r, ["rgba(245,232,205,0.8)", "rgba(230,214,185,0.8)"]);
      g.beginPath(); g.ellipse(xx, yy, rx, rx * 0.75, 0, 0, TAU); g.fill();
    });
  }
});
t.repeat.set(0.5, 0.5);
return t; };

/** Roof tiles (or slates with slate = true), 1024 px = 4 m (256 texels/m; keep the 4 m roof uv), courses 0.25 m.
 *  No per-tile ink outline: ref tile joints are 3.3 px at 1080p and only dL* 10 (ours 9.4 px, dL* 15, INKL stroke);
 *  the course shadow carries the pattern. Canvas y runs down the slope (flip the course if v runs the other way). */
export const roofHD = (col: string, slate = false) => ctex("roofHD" + col, 1024, 1024, (g, r) => {
  const S = 1024, C = 64, TW = slate ? 52 : 77;
  g.fillStyle = col; g.fillRect(0, 0, S, S);
  for (let row = 0; row < S / C; row++) {
    const y = row * C, off = (row % 2) * TW / 2 + U(r, -6, 6);
    const n = Math.ceil(S / TW) + 1;
    for (let i = 0; i < n; i++) {
      const x = i * TW - off, tone = U(r, -1, 1);
      const fill = tone > 0 ? `rgba(255,240,225,${0.10 * tone})` : `rgba(60,25,20,${-0.10 * tone})`;
      wrapX(S, x, TW, (xx) => {
        g.fillStyle = fill; g.fillRect(xx, y, TW, C);
        const gr = g.createLinearGradient(xx, 0, xx + TW, 0); // rounded pan: light left, darker right
        gr.addColorStop(0, "rgba(255,240,225,0.12)"); gr.addColorStop(0.55, "rgba(255,240,225,0)"); gr.addColorStop(1, slate ? "rgba(20,25,35,0.10)" : "rgba(60,25,20,0.12)");
        g.fillStyle = gr; g.fillRect(xx, y, TW, C);
        g.fillStyle = slate ? "rgba(20,25,35,0.25)" : "rgba(60,25,20,0.22)"; g.fillRect(xx, y, 2, C); // thin soft joint
      });
    }
    // Round 2: course shadow and lower-lip light softened (batch 2 the
    // roofs read as odd dark horizontal stripes). Round 3: softened again
    // (batch 3 the stripes were still visible on the big cone roofs).
    g.fillStyle = slate ? "rgba(220,230,245,0.18)" : "rgba(255,235,220,0.08)"; g.fillRect(0, y + C - 9, S, 3); // lower-lip light
    g.fillStyle = slate ? "rgba(15,20,30,0.20)" : "rgba(55,22,18,0.10)"; g.fillRect(0, y + C - 5, S, 5);        // course shadow
  }
  for (let i = 0; i < 18; i++) { // weathering
    const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 40, 120);
    wrap2(S, S, x, y, rad * 1.5, (xx, yy) => blotch(g, xx, yy, rad, 1.5, "70,60,40", 0.08));
  }
});

/** Grass bank: 1024 px = 4 m (256 texels/m). Ref lawns: flat, saturated (#71b038 / #7dbf3f, L* 62-66, C* 55-64),
 *  broad soft variation (autocorrelation ~40 px at 1080p, +-4 L*), sparse tufts and flowers, low fine noise.
 *  Ours had the right hue (#6dad37) but only fine uniform noise (autocorrelation 6 px). */
export const grassHD = () => ctex("grassHD", 1024, 1024, (g, r) => {
  const S = 1024;
  // Differentiation pass: Sulawesi laterite forest floor, not Papua's bright lime savanna lawn.
  // Olive-brown base with red-brown laterite blotches and deep-green patches, grass tufts on top.
  // Fix round 1: base and light tufts darkened, the lime-yellow read as garish under the lights.
  g.fillStyle = "#5f6e2e"; g.fillRect(0, 0, S, S);
  // Round 1f (FASE 1, global ground): the 1e field still read as one
  // flat green because 16 blotches at alpha 0.35 were too few and too
  // faint at camera distance. Now 30 large blotches at alpha 0.5 in
  // three tones (laterite light, deep green, dry grass) + 24 smaller
  // ones, so the ground reads as patchy terrain, not a flat lawn.
  const patchCols = ["168,118,62", "88,110,44", "150,130,70"];
  for (let i = 0; i < 30; i++) {
    const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 90, 280);
    wrap2(S, S, x, y, rad * 1.4, (xx, yy) => blotch(g, xx, yy, rad, 1.4, patchCols[i % 3], 0.5));
  }
  for (let i = 0; i < 24; i++) {
    const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 40, 120);
    wrap2(S, S, x, y, rad * 1.4, (xx, yy) => blotch(g, xx, yy, rad, 1.4, patchCols[(i + 1) % 3], 0.3));
  }
  g.lineWidth = 2; g.lineCap = "round"; g.lineJoin = "round";
  for (let i = 0; i < 1400; i++) { // tufts ~90 per m2
    const x = U(r, 0, S), y = U(r, 0, S), h = U(r, 7, 16), lean = U(r, -3, 3), light = r() < 0.4;
    wrap2(S, S, x, y, 20, (xx, yy) => {
      g.strokeStyle = light ? "rgba(140,160,85,0.3)" : "rgba(70,110,40,0.45)";
      g.beginPath(); g.moveTo(xx - 3 + lean, yy - h); g.lineTo(xx, yy); g.lineTo(xx + 3 + lean, yy - h * 0.8); g.stroke();
    });
  }
  for (let i = 0; i < 6; i++) { // flowers ~0.4 per m2, smaller (r 2.5)
    // Round 1e: the yellow flowers (#f4d24a) with a gold centre read as
    // floating gold dots on land. Now white/pink only, soft green centre.
    // Round 1f: fewer + smaller, so they never read as white balls.
    const x = U(r, 0, S), y = U(r, 0, S), c = pick(r, ["#f7f3e8", "#f7f3e8", "#f3a9bb", "#f7f3e8"]);
    wrap2(S, S, x, y, 8, (xx, yy) => {
      g.fillStyle = c; g.beginPath(); g.arc(xx, yy, 2.5, 0, TAU); g.fill();
      g.fillStyle = "rgba(120,160,80,0.9)"; g.beginPath(); g.arc(xx, yy, 1.0, 0, TAU); g.fill();
    });
  }
});

/** Written document (S18): cream paper with dark ruled text lines, a red
 *  wax seal and a signature squiggle, so the treaty papers read as
 *  WRITTEN documents, not blank white slabs. Round 1f (FASE 3): the 1e
 *  colour-only dim (#E8DCC0 -> #C8B898) was invisible under the TONE lit
 *  multiplier; the fix is a darker, busier TEXTURE at the source, so the
 *  average luminance drops and the paper stops blowing out white. */
export const docTex = () => ctex("vocDoc", 256, 256, (g, r) => {
  g.fillStyle = "#B8A888"; g.fillRect(0, 0, 256, 256);
  // Parchment mottling: darker edges, lighter centre.
  const gr = g.createRadialGradient(128, 128, 20, 128, 128, 180);
  gr.addColorStop(0, "rgba(220,205,170,0.55)"); gr.addColorStop(1, "rgba(120,100,70,0.35)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  // Ruled text lines: dark, uneven lengths, so the paper reads as written.
  g.fillStyle = "rgba(60,45,30,0.75)";
  for (let i = 0; i < 10; i++) {
    const y = 28 + i * 20, w = 150 + r() * 60;
    g.fillRect(28, y, w, 5);
  }
  // Red wax seal, bottom right.
  g.fillStyle = "#A02820"; g.beginPath(); g.arc(200, 210, 22, 0, TAU); g.fill();
  g.fillStyle = "#7A1010"; g.beginPath(); g.arc(200, 210, 14, 0, TAU); g.fill();
  // Signature squiggle, bottom left.
  g.strokeStyle = "rgba(60,45,30,0.8)"; g.lineWidth = 3; g.beginPath();
  g.moveTo(30, 215); g.bezierCurveTo(50, 195, 70, 225, 95, 205); g.stroke();
});

/** Plaster / timber / brick facade at 96 px/m (2x the old 48, capped at 2048 px a side). Windows as in the ref:
 *  white trim with a thin dark line (no heavy ink), mid-tone blue-violet glass (never near-black), two diagonal
 *  glints, curtains in about a third, louvred shutters. Same options object as facade(). */
export const facadeHD = (key: string, wm: number, hm: number, o: { wall: string; shutter: string; door?: boolean; timber?: boolean; brick?: boolean }) => {
  const PX = Math.min(72, 2048 / Math.max(wm, hm)); // 72 px/m: half the GPU memory of 96 (textures.md 4)
  const W = Math.round(wm * PX), H = Math.round(hm * PX), m = (v: number) => v * PX;
  return ctex("facHD" + key, W, H, (g, r) => {
    if (o.brick) { // real-size bricks 0.25 x 0.085 m with light mortar (ref brick #cf5e30 / mortar #f6d9b1)
      g.fillStyle = "#e9d3b4"; g.fillRect(0, 0, W, H);
      const bw = m(0.25), bh = m(0.085);
      for (let y = 0, row = 0; y < H; y += bh, row++) for (let x = -(row % 2) * bw / 2; x < W; x += bw) {
        g.fillStyle = brickCol(r);
        g.fillRect(x + 1, y + 1, bw - 2, bh - 2);
      }
      const n = Math.round((wm * hm) / 12) + 3;
      for (let i = 0; i < n; i++) blotch(g, U(r, 0, W), U(r, 0, H), m(U(r, 0.4, 1.4)), 1.4, "70,40,30", U(r, 0.06, 0.12)); // soot
    } else {
      g.fillStyle = o.wall; g.fillRect(0, 0, W, H);
      const n = Math.round((wm * hm) / 3) + 6;
      for (let i = 0; i < n; i++) {
        const light = r() > 0.5;
        blotch(g, U(r, 0, W), U(r, 0, H), m(U(r, 0.4, 1.5)), 1.5, light ? "255,255,255" : "120,90,60", light ? 0.07 : 0.05);
      }
      for (let i = 0; i < 4; i++) { // hairline cracks
        let x = U(r, 0, W), y = U(r, 0, H * 0.8);
        g.strokeStyle = "rgba(120,100,80,0.35)"; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y);
        for (let k = 0; k < 4; k++) { x += m(U(r, -0.08, 0.08)); y += m(U(r, 0.04, 0.12)); g.lineTo(x, y); }
        g.stroke();
      }
    }
    const floors = Math.max(1, Math.floor(hm / 2.8));
    const nWin = Math.max(1, Math.floor(wm / 2.2));
    g.fillStyle = "rgba(70,55,45,0.28)"; g.fillRect(0, H - m(0.45), W, m(0.45)); // plinth
    g.fillStyle = "rgba(70,55,45,0.35)"; g.fillRect(0, H - m(0.45), W, 2);
    const timberBeam = (x: number, y: number, w: number, h: number) => {
      g.fillStyle = "#6e4a30"; g.fillRect(x, y, w, h);
      g.strokeStyle = "rgba(40,25,15,0.5)"; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, w - 2, h - 2);
      g.fillStyle = "rgba(255,230,200,0.22)"; g.fillRect(x + 2, y + 2, w - 4, 2);
    };
    if (o.timber) {
      const t = m(0.18);
      timberBeam(0, 0, t, H); timberBeam(W - t, 0, t, H); timberBeam(0, 0, W, t);
      for (let fl = 1; fl < floors; fl++) timberBeam(0, H - m(fl * 2.8) - t / 2, W, t);
      for (let i = 1; i < nWin; i++) timberBeam((i * W) / nWin - t / 2, 0, t, H - m(2.8)); // posts, upper floors
    }
    const door = (cx: number) => {
      const dw = m(1.1), dh = m(2.1);
      const path = (k: number) => {
        g.beginPath(); g.moveTo(cx - dw / 2 - k, H); g.lineTo(cx - dw / 2 - k, H - dh + dw / 2);
        g.arc(cx, H - dh + dw / 2, dw / 2 + k, Math.PI, 0); g.lineTo(cx + dw / 2 + k, H); g.closePath();
      };
      path(m(0.1)); g.fillStyle = "#e9e2d4"; g.fill(); g.strokeStyle = "rgba(60,45,40,0.6)"; g.lineWidth = 1.5; g.stroke();
      path(0); g.fillStyle = "#7a4a2c"; g.fill();
      g.save(); path(0); g.clip();
      for (let x = cx - dw / 2 + m(0.14); x < cx + dw / 2; x += m(0.14)) {
        g.fillStyle = "rgba(40,20,10,0.45)"; g.fillRect(x - 1, H - dh, 2, dh);
        g.fillStyle = "rgba(255,225,190,0.15)"; g.fillRect(x + 1, H - dh, 2, dh);
      }
      g.restore();
      path(0); g.strokeStyle = "rgba(40,25,15,0.7)"; g.lineWidth = 2; g.stroke();
      nail(g, cx + dw / 3, H - dh / 2, m(0.035), "#d9b04a");
    };
    for (let fl = 0; fl < floors; fl++) for (let i = 0; i < nWin; i++) {
      const cx = ((i + 0.5) * W) / nWin, by = H - m(fl * 2.8 + 0.9);
      if (o.door && fl === 0 && i === Math.floor(nWin / 2)) { door(cx); continue; }
      const ww = m(0.85), wh = m(1.25), x0 = cx - ww / 2, y0 = by - wh, tr = m(0.08), sw = m(0.45);
      for (const sx of [x0 - tr - sw - m(0.02), x0 + ww + tr + m(0.02)]) { // louvred shutters
        g.fillStyle = o.shutter; g.fillRect(sx, y0, sw, wh);
        const lw = Math.max(1.5, m(0.012));
        for (let ly = y0 + m(0.06); ly < y0 + wh - m(0.04); ly += m(0.06)) {
          g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(sx + m(0.04), ly, sw - m(0.08), lw);
          g.fillStyle = "rgba(255,255,255,0.14)"; g.fillRect(sx + m(0.04), ly + lw, sw - m(0.08), 1);
        }
        g.strokeStyle = "rgba(0,0,0,0.18)"; g.lineWidth = m(0.03); g.strokeRect(sx + m(0.015), y0 + m(0.015), sw - m(0.03), wh - m(0.03));
        g.strokeStyle = "rgba(40,30,40,0.55)"; g.lineWidth = 1.5; g.strokeRect(sx, y0, sw, wh);
      }
      g.fillStyle = "#f7f2e8"; g.fillRect(x0 - tr, y0 - tr, ww + 2 * tr, wh + 2 * tr); // trim
      const gl = g.createLinearGradient(0, y0, 0, y0 + wh);
      gl.addColorStop(0, "#8d9cdb"); gl.addColorStop(1, "#5761a8"); // ref glass #6670b0
      g.fillStyle = gl; g.fillRect(x0, y0, ww, wh);
      if (r() < 0.35) { // curtains from the top corners
        g.fillStyle = pick(r, ["#f5c4c8", "#f3e3c6", "#d7e6cf"]);
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + ww * 0.42, y0); g.lineTo(x0, y0 + wh * 0.75); g.fill();
        g.beginPath(); g.moveTo(x0 + ww, y0); g.lineTo(x0 + ww * 0.58, y0); g.lineTo(x0 + ww, y0 + wh * 0.75); g.fill();
      }
      g.save(); g.beginPath(); g.rect(x0, y0, ww, wh); g.clip(); // two diagonal glints
      g.fillStyle = "rgba(255,255,255,0.5)";
      for (const [a, b] of [[0.3, m(0.07)], [0.58, m(0.035)]]) {
        g.save(); g.translate(x0 + ww * a, y0 + wh * 0.5); g.rotate(Math.PI / 4); g.fillRect(-b / 2, -wh, b, wh * 2); g.restore();
      }
      g.restore();
      g.fillStyle = "#f7f2e8"; g.fillRect(cx - m(0.02), y0, m(0.04), wh); g.fillRect(x0, y0 + wh * 0.45 - m(0.02), ww, m(0.04)); // mullions
      g.strokeStyle = "rgba(60,45,40,0.6)"; g.lineWidth = 1.5; g.strokeRect(x0 - tr, y0 - tr, ww + 2 * tr, wh + 2 * tr);
      g.strokeStyle = "rgba(60,45,40,0.45)"; g.strokeRect(x0, y0, ww, wh);
      g.fillStyle = "#ebe3d4"; g.fillRect(x0 - tr - m(0.06), by + tr, ww + 2 * tr + m(0.12), m(0.07)); // sill
      g.fillStyle = "rgba(60,45,40,0.35)"; g.fillRect(x0 - tr - m(0.06), by + tr + m(0.07), ww + 2 * tr + m(0.12), m(0.03));
    }
  });
};

/** River marks as a DATA texture for the water shader (world.ts): R = crest, G = trough, B = glint; 1024 px = 8 m.
 *  Two instances: a sparse one for the near band and a dense one sampled at 40 m tiles for the far band, because the
 *  ref thins the marks out towards the camera (area far 1.5-5 %, mid 0-1.6 %, near 0-0.9 %; ours 4-12 % everywhere).
 *  Ref marks: 12-30 px wide at 1080p (p90 36-97), 3-6 px tall, aspect 3-6, crest +8..+13 L* with a trough
 *  -8..-9 L* right under it, thin glint lines 1-3 x 30-100 px. The marks are short, deep, randomly turned arcs
 *  (isotropic on average): foreshortening alone then makes horizontal dashes on screen from ANY heading (aspect
 *  1 / sin(grazing) = 3.4 at 17 deg, 5.8 at 10 deg); ours drew 30-100 px strokes along u, which turn into dots /
 *  vertical streaks when the camera looks along the river. In reel-kit set colorSpace = THREE.NoColorSpace. */
export const waterMarks = (key: string, nCrest: number, nGlint: number) => ctex("waterMarks" + key, 1024, 1024, (g, r) => {
  const S = 1024;
  g.fillStyle = "#000"; g.fillRect(0, 0, S, S);
  g.globalCompositeOperation = "lighter"; // channels add independently
  g.lineCap = "round";
  for (let i = 0; i < nCrest; i++) {
    const x = U(r, 0, S), y = U(r, 0, S), w = U(r, 18, 44), sag = w * U(r, 0.3, 0.45), lw = U(r, 3, 5), a = U(r, 0, Math.PI);
    wrap2(S, S, x, y, w, (xx, yy) => {
      g.save(); g.translate(xx, yy); g.rotate(a);
      const arc = (dy: number, col: string, k: number) => {
        g.strokeStyle = col; g.lineWidth = lw * k;
        g.beginPath(); g.moveTo(-w / 2, dy); g.quadraticCurveTo(0, dy - sag * 2, w / 2, dy); g.stroke();
      };
      arc(0, "rgb(255,0,0)", 1);          // crest
      arc(lw * 1.5, "rgb(0,255,0)", 0.9); // trough right under it
      g.restore();
    });
  }
  for (let i = 0; i < nGlint; i++) { // glints: long thin straight lines
    const x = U(r, 0, S), y = U(r, 0, S), len = U(r, 40, 140), lw = U(r, 1.2, 2.4), a = U(r, 0, Math.PI);
    wrap2(S, S, x, y, len, (xx, yy) => {
      g.save(); g.translate(xx, yy); g.rotate(a); g.strokeStyle = "rgb(0,0,255)"; g.lineWidth = lw;
      g.beginPath(); g.moveTo(-len / 2, 0); g.lineTo(len / 2, 0); g.stroke(); g.restore();
    });
  }
  g.globalCompositeOperation = "source-over";
});
export const waterNear = () => waterMarks("near", 28, 5);  // ~0.3 % crest area
export const waterFar = () => waterMarks("far", 220, 30);  // ~2.5 % crest + glints, at 40 m tiles

/** Cloud sprite, 1024 x 512, three painted tones and a flat soft bottom, no outline.
 *  Ref cumulus: lit crown #f1f6fc-#fbfafd (L* 96-98, warm in haze #faedd7), mid #dadae9-#e5edf9, lavender-blue
 *  underside #b6c1f2 / #c7cedf / #d1d4e1 (L* 79-86) mostly in the bottom third, edge ramp 8-20 px at 1080p
 *  (median ~10), no dark rim in 9 of 11 clouds. Ours: one flat tone (#f0f0f0 = 83 % of the cloud), 4-5 px edge.
 *  Golden: use CLOUD_GOLD instead of multiplying the white sprite by #ffd6b8 (a tint cannot make the cool belly). */
export const CLOUD_DAY = { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" };
export const CLOUD_GOLD = { lit: "#ffd2a8", mid: "#f2a08f", shade: "#b08a80" };
export const cloudHD = (seed: number, pal = CLOUD_DAY) => ctex(`cloudHD_${pal.lit}_${seed}`, 1024, 512, (g) => {
  const r = rng(seed * 7919 + 17); // own seed: ctex keys of equal length would otherwise share shapes
  const W = 1024, base = 380;
  const n = 6 + Math.floor(r() * 4), lobes: { x: number; y: number; r: number; a: number }[] = [];
  for (let i = 0; i < n; i++) { // main row, biggest in the middle
    const t = (i + 0.5) / n, rad = (60 + 110 * Math.sin(Math.PI * t) ** 0.8) * U(r, 0.75, 1.15);
    lobes.push({ x: 170 + t * 684 + U(r, -30, 30), y: base - rad * U(r, 0.35, 0.65), r: rad, a: 0.75 + r() * 0.25 });
  }
  for (let i = 0; i < Math.floor(n / 2); i++) { // crown
    const t = U(r, 0.25, 0.75), rad = U(r, 60, 110);
    lobes.push({ x: 170 + t * 684, y: base - 150 - rad * U(r, 0.3, 0.7), r: rad, a: 0.7 + r() * 0.3 });
  }
  for (let i = 0; i < 4; i++) { // lower skirt: small lobes under the main row, so the bottom edge is ragged, never a straight line
    const t = U(r, 0.1, 0.9), rad = U(r, 35, 70);
    lobes.push({ x: 170 + t * 684, y: base + rad * U(r, 0.1, 0.45), r: rad, a: 0.5 + r() * 0.3 });
  }
  const layer = (dx: number, dy: number, k: number, col: string, blur: number) => {
    g.save(); g.filter = `blur(${blur}px)`;
    for (const l of lobes) { // each lobe its own alpha: the cloud has internal opacity variation, not one flat tone
      g.globalAlpha = l.a; g.fillStyle = col;
      g.beginPath(); g.arc(l.x + dx * l.r, l.y + dy * l.r, l.r * k, 0, TAU); g.fill();
    }
    g.restore();
  };
  layer(0, 0, 1.0, pal.shade, 6);         // silhouette in the underside tone
  layer(-0.04, -0.12, 0.9, pal.mid, 8);   // mid band
  layer(-0.1, -0.26, 0.72, pal.lit, 10);  // sunlit crown, offset up-left
  // VISUAL FIX 8 ROUND 2 (2026-12-06): feather EVERY edge. The old texture
  // only faded its FLAT bottom over 24 px, so the plane's top/side edges
  // and the straight bottom read as a hard "glass" slab once the plane was
  // rolled. (Ablation later PROVED the big pale slabs in S01/S05/S11 were
  // the ridge white patches, not these planes, but this texture still had
  // the hard edges, so it is fixed here too.) An elliptical destination-in
  // mask now fades alpha to 0 well inside all four plane borders; the
  // bottom edge is defined by the skirt lobes' arcs, never a straight line.
  g.globalCompositeOperation = "destination-in";
  g.save();
  g.translate(W / 2, base - 40);
  g.scale(1, 0.52);
  const mask = g.createRadialGradient(0, 0, 60, 0, 0, 470);
  mask.addColorStop(0, "rgba(0,0,0,1)");
  mask.addColorStop(0.72, "rgba(0,0,0,1)");
  mask.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = mask;
  g.beginPath(); g.arc(0, 0, 470, 0, TAU); g.fill();
  g.restore();
  g.globalCompositeOperation = "source-over";
});

/** Chain strand: 4 faces side by side (Strand uv: u = k / 4 around the tube), 1024 px = 2 m along (512 texels/m).
 *  Ref iron: blue-grey with a painted matcap-like bright band (#e3d5c6-#e8e7df, ~25-30 % of the area), mids
 *  #586076 / #8790a6, darks #282f41 (L* 19). Ours renders #040d16 / #050b1b (L* 3-5). */
export const chainHD = () => ctex("chainHD", 256, 1024, (g) => {
  // MAT pass: slate blue-grey (was saturated navy #262c3e / #5f6880). Only a fallback now: build.ts Strand builds
  // real link geometry for the chain material (lam("chainHD")), this map is used if anything else asks for it.
  const F = 64, P = 128; // face width, link pitch 0.25 m
  g.fillStyle = "#4a5160"; g.fillRect(0, 0, 256, 1024);
  for (let f = 0; f < 4; f++) {
    const cx = f * F + F / 2;
    for (let i = 0; i < 1024 / P; i++) {
      const cy = i * P + P / 2;
      if (i % 2 === 0) { // face-on link
        g.lineWidth = 15; g.strokeStyle = "#8a93a3"; g.beginPath(); g.ellipse(cx, cy, 22, 58, 0, 0, TAU); g.stroke();
        g.lineWidth = 2.5; g.strokeStyle = "#3a404d";
        for (const d of [-7.5, 7.5]) { g.beginPath(); g.ellipse(cx, cy, 22 + d, 58 + d, 0, 0, TAU); g.stroke(); }
        g.lineWidth = 5; g.strokeStyle = "#e4e6ea"; g.beginPath(); g.ellipse(cx, cy, 22, 58, 0, Math.PI * 1.05, Math.PI * 1.55); g.stroke();
        g.fillStyle = "#fbfaf4"; g.beginPath(); g.arc(cx - 15, cy - 40, 2.5, 0, TAU); g.fill();
      } else { // edge-on link
        rr(g, cx - 8, cy - 62, 16, 124, 8); g.fillStyle = "#7d8696"; g.fill();
        g.strokeStyle = "#3a404d"; g.lineWidth = 2.5; g.stroke();
        g.fillStyle = "#d9dce3"; g.fillRect(cx - 5, cy - 52, 3, 104);
      }
    }
  }
});


// ---------------- RICKSTYLE textures (Kawah Ijen pivot, 2026-12-06) ----------------
// Ricks Clips backgrounds are rich, textured, layered illustration, not flat
// primitives. These are all PROCEDURAL canvas textures (no AI image, no pasted
// photo, no GLB): noise, cracks, strata, stains and speckles painted in code,
// so the world reads as textured rock / water / sulfur instead of one flat colour.
/** Volcanic rock: dark basalt with warm/cool tone drift, hairline cracks,
 *  sulfur-yellow stains near vents, pebble speckles. */
export const rockVolcanic = (key = "rockVolcanic") => ctex(key, 512, 512, (g, r) => {
  // Round 1e: base #241F28 read as a near-black triangle in grey light
  // (S13/S14 volcano). Lightened so the rock reads as dark grey-brown.
  g.fillStyle = "#3A3340"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 24; i++) { // broad tone drift, warm and cool patches
    const x = r() * 512, y = r() * 512, rad = 40 + r() * 110, warm = r() > 0.5;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, warm ? "rgba(90,70,50,0.28)" : "rgba(50,60,90,0.28)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  for (let i = 0; i < 4200; i++) { // pebble speckle, dark rock tones only
    g.fillStyle = pick(r, ["#2A2430", "#403A48", "#463A30", "#4A4038", "#52483A", "#5E5244"]);
    g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 4);
  }
  for (let i = 0; i < 26; i++) { // hairline cracks, random walk
    let x = r() * 512, y = r() * 512;
    g.strokeStyle = "rgba(12,10,14,0.7)"; g.lineWidth = 1 + r() * 1.5; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 70; y += (r() - 0.5) * 70; g.lineTo(x, y); }
    g.stroke();
  }
  for (let i = 0; i < 10; i++) { // sulfur stains, soft yellow blotches
    const x = r() * 512, y = r() * 512, rad = 14 + r() * 30;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, "rgba(220,190,50,0.30)"); gr.addColorStop(1, "rgba(220,190,50,0)");
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
});

/** Crater wall (strata contrast raised, painted illustration rebuild
 *  2026-12-06): 4 thick bands (dark basalt / warm ash / pale ash / sulfur
 *  rock) with strong top lips and shaded bottoms, so the strata read at a
 *  glance instead of as one dark mass. More cracks and sulfur streaks. */
export const craterWallTex = (key = "craterWall") => ctex(key, 512, 512, (g, r) => {
  // FIX 8 (round 3): bands lightened ~2.5x (#2E2833 -> #6E626E etc.). The old
  // bands were so dark (linear albedo ~0.01) that even a wallFill at 20
  // barely moved the far wall (red test: R 7 -> 15). The far wall faces away
  // from the sun, so its only light is the wallFill + lakeLight; with these
  // bands it reads as dark painted rock (lum ~45-60) instead of a black cut.
  // Round 3b: lightened again (~1.6x) after the first lighten only lifted
  // the wall to lum 20-38 (still a visible step vs the lake at 150+).
  const bands = ["#8A7E88", "#A88A6E", "#C4AC92", "#8A6A72"];
  for (let row = 0; row < 4; row++) {
    const y = row * 128, h = 128;
    g.fillStyle = bands[row % bands.length]; g.fillRect(0, y, 512, h);
    g.fillStyle = "rgba(255,235,200,0.16)"; g.fillRect(0, y, 512, 6); // sunlit top lip
    g.fillStyle = "rgba(10,8,12,0.30)"; g.fillRect(0, y + h - 10, 512, 10); // shaded bottom
    for (let i = 0; i < 120; i++) {
      g.fillStyle = pick(r, ["rgba(255,255,255,0.10)", "rgba(0,0,0,0.12)"]);
      g.fillRect(r() * 512, y + r() * h, 3 + r() * 8, 2 + r() * 3);
    }
  }
  for (let i = 0; i < 28; i++) { // vertical cracks across bands
    let x = r() * 512, y = r() * 200;
    g.strokeStyle = "rgba(12,10,14,0.65)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 24; y += 20 + r() * 30; g.lineTo(x, y); }
    g.stroke();
  }
  for (let i = 0; i < 12; i++) { // sulfur streaks running down
    const x = r() * 512, y = r() * 150, w = 6 + r() * 14, h = 60 + r() * 140;
    const gr = g.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, "rgba(230,200,60,0.40)"); gr.addColorStop(1, "rgba(230,200,60,0)");
    g.fillStyle = gr; g.fillRect(x, y, w, h);
  }
});

/** Acid lake (REWRITE 2, visual fix 8, 2026-12-06): the old lake still read
 *  as a flat teal disc in S08 (one even radial gradient + a perfectly round
 *  foam ring = a plastic plate). Now: the depth gradient is stronger
 *  (near-black centre, pale milky shore), the foam ring is IRREGULAR
 *  (radius wobbles with angle, gaps where rocks break it), the milky swirls
 *  are bigger and fewer, the sky reflection bands are wavier and broken,
 *  and dark depth patches cluster off-centre so the water has a direction.
 *  The shoreline irregularity in 3D comes from the jittered disc geometry
 *  (world.ts) + shore boulders; this texture must not fight it with a
 *  perfect circle. Animated glints + drifting vapour (world.ts) give the
 *  moving reflection; the texture itself stays still. */
export const lakeAcidTex = (key = "lakeAcid") => ctex(key, 1024, 1024, (g, r) => {
  const S = 1024, C = 512;
  const gr = g.createRadialGradient(C, C, 20, C, C, 500);
  gr.addColorStop(0, "#062A26"); gr.addColorStop(0.4, "#147A6C"); gr.addColorStop(0.7, "#22A894");
  gr.addColorStop(0.88, "#5AC8B4"); gr.addColorStop(0.97, "#A8E8D8"); gr.addColorStop(1, "#C8F0E4");
  g.fillStyle = gr; g.fillRect(0, 0, S, S);
  // sky reflection on the far half (canvas top = far side): wavier, broken
  // bands (the old straight ellipses read as painted stripes, not sky).
  for (let i = 0; i < 4; i++) {
    const y = 60 + i * 62 + r() * 26, w = 420 + r() * 260;
    const rg = g.createLinearGradient(0, y - 22, 0, y + 22);
    rg.addColorStop(0, "rgba(200,230,255,0)"); rg.addColorStop(0.5, "rgba(200,230,255,0.20)"); rg.addColorStop(1, "rgba(200,230,255,0)");
    g.fillStyle = rg;
    g.beginPath();
    for (let k = 0; k <= 24; k++) {
      const x = C - w / 2 + (w * k) / 24;
      const yy = y + 10 * Math.sin((k / 24) * TAU * 2 + i);
      if (k === 0) g.moveTo(x, yy); else g.lineTo(x, yy);
    }
    for (let k = 24; k >= 0; k--) {
      const x = C - w / 2 + (w * k) / 24;
      const yy = y + 20 + 10 * Math.sin((k / 24) * TAU * 2 + i);
      g.lineTo(x, yy);
    }
    g.closePath(); g.fill();
  }
  // dark mountain reflection just under the sky bands.
  for (let i = 0; i < 2; i++) {
    const y = 240 + i * 50;
    g.fillStyle = "rgba(20,40,60,0.16)";
    g.beginPath(); g.ellipse(C + (r() - 0.5) * 160, y, 300 + r() * 120, 16 + r() * 8, 0, 0, TAU); g.fill();
  }
  // dark depth patches, clustered off-centre.
  for (let i = 0; i < 6; i++) {
    const x = C + (r() - 0.5) * 560, y = C + (r() - 0.5) * 560, rad = 90 + r() * 110;
    const dg = g.createRadialGradient(x, y, 0, x, y, rad);
    dg.addColorStop(0, "rgba(6,42,38,0.45)"); dg.addColorStop(1, "rgba(6,42,38,0)");
    g.fillStyle = dg; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  // big milky acid swirls, fewer and larger (was 9 small).
  for (let i = 0; i < 6; i++) {
    const x = r() * S, y = r() * S, rad = 110 + r() * 130;
    const mg = g.createRadialGradient(x, y, 0, x, y, rad);
    mg.addColorStop(0, "rgba(220,245,235,0.32)"); mg.addColorStop(1, "rgba(220,245,235,0)");
    g.fillStyle = mg; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  // thin wavy milky streaks.
  g.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const x = r() * S, y = r() * S, l = 50 + r() * 140;
    g.strokeStyle = pick(r, ["rgba(220,245,235,0.35)", "rgba(180,230,215,0.30)", "rgba(240,255,245,0.25)"]);
    g.lineWidth = 3 + r() * 5; g.beginPath(); g.moveTo(x, y);
    g.quadraticCurveTo(x + l / 2, y - 8 + r() * 16, x + l, y + (r() - 0.5) * 10); g.stroke();
  }
  // foam ring at the shore (edge of the disc): IRREGULAR radius (wobbles
  // with angle) and gaps, so the shoreline reads broken by rocks, not a
  // perfect circle drawn with a compass.
  for (let i = 0; i < 170; i++) {
    const a = r() * TAU, rr2 = 462 + 22 * Math.sin(a * 3 + 1.3) + 14 * Math.sin(a * 7 + 4.1) + r() * 16;
    if (r() < 0.18) continue; // gaps where rocks break the foam
    const x = C + Math.cos(a) * rr2, y = C + Math.sin(a) * rr2;
    g.fillStyle = pick(r, ["rgba(255,255,255,0.55)", "rgba(220,245,235,0.5)"]);
    g.beginPath(); g.arc(x, y, 2 + r() * 6, 0, TAU); g.fill();
  }
  for (let i = 0; i < 90; i++) { // bubbles, small pale rings
    const x = r() * S, y = r() * S, rad = 2 + r() * 6;
    g.strokeStyle = "rgba(230,250,240,0.5)"; g.lineWidth = 1.5;
    g.beginPath(); g.arc(x, y, rad, 0, TAU); g.stroke();
  }
  for (let i = 0; i < 150; i++) { // sparkle
    g.fillStyle = "rgba(255,255,255,0.4)";
    g.fillRect(r() * S, r() * S, 2, 2);
  }
});

/** Deep water centre: a radial gradient, dark teal at the centre fading to
 *  TRANSPARENT at the edge, so the lake's deep centre reads deeper without
 *  drawing a hard black disc edge across the water (the old inner disc was
 *  a solid near-black circle: its hard edge IS the black line across S01 /
 *  S03, bright lake above it, black disc below it, measured lum 9 at the
 *  edge in the fix-8 proof stills). Used as the inner disc's map with
 *  transparent: true; the material colour stays white so the map is the
 *  only tint. */
export const deepWaterTex = (key = "deepWater") => ctex(key, 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  gr.addColorStop(0, "rgba(10,42,44,0.9)");
  gr.addColorStop(0.55, "rgba(12,52,50,0.55)");
  gr.addColorStop(0.85, "rgba(16,70,64,0.18)");
  gr.addColorStop(1, "rgba(16,70,64,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

/** Sulfur crystal: faceted yellow with lighter facet tops and darker seams. */
export const sulfurTex = (key = "sulfurTex") => ctex(key, 256, 256, (g, r) => {
  g.fillStyle = "#D8B828"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) {
    const x = r() * 256, y = r() * 256, s = 14 + r() * 30;
    g.fillStyle = pick(r, ["#E8C83A", "#F0D84A", "#C8A818", "#E8D84A"]);
    g.beginPath(); g.moveTo(x, y - s / 2); g.lineTo(x + s / 2, y); g.lineTo(x, y + s / 2); g.lineTo(x - s / 2, y); g.closePath(); g.fill();
    g.fillStyle = "rgba(255,255,255,0.18)"; g.beginPath(); g.moveTo(x, y - s / 2); g.lineTo(x + s / 2, y); g.lineTo(x, y); g.closePath(); g.fill();
  }
  g.strokeStyle = "rgba(120,90,10,0.4)"; g.lineWidth = 1.5;
  for (let i = 0; i < 20; i++) { const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 50, y + (r() - 0.5) * 50); g.stroke(); }
});

/** Dirt path: packed earth with stones, footprints and edge grass flecks. */
export const pathDirtTex = (key = "pathDirt") => ctex(key, 256, 256, (g, r) => {
  g.fillStyle = "#5A4A38"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 700; i++) {
    g.fillStyle = pick(r, ["#4A3A2E", "#6A5A48", "#3A2E24", "#7A6A52", "#8A7A5A"]);
    g.fillRect(r() * 256, r() * 256, 2 + r() * 4, 2 + r() * 4);
  }
  for (let i = 0; i < 40; i++) { // stones in the path
    const x = r() * 256, y = r() * 256;
    g.fillStyle = pick(r, ["#8A8078", "#6A6258", "#9A8A72"]); g.beginPath(); g.ellipse(x, y, 3 + r() * 5, 2 + r() * 4, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 12; i++) { // footprints, dark ovals in pairs
    const x = r() * 256, y = r() * 256;
    g.fillStyle = "rgba(40,30,20,0.35)"; g.beginPath(); g.ellipse(x, y, 5, 8, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(x + 12, y + 14, 5, 8, 0, 0, 7); g.fill();
  }
});

// ---------------- PAINTED ILLUSTRATION rebuild (Ricks Clips, 2026-12-06) ----------------
// Wowo 2026-12-06: the Ricks pivot stills passed QA on paper but wowo judged
// the BACKGROUNDS too rough and not like Ricks Clips. Root cause: the world is
// built from 3D geometry (hemisphere dome mountains, cone flames, flat disc
// lake) with repeating noise textures. Ricks backgrounds are layered painted
// illustration. This rebuild paints the big background layers as detailed
// canvas illustration instead of geometry: a seamless 360 ridge panorama
// (jagged crests, strata, cracks, haze), painted flame tongues on sprites
// (no cones), a richer painted lake, and a painted crater floor. All still
// procedural code: no AI image, no photo, no GLB. Characters, cameras,
// keywords, subtitles and the frame table are unchanged.

/** One painted ridge layer: a filled silhouette whose crest is a periodic sum
 *  of sines (seamless around the panorama) plus wrapped gaussian peaks, with a
 *  low saddle at the south seam (the Paltuding path exit, u near 0). Strata
 *  lines, cracks, facets and sulfur streaks are clipped inside the shape. */
const ridgeLayer = (
  g: G, W: number, H: number, topY: number, botY: number,
  o: { base: number; amp: number; top: string; bot: string; blur: number; strata: boolean; facets: boolean; sulfur: boolean; rim: string | null; crestLight: string; seed: number; patchDark?: number }
) => {
  const y2px = (y: number) => ((topY - y) / (topY - botY)) * H;
  const ppm = H / (topY - botY); // canvas px per world metre
  const lr = rng(o.seed);
  const ph: number[] = [];
  for (let k = 0; k <= 24; k++) ph.push(lr() * TAU);
  const peaks: { x: number; w: number; h: number }[] = [];
  for (let i = 0; i < 7; i++) peaks.push({ x: lr() * W, w: W * (0.03 + lr() * 0.03), h: o.amp * (0.3 + lr() * 0.7) });
  // Rounded peaks: wide gaussians (0.3-1.0 amp), so the crest rolls like
  // a painted mountain, not a paper triangle. FIX 8 (round 2): the old
  // SPIKES (narrow linear triangles, 0.5-1.3 amp) made the ridge read as
  // flat paper pyramids with hard straight edges (S07). Now only 5 short
  // spikes with a GAUSSIAN falloff (same curve as the peaks), so the crest
  // keeps a few accents but never a straight triangular edge.
  const spikes: { x: number; w: number; h: number }[] = [];
  for (let i = 0; i < 5; i++) spikes.push({ x: lr() * W, w: W * (0.02 + lr() * 0.03), h: o.amp * (0.3 + lr() * 0.5) });
  // Jagged crest: sines k=1..12 with 1/k^1.05 falloff (was 1/k^1.6: the
  // high-k terms that make a crest jagged were 5-10x too small), plus a
  // micro-jagged octave k=13..24. Normalised by the sum of amplitudes.
  const shape = (x: number) => {
    let s = 0, norm = 0;
    for (let k = 1; k <= 12; k++) {
      const a = 1 / Math.pow(k, 1.05);
      s += a * Math.sin((TAU * k * x) / W + ph[k]);
      norm += a;
    }
    let m = 0;
    for (let k = 13; k <= 24; k++) m += Math.sin((TAU * k * x) / W + ph[k]) / k;
    return s / norm + 0.25 * m; // -1..1 plus micro-jaggedness
  };
  const saddle = (x: number) => {
    const d = Math.min(x, W - x) / W; // 0 at the south seam, 0.5 opposite
    return 1 - 0.55 * Math.exp(-((d / 0.045) ** 2));
  };
  const crestY = (x: number) => {
    let y = o.base + o.amp * shape(x) * saddle(x);
    for (const p of peaks) {
      let dx = Math.abs(x - p.x);
      dx = Math.min(dx, W - dx);
      y += p.h * Math.exp(-((dx / p.w) ** 2)) * saddle(x);
    }
    for (const sp of spikes) {
      let dx = Math.abs(x - sp.x);
      dx = Math.min(dx, W - dx);
      y += sp.h * Math.exp(-((dx / sp.w) ** 2)) * saddle(x); // gaussian, like the peaks: no straight triangle edges
    }
    return y;
  };
  // 512 samples: the narrow spikes (down to 1.2% of W) need ~8 px sampling
  // or their apexes fall between samples and the crest smooths out again.
  const N = 512;
  const xs: number[] = [];
  const ys: number[] = [];
  for (let i = 0; i <= N; i++) {
    const x = (i / N) * W;
    xs.push(x);
    ys.push(y2px(crestY(x)));
  }
  const trace = () => {
    g.beginPath();
    g.moveTo(0, H);
    for (let i = 0; i <= N; i++) g.lineTo(xs[i], ys[i]);
    g.lineTo(W, H);
    g.closePath();
  };
  g.save();
  if (o.blur > 0) g.filter = `blur(${o.blur}px)`;
  const gr = g.createLinearGradient(0, Math.min(...ys) - 40, 0, H);
  gr.addColorStop(0, o.top);
  gr.addColorStop(1, o.bot);
  trace();
  g.fillStyle = gr;
  g.fill();
  g.restore();
  // detail clipped inside the silhouette (no blur: crisp strata and cracks).
  g.save();
  trace();
  g.clip();
  // Moonlit / dawn crest band: a THIN stroke along the crest, clipped to the
  // silhouette, so only the top ~1.5 m just below the crest catches light.
  // RIDGEREBUILD2: the old 6*ppm stroke was ~6 m tall on the near canvas,
  // while the visible strip of one ridge layer is only ~4-6 m tall, so the
  // pale warm wash covered the WHOLE band and every dawn layer read as one
  // flat beige stripe. Thin kiss of light now, the painted rock does the work.
  g.strokeStyle = o.crestLight;
  g.lineWidth = 1.5 * ppm;
  g.beginPath();
  g.moveTo(xs[0], ys[0]);
  for (let i = 1; i <= N; i++) g.lineTo(xs[i], ys[i]);
  g.stroke();
  // Rock patches: LARGE soft tonal ellipses that break the flat band of one
  // colour (the S07 wall read as one solid brown slab). FIX 8: patches are
  // 2x bigger (30-100 m wide, was 15-50) so they read from 60+ m away;
  // the old ones vanished in the upsampling. Round 2: stronger (dark 0.22,
  // light 0.15) so they actually show on the dark ridge.
  // VISUAL FIX 8 ROUND 2 (2026-12-06, ABLATION-PROVEN): the LIGHT patches
  // were the "cloud slab" / "glass" defect, NOT the cloud planes (hiding
  // the clouds left S05/S11 bit-identical; hiding the light patches removed
  // the whole pale band). The old light patch was flat WHITE at 0.30 alpha
  // in ellipses 30-100 m wide: over the dark night ridge it rendered as a
  // huge pale grey slab (S11 measured (146,146,158), lum 147) with the
  // strata dashes and facet triangles showing through it. Now the light
  // patch is a FAINT cool moonlight tint (0.10), HALF the size, and BLURRED
  // so its edge melts into the rock instead of drawing a slab boundary.
  // The dark patches stay (0.38): they give the ridge its depth.
  for (let i = 0; i < 12; i++) {
    const px = lr() * W, py = Math.min(...ys) + lr() * (H - Math.min(...ys)) * 0.7;
    const light = i % 2 === 0;
    g.save();
    if (light) g.filter = `blur(${Math.max(2, 3 * ppm)}px)`;
    // VISUAL FIX 8 ROUND 2 (iter 2): dark patches are fainter at night
    // (0.28, was 0.38): the old 0.38 patches over the dark night base were
    // the lum ~23-28 areas filling the lower 2/3 of the ridge in S11.
    // Dawn keeps 0.38 (its base is lighter, the contrast is needed there).
    g.fillStyle = light ? "rgba(150,170,220,0.10)" : `rgba(0,0,0,${o.patchDark ?? 0.38})`;
    g.beginPath();
    g.ellipse(px, py, (15 + lr() * 35) * ppm, (6 + lr() * 12) * ppm, 0, 0, TAU);
    g.fill();
    g.restore();
  }
  if (o.strata) {
    // strata: wavy lines following the crest at increasing depth, drawn in
    // BROKEN segments with gaps (the old continuous even lines read as
    // siding / panel joints on the S07 wall).
    for (let b = 0; b < 3; b++) {
      const off = (7 + b * 14) * ppm;
      g.strokeStyle = b % 2 ? "rgba(150,170,220,0.30)" : "rgba(10,10,20,0.30)";
      g.lineWidth = 3 + b * 0.8;
      let drawing = false;
      g.beginPath();
      for (let i = 0; i <= N; i++) {
        const y = ys[i] + off + 3 * Math.sin((TAU * 3 * xs[i]) / W + ph[2]);
        const on = lr() > 0.3;
        if (on && !drawing) { g.moveTo(xs[i], y); drawing = true; }
        else if (on) g.lineTo(xs[i], y);
        else if (drawing) { g.stroke(); g.beginPath(); drawing = false; }
      }
      if (drawing) g.stroke();
    }
  }
  // cracks running down from the crest: shorter, thinner, more diagonal and
  // wandering, lower alpha (the old long straight dark cracks read as panel
  // seams on the S07 wall). FIX 8 (round 2): cracks ONLY on the stratified
  // layers (mid + near): on the blurred far layer they read as black
  // lightning bolts on a soft mountain. Fainter and shorter still.
  if (o.strata) {
  const nCrack = Math.round(W / 200);
  for (let i = 0; i < nCrack; i++) {
    const x = lr() * W;
    const idx = Math.min(N, Math.round((x / W) * N));
    let cx = x, cy = ys[idx] + 4;
    g.strokeStyle = "rgba(8,8,16,0.22)";
    g.lineWidth = 0.8 + lr() * 0.7;
    g.beginPath();
    g.moveTo(cx, cy);
    const len = (4 + lr() * 6) * ppm;
    const steps = 4 + Math.floor(lr() * 3);
    for (let k = 0; k < steps; k++) {
      cx += (lr() - 0.5) * 26;
      cy += len / steps;
      g.lineTo(cx, cy);
    }
    g.stroke();
  }
  }
  if (o.facets) {
    // rock facets: small polygons, some catching light, some in shade.
    for (let i = 0; i < 90; i++) {
      const x = lr() * W;
      const idx = Math.min(N, Math.round((x / W) * N));
      const y = ys[idx] + 6 + lr() * 120;
      const s = 8 + lr() * 26;
      g.fillStyle = lr() > 0.5 ? "rgba(170,190,240,0.07)" : "rgba(5,5,12,0.10)";
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + s, y + s * 0.4);
      g.lineTo(x + s * 0.4, y + s);
      g.closePath();
      g.fill();
    }
  }
  if (o.sulfur) {
    // Sulfur streaks: short mineral stains running down from the crest.
    // RIDGEREBUILD2: the old streaks were up to 68 m long ((18 + 50) * ppm),
    // so one filled the whole visible height of its layer and read as a solid
    // yellow pillar floating on the ridge (S07/S12/S02, worse once the ridge
    // went dark). Now 4-10 m, narrower, fainter, fewer.
    for (let i = 0; i < 6; i++) {
      const x = lr() * W;
      const idx = Math.min(N, Math.round((x / W) * N));
      const y = ys[idx] + 4;
      const w = 3 + lr() * 5, h = (4 + lr() * 6) * ppm;
      const sg = g.createLinearGradient(0, y, 0, y + h);
      sg.addColorStop(0, "rgba(230,200,60,0.18)");
      sg.addColorStop(1, "rgba(230,200,60,0)");
      g.fillStyle = sg;
      g.fillRect(x, y, w, h);
    }
  }
  // scree: small dark boulders along the base of the ridge.
  for (let i = 0; i < 46; i++) {
    const x = lr() * W;
    const y = H - lr() * 40;
    g.fillStyle = "rgba(8,8,14,0.35)";
    g.beginPath();
    g.ellipse(x, y, 4 + lr() * 10, 3 + lr() * 6, 0, 0, TAU);
    g.fill();
  }
  g.restore();
  // moonlit / dawn rim light along the crest: FEATHERED, not a hard line.
  // FIX 8: the old single 2.5 px stroke read as a hard white wire along
  // every crest. Now two passes: a wide faint wash (8 px, low alpha) that
  // melts into the rock, plus the thin bright line on top of it.
  if (o.rim) {
    g.save();
    g.strokeStyle = o.rim;
    g.lineWidth = 8;
    g.globalAlpha = 0.25;
    g.beginPath();
    for (let i = 0; i <= N; i++) {
      if (i === 0) g.moveTo(xs[i], ys[i] - 2);
      else g.lineTo(xs[i], ys[i] - 2);
    }
    g.stroke();
    g.globalAlpha = 0.8;
    g.lineWidth = 2;
    g.beginPath();
    for (let i = 0; i <= N; i++) {
      if (i === 0) g.moveTo(xs[i], ys[i] - 1);
      else g.lineTo(xs[i], ys[i] - 1);
    }
    g.stroke();
    g.restore();
  }
};

/** Seamless 360 ridge panorama, painted in code: three layered ridges (far
 *  hazy, mid stratified, near detailed) with a low saddle at the south seam
 *  (the Paltuding path exit). The canvas is TRANSPARENT above the ridges:
 *  the real sky sphere (gradient + clouds + stars) shows through, so the
 *  panorama can never mismatch the sky, and the far ridge shows above the
 *  near ridge instead of being hidden behind a painted sky (both bugs of
 *  the first proof). World heights in metres; the canvas maps topY (top
 *  edge) to botY (bottom edge). Painted once per key and cached by ctex. */
export const ridgePanorama = (
  key: string, phase: "night" | "dawn", topY: number, botY: number,
  crestBase: number, crestAmp: number, W = 4096, H = 1024
) =>
  ctex(key, W, H, (g) => {
    const y2px = (y: number) => ((topY - y) / (topY - botY)) * H;
    // haze band just above the far crest, so the ridge dissolves into sky.
    // FIX 8 (round 2): the band now ends at the RAISED far crest base
    // (+2.2A, was +1.6A), so it only softens the sky just above the ridge.
    const hazeTop = y2px(crestBase + crestAmp * 2.6 + 12), hazeBot = y2px(crestBase + crestAmp * 2.2);
    const haze = g.createLinearGradient(0, hazeTop, 0, hazeBot);
    haze.addColorStop(0, phase === "night" ? "rgba(44,58,96,0)" : "rgba(232,184,144,0)");
    haze.addColorStop(1, phase === "night" ? "rgba(44,58,96,0.35)" : "rgba(232,184,144,0.18)");
    g.fillStyle = haze;
    g.fillRect(0, hazeTop, W, hazeBot - hazeTop);
    // Ridge colours are DARKER than the sky behind them (night sky at the
    // horizon is #16224a-ish, dawn sky is bright #e8b890): the first proof
    // had the ridge top the same colour as the sky, so the ridge vanished.
    // RIDGEREBUILD2: dawn was still too pale (far #7a6a78 / mid #5a4a52 /
    // near #4a3a3a rendered as flat beige bands against the bright dawn
    // sky). Dawn ridges are now dark saturated blue-purple, clearly darker
    // than the sky at every layer, so the silhouette reads as mountains.
    const night = phase === "night";
    // far ridge: soft, hazy, tallest. FIX 8 (round 2): its crest floor is
    // RAISED again (base crestBase + crestAmp*2.2, amp *0.35, was +1.6 /
    // *0.6): the first raise still left a pale sky wedge in S07, because
    // the far crest's SADDLE (min = base + 1.0A) dipped ~200 px below the
    // frame top (measured: saddle elevation 16.6 deg vs frame top 20.5 deg
    // at 150 m). Now the saddle min is base + 1.85A, above the frame top
    // in the lake shots, so no sky wedge can open. Dawn colours are also
    // lightened a step (far #6e5c7e, mid #54405c, near #402e3c): the ridge
    // stays a dark silhouette against the bright dawn sky, but it reads as
    // painted rock, not a black void (S07 was 58% dark).
    // VISUAL FIX 8 ROUND 2 (2026-12-06, night regrade): the night ridge
    // rendered at lum ~15-20 (on-screen, after the Neutral tone-map toe),
    // so the whole top half of every night wide shot counted as dark. The
    // palette is brightened ~2.5x in sRGB so the ridge reads at lum ~35-45
    // on screen, still clearly darker than the night sky behind it
    // (horizon #35447c, lum ~69) so the silhouette holds. Dawn palette
    // UNCHANGED.
    ridgeLayer(g, W, H, topY, botY, {
      base: crestBase + crestAmp * 2.2, amp: crestAmp * 0.35,
      top: night ? "#4a5280" : "#7e6c90", bot: night ? "#3e4568" : "#52465c",
      blur: 6, strata: false, facets: false, sulfur: false, rim: null, crestLight: night ? "rgba(150,170,220,0.08)" : "rgba(255,200,150,0.06)", seed: 11, patchDark: night ? 0.28 : 0.38,
    });
    // mid ridge: stratified rock.
    ridgeLayer(g, W, H, topY, botY, {
      base: crestBase + crestAmp * 0.45, amp: crestAmp * 0.8,
      top: night ? "#424870" : "#6e5678", bot: night ? "#343a5e" : "#42344a",
      blur: 2, strata: true, facets: false, sulfur: false, rim: night ? "rgba(150,170,220,0.35)" : "rgba(255,190,140,0.3)", crestLight: night ? "rgba(150,170,220,0.12)" : "rgba(255,200,150,0.08)", seed: 23, patchDark: night ? 0.28 : 0.38,
    });
    // near ridge: darkest, most detailed.
    ridgeLayer(g, W, H, topY, botY, {
      base: crestBase, amp: crestAmp,
      top: night ? "#3c4268" : "#5c465e", bot: night ? "#2e3454" : "#332631",
      blur: 0, strata: true, facets: true, sulfur: true, rim: night ? "rgba(150,170,220,0.4)" : "rgba(255,190,140,0.3)", crestLight: night ? "rgba(150,170,220,0.16)" : "rgba(255,200,150,0.10)", seed: 37, patchDark: night ? 0.28 : 0.38,
    });
  });

/** Painted blue flame tongue, 160x512, transparent background: a wavy
 *  teardrop (never a triangle), layered gradients (deep blue tip, electric
 *  mid, pale base), a brighter mid tongue and a near-white core low at the
 *  base, plus thin pale licks inside. Mapped onto additive sprites in
 *  world.ts (mkFlame), so the fire reads as painted gas flame, not cones.
 *  VISUAL FIX 8 (2026-12-06): the old tongue still read as a straight
 *  vertical column in S03/S05 (thin, symmetric, hard pale licks). Now:
 *  base MUCH wider than the tip (wide foot, pointed tip), S-curve deeper
 *  (4 lean variants -1.5..1.5, tip offset 72 px), width varies 55% along
 *  the height + a second harmonic so no two tongues share one spine, the
 *  core is SMALL and white-YELLOW at the very base (gas flame root),
 *  and the pale licks are thinner/fainter (they read as hard white edge
 *  lines before). A soft blue halo is painted behind the tongue (blurred
 *  silhouette, no hard edge) so the flame glows instead of cutting. */
export const flameTongue = (key: string, variant = 0) =>
  ctex(key, 160, 512, (g, r) => {
    const H = 512;
    // FIX 8: lean variants -1.5/-0.6/0.6/1.5 (was -1.1..1.1), tip offset
    // 72 px (was 58), centre wobble 18 px (was 14), so tongues lean into
    // each other and overlap instead of standing parallel like a fence.
    const lean = [-1.5, -0.6, 0.6, 1.5][variant % 4];
    const wob = r() * TAU;
    // flame silhouette: t=0 tip, t=1 base. Pointed tip, WIDE foot, narrow
    // waist: base width 64 (was 50), waist pinch at t~0.55.
    const cx = (t: number) => 80 + lean * 72 * (1 - t) * (1 - t) + 18 * Math.sin(t * 9 + wob);
    const wdt = (t: number) => {
      const base = 64 * Math.pow(Math.max(0.001, t), 0.45) * (1 - 0.30 * t);
      const waist = 1 - 0.18 * Math.exp(-(((t - 0.55) / 0.16) ** 2));
      const wav = 1 + 0.55 * Math.sin(t * 14 + wob * 2) + 0.32 * Math.sin(t * 23 + wob);
      return Math.max(1.5, base * waist * wav);
    };
    const tonguePath = () => {
      g.beginPath();
      const N = 40;
      for (let i = 0; i <= N; i++) {
        const t = i / N;
        const x = cx(t) - wdt(t) / 2, y = t * H;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      for (let i = N; i >= 0; i--) {
        const t = i / N;
        g.lineTo(cx(t) + wdt(t) / 2, t * H);
      }
      g.closePath();
    };
    const grad = (c0: string, c1: string, c2: string, c3: string) => {
      const gr = g.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, c0);
      gr.addColorStop(0.35, c1);
      gr.addColorStop(0.7, c2);
      gr.addColorStop(1, c3);
      return gr;
    };
    // soft outer halo: the same silhouette, blurred, behind the tongue.
    // FIX 8: halo is a SOFT blue glow (blur 30, low alpha), never a hard
    // white edge: the old shadowBlur 22 with a saturated blue read as a
    // white-hot rim on the tongue sides in S01/S03.
    g.save();
    g.shadowColor = "rgba(70,110,255,0.55)";
    g.shadowBlur = 30;
    tonguePath();
    g.fillStyle = grad("#16249e", "#2a55ff", "#5a8cff", "#bfd8ff");
    g.fill();
    g.restore();
    // mid tongue: same shape, shrunk toward the base, brighter.
    g.save();
    g.translate(80, H);
    g.scale(0.62, 0.62);
    g.translate(-80, -H);
    tonguePath();
    g.fillStyle = grad("#3a6cff", "#6a9cff", "#a8c8ff", "#eef6ff");
    g.fill();
    g.restore();
    // core: SMALL, white-yellow, low at the base (the gas root). FIX 8:
    // was 0.34 x 0.36 of the tongue and near-white blue, so the whole base
    // read as a white pillar; now 0.26 x 0.28, warm white-yellow.
    g.save();
    g.translate(80, H);
    g.scale(0.26, 0.28);
    g.translate(-80, -H);
    tonguePath();
    g.fillStyle = grad("#ffe9b0", "#fff6d8", "#ffffff", "#ffffff");
    g.fill();
    g.restore();
    // FIX 8 (round 2): the pale licks are REMOVED entirely. They read as
    // thin white vertical streaks running the full tongue height (the
    // "glass cylinder" lines in every fire still), not as flame detail:
    // the layered gradients already give the tongue its inner structure.
  });

/** Crater floor (painted illustration rebuild): the old ground was one 512
 *  noise texture repeated 60x60, so it read as flat dark speckle. Now a
 *  1024 canvas with big soft tone patches, long branching cracks, painted
 *  pebbles with light/shadow, sulfur flecks and ash patches, repeated 10x10
 *  (70 m a tile, features at metre scale). */
export const groundPainted = (key = "groundPainted") => ctex(key, 1024, 1024, (g, r) => {
  const S = 1024;
  // FIX 8 (round 4): base lightened #241F28 -> #322C38, then #453E4C.
  // The night wide shots (S02/S06/S11) read 66-80% dark: the crater floor
  // is a big dark void. The ground is a twoTone material (lam), so the
  // hemi and point lights do NOTHING for it (indirectDiffuse = 0); only
  // the sun term x albedo matters, and the albedo was ~0.01. Lightening
  // the base (and the material colour #9A9088 -> #C8C0B0) lifts the floor
  // to dark rock (~lum 30-40) instead of a black void.
  g.fillStyle = "#453E4C";
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 14; i++) {
    const x = r() * S, y = r() * S, rad = 120 + r() * 160, warm = r() > 0.5;
    wrap2(S, S, x, y, rad * 1.4, (xx, yy) => blotch(g, xx, yy, rad, 1.4, warm ? "90,70,50" : "50,60,90", 0.22));
  }
  for (let i = 0; i < 30; i++) {
    const x = r() * S, y = r() * S, rad = 40 + r() * 70;
    wrap2(S, S, x, y, rad * 1.4, (xx, yy) => blotch(g, xx, yy, rad, 1.4, r() > 0.5 ? "70,60,52" : "40,44,60", 0.15));
  }
  // long branching cracks (each segment wrapped, so the tile stays seamless).
  for (let i = 0; i < 12; i++) {
    let x = r() * S, y = r() * S;
    g.strokeStyle = "rgba(12,10,14,0.65)";
    g.lineWidth = 2 + r() * 2;
    for (let k = 0; k < 8; k++) {
      const nx = x + (r() - 0.5) * 160, ny = y + (r() - 0.5) * 160;
      const mx = (x + nx) / 2, my = (y + ny) / 2, dx = nx - x, dy = ny - y;
      wrap2(S, S, mx, my, 120, (xx, yy) => {
        g.beginPath();
        g.moveTo(xx - dx / 2, yy - dy / 2);
        g.lineTo(xx + dx / 2, yy + dy / 2);
        g.stroke();
      });
      x = nx; y = ny;
    }
  }
  // painted pebbles with a light catch on top-left.
  for (let i = 0; i < 240; i++) {
    const x = r() * S, y = r() * S, rx = 3 + r() * 9, ry = rx * (0.6 + r() * 0.3);
    wrap2(S, S, x, y, 16, (xx, yy) => {
      g.fillStyle = pick(r, ["#2E2833", "#332A24", "#3A3230", "#40382E", "#4A4038", "#1A161E"]);
      g.beginPath();
      g.ellipse(xx, yy, rx, ry, r() * 3, 0, TAU);
      g.fill();
      g.fillStyle = "rgba(255,255,255,0.14)";
      g.beginPath();
      g.ellipse(xx - rx * 0.3, yy - ry * 0.3, rx * 0.4, ry * 0.35, 0, 0, TAU);
      g.fill();
    });
  }
  // sulfur flecks + ash patches.
  for (let i = 0; i < 36; i++) {
    const x = r() * S, y = r() * S, rad = 6 + r() * 16;
    wrap2(S, S, x, y, rad * 1.4, (xx, yy) => blotch(g, xx, yy, rad, 1.3, "220,190,50", 0.22));
  }
  for (let i = 0; i < 8; i++) {
    const x = r() * S, y = r() * S, rad = 50 + r() * 80;
    wrap2(S, S, x, y, rad * 1.4, (xx, yy) => blotch(g, xx, yy, rad, 1.4, "160,150,140", 0.10));
  }
  // fine speckle.
  for (let i = 0; i < 1600; i++) {
    g.fillStyle = pick(r, ["#1A161E", "#2E2833", "#40382E", "#4A4038"]);
    g.fillRect(r() * S, r() * S, 2, 2);
  }
});

// ---------------- VISUAL FIX 8 textures (2026-12-06) ----------------
/** Sulfur chunk: cracked irregular lumps, NOT flat yellow boxes. Faceted
 *  yellow with strong value variation (pale lemon to deep ochre), dark
 *  crack seams, white-yellow crystal glints. Mapped onto dodecahedron
 *  lumps (world.ts), so the shape is irregular too. */
export const sulfurChunkTex = (key = "sulfurChunk") => ctex(key, 256, 256, (g, r) => {
  g.fillStyle = "#D8B828"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 26; i++) {
    const x = r() * 256, y = r() * 256, s = 18 + r() * 42;
    g.fillStyle = pick(r, ["#E8C83A", "#F0D84A", "#C8A818", "#E8D84A", "#F5E06A", "#B89A18"]);
    g.beginPath(); g.moveTo(x, y - s / 2); g.lineTo(x + s / 2, y - s / 6); g.lineTo(x + s / 3, y + s / 2); g.lineTo(x - s / 3, y + s / 2); g.lineTo(x - s / 2, y - s / 6); g.closePath(); g.fill();
    g.fillStyle = "rgba(255,255,255,0.22)"; g.beginPath(); g.moveTo(x, y - s / 2); g.lineTo(x + s / 2, y - s / 6); g.lineTo(x, y); g.closePath(); g.fill();
  }
  g.strokeStyle = "rgba(90,70,8,0.55)"; g.lineWidth = 2;
  for (let i = 0; i < 22; i++) {
    let x = r() * 256, y = r() * 256;
    g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 46; y += (r() - 0.5) * 46; g.lineTo(x, y); }
    g.stroke();
  }
  for (let i = 0; i < 40; i++) { // crystal glints
    g.fillStyle = "rgba(255,250,200,0.7)";
    g.fillRect(r() * 256, r() * 256, 2, 2);
  }
});

/** Woven bamboo basket: horizontal weave bands + vertical splints, warm
 *  bamboo tones. For the S12 baskets and the S11 shoulder-pole baskets. */
export const bambooWeaveTex = (key = "bambooWeave") => ctex(key, 256, 256, (g, r) => {
  g.fillStyle = "#A8763E"; g.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) {
    const y = row * 32;
    g.fillStyle = row % 2 ? "#B98A4A" : "#96682F"; g.fillRect(0, y, 256, 32);
    g.fillStyle = "rgba(60,35,10,0.5)"; g.fillRect(0, y, 256, 2);
    g.fillStyle = "rgba(255,230,180,0.18)"; g.fillRect(0, y + 3, 256, 3);
    for (let x = 0; x < 256; x += 32) {
      g.fillStyle = row % 2 ? "rgba(70,45,15,0.35)" : "rgba(255,220,160,0.15)";
      g.fillRect(x + (row % 2) * 16, y + 2, 3, 28);
    }
  }
  for (let i = 0; i < 30; i++) { // wear speckles
    g.fillStyle = pick(r, ["rgba(60,40,15,0.25)", "rgba(255,230,180,0.2)"]);
    g.fillRect(r() * 256, r() * 256, 3, 2);
  }
});

/** Glazed ceramic pipe: warm grey-beige glaze with a vertical sheen band,
 *  dark soot ring at the mouth end (canvas top) and soot streaks running
 *  down, faint throwing rings. The old pipe was one flat grey cylinder. */
export const pipeGlazeTex = (key = "pipeGlaze") => ctex(key, 128, 256, (g, r) => {
  g.fillStyle = "#B8A890"; g.fillRect(0, 0, 128, 256);
  const sheen = g.createLinearGradient(0, 0, 128, 0);
  sheen.addColorStop(0, "rgba(60,45,30,0.25)"); sheen.addColorStop(0.35, "rgba(255,240,220,0.35)");
  sheen.addColorStop(0.6, "rgba(255,240,220,0.05)"); sheen.addColorStop(1, "rgba(60,45,30,0.3)");
  g.fillStyle = sheen; g.fillRect(0, 0, 128, 256);
  for (let y = 0; y < 256; y += 18) { // throwing rings
    g.fillStyle = "rgba(90,70,50,0.12)"; g.fillRect(0, y, 128, 2);
  }
  const soot = g.createLinearGradient(0, 0, 0, 90);
  soot.addColorStop(0, "rgba(20,15,10,0.85)"); soot.addColorStop(1, "rgba(20,15,10,0)");
  g.fillStyle = soot; g.fillRect(0, 0, 128, 90);
  for (let i = 0; i < 8; i++) { // soot streaks running down from the mouth
    const x = r() * 128, h = 40 + r() * 90;
    const sg = g.createLinearGradient(0, 0, 0, h);
    sg.addColorStop(0, "rgba(25,18,12,0.5)"); sg.addColorStop(1, "rgba(25,18,12,0)");
    g.fillStyle = sg; g.fillRect(x, 0, 3 + r() * 5, h);
  }
});

/** Foreground rock: DARK but not black (deep blue-brown with faint warm
 *  speckles and one soft top-light catch), low detail, soft edges. For the
 *  big foreground boulders (world.ts) that frame every shot: dark enough
 *  to read as foreground shadow, light enough to never be a black void. */
export const fgRockTex = (key = "fgRock") => ctex(key, 256, 256, (g, r) => {
  g.fillStyle = "#2E2838"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 12; i++) {
    const x = r() * 256, y = r() * 256, rad = 40 + r() * 80;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, r() > 0.5 ? "rgba(110,100,140,0.35)" : "rgba(140,110,85,0.30)");
    gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  g.fillStyle = "rgba(190,200,240,0.16)"; g.fillRect(0, 0, 256, 26); // faint top light
  for (let i = 0; i < 300; i++) {
    g.fillStyle = pick(r, ["rgba(170,160,190,0.24)", "rgba(220,200,160,0.18)", "rgba(0,0,0,0.2)"]);
    g.fillRect(r() * 256, r() * 256, 2 + r() * 3, 2);
  }
});

// ---------------- TRULEK JAWA marsh textures (2026-12-07) ----------------
// All via ctex, same painted-illustration grammar as the Ijen textures:
// layered canvas painting, never flat colour, never a photo or AI image.

/** Painted shallow marsh water: green-brown base with depth drift, ripple
 *  rings, pale sky-reflection streaks, mud patches showing through the
 *  shallows, and fine speckle. Repeats 8x8 over the big water plane. */
export const marshWaterTex = (key = "marshWater") => ctex(key, 1024, 1024, (g, r) => {
  const base = g.createLinearGradient(0, 0, 1024, 1024);
  base.addColorStop(0, "#5a7a5e"); base.addColorStop(0.5, "#4a6a58"); base.addColorStop(1, "#3e5e52");
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  // large soft depth patches (deeper green, shallower brown)
  for (let i = 0; i < 26; i++) {
    const x = r() * 1024, y = r() * 1024, rad = 60 + r() * 160;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    const deep = r() > 0.5;
    gr.addColorStop(0, deep ? "rgba(30,60,48,0.30)" : "rgba(140,120,80,0.22)");
    gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  // ripple rings: thin pale arcs, scattered, never full circles
  for (let i = 0; i < 90; i++) {
    const x = r() * 1024, y = r() * 1024, rad = 6 + r() * 34;
    const a0 = r() * TAU, a1 = a0 + 0.8 + r() * 1.6;
    g.strokeStyle = pick(r, ["rgba(220,240,220,0.20)", "rgba(200,220,200,0.14)", "rgba(30,50,40,0.18)"]);
    g.lineWidth = 1 + r() * 1.6;
    g.beginPath(); g.arc(x, y, rad, a0, a1); g.stroke();
  }
  // sky reflection: a few very soft, wide, low-alpha horizontal bands,
  // so the water carries a sky reflection gradient instead of sharp pale
  // scratches. Fix 2026-12-07 (12-shot rebuild, white-bands diagnosis):
  // the old 60 long pale strokes (alpha 0.10-0.16, up to 200 px) were the
  // only long bright features in the scene; under the dusk/grey sun they
  // blew out to near-white diagonal bands on the mud and water (batch 2
  // S03/S10/S18). The mud texture was exonerated by exact reproduction
  // (max lum ~130, no white strokes). Soft bands cannot form a sharp band.
  for (let i = 0; i < 12; i++) {
    const x = r() * 1024, y = r() * 1024, w = 300 + r() * 400, h = 30 + r() * 50;
    const gr = g.createLinearGradient(0, y - h / 2, 0, y + h / 2);
    const c = pick(r, ["240,230,190", "210,230,240", "255,255,255"]);
    gr.addColorStop(0, `rgba(${c},0)`);
    gr.addColorStop(0.5, `rgba(${c},0.05)`);
    gr.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = gr;
    g.fillRect(x - w / 2, y - h / 2, w, h);
  }
  // fine speckle so the water never reads as a flat fill
  for (let i = 0; i < 1400; i++) {
    g.fillStyle = pick(r, ["rgba(220,240,210,0.12)", "rgba(20,40,30,0.14)", "rgba(180,200,160,0.10)"]);
    g.fillRect(r() * 1024, r() * 1024, 1 + r() * 2, 1 + r() * 2);
  }
});

/** Dry cracked mud: warm tan-brown plates separated by a dark crack
 *  network, with pale dried edges and speckle. Used on the mud flats and
 *  the big cracked-earth area (S12/S17). */
export const crackedMudTex = (key = "crackedMud") => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = "#8a6a48"; g.fillRect(0, 0, 512, 512);
  // tonal patches so the mud is not one flat brown. Fix round 2: the
  // light patches (alpha 0.30) blew out to near-white bands under the
  // dusk/grey sun, so they are dimmer and darker now.
  for (let i = 0; i < 18; i++) {
    const x = r() * 512, y = r() * 512, rad = 40 + r() * 110;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, r() > 0.5 ? "rgba(140,105,70,0.12)" : "rgba(90,60,35,0.12)");
    gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  // crack network: jittered grid of dark wandering lines (plates 30-70 px)
  const step = 46;
  g.strokeStyle = "rgba(40,26,14,0.85)";
  for (let gy = 0; gy <= 512; gy += step) {
    for (let gx = 0; gx <= 512; gx += step) {
      const jx = (r() - 0.5) * 18, jy = (r() - 0.5) * 18;
      g.lineWidth = 1.5 + r() * 2;
      g.beginPath();
      g.moveTo(gx + jx, gy + jy);
      g.lineTo(gx + step + (r() - 0.5) * 18, gy + (r() - 0.5) * 18);
      g.stroke();
      g.beginPath();
      g.moveTo(gx + jx, gy + jy);
      g.lineTo(gx + (r() - 0.5) * 18, gy + step + (r() - 0.5) * 18);
      g.stroke();
    }
  }
  // pale dried plate edges: REMOVED in fix round 2 (was 40 short light
  // strokes, alpha 0.12). The white diagonal bands on the mud persisted
  // in S10/S16/S18 after round 1 cut them from 120 to 40, so they go
  // entirely; the crack network alone carries the plate structure now.
  for (let i = 0; i < 500; i++) {
    g.fillStyle = pick(r, ["rgba(60,40,20,0.25)", "rgba(200,170,120,0.20)"]);
    g.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2);
  }
});

/** Painted reed blades: dense vertical green-brown blades with lighter
 *  edges and a few seed heads, on a dark muddy base. Mapped onto the
 *  tapered reed clumps in world.ts, so a clump reads as a reed bed, never
 *  as a plain green cone. */
export const reedTex = (key = "reedTex") => ctex(key, 256, 512, (g, r) => {
  g.fillStyle = "#2e4426"; g.fillRect(0, 0, 256, 512);
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "rgba(120,140,70,0.25)"); grad.addColorStop(1, "rgba(40,50,25,0.35)");
  g.fillStyle = grad; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 90; i++) {
    const x = r() * 256, lean = (r() - 0.5) * 40, w = 2.5 + r() * 4, h = 180 + r() * 320;
    const y0 = 512;
    g.strokeStyle = pick(r, ["#5a7a38", "#6a8a42", "#4a6a30", "#7a8a4a", "#3e5a2c"]);
    g.lineWidth = w;
    g.beginPath(); g.moveTo(x, y0); g.lineTo(x + lean, y0 - h); g.stroke();
    // lighter edge on one side of the blade
    g.strokeStyle = "rgba(190,210,120,0.35)";
    g.lineWidth = 1;
    g.beginPath(); g.moveTo(x + w * 0.4, y0); g.lineTo(x + lean + w * 0.4, y0 - h); g.stroke();
  }
  // seed heads: small brown tufts on a few tall blades
  for (let i = 0; i < 12; i++) {
    const x = r() * 256, y = 30 + r() * 140;
    g.fillStyle = "#6a4a26";
    g.beginPath(); g.ellipse(x, y, 4 + r() * 3, 12 + r() * 10, (r() - 0.5) * 0.4, 0, TAU); g.fill();
    g.fillStyle = "rgba(160,120,70,0.5)";
    g.beginPath(); g.ellipse(x, y, 2, 8 + r() * 6, 0, 0, TAU); g.fill();
  }
});

/** Painted treeline panorama: three layered bands of tree silhouettes
 *  (far hazy, mid, near detailed) instead of rocky ridges. Each band is a
 *  wavy canopy top edge with canopy circles stamped along it and faint
 *  trunk strokes below, so the treeline reads as a distant mangrove /
 *  coastal forest, never as a flat dark band. The canvas is TRANSPARENT
 *  above the trees: the real sky sphere shows through. pal carries the
 *  per-phase colours; world.ts passes one palette per phase. */
export type TreelinePal = {
  far: [string, string]; mid: [string, string]; near: [string, string];
  mountain: [string, string];
  haze: string; rim: string | null;
};
export const treelinePanorama = (
  key: string, pal: TreelinePal, topY: number, botY: number,
  baseY: number, ampY: number, mountain = false, W = 4096, H = 1024
) =>
  ctex(key, W, H, (g) => {
    const y2px = (y: number) => ((topY - y) / (topY - botY)) * H;
    const ppm = H / (topY - botY);
    // haze band just above the far canopy, so the trees dissolve into sky.
    // Batch 5 fix 2026-12-07: the far band moved up (base + 3.0 ampY),
    // so the haze moves up with it (was 2.2-2.6 ampY, below the new far
    // top edge and invisible). Now it sits just above the far top edge.
    const hazeTop = y2px(baseY + ampY * 3.4 + 6), hazeBot = y2px(baseY + ampY * 3.0);
    const haze = g.createLinearGradient(0, hazeTop, 0, hazeBot);
    haze.addColorStop(0, "rgba(255,255,255,0)");
    haze.addColorStop(1, pal.haze);
    g.fillStyle = haze;
    g.fillRect(0, hazeTop, W, hazeBot - hazeTop);
    const treeBand = (o: { base: number; amp: number; top: string; bot: string; blur: number; seed: number; rim: string | null; trunk: boolean; jagged?: boolean }) => {
      const lr = rng(o.seed);
      const ph: number[] = [];
      for (let k = 0; k <= 6; k++) ph.push(lr() * TAU);
      // Batch 4 fix: the canopy top read as a FLAT band (never as trees)
      // because k=1..4 with 1/k^3 decay made the top edge one smooth
      // rolling line with no harmonic bumps at all. Now 1/k^1.5, so the
      // higher harmonics add gentle crown bumps and the treeline reads as
      // soft green masses. The circles are clipped inside the silhouette
      // (below), so the bumps stay smooth, not triangular.
      // Batch 5 fix 2026-12-07: a `jagged` mode for the mountain ridge:
      // k=1..6 with 1/k^1.0 decay, so the high harmonics stay strong and
      // the ridge reads as a defined jagged mountain line, not a soft
      // blob (the batch 4 mountain, blur 8 with 1/k^1.5, was a soft
      // green/grey blob in every still).
      const shape = (x: number) => {
        let s = 0, norm = 0;
        const kMax = o.jagged ? 6 : 4;
        const decay = o.jagged ? 1.0 : 1.5;
        for (let k = 1; k <= kMax; k++) {
          const a = 1 / Math.pow(k, decay);
          s += a * Math.sin((TAU * k * x) / W + ph[k]);
          norm += a;
        }
        return s / norm;
      };
      const N = 512;
      const xs: number[] = [], ys: number[] = [];
      for (let i = 0; i <= N; i++) {
        const x = (i / N) * W;
        xs.push(x);
        ys.push(y2px(o.base + o.amp * shape(x)));
      }
      const trace = () => {
        g.beginPath();
        g.moveTo(0, H);
        for (let i = 0; i <= N; i++) g.lineTo(xs[i], ys[i]);
        g.lineTo(W, H);
        g.closePath();
      };
      g.save();
      if (o.blur > 0) g.filter = `blur(${o.blur}px)`;
      const gr = g.createLinearGradient(0, Math.min(...ys) - 20, 0, H);
      gr.addColorStop(0, o.top);
      gr.addColorStop(1, o.bot);
      trace();
      g.fillStyle = gr;
      g.fill();
      g.restore();
      // detail clipped inside the silhouette: canopy circles (individual
      // tree crowns) + faint trunk strokes below. 12-shot rebuild
      // 2026-12-07: the circles used to sit ON the top edge (y = top +
      // up to 26 ppm), so their crowns poked above the smooth line and
      // read as a row of triangular bumps at grazing angles. Now each
      // circle sits fully INSIDE the silhouette (centre at least one
      // radius below the top edge), so the top edge stays the smooth
      // shape() line and the circles only add texture below it. Trunks
      // 60 -> 40, shorter, so they do not facet the near band.
      g.save();
      trace();
      g.clip();
      for (let i = 0; i < 120; i++) {
        const x = lr() * W;
        const idx = Math.min(N, Math.round((x / W) * N));
        const rad = (16 + lr() * 20) * ppm;
        const y = ys[idx] + rad + 8 * ppm;
        // Batch 4 fix: the circles were too faint (alpha 0.06/0.03) to
        // read as tree masses. Now 0.12/0.08, so the crowns read as soft
        // green masses below the top edge. Batch 5 fix 2026-12-07:
        // 0.18/0.12, so the tree masses read clearly against the band
        // fill instead of dissolving into it.
        g.fillStyle = lr() > 0.5 ? "rgba(0,0,0,0.18)" : "rgba(200,220,180,0.12)";
        g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill();
      }
      if (o.trunk) {
        for (let i = 0; i < 40; i++) {
          const x = lr() * W;
          const idx = Math.min(N, Math.round((x / W) * N));
          const y = ys[idx] + 10 * ppm;
          g.strokeStyle = "rgba(20,16,10,0.15)";
          g.lineWidth = 1.5 + lr() * 2;
          g.beginPath(); g.moveTo(x, y); g.lineTo(x + (lr() - 0.5) * 8, y + (14 + lr() * 22) * ppm); g.stroke();
        }
      }
      g.restore();
      // thin rim light along the canopy top
      if (o.rim) {
        g.save();
        g.strokeStyle = o.rim;
        g.lineWidth = 2;
        g.globalAlpha = 0.6;
        g.beginPath();
        for (let i = 0; i <= N; i++) {
          if (i === 0) g.moveTo(xs[i], ys[i] - 1);
          else g.lineTo(xs[i], ys[i] - 1);
        }
        g.stroke();
        g.restore();
      }
    };
    // mountain ridge (far panoramas only, mountain=true): a soft hazy
    // ridge painted BEFORE the tree bands, so the far band overlaps its
    // base and only the peaks show above the treeline, like the board's
    // B01 panel. Batch 5 fix 2026-12-07: the batch 4 mountain (blur 8,
    // amp 1.8, 1/k^1.5) read as a soft green/grey blob in every still,
    // never as a mountain. Now it is a REAL ridge: blur 2 (a defined
    // edge), amp 2.4 (taller peaks), jagged harmonics (k=1..6, 1/k^1.0
    // decay, so the ridge line has sharp peaks and valleys), so the
    // blue-grey silhouette reads as a mountain above the far treeline.
    if (mountain) {
      treeBand({ base: baseY + ampY * 4.7, amp: ampY * 2.4, top: pal.mountain[0], bot: pal.mountain[1], blur: 2, seed: 53, rim: null, trunk: false, jagged: true });
      // a few taller emergent crowns poking above the top edge, so the
      // treeline does not end in one clean line. Drawn before the far
      // band, so the band covers their lower part and only the crowns
      // show above the top edge (2-7 m in world height). Batch 5 fix:
      // the crowns move up with the far band (centre at base + 3.0 ampY
      // + 0.35 ampY, was 2.2 + 0.35), so they still poke above the new
      // far top edge instead of hiding behind it.
      g.save();
      const lr2 = rng(71);
      for (let i = 0; i < 14; i++) {
        const x = lr2() * W;
        const r = (4 + lr2() * 6) * ppm;
        g.fillStyle = pal.far[0];
        g.globalAlpha = 0.85;
        g.beginPath(); g.arc(x, y2px(baseY + ampY * 3.0 + ampY * 0.35) - r * 0.3, r, 0, TAU); g.fill();
      }
      g.restore();
    }
    // far band: soft, hazy, tallest; mid band: clearer; near band:
    // darkest, most detailed, with trunks. Batch 5 fix 2026-12-07: the
    // bands were stacked too close (far base +2.2 ampY, mid base +0.45
    // ampY), so each band was visible only in a ~0.75 unit strip and the
    // treeline read as ONE flat band. Now far base +3.0 ampY and mid
    // base +1.4 ampY, so each band gets a real visible strip (far
    // ~0.5-2.7 units, mid ~0-3.4 units) and the treeline reads as three
    // distinct soft tree masses with vertical variation. The near band
    // gets amp 1.2 ampY for more crown variation.
    treeBand({ base: baseY + ampY * 3.0, amp: ampY * 0.35, top: pal.far[0], bot: pal.far[1], blur: 6, seed: 11, rim: null, trunk: false });
    treeBand({ base: baseY + ampY * 1.4, amp: ampY * 0.8, top: pal.mid[0], bot: pal.mid[1], blur: 2, seed: 23, rim: pal.rim, trunk: false });
    treeBand({ base: baseY, amp: ampY * 1.2, top: pal.near[0], bot: pal.near[1], blur: 0, seed: 37, rim: pal.rim, trunk: true });
  });

/** Sky-reflection gradient for the water (batch 4 fix 2026-12-07): a
 *  white gradient, alpha ~0.5 at the far end (canvas y 0, the horizon)
 *  fading to 0 at the near end (canvas y 256, the foreground). The
 *  world.ts plane colours it per phase from the sky horizon colour, so
 *  the far water reflects the sky and the foreground water stays dark.
 *  Canvas top (y 0) maps to the far end of the plane (z -40) after the
 *  plane's rotation.x = -PI/2. Batch 5 fix 2026-12-07: the gradient
 *  plane had HARD rectangular edges (the 80x60 plane edge read as a pale
 *  slab boundary on the water in B06) and faded to exactly 0 at the near
 *  end, so the foreground water showed no reflection at all. Now the
 *  texture fades to transparent on ALL FOUR sides (destination-out
 *  horizontal + top edge fades) and the near end keeps a floor alpha of
 *  ~0.18, so the plane has no visible edge and the water reads as
 *  reflective all the way to the foreground. */
export const skyReflectTex = (key = "skyReflect") => ctex(key, 256, 256, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "rgba(255,255,255,0.5)");
  gr.addColorStop(0.7, "rgba(255,255,255,0.22)");
  gr.addColorStop(1, "rgba(255,255,255,0.18)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  // fade the left/right edges to transparent (no hard slab boundary)
  g.globalCompositeOperation = "destination-out";
  const side = g.createLinearGradient(0, 0, 256, 0);
  side.addColorStop(0, "rgba(0,0,0,1)");
  side.addColorStop(0.18, "rgba(0,0,0,0)");
  side.addColorStop(0.82, "rgba(0,0,0,0)");
  side.addColorStop(1, "rgba(0,0,0,1)");
  g.fillStyle = side;
  g.fillRect(0, 0, 256, 256);
  // fade the far (top) edge to transparent, so the reflection dissolves
  // into the haze at the horizon instead of ending in a straight line
  const top = g.createLinearGradient(0, 0, 0, 256);
  top.addColorStop(0, "rgba(0,0,0,1)");
  top.addColorStop(0.12, "rgba(0,0,0,0)");
  top.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = top;
  g.fillRect(0, 0, 256, 256);
  g.globalCompositeOperation = "source-over";
});

/** Soft ripple ring for the water around the bird's legs (batch 5 fix
 *  2026-12-07, world.ts rippleRing): a white radial-gradient ring on a
 *  256x256 canvas, alpha 0 at the centre and at the outer edge, peaking
 *  mid-band (r ~0.72 of the half-width, the old RingGeometry 0.28-0.42
 *  band). The ring fades softly into the water on both sides, so it
 *  never reads as a hard white ellipse. Used as the map of a 0.84x0.84
 *  plane; the material colour tints it pale green. */
export const softRingTex = (key = "softRing") => ctex(key, 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,255,255,0)");
  gr.addColorStop(0.58, "rgba(255,255,255,0)");
  gr.addColorStop(0.72, "rgba(255,255,255,1)");
  gr.addColorStop(0.9, "rgba(255,255,255,0.25)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
});

/** Soft disc (solid, no hole): for smoke puffs that must read as a soft
 *  blob, not a ring. Round 1e: the volcano smoke used softRingTex (a
 *  ring with a transparent centre) and read as a coil/spring. Same key
 *  and drawing as the local softDiscTex in world.ts (S16 cannon puff),
 *  so both share the cached texture. */
export const softDiscTex = (key = "vocSoftDisc") => ctex(key, 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});

/** Foreground flood water (batch 6 fix 2026-12-07, NEW approach to the
 *  mud/water read): a painted shallow mirror for the flood plane
 *  (world.ts, y 0.06, x -30..30, z -3..30). The two failed approaches
 *  were a smooth gradient PLANE over the water (skyReflectTex: it hid
 *  the ripple texture and read as a flat pale slab) and shrinking the
 *  mud disc (it only helped where the camera looks DOWN at the disc).
 *  This is a real water SURFACE with painted content: a sky-reflection
 *  gradient (pale at the far edge, deep green at the near edge), fine
 *  horizontal ripple streaks, vertical dark tree-reflection smears
 *  near the far edge, and pale sun glints. Canvas top (y 0) is the FAR
 *  edge (z -3, by the treeline); canvas bottom is the NEAR edge (z +30,
 *  by the camera). The outer edge fades to transparent on all four
 *  sides (destination-out), so the plane has no hard rectangular
 *  boundary. The palest stop is #9ab0c0 (raw lum ~172, under the 180
 *  band threshold); the material colour multiplies it darker in the
 *  render. 1024x1024, seeded, so a node-canvas reproduction measures
 *  the same pixels. */
export const floodWaterTex = (key = "floodWater") => ctex(key, 1024, 1024, (g, r) => {
  // base: sky-reflection gradient, pale far -> deep near
  const gr = g.createLinearGradient(0, 0, 0, 1024);
  gr.addColorStop(0, "#9ab0c0");
  gr.addColorStop(0.3, "#7a9a90");
  gr.addColorStop(0.6, "#5a7a68");
  gr.addColorStop(1, "#42584a");
  g.fillStyle = gr;
  g.fillRect(0, 0, 1024, 1024);
  // fine horizontal ripple streaks: thin pale arcs, scattered, never
  // full-width, so the surface reads as moving water, not a flat tint
  g.lineCap = "round";
  for (let i = 0; i < 70; i++) {
    const x = r() * 1024, y = r() * 1024, len = 40 + r() * 160;
    const a = 0.06 + r() * 0.08;
    g.strokeStyle = `rgba(235,245,240,${a.toFixed(3)})`;
    g.lineWidth = 1 + r() * 2;
    g.beginPath();
    g.moveTo(x - len / 2, y);
    g.quadraticCurveTo(x, y + (r() - 0.5) * 10, x + len / 2, y + (r() - 0.5) * 6);
    g.stroke();
  }
  // vertical dark tree-reflection smears, denser toward the far edge
  // (top 55%), so the water carries the treeline's reflection
  for (let i = 0; i < 26; i++) {
    const x = r() * 1024, y = r() * 560, len = 150 + r() * 350;
    const w = 6 + r() * 14, a = 0.08 + r() * 0.12;
    const sg = g.createLinearGradient(0, y, 0, y + len);
    sg.addColorStop(0, `rgba(18,28,24,${a.toFixed(3)})`);
    sg.addColorStop(1, "rgba(18,28,24,0)");
    g.fillStyle = sg;
    g.fillRect(x - w / 2, y, w, len);
  }
  // pale sun glints near the far edge (top third)
  for (let i = 0; i < 14; i++) {
    const x = r() * 1024, y = r() * 340, len = 20 + r() * 60;
    const a = 0.1 + r() * 0.08;
    g.strokeStyle = `rgba(255,250,230,${a.toFixed(3)})`;
    g.lineWidth = 2 + r() * 2;
    g.beginPath();
    g.moveTo(x - len / 2, y);
    g.lineTo(x + len / 2, y);
    g.stroke();
  }
  // feather all four edges to transparent, so the plane never reads as
  // a rectangle on the mud/water below
  const fade = (x0: number, y0: number, x1: number, y1: number) => {
    const fg = g.createLinearGradient(x0, y0, x1, y1);
    fg.addColorStop(0, "rgba(0,0,0,1)");
    fg.addColorStop(1, "rgba(0,0,0,0)");
    g.globalCompositeOperation = "destination-out";
    g.fillStyle = fg;
    g.fillRect(0, 0, 1024, 1024);
    g.globalCompositeOperation = "source-over";
  };
  // top (far) fades over 10%, bottom (near) over 6%, sides over 8%
  fade(0, 0, 0, 102);
  fade(0, 1024, 0, 963);
  fade(0, 0, 82, 0);
  fade(1024, 0, 942, 0);
});

/** Vintage museum specimen tag: aged cream paper, double border, a red
 *  string hole, and the year "1939" drawn large on the canvas, with the
 *  species name and locality in small serif lines. Lies on the drawer in
 *  S08 (top-down camera, so the text must read from above). */
export const tag1939Tex = (key = "tag1939") => ctex(key, 512, 640, (g, r) => {
  g.fillStyle = "#e8dcc0"; g.fillRect(0, 0, 512, 640);
  // age stains
  for (let i = 0; i < 14; i++) {
    const x = r() * 512, y = r() * 640, rad = 30 + r() * 90;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, "rgba(150,110,60,0.18)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  // double border
  g.strokeStyle = "#5a4630"; g.lineWidth = 4; g.strokeRect(18, 18, 476, 604);
  g.lineWidth = 1.5; g.strokeRect(30, 30, 452, 580);
  // string hole (top centre) + red string
  g.fillStyle = "#3a2a18"; g.beginPath(); g.arc(256, 52, 12, 0, TAU); g.fill();
  g.fillStyle = "#e8dcc0"; g.beginPath(); g.arc(256, 52, 6, 0, TAU); g.fill();
  g.strokeStyle = "#a03a30"; g.lineWidth = 4;
  g.beginPath(); g.moveTo(256, 52); g.quadraticCurveTo(300, 20, 340, 44); g.stroke();
  // the year, large, dark brown ink
  g.fillStyle = "#2e2010";
  g.font = "bold 150px Georgia, serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("1939", 256, 220);
  g.font = "italic 44px Georgia, serif";
  g.fillText("Vanellus macropterus", 256, 330);
  g.font = "38px Georgia, serif";
  g.fillText("Jawa, pesisir selatan", 256, 400);
  g.fillText("Spesimen terakhir", 256, 452);
  // small ruled lines under the text
  g.strokeStyle = "rgba(60,45,25,0.5)"; g.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) {
    g.beginPath(); g.moveTo(90, 500 + i * 34); g.lineTo(422, 500 + i * 34); g.stroke();
  }
});

/** The extinction document: white paper with typed lines and a big red
 *  "PUNAH" stamp (rotated, double border) plus "2026". Lies on the mud
 *  in S16 (low close camera, so the stamp must read at a glance). */
export const punahDocTex = (key = "punahDoc") => ctex(key, 512, 640, (g, r) => {
  g.fillStyle = "#f4f2ec"; g.fillRect(0, 0, 512, 640);
  // faint paper grain
  for (let i = 0; i < 500; i++) {
    g.fillStyle = pick(r, ["rgba(0,0,0,0.05)", "rgba(120,120,110,0.06)"]);
    g.fillRect(r() * 512, r() * 640, 2, 2);
  }
  g.fillStyle = "#1c1c1c";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "bold 40px Georgia, serif";
  g.fillText("DAFTAR MERAH BURUNG", 256, 80);
  g.font = "34px Georgia, serif";
  g.fillText("BirdLife International", 256, 130);
  g.font = "30px Georgia, serif";
  g.fillStyle = "#3a3a3a";
  g.fillText("Vanellus macropterus", 256, 210);
  g.fillText("Trulek Jawa", 256, 252);
  g.fillText("Status: Punah", 256, 300);
  g.fillText("Terakhir tercatat: 1939", 256, 344);
  // the red stamp, rotated, double border
  g.save();
  g.translate(256, 470); g.rotate(-0.16);
  g.strokeStyle = "#b02020"; g.lineWidth = 7; g.strokeRect(-190, -58, 380, 116);
  g.lineWidth = 2; g.strokeRect(-178, -46, 356, 92);
  g.fillStyle = "#b02020";
  g.font = "bold 84px Georgia, serif";
  g.fillText("PUNAH", 0, -2);
  g.restore();
  g.fillStyle = "#b02020";
  g.font = "bold 52px Georgia, serif";
  g.fillText("2026", 256, 580);
});

/** Twig nest texture: brown base with many thin curved twig strokes in
 *  varied browns, used on the flattened nest torus in S11. */
export const nestTex = (key = "nestTex") => ctex(key, 256, 256, (g, r) => {
  g.fillStyle = "#5a4026"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 220; i++) {
    const x = r() * 256, y = r() * 256, a = r() * TAU, len = 20 + r() * 50;
    g.strokeStyle = pick(r, ["#3a2812", "#6a4a26", "#7a5a34", "#2e1e0e", "#8a6a42"]);
    g.lineWidth = 1 + r() * 2;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.5 + (r() - 0.5) * 10, x + Math.cos(a) * len, y + Math.sin(a) * len);
    g.stroke();
  }
  // dark nest cup shadow in the centre
  const gr = g.createRadialGradient(128, 128, 10, 128, 128, 90);
  gr.addColorStop(0, "rgba(20,12,6,0.55)"); gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
