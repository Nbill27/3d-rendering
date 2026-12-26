// BendaPerang.tsx - tes 3 paling video 4, gaya baru 26 Des 2026.
// TANPA karakter, TANPA teks di layar (tidak ada papan, plat,
// label, angka), semua objek dan dunia 3D dari kode Remotion
// plus three.js, realism otomatis, kamera glide semua shot
// dengan parallax, objek hero selalu bergerak. 11 shot, 1020
// frame, 34 detik, VO Helio 33,2 detik, subtitle Full Ricks
// satu kata timing Whisper asli, ejaan persis narasi paket
// 67 kata. Satu-satunya teks di frame adalah subtitle.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import {
  AbsoluteFill, Audio, continueRender, delayRender, interpolate,
  staticFile, useCurrentFrame,
} from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import {
  type Asset3D,
  makeEnvChocolateMelt, makeEnvFinale, makeEnvGlueIntro,
  makeEnvGlueLab, makeEnvGlueStuck, makeEnvHook,
  makeEnvMicrowaveIntro, makeEnvPaperTear, makeEnvRadarRoom,
  makeEnvTapeIntro, makeEnvTapeSeal,
} from "./assetlib3d";
import { SUBTITLE_WORDS } from "./subtitleWords";

export const BENDA_FRAMES = 1020;
export const SHOT_MIDS = [35, 101, 217, 338, 400, 507, 632, 705, 785, 888, 979];
export const MOTION_FRAMES = 360;

type Seg = {
  until: number; env: () => Asset3D;
  camFrom: [number, number, number]; camTo: [number, number, number];
  target: [number, number, number]; targetTo?: [number, number, number];
  bg: string; sun?: string; sunI?: number;
};
type Shot = { id: string; start: number; end: number; segs: Seg[] };

// Batas shot dari batas kalimat Whisper: hook 0-2.14, nomor
// tiga 2.44-3.90, 1943 menyegel 4.40-9.84, tab robek
// 10.16-12.06, nomor dua 12.46-13.68, 1942 bidikan
// 14.26-19.04, nempel ditolak 19.58-22.26, nomor satu
// 22.64-23.98, 1945 radar 24.44-27.92, cokelat meleleh
// 27.92-31.10, tanya 31.32-32.92, ekor sampai 34.0.
// Kamera ORBIT busur plus dolly di SEMUA shot: ayunan x 5,9-6,6
// unit, dolly masuk 3,9-4,6 unit, y turun sekitar 2 unit, target
// melawan arah, jadi parallax foreground-background terbaca.
const SHOTS: Shot[] = [
  // S01 hook: Tiga benda di rumahmu lahir dari perang. Microwave
  // dapur terbuka, cokelat meleleh, lakban dan lem foreground.
  { id: "S01", start: 0, end: 71,
    segs: [{ until: 1, env: makeEnvHook, bg: "#E4D6BC", sun: "#FFF1D8", sunI: 2.0,
      camFrom: [-3.6, 4.5, 13.8], camTo: [2.7, 2.35, 9.2], target: [0.7, 3.2, -0.5], targetTo: [-0.5, 2.85, -0.5] }] },
  // S02: Nomor tiga, lakban kain. Gulungan raksasa menggelinding
  // masuk di pabrik amunisi.
  { id: "S02", start: 72, end: 131,
    segs: [{ until: 1, env: makeEnvTapeIntro, bg: "#C8BFA4", sun: "#FFE2B0", sunI: 1.95,
      camFrom: [3.7, 4.3, 13.6], camTo: [-2.6, 2.3, 9.4], target: [-0.6, 3.15, -0.5], targetTo: [0.45, 2.85, -0.5] }] },
  // S03: 1943, Vesta Stoudt usul lakban kain buat menyegel
  // kotak amunisi. Gulungan berjalan, strip menutup tutup.
  { id: "S03", start: 132, end: 303,
    segs: [{ until: 1, env: makeEnvTapeSeal, bg: "#C8BFA4", sun: "#FFE2B0", sunI: 1.95,
      camFrom: [-3.8, 4.6, 14.0], camTo: [2.8, 2.4, 9.6], target: [0.65, 3.2, -0.5], targetTo: [-0.55, 2.85, -0.5] }] },
  // S04: karena tab kertasnya sering robek. Tab kertas robek
  // jadi dua, serpihan beterbangan.
  { id: "S04", start: 304, end: 373,
    segs: [{ until: 1, env: makeEnvPaperTear, bg: "#C8BFA4", sun: "#FFE2B0", sunI: 1.95,
      camFrom: [3.5, 4.4, 13.2], camTo: [-2.7, 2.5, 9.2], target: [-0.55, 3.25, -0.5], targetTo: [0.45, 2.9, -0.5] }] },
  // S05: Nomor dua, lem super. Cetakan bidikan bening di lab.
  { id: "S05", start: 374, end: 427,
    segs: [{ until: 1, env: makeEnvGlueIntro, bg: "#B8C4BC", sun: "#F2F6E8", sunI: 1.95,
      camFrom: [-3.4, 4.2, 13.0], camTo: [2.5, 2.35, 9.0], target: [0.55, 3.15, -0.5], targetTo: [-0.45, 2.85, -0.5] }] },
  // S06: 1942, Harry Coover cari plastik bening buat bidikan
  // senjata. Laras dan target belakang, cairan dituang.
  { id: "S06", start: 428, end: 586,
    segs: [{ until: 1, env: makeEnvGlueLab, bg: "#B8C4BC", sun: "#F2F6E8", sunI: 1.95,
      camFrom: [3.8, 4.5, 14.0], camTo: [-2.8, 2.4, 9.5], target: [-0.65, 3.2, -0.5], targetTo: [0.55, 2.85, -0.5] }] },
  // S07: Hasilnya nempel ke semua benda, jadi ditolak. Untaian
  // lem melar, benda ikut terangkat, silang merah turun.
  { id: "S07", start: 587, end: 678,
    segs: [{ until: 1, env: makeEnvGlueStuck, bg: "#B8C4BC", sun: "#F2F6E8", sunI: 1.95,
      camFrom: [-3.6, 4.6, 13.6], camTo: [2.7, 2.5, 9.3], target: [0.6, 3.3, -0.5], targetTo: [-0.5, 2.95, -0.5] }] },
  // S08: Nomor satu, microwave. Pintu membuka, piringan
  // berputar, popcorn di samping.
  { id: "S08", start: 679, end: 732,
    segs: [{ until: 1, env: makeEnvMicrowaveIntro, bg: "#E4D6BC", sun: "#FFF1D8", sunI: 2.0,
      camFrom: [3.4, 4.1, 12.8], camTo: [-2.4, 2.3, 8.9], target: [-0.55, 3.1, -0.5], targetTo: [0.45, 2.82, -0.5] }] },
  // S09: 1945, insinyur radar Percy Spencer. Magnetron
  // bergelombang, piringan radar berputar.
  { id: "S09", start: 733, end: 838,
    segs: [{ until: 1, env: makeEnvRadarRoom, bg: "#9AA08E", sun: "#FFE2B0", sunI: 1.9,
      camFrom: [-3.7, 4.5, 13.8], camTo: [2.8, 2.4, 9.5], target: [0.65, 3.25, -0.5], targetTo: [-0.55, 2.9, -0.5] }] },
  // S10: sadar cokelat di kantongnya meleleh dekat magnetron.
  // Cokelat menetes, popcorn meletup, gelombang menyapu.
  { id: "S10", start: 839, end: 938,
    segs: [{ until: 1, env: makeEnvChocolateMelt, bg: "#9AA08E", sun: "#FFE2B0", sunI: 1.9,
      camFrom: [3.6, 4.4, 13.4], camTo: [-2.6, 2.35, 9.2], target: [-0.6, 3.2, -0.5], targetTo: [0.5, 2.85, -0.5] }] },
  // S11: Yang mana paling sering kamu pakai? Tiga benda sejajar
  // di dapur rumah, bergantian memantul.
  { id: "S11", start: 939, end: 1019,
    segs: [{ until: 1, env: makeEnvFinale, bg: "#E4D6BC", sun: "#FFF1D8", sunI: 2.0,
      camFrom: [-2.8, 4.3, 15.0], camTo: [2.2, 2.6, 11.8], target: [0.45, 3.15, -0.4], targetTo: [-0.35, 2.9, -0.4] }] },
];

// ------------------------------------------------------------------ scene
const CameraRig: React.FC<{ pos: THREE.Vector3; target: [number, number, number] }> = ({ pos, target }) => {
  const camera = useThree((s) => s.camera);
  camera.position.copy(pos);
  camera.lookAt(target[0], target[1], target[2]);
  camera.rotateZ(Math.sin(pos.x * 0.55) * 0.014);
  camera.updateProjectionMatrix();
  return null;
};
// Orbit busur: ayunan x besar, dolly z besar, y turun, plus
// tonjolan busur keluar di tengah supaya jalur kamera melengkung
// mengelilingi objek, bukan geser lurus frontal. Easing campuran
// linear dan smooth supaya kecepatan terasa sepanjang shot.
const glide = (a: [number, number, number], b: [number, number, number], u: number) => {
  const k = 0.72 * u + 0.28 * (u * u * (3 - 2 * u));
  const arc = Math.sin(u * Math.PI);
  return new THREE.Vector3(
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k + arc * 0.38,
    a[2] + (b[2] - a[2]) * k + arc * 1.15,
  );
};

const Stage: React.FC<{
  seg: Seg; segKey: string; u: number; frame: number; staticCam?: boolean;
}> = ({ seg, segKey, u, frame, staticCam }) => {
  const built = useMemo(
    () => seg.env(),
    // seg identity is fixed per segKey in the locked storyboard
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [segKey],
  );
  const t = frame / 30;
  built.update(t, u);
  const camPos = staticCam
    ? new THREE.Vector3(...seg.camFrom)
    : glide(seg.camFrom, seg.camTo, u);
  if (!staticCam) {
    camPos.y += Math.sin(t * 2.2) * 0.05;
    camPos.x += Math.sin(t * 1.7 + 1.3) * 0.04;
  }
  const camTarget = staticCam || !seg.targetTo
    ? seg.target
    : (glide(seg.target, seg.targetTo, u).toArray() as [number, number, number]);
  const sunI = seg.sunI ?? 2.0;
  return (
    <>
      <primitive object={built.g} />
      <hemisphereLight args={["#FFF6E0", "#5E6A4E", 1.0]} />
      <directionalLight position={[6, 10, 7]} intensity={sunI} color={seg.sun ?? "#FFF1D8"} castShadow
        shadow-mapSize-width={2048} shadow-mapSize-height={2048}
        shadow-camera-left={-9} shadow-camera-right={9}
        shadow-camera-top={9} shadow-camera-bottom={-9}
        shadow-camera-near={1} shadow-camera-far={48} shadow-bias={-0.0004} />
      <directionalLight position={[-7, 5, -4]} intensity={0.5} color="#DCE8F4" />
      <CameraRig pos={camPos} target={camTarget} />
    </>
  );
};

// ------------------------------------------------------------------ subtitle
// Full Ricks satu kata, satu-satunya teks di frame.
const Subtitle: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / 30;
  let idx = -1;
  for (let i = 0; i < SUBTITLE_WORDS.length; i++) {
    if (t >= SUBTITLE_WORDS[i][0]) idx = i; else break;
  }
  if (idx < 0) return null;
  const [start, end, word] = SUBTITLE_WORDS[idx];
  const nextStart = idx + 1 < SUBTITLE_WORDS.length ? SUBTITLE_WORDS[idx + 1][0] : end + 0.6;
  if (t >= nextStart) return null;
  const pop = interpolate(frame, [start * 30, start * 30 + 5], [1.22, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  return (
    <div style={{
      position: "absolute", top: "72%", left: 0, right: 0, textAlign: "center",
      fontFamily: '"Poppins", sans-serif', fontWeight: 800, fontSize: 96,
      color: "#FFFFFF", lineHeight: 1.05, transform: `scale(${pop})`,
      WebkitTextStroke: "10px #000000", paintOrder: "stroke fill",
      textShadow: "0 6px 0 rgba(0,0,0,0.55)",
    }}>
      {word}
    </div>
  );
};

// ------------------------------------------------------------------ comps
const useFont = () => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("Loading Benda Perang Poppins font"));
  useEffect(() => {
    document.fonts.load('800 96px "Poppins"').then(() => {
      setReady(true);
      continueRender(handle);
    }).catch((err) => {
      continueRender(handle);
      throw err;
    });
  }, [handle]);
  return ready;
};

const shotAt = (frame: number): { shot: Shot; seg: Seg; segIdx: number; segU: number } => {
  const shot = SHOTS.find((s) => frame >= s.start && frame <= s.end) ?? SHOTS[SHOTS.length - 1];
  const u = Math.min(1, Math.max(0, (frame - shot.start) / Math.max(1, shot.end - shot.start)));
  let segIdx = shot.segs.findIndex((s) => u <= s.until);
  if (segIdx < 0) segIdx = shot.segs.length - 1;
  const segStart = segIdx === 0 ? 0 : shot.segs[segIdx - 1].until;
  const segU = Math.min(1, Math.max(0, (u - segStart) / Math.max(0.001, shot.segs[segIdx].until - segStart)));
  return { shot, seg: shot.segs[segIdx], segIdx, segU };
};

const BendaPerangScene: React.FC<{ frame: number; audio: boolean }> = ({ frame, audio }) => {
  const ready = useFont();
  const { shot, seg, segIdx, segU } = shotAt(frame);
  return (
    <AbsoluteFill style={{ background: seg.bg }}>
      {audio ? <Audio src={staticFile("benda-perang-audio/mix.flac")} /> : null}
      {ready ? (
        <ThreeCanvas width={1080} height={1920} shadows
          gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
          camera={{ fov: 42, near: 0.1, far: 160 }}>
          <Stage seg={seg} segKey={`${shot.id}-${segIdx}`} u={segU} frame={frame} />
        </ThreeCanvas>
      ) : null}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <Subtitle frame={frame} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const BendaPerang: React.FC = () => {
  const frame = useCurrentFrame();
  return <BendaPerangScene frame={frame} audio />;
};

export const BendaPerangStills: React.FC = () => {
  const frame = useCurrentFrame();
  const mid = SHOT_MIDS[Math.min(frame, SHOT_MIDS.length - 1)];
  return <BendaPerangScene frame={mid} audio={false} />;
};

// Bukti gerak kamera diam: lakban menyegel, lem melar, pintu
// microwave, gelombang magnetron cokelat, trio penutup, lalu
// kamera glide pembanding parallax. Label hanya di comp QA ini,
// tidak pernah masuk video final.
const MOTION_SEGS: Array<{ label: string; seg: Seg; glideCam?: boolean }> = [
  { label: "1 LAKBAN SEGEL", seg: {
      until: 1, env: makeEnvTapeSeal, bg: "#C8BFA4", sun: "#FFE2B0", sunI: 1.95,
      camFrom: [0, 2.7, 11.4], camTo: [0, 2.7, 11.4], target: [0, 3.0, -0.4] } },
  { label: "2 LEM MELAR", seg: {
      until: 1, env: makeEnvGlueStuck, bg: "#B8C4BC", sun: "#F2F6E8", sunI: 1.95,
      camFrom: [0, 2.7, 11.4], camTo: [0, 2.7, 11.4], target: [0, 3.1, -0.4] } },
  { label: "3 MICROWAVE", seg: {
      until: 1, env: makeEnvMicrowaveIntro, bg: "#E4D6BC", sunI: 2.0,
      camFrom: [0, 2.7, 11.4], camTo: [0, 2.7, 11.4], target: [0, 3.0, -0.4] } },
  { label: "4 MAGNETRON COKELAT", seg: {
      until: 1, env: makeEnvChocolateMelt, bg: "#9AA08E", sun: "#FFE2B0", sunI: 1.9,
      camFrom: [0, 2.7, 11.4], camTo: [0, 2.7, 11.4], target: [0, 3.0, -0.4] } },
  { label: "5 TRIO PENUTUP", seg: {
      until: 1, env: makeEnvFinale, bg: "#E4D6BC", sunI: 2.0,
      camFrom: [0, 2.7, 12.6], camTo: [0, 2.7, 12.6], target: [0, 3.0, -0.4] } },
  { label: "6 KAMERA GLIDE", glideCam: true, seg: {
      until: 1, env: makeEnvHook, bg: "#E4D6BC", sunI: 2.0,
      camFrom: [-3.6, 4.5, 13.8], camTo: [2.7, 2.35, 9.2], target: [0.7, 3.2, -0.5], targetTo: [-0.5, 2.85, -0.5] } },
];

export const BendaPerangMotionTest: React.FC = () => {
  const frame = useCurrentFrame();
  const ready = useFont();
  const idx = Math.min(5, Math.floor(frame / 60));
  const local = frame - idx * 60;
  const { label, seg, glideCam } = MOTION_SEGS[idx];
  return (
    <AbsoluteFill style={{ background: seg.bg }}>
      {ready ? (
        <ThreeCanvas width={1080} height={1920} shadows
          gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
          camera={{ fov: 42, near: 0.1, far: 160 }}>
          <Stage seg={seg} segKey={`motion-${idx}`} u={local / 59} frame={frame}
            staticCam={!glideCam} />
        </ThreeCanvas>
      ) : null}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div style={{
          position: "absolute", top: 110, left: 0, right: 0, textAlign: "center",
          fontFamily: '"Poppins", sans-serif', fontWeight: 800, fontSize: 64,
          color: "#FFFFFF", WebkitTextStroke: "7px #000000", paintOrder: "stroke fill",
        }}>
          {label} - {local}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
