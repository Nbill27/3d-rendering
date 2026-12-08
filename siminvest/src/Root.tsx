import { Composition } from "remotion";
import { SimInvest } from "./videos/siminvest/SimInvest";
import { DURATION_FRAMES, FPS, HEIGHT, WIDTH } from "./videos/siminvest/timing";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="SimInvestShort"
        component={SimInvest}
        durationInFrames={DURATION_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
    </>
  );
};
