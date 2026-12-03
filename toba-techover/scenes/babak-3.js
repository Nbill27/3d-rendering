/* babak-3 - Babak 3 "Mekanisme runtuh" (22.05-33.84).
 * Owns: the caldera cross-section clipping, the "BUKAN DANAU BIASA" stamp,
 * the volcano mound morph into a crater, the magma pool + rocks, the magma tag,
 * the collapsing roof, the rising magma dots (0-7), micro-loop card 2,
 * strings s3 (pool -> magma tag) and s5 (pool -> micro-loop 2).
 * The dots fade out explicitly at 30.0-30.5, never left stuck on the board. */
SCENES.push({
  id: 'babak-3', start: 21.5, end: 64.0,
  build(E, X) {
    const { P: Pr, ST } = X, { T, at } = ST, { P, eIO, eOut } = E;
    const DT = [[-0.45, 3.0], [-0.2, 3.18], [0.05, 2.92], [0.3, 3.12], [0.5, 2.95], [-0.1, 2.85], [0.18, 3.2], [-0.35, 3.05]];
    E.on((t) => {
      if (!Pr.VIS(t)) return;
      Pr.item.clip.show(P(t, T.biasa, 0.45), t);
      // stamp slams in, then fades out over 25.0-25.5 so it never covers the next beat
      Pr.stamp.bukan.set(at.stamp[0], at.stamp[1], P(t, T.biasa + 0.2, 0.35) * (1 - P(t, 25.0, 0.5)));
      // morph: the whole mountain cross-fades into the collapsed crater at "runtuh"
      const m = eIO(P(t, T.runtuh, 0.5));
      Pr.moundWhole.set(1 - m);
      Pr.moundCollapsed.set(m);
      // magma chamber: rock scraps curl into the pool, the pool pulses gently
      if (t >= T.magma - 0.9) {
        Pr.rocks.set(P(t, T.magma - 0.9, 1.0), t);
        Pr.pool.set(eOut(P(t, T.magma - 0.55, 0.9)) * (1 + 0.02 * Math.sin(t * 2.2)), t);
      }
      Pr.item.magmaTag.show(P(t, T.dua800, 0.4), t);
      // the roof falls, tilts and fades at "ambruk"
      Pr.roof.set(P(t, T.ambruk, 0.6));
      // magma dots rise from the pool toward -z, then fade out explicitly at 30.0-30.5
      DT.forEach(([x, z], i) => {
        const g = eOut(P(t, 27.0 + i * 0.04, 0.3));
        const f = eIO(P(t, 27.0 + i * 0.03, 2.5));
        const fade = P(t, 30.0, 0.5);
        Pr.dots[i].set(x, z - 0.9 * f, Pr.DR * 0.5 * g, g * (1 - fade));
      });
      Pr.item.microLoop2.show(P(t, T.ketiga, 0.42), t);
      Pr.string.s3.set(P(t, T.magma + 0.3, 0.4));
      Pr.string.s5.set(P(t, T.ketiga + 0.3, 0.4));
    });
  },
});
