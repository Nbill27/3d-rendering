/* babak-6 - Beat 6 "PAYOFF + REKAP + LOOP" (31.7-43.0). VO kalimat 6 (31.74-41.44).
 * Owns: card 6 (slide 31.7-32.5, stacked on top of card 5), pink underline at ~41.0 ("sendirian"),
 * "RINJANI" chip (42.2-43.0). NO new Polaroid in this beat: the camera holds on Polaroid 5,
 * then the recap zoom-out (40.0-41.2), hold (41.2-41.6) and final push-in to Polaroid 1 (41.6-42.6,
 * FIX ROUND 2: was 42.0-43.0 and had not arrived at its key by the 42.6 still) are camera keys
 * (batch-1 fix: the old 41.2-42.2 recap never landed, 0/5 Polaroids visible at 41.7).
 * All 5 Polaroids + cards stay visible through the recap (they never leave the board). */
SCENES.push({
  id: 'babak-6', start: 31.7, end: 43.0,
  build(E, X) {
    const { P: Pr, ST } = X, { T } = ST, { P, eIO } = E;
    E.on((t) => {
      Pr.item.card6.show(P(t, T.b6, 0.8), t);
      Pr.underline[5].set(eIO(P(t, T.ul[5], 0.5)));
      Pr.chip.show(P(t, T.chip, 0.4));
    });
  },
});
