import { Composition } from "remotion";
import {
  MOTION_FRAMES, PULAU_RUN_FRAMES, PulauRun, PulauRunMotionTest,
  PulauRunStills, SHOT_MIDS,
} from "./videos/pulau-run/PulauRun";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="PulauRun" component={PulauRun}
        durationInFrames={PULAU_RUN_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="PulauRunStills" component={PulauRunStills}
        durationInFrames={SHOT_MIDS.length} fps={30} width={1080} height={1920} />
      <Composition id="PulauRunMotionTest" component={PulauRunMotionTest}
        durationInFrames={MOTION_FRAMES} fps={30} width={1080} height={1920} />
    </>
  );
};
