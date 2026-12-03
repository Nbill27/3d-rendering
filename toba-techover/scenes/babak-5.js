/* babak-5 - Act 5 "PAYOFF DAN LOOP-BACK" (52.73-64.0).
 * "jawabannya" 53.20 -> chip 1 "LETUSAN RAKSASA" pops; "runtuh" 55.70 -> chip 2
 * "KAWAH RUNTUH"; "mengisinya" 56.86 -> chip 3 "AIR MENGISINYA". The red string
 * joins the three chips, and all three stay lit until 60.5, then fade out while
 * the CTA sheet slides in. "Kamu" 61.12 -> the torn CTA sheet slides over the
 * board; 62.40 it slides back out and the camera glides to the frame-1 key.
 * The yellow dot flies from the hero position to the O of the ransom wordmark
 * "INFOIN" (62.50-63.00), the letters fold up one by one from 63.00, and the dot
 * fades as the yellow O ring appears. NO folder close, NO black end card:
 * loop-back, the last frame is the first frame. Pr.VIS is always true in Toba
 * (no cover shut), so the early return below never hides the loop-back mark. */
SCENES.push({
  id: 'babak-5', start: 52.0, end: 64.0,
  build(E, X) {
    const { P: Pr, ST } = X, { T, G, at } = ST, { P, eIO, eOut, lerp } = E, [hx, hz] = at.hero, H = Pr.dots[19];
    E.on((t) => {
      if (!Pr.VIS(t)) return;
      // 5A payoff: three answer chips pop in on their words, stay lit to 60.5,
      // then fade out together in 60.5-61.0 as the CTA sheet comes in.
      const fade = eIO(P(t, 60.5, 0.5));
      Pr.chips[0].set(eOut(P(t, T.jawab, 0.35)) * (1 - fade));
      Pr.chips[1].set(eOut(P(t, T.runtuh2, 0.35)) * (1 - fade));
      Pr.chips[2].set(eOut(P(t, T.mengisi, 0.35)) * (1 - fade));
      // the red string joins the chips into one chain of cause and effect.
      Pr.string.s9.set(P(t, T.jawab + 0.3, 0.4));
      Pr.string.s10.set(P(t, T.runtuh2 + 0.3, 0.4));
      // 5C CTA sheet: slides in on "Kamu" (61.12), slides back out from 62.40.
      Pr.ctaSheet.set(Math.min(P(t, T.kamu, 0.5), 1 - eIO(P(t, T.end + 0.02, 0.3))));
      // 5D loop-back: the yellow dot flies from the hero position to the O of
      // the wordmark (62.50-63.00), arcing up and settling onto the mark height.
      if (t >= 62.5) {
        const [ox, oy, oz] = Pr.mark.oPos(), M = eIO(P(t, 62.5, 0.5)), ring = eIO(P(t, T.mark + 0.3, 0.3));
        const land = oy + 0.01 - (G.Y + 0.09), lift = land * M + 2.0 * Math.sin(Math.PI * M);
        const r = lerp(Pr.DR * 1.3, Pr.mark.HU * 0.33, M) * (1 + 0.03 * Math.sin(t * 3.4));
        H.set(lerp(hx, ox, M), lerp(hz, oz, M), Math.max(1e-3, r), 1 - ring, lift);
        H.m.material.emissiveIntensity = 0.35 + 0.55 * eOut(P(t, 62.5, 0.3));
        Pr.mark.ring(ring);
      }
      if (t >= T.mark) Pr.mark.set(t, T.mark);
    });
  },
});
