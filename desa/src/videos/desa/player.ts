// Blocky player model driven by the hero.png skin UVs (standard 64x64
// layout). Built in pixel units (1 px = 1/16 block), group scale 0.05625
// so the finished player is 1.8 blocks tall. Faces +z at yaw 0 (south);
// yaw degrees: 0 south, -90 west, 90 east, 180 north.
// The headset lives on the head overlay, `>_` on the torso overlay back,
// stripes on the arm overlays. All of that comes from the skin PNG, not
// from geometry, so a skin swap re-skins the whole character.
//
// BoxGeometry UV note: faces are px, nx, py, ny, pz, nz, 4 verts each in
// order (u0,v1), (u1,v1), (u0,v0), (u1,v0). The px/nx side faces read
// mirrored from outside, so their u is flipped here.
import * as THREE from "three";

const PX = 0.05625; // one skin pixel in block units

type Rect = { x: number; y: number; w: number; h: number };
type FaceRects = { px: Rect; nx: Rect; py: Rect; ny: Rect; pz: Rect; nz: Rect };

function remapBoxUVs(geo: THREE.BoxGeometry, r: FaceRects) {
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  const order: (keyof FaceRects)[] = ["px", "nx", "py", "ny", "pz", "nz"];
  order.forEach((face, fi) => {
    const rect = r[face];
    const flip = face === "px" || face === "nx";
    const u0 = rect.x / 64;
    const u1 = (rect.x + rect.w) / 64;
    const v1 = 1 - rect.y / 64;
    const v0 = 1 - (rect.y + rect.h) / 64;
    const us = flip ? [u1, u0, u1, u0] : [u0, u1, u0, u1];
    const vs = [v1, v1, v0, v0];
    for (let vi = 0; vi < 4; vi++) uv.setXY(fi * 4 + vi, us[vi], vs[vi]);
  });
}

function skinnedBox(
  w: number, h: number, d: number,
  base: FaceRects, overlay: FaceRects | null,
  mat: THREE.Material, overlayMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const baseGeo = new THREE.BoxGeometry(w, h, d);
  remapBoxUVs(baseGeo, base);
  g.add(new THREE.Mesh(baseGeo, mat));
  if (overlay) {
    // Overlay is 1 px larger in every dimension (0.5 px per side) so it
    // floats just clear of the base and never z-fights.
    const ovGeo = new THREE.BoxGeometry(w + 1, h + 1, d + 1);
    remapBoxUVs(ovGeo, overlay);
    g.add(new THREE.Mesh(ovGeo, overlayMat));
  }
  return g;
}

// Skin regions: [right, front, left, back] strip order per part, standard layout.
const HEAD: FaceRects = {
  px: { x: 16, y: 8, w: 8, h: 8 }, nx: { x: 0, y: 8, w: 8, h: 8 },
  py: { x: 8, y: 0, w: 8, h: 8 }, ny: { x: 16, y: 0, w: 8, h: 8 },
  pz: { x: 8, y: 8, w: 8, h: 8 }, nz: { x: 24, y: 8, w: 8, h: 8 },
};
const HEAD_OV: FaceRects = {
  px: { x: 48, y: 8, w: 8, h: 8 }, nx: { x: 32, y: 8, w: 8, h: 8 },
  py: { x: 40, y: 0, w: 8, h: 8 }, ny: { x: 48, y: 0, w: 8, h: 8 },
  pz: { x: 40, y: 8, w: 8, h: 8 }, nz: { x: 56, y: 8, w: 8, h: 8 },
};
const TORSO: FaceRects = {
  px: { x: 28, y: 20, w: 4, h: 12 }, nx: { x: 16, y: 20, w: 4, h: 12 },
  py: { x: 20, y: 16, w: 8, h: 4 }, ny: { x: 28, y: 16, w: 8, h: 4 },
  pz: { x: 20, y: 20, w: 8, h: 12 }, nz: { x: 32, y: 20, w: 8, h: 12 },
};
const TORSO_OV: FaceRects = {
  px: { x: 28, y: 36, w: 4, h: 12 }, nx: { x: 16, y: 36, w: 4, h: 12 },
  py: { x: 20, y: 32, w: 8, h: 4 }, ny: { x: 28, y: 32, w: 8, h: 4 },
  pz: { x: 20, y: 36, w: 8, h: 12 }, nz: { x: 32, y: 36, w: 8, h: 12 },
};
const ARM_R: FaceRects = {
  px: { x: 48, y: 20, w: 4, h: 12 }, nx: { x: 40, y: 20, w: 4, h: 12 },
  py: { x: 44, y: 16, w: 4, h: 4 }, ny: { x: 48, y: 16, w: 4, h: 4 },
  pz: { x: 44, y: 20, w: 4, h: 12 }, nz: { x: 52, y: 20, w: 4, h: 12 },
};
const ARM_R_OV: FaceRects = {
  px: { x: 48, y: 36, w: 4, h: 12 }, nx: { x: 40, y: 36, w: 4, h: 12 },
  py: { x: 44, y: 32, w: 4, h: 4 }, ny: { x: 48, y: 32, w: 4, h: 4 },
  pz: { x: 44, y: 36, w: 4, h: 12 }, nz: { x: 52, y: 36, w: 4, h: 12 },
};
const ARM_L: FaceRects = {
  px: { x: 40, y: 52, w: 4, h: 12 }, nx: { x: 32, y: 52, w: 4, h: 12 },
  py: { x: 36, y: 48, w: 4, h: 4 }, ny: { x: 40, y: 48, w: 4, h: 4 },
  pz: { x: 36, y: 52, w: 4, h: 12 }, nz: { x: 44, y: 52, w: 4, h: 12 },
};
const ARM_L_OV: FaceRects = {
  px: { x: 56, y: 52, w: 4, h: 12 }, nx: { x: 48, y: 52, w: 4, h: 12 },
  py: { x: 52, y: 48, w: 4, h: 4 }, ny: { x: 56, y: 48, w: 4, h: 4 },
  pz: { x: 52, y: 52, w: 4, h: 12 }, nz: { x: 60, y: 52, w: 4, h: 12 },
};
const LEG_R: FaceRects = {
  px: { x: 8, y: 20, w: 4, h: 12 }, nx: { x: 0, y: 20, w: 4, h: 12 },
  py: { x: 4, y: 16, w: 4, h: 4 }, ny: { x: 8, y: 16, w: 4, h: 4 },
  pz: { x: 4, y: 20, w: 4, h: 12 }, nz: { x: 12, y: 20, w: 4, h: 12 },
};
const LEG_R_OV: FaceRects = {
  px: { x: 8, y: 36, w: 4, h: 12 }, nx: { x: 0, y: 36, w: 4, h: 12 },
  py: { x: 4, y: 32, w: 4, h: 4 }, ny: { x: 8, y: 32, w: 4, h: 4 },
  pz: { x: 4, y: 36, w: 4, h: 12 }, nz: { x: 12, y: 36, w: 4, h: 12 },
};
const LEG_L: FaceRects = {
  px: { x: 24, y: 52, w: 4, h: 12 }, nx: { x: 16, y: 52, w: 4, h: 12 },
  py: { x: 20, y: 48, w: 4, h: 4 }, ny: { x: 24, y: 48, w: 4, h: 4 },
  pz: { x: 20, y: 52, w: 4, h: 12 }, nz: { x: 28, y: 52, w: 4, h: 12 },
};
const LEG_L_OV: FaceRects = {
  px: { x: 8, y: 52, w: 4, h: 12 }, nx: { x: 0, y: 52, w: 4, h: 12 },
  py: { x: 4, y: 48, w: 4, h: 4 }, ny: { x: 8, y: 48, w: 4, h: 4 },
  pz: { x: 4, y: 52, w: 4, h: 12 }, nz: { x: 12, y: 52, w: 4, h: 12 },
};

export type PlayerPoseName =
  | "idle" | "window" | "listen" | "decision" | "run" | "walk"
  | "kneel" | "asleep";

export type Player = {
  group: THREE.Group;
  head: THREE.Group;
  body: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  applyPose: (pose: PlayerPoseName, frame: number) => void;
};

export function createPlayer(skin: THREE.Texture): Player {
  const mat = new THREE.MeshStandardMaterial({ map: skin, roughness: 0.85, alphaTest: 0.5 });
  const ovMat = new THREE.MeshStandardMaterial({ map: skin, roughness: 0.85, alphaTest: 0.5 });

  const group = new THREE.Group();
  group.scale.setScalar(PX);
  group.name = "bara";

  const legL = new THREE.Group();
  legL.position.set(-2, 12, 0);
  const legLMesh = skinnedBox(4, 12, 4, LEG_L, LEG_L_OV, mat, ovMat);
  legLMesh.position.set(0, -6, 0);
  legL.add(legLMesh);
  const legR = new THREE.Group();
  legR.position.set(2, 12, 0);
  const legRMesh = skinnedBox(4, 12, 4, LEG_R, LEG_R_OV, mat, ovMat);
  legRMesh.position.set(0, -6, 0);
  legR.add(legRMesh);

  const body = new THREE.Group();
  body.position.set(0, 12, 0);
  const torsoMesh = skinnedBox(8, 12, 4, TORSO, TORSO_OV, mat, ovMat);
  torsoMesh.position.set(0, 6, 0);
  body.add(torsoMesh);

  const armL = new THREE.Group();
  armL.position.set(6, 22, 0);
  const armLMesh = skinnedBox(4, 12, 4, ARM_L, ARM_L_OV, mat, ovMat);
  armLMesh.position.set(0, -6, 0);
  armL.add(armLMesh);
  const armR = new THREE.Group();
  armR.position.set(-6, 22, 0);
  const armRMesh = skinnedBox(4, 12, 4, ARM_R, ARM_R_OV, mat, ovMat);
  armRMesh.position.set(0, -6, 0);
  armR.add(armRMesh);

  const head = new THREE.Group();
  head.position.set(0, 24, 0);
  const headMesh = skinnedBox(8, 8, 8, HEAD, HEAD_OV, mat, ovMat);
  headMesh.position.set(0, 4, 0);
  head.add(headMesh);

  group.add(legL, legR, body, armL, armR, head);

  const reset = () => {
    // Preserve the facing yaw set by the caller; only joints reset here.
    const yaw = group.rotation.y;
    for (const j of [head, body, armL, armR, legL, legR]) {
      j.rotation.set(0, 0, 0);
      j.position.y = j === head ? 24 : j === body ? 12 : j === legL || j === legR ? 12 : 22;
    }
    group.rotation.set(0, yaw, 0);
  };

  const applyPose = (pose: PlayerPoseName, frame: number) => {
    reset();
    const t = frame / 30;
    const bob = Math.sin(t * 2.2) * 0.35; // px, gentle idle breathing
    switch (pose) {
      case "idle":
        group.position.y = bob * PX;
        armL.rotation.z = -0.07;
        armR.rotation.z = 0.07;
        head.rotation.y = Math.sin(t * 0.5) * 0.15;
        break;
      case "walk": {
        const ph = frame * 0.32;
        legL.rotation.x = Math.sin(ph) * 0.55;
        legR.rotation.x = -Math.sin(ph) * 0.55;
        armL.rotation.x = -Math.sin(ph) * 0.45;
        armR.rotation.x = Math.sin(ph) * 0.45;
        group.position.y = Math.abs(Math.sin(ph)) * 0.6 * PX;
        break;
      }
      case "run": {
        const ph = frame * 0.55;
        legL.rotation.x = Math.sin(ph) * 0.95;
        legR.rotation.x = -Math.sin(ph) * 0.95;
        armL.rotation.x = -Math.sin(ph) * 0.8;
        armR.rotation.x = Math.sin(ph) * 0.8;
        armL.rotation.z = -0.25;
        armR.rotation.z = 0.25;
        body.rotation.x = 0.16;
        group.position.y = Math.abs(Math.sin(ph)) * 1.1 * PX;
        break;
      }
      case "window": // leaning on the sill, chin on hands, looking out
        body.rotation.x = 0.28;
        head.rotation.x = 0.12;
        armL.rotation.x = -1.15;
        armR.rotation.x = -1.15;
        armL.rotation.z = -0.15;
        armR.rotation.z = 0.15;
        head.rotation.y = Math.sin(t * 0.4) * 0.08;
        break;
      case "listen": // head turn toward the sound, one hand half raised
        head.rotation.y = 0.6;
        head.rotation.x = 0.08;
        armR.rotation.x = -0.55;
        armL.rotation.z = -0.07;
        armR.rotation.z = 0.07;
        group.position.y = bob * PX;
        break;
      case "decision": // lifts the headset to his ears, jaw set
        armR.rotation.x = -2.1;
        armR.rotation.z = 0.35;
        armL.rotation.x = -0.3;
        head.rotation.x = -0.08;
        body.rotation.x = 0.06;
        break;
      case "kneel": // one knee down, one hand out toward the kitten
        group.position.y = -4 * PX;
        legR.rotation.x = -1.5;
        legL.rotation.x = -0.25;
        body.rotation.x = 0.22;
        armR.rotation.x = -0.85;
        head.rotation.x = 0.18;
        armL.rotation.x = -0.2;
        break;
      case "asleep": // lying flat, head west (see DesaShort placement)
        group.rotation.z = Math.PI / 2;
        armL.rotation.z = -0.05;
        armR.rotation.z = 0.05;
        head.rotation.y = 0.1;
        break;
    }
  };

  return { group, head, body, armL, armR, legL, legR, applyPose };
}
