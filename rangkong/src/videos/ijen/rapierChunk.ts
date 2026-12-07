// Rapier physics prop for the production scene (fix-8, S10 only).
//
// One sulfur chunk (dodecahedron, convexHull collider) falls onto a short
// tilted slab next to the miner's work spot and rolls ~0.4 m before it
// settles. Fixed-step deterministic: on every update() the body is reset to
// its captured initial state and stepped exactly `localFrame` times with
// dt = 1/30, so the pose is a pure function of the frame (same method as
// remotion-tests-rapier, proven 2x identical sha256 at frame 60).
//
// WASM: `init()` from @dimforge/rapier3d-compat is called once from Ijen.tsx
// behind a delayRender handle (finish on resolve AND on reject, so a WASM
// failure never blocks the render). If RAPIER is not ready, `update()`
// returns false and the caller keeps the chunk in its static settled pose.
// The RAPIER world is created lazily on first use (after init resolves).
import * as THREE from "three";
import RAPIER, { init } from "@dimforge/rapier3d-compat";

export const RAPIER_DT = 1 / 30;

// ---- WASM init (called once from Ijen.tsx) ----
let rapierReady = false;
let rapierFailed = false;
/** Pre-warm the Rapier WASM. Resolves true when ready, false on failure (never throws). */
export async function warmRapier(): Promise<boolean> {
  if (rapierReady) return true;
  if (rapierFailed) return false;
  try {
    await init();
    rapierReady = true;
    return true;
  } catch {
    rapierFailed = true;
    return false;
  }
}
export const isRapierReady = (): boolean => rapierReady;

// ---- the chunk simulation ----
const CHUNK_START = { x: -5.2, y: 1.25, z: 5.6 };
const CHUNK_RADIUS = 0.35;
const SLAB_TILT = 0.26; // ~15 deg about Z: the slab descends toward +X, so the chunk rolls +X

/** The chunk's settled pose (used when Rapier is not ready: static fallback). */
export const CHUNK_SETTLED = { x: -4.75, y: 0.35, z: 5.6, rx: 0.4, ry: 0.9, rz: 0.3 };

export class RapierChunk {
  private world: RAPIER.World | null = null;
  private body: RAPIER.RigidBody | null = null;
  private initial: { t: { x: number; y: number; z: number }; r: { x: number; y: number; z: number; w: number } } | null = null;

  /** Create the world + bodies. Returns false if Rapier is not ready. */
  ensure(): boolean {
    if (this.world) return true;
    if (!rapierReady) return false;
    const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
    world.timestep = RAPIER_DT;
    // Fixed ground (the crater floor, y = 0).
    const groundBody = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(0, -0.1, 0));
    world.createCollider(RAPIER.ColliderDesc.cuboid(20, 0.1, 20), groundBody);
    // Fixed tilted slab (the chunk rolls down it). Centre (-5.2, 0.35, 5.6),
    // 1.2 m long, 0.6 m wide, 0.15 m thick, tilted 15 deg about Z.
    const slabBody = world.createRigidBody(
      RAPIER.RigidBodyDesc.fixed().setTranslation(-5.2, 0.35, 5.6).setRotation({ x: 0, y: 0, z: Math.sin(SLAB_TILT / 2), w: Math.cos(SLAB_TILT / 2) }),
    );
    world.createCollider(RAPIER.ColliderDesc.cuboid(0.6, 0.075, 0.3), slabBody);
    // Dynamic chunk (dodecahedron, convexHull collider per the brief).
    const body = world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic().setTranslation(CHUNK_START.x, CHUNK_START.y, CHUNK_START.z).setRotation({ x: 0.2, y: 0.4, z: 0.1, w: 0.9 }),
    );
    const geo = new THREE.DodecahedronGeometry(CHUNK_RADIUS, 0);
    const verts = geo.attributes.position.array as Float32Array;
    let collider: RAPIER.ColliderDesc;
    try {
      collider = RAPIER.ColliderDesc.convexHull(verts) ?? RAPIER.ColliderDesc.ball(CHUNK_RADIUS);
    } catch {
      collider = RAPIER.ColliderDesc.ball(CHUNK_RADIUS);
    }
    collider.setRestitution(0.25);
    collider.setFriction(0.9);
    world.createCollider(collider, body);
    this.world = world;
    this.body = body;
    const t = body.translation(), r = body.rotation();
    this.initial = {
      t: { x: t.x, y: t.y, z: t.z },
      r: { x: r.x, y: r.y, z: r.z, w: r.w },
    };
    return true;
  }

  /**
   * Simulate to `localFrame` (frames since the shot started) and return the
   * chunk's pose. Returns null if Rapier is not ready (caller uses the
   * static settled pose).
   */
  pose(localFrame: number): { x: number; y: number; z: number; rx: number; ry: number; rz: number; rw: number } | null {
    if (!this.ensure() || !this.world || !this.body || !this.initial) return null;
    const s = this.initial;
    this.body.setTranslation(s.t, true);
    this.body.setRotation(s.r, true);
    this.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    this.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
    const steps = Math.max(0, Math.floor(localFrame));
    for (let i = 0; i < steps; i++) this.world.step();
    const t = this.body.translation(), r = this.body.rotation();
    return { x: t.x, y: t.y, z: t.z, rx: r.x, ry: r.y, rz: r.z, rw: r.w };
  }
}
