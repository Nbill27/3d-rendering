// ============================================================================
// VS CODE LYRIC STUDIO — "WIRO" (Rocka March ft. Pace Ghema)
// Hand-authored choreography for the 31s verse clip (0.0-30.5s sung + 3.5s
// Terminal Dive outro, total 34.0s @ 120fps = 4080 frames).
//
// Lyrics + phrase timings are the MEASURED ground truth from the reference
// TikTok video's own on-screen text (see ~/workspace/PROJECT_WIRO/LYRICS.md).
// faster-whisper hallucinates on this track ("I'm so hot" loop), so Whisper
// word timings were NOT used — words are distributed inside each measured
// phrase window. Official lyrics: assets/official_lyrics.txt (56 words).
//
// Look: calm "One Dark Pro" (darkFx 1.0, darkDesat 0.0, camBold 1.0, dark
// status bar) with FULL-COLOR One Dark syntax. Camera: "Like About You"
// calm (mostly float + snapOut, dist 240-268 macro, one zolly on "asik").
// Branding: META.author = song title "WIRO", never a seller watermark.
// ============================================================================

export const META = {
  title: 'wiro.ts',
  artist: 'Rocka March ft. Pace Ghema',
  author: 'WIRO',
  brandTab: 'rocka-march.ts',
  fnName: 'wiro',
  width: 1080,
  height: 1920,
  fps: 120,
  duration: 34.0,
  totalFrames: 4080,
  bpm: 83.72,
  beatPhase: 0.4583,
  gitBumpAt: 18.60,
  errorTimes: [3.45, 26.10],
  clearErrorAt: 32.20,
  // ── IDE identity ──
  fileIcon: 'TS',
  langLabel: 'TypeScript',
  tabIconCol: '#fbbf24',
  tab2IconCol: '#fb7185',
  accentCol: '#fbbf24',
  // ── One Dark Pro calm ──
  caretFlare: true,
  termTabs: ['PROBLEMS', 'OUTPUT', 'TERMINAL', 'DEBUG CONSOLE'],
  statusBarBg: '#07090e',
  statusBranchBg: 'rgba(0,0,0,0.18)',
  statusBarDarkText: false,
  statusBranch: '⎇ main*',
  // ── Mood & highlight ──
  moodShift: [28.0, 32.0],
  flareWindow: [28.8, 29.5, 30.8, 31.8],
  highlightWord: 'asik',
  highlightAt: 29.35,
  // ── Look knobs ──
  blurAmount: 1.40,
  monitorFx: 1.0,
  darkFx: 1.0,
  darkDesat: 0.0,
  camBold: 1.0,
  // ── Editor scroll ──
  scrollKeepRow: 14,
  seed: 2026,
};

// One Dark Pro Syntax Palette — FULL COLOR, never monochrome
export const PALETTE = {
  kw: '#c678dd',       // violet keywords (async, function, if, await, return, const)
  fn: '#61afef',       // sky-blue functions
  obj: '#e06c75',       // soft red objects / pronouns
  strGold: '#e5c07b',   // gold strings
  strGreen: '#98c379',  // green strings
  teal: '#56b6c2',      // teal accents
  orange: '#d19a66',    // warm amber variables
  danger: '#ff5370',    // crimson emotional peak tokens
  white: '#e6edf3',
  punct: '#7f848e',
  brGold: '#e5c07b',
  brViolet: '#c678dd',
  brCyan: '#56b6c2',
  comment: '#5c6370',
  backing: '#ff5370',
  gutter: '#4b5263',
  gutterAct: '#e6edf3',
};

export const EXPLORER_FILES = [
  { indent: 1, icon: '▾', iconCol: '#fbbf24', name: 'src', col: '#e2e8f0' },
  { indent: 2, icon: 'TS', iconCol: '#fbbf24', name: META.title, col: '#ffffff', active: true, git: 'M' },
  { indent: 2, icon: 'TS', iconCol: '#fb7185', name: META.brandTab, col: '#94a3b8' },
  { indent: 2, icon: 'TS', iconCol: '#2dd4bf', name: 'memories.d.ts', col: '#64748b' },
  { indent: 1, icon: '{}', iconCol: '#fb923c', name: 'package.json', col: '#64748b' },
  { indent: 1, icon: 'M↓', iconCol: '#61afef', name: 'README.md', col: '#64748b' },
];

export const TERMINAL_LOGS = [
  { t0: 4.50,  t1: 4.95,  prefix: 'warn  ', pCol: '#fbbf24', text: 'ln 3: ts(6133): ko kill', col: '#cbd5e1' },
  { t0: 26.75, t1: 27.20, prefix: 'error ', pCol: '#ff4d6d', text: 'ln 14: tong su kosong', col: '#fca5a5' },
  { t0: 31.00, t1: 31.90, prefix: '~/wiro → ', pCol: '#2dd4bf', text: 'bun run wiro.ts', col: '#ffffff' },
  { t0: 32.05, t1: 32.65, prefix: '✓ ', pCol: '#34d399', text: 'done — 0 errors', col: '#34d399' },
];

export const IMPACT_TIMES = [
  { t: 1.30,  s: 1.05 },
  { t: 3.45,  s: 1.15 },
  { t: 6.80,  s: 1.20 },
  { t: 11.45, s: 1.25 },
  { t: 14.20, s: 1.20 },
  { t: 16.45, s: 1.30 },
  { t: 18.60, s: 1.35 },
  { t: 22.05, s: 1.15 },
  { t: 26.05, s: 1.25 },
  { t: 29.35, s: 1.50 },
];

export const ERROR_GLITCH_WINDOWS = [
  { t0: 3.45,  t1: 3.65,  strength: 0.80 },
  { t0: 26.10, t1: 26.30, strength: 0.80 },
  { t0: 31.00, t1: 31.22, strength: 0.90 }, // Terminal execution glitch!
];

export const RACK_FOCUS_WINDOWS = [
  { t0: 0.00,  t1: 0.55,  shift: 58.0, mode: 'intro' },
  { t0: 11.00, t1: 12.00, shift: 64.0 },
  { t0: 24.00, t1: 25.00, shift: 60.0 },
  { t0: 32.50, t1: 34.00, shift: 62.0, mode: 'outro' },
];

const tok = (text, color, t0, t1, opts = {}) => ({ text, color, t0, t1, ...opts });

// Phrase windows (measured): 1: 0.35-2.10 | 2: 2.10-4.70 | 3: 4.70-8.30
// 4: 8.30-10.20 | 5: 10.20-13.40 | 6: 13.40-14.90 | 7: 14.90-17.30
// 8: 17.30-19.20 | 9: 19.20-21.40 | 10: 21.40-23.30 | 11: 23.30-25.30
// 12: 25.30-26.90 | 13: 26.90-29.00 | 14: 29.00-30.50
export const LINES = [
  {
    num: '01', indent: 0, cursorColor: '#ff6b35',
    tokens: [
      tok('async ', 'kw', 0.00, 0.10),
      tok('function ', 'kw', 0.10, 0.20),
      tok('wiro', 'fn', 0.20, 0.28, { hero: 0.95 }),
      tok('() ', 'brGold', 0.28, 0.32),
      tok('{', 'brViolet', 0.32, 0.35),
    ],
  },
  {
    num: '02', indent: 2, cursorColor: '#fbbf24',
    tokens: [
      tok('butYouKnow', 'fn', 0.35, 0.75),
      tok('(', 'brGold', 0.75, 0.80),
      tok('how', 'obj', 0.80, 1.05),
      tok('.', 'punct', 1.05, 1.10),
      tok('i', 'obj', 1.10, 1.25),
      tok('.', 'punct', 1.25, 1.30),
      tok('fell', 'danger', 1.30, 1.85, { hero: 1.25 }),
      tok(');', 'brGold', 1.85, 2.10),
    ],
  },
  {
    num: '03', indent: 2, cursorColor: '#fb7185',
    squiggle: { startChar: 14, endChar: 18, tStart: 3.45, color: '#ff4d6d' },
    badge: { text: '⊗ kill', tStart: 4.35, color: '#ff4d6d' },
    tokens: [
      tok('cinta', 'obj', 2.10, 2.60),
      tok('.', 'punct', 2.60, 2.65),
      tok('yang', 'fn', 2.65, 3.10),
      tok('(', 'brGold', 3.10, 3.15),
      tok('ko', 'obj', 3.15, 3.40),
      tok('.', 'punct', 3.40, 3.45),
      tok('kill', 'danger', 3.45, 4.30, { hero: 1.30, selectAt: 3.55, selectUntil: 4.55, selectCol: '#2dd4bf' }),
      tok(');', 'brGold', 4.30, 4.70),
    ],
  },
  {
    num: '04', indent: 2, cursorColor: '#2dd4bf',
    ghostText: { colStart: 25, text: '"moment");', tGhostStart: 6.30, tAccept: 6.80 },
    tokens: [
      tok('su', 'obj', 4.70, 5.00),
      tok('.', 'punct', 5.00, 5.05),
      tok('cukupSaHapus', 'fn', 5.05, 5.90),
      tok('(', 'brGold', 5.90, 5.95),
      tok('semua', 'orange', 5.95, 6.55),
      tok('.', 'punct', 6.55, 6.60),
      tok('ni', 'obj', 6.60, 6.75),
      tok('.', 'punct', 6.75, 6.80),
      tok('"moment"', 'strGold', 6.80, 7.90, { hero: 1.28, snapIn: true, selectAt: 7.00, selectUntil: 7.90, selectCol: '#2dd4bf' }),
      tok(');', 'brGold', 7.90, 8.30),
    ],
  },
  { num: '05', blank: true, indent: 0, tokens: [] },
  {
    num: '06', indent: 2, cursorColor: '#34d399',
    tooltip: { colStart: 9, text: 'hati: ', typeText: '"disini"', t0: 8.60, t1: 10.10, borderCol: '#2dd4bf', typeCol: '#fb7185' },
    tokens: [
      tok('berhenti', 'fn', 8.30, 9.00),
      tok('(', 'brGold', 9.00, 9.05),
      tok('"disini"', 'strGold', 9.05, 9.90, { hero: 1.20 }),
      tok(');', 'brGold', 9.90, 10.20),
    ],
  },
  {
    num: '07', indent: 2, cursorColor: '#fbbf24',
    ghostText: { colStart: 13, text: '"calling");', tGhostStart: 11.00, tAccept: 11.45 },
    tokens: [
      tok('sa', 'obj', 10.20, 10.55),
      tok('.', 'punct', 10.55, 10.60),
      tok('harapStop', 'fn', 10.60, 11.40),
      tok('(', 'brGold', 11.40, 11.45),
      tok('"calling"', 'strGold', 11.45, 12.90, { hero: 1.30, snapIn: true, selectAt: 11.70, selectUntil: 12.90, selectCol: '#2dd4bf' }),
      tok(');', 'brGold', 12.90, 13.40),
    ],
  },
  {
    num: '08', indent: 2, cursorColor: '#ff4d6d',
    tokens: [
      tok('await ', 'kw', 13.40, 13.65),
      tok('i', 'obj', 13.65, 13.80),
      tok('.', 'punct', 13.80, 13.85),
      tok('willBe', 'fn', 13.85, 14.15),
      tok('(', 'brGold', 14.15, 14.20),
      tok('"fine"', 'strGold', 14.20, 14.70, { hero: 1.35 }),
      tok(');', 'brGold', 14.70, 14.90),
    ],
  },
  {
    num: '09', indent: 2, cursorColor: '#2dd4bf',
    autocomplete: {
      anchorChar: 24,
      tOpen: 16.10,
      tSelect: 16.25,
      tAccept: 16.45,
      items: [
        { kind: 'ƒ', color: '#fbbf24', label: 'yang.lain', sig: 'Memory' },
        { kind: '□', color: '#2dd4bf', label: 'ko.gandeng', sig: 'Echo' },
        { kind: '◇', color: '#fb7185', label: 'saat.ko', sig: 'boolean' },
      ],
    },
    tokens: [
      tok('if ', 'kw', 14.90, 15.15),
      tok('(', 'brGold', 15.15, 15.20),
      tok('saat', 'obj', 15.20, 15.60),
      tok('.', 'punct', 15.60, 15.65),
      tok('koGandeng', 'fn', 15.65, 16.05),
      tok('(', 'brGold', 16.05, 16.10),
      tok('yang', 'orange', 16.10, 16.40),
      tok('.', 'punct', 16.40, 16.45),
      tok('lain', 'strGold', 16.45, 17.10, { hero: 1.28, snapIn: true, selectAt: 16.55, selectUntil: 17.25, selectCol: '#2dd4bf' }),
      tok(')) {', 'brGold', 17.10, 17.30),
    ],
  },
  {
    num: '10', indent: 4, cursorColor: '#fb7185',
    liveReplace: {
      colStart: 9,
      oldText: '"fine"',
      oldColor: 'orange',
      tOldStart: 18.10,
      tOldEnd: 18.40,
      tSelectStart: 18.45,
      tReplaceAt: 18.60,
    },
    tokens: [
      tok('i', 'obj', 17.30, 17.55),
      tok('.', 'punct', 17.55, 17.60),
      tok('willBe', 'fn', 17.60, 18.05),
      tok('(', 'brGold', 18.05, 18.10),
      tok('"kosong"', 'strGreen', 18.60, 19.05, { hero: 1.42, snapIn: true }),
      tok(');', 'brGold', 19.05, 19.20),
    ],
  },
  {
    num: '11', indent: 4, cursorColor: '#fbbf24',
    tokens: [
      tok('ikut', 'fn', 19.20, 19.60),
      tok('.', 'punct', 19.60, 19.65),
      tok('koPuCara', 'fn', 19.65, 20.25),
      tok('(', 'brGold', 20.25, 20.30),
      tok('"main"', 'strGold', 20.30, 21.10, { hero: 1.25, selectAt: 20.40, selectUntil: 21.30, selectCol: '#2dd4bf' }),
      tok(');', 'brGold', 21.10, 21.40),
    ],
  },
  {
    num: '12', indent: 4, cursorColor: '#34d399',
    tooltip: { colStart: 6, text: 'janji: ', typeText: 'kosong', t0: 22.00, t1: 23.30, borderCol: '#fbbf24', typeCol: '#fbbf24' },
    tokens: [
      tok('omong', 'danger', 21.40, 22.00),
      tok('(', 'brGold', 22.00, 22.05),
      tok('"kosong"', 'strGold', 22.05, 22.90, { hero: 1.35 }),
      tok(');', 'brGold', 22.90, 23.30),
    ],
  },
  {
    num: '13', indent: 4, cursorColor: '#ff4d6d',
    tokens: [
      tok('const ', 'kw', 23.30, 23.60),
      tok('apa', 'obj', 23.60, 23.95),
      tok(' = ', 'punct', 23.95, 24.05),
      tok('yang', 'fn', 24.05, 24.35),
      tok('(', 'brGold', 24.35, 24.40),
      tok('ko', 'obj', 24.40, 24.60),
      tok('.', 'punct', 24.60, 24.65),
      tok('bikin', 'danger', 24.65, 25.10, { hero: 1.28, selectAt: 24.70, selectUntil: 25.25, selectCol: '#2dd4bf' }),
      tok(');', 'brGold', 25.10, 25.30),
    ],
  },
  {
    num: '14', indent: 4, cursorColor: '#2dd4bf',
    squiggle: { startChar: 8, endChar: 16, tStart: 26.10, color: '#ff4d6d' },
    tokens: [
      tok('tong', 'obj', 25.30, 25.70),
      tok('.', 'punct', 25.70, 25.75),
      tok('su', 'obj', 25.75, 26.00),
      tok('(', 'brGold', 26.00, 26.05),
      tok('"kosong"', 'strGold', 26.05, 26.70, { hero: 1.32 }),
      tok(');', 'brGold', 26.70, 26.90),
    ],
  },
  {
    num: '15', indent: 4, cursorColor: '#fbbf24',
    tokens: [
      tok('barang', 'teal', 26.90, 27.40),
      tok('.', 'punct', 27.40, 27.45),
      tok('koYang', 'fn', 27.45, 27.90),
      tok('(', 'brGold', 27.90, 27.95),
      tok('"bikin"', 'strGreen', 27.95, 28.80, { hero: 1.30, selectAt: 28.05, selectUntil: 28.90, selectCol: '#2dd4bf' }),
      tok(');', 'brGold', 28.80, 29.00),
    ],
  },
  {
    num: '16', indent: 4, cursorColor: '#ff4d6d',
    tokens: [
      tok('return ', 'kw', 29.00, 29.35),
      tok('asik', 'danger', 29.35, 29.90, { hero: 1.50 }),
      tok('.', 'punct', 29.90, 29.95),
      tok('e', 'obj', 29.95, 30.15),
      tok('();', 'brGold', 30.15, 30.50),
    ],
  },
  {
    num: '17', indent: 2, cursorColor: '#fbbf24',
    tokens: [
      tok('}', 'brViolet', 30.55, 30.70),
    ],
  },
  {
    num: '18', indent: 0, cursorColor: '#ff6b35',
    tokens: [
      tok('}', 'brViolet', 30.70, 30.85),
    ],
  },
];

// Calm "Like About You" camera: mostly float + snapOut, macro dist 240-268,
// gentle yaw, one zolly on the "asik" climax, wide flyover breather at 10.20,
// IntelliSense pullback at 15.90, Terminal Dive at 31.00.
export const CAMERA_SHOTS = [
  { t: 0.00,  dist: 760, yaw: -0.30, pitch:  0.16, roll: -0.05, fov: 44, trackX: 0.28, panBiasX:  16, panBiasY: -40, curve: 'snapOut' },
  { t: 0.35,  dist: 250, yaw: -0.36, pitch: -0.04, roll: -0.08, fov: 40, trackX: 0.94, panBiasX:  16, panBiasY:   4, curve: 'float' },
  { t: 1.30,  dist: 228, yaw:  0.30, pitch: -0.05, roll:  0.07, fov: 44, trackX: 0.95, panBiasX:  14, panBiasY:   2, curve: 'float' },
  { t: 2.10,  dist: 255, yaw: -0.28, pitch:  0.03, roll: -0.07, fov: 41, trackX: 0.93, panBiasX:  20, panBiasY:   0, curve: 'float' },
  { t: 3.60,  dist: 232, yaw:  0.34, pitch: -0.06, roll:  0.08, fov: 45, trackX: 0.94, panBiasX:  12, panBiasY:   4, curve: 'float' },
  { t: 4.70,  dist: 248, yaw: -0.22, pitch: -0.02, roll: -0.09, fov: 40, trackX: 0.92, panBiasX:  18, panBiasY:   2, curve: 'float' },
  { t: 6.50,  dist: 240, yaw:  0.26, pitch: -0.04, roll:  0.06, fov: 42, trackX: 0.95, panBiasX:  16, panBiasY:   0, curve: 'float' },
  { t: 8.30,  dist: 258, yaw: -0.32, pitch:  0.04, roll: -0.08, fov: 41, trackX: 0.93, panBiasX:  22, panBiasY:  -4, curve: 'float' },
  { t: 10.20, dist: 560, yaw:  0.20, pitch:  0.14, roll:  0.04, fov: 42, trackX: 0.40, panBiasX:   0, panBiasY: -24, curve: 'snapOut' },
  { t: 11.45, dist: 252, yaw: -0.30, pitch: -0.03, roll: -0.07, fov: 40, trackX: 0.94, panBiasX:  14, panBiasY:   2, curve: 'float' },
  { t: 13.40, dist: 244, yaw:  0.36, pitch: -0.05, roll:  0.09, fov: 43, trackX: 0.95, panBiasX:  18, panBiasY:   4, curve: 'float' },
  { t: 14.90, dist: 256, yaw: -0.34, pitch:  0.02, roll: -0.08, fov: 41, trackX: 0.93, panBiasX:  12, panBiasY:   0, curve: 'float' },
  { t: 15.90, dist: 365, yaw: -0.22, pitch:  0.04, roll: -0.04, fov: 42, trackX: 0.78, panBiasX:  26, panBiasY: -34, curve: 'float' },
  { t: 17.30, dist: 246, yaw:  0.30, pitch: -0.04, roll:  0.07, fov: 40, trackX: 0.94, panBiasX:  16, panBiasY:   2, curve: 'float' },
  { t: 18.60, dist: 230, yaw: -0.28, pitch: -0.06, roll: -0.07, fov: 44, trackX: 0.95, panBiasX:  20, panBiasY:   4, curve: 'float' },
  { t: 19.20, dist: 254, yaw:  0.38, pitch:  0.03, roll:  0.09, fov: 41, trackX: 0.92, panBiasX:  14, panBiasY:   0, curve: 'float' },
  { t: 21.40, dist: 242, yaw: -0.32, pitch: -0.05, roll: -0.08, fov: 42, trackX: 0.94, panBiasX:  18, panBiasY:   2, curve: 'float' },
  { t: 23.30, dist: 250, yaw:  0.26, pitch:  0.02, roll:  0.06, fov: 40, trackX: 0.93, panBiasX:  12, panBiasY:  -2, curve: 'float' },
  { t: 25.30, dist: 236, yaw: -0.36, pitch: -0.04, roll: -0.09, fov: 43, trackX: 0.95, panBiasX:  22, panBiasY:   4, curve: 'float' },
  { t: 26.90, dist: 252, yaw:  0.34, pitch: -0.03, roll:  0.08, fov: 41, trackX: 0.93, panBiasX:  16, panBiasY:   0, curve: 'float' },
  { t: 29.10, dist: 222, yaw: -0.28, pitch: -0.07, roll: -0.07, fov: 47, trackX: 0.96, panBiasX:  16, panBiasY:   6, curve: 'zolly' },
  // MANDATORY TERMINAL DIVE ENDING (last 3-4 seconds!)
  { t: 31.00, dist: 268, yaw: -0.20, pitch: -0.04, roll: -0.05, fov: 40, trackX: 0.18, panBiasX: -16, panBiasY: -215, curve: 'whip' },
  { t: 32.00, dist: 280, yaw:  0.14, pitch: -0.02, roll:  0.03, fov: 42, trackX: 0.15, panBiasX:  -4, panBiasY: -218, curve: 'float' },
  { t: 33.00, dist: 690, yaw: -0.14, pitch:  0.12, roll: -0.02, fov: 43, trackX: 0.25, panBiasX:  10, panBiasY: -45, curve: 'snapOut' },
  { t: 34.00, dist: 790, yaw: -0.22, pitch:  0.16, roll: -0.03, fov: 44, trackX: 0.25, panBiasX:  10, panBiasY: -35, curve: 'float' },
];
