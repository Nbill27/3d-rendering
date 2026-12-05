/* STORY - "Badak Jawa, Yang Terakhir" v2 (INFOIN AJA Shorts, 61 detik) - PETA HIDUP.
 * Rebuild dari v1 yang ditolak wowo (visual kosong). Arah: peta sebaran badak Jawa
 * sebagai panggung (lembar peta besar di atas papan, kamera terbang antara peta dan
 * strip cerita), disiplin Kinetic Collage (min 6 elemen per frame padat), momen
 * Data Hidup (26 titik padam, counter <100). Grammar editing dari
 * REBUILD_EDITING_REFERENCES.md: 17 shot (satu per kalimat), hard cut via override,
 * punch zoom via glide push, SFX 3 keluarga saja.
 * Narasi + VO wowo revisi 2 (17 kalimat, 60.65 s). DIKUNCI: STORYBOARD_V2.md.
 * Gaya: Rinjani v2 (editorial modern, kit TechOver collage). Board BW 11, BD 30.
 * 8 beat VO (urutan VO, bukan urutan kartu v1): B1 0.0-8.62 / B2 9.34-13.42 /
 * B3 14.06-20.32 / B4 21.04-24.48 / B5 25.24-33.14 / B6 33.96-37.88 /
 * B7 38.40-49.14 / B8 49.86-60.28. Rekap 58.0-60.2, chip 60.2-61.0.
 *
 * ALL on-screen text lives in the tables below (CARDS + PHOTOS + MAP/PINS) and
 * nowhere else: the babak files never hardcode words. Cards use ONLY wowo's words.
 * C4 main disusun dari frasa verbatim wowo ("tidak ada satu pun" + "di kebun
 * binatang") supaya keyword "kebun binatang" ada di dalam kalimat kartu dan
 * underline bisa digambar (editorialCard hanya menggarisbawahi keyword yang ada
 * di kalimat).
 * Underline times (T.ul) are MEASURED Whisper word timings (whisper_vo.json):
 * "satu tempat" ends 2.26 (C1 underline pre-drawn at entrance, kata sudah terucap),
 * "Asia Tenggara" 11.46, "Ujung Kulon" 18.70, "kebun binatang" 26.06,
 * "selamanya" 37.88, "pemburu" 41.48, "26 ekor" 46.38, "baru lahir" 54.08-54.66
 * (C8 underline digambar AWAL 54.1-54.6 supaya selesai sebelum whip 54.66).
 * T.pin: pin pop times (India 12.12, Vietnam 12.96, Ujung 17.92, kata "India"
 * 12.12-12.54, "Vietnam" 22.08-22.52). T.stamp: "2010" 23.78, "1907" 32.12.
 */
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
    { file: 'photo1.jpg', caption: 'London 1874', w: 6.5, h: 4.25 },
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
    recap: 58.0, chip: 60.2, end: 61.0, DUR: 61,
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
    pol: [[-1.2, 1.3], [2.7, 7.83], [-2.7, 6.6], [-2.7, 11.0], [-2.7, 12.6]],
    polRot: [-0.02, 0.035, -0.035, -0.035, -0.035],
    card: [[-1.2, 4.8], [0, -2.2], [-2.7, 9.0], [2.2, 11.2], [-2.6, -4.9], [-2.7, 13.4], [2.7, 11.5], [1.1, 12.9]],
    cardRot: [0.035, -0.035, 0.035, -0.035, 0.035, -0.035, 0.035, -0.035],
    cardW: [4.2, 4.2, 4.2, 4.2, 3.0, 4.2, 4.2, 3.0],
    map: [MAP.cx, MAP.cz],
    big0: [-1.6, 13.5], record: [-2.7, 11.5], dots: [2.7, 13.0], bar: [2.7, 14.3],
    barLabel: [2.7, 13.75], counter: [2.2, 11.2], stamp: [1.5, -10.1], chip: [1.7, 4.7],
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
    // 50 keys [t, x, z, d] (el 62, az 0, y 0.1), STORYBOARD_V2.md verbatim.
    // Moves never repeat twice in a row: Ken Burns push (S01) / pull-back (S02) /
    // lateral drift (S03) / map fly-out (S04) / map fly-in (S05a) / match-cut (S05b) /
    // twist cut (S06) / wide tableau + push-in (S07) / pan+push to record (S08) /
    // fly-back (S09) / glide to forest (S10) / glide to dots (S11) / shift to bar (S12) /
    // fly-back to map (S13) / glide to sunset (S14) / whip to horn (S15) /
    // cut to counter (S16) / recap zoom-out + final snap push-in (S17).
    // Hard cuts are overrides (see below): a pre-cut hold key at tCut-0.01, the
    // post-cut key at tCut, and an override window [tCut, tCut+0.08] holding the
    // post-cut framing (1 blended frame + 3-sample blur reads as a hard cut).
    // Punches are the glide push option (index.html passes C.push); the 54.66 punch
    // is dropped (the whip carries that moment) and 32.12 is a push, not a key dip.
    // Distances (fitDist: visible width = d / 3.239): d 11.7 = P1 crop ~62% (horn);
    // d 14.5 = photo + card; d 22 = map (7.2 wide, slight bleed, content fits);
    // d 26 = beat-5 station; d 46 = recap (whole board); d 22 = final close
    // (P1 bleeds left, C1 + chip fully in, loop closes on rhino + card + chip).
    // FIX ROUND 1: S01 target z 1.3 -> 0.3 so the map's bottom edge fills the top of the
    // frame and the photo bleeds off the bottom (true full-bleed hook, no empty board above
    // the rhino); S07 target (0, 10.0) -> (0.5, 11.5) so P2 clears the right safe band and
    // the wide tableau centres on the beat-5 items (P2/C4/BIG 0/record); S08/S10 target
    // (-2.7, 9.6/11.2) -> (-2.7, 11.5) (record/P4 slot); S16 target (0, 8.4) -> (2.7, 11.2)
    // (counter shares C4's slot).
    // FIX ROUND 1b (cam_verify_v2.py run 2): P4 z 11.5 -> 11.0 and C6 z 12.9 -> 13.4
    // (C6 covered P4's caption strip: P4 caption bottom 12.875 vs C6 top 12.1; now
    // caption bottom 12.53 vs C6 top 12.6, gap 0.07). BIG0 x -2.7 -> -1.6 and C4 x
    // 2.7 -> 2.2 (the beat-5 tableau was 8.8 wide, wider than the d 26 frame's 8.03;
    // now 7.9 wide and the S07 distance is 28.0). Counter follows C4 to x 2.2.
    // S05b pan end x -2.2 -> -2.4 (at 19.5 the pan pushed C3's left edge off-frame).
    // S07 d 26.0 -> 28.0 (tableau fits the safe band at the wide hold). S10 target
    // z 11.5 -> 12.0 (follows P4/C6). S16 target x 2.7 -> 2.2 (follows counter).
    // Recap keys [59.2, 59.6, 60.2] at d 46 are waypoints for the interpolation to
    // the final close; the splice uses the separate recap composition 58.0-60.2.
    // Motion blur: none in C.blur (the global blur 0-58.0 in index.html covers the
    // whips; no blur 58.0-61.0 so the closing renders sharp).
    // FIX ROUND 3 (2026-12-05, stills batch 1 QA): S01 target x -1.2 -> -2.2 (t 0) and
    // -1.9 -> -2.6 (t 5.0) so the rhino horn (world -3.9, 0.5, measured from photo1.jpg)
    // is in frame; S05b d 15.5 -> 16.5 so caption "London 1874" + C3 both fit at 19.5;
    // S09: d 17.0 -> 19.0 and target x -1.3 -> -0.9, PLUS tagVietnam 1.9 -> 1.5 (see
    // FIX ROUND 3b below); S11/S12 d 15.5 -> 14.0 (tighter dots framing), EXCEPT the
    // last S12 key 49.14 which pulls back to d 15.5 (gentle pull-back during the bar
    // hold) so the S12->S13 fly-back starts from the run-4 geometry: d 14.0 at 49.14
    // triggered a camera patah at 49.3 (cam_verify FAIL); the pull-back makes cam_verify
    // PASS. S16 target x 2.2 -> 1.9 so C8 clears the left edge at 57.6 (d stays 15.0;
    // if it breaks the counter framing, accept C8 as an edge fragment, Rinjani v2 precedent).
    // FIX ROUND 3b (2026-12-05): the first S09 fix (d 17.0 -> 17.5) did NOT clear the
    // VIETNAM tag: pixel check of the fixed render at 37.5 showed the tag still cut at
    // the right edge ("VIETNAM" with the M clipped), and cam_verify (after tag-vietnam
    // was added to the 37.5 check) confirmed tag-vietnam OUT x[913,1147]. Geometry: the
    // tag at world (1.9,-9.2) sits ~13.8 deg off-axis vs ~12 deg half-hfov, so widening d
    // alone barely moves it. Final fix, verified by cam_verify PASS: camera d 19.0 +
    // target x -0.9 (tag x[774,991] IN safe=YES, C5 text-inset x[90,460] safe=YES, map
    // coverage 0.53) AND the tag itself moved left (tagVietnam 1.9 -> 1.5 in story.js
    // main + recap; props.js vietnam tagLocal [0.67,0.46] -> [0.27,0.46]; cam_verify
    // TAGS vietnam updated to match). The tag stays clear of the pin (gap 0.12 in z)
    // and stays IN safe=YES at 13.0 and in the recap.
    // FIX ROUND 4 (2026-12-05, stills batch 2 residuals; wowo: "rapikan semua"):
    // (1) big word "SATU TEMPAT" y 1050 -> 1180 in babak-1.js (the horn at px 198,
    // py 1079 was under the "S"); (2) caption P1 shortened to "London 1874" (the
    // species is C1's label; the full "Badak Jawa · London 1874" is 6.4 units in a
    // ~4.6-unit S05b frame and NO camera combo fits it, proven by a 48-combo probe
    // search) AND S05b d 16.5 -> 19.5 / 14.5 -> 17.5 (the d 16.5 fix-3 fix was never
    // in effect at the 19.5 still time; at 18.9 the caption is even further out);
    // (3) C8 x 0 -> 1.2 (the S16 x 1.9 -> 1.7 proposal was proven insufficient: the
    // card8 text was still ~1.09 units out at 1.7; moving the card itself clears it,
    // counter stays IN, S16 untouched); (4) stamp [2.45,-9.8] -> [1.5,-10.1] (the
    // right border was 53 px past the frame at 37.5; a camera move is blocked by C5,
    // and the stamp now clears the VIETNAM tag by 0.3 in z); (5) S17 d 22 -> 28,
    // target x 0 -> -0.8 (the C3/cap1/cap3 left texts need a 7.9-unit span, wider than
    // the 6.8-unit d-22 frame; d 28 centres the span with safe margins); (6) S11
    // target z 12.0 -> 10.7 AND P2 z 8.83 -> 7.83 (the beat-7 stack is 5.7 units in a
    // 10-unit frame: d cannot go below 14 or the 4.2-wide C7 card is cut, and the
    // dots panel cannot move down, the bar label is 0.025 below it; shifting the
    // target down + P2 up spreads the stack to top 15% / bottom 18% empty) AND the
    // dots panel widened 3.0 -> 3.6 in props.js (dot spacing 0.21 -> 0.25, radius
    // 0.085 -> 0.10) AND C7 card height 1.6 -> 1.1 (its 1-line text left 57% white
    // space below it); (bonus) FIG.1 annotation x -2.6 -> -1.0 and compass x 4.7 ->
    // 3.2 in props.js + recap.js (both were cut at 13.3; the anno's "UJUNG KULON"
    // tail is now whole at 24.0 too). cam_verify gained the missing checks that let
    // these defects pass batch 2 (cap1-text at 19.5/60.6, stamp at 37.5, card8 at
    // 57.6, cap3/card3 at 60.6, pol2 at 44.5/57.6).
    const S = [
      [0.0, -2.2, 0.3, 13.0], [5.0, -2.6, 0.0, 11.7], [5.72, -1.2, 2.0, 14.5],
      [7.0, -0.9, 2.0, 14.8], [8.62, -1.2, 2.0, 14.5], [8.85, -1.2, 2.0, 14.5],
      [9.34, 0, -8.0, 22.0], [11.0, 0, -8.0, 22.0], [11.46, 0, -7.0, 23.0],
      [13.42, 0, -7.0, 23.0], [14.06, 0, -7.0, 23.0], [17.92, 0.09, -3.63, 13.0],
      [18.69, 0.09, -3.63, 13.0], [18.70, -2.7, 6.6, 19.5], [20.32, -2.4, 6.2, 17.5],
      [21.03, -2.4, 6.2, 14.5], [21.04, 1.23, -8.74, 14.0], [24.48, 1.23, -8.74, 14.0],
      [25.23, 1.23, -8.74, 14.0], [25.24, 0.5, 11.5, 28.0], [27.0, 0.5, 11.5, 28.0],
      [29.02, 0.5, 11.5, 16.0], [29.32, 0.5, 11.5, 16.0], [31.0, -2.7, 11.5, 13.5],
      [33.14, -2.7, 11.5, 13.5], [33.70, -2.7, 11.5, 13.5], [33.96, -0.9, -4.2, 19.0],
      [37.88, -0.9, -4.2, 19.0], [38.40, -2.7, 12.0, 14.5], [41.48, -2.7, 12.0, 14.5],
      [42.0, -2.7, 12.0, 14.5], [42.46, 2.7, 10.7, 14.0], [45.46, 2.7, 10.7, 14.0],
      [46.88, 2.7, 10.7, 14.0], [47.26, 2.7, 13.0, 14.0], [49.14, 2.7, 13.0, 15.5],
      [49.86, 0.09, -3.63, 13.0], [51.22, 0.09, -3.63, 13.0], [51.70, -0.9, 12.7, 21.0],
      [54.40, -0.9, 12.7, 21.0], [54.66, -2.0, 0.8, 11.7], [56.09, -2.0, 0.8, 11.7],
      [56.10, 1.9, 11.2, 15.0], [57.22, 1.9, 11.2, 15.0], [58.02, 1.9, 11.2, 15.0],
      [59.2, 0, 2.5, 46.0], [59.6, 0, 2.5, 46.0], [60.2, 0, 2.5, 46.0],
      [60.6, -0.8, 2.5, 28.0], [61.0, -0.8, 2.5, 28.0],
    ];
    const keys = S.map(([t, x, z, d]) => [t, shot(x, 0.1, z, d, 62, 0)[0], shot(x, 0.1, z, d, 62, 0)[1]]);
    // hard-cut overrides: [t0, t1, fn(t) -> [pos, target]] (constant post-cut framing).
    const ov = (x, z, d) => (t) => shot(x, 0.1, z, d, 62, 0);
    const overrides = [
      [18.70, 18.78, ov(-2.7, 6.6, 19.5)],
      [21.04, 21.12, ov(1.23, -8.74, 14.0)],
      [25.24, 25.32, ov(0.5, 11.5, 28.0)],
      [56.10, 56.18, ov(1.9, 11.2, 15.0)],
    ];
    // punch-ins on emphasis words: [t, amount, dur, hold, release]. 37.88 and 46.38
    // (payoff + number) punch 12%, the rest 10%. No punch at 54.66 (the whip carries it).
    const push = [
      [2.26, 0.10, 0.15, 0.05, 0.15], [11.46, 0.10, 0.15, 0.05, 0.15],
      [18.70, 0.10, 0.15, 0.05, 0.15], [26.06, 0.10, 0.15, 0.05, 0.15],
      [32.12, 0.10, 0.15, 0.05, 0.15], [37.88, 0.12, 0.15, 0.05, 0.15],
      [41.48, 0.10, 0.15, 0.05, 0.15], [46.38, 0.12, 0.15, 0.05, 0.15],
    ];
    const blur = [];
    return { keys, overrides, blur, push };
  }

  window.STORY = { T, G, at, CARDS, PHOTOS, MAP, PINS, HOPE, layout, camera, shot };
})();
