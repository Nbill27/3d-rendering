import { Composition } from "remotion";
import { OmongannyaShort } from "./videos/omongannya/Omongannya";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="OmongannyaShort"
        component={OmongannyaShort}
        durationInFrames={4424}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
