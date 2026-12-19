import { Composition } from "remotion";
import {
  MUARA_FRAMES, MOTION_FRAMES, MuaraTakus, MuaraTakusMotionTest,
  MuaraTakusStills, SHOT_MIDS,
} from "./videos/muara-takus/MuaraTakus";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="MuaraTakus" component={MuaraTakus}
        durationInFrames={MUARA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="MuaraTakusStills" component={MuaraTakusStills}
        durationInFrames={SHOT_MIDS.length} fps={30} width={1080} height={1920} />
      <Composition id="MuaraTakusMotionTest" component={MuaraTakusMotionTest}
        durationInFrames={MOTION_FRAMES} fps={30} width={1080} height={1920} />
    </>
  );
};
