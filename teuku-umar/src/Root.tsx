import { Composition } from "remotion";
import {
  MOTION_FRAMES, SHOT_MIDS, TEUKU_FRAMES, TeukuUmar,
  TeukuUmarMotionTest, TeukuUmarStills,
} from "./videos/teuku-umar/TeukuUmar";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="TeukuUmar" component={TeukuUmar}
        durationInFrames={TEUKU_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="TeukuUmarStills" component={TeukuUmarStills}
        durationInFrames={SHOT_MIDS.length} fps={30} width={1080} height={1920} />
      <Composition id="TeukuUmarMotionTest" component={TeukuUmarMotionTest}
        durationInFrames={MOTION_FRAMES} fps={30} width={1080} height={1920} />
    </>
  );
};
