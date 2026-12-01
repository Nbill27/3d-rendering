import { Composition } from "remotion";
import { PapuaShort } from "./videos/papua/Papua";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="PapuaShort"
        component={PapuaShort}
        durationInFrames={1800}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
