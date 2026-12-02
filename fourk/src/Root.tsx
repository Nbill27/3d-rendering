import { Composition } from "remotion";
import { FourKShort } from "./videos/fourk/FourK";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="FourKShort"
        component={FourKShort}
        durationInFrames={3300}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
