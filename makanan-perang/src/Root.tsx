import { Composition } from "remotion";
import {
  MAKANAN_FRAMES, MakananPerang, MakananPerangMotionTest,
  MakananPerangStills, MOTION_FRAMES, SHOT_MIDS,
} from "./videos/makanan-perang/MakananPerang";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="MakananPerang" component={MakananPerang}
        durationInFrames={MAKANAN_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="MakananPerangStills" component={MakananPerangStills}
        durationInFrames={SHOT_MIDS.length} fps={30} width={1080} height={1920} />
      <Composition id="MakananPerangMotionTest" component={MakananPerangMotionTest}
        durationInFrames={MOTION_FRAMES} fps={30} width={1080} height={1920} />
    </>
  );
};
