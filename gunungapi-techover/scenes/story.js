/* STORY - "Kenapa Indonesia Punya Begitu Banyak Gunung Berapi?" - COLLAGE edition.
 * Adapted from the demo "CASE FILE: Why volcanoes explode" board. Same cork board, folder,
 * red string, stamps, magnifier and gas dots; new exhibits: schematic Indonesia map,
 * tectonic plates print, Kalimantan print, Pacific Ring print, INFOIN wordmark.
 * Triggers are measured word onsets from transkrip/words.json (Whisper small), nudged 0.05-0.15 s early.
 */
(function () {
  const T = {
    open: 0.0, gunung: 1.84, hook127: 4.14, meletus: 8.8, question: 10.38,
    jawab: 15.34, bawah: 17.3, pertemuan: 19.94, barat: 22.78, menyusup: 25.56,
    timur: 29.0, mikro: 31.12, proses: 32.84, subduksi: 36.02, air: 39.78,
    dilepaskan: 42.56, nah: 43.66, meleleh: 46.84, magma: 48.74,
    naik: 50.78, erupsi: 54.8, deretan: 59.32, sumatra: 63.22, bali: 65.0, sulawesi: 67.58,
    menarik: 70.58, kalimantan: 71.38, tidak: 73.74, kenapa2: 77.32, zona: 80.38,
    cincin: 84.52, pasifik: 92.18, vulkanik: 94.44, luar: 97.94, waspadai: 103.32,
    jawabKomen: 105.34, sejarah: 109.38, end: 110.0, mark: 110.6, DUR: 112.67,
  };
  const G = { Y: 0.06, BW: 11, BD: 20 };
  const at = {
    flame: [0, -6.1, 1.0, 1.3], suspect: [0, -7.1], photo: [0, -3.2, 2.6, 1.9], question: [0, -1.68],
    mapID: [3.6, -3.0, 2.6, 1.9],
    plates: [-2.75, 1.9, 1.6, 2.2], subTag: [-3.6, 0.2],
    clip: [0, 1.35, 3.0, 3.8], pool: [0, 2.6], magmaTag: [0.0, 3.7],
    strip: [4.3, -0.45, 1.0, 3.9], gauge: [2.75, -0.95, 1.3, 1.3],
    exA: [-2.6, 5.45, 2.6, 2.0], exB: [2.6, 5.45, 2.6, 2.0], runnyTag: [-3.3, 4.0], thickTag: [3.3, 4.0], press: [2.6, 7.0],
    hero: [-2.3, -6.15],
    kalimantan: [-4.3, 6.9, 2.0, 1.2], ring: [4.3, 6.9, 2.0, 1.2], ringTag: [0.2, 6.9],
  };
  at.frameZ = (i) => at.strip[1] + at.strip[3] * (0.319 - 0.238 * i);
  // island pins on the schematic map print (world coords on the map at [3.6,-3.0])
  at.islands = [[2.55, -3.75], [3.25, -3.35], [3.95, -3.15], [4.45, -3.05], [4.6, -3.6], [4.8, -3.85]];

  function layout(E) {
    const land = E.W > E.H;
    return land ? { land, word: { x: 120, y: 190 }, markH: 0.62 } : { land, word: { x: 80, y: 250 }, markH: 0.5 };
  }

  function shot(tx, ty, tz, d, el, az) {
    const e = el * Math.PI / 180, a = az * Math.PI / 180;
    return [[tx + d * Math.cos(e) * Math.sin(a), ty + d * Math.sin(e), tz + d * Math.cos(e) * Math.cos(a)], [tx, ty, tz]];
  }

  function camera(E) {
    const land = E.W > E.H, k = (t, s) => [t, s[0], s[1]], fz = at.frameZ;
    const S = [
      // Act 1: folder top, photo, map right
      [0.0, 0, 0, -6.1, 9.5, 66, 0], [1.0, 0, 0, -5.4, 11, 66, 0], [1.9, 0, 0, -3.6, 14, 66, 0],
      [4.2, 1.2, 0, -3.1, 13.5, 64, 2], [5.6, 3.6, 0, -3.0, 9.4, 62, 3], [7.0, 3.6, 0, -3.0, 8.6, 62, 4],
      [8.9, 0.5, 0, -2.6, 9.0, 62, 0], [10.5, 0, 0, -1.8, 10.5, 62, 0], [12.0, 0, 0, -1.2, 11.5, 62, 0],
      // Act 2: plates left-centre, then east fragments
      [15.6, -2.2, 0, 1.6, 11.0, 60, -3], [18.0, -3.0, 0, 1.9, 10.2, 60, -2], [20.0, -3.0, 0, 1.9, 10.0, 60, 0],
      [22.9, -2.9, 0, 1.9, 9.6, 58, 2], [25.7, -0.4, 0, 1.8, 8.6, 58, 2], [29.1, 0.8, 0, 2.0, 9.0, 60, 3],
      [31.2, 1.6, 0, 2.2, 9.4, 60, 2],
      // Act 3: cross-section clipping, pool, lens
      [33.0, 0, 0, 1.4, 13.5, 62, 0], [36.1, 0, 0, 1.6, 10.5, 60, 0], [39.9, 0.05, 0.2, 2.6, 6.2, 64, -4],
      [42.7, 0.05, 0.2, 2.6, 5.8, 64, -3], [46.9, 0.0, 0.2, 2.7, 6.0, 64, 0], [48.9, 0.0, 0.2, 3.0, 7.0, 62, 2],
      // Act 4: contact strip + gauge, then exhibits, eruption pull-out
      [49.5, 3.6, 0, 0.6, 10.0, 60, 2], [51.0, 3.55, 0, 0.4, 9.0, 62, 2], [53.2, 3.4, 0, -0.6, 9.2, 62, 0],
      [54.9, 2.6, 0, 5.5, 9.0, 54, 3], [55.6, 0.9, 0.3, 2.6, 26, 66, 1], [56.8, 0.6, 0.4, 2.2, 31, 67, 0],
      [59.4, -2.6, 0, 5.5, 11.0, 62, -2], [61.0, 0.0, 0.0, 0.0, 13.0, 66, 0],
      // island pins on the map (travel up, with blur)
      [63.3, 3.6, 0, -3.0, 9.6, 62, 2], [65.1, 3.6, 0, -3.0, 9.0, 62, 0], [67.7, 3.6, 0, -3.0, 9.2, 62, 0],
      // Act 5: Kalimantan bottom-left (wide separator first)
      [69.5, 0, 0, 1.0, 20, 68, 0], [71.5, -4.0, 0, 6.9, 8.2, 60, -4], [73.8, -4.0, 0, 6.9, 8.0, 58, -2],
      [77.4, -4.0, 0, 6.7, 8.4, 60, 0], [80.5, -0.5, 0, 5.4, 9.5, 62, 2],
      // Act 6: Ring bottom-right, then whole board, end card
      [84.6, 4.0, 0, 6.9, 8.5, 60, 4], [89.0, 4.0, 0, 6.9, 8.5, 60, 2], [92.3, 4.0, 0, 6.6, 8.6, 60, 0],
      [95.5, 3.0, 0, 5.6, 10.0, 62, 0], [98.0, 0, 0.2, 0.5, 26, 68, 0], [103.4, 0, 0.2, 0.5, 24, 68, 0],
      [105.5, 0, 0.2, 2.2, 21, 70, 0], [110.0, 0, 0.2, 0.4, 10.5, 78, 0], [T.DUR, 0, 0.2, 0.4, 8.5, 78, 0],
    ];
    const keys = S.map(([t, x, y, z, d, el, az]) => k(t, shot(x, y, z, land ? d * 0.72 : d, el, az)));
    // FIX 2026-12-03 (run #5 chunks 8+9 stall): the 61.0-63.3 and 69.5-71.5 windows
    // were 16 samples, i.e. 16 x 4 DOF slices = 64 full scene renders per frame
    // in software WebGL. Measured locally: 164 s and 129 s per frame vs 28 s
    // for a normal 3-sample frame, and the GitHub capture watchdog fires after
    // 60 s with no progress, so both chunks stalled twice at exactly these
    // windows (chunk 8 frame 30 = 61.0 s, chunk 9 frame 60 = 69.5 s). The two
    // windows are now 3 samples, the same 180-degree-shutter setting the rest
    // of the video already uses and renders fine with. The camera travels keep
    // their smear, just at the standard level. The 80.5-84.6 window stays 16:
    // it succeeded because the camera is close there with far fewer visible
    // props (measured 111 s locally vs 164 s at 61.2 s). Do not raise these
    // two windows back above 3 without a GPU runner.
    const blur = [[25.7, 26.5, 14, 1 / 60], [55.0, 55.5, 14, 1 / 50], [61.0, 63.3, 3, 1 / 60], [69.5, 71.5, 3, 1 / 60], [80.5, 84.6, 16, 1 / 60], [95.5, 98.0, 14, 1 / 60]];
    return { keys, overrides: [], blur };
  }

  window.STORY = { T, G, at, layout, camera, shot };
})();
