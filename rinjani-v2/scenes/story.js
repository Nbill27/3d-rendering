/* STORY - "Rinjani" (TEST ONLY, 43 detik) - EDITORIAL MODERN + ZIGZAG edition (V2).
 * Narasi FINAL wowo (naskah_wowo.txt, 6 kalimat) + VO terukur Whisper (vo_measure.json):
 * 43,0 detik, 1290 frame. DIKUNCI 2026-12-03 22:58: wowo memilih 43 detik penuh, tanpa pangkas.
 * V2 REBUILD diperintahkan wowo 2026-12-04 07:41: layout zigzag + visual editorial modern
 * (kit TechOver collage). Design authority: STORYBOARD_V2.md. V1 stays untouched.
 * 6 beats visual: B1 0.0-6.0 / B2 6.0-13.5 / B3 13.5-20.8 / B4 20.8-24.4 / B5 24.4-31.7 / B6 31.7-43.0.
 * 5 photo prints (satu per beat 1-5); beat 6 tidak ada foto baru (payoff + rekap + loop).
 * Satu bidikan panjang menyusuri satu papan arsip, tanpa hard cut; kamera bergerak diagonal
 * antar beat (x selang-seling -2,3 / +2,3), tiap beat geraknya berbeda.
 *
 * ALL on-screen text lives in the two tables below (CARDS + PHOTOS) and nowhere else: the babak
 * files never hardcode words, so re-timing after the VO is measured is a one-spot edit. Cards use ONLY wowo's words, no fact cards, no numbers.
 * Underline times (T.ul) are approximate keyword times from segment ends (marked ~ in the
 * storyboard), NOT Whisper word timings; they will be re-timed when word timings are measured.
 * T.slide replaces the v1 develop timings (developing-photo reveal is gone in v2; the slide-in
 * windows come from the STORYBOARD_V2.md beat text: 0.3-0.9 / 6.6-7.2 / 14.0-14.6 / 21.3-21.9 /
 * 24.9-25.5, all 0.6 s). Every other T trigger (b1-b6, ul, punch6, recap, chip, end, DUR) is
 * byte-identical to v1.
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
  // verified real photos (SOURCES.md): file / caption (wowo's words) / photo plane size.
  // 3:2 photos -> 2.7 x 1.8; 4:3 photos -> 2.4 x 1.8. photo4 crops its bottom 6% (litter in the grass).
  const PHOTOS = [
    { file: 'photo1.jpg', caption: 'Segara Anak · yang kubayangkan', w: 2.7, h: 1.8 },
    { file: 'photo2.jpg', caption: 'Puncak · bersamamu', w: 2.7, h: 1.8 },
    { file: 'photo3.jpg', caption: 'Barujari · sampai di sini', w: 2.4, h: 1.8 },
    { file: 'photo4.jpg', caption: 'Fajar · sendiri', w: 2.4, h: 1.8, cropBottom: 0.06 },
    { file: 'photo5.jpg', caption: 'Danau · cerita berubah', w: 2.7, h: 1.8 },
  ];
  const T = {
    b1: 0.0, b2: 6.0, b3: 13.5, b4: 20.8, b5: 24.4, b6: 31.7,
    slide: [0.3, 6.6, 14.0, 21.3, 24.9],
    slideDur: 0.6,
    ul: [3.9, 11.1, 15.5, 22.9, 31.1, 41.0],
    punch6: 36.0,
    recap: 40.0, chip: 42.2, end: 43.0, DUR: 43,
  };
  const G = { Y: 0.06, BW: 11, BD: 26 };
  // ZIGZAG layout (STORYBOARD_V2.md): pairs alternate left (x -2.3) / right (x +2.3) down the
  // board; each card sits 2.37 below its photo (toward the camera). Card 6 has no photo: it sits
  // on the opposite side from pair 5, z 11.93 (offset 0.96 from card 5, same as v1 fix 6, so
  // card 6's top edge clears card 5's sentence). QA FIX (cam_verify_v2.py): card 6 on the right
  // was completely off-frame at the beat-6 punch-in (camera stays left on pair 5), so card 6
  // is stacked below card 5 on the LEFT, like v1; both payoff cards are in frame at 36.0.
  // Card 6 bottom 12.73 (board edge 13.00).
  // Photo 1 top: -8.6 - 1.0 = -9.6. Recap span z -9.6..12.73 (22.33), midpoint 1.57.
  // Rotations in radians: photos tilt -2 deg left / +2 deg right, cards tilt the other way.
  // No big stacked tilts like v1: the zigzag itself supplies the movement, not the tilt.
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
    // Distances, checked against E.fitDist (portrait 1080x1920: fitDist(w) = w * 3.239).
    // Same distance ladder as v1 (the card is still 4.2 wide, so the binding constraint is unchanged):
    // - close-up d = 14.5: photo (2.9 with border) + card (4.2) both fit the safe width with margin.
    // - punch-in d = 14.0 (all beats): photo fills ~64% of the frame width.
    // - mid-pan d = 15.5, drift keys d = 16.5 (x +-0.7 with d +1.0: QA projection must prove the
    //   active card stays inside the frame on every drift key; if it does not fit, raise d drift,
    //   never shift x). Wide start d = 17 (empty board at t = 0).
    // - recap d = 36, target z = 3.4: the item span z -9.6..12.73 (22.33 units). The frame's
    //   z-coverage is asymmetric (camera looks down at 62 deg: the top ray reaches far -z, the
    //   bottom ray lands close +z), so the target sits ~1.9 below the span midpoint 1.57 to
    //   centre the board (same correction as v1: 1.26 + 1.9 = 3.18, here 1.57 + 1.9 = 3.47,
    //   rounded to 3.4 in the storyboard table). Visible width 12.8 covers the zigzag column
    //   (x -4.4..4.4) with margin.
    // - final d = 19.5 on photo 1, same target as t = 0 (loop point): photo + card + chip all in
    //   frame (v1: d = 19 put the chip text at the safe limit; 19.5 gives ~11 px safe margin).
    // Pair centres (photo + its card) sit 0.95 below each photo z: -7.65 / -3.35 / 0.95 / 5.25 / 9.55.
    // Recap starts at 40.0: 1.2 s zoom-out, 0.4 s hold, 1.0 s final push-in. DUR stays 43.0.
    // Motion blur: 3 samples ONLY (gunungapi lesson: 16 samples stalled the runner twice).
    // No blur window in the closing: the recap + final push-in (40.0-43.0) render sharp (v1 batch-1:
    // 3-sample blur triple-ghosted the chip on the 0.8 s push-in). The global blur in
    // index.html ends at 40.0.
    // Camera table is the STORYBOARD_V2.md key table verbatim ([t, x, z, d], el 62, az 0, y 0.1).
    // Every inter-beat move changes x by +-4.6 AND z by +4.3, so it is always diagonal; no two
    // consecutive beats share the same move (push-in / lateral drift + pull-back / pull-back /
    // push-in / lateral drift). The zigzag turn is eased (x speed reaches 0 at each pair, then
    // reverses); there is no jump or kink.
    const S = [
      // Beat 1: wide empty board -> push-in to photo 1, punch-in at the keyword ~3.9
      [0.0, -2.3, 0.1, -7.65, 17, 62, 0], [0.6, -2.3, 0.1, -7.65, 15.5, 62, 0], [3.0, -2.3, 0.1, -7.65, 14.5, 62, 0],
      [3.9, -2.3, 0.1, -7.65, 14.0, 62, 0], [5.5, -2.3, 0.1, -7.65, 14.5, 62, 0],
      // Beat 2: glide diagonal right-down, drift right + light pull-back, back at the keyword ~11.1
      [6.8, 2.3, 0.1, -3.35, 15.5, 62, 0], [9.0, 1.8, 0.1, -3.35, 17.0, 62, 0],
      [11.1, 2.3, 0.1, -3.35, 15.5, 62, 0], [12.5, 2.3, 0.1, -3.35, 15.5, 62, 0],
      // Beat 3: glide diagonal left-down, arrive close then pull-back (pair + route visible), settle
      [14.3, -2.3, 0.1, 0.95, 14.0, 62, 0], [15.5, -2.3, 0.1, 0.95, 14.5, 62, 0],
      [17.0, -2.3, 0.1, 0.95, 15.5, 62, 0], [19.6, -2.3, 0.1, 0.95, 14.5, 62, 0],
      // Beat 4: glide diagonal right-down + push-in, punch-in at "sendiri" ~22.9
      [21.6, 2.3, 0.1, 5.25, 15.5, 62, 0], [22.2, 2.3, 0.1, 5.25, 14.5, 62, 0],
      [22.9, 2.3, 0.1, 5.25, 14.0, 62, 0], [23.8, 2.3, 0.1, 5.25, 14.5, 62, 0],
      // Beat 5: glide diagonal left-down, drift left + light pull-back, back; underline at ~31.1
      [25.2, -2.3, 0.1, 9.55, 15.5, 62, 0], [27.3, -1.8, 0.1, 9.55, 17.0, 62, 0],
      [29.5, -2.3, 0.1, 9.55, 15.0, 62, 0], [31.1, -2.3, 0.1, 9.55, 14.5, 62, 0],
      // Beat 6: hold on pair 5, punch-in ~36.0 mid-sentence, settle
      [34.0, -2.3, 0.1, 9.55, 15.0, 62, 0], [36.0, -2.3, 0.1, 9.55, 14.0, 62, 0],
      [38.0, -2.3, 0.1, 9.55, 14.0, 62, 0], [40.0, -2.3, 0.1, 9.55, 14.5, 62, 0],
      // Recap zoom-out 40.0-41.2, hold 41.2-41.6, final push-in 41.6-42.6 back to photo 1 (d = 19.5, same target as t = 0), hold 42.6-43.0.
      [41.2, 0, 0.1, 3.4, 36, 62, 0], [41.6, 0, 0.1, 3.4, 36, 62, 0], [42.6, -2.3, 0.1, -7.65, 19.5, 62, 0], [43.0, -2.3, 0.1, -7.65, 19.5, 62, 0],
    ];
    const keys = S.map(([t, x, y, z, d, el, az]) => [t, shot(x, y, z, d, el, az)[0], shot(x, y, z, d, el, az)[1]]);
    const blur = [];
    return { keys, overrides: [], blur };
  }

  window.STORY = { T, G, at, CARDS, PHOTOS, layout, camera, shot };
})();
