/* babak-1 - Babak 1 "Hook dan macro-loop" (0-9.32).
 * Owns: folder cover (opens at 0, never closes again: loop-back, no black end card),
 * volcano mound pop-in + 3-layer pulsing flame, CASE tag, caldera print, question card,
 * strings s1 (mound -> caldera) and s2 (question), the "meledak" scrap + dot burst,
 * DOM ransom "74.000" and "100 KM".
 * Pr.VIS(t): every exhibit stays on the board until the end of the video. */
SCENES.push({
  id: 'babak-1', start: 0, end: 64.0,
  build(E, X) {
    const { P: Pr, ST, S } = X, { T, G, at } = ST, { P, eIO, eOut, cl } = E, { fx, setOp } = S, L = Pr.L;
    Pr.VIS = (t) => true;
    const [mx, mz] = at.mound;
    const rd = E.rng(41);
    const DOUT = Pr.dots.slice(0, 8).map((_, i) => { const a = i / 8 * Math.PI * 2 + (rd() - 0.5) * 0.3; return [a, 1.2 + rd() * 1.2, 1.0 + rd() * 1.0]; });
    // DOM ransom words: one <i> per character, stacked 150 px apart
    const mkLetters = (el, text) => { if (!el) return []; text.split('').forEach((ch) => { const i = document.createElement('i'); i.textContent = ch === ' ' ? ' ' : ch; el.appendChild(i); }); return [...el.children]; };
    const w74 = document.getElementById('word74000'), w100 = document.getElementById('word100km');
    const c74 = mkLetters(w74, '74.000'), c100 = mkLetters(w100, '100 KM');
    if (w74) { w74.style.left = L.word.x + 'px'; w74.style.top = L.word.y + 'px'; }
    if (w100) { w100.style.left = L.word.x + 'px'; w100.style.top = (L.word.y + 150) + 'px'; }
    const letters = (t, cards, t0) => { cards.forEach((c, i) => {
      const uu = eOut(P(t, t0 + i * 0.05, 0.3), 3), o = eIO(P(t, T.kenapa + 0.4 + i * 0.03, 0.3));
      c.style.opacity = (cl(uu * 1.6) * (1 - o)).toFixed(3);
      c.style.transform = `translateY(${((1 - uu) * 34 - o * 18).toFixed(1)}px) rotateX(${((1 - uu) * -78 + o * 70).toFixed(1)}deg)`;
      c.style.filter = `blur(${((1 - uu) * 6 + o * 4).toFixed(1)}px)`;
    }); };
    E.on((t) => {
      // folder cover: opens in 0.75 s at 0, never closed again
      const u = eIO(P(t, 0, 0.75));
      Pr.cover.set(u); Pr.cover.g.visible = u < 0.995;
      if (!Pr.VIS(t)) return;
      // mound: whole pops in 0-0.5 s, collapsed stays off (babak 3 owns it).
      // Gated to t < T.runtuh: after the morph starts, babak-3 alone sets both
      // mounds, so the two scenes can never fight over the same prop.
      if (t < T.runtuh) {
        Pr.moundWhole.set(1);
        Pr.moundWhole.g.scale.setScalar(fx.popIn(t, 0, 0.5));
        Pr.moundCollapsed.set(0);
      }
      // flame: always on, three layers pulse
      Pr.item.flame.show(1, t);
      Pr.flameParts.forEach((m, i) => { m.scale.setScalar(1 + 0.08 * Math.sin(t * 3 + i * 2.1)); });
      Pr.item.caseTag.show(P(t, T.open, 0.4), t);
      Pr.item.caldera.show(P(t, T.gunung, 0.5), t);
      Pr.item.question.show(P(t, T.kenapa, 0.42), t);
      Pr.string.s1.set(P(t, T.gunung + 0.3, 0.5));
      Pr.string.s2.set(P(t, T.kenapa + 0.3, 0.5));
      // "meledak" burst at 3.02: 9 scraps fly out of the mound, fade out to 0 at 5.0 s
      const q = P(t, T.meledak, 0.7), kk = eOut(q, 2), sop = 1 - P(t, 4.65, 0.35);
      Pr.scraps.forEach((o) => {
        o.g.visible = q > 0 && sop > 0;
        if (!o.g.visible) return;
        o.g.position.set(mx + Math.cos(o.a) * o.r * kk, G.Y + 0.08 + o.h * Math.sin(Math.PI * q), mz + Math.sin(o.a) * o.r * kk);
        o.g.rotation.set(-Math.PI / 2 + (1 - q) * o.sp * 0.3, 0, o.sp * q);
        setOp(o.s, sop);
      });
      // yellow gas dots rise from the mound, fade out to 0 at 5.5 s.
      // Gated to t < 27: from 27.0 babak-3 owns dots 0-7 (magma dots), so the
      // two scenes never fight over the same dots.
      if (t < 27.0) {
        const dq = P(t, T.meledak, 1.2), dk = eOut(dq, 2), dop = P(t, T.meledak, 0.25) * (1 - P(t, 5.15, 0.35));
        DOUT.forEach(([a, R, h], j) => {
          Pr.dots[j].set(mx + Math.cos(a) * R * dk, mz + Math.sin(a) * R * dk, Pr.DR * 0.9, dop, h * dk);
        });
      }
      // ransom letters: "74.000" from T.open, "100 KM" from T.seratus, both fade out from T.kenapa + 0.4
      letters(t, c74, T.open);
      letters(t, c100, T.seratus);
    });
  },
});
