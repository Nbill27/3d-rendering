/* babak-4 - Act 4 "MAGMA NAIK, GUNUNG LAHIR" (49.74-68.88).
 * Owns: the contact strip (frames light bottom -> top on "naik"), the pressure gauge
 * (needle climbs, red arrow drawn), strings s5/s6/s7, Exhibit A + B prints with
 * MERAPI/SEMERU and BROMO/RINJANI tags, the lava strip unrolling on "erupsi",
 * and the red island pins on the schematic map (Sumatra, Jawa, Bali, NTT, Sulawesi, Maluku).
 * Pr.pileAt is kept for babak-5, which bursts the trapped dots from there. */
SCENES.push({
  id: 'babak-4', start: 49.0, end: 112.67,
  build(E, X) {
    const { P: Pr, ST } = X, { T, G, at } = ST, { P, eIO, eOut, back, lerp } = E, sx = at.strip[0], fz = at.frameZ;
    const BD = [[-0.16, -0.1], [0.14, 0.12], [0.05, -0.24]];
    const ISL = [[63.22], [64.12], [65.0], [66.02], [67.58], [68.38]];
    Pr.pileAt = (j, t) => { const c = eIO(P(t, T.erupsi - 0.2, 1.0)), sp = lerp(0.2, 0.13, c); return [at.exB[0] + ((j % 4) - 1.5) * sp + 0.012 * Math.sin(t * 30 + j) * c, at.exB[1] - 0.12 + Math.floor(j / 4) * sp, c]; };
    E.on((t) => {
      if (!Pr.VIS(t)) return;
      const su = P(t, 49.3, 0.45); Pr.item.strip.show(su, t);
      if (su >= 1) Pr.frames.forEach((m, i) => { m.visible = true; m.material.opacity = 0.62 * (1 - eIO(P(t, T.naik + 0.05 + i * 0.3, 0.22))); });
      Pr.string.s5.set(P(t, 49.6, 0.45));
      const gu = P(t, 51.5, 0.42); Pr.item.gauge.show(gu, t);
      if (gu >= 1) { Pr.needle.g.visible = true; Pr.needle.set(lerp(-0.95, 0.95, eIO(P(t, T.naik, 0.6))) + 0.03 * Math.sin(t * 9) * (1 - P(t, T.naik, 0.6))); Pr.arrow.set(eIO(P(t, T.naik + 0.12, 0.45))); }
      if (t >= T.naik + 1.0) BD.forEach(([dx, dz], i) => {
        const a = eOut(P(t, T.naik + 1.0 + i * 0.08, 0.3)), b = back(P(t, T.erupsi + i * 0.07, 0.4), 1.6), r = Pr.DR * lerp(0.35, 1.0, b) * a;
        Pr.dots[8 + i].set(sx + dx, fz(3) + dz, r, 1);
        const ring = Pr.rings[i], k = eOut(P(t, T.erupsi + 0.1 + i * 0.07, 0.35)); ring.visible = k > 0.01; ring.position.set(sx + dx, G.Y + 0.1, fz(3) + dz); ring.scale.setScalar(Math.max(1e-3, r * 1.45 * k));
      });
      Pr.item.exA.show(P(t, T.deretan, 0.45), t); Pr.item.exB.show(P(t, T.deretan + 0.3, 0.45), t, P(t, T.erupsi + 0.35, 0.4));
      Pr.string.s6.set(P(t, T.deretan - 0.3, 0.5)); Pr.string.s7.set(P(t, T.deretan - 0.15, 0.5));
      Pr.item.runnyTag.show(P(t, T.deretan + 0.5, 0.4), t);
      Pr.item.thickTag.show(P(t, T.deretan + 0.8, 0.4), t);
      Pr.lava.set(eIO(P(t, T.erupsi - 0.6, 1.0)));
      // island pins land on the schematic map, one per island named in the VO
      ISL.forEach(([on], i) => { const pin = Pr.islandPins[i]; if (!pin) return; const u = P(t, on, 0.3); pin.visible = u > 0; pin.position.y = G.Y + 0.5 * (1 - eOut(u, 3)); pin.scale.setScalar(Math.max(1e-3, eOut(u, 2))); });
    });
  },
});
