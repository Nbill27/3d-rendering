/* babak-7 - Beat 7 "26 EKOR" (42.5-49.5). VO kalimat 11-12 (42.46-49.14) + jeda.
 * Owns: card 7 (slide 42.5-43.3, stacked below card 6), red underline at 46.4
 * ("26 ekor", Whisper word timing). NO new photo in this beat: the camera pulls back
 * (d 17.0, target z 10.2) so the stacked cards 6-7 stay in frame. */
SCENES.push({
  id: 'babak-7', start: 42.5, end: 49.5,
  build(E, X) {
    const { P: Pr, ST } = X, { T } = ST, { P, eIO } = E;
    E.on((t) => {
      Pr.item.card7.show(P(t, T.b7, 0.8), t);
      Pr.underline[6].set(eIO(P(t, T.ul[6], 0.5)));
    });
  },
});
