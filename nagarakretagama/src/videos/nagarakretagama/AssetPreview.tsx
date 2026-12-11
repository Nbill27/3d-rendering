// AssetPreview.tsx - ASSET-FIRST Phase 3B/3C preview composition.
// One asset per frame from PREVIEW_ASSETS, neutral bright studio, fixed
// camera framing the whole asset inside the portrait safe zone, asset name
// label at the top (not a subtitle). update(t) is called with t derived
// from the frame so VFX assets are alive in their still. Rendered in
// GitHub Actions only, never on the VM. No heavy postprocessing: hemisphere
// plus one shadow-casting directional light.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import {
  type Asset3D,
  makeLontarBundle,
  makeLontarStack,
  makeMejaTulis,
  makeRakLontar,
  makeEtalaseNB9,
  makeLampuMinyak,
  makeGamelan,
  makePanji,
  makeYearPlate,
  makeGerbangCandiBentar,
  makeBangunanPuri,
  makeGudangMesiu,
  makeBalaiMajapahit,
  makePondokPenyalin,
  makeRuangPerpustakaanPuri,
  makeRuangPerpusnas,
  makePanelPetaNusantara,
  makeKelapa,
  makePisang,
  makeBeringin,
  makeApi,
  makeAsap,
  makeLedakanMesiu,
  makeAbuDebu,
  makeKilauRute,
  makeKoridorPuriTerbakar,
  makeIbukotaMajapahit,
  makeRuangPeta,
} from "./assetlib3d";

export type PreviewEntry = {
  id: string;
  label: string;
  medium: "PROP3D" | "ENV3D" | "VFX";
  build: () => Asset3D;
  /** Camera azimuth in radians; small for flat-front assets like the map. */
  azimuth?: number;
  /** Camera elevation factor relative to distance. */
  elevation?: number;
};


// Lontar preview pose: tilted toward camera so the script top leaf and the
// leaf strata both read in one still (batch 6 S01 script side invisible).
const tiltedLontar = (charred: boolean): Asset3D => {
  const a = makeLontarBundle({ scale: 2.7, charred });
  a.g.rotation.set(-0.46, 0, 0.16);
  a.g.position.y = 0.62;
  return { ...a, frame: { w: 2.85, h: 2.0, d: 1.3 } };
};

export const PREVIEW_ASSETS: PreviewEntry[] = [
  { id: "PROP3D_LONTAR_BUNDLE", label: "Lontar bundle", medium: "PROP3D", build: () => tiltedLontar(false), azimuth: 0.5, elevation: 0.34 },
  { id: "PROP3D_LONTAR_HANGUS", label: "Lontar bundle hangus", medium: "PROP3D", build: () => tiltedLontar(true), azimuth: 0.5, elevation: 0.34 },
  { id: "PROP3D_LONTAR_STACK", label: "Lontar stack di rak rendah", medium: "PROP3D", build: makeLontarStack, azimuth: 0.45, elevation: 0.4 },
  { id: "PROP3D_MEJA_TULIS", label: "Meja tulis rendah dan daun tulis", medium: "PROP3D", build: makeMejaTulis, azimuth: 0.5, elevation: 0.5 },
  { id: "PROP3D_RAK_LONTAR", label: "Rak lontar perpustakaan penuh", medium: "PROP3D", build: () => makeRakLontar(7), azimuth: 0.32, elevation: 0.22 },
  { id: "PROP3D_ETALASE_NB9", label: "Etalase kaca NB 9", medium: "PROP3D", build: makeEtalaseNB9, azimuth: 0.38, elevation: 0.3 },
  { id: "PROP3D_LAMPU_MINYAK", label: "Lampu minyak menyala", medium: "PROP3D", build: () => makeLampuMinyak(1.9), azimuth: 0.4, elevation: 0.32 },
  { id: "PROP3D_GAMELAN", label: "Gamelan gong dan bonang", medium: "PROP3D", build: makeGamelan, azimuth: 0.36, elevation: 0.3 },
  { id: "PROP3D_PANJI", label: "Panji merah emas berkibar", medium: "PROP3D", build: () => makePanji(3.4), azimuth: 0.3, elevation: 0.18 },
  { id: "PROP3D_PELAT_1365", label: "Pelat tahun 1365", medium: "PROP3D", build: () => makeYearPlate("1365"), azimuth: 0.34, elevation: 0.3 },
  { id: "PROP3D_PELAT_1740", label: "Pelat tahun 1740", medium: "PROP3D", build: () => makeYearPlate("1740"), azimuth: 0.34, elevation: 0.3 },
  { id: "PROP3D_PELAT_1970", label: "Pelat tahun 1970", medium: "PROP3D", build: () => makeYearPlate("1970"), azimuth: 0.34, elevation: 0.3 },
  { id: "ENV3D_GERBANG_CANDI_BENTAR", label: "Gerbang candi bentar bata merah", medium: "ENV3D", build: makeGerbangCandiBentar, azimuth: 0.3, elevation: 0.24 },
  { id: "ENV3D_BANGUNAN_PURI", label: "Bangunan puri atap ijuk", medium: "ENV3D", build: makeBangunanPuri, azimuth: 0.42, elevation: 0.3 },
  { id: "ENV3D_GUDANG_MESIU", label: "Gudang mesiu", medium: "ENV3D", build: makeGudangMesiu, azimuth: 0.42, elevation: 0.3 },
  { id: "ENV3D_BALAI_MAJAPAHIT", label: "Balai Majapahit upacara", medium: "ENV3D", build: makeBalaiMajapahit, azimuth: 0.34, elevation: 0.26 },
  { id: "ENV3D_PONDOK_PENYALIN", label: "Pondok penyalin Bali", medium: "ENV3D", build: makePondokPenyalin, azimuth: 0.42, elevation: 0.3 },
  { id: "ENV3D_RUANG_PERPUSTAKAAN_PURI", label: "Ruang perpustakaan puri", medium: "ENV3D", build: makeRuangPerpustakaanPuri, azimuth: 0.22, elevation: 0.26 },
  { id: "ENV3D_RUANG_PERPUSNAS", label: "Ruang Perpusnas dan etalase", medium: "ENV3D", build: makeRuangPerpusnas, azimuth: 0.22, elevation: 0.26 },
  { id: "ENV3D_PANEL_PETA_NUSANTARA", label: "Panel peta relief Nusantara", medium: "ENV3D", build: makePanelPetaNusantara, azimuth: 0.13, elevation: 0.14 },
  { id: "ENV3D_KELAPA", label: "Pohon kelapa", medium: "ENV3D", build: () => makeKelapa(4.6, 3), azimuth: 0.4, elevation: 0.2 },
  { id: "ENV3D_PISANG", label: "Pohon pisang", medium: "ENV3D", build: () => makePisang(5), azimuth: 0.4, elevation: 0.24 },
  { id: "ENV3D_BERINGIN", label: "Pohon beringin", medium: "ENV3D", build: () => makeBeringin(9), azimuth: 0.4, elevation: 0.2 },
  { id: "VFX_API", label: "Api lidah berlapis dan bara", medium: "VFX", build: () => makeApi(1.35), azimuth: 0.35, elevation: 0.26 },
  { id: "VFX_ASAP", label: "Kolom asap", medium: "VFX", build: () => makeAsap(1.15, true), azimuth: 0.3, elevation: 0.2 },
  { id: "VFX_LEDAKAN_MESIU", label: "Ledakan mesiu dan puing bata", medium: "VFX", build: () => makeLedakanMesiu(1.05), azimuth: 0.4, elevation: 0.3 },
  { id: "VFX_ABU_DEBU", label: "Abu dan debu beterbangan", medium: "VFX", build: () => makeAbuDebu(1.1), azimuth: 0.35, elevation: 0.26 },
  { id: "VFX_KILAU_RUTE", label: "Kilau rute emas", medium: "VFX", build: () => makeKilauRute(1.15), azimuth: 0.28, elevation: 0.3 },
  { id: "ENV3D_KORIDOR_PURI_TERBAKAR", label: "Koridor puri terbakar", medium: "ENV3D", build: makeKoridorPuriTerbakar, azimuth: 0.16, elevation: 0.2 },
  { id: "ENV3D_IBUKOTA_MAJAPAHIT", label: "Ibu kota Majapahit", medium: "ENV3D", build: makeIbukotaMajapahit, azimuth: 0.3, elevation: 0.26 },
  { id: "ENV3D_RUANG_PETA", label: "Ruang peta Nusantara", medium: "ENV3D", build: makeRuangPeta, azimuth: 0.18, elevation: 0.22 },
];

const FOV = 38;
const ASPECT = 1080 / 1920;

/** Distance so the asset fits the safe zone: height within 68 percent of
 *  the frame (label band on top), width within 88 percent. */
const frameCamera = (entry: PreviewEntry, a: Asset3D) => {
  const tan = Math.tan((FOV * Math.PI) / 360);
  const distH = a.frame.h / 0.68 / (2 * tan);
  const distW = a.frame.w / 0.88 / (2 * tan * ASPECT);
  const dist = Math.max(distH, distW) + a.frame.d * 0.55;
  const azimuth = entry.azimuth ?? 0.38;
  const elevation = entry.elevation ?? 0.28;
  const targetY = a.frame.h * 0.46;
  const pos = new THREE.Vector3(
    Math.sin(azimuth) * dist,
    targetY + elevation * dist,
    Math.cos(azimuth) * dist,
  );
  return { pos, targetY };
};

const Studio: React.FC<{ entry: PreviewEntry; frame: number }> = ({ entry, frame }) => {
  const built = useMemo(() => {
    const a = entry.build();
    const cam = frameCamera(entry, a);
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(16, 48),
      new THREE.MeshStandardMaterial({ color: "#E9E2D2", roughness: 1 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.001;
    floor.receiveShadow = true;
    const grid = new THREE.GridHelper(24, 24, "#B9AE96", "#D5CCB6");
    grid.position.y = 0.002;
    const gridMat = grid.material as THREE.Material;
    gridMat.transparent = true;
    gridMat.opacity = 0.55;
    const backdrop = new THREE.Mesh(
      new THREE.CylinderGeometry(20, 20, 30, 32, 1, true),
      new THREE.MeshBasicMaterial({ color: "#F2ECDC", side: THREE.BackSide }),
    );
    backdrop.position.y = 12;
    return { a, cam, floor, grid, backdrop };
  }, [entry]);
  // t from the frame, offset so VFX are mid-life in their single still.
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
      <directionalLight
        position={[6, 10, 7]}
        intensity={2.1}
        color="#FFF1D8"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-shadowCam}
        shadow-camera-right={shadowCam}
        shadow-camera-top={shadowCam}
        shadow-camera-bottom={-shadowCam}
        shadow-camera-near={1}
        shadow-camera-far={40}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-7, 5, -4]} intensity={0.55} color="#DCE8F4" />
      <CameraRig pos={built.cam.pos} targetY={built.cam.targetY} />
    </>
  );
};

const CameraRig: React.FC<{ pos: THREE.Vector3; targetY: number }> = ({ pos, targetY }) => {
  const camera = useThree((s) => s.camera);
  camera.position.copy(pos);
  camera.lookAt(0, targetY, 0);
  camera.updateProjectionMatrix();
  return null;
};

export const NagarakretagamaAssetPreview: React.FC = () => {
  const frame = useCurrentFrame();
  const idx = Math.min(frame, PREVIEW_ASSETS.length - 1);
  const entry = PREVIEW_ASSETS[idx];
  return (
    <AbsoluteFill style={{ background: "#F2ECDC" }}>
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
        camera={{ fov: FOV, near: 0.1, far: 120 }}
      >
        <Studio entry={entry} frame={frame} />
      </ThreeCanvas>
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div style={{
          position: "absolute", top: 64, left: 0, right: 0, textAlign: "center",
          fontFamily: '"Poppins", sans-serif', fontWeight: 800, fontSize: 44,
          color: "#2A2118", letterSpacing: 1, padding: "0 48px",
        }}>
          {entry.label}
        </div>
        <div style={{
          position: "absolute", top: 128, left: 0, right: 0, textAlign: "center",
          fontFamily: '"Poppins", sans-serif', fontWeight: 800, fontSize: 27,
          color: "#8A6A3A", letterSpacing: 3,
        }}>
          {entry.id} - {idx + 1}/{PREVIEW_ASSETS.length}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
