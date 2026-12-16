import { Composition } from "remotion";
import {
  ADITYA_FRAMES, Adityawarman, AdityawarmanMotionTest,
  AdityawarmanStills, MOTION_FRAMES, SHOT_MIDS,
} from "./videos/adityawarman/Adityawarman";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Adityawarman" component={Adityawarman}
        durationInFrames={ADITYA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="AdityawarmanStills" component={AdityawarmanStills}
        durationInFrames={SHOT_MIDS.length} fps={30} width={1080} height={1920} />
      <Composition id="AdityawarmanMotionTest" component={AdityawarmanMotionTest}
        durationInFrames={MOTION_FRAMES} fps={30} width={1080} height={1920} />
    </>
  );
};
