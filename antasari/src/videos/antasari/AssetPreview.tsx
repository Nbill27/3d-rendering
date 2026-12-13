// AssetPreview.tsx - ASSET-FIRST preview Antasari.
// One 3D asset per frame, neutral bright studio, fixed camera, name
// label. PREVIEW_ASSETS order matches assets/MANIFEST_3D.json exactly
// and the matrix in workflows/render-antasari-asset-preview.yml.
// Rendered in GitHub Actions only, never on the VM.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import {
  type Asset3D,
  makeEnvHutanBarito, makeEnvSungaiBarito, makeEnvTambangPengaron,
  makeEnvBentengHutan, makeEnvPondokKomando, makeEnvIstanaBanjar,
  makeEnvPelabuhan, makeEnvBarasKuning, makeEnvPetaKalimantan,
  makePropGerobakBatuBara, makePropKapalUap, makePropPerahuJukung,
  makePropBenderaBelanda, makePropBenderaBanjar, makePropApiUnggun,
  makePropLampuMinyak, makePropRanjangSakit, makePropMejaPeta,
  makePropTakhta, makePropKarungDagang, makeNumberPlate,
} from "./assetlib3d";

export type PreviewEntry = {
  id: string; label: string; medium: "ENV3D" | "PROP3D" | "PLATE3D";
  build: () => Asset3D; azimuth?: number; elevation?: number;
};

export const PREVIEW_ASSETS: PreviewEntry[] = [
  { id: "ENV_HUTAN_BARITO", label: "Hutan hujan tepi Barito", medium: "ENV3D", build: makeEnvHutanBarito, azimuth: 0.24, elevation: 0.20 },
  { id: "ENV_SUNGAI_BARITO", label: "Sungai Barito, jukung melintas", medium: "ENV3D", build: makeEnvSungaiBarito, azimuth: 0.20, elevation: 0.24 },
  { id: "ENV_TAMBANG_PENGARON", label: "Tambang batu bara Pengaron 1859", medium: "ENV3D", build: makeEnvTambangPengaron, azimuth: 0.24, elevation: 0.22 },
  { id: "ENV_BENTENG_HUTAN", label: "Benteng kayu di hutan", medium: "ENV3D", build: makeEnvBentengHutan, azimuth: 0.22, elevation: 0.24 },
  { id: "ENV_PONDOK_KOMANDO", label: "Interior pondok komando, ruangan asli", medium: "ENV3D", build: makeEnvPondokKomando, azimuth: 0.14, elevation: 0.16 },
  { id: "ENV_ISTANA_BANJAR", label: "Interior istana Banjar, takhta dan tirai", medium: "ENV3D", build: makeEnvIstanaBanjar, azimuth: 0.14, elevation: 0.16 },
  { id: "ENV_PELABUHAN", label: "Pelabuhan Banjarmasin, kapal uap Belanda", medium: "ENV3D", build: makeEnvPelabuhan, azimuth: 0.22, elevation: 0.24 },
  { id: "ENV_BARAS_KUNING", label: "Benteng Baras Kuning rusak, senja 1905", medium: "ENV3D", build: makeEnvBarasKuning, azimuth: 0.22, elevation: 0.22 },
  { id: "ENV_PETA_KALIMANTAN", label: "Peta Kalimantan, Sungai Barito", medium: "ENV3D", build: makeEnvPetaKalimantan, azimuth: 0.10, elevation: 0.14 },
  { id: "PROP_GEROBAK_BATU_BARA", label: "Gerobak batu bara di rel, roda berputar", medium: "PROP3D", build: makePropGerobakBatuBara, azimuth: 0.34, elevation: 0.28 },
  { id: "PROP_KAPAL_UAP", label: "Kapal uap Belanda berasap", medium: "PROP3D", build: makePropKapalUap, azimuth: 0.30, elevation: 0.22 },
  { id: "PROP_PERAHU_JUKUNG", label: "Perahu jukung Banjar, dayung mengayuh", medium: "PROP3D", build: makePropPerahuJukung, azimuth: 0.34, elevation: 0.26 },
  { id: "PROP_BENDERA_BELANDA", label: "Bendera Belanda berkibar", medium: "PROP3D", build: makePropBenderaBelanda, azimuth: 0.28, elevation: 0.18 },
  { id: "PROP_BENDERA_BANJAR", label: "Panji kuning Banjar polos berkibar", medium: "PROP3D", build: makePropBenderaBanjar, azimuth: 0.28, elevation: 0.18 },
  { id: "PROP_API_UNGGUN", label: "Api unggun, percikan dan asap", medium: "PROP3D", build: makePropApiUnggun, azimuth: 0.36, elevation: 0.30 },
  { id: "PROP_LAMPU_MINYAK", label: "Lampu minyak flicker", medium: "PROP3D", build: makePropLampuMinyak, azimuth: 0.36, elevation: 0.26 },
  { id: "PROP_RANJANG_SAKIT", label: "Ranjang sakit, selimut bernapas", medium: "PROP3D", build: makePropRanjangSakit, azimuth: 0.38, elevation: 0.32 },
  { id: "PROP_MEJA_PETA", label: "Meja peta pondok komando", medium: "PROP3D", build: makePropMejaPeta, azimuth: 0.38, elevation: 0.38 },
  { id: "PROP_TAKHTA", label: "Takhta istana Banjar", medium: "PROP3D", build: makePropTakhta, azimuth: 0.30, elevation: 0.22 },
  { id: "PROP_KARUNG_DAGANG", label: "Karung, peti dan timbangan dagang", medium: "PROP3D", build: makePropKarungDagang, azimuth: 0.34, elevation: 0.28 },
  { id: "PROP_PELAT_46_TAHUN", label: "Pelat 46 TAHUN", medium: "PLATE3D", build: () => makeNumberPlate("46 TAHUN", "PERANG BANJAR"), azimuth: 0.26, elevation: 0.22 },
  { id: "PROP_PELAT_300", label: "Pelat 300 prajurit", medium: "PLATE3D", build: () => makeNumberPlate("300", "PRAJURIT"), azimuth: 0.26, elevation: 0.22 },
  { id: "PROP_PELAT_43_TAHUN", label: "Pelat 43 TAHUN", medium: "PLATE3D", build: () => makeNumberPlate("43 TAHUN", "PERANG JALAN TERUS"), azimuth: 0.26, elevation: 0.22 },
  { id: "PROP_PELAT_50_TAHUN", label: "Pelat 50 TAHUN umur Antasari", medium: "PLATE3D", build: () => makeNumberPlate("50 TAHUN", "UMUR ANTASARI"), azimuth: 0.26, elevation: 0.22 },
  { id: "PROP_PELAT_1859", label: "Pelat 1859 Pengaron", medium: "PLATE3D", build: () => makeNumberPlate("1859", "SERBU PENGARON"), azimuth: 0.26, elevation: 0.22 },
  { id: "PROP_PELAT_1862", label: "Pelat 1862 diangkat Sultan", medium: "PLATE3D", build: () => makeNumberPlate("1862", "DIANGKAT SULTAN"), azimuth: 0.26, elevation: 0.22 },
  { id: "PROP_PELAT_1905", label: "Pelat 1905 Baras Kuning", medium: "PLATE3D", build: () => makeNumberPlate("1905", "BARAS KUNING"), azimuth: 0.26, elevation: 0.22 },
  { id: "PROP_PELAT_10000_GULDEN", label: "Pelat 10.000 gulden harga kepala", medium: "PLATE3D", build: () => makeNumberPlate("10.000", "GULDEN"), azimuth: 0.26, elevation: 0.22 },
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

export const AntasariAssetPreview: React.FC = () => {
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
