/* cine - cinematography for the Rinjani recap composition (fix round 5).
 * The recap window in the main composition runs under the 'answer' mood (warmth returns gently,
 * beat 6 payoff), so this composition holds 'answer' for its whole 2.2 s: one mood key, constant.
 * One wide warm spotlight over the board centre (the same pool as the main composition's recap
 * spot: radius 6 covers the board, dim 0.2 keeps the vignette gentle), covering the full 2.2 s.
 * No per-beat spots here: there are no beats, only the finished board. */
SCENES.push({
  id: 'cine', start: 0, end: 2.2,
  build(E, X) {
    const { ST } = X, { G, at } = ST, Y = G.Y;
    E.mood([[0, 'answer']]);
    E.spot([at.pol[0][0], Y, 1.26], { t: [0, 2.2], radius: 6.0, dim: 0.2, warm: 0.3 });
  },
});
