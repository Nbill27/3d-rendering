import { Composition } from "remotion";
import { KondaShort } from "./videos/konda/Konda";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="KondaShort"
        component={KondaShort}
        durationInFrames={4110}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
