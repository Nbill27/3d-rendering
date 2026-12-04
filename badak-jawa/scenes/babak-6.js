/* babak-6 - Beat 6 "PEMBURU MASUK" (38.0-42.5). VO kalimat 10 (38.40-42.00) + jeda.
 * Owns: card 6 (slide 38.0-38.8, stacked below card 5), red underline at 41.5
 * ("pemburu", Whisper word timing). NO new photo in this beat: the camera holds on pair 5,
 * then punch-in ~41.5. All 5 photos + cards stay visible (they never leave the board). */
SCENES.push({
  id: 'babak-6', start: 38.0, end: 42.5,
  build(E, X) {
    const { P: Pr, ST } = X, { T } = ST, { P, eIO } = E;
    E.on((t) => {
      Pr.item.card6.show(P(t, T.b6, 0.8), t);
      Pr.underline[5].set(eIO(P(t, T.ul[5], 0.5)));
    });
  },
});
