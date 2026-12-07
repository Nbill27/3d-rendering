// Assemble the full soundtrack + SFX in CI, after the 20 picture-only chunks are rendered.
// Run from the project root:  node assemble-audio.mjs [chunks-dir]
//   1. soundtrack(ROOT, story) -> out/mix.wav  (voice + own music + beds + beat sfx, full duration)
//   2. merge chunks/*/events.json -> planSfx() -> savePlan() -> out/sfx-plan.json
//   3. mixSfx(mix.wav, voice/voice.mp3, plan, out/final.wav)
// The workflow then muxes the concatenated picture with out/final.wav.
// Signatures used (from the scripts themselves):
//   soundtrack(ROOT, story)            audio/soundtrack.mjs, returns path to out/mix.wav
//   planSfx(events, { placeJump })     audio/sfx-plan.mjs, events = [{ kind, key, at, cam?, name?, text? }]
//   savePlan(root, plan)               audio/sfx-plan.mjs, writes out/sfx-plan.json
//   mixSfx(base, voiceFile, plan, outWav)  audio/sfx-mix.mjs, returns outWav
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { soundtrack } from './audio/soundtrack.mjs'
import { planSfx, savePlan } from './audio/sfx-plan.mjs'
import { mixSfx } from './audio/sfx-mix.mjs'

const ROOT = path.dirname(fileURLToPath(import.meta.url))
const story = JSON.parse(fs.readFileSync(path.join(ROOT, 'story.json'), 'utf8'))
const chunksDir = path.resolve(process.argv[2] ?? 'chunks')

const base = await soundtrack(ROOT, story)
console.log('base soundtrack:', base)

const events = []
const dirs = fs.existsSync(chunksDir) ? fs.readdirSync(chunksDir).sort() : []
for (const d of dirs) {
  const f = path.join(chunksDir, d, 'events.json')
  if (!fs.existsSync(f)) { console.log(`no events.json in ${d}, skipping`); continue }
  const ev = JSON.parse(fs.readFileSync(f, 'utf8'))
  console.log(`${d}: ${ev.length} events`)
  events.push(...ev)
}
console.log(`merged ${events.length} events from ${dirs.length} chunk dirs`)
const plan = planSfx(events)
savePlan(ROOT, plan)
console.log(`sfx plan: ${plan.length} sounds -> out/sfx-plan.json`)
const voice = path.join(ROOT, 'voice', 'voice.mp3')
const finalWav = mixSfx(base, fs.existsSync(voice) ? voice : null, plan, path.join(ROOT, 'out', 'final.wav'))
console.log('final audio:', finalWav)
