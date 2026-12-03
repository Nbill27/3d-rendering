/* babak-6 - Act 6 "CINCIN API DAN PENUTUP" (83.51-112.67) + end card.
 * "cincin" 84.52  -> the Pacific Ring print lands; the red ring is drawn around it.
 * "Pasifik" 92.18 -> the "PACIFIC RING OF FIRE" tag is pinned beside the print.
 * "luar biasa" 97.94 -> slow pull-out to the whole board (story.js); all evidence visible at once.
 * "jawab" 105.34  -> the torn CTA sheet slides over the board.
 * END 110.0       -> the folder cover shuts (babak-1); the yellow dot lifts toward the lens, rides over
 *                    the closing cover and lands as the O of the ransom-note wordmark "INFOIN" pasted on the cover. */
SCENES.push({
  id: 'babak-6', start: 83.0, end: 112.67,
  build(E, X) {
    const { P: Pr, ST } = X, { T, G, at } = ST, { P, eIO, eOut, back, lerp } = E, [hx, hz] = at.hero, H = Pr.dots[19];
    E.on((t) => {
      if (Pr.VIS(t)) {
        Pr.item.ring.show(P(t, T.cincin, 0.45), t);
        Pr.ringDraw.set(eIO(P(t, T.cincin + 0.4, 1.2)));
        Pr.item.ringTag.show(P(t, T.pasifik, 0.4), t);
        Pr.ctaSheet.set(P(t, T.jawabKomen, 0.5));
      }
      if (t >= T.sejarah - 0.1) {
        const [ox, oy, oz] = Pr.mark.oPos(), Lf = eIO(P(t, T.end - 0.05, 0.4)), M = eIO(P(t, T.end + 0.25, 0.7)), D = eIO(P(t, T.end + 0.55, 0.45));
        const land = oy + 0.01 - (G.Y + 0.09), lift = 2.5 * Lf * (1 - D) + land * D, ring = eIO(P(t, T.end + 1.0, 0.3));
        const r = lerp(Pr.DR * 1.3 * back(P(t, T.sejarah - 0.1, 0.35), 1.6), Pr.mark.HU * 0.33, M) * (1 + 0.03 * Math.sin(t * 3.4));
        H.set(lerp(hx, ox, M), lerp(hz, oz, M), Math.max(1e-3, r), 1 - ring, lift);
        H.m.material.emissiveIntensity = 0.35 + 0.55 * eOut(P(t, T.end, 0.3));
        Pr.mark.ring(ring);
      }
      if (t >= T.mark) Pr.mark.set(t, T.mark);
    });
  },
});
