/* cine - cinematography for the Badak Jawa v2 storyboard (Peta Hidup). Moods are the
 * collage kit's names (STYLE.cine.moods): base (copy stand) throughout - focus, the kit's cool
 * archive light (temp -0.12) at beat 4 (Vietnam 2010, cold and still) - base again at 25.24 -
 * answer (warmth returns gently, beat 8 hope). One spot per shot (radius 1.6, gliding
 * 0.45 s between shots), then the recap pool and the closing spot. */
SCENES.push({
  id: 'cine', start: 0, end: 61.0,
  build(E, X) {
    const { P: Pr, ST } = X, { T, G, at } = ST, Y = G.Y;
    E.mood([[0, 'base'], [T.b4, 'focus', 1.2], [T.b5, 'base', 1.2], [T.b8, 'answer', 1.5]]);
    const sp = (tg, a, b, o = {}) => E.spot(tg, Object.assign({ t: [a, b] }, o));
    sp([-1.2, Y, 1.3], 0.3, 8.62, { radius: 1.6 });            // S01-S03: hero rhino
    sp([0, Y, -8.0], 9.34, 13.42, { radius: 1.6 });            // S04: the map
    sp([0.09, Y, -3.63], 14.06, 18.69, { radius: 1.6 });       // S05a: Ujung pin
    sp([-2.7, Y, 6.6], 18.70, 20.32, { radius: 1.6 });         // S05b: aerial photo
    sp([1.23, Y, -8.74], 21.04, 24.48, { radius: 1.6 });       // S06: Vietnam
    sp([0.5, Y, 11.5], 25.24, 29.02, { radius: 1.6 });         // S07: beat-5 station (FIX ROUND 1: was (0, 10.0))
    sp([-2.7, Y, 11.5], 29.32, 33.14, { radius: 1.6 });        // S08: record strip (FIX ROUND 1: was (-2.7, 9.6))
    sp([-1.3, Y, -4.2], 33.96, 37.88, { radius: 1.6 });        // S09: map + card 5
    sp([-2.7, Y, 12.0], 38.40, 42.0, { radius: 1.6 });         // S10: forest photo (FIX ROUND 1b: was (-2.7, 11.5))
    sp([2.7, Y, 12.0], 42.46, 46.88, { radius: 1.6 });         // S11: dots panel
    sp([2.7, Y, 13.0], 47.26, 49.14, { radius: 1.6 });         // S12: sepertiga bar
    sp([0.09, Y, -3.63], 49.86, 51.22, { radius: 1.6 });       // S13: hope dots
    sp([-0.9, Y, 12.7], 51.70, 54.40, { radius: 1.6 });        // S14: sunset + card 8
    sp([-2.0, Y, 0.8], 54.66, 56.09, { radius: 1.6 });         // S15: horn again
    sp([2.2, Y, 11.2], 56.10, 58.02, { radius: 1.6 });         // S16: counter (FIX ROUND 1b: was (2.7, 11.2))
    // Recap spotlight 58.0-60.2 over the board centre (item-span midpoint z = 0.55,
    // target 2.5). Same diagnosis as Rinjani v1 fix round 2: every working still had
    // an active spotlight, and the one failing still sat in the one spot gap, so the
    // recap has its own wide warm pool (radius 6 covers the board; dim 0.2 keeps the
    // vignette gentle). It hands over cleanly: the counter spot ends at 58.02, the
    // closing spot starts at 60.2.
    sp([0, Y, 2.5], 58.0, 60.2, { radius: 6.0, dim: 0.2, warm: 0.3 });
    sp([-1.2, Y, 1.3], 60.2, 61.0, { radius: 1.6 });
  },
});
