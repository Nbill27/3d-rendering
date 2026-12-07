import { Composition } from "remotion";
import { Tahun350Short } from "./videos/tahun350/Tahun350";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Tahun350Short"
        component={Tahun350Short}
        durationInFrames={2190}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
