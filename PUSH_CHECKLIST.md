# PUSH CHECKLIST - Candi Sukuh FULL RENDER (branch `remotion-candisukuh`)

Staging: `~/workspace/candisukuh-render-staging/` (verified READY, see RENDER_CHECKLIST.md).
Branch head before push: 8821d5d (fix4 stills workflow).
Target: https://github.com/Nbill27/3d-rendering, EXISTING branch `remotion-candisukuh`.
Method: browser web upload (VM direct push is not available; gh CLI is not logged in).
Rule: GitHub web upload commits ONE directory per upload; a multi-directory
commit splits into several commits with the same message (harmless).
Max ~21.5 MB per commit (Orangutan lesson).

## Commit plan (in order, workflow LAST)

1. **Audio parts 00-06** (10,374,756 bytes) -> path `candisukuh/audio/`
   Files: `candisukuh/audio/final_mix.wav.b64.part00` .. `part06`
   Message: "Candi Sukuh full render: audio parts 00-06"
2. **Audio parts 07-12** (8,313,304 bytes) -> path `candisukuh/audio/`
   Files: `candisukuh/audio/final_mix.wav.b64.part07` .. `part12`
   Message: "Candi Sukuh full render: audio parts 07-12"
3. **Source** (375,369 bytes, REPLACES the stills-era files on the branch)
   -> path `candisukuh/src/` (whole directory, all 14 files)
   Message: "Candi Sukuh full render: final source (fix4, debug props removed)"
4. **Scripts + fonts + configs** (small; split per directory if the UI requires it)
   - `candisukuh/scripts/assemble.py` -> `candisukuh/scripts/`
   - `candisukuh/public/fonts/Anton-Regular.ttf.b64`,
     `ArchivoBlack-Regular.ttf.b64`, `Poppins-ExtraBold.ttf.b64` -> `candisukuh/public/fonts/`
   - `candisukuh/eslint.config.mjs`, `package.json`, `package-lock.json`,
     `remotion.config.ts`, `tsconfig.json` -> `candisukuh/`
   - `RENDER_CHECKLIST.md`, `PUSH_CHECKLIST.md` (this file) -> repo root (docs)
   Message: "Candi Sukuh full render: assemble script, fonts, configs, docs"
5. **Workflow LAST** (triggers the run) -> path `.github/workflows/`
   File: `.github/workflows/render-candisukuh-remotion.yml`
   Message: "Candi Sukuh full render workflow (15 parallel)"

## After pushing

- Watch the run "Render CandiSukuhShort (15 parallel)" until it SUCCEEDS (15/15
  jobs + assemble). The run page can show stale "In progress" while already
  succeeded: hard-refresh / fully reload the run page and check job completion
  timestamps, or verify via the unauthenticated GitHub API, before concluding.
- Download the `FINAL_CANDISUKUH` artifact via the browser, verify size/sha256
  if the run page publishes a digest, and place it where the coordinator can
  reach it. Then re-dispatch the coordinator for: karaoke burn (ffmpeg,
  Poppins ExtraBold), 1fps sweep, sync check 8/8, lite version,
  FINAL_VERIFY_REPORT.md, delivery of final + lite.
- Do NOT upload to YouTube and do NOT create an upload cron from this step;
  the parent handles upload after delivery. Target upload Mon 2026-12-07 08:00 WIB.
