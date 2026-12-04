// ============================================================================
// CLAUDE TYPOGRAPHY ENGINE - 2D canvas kinetic typography, 1080x1920 @ 120fps
// Deterministic renderAtTime(t): every frame is a pure function of t (seeded
// RNG, envelope-driven visualizer). No WebGL, no gradients-as-crutch: the void
// is a two-stop navy vertical blend, the type does the work.
// Treatments: pop / pan / motif / ticker / chroma / outline / glitch / loud.
// Chrome (every segment): segment number, "{ }", incomplete frame, mono edges.
// ============================================================================

import * as CHOREO from './choreography.js';
const { META, PALETTE, WORDS, SEGMENTS, IMPACT_TIMES } = CHOREO;

const W = 1080, H = 1920;
const CX = 540, HERO_Y = 830, LINE_Y = 1230;
const FRAME = { x0: 64, y0: 260, x1: 1016, y1: 1420 };

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (a, b, x) => { const u = clamp((x - a) / (b - a || 1e-6)); return u * u * (3 - 2 * u); };
const easeOutBack = (u) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const easeOutCubic = (u) => 1 - Math.pow(1 - u, 3);

function mulberry32(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 80 dust motes, fixed seeds; position is a pure function of t (drift upward).
const DUST = (() => {
  const rnd = mulberry32(META.seed);
  return Array.from({ length: 80 }, () => ({
    x: rnd() * W, y: rnd() * H, r: 0.8 + rnd() * 2.2,
    speed: 6 + rnd() * 16, phase: rnd() * Math.PI * 2, a: 0.05 + rnd() * 0.13,
  }));
})();

export async function createTypographyEngine(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = W; canvas.height = H;

  // Bundled fonts, never hotlinked.
  const faces = [
    ['Montserrat', '800', './assets/fonts/Montserrat-ExtraBold.ttf'],
    ['Montserrat', '900', './assets/fonts/Montserrat-Black.ttf'],
    ['Montserrat', '700', './assets/fonts/Montserrat-Bold.ttf'],
    ['DejaVu Sans Mono', '400', './assets/fonts/DejaVuSansMono.ttf'],
    ['DejaVu Sans Mono', '700', './assets/fonts/DejaVuSansMono-Bold.ttf'],
  ];
  for (const [fam, weight, url] of faces) {
    const face = new FontFace(fam, `url(${url})`, { weight });
    document.fonts.add(face);
    await face.load();
  }
  await document.fonts.load('800 100px Montserrat');
  await document.fonts.load('700 30px "DejaVu Sans Mono"');
  await document.fonts.ready;

  // Audio envelopes (120 Hz): rms for the visualizer, kick for punch.
  const env = await (await fetch('./assets/edit_envelopes.json')).json();
  const rms = env.rms_120hz, kick = env.kick_120hz;
  const envAt = (arr, t) => {
    const x = clamp(t, 0, (arr.length - 1) / 120) * 120;
    const i = Math.floor(x), f = x - i;
    return lerp(arr[i] || 0, arr[Math.min(i + 1, arr.length - 1)] || 0, f);
  };

  // Offscreen canvas for the glitch treatment (hero band only).
  const glitchCv = document.createElement('canvas');
  glitchCv.width = W; glitchCv.height = 760;
  const gtx = glitchCv.getContext('2d');

  const meta = { ...META, width: W, height: H };

  function segmentAt(t) {
    for (const s of SEGMENTS) if (t >= s.t0 && t < s.t1) return s;
    return null;
  }
  function activeWord(t) {
    let cur = null;
    for (const wd of WORDS) if (wd.t0 <= t) cur = wd; else break;
    if (!cur) return null;
    // A word stays the hero until the next word starts (hard cut).
    return cur;
  }
  function punchAt(t) {
    let p = 1;
    for (const im of IMPACT_TIMES) {
      if (im.t > t) break;
      const d = t - im.t;
      if (d < 0.3) p = Math.max(p, 1 + (im.s - 1) * Math.exp(-d * 10));
    }
    return p;
  }

  function heroFontSize(word, targetWidth, maxSize) {
    ctx.font = `800 100px Montserrat`;
    const w100 = ctx.measureText(word).width;
    return clamp(targetWidth / (w100 / 100), 120, maxSize);
  }

  function drawBackground(t, maroon, inverted) {
    let top = PALETTE.bgTop, bottom = PALETTE.bgBottom;
    if (inverted) { top = '#FFFFFF'; bottom = '#E8EEF7'; }
    else if (maroon) { top = PALETTE.maroonBgTop; bottom = PALETTE.maroonBgBottom; }
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, top); g.addColorStop(1, bottom);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  function drawDust(t, alphaMul = 1) {
    for (const d of DUST) {
      const y = ((d.y - t * d.speed) % H + H) % H;
      const x = d.x + Math.sin(t * 0.25 + d.phase) * 14;
      const tw = 0.7 + 0.3 * Math.sin(t * 1.7 + d.phase * 3);
      ctx.fillStyle = `rgba(190,215,255,${(d.a * tw * alphaMul).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(x, y, d.r, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawVignette() {
    const g = ctx.createRadialGradient(CX, 900, 420, CX, 960, 1250);
    g.addColorStop(0, 'rgba(2,4,10,0)');
    g.addColorStop(1, 'rgba(2,4,10,0.55)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  function drawChrome(seg, t) {
    // Segment number top-left, "{ }" top-right, "TYPOGRAPHY" top-centre.
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.font = '700 30px "DejaVu Sans Mono"';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(seg.num, 64, 102);
    ctx.fillStyle = PALETTE.mono;
    ctx.fillText(` / 08`, 64 + ctx.measureText(seg.num).width, 102);
    ctx.textAlign = 'right';
    ctx.fillText('{ }', 1016, 102);
    ctx.textAlign = 'center';
    ctx.font = '400 20px "DejaVu Sans Mono"';
    ctx.fillStyle = '#54678C';
    ctx.fillText('T Y P O G R A P H Y', CX, 100);
    // Incomplete rectangular frame around the text block.
    ctx.strokeStyle = PALETTE.faint; ctx.lineWidth = 2.5;
    const { x0, y0, x1, y1 } = FRAME;
    const edge = (xA, yA, xB, yB) => { ctx.beginPath(); ctx.moveTo(xA, yA); ctx.lineTo(xB, yB); ctx.stroke(); };
    edge(x0, y0, x0 + 300, y0); edge(x1 - 300, y0, x1, y0);
    edge(x0, y1, x0 + 300, y1); edge(x1 - 300, y1, x1, y1);
    edge(x0, y0, x0, y0 + 260); edge(x0, y1 - 260, x0, y1);
    edge(x1, y0, x1, y0 + 260); edge(x1, y1 - 260, x1, y1);
    // Corner ticks.
    ctx.strokeStyle = '#8FA8D0'; ctx.lineWidth = 3;
    const c = 34;
    edge(x0, y0 + c, x0, y0); edge(x0, y0, x0 + c, y0);
    edge(x1 - c, y0, x1, y0); edge(x1, y0, x1, y0 + c);
    edge(x0, y1 - c, x0, y1); edge(x0, y1, x0 + c, y1);
    edge(x1 - c, y1, x1, y1); edge(x1, y1, x1, y1 - c);
    // Mono edge details, bottom.
    ctx.font = '400 20px "DejaVu Sans Mono"';
    ctx.fillStyle = '#54678C';
    ctx.textAlign = 'left';
    ctx.fillText('1080x1920 · 120FPS', 64, 1862);
    ctx.textAlign = 'right';
    ctx.fillText(`T+${t.toFixed(2)}`, 1016, 1862);
  }

  function drawVisualizer(t) {
    // Fade out once the song ends (outro is silence: flat bars would read as dots).
    const fade = 1 - smoothstep(27.85, 28.6, t);
    if (fade <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = fade;
    const n = 26, bw = 9, gap = 7, total = n * (bw + gap) - gap;
    const x0 = CX - total / 2, base = 1792;
    const k = envAt(kick, t);
    for (let i = 0; i < n; i++) {
      const r = envAt(rms, Math.max(0, t - i * 0.012));
      const h = 8 + 120 * clamp(r * 1.5, 0, 1) * (1 + 0.35 * k);
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.fillRect(x0 + i * (bw + gap), base - h, bw, h);
    }
    ctx.restore();
  }

  // Small full lyric line under the hero; current word bright, keyword cyan.
  function drawSmallLine(seg, word, inverted) {
    const words = seg.line.replace(/,/g, '').split(/\s+/);
    const up = words.map((w) => w.toUpperCase());
    const activeUp = word ? word.w : '';
    ctx.font = '700 30px Montserrat';
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    const gap = 14;
    const widths = up.map((w) => ctx.measureText(w).width);
    const total = widths.reduce((a, b) => a + b, 0) + gap * (up.length - 1);
    let x = CX - total / 2;
    up.forEach((w, i) => {
      const isActive = w === activeUp && word && word.seg === seg.num;
      const isKey = w === seg.keyword;
      ctx.fillStyle = inverted ? '#0A1626' : isKey ? PALETTE.keyword : isActive ? PALETTE.dimLineActive : PALETTE.dimLine;
      ctx.fillText(w, x, LINE_Y);
      x += widths[i] + gap;
    });
    // Thin rule under the small line.
    ctx.fillStyle = inverted ? 'rgba(10,22,38,0.35)' : 'rgba(95,115,150,0.35)';
    ctx.fillRect(CX - 120, LINE_Y + 26, 240, 2);
  }

  function drawHeroWord(word, t, opts = {}) {
    const { size = 1250, maxSize = 480, glow = 30, glowCol = null, color = null, y = HERO_Y, outline = false, solidBehind = false, chroma = 0, echo = null, pop = true } = opts;
    const fs = heroFontSize(word.w, size, maxSize);
    const u = clamp((t - word.t0) / 0.14);
    let scale = pop ? easeOutBack(u) : 1;
    const grow = 1 + 0.12 * clamp((t - word.t0) / Math.max(word.t1 - word.t0, 0.2), 0, 1);
    scale *= grow * punchAt(t);
    if (!Number.isFinite(scale) || scale <= 0) scale = 0.001;
    const col = color || (word.keyword ? PALETTE.keyword : PALETTE.hero);
    ctx.save();
    ctx.translate(CX, y);
    ctx.scale(scale, scale);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `800 ${fs.toFixed(1)}px Montserrat`;
    if (solidBehind) {
      ctx.save(); ctx.translate(16, 22);
      ctx.fillStyle = PALETTE.outlineSolid;
      ctx.fillText(word.w, 0, 0); ctx.restore();
    }
    if (echo) {
      ctx.fillStyle = echo;
      ctx.globalAlpha = 0.85;
      ctx.fillText(word.w, -16, -9); ctx.fillText(word.w, 14, 11); ctx.fillText(word.w, -26, 5);
      ctx.globalAlpha = 1;
    }
    if (chroma > 0) {
      ctx.globalAlpha = 0.6;
      ctx.fillStyle = '#FF2A4D'; ctx.fillText(word.w, -chroma, 0);
      ctx.fillStyle = '#37E6FF'; ctx.fillText(word.w, chroma, 0);
      ctx.globalAlpha = 1;
    }
    ctx.shadowColor = glowCol || col; ctx.shadowBlur = glow;
    if (outline) {
      ctx.strokeStyle = col; ctx.lineWidth = Math.max(4, fs * 0.016);
      ctx.lineJoin = 'round';
      ctx.strokeText(word.w, 0, 0);
    } else {
      ctx.fillStyle = col;
      ctx.fillText(word.w, 0, 0);
    }
    ctx.restore();
    return fs;
  }

  // Synthwave perspective grid floor (intro segment only).
  function drawGrid(t) {
    const horizon = 1420, bottom = H;
    ctx.save();
    ctx.strokeStyle = PALETTE.grid; ctx.lineWidth = 2;
    // Verticals converging to the vanishing point.
    for (let i = -8; i <= 8; i++) {
      ctx.globalAlpha = 0.55;
      ctx.beginPath(); ctx.moveTo(CX + i * 62, horizon); ctx.lineTo(CX + i * 210, bottom); ctx.stroke();
    }
    // Horizontals rushing toward the viewer.
    const speed = 0.55; // lines per second
    for (let k = 0; k < 7; k++) {
      const z = ((k / 7 + t * speed * 0.14) % 1);
      const y = horizon + Math.pow(z, 2.1) * (bottom - horizon);
      ctx.globalAlpha = 0.16 + 0.5 * z;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    // Horizon glow line.
    ctx.globalAlpha = 0.8; ctx.strokeStyle = PALETTE.keyword; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, horizon); ctx.lineTo(W, horizon); ctx.stroke();
    ctx.restore();
  }

  // One giant line, panning so the active word stays centred.
  function drawPan(seg, word, t) {
    const words = WORDS.filter((w) => w.seg === seg.num);
    const fs = 210;
    ctx.font = `800 ${fs}px Montserrat`;
    const gap = 80;
    const widths = words.map((w) => ctx.measureText(w.w).width);
    const centers = [];
    let acc = 0;
    words.forEach((w, i) => { centers.push(acc + widths[i] / 2); acc += widths[i] + gap; });
    const total = acc - gap;
    const idx = words.indexOf(word);
    const targetX = idx >= 0 ? centers[idx] : total / 2;
    const xOff = CX - targetX;
    const punch = punchAt(t);
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    words.forEach((w, i) => {
      const x = xOff + centers[i];
      const isActive = i === idx;
      const s = isActive ? 1.08 * punch : 1;
      ctx.save(); ctx.translate(x, HERO_Y); ctx.scale(s, s);
      ctx.font = `800 ${fs}px Montserrat`;
      ctx.shadowColor = w.keyword ? PALETTE.keyword : '#FFFFFF';
      ctx.shadowBlur = isActive ? 42 : 0;
      ctx.fillStyle = w.keyword ? PALETTE.keyword : isActive ? '#FFFFFF' : (i < idx ? PALETTE.motifDim : '#5B6B8C');
      ctx.fillText(w.w, 0, 0);
      ctx.restore();
    });
    ctx.restore();
  }

  // Repeated motif rows, progressive zoom-in across the segment.
  function drawMotif(seg, word, t, chromaMode) {
    const motifWords = seg.line.replace(/,/g, '').split(/\s+/).slice(0, 3).map((w) => w.toUpperCase());
    const motif = motifWords.join(' ');
    const prog = clamp((t - seg.t0) / (seg.t1 - seg.t0));
    const zoom = 0.92 + 0.5 * prog;
    const rows = [560, 830, 1100];
    ctx.save();
    ctx.translate(CX, 830); ctx.scale(zoom, zoom); ctx.translate(-CX, -830);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    rows.forEach((y, ri) => {
      const fs = 150;
      ctx.font = `800 ${fs}px Montserrat`;
      if (chromaMode) {
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = '#FF2A4D'; ctx.fillText(motif, CX - 8, y);
        ctx.fillStyle = '#37E6FF'; ctx.fillText(motif, CX + 8, y);
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = ri === 1 ? PALETTE.motifDim : PALETTE.motifFaint;
      ctx.fillText(motif, CX, y);
    });
    ctx.restore();
    // Active word giant on top, centre row.
    if (word) {
      drawHeroWord(word, t, { size: 1000, maxSize: 430, glow: 26, chroma: chromaMode ? 4 : 0 });
    }
  }

  // Marquee ticker top + bottom of the giant word.
  function drawTicker(seg, word, t) {
    const unit = (seg.line.toUpperCase() + '  •  ').repeat(2);
    ctx.font = '700 30px "DejaVu Sans Mono"';
    const unitW = ctx.measureText(unit).width;
    const off = -((t * 260) % unitW);
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.mono;
    for (const y of [420, 1420]) {
      for (let x = off; x < W; x += unitW) ctx.fillText(unit, x, y);
    }
    if (word) drawHeroWord(word, t, { size: 1000, maxSize: 460, glow: 34 });
  }

  // Horizontal glitch slices of the hero word (seeded by frame).
  function drawGlitch(seg, word, t) {
    const frame = Math.floor(t * 120);
    const fs = heroFontSize(word.w, 1000, 460);
    gtx.clearRect(0, 0, W, 760);
    gtx.save();
    gtx.translate(CX, 380); gtx.textAlign = 'center'; gtx.textBaseline = 'middle';
    gtx.font = `800 ${fs.toFixed(1)}px Montserrat`;
    gtx.shadowColor = word.keyword ? PALETTE.keyword : '#FFFFFF'; gtx.shadowBlur = 30;
    gtx.fillStyle = word.keyword ? PALETTE.keyword : '#FFFFFF';
    gtx.fillText(word.w, 0, 0);
    gtx.restore();
    // Slice the band with seeded offsets; a few slices get RGB split.
    const rnd = mulberry32(frame * 31 + 7);
    let y = 0;
    ctx.save();
    ctx.translate(0, HERO_Y - 380);
    while (y < 760) {
      const h = 34 + Math.floor(rnd() * 62);
      const dx = (rnd() - 0.5) * 56;
      const sliceRgb = rnd() < 0.22;
      if (sliceRgb) {
        ctx.globalAlpha = 0.6;
        ctx.drawImage(glitchCv, 0, y, W, h, -7, y, W, h);
        ctx.drawImage(glitchCv, 0, y, W, h, 7, y, W, h);
        ctx.globalAlpha = 1;
      }
      ctx.drawImage(glitchCv, 0, y, W, h, dx, y, W, h);
      y += h;
    }
    ctx.restore();
  }

  function drawOutro(t) {
    const u = t - META.outro[0];
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let k = 0; k < 5; k++) {
      const r = ((u * 260 + k * 300) % 1500);
      ctx.globalAlpha = Math.max(0, (1 - r / 1500)) * 0.5;
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(CX, 830, r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    const a = smoothstep(27.85, 28.4, t);
    ctx.globalAlpha = a;
    ctx.shadowColor = '#FFFFFF'; ctx.shadowBlur = 40;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 150px Montserrat';
    ctx.fillText('MENUNGSO', CX, 700);
    ctx.fillText('ORA TOTO', CX, 920);
    ctx.shadowBlur = 0;
    ctx.fillStyle = PALETTE.keyword;
    ctx.font = '700 46px "DejaVu Sans Mono"';
    ctx.fillText('T E K O M L A K U', CX, 1120);
    ctx.globalAlpha = 1;
    ctx.restore();
    // Fade to black over the last 0.5s.
    const fade = smoothstep(31.0, 31.5, t);
    if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade.toFixed(3)})`; ctx.fillRect(0, 0, W, H); }
  }

  function renderAtTime(t) {
    t = clamp(Number(t) || 0, 0, META.duration);
    const frame = Math.floor(t * 120);
    const [db0, db1] = META.darkBeat;
    const [wf0, wf1] = META.whiteFlash;
    const [out0] = META.outro;

    // Dark beat: ONLY a thick vertical white bar (typing cursor).
    if (t >= db0 && t < db1) {
      ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, W, H);
      const pulse = 1 + 0.04 * Math.sin(t * 18);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(CX - 13, 810 - 150 * pulse, 26, 300 * pulse);
      return { finite: true, t, seg: 'dark-beat', word: null };
    }

    const seg = t >= out0 ? null : segmentAt(t);
    const word = seg ? activeWord(t) : null;
    const loud = seg && seg.num === '08';
    const inverted = t >= wf0 && t < wf1;

    drawBackground(t, loud, inverted);
    if (seg && seg.grid) drawGrid(t);
    drawDust(t, inverted ? 0 : 1);

    if (seg) {
      switch (seg.treatment) {
        case 'pop':
          if (word) drawHeroWord(word, t, { size: 1000, maxSize: 460, glow: 34 });
          drawSmallLine(seg, word, inverted);
          break;
        case 'pan':
          if (word) drawPan(seg, word, t); else drawSmallLine(seg, null, inverted);
          drawSmallLine(seg, word, inverted);
          break;
        case 'motif':
          drawMotif(seg, word, t, false);
          drawSmallLine(seg, word, inverted);
          break;
        case 'ticker':
          drawTicker(seg, word, t);
          break;
        case 'chroma':
          drawMotif(seg, word, t, true);
          drawSmallLine(seg, word, inverted);
          break;
        case 'outline':
          if (word) drawHeroWord(word, t, { size: 1000, maxSize: 440, glow: 0, outline: true, solidBehind: true });
          drawSmallLine(seg, word, inverted);
          break;
        case 'glitch':
          if (word) drawGlitch(seg, word, t);
          drawSmallLine(seg, word, inverted);
          break;
        case 'loud': {
          if (word) {
            const fs = heroFontSize(word.w, 1000, 460);
            const u = clamp((t - word.t0) / 0.14);
            let scale = easeOutCubic(u) * (1 + 0.10 * clamp((t - word.t0) / Math.max(word.t1 - word.t0, 0.2), 0, 1)) * punchAt(t);
            if (!Number.isFinite(scale) || scale <= 0) scale = 0.001;
            ctx.save();
            ctx.translate(CX, HERO_Y); ctx.scale(scale, scale);
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.font = `800 ${fs.toFixed(1)}px Montserrat`;
            const col = inverted ? '#0A1626' : (word.keyword ? PALETTE.keyword : '#FFFFFF');
            ctx.fillStyle = PALETTE.redEcho; ctx.globalAlpha = 0.85;
            ctx.fillText(word.w, -16, -9); ctx.fillText(word.w, 14, 11); ctx.fillText(word.w, -26, 5);
            ctx.globalAlpha = 1;
            ctx.shadowColor = inverted ? '#FF4D6D' : PALETTE.redEcho; ctx.shadowBlur = 70;
            ctx.fillStyle = col;
            ctx.fillText(word.w, 0, 0);
            ctx.restore();
          }
          drawSmallLine(seg, word, inverted);
          break;
        }
        default:
          break;
      }
    } else {
      drawOutro(t);
    }

    drawVignette();
    if (seg) drawChrome(seg, t);
    else {
      // Outro chrome: keep the frame + braces, label END.
      drawChrome({ num: 'END' }, t);
    }
    if (!(t >= db0 && t < db1)) drawVisualizer(t);

    return { finite: true, t, seg: seg ? seg.num : 'outro', word: word ? word.w : null, frame };
  }

  function resetState() { /* pure function of t; nothing to reset */ }

  return { meta, renderAtTime, resetState };
}
