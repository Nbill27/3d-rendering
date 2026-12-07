// B10 photo card: the 1939 Javan lapwing specimen photo on a worn aged-paper
// card, lying on a brown surface, slow push-in (scale 1.00 to 1.06 over
// frames 1200-1349). HTML overlay, no 3D world.
// Photo: Naturalis Biodiversity Center, specimen RMNH.AVES.87518, lateral
// view, CC BY-SA 3.0, sepia-toned (see specimenImage.ts).
// Board: storyboard_60s_clean.png, panel B10, caption "Catatan terakhir (1939)".
// No em dash.
import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame } from "remotion";
import { SPECIMEN_1939_IMAGE } from "./specimenImage";

export const PhotoCard: React.FC = () => {
  const f = useCurrentFrame();
  const scale = interpolate(f, [1200, 1349], [1.0, 1.06], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ background: "#3A2E24", display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{ transform: `rotate(-1.5deg) scale(${scale})`, transformOrigin: "center center" }}>
        <div style={{
          width: 920, background: "#EDE6D6", border: "3px solid #C4B89E",
          boxShadow: "0 24px 70px rgba(0,0,0,0.6)", padding: 36,
        }}>
          <div style={{ position: "relative", border: "4px solid #2A2118" }}>
            <Img src={SPECIMEN_1939_IMAGE} alt="Spesimen Trulek Jawa 1939" style={{ display: "block", width: "100%", height: "auto" }} />
            <div style={{
              position: "absolute", bottom: 16, right: 16, background: "#D9C08A",
              border: "2px solid #8A6D3B", padding: "6px 22px",
              color: "#3A2E24", fontFamily: 'Georgia, "Times New Roman", serif',
              fontWeight: 700, fontSize: 44, lineHeight: 1.1,
            }}>
              1939
            </div>
          </div>
          <div style={{
            marginTop: 26, textAlign: "center", color: "#3A2E24",
            fontFamily: 'Georgia, "Times New Roman", serif',
            fontWeight: 400, fontSize: 46, lineHeight: 1.15,
          }}>
            Catatan terakhir (1939)
          </div>
          <div style={{
            marginTop: 14, textAlign: "center", color: "#8A8578",
            fontFamily: '"Poppins", sans-serif',
            fontWeight: 400, fontSize: 22, lineHeight: 1.3,
          }}>
            Foto: Naturalis Biodiversity Center (CC BY-SA 3.0)
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
