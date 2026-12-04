# JAWA VS Code Lyric Video — Contact Sheet QA

Project: `~/workspace/PROJECT_JAWA_VSCODE/` — "Menungso Ora Toto" by Tekomlaku.
Skill: vscode_lyric_studio v1.4.0. Choreography: `choreography.js` (31.5s, 3780 frames @120fps).
Linter: `lint_choreography.mjs` — **ALL QUALITY GATES PASSED, 0 errors, 0 warnings**
(final run after fix round 2, 2026-12-04).

Ground truth: measured phrase timings from the reference TikTok's own on-screen
karaoke highlight (see `~/workspace/PROJECT_JAWA/LYRICS.md`). **8 lyric lines
(lines 2–9) sung in the clip; line 1 is never highlighted and is NOT in the video.**

## Scores (self-QA bar: avg 8.0, minimum 7.5)

| # | Time | Moment | Score | Notes |
|---|------|--------|-------|-------|
| 1 | 0.3s | Intro wide | 8 | "async function menungsoOraToto()", titlebar "menungso-ora-toto.ts — MENUNGSO ORA TOTO", tab "tekomlaku.ts", breadcrumbs; left tab slightly edge-clipped mid dive-in (transient) |
| 2 | 2.9s | Hero "ati" | 8.5 | Sharp, red hero bloom, gold caret flare |
| 3 | 6.2s | Ghost text "janji" | 9 | Gold "janji" in cyan selection box, pink caret; crisp |
| 4 | 10.1s | Ghost text "gondeli" | 9 | Full context: 3 prior lines + "gondeli" in selection box; sharp |
| 5 | 13.3s | Tooltip "ngerteni" | 8.5 | Tooltip pill 'ngerteni: "ora ati"' fully visible (fixed in round 1) |
| 6 | 16.8s | Squiggle + badge "randue" | 8 | Red squiggle under "randue", pill "⊗ randue" fully visible; hero "randue" half off left edge at this exact moment (transient camera position) |
| 7 | 20.35s | Autocomplete "sepeleke" | 8.5 | Dropdown with all 3 items visible (mbok.sepeleke highlighted / aku.ning / kene.mbok), badge above |
| 8 | 24.5s | LiveReplace "meduleke" | 8.5 | Green '"meduleke"' replacing orange '"ngerteni"', selection box on token |
| 9 | 27.3s | Hero "toto" + tooltip | 8.5 | Tooltip pill 'toto: "ora toto"' fully visible (fixed in round 2); hero mid-type with pink flare |
| 10 | 28.8s | Terminal Dive mid-whip | 7.5 | Mid-transition blur + right-edge clip of long terminal lines (same as WIRO's accepted frame); sharpens by 29.8s |
| 11 | 29.8s | Terminal done | 8 | "✓ done — 0 errors" visible; warn/error/bun-run lines legible, right ends clipped like WIRO |
| 12 | 31.0s | Outro wide | 8.5 | Full code + all 4 terminal lines readable, status bar "MENUNGSO ORA TOTO" + "86 BPM" |

Average 8.4, minimum 7.5. **QA bar met.**

## Fix rounds

Fix round 1 (tooltips off-screen left):
- Tooltip #1 'tak: "nei ati"' (colStart 4) was invisible at 13.3s: the macro camera
  is centred on the hero token (~col 21), so col 4 is far off the left edge.
  Moved to colStart 21 over the hero token 'ngerteni', text 'ngerteni: "ora ati"'.
  Verified at 13.3s: pill fully visible. Score 8.5.
- Tooltip #2 'kowe: "kui ncen"' (colStart 0) was invisible at 27.3s for the same
  reason. Moved to colStart 22 over the hero token '"ora toto"', text
  'toto: "ora toto"'. Pill appeared but was clipped at the right edge
  (see fix round 2).

Fix round 2 (tooltip #2 right-edge clip):
- Tooltip #2 at colStart 22: pill left edge ~x700, width ~470px, right end cut
  ('toto: "ora t...'). Moved to colStart 20 (over the end of 'menungso',
  just left of the hero string). Verified at 27.3s: pill 'toto: "ora toto"'
  fully visible with margin. Score 8.5.
- Linter re-run after each fix round: 0 errors, 0 warnings.

## Notes
- No console/WebGL errors during any capture run.
- Pure #000000 OLED void confirmed; full-color One Dark syntax throughout.
- Terminal "bun run menungso-ora-toto.ts" (30 chars) is longer than WIRO's
  "bun run wiro.ts"; its right end is clipped during the dive hold, exactly like
  WIRO's warn/error lines were — but the full line is readable in the outro
  wide shot (31.0s). Accepted; shortening the command would lose the song-title
  branding.
- Wide shots (intro/outro) are intentionally mostly black void with the monitor
  small; matches the skill's own hero frames and WIRO.
- Tooltip placement rule learned: a tooltip's colStart must sit inside the
  macro camera's visible column window at its display time (roughly the hero
  token's columns), not at the line's start.
