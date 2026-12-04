/* babak-5 - Beat 5 "KEBUN BINATANG 0" (25.24-33.14). VO kalimat 7-8 (25.24-33.14).
 * Owns: photo 2 India 1900 (slide-in 24.48-25.1, during the VO gap, settled when
 * the cut lands at 25.24), card 4 (slide 25.24-25.8, exit 33.96-34.2),
 * BIG 0 (pop 25.24 + impact, exit 33.96-34.2), record strip "Adelaide · 1907"
 * (slide 29.32-29.9, exit 38.4-38.65, replaced by P4 in the same slot),
 * red underline at 26.06 ("kebun binatang", Whisper), highlighter sweep over
 * "1907" 32.12-32.62 + pop + impact. The wide tableau (d 26) + push-in to BIG 0
 * + pan to the record are camera keys in story.js. */
SCENES.push({
  id: 'babak-5', start: 25.24, end: 33.14,
  build(E, X) {
    const { P: Pr, ST } = X, { T } = ST, { P, eIO } = E;
    E.on((t) => {
      Pr.item.pol2.show(P(t, T.slide[1], T.slideDur), 0, t);
      Pr.item.card4.show(P(t, T.b5, 0.6), P(t, T.b6, 0.25), t);
      Pr.big0.show(P(t, T.big0, 0.33), P(t, T.b6, 0.25), t, T.big0);
      Pr.record.show(P(t, T.s08, 0.6), P(t, T.b7, 0.25), t);
      Pr.underline[3].set(eIO(P(t, T.ul[3], 0.5)));
      Pr.recordHi.set(eIO(P(t, T.rec1907, 0.5)));
    });
  },
});
