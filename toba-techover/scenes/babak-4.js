/* babak-4 - Babak 4 "Air, Samosir, abu, twist" (33.84-52.73).
 * Owns: rain over the crater + the rising water disc, the lake map with the
 * pop-up Samosir island + red pen circle, the world map with the ash route to
 * India, the ransom DOM "HAMPIR PUNAH?" crossed out with a red X, the
 * "MANUSIA BERTAHAN" verdict stamp, and strings s6/s7/s8 (s8 slack = the
 * "hampir punah" claim snaps). Rain stops at 37.31 per spec; water holds full
 * until 42.5 then fades out 42.5-43.0. Maps, island, circle, route, stamp and
 * strings stay on the board for the babak-5 pull-out. */
SCENES.push({
  id: 'babak-4', start: 33.0, end: 64.0,
  build(E, X) {
    const { P: Pr, ST } = X, { T, at } = ST, { P, eIO, eOut, cl } = E, L = Pr.L;
    const word = document.getElementById('wordHampir');
    'HAMPIR PUNAH?'.split('').forEach((ch) => { const i = document.createElement('i'); i.textContent = ch === ' ' ? '\u00A0' : ch; word.appendChild(i); });
    // own position + size: 13 tiles at the shared 104px do not fit 1080px, and
    // the word must sit where the 3D red X crosses it (frame centre), not at
    // the hook numbers' top-left spot.
    word.style.left = '70px'; word.style.top = '850px'; word.style.fontSize = '76px';
    const cards = [...word.children];
    E.on((t) => {
      if (!Pr.VIS(t)) return;
      // 4A: rain falls on the crater, then stops; water rises in the caldera
      Pr.rain.set(t < 37.31 ? P(t, T.lubang, 0.4) : 0, t);
      const wu = eIO(P(t, T.terisi, 3.4)) * (1 - P(t, 42.5, 0.5));
      Pr.water.set(wu, wu);
      // 4B: lake map slides in, Samosir pops up, red pen circles it
      Pr.item.lakeMap.show(P(t, T.samosir - 1.0, 0.45), t);
      Pr.island.set(eOut(P(t, T.samosir, 0.8)));
      Pr.circle.set(eIO(P(t, T.terangkat, 1.2)));
      // 4C: world map slides in, ash route draws Sumatra to India
      Pr.item.worldMap.show(P(t, T.abu, 0.45), t);
      Pr.route.set(eIO(P(t, T.abu + 0.2, 1.2)));
      // 4D: ransom "HAMPIR PUNAH?" pastes in letter by letter, X crosses it out
      cards.forEach((c, i) => {
        const uu = eOut(P(t, T.hampir + i * 0.05, 0.3), 3), o = eIO(P(t, 49.5 + i * 0.015, 0.3));
        c.style.opacity = (cl(uu * 1.6) * (1 - o)).toFixed(3);
        c.style.transform = `translateY(${((1 - uu) * 34 - o * 18).toFixed(1)}px) rotateX(${((1 - uu) * -78 + o * 70).toFixed(1)}deg)`;
        c.style.filter = `blur(${((1 - uu) * 6 + o * 4).toFixed(1)}px)`;
      });
      Pr.crossX.set(eIO(P(t, T.hampir + 0.3, 0.6)) * (1 - eIO(P(t, 49.5, 0.5))));
      // 4E: verdict stamp slams on "riset" and stays; strings link the chain
      Pr.stamp.manusia.set(at.stamp[0], at.stamp[1], t - T.riset);
      Pr.string.s6.set(P(t, T.samosir + 0.3, 0.4));
      Pr.string.s7.set(P(t, T.abu + 0.3, 0.4));
      Pr.string.s8.set(P(t, T.riset + 0.3, 0.4), 0.6);
    });
  },
});
