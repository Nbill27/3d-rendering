import React from "react";
import { Composition } from "remotion";
import { PinjolShort } from "./pinjol/Pinjol";
import { TOTAL_FRAMES } from "./pinjol/timing";

// Durasi terkunci dari Whisper VO asli: 3624 frame, 120,8 detik.
export const Root: React.FC = () => (
  <Composition
    id="PinjolShort"
    component={PinjolShort}
    durationInFrames={TOTAL_FRAMES}
    fps={30}
    width={1080}
    height={1920}
  />
);
