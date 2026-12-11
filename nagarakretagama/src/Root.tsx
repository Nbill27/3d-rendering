import { Composition } from "remotion";
import { NagarakretagamaShort } from "./videos/nagarakretagama/Nagarakretagama";
import { NagarakretagamaAssetPreview, PREVIEW_ASSETS } from "./videos/nagarakretagama/AssetPreview";
import { NagarakretagamaPhase6, PHASE6_FRAMES } from "./videos/nagarakretagama/Phase6";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="NagarakretagamaShort"
        component={NagarakretagamaShort}
        durationInFrames={1972}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="NagarakretagamaPhase6"
        component={NagarakretagamaPhase6}
        durationInFrames={PHASE6_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="NagarakretagamaAssetPreview"
        component={NagarakretagamaAssetPreview}
        durationInFrames={PREVIEW_ASSETS.length}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
