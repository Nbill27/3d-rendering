import { Composition } from "remotion";
import { VocShort } from "./videos/voc/Voc";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="VocShort"
        component={VocShort}
        durationInFrames={2280}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
