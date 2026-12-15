// AssetPreview.tsx - ASSET-FIRST preview Prambanan.
// One 3D asset per frame, neutral bright studio, fixed camera, name
// label. PREVIEW_ASSETS order matches assets/MANIFEST_3D.json exactly.
// Rendered in GitHub Actions only, never on the VM.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import {
  type Asset3D,
  makeEnvPrambananUtama, makeEnvPerwaraRuntuh, makeEnvPerwaraPugar,
  makeEnvGempa, makeEnvPenjarahanBatu, makeEnvPemugaran1918,
  makeEnvRestorasi2026, makePerwaraCounter,
  makePropCandiSiwa, makePropCandiPerwara, makePropArca,
  makePropGerobakBatu, makePropPerancah, makePropBatuPuzzle,
  makeNumberPlate,
} from "./assetlib3d";

export type PreviewEntry = {
  id: string; label: string; medium: "ENV3D" | "PROP3D" | "PLATE3D";
  build: () => Asset3D; azimuth?: number; elevation?: number;
};

export const PREVIEW_ASSETS: PreviewEntry[] = [
  { id: "ENV_PRAMBANAN_UTAMA", label: "Candi utama Siwa Brahma Wisnu", medium: "ENV3D", build: makeEnvPrambananUtama, azimuth: 0.20, elevation: 0.22 },
  { id: "ENV_PERWARA_RUNTUH", label: "Barisan perwara runtuh", medium: "ENV3D", build: makeEnvPerwaraRuntuh, azimuth: 0.22, elevation: 0.26 },
  { id: "ENV_PERWARA_PUGAR", label: "Enam perwara sudah dipugar", medium: "ENV3D", build: makeEnvPerwaraPugar, azimuth: 0.22, elevation: 0.26 },
  { id: "ENV_GEMPA", label: "Gempa, batu berjatuhan", medium: "ENV3D", build: makeEnvGempa, azimuth: 0.20, elevation: 0.24 },
  { id: "ENV_PENJARAHAN_BATU", label: "Gerobak batu dan taman arca", medium: "ENV3D", build: makeEnvPenjarahanBatu, azimuth: 0.22, elevation: 0.26 },
  { id: "ENV_PEMUGARAN_1918", label: "Pemugaran 1918, perancah bambu", medium: "ENV3D", build: makeEnvPemugaran1918, azimuth: 0.22, elevation: 0.24 },
  { id: "ENV_RESTORASI_2026", label: "Restorasi modern, perancah besi", medium: "ENV3D", build: makeEnvRestorasi2026, azimuth: 0.20, elevation: 0.24 },
  { id: "ENV_COUNTER_PERWARA", label: "Counter perwara 224 ke 6", medium: "ENV3D", build: () => makePerwaraCounter(), azimuth: 0.18, elevation: 0.34 },
  { id: "PROP_CANDI_SIWA", label: "Candi Siwa menjulang", medium: "PROP3D", build: makePropCandiSiwa, azimuth: 0.30, elevation: 0.20 },
  { id: "PROP_CANDI_PERWARA", label: "Perwara pugar dan runtuh", medium: "PROP3D", build: makePropCandiPerwara, azimuth: 0.32, elevation: 0.26 },
  { id: "PROP_ARCA", label: "Arca utuh dan patah", medium: "PROP3D", build: makePropArca, azimuth: 0.34, elevation: 0.26 },
  { id: "PROP_GEROBAK_BATU", label: "Gerobak batu beroda kayu", medium: "PROP3D", build: makePropGerobakBatu, azimuth: 0.36, elevation: 0.30 },
  { id: "PROP_PERANCAH", label: "Perancah bambu dan besi", medium: "PROP3D", build: makePropPerancah, azimuth: 0.34, elevation: 0.28 },
  { id: "PROP_BATU_PUZZLE", label: "Batu puzzle bernomor kapur", medium: "PROP3D", build: makePropBatuPuzzle, azimuth: 0.36, elevation: 0.32 },
  { id: "PROP_PELAT_218", label: "Pelat 218 masih runtuh", medium: "PLATE3D", build: () => makeNumberPlate("218", "MASIH RUNTUH"), azimuth: 0.26, elevation: 0.22 },
  { id: "PROP_PELAT_240", label: "Pelat 240 total candi", medium: "PLATE3D", build: () => makeNumberPlate("240", "TOTAL CANDI"), azimuth: 0.26, elevation: 0.22 },
  { id: "PROP_PELAT_224", label: "Pelat 224 perwara", medium: "PLATE3D", build: () => makeNumberPlate("224", "PERWARA"), azimuth: 0.26, elevation: 0.22 },
  { id: "PROP_PELAT_6", label: "Pelat 6 dipugar", medium: "PLATE3D", build: () => makeNumberPlate("6", "DIPUGAR"), azimuth: 0.26, elevation: 0.22 },
];

const FOV = 38;
const ASPECT = 1080 / 1920;
const frameCamera = (entry: PreviewEntry, a: Asset3D) => {
  const tan = Math.tan((FOV * Math.PI) / 360);
  const distH = a.frame.h / 0.68 / (2 * tan);
  const distW = a.frame.w / 0.88 / (2 * tan * ASPECT);
  const dist = Math.max(distH, distW) + a.frame.d * 0.55;
  const azimuth = entry.azimuth ?? 0.38;
  const elevation = entry.elevation ?? 0.28;
  const targetY = a.frame.h * 0.46;
  const pos = new THREE.Vector3(Math.sin(azimuth) * dist, targetY + elevation * dist, Math.cos(azimuth) * dist);
  return { pos, targetY };
};

const CameraRig: React.FC<{ pos: THREE.Vector3; targetY: number }> = ({ pos, targetY }) => {
  const camera = useThree((s) => s.camera);
  camera.position.copy(pos);
  camera.lookAt(0, targetY, 0);
  camera.updateProjectionMatrix();
  return null;
};

const Studio: React.FC<{ entry: PreviewEntry; frame: number }> = ({ entry, frame }) => {
  const built = useMemo(() => {
    const a = entry.build();
    const cam = frameCamera(entry, a);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(18, 48),
      new THREE.MeshStandardMaterial({ color: "#E9E2D2", roughness: 1 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -0.001; floor.receiveShadow = true;
    const grid = new THREE.GridHelper(26, 26, "#B9AE96", "#D5CCB6");
    grid.position.y = 0.002;
    const gridMat = grid.material as THREE.Material;
    gridMat.transparent = true; gridMat.opacity = 0.55;
    const backdrop = new THREE.Mesh(new THREE.CylinderGeometry(22, 22, 32, 32, 1, true),
      new THREE.MeshBasicMaterial({ color: "#F2ECDC", side: THREE.BackSide }));
    backdrop.position.y = 13;
    return { a, cam, floor, grid, backdrop };
  }, [entry]);
  const t = 1.15 + frame / 60;
  built.a.update(t);
  const shadowCam = Math.max(built.a.frame.w, built.a.frame.h) * 0.85 + 2;
  return (
    <>
      <primitive object={built.backdrop} />
      <primitive object={built.floor} />
      <primitive object={built.grid} />
      <primitive object={built.a.g} />
      <hemisphereLight args={["#FFF6E0", "#8A7E68", 1.05]} />
      <directionalLight position={[6, 10, 7]} intensity={2.1} color="#FFF1D8" castShadow
        shadow-mapSize-width={2048} shadow-mapSize-height={2048}
        shadow-camera-left={-shadowCam} shadow-camera-right={shadowCam}
        shadow-camera-top={shadowCam} shadow-camera-bottom={-shadowCam}
        shadow-camera-near={1} shadow-camera-far={45} shadow-bias={-0.0004} />
      <directionalLight position={[-7, 5, -4]} intensity={0.55} color="#DCE8F4" />
      <CameraRig pos={built.cam.pos} targetY={built.cam.targetY} />
    </>
  );
};

export const PrambananAssetPreview: React.FC = () => {
  const frame = useCurrentFrame();
  const idx = Math.min(frame, PREVIEW_ASSETS.length - 1);
  const entry = PREVIEW_ASSETS[idx];
  return (
    <AbsoluteFill style={{ background: "#F2ECDC" }}>
      <ThreeCanvas width={1080} height={1920} shadows
        gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
        camera={{ fov: FOV, near: 0.1, far: 140 }}>
        <Studio entry={entry} frame={frame} />
      </ThreeCanvas>
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div style={{ position: "absolute", top: 64, left: 0, right: 0, textAlign: "center",
          fontFamily: '"Poppins", sans-serif', fontWeight: 800, fontSize: 44,
          color: "#2A2118", letterSpacing: 1, padding: "0 48px" }}>
          {entry.label}
        </div>
        <div style={{ position: "absolute", top: 128, left: 0, right: 0, textAlign: "center",
          fontFamily: '"Poppins", sans-serif', fontWeight: 800, fontSize: 27,
          color: "#8A6A3A", letterSpacing: 3 }}>
          {entry.id} - {idx + 1}/{PREVIEW_ASSETS.length}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
