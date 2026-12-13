import { Composition } from "remotion";
import { AntasariAssetPreview, PREVIEW_ASSETS } from "./videos/antasari/AssetPreview";

export const RemotionRoot: React.FC = () => {
  return (
    <>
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
