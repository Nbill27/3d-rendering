/* babak-2 - Act 2 "PERTEMUAN LEMPENG" (15.5-32.37).
 * Owns: the tectonic plates print (Indo-Australia sliding under Sunda), the SUBDUKSI tag,
 * string s10 (plates -> clip, drawn ahead of Act 3) and s2 (question -> clip, from demo).
 * The plates print is drawn with its own red boundary arrows; the tag is pinned beside it. */
SCENES.push({
  id: 'babak-2', start: 15.0, end: 112.67,
  build(E, X) {
    const { P: Pr, ST } = X, { T } = ST, { P } = E;
    E.on((t) => {
      if (!Pr.VIS(t)) return;
      Pr.item.plates.show(P(t, T.jawab, 0.45), t);
      Pr.item.subTag.show(P(t, T.pertemuan, 0.4), t);
      Pr.string.s10.set(P(t, T.mikro, 0.5));
      Pr.string.s2.set(P(t, T.timur, 0.45));
    });
  },
});
