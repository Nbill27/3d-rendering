// Camera rig: given a frame, returns camera position / look target / fov
// from per-shot keys in shots.json, plus figure placements per shot.
// Moves (hold/drift/push/pull/orbit/pan/tilt/track/reveal) are all eased
// lerps between `from` and `to`; the move name documents intent, the rig
// treats them the same. Cameras never sit inside a block: every key in
// shots.json was checked against the W0 shells (see the _w0_changes note).
import shotsData from "./shots.json";
import * as THREE from "three";

export type Vec3 = [number, number, number];

export type FigurePlacement = {
  pos: Vec3;
  moveTo?: Vec3;
  yaw: number;
  pose: string;
};

export type ShotFigures = {
  bara?: FigurePlacement;
  cat?: FigurePlacement;
  villagers?: (FigurePlacement & { robe: string })[];
  bowl?: boolean;
};

export type Shot = {
  id: string;
  beat: string;
  start: number;
  end: number;
  camera: {
    fov: number;
    fovTo?: number;
    from: { pos: Vec3; look: Vec3 };
    to: { pos: Vec3; look: Vec3 };
    move: string;
  };
  figures: ShotFigures;
};

export const SHOTS = (shotsData as unknown as { shots: Shot[] }).shots;
export const TOTAL_FRAMES = 1800;
export const ENDCARD_START = 1689;

export function shotAt(frame: number): Shot {
  const s = SHOTS.find((sh) => frame >= sh.start && frame <= sh.end);
  return s ?? SHOTS[SHOTS.length - 1];
}

const easeInOut = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

export type CameraState = {
  position: THREE.Vector3;
  lookAt: THREE.Vector3;
  fov: number;
};

export function cameraAt(frame: number): CameraState {
  const shot = shotAt(frame);
  const span = Math.max(1, shot.end - shot.start);
  const local = Math.min(1, Math.max(0, (frame - shot.start) / span));
  const e = shot.camera.move === "hold" ? 0 : easeInOut(local);
  return {
    position: new THREE.Vector3(...lerp3(shot.camera.from.pos, shot.camera.to.pos, e)),
    lookAt: new THREE.Vector3(...lerp3(shot.camera.from.look, shot.camera.to.look, e)),
    fov: lerp(shot.camera.fov, shot.camera.fovTo ?? shot.camera.fov, e),
  };
}

// Figure placement for the frame: `moveTo` lerps the figure across its shot
// (used by the S06 run and the S08 step). Returns a fresh object per call.
export function figuresAt(frame: number): ShotFigures {
  const shot = shotAt(frame);
  const span = Math.max(1, shot.end - shot.start);
  const local = Math.min(1, Math.max(0, (frame - shot.start) / span));
  const e = easeInOut(local);
  const move = <T extends FigurePlacement>(f: T): T =>
    f.moveTo ? { ...f, pos: lerp3(f.pos, f.moveTo, e) } : f;
  const out: ShotFigures = {};
  if (shot.figures.bara) out.bara = move(shot.figures.bara);
  if (shot.figures.cat) out.cat = move(shot.figures.cat);
  if (shot.figures.villagers) out.villagers = shot.figures.villagers.map(move);
  if (shot.figures.bowl) out.bowl = true;
  return out;
}
