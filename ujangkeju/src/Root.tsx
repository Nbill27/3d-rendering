import { Composition } from "remotion";
import { UjangkejuShort } from "./videos/ujangkeju/Ujangkeju";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="UjangkejuShort"
        component={UjangkejuShort}
        durationInFrames={2910}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
