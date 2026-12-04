/* STORY - "Rinjani" RECAP V2 (separate composition, editorial modern + zigzag).
 * The 40.0-42.2 wide board as its own 2.2 s composition: 66 frames @ 30 fps, static camera at the
 * storyboard recap framing (d = 36, target z = 3.4, el 62). Hard cut in at main 40.0, hard cut out at
 * main 42.2; the render workflow splices this chunk into the final video at exactly those frames.
 * Card text and photo tables are copied verbatim from the main story.js (wowo's words only, same
 * verified photos): the recap must show the same board the beats built, finished.
 * Layout is the V2 zigzag table from STORYBOARD_V2.md (same as the main composition).
 */
(function () {
  // card text: wowo's words only (storyboard REVISI 2 ON SCREEN lines)
  const CARDS = [
    { label: 'RINJANI, LOMBOK', main: 'seindah yang kubayangkan', kw: 'seindah' },
    { label: 'BERSAMAMU', main: 'melihat semua ini bersamamu', kw: 'bersamamu' },
    { label: 'DI SEBELAHKU', main: 'Harusnya ada kamu di sebelahku', kw: 'di sebelahku' },
    { label: 'HARI INI', main: 'aku datang sendiri', kw: 'sendiri' },
    { label: 'TETAP SAMA', main: 'cerita kita yang berubah', kw: 'berubah' },
    { label: 'SENDIRIAN', main: 'kulalui sendirian', kw: 'sendirian' },
  ];
  // verified real photos (SOURCES.md in the main project): file / caption (wowo's words) / photo plane size.
  // 3:2 photos -> 2.7 x 1.8; 4:3 photos -> 2.4 x 1.8. photo4 crops its bottom 6% (litter in the grass).
  const PHOTOS = [
    { file: 'photo1.jpg', caption: 'Segara Anak · yang kubayangkan', w: 2.7, h: 1.8 },
    { file: 'photo2.jpg', caption: 'Puncak · bersamamu', w: 2.7, h: 1.8 },
    { file: 'photo3.jpg', caption: 'Barujari · sampai di sini', w: 2.4, h: 1.8 },
    { file: 'photo4.jpg', caption: 'Fajar · sendiri', w: 2.4, h: 1.8, cropBottom: 0.06 },
    { file: 'photo5.jpg', caption: 'Danau · cerita berubah', w: 2.7, h: 1.8 },
  ];
  const T = { DUR: 2.2 };
  const G = { Y: 0.06, BW: 11, BD: 26 };
  // Positions copied verbatim from the main story.js (V2 zigzag): pairs alternate left / right;
  // each card sits 2.37 below its photo (toward the camera). Card 6 has no photo: stacked below
  // card 5 on the LEFT (QA FIX: opposite side was off-frame at the beat-6 punch-in), z 11.93
  // (offset 0.96 from card 5). Photo 1 top -9.6, card 6 bottom 12.73.
  // Tilts in radians: photos -2 deg left / +2 deg right, cards tilt the other way.
  const at = {
    pol: [[-2.3, -8.6], [2.3, -4.3], [-2.3, 0], [2.3, 4.3], [-2.3, 8.6]],
    polRot: [-0.035, 0.035, -0.035, 0.035, -0.035],
    card: [[-2.3, -6.23], [2.3, -1.93], [-2.3, 2.37], [2.3, 6.67], [-2.3, 10.97], [-2.3, 11.93]],
    cardRot: [0.035, -0.035, 0.035, -0.035, 0.035, -0.035],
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
    // Static hold at the storyboard recap framing (d = 36, target z = 3.4, el 62). Two identical
    // keys: the mono interpolation holds flat, so the camera does not move; the style glide drift
    // (0.01, period 8) adds only a slow float, keeping the hold alive like every other hold in
    // the main video. No motion blur in this composition (index.html): every frame is sharp.
    const S = [
      [0.0, 0, 0.1, 3.4, 36, 62, 0], [2.2, 0, 0.1, 3.4, 36, 62, 0],
    ];
    const keys = S.map(([t, x, y, z, d, el, az]) => [t, shot(x, y, z, d, el, az)[0], shot(x, y, z, d, el, az)[1]]);
    const blur = [];
    return { keys, overrides: [], blur };
  }

  window.STORY = { T, G, at, CARDS, PHOTOS, layout, camera, shot };
})();
