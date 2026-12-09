// Dust motes in the fort courtyard sunlight (S08/S16/S18) + golden spice
// dust above the S08 treaty table. three.quarks 0.16.0 (already a dependency
// of this project, proven in the Ijen test QuarksFire.tsx).
//
// DETERMINISM (three_quarks skill): three.quarks has NO seed API. Every
// random draw flows through the global Math.random() (value generators,
// emitter shapes, TurbulenceField.timeOffset, SimplexNoise table). So:
//   1. Math.random is patched with a seeded mulberry32 PRNG (SEED below)
//      for the whole construction + simulation block.
//   2. The block is re-seeded at the start of every update() call, the
//      systems are restarted, and re-simulated from frame 0 to f at fixed
//      dt = 1/30. The block is idempotent no matter how often React calls
//      update() for the same frame (Remotion stills re-mount per frame).
//   3. The original Math.random is restored after the block.
// Emission is gated per shot (courtyard dust only S08/S16/S18, spice dust
// only S08); other shots simulate with emission 0, so no particles show.
// The BatchedRenderer + emitters are added to the R3F scene (passed into
// World.update), never to world.root: the emitter must sit inside a
// THREE.Scene before update() is called, or quarks disposes the system.
// Particle meshes are put on the NOINK layer (ink.ts) so the ink pass
// never outlines them; they are effect cards, like smoke and clouds.
// Motion in screen px: a 0.03 m mote at 3-5 m from the camera is ~15 px;
// drift is ~0.05 m/s, about 10-20 px/s, a slow visible float, not a blur.
import * as THREE from "three";
import {
  ApplyForce,
  BatchedRenderer,
  Bezier,
  ColorOverLife,
  ColorRange,
  ConeEmitter,
  ConstantValue,
  EmitterMode,
  Gradient,
  IntervalValue,
  ParticleSystem,
  PiecewiseBezier,
  RenderMode,
  SizeOverLife,
  SphereEmitter,
  TurbulenceField,
  Vector3 as QVector3,
  Vector4 as QVector4,
} from "three.quarks";
import { NOINK } from "./ink";

const SEED = 20261209;
const DT = 1 / 30;

/** Deterministic PRNG (mulberry32), same recipe as the proven Ijen test. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function installSeededRandom(seed: number): () => void {
  const original = Math.random;
  Math.random = mulberry32(seed);
  return () => {
    Math.random = original;
  };
}

/** Soft round mote sprite, drawn from code (radial gradient, no image). */
function dustTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.4, "rgba(255,255,255,0.6)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** One shared material for both dust systems (one batch). Warm sunlight
 *  white; per-particle colour comes from startColor. NormalBlending
 *  (smoke-like, not fire): the motes must read as dust in the light,
 *  never as glowing sparks. */
function dustMaterial(): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    map: dustTexture(),
    transparent: true,
    blending: THREE.NormalBlending,
    depthWrite: false,
  });
}

/** Courtyard dust: motes floating in the sunbeam inside the fort, filling
 *  the empty air above the courtyard floor in S08/S16/S18. Volume emitter
 *  (sphere r 2.0) centred between the desk and the north wall, slow drift,
 *  long life so the volume is full from the first second of each shot. */
function makeCourtyardDust(): ParticleSystem {
  const system = new ParticleSystem({
    material: dustMaterial(),
    renderMode: RenderMode.BillBoard,
    duration: 12,
    looping: true,
    prewarm: false,
    shape: new SphereEmitter({ radius: 2.0, mode: EmitterMode.Random }),
    // Round 1e: 22 read as snow in S08/S18 (too dense). 15 keeps the
    // courtyard dust visible without snowing.
    // Round 1f: 15 STILL read as snow in S18 (1e QA, white dots over
    // the sky and the dark desk). 7/s, smaller motes (0.012-0.028 m),
    // warmer colour (more amber, less white) and lower alpha peak
    // (0.10), so the motes read as dust in a sunbeam, not snowfall.
    emissionOverTime: new ConstantValue(7),
    startLife: new IntervalValue(5, 8),
    startSpeed: new IntervalValue(0.02, 0.08),
    startSize: new IntervalValue(0.012, 0.028),
    startColor: new ColorRange(
      new QVector4(1.0, 0.88, 0.65, 1),
      new QVector4(0.9, 0.78, 0.55, 1),
    ),
    behaviors: [
      new ColorOverLife(
        new Gradient(
          [
            [new QVector3(1.0, 0.88, 0.65), 0],
            [new QVector3(1.0, 0.88, 0.65), 1],
          ],
          [
            [0, 0],
            [0.5, 0.1],
            [0.5, 0.7],
            [0, 1],
          ],
        ),
      ),
      new SizeOverLife(
        new PiecewiseBezier([[new Bezier(0.8, 1.0, 1.1, 1.0), 0]]),
      ),
      new ApplyForce(new QVector3(0, 1, 0), new ConstantValue(0.01)),
      new TurbulenceField(
        new QVector3(0.4, 0.4, 0.4),
        1,
        new QVector3(0.05, 0.05, 0.05),
        new QVector3(0.8, 0.8, 0.8),
      ),
    ],
  });
  system.emitter.position.set(0, 1.4, 0.5);
  return system;
}

/** Spice dust: golden motes rising slowly above the S08 treaty table,
 *  as if the treaty papers had just been shuffled and the spice sacks
 *  opened. Small cone over the documents, short life, warm gold. */
function makeSpiceDust(): ParticleSystem {
  const system = new ParticleSystem({
    material: dustMaterial(),
    renderMode: RenderMode.BillBoard,
    duration: 12,
    looping: true,
    prewarm: false,
    shape: new ConeEmitter({ radius: 0.35, angle: 0.25, mode: EmitterMode.Random }),
    emissionOverTime: new ConstantValue(10),
    startLife: new IntervalValue(2, 3.5),
    startSpeed: new IntervalValue(0.05, 0.12),
    startSize: new IntervalValue(0.015, 0.03),
    startColor: new ColorRange(
      new QVector4(0.9, 0.7, 0.35, 1),
      new QVector4(0.75, 0.55, 0.25, 1),
    ),
    behaviors: [
      new ColorOverLife(
        new Gradient(
          [
            [new QVector3(0.9, 0.7, 0.35), 0],
            [new QVector3(0.85, 0.65, 0.3), 1],
          ],
          [
            [0, 0],
            [0.6, 0.2],
            [0.6, 0.7],
            [0, 1],
          ],
        ),
      ),
      new SizeOverLife(
        new PiecewiseBezier([[new Bezier(0.9, 1.1, 1.2, 1.0), 0]]),
      ),
      new ApplyForce(new QVector3(0, 1, 0), new ConstantValue(0.03)),
    ],
  });
  system.emitter.position.set(0, 1.15, -0.1);
  return system;
}

/** Owns the two dust systems and their BatchedRenderer. Built once (in
 *  the seeded block), re-simulated deterministically on every update. */
export class Dust {
  private batched: BatchedRenderer | null = null;
  private courtyard: ParticleSystem | null = null;
  private spice: ParticleSystem | null = null;
  private built = false;

  /** Attach the renderer + emitters to the R3F scene (first call only).
   *  Must run inside the seeded block: construction consumes Math.random
   *  (TurbulenceField timeOffset, SimplexNoise table). */
  ensure(scene: THREE.Scene): void {
    if (this.built) return;
    this.built = true;
    this.batched = new BatchedRenderer();
    scene.add(this.batched);
    this.courtyard = makeCourtyardDust();
    this.spice = makeSpiceDust();
    this.batched.addSystem(this.courtyard);
    this.batched.addSystem(this.spice);
    scene.add(this.courtyard.emitter);
    scene.add(this.spice.emitter);
    // Effect cards never take ink outlines (ink.ts NOINK contract).
    this.batched.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.layers.set(NOINK);
    });
  }

  /** Deterministic dust state for shot `id` at frame `f`: re-seed, build
   *  once (inside the seeded block: construction consumes Math.random),
   *  set per-shot emission, restart both systems, simulate 0 -> f at
   *  fixed dt. Idempotent for the same (id, f) no matter how often called.
   *  `scene` is the R3F scene passed into World.update. */
  update(id: number, f: number, scene: THREE.Scene): void {
    const restore = installSeededRandom(SEED);
    try {
      this.ensure(scene);
      if (!this.batched || !this.courtyard || !this.spice) return;
      // Fix 1b: the courtyard dust is OFF in S18. The white motes read
      // as snow over the grey sky in the S18 still (the comment at
      // lines 113-119 already records that 15 and 22 read as snow there);
      // S08/S16 keep it (battle dust).
      const courtyardOn = id === 8 || id === 16;
      const spiceOn = id === 8;
      this.courtyard.emissionOverTime = new ConstantValue(courtyardOn ? 7 : 0);
      this.spice.emissionOverTime = new ConstantValue(spiceOn ? 10 : 0);
      this.courtyard.restart();
      this.spice.restart();
      for (let i = 0; i < f; i++) this.batched.update(DT);
      // Safety net: a batch built later still lands on NOINK.
      this.batched.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) o.layers.set(NOINK);
      });
    } finally {
      restore();
    }
  }
}
