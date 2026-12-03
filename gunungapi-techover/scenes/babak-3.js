/* babak-3 - Act 3 "SUBDUKSI" (32.94-49.32).
 * Owns: the cross-section clipping, rock scraps -> red magma pool, MAGMA tag (+ s3),
 * the magnifier, the released volatile dots (dots 0-7, yellow = gas only).
 * Scientific note kept in the storyboard: only the mantle above the sinking plate
 * partially melts; the plate itself does not melt wholesale. */
SCENES.push({
  id: 'babak-3', start: 32.3, end: 112.67,
  build(E, X) {
    const { P: Pr, ST } = X, { T } = ST, { P, eIO, eOut, lerp } = E;
    const DT = [[-0.45, 2.55], [-0.2, 2.7], [0.05, 2.5], [0.3, 2.68], [0.5, 2.56], [-0.1, 2.42], [0.18, 2.8], [-0.35, 2.75]];
    E.on((t) => {
      if (!Pr.VIS(t)) return;
      Pr.item.clip.show(P(t, T.proses, 0.45), t);
      if (t >= T.proses + 0.4) { Pr.rocks.set(P(t, T.meleleh - 0.9, 1.0), t); Pr.pool.set(eOut(P(t, T.meleleh - 0.55, 0.9)) * (1 + 0.02 * Math.sin(t * 2.2)), t); }
      Pr.item.magmaTag.show(P(t, T.magma, 0.4), t); Pr.string.s3.set(P(t, T.magma + 0.3, 0.4));
      // the magnifier slides over the pool for "air", then lifts away to the left
      if (t > T.air - 0.7 && t < T.dilepaskan + 1.2) {
        const a = eIO(P(t, T.air - 0.7, 0.75)), b = eIO(P(t, T.dilepaskan + 0.15, 0.95));
        Pr.lens.set(lerp(lerp(3.2, 0.1, a), -4.8, b), lerp(lerp(3.6, 2.62, a), 2.3, b), 0.5 * (1 - a) + 0.8 * b);
      }
      // volatiles released: tiny highlighter dots under the lens, rising into the mantle on "dilepaskan"
      if (t >= T.air - 0.1 && t < T.dilepaskan + 1.0) DT.forEach(([x, z], i) => {
        const g = eOut(P(t, T.air + i * 0.04, 0.3)), f = eIO(P(t, T.dilepaskan + i * 0.03, 0.7));
        Pr.dots[i].set(x, z - 0.9 * f, Pr.DR * 0.45 * g * (1 - 0.4 * f), 1 - f);
      });
      Pr.string.s4.set(P(t, T.nah, 0.5));
    });
  },
});
