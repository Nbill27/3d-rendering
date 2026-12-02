import { Composition } from "remotion";
import { MbgShort } from "./videos/mbg/Mbg";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MbgShort"
        component={MbgShort}
        durationInFrames={4444}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
