import { Composition } from "remotion";
import { KeumalahayatiShort } from "./videos/keumalahayati/Keumalahayati";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="KeumalahayatiShort"
        component={KeumalahayatiShort}
        durationInFrames={2190}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
