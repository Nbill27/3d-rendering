// ============================================================================
// CHAT PHONE LYRIC STUDIO - TIKTOK-PRO TEMPLATE (31.5s DEFAULT)
// Hand-author EVERY song's MESSAGES, CAMERA_SHOTS, and IMPACT_TIMES synced
// to THAT song's measured word timings. NEVER copy-paste another song's
// timestamps and NEVER generate MESSAGES with a repetitive loop!
//
// SCHEMA
//   META: title (contact name = SONG TITLE), artist, author (SONG TITLE CAPS),
//         duration, fps, width, height, totalFrames, bpm, beatPhase, outro.
//   MESSAGES[]: one chat bubble per lyric line.
//     num: '01'...  side: 'in' (lyrics ALWAYS arrive as incoming bubbles from
//       the song contact; the listener never "sings" an outgoing bubble).
//     tStart / tEnd: phrase window (measured from the reference video/audio).
//     text: the exact lyric line, verbatim, official spelling.
//     words: [{ w, t0, t1, hero? }] - one entry per sung word (a word entry
//       may hold two short words, e.g. "ora toto"). hero marks climax words
//       (gold flash while typing + 0.8s). Keep every word inside [tStart, tEnd].
//     readAt: when the double tick turns blue (tEnd + 0.2..1.0s).
//     replyTo (optional): { name, text } - a WhatsApp-style quote of an
//       earlier message; text MUST match that earlier message verbatim.
//   VOICE_NOTE: exactly ONE per video, on the hook line. { messageNum,
//     durationLabel, seed }. The hook line arrives as a voice-note bubble:
//     play button + waveform + the lyric typed under the waveform.
//   CAMERA_SHOTS[]: { t, focus ('wide' | 'msgN' | 'voice' | 'input'), scale,
//     curve ('float' | 'snapOut' | 'whip') }. Focus follows the active bubble;
//     wide = whole phone. One shot per line + intro/outro wide.
//   IMPACT_TIMES[]: { t, s } - subtle scale punch (s 1.01-1.05) on line
//     starts and hero words. NEVER pump on every beat (no jedag-jedug).
//
// QUALITY GATE v1.0 (run `node scripts/lint_choreography.mjs`):
//   - Verbatim lyrics in order (checked against assets/official_lyrics.txt)
//   - >= 6 hero words, >= 1 voice note (hook line), >= 1 reply quote
//   - Typing indicator 0.4-1.0s before each message; ticks delivered then read
//   - Bubbles fit: <= 3 text lines, never clipped by the phone frame
//   - Camera synced to line starts/heroes, no gap > 2.5s, varied scales
//   - Outro: song title typed into the input bar + send button
// ============================================================================

export const META = {
  title: 'Menungso Ora Toto',  // Contact name in the chat header = SONG TITLE
  artist: 'Tekomlaku',         // Artist, shown under the contact name
  author: 'MENUNGSO ORA TOTO', // Song title in CAPS (never a seller watermark)
  width: 1080,
  height: 1920,
  fps: 120,
  duration: 31.5,              // Default sweet spot: 28-40s (or user-requested duration)
  totalFrames: 3780,           // Math.round(duration * 120)
  bpm: 85.71,                  // Measured by scripts/extract_audio_beats.mjs
  beatPhase: 0.25,             // Measured by scripts/extract_audio_beats.mjs
  outro: {
    t0: 28.40,                 // Input bar starts typing the song title
    t1: 30.60,                 // Send button appears
    text: 'Menungso Ora Toto - Tekomlaku',
  },
  seed: 2027,
};

const w = (w, t0, t1, opts = {}) => ({ w, t0, t1, ...opts });

// 8 lyric lines, lines 2-9 of the song (line 1 is not sung in the clip).
export const MESSAGES = [
  {
    num: '01', side: 'in', tStart: 0.00, tEnd: 3.25, readAt: 3.65,
    text: 'Jare meh ngancani, malah ngeliyo ati',
    words: [
      w('Jare', 0.35, 0.80),
      w('meh ngancani', 0.85, 1.50),
      w('malah', 1.55, 2.05),
      w('ngeliyo', 2.15, 2.65),
      w('ati', 2.70, 3.10, { hero: true }),
    ],
  },
  {
    num: '02', side: 'in', tStart: 3.25, tEnd: 7.15, readAt: 7.55,
    text: 'Pas wingi kowe mblenjani janji',
    words: [
      w('Pas wingi', 3.25, 4.05),
      w('kowe', 4.10, 4.55),
      w('mblenjani', 4.60, 5.25),
      w('janji', 5.90, 6.80, { hero: true }),
    ],
  },
  {
    num: '03', side: 'in', tStart: 7.15, tEnd: 10.85, readAt: 11.25,
    text: 'Ra tak tangisi, jo meneh tak gondeli',
    words: [
      w('Ra tak tangisi', 7.15, 8.05),
      w('jo', 8.10, 8.40),
      w('meneh', 8.45, 8.95),
      w('tak', 9.05, 9.40),
      w('gondeli', 9.85, 10.45, { hero: true }),
    ],
  },
  {
    num: '04', side: 'in', tStart: 10.85, tEnd: 13.95, readAt: 14.35,
    text: 'Tak nei ati, ora ngerteni',
    words: [
      w('Tak', 11.15, 11.55),
      w('nei', 11.60, 12.00),
      w('ati', 12.05, 12.45),
      w('ora', 12.55, 12.95),
      w('ngerteni', 13.00, 13.70, { hero: true }),
    ],
  },
  {
    num: '05', side: 'in', tStart: 13.95, tEnd: 18.15, readAt: 18.55,
    text: 'Dasare kowe randue ati',
    words: [
      w('Dasare', 13.95, 14.65),
      w('kowe', 14.70, 15.30),
      w('randue', 15.35, 16.35, { hero: true }),
      w('ati', 16.40, 17.30, { hero: true }),
    ],
  },
  {
    num: '06', side: 'in', tStart: 18.15, tEnd: 21.85, readAt: 22.25,
    text: 'Aku ning kene mbok sepeleke',
    replyTo: { name: 'Menungso Ora Toto', text: 'Jare meh ngancani, malah ngeliyo ati' },
    words: [
      w('Aku', 18.45, 18.80),
      w('ning kene', 18.85, 19.40),
      w('mbok', 19.45, 19.85),
      w('sepeleke', 20.20, 21.30, { hero: true }),
    ],
  },
  {
    num: '07', side: 'in', tStart: 21.85, tEnd: 25.65, readAt: 26.05,
    text: 'Ra tau nggatheke aku sing meduleke',
    words: [
      w('Ra tau nggatheke', 21.85, 22.75),
      w('aku', 22.80, 23.20),
      w('sing', 23.25, 23.65),
      w('meduleke', 24.30, 25.30, { hero: true }),
    ],
  },
  {
    num: '08', side: 'in', tStart: 25.65, tEnd: 27.85, readAt: 28.25,
    text: 'Kowe kui ncen menungso ora toto',
    words: [
      w('Kowe kui', 25.65, 26.35),
      w('ncen', 26.40, 26.70),
      w('menungso', 26.75, 27.10),
      w('ora toto', 27.15, 27.70, { hero: true }),
    ],
  },
];

// Signature moment: the hook line arrives as a voice note, not a text bubble.
export const VOICE_NOTE = {
  messageNum: '08',            // hook line "Kowe kui ncen menungso ora toto"
  t0: 25.65,
  t1: 27.85,
  durationLabel: '0:02',
  seed: 7,                     // deterministic waveform bar heights
};

// Subtle 2D camera: focus follows the active bubble, wide at intro/outro.
export const CAMERA_SHOTS = [
  { t: 0.00,  focus: 'wide', scale: 0.82, curve: 'snapOut' },
  { t: 0.35,  focus: 'msg1', scale: 1.06, curve: 'float' },
  { t: 1.30,  focus: 'msg1', scale: 1.04, curve: 'float' },
  { t: 2.10,  focus: 'msg1', scale: 1.08, curve: 'float' },
  { t: 3.25,  focus: 'msg2', scale: 1.05, curve: 'float' },
  { t: 4.70,  focus: 'msg2', scale: 1.07, curve: 'float' },
  { t: 6.50,  focus: 'msg2', scale: 1.04, curve: 'float' },
  { t: 7.15,  focus: 'msg3', scale: 1.06, curve: 'float' },
  { t: 8.60,  focus: 'msg3', scale: 1.08, curve: 'float' },
  { t: 10.20, focus: 'wide', scale: 0.84, curve: 'snapOut' },
  { t: 10.85, focus: 'msg4', scale: 1.05, curve: 'float' },
  { t: 12.20, focus: 'msg4', scale: 1.07, curve: 'float' },
  { t: 13.95, focus: 'msg5', scale: 1.06, curve: 'float' },
  { t: 15.40, focus: 'msg5', scale: 1.09, curve: 'float' },
  { t: 17.00, focus: 'msg5', scale: 1.04, curve: 'float' },
  { t: 18.15, focus: 'msg6', scale: 1.06, curve: 'float' },
  { t: 19.90, focus: 'msg6', scale: 1.08, curve: 'float' },
  { t: 21.85, focus: 'msg7', scale: 1.05, curve: 'float' },
  { t: 23.30, focus: 'msg7', scale: 1.07, curve: 'float' },
  { t: 25.65, focus: 'voice', scale: 1.08, curve: 'float' },
  { t: 27.15, focus: 'voice', scale: 1.10, curve: 'whip' },
  { t: 28.40, focus: 'input', scale: 1.05, curve: 'whip' },
  { t: 30.60, focus: 'wide', scale: 0.84, curve: 'snapOut' },
  { t: 31.50, focus: 'wide', scale: 0.84, curve: 'float' },
];

// Subtle scale punches on line starts and hero words (never on every beat).
export const IMPACT_TIMES = [
  { t: 0.35,  s: 1.02 },
  { t: 2.70,  s: 1.03 },
  { t: 3.25,  s: 1.02 },
  { t: 5.90,  s: 1.04 },
  { t: 7.15,  s: 1.02 },
  { t: 9.85,  s: 1.03 },
  { t: 10.85, s: 1.02 },
  { t: 13.00, s: 1.03 },
  { t: 13.95, s: 1.02 },
  { t: 15.35, s: 1.04 },
  { t: 18.15, s: 1.02 },
  { t: 20.20, s: 1.03 },
  { t: 21.85, s: 1.02 },
  { t: 24.30, s: 1.04 },
  { t: 25.65, s: 1.03 },
  { t: 27.15, s: 1.05 },
  { t: 28.40, s: 1.02 },
];
