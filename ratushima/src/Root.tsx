import { Composition } from "remotion";
import { RatuShimaShort } from "./videos/ratushima/RatuShima";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="RatuShimaShort"
        component={RatuShimaShort}
        durationInFrames={2100}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
