// Small blocky tabby kitten, built from code (no skin PNG). Body, head
// with ears, tail, 4 legs; orange/brown stripes drawn from code as thin
// proud boxes. Faces +z at yaw 0 (south), same convention as the player.
import * as THREE from "three";

export type CatPoseName = "sit" | "tremble" | "walk" | "sleep";

export type Cat = {
  group: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  tail: THREE.Group;
  legFL: THREE.Group;
  legFR: THREE.Group;
  legBL: THREE.Group;
  legBR: THREE.Group;
  applyPose: (pose: CatPoseName, frame: number) => void;
};

const FUR = 0xd88a3d;
const FUR_DARK = 0x8a5a26;
const CREAM = 0xe8c89a;
const EYE = 0x1e2a1e;

export function createCat(): Cat {
  const fur = new THREE.MeshStandardMaterial({ color: FUR, roughness: 0.9 });
  const dark = new THREE.MeshStandardMaterial({ color: FUR_DARK, roughness: 0.9 });
  const cream = new THREE.MeshStandardMaterial({ color: CREAM, roughness: 0.9 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: EYE, roughness: 0.4 });

  const group = new THREE.Group();
  group.name = "kitten";

  const body = new THREE.Group();
  body.position.set(0, 0.3, 0);
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.3, 0.55), fur);
  body.add(torso);
  const belly = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.5), cream);
  belly.position.set(0, -0.1, 0);
  body.add(belly);
  // Back stripes: thin dark boxes standing proud of the fur.
  for (const z of [-0.16, 0.0, 0.16]) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.06, 0.07), dark);
    stripe.position.set(0, 0.12, z);
    body.add(stripe);
  }

  const head = new THREE.Group();
  head.position.set(0, 0.42, 0.32);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.24), fur);
  head.add(skull);
  const earL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.1, 0.05), fur);
  earL.position.set(-0.09, 0.17, 0);
  head.add(earL);
  const earR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.1, 0.05), fur);
  earR.position.set(0.09, 0.17, 0);
  head.add(earR);
  const earTipL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.04, 0.05), dark);
  earTipL.position.set(-0.09, 0.22, 0);
  head.add(earTipL);
  const earTipR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.04, 0.05), dark);
  earTipR.position.set(0.09, 0.22, 0);
  head.add(earTipR);
  // Eyes: bright dark boxes proud of the face so they catch the lamplight.
  for (const x of [-0.07, 0.07]) {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, 0.02), eyeMat);
    eye.position.set(x, 0.02, 0.13);
    head.add(eye);
  }
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.02), dark);
  nose.position.set(0, -0.06, 0.13);
  head.add(nose);
  body.add(head);

  const tail = new THREE.Group();
  tail.position.set(0, 0.38, -0.28);
  const tailMesh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.42), fur);
  tailMesh.position.set(0, 0.06, -0.2);
  tail.add(tailMesh);
  const tailTip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.1), dark);
  tailTip.position.set(0, 0.14, -0.4);
  tail.add(tailTip);
  body.add(tail);

  const mkLeg = (x: number, z: number) => {
    const g = new THREE.Group();
    g.position.set(x, 0.15, z);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.15, 0.09), fur);
    m.position.set(0, -0.075, 0);
    g.add(m);
    group.add(g);
    return g;
  };
  const legFL = mkLeg(-0.09, 0.2);
  const legFR = mkLeg(0.09, 0.2);
  const legBL = mkLeg(-0.09, -0.2);
  const legBR = mkLeg(0.09, -0.2);

  group.add(body);

  const reset = () => {
    body.rotation.set(0, 0, 0);
    body.position.set(0, 0.3, 0);
    head.rotation.set(0, 0, 0);
    head.position.set(0, 0.42, 0.32);
    tail.rotation.set(0, 0, 0);
    for (const l of [legFL, legFR, legBL, legBR]) {
      l.rotation.set(0, 0, 0);
      l.scale.set(1, 1, 1);
      l.visible = true;
    }
  };

  const applyPose = (pose: CatPoseName, frame: number) => {
    reset();
    const t = frame / 30;
    switch (pose) {
      case "sit":
        body.rotation.x = -0.55;
        body.position.set(0, 0.22, -0.05);
        head.rotation.x = 0.45;
        tail.rotation.y = 0.45; // curled beside the body, not sticking out
        tail.rotation.x = 0.25;
        legFL.rotation.x = -0.5;
        legFR.rotation.x = -0.5;
        break;
      case "tremble": {
        // Crouch low, ears back, small rapid jitter (the scared idle).
        // Tail TUCKED down along the ground: raised (rotation.x 0.3) it
        // stuck up behind the head and read as a horn from the S09 camera.
        body.position.set(0, 0.22, 0);
        body.rotation.x = 0.12;
        head.rotation.x = -0.35; // ears back reads as flattened
        head.position.y = 0.38;
        const j = Math.sin(frame * 1.9) * 0.008;
        group.position.x += j;
        group.position.z += Math.cos(frame * 1.7) * 0.006;
        tail.rotation.x = -0.45;
        tail.rotation.y = Math.sin(t * 3) * 0.2;
        break;
      }
      case "walk": {
        const ph = frame * 0.5;
        legFL.rotation.x = Math.sin(ph) * 0.6;
        legBR.rotation.x = Math.sin(ph) * 0.6;
        legFR.rotation.x = -Math.sin(ph) * 0.6;
        legBL.rotation.x = -Math.sin(ph) * 0.6;
        body.position.y = 0.3 + Math.abs(Math.sin(ph)) * 0.015;
        tail.rotation.y = Math.sin(t * 2) * 0.25;
        break;
      }
      case "sleep": // curled up: body low, head tucked, tail wrapped
        body.position.set(0, 0.16, 0);
        body.rotation.y = 0.5;
        head.position.set(0.05, 0.3, 0.18);
        head.rotation.x = 0.5;
        head.rotation.y = -0.6;
        tail.rotation.y = 1.9;
        tail.rotation.x = -0.2;
        for (const l of [legFL, legFR, legBL, legBR]) l.scale.set(1, 0.4, 1);
        break;
    }
  };

  return { group, body, head, tail, legFL, legFR, legBL, legBR, applyPose };
}
