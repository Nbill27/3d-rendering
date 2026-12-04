/* babak-1 - Beat 1 "BAYANGAN INDAH" (0.0-6.0). VO kalimat 1 (0.00-4.20) + jeda.
 * Owns: photo 1 (slide-in 0.3-0.9 from the left), card 1 (slide 0.0-0.8), red underline at ~3.9 ("seindah").
 * Photos NEVER leave the board once placed. */
SCENES.push({
  id: 'babak-1', start: 0, end: 6.0,
  build(E, X) {
    const { P: Pr, ST } = X, { T } = ST, { P, eIO } = E;
    E.on((t) => {
      Pr.item.pol1.show(P(t, T.slide[0], T.slideDur), t);
      Pr.item.card1.show(P(t, T.b1, 0.8), t);
      Pr.underline[0].set(eIO(P(t, T.ul[0], 0.5)));
    });
  },
});
