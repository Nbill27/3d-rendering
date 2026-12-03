/* babak-5 - Beat 5 "CERITA YANG BERUBAH" (24.4-31.7). VO kalimat 5 (24.38-28.26 + 29.10-31.44).
 * Owns: Polaroid 5 (drop + develop 24.4-26.0, FIX ROUND 2: was 24.9-27.3, so the lake photo was
 * only 46% developed at the 26.0 still and read as a generic misty valley), card 5 (slide 24.4-25.2),
 * pink underline at ~31.1 ("berubah", end of the sentence's second half).
 * The 0.84 s pause inside the sentence is a breath: the camera drifts slowly along the ravine. */
SCENES.push({
  id: 'babak-5', start: 24.4, end: 31.7,
  build(E, X) {
    const { P: Pr, ST } = X, { T } = ST, { P, eIO } = E;
    E.on((t) => {
      Pr.item.pol5.show(P(t, T.b5, 0.5), t);
      Pr.item.pol5.develop(eIO(P(t, T.dev[4], T.devDur[4])));
      Pr.item.card5.show(P(t, T.b5, 0.8), t);
      Pr.underline[4].set(eIO(P(t, T.ul[4], 0.5)));
    });
  },
});
