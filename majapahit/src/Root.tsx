import { Composition } from "remotion";
import { MajapahitShort } from "./videos/majapahit/Majapahit";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MajapahitShort"
        component={MajapahitShort}
        durationInFrames={2245}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
