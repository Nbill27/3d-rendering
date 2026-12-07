import { Composition } from "remotion";
import { DesaShort } from "./videos/desa/DesaShort";

// Lonceng Tengah Malam: 1080x1920, 30 fps, 1800 frames (60.00 s).
// VO last word ends f1688 (56.28 s, Whisper-locked); end-card hold
// f1689-1799. Word timing lives in words.json (real Whisper copy, 138 words);
// shots.json is FINAL, storyboard-aligned, Whisper-locked.
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="DesaShort"
        component={DesaShort}
        durationInFrames={1800}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* Single-frame stills: render with `npx remotion still DesaStill
          --frame <N>`. Same component, same world, one frame at a time. */}
      <Composition
        id="DesaStill"
        component={DesaShort}
        durationInFrames={1800}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
