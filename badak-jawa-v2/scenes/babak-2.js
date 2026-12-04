/* babak-2 - Beat 2 "ASIA TENGGARA" (9.34-13.42). VO kalimat 4 (9.34-13.42).
 * Owns: card 2 (slide 9.3-9.9, at the bottom of the map frame), red underline at
 * 11.46 ("Asia Tenggara", Whisper word timing), pin INDIA pop 12.12 + pin VIETNAM
 * pop 12.96 (when their names are spoken). The map itself is STAGE (always visible,
 * props.js): the camera fly-out reveals it. The pins stay popped for the rest of
 * the video (their show() runs every frame; u = 1 after the pop). */
SCENES.push({
  id: 'babak-2', start: 9.34, end: 13.42,
  build(E, X) {
    const { P: Pr, ST } = X, { T } = ST, { P, eIO } = E;
    E.on((t) => {
      Pr.item.card2.show(P(t, T.c2In, 0.6), 0, t);
      Pr.underline[1].set(eIO(P(t, T.ul[1], 0.5)));
      Pr.pins.india.show(P(t, T.pin.india, 0.3), t, T.pin.india);
      Pr.pins.vietnam.show(P(t, T.pin.vietnam, 0.3), t, T.pin.vietnam);
    });
  },
});
