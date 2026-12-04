/* babak-3 - Beat 3 "SEHARUSNYA ADA KAMU" (13.5-20.8). VO kalimat 3 (13.50-19.60) + jeda.
 * Owns: photo 3 (slide-in 14.0-14.6 from the left), card 3 (slide 13.5-14.3),
 * red underline at ~15.5 ("di sebelahku"). The slow pull-back is a camera key in story.js. */
SCENES.push({
  id: 'babak-3', start: 13.5, end: 20.8,
  build(E, X) {
    const { P: Pr, ST } = X, { T } = ST, { P, eIO } = E;
    E.on((t) => {
      Pr.item.pol3.show(P(t, T.slide[2], T.slideDur), t);
      Pr.item.card3.show(P(t, T.b3, 0.8), t);
      Pr.underline[2].set(eIO(P(t, T.ul[2], 0.5)));
    });
  },
});
