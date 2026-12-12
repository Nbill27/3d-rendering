import { Composition } from "remotion";
import { NamaIndonesiaAssetPreview, PREVIEW_ASSETS } from "./videos/namaindonesia/AssetPreview";
import { NamaIndonesiaLandscape, LANDSCAPE_FRAMES } from "./videos/namaindonesia/Landscape";
import { NamaIndonesiaShorts, SHORTS_FRAMES } from "./videos/namaindonesia/Shorts";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="NamaIndonesiaAssetPreview"
        component={NamaIndonesiaAssetPreview}
        durationInFrames={PREVIEW_ASSETS.length}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="NamaIndonesiaLandscape"
        component={NamaIndonesiaLandscape}
        durationInFrames={LANDSCAPE_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="NamaIndonesiaShorts"
        component={NamaIndonesiaShorts}
        durationInFrames={SHORTS_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
