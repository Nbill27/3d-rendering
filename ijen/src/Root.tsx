import { Composition } from "remotion";
import { IjenShort } from "./videos/ijen/Ijen";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="IjenShort"
        component={IjenShort}
        durationInFrames={1352}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
