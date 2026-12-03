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
    { file: 'photo5.jpg', caption: 'Danau · cerita berubah', w: 2.7, h: 1.8 },
  ];
  const T = {
    b1: 0.0, b2: 6.0, b3: 13.5, b4: 20.8, b5: 24.4, b6: 31.7,
    dev: [0.5, 6.6, 14.0, 21.3, 24.4],
    devDur: [2.5, 2.4, 2.5, 2.0, 1.6],
    ul: [3.9, 11.1, 15.5, 22.9, 31.1, 41.0],
    punch6: 36.0,
    recap: 40.0, chip: 42.2, end: 43.0, DUR: 43,
  };
  const G = { Y: 0.06, BW: 11, BD: 26 };
  // Polaroids stack along z, spacing 4.3; each card sits 2.55 below its Polaroid (toward the camera).
  // Card 6 has no Polaroid: it stacks ON TOP of card 5 (offset down the board 0.6, opposite tilt,
  // higher lift, scrapbook layering). Batch-1: card 6 was offset +0.5 in x, which pushed its right
  // edge 147 px off-frame at the 36.0 punch-in; it is now aligned with the column (x = -1.4).
  // FIX ROUND 2 (2026-12-04): card 6 z 11.45 -> 11.75 (offset 0.3 -> 0.6 below card 5). Card height
  // is 1.6, so at 11.45 card 6's top edge sat at z = 10.65, exactly on card 5's label centre, and
  // "TETAP SAMA" was unreadable at 36.0 (batch-2 still 06). At 11.75 the top edge is at 11.0 and
  // card 5's label band (z 10.45..10.85) is fully exposed; card 6 bottom (12.55) stays inside the
  // recap safe band (13.01) and inside the 36.0 punch-in frame (verified in qa/cam_verify.py).
  // FIX ROUND 6 (2026-12-04): card 5 z 11.15 -> 10.97 (up 0.18), card 6 z 11.75 -> 11.93
  // (down 0.18); offset card 5 -> card 6 is now 0.96 (was 0.6). Batch 5 proved card 6's top
  // edge (z ~10.86..11.01 across the sentence) slices card 5's sentence "cerita kita yang
  // berubah" (glyphs z ~10.72..11.07): worst overlap 20 px at the left end in the recap
  // still, 46 px at the 36.0 punch-in (measured with the qa/cam_verify.py projection, matched
  // the batch-5 stills to ~5 px). A single-card shift of the needed 0.36 was rejected with
  // numbers: card 6 alone down 0.36 leaves its bottom edge 0.09 from the board edge (its soft
  // shadow would fall off the board); card 5 alone up 0.36 leaves 0.07 to Polaroid 5's bottom
  // edge (nearly touching). The split keeps both margins >= 0.25: card 6 bottom 12.73 (board
  // edge 13.00), card 5 top 10.17 (Polaroid 5 bottom 9.92); after the shift the sentence clears
  // card 6's edge by 13 px (recap) / 31 px (36.0 punch-in) at the tightest point. Card 5 now
  // sits 2.37 below its Polaroid instead of 2.55; the pink underline travels with its card
  // (child of the card group in props.js / recap.js). See BUILD_NOTE.md "FIX ROUND 6".
  // Tilts in radians: pol2 +2 deg, pol3 -2 deg, pol4 +3 deg, pol5 -2 deg (storyboard); cards tilt the other way.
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
    // Distances, checked against E.fitDist (portrait 1080x1920: fitDist(w) = w * 3.239).
    // BATCH-1 FIX (2026-12-03): the old keys targeted x = 0 while every item sits at x = -1.4,
    // and the old close-up d = 10.2 could not fit the 4.2-wide card (visible width 3.62, safe 3.15).
    // Result: every Polaroid + card was cut at the left edge in stills 01-06. All targets are now
    // x = -1.4 (the item column centre) and all distances are re-derived from fitDist:
    // - close-up d = 14.5: Polaroid (3.14) + card (4.2) both fit the safe width with ~0.3 margin.
    // - punch-in d = 14.0 (all beats): Polaroid fills ~64% of the frame width. The 4.2-wide card is
    //   the binding constraint, not the Polaroid: at d = 13.0 its edge was cut by ~20 px at every
    //   punch-in, and at 13.5 it still sat 1 px from the frame (the card sits 1.6 below the target,
    //   so perspective magnifies it past the frame). At 14.0 every card stays inside the frame with
    //   22+ px margin and its label inside safe. The punch-in is a gentle push (14.5 to 14.0),
    //   which suits the slow narration.
    // - mid-pan d = 15.5, wide start d = 17 (empty board at t = 0).
    // - recap d = 36, target z = 3.18: the item span z -10.03..12.55 (22.6 units, tape to card 6 bottom).
    //   The frame's z-coverage is asymmetric (camera looks down at 62 deg: the top ray reaches far
    //   -z, the bottom ray lands close +z), so the target sits ~2.0 below the span midpoint 1.26 to
    //   centre the board; at d = 36 the safe band covers z -9.53..13.01, so every label and caption
    //   is inside safe and only the tape tip sits in the outer band. Batch-1: d = 33, z = 1.16 cut
    //   card 5 by 90 px and card 6 by 133 px at the bottom of the recap still.
    //   Visible width 12.8 covers the item column (x -3.5..1.92 incl. chip).
    //   FIX ROUND 2 (2026-12-04): d stays 36 (it is the only distance that fits the whole 22.6-unit
    //   span in safe; d = 31 would cut the ends). The recap failure (batch-2 still 07: empty board)
    //   is addressed in cine.js instead: a dedicated recap spotlight 40.0-42.2 over the board centre,
    //   because every working still in both batches had an active spotlight and the only failing still
    //   (41.7) sat in the one spot gap (41.0-42.2). See BUILD_NOTE.md "FIX ROUND 2" for the full
    //   diagnosis (camera proven correct by anchor projection, fog/DOF/grade/spot-light ruled out
    //   numerically, volcano precedent proves d = 31 wide shots render in this kit).
    // - final d = 19.5 on Polaroid 1, same target as t = 0 (loop point): Polaroid + card + chip all in
    //   frame, photo at 45% width vs 52% at t = 0 (same centre, 7% scale step on the loop).
    //   Batch-1 follow-up: d = 19 put the chip's text right at the safe limit (1012 vs 1010); 19.5
    //   gives the chip text ~11 px of safe margin.
    // Pair centres (Polaroid + its card) sit 0.95 below each Polaroid z; the recap target is z = 3.18
    // (item-span midpoint 1.26, shifted +1.9 for the perspective asymmetry, see above).
    // Recap starts at 40.0 (not 41.2): 1.2 s zoom-out, 0.4 s hold, 1.0 s final push-in. DUR stays 43.0.
    // FIX ROUND 2 (2026-12-04): Polaroid 5 develop starts with its drop (24.4, not 24.9) and runs
    // 1.6 s (not 2.4), so the lake photo is fully developed by the 26.0 still (batch-2 still 05 was
    // only 46% developed at 26.0 and read as a generic misty valley).
    // NO motion blur in the closing (40.0-43.0): the global blur in index.html ends at 40.0 and the
    // old [41.2, 43.0, 3] window is removed, because 3-sample blur triple-ghosted the chip on the
    // 0.8 s push-in in still 08. The closing renders as sharp single frames.
    const S = [
      // Beat 1: wide empty board -> push-in to Polaroid 1, punch-in at the keyword ~3.9
      [0.0, -1.4, 0.1, -7.65, 17, 62, 0], [0.6, -1.4, 0.1, -7.65, 15.5, 62, 0], [3.0, -1.4, 0.1, -7.65, 14.5, 62, 0],
      [3.9, -1.4, 0.1, -7.65, 14.0, 62, 0], [5.5, -1.4, 0.1, -7.65, 14.5, 62, 0],
      // Beat 2: pan down to Polaroid 2, punch-in at "bersamamu" ~11.1
      [6.8, -1.4, 0.1, -3.35, 15.5, 62, 0], [9.0, -1.4, 0.1, -3.35, 14.5, 62, 0],
      [11.1, -1.4, 0.1, -3.35, 14.0, 62, 0], [12.5, -1.4, 0.1, -3.35, 14.5, 62, 0],
      // Beat 3: pan down to Polaroid 3; slow drift in toward Barujari 15.5-17.0, ease back by 19.6
      [14.3, -1.4, 0.1, 0.95, 15.5, 62, 0], [15.5, -1.4, 0.1, 0.95, 14.5, 62, 0],
      [17.0, -1.4, 0.1, 0.95, 14.0, 62, 0], [19.6, -1.4, 0.1, 0.95, 14.5, 62, 0],
      // Beat 4: pan down to Polaroid 4 (cool and still), punch-in at "sendiri" ~22.9
      [21.6, -1.4, 0.1, 5.25, 15.5, 62, 0], [22.2, -1.4, 0.1, 5.25, 14.5, 62, 0],
      [22.9, -1.4, 0.1, 5.25, 14.0, 62, 0], [23.8, -1.4, 0.1, 5.25, 14.5, 62, 0],
      // Beat 5: pan down to Polaroid 5; slow drift along the ravine 27.3-31.1 (through the 0.84 s pause)
      [25.2, -1.4, 0.1, 9.55, 15.5, 62, 0], [27.3, -1.4, 0.1, 9.55, 14.5, 62, 0],
      [29.5, -1.4, 0.1, 9.55, 14.0, 62, 0], [31.1, -1.4, 0.1, 9.55, 14.0, 62, 0],
      // Beat 6: hold on Polaroid 5, ease back, punch-in ~36.0 mid-sentence, settle, recap pull from 40.0
      // (36.0 is d = 14.0, not 13.5: at 13.5 the two stacked cards filled the frame edge to edge,
      // card 5's right edge 1 px from the frame; 14.0 keeps both cards inside with margin.)
      [34.0, -1.4, 0.1, 9.55, 15.0, 62, 0], [36.0, -1.4, 0.1, 9.55, 14.0, 62, 0],
      [38.0, -1.4, 0.1, 9.55, 14.0, 62, 0], [40.0, -1.4, 0.1, 9.55, 14.5, 62, 0],
      // Recap zoom-out 40.0-41.2, hold 41.2-41.6, final push-in 41.6-42.6 back to Polaroid 1 (d = 19.5, same target as t = 0), hold 42.6-43.0.
      // FIX ROUND 2 (2026-12-04): the old push-in 42.0-43.0 had NOT arrived at its key by the 42.6 still
      // (batch-2 still 08: mid-scroll, Polaroid 1 only 40% wide, card 1 cut at the bottom edge). The new
      // push-in starts at 41.6 and REACHES the final key by 42.6, then holds sharp to 43.0. The recap
      // still at 41.7 is 0.1 s into the push-in, so it still reads as the full wide board (d ~35.5).
      [41.2, -1.4, 0.1, 3.18, 36, 62, 0], [41.6, -1.4, 0.1, 3.18, 36, 62, 0], [42.6, -1.4, 0.1, -7.65, 19.5, 62, 0], [43.0, -1.4, 0.1, -7.65, 19.5, 62, 0],
    ];
    const keys = S.map(([t, x, y, z, d, el, az]) => [t, shot(x, y, z, d, el, az)[0], shot(x, y, z, d, el, az)[1]]);
    // Motion blur: 3 samples ONLY (gunungapi lesson: 16 samples stalled the runner twice).
    // No blur window in the closing: the recap + final push-in (40.0-43.0) render sharp (batch-1:
    // 3-sample blur triple-ghosted the RINJANI chip on the 0.8 s push-in). The global blur in
    // index.html ends at 40.0.
    const blur = [];
    return { keys, overrides: [], blur };
  }

  window.STORY = { T, G, at, CARDS, PHOTOS, layout, camera, shot };
})();
