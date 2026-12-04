/* babak-3 - Beat 3 "SEKARANG" (14.0-20.5). VO kalimat 5 (14.06-20.32) + jeda.
 * Owns: photo 3 (slide-in 14.3-14.9 from the left), card 3 (slide 14.0-14.8),
 * red underline at 18.7 ("Ujung Kulon", Whisper word timing). The slow pull-back is a camera key in story.js. */
SCENES.push({
  id: 'babak-3', start: 14.0, end: 20.5,
  build(E, X) {
    const { P: Pr, ST } = X, { T } = ST, { P, eIO } = E;
    E.on((t) => {
      Pr.item.pol3.show(P(t, T.slide[2], T.slideDur), t);
      Pr.item.card3.show(P(t, T.b3, 0.8), t);
      Pr.underline[2].set(eIO(P(t, T.ul[2], 0.5)));
    });
  },
});
