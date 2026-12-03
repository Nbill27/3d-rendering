/* babak-1 - Act 1 "127 GUNUNG API" (0-15.5).
 * Owns: folder cover (also its close for the end card), flame cut-out + CASE tag, volcano photo,
 * question strip, schematic Indonesia map, DOM ransom "127", strings s1 (suspect -> photo) and s9 (photo -> map).
 * Pr.VIS(t): every pinned exhibit stays on the board until the cover has shut over it (end card). */
SCENES.push({
  id: 'babak-1', start: 0, end: 112.67,
  build(E, X) {
    const { P: Pr, ST } = X, { T } = ST, { P, eIO, eOut, cl } = E, L = Pr.L;
    const END = T.end + 0.55; Pr.VIS = (t) => t < END;
    const word = document.getElementById('word127');
    '127'.split('').forEach((ch) => { const i = document.createElement('i'); i.textContent = ch; word.appendChild(i); });
    word.style.left = L.word.x + 'px'; word.style.top = L.word.y + 'px';
    const cards = [...word.children];
    E.on((t) => {
      const u = eIO(P(t, T.open, 0.75)) * (1 - eIO(P(t, T.end + 0.02, 0.62)));
      Pr.cover.set(u); Pr.cover.g.visible = u < 0.995;
      if (!Pr.VIS(t)) return;
      Pr.item.flame.show(1, t); Pr.item.suspect.show(1, t);
      Pr.item.photo.show(P(t, T.gunung, 0.5), t);
      Pr.item.question.show(P(t, T.question, 0.42), t);
      Pr.item.mapID.show(P(t, T.hook127 + 0.4, 0.5), t);
      Pr.string.s1.set(P(t, T.gunung + 0.3, 0.5));
      Pr.string.s9.set(P(t, T.hook127 + 0.6, 0.5));
      cards.forEach((c, i) => {
        const uu = eOut(P(t, T.hook127 + i * 0.05, 0.3), 3), o = eIO(P(t, T.question + 0.4 + i * 0.03, 0.3));
        c.style.opacity = (cl(uu * 1.6) * (1 - o)).toFixed(3);
        c.style.transform = `translateY(${((1 - uu) * 34 - o * 18).toFixed(1)}px) rotateX(${((1 - uu) * -78 + o * 70).toFixed(1)}deg)`;
        c.style.filter = `blur(${((1 - uu) * 6 + o * 4).toFixed(1)}px)`;
      });
    });
  },
});
