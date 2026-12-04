// ============================================================================
// VS CODE LYRIC STUDIO — "MENUNGSO ORA TOTO" (Tekomlaku)
// Hand-authored choreography for the 27.9s verse clip (0.0-27.85s sung + 3.6s
// Terminal Dive outro, total 31.5s @ 120fps = 3780 frames).
//
// Lyrics + phrase timings are the MEASURED ground truth from the reference
// TikTok video's own on-screen karaoke highlight (see ~/workspace/PROJECT_JAWA/LYRICS.md).
// CORRECTION vs the first rough note: line 1 "Aku sing gemati, aku sing
// nresnani" is NEVER highlighted in the clip — verified at 10fps from t=0.0s,
// line 2 is already bright in the very first frame. The clip sings lines 2-9
// only (8 lyric lines), confirmed by LRCLIB synced-lyrics verse structure.
// faster-whisper hallucinates on this track ("Penguin"), so Whisper word
// timings were NOT used — words are distributed inside each measured phrase
// window. Official lyrics: assets/official_lyrics.txt (8 lines, 45 words).
//
// Look: calm "One Dark Pro" (darkFx 1.0, darkDesat 0.0, camBold 1.0, dark
// status bar) with FULL-COLOR One Dark syntax, same as WIRO. Camera: calm
// float + snapOut, macro dist 228-258, one zolly on the "toto" climax.
// Branding: META.author = song title "MENUNGSO ORA TOTO", never a seller watermark.
// ============================================================================

export const META = {
  title: 'menungso-ora-toto.ts',
  artist: 'Tekomlaku',
  author: 'MENUNGSO ORA TOTO',
  brandTab: 'tekomlaku.ts',
  fnName: 'menungsoOraToto',
  width: 1080,
  height: 1920,
  fps: 120,
  duration: 31.5,
  totalFrames: 3780,
  bpm: 85.71,
  beatPhase: 0.25,
  gitBumpAt: 24.30,
  errorTimes: [4.20, 25.90],
  clearErrorAt: 29.60,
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
  moodShift: [26.5, 29.5],
  flareWindow: [26.8, 27.15, 27.85, 28.4],
  highlightWord: 'toto',
  highlightAt: 27.50,
  // ── Look knobs ──
  blurAmount: 1.40,
  monitorFx: 1.0,
  darkFx: 1.0,
  darkDesat: 0.0,
  camBold: 1.0,
  // ── Editor scroll ──
  scrollKeepRow: 14,
  seed: 2027,
};

// One Dark Pro Syntax Palette — FULL COLOR, never monochrome
export const PALETTE = {
  kw: '#c678dd',       // violet keywords (async, function, if, await, return, const)
  fn: '#61afef',       // sky-blue functions
  obj: '#e06c75',      // soft red objects / pronouns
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
  { indent: 2, icon: 'TS', iconCol: '#2dd4bf', name: 'janji.d.ts', col: '#64748b' },
  { indent: 1, icon: '{}', iconCol: '#fb923c', name: 'package.json', col: '#64748b' },
  { indent: 1, icon: 'M↓', iconCol: '#61afef', name: 'README.md', col: '#64748b' },
];

export const TERMINAL_LOGS = [
  { t0: 4.20,  t1: 4.65,  prefix: 'warn  ', pCol: '#fbbf24', text: 'ln 3: ts(6133): wingi kowe', col: '#cbd5e1' },
  { t0: 25.90, t1: 26.35, prefix: 'error ', pCol: '#ff4d6d', text: 'ln 9: menungso ora toto', col: '#fca5a5' },
  { t0: 28.40, t1: 29.30, prefix: '~/jawa → ', pCol: '#2dd4bf', text: 'bun run menungso-ora-toto.ts', col: '#ffffff' },
  { t0: 29.50, t1: 30.10, prefix: '✓ ', pCol: '#34d399', text: 'done — 0 errors', col: '#34d399' },
];

export const IMPACT_TIMES = [
  { t: 0.35,  s: 1.05 },
  { t: 2.70,  s: 1.15 },
  { t: 3.25,  s: 1.20 },
  { t: 4.20,  s: 1.10 },
  { t: 5.90,  s: 1.25 },
  { t: 7.15,  s: 1.20 },
  { t: 9.85,  s: 1.30 },
  { t: 10.85, s: 1.15 },
  { t: 13.00, s: 1.20 },
  { t: 13.95, s: 1.25 },
  { t: 15.35, s: 1.35 },
  { t: 18.15, s: 1.20 },
  { t: 20.20, s: 1.30 },
  { t: 21.85, s: 1.20 },
  { t: 24.30, s: 1.35 },
  { t: 25.65, s: 1.30 },
  { t: 27.15, s: 1.50 },
  { t: 28.40, s: 1.15 },
];

export const ERROR_GLITCH_WINDOWS = [
  { t0: 4.20,  t1: 4.40,  strength: 0.80 },
  { t0: 25.90, t1: 26.10, strength: 0.80 },
  { t0: 28.40, t1: 28.62, strength: 0.90 }, // Terminal execution glitch!
];

export const RACK_FOCUS_WINDOWS = [
  { t0: 0.00,  t1: 0.55,  shift: 58.0, mode: 'intro' },
  { t0: 10.85, t1: 11.85, shift: 64.0 },
  { t0: 21.85, t1: 22.85, shift: 60.0 },
  { t0: 30.50, t1: 31.50, shift: 62.0, mode: 'outro' },
];

const tok = (text, color, t0, t1, opts = {}) => ({ text, color, t0, t1, ...opts });

// Phrase windows (measured from the reference karaoke highlight, 10fps):
// L2: 0.00-3.25 | L3: 3.25-7.15 | L4: 7.15-10.85 | L5: 10.85-13.95
// L6: 13.95-18.15 | L7: 18.15-21.85 | L8: 21.85-25.65 | L9: 25.65-27.85
export const LINES = [
  {
    num: '01', indent: 0, cursorColor: '#ff6b35',
    tokens: [
      tok('async ', 'kw', 0.00, 0.10),
      tok('function ', 'kw', 0.10, 0.20),
      tok('menungsoOraToto', 'fn', 0.20, 0.28, { hero: 0.95 }),
      tok('() ', 'brGold', 0.28, 0.32),
      tok('{', 'brViolet', 0.32, 0.35),
    ],
  },
  {
    num: '02', indent: 2, cursorColor: '#fbbf24',
    tokens: [
      tok('jare', 'obj', 0.35, 0.80),
      tok('.', 'punct', 0.80, 0.85),
      tok('mehNgancani', 'fn', 0.85, 1.50),
      tok('(', 'brGold', 1.50, 1.55),
      tok('malah', 'orange', 1.55, 2.05),
      tok(', ', 'punct', 2.05, 2.15),
      tok('ngeliyo', 'fn', 2.15, 2.65),
      tok('.', 'punct', 2.65, 2.70),
      tok('ati', 'danger', 2.70, 3.10, { hero: 1.25 }),
      tok(');', 'brGold', 3.10, 3.25),
    ],
  },
  {
    num: '03', indent: 2, cursorColor: '#fb7185',
    ghostText: { colStart: 24, text: '"janji");', tGhostStart: 5.35, tAccept: 5.90 },
    tokens: [
      tok('pasWingi', 'fn', 3.25, 4.05),
      tok('(', 'brGold', 4.05, 4.10),
      tok('kowe', 'obj', 4.10, 4.55),
      tok('.', 'punct', 4.55, 4.60),
      tok('mblenjani', 'fn', 4.60, 5.25),
      tok('(', 'brGold', 5.25, 5.30),
      tok('"janji"', 'strGold', 5.90, 6.80, { hero: 1.30, snapIn: true, selectAt: 6.00, selectUntil: 6.80, selectCol: '#2dd4bf' }),
      tok(');', 'brGold', 6.80, 7.15),
    ],
  },
  {
    num: '04', indent: 2, cursorColor: '#2dd4bf',
    ghostText: { colStart: 27, text: '"gondeli");', tGhostStart: 9.50, tAccept: 9.85 },
    tokens: [
      tok('raTakTangisi', 'fn', 7.15, 8.05),
      tok('(', 'brGold', 8.05, 8.10),
      tok('jo', 'obj', 8.10, 8.40),
      tok('.', 'punct', 8.40, 8.45),
      tok('meneh', 'fn', 8.45, 8.95),
      tok(', ', 'punct', 8.95, 9.05),
      tok('tak', 'obj', 9.05, 9.40),
      tok('.', 'punct', 9.40, 9.45),
      tok('"gondeli"', 'strGold', 9.85, 10.45, { hero: 1.28, snapIn: true, selectAt: 9.85, selectUntil: 10.45, selectCol: '#2dd4bf' }),
      tok(');', 'brGold', 10.45, 10.85),
    ],
  },
  { num: '05', blank: true, indent: 0, tokens: [] },
  {
    num: '06', indent: 2, cursorColor: '#34d399',
    tooltip: { colStart: 21, text: 'ngerteni: ', typeText: '"ora ati"', t0: 12.90, t1: 13.95, borderCol: '#2dd4bf', typeCol: '#fb7185' },
    tokens: [
      tok('if ', 'kw', 10.85, 11.10),
      tok('(', 'brGold', 11.10, 11.15),
      tok('tak', 'obj', 11.15, 11.55),
      tok('.', 'punct', 11.55, 11.60),
      tok('nei', 'fn', 11.60, 12.00),
      tok('(', 'brGold', 12.00, 12.05),
      tok('ati', 'orange', 12.05, 12.45),
      tok(', ', 'punct', 12.45, 12.55),
      tok('ora', 'obj', 12.55, 12.95),
      tok('.', 'punct', 12.95, 13.00),
      tok('ngerteni', 'fn', 13.00, 13.70, { hero: 1.20, selectAt: 13.10, selectUntil: 13.70, selectCol: '#2dd4bf' }),
      tok(')) {', 'brGold', 13.70, 13.95),
    ],
  },
  {
    num: '07', indent: 4, cursorColor: '#fbbf24',
    squiggle: { startChar: 12, endChar: 18, tStart: 15.35, color: '#ff4d6d' },
    badge: { text: '⊗ randue', tStart: 16.70, color: '#ff4d6d' },
    tokens: [
      tok('dasare', 'obj', 13.95, 14.65),
      tok('.', 'punct', 14.65, 14.70),
      tok('kowe', 'fn', 14.70, 15.30),
      tok('(', 'brGold', 15.30, 15.35),
      tok('randue', 'danger', 15.35, 16.35, { hero: 1.35, selectAt: 15.45, selectUntil: 16.35, selectCol: '#2dd4bf' }),
      tok('.', 'punct', 16.35, 16.40),
      tok('ati', 'strGold', 16.40, 17.30, { hero: 1.42 }),
      tok(');', 'brGold', 17.30, 18.15),
    ],
  },
  {
    num: '08', indent: 4, cursorColor: '#2dd4bf',
    autocomplete: {
      anchorChar: 24,
      tOpen: 19.95,
      tSelect: 20.05,
      tAccept: 20.20,
      items: [
        { kind: 'ƒ', color: '#fbbf24', label: 'mbok.sepeleke', sig: 'Memory' },
        { kind: '□', color: '#2dd4bf', label: 'aku.ning', sig: 'Echo' },
        { kind: '◇', color: '#fb7185', label: 'kene.mbok', sig: 'boolean' },
      ],
    },
    tokens: [
      tok('await ', 'kw', 18.15, 18.45),
      tok('aku', 'obj', 18.45, 18.80),
      tok('.', 'punct', 18.80, 18.85),
      tok('ningKene', 'fn', 18.85, 19.40),
      tok('(', 'brGold', 19.40, 19.45),
      tok('mbok', 'orange', 19.45, 19.85),
      tok('.', 'punct', 19.85, 19.90),
      tok('sepeleke', 'fn', 20.20, 21.30, { hero: 1.30, snapIn: true, selectAt: 20.30, selectUntil: 21.30, selectCol: '#2dd4bf' }),
      tok(');', 'brGold', 21.30, 21.85),
    ],
  },
  {
    num: '09', indent: 4, cursorColor: '#fb7185',
    liveReplace: {
      colStart: 24,
      oldText: '"ngerteni"',
      oldColor: 'orange',
      tOldStart: 23.70,
      tOldEnd: 24.00,
      tSelectStart: 24.05,
      tReplaceAt: 24.30,
    },
    tokens: [
      tok('raTauNggatheke', 'fn', 21.85, 22.75),
      tok('(', 'brGold', 22.75, 22.80),
      tok('aku', 'obj', 22.80, 23.20),
      tok('.', 'punct', 23.20, 23.25),
      tok('sing', 'fn', 23.25, 23.65),
      tok('(', 'brGold', 23.65, 23.70),
      tok('"meduleke"', 'strGreen', 24.30, 25.30, { hero: 1.42, snapIn: true, selectAt: 24.40, selectUntil: 25.30, selectCol: '#2dd4bf' }),
      tok('));', 'brGold', 25.30, 25.65),
    ],
  },
  {
    num: '10', indent: 4, cursorColor: '#ff4d6d',
    tooltip: { colStart: 20, text: 'toto: ', typeText: '"ora toto"', t0: 26.70, t1: 27.85, borderCol: '#fbbf24', typeCol: '#fbbf24' },
    tokens: [
      tok('koweKui', 'fn', 25.65, 26.35),
      tok('(', 'brGold', 26.35, 26.40),
      tok('ncen', 'orange', 26.40, 26.70),
      tok('.', 'punct', 26.70, 26.75),
      tok('menungso', 'fn', 26.75, 27.10),
      tok('(', 'brGold', 27.10, 27.15),
      tok('"ora toto"', 'strGold', 27.15, 27.70, { hero: 1.50 }),
      tok('");', 'brGold', 27.70, 27.85),
    ],
  },
  {
    num: '11', indent: 2, cursorColor: '#fbbf24',
    tokens: [
      tok('}', 'brViolet', 27.90, 28.05),
    ],
  },
  {
    num: '12', indent: 0, cursorColor: '#ff6b35',
    tokens: [
      tok('}', 'brViolet', 28.05, 28.20),
    ],
  },
];

// Calm camera: mostly float + snapOut, macro dist 228-258, gentle yaw,
// one zolly on the "toto" climax, wide flyover breather at 10.20,
// IntelliSense pullback at 19.90, Terminal Dive at 28.40.
export const CAMERA_SHOTS = [
  { t: 0.00,  dist: 760, yaw: -0.30, pitch:  0.16, roll: -0.05, fov: 44, trackX: 0.28, panBiasX:  16, panBiasY: -40, curve: 'snapOut' },
  { t: 0.35,  dist: 250, yaw: -0.36, pitch: -0.04, roll: -0.08, fov: 40, trackX: 0.94, panBiasX:  16, panBiasY:   4, curve: 'float' },
  { t: 1.30,  dist: 228, yaw:  0.30, pitch: -0.05, roll:  0.07, fov: 44, trackX: 0.95, panBiasX:  14, panBiasY:   2, curve: 'float' },
  { t: 2.10,  dist: 255, yaw: -0.28, pitch:  0.03, roll: -0.07, fov: 41, trackX: 0.93, panBiasX:  20, panBiasY:   0, curve: 'float' },
  { t: 3.25,  dist: 232, yaw:  0.34, pitch: -0.06, roll:  0.08, fov: 45, trackX: 0.94, panBiasX:  12, panBiasY:   4, curve: 'float' },
  { t: 4.70,  dist: 248, yaw: -0.22, pitch: -0.02, roll: -0.09, fov: 40, trackX: 0.92, panBiasX:  18, panBiasY:   2, curve: 'float' },
  { t: 6.50,  dist: 240, yaw:  0.26, pitch: -0.04, roll:  0.06, fov: 42, trackX: 0.95, panBiasX:  16, panBiasY:   0, curve: 'float' },
  { t: 7.15,  dist: 258, yaw: -0.32, pitch:  0.04, roll: -0.08, fov: 41, trackX: 0.93, panBiasX:  22, panBiasY:  -4, curve: 'float' },
  { t: 8.60,  dist: 244, yaw:  0.28, pitch: -0.03, roll:  0.07, fov: 43, trackX: 0.94, panBiasX:  14, panBiasY:   2, curve: 'float' },
  { t: 10.20, dist: 560, yaw:  0.20, pitch:  0.14, roll:  0.04, fov: 42, trackX: 0.40, panBiasX:   0, panBiasY: -24, curve: 'snapOut' },
  { t: 10.85, dist: 252, yaw: -0.30, pitch: -0.03, roll: -0.07, fov: 40, trackX: 0.94, panBiasX:  14, panBiasY:   2, curve: 'float' },
  { t: 12.20, dist: 238, yaw:  0.34, pitch: -0.05, roll:  0.08, fov: 44, trackX: 0.95, panBiasX:  18, panBiasY:   4, curve: 'float' },
  { t: 13.95, dist: 246, yaw: -0.36, pitch:  0.02, roll: -0.09, fov: 41, trackX: 0.93, panBiasX:  12, panBiasY:   0, curve: 'float' },
  { t: 15.40, dist: 254, yaw:  0.30, pitch: -0.04, roll:  0.06, fov: 42, trackX: 0.94, panBiasX:  20, panBiasY:   2, curve: 'float' },
  { t: 17.00, dist: 230, yaw: -0.24, pitch: -0.06, roll: -0.08, fov: 45, trackX: 0.95, panBiasX:  16, panBiasY:   4, curve: 'float' },
  { t: 18.15, dist: 248, yaw:  0.32, pitch:  0.03, roll:  0.07, fov: 40, trackX: 0.93, panBiasX:  14, panBiasY:   0, curve: 'float' },
  { t: 19.90, dist: 365, yaw: -0.22, pitch:  0.04, roll: -0.04, fov: 42, trackX: 0.78, panBiasX:  26, panBiasY: -34, curve: 'float' },
  { t: 21.85, dist: 242, yaw: -0.34, pitch: -0.05, roll: -0.09, fov: 41, trackX: 0.94, panBiasX:  18, panBiasY:   2, curve: 'float' },
  { t: 23.30, dist: 256, yaw:  0.28, pitch:  0.02, roll:  0.08, fov: 43, trackX: 0.93, panBiasX:  12, panBiasY:  -2, curve: 'float' },
  { t: 25.65, dist: 236, yaw: -0.30, pitch: -0.04, roll: -0.06, fov: 44, trackX: 0.95, panBiasX:  22, panBiasY:   4, curve: 'float' },
  { t: 27.15, dist: 222, yaw:  0.26, pitch: -0.07, roll:  0.07, fov: 47, trackX: 0.96, panBiasX:  16, panBiasY:   6, curve: 'zolly' },
  // MANDATORY TERMINAL DIVE ENDING (last 3-4 seconds!)
  { t: 28.40, dist: 268, yaw: -0.20, pitch: -0.04, roll: -0.05, fov: 40, trackX: 0.18, panBiasX: -16, panBiasY: -215, curve: 'whip' },
  { t: 29.50, dist: 280, yaw:  0.14, pitch: -0.02, roll:  0.03, fov: 42, trackX: 0.15, panBiasX:  -4, panBiasY: -218, curve: 'float' },
  { t: 30.50, dist: 690, yaw: -0.14, pitch:  0.12, roll: -0.02, fov: 43, trackX: 0.25, panBiasX:  10, panBiasY: -45, curve: 'snapOut' },
  { t: 31.50, dist: 790, yaw: -0.22, pitch:  0.16, roll: -0.03, fov: 44, trackX: 0.25, panBiasX:  10, panBiasY: -35, curve: 'float' },
];
