// AssetPreview.tsx - ASSET-FIRST Phase 3 preview Nama Indonesia.
// One asset per frame, neutral bright studio, fixed camera, name label.
// Rendered in GitHub Actions only, never on the VM.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import {
  type Asset3D,
  makeJurnalJiaea, makeMejaJurnal1850, makeYearPlateNI, makeHurufIndonesia,
  makeBenderaMerahPutihNI, makePanelPetaKepulauan, makeRuangJurnalSingapura,
  makePelabuhanSingapura1850, makeKepulauanDiorama, makeRuangKongres1928,
  makePanggungProklamasi1945, makeKelapaNI, makeKilauHuruf, makeDebuKertas,
  makeAsapPelabuhan, makeKepulauanWide, makePerpustakaanBastian,
  makePelabuhanHindia, makeRuangKongresWide, makeBukuBastian, makePelat1847,
  makePelat1884_1894, makeGarisRute,
} from "./assetlib3d";

export type PreviewEntry = {
  id: string; label: string; medium: "PROP3D" | "ENV3D" | "VFX";
  build: () => Asset3D; azimuth?: number; elevation?: number;
};

export const PREVIEW_ASSETS: PreviewEntry[] = [
  { id: "PROP3D_JURNAL_JIAEA", label: "Jurnal JIAEA 1850", medium: "PROP3D", build: makeJurnalJiaea, azimuth: 0.42, elevation: 0.3 },
  { id: "PROP3D_MEJA_JURNAL_1850", label: "Meja jurnal, pena dan lampu minyak", medium: "PROP3D", build: makeMejaJurnal1850, azimuth: 0.42, elevation: 0.36 },
  { id: "PROP3D_PELAT_1850", label: "Pelat tahun 1850 Singapura", medium: "PROP3D", build: () => makeYearPlateNI("1850", "SINGAPURA"), azimuth: 0.34, elevation: 0.3 },
  { id: "PROP3D_PELAT_1928", label: "Pelat tahun 1928 Sumpah Pemuda", medium: "PROP3D", build: () => makeYearPlateNI("1928", "SUMPAH PEMUDA"), azimuth: 0.34, elevation: 0.3 },
  { id: "PROP3D_PELAT_1945", label: "Pelat tahun 1945 Merdeka", medium: "PROP3D", build: () => makeYearPlateNI("1945", "MERDEKA"), azimuth: 0.34, elevation: 0.3 },
  { id: "PROP3D_HURUF_INDONESIA", label: "Huruf balok INDONESIA", medium: "PROP3D", build: makeHurufIndonesia, azimuth: 0.2, elevation: 0.3 },
  { id: "PROP3D_BENDERA_MERAH_PUTIH", label: "Bendera merah putih berkibar", medium: "PROP3D", build: () => makeBenderaMerahPutihNI(3.8), azimuth: 0.3, elevation: 0.18 },
  { id: "PROP3D_PANEL_PETA_KEPULAUAN", label: "Panel peta kepulauan tanpa nama", medium: "PROP3D", build: makePanelPetaKepulauan, azimuth: 0.14, elevation: 0.15 },
  { id: "ENV3D_RUANG_JURNAL_SINGAPURA", label: "Ruang redaksi jurnal Singapura 1850", medium: "ENV3D", build: makeRuangJurnalSingapura, azimuth: 0.22, elevation: 0.26 },
  { id: "ENV3D_PELABUHAN_SINGAPURA_1850", label: "Pelabuhan Singapura 1850", medium: "ENV3D", build: makePelabuhanSingapura1850, azimuth: 0.3, elevation: 0.22 },
  { id: "ENV3D_KEPULAUAN_DIORAMA", label: "Diorama kepulauan tanpa label", medium: "ENV3D", build: makeKepulauanDiorama, azimuth: 0.34, elevation: 0.34 },
  { id: "ENV3D_RUANG_KONGRES_1928", label: "Ruang kongres Sumpah Pemuda 1928", medium: "ENV3D", build: makeRuangKongres1928, azimuth: 0.22, elevation: 0.24 },
  { id: "ENV3D_PANGGUNG_PROKLAMASI_1945", label: "Teras proklamasi 1945", medium: "ENV3D", build: makePanggungProklamasi1945, azimuth: 0.26, elevation: 0.22 },
  { id: "ENV3D_KELAPA", label: "Pohon kelapa latar", medium: "ENV3D", build: makeKelapaNI, azimuth: 0.4, elevation: 0.2 },
  { id: "VFX_KILAU_HURUF", label: "Kilau huruf O", medium: "VFX", build: () => makeKilauHuruf(1.15), azimuth: 0.3, elevation: 0.24 },
  { id: "VFX_DEBU_KERTAS", label: "Debu dan lembar kertas beterbangan", medium: "VFX", build: () => makeDebuKertas(1.1), azimuth: 0.35, elevation: 0.26 },
  { id: "VFX_ASAP_PELABUHAN", label: "Asap kapal pelabuhan", medium: "VFX", build: () => makeAsapPelabuhan(1.0), azimuth: 0.3, elevation: 0.2 },
  { id: "ENV3D_KEPULAUAN_WIDE", label: "Diorama kepulauan lebar garis rute", medium: "ENV3D", build: makeKepulauanWide, azimuth: 0.24, elevation: 0.3 },
  { id: "ENV3D_PERPUSTAKAAN_BASTIAN", label: "Perpustakaan Bastian", medium: "ENV3D", build: makePerpustakaanBastian, azimuth: 0.2, elevation: 0.24 },
  { id: "ENV3D_PELABUHAN_HINDIA", label: "Pelabuhan Hindia kapal layar", medium: "ENV3D", build: makePelabuhanHindia, azimuth: 0.3, elevation: 0.22 },
  { id: "ENV3D_RUANG_KONGRES_WIDE", label: "Ruang kongres lebar 28 Oktober 1928", medium: "ENV3D", build: makeRuangKongresWide, azimuth: 0.18, elevation: 0.22 },
  { id: "PROP3D_BUKU_BASTIAN", label: "Buku Bastian 1884-1894", medium: "PROP3D", build: makeBukuBastian, azimuth: 0.42, elevation: 0.3 },
  { id: "PROP3D_PELAT_1847", label: "Pelat tahun 1847 jurnal Logan", medium: "PROP3D", build: makePelat1847, azimuth: 0.34, elevation: 0.3 },
  { id: "PROP3D_PELAT_1884_1894", label: "Pelat tahun 1884-1894 buku Bastian", medium: "PROP3D", build: makePelat1884_1894, azimuth: 0.34, elevation: 0.3 },
  { id: "VFX_GARIS_RUTE", label: "Garis rute pelayaran menyala", medium: "VFX", build: () => makeGarisRute(1.0), azimuth: 0.3, elevation: 0.3 },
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

export const NamaIndonesiaAssetPreview: React.FC = () => {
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
