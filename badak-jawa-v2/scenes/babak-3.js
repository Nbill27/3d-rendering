/* babak-3 - Beat 3 "UJUNG KULON" (14.06-20.32). VO kalimat 5 (14.06-20.32).
 * Owns: pin UJUNG KULON pop 17.92 (when "Ujung" is spoken; the camera arrives at
 * the pin at the same moment), photo 3 aerial + card 3 (slide-in 17.92-18.52,
 * OFF-FRAME while the camera holds on the map, so both are settled when the
 * match-cut lands at 18.70), red underline at 18.70 ("Ujung Kulon", Whisper).
 * The match-cut itself is a camera override in story.js (18.70-18.78). */
SCENES.push({
  id: 'babak-3', start: 14.06, end: 20.32,
  build(E, X) {
    const { P: Pr, ST } = X, { T } = ST, { P, eIO } = E;
    E.on((t) => {
      Pr.pins.ujung.show(P(t, T.pin.ujung, 0.3), t, T.pin.ujung);
      Pr.item.pol3.show(P(t, T.pin.ujung, 0.6), 0, t);
      Pr.item.card3.show(P(t, T.pin.ujung, 0.6), 0, t);
      Pr.underline[2].set(eIO(P(t, T.ul[2], 0.5)));
    });
  },
});
