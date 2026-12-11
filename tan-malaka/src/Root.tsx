import { Composition } from "remotion";
import { TanMalakaAssetPreview, PREVIEW_ASSETS } from "./videos/tanmalaka/AssetPreview";
import { TanMalakaPhase6, PHASE6_FRAMES } from "./videos/tanmalaka/Phase6";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TanMalakaAssetPreview"
        component={TanMalakaAssetPreview}
        durationInFrames={PREVIEW_ASSETS.length}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="TanMalakaPhase6"
        component={TanMalakaPhase6}
        durationInFrames={PHASE6_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
