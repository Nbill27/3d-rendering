import { Composition } from "remotion";
import { BorobudurShort } from "./videos/borobudur/Borobudur";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="BorobudurShort"
        component={BorobudurShort}
        durationInFrames={2520}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
