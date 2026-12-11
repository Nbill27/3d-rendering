import { Composition } from "remotion";
import { TanMalakaAssetPreview, PREVIEW_ASSETS } from "./videos/tanmalaka/AssetPreview";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="TanMalakaAssetPreview"
      component={TanMalakaAssetPreview}
      durationInFrames={PREVIEW_ASSETS.length}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
