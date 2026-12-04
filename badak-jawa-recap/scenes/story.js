/* STORY - "Badak Jawa, Yang Terakhir" RECAP (separate composition, editorial modern + zigzag).
 * The 58.0-60.2 wide board as its own 2.2 s composition: 66 frames @ 30 fps, static camera at the
 * storyboard recap framing (d = 39, target z = 4.4, el 62). Hard cut in at main 58.0, hard cut out at
 * main 60.2 (the main composition's recap window is 58.0-60.2, 66 frames). 66 frames + main 1740
 * + main 24 = 1830 frames = 61.0 s. No audio, no motion blur, static camera (no drift).
 * CARDS, PHOTOS and at are byte-identical to the main composition's (same file layout, same
 * positions): the recap IS the main board at its settled state, so every item sits exactly where
 * the main composition's settled state puts it (same x/z/rot/lift). T.ul are the same measured
 * underline times. The chip is NOT in the recap (it lives in the main composition, 60.2-61.0).
 */
(function () {
  // card text: wowo's words only (STORYBOARD.md CARDS table)
  const CARDS = [
    { label: 'BADAK JAWA', main: 'satu tempat di seluruh dunia', kw: 'satu tempat' },
    { label: 'DULU', main: 'hidup di seluruh Asia Tenggara', kw: 'Asia Tenggara' },
    { label: 'SEKARANG', main: 'cuma di Ujung Kulon', kw: 'Ujung Kulon' },
    { label: 'VIETNAM 2010', main: 'tidak ada di kebun binatang mana pun', kw: 'kebun binatang' },
    { label: 'KALAU HILANG', main: 'spesies ini hilang selamanya', kw: 'selamanya' },
    { label: 'TAMAN NASIONAL', main: 'pemburu masih masuk', kw: 'pemburu' },
    { label: '2019-2023', main: '26 ekor dibunuh', kw: '26 ekor' },
    { label: 'MASIH ADA HARAPAN', main: 'anak badak yang baru lahir', kw: 'baru lahir' },
  ];
  // verified real photos (SOURCES.md): file / caption (wowo's words) / photo plane size.
  // Plane w/h matches each photo's aspect exactly (no stretch): P1 550x360 (1.528),
  // P2 980x700 (1.4), P3 1600x1066 (3:2), P4 1600x1066 (3:2, centre-cropped from 16:9),
  // P5 1600x1200 (4:3).
  const PHOTOS = [
    { file: 'photo1.jpg', caption: 'Badak Jawa · London 1874', w: 2.75, h: 1.8 },
    { file: 'photo2.jpg', caption: 'India · 1900', w: 2.52, h: 1.8 },
    { file: 'photo3.jpg', caption: 'Ujung Kulon · cuma di sini', w: 2.7, h: 1.8 },
    { file: 'photo4.jpg', caption: 'Hutan Ujung Kulon · tersembunyi', w: 2.7, h: 1.8 },
    { file: 'photo5.jpg', caption: 'Tanjung Lame · selamanya', w: 2.4, h: 1.8 },
  ];
  const T = {
    b1: 0.0, b2: 8.9, b3: 14.0, b4: 20.5, b5: 29.0, b6: 38.0, b7: 42.5, b8: 49.5,
    slide: [0.3, 9.2, 14.3, 20.8, 29.3],
    slideDur: 0.6,
    ul: [2.3, 11.5, 18.7, 26.1, 37.9, 41.5, 46.4, 54.7],
    recap: 58.0, chip: 60.2, end: 61.0, DUR: 2.2,
  };
  const G = { Y: 0.06, BW: 11, BD: 30 };
  const at = {
    pol: [[-2.3, -8.6], [2.3, -4.3], [-2.3, 0], [2.3, 4.3], [-2.3, 8.6]],
    polRot: [-0.035, 0.035, -0.035, 0.035, -0.035],
    card: [[-2.3, -6.23], [2.3, -1.93], [-2.3, 2.37], [2.3, 6.67], [-2.3, 10.97], [-2.3, 12.18], [-2.3, 13.14], [-2.3, 14.10]],
    cardRot: [0.035, -0.035, 0.035, -0.035, 0.035, -0.035, 0.035, -0.035],
  };

  function layout(E) {
    const land = E.W > E.H;
    return { land, word: { x: 80, y: 250 }, markH: 0.5 };
  }

  function shot(tx, ty, tz, d, el, az) {
    const e = el * Math.PI / 180, a = az * Math.PI / 180;
    return [[tx + d * Math.cos(e) * Math.sin(a), ty + d * Math.sin(e), tz + d * Math.cos(e) * Math.cos(a)], [tx, ty, tz]];
  }

  function camera(E) {
    // STATIC camera: the recap is one frozen board, no drift, no punch-in.
    // d = 39, target z = 4.4: the item span z -9.6..14.90 (24.50 units), midpoint 2.65,
    // target 1.9 below the midpoint (same perspective correction as the main composition's
    // recap keys). Visible width ~13.9 covers the zigzag column (x -4.4..4.4) with margin.
    // No motion blur (static frame), no camera overrides.
    const S = [[0.0, 0, 0.1, 4.4, 39, 62, 0], [2.2, 0, 0.1, 4.4, 39, 62, 0]];
    const keys = S.map(([t, x, y, z, d, el, az]) => [t, shot(x, y, z, d, el, az)[0], shot(x, y, z, d, el, az)[1]]);
    const blur = [];
    return { keys, overrides: [], blur };
  }

  window.STORY = { T, G, at, CARDS, PHOTOS, layout, camera, shot };
})();
