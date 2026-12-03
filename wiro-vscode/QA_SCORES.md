# WIRO VS Code Lyric Video — Contact Sheet QA

Project: `~/workspace/PROJECT_WIRO_VSCODE/` — "Wiro" by Rocka March ft. Pace Ghema.
Skill: vscode_lyric_studio v1.4.0. Choreography: `choreography.js` (34.0s, 4080 frames @120fps).
Linter: `lint_choreography.mjs` — **ALL QUALITY GATES PASSED, 0 errors, 0 warnings**
(final run after fix round 2, 2026-12-03 13:52 WIB).

## Scores (self-QA bar: every still 8, minimum 7.5)

| # | Time | Moment | Score | Notes |
|---|------|--------|-------|-------|
| 1 | 0.3s | Intro wide | 8 | "async function wiro()", titlebar "wiro.ts — WIRO", tab "rocka-march.ts", breadcrumbs; left tab slightly edge-clipped mid dive-in (transient) |
| 2 | 1.5s | Hero "fell" | 8.5 | Sharp, hero bloom, teal caret flare |
| 3 | 3.9s | Squiggle + selection "kill" | 8.5 | Cyan selection box, red squiggle crisp, RGB subpixel lattice visible |
| 4 | 7.2s | Ghost text "moment" | 8.5 | Glowing cyan selection, hero bloom |
| 5 | 9.5s | Tooltip "disini" | 8 | Tooltip "hati: 'disini'" readable |
| 6 | 12.0s | Ghost text "calling" mid-type | 7.5 | Partial word mid-typing is normal; readable |
| 7 | 16.3s | Autocomplete | 9 | All 3 items visible (yang.lain / ko.gandeng highlighted / saat.ko), not clipped |
| 8 | 18.8s | LiveReplace "kosong" | 8 | '"fine"' swapped to '"kosong"' visible; earlier lines intact |
| 9 | 22.5s | Tooltip "kosong" | 8 | Tooltip "janji: kosong" readable |
| 10 | 26.4s | Squiggle "kosong" | 8 | Red squiggle crisp under the token |
| 11 | 31.5s | Terminal Dive mid-whip | 7.5 | Mid-transition blur, expected; sharpens by 32.7s (verified 8.5) |
| 12 | 33.5s | Outro wide | 9 | Full code + all 4 terminal lines readable, status bar "@WIRO" + "84 BPM" |

Average 8.3, minimum 7.5. **QA bar met.**

## Fix rounds

Fix round 1 (badge + terminal clipping):
- Badge pill '⊗ error: ko kill' clipped at right edge at 4.55s; shortened to '⊗ ko kill', still clipped ("⊗ ko ki").
- Terminal "✓ done — 0 errors" clipped to "0 err" at 32.8s; dive hold pulled back (dist 248→268, panBiasX -28→-16), still clipped to "0 erro".

Fix round 2 (final):
- Badge shortened to '⊗ kill' + camera shot 4.70s yaw -0.38→-0.22. Verified at 4.55s: pill "⊗ kill" fully visible with right border in frame. Score 9.
- Second badge removed (was '⊗ warning: tong kosong', clipped at 26.75s); squiggle on phrase 12 kept. Badge quota still met (1 badge, linter requires >= 1).
- Terminal "done" log moved earlier (32.05–32.65s) + dive hold dist 280, panBiasX -4; whip shot dist 268, panBiasX -16. Verified at 32.7s: "✓ done — 0 errors" fully readable. Score 8.5.
- Linter re-run after each fix round: 0 errors, 0 warnings.

## Notes
- No console/WebGL errors during any capture run.
- Pure #000000 OLED void confirmed; full-color One Dark syntax throughout.
- Badge visibility window is short by design (appears 4.35s, camera moves to next line at 4.70s); pill is fully readable inside that window.
- Wide shots (intro/outro) are intentionally mostly black void with the monitor small; matches the skill's own hero frames.
