/* babak-2 - Beat 2 "BERSAMAMU" (6.0-13.5). VO kalimat 2 (6.14-11.50) + jeda.
 * Owns: Polaroid 2 (drop + develop 6.6-9.0), card 2 (slide 6.0-6.8), pink underline at ~11.1 ("bersamamu").
 * Polaroid 2 stacks tilted +2 deg over Polaroid 1; the old one keeps peeking at the edges. */
SCENES.push({
  id: 'babak-2', start: 6.0, end: 13.5,
  build(E, X) {
    const { P: Pr, ST } = X, { T } = ST, { P, eIO } = E;
    E.on((t) => {
      Pr.item.pol2.show(P(t, T.b2, 0.5), t);
      Pr.item.pol2.develop(eIO(P(t, T.dev[1], T.devDur[1])));
      Pr.item.card2.show(P(t, T.b2, 0.8), t);
      Pr.underline[1].set(eIO(P(t, T.ul[1], 0.5)));
    });
  },
});
