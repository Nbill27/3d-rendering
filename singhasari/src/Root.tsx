import { Composition } from "remotion";
import { SinghasariShort } from "./videos/singhasari/Singhasari";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="SinghasariShort"
        component={SinghasariShort}
        durationInFrames={3183}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
