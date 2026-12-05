/* babak-1 - Beat 1 "SATU TEMPAT" (0.0-8.62). VO kalimat 1-3 (0.00-8.62) + jeda.
 * Owns: photo 1 hero (slide-in 0.0-0.6, full-screen crop, Ken Burns push is a camera
 * key in story.js), card 1 (slide 3.2-3.8), red underline PRE-DRAWN as card 1 slides
 * in (the word "satu tempat" was already spoken at 2.26), big word "SATU TEMPAT"
 * (DOM words, E.words: "SATU" pop 2.26, "TEMPAT" pop 2.40 stagger, out 3.2).
 * The place label "UJUNG KULON · BANTEN" (DOM overlay, index.html) shows 0.0-4.5.
 * Photos NEVER leave the board once placed. */
SCENES.push({
  id: 'babak-1', start: 0, end: 8.62,
  build(E, X) {
    const { P: Pr, ST } = X, { T } = ST, { P, eIO } = E;
    // Big word hook: two DOM words, staggered 0.14 s (2-4 frames per word, kinetic type).
    // Styled in index.html (#wd .wline): DM Serif Display, white, ink outline.
    // FIX ROUND 1: y 800 -> 1050 (the S01 target moved up to z 0.3, so the photo sits lower
    // in the frame; the word must sit over the rhino, not over the map).
    // FIX ROUND 4: y 1050 -> 1180 (the horn at px 198, py 1079 sat exactly under the
    // "S" of "SATU"; the word now sits over the rhino's shoulder, horn clear above it).
    E.words('wd', [{ y: 1180, size: 130, weight: 400, color: '#FFFFFF', align: 'center',
      words: [['SATU', T.bigword[0]], ['TEMPAT', T.bigword[1]]], out: T.bigwordOut }]);
    E.on((t) => {
      Pr.item.pol1.show(P(t, T.slide[0], T.slideDur), 0, t);
      Pr.item.card1.show(P(t, T.c1In, 0.6), 0, t);
      Pr.underline[0].set(eIO(P(t, T.c1In, 0.6)));
    });
  },
});
