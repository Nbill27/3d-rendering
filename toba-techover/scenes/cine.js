/* cine - cinematography for the Toba storyboard. Moods are the kit's names (STYLE.cine.moods).
 * base (copy stand) - focus (cool archive, cross-section + ash) - blast (golden, eruption/collapse) -
 * answer (warm, payoff + loop-back). One spot per beat, gliding between targets.
 * Light tells the story: magma lights from below (blast), ash darkens the sky (focus + low gain). */
SCENES.push({
  id: 'cine', start: 0, end: 64.0,
  build(E, X) {
    const { P: Pr, ST } = X, { T, G, at } = ST, Y = G.Y;
    E.mood([[0, 'base'], [T.biasa - 0.2, 'focus', 0.9], [T.ambruk - 0.1, 'blast', 0.6],
      [T.ketiga - 0.2, 'base', 0.9], [T.terisi - 0.2, 'focus', 0.8], [T.samosir - 0.2, 'base', 0.9],
      [T.menggelap - 0.2, 'focus', 1.0], [T.riset - 0.2, 'answer', 0.9]]);
    const sp = (tg, a, b, o = {}) => E.spot(tg, Object.assign({ t: [a, b] }, o));
    sp([at.mound[0], Y, at.mound[1]], T.open + 0.3, T.kenapa - 0.2, { radius: 1.7 });
    sp([at.question[0], Y, at.question[1]], T.kenapa - 0.1, T.toba - 0.3, { radius: 1.5 });
    sp([at.mapSumatra[0], Y, at.mapSumatra[1]], T.toba - 0.1, T.panjang - 0.3, { radius: 1.6 });
    sp([at.gauge[0], Y, at.gauge[1]], T.setengah - 0.1, T.seribu - 0.3, { radius: 1.2 });
    sp([at.bars[0], Y, at.bars[1]], T.seribu - 0.1, T.bukan - 0.3, { radius: 1.6 });
    sp([at.microLoop1[0], Y, at.microLoop1[1]], T.bukan - 0.1, T.biasa - 0.3, { radius: 1.4 });
    sp([at.clip[0], Y, at.clip[1]], T.biasa - 0.1, T.magma - 0.3, { radius: 1.7 });
    sp([at.pool[0], Y, at.pool[1]], T.magma - 0.1, T.ketiga - 0.3, { radius: 1.3 });
    sp([at.microLoop2[0], Y, at.microLoop2[1]], T.ketiga - 0.1, T.lubang - 0.3, { radius: 1.4 });
    sp([at.clip[0], Y, at.clip[1]], T.lubang - 0.1, T.samosir - 0.3, { radius: 1.7 });
    sp([at.lakeMap[0], Y, at.lakeMap[1]], T.samosir - 0.1, T.abu - 0.3, { radius: 1.6 });
    sp([at.worldMap[0], Y, at.worldMap[1]], T.abu - 0.1, T.hampir - 0.3, { radius: 1.6 });
    sp([at.hampir[0], Y, at.hampir[1]], T.hampir - 0.1, T.riset - 0.3, { radius: 1.5 });
    sp([at.stamp[0], Y, at.stamp[1]], T.riset - 0.1, T.jawab - 0.3, { radius: 1.5 });
    sp([at.chip2[0], Y, at.chip2[1]], T.jawab - 0.1, T.danauBesar - 0.3, { radius: 1.7 });
    // 5B pull-out + CTA sheet: wide, no spot. Loop-back wordmark: spot on the mound again.
    sp([at.mound[0], Y, at.mound[1]], T.mark - 0.1, T.DUR, { radius: 1.7 });
  },
});
