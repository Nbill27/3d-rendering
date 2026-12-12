import { Composition } from "remotion";
import { RohmanMotivator, ROHMAN_FRAMES } from "./videos/rohman/Rohman";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="RohmanMotivator"
      component={RohmanMotivator}
      durationInFrames={ROHMAN_FRAMES}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ staticCam: false }}
    />
  );
};
