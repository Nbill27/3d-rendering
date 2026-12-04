// ============================================================================
// CLAUDE TYPOGRAPHY LYRIC STUDIO - "MENUNGSO ORA TOTO" (Tekomlaku)
// Kinetic-typography test in the @repan.cc00 "Claude typography template" style:
// 8 numbered segments, one per lyric line, each a DIFFERENT treatment inside
// one system (navy void, giant cropped hero words, cyan keyword, code-editor
// chrome). Hard cuts only, no dissolves; something changes every 0.3-0.5s.
//
// Lyrics + line timings: measured ground truth (~/workspace/PROJECT_JAWA/LYRICS.md).
// Word timings: derived by derive_word_timings.mjs - anchors measured from the
// reference TikTok's own karaoke highlight, splits by syllable weight, snaps to
// vocal-envelope onsets. faster-whisper was NOT used (it hallucinates here).
// Official lyrics: assets/official_lyrics.txt (8 lines, 44 words).
//
// Segments:
//   01 POP     (L2 0.00-3.25)    synthwave grid floor, words pop + grow past edge
//   02 PAN     (L3 3.25-7.15)    one giant line panning horizontally
//   03 MOTIF   (L4 7.15-10.85)   repeated motif, progressive zoom-in
//   04 TICKER  (L5 10.85-13.95)  marquee top + bottom, giant word centre
//   05 CHROMA  (L6 13.95-18.15)  repeated motif, RGB chromatic aberration
//   06 OUTLINE (L7 18.15-21.85)  outline-only hero stacked over solid word
//   07 GLITCH  (L8 21.85-25.65)  horizontal glitch slices + dark cursor beat
//   08 LOUD    (L9 25.65-27.85)  maroon flash, red echo, white inversion on TOTO
//   OUTRO      (27.85-31.50)     expanding concentric circles + title
// ============================================================================

export const META = {
  title: 'Menungso Ora Toto',
  artist: 'Tekomlaku',
  author: 'MENUNGSO ORA TOTO',
  width: 1080,
  height: 1920,
  fps: 120,
  duration: 31.5,
  totalFrames: 3780,
  bpm: 85.71,
  beatPhase: 0.25,
  seed: 2027,
  // Dark beat: ONLY a thick vertical white bar, 25.30-25.65, before the loudest line.
  darkBeat: [25.30, 25.65],
  // White inversion flash on the TOTO impact.
  whiteFlash: [27.38, 27.53],
  outro: [27.85, 31.50],
};

// Near-black navy void, white hero, ONE cyan keyword per segment,
// dark maroon flash for the loudest line, one white inversion flash.
export const PALETTE = {
  bgTop: '#050914',
  bgBottom: '#0A1626',
  hero: '#FFFFFF',
  keyword: '#9FE8F5',
  dimLine: '#5F7396',
  dimLineActive: '#C7D3E8',
  faint: '#2A3B5C',
  grid: '#1E3A5F',
  maroonBgTop: '#2A050A',
  maroonBgBottom: '#4A0A12',
  redEcho: '#FF4D6D',
  outlineSolid: '#13203A',
  motifDim: '#3A4A6B',
  motifFaint: '#232F4A',
  mono: '#7C8DB0',
};

// Word timings (derived, see derive_word_timings.mjs). One entry per sung
// word; the giant hero shows the active word. Keyword = the ONE cyan word
// of its segment. 44 words total.
export const WORDS = [
  { "w": "JARE", "t0": 0.35, "t1": 0.8, "seg": "01", "keyword": false },
  { "w": "MEH", "t0": 0.85, "t1": 0.982, "seg": "01", "keyword": false },
  { "w": "NGANCANI", "t0": 1.0125, "t1": 1.5, "seg": "01", "keyword": false },
  { "w": "MALAH", "t0": 1.575, "t1": 2.05, "seg": "01", "keyword": false },
  { "w": "NGELIYO", "t0": 2.15, "t1": 2.65, "seg": "01", "keyword": false },
  { "w": "ATI", "t0": 2.75, "t1": 3.1, "seg": "01", "keyword": true },
  { "w": "PAS", "t0": 3.267, "t1": 3.487, "seg": "02", "keyword": false },
  { "w": "WINGI", "t0": 3.5166666666666666, "t1": 4.05, "seg": "02", "keyword": false },
  { "w": "KOWE", "t0": 4.058, "t1": 4.55, "seg": "02", "keyword": false },
  { "w": "MBLENJANI", "t0": 4.633, "t1": 5.25, "seg": "02", "keyword": false },
  { "w": "JANJI", "t0": 5.775, "t1": 6.8, "seg": "02", "keyword": true },
  { "w": "RA", "t0": 7.15, "t1": 7.312, "seg": "03", "keyword": false },
  { "w": "TAK", "t0": 7.342, "t1": 7.48, "seg": "03", "keyword": false },
  { "w": "TANGISI", "t0": 7.51, "t1": 8.05, "seg": "03", "keyword": false },
  { "w": "JO", "t0": 8.142, "t1": 8.4, "seg": "03", "keyword": false },
  { "w": "MENEH", "t0": 8.45, "t1": 8.95, "seg": "03", "keyword": false },
  { "w": "TAK", "t0": 9.05, "t1": 9.4, "seg": "03", "keyword": false },
  { "w": "GONDELI", "t0": 9.875, "t1": 10.45, "seg": "03", "keyword": true },
  { "w": "TAK", "t0": 11.167, "t1": 11.55, "seg": "04", "keyword": false },
  { "w": "NEI", "t0": 11.6, "t1": 12, "seg": "04", "keyword": false },
  { "w": "ATI", "t0": 12.117, "t1": 12.45, "seg": "04", "keyword": false },
  { "w": "ORA", "t0": 12.55, "t1": 12.95, "seg": "04", "keyword": false },
  { "w": "NGERTENI", "t0": 13.058, "t1": 13.7, "seg": "04", "keyword": true },
  { "w": "DASARE", "t0": 13.967, "t1": 14.65, "seg": "05", "keyword": false },
  { "w": "KOWE", "t0": 14.65, "t1": 15.3, "seg": "05", "keyword": false },
  { "w": "RANDUE", "t0": 15.35, "t1": 16.35, "seg": "05", "keyword": true },
  { "w": "ATI", "t0": 16.442, "t1": 17.3, "seg": "05", "keyword": false },
  { "w": "AKU", "t0": 18.542, "t1": 18.8, "seg": "06", "keyword": false },
  { "w": "NING", "t0": 18.908, "t1": 19.078, "seg": "06", "keyword": false },
  { "w": "KENE", "t0": 19.108, "t1": 19.4, "seg": "06", "keyword": false },
  { "w": "MBOK", "t0": 19.45, "t1": 19.85, "seg": "06", "keyword": false },
  { "w": "SEPELEKE", "t0": 20.167, "t1": 21.3, "seg": "06", "keyword": true },
  { "w": "RA", "t0": 21.85, "t1": 22, "seg": "07", "keyword": false },
  { "w": "TAU", "t0": 22.03, "t1": 22.237, "seg": "07", "keyword": false },
  { "w": "NGGATHEKE", "t0": 22.267, "t1": 22.75, "seg": "07", "keyword": false },
  { "w": "AKU", "t0": 22.8, "t1": 23.2, "seg": "07", "keyword": false },
  { "w": "SING", "t0": 23.25, "t1": 23.65, "seg": "07", "keyword": false },
  { "w": "MEDULEKE", "t0": 24.25, "t1": 25.3, "seg": "07", "keyword": true },
  { "w": "KOWE", "t0": 25.65, "t1": 26.187, "seg": "08", "keyword": false },
  { "w": "KUI", "t0": 26.217, "t1": 26.35, "seg": "08", "keyword": false },
  { "w": "NCEN", "t0": 26.483, "t1": 26.7, "seg": "08", "keyword": false },
  { "w": "MENUNGSO", "t0": 26.883, "t1": 27.1, "seg": "08", "keyword": false },
  { "w": "ORA", "t0": 27.15, "t1": 27.353, "seg": "08", "keyword": false },
  { "w": "TOTO", "t0": 27.383, "t1": 27.7, "seg": "08", "keyword": true }
];

// One segment per lyric line. `treatment` picks the engine renderer.
// `keyword` is the ONE cyan word of the segment (must match WORDS).
export const SEGMENTS = [
  { num: '01', t0: 0.00, t1: 3.25, treatment: 'pop',     keyword: 'ATI',      line: 'Jare meh ngancani, malah ngeliyo ati', grid: true },
  { num: '02', t0: 3.25, t1: 7.15, treatment: 'pan',     keyword: 'JANJI',    line: 'Pas wingi kowe mblenjani janji' },
  { num: '03', t0: 7.15, t1: 10.85, treatment: 'motif',   keyword: 'GONDELI',  line: 'Ra tak tangisi, jo meneh tak gondeli' },
  { num: '04', t0: 10.85, t1: 13.95, treatment: 'ticker', keyword: 'NGERTENI', line: 'Tak nei ati, ora ngerteni' },
  { num: '05', t0: 13.95, t1: 18.15, treatment: 'chroma', keyword: 'RANDUE',   line: 'Dasare kowe randue ati' },
  { num: '06', t0: 18.15, t1: 21.85, treatment: 'outline', keyword: 'SEPELEKE', line: 'Aku ning kene mbok sepeleke' },
  { num: '07', t0: 21.85, t1: 25.65, treatment: 'glitch', keyword: 'MEDULEKE', line: 'Ra tau nggatheke aku sing meduleke' },
  { num: '08', t0: 25.65, t1: 27.85, treatment: 'loud',   keyword: 'TOTO',     line: 'Kowe kui ncen menungso ora toto' },
];

// Scale punches on every word start (subtle: 1.04-1.08, never jedag-jedug).
// Generated from WORDS below by build_choreography.mjs; kept explicit here.
export const IMPACT_TIMES = [
  { "t": 0.35, "s": 1.05 },
  { "t": 0.85, "s": 1.05 },
  { "t": 1.0125, "s": 1.05 },
  { "t": 1.575, "s": 1.05 },
  { "t": 2.15, "s": 1.05 },
  { "t": 2.75, "s": 1.08 },
  { "t": 3.267, "s": 1.05 },
  { "t": 3.5166666666666666, "s": 1.05 },
  { "t": 4.058, "s": 1.05 },
  { "t": 4.633, "s": 1.05 },
  { "t": 5.775, "s": 1.08 },
  { "t": 7.15, "s": 1.05 },
  { "t": 7.342, "s": 1.05 },
  { "t": 7.51, "s": 1.05 },
  { "t": 8.142, "s": 1.05 },
  { "t": 8.45, "s": 1.05 },
  { "t": 9.05, "s": 1.05 },
  { "t": 9.875, "s": 1.08 },
  { "t": 11.167, "s": 1.05 },
  { "t": 11.6, "s": 1.05 },
  { "t": 12.117, "s": 1.05 },
  { "t": 12.55, "s": 1.05 },
  { "t": 13.058, "s": 1.08 },
  { "t": 13.967, "s": 1.05 },
  { "t": 14.65, "s": 1.05 },
  { "t": 15.35, "s": 1.08 },
  { "t": 16.442, "s": 1.05 },
  { "t": 18.542, "s": 1.05 },
  { "t": 18.908, "s": 1.05 },
  { "t": 19.108, "s": 1.05 },
  { "t": 19.45, "s": 1.05 },
  { "t": 20.167, "s": 1.08 },
  { "t": 21.85, "s": 1.05 },
  { "t": 22.03, "s": 1.05 },
  { "t": 22.267, "s": 1.05 },
  { "t": 22.8, "s": 1.05 },
  { "t": 23.25, "s": 1.05 },
  { "t": 24.25, "s": 1.08 },
  { "t": 25.65, "s": 1.05 },
  { "t": 26.217, "s": 1.05 },
  { "t": 26.483, "s": 1.05 },
  { "t": 26.883, "s": 1.05 },
  { "t": 27.15, "s": 1.05 },
  { "t": 27.383, "s": 1.08 }
];

// Segment label shown in the chrome, e.g. "01 / 08".
export function segmentLabel(num) { return `${num} / 08`; }
