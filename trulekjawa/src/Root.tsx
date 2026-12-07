import { Composition } from "remotion";
import { TrulekJawaShort } from "./videos/ijen/TrulekJawa";
import { TrulekDev } from "./videos/ijen/TrulekDev";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TrulekJawaShort"
        component={TrulekJawaShort}
        durationInFrames={1800}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* DEV ONLY: TrulekDev mounts the Tweakpane panel (devPanel.ts) for live
          tuning. Never used for production renders. */}
      <Composition
        id="TrulekDev"
        component={TrulekDev}
        durationInFrames={1800}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
