/* cine - cinematography for the Indonesia storyboard. Moods are the kit's names (STYLE.cine.moods).
 * base (copy stand) - focus (cool archive on the plates / cross-section) - pressure (Kalimantan stamp) -
 * blast (golden, eruption) - answer (warm, Ring of Fire + closing). One spot per beat. */
SCENES.push({
  id: 'cine', start: 0, end: 112.67,
  build(E, X) {
    const { P: Pr, ST } = X, { T, G, at } = ST, Y = G.Y;
    E.mood([[0, 'base'], [T.jawab - 0.2, 'focus', 1.0], [T.proses - 0.2, 'focus', 0.9],
      [T.naik - 0.2, 'base', 0.9], [T.erupsi, 'blast', 0.45], [T.deretan - 0.2, 'base', 0.9],
      [T.kalimantan - 0.2, 'pressure', 1.0], [T.cincin - 0.2, 'base', 0.9], [T.luar - 0.2, 'answer', 1.0]]);
    const sp = (tg, a, b, o = {}) => E.spot(tg, Object.assign({ t: [a, b] }, o));
    sp([at.photo[0], Y, at.photo[1]], T.open + 0.3, T.hook127 - 0.2, { radius: 1.7 });
    sp([at.mapID[0], Y, at.mapID[1]], T.hook127 - 0.1, T.jawab - 0.3, { radius: 1.6 });
    sp([at.plates[0], Y, at.plates[1]], T.jawab - 0.1, T.proses - 0.3, { radius: 1.5 });
    sp([at.pool[0], Y, at.pool[1]], T.meleleh - 0.1, T.magma + 1.0, { radius: 1.3 });
    sp([at.strip[0], Y, at.frameZ(3)], T.naik - 0.1, T.erupsi - 0.2, { radius: 1.0 });
    sp([at.exB[0], Y, at.exB[1]], T.deretan - 0.1, T.sumatra - 0.2, { radius: 1.5 });
    sp([at.mapID[0], Y, at.mapID[1]], T.sumatra - 0.1, T.menarik - 0.2, { radius: 1.6 });
    sp([at.kalimantan[0], Y, at.kalimantan[1]], T.kalimantan - 0.1, T.cincin - 0.2, { radius: 1.4 });
    sp([at.ring[0], Y, at.ring[1]], T.cincin - 0.1, T.luar - 0.2, { radius: 1.4 });
  },
});
