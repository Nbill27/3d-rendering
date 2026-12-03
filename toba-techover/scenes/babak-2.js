/* babak-2 - Babak 2 "Ukuran dan skala" (9.32-22.05).
 * Owns: the Sumatra locator map + magnifier, the depth gauge + needle,
 * the 1.000X comparison bars, the micro-loop 1 card ("BUKAN LETUSANNYA")
 * and string s4 (bars -> micro-loop card).
 * Lens pattern follows gunung berapi babak-3: eIO + nested lerp, pure functions of t. */
SCENES.push({
  id: 'babak-2', start: 9.0, end: 64.0,
  build(E, X) {
    const { P: Pr, ST } = X, { T } = ST, { P, eIO, lerp } = E, { fx } = X.S;
    E.on((t) => {
      if (!Pr.VIS(t)) return;
      // 2A: Sumatra map slides in on "Toba"
      Pr.item.mapSumatra.show(P(t, T.toba, 0.5), t);
      // magnifier: slides in from the right to the Toba dot (9.32-11.34), holds
      // there until 12.5, slides to the gauge (12.8-14.8), leaves left off-frame (15.5-16.3)
      if (t >= 9.32 && t < 16.3) {
        const a = eIO(P(t, 9.32, T.terbesar - 9.32));
        const b = eIO(P(t, 12.8, 14.8 - 12.8));
        const c = eIO(P(t, 15.5, 16.3 - 15.5));
        Pr.lens.set(
          lerp(lerp(lerp(3.2, 3.4, a), 3.4, b), -4.8, c),
          lerp(lerp(lerp(3.6, -3.0, a), -0.9, b), -0.6, c),
          0.15 + 0.1 * c,
        );
      }
      // 2B: depth gauge on "panjang", needle sweeps 0 to 0.85 rad (14.46-15.34)
      const gu = P(t, T.panjang, 0.45);
      Pr.item.gauge.show(gu, t);
      if (gu >= 1) {
        Pr.needle.g.visible = true;
        Pr.needle.set(0.85 * eIO(P(t, 14.46, 15.34 - 14.46)));
      }
      // 2C: comparison bars, St. Helens short (16.82-17.4), Toba tall with spring (17.4-18.2)
      Pr.bars.set(P(t, T.seribu, 17.4 - T.seribu), P(t, 17.4, 18.2 - 17.4));
      // 2D: micro-loop 1 card on "bukan", small tremble for 0.5 s after it lands
      Pr.item.microLoop1.show(P(t, T.bukan, 0.42), t);
      Pr.item.microLoop1.inner.rotation.z += fx.tremble(t, T.bukan, 0.5, 0.04);
      Pr.string.s4.set(P(t, T.bukan + 0.3, 0.5));
    });
  },
});
