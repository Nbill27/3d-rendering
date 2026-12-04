/* babak-2 - Beat 2 "BERSAMAMU" (6.0-13.5). VO kalimat 2 (6.14-11.50) + jeda.
 * Owns: photo 2 (slide-in 6.6-7.2 from the right), card 2 (slide 6.0-6.8), red underline at ~11.1 ("bersamamu").
 * The lateral drift is a camera key in story.js. */
SCENES.push({
  id: 'babak-2', start: 6.0, end: 13.5,
  build(E, X) {
    const { P: Pr, ST } = X, { T } = ST, { P, eIO } = E;
    E.on((t) => {
      Pr.item.pol2.show(P(t, T.slide[1], T.slideDur), t);
      Pr.item.card2.show(P(t, T.b2, 0.8), t);
      Pr.underline[1].set(eIO(P(t, T.ul[1], 0.5)));
    });
  },
});
