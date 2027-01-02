import { Composition } from "remotion";
import {
  GUNUNG_FRAMES, GunungApi, GunungApiMotionTest,
  GunungApiStills, MOTION_FRAMES, SHOT_MIDS,
} from "./videos/gunung-api/GunungApi";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="GunungApi" component={GunungApi}
        durationInFrames={GUNUNG_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="GunungApiStills" component={GunungApiStills}
        durationInFrames={SHOT_MIDS.length} fps={30} width={1080} height={1920} />
      <Composition id="GunungApiMotionTest" component={GunungApiMotionTest}
        durationInFrames={MOTION_FRAMES} fps={30} width={1080} height={1920} />
    </>
  );
};
