import { Composition } from "remotion";
import {
  KRAKATAU_FRAMES, Krakatau, KrakatauMotionTest, KrakatauStills,
  MOTION_FRAMES, SHOT_MIDS,
} from "./videos/krakatau/Krakatau";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Krakatau" component={Krakatau}
        durationInFrames={KRAKATAU_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="KrakatauStills" component={KrakatauStills}
        durationInFrames={SHOT_MIDS.length} fps={30} width={1080} height={1920} />
      <Composition id="KrakatauMotionTest" component={KrakatauMotionTest}
        durationInFrames={MOTION_FRAMES} fps={30} width={1080} height={1920} />
    </>
  );
};
