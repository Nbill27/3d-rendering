// The 3D world for the 4 test shots, all from code: three.js boxes,
// planes and cylinders with canvas-painted textures. No GLB, no images,
// no AI art. Characters are 2D bean-head cards (textures.ts) standing
// on the ground plane, never stickers: they cast no shadow on the
// backdrop but stand in the 3D room with a floor and foreground blur.
// Every motion is a pure deterministic function of the frame, so a
// still and a motion clip show the same world. Min 3 purposeful
// environment movements per test shot, from the first second.
// Only N04, N06, N13, N30 are built. Any other shot id renders a dark
// painted backdrop only; that is a placeholder, not a built shot.
import React, { useMemo } from "react";
import { charCard, fanBlades, motorBike, phoneScreen, roomBackdrop, softDot, thumbTexture, warungBackdrop } from "./textures";
import { kenBurns, shotAt, type ShotDef } from "./story";

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => {
  const u = clamp01(x);
  return u * u * (3 - 2 * u);
};

const Backdrop: React.FC<{ shot: ShotDef }> = ({ shot }) => {
  const tex = useMemo(
    () =>
      shot.id === "N13" || shot.id === "N30"
        ? warungBackdrop()
        : roomBackdrop(shot.light === "night" ? "night" : "morning"),
    [shot]
  );
  return (
    <mesh position={[0, 0, -3.2]}>
      {/* FIX1: plane was 6.4x11.4, smaller than the camera frustum at
          this depth (fov 40, cam z 14, distance 17.2: visible 7.04 wide
          x 12.52 high), so dark AbsoluteFill bars showed top, bottom
          and sides, about a quarter of the frame. Now 7.8x13.9, larger
          than the frustum plus the 0.04 Ken Burns drift, so the painted
          backdrop covers the whole frame. Aspect 0.561 matches the
          1080x1920 texture, so painted elements keep their fractions. */}
      <planeGeometry args={[7.8, 13.9]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
};

const Floor: React.FC<{ color: string }> = ({ color }) => (
  <mesh position={[0, -4.6, -0.5]} rotation={[-Math.PI / 2.35, 0, 0]}>
    <planeGeometry args={[8, 5.5]} />
    <meshLambertMaterial color={color} />
  </mesh>
);

/** Deterministic dust / steam points. Pure function of the frame. */
const Motes: React.FC<{ f: number; count: number; warm: boolean }> = ({ f, count, warm }) => {
  const { positions, dot } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = ((i * 0.731) % 1) * 5.4 - 2.7;
      positions[i * 3 + 1] = ((i * 0.417) % 1) * 9 - 4.5;
      positions[i * 3 + 2] = -2.4 + ((i * 0.191) % 1) * 2.2;
    }
    return { positions, dot: softDot() };
  }, [count]);
  const moved = useMemo(() => {
    const out = new Float32Array(positions.length);
    for (let i = 0; i < count; i++) {
      const speed = 0.006 + (i % 3) * 0.004;
      out[i * 3] = positions[i * 3] + Math.sin(f * 0.02 + i) * 0.18;
      out[i * 3 + 1] = -4.5 + (((positions[i * 3 + 1] + 4.5 + f * speed) % 9) + 9) % 9;
      out[i * 3 + 2] = positions[i * 3 + 2];
    }
    return out;
  }, [f, positions, count]);
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[moved, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.14}
        map={dot}
        transparent
        opacity={warm ? 0.5 : 0.35}
        color={warm ? "#F5E6B8" : "#CFE0F5"}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
};

/** The generic Kakek Zeus phone, held in frame. The screen is a code
 *  texture; the thumb is a code-drawn hand card that taps on the tap
 *  word. No brand, no game name, no URL, no invitation. */
const Phone: React.FC<{ f: number; state: "wait" | "feed" | "win100"; tapAt: number; scale?: number }> = ({ f, state, tapAt, scale = 1 }) => {
  const tex = useMemo(() => phoneScreen(state), [state]);
  const t = f / 30;
  const tap = smooth((t - tapAt) / 0.12) * (1 - smooth((t - tapAt - 0.18) / 0.12));
  return (
    <group position={[0, 0.4, 0]} scale={scale}>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[2.0, 3.3, 0.16]} />
        <meshLambertMaterial color="#17181A" />
      </mesh>
      <mesh position={[0, 0, 0.1]}>
        <planeGeometry args={[1.8, 2.9]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      {/* Screen blink: the glow breathes, it never goes dark. */}
      <mesh position={[0, 0, 0.11]}>
        <planeGeometry args={[1.8, 2.9]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.05 + 0.03 * Math.sin(f * 0.3)} depthWrite={false} />
      </mesh>
      {/* FIX1: thumb was a plain tan box, read as a wooden plank. Now
          a code-drawn thumb card (oval, rounded tip, nail, crease),
          at the bottom-right corner of the screen so it never covers
          the centred SALDO / 100.000 / MENANG text. */}
      <mesh position={[0.66, -1.28 + tap * 0.18, 0.22]} rotation={[0, 0, -0.3]}>
        <planeGeometry args={[0.42, 0.84]} />
        <meshBasicMaterial map={thumbTexture()} transparent toneMapped={false} />
      </mesh>
    </group>
  );
};

const UjangkejuCard: React.FC<{ f: number; shirt: "plain" | "kdm"; x: number; y: number; lean?: number }> = ({ f, shirt, x, y, lean = 0 }) => {
  const tex = useMemo(() => charCard("ujangkeju", shirt), [shirt]);
  const breathe = Math.sin(f * 0.11) * 0.02;
  return (
    <group position={[x, y + breathe, 0]} rotation={[0, 0, lean + Math.sin(f * 0.05) * 0.01]}>
      <mesh>
        <planeGeometry args={[2.0, 4.0]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} />
      </mesh>
    </group>
  );
};

const TemanCard: React.FC<{ f: number; x: number; y: number }> = ({ f, x, y }) => {
  const tex = useMemo(() => charCard("ujangkeju", "teman"), []);
  const breathe = Math.sin(f * 0.11 + 1.3) * 0.02;
  return (
    <group position={[x, y + breathe, -0.4]}>
      <mesh>
        <planeGeometry args={[1.8, 3.6]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} />
      </mesh>
    </group>
  );
};

/** N04: macro HP, Kakek Zeus waiting, saldo kecil. */
const ShotN04: React.FC<{ f: number }> = ({ f }) => (
  <group>
    <Backdrop shot={shotAt(f)} />
    <Floor color="#4A3220" />
    <Phone f={f} state="wait" tapAt={11.85} scale={1.55} />
    <Motes f={f} count={70} warm={false} />
    {/* Fan, blurred in the background, always turning. */}
    <mesh position={[-2.2, 2.6, -2.2]} rotation={[0, 0, f * 0.22]}>
      <planeGeometry args={[1.1, 1.1]} />
      <meshBasicMaterial map={fanBlades()} transparent toneMapped={false} opacity={0.85} />
    </mesh>
  </group>
);

/** N06: macro HP, feeding the old man, loading ring. */
const ShotN06: React.FC<{ f: number }> = ({ f }) => (
  <group>
    <Backdrop shot={shotAt(f)} />
    <Floor color="#4A3220" />
    <Phone f={f} state="feed" tapAt={17.85} scale={1.55} />
    <Motes f={f} count={70} warm={false} />
    <mesh position={[-2.2, 2.6, -2.2]} rotation={[0, 0, f * 0.22]}>
      <planeGeometry args={[1.1, 1.1]} />
      <meshBasicMaterial map={fanBlades()} transparent toneMapped={false} opacity={0.85} />
    </mesh>
  </group>
);

/** N13: warung kopi, medium. Ujangkeju (KDM shirt, N13 >= N08) leans
 *  over the table toward Teman, who has the wallet and pay slip. */
const ShotN13: React.FC<{ f: number; shot: ShotDef }> = ({ f, shot }) => {
  const u = clamp01((f - shot.a) / Math.max(1, shot.b - shot.a));
  const lean = -0.06 * smooth(u / 0.4);
  const motorX = -3.2 + u * 6.4;
  return (
    <group>
      <Backdrop shot={shot} />
      <Floor color="#3A2A18" />
      {/* FIX1: warung table. Was top at y -2.49 while the characters
          stood at y -1.1, so their sandals landed on the table top in
          screen space and they read as standing ON the table. Now the
          table top is at waist height (y -2.10) and the characters
          stand at y -2.2 with feet at about y -3.9 on the floor in
          front of the table, the table in front of their lower legs. */}
      <mesh position={[0, -2.21, -0.6]}>
        <boxGeometry args={[4.6, 0.22, 1.6]} />
        <meshLambertMaterial color="#7A5A3A" />
      </mesh>
      <mesh position={[-1.8, -3.21, -0.6]}>
        <boxGeometry args={[0.22, 2.0, 0.22]} />
        <meshLambertMaterial color="#5A3A22" />
      </mesh>
      <mesh position={[1.8, -3.21, -0.6]}>
        <boxGeometry args={[0.22, 2.0, 0.22]} />
        <meshLambertMaterial color="#5A3A22" />
      </mesh>
      {/* Two coffee glasses, steam rising from each. */}
      {[-0.9, 0.9].map((x) => (
        <group key={x} position={[x, -1.85, -0.2]}>
          <mesh>
            <cylinderGeometry args={[0.22, 0.18, 0.5, 20]} />
            <meshLambertMaterial color="#3A2412" />
          </mesh>
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.19, 0.19, 0.06, 20]} />
            <meshBasicMaterial color="#2A1608" toneMapped={false} />
          </mesh>
        </group>
      ))}
      <Motes f={f} count={50} warm />
      {/* Wallet and pay slip ON the table, not floating. The slip lies
          flat on the table top in front of Teman; the wallet sits on
          the table next to it. */}
      <mesh position={[1.1, -2.02, -0.1]} rotation={[0, 0, 0.2]}>
        <boxGeometry args={[0.7, 0.08, 0.45]} />
        <meshLambertMaterial color="#5A3A22" />
      </mesh>
      <mesh position={[0.4, -2.06, -0.1]} rotation={[-Math.PI / 2.3, 0, -0.12]}>
        <planeGeometry args={[0.8, 0.5]} />
        <meshBasicMaterial color="#F5F0E8" toneMapped={false} />
      </mesh>
      {/* FIX1: motor was a featureless yellow plane at y -1.2 in the
          middle of the frame, read as a floating yellow slip. Now a
          code-drawn motorbike silhouette riding on the road at y -3.4,
          far down the road behind the table. */}
      <mesh position={[motorX, -3.4, -2.6]}>
        <planeGeometry args={[0.9, 0.45]} />
        <meshBasicMaterial map={motorBike()} transparent toneMapped={false} />
      </mesh>
      {/* Hanging warung lamp, swaying. FIX1: cord lengthened so it
          reaches the bulb (was a gap between cord end and bulb top),
          bulb shrunk from r0.30 to r0.22. */}
      <group position={[0, 3.4, -1.6]} rotation={[0, 0, Math.sin(f * 0.05) * 0.04]}>
        <mesh position={[0, -0.9, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 1.8, 8]} />
          <meshBasicMaterial color="#0B0B0B" toneMapped={false} />
        </mesh>
        <mesh position={[0, -1.85, 0]}>
          <sphereGeometry args={[0.22, 16, 12]} />
          <meshBasicMaterial color="#F5C86A" toneMapped={false} />
        </mesh>
      </group>
      <TemanCard f={f} x={1.35} y={-2.2} />
      <UjangkejuCard f={f} shirt="kdm" x={-1.35} y={-2.2} lean={lean} />
    </group>
  );
};

/** N30: close-up, Ujangkeju holds the phone up, screen shows 100.000. */
const ShotN30: React.FC<{ f: number; shot: ShotDef }> = ({ f, shot }) => {
  const u = clamp01((f - shot.a) / Math.max(1, shot.b - shot.a));
  const lift = smooth((u - 0.55) / 0.3) * 0.5;
  return (
    <group>
      <Backdrop shot={shot} />
      <Floor color="#3A2A18" />
      <Motes f={f} count={60} warm />
      {/* Warung lamp swaying, leaves outside the warung. FIX1: was a
          bare sphere with no cord, read as a floating yellow ball.
          Now a cord from above down to the bulb, bulb shrunk r0.26
          to r0.20. */}
      <group position={[1.8, 3.2, -1.8]} rotation={[0, 0, Math.sin(f * 0.05 + 0.8) * 0.05]}>
        <mesh position={[0, -0.55, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 1.1, 8]} />
          <meshBasicMaterial color="#0B0B0B" toneMapped={false} />
        </mesh>
        <mesh position={[0, -1.2, 0]}>
          <sphereGeometry args={[0.2, 16, 12]} />
          <meshBasicMaterial color="#F5C86A" toneMapped={false} />
        </mesh>
      </group>
      <UjangkejuCard f={f} shirt="kdm" x={-0.7} y={-1.0} lean={-0.03} />
      <group position={[1.15, -0.6 + lift, 0.6]} rotation={[0, 0, -0.35 + lift * 0.2]}>
        <Phone f={f} state="win100" tapAt={85.6} scale={0.85} />
      </group>
    </group>
  );
};

export const World: React.FC<{ shot: ShotDef; f: number }> = ({ shot, f }) => {
  const drift = kenBurns(shot, f);
  return (
    <group position={[drift, 0, 0]}>
      {shot.id === "N04" ? (
        <ShotN04 f={f} />
      ) : shot.id === "N06" ? (
        <ShotN06 f={f} />
      ) : shot.id === "N13" ? (
        <ShotN13 f={f} shot={shot} />
      ) : shot.id === "N30" ? (
        <ShotN30 f={f} shot={shot} />
      ) : (
        <group>
          <Backdrop shot={shot} />
          <Floor color="#3A2A18" />
          <Motes f={f} count={40} warm={false} />
        </group>
      )}
    </group>
  );
};
