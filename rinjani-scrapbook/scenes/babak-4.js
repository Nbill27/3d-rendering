/* babak-4 - Beat 4 "SENDIRI" (20.8-24.4). VO kalimat 4 (20.82-23.26) + jeda.
 * Owns: Polaroid 4 (drop + develop 21.3-23.3), card 4 (slide 20.8-21.6),
 * pink underline at ~22.9 ("sendiri"). Cold and still: the cool mood in cine.js, no golden sunrise. */
SCENES.push({
  id: 'babak-4', start: 20.8, end: 24.4,
  build(E, X) {
    const { P: Pr, ST } = X, { T } = ST, { P, eIO } = E;
    E.on((t) => {
      Pr.item.pol4.show(P(t, T.b4, 0.5), t);
      Pr.item.pol4.develop(eIO(P(t, T.dev[3], T.devDur[3])));
      Pr.item.card4.show(P(t, T.b4, 0.8), t);
      Pr.underline[3].set(eIO(P(t, T.ul[3], 0.5)));
    });
  },
});
