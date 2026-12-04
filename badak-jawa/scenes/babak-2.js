/* babak-2 - Beat 2 "DULU" (8.9-14.0). VO kalimat 4 (9.34-13.42) + jeda.
 * Owns: photo 2 (slide-in 9.2-9.8 from the right), card 2 (slide 8.9-9.7), red underline at 11.5 ("Asia Tenggara", Whisper word timing).
 * The lateral drift is a camera key in story.js. */
SCENES.push({
  id: 'babak-2', start: 8.9, end: 14.0,
  build(E, X) {
    const { P: Pr, ST } = X, { T } = ST, { P, eIO } = E;
    E.on((t) => {
      Pr.item.pol2.show(P(t, T.slide[1], T.slideDur), t);
      Pr.item.card2.show(P(t, T.b2, 0.8), t);
      Pr.underline[1].set(eIO(P(t, T.ul[1], 0.5)));
    });
  },
});
