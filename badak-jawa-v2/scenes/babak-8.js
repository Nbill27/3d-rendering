/* babak-8 - Beat 8 "HARAPAN + LOOP" (49.86-61.0). VO kalimat 13-17 (49.86-60.28).
 * Owns: photo 5 sunset (slide 49.86-50.5, off-frame during S13), card 8 (slide
 * 51.70-52.3, stays to 61.0, into the recap), 3 green hope dots (pop 49.9/50.0/50.1
 * stagger + pulse), counter 0 -> 99 (56.10-57.22 ease-out, E.countUp) then flip
 * to "<100" at 57.22 + pop, red underline at 54.1 ("baru lahir", drawn EARLY so
 * it finishes before the whip at 54.66), "BADAK JAWA" chip (60.2-61.0).
 * The recap zoom-out (58.0-59.2), hold (59.2-59.6) and final push-in to photo 1
 * (59.6-60.6) are camera keys. All 5 photos + cards stay visible through the
 * recap (they never leave the board). The closing three short sentences
 * (54.66-60.28) play over the whip, the counter, the recap and the final push-in:
 * the loop closes on "Dan cuma Indonesia yang punya." */
SCENES.push({
  id: 'babak-8', start: 49.86, end: 61.0,
  build(E, X) {
    const { P: Pr, ST } = X, { T } = ST, { P, eIO, countUp } = E;
    E.on((t) => {
      Pr.item.pol5.show(P(t, T.b8, 0.6), 0, t);
      Pr.item.card8.show(P(t, T.s14, 0.6), 0, t);
      Pr.hope[0].show(P(t, T.hope[0], 0.3), t, T.hope[0]);
      Pr.hope[1].show(P(t, T.hope[1], 0.3), t, T.hope[1]);
      Pr.hope[2].show(P(t, T.hope[2], 0.3), t, T.hope[2]);
      Pr.counter.show(P(t, T.counterStart, 0.6), 0, t);
      Pr.counter.set(countUp(t, T.counterStart, T.counterFlip - T.counterStart, 0, 99,
        (v) => (v >= 99 ? '<100' : String(Math.round(v)))));
      Pr.underline[7].set(eIO(P(t, T.ul[7], 0.5)));
      Pr.chip.show(P(t, T.chip, 0.4));
    });
  },
});
