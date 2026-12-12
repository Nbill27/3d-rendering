import { Composition } from "remotion";
import { NamaIndonesiaAssetPreview, PREVIEW_ASSETS } from "./videos/namaindonesia/AssetPreview";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="NamaIndonesiaAssetPreview"
      component={NamaIndonesiaAssetPreview}
      durationInFrames={PREVIEW_ASSETS.length}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
