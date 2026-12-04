// ============================================================================
// CHAT PHONE LYRIC STUDIO - 2D Canvas Phone Chat Engine
// Renders a dark WhatsApp-style phone chat (1080x1920) where each lyric line
// arrives as a chat bubble: typing dots, char-by-char typing, double-tick
// read receipts, song-time timestamps, and one voice-note bubble for the
// hook line. Pure 2D canvas, no WebGL. Deterministic: renderAtTime(t) is a
// pure function of t (seekable frame-by-frame at 120fps).
//
// API (mirrors vscode_lyric_studio):
//   const engine = await createChatEngine(canvas);
//   engine.meta        { title, author, duration, fps, width, height, totalFrames }
//   engine.renderAtTime(t) -> { finite: true, t }
//   engine.resetState()
// ============================================================================

import * as CHOREO from './choreography.js';

const { META, MESSAGES = [], CAMERA_SHOTS = [], IMPACT_TIMES = [], VOICE_NOTE = null } = CHOREO;

const W = 1080;
const H = 1920;
const FPS = META.fps || 120;
const DURATION = META.duration || 31.5;

// ── Phone geometry (canvas px) ──────────────────────────────────────────────
const PHONE = { x: 40, y: 20, w: 1000, h: 1880, r: 64 };
const STATUS_H = 76;                    // status bar height inside phone
const HEADER_Y = PHONE.y + STATUS_H;    // 96
const HEADER_H = 110;
const CHAT_TOP = HEADER_Y + HEADER_H;   // 206
const INPUT_Y = 1720;
const INPUT_H = 108;
const CHAT_BOTTOM = INPUT_Y;            // chat scroll window ends here
const CHAT_H = CHAT_BOTTOM - CHAT_TOP;  // 1514

// ── Chat palette (WhatsApp dark) ────────────────────────────────────────────
const C = {
  void: '#000000',
  chatBg: '#0b141a',
  headerBg: '#1f2c34',
  bubbleIn: '#202c33',
  inputBg: '#202c33',
  text: '#e9edef',
  secondary: '#8696a0',
  teal: '#00a884',
  avatarTeal: '#008069',
  tickBlue: '#53bdeb',
  heroGold: '#ffd166',
  dateChipBg: '#182229',
  quoteBar: '#00a884',
  quoteName: '#53bdeb',
  voicePlayed: '#00a884',
  voiceRest: '#8696a0',
  frameStroke: '#2a2f3a',
  homeIndicator: '#3a3f47',
  island: '#000000',
  islandStroke: '#1a1d24',
};

const FONT = 'ChatSans';
const FONT_BOLD = 'ChatSans';
const BUBBLE_FONT = `400 40px "${FONT}"`;
const BUBBLE_FONT_BOLD = `700 40px "${FONT}"`;
const SMALL_FONT = `400 24px "${FONT}"`;
const NAME_FONT = `700 38px "${FONT}"`;
const SUB_FONT = `400 26px "${FONT}"`;
const CHIP_FONT = `400 26px "${FONT}"`;
const INPUT_FONT = `400 34px "${FONT}"`;
const STATUS_FONT = `700 34px "${FONT}"`;
const QUOTE_FONT = `400 28px "${FONT}"`;
const QUOTE_NAME_FONT = `700 28px "${FONT}"`;
const VOICE_FONT = `400 36px "${FONT}"`;
const VOICE_DUR_FONT = `400 26px "${FONT}"`;

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (a, b, x) => {
  const u = clamp((x - a) / (b - a), 0, 1);
  return u * u * (3 - 2 * u);
};
const easeInOutCubic = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const easeOutQuint = (u) => 1 - Math.pow(1 - u, 5);
const easeOutExpo = (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * u));

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fmtSongTime(t) {
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function fmtClockTime(t) {
  return '21:47';
}

function roundRect(c, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + rr, y);
  c.arcTo(x + w, y, x + w, y + h, rr);
  c.arcTo(x + w, y + h, x, y + h, rr);
  c.arcTo(x, y + h, x, y, rr);
  c.arcTo(x, y, x + w, y, rr);
  c.closePath();
}

// ── Text wrapping (deterministic, uses live canvas metrics) ─────────────────
function wrapLines(c, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (c.measureText(test).width <= maxWidth || !cur) {
      cur = test;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

// Word list with per-word timings, derived from the message's words array.
// Each word: { w, t0, t1, hero? }. The visible text at time t is the chars
// whose interpolated char-time <= t.
function visibleTextAt(msg, t) {
  if (!msg.words || msg.words.length === 0) return { text: msg.text || '', done: t >= msg.tEnd, caret: false };
  let out = '';
  let done = true;
  let anyTyped = false;
  for (const word of msg.words) {
    if (t < word.t0) { done = false; continue; }
    const n = word.w.length;
    const frac = clamp((t - word.t0) / Math.max(0.001, word.t1 - word.t0), 0, 1);
    const chars = Math.floor(frac * n + 1e-6);
    if (chars < n) done = false;
    if (chars > 0) anyTyped = true;
    out += word.w.slice(0, chars);
    if (chars >= n) out += ' ';
    else break;
  }
  return { text: out.replace(/ +$/, ''), done: done && t >= msg.tEnd, caret: anyTyped && !done };
}

// Hero word active window: gold while the word is being typed + 0.8s after.
function heroActiveAt(word, t) {
  return t >= word.t0 && t <= word.t1 + 0.8;
}

export async function createChatEngine(canvas) {
  const ctx = canvas.getContext('2d');

  // Load bundled fonts (same FontFace pattern as vscode_lyric_studio).
  const regular = new FontFace(FONT, 'url(./assets/NotoSans-Regular.ttf)', { weight: '400' });
  const bold = new FontFace(FONT, 'url(./assets/NotoSans-Bold.ttf)', { weight: '700' });
  document.fonts.add(regular);
  document.fonts.add(bold);
  try {
    await Promise.all([regular.load(), bold.load()]);
  } catch (e) {
    console.warn('Font load failed, falling back to system sans:', e.message);
  }

  const meta = {
    title: META.title || 'song',
    author: META.author || 'SONG TITLE',
    duration: DURATION,
    fps: FPS,
    width: W,
    height: H,
    totalFrames: Math.round(DURATION * FPS),
  };

  // ── Layout: measure every bubble once (fonts are loaded by now) ──────────
  const BUBBLE_MAX_W = 760;              // outer bubble width cap
  const BUBBLE_PAD_X = 28;
  const BUBBLE_PAD_Y = 18;
  const LINE_H = 56;
  const TS_ROW_H = 30;                   // timestamp + ticks row
  const MSG_GAP = 22;
  const BUBBLE_X = PHONE.x + 24;         // incoming bubbles hug the left edge

  function bubbleTextLines(msg) {
    ctx.font = BUBBLE_FONT;
    return wrapLines(ctx, msg.text, BUBBLE_MAX_W - BUBBLE_PAD_X * 2);
  }

  function voiceTextLines(msg) {
    ctx.font = VOICE_FONT;
    return wrapLines(ctx, msg.text, 720 - 28 * 2);
  }

  // Precompute bubble heights and vertical positions (content coordinates,
  // y measured from the top of the chat scroll area, before scrolling).
  const layout = [];
  let contentY = 0;
  const DATE_CHIP_H = 46;
  contentY += DATE_CHIP_H + MSG_GAP; // date chip "HARI INI" + gap
  for (const msg of MESSAGES) {
    const isVoice = VOICE_NOTE && VOICE_NOTE.messageNum === msg.num;
    let h;
    if (isVoice) {
      const lines = voiceTextLines(msg);
      h = 96 + 18 + lines.length * 48 + BUBBLE_PAD_Y * 2; // waveform row + lyric text
    } else {
      const lines = bubbleTextLines(msg);
      h = lines.length * LINE_H + BUBBLE_PAD_Y * 2 + TS_ROW_H;
      if (msg.replyTo) h += 64 + 10; // quote block on top
    }
    layout.push({ msg, top: contentY, height: h, isVoice });
    contentY += h + MSG_GAP;
  }
  const contentHeight = contentY;

  // Scroll anchors: after each message completes, scroll so its bottom sits
  // 48px above the chat window bottom. Anchors fire ONLY at delivery (tEnd):
  // the camera focus already keeps the active bubble visible while typing.
  const scrollAnchors = [];
  for (const item of layout) {
    const bottom = item.top + item.height;
    const target = Math.max(0, bottom - (CHAT_H - 48));
    scrollAnchors.push({ t: item.msg.tEnd, offset: target });
  }
  scrollAnchors.sort((a, b) => a.t - b.t);

  function scrollOffsetAt(t) {
    if (contentHeight <= CHAT_H) return 0;
    let prev = { t: -1, offset: 0 };
    let cur = null;
    for (const a of scrollAnchors) {
      if (a.t <= t) { prev = cur || prev; cur = a; }
      else break;
    }
    if (!cur) return 0;
    const u = smoothstep(cur.t, cur.t + 0.6, t);
    return lerp(prev.offset, cur.offset, u);
  }

  // ── Camera: 2D focus shots (scale + focus point), interpolated ────────────
  function focusPointFor(shot, t) {
    if (!shot || shot.focus === 'wide') return { x: W / 2, y: H / 2 };
    if (shot.focus === 'input') return { x: W / 2, y: INPUT_Y + INPUT_H / 2 };
    if (shot.focus === 'voice' && VOICE_NOTE) {
      const item = layout.find((l) => l.msg.num === VOICE_NOTE.messageNum);
      if (item) return { x: W / 2, y: CHAT_TOP + item.top + item.height / 2 - scrollOffsetAt(t) };
    }
    const m = /^msg(\d+)$/.exec(shot.focus || '');
    if (m) {
      const item = layout[Number(m[1]) - 1];
      if (item) return { x: W / 2, y: CHAT_TOP + item.top + item.height / 2 - scrollOffsetAt(t) };
    }
    return { x: W / 2, y: H / 2 };
  }

  function cameraAt(t) {
    const shots = CAMERA_SHOTS.length ? CAMERA_SHOTS : [{ t: 0, focus: 'wide', scale: 1.0, curve: 'float' }];
    let i = 0;
    while (i < shots.length - 1 && shots[i + 1].t <= t) i++;
    const s0 = shots[i];
    const s1 = shots[Math.min(i + 1, shots.length - 1)];
    let u = 0;
    if (s1.t > s0.t) u = clamp((t - s0.t) / (s1.t - s0.t), 0, 1);
    const curve = s1.curve || 'float';
    const eased = curve === 'snapOut' ? easeOutQuint(u) : curve === 'whip' ? easeOutExpo(u) : easeInOutCubic(u);
    const scale = lerp(s0.scale ?? 1.0, s1.scale ?? 1.0, eased);
    const f0 = focusPointFor(s0, t);
    const f1 = focusPointFor(s1, t);
    const fx = lerp(f0.x, f1.x, eased);
    const fy = lerp(f0.y, f1.y, eased);
    // Impact punch: brief scale bump decaying after each IMPACT_TIMES hit.
    let punch = 0;
    for (const imp of IMPACT_TIMES) {
      const dt = t - imp.t;
      if (dt >= 0 && dt < 0.8) punch += (imp.s - 1) * Math.exp(-dt * 5);
    }
    return { scale: scale * (1 + punch), fx, fy };
  }

  // ── Drawing helpers ───────────────────────────────────────────────────────
  function drawDotPattern(c) {
    c.fillStyle = C.chatBg;
    c.fillRect(PHONE.x, CHAT_TOP, PHONE.w, CHAT_BOTTOM - CHAT_TOP);
    c.fillStyle = 'rgba(255,255,255,0.045)';
    for (let y = CHAT_TOP + 24; y < CHAT_BOTTOM; y += 46) {
      for (let x = PHONE.x + 24; x < PHONE.x + PHONE.w - 20; x += 46) {
        c.beginPath();
        c.arc(x, y, 2, 0, Math.PI * 2);
        c.fill();
      }
    }
  }

  function drawTicks(c, x, y, read) {
    c.strokeStyle = read ? C.tickBlue : C.secondary;
    c.lineWidth = 3;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    const tick = (ox) => {
      c.beginPath();
      c.moveTo(ox, y + 2);
      c.lineTo(ox + 6, y + 9);
      c.lineTo(ox + 16, y - 6);
      c.stroke();
    };
    tick(x);
    tick(x + 12);
  }

  function drawTypingDots(c, cx, cy, t) {
    for (let i = 0; i < 3; i++) {
      const phase = (t * 2.2 + i * 0.33) % 1;
      const bounce = -7 * Math.max(0, Math.sin(phase * Math.PI));
      c.fillStyle = '#8696a0';
      c.beginPath();
      c.arc(cx + (i - 1) * 26, cy + bounce, 7, 0, Math.PI * 2);
      c.fill();
    }
  }

  function drawBubble(c, x, y, w, h, tail) {
    roundRect(c, x, y, w, h, 20);
    c.fillStyle = C.bubbleIn;
    c.fill();
    if (tail) {
      // WhatsApp incoming tail, top-left.
      c.beginPath();
      c.moveTo(x + 2, y + 8);
      c.lineTo(x - 12, y + 2);
      c.lineTo(x + 2, y + 26);
      c.closePath();
      c.fill();
    }
  }

  // Draw bubble text word-by-word with hero coloring and a caret while typing.
  function drawBubbleText(c, msg, lines, x, y, t, font, lineH) {
    c.font = font;
    c.textBaseline = 'alphabetic';
    const { text: visible } = visibleTextAt(msg, t);
    // Rebuild per-word visibility for hero coloring.
    const words = msg.words || [];
    let charIdx = 0;
    let lineIdx = 0;
    let lineX = x;
    const maxW = (msg.isVoiceNote ? 720 : BUBBLE_MAX_W) - BUBBLE_PAD_X * 2;
    // Walk the wrapped lines and fill them from the visible word stream.
    const visibleWords = [];
    for (const word of words) {
      if (t < word.t0) break;
      const n = word.w.length;
      const frac = clamp((t - word.t0) / Math.max(0.001, word.t1 - word.t0), 0, 1);
      const chars = Math.floor(frac * n + 1e-6);
      if (chars > 0) visibleWords.push({ w: word.w.slice(0, chars), hero: word.hero, active: heroActiveAt(word, t), full: chars >= n });
      if (chars < n) break;
    }
    // Render the visible text through the same wrap (approx by re-wrapping visible text).
    const visText = visibleWords.map((v) => v.w).join(' ');
    const visLines = wrapLines(c, visText, maxW);
    // Hero word lookup by word text (a word entry may contain a space, e.g.
    // "ora toto", so match on its individual parts too).
    const heroParts = visibleWords.filter((v) => v.hero).flatMap((v) => v.w.split(' '));
    for (let li = 0; li < visLines.length; li++) {
      const line = visLines[li];
      const lineY = y + li * lineH;
      const parts = line.split(' ');
      let px = x;
      for (let pi = 0; pi < parts.length; pi++) {
        const part = parts[pi];
        const isHero = heroParts.includes(part);
        const active = isHero && visibleWords.some((v) => v.hero && v.w.split(' ').includes(part) && v.active);
        c.fillStyle = active ? C.heroGold : C.text;
        c.fillText(part, px, lineY);
        px += c.measureText(part).width;
        if (pi < parts.length - 1) px += c.measureText(' ').width;
      }
      lineIdx = li;
      lineX = px;
    }
    void charIdx; void lineIdx; void lineX;
    // Caret while still typing.
    const typing = t < msg.tEnd && visible.length > 0;
    if (typing && Math.floor(t / 0.55) % 2 === 0) {
      const lastLine = visLines.length ? visLines[visLines.length - 1] : '';
      const caretX = x + c.measureText(lastLine).width + 4;
      const caretY = y + (visLines.length - 1) * lineH;
      c.fillStyle = C.teal;
      c.fillRect(caretX, caretY - 40, 4, 44);
    }
  }

  function drawMessage(c, item, t) {
    const msg = item.msg;
    const scroll = scrollOffsetAt(t);
    const bx = BUBBLE_X;
    const by = CHAT_TOP + item.top - scroll;
    const isVoice = item.isVoice;
    if (by + item.height < CHAT_TOP - 40 || by > CHAT_BOTTOM + 40) return; // off-screen
    // Before the first character is typed, the typing indicator covers this
    // slot; do not draw an empty bubble.
    const vis0 = visibleTextAt(msg, t);
    if (!vis0.text && t < msg.tEnd) return;

    // Fade bubbles that scrolled near the top under the header.
    const fade = clamp((by - CHAT_TOP + 120) / 120, 0.45, 1);
    c.save();
    c.globalAlpha = fade;

    const bubbleW = isVoice ? 720 : Math.min(BUBBLE_MAX_W, 560 + bubbleTextLines(msg).reduce((m, l) => Math.max(m, c.measureText(l).width), 0));
    const w = isVoice ? 720 : Math.max(220, Math.min(BUBBLE_MAX_W, bubbleTextLines(msg).reduce((m, l) => Math.max(m, c.measureText(l).width), 0) + BUBBLE_PAD_X * 2 + 90));

    drawBubble(c, bx, by, w, item.height, true);

    let textY = by + BUBBLE_PAD_Y + 40;
    if (msg.replyTo) {
      // Quote block: colored bar + quoted contact name + quoted line.
      const qx = bx + BUBBLE_PAD_X;
      const qy = by + BUBBLE_PAD_Y;
      c.fillStyle = C.quoteBar;
      c.fillRect(qx, qy, 6, 56);
      c.fillStyle = C.quoteName;
      c.font = QUOTE_NAME_FONT;
      c.fillText(msg.replyTo.name || META.title, qx + 16, qy + 26);
      c.fillStyle = '#d1d7db';
      c.font = QUOTE_FONT;
      const q = msg.replyTo.text.length > 34 ? msg.replyTo.text.slice(0, 34) + '…' : msg.replyTo.text;
      c.fillText(q, qx + 16, qy + 54);
      textY = qy + 64 + 10 + 40;
    }

    if (isVoice) {
      // Voice note: play button + waveform + duration, lyric text below.
      const vx = bx + BUBBLE_PAD_X;
      const vy = by + BUBBLE_PAD_Y;
      c.fillStyle = C.teal;
      c.beginPath();
      c.arc(vx + 34, vy + 34, 34, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.moveTo(vx + 26, vy + 18);
      c.lineTo(vx + 26, vy + 50);
      c.lineTo(vx + 48, vy + 34);
      c.closePath();
      c.fill();
      // Waveform bars (seeded heights, deterministic).
      const bars = 28;
      const rnd = mulberry32(VOICE_NOTE.seed || 7);
      const heights = Array.from({ length: bars }, () => 10 + rnd() * 44);
      const waveX0 = vx + 84;
      const waveW = 720 - BUBBLE_PAD_X * 2 - 84 - 70;
      const progress = clamp((t - msg.tStart) / Math.max(0.001, msg.tEnd - msg.tStart), 0, 1);
      for (let i = 0; i < bars; i++) {
        const bx0 = waveX0 + (i * waveW) / bars;
        const bh = heights[i];
        const played = (i + 0.5) / bars <= progress;
        c.fillStyle = played ? C.voicePlayed : C.voiceRest;
        roundRect(c, bx0, vy + 34 - bh / 2, 8, bh, 4);
        c.fill();
      }
      c.fillStyle = C.secondary;
      c.font = VOICE_DUR_FONT;
      c.fillText(VOICE_NOTE.durationLabel || '0:02', bx + 720 - BUBBLE_PAD_X - 52, vy + 42);
      // Lyric text under the waveform, typed word by word.
      const voiceLines = voiceTextLines(msg);
      drawBubbleText(c, { ...msg, isVoiceNote: true }, voiceLines, bx + BUBBLE_PAD_X, vy + 96 + 36, t, VOICE_FONT, 48);
    } else {
      const lines = bubbleTextLines(msg);
      drawBubbleText(c, msg, lines, bx + BUBBLE_PAD_X, textY, t, BUBBLE_FONT, LINE_H);
    }

    // Timestamp + ticks (only once the message is delivered).
    if (t >= msg.tEnd) {
      const tsY = by + item.height - 16;
      const tsText = fmtSongTime(msg.tEnd);
      c.font = SMALL_FONT;
      const tsW = c.measureText(tsText).width;
      const ticksX = bx + w - BUBBLE_PAD_X - 30;
      const tsX = ticksX - 8 - tsW;
      c.fillStyle = C.secondary;
      c.fillText(tsText, tsX, tsY);
      const read = t >= (msg.readAt ?? msg.tEnd + 0.4);
      drawTicks(c, ticksX, tsY - 10, read);
    }

    c.restore();
  }

  function drawTypingIndicator(c, t) {
    // Find the message currently in its typing window. The dots show:
    // (a) in [max(tStart - 0.7, prev message tEnd), first word t0) - never
    //     before the previous bubble is delivered (one sender, one thread);
    // (b) inside a long intra-message gap (> 0.6s) between words.
    for (let mi = 0; mi < MESSAGES.length; mi++) {
      const m = MESSAGES[mi];
      const prevEnd = mi > 0 ? MESSAGES[mi - 1].tEnd : 0;
      const words = m.words || [];
      if (!words.length) continue;
      let show = false;
      const winStart = Math.max(m.tStart - 0.7, prevEnd);
      if (t >= winStart && t < words[0].t0) show = true;
      for (let i = 1; i < words.length; i++) {
        if (words[i].t0 - words[i - 1].t1 > 0.6 && t >= words[i - 1].t1 && t < words[i].t0) show = true;
      }
      if (!show) continue;
      const item = layout[mi];
      const scroll = scrollOffsetAt(t);
      const by = CHAT_TOP + item.top - scroll;
      const bx = BUBBLE_X;
      drawBubble(c, bx, by, 150, 64, true);
      drawTypingDots(c, bx + 75, by + 34, t);
      return;
    }
  }

  function drawStatusBar(c) {
    c.fillStyle = C.chatBg;
    c.fillRect(PHONE.x, PHONE.y, PHONE.w, STATUS_H);
    c.fillStyle = C.text;
    c.font = STATUS_FONT;
    c.textBaseline = 'alphabetic';
    c.fillText(fmtClockTime(0), PHONE.x + 48, PHONE.y + 52);
    // Signal bars.
    const sx = PHONE.x + PHONE.w - 210;
    c.fillStyle = C.text;
    for (let i = 0; i < 4; i++) {
      const bh = 10 + i * 6;
      c.fillRect(sx + i * 12, PHONE.y + 56 - bh, 7, bh);
    }
    // WiFi arcs.
    const wx = sx + 62;
    const wy = PHONE.y + 46;
    c.strokeStyle = C.text;
    c.lineWidth = 4;
    c.lineCap = 'round';
    for (let r = 8; r <= 20; r += 6) {
      c.beginPath();
      c.arc(wx, wy, r, -Math.PI * 0.78, -Math.PI * 0.22);
      c.stroke();
    }
    c.beginPath();
    c.arc(wx, wy, 3, 0, Math.PI * 2);
    c.fill();
    // Battery.
    const batX = sx + 108;
    const batY = PHONE.y + 32;
    c.strokeStyle = C.text;
    c.lineWidth = 2;
    roundRect(c, batX, batY, 52, 26, 6);
    c.stroke();
    c.fillStyle = C.text;
    c.fillRect(batX + 3, batY + 3, 40, 20);
    c.fillRect(batX + 55, batY + 9, 5, 12);
  }

  function drawHeader(c, t) {
    c.fillStyle = C.headerBg;
    c.fillRect(PHONE.x, HEADER_Y, PHONE.w, HEADER_H);
    // Avatar: teal circle with artist initial.
    const ax = PHONE.x + 56;
    const ay = HEADER_Y + HEADER_H / 2;
    c.fillStyle = C.avatarTeal;
    c.beginPath();
    c.arc(ax, ay, 42, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#ffffff';
    c.font = `700 44px "${FONT}"`;
    c.textAlign = 'center';
    c.fillText((META.artist || 'T')[0].toUpperCase(), ax, ay + 16);
    c.textAlign = 'left';
    // Name = song title (the contact), subtitle = artist + online.
    c.fillStyle = C.text;
    c.font = NAME_FONT;
    c.fillText(META.title || META.author || 'Song', PHONE.x + 118, HEADER_Y + 48);
    const inVoice = VOICE_NOTE && t >= VOICE_NOTE.t0 && t <= VOICE_NOTE.t1;
    c.fillStyle = inVoice ? C.teal : C.secondary;
    c.font = SUB_FONT;
    c.fillText(inVoice ? 'recording voice note...' : `${META.artist || ''} · online`, PHONE.x + 118, HEADER_Y + 86);
    // Video + call icons (right side, line-drawn).
    const ix = PHONE.x + PHONE.w - 190;
    const iy = HEADER_Y + HEADER_H / 2;
    c.strokeStyle = C.text;
    c.lineWidth = 4;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    roundRect(c, ix, iy - 18, 44, 30, 8);
    c.stroke();
    c.beginPath();
    c.moveTo(ix + 46, iy - 8);
    c.lineTo(ix + 64, iy - 16);
    c.lineTo(ix + 64, iy + 16);
    c.lineTo(ix + 46, iy + 8);
    c.closePath();
    c.stroke();
    // Phone call icon (classic handset: thick arc + ear/mouth dots).
    const px = ix + 96;
    c.save();
    c.translate(px, iy + 6);
    c.rotate(-Math.PI / 4);
    c.lineWidth = 6;
    c.beginPath();
    c.arc(0, 0, 13, -Math.PI * 0.35, Math.PI * 0.35, false);
    c.stroke();
    c.fillStyle = C.text;
    c.beginPath(); c.arc(13 * Math.cos(-Math.PI * 0.35), 13 * Math.sin(-Math.PI * 0.35), 5, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(13 * Math.cos(Math.PI * 0.35), 13 * Math.sin(Math.PI * 0.35), 5, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  function drawInputBar(c, t) {
    const ix = PHONE.x + 24;
    const iy = INPUT_Y;
    const iw = PHONE.w - 48 - 108;
    roundRect(c, ix, iy, iw, INPUT_H, 44);
    c.fillStyle = C.inputBg;
    c.fill();
    const outro = META.outro || null;
    c.font = INPUT_FONT;
    c.textAlign = 'left';
    if (outro && t >= outro.t0) {
      // Outro: the user types the song title into the input bar.
      const total = outro.text.length;
      const frac = clamp((t - outro.t0) / Math.max(0.001, outro.t1 - outro.t0), 0, 1);
      const chars = Math.floor(frac * total);
      c.fillStyle = C.text;
      c.fillText(outro.text.slice(0, chars), ix + 32, iy + 68);
      if (chars > 0 && chars < total && Math.floor(t / 0.55) % 2 === 0) {
        const cw = c.measureText(outro.text.slice(0, chars)).width;
        c.fillStyle = C.teal;
        c.fillRect(ix + 36 + cw, iy + 34, 4, 40);
      }
    } else {
      c.fillStyle = C.secondary;
      c.fillText('Pesan', ix + 32, iy + 68);
    }
    // Mic button (or send button once the outro text is complete).
    const sendReady = outro && t >= outro.t1;
    const mx = PHONE.x + PHONE.w - 24 - 54;
    const my = iy + INPUT_H / 2;
    c.fillStyle = sendReady ? C.teal : C.teal;
    c.beginPath();
    c.arc(mx, my, 54, 0, Math.PI * 2);
    c.fill();
    if (sendReady) {
      // Send arrow.
      c.strokeStyle = '#ffffff';
      c.lineWidth = 6;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(mx - 14, my);
      c.lineTo(mx + 12, my - 14);
      c.lineTo(mx + 12, my + 14);
      c.moveTo(mx - 2, my - 2);
      c.lineTo(mx + 16, my - 2);
      c.stroke();
    } else {
      // Mic glyph.
      c.fillStyle = '#ffffff';
      roundRect(c, mx - 10, my - 22, 20, 30, 10);
      c.fill();
      c.strokeStyle = '#ffffff';
      c.lineWidth = 5;
      c.beginPath();
      c.arc(mx, my + 4, 16, 0.15 * Math.PI, 0.85 * Math.PI);
      c.stroke();
      c.beginPath();
      c.moveTo(mx, my + 20);
      c.lineTo(mx, my + 30);
      c.stroke();
    }
    // Home indicator.
    c.fillStyle = C.homeIndicator;
    roundRect(c, W / 2 - 150, PHONE.y + PHONE.h - 24, 300, 8, 4);
    c.fill();
  }

  function renderAtTime(rawT) {
    const t = clamp(Number(rawT) || 0, 0, DURATION);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = C.void;
    ctx.fillRect(0, 0, W, H);

    const cam = cameraAt(t);
    ctx.save();
    // Camera transform around the focus point (subtle 2D zoom toward the active bubble).
    ctx.translate(W / 2, H / 2);
    ctx.scale(cam.scale, cam.scale);
    ctx.translate(-cam.fx, -cam.fy);

    // Phone frame clip.
    ctx.save();
    roundRect(ctx, PHONE.x, PHONE.y, PHONE.w, PHONE.h, PHONE.r);
    ctx.clip();

    // Chat background + dot pattern.
    ctx.fillStyle = C.chatBg;
    ctx.fillRect(PHONE.x, PHONE.y, PHONE.w, PHONE.h);
    drawDotPattern(ctx);

    // Scrolled content: date chip + messages + typing indicator.
    ctx.save();
    ctx.beginPath();
    ctx.rect(PHONE.x, CHAT_TOP, PHONE.w, CHAT_BOTTOM - CHAT_TOP);
    ctx.clip();
    const scroll = scrollOffsetAt(t);
    // Date chip.
    const chipY = CHAT_TOP + 0 - scroll;
    if (chipY + DATE_CHIP_H > CHAT_TOP - 20 && chipY < CHAT_BOTTOM + 20) {
      ctx.font = CHIP_FONT;
      const chipText = 'HARI INI';
      const tw = ctx.measureText(chipText).width;
      const cw = tw + 36;
      roundRect(ctx, W / 2 - cw / 2, chipY, cw, DATE_CHIP_H, 23);
      ctx.fillStyle = C.dateChipBg;
      ctx.fill();
      ctx.fillStyle = C.secondary;
      ctx.textAlign = 'center';
      ctx.fillText(chipText, W / 2, chipY + 32);
      ctx.textAlign = 'left';
    }
    for (const item of layout) {
      if (t >= item.msg.tStart - 0.7) drawMessage(ctx, item, t);
    }
    drawTypingIndicator(ctx, t);
    ctx.restore(); // chat clip

    // Header + status bar sit above the scrolled content.
    drawHeader(ctx, t);
    drawStatusBar(ctx);
    // Dynamic island.
    ctx.fillStyle = C.island;
    roundRect(ctx, W / 2 - 140, PHONE.y + 22, 280, 54, 27);
    ctx.fill();
    ctx.strokeStyle = C.islandStroke;
    ctx.lineWidth = 2;
    ctx.stroke();
    // Input bar + home indicator.
    drawInputBar(ctx, t);

    ctx.restore(); // phone clip

    // Phone frame stroke.
    roundRect(ctx, PHONE.x, PHONE.y, PHONE.w, PHONE.h, PHONE.r);
    ctx.strokeStyle = C.frameStroke;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.restore(); // camera
    return { finite: Number.isFinite(t), t };
  }

  function resetState() {
    // Stateless engine: nothing to reset.
  }

  return { meta, renderAtTime, resetState };
}
