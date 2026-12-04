/* STORY - "Badak Jawa, Yang Terakhir" v2 RECAP (separate composition, Peta Hidup).
 * The 58.0-60.2 wide board as its own 2.2 s composition: 66 frames @ 30 fps, static camera at the
 * storyboard recap framing (d = 46, target z = 2.5, el 62). Hard cut in at main 58.0, hard cut out at
 * main 60.2 (the main composition's recap window is 58.0-60.2, 66 frames). 66 frames + main 1740
 * + main 24 = 1830 frames = 61.0 s. No audio, no motion blur, static camera (no drift).
 * CARDS, PHOTOS, MAP, PINS, HOPE and at are byte-identical to the main composition's (same file
 * layout, same positions): the recap IS the main board at its settled state, so every item sits
 * exactly where the main composition's settled state puts it (same x/z/rot/lift). The chip is NOT
 * in the recap (it lives in the main composition, 60.2-61.0). The Vietnam pin stays GREY/drained
 * in the recap (the drain finished at 22.52, long before 58.0). */
(function () {
  // card text: wowo's words only (STORYBOARD_V2.md CARDS table). Beat 4 has NO card
  // (its text is the "2010" stamp + the Vietnam pin); beat 7 has two cards (C6, C7).
  const CARDS = [
    { label: 'BADAK JAWA', main: 'satu tempat di seluruh dunia', kw: 'satu tempat' },
    { label: 'DULU', main: 'hidup di seluruh Asia Tenggara', kw: 'Asia Tenggara' },
    { label: 'SEKARANG', main: 'cuma di Ujung Kulon', kw: 'Ujung Kulon' },
    { label: 'KEBUN BINATANG', main: 'tidak ada satu pun di kebun binatang', kw: 'kebun binatang' },
    { label: 'KALAU HILANG', main: 'spesies ini hilang selamanya', kw: 'selamanya' },
    { label: 'TAMAN NASIONAL', main: 'pemburu masih masuk', kw: 'pemburu' },
    { label: '2019-2023', main: '26 ekor dibunuh', kw: '26 ekor' },
    { label: 'MASIH ADA HARAPAN', main: 'anak badak yang baru lahir', kw: 'baru lahir' },
  ];
  // verified real photos (SOURCES_V2.md): file / caption (wowo's words) / photo plane size.
  // Plane w/h matches each photo's aspect exactly (no stretch): P1 550x360 (1.528),
  // P2 980x700 (1.4), P3 1600x1066 (3:2), P4 1600x1066 (3:2), P5 1600x1200 (4:3).
  // P1 is the HERO: 6.5 x 4.25 (full-screen crop at S01, horn prominent).
  // P5 caption shortened to "Tanjung Lame" so C8 never covers it.
  const PHOTOS = [
    { file: 'photo1.jpg', caption: 'Badak Jawa · London 1874', w: 6.5, h: 4.25 },
    { file: 'photo2.jpg', caption: 'India · 1900', w: 2.52, h: 1.8 },
    { file: 'photo3.jpg', caption: 'Ujung Kulon · cuma di sini', w: 2.7, h: 1.8 },
    { file: 'photo4.jpg', caption: 'Hutan Ujung Kulon · tersembunyi', w: 2.7, h: 1.8 },
    { file: 'photo5.jpg', caption: 'Tanjung Lame', w: 2.4, h: 1.8 },
  ];
  // the range map (photos/map.png, built by qa/build_map.py from the public-domain SVG):
  // plane 7.2 x 9.95 (aspect 603.52:834.3 = 0.7233), centre (0, -8.0).
  const MAP = { file: 'map.png', w: 7.2, h: 9.95, cx: 0, cz: -8.0 };
  // pins on the map (SVG px -> plane, STORYBOARD_V2.md): INDIA (90,70), VIETNAM (405,355),
  // UJUNG KULON (309,784) = centroid of the dark-orange current-range spot.
  const PINS = {
    india: [-2.53, -12.14], vietnam: [1.23, -8.74], ujung: [0.09, -3.63],
    tagIndia: [-2.53, -12.55], tagVietnam: [1.5, -9.2],
  };
  // 3 green hope dots around the Ujung pin (3 calves, May 2025, verified fact).
  const HOPE = [[-0.16, -3.80], [0.09, -3.45], [0.34, -3.85]];
  const T = {
    b1: 0.0, b2: 9.34, b3: 14.06, b4: 21.04, b5: 25.24, b6: 33.96, b7: 38.40, b8: 49.86,
    // shot starts (17 shots, one per VO sentence; S05 and S07 split in two)
    s01: 0.0, s02: 3.56, s03: 5.72, s04: 9.34, s05a: 14.06, s05b: 18.70, s06: 21.04,
    s07: 25.24, s08: 29.32, s09: 33.96, s10: 38.40, s11: 42.46, s12: 47.26,
    s13: 49.86, s14: 51.70, s15: 54.66, s16: 56.10, s17: 58.02,
    slide: [0.0, 24.48, 17.92, 38.4, 49.86],   // photo slide-in starts: P1, P2, P3, P4, P5
    slideDur: 0.6, c1In: 3.2, c2In: 9.3, dotsIn: 42.0,
    ul: [2.26, 11.46, 18.70, 26.06, 37.88, 41.48, 46.38, 54.1],
    pin: { india: 12.12, vietnam: 12.96, ujung: 17.92 },
    pinOut: { vietnam: 21.04, vietnamEnd: 22.52 },
    stamp2010: 23.78, big0: 25.24, rec1907: 32.12, dotsStart: 42.46, dotStep: 0.17,
    dotsN: 26, barDrop: 47.26, hope: [49.9, 50.0, 50.1], counterStart: 56.10,
    counterFlip: 57.22, bigword: [2.26, 2.40], bigwordOut: 3.2,
    ambDip: [36.2, 36.7], riser: [41.0, 42.46],
    recap: 58.0, chip: 60.2, end: 61.0, DUR: 2.2,
  };
  const G = { Y: 0.06, BW: 11, BD: 30 };
  // Layout (STORYBOARD_V2.md). Photos slide in at their beat and stay forever after,
  // EXCEPT P4 (transient, shares the record-strip slot). Cards C1-C3 persistent;
  // C4-C8 transient (enter at beat start, exit at beat end, 0.2-0.3 s fade+lift).
  // C5 is narrow (w 3.0) on the map, west of Sumatra/Java (clears the inset box).
  // C6 shares P5's slot across time (C6 exits 42.46, P5 enters 49.86). C8 stays to 61.0.
  const at = {
    // FIX ROUND 1 (projection QA, cam_verify_v2.py): C3 was on the OPPOSITE side of the board
    // from P3 (x +2.7 vs -2.7, 5.4 units apart > the 4.79-wide frame at d 15.5), so it was
    // never visible while spoken. Cards now sit in the SAME column as their photo (v1 zigzag
    // rule: card at photo z + 2.37). C4 moved to (2.7, 11.2) because it overlapped the new C3
    // at (0, 8.4); the counter shares C4's slot; the record/P4 slot moved to (-2.7, 11.5) to
    // clear C3; BIG 0 moved to (-2.7, 13.5) to clear the record; P2 paired with C4 at
    // (2.7, 8.83); C8 narrowed to w 3.0 so it clears P5. Items that share a slot appear at
    // different times (never together), so sharing is safe; items that appear together never
    // overlap (verified by the overlap table in STORYBOARD_V2.md).
    pol: [[-1.2, 1.3], [2.7, 8.83], [-2.7, 6.6], [-2.7, 11.0], [-2.7, 12.6]],
    polRot: [-0.02, 0.035, -0.035, -0.035, -0.035],
    card: [[-1.2, 4.8], [0, -2.2], [-2.7, 9.0], [2.2, 11.2], [-2.6, -4.9], [-2.7, 13.4], [2.7, 11.5], [0, 12.9]],
    cardRot: [0.035, -0.035, 0.035, -0.035, 0.035, -0.035, 0.035, -0.035],
    cardW: [4.2, 4.2, 4.2, 4.2, 3.0, 4.2, 4.2, 3.0],
    map: [MAP.cx, MAP.cz],
    big0: [-1.6, 13.5], record: [-2.7, 11.5], dots: [2.7, 13.0], bar: [2.7, 14.3],
    barLabel: [2.7, 13.75], counter: [2.2, 11.2], stamp: [2.45, -9.8], chip: [1.7, 4.7],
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
    // d = 46, target z = 2.5: the item span z -13.71..+14.8 (28.51 units), midpoint 0.55,
    // target 2.5 (perspective correction +1.9, same as the main composition's recap keys).
    // Visible width ~14.2 covers the board (x -5.5..5.5) with margin.
    // No motion blur (static frame), no camera overrides.
    const S = [[0.0, 0, 0.1, 2.5, 46, 62, 0], [2.2, 0, 0.1, 2.5, 46, 62, 0]];
    const keys = S.map(([t, x, y, z, d, el, az]) => [t, shot(x, y, z, d, el, az)[0], shot(x, y, z, d, el, az)[1]]);
    const blur = [];
    return { keys, overrides: [], blur };
  }

  window.STORY = { T, G, at, CARDS, PHOTOS, MAP, PINS, HOPE, layout, camera, shot };
})();
