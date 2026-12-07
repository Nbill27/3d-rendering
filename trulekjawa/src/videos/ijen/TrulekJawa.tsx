// "TRULEK JAWA - Burung yang Dinyatakan Punah 2026" - 60.00 s vertical short
// (1800 f, frame table LOCKED 2026-12-07 dari Whisper VO wowo; 129 kata, 14 segmen).
// in the flat-characters-in-a-3D-toon-world style (same engine as the Kawah Ijen Ricks build).
// One three.js world (world.ts) posed per frame from the story timeline (story.ts). Post chain:
//   InkPass (world ink lines, own pass) -> lens blur pre + main (thin-lens DOF per shot from dofAt) ->
//   [bloom (emissive only) + NEUTRAL tone mapping + colour grade] (one merged EffectPass), MSAA 4.
// Ink runs before the DOF so lines blur with what they belong to; bloom after the DOF so glows defocus
// with their source; the grade is display-referred, so it comes after tone mapping.
// Framing changes ONLY via hard cut (no crossfades); on-screen text (one big
// narration word at the lower third, place label top) is an HTML overlay, not
// part of the 3D world. Ricks Clips subtitle style, FULL RICKS (wowo 2026-12-07 07:32):
// one narration word at a time, BIG, white with thick black outline, NO pill,
// centred at ~72% from the top of the frame. Big keywords are DELETED (Ricks has
// no separate keyword text; the narration word itself is the big text).
// Shot 19 (f1642-1799) is the END CARD (Sukuh v3 pattern): no 3D world, an HTML
// overlay with the framed real illustration, title, caption, credit, and the
// comment question fading in at f1740 after the last word. The CTA ("Mari jaga
// alam, sebelum semuanya terlambat") is spoken over the end card (f1642-1739),
// so WordSub still runs during S19.
// No em dash.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, Img, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur, GrainEffect } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { TOTAL, SHOTS, shotAt, dofAt, LABEL_FRAMES } from "./story";
import { WORDS } from "./words";
import { TRULEK_IMAGE } from "./realImage";

export const TRULEK_FRAMES = TOTAL;

type PostToggles = { ink: boolean; lens: boolean; pre: boolean; bloom: boolean; grade: boolean; grain: boolean };
const toggles = (): PostToggles => ({ ink: true, lens: true, pre: true, bloom: true, grade: true, grain: false, ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) });

/** Debug render of the ink pass: 0 = normal, 1 = ink mask only, 2 = world normal buffer.
 *  Passed as an input prop (--props '{"inkDebug":2}') for diagnostic stills; default 0. */
const inkDebug = (): number => ((getInputProps() as { inkDebug?: number }).inkDebug ?? 0);

const makeBloom = () => {
  // Ricks fix item 12: the threshold was 1.0, so nothing ever bloomed and
  // no glow spilled onto nearby surfaces. At 0.55 the fire, the sun disc
  // and the lamp-lit areas spill onto the mud and reeds (Ricks candle and
  // torch shots always spill). Grain stays OFF (toggles grain: false);
  // the fresh Ricks study shows no grain and no vignette.
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.85, luminanceThreshold: 0.55, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.8 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new World(), []);
  const target = useMemo(() => new THREE.Vector3(), []);
  const on = useMemo(toggles, []);
  const dbg = useMemo(inkDebug, []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.morning, GRADE_STRENGTH.morning),
    grain: new GrainEffect({ amount: 0.025, cellPx: 1.5 }),
  }), [camera, scene]);
  useEffect(() => () => { fx.ink.dispose?.(); }, [fx]);
  const post = useMemo(() => (
    <EffectComposer multisampling={4}>
      {on.ink ? <primitive object={fx.ink} /> : <></>}
      {on.lens && on.pre ? <primitive object={fx.lens.pre} /> : <></>}
      {on.lens ? <primitive object={fx.lens.main} /> : <></>}
      {on.bloom ? <primitive object={fx.bloom} /> : <></>}
      <primitive object={fx.tone} />
      {on.grade ? <primitive object={fx.grade} /> : <></>}
      {on.grain ? <primitive object={fx.grain} /> : <></>}
    </EffectComposer>
  ), [fx, on]);
  const cam = camera as THREE.PerspectiveCamera;
  const id = shotAt(f).id;
  target.copy(world.update(id, f, cam, scene));
  noInkFallback(world.root);
  const d = dofAt(f);
  cam.getWorldDirection(fwd);
  if (d.focus) fpt.set(...d.focus(f)); else fpt.copy(target);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d.cInf;
  const light = SHOTS[id - 1].light;
  gradeFor(fx.grade, light === "dawn" ? "morning" : light === "day" ? "day" : light === "dusk" ? "golden" : "smoke");
  fx.grain.seed = f;
  fx.ink.debug = dbg;
  return (
    <>
      <primitive object={world.root} />
      {post}
    </>
  );
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;

/** Ricks Clips subtitles, FULL RICKS (wowo 2026-12-07 07:32): one narration
 * word at a time, BIG, white with thick black outline, NO pill, centred at
 * ~72% from the top of the frame. Word timing is words.ts (generated from
 * Whisper timings of wowo's real VO); do NOT touch words.ts. During the 0.5 s
 * gaps between sentences nothing is shown. Font size 96px base, auto-shrinking
 * so a long word stays within ~46% of the frame width. One word at a time only.
 * No em dash. */
const WordSub: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const w = WORDS.find(([s, e]) => t >= s && t < e);
  if (!w) return null;
  const word = w[2].replace(/[,?.]+$/, "");
  // Base 96px, auto-shrink so a long word stays within ~500px (46% of 1080).
  // Poppins ExtraBold averages ~0.60em per character.
  const size = Math.min(96, Math.floor(500 / (Math.max(word.length, 1) * 0.6)));
  const stroke = Math.max(4, Math.round(size * 0.055));
  const drop = Math.max(5, Math.round(size * 0.075));
  // paddingTop 1340: top edge 69.8%, bottom edge ~75.2%, centre ~72.5% of 1920.
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1340, pointerEvents: "none" }}>
      <div style={{
        color: "#FFFFFF", textAlign: "center", maxWidth: 1020, padding: "0 16px", whiteSpace: "nowrap",
        fontFamily: '"Poppins", sans-serif', fontWeight: 800, fontSize: size, lineHeight: 1.08, letterSpacing: 1,
        WebkitTextStroke: `${stroke}px #0B0B0B`,
        paintOrder: "stroke fill",
        textShadow: `${drop}px ${drop}px 0 #0B0B0B`,
      }}>
        {word}
      </div>
    </AbsoluteFill>
  );
};

/** Trulek Jawa text system (Full Ricks, wowo 2026-12-07 07:32).
 * - Top label: "JAWA • 1939", 44px Poppins ExtraBold, white on a
 *   transparent black pill, top centre. WOWO RULE 2026-12-03 22:21: the label
 *   shows ONLY in the first 4-5 s (long text = 5 s, short = 4 s), then never
 *   again in the whole video. This label is short text (11 chars), so
 *   LABEL_FRAMES = 120 (4 s).
 * - Word-by-word narration subtitle: WordSub above, one BIG word at a time,
 *   white with thick black outline, NO pill, centred ~72% from the top.
 * - Big keywords: DELETED (Full Ricks). Ricks has no separate keyword text;
 *   the narration word itself is the big text.
 * - The S19 comment question is an HTML overlay on the end card (fades in at
 *   f1740, after the last spoken word), NOT part of the narration subtitle.
 * No em dash anywhere. */
const Overlays: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= LABEL_FRAMES) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 36, pointerEvents: "none" }}>
      <div style={{
        color: "#FFFFFF", background: "rgba(0,0,0,0.45)", borderRadius: 8, padding: "10px 22px",
        fontFamily: '"Poppins", sans-serif', fontWeight: 800, fontSize: 44, lineHeight: 1.1, letterSpacing: 2,
      }}>
        JAWA • 1939
      </div>
    </AbsoluteFill>
  );
};

/** End card (S19, f1642-1799, Sukuh v3 pattern): no 3D world, a full dark card
 * with the framed real illustration, title, caption, credit, and the comment
 * question. Layout (1080x1920, all measured so nothing overlaps the subtitle
 * word zone at 1340-1440): title top ~110; framed illustration ~250-945
 * (900 wide, 4:3, gold frame); caption ~985; credit ~1050; facts strip
 * ~1160-1215 (three chips: last record 1939, declared extinct 2026, coastal
 * marsh habitat); subtitle zone 1340-1440 (CTA words, WordSub still runs in
 * S19); comment question at ~1560, fading in at f1740 after the last word;
 * channel mark at ~1760. Ricks fix item 14: the facts strip and the channel
 * mark fill the empty bottom 40% of the old card.
 * The illustration is the Etel Vilaro plate (Handbook of the Birds of the
 * World, Lynx Edicions, via Birds of the World / Cornell Lab), shown at
 * wowo's explicit direction with credit; see ILLUSTRATION_NOTE.md. */
const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const qOpacity = Math.max(0, Math.min(1, (f - 1740) / 15));
  return (
    <AbsoluteFill style={{ background: "#0A0F1E", flexDirection: "column", alignItems: "center", paddingTop: 110, pointerEvents: "none" }}>
      <div style={{
        color: "#FFFFFF", textAlign: "center", fontFamily: '"Poppins", sans-serif', fontWeight: 800,
        fontSize: 96, lineHeight: 1.05, letterSpacing: 4,
        WebkitTextStroke: "5px #0B0B0B", paintOrder: "stroke fill",
        textShadow: "7px 7px 0 #0B0B0B",
      }}>
        TRULEK JAWA
      </div>
      <div style={{
        marginTop: 40, width: 900, padding: 12, background: "#E8D9A8",
        border: "6px solid #8A6D3B", boxShadow: "0 12px 40px rgba(0,0,0,0.6)",
      }}>
        <Img src={TRULEK_IMAGE} alt="Trulek Jawa illustration" style={{ display: "block", width: "100%", height: "auto" }} />
      </div>
      <div style={{
        marginTop: 36, color: "#FFFFFF", textAlign: "center", fontFamily: '"Poppins", sans-serif',
        fontWeight: 800, fontSize: 44, lineHeight: 1.1, letterSpacing: 1,
        WebkitTextStroke: "3px #0B0B0B", paintOrder: "stroke fill",
        textShadow: "4px 4px 0 #0B0B0B",
      }}>
        Vanellus macropterus - Punah 2026
      </div>
      <div style={{
        marginTop: 14, color: "#B8C0D0", textAlign: "center", fontFamily: '"Poppins", sans-serif',
        fontWeight: 400, fontSize: 26, lineHeight: 1.3, maxWidth: 960,
      }}>
        Ilustrasi: Etel Vilaro, Handbook of the Birds of the World (Lynx Edicions), via Birds of the World / Cornell Lab
      </div>
      <div style={{
        marginTop: 30, display: "flex", flexDirection: "row", justifyContent: "center", gap: 16, width: 960,
      }}>
        {["Terakhir tercatat 1939", "Dinyatakan punah 2026", "Habitat: rawa pesisir Jawa"].map((t) => (
          <div key={t} style={{
            flex: 1, textAlign: "center", color: "#FFD60A", background: "rgba(255,214,10,0.08)",
            border: "2px solid #8A6D3B", borderRadius: 10, padding: "12px 8px",
            fontFamily: '"Poppins", sans-serif', fontWeight: 700, fontSize: 28, lineHeight: 1.15,
          }}>
            {t}
          </div>
        ))}
      </div>
      <div style={{
        position: "absolute", top: 1560, left: 0, right: 0, textAlign: "center",
        color: "#FFD60A", fontFamily: '"Poppins", sans-serif', fontWeight: 800,
        fontSize: 52, lineHeight: 1.2, padding: "0 60px", opacity: qOpacity,
        WebkitTextStroke: "3px #0B0B0B", paintOrder: "stroke fill",
        textShadow: "4px 4px 0 #0B0B0B",
      }}>
        Pernah dengar Trulek Jawa sebelumnya? Tulis di komentar.
      </div>
      <div style={{
        position: "absolute", top: 1760, left: 0, right: 0, textAlign: "center",
        color: "#FFFFFF", fontFamily: '"Poppins", sans-serif', fontWeight: 800,
        fontSize: 40, letterSpacing: 6,
      }}>
        INFOIN AJA
      </div>
    </AbsoluteFill>
  );
};

export const TrulekJawaShort: React.FC = () => {
  // Don't render until the bundled Poppins font is actually loaded,
  // otherwise the first frames fall back to Arial and the stills lie.
  const [fontHandle] = useState(() => delayRender("Loading Poppins subtitle font"));
  useEffect(() => {
    let done = false;
    const finish = () => { if (!done) { done = true; continueRender(fontHandle); } };
    Promise.all([
      document.fonts.load('800 100px "Poppins"'),
    ]).then(finish).catch(finish);
    return () => { done = true; };
  }, [fontHandle]);
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#0A0F1E" }}>
      {f >= 1642 ? (
        <EndCard />
      ) : (
        <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
          camera={{ fov: 40, near: 0.2, far: 1500 }}>
          <Inner />
        </ThreeCanvas>
      )}
      <WordSub />
      <Overlays />
    </AbsoluteFill>
  );
};
