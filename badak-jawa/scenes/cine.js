/* cine - cinematography for the Badak Jawa storyboard (Editorial modern + zigzag). Moods are the
 * collage kit's names (STYLE.cine.moods): base (copy stand) throughout - focus, the kit's cool
 * archive light (temp -0.12, i.e. the storyboard's "cool") at beat 4 (no zoo anywhere, the
 * forest they hide in, cold and still) - base again at 29.0 - answer (warmth returns gently,
 * beat 8 hope). One spot per beat, gliding to the active pair's zigzag position (pair centre
 * = photo z + 0.95). Beats 6-8 share the pair-5 area (stacked cards), so one long spot covers
 * 29.3-57.8, then the recap pool and the closing spot. */
SCENES.push({
  id: 'cine', start: 0, end: 61.0,
  build(E, X) {
    const { P: Pr, ST } = X, { T, G, at } = ST, Y = G.Y;
    E.mood([[0, 'base'], [T.b4, 'focus', 1.2], [T.b5, 'base', 1.2], [T.b8, 'answer', 1.5]]);
    const sp = (tg, a, b, o = {}) => E.spot(tg, Object.assign({ t: [a, b] }, o));
    sp([at.pol[0][0], Y, at.pol[0][1] + 0.95], 0.3, 8.7, { radius: 1.6 });
    sp([at.pol[1][0], Y, at.pol[1][1] + 0.95], 9.2, 13.8, { radius: 1.6 });
    sp([at.pol[2][0], Y, at.pol[2][1] + 0.95], 14.3, 20.3, { radius: 1.6 });
    sp([at.pol[3][0], Y, at.pol[3][1] + 0.95], 20.8, 28.8, { radius: 1.6 });
    sp([at.pol[4][0], Y, at.pol[4][1] + 0.95], 29.3, 57.8, { radius: 1.6 });
    // Recap spotlight 58.0-60.2 over the board centre (item-span midpoint z = 2.53). Same
    // diagnosis as Rinjani v1 fix round 2: every working still had an active spotlight, and the one
    // failing still (41.7, empty board) sat in the one spot gap, so the recap has its own wide
    // warm pool (radius 6 covers the board; dim 0.2 keeps the vignette gentle). It hands over
    // cleanly: pair 5's spot ends at 57.8, pair 1's closing spot starts at 60.2.
    sp([0, Y, 2.53], 58.0, 60.2, { radius: 6.0, dim: 0.2, warm: 0.3 });
    sp([at.pol[0][0], Y, at.pol[0][1]], 60.2, 61.0, { radius: 1.6 });
  },
});
