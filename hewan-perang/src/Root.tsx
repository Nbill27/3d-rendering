import { Composition } from "remotion";
import {
  HEWAN_FRAMES, HewanPerang, HewanPerangMotionTest,
  HewanPerangStills, MOTION_FRAMES, SHOT_MIDS,
} from "./videos/hewan-perang/HewanPerang";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="HewanPerang" component={HewanPerang}
        durationInFrames={HEWAN_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="HewanPerangStills" component={HewanPerangStills}
        durationInFrames={SHOT_MIDS.length} fps={30} width={1080} height={1920} />
      <Composition id="HewanPerangMotionTest" component={HewanPerangMotionTest}
        durationInFrames={MOTION_FRAMES} fps={30} width={1080} height={1920} />
    </>
  );
};
