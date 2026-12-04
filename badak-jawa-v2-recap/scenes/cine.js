/* cine - cinematography for the Badak Jawa v2 recap composition.
 * Static base mood for the whole 2.2 s: one mood key, constant. One wide warm spotlight over the
 * board centre (the same pool as the main composition's recap spot: radius 6 covers the board,
 * dim 0.2 keeps the vignette gentle), covering the full 2.2 s. No per-beat spots here: there are
 * no beats, only the finished board. */
SCENES.push({
  id: 'cine', start: 0, end: 2.2,
  build(E, X) {
    const { ST } = X, { G } = ST, Y = G.Y;
    E.mood([[0, 'base']]);
    E.spot([0, Y, 2.5], { t: [0, 2.2], radius: 6.0, dim: 0.2, warm: 0.3 });
  },
});
