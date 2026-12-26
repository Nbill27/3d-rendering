import { Composition } from "remotion";
import {
  BENDA_FRAMES, BendaPerang, BendaPerangMotionTest,
  BendaPerangStills, MOTION_FRAMES, SHOT_MIDS,
} from "./videos/benda-perang/BendaPerang";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="BendaPerang" component={BendaPerang}
        durationInFrames={BENDA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="BendaPerangStills" component={BendaPerangStills}
        durationInFrames={SHOT_MIDS.length} fps={30} width={1080} height={1920} />
      <Composition id="BendaPerangMotionTest" component={BendaPerangMotionTest}
        durationInFrames={MOTION_FRAMES} fps={30} width={1080} height={1920} />
    </>
  );
};
