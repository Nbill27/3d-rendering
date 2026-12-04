#!/usr/bin/env node
// Deterministic Choreography Quality Gate Linter v1.0 for Chat Phone Lyric Studio
// Blocks timing bugs, desynced lyrics, clipped bubbles, missing voice-note /
// reply-quote craft, flat/robotic cameras, and invented words.
// Usage:
//   node scripts/lint_choreography.mjs <path/to/choreography.js> [--lyrics <official_lyrics.txt>]
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const args = process.argv.slice(2);
const arg = args.find((a) => !a.startsWith('--'));
const lyricsFlagIdx = args.indexOf('--lyrics');
const lyricsPath = lyricsFlagIdx >= 0 ? args[lyricsFlagIdx + 1] : null;

if (!arg) {
  console.error('Usage: node scripts/lint_choreography.mjs <path/to/choreography.js> [--lyrics <official_lyrics.txt>]');
  process.exit(2);
}

const fullPath = path.resolve(arg);
const rawSource = fs.readFileSync(fullPath, 'utf8');
const mod = await import(pathToFileURL(fullPath).href);
const { META, MESSAGES = [], CAMERA_SHOTS = [], IMPACT_TIMES = [], VOICE_NOTE = null } = mod;

const errors = [];
const warnings = [];

// 0. No em dash anywhere (user rule: never use it, including on-screen text).
if (/\u2014/.test(rawSource)) {
  errors.push('EM DASH FOUND in choreography.js (U+2014). Never use the em dash character in any output, including on-screen text.');
}

// 1. Duration & basic META checks
if (!META) errors.push('Missing META export.');
const dur = Number(META?.duration || 0);
if (dur > 45) warnings.push(`Duration is ${dur}s (> 45s). Default TikTok sweet spot is 28-40s.`);
if (Number(META?.fps || 0) !== 120) errors.push(`META.fps is ${META?.fps} (must be 120).`);
if (Number(META?.totalFrames || 0) !== Math.round(dur * 120)) {
  errors.push(`META.totalFrames is ${META?.totalFrames} but duration ${dur}s @120fps needs ${Math.round(dur * 120)}.`);
}
if (!META?.title) errors.push('META.title missing (contact name = song title).');
if (!META?.author) errors.push('META.author missing (song title in CAPS).');
if (!META?.artist) errors.push('META.artist missing.');
if (META?.author && META?.title && META.author !== META.title.toUpperCase()) {
  warnings.push(`META.author "${META.author}" is not META.title in CAPS ("${META.title.toUpperCase()}").`);
}
if (!META?.outro || !META.outro.text) {
  errors.push('MISSING OUTRO: META.outro { t0, t1, text } required (song title typed into the input bar + send button).');
} else {
  const o = META.outro;
  if (o.t1 <= o.t0 || o.t1 - o.t0 < 1.5) errors.push(`WEAK OUTRO: outro runs ${o.t0}s-${o.t1}s (< 1.5s). Give the title time to type.`);
  if (o.t1 > dur) errors.push(`OUTRO OVERFLOW: outro.t1=${o.t1}s exceeds duration ${dur}s.`);
  if (META.title && !o.text.toLowerCase().includes(META.title.toLowerCase())) {
    errors.push(`OUTRO TEXT does not contain the song title "${META.title}". The outro types the song title so viewers can find it.`);
  }
}

// 2. Message timing, word granularity, ticks, hero words
let heroCount = 0;
let prevMsg = null;
const msgStartTimes = [];
const heroTimes = [];

for (let i = 0; i < MESSAGES.length; i++) {
  const m = MESSAGES[i];
  const tag = `Message ${m.num || i + 1}`;
  if (m.side !== 'in') {
    errors.push(`${tag}: side="${m.side}" (lyrics ALWAYS arrive as incoming bubbles from the song contact; the listener never sings an outgoing bubble).`);
  }
  if (!(m.tEnd > m.tStart)) errors.push(`${tag}: tEnd (${m.tEnd}) must be after tStart (${m.tStart}).`);
  if (prevMsg && m.tStart < prevMsg.tEnd - 0.001) {
    errors.push(`OVERLAP: ${tag} starts at ${m.tStart}s before previous message ends at ${prevMsg.tEnd}s. One sender, one thread: a new bubble cannot start typing before the previous one is delivered.`);
  }
  if (!m.text || !m.text.trim()) errors.push(`${tag}: empty text.`);
  if (!Array.isArray(m.words) || m.words.length === 0) {
    errors.push(`${tag}: no words array (each sung word needs its own { w, t0, t1 } synced to the audio).`);
  } else {
    let prevW = null;
    for (const w of m.words) {
      if (!w.w || !w.w.trim()) errors.push(`${tag}: empty word entry.`);
      if (!(w.t1 > w.t0)) errors.push(`${tag}: word "${w.w}" has t1 (${w.t1}) <= t0 (${w.t0}).`);
      if (w.t0 < m.tStart - 0.05 || w.t1 > m.tEnd + 0.05) {
        errors.push(`${tag}: word "${w.w}" [${w.t0}, ${w.t1}] falls outside the message window [${m.tStart}, ${m.tEnd}].`);
      }
      const wd = w.t1 - w.t0;
      if (wd > 1.2) errors.push(`${tag}: word "${w.w}" stretches ${wd.toFixed(2)}s (> 1.2s). Map each sung word to its own tight window.`);
      if (wd < 0.05) errors.push(`${tag}: word "${w.w}" is only ${wd.toFixed(2)}s (< 0.05s). Too fast to read.`);
      if (prevW) {
        const gap = w.t0 - prevW.t1;
        if (gap < -0.05) errors.push(`${tag}: word "${w.w}" starts before "${prevW.w}" ends (words must be monotonic).`);
        if (gap > 2.5) errors.push(`DEAD GAP on ${tag}: ${gap.toFixed(2)}s silence between "${prevW.w}" and "${w.w}". Split the line or tighten timing.`);
      }
      if (w.hero) { heroCount++; heroTimes.push(w.t0); }
      prevW = w;
    }
    const firstW = m.words[0];
    if (firstW && firstW.t0 < m.tStart - 0.05) errors.push(`${tag}: first word starts ${firstW.t0}s, before tStart ${m.tStart}s.`);
  }
  // Ticks: delivered at tEnd, read shortly after.
  if (m.readAt == null) {
    errors.push(`${tag}: missing readAt (double tick must turn blue after delivery).`);
  } else if (m.readAt < m.tEnd + 0.2 || m.readAt > m.tEnd + 1.0) {
    errors.push(`${tag}: readAt=${m.readAt}s must be tEnd + 0.2..1.0s (tEnd=${m.tEnd}s).`);
  }
  msgStartTimes.push(m.tStart);
  prevMsg = m;
}

if (MESSAGES.length < 4) errors.push(`Only ${MESSAGES.length} messages (need >= 4 lyric lines for a real song clip).`);

// 3. Typing indicator visibility (same windows the engine draws):
// [max(tStart - 0.7, prev tEnd), first word t0) + intra-message gaps > 0.6s.
let typingWindows = 0;
for (let i = 0; i < MESSAGES.length; i++) {
  const m = MESSAGES[i];
  const prevEnd = i > 0 ? MESSAGES[i - 1].tEnd : 0;
  const words = m.words || [];
  if (!words.length) continue;
  const winStart = Math.max(m.tStart - 0.7, prevEnd);
  if (words[0].t0 - winStart >= 0.25) typingWindows++;
  for (let j = 1; j < words.length; j++) {
    if (words[j].t0 - words[j - 1].t1 >= 0.6) typingWindows++;
  }
}
if (typingWindows < 2) {
  errors.push(`TYPING INDICATOR RARE: Only ${typingWindows} visible typing window(s) >= 0.25s (need >= 2). The three-dot "typing..." is the signature chat moment; leave a beat before a first word or inside a long word gap.`);
}

// 4. Bubble geometry estimator (40px Noto Sans, bubble max width 704px text).
const charW = (ch) => {
  if ('iljtf.,;:!|\'"'.includes(ch)) return 0.30;
  if ('mwMW%@#'.includes(ch)) return 0.85;
  if (/[A-Z]/.test(ch)) return 0.68;
  if (/[0-9]/.test(ch)) return 0.56;
  if (ch === ' ') return 0.30;
  return 0.52;
};
const estWidth = (text, px) => [...text].reduce((s, ch) => s + charW(ch) * px, 0);
function estLines(text, px, maxW) {
  const words = text.split(' ');
  let lines = 1;
  let cur = 0;
  for (const w of words) {
    const ww = estWidth(w, px);
    if (cur > 0 && cur + estWidth(' ', px) + ww > maxW) { lines++; cur = ww; }
    else cur += (cur > 0 ? estWidth(' ', px) : 0) + ww;
  }
  return lines;
}
for (const m of MESSAGES) {
  const tag = `Message ${m.num}`;
  const isVoice = VOICE_NOTE && VOICE_NOTE.messageNum === m.num;
  if (isVoice) {
    const lines = estLines(m.text, 36, 664);
    if (lines > 2) errors.push(`VOICE NOTE TEXT TOO LONG on ${tag}: "${m.text}" wraps to ${lines} lines at 36px (max 2 under the waveform). Shorten the lyric shown or split the line.`);
    continue;
  }
  const lines = estLines(m.text, 40, 704);
  if (lines > 3) errors.push(`BUBBLE TOO TALL on ${tag}: "${m.text}" wraps to ${lines} lines (max 3). A 4-line bubble crowds the phone and will clip under the header. Split the lyric line.`);
  const h = lines * 56 + 36 + 30 + (m.replyTo ? 74 : 0);
  if (h > 320) errors.push(`BUBBLE TOO TALL on ${tag}: estimated height ${h}px (> 320px).`);
}

// 5. Hero words quota
if (heroCount < 6) {
  errors.push(`FLAT HERO MOMENTS: Only ${heroCount} hero words (need >= 6 gold-flash climax words across the song).`);
}

// 6. Voice note: exactly one, on the hook line
if (!VOICE_NOTE) {
  errors.push('MISSING VOICE NOTE: exactly ONE VOICE_NOTE is required (the hook line arrives as a voice-note bubble, the signature moment).');
} else {
  const vm = MESSAGES.find((m) => m.num === VOICE_NOTE.messageNum);
  if (!vm) {
    errors.push(`VOICE NOTE points at messageNum "${VOICE_NOTE.messageNum}" which does not exist.`);
  } else {
    if (Math.abs(VOICE_NOTE.t0 - vm.tStart) > 0.05 || Math.abs(VOICE_NOTE.t1 - vm.tEnd) > 0.05) {
      errors.push(`VOICE NOTE window [${VOICE_NOTE.t0}, ${VOICE_NOTE.t1}] does not match message ${vm.num} [${vm.tStart}, ${vm.tEnd}].`);
    }
    const durLabel = VOICE_NOTE.durationLabel || '';
    const expected = `0:${String(Math.round(vm.tEnd - vm.tStart)).padStart(2, '0')}`;
    if (durLabel !== expected) {
      warnings.push(`VOICE NOTE durationLabel is "${durLabel}" but the line lasts ${(vm.tEnd - vm.tStart).toFixed(1)}s (expected "${expected}").`);
    }
    if (!VOICE_NOTE.seed && VOICE_NOTE.seed !== 0) warnings.push('VOICE_NOTE.seed missing (waveform bars will still render, but pin a seed for determinism).');
  }
  const voiceCount = MESSAGES.filter((m) => m.num === VOICE_NOTE.messageNum).length;
  if (voiceCount !== 1) errors.push(`VOICE NOTE must target exactly one message (found ${voiceCount}).`);
}

// 7. Reply quote: >= 1, text must match an earlier message verbatim
let replyCount = 0;
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();
for (let i = 0; i < MESSAGES.length; i++) {
  const m = MESSAGES[i];
  if (!m.replyTo) continue;
  replyCount++;
  const earlier = MESSAGES.slice(0, i).map((x) => norm(x.text));
  if (!earlier.includes(norm(m.replyTo.text))) {
    errors.push(`FAKE REPLY QUOTE on Message ${m.num}: quoted text "${m.replyTo.text}" does not match any earlier message verbatim. A reply quote must quote a real earlier line.`);
  }
  if (!m.replyTo.name) errors.push(`REPLY QUOTE on Message ${m.num} is missing the quoted contact name.`);
}
if (replyCount < 1) {
  errors.push('MISSING REPLY QUOTE: need >= 1 message with replyTo (WhatsApp-style quote of an earlier line - the chat-native craft moment).');
}

// 8. Verbatim lyric fidelity against --lyrics (official lyrics, one line per sung line)
if (lyricsPath && fs.existsSync(lyricsPath)) {
  const rawLyr = fs.readFileSync(lyricsPath, 'utf8');
  const lyrLines = rawLyr.split('\n').map((l) => norm(l)).filter(Boolean);
  const msgLines = MESSAGES.map((m) => norm((m.words || []).map((w) => w.w).join(' ')));
  if (lyrLines.length !== msgLines.length) {
    errors.push(`LYRIC LINE COUNT MISMATCH: official lyrics have ${lyrLines.length} lines but choreography has ${msgLines.length} messages. Every sung line needs exactly one bubble, in order.`);
  } else {
    for (let i = 0; i < lyrLines.length; i++) {
      if (lyrLines[i] !== msgLines[i]) {
        errors.push(`PARAPHRASED / REORDERED LYRIC on Message ${MESSAGES[i].num}:\n  official: "${lyrLines[i]}"\n  choreo:   "${msgLines[i]}"\n  Keep the EXACT sung words, in order, official spelling.`);
      }
    }
  }
} else if (lyricsPath) {
  warnings.push(`--lyrics file not found at ${lyricsPath}; verbatim check skipped.`);
}

// 9. Camera: pacing, ranges, wide intro/outro, anti-robotic, song sync
let hasWideIntro = false;
let hasWideOutro = false;
const focusScales = new Set();
for (let i = 0; i < CAMERA_SHOTS.length; i++) {
  const s = CAMERA_SHOTS[i];
  if (s.scale < 0.8 || s.scale > 1.12) {
    errors.push(`CAMERA OUT OF RANGE at t=${s.t}s: scale=${s.scale} (must be 0.80-1.12; the phone must never leave the frame).`);
  }
  const validFocus = s.focus === 'wide' || s.focus === 'input' || s.focus === 'voice' || /^msg\d+$/.test(s.focus || '');
  if (!validFocus) errors.push(`BAD CAMERA FOCUS at t=${s.t}s: focus="${s.focus}" (use 'wide', 'msgN', 'voice', or 'input').`);
  if (/^msg(\d+)$/.test(s.focus || '')) {
    const n = Number(/^msg(\d+)$/.exec(s.focus)[1]);
    if (n < 1 || n > MESSAGES.length) errors.push(`BAD CAMERA FOCUS at t=${s.t}s: msg${n} does not exist (only ${MESSAGES.length} messages).`);
    focusScales.add(Number(s.scale).toFixed(2));
  }
  if (s.scale <= 0.98 && s.t <= 0.2) hasWideIntro = true;
  if (s.scale <= 0.98 && s.t >= dur - 2.5) hasWideOutro = true;
  if (i > 0) {
    const gap = s.t - CAMERA_SHOTS[i - 1].t;
    if (gap > 2.5 && s.t < dur - 2.0) {
      errors.push(`SLOW CAMERA PACING: ${gap.toFixed(2)}s gap between t=${CAMERA_SHOTS[i - 1].t}s and t=${s.t}s (max ~2.5s).`);
    }
    if (gap < 0.28) {
      errors.push(`JERKY CAMERA: ${gap.toFixed(2)}s gap between t=${CAMERA_SHOTS[i - 1].t}s and t=${s.t}s (min 0.30s).`);
    }
  }
}
if (!hasWideIntro) errors.push('MISSING WIDE INTRO: No camera shot with scale <= 0.98 in the first 0.2s. Open on the whole phone before diving into the chat.');
if (!hasWideOutro) errors.push('MISSING WIDE OUTRO: No camera shot with scale <= 0.98 in the final 2.5s. Pull back to the whole phone for the send-button ending.');
if (focusScales.size < 3 && CAMERA_SHOTS.filter((s) => /^msg\d+$/.test(s.focus || '')).length >= 6) {
  errors.push(`ROBOTIC CAMERA: Only ${focusScales.size} unique focus scales across message shots. Vary scale 1.04-1.10 per phrase instead of repeating one zoom.`);
}
if (MESSAGES.length >= 4 && CAMERA_SHOTS.length >= 6) {
  let synced = 0;
  for (const m of MESSAGES) {
    const hitTimes = [m.tStart, ...(m.words || []).filter((w) => w.hero).map((w) => w.t0)];
    if (CAMERA_SHOTS.some((s) => hitTimes.some((ht) => Math.abs(s.t - ht) <= 0.35))) synced++;
  }
  if (synced / MESSAGES.length < 0.5) {
    errors.push(`UNSYNCED CAMERA_SHOTS (possible copy-paste): Only ${synced}/${MESSAGES.length} messages have a camera move within ±0.35s of a line start or hero word (need >= 50%). Retime CAMERA_SHOTS to THIS song!`);
  }
}

// 10. Impact dynamics + sync
if (IMPACT_TIMES.length < 4) {
  errors.push(`FEW IMPACTS: Only ${IMPACT_TIMES.length} impact(s) (need >= 4 subtle punches on line starts / hero words).`);
} else {
  const uniqueS = new Set(IMPACT_TIMES.map((imp) => Number(imp.s || 0).toFixed(2)));
  if (uniqueS.size <= 2) {
    errors.push(`FLAT IMPACT DYNAMICS: Only ${uniqueS.size} unique impact strength value(s) across ${IMPACT_TIMES.length} hits. Vary s 1.01-1.05 with the biggest on the hook.`);
  }
  const validTargets = [...msgStartTimes, ...heroTimes, META.outro?.t0].filter((x) => x != null);
  const syncedImpacts = IMPACT_TIMES.filter((imp) => validTargets.some((vt) => Math.abs(imp.t - vt) <= 0.40)).length;
  if (syncedImpacts / IMPACT_TIMES.length < 0.45) {
    errors.push(`UNSYNCED IMPACT_TIMES: Only ${syncedImpacts}/${IMPACT_TIMES.length} impacts align within ±0.40s of a line start, hero word, or outro (need >= 45%).`);
  }
  for (const imp of IMPACT_TIMES) {
    if (imp.s < 1.0 || imp.s > 1.08) errors.push(`IMPACT TOO STRONG at t=${imp.t}s: s=${imp.s} (keep 1.01-1.05; chat camera stays calm, no jedag-jedug).`);
  }
}

// 11. Anti-loop: never generate messages with a repetitive loop
if (/MESSAGES\s*=\s*phrases\.map\s*\(/.test(rawSource) || /messages\.map\s*\(\s*\(/.test(rawSource)) {
  errors.push('AUTO-GENERATED MESSAGE LOOP DETECTED: Never build MESSAGES with a generic phrases.map() loop. Hand-author each bubble with measured word timings.');
}

console.log('=== CHOREOGRAPHY LINT REPORT (chatphone v1.0) ===');
console.log(JSON.stringify({
  file: path.basename(fullPath),
  duration: dur,
  messages: MESSAGES.length,
  heroWords: heroCount,
  typingWindows,
  replyQuotes: replyCount,
  voiceNote: VOICE_NOTE ? VOICE_NOTE.messageNum : null,
  cameraShots: CAMERA_SHOTS.length,
  impacts: IMPACT_TIMES.length,
  hasWideIntro,
  hasWideOutro,
  errorCount: errors.length,
  warningCount: warnings.length,
}, null, 2));

if (warnings.length) {
  console.log('\nWARNINGS:');
  warnings.forEach((w) => console.log('  ⚠ ' + w));
}
if (errors.length) {
  console.log('\nERRORS (FIX BEFORE PREVIEW/RENDER):');
  errors.forEach((e) => console.log('  ❌ ' + e));
  process.exit(1);
}
console.log('\n✅ ALL QUALITY GATES PASSED!');
