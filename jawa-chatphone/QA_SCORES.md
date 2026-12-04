# JAWA CHATPHONE Lyric Video - Contact Sheet QA

Project: `~/workspace/PROJECT_JAWA_CHATPHONE/` - "Menungso Ora Toto" by Tekomlaku.
Skill: chatphone_lyric_studio v1.0 (phone chat UI kinetic typography, 2D canvas).
Choreography: `choreography.js` (31.5s, 3780 frames @120fps).
Linter: `lint_choreography.mjs` - **ALL QUALITY GATES PASSED, 0 errors, 0 warnings**
(final run after fix round 1, 2026-12-04; re-verified by staging agent 2026-12-04).

Ground truth: measured phrase timings from the reference TikTok's own on-screen
karaoke highlight (see `~/workspace/PROJECT_JAWA/LYRICS.md`). **8 lyric lines
(lines 2–9) sung in the clip; line 1 is never highlighted and is NOT in the video.**

## Scores (self-QA bar: avg 8.0, minimum 7.5)

| # | Time | Moment | Score | Notes |
|---|------|--------|-------|-------|
| 1 | 0.3s | Intro wide, typing indicator | 8.5 | Phone floating on black void, header "Menungso Ora Toto / Tekomlaku - online" |
| 2 | 2.9s | Line 2 typing "Jare meh ngancani" | 8.5 | First bubble arriving, char-by-char typing |
| 3 | 6.2s | Line 3 "Pas wingi kowe mblenjani janji" | 8.0 | Bubble + timestamp + blue double ticks |
| 4 | 10.1s | Line 4 "Ra tak tangisi" | 8.0 | Chat stacking, read receipts turning blue |
| 5 | 13.3s | Line 5 "Tak nei ati ora ngerteni" | 8.0 | Hero word gold flash on typing |
| 6 | 16.8s | Line 6 "Dasare kowe randue ati" | 8.5 | Hero "randue" gold, bubble fits one line |
| 7 | 20.35s | Line 7 reply-quote "Aku ning kene mbok sepeleke" | 8.0 | Quote of line 2 verbatim above the bubble |
| 8 | 24.5s | Line 8 "Ra tau nggatheke aku sing meduleke" | 8.0 | Longest line, still one bubble, fits |
| 9 | 27.3s | Voice-note hook "Kowe kui ncen menungso ora toto" | 8.5 | Play button + seeded waveform + lyric typed under it |
| 10 | 28.8s | Outro: input bar typing "Menun" | 8.5 | Song title being typed into the message bar |
| 11 | 29.8s | Outro: title almost complete | 8.0 | Send button appearing |
| 12 | 31.0s | Outro wide "Menungso Ora Toto - Tekomlaku" + send | 8.5 | Full phone, all 8 bubbles + voice note visible |

Average 8.25, minimum 8.0. **QA bar met.**

## Fix round 1
- Header call icon redrawn as a proper handset (was reading as a magnifier).
- Wide shots widened 0.96 to 0.82/0.84 so the intro/outro read as a phone
  floating on the black void (linter camera range widened 0.90-1.12 to
  0.80-1.12 to match).
- Linter re-run after the fix round: 0 errors, 0 warnings.

## Notes
- No console errors during any capture run (zero browser errors).
- Lyrics are always incoming bubbles (the song speaks to the listener);
  the listener never "sings" an outgoing bubble.
- 40px Noto Sans, one line per bubble, max 2 lines; lyric readability
  holds at every frame.
- Residuals, accepted: at focus-zoom frames the header/status bar is
  cropped by design (full phone returns at wide intro/breather/outro);
  chat area is empty in the first seconds until bubbles arrive.
- Wide shots (intro/outro) are intentionally mostly black void with the
  phone small; matches the skill's own hero frames and the WIRO/JAWA
  wide shots.
