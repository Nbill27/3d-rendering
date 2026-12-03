/* STORY - "Rinjani" RECAP (separate composition, fix round 5).
 * The 40.0-42.2 wide board as its own 2.2 s composition: 66 frames @ 30 fps, static camera at the
 * proven recap framing (d = 36, target z = 3.18, el 62). Hard cut in at main 40.0, hard cut out at
 * main 42.2; the render workflow splices this chunk into the final video at exactly those frames.
 * Card text and photo tables are copied verbatim from the main story.js (wowo's words only, same
 * verified photos): the recap must show the same board the beats built, finished.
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
  // verified real photos (SOURCES.md in the main project): file / Polaroid caption (wowo's words) / photo plane size.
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
  // Positions copied verbatim from the main story.js: Polaroids stack along z, spacing 4.3; each
  // card sits 2.55 below its Polaroid (toward the camera), except card 5 at 2.37 after fix round 6.
  // Card 6 stacks on top of card 5 (offset down the board 0.96, opposite tilt, higher lift).
  // FIX ROUND 6 (2026-12-04): card 5 z 11.15 -> 10.97, card 6 z 11.75 -> 11.93 (split shift
  // 0.18/0.18; total 0.36). Batch 5 proved card 6's top edge sliced card 5's sentence
  // "cerita kita yang berubah" (worst overlap 20 px at the left end in the recap still);
  // after the shift the sentence clears the edge by 13 px at the tightest point, card 6 bottom
  // 12.73 (board edge 13.00), card 5 top 10.17 (Polaroid 5 bottom 9.92). A single-card shift
  // of 0.36 was rejected: card 6 alone would sit 0.09 from the board edge, card 5 alone 0.07
  // from Polaroid 5. See BUILD_NOTE.md "FIX ROUND 6" for the measured geometry.
  // Tilts in radians: pol2 +2 deg, pol3 -2 deg, pol4 +3 deg, pol5 -2 deg; cards tilt the other way.
  const at = {
    pol: [[-1.4, -8.6], [-1.4, -4.3], [-1.4, 0], [-1.4, 4.3], [-1.4, 8.6]],
    polRot: [-0.02, 0.035, -0.035, 0.052, -0.035],
    card: [[-1.4, -6.05], [-1.4, -1.75], [-1.4, 2.55], [-1.4, 6.85], [-1.4, 10.97], [-1.4, 11.93]],
    cardRot: [0.02, -0.03, 0.03, -0.04, 0.02, -0.05],
    clip: [4.3, -9.8],
    pencil: [4.5, 2.5],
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
    // Static hold at the proven recap framing (main story.js, verified in qa/cam_verify.py at 41.7:
    // the item span z -10.03..12.73 fits the safe band z -9.53..13.01 at d = 36, target z = 3.18,
    // visible width 12.8 covers the item column x -3.5..1.92). Two identical keys: the mono
    // interpolation holds flat, so the camera does not move; the style glide drift (0.01, period 8)
    // adds only a slow float, keeping the hold alive like every other hold in the main video.
    // No motion blur in this composition (index.html): every frame is sharp.
    const S = [
      [0.0, -1.4, 0.1, 3.18, 36, 62, 0], [2.2, -1.4, 0.1, 3.18, 36, 62, 0],
    ];
    const keys = S.map(([t, x, y, z, d, el, az]) => [t, shot(x, y, z, d, el, az)[0], shot(x, y, z, d, el, az)[1]]);
    const blur = [];
    return { keys, overrides: [], blur };
  }

  window.STORY = { T, G, at, CARDS, PHOTOS, layout, camera, shot };
})();
