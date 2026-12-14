// AssetPreview.tsx - ASSET-FIRST preview Trunajaya.
// One 3D asset per frame, neutral bright studio, fixed camera, name
// label. PREVIEW_ASSETS order matches assets/MANIFEST_3D.json exactly
// and the matrix in workflows/render-trunajaya-assets.yml.
// Rendered in GitHub Actions only, never on the VM.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import {
  type Asset3D,
  makeEnvKeratonPleredInterior, makeEnvGegodog,
  makeEnvPelabuhanPesisirUtara, makeEnvKediri, makeEnvJalanTegal,
  makeEnvPantaiMadura, makeEnvKeratonPleredTerbakar,
  makePropKeris, makePropTombak, makePropMeriam, makePropPetiHarta,
  makePropKarungKoin, makePropTandu, makePropTakhta, makeNumberPlate,
} from "./assetlib3d";

export type PreviewEntry = {
  id: string; label: string; medium: "ENV3D" | "PROP3D" | "PLATE3D";
  build: () => Asset3D; azimuth?: number; elevation?: number;
};

export const PREVIEW_ASSETS: PreviewEntry[] = [
  { id: "ENV_KERATON_PLERED_INTERIOR", label: "Interior keraton Plered, ruangan asli", medium: "ENV3D", build: makeEnvKeratonPleredInterior, azimuth: 0.14, elevation: 0.16 },
  { id: "ENV_GEGODOG", label: "Medan perang Gegodog, meriam menembak", medium: "ENV3D", build: makeEnvGegodog, azimuth: 0.22, elevation: 0.24 },
  { id: "ENV_PELABUHAN_PESISIR_UTARA", label: "Pelabuhan pesisir utara, kapal layar", medium: "ENV3D", build: makeEnvPelabuhanPesisirUtara, azimuth: 0.22, elevation: 0.24 },
  { id: "ENV_KEDIRI", label: "Kediri, gerbang bata dan pasar", medium: "ENV3D", build: makeEnvKediri, azimuth: 0.20, elevation: 0.22 },
  { id: "ENV_JALAN_TEGAL", label: "Jalan hutan ke Tegal, gerobak sapi", medium: "ENV3D", build: makeEnvJalanTegal, azimuth: 0.20, elevation: 0.22 },
  { id: "ENV_PANTAI_MADURA", label: "Pantai Madura, perahu jukung", medium: "ENV3D", build: makeEnvPantaiMadura, azimuth: 0.22, elevation: 0.24 },
  { id: "ENV_KERATON_PLERED_TERBAKAR", label: "Keraton Plered terbakar senja", medium: "ENV3D", build: makeEnvKeratonPleredTerbakar, azimuth: 0.22, elevation: 0.22 },
  { id: "PROP_KERIS", label: "Keris luk dan warangka", medium: "PROP3D", build: makePropKeris, azimuth: 0.34, elevation: 0.26 },
  { id: "PROP_TOMBAK", label: "Tombak rumbai merah", medium: "PROP3D", build: makePropTombak, azimuth: 0.32, elevation: 0.24 },
  { id: "PROP_MERIAM", label: "Meriam menembak, recoil dan asap", medium: "PROP3D", build: makePropMeriam, azimuth: 0.36, elevation: 0.28 },
  { id: "PROP_PETI_HARTA", label: "Peti harta, koin asli tumpah", medium: "PROP3D", build: makePropPetiHarta, azimuth: 0.36, elevation: 0.32 },
  { id: "PROP_KARUNG_KOIN", label: "Karung koin asli berjatuhan", medium: "PROP3D", build: makePropKarungKoin, azimuth: 0.36, elevation: 0.30 },
  { id: "PROP_TANDU", label: "Tandu raja, tirai batik", medium: "PROP3D", build: makePropTandu, azimuth: 0.34, elevation: 0.28 },
  { id: "PROP_TAKHTA", label: "Takhta keraton Plered", medium: "PROP3D", build: makePropTakhta, azimuth: 0.30, elevation: 0.22 },
  { id: "PROP_PELAT_1677", label: "Pelat 1677 Plered", medium: "PLATE3D", build: () => makeNumberPlate("1677", "PLERED"), azimuth: 0.26, elevation: 0.22 },
  { id: "PROP_PELAT_1656", label: "Pelat 1656 Madura", medium: "PLATE3D", build: () => makeNumberPlate("1656", "MADURA"), azimuth: 0.26, elevation: 0.22 },
  { id: "PROP_PELAT_1676", label: "Pelat 1676 Gegodog", medium: "PLATE3D", build: () => makeNumberPlate("1676", "GEGODOG"), azimuth: 0.26, elevation: 0.22 },
  { id: "PROP_PELAT_9000", label: "Pelat 9000 pasukan", medium: "PLATE3D", build: () => makeNumberPlate("9000", "PASUKAN"), azimuth: 0.26, elevation: 0.22 },
  { id: "PROP_PELAT_300000", label: "Pelat 300.000 koin", medium: "PLATE3D", build: () => makeNumberPlate("300.000", "KOIN"), azimuth: 0.26, elevation: 0.22 },
  { id: "PROP_PELAT_18_TAHUN", label: "Pelat 18 TAHUN Trunajaya", medium: "PLATE3D", build: () => makeNumberPlate("18 TAHUN", "TRUNAJAYA"), azimuth: 0.26, elevation: 0.22 },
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

export const TrunajayaAssetPreview: React.FC = () => {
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
