// Hand-painted look textures for the Rangkong rainforest, drawn on canvases
// (cached). All procedural code, no AI image, no pasted photo, no GLB.
// Patterns follow the Ijen paint.ts helpers (rng / ctex / cloudHD / panorama),
// repainted for a tropical morning forest: layered canopy, bark, leaf litter,
// fig fruits, mist, sun shafts, dead wood for the damaged habitat (S8).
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
const TAU = Math.PI * 2;
const U = (r: () => number, a: number, b: number) => a + r() * (b - a);
const pick = <T,>(r: () => number, a: T[]) => a[Math.floor(r() * a.length) % a.length];
const _jc = new THREE.Color(), _hsl = { h: 0, s: 0, l: 0 };
export const jit = (r: () => number, hex: string, dv = 0.1, dh = 5, ds = 0.15) => {
  _jc.set(hex).getHSL(_hsl);
  const k = (a: number) => 1 + (r() * 2 - 1) * a;
  _jc.setHSL((_hsl.h + ((r() * 2 - 1) * dh) / 360 + 1) % 1, Math.min(1, _hsl.s * k(ds)), Math.min(0.97, _hsl.l * k(dv)));
  return "#" + _jc.getHexString();
};

/** Morning cloud sprite, 1024 x 512, three painted tones, feathered on all
 *  sides (same construction as the Ijen cloudHD, warm morning palette). */
export const cloudHD = (seed: number, pal = { lit: "#fff8ea", mid: "#f0dcc0", shade: "#c8b8a0" }) => ctex(`cloudHD_rangkong_${pal.lit}_${seed}`, 1024, 512, (g) => {
  const r = rng(seed * 7919 + 17);
  const W = 1024, base = 380;
  const n = 6 + Math.floor(r() * 4), lobes: { x: number; y: number; r: number; a: number }[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, rad = (60 + 110 * Math.sin(Math.PI * t) ** 0.8) * U(r, 0.75, 1.15);
    lobes.push({ x: 170 + t * 684 + U(r, -30, 30), y: base - rad * U(r, 0.35, 0.65), r: rad, a: 0.75 + r() * 0.25 });
  }
  for (let i = 0; i < Math.floor(n / 2); i++) {
    const t = U(r, 0.25, 0.75), rad = U(r, 60, 110);
    lobes.push({ x: 170 + t * 684, y: base - 150 - rad * U(r, 0.3, 0.7), r: rad, a: 0.7 + r() * 0.3 });
  }
  for (let i = 0; i < 4; i++) {
    const t = U(r, 0.1, 0.9), rad = U(r, 35, 70);
    lobes.push({ x: 170 + t * 684, y: base + rad * U(r, 0.1, 0.45), r: rad, a: 0.5 + r() * 0.3 });
  }
  const layer = (dx: number, dy: number, k: number, col: string, blur: number) => {
    g.save(); g.filter = `blur(${blur}px)`;
    for (const l of lobes) {
      g.globalAlpha = l.a; g.fillStyle = col;
      g.beginPath(); g.arc(l.x + dx * l.r, l.y + dy * l.r, l.r * k, 0, TAU); g.fill();
    }
    g.restore();
  };
  layer(0, 0, 1.0, pal.shade, 6);
  layer(-0.04, -0.12, 0.9, pal.mid, 8);
  layer(-0.1, -0.26, 0.72, pal.lit, 10);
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

/** Layered rainforest canopy panorama, 2048 x 512, transparent above the
 *  canopy line so the real sky (shader + clouds) shows through. Three
 *  layers: far blue-green silhouettes, mid greens with leaf blobs, near
 *  detailed leaves + trunks + red fig clusters. The canopy top edge is a
 *  bumpy crest (sinus + spikes), never a straight horizontal line, so it
 *  reads as treetops, not a paper wall. Used on open cylinders (BackSide),
 *  near r30 and far r70. */
export const canopyPanorama = (key: string, far: boolean, dim: number) => ctex(key, 2048, 512, (g, r) => {
  const W = 2048, H = 512;
  g.clearRect(0, 0, W, H);
  // Bumpy canopy crest line: base y + sinus harmonics + narrow spikes.
  // WORLDFIX: base 150 -> 205, so the canopy band is thinner in the wide
  // shots (S03 ~30%, S07 ~30%, S10 ~35%, S11 ~40% was too much ceiling)
  // and more real sky shows above the treetops.
  const crest = (x: number) => {
    let y = 205;
    for (let k = 1; k <= 12; k++) y += (Math.sin((x / W) * TAU * k + k * 1.7) / (k ** 1.05)) * 46;
    y += Math.sin((x / W) * TAU * 23 + 0.6) * 7;
    return y;
  };
  // WORLDFIX ROUND 2: the layer used to be blobs on TRANSPARENT canvas,
  // so the pale sky showed through the gaps between blobs as the pale
  // horizon band behind the bird (worst at f900, low camera). Now the
  // clipped region is filled with a solid base green FIRST, then blobs,
  // speckle and trunks on top: no sky leaks through the canopy, the
  // forest reads dense, and the band is gone. Base greens match the
  // layer palette so the fill never reads as a flat wall on its own.
  const layer = (yOff: number, hgt: number, cols: string[], blobR: number, n: number, alpha: number, trunk: boolean, base: string) => {
    g.save();
    g.beginPath();
    g.moveTo(0, H);
    for (let x = 0; x <= W; x += 8) g.lineTo(x, crest(x) + yOff);
    g.lineTo(W, H);
    g.closePath();
    g.clip();
    g.globalAlpha = 1;
    g.fillStyle = base;
    g.fill();
    for (let i = 0; i < n; i++) {
      const x = r() * W, y = crest(x) + yOff + r() * hgt, rad = blobR * U(r, 0.5, 1.4);
      g.globalAlpha = alpha * U(r, 0.6, 1);
      g.fillStyle = pick(r, cols);
      g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill();
    }
    if (trunk) {
      for (let i = 0; i < 26; i++) {
        const x = r() * W, w = U(r, 5, 14), top = crest(x) + yOff + U(r, 60, 160);
        g.globalAlpha = 0.85;
        g.fillStyle = pick(r, ["#4a3626", "#5a4230", "#3a2c20"]);
        g.fillRect(x - w / 2, top, w, H - top);
      }
    }
    g.restore();
    g.globalAlpha = 1;
  };
  if (far) {
    layer(10, 260, ["#5a7a68", "#4a6a58", "#6a8a78"], 46, 260, 0.9, false, "#46604f");
    layer(60, 220, ["#47684f", "#3a5a44", "#557a5e"], 40, 220, 0.95, false, "#3e5a48");
  } else {
    layer(0, 300, ["#3d6a34", "#2f5a2c", "#4a7a3a", "#2a4a26"], 34, 420, 1, true, "#33522e");
    // Leaf speckle + light dapples on the near layer.
    for (let i = 0; i < 2600; i++) {
      const x = r() * W, y = crest(x) + r() * 300;
      g.fillStyle = pick(r, ["#5a8a42", "#6aa84a", "#2f5a2c", "#7ab84a", "#8fcc5f"]);
      g.globalAlpha = U(r, 0.25, 0.8);
      g.beginPath(); g.ellipse(x, y, U(r, 2, 7), U(r, 1.5, 4), r() * 3, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
    // WORLDFIX ROUND 3: the red fig clusters are REMOVED, not shrunk.
    // A panorama fig is 3-6 px on a 2048 px texture wrapping a 30 m
    // cylinder, so one fig is ~0.55 m on screen: at f900 one landed
    // exactly on the bird's back and read as a red-orange ball growing
    // out of the bird (round 1: bigger ball, round 2: smaller ball, same
    // spot, same seed). The 3D instanced figs now carry the fruit read
    // in every shot; the far canopy does not need painted fruit, and no
    // painted fig can ever land on the bird again.
    // Warm sunlit rim along the crest.
    g.strokeStyle = "rgba(255,230,160,0.5)"; g.lineWidth = 3;
    g.beginPath();
    for (let x = 0; x <= W; x += 8) { const y = crest(x); if (x === 0) g.moveTo(x, y); else g.lineTo(x, y); }
    g.stroke();
  }
  // Dim the whole layer for the tense / dark phases (drawn over with a
  // translucent dark wash instead of a second palette).
  if (dim > 0) {
    g.fillStyle = `rgba(20,24,40,${dim})`;
    g.fillRect(0, 0, W, H);
  }
});

/** Forest floor: damp leaf litter, brown-green patches, twigs, small
 *  seedlings, pale fungi dots. Tileable. */
export const groundForestTex = (key = "groundForest") => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = "#4a3a22"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 60; i++) {
    const x = r() * 1024, y = r() * 1024, rad = 60 + r() * 160;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, pick(r, ["rgba(90,110,50,0.3)", "rgba(70,60,30,0.3)", "rgba(110,90,50,0.25)"]));
    gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  for (let i = 0; i < 5200; i++) { // fallen leaves
    g.fillStyle = pick(r, ["#6a5a30", "#7a6a38", "#5a4a26", "#8a7a40", "#4a5a28", "#3a4a22"]);
    g.globalAlpha = U(r, 0.4, 0.9);
    g.beginPath(); g.ellipse(r() * 1024, r() * 1024, U(r, 3, 10), U(r, 2, 5), r() * 3, 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
  for (let i = 0; i < 260; i++) { // twigs
    const x = r() * 1024, y = r() * 1024, a = r() * TAU, l = U(r, 10, 40);
    g.strokeStyle = pick(r, ["#3a2c1c", "#5a4630", "#2c2214"]); g.lineWidth = U(r, 1, 2.5);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  for (let i = 0; i < 130; i++) { // seedlings
    const x = r() * 1024, y = r() * 1024;
    g.strokeStyle = "#3a6a2c"; g.lineWidth = 2;
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + (k - 2) * 0.5;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); g.stroke();
    }
  }
  for (let i = 0; i < 40; i++) { // pale fungi dots
    g.fillStyle = "rgba(230,220,190,0.7)";
    g.beginPath(); g.arc(r() * 1024, r() * 1024, U(r, 2, 5), 0, TAU); g.fill();
  }
});

/** Cleared / damaged land (S8): dry brown earth, ash patches, tyre-like
 *  ruts, scattered dead leaves. Tileable. */
export const groundRuinTex = (key = "groundRuin") => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = "#7a5a38"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 50; i++) {
    const x = r() * 1024, y = r() * 1024, rad = 60 + r() * 180;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, pick(r, ["rgba(90,70,45,0.35)", "rgba(120,95,60,0.3)", "rgba(70,60,50,0.3)"]));
    gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  for (let i = 0; i < 3200; i++) {
    g.fillStyle = pick(r, ["#6a4a2c", "#8a6a42", "#5a4028", "#9a7a4e", "#4a3826"]);
    g.fillRect(r() * 1024, r() * 1024, U(r, 2, 6), U(r, 2, 5));
  }
  for (let i = 0; i < 30; i++) { // ash patches
    const x = r() * 1024, y = r() * 1024, rad = U(r, 20, 60);
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, "rgba(120,115,105,0.4)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
});

/** Fig tree bark: vertical fissures, warm brown-grey, moss flecks. */
export const barkTex = (key = "bark") => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = "#6a4a30"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 46; i++) { // vertical fissure streaks
    const x = r() * 512;
    g.strokeStyle = pick(r, ["rgba(40,26,16,0.7)", "rgba(90,64,40,0.6)", "rgba(50,34,20,0.6)"]);
    g.lineWidth = U(r, 3, 10);
    g.beginPath(); g.moveTo(x, 0);
    g.bezierCurveTo(x + U(r, -14, 14), 170, x + U(r, -14, 14), 340, x + U(r, -10, 10), 512);
    g.stroke();
  }
  for (let i = 0; i < 900; i++) { // bark speckle + moss
    g.fillStyle = pick(r, ["#5a3e26", "#7a5638", "#4a6a34", "#3a5a2c", "#8a6a44"]);
    g.globalAlpha = U(r, 0.3, 0.8);
    g.fillRect(r() * 512, r() * 512, U(r, 2, 6), U(r, 2, 8));
  }
  g.globalAlpha = 1;
});

/** Foliage blob texture: dense painted leaves in several greens with light
 *  catches, for the 3D canopy blobs around the hero tree. */
export const leafTex = (key = "leaf") => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = "#2f5a2c"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 700; i++) {
    g.fillStyle = jit(r, pick(r, ["#3d6a34", "#4a7a3a", "#2a4a26", "#5a8a42", "#6aa84a"]), 0.12, 8, 0.2);
    g.globalAlpha = U(r, 0.5, 1);
    g.beginPath(); g.ellipse(r() * 512, r() * 512, U(r, 6, 18), U(r, 4, 9), r() * 3, 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
  for (let i = 0; i < 60; i++) { // sunlit leaf tips
    g.fillStyle = "rgba(200,230,130,0.5)";
    g.beginPath(); g.ellipse(r() * 512, r() * 512, U(r, 3, 7), U(r, 2, 4), r() * 3, 0, TAU); g.fill();
  }
});

/** Dead grey-brown wood for the damaged forest (S8): bare trunks, stumps. */
export const deadWoodTex = (key = "deadWood") => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = "#6a5c4a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) {
    const x = r() * 512;
    g.strokeStyle = pick(r, ["rgba(40,32,24,0.7)", "rgba(90,78,62,0.6)"]);
    g.lineWidth = U(r, 2, 7);
    g.beginPath(); g.moveTo(x, 0);
    g.bezierCurveTo(x + U(r, -10, 10), 170, x + U(r, -10, 10), 340, x, 512);
    g.stroke();
  }
  for (let i = 0; i < 500; i++) {
    g.fillStyle = pick(r, ["#5a4c3c", "#7a6a56", "#4a4034"]);
    g.fillRect(r() * 512, r() * 512, U(r, 2, 5), U(r, 2, 6));
  }
});

/** Soft white mist puff (radial gradient), for drifting morning-mist sprites. */
export const mistTex = (key = "mist") => ctex(key, 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,255,255,0.55)");
  gr.addColorStop(0.55, "rgba(255,255,255,0.28)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

/** Vertical sun-shaft beam (linear gradient, soft edges), additive planes. */
export const shaftTex = (key = "shaft") => ctex(key, 128, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 128, 0);
  gr.addColorStop(0, "rgba(255,230,160,0)");
  // WORLDFIX ROUND 3: flat-top core (was a tent 0 -> 0.85 -> 0): the tent
  // faded so gradually that the shafts read as a diffuse warm glow,
  // never as beams. A wide bright core with a fast falloff at the edges
  // gives the eye a beam edge to track. (Also brightens the f450 flash
  // shaft, which shares this texture.)
  gr.addColorStop(0.15, "rgba(255,230,160,0.9)");
  gr.addColorStop(0.85, "rgba(255,230,160,0.9)");
  gr.addColorStop(1, "rgba(255,230,160,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 512);
  const gv = g.createLinearGradient(0, 0, 0, 512);
  gv.addColorStop(0, "rgba(255,255,255,0.7)");
  gv.addColorStop(1, "rgba(255,255,255,0)");
  g.globalCompositeOperation = "destination-in";
  g.fillStyle = gv; g.fillRect(0, 0, 128, 512);
  g.globalCompositeOperation = "source-over";
});

/** Dark maroon cloth for the carving shot (S5): warm deep-red weave with
 *  soft vertical drape folds and a warm glow behind the carving, so the
 *  cloth reads as cloth, not a flat striped wall. FIX 4: the old texture
 *  was a purple-grey base (#4a3444) with hard horizontal lines every 4 px,
 *  which rendered as purple wallpaper stripes across 85% of the frame. */
export const clothTex = (key = "cloth") => ctex(key, 512, 512, (g, r) => {
  // Warm maroon base, slightly lighter toward the top.
  const base = g.createLinearGradient(0, 0, 0, 512);
  base.addColorStop(0, "#7a2a34"); base.addColorStop(0.55, "#66222c"); base.addColorStop(1, "#4c1820");
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  // Warm glow behind the carving (centre, slightly above middle).
  const glow = g.createRadialGradient(256, 270, 10, 256, 270, 260);
  glow.addColorStop(0, "rgba(255,190,130,0.22)"); glow.addColorStop(1, "rgba(255,190,130,0)");
  g.fillStyle = glow; g.fillRect(0, 0, 512, 512);
  // Soft vertical drape folds: alternating dark and warm-light bands.
  // WORLDFIX: stronger contrast (dark 0.32, light 0.14, was 0.20/0.08) so
  // the folds read at frame distance, plus a soft drape shadow band across
  // the upper third (was plain) and gold-thread border bands top/bottom.
  for (let i = 0; i < 7; i++) {
    const x = 20 + i * 72 + r() * 20, w = 34 + r() * 30;
    const fold = g.createLinearGradient(x - w, 0, x + w, 0);
    fold.addColorStop(0, "rgba(0,0,0,0)");
    fold.addColorStop(0.5, i % 2 === 0 ? "rgba(0,0,0,0.36)" : "rgba(255,205,170,0.16)");
    fold.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = fold; g.fillRect(x - w, 0, w * 2, 512);
  }
  // Diagonal fold shadows in the upper third: the cloth drapes, it is not
  // a flat wall.
  for (let i = 0; i < 3; i++) {
    const x0 = 60 + i * 160 + r() * 40;
    const diag = g.createLinearGradient(x0, 40, x0 + 90, 190);
    diag.addColorStop(0, "rgba(0,0,0,0)");
    diag.addColorStop(0.5, "rgba(0,0,0,0.22)");
    diag.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = diag;
    g.beginPath();
    g.moveTo(x0, 30); g.lineTo(x0 + 90, 30); g.lineTo(x0 + 170, 210); g.lineTo(x0 + 80, 210);
    g.closePath(); g.fill();
  }
  // Gold-thread border bands near the top and bottom edges.
  for (const y0 of [16, 492]) {
    g.fillStyle = "rgba(232,200,106,0.5)";
    g.fillRect(0, y0, 512, 2);
    g.fillStyle = "rgba(232,200,106,0.28)";
    g.fillRect(0, y0 + 6, 512, 1);
  }
  // Weave: very faint, both directions, never a hard stripe.
  for (let y = 0; y < 512; y += 3) {
    g.fillStyle = "rgba(255,255,255,0.018)";
    g.fillRect(0, y, 512, 1);
  }
  for (let x = 0; x < 512; x += 3) {
    g.fillStyle = "rgba(0,0,0,0.025)";
    g.fillRect(x, 0, 1, 512);
  }
  // A few gold-thread flecks, sparse.
  for (let i = 0; i < 70; i++) {
    g.fillStyle = pick(r, ["rgba(232,200,106,0.35)", "rgba(200,120,110,0.3)"]);
    g.fillRect(r() * 512, r() * 512, U(r, 2, 5), U(r, 1, 2));
  }
  // Soft vignette so the edges fall away from the carving.
  const vig = g.createRadialGradient(256, 256, 140, 256, 256, 360);
  vig.addColorStop(0, "rgba(0,0,0,0)"); vig.addColorStop(1, "rgba(20,5,8,0.30)");
  g.fillStyle = vig; g.fillRect(0, 0, 512, 512);
});
