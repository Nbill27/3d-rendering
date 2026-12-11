import { Composition } from "remotion";
import { NagarakretagamaShort } from "./videos/nagarakretagama/Nagarakretagama";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="NagarakretagamaShort"
        component={NagarakretagamaShort}
        durationInFrames={1972}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
