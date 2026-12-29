import { Composition } from "remotion";
import {
  PULAU_FRAMES, PulauTerbesar, PulauTerbesarMotionTest,
  PulauTerbesarStills, MOTION_FRAMES, SHOT_MIDS,
} from "./videos/pulau-terbesar/PulauTerbesar";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="PulauTerbesar" component={PulauTerbesar}
        durationInFrames={PULAU_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="PulauTerbesarStills" component={PulauTerbesarStills}
        durationInFrames={SHOT_MIDS.length} fps={30} width={1080} height={1920} />
      <Composition id="PulauTerbesarMotionTest" component={PulauTerbesarMotionTest}
        durationInFrames={MOTION_FRAMES} fps={30} width={1080} height={1920} />
    </>
  );
};
