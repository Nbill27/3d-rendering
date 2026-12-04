/* babak-5 - Beat 5 "HILANG SELAMANYA" (29.0-38.0). VO kalimat 8-9 (29.32-37.88) + jeda.
 * Owns: photo 5 (slide-in 29.3-29.9 from the left), card 5 (slide 29.0-29.8),
 * red underline at 37.9 ("selamanya", Whisper word timing).
 * The lateral drift is a camera key in story.js. */
SCENES.push({
  id: 'babak-5', start: 29.0, end: 38.0,
  build(E, X) {
    const { P: Pr, ST } = X, { T } = ST, { P, eIO } = E;
    E.on((t) => {
      Pr.item.pol5.show(P(t, T.slide[4], T.slideDur), t);
      Pr.item.card5.show(P(t, T.b5, 0.8), t);
      Pr.underline[4].set(eIO(P(t, T.ul[4], 0.5)));
    });
  },
});
