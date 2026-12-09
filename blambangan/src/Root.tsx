import { Composition } from "remotion";
import { BlambanganShort } from "./videos/blambangan/Blambangan";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="BlambanganShort"
        component={BlambanganShort}
        durationInFrames={2355}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
