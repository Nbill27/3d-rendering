/* cine - cinematography for the Rinjani storyboard V2 (Editorial modern + zigzag). Moods are the
 * collage kit's names (STYLE.cine.moods): base (copy stand) throughout - focus, the kit's cool
 * archive light (temp -0.12, i.e. the storyboard's "cool") at beat 4 solitude at dawn, cold and
 * still - base again at 24.4 - answer (warmth returns gently, beat 6 acceptance). One spot per
 * beat, gliding to the active pair's zigzag position (pair centre = photo z + 0.95). */
SCENES.push({
  id: 'cine', start: 0, end: 43.0,
  build(E, X) {
    const { P: Pr, ST } = X, { T, G, at } = ST, Y = G.Y;
    E.mood([[0, 'base'], [T.b4, 'focus', 1.2], [T.b5, 'base', 1.2], [T.b6, 'answer', 1.5]]);
    const sp = (tg, a, b, o = {}) => E.spot(tg, Object.assign({ t: [a, b] }, o));
    sp([at.pol[0][0], Y, at.pol[0][1] + 0.95], 0.3, 5.8, { radius: 1.6 });
    sp([at.pol[1][0], Y, at.pol[1][1] + 0.95], 6.3, 13.3, { radius: 1.6 });
    sp([at.pol[2][0], Y, at.pol[2][1] + 0.95], 13.8, 20.6, { radius: 1.6 });
    sp([at.pol[3][0], Y, at.pol[3][1] + 0.95], 21.1, 24.2, { radius: 1.6 });
    sp([at.pol[4][0], Y, at.pol[4][1] + 0.95], 24.7, 41.0, { radius: 1.6 });
    // Recap spotlight 40.0-42.2 over the board centre (item-span midpoint z = 1.57). Same
    // diagnosis as v1 fix round 2: every working still had an active spotlight, and the one
    // failing still (41.7, empty board) sat in the one spot gap, so the recap has its own wide
    // warm pool (radius 6 covers the board; dim 0.2 keeps the vignette gentle). It hands over
    // cleanly: pair 5's spot ends at 41.0, pair 1's closing spot starts at 42.2.
    sp([0, Y, 1.57], 40.0, 42.2, { radius: 6.0, dim: 0.2, warm: 0.3 });
    sp([at.pol[0][0], Y, at.pol[0][1]], 42.2, 43.0, { radius: 1.6 });
  },
});
