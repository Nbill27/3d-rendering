/* babak-1 - Beat 1 "BAYANGAN INDAH" (0.0-6.0). VO kalimat 1 (0.00-4.20) + jeda.
 * Owns: Polaroid 1 (drop + develop 0.5-3.0), card 1 (slide 0.0-0.8), pink underline at ~3.9 ("seindah").
 * Polaroids NEVER leave the board once placed. */
SCENES.push({
  id: 'babak-1', start: 0, end: 6.0,
  build(E, X) {
    const { P: Pr, ST } = X, { T } = ST, { P, eIO } = E;
    E.on((t) => {
      Pr.item.pol1.show(P(t, T.b1, 0.5), t);
      Pr.item.pol1.develop(eIO(P(t, T.dev[0], T.devDur[0])));
      Pr.item.card1.show(P(t, T.b1, 0.8), t);
      Pr.underline[0].set(eIO(P(t, T.ul[0], 0.5)));
    });
  },
});
