import { Composition } from "remotion";
import { IjenShort } from "./videos/ijen/Ijen";
import { IjenDev } from "./videos/ijen/IjenDev";
import { RangkongShort } from "./videos/rangkong/Rangkong";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="IjenShort"
        component={IjenShort}
        durationInFrames={1736}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* DEV ONLY: IjenDev mounts the Tweakpane panel (devPanel.ts) for live
          tuning of ijenTune. Never used for production renders. */}
      <Composition
        id="IjenDev"
        component={IjenDev}
        durationInFrames={1736}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RangkongShort"
        component={RangkongShort}
        durationInFrames={1800}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
