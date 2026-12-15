import { Composition } from "remotion";
import { PrambananAssetPreview, PREVIEW_ASSETS } from "./videos/prambanan/AssetPreview";
import {
  MOTION_FRAMES, PRAMBANAN_FRAMES, Prambanan, PrambananMotionTest,
  PrambananStills, SHOT_MIDS,
} from "./videos/prambanan/Prambanan";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Prambanan" component={Prambanan}
        durationInFrames={PRAMBANAN_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="PrambananStills" component={PrambananStills}
        durationInFrames={SHOT_MIDS.length} fps={30} width={1080} height={1920} />
      <Composition id="PrambananMotionTest" component={PrambananMotionTest}
        durationInFrames={MOTION_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="PrambananAssetPreview" component={PrambananAssetPreview}
        durationInFrames={PREVIEW_ASSETS.length} fps={30} width={1080} height={1920} />
    </>
  );
};
