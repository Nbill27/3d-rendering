/* STORY - "Danau Toba 74.000 Tahun" - TechOver Editorial Collage v3.
 * Adapted from the gunung berapi TechOver board (same cork board, folder, red string,
 * stamps, magnifier, gas dots). New exhibits: volcano mound (3D hero), caldera
 * cross-section, Sumatra locator map, depth gauge, 1.000X bars, lake+Samosir map,
 * world ash-route map, 3 answer chips, INFOIN wordmark.
 * Triggers are measured word onsets from transkrip/words.json (Whisper medium),
 * nudged 0.05-0.15 s early. DUR 64.0 s = 1920 frames @ 30 fps.
 * Board deepened to BD 24 (preseden BD 20 left 25-45% empty frame); exhibits
 * spread z -8.6 .. +8.6 so no frame is more than 15% empty.
 */
(function () {
  const T = {
    open: 0.0, gunung: 2.18, meledak: 3.02, seratus: 5.26, kenapa: 7.12,
    toba: 9.92, terbesar: 11.34, panjang: 12.82, setengah: 14.84,
    seribu: 16.82, sthelens: 18.74, bukan: 20.82, biasa: 22.48, runtuh: 24.80,
    magma: 25.70, dua800: 27.14, ambruk: 29.78, ketiga: 31.44,
    lubang: 33.92, terisi: 34.76, ribuan: 36.38, samosir: 39.26, terangkat: 40.88,
    abu: 43.20, india: 44.34, menggelap: 45.84, hampir: 47.80, riset: 49.84,
    jawab: 53.20, raksasa: 54.26, runtuh2: 55.70, mengisi: 56.86,
    danauBesar: 58.02, ledakan: 59.60, kamu: 61.12, end: 62.38, mark: 63.0, DUR: 64.0,
  };
  const G = { Y: 0.06, BW: 11, BD: 24 };
  const at = {
    flame: [0, -8.0, 1.0, 1.3], caseTag: [0, -8.6], mound: [0, -6.5],
    question: [0, -3.4],
    mapSumatra: [3.4, -3.2, 2.6, 1.9], gauge: [3.4, -0.6, 1.3, 1.3],
    bars: [-2.8, -0.6, 2.6, 1.8], microLoop1: [-3.2, 1.6],
    clip: [0, 1.8, 3.0, 3.8], pool: [0, 3.0], magmaTag: [0, 4.2],
    microLoop2: [3.4, 3.2],
    lakeMap: [-3.6, 6.4, 2.8, 2.0], worldMap: [3.6, 6.4, 2.8, 2.0],
    hampir: [0, 6.8], stamp: [0, 7.6],
    chip1: [-2.9, 8.6], chip2: [0, 8.6], chip3: [2.9, 8.6],
    hero: [-3.6, 6.4],
  };

  function layout(E) {
    const land = E.W > E.H;
    return land ? { land, word: { x: 120, y: 190 }, markH: 0.62 } : { land, word: { x: 80, y: 250 }, markH: 0.5 };
  }

  function shot(tx, ty, tz, d, el, az) {
    const e = el * Math.PI / 180, a = az * Math.PI / 180;
    return [[tx + d * Math.cos(e) * Math.sin(a), ty + d * Math.sin(e), tz + d * Math.cos(e) * Math.cos(a)], [tx, ty, tz]];
  }

  function camera(E) {
    const land = E.W > E.H, k = (t, s) => [t, s[0], s[1]];
    const S = [
      // B1 hook: low angle on the volcano mound, then the question card
      [0.0, 0, 0, -6.5, 9.5, 38, -6], [1.0, 0, 0, -6.0, 10.5, 40, -4], [2.2, 0, 0, -5.0, 10, 40, -2],
      [3.0, 0, 0, -4.0, 9.5, 42, 0], [5.3, 0.5, 0, -4.5, 9.5, 50, 2], [7.1, 0, 0, -3.4, 12, 55, 0], [8.6, 0, 0, -3.0, 12, 55, 0],
      // B2 size/scale: map, lens, measure, gauge, bars, micro-loop 1
      [9.3, 3.4, 0, -3.2, 9.5, 58, 4], [11.3, 3.4, 0, -3.0, 8.5, 60, 2], [12.8, 3.0, 0, -1.5, 10, 58, 0],
      [14.8, 3.4, 0, -0.6, 8.0, 60, 0], [16.8, -2.0, 0, -0.6, 9.0, 42, -6], [18.7, -2.8, 0, -0.6, 8.5, 42, -4],
      [20.8, -3.2, 0, 1.6, 10, 58, -2], [21.6, -3.2, 0, 1.6, 10.5, 58, -2],
      // B3 collapse: low angle on the cross-section, magma pool, micro-loop 2
      [22.1, 0, 0, 1.8, 12.5, 42, -6], [24.8, 0, 0, 2.2, 9.5, 40, -2], [25.9, 0, 0, 3.0, 8.0, 45, 0],
      [27.1, 0, 0, 3.4, 8.5, 45, 2], [29.8, 0, 0, 3.0, 9.5, 48, 4], [31.4, 3.4, 0, 3.2, 10, 55, 6], [33.3, 2.8, 0, 3.15, 10.5, 55, 2],
      // B4 water/Samosir/ash/twist: 60-degree orbit while the water rises, then lake map, world map, stamp
      [33.9, 0, 0, 1.8, 10, 55, -30], [35.5, 0, 0, 1.8, 10, 55, 0], [37.3, 0, 0, 1.8, 10, 55, 30],
      [38.2, -3.6, 0, 6.4, 9.5, 58, -10], [39.3, -3.6, 0, 6.4, 8.5, 60, -6], [40.9, -3.6, 0, 6.4, 9.0, 58, 0],
      [43.2, 3.6, 0, 6.4, 10, 58, 6], [44.3, 3.6, 0, 6.4, 9.0, 58, 4], [45.8, 3.6, 0, 6.4, 9.5, 60, 0],
      [47.8, 0, 0, 6.8, 10, 60, 0], [49.8, 0, 0, 7.6, 9.0, 62, 0], [52.1, 0, 0, 7.0, 10.5, 62, 0],
      // B5 payoff: chips, whole-board pull-out, CTA sheet (camera glides back behind the sheet), loop-back to frame 1
      [53.2, -2.2, 0, 8.0, 12, 60, 0], [55.5, 0, 0, 8.6, 11, 60, 0], [58.0, 0, 0.2, 0.5, 15, 66, 0],
      [60.5, 0, 0.2, 0.5, 15, 66, 0], [61.1, 0, 0.2, 0.5, 14, 70, 0], [62.4, 0, 0, -6.5, 11, 38, -6], [T.DUR, 0, 0, -6.5, 9.5, 38, -6],
    ];
    const keys = S.map(([t, x, y, z, d, el, az]) => k(t, shot(x, y, z, land ? d * 0.72 : d, el, az)));
    // Blur windows: ALL 3 samples (lesson from gunung berapi: 16-sample windows stalled
    // the GitHub capture watchdog at 26-32 s/frame in software WebGL). Never raise above 3.
    // The global 180-degree shutter (index.html, 1/60 s) smears text whenever the
    // camera moves fast, so the three fastest travels get a short 1/240 s shutter
    // instead: the 29.8-31.4 glide, the 55.5-58.0 pull-out and the 61.1-62.4 whip.
    // (Verified: fresh single captures of 30.2/56/61.5 are byte-identical to the
    // sequential ones, so the doubling is the shutter, not a capture artefact.)
    // The 52.1-53.2 pan to chip 1 is fast too, so it gets the short shutter as well.
    const blur = [[29.8, 31.4, 3, 1 / 240], [33.9, 37.3, 3, 1 / 60], [52.1, 53.2, 3, 1 / 240], [55.5, 58.0, 3, 1 / 240], [57.9, 60.5, 3, 1 / 60], [61.1, 62.4, 3, 1 / 240], [62.4, 63.2, 3, 1 / 60]];
    return { keys, overrides: [], blur };
  }

  window.STORY = { T, G, at, layout, camera, shot };
})();
