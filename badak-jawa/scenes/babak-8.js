/* babak-8 - Beat 8 "HARAPAN + LOOP" (49.5-61.0). VO kalimat 13-17 (49.86-60.28).
 * Owns: card 8 (slide 49.5-50.3, stacked below card 7), red underline at 54.7
 * ("baru lahir", Whisper word timing), "BADAK JAWA" chip (60.2-61.0). NO new photo
 * in this beat: the camera holds wide on the stacked cards, punch-in ~54.7, then the
 * recap zoom-out (58.0-59.2), hold (59.2-59.6) and final push-in to photo 1 (59.6-60.6)
 * are camera keys. All 5 photos + cards stay visible through the recap (they never leave
 * the board). The closing three short sentences (54.66-60.28) play over the hold, the
 * recap and the final push-in: the loop closes on "Dan cuma Indonesia yang punya." */
SCENES.push({
  id: 'babak-8', start: 49.5, end: 61.0,
  build(E, X) {
    const { P: Pr, ST } = X, { T } = ST, { P, eIO } = E;
    E.on((t) => {
      Pr.item.card8.show(P(t, T.b8, 0.8), t);
      Pr.underline[7].set(eIO(P(t, T.ul[7], 0.5)));
      Pr.chip.show(P(t, T.chip, 0.4));
    });
  },
});
