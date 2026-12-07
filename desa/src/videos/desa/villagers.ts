// Simple blocky villagers, built from code. Robe body, big nose, folded
// arms; robe colours tell them apart (brown / green / purple). Faces +z
// at yaw 0 (south), same convention as the player. About 1.55 blocks tall.
import * as THREE from "three";

export type VillagerPoseName = "idle" | "walk";

export type Villager = {
  group: THREE.Group;
  head: THREE.Group;
  body: THREE.Group;
  applyPose: (pose: VillagerPoseName, frame: number) => void;
};

const SKIN = 0xc9a184;
const NOSE = 0xb08a68;

export function createVillager(robeColor: number): Villager {
  const robe = new THREE.MeshStandardMaterial({ color: robeColor, roughness: 0.95 });
  const skin = new THREE.MeshStandardMaterial({ color: SKIN, roughness: 0.9 });
  const noseMat = new THREE.MeshStandardMaterial({ color: NOSE, roughness: 0.9 });

  const group = new THREE.Group();
  group.name = "villager";

  const body = new THREE.Group();
  body.position.set(0, 0.75, 0);
  const robeMesh = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.1, 0.36), robe);
  body.add(robeMesh);
  // Folded arms: a bar across the chest.
  const arms = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.16, 0.1), robe);
  arms.position.set(0, 0.15, 0.2);
  body.add(arms);
  // Robe hem band.
  const hem = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.1, 0.37), robe);
  hem.position.set(0, -0.5, 0);
  body.add(hem);

  const head = new THREE.Group();
  head.position.set(0, 1.42, 0);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.44), skin);
  head.add(skull);
  // Big nose, the villager tell.
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.2, 0.16), noseMat);
  nose.position.set(0, -0.04, 0.28);
  head.add(nose);
  // Heavy brow + eyes.
  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.06, 0.02), noseMat);
  brow.position.set(0, 0.08, 0.23);
  head.add(brow);
  for (const x of [-0.11, 0.11]) {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.02), noseMat);
    eye.position.set(x, 0.02, 0.23);
    head.add(eye);
  }
  body.add(head);

  group.add(body);

  const applyPose = (pose: VillagerPoseName, frame: number) => {
    const t = frame / 30;
    body.rotation.set(0, 0, 0);
    head.rotation.set(0, 0, 0);
    group.position.y = 0;
    if (pose === "idle") {
      group.position.y = Math.sin(t * 1.8) * 0.01;
      head.rotation.y = Math.sin(t * 0.4) * 0.1;
    } else {
      // walk: hurrying home, robe swaying, slight forward lean
      const ph = frame * 0.45;
      body.rotation.x = 0.12;
      body.rotation.z = Math.sin(ph) * 0.04;
      group.position.y = Math.abs(Math.sin(ph)) * 0.03;
      head.rotation.x = 0.05;
    }
  };

  return { group, head, body, applyPose };
}
