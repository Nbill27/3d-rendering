#!/usr/bin/env node
// Deterministic Choreography Quality Gate Linter for Claude Typography Studio.
// Blocks: wrong dimensions/duration, non-contiguous segments, repeated
// treatments, keyword mismatches, paraphrased/reordered lyrics, word timing
// overlaps/gaps, missing dark beat / white flash / outro, em dash anywhere,
// missing bundled fonts, impact punches out of range.
// Usage: node lint_typography.mjs choreography.js
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const arg = process.argv.find((a) => !a.startsWith('--') && a.endsWith('.js'));
if (!arg) { console.error('Usage: node lint_typography.mjs <path/to/choreography.js>'); process.exit(2); }
const ROOT = path.dirname(path.resolve(arg));
const rawSource = fs.readFileSync(path.resolve(arg), 'utf8');
const mod = await import(pathToFileURL(path.resolve(arg)).href);
const { META, PALETTE, WORDS = [], SEGMENTS = [], IMPACT_TIMES = [] } = mod;

const errors = [];
const warnings = [];

// 0. Em dash scan (forbidden in code, on-screen text and docs).
const scanFiles = ['choreography.js', 'engine.js', 'index.html', 'assets/word_timings.json', 'README.md', 'QA_SCORES.md'];
for (const f of scanFiles) {
  const p = path.join(ROOT, f);
  if (fs.existsSync(p) && fs.readFileSync(p, 'utf8').includes('\u2014')) {
    errors.push(`EM DASH in ${f} (forbidden character).`);
  }
}

// 1. META basics.
if (!META) errors.push('Missing META export.');
if (META?.width !== 1080 || META?.height !== 1920) errors.push(`Dimensions must be 1080x1920, got ${META?.width}x${META?.height}.`);
if (META?.fps !== 120) errors.push(`fps must be 120, got ${META?.fps}.`);
if (Math.abs((META?.duration || 0) - 31.5) > 0.001) errors.push(`duration must be 31.5s, got ${META?.duration}.`);
if (META?.totalFrames !== 3780) errors.push(`totalFrames must be 3780, got ${META?.totalFrames}.`);

// 2. Segments: exactly 8, contiguous 0.00-27.85, distinct treatments.
const ALLOWED = new Set(['pop', 'pan', 'motif', 'ticker', 'chroma', 'outline', 'glitch', 'loud']);
if (SEGMENTS.length !== 8) errors.push(`Expected 8 segments, got ${SEGMENTS.length}.`);
const treatments = new Set();
SEGMENTS.forEach((s, i) => {
  if (!ALLOWED.has(s.treatment)) errors.push(`Segment ${s.num}: unknown treatment "${s.treatment}".`);
  if (treatments.has(s.treatment)) errors.push(`Segment ${s.num}: treatment "${s.treatment}" already used (each segment must differ).`);
  treatments.add(s.treatment);
  if (i === 0 && Math.abs(s.t0) > 0.001) errors.push('First segment must start at 0.00.');
  if (i > 0 && Math.abs(s.t0 - SEGMENTS[i - 1].t1) > 0.001) errors.push(`Segment ${s.num} starts ${s.t0} but previous ends ${SEGMENTS[i - 1].t1} (must be contiguous).`);
  if (i === SEGMENTS.length - 1 && Math.abs(s.t1 - 27.85) > 0.001) errors.push(`Last segment must end at 27.85, ends ${s.t1}.`);
});

// 3. Words: verbatim vs official lyrics, in order, inside segment windows.
const official = fs.readFileSync(path.join(ROOT, 'assets/official_lyrics.txt'), 'utf8').trim().split('\n');
if (official.length !== 8) errors.push(`official_lyrics.txt must have 8 lines, has ${official.length}.`);
if (WORDS.length !== 44) errors.push(`Expected 44 words, got ${WORDS.length}.`);
SEGMENTS.forEach((s, i) => {
  const segWords = WORDS.filter((w) => w.seg === s.num);
  const joined = segWords.map((w) => w.w.toLowerCase()).join(' ');
  const clean = s.line.replace(/,/g, '').toLowerCase();
  if (joined !== clean) errors.push(`Segment ${s.num} words do not match line verbatim: "${joined}" vs "${clean}".`);
  if (official[i] && official[i].trim().toLowerCase() !== s.line.replace(/,/g, '').toLowerCase().replace(/\s+/g, ' ').trim()) {
    // official file has no commas; compare loosely
    const offClean = official[i].trim().toLowerCase().replace(/,/g, '');
    if (offClean !== clean) errors.push(`Segment ${s.num} line differs from official_lyrics.txt line ${i + 1}.`);
  }
  // Keyword: exactly one word in the segment, matching SEGMENTS keyword.
  const keys = segWords.filter((w) => w.keyword);
  if (keys.length !== 1) errors.push(`Segment ${s.num}: expected exactly 1 keyword word, got ${keys.length}.`);
  else if (keys[0].w !== s.keyword) errors.push(`Segment ${s.num}: keyword word "${keys[0].w}" != segment keyword "${s.keyword}".`);
  // Words inside the window, ordered, no overlap, sane durations.
  let prev = null;
  for (const w of segWords) {
    if (w.t0 < s.t0 - 0.001 || w.t1 > s.t1 + 0.001) errors.push(`Word "${w.w}" (${w.t0}-${w.t1}) outside segment ${s.num} window ${s.t0}-${s.t1}.`);
    if (w.t1 - w.t0 < 0.12) errors.push(`Word "${w.w}" too short: ${(w.t1 - w.t0).toFixed(2)}s < 0.12s.`);
    if (w.t1 - w.t0 > 1.2) errors.push(`Word "${w.w}" too long: ${(w.t1 - w.t0).toFixed(2)}s > 1.2s.`);
    if (prev) {
      if (w.t0 < prev.t1 - 0.001) errors.push(`OVERLAP in segment ${s.num}: "${prev.w}" ends ${prev.t1} after "${w.w}" starts ${w.t0}.`);
      if (w.t0 - prev.t1 > 1.0) errors.push(`DEAD GAP in segment ${s.num}: ${(w.t0 - prev.t1).toFixed(2)}s between "${prev.w}" and "${w.w}".`);
    }
    prev = w;
  }
});

// 4. Impacts: one per word start, subtle range.
if (IMPACT_TIMES.length !== WORDS.length) errors.push(`IMPACT_TIMES ${IMPACT_TIMES.length} != WORDS ${WORDS.length}.`);
for (const im of IMPACT_TIMES) {
  if (im.s < 1.03 || im.s > 1.10) errors.push(`Impact at ${im.t}s: scale ${im.s} outside 1.03-1.10 (no jedag-jedug).`);
}
const wordStarts = new Set(WORDS.map((w) => w.t0));
for (const im of IMPACT_TIMES) {
  if (!wordStarts.has(im.t)) warnings.push(`Impact at ${im.t}s is not on a word start.`);
}

// 5. Dark beat, white flash, outro placement.
const [db0, db1] = META?.darkBeat || [];
if (!(db0 >= 21.85 && db1 <= 25.65 && db1 - db0 >= 0.3 && db1 - db0 <= 0.6)) {
  errors.push(`darkBeat [${db0}, ${db1}] must sit inside segment 07 (21.85-25.65) and last 0.3-0.6s.`);
}
const [wf0, wf1] = META?.whiteFlash || [];
if (!(wf0 >= 25.65 && wf1 <= 27.85 && wf1 - wf0 >= 0.1 && wf1 - wf0 <= 0.25)) {
  errors.push(`whiteFlash [${wf0}, ${wf1}] must sit inside segment 08 (25.65-27.85) and last 0.10-0.25s.`);
}
const [out0, out1] = META?.outro || [];
if (!(Math.abs(out0 - 27.85) < 0.001 && Math.abs(out1 - 31.5) < 0.001)) {
  errors.push(`outro must be [27.85, 31.5], got [${out0}, ${out1}].`);
}

// 6. Palette + bundled fonts.
if ((PALETTE?.keyword || '').toUpperCase() !== '#9FE8F5') errors.push(`keyword colour must be #9FE8F5, got ${PALETTE?.keyword}.`);
for (const f of ['Montserrat-ExtraBold.ttf', 'Montserrat-Black.ttf', 'Montserrat-Bold.ttf', 'DejaVuSansMono.ttf', 'DejaVuSansMono-Bold.ttf']) {
  if (!fs.existsSync(path.join(ROOT, 'assets/fonts', f))) errors.push(`Missing bundled font assets/fonts/${f}.`);
}
for (const f of ['edit.wav', 'edit.mp3', 'edit_envelopes.json', 'word_timings.json', 'official_lyrics.txt']) {
  if (!fs.existsSync(path.join(ROOT, 'assets', f))) errors.push(`Missing asset assets/${f}.`);
}

console.log(`Linter: ${errors.length} errors, ${warnings.length} warnings.`);
errors.forEach((e) => console.log('  ERROR: ' + e));
warnings.forEach((w) => console.log('  WARN: ' + w));
if (errors.length) { console.log('QUALITY GATE FAILED'); process.exit(1); }
console.log('ALL QUALITY GATES PASSED, 0 errors, 0 warnings');
