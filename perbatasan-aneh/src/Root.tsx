import { Composition } from "remotion";
import {
  PERBATASAN_FRAMES, PerbatasanAneh, PerbatasanAnehMotionTest,
  PerbatasanAnehStills, MOTION_FRAMES, SHOT_MIDS,
} from "./videos/perbatasan-aneh/PerbatasanAneh";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="PerbatasanAneh" component={PerbatasanAneh}
        durationInFrames={PERBATASAN_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="PerbatasanAnehStills" component={PerbatasanAnehStills}
        durationInFrames={SHOT_MIDS.length} fps={30} width={1080} height={1920} />
      <Composition id="PerbatasanAnehMotionTest" component={PerbatasanAnehMotionTest}
        durationInFrames={MOTION_FRAMES} fps={30} width={1080} height={1920} />
    </>
  );
};
