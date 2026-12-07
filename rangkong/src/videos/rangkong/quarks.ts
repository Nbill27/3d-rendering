// Quarks golden motes for the Rangkong forest (pollen / light dust drifting
// in the morning sun shafts). Adapted from the Ijen QuarksSparks (blue fire
// sparks): same deterministic method, warm gold palette instead of blue.
// Determinism: seeded mulberry32 (SEED 20261207) patches global Math.random,
// the system is rebuilt from scratch per frame, simulated from the shot's
// start frame to f with fixed dt 1/30, then Math.random is restored. The
// system is a pure function of (shotStart, f).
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

const SEED = 20261207;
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

/** One golden mote system over the fig tree clearing (centre x, y, z). */
function makeMotes(x: number, y: number, z: number): ParticleSystem {
  const system = new ParticleSystem({
    material: new THREE.MeshBasicMaterial({
      map: sparkTexture(),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      color: new THREE.Color(0xffe6a8),
    }),
    renderMode: RenderMode.BillBoard,
    duration: 10,
    looping: true,
    prewarm: false,
    shape: new ConeEmitter({ radius: 1.6, angle: 0.6, mode: EmitterMode.Random }),
    // WORLDFIX ROUND 2: smaller (was 0.05-0.15 m: a mote drifting near the
    // camera read as a big soft yellow blob, S03/S10). Dust, not balloons.
    emissionOverTime: new ConstantValue(36),
    startLife: new IntervalValue(2.0, 4.0),
    startSpeed: new IntervalValue(0.1, 0.35),
    startSize: new IntervalValue(0.04, 0.1),
    startColor: new ColorRange(
      new QVector4(1, 0.9, 0.6, 1),
      new QVector4(1, 0.75, 0.4, 1),
    ),
    behaviors: [
      new ColorOverLife(
        new Gradient(
          [
            [new QVector3(1, 0.9, 0.55), 0],
            [new QVector3(1, 0.7, 0.3), 1],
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
      // Motes drift slowly upward in the warm morning air, almost weightless.
      new ApplyForce(new QVector3(0, 1, 0), new ConstantValue(0.12)),
    ],
  });
  system.emitter.position.set(x, y, z);
  return system;
}

/**
 * Deterministic quarks golden motes over the forest clearing. Owns one
 * BatchedRenderer (added to the world root once) and rebuilds the mote
 * system from scratch on every update() call, simulating from the shot's
 * start frame to f. If anything throws, `update` returns false and the
 * caller keeps the scene without motes (never breaks the render).
 */
export class QuarksMotes {
  private renderer: BatchedRenderer;
  private system: ParticleSystem | null = null;
  private disabled = false;

  constructor(root: THREE.Object3D) {
    this.renderer = new BatchedRenderer();
    root.add(this.renderer);
  }

  /** Step the motes to absolute frame f (shotStart = first frame of the shot). Returns false on any error. */
  update(f: number, shotStart: number, x: number, y: number, z: number): boolean {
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
        const system = makeMotes(x, y, z);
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
