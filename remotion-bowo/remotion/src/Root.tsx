import { Composition } from "remotion";
import { BowoSelfLove, BOWO_FRAMES } from "./videos/bowo/Bowo";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="BowoSelfLove"
      component={BowoSelfLove}
      durationInFrames={BOWO_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
