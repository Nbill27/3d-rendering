/* STORY - "Rinjani" (TEST ONLY, 43 detik) - SCRAPBOOK edition, REVISI 2.
 * Narasi FINAL wowo (naskah_wowo.txt, 6 kalimat) + VO terukur Whisper (vo_measure.json):
 * 43,0 detik, 1290 frame. DIKUNCI 2026-12-03 22:58: wowo memilih 43 detik penuh, tanpa pangkas.
 * 6 beats visual: B1 0.0-6.0 / B2 6.0-13.5 / B3 13.5-20.8 / B4 20.8-24.4 / B5 24.4-31.7 / B6 31.7-43.0.
 * 5 Polaroids (satu per beat 1-5); beat 6 tidak ada Polaroid baru (payoff + rekap + loop).
 * Satu bidikan panjang menyusuri satu papan kayu gelap, tanpa hard cut.
 *
 * ALL on-screen text lives in the two tables below (CARDS + PHOTOS) and nowhere else: the babak
 * files never hardcode words, so re-timing after the VO is measured is a one-spot edit. Cards use ONLY wowo's words, no fact cards, no numbers.
 * Underline times (T.ul) are approximate keyword times from segment ends (marked ~ in the
 * storyboard), NOT Whisper word timings; they will be re-timed when word timings are measured.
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
  // verified real photos (SOURCES.md): file / Polaroid caption (wowo's words) / photo plane size.
  // 3:2 photos -> 2.7 x 1.8; 4:3 photos -> 2.4 x 1.8. photo4 crops its bottom 6% (litter in the grass).
  const PHOTOS = [
    { file: 'photo1.jpg', caption: 'Segara Anak · yang kubayangkan', w: 2.7, h: 1.8 },
    { file: 'photo2.jpg', caption: 'Puncak · bersamamu', w: 2.7, h: 1.8 },
    { file: 'photo3.jpg', caption: 'Barujari · sampai di sini', w: 2.4, h: 1.8 },
    { file: 'photo4.jpg', caption: 'Fajar · sendiri', w: 2.4, h: 1.8, cropBottom: 0.06 },
    { file: 'photo5.jpg', caption: 'Aik Kalak · cerita berubah', w: 2.7, h: 1.8 },
  ];
  const T = {
    b1: 0.0, b2: 6.0, b3: 13.5, b4: 20.8, b5: 24.4, b6: 31.7,
    dev: [0.5, 6.6, 14.0, 21.3, 24.9],
    devDur: [2.5, 2.4, 2.5, 2.0, 2.4],
    ul: [3.9, 11.1, 15.5, 22.9, 31.1, 41.0],
    punch6: 36.0,
    recap: 41.2, chip: 42.2, end: 43.0, DUR: 43,
  };
  const G = { Y: 0.06, BW: 11, BD: 26 };
  // Polaroids stack along z, spacing 4.3; each card sits 2.55 below its Polaroid (toward the camera).
  // Card 6 has no Polaroid: it stacks ON TOP of card 5 (slightly offset, higher lift, scrapbook layering).
  // Tilts in radians: pol2 +2 deg, pol3 -2 deg, pol4 +3 deg, pol5 -2 deg (storyboard); cards tilt the other way.
  const at = {
    pol: [[-1.4, -8.6], [-1.4, -4.3], [-1.4, 0], [-1.4, 4.3], [-1.4, 8.6]],
    polRot: [-0.02, 0.035, -0.035, 0.052, -0.035],
    card: [[-1.4, -6.05], [-1.4, -1.75], [-1.4, 2.55], [-1.4, 6.85], [-1.4, 11.15], [-1.1, 11.3]],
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
    // Distances, checked against E.fitDist (portrait 1080x1920: fitDist(w) = w * 3.239):
    // - close-up d = 10.2 = fitDist(3.14): the active Polaroid (3.14 wide incl. border) fills the safe width.
    // - punch-in d = 9.4 (B1/B2/B4) and 9.2 (B6): Polaroid fills the full frame width edge to edge.
    // - mid-pan d = 13.5, wide start d = 17 (empty board at t = 0).
    // - recap d = 33, target z = 0.97: the board span z -9.97..11.95 (21.9 units) needs
    //   2 * 33 * tan(17.5 deg) / sin(62 deg) = 23.6 units of z in frame, so all 5 Polaroids + cards fit
    //   with ~0.8 margin; visible width 11.7 covers the 11-wide board.
    // - final medium d = 12 on Polaroid 1: Polaroid fills ~70% of the frame width, its card + Polaroid 2
    //   peeking below, readable after the fast 41.2-43.0 travel (blur window below smears it).
    // Pair centres (Polaroid + its card) sit 0.95 below each Polaroid z; the recap centre is z = 0.97.
    // Recap is only 1.0 s and the final push-in 0.8 s: if stills show the recap reads rushed, DUR
    // extends to 44.0 as a one-number change (storyboard REVISI 2 note).
    const S = [
      // Beat 1: wide empty board -> push-in to Polaroid 1, punch-in at the keyword ~3.9
      [0.0, 0, 0.1, -7.65, 17, 62, 0], [0.6, 0, 0.1, -7.65, 13.5, 62, 0], [3.0, 0, 0.1, -7.65, 10.2, 62, 0],
      [3.9, 0, 0.1, -7.65, 9.4, 62, 0], [5.5, 0, 0.1, -7.65, 10.2, 62, 0],
      // Beat 2: pan down to Polaroid 2, punch-in at "bersamamu" ~11.1
      [6.8, 0, 0.1, -3.35, 11.5, 62, 0], [9.0, 0, 0.1, -3.35, 10.2, 62, 0],
      [11.1, 0, 0.1, -3.35, 9.4, 62, 0], [12.5, 0, 0.1, -3.35, 10.2, 62, 0],
      // Beat 3: pan down to Polaroid 3; slow drift in toward Barujari 15.5-17.0, ease back by 19.6
      [14.3, 0, 0.1, 0.95, 11.5, 62, 0], [15.5, 0, 0.1, 0.95, 10.2, 62, 0],
      [17.0, 0, 0.1, 0.95, 9.6, 62, 0], [19.6, 0, 0.1, 0.95, 10.2, 62, 0],
      // Beat 4: pan down to Polaroid 4 (cool and still), punch-in at "sendiri" ~22.9
      [21.6, 0, 0.1, 5.25, 11.5, 62, 0], [22.2, 0, 0.1, 5.25, 10.2, 62, 0],
      [22.9, 0, 0.1, 5.25, 9.4, 62, 0], [23.8, 0, 0.1, 5.25, 10.2, 62, 0],
      // Beat 5: pan down to Polaroid 5; slow drift along the ravine 27.3-31.1 (through the 0.84 s pause)
      [25.2, 0, 0.1, 9.55, 11.5, 62, 0], [27.3, 0, 0.1, 9.55, 10.2, 62, 0],
      [29.5, 0, 0.1, 9.55, 9.8, 62, 0], [31.1, 0, 0.1, 9.55, 9.4, 62, 0],
      // Beat 6: hold on Polaroid 5, ease back, punch-in ~36.0 mid-sentence, settle, recap pull
      [34.0, 0, 0.1, 9.55, 10.2, 62, 0], [36.0, 0, 0.1, 9.55, 9.2, 62, 0],
      [38.0, 0, 0.1, 9.55, 9.8, 62, 0], [41.2, 0, 0.1, 9.55, 12.0, 62, 0],
      // Recap zoom-out 41.2-42.2, then final push-in 42.2-43.0 back to Polaroid 1 (medium shot)
      [42.2, 0, 0.1, 0.97, 33, 62, 0], [43.0, 0, 0.1, -7.65, 12, 62, 0],
    ];
    const keys = S.map(([t, x, y, z, d, el, az]) => [t, shot(x, y, z, d, el, az)[0], shot(x, y, z, d, el, az)[1]]);
    // Motion blur: 3 samples ONLY (gunungapi lesson: 16 samples stalled the runner twice).
    // The 41.2-43.0 window smears the fast recap-to-Polaroid-1 travel.
    const blur = [[41.2, 43.0, 3, 1 / 60]];
    return { keys, overrides: [], blur };
  }

  window.STORY = { T, G, at, CARDS, PHOTOS, layout, camera, shot };
})();
