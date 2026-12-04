/* babak-7 - Beat 7 "PEMBURU, 26 EKOR" (38.40-49.14). VO kalimat 10-12 (38.40-49.14).
 * Owns: photo 4 forest (slide 38.4-39.0, exit 49.86-50.1; replaces the record strip
 * in the same slot), card 6 (slide 38.4-39.0, exit 42.46-42.7), card 7 (slide
 * 42.46-43.0, exit 49.86-50.1), 26-dot panel (slide 42.0-42.46, exit 49.86-50.1;
 * dot i dies at 42.46 + i*0.17 over 0.17 s, one per 0.17 s = the sentence duration),
 * sepertiga bar (appears 47.26, segment 1 drops + turns red 47.26-47.76, exit
 * 49.86-50.1), red underlines at 41.48 ("pemburu") and 46.38 ("26 ekor").
 * The riser 41.0-42.46 (stops dead at 42.46) and the impacts at 45.46 ("26") and
 * 47.26 (bar) are AUDIO events (events.json). This beat is 10.7 s long, so it
 * MUST split into 3 shots (S10/S11/S12): the camera keys do that in story.js. */
SCENES.push({
  id: 'babak-7', start: 38.40, end: 49.14,
  build(E, X) {
    const { P: Pr, ST } = X, { T } = ST, { P, eIO } = E;
    E.on((t) => {
      Pr.item.pol4.show(P(t, T.b7, 0.6), P(t, T.b8, 0.25), t);
      Pr.item.card6.show(P(t, T.b7, 0.6), P(t, T.s11, 0.25), t);
      Pr.item.card7.show(P(t, T.s11, 0.6), P(t, T.b8, 0.25), t);
      Pr.dots.show(P(t, T.dotsIn, 0.46), P(t, T.b8, 0.25), t);
      for (let i = 0; i < T.dotsN; i++) Pr.dots.set(i, eIO(P(t, T.dotsStart + i * T.dotStep, T.dotStep)));
      Pr.bar.show(P(t, T.s12, 0.3), P(t, T.b8, 0.25), t);
      Pr.bar.drop(eIO(P(t, T.barDrop, 0.5)));
      Pr.underline[5].set(eIO(P(t, T.ul[5], 0.5)));
      Pr.underline[6].set(eIO(P(t, T.ul[6], 0.5)));
    });
  },
});
