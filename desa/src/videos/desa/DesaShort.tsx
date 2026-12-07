// "LONCENG TENGAH MALAM" - 60.00 s vertical short (1800 f, 30 fps).
// Path A: our own Remotion + three.js voxel pipeline. One shared night
// village world (world.ts), posed per frame from the shot keys (camera.ts).
// No DOF. Subtitles are Full Ricks: one narration word at a time, white
// with a thick black outline, no black pill, centred ~72% from the top.
// Word timing comes from words.json (Whisper VO, 138 words); swapping that
// file relocks the subtitles with no code change. No em dash.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { buildWorld, createFoodBowl, LAMP_POSITIONS, type World } from "./world";
import { createPlayer, type Player, type PlayerPoseName } from "./player";
import { createCat, type Cat, type CatPoseName } from "./cat";
import { createVillager, type Villager, type VillagerPoseName } from "./villagers";
import { cameraAt, figuresAt, shotAt, ENDCARD_START, type FigurePlacement } from "./camera";
import { loadBlockTextures, loadSkinTexture } from "./textures";
import wordsRaw from "./words.json";

type Word = { w: string; beat: number; s: number; e: number };
const WORDS = wordsRaw as Word[];
const ENDCARD_TEXT = "Kalau kamu jadi Bara, berani keluar nggak?";

const ROBE_COLORS: Record<string, number> = {
  brown: 0x6b4a2a,
  green: 0x4a6b35,
  purple: 0x5e3a6b,
};

const Inner: React.FC<{
  world: World;
  bara: Player;
  cat: Cat;
  villagers: Villager[];
  bowl: THREE.Group;
}> = ({ world, bara, cat, villagers, bowl }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const cam = camera as THREE.PerspectiveCamera;

  // Night look: dark blue background + distance fog.
  scene.background = useMemo(() => new THREE.Color(0x0a1226), []);
  scene.fog = useMemo(() => new THREE.Fog(0x0a1226, 35, 130), []);

  const cs = cameraAt(f);
  cam.position.copy(cs.position);
  cam.lookAt(cs.lookAt);
  cam.fov = cs.fov;
  cam.updateProjectionMatrix();

  // Bell swings only in S10 (f1141-1236); otherwise it hangs still.
  const shot = shotAt(f);
  const swing =
    shot.id === "S10"
      ? Math.sin(((f - shot.start) / 30) * 2.4) * 0.16
      : Math.sin((f / 30) * 0.5) * 0.008;
  world.bellPivot.rotation.z = swing;

  // Figures for this shot.
  const figs = figuresAt(f);
  const place = (
    g: THREE.Group,
    p: FigurePlacement | undefined,
    apply: (pose: string, frame: number) => void,
    poseDefault: string,
  ) => {
    if (!p) {
      g.visible = false;
      return;
    }
    g.visible = true;
    g.position.set(p.pos[0], p.pos[1], p.pos[2]);
    g.rotation.y = (p.yaw * Math.PI) / 180;
    apply(p.pose || poseDefault, f);
  };
  place(bara.group, figs.bara, (po, fr) => bara.applyPose(po as PlayerPoseName, fr), "idle");
  place(cat.group, figs.cat, (po, fr) => cat.applyPose(po as CatPoseName, fr), "sit");
  const vFigs = figs.villagers ?? [];
  villagers.forEach((v, i) => {
    const vf = vFigs[i];
    if (!vf) {
      v.group.visible = false;
      return;
    }
    v.group.visible = true;
    v.group.position.set(vf.pos[0], vf.pos[1], vf.pos[2]);
    v.group.rotation.y = (vf.yaw * Math.PI) / 180;
    v.applyPose((vf.pose || "walk") as VillagerPoseName, f);
  });
  bowl.visible = !!figs.bowl;
  if (figs.bowl) bowl.position.set(5.0, 0, 5.2);

  return (
    <>
      <primitive object={world.group} dispose={null} />
      <primitive object={bara.group} dispose={null} />
      <primitive object={cat.group} dispose={null} />
      {villagers.map((v, i) => (
        <primitive key={i} object={v.group} dispose={null} />
      ))}
      <primitive object={bowl} dispose={null} />
      {/* Night lighting: hemisphere + cool moon directional + 4 warm lamp
          points + 1 warm interior point (bara-house bedside lamp, lifts the
          east wall and the bed in S03/S13; the lamp mesh itself is emissive).
          Levels cut for QA batch 1: the first grade read as daylight on
          every upward face (grass especially) while the sky was night.
          Fix round 2 lifts hemisphere/directional a touch (0.85/1.05) so the
          S01 foreground grass and house-south roof read as night surfaces
          instead of black slabs. */}
      <hemisphereLight args={[0x2a3a5f, 0x1a1410, 0.85]} />
      <ambientLight args={[0x1a2030, 0.45]} />
      <directionalLight args={[0x9db8e8, 1.05]} position={[40, 50, -60]} />
      {/* Bara-house interior lamp: warm point at the bedside lamp (11,1,3). */}
      <pointLight args={[0xffb46b, 6, 7, 2]} position={[10, 2, 3]} />
      {LAMP_POSITIONS.map(([x, y, z], i) => (
        <pointLight
          key={i}
          args={[0xffb347, 20, 15, 1.8]}
          position={[x, y, z]}
        />
      ))}
    </>
  );
};

/** Full Ricks subtitles: one narration word at a time, BIG, white with a
 *  thick black outline, NO pill, centred ~72% from the top. Timing is
 *  words.json (Whisper); during gaps between words nothing shows.
 *  Font size 96px base, auto-shrinking so a long word stays in frame. */
const WordSub: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const w = WORDS.find((word) => t >= word.s && t < word.e);
  if (!w) return null;
  const word = w.w.replace(/[,?.!]+$/, "");
  const size = Math.min(96, Math.floor(500 / (Math.max(word.length, 1) * 0.6)));
  const stroke = Math.max(4, Math.round(size * 0.055));
  const drop = Math.max(5, Math.round(size * 0.075));
  // paddingTop 1340: top edge ~69.8%, centre ~72.5% of 1920.
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1340, pointerEvents: "none" }}>
      <div
        style={{
          color: "#FFFFFF", textAlign: "center", maxWidth: 1020, padding: "0 16px", whiteSpace: "nowrap",
          fontFamily: '"Poppins", sans-serif', fontWeight: 800, fontSize: size, lineHeight: 1.08, letterSpacing: 1,
          WebkitTextStroke: `${stroke}px #0B0B0B`,
          paintOrder: "stroke fill",
          textShadow: `${drop}px ${drop}px 0 #0B0B0B`,
        }}
      >
        {word}
      </div>
    </AbsoluteFill>
  );
};

/** End card (f1689-1799): the comment question as on-screen text over the
 *  S14 wide hold, centred lower-middle, white with thick black outline. */
const EndCardText: React.FC = () => {
  const f = useCurrentFrame();
  if (f < ENDCARD_START) return null;
  const fade = Math.min(1, (f - ENDCARD_START) / 10);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1450, pointerEvents: "none" }}>
      <div
        style={{
          color: "#FFFFFF", textAlign: "center", maxWidth: 980, padding: "0 16px", opacity: fade,
          fontFamily: '"Poppins", sans-serif', fontWeight: 800, fontSize: 60, lineHeight: 1.15, letterSpacing: 0.5,
          WebkitTextStroke: "4px #0B0B0B",
          paintOrder: "stroke fill",
          textShadow: "6px 6px 0 #0B0B0B",
        }}
      >
        {ENDCARD_TEXT}
      </div>
    </AbsoluteFill>
  );
};

export const DesaShort: React.FC = () => {
  const [fontHandle] = useState(() => delayRender("Loading Poppins subtitle font"));
  const [assetsHandle] = useState(() => delayRender("Loading Desa textures + skin"));
  const [assets, setAssets] = useState<{
    world: World;
    bara: Player;
    cat: Cat;
    villagers: Villager[];
    bowl: THREE.Group;
  } | null>(null);

  useEffect(() => {
    let done = false;
    const finish = () => {
      if (!done) {
        done = true;
        continueRender(fontHandle);
      }
    };
    Promise.all([document.fonts.load('800 100px "Poppins"')])
      .then(finish)
      .catch(finish);
    return () => {
      done = true;
    };
  }, [fontHandle]);

  useEffect(() => {
    let alive = true;
    let done = false;
    const finish = () => {
      if (!done) {
        done = true;
        continueRender(assetsHandle);
      }
    };
    Promise.all([loadBlockTextures(), loadSkinTexture()])
      .then(([textures, skin]) => {
        if (!alive) return;
        const world = buildWorld(textures);
        const bara = createPlayer(skin);
        const catObj = createCat();
        const villagers = [
          createVillager(ROBE_COLORS.brown),
          createVillager(ROBE_COLORS.green),
        ];
        const bowl = createFoodBowl();
        setAssets({ world, bara, cat: catObj, villagers, bowl });
        finish();
      })
      .catch((err) => {
        // eslint-disable-next-line no-console
        console.error("Desa asset load failed", err);
        finish();
      });
    return () => {
      alive = false;
    };
  }, [assetsHandle]);

  if (!assets) return <AbsoluteFill style={{ background: "#0a1226" }} />;

  return (
    <AbsoluteFill style={{ background: "#0a1226" }}>
      <ThreeCanvas
        width={1080}
        height={1920}
        gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
        camera={{ fov: 50, near: 0.1, far: 300 }}
      >
        <Inner
          world={assets.world}
          bara={assets.bara}
          cat={assets.cat}
          villagers={assets.villagers}
          bowl={assets.bowl}
        />
      </ThreeCanvas>
      <WordSub />
      <EndCardText />
    </AbsoluteFill>
  );
};
