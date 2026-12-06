import { Composition } from "remotion";
import { CandiSukuhShort } from "./videos/candisukuh/CandiSukuh";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="CandiSukuhShort"
        component={CandiSukuhShort}
        durationInFrames={2190}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
