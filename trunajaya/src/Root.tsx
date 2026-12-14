import { Composition } from "remotion";
import { TrunajayaAssetPreview, PREVIEW_ASSETS } from "./videos/trunajaya/AssetPreview";
import {
  Trunajaya, TrunajayaMotionTest, TrunajayaStills,
  MOTION_FRAMES, TRUNAJAYA_FRAMES,
} from "./videos/trunajaya/Trunajaya";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Trunajaya"
        component={Trunajaya}
        durationInFrames={TRUNAJAYA_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="TrunajayaStills"
        component={TrunajayaStills}
        durationInFrames={14}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="TrunajayaMotionTest"
        component={TrunajayaMotionTest}
        durationInFrames={MOTION_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="TrunajayaAssetPreview"
        component={TrunajayaAssetPreview}
        durationInFrames={PREVIEW_ASSETS.length}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
