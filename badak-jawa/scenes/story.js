/* STORY - "Badak Jawa, Yang Terakhir" (INFOIN AJA Shorts, 61 detik) - EDITORIAL MODERN + ZIGZAG.
 * Narasi FINAL wowo revisi 2 (naskah_revisi2_60s.md, disetujui 2026-12-04 20:42) + VO terukur
 * Whisper (vo_measure.json, 17 kalimat): 61,0 detik, 1830 frame. DIKUNCI: STORYBOARD.md.
 * Gaya: Rinjani v2 (editorial modern + zigzag, kit TechOver collage). Board LEBIH PANJANG
 * (BD 30, bukan 26) karena 3 kartu payoff ditumpuk di bawah kartu 5.
 * 8 beats visual: B1 0.0-8.9 / B2 8.9-14.0 / B3 14.0-20.5 / B4 20.5-29.0 / B5 29.0-38.0 /
 * B6 38.0-42.5 / B7 42.5-49.5 / B8 49.5-61.0.
 * 5 photo prints (satu per beat 1-5); beat 6-8 tidak ada foto baru (kartu 6-8 ditumpuk
 * di bawah kartu 5, payoff + rekap + loop). Satu bidikan panjang menyusuri satu papan
 * arsip, tanpa hard cut; kamera bergerak diagonal antar beat (x selang-seling -2,3 / +2,3),
 * tiap beat geraknya berbeda.
 *
 * ALL on-screen text lives in the two tables below (CARDS + PHOTOS) and nowhere else: the babak
 * files never hardcode words, so re-timing after the VO is measured is a one-spot edit. Cards use ONLY wowo's words, no fact cards, no numbers beyond the ones in his narration
 * ("26 ekor", "2019-2023" ARE in his narration, so they are his words).
 * Underline times (T.ul) are MEASURED Whisper word timings (whisper_vo.json), NOT
 * segment-end approximations: "satu tempat" ends 2.26, "Asia Tenggara" 11.46,
 * "Ujung Kulon" 18.70, "kebun binatang" 26.06, "selamanya" 37.88, "pemburu" 41.48,
 * "26 ekor" 46.38, "baru lahir" 54.66. Rounded to 0.1 s in the table below.
 * T.slide are the photo slide-in windows (0.6 s each, starting just after each beat start).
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
    recap: 58.0, chip: 60.2, end: 61.0, DUR: 61,
  };
  const G = { Y: 0.06, BW: 11, BD: 30 };
  // ZIGZAG layout (STORYBOARD.md): pairs alternate left (x -2.3) / right (x +2.3) down the
  // board; each card sits 2.37 below its photo (toward the camera). Cards 6-8 have no photo:
  // they are STACKED below card 5 on the LEFT (z 12.18 / 13.14 / 14.10, offset 0.96 apart,
  // same stacking as Rinjani v2 card 6), lifts 0.08 / 0.14 / 0.20 so the pile reads.
  // FIX ROUND 1 (2026-12-04, stills batch 1: card 6 covered card 5 keyword "selamanya"):
  // stack shifted +0.25 from 11.93 / 12.89 / 13.85 so card 6 top edge (z 11.38) clears
  // card 5 underline (z 11.22) with 0.16 margin. Card 8 bottom 14.90 (board edge 15.00,
  // margin 0.10). Photo 1 top: -8.6 - 1.0 = -9.6. Recap span z -9.6..14.90 (24.50),
  // midpoint 2.65 (recap camera target stays 4.4, verified by cam_verify.py run 2).
  // Rotations in radians: photos tilt -2 deg left / +2 deg right, cards tilt the other way.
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
    // Distances, checked against E.fitDist (portrait 1080x1920: fitDist(w) = w * 3.239).
    // Same distance ladder as Rinjani v2 (the card is still 4.2 wide, so the binding
    // constraint is unchanged):
    // - close-up d = 14.5: photo + card both fit the safe width with margin.
    // - punch-in d = 14.0 (all beats): photo fills ~64% of the frame width.
    // - mid-pan d = 15.5, drift keys d = 17.0 (x +-0.5 inward: QA projection must prove the
    //   active card stays inside the frame on every drift key; if it does not fit, raise d,
    //   never shift x). Wide start d = 17 (empty board at t = 0).
    // - beats 7-8 pull back to d 16.0-17.5 with the target shifted down (z 10.2 / 10.5) so
    //   the stacked cards 6-8 (z 12.18-14.10) stay in frame; QA projection must prove it.
    // - recap d = 39, target z = 4.4: the item span z -9.6..14.90 (24.50 units). The frame's
    //   z-coverage is asymmetric (camera looks down at 62 deg: the top ray reaches far -z, the
    //   bottom ray lands close +z), so the target sits ~1.9 below the span midpoint 2.53 to
    //   centre the board (same correction as Rinjani v2: 1.57 + 1.9 = 3.47, here 2.53 + 1.9 =
    //   4.43, rounded to 4.4 in the storyboard table). Visible width ~13.9 covers the zigzag
    //   column (x -4.4..4.4) with margin.
    // - final d = 19.5 on photo 1, same target as t = 0 (loop point): photo + card + chip all in
    //   frame (Rinjani v2: d = 19 put the chip text at the safe limit; 19.5 gives ~11 px safe margin).
    // Pair centres (photo + its card) sit 0.95 below each photo z: -7.65 / -3.35 / 0.95 / 5.25 / 9.55.
    // Recap starts at 58.0: 1.2 s zoom-out, 0.4 s hold, 1.0 s final push-in. DUR stays 61.0.
    // Motion blur: 3 samples ONLY (gunungapi lesson: 16 samples stalled the runner twice).
    // No blur window in the closing: the recap + final push-in (58.0-61.0) render sharp (Rinjani
    // v1 batch-1: 3-sample blur triple-ghosted the chip on the 0.8 s push-in). The global blur in
    // index.html ends at 58.0.
    // Camera table is the STORYBOARD.md key table verbatim ([t, x, z, d], el 62, az 0, y 0.1).
    // Every inter-beat move changes x by +-4.6 AND z by +4.3 (or pulls back in d), so it is
    // always diagonal; no two consecutive beats share the same move (push-in / lateral drift +
    // pull-back / pull-back / slow push-in / lateral drift / hold + punch / pull-back / hold +
    // punch). The zigzag turn is eased (x speed reaches 0 at each pair, then reverses); there
    // is no jump or kink.
    const S = [
      // Beat 1: wide empty board -> push-in to photo 1, punch-in at the keyword ~2.3
      [0.0, -2.3, 0.1, -7.65, 17, 62, 0], [0.6, -2.3, 0.1, -7.65, 15.5, 62, 0], [2.3, -2.3, 0.1, -7.65, 14.0, 62, 0],
      [5.5, -2.3, 0.1, -7.65, 14.5, 62, 0], [8.0, -2.3, 0.1, -7.65, 14.5, 62, 0],
      // Beat 2: glide diagonal right-down, drift inward + light pull-back, back at the keyword ~11.5
      [9.5, 2.3, 0.1, -3.35, 15.5, 62, 0], [10.9, 1.8, 0.1, -3.35, 17.0, 62, 0],
      [11.5, 2.3, 0.1, -3.35, 15.5, 62, 0], [13.0, 2.3, 0.1, -3.35, 15.5, 62, 0],
      // Beat 3: glide diagonal left-down, arrive close then pull-back (pair + route visible), settle at ~18.7
      [14.6, -2.3, 0.1, 0.95, 14.0, 62, 0], [15.8, -2.3, 0.1, 0.95, 14.5, 62, 0],
      [17.0, -2.3, 0.1, 0.95, 15.5, 62, 0], [18.7, -2.3, 0.1, 0.95, 14.5, 62, 0], [20.0, -2.3, 0.1, 0.95, 14.5, 62, 0],
      // Beat 4: glide diagonal right-down + slow push-in, punch-in at "kebun binatang" ~26.1
      [21.0, 2.3, 0.1, 5.25, 15.5, 62, 0], [23.0, 2.3, 0.1, 5.25, 14.5, 62, 0],
      [26.1, 2.3, 0.1, 5.25, 14.0, 62, 0], [28.0, 2.3, 0.1, 5.25, 14.5, 62, 0],
      // Beat 5: glide diagonal left-down, drift inward + light pull-back, back; punch-in at ~37.9
      [29.6, -2.3, 0.1, 9.55, 15.5, 62, 0], [31.5, -1.8, 0.1, 9.55, 17.0, 62, 0],
      [33.1, -2.3, 0.1, 9.55, 15.5, 62, 0], [37.9, -2.3, 0.1, 9.55, 14.0, 62, 0],
      // Beat 6: hold on pair 5 (card 6 stacked below card 5), punch-in at "pemburu" ~41.5
      [38.6, -2.3, 0.1, 9.55, 15.0, 62, 0], [41.5, -2.3, 0.1, 9.55, 14.0, 62, 0], [42.5, -2.3, 0.1, 9.55, 14.5, 62, 0],
      // Beat 7: pull-back + target shifted down so stacked card 7 stays in frame; underline at ~46.4
      [43.0, -2.3, 0.1, 10.2, 17.0, 62, 0], [46.4, -2.3, 0.1, 10.2, 16.0, 62, 0], [49.0, -2.3, 0.1, 10.2, 16.0, 62, 0],
      // Beat 8: hold wide (stacked cards 6-8 readable), punch-in at "baru lahir" ~54.7, settle
      [50.0, -2.3, 0.1, 10.5, 17.5, 62, 0], [54.7, -2.3, 0.1, 10.5, 16.0, 62, 0],
      [57.0, -2.3, 0.1, 10.5, 16.5, 62, 0], [58.0, -2.3, 0.1, 10.5, 17.0, 62, 0],
      // Recap zoom-out 58.0-59.2, hold 59.2-59.6, final push-in 59.6-60.6 back to photo 1 (d = 19.5, same target as t = 0), hold 60.6-61.0.
      [59.2, 0, 0.1, 4.4, 39, 62, 0], [59.6, 0, 0.1, 4.4, 39, 62, 0], [60.6, -2.3, 0.1, -7.65, 19.5, 62, 0], [61.0, -2.3, 0.1, -7.65, 19.5, 62, 0],
    ];
    const keys = S.map(([t, x, y, z, d, el, az]) => [t, shot(x, y, z, d, el, az)[0], shot(x, y, z, d, el, az)[1]]);
    const blur = [];
    return { keys, overrides: [], blur };
  }

  window.STORY = { T, G, at, CARDS, PHOTOS, layout, camera, shot };
})();
