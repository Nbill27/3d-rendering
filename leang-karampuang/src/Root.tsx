import { Composition } from "remotion";
import {
  LEANG_FRAMES, MOTION_FRAMES, LeangKarampuang, LeangKarampuangMotionTest,
  LeangKarampuangStills, SHOT_MIDS,
} from "./videos/leang-karampuang/LeangKarampuang";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="LeangKarampuang" component={LeangKarampuang}
        durationInFrames={LEANG_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="LeangKarampuangStills" component={LeangKarampuangStills}
        durationInFrames={SHOT_MIDS.length} fps={30} width={1080} height={1920} />
      <Composition id="LeangKarampuangMotionTest" component={LeangKarampuangMotionTest}
        durationInFrames={MOTION_FRAMES} fps={30} width={1080} height={1920} />
    </>
  );
};
