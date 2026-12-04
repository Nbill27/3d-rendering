/* babak-6 - Beat 6 "HILANG SELAMANYA" (33.96-37.88). VO kalimat 9 (33.96-37.88).
 * Owns: card 5 (slide 33.96-34.5 on the map, exit 38.4-38.65), red underline at
 * 37.88 ("selamanya", Whisper). The payoff slows down: hold + ambience dip to 0
 * during 36.2-36.7 (hening before "hilang selamanya") is an AUDIO event
 * (events.json, not a scene); the punch + impact at 37.88 is a camera push key
 * (story.js push list). No whoosh here, impact only. */
SCENES.push({
  id: 'babak-6', start: 33.96, end: 37.88,
  build(E, X) {
    const { P: Pr, ST } = X, { T } = ST, { P, eIO } = E;
    E.on((t) => {
      Pr.item.card5.show(P(t, T.b6, 0.6), P(t, T.b7, 0.25), t);
      Pr.underline[4].set(eIO(P(t, T.ul[4], 0.5)));
    });
  },
});
