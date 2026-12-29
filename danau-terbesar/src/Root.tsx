import { Composition } from "remotion";
import {
  DANAU_FRAMES, DanauTerbesar, DanauTerbesarMotionTest,
  DanauTerbesarStills, MOTION_FRAMES, SHOT_MIDS,
} from "./videos/danau-terbesar/DanauTerbesar";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="DanauTerbesar" component={DanauTerbesar}
        durationInFrames={DANAU_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="DanauTerbesarStills" component={DanauTerbesarStills}
        durationInFrames={SHOT_MIDS.length} fps={30} width={1080} height={1920} />
      <Composition id="DanauTerbesarMotionTest" component={DanauTerbesarMotionTest}
        durationInFrames={MOTION_FRAMES} fps={30} width={1080} height={1920} />
    </>
  );
};
