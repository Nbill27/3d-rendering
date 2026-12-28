import { Composition } from "remotion";
import {
  HEWAN_FRAMES, HewanMematikan, HewanMematikanMotionTest,
  HewanMematikanStills, MOTION_FRAMES, SHOT_MIDS,
} from "./videos/hewan-mematikan/HewanMematikan";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="HewanMematikan" component={HewanMematikan}
        durationInFrames={HEWAN_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="HewanMematikanStills" component={HewanMematikanStills}
        durationInFrames={SHOT_MIDS.length} fps={30} width={1080} height={1920} />
      <Composition id="HewanMematikanMotionTest" component={HewanMematikanMotionTest}
        durationInFrames={MOTION_FRAMES} fps={30} width={1080} height={1920} />
    </>
  );
};
