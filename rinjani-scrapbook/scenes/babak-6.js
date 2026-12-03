/* babak-6 - Beat 6 "PAYOFF + REKAP + LOOP" (31.7-43.0). VO kalimat 6 (31.74-41.44).
 * Owns: card 6 (slide 31.7-32.5, stacked on top of card 5), pink underline at ~41.0 ("sendirian"),
 * "RINJANI" chip (42.2-43.0). NO new Polaroid in this beat: the camera holds on Polaroid 5,
 * then the recap zoom-out (41.2-42.2) and final push-in to Polaroid 1 (42.2-43.0) are camera keys.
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
