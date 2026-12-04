/* babak-4 - Beat 4 "TIDAK ADA DI KEBUN BINATANG" (20.5-29.0). VO kalimat 6-7 (21.04-29.02) + jeda.
 * Owns: photo 4 (slide-in 20.8-21.4 from the right), card 4 (slide 20.5-21.3),
 * red underline at 26.1 ("kebun binatang", Whisper word timing).
 * Cold and still: the focus mood in cine.js (the forest they hide in, not a zoo). */
SCENES.push({
  id: 'babak-4', start: 20.5, end: 29.0,
  build(E, X) {
    const { P: Pr, ST } = X, { T } = ST, { P, eIO } = E;
    E.on((t) => {
      Pr.item.pol4.show(P(t, T.slide[3], T.slideDur), t);
      Pr.item.card4.show(P(t, T.b4, 0.8), t);
      Pr.underline[3].set(eIO(P(t, T.ul[3], 0.5)));
    });
  },
});
