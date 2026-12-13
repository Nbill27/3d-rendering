import { Composition } from "remotion";
import { AntasariAssetPreview, PREVIEW_ASSETS } from "./videos/antasari/AssetPreview";
import {
  Antasari, AntasariMotionTest, AntasariStills,
  ANTASARI_FRAMES, MOTION_FRAMES, SHOT_MIDS,
} from "./videos/antasari/Antasari";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Antasari"
        component={Antasari}
        durationInFrames={ANTASARI_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="AntasariStills"
        component={AntasariStills}
        durationInFrames={SHOT_MIDS.length}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="AntasariMotionTest"
        component={AntasariMotionTest}
        durationInFrames={MOTION_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="AntasariAssetPreview"
        component={AntasariAssetPreview}
        durationInFrames={PREVIEW_ASSETS.length}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
