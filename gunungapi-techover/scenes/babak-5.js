/* babak-5 - Act 5 "ERUPSI + KALIMANTAN BERBEDA" (54.8-83.17).
 * "erupsi" 54.8 -> Exhibit B's pins pop, the print tears in two, newsprint scraps + the
 * trapped dots burst out, the eruption photo is slammed down (the one DENSE moment; the camera
 * pulls out to the whole board, story.js). "ERUPSI" ransom letters paste beside it (DOM #wordExplodes).
 * Kalimantan: print lands at "menarik" 70.58, the "BUKAN GUNUNG API" stamp hits on "tidak" 73.74,
 * the red string from Kalimantan is drawn toward the subduction zone and then retracted on "zona" 80.38:
 * Kalimantan is not on the active subduction zone, so the string never arrives. */
SCENES.push({
  id: 'babak-5', start: 54.0, end: 112.67,
  build(E, X) {
    const { P: Pr, ST } = X, { T, G, at } = ST, { P, eIO, eOut, cl } = E, { fx } = X.S, [bx, bz, bw] = at.exB, L = Pr.L, rd = E.rng(31);
    const OUT = Pr.dots.slice(11, 19).map((_, j) => { const a = -Math.PI / 2 + (j / 7 - 0.5) * 3.6 + (rd() - 0.5) * 0.3; return [a, 1.4 + rd() * 1.3, 0.8 + rd() * 0.8]; });
    const FLUT = ['flame', 'suspect', 'photo', 'question', 'clip', 'magmaTag', 'plates', 'strip', 'gauge', 'exA', 'runnyTag', 'thickTag'];
    const word = document.getElementById('wordExplodes');
    'ERUPSI'.split('').forEach((ch) => { const i = document.createElement('i'); i.textContent = ch; word.appendChild(i); });
    word.style.left = L.word.x + 'px'; word.style.top = L.word.y + 'px';
    const cards = [...word.children];
    E.on((t) => {
      const s = t - T.erupsi;
      if (Pr.VIS(t)) {
        const B = Pr.item.exB;
        if (t >= T.erupsi - 0.4) B.pins.forEach((p, i) => { const k = P(t, T.erupsi - 0.4 + i * 0.12, 0.35); p.position.z = 0.02 + 1.2 * eOut(k); p.rotation.y = 3 * k; p.visible = k < 1; });
        const k = s > 0 ? eOut(P(t, T.erupsi, 0.7)) : 0, hw = bw / 4 + 0.06;
        Pr.halves[0].position.x = -hw - 1.6 * k; Pr.halves[0].rotation.z = 0.5 * k; Pr.halves[1].position.x = hw + 1.6 * k; Pr.halves[1].rotation.z = -0.5 * k;
        if (s > 0) {
          Pr.scraps.forEach((o, i) => { const q = Math.min(s, 1.1) / 1.1, kk = eOut(q, 2), r = o.r * 0.75;
            o.g.visible = true; o.g.position.set(bx + Math.cos(o.a) * r * kk, G.Y + 0.08 + o.h * Math.sin(Math.PI * q), bz + Math.sin(o.a) * r * kk); o.g.rotation.set(-Math.PI / 2 + (1 - q) * o.sp * 0.3, 0, o.sp * q); });
          OUT.forEach(([a, R, h], j) => { const [x0, z0] = Pr.pileAt(j, T.erupsi), q = Math.min(s, 0.9) / 0.9, kk = eOut(q, 2);
            Pr.dots[11 + j].set(x0 + Math.cos(a) * R * kk, z0 + Math.sin(a) * R * kk, Pr.DR * 0.7, 1, h * Math.sin(Math.PI * q)); });
          Pr.string.s7.set(1, 1);
          if (s < 0.9) { const a = 0.06 * (1 - s / 0.9); FLUT.forEach((n, i) => { const it = Pr.item[n]; if (it.g.visible) it.inner.rotation.z += a * fx.jit(t, i + 3); }); }
        }
        Pr.item.erupt.show(P(t, T.erupsi + 0.12, 0.28), t);
        // Kalimantan
        Pr.item.kalimantan.show(P(t, T.menarik, 0.45), t);
        Pr.string.s12.set(P(t, T.kalimantan, 0.5));
        Pr.stamp.bukan.set(at.kalimantan[0] + 0.1, at.kalimantan[1] + 0.45, t - T.tidak);
        const ret = P(t, T.zona, 0.6);
        Pr.string.s13.set(P(t, T.kenapa2, 0.5) * (1 - ret), 0, 0);
      }
      // the word ERUPSI: cut-out letters paste in one after another, then lift away
      cards.forEach((c, i) => {
        const u = eOut(P(t, T.erupsi + 0.4 + i * 0.035, 0.3), 3), o = eIO(P(t, T.deretan + i * 0.02, 0.24));
        c.style.opacity = (cl(u * 1.6) * (1 - o)).toFixed(3);
        c.style.transform = `translateY(${((1 - u) * 34 - o * 18).toFixed(1)}px) rotateX(${((1 - u) * -78 + o * 70).toFixed(1)}deg)`;
        c.style.filter = `blur(${((1 - u) * 6 + o * 4).toFixed(1)}px)`;
      });
    });
  },
});
