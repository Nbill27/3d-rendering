/* babak-4 - Beat 4 "VIETNAM 2010" (21.04-24.48). VO kalimat 6 (21.04-24.48).
 * Owns: Vietnam pin DRAIN 21.04-22.52 (red -> grey, tag shrinks; the twist cut
 * breaks the expectation), "2010" stamp pop 23.78 + impact (the stamp is shown
 * by this babak and stays for the rest of the video + the recap).
 * NO card in this beat: its text is the stamp + the pin (STORYBOARD_V2.md).
 * Mood focus (cold) 21.04-25.24 is a cine.js mood key. */
SCENES.push({
  id: 'babak-4', start: 21.04, end: 24.48,
  build(E, X) {
    const { P: Pr, ST } = X, { T } = ST, { P, eIO } = E;
    E.on((t) => {
      Pr.pins.vietnam.drain(eIO(P(t, T.pinOut.vietnam, T.pinOut.vietnamEnd - T.pinOut.vietnam)));
      Pr.stamp.show(P(t, T.stamp2010, 0.2), t, T.stamp2010, 0.2);
    });
  },
});
