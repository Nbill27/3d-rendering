// AssetPreview.tsx - ASSET-FIRST Phase 3B/3C preview Tan Malaka.
// One asset per frame, neutral bright studio, fixed camera, name label.
// Rendered in GitHub Actions only, never on the VM.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import {
  type Asset3D,
  makeBukuRepublik, makeBukuMadilog, makeKoper, makeGerobakBatuBara,
  makeBenderaMerahPutih, makeMejaKerja1940, makePelatNamaTanMalaka, makeYearPlateTM,
  makeRumahGadang, makeRuangTulisKanton, makePelabuhanKapal, makePanelPetaRute,
  makeTambangBayah, makePanggungOrasi, makeDesaSelopanggung, makeMakam,
  makeRuangPenjara, makeKelapaTM, makeAsapTM, makeAbuTM, makeKabutTM, makeKilauMedali,
} from "./assetlib3d";

export type PreviewEntry = {
  id: string; label: string; medium: "PROP3D" | "ENV3D" | "VFX";
  build: () => Asset3D; azimuth?: number; elevation?: number;
};

export const PREVIEW_ASSETS: PreviewEntry[] = [
  { id: "PROP3D_BUKU_REPUBLIK", label: "Buku Naar de Republiek Indonesia", medium: "PROP3D", build: makeBukuRepublik, azimuth: 0.42, elevation: 0.3 },
  { id: "PROP3D_BUKU_MADILOG", label: "Buku Madilog", medium: "PROP3D", build: makeBukuMadilog, azimuth: 0.42, elevation: 0.3 },
  { id: "PROP3D_KOPER_PELARIAN", label: "Koper pelarian", medium: "PROP3D", build: makeKoper, azimuth: 0.4, elevation: 0.32 },
  { id: "PROP3D_GEROBAK_BATU_BARA", label: "Gerobak batu bara", medium: "PROP3D", build: makeGerobakBatuBara, azimuth: 0.45, elevation: 0.34 },
  { id: "PROP3D_BENDERA_MERAH_PUTIH", label: "Bendera merah putih", medium: "PROP3D", build: () => makeBenderaMerahPutih(3.6), azimuth: 0.3, elevation: 0.18 },
  { id: "PROP3D_MEJA_KERJA_1940", label: "Meja kerja dan mesin ketik", medium: "PROP3D", build: makeMejaKerja1940, azimuth: 0.42, elevation: 0.36 },
  { id: "PROP3D_PELAT_NAMA_TAN_MALAKA", label: "Pelat nama Tan Malaka", medium: "PROP3D", build: makePelatNamaTanMalaka, azimuth: 0.34, elevation: 0.3 },
  { id: "PROP3D_PELAT_1925", label: "Pelat tahun 1925", medium: "PROP3D", build: () => makeYearPlateTM("1925", "REPUBLIK"), azimuth: 0.34, elevation: 0.3 },
  { id: "PROP3D_PELAT_1949", label: "Pelat tahun 1949", medium: "PROP3D", build: () => makeYearPlateTM("1949", "KEDIRI"), azimuth: 0.34, elevation: 0.3 },
  { id: "ENV3D_RUMAH_GADANG", label: "Rumah gadang Minangkabau", medium: "ENV3D", build: makeRumahGadang, azimuth: 0.36, elevation: 0.24 },
  { id: "ENV3D_RUANG_TULIS_KANTON", label: "Ruang tulis Kanton 1925", medium: "ENV3D", build: makeRuangTulisKanton, azimuth: 0.22, elevation: 0.26 },
  { id: "ENV3D_PELABUHAN_KAPAL", label: "Pelabuhan dan kapal pelarian", medium: "ENV3D", build: makePelabuhanKapal, azimuth: 0.3, elevation: 0.22 },
  { id: "ENV3D_PANEL_PETA_RUTE", label: "Panel peta rute pelarian", medium: "ENV3D", build: makePanelPetaRute, azimuth: 0.14, elevation: 0.15 },
  { id: "ENV3D_TAMBANG_BAYAH", label: "Tambang batu bara Bayah", medium: "ENV3D", build: makeTambangBayah, azimuth: 0.34, elevation: 0.24 },
  { id: "ENV3D_PANGGUNG_ORASI", label: "Panggung orasi Merdeka 100 persen", medium: "ENV3D", build: makePanggungOrasi, azimuth: 0.26, elevation: 0.24 },
  { id: "ENV3D_DESA_SELOPANGGUNG", label: "Desa Selopanggung Gunung Wilis", medium: "ENV3D", build: makeDesaSelopanggung, azimuth: 0.3, elevation: 0.22 },
  { id: "ENV3D_MAKAM_TANPA_NAMA", label: "Makam tanpa nama", medium: "ENV3D", build: () => makeMakam(false), azimuth: 0.38, elevation: 0.28 },
  { id: "ENV3D_MAKAM_BERNAMA", label: "Makam bernama Tan Malaka", medium: "ENV3D", build: () => makeMakam(true), azimuth: 0.38, elevation: 0.28 },
  { id: "ENV3D_RUANG_PENJARA", label: "Ruang penjara dan jeruji", medium: "ENV3D", build: makeRuangPenjara, azimuth: 0.24, elevation: 0.26 },
  { id: "ENV3D_KELAPA_TM", label: "Pohon kelapa", medium: "ENV3D", build: makeKelapaTM, azimuth: 0.4, elevation: 0.2 },
  { id: "VFX_ASAP_TM", label: "Kolom asap", medium: "VFX", build: () => makeAsapTM(1.1), azimuth: 0.3, elevation: 0.2 },
  { id: "VFX_ABU_DEBU_TM", label: "Abu dan debu jalan", medium: "VFX", build: () => makeAbuTM(1.1), azimuth: 0.35, elevation: 0.26 },
  { id: "VFX_KABUT_GUNUNG", label: "Kabut gunung", medium: "VFX", build: () => makeKabutTM(1.1), azimuth: 0.28, elevation: 0.22 },
  { id: "VFX_KILAU_MEDALI", label: "Medali pahlawan berkilau", medium: "VFX", build: () => makeKilauMedali(1.15), azimuth: 0.3, elevation: 0.24 },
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

export const TanMalakaAssetPreview: React.FC = () => {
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
