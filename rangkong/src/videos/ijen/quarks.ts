// Quarks sparks for the production fire field (HYBRID, fix-8).
//
// Verdict after two tuning rounds in remotion-tests-quarks (frame 78):
//   round 1 (startSize 0.14-0.26, rate 220-280): the flames read as a
//     string of BEADS, not tongues; the visible stream died at ~0.5 m.
//   round 2 (startSize 0.30-0.50, SizeOverLife to 1.4x): the flames read as
//     three solid WHITE BLOBS (additive overlap saturates), still only the
//     bottom 30% of the frame, no tongue shape, no blue taper, no S-curve.
//   Both rounds were deterministic (2x identical sha256) and the banding
//   was gone, but a particle stream of radial-gradient billboards cannot
//   draw the smooth painted tongue the sprite flameTongue does. So:
//   - TONGUES stay sprite (paint.ts flameTongue + world.ts flickerFlames).
//   - QUARKS supplies SPARKS (bright dots rising from the fire) + the
//     smoke haze is already sprite-based. Sparks are what particles do
//     best: discrete bright points, no continuous shape needed.
// Determinism (same method as the test, proven 2x identical sha256):
//   seeded mulberry32 (SEED 20261206) patches global Math.random, the
//   spark system is rebuilt from scratch per frame, simulated from the
//   shot's start frame to f with fixed dt 1/30, then Math.random is
//   restored. The system is a pure function of (shotStart, f).
import * as THREE from "three";
import {
  ApplyForce,
  BatchedRenderer,
  ColorOverLife,
  ColorRange,
  ConeEmitter,
  ConstantValue,
  EmitterMode,
  Gradient,
  IntervalValue,
  ParticleSystem,
  RenderMode,
  SizeOverLife,
  Bezier,
  PiecewiseBezier,
  Vector3 as QVector3,
  Vector4 as QVector4,
} from "three.quarks";

const SEED = 20261206;
const DT = 1 / 30;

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

function sparkTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.25, "rgba(255,255,255,0.9)");
  g.addColorStop(0.55, "rgba(255,255,255,0.35)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** One spark system over the fire field (centre x,z, height of the vent). */
function makeSparks(x: number, z: number): ParticleSystem {
  const system = new ParticleSystem({
    material: new THREE.MeshBasicMaterial({
      map: sparkTexture(),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      color: new THREE.Color(0xbfefff),
    }),
    renderMode: RenderMode.BillBoard,
    duration: 10,
    looping: true,
    prewarm: false,
    shape: new ConeEmitter({ radius: 0.18, angle: 0.35, mode: EmitterMode.Random }),
    emissionOverTime: new ConstantValue(26),
    startLife: new IntervalValue(0.45, 0.9),
    startSpeed: new IntervalValue(2.4, 4.4),
    startSize: new IntervalValue(0.08, 0.16),
    startColor: new ColorRange(
      new QVector4(0.8, 0.95, 1, 1),
      new QVector4(0.4, 0.75, 1, 1),
    ),
    behaviors: [
      new ColorOverLife(
        new Gradient(
          [
            [new QVector3(0.85, 0.97, 1), 0],
            [new QVector3(0.2, 0.5, 1), 1],
          ],
          [
            [1, 0],
            [0.9, 0.7],
            [0, 1],
          ],
        ),
      ),
      new SizeOverLife(
        new PiecewiseBezier([[new Bezier(1.0, 0.9, 0.6, 0.3), 0]]),
      ),
      // Gravity: sparks arc and fall.
      new ApplyForce(new QVector3(0, -1, 0), new ConstantValue(3.2)),
    ],
  });
  system.emitter.position.set(x, 0.15, z);
  return system;
}

/**
 * Deterministic quarks sparks for the fire field. Owns one BatchedRenderer
 * (added to the world root once) and rebuilds the spark system from scratch
 * on every update() call, simulating from the shot's start frame to f.
 * If anything throws, `update` returns false and the caller keeps the scene
 * without sparks (never breaks the render).
 */
export class QuarksSparks {
  private renderer: BatchedRenderer;
  private system: ParticleSystem | null = null;
  private disabled = false;

  constructor(root: THREE.Object3D) {
    this.renderer = new BatchedRenderer();
    root.add(this.renderer);
  }

  /** Step the sparks to absolute frame f (shotStart = first frame of the shot). Returns false on any error. */
  update(f: number, shotStart: number, x: number, z: number): boolean {
    if (this.disabled) return false;
    try {
      const restore = installSeededRandom(SEED);
      try {
        if (this.system) {
          this.renderer.deleteSystem(this.system);
          const oldEmitter = this.system.emitter;
          if (oldEmitter.parent) oldEmitter.parent.remove(oldEmitter);
          this.system.dispose();
          this.system = null;
        }
        const system = makeSparks(x, z);
        this.renderer.addSystem(system);
        // The emitter must be in the Scene before update() or the system
        // is disposed by the renderer. The BatchedRenderer is in the root;
        // the emitter is added to the same root via the renderer's parent.
        const parent = this.renderer.parent;
        if (parent) parent.add(system.emitter);
        const steps = Math.max(0, f - shotStart);
        for (let i = 0; i < steps; i++) this.renderer.update(DT);
        this.system = system;
        return true;
      } finally {
        restore();
      }
    } catch {
      this.disabled = true;
      return false;
    }
  }

  setVisible(v: boolean): void {
    this.renderer.visible = v;
  }
}
