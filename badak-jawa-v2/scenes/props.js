/* PROPS - Badak Jawa, Yang Terakhir v2 (INFOIN AJA Shorts, 61 detik) - PETA HIDUP.
 * Panggung: lembar peta sebaran badak Jawa (map.png, domain publik) di atas papan
 * arsip, strip cerita di bawahnya (foto + kartu + data). Peta adalah STAGE (selalu
 * terlihat, bukan item reset): kamera yang menggerakkan reveal-nya.
 * Elemen baru vs v1: 3 pin peta (+ 2 tag, pin Vietnam bisa padam), 3 titik hijau
 * harapan, stempel "2010", BIG 0, strip arsip "Adelaide · 1907" + highlighter,
 * panel 26 titik, bar sepertiga, counter "<100", big word (DOM, babak-1),
 * chip di posisi baru. Route spine v1 DIHAPUS (peta menggantikannya).
 * Board sama seperti v1 (BW 11, BD 30, grid + kontur). Tanpa "NOT TO SCALE".
 *
 * Interface (what the babak-*.js touch):
 *   P.reset()                       every frame: hides the pieces in RESET (babaks re-show them; seek-safe)
 *   P.item.pol1..5 {g, show(uIn, uOut, t)}  photo prints (P4 transient, the rest persistent; uOut 0 = never exits)
 *   P.item.card1..8 {g, show(uIn, uOut, t)} editorial cards (C1-C3 persistent, C4-C8 transient)
 *   P.underline[i] {set(u)}         red pencil underline under beat i's keyword (drawn at T.ul[i])
 *   P.map {g}                       the map sheet (stage, always visible)
 *   P.pins.india/vietnam/ujung {g, show(u, t, t0)}  map pins (scale pop)
 *   P.pins.vietnam.drain(u)         Vietnam pin drains red -> grey, tag shrinks (21.04-22.52)
 *   P.hope[i] {g, show(u, t, t0)}   green hope dots (pop + gentle pulse)
 *   P.stamp {g, show(u, t, t0)}     "2010" stamp (scale pop, no exit)
 *   P.big0 {g, show(uIn, uOut, t)}  giant red "0" (pop entrance, fade+lift exit)
 *   P.record {g, show(uIn, uOut, t)}  archive strip "Adelaide · 1907"
 *   P.recordHi {set(u)}             red highlighter wipe over "1907" (32.12-32.62)
 *   P.dots {g, show(uIn, uOut, t), set(i, u)}  26-dot panel (dot i dies by scale)
 *   P.bar {g, show(uIn, uOut, t), drop(u)}     sepertiga bar (segment 1 drops + turns red)
 *   P.counter {g, show(uIn, uOut, t), set(str)}  "<100" counter (widget, DM Serif)
 *   P.chip {g, show(u)}             "BADAK JAWA" end card (60.2-61.0)
 */
window.PROPS = function (E, S, STORY) {
  const { THREE, scene, C, eOut, eIO, lerp, cl } = E, { setOp, fx } = S;
  const { pal, mat, make } = S, { G, at, CARDS, PHOTOS, MAP, PINS, HOPE } = STORY, L = STORY.layout(E);
  const RESET = [], add = (o, parent) => { (parent || scene).add(o); RESET.push(o); return o; };
  const grp = (x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); return g; };
  const Pr = { L }, Y = G.Y, TAU = Math.PI * 2;
  const tex = (w, h, f) => { const t = E.canvasTex(w, h, f); t.anisotropy = 8; return t; };
  // a flat holder: children built facing +Z lie face-up on the board (local +y = far)
  const flat = (x, z, lift = 0.01) => { const g = grp(x, Y + lift, z), f = grp(); f.rotation.x = -Math.PI / 2; g.add(f); return { g, f }; };

  // ================================================================ desk under the board + film grain
  const BGP = [];
  {
    // FIX ROUND 3 (proven root cause, 2026-12-05): the desk is a huge transparent plane
    // (200x110, mat.panel transparent:true, depthWrite:true by default). It writes depth
    // across the whole frame; the thin paper lifts (0.01-0.06 above the board) then fail
    // the depth test against the desk's depth values at far cameras (d >= 22, near 0.1
    // depth quantisation), so ALL paper (map, cards, photos, pins) is discarded and only
    // the opaque board shows (shots 02/05/10 empty; d 11.7-17 fine; recap d 46 fine).
    // depthWrite:false on the desk fixes it (verified local renders at 13.0 / 26.6 / 60.6:
    // map + cards + photos + pins all back). The desk is background; it must never occlude.
    const desk = new THREE.Mesh(new THREE.PlaneGeometry(200, 110), mat.panel(pal.CANVAS2, { depthWrite: false })); desk.rotation.x = -Math.PI / 2; desk.position.set(0, -0.02, -20); desk.receiveShadow = true; scene.add(desk); BGP.push(desk);
    const grain = document.querySelector('#grain');   // film grain, re-positioned every 10th of a second (stepped like film: every 3rd frame)
    E.on((t) => { if (!grain) return; const f = Math.floor(t * 10); grain.style.backgroundPosition = `${(f * 137) % 540}px ${(f * 263) % 960}px`; });
  }

  // ================================================================ archival board (grid + contour texture, typed annotations, compass)
  {
    const boardTex = tex(1100, 1500, (x) => { const r = E.rng(21); x.fillStyle = pal.CANVAS; x.fillRect(0, 0, 1100, 1500);
      x.strokeStyle = 'rgba(28,26,23,0.07)'; x.lineWidth = 1;
      for (let gx = 0; gx <= 1100; gx += 55) { x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, 1500); x.stroke(); }
      for (let gy = 0; gy <= 1500; gy += 27) { x.beginPath(); x.moveTo(0, gy); x.lineTo(1100, gy); x.stroke(); }
      x.strokeStyle = 'rgba(28,26,23,0.10)';
      for (let i = 0; i < 9; i++) { const cx = 150 + r() * 800, cy = 150 + r() * 1200, rx = 90 + r() * 220, ry = 60 + r() * 160;
        x.lineWidth = 1 + r() * 1.5; x.beginPath();
        for (let a = 0; a <= TAU + 0.01; a += 0.15) { const px = cx + Math.cos(a) * rx * (1 + 0.08 * Math.sin(a * 3 + i)), py = cy + Math.sin(a) * ry * (1 + 0.08 * Math.cos(a * 2 + i)); if (a === 0) x.moveTo(px, py); else x.lineTo(px, py); }
        x.stroke(); }
      for (let i = 0; i < 6000; i++) { x.fillStyle = r() < 0.5 ? `rgba(255,255,255,${0.05 * r()})` : `rgba(0,0,0,${0.05 * r()})`; x.fillRect(r() * 1100, r() * 1500, 2, 2); }
      x.strokeStyle = 'rgba(28,26,23,0.35)'; x.lineWidth = 4; x.strokeRect(2, 2, 1096, 1496); });
    const side = mat.panel(pal.CANVAS2);
    const b = new THREE.Mesh(new THREE.BoxGeometry(G.BW, 0.06, G.BD), [side, side, new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.9 }), side, side, side]);
    b.position.y = 0.03; b.receiveShadow = true; scene.add(b);
  }

  // Typed annotation + compass, drawn as flat planes so the text reads upright from the camera.
  // (v2: NO "NOT TO SCALE" - there is no safe margin for it; the map has its own legend.)
  const anno = (text, w, h, x, z, px) => {
    const W = Math.ceil(w * 240), H = Math.ceil(h * 240);
    const draw = (xx) => { xx.clearRect(0, 0, W, H); xx.font = `700 ${px}px "Courier Prime", monospace`;
      xx.textAlign = 'center'; xx.textBaseline = 'middle'; xx.fillStyle = pal.INK;
      xx.fillText(text, W / 2, H / 2 + px * 0.04); };
    const t = E.canvasTex(W, H, (xx) => draw(xx));
    S.onFonts(() => { draw(t.userData.x); t.needsUpdate = true; });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
    const hh = flat(x, z, 0.02); m.position.z = 0.01; hh.f.add(m); scene.add(hh.g);
  };
  anno('FIG. 1 · BADAK JAWA · UJUNG KULON', 5.4, 0.42, -1.0, -13.5, 64);  // FIX ROUND 4: was -2.6 (cut at the left edge at 13.3; the 'UJUNG KULON' tail was cut at 24.0 too)
  {
    const t = E.canvasTex(216, 216, (x) => { x.clearRect(0, 0, 216, 216); x.strokeStyle = pal.INK; x.fillStyle = pal.INK;
      x.lineWidth = 5; x.beginPath(); x.arc(108, 108, 92, 0, TAU); x.stroke();
      x.lineWidth = 3; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; x.beginPath(); x.moveTo(108 + Math.cos(a) * 78, 108 + Math.sin(a) * 78); x.lineTo(108 + Math.cos(a) * 92, 108 + Math.sin(a) * 92); x.stroke(); }
      x.beginPath(); x.moveTo(108, 34); x.lineTo(126, 118); x.lineTo(108, 104); x.lineTo(90, 118); x.closePath(); x.fill();
      x.font = '700 44px "Courier Prime", monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('N', 108, 168); });
    S.onFonts(() => { t.needsUpdate = true; });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
    const hh = flat(3.2, -13.5, 0.02); m.position.z = 0.01; hh.f.add(m); scene.add(hh.g);  // FIX ROUND 4: was 4.7 (cut at the right edge at 13.3)
  }

  // ================================================================ real photos + map: loaded eagerly, HyperFrames waits on them
  const loader = new THREE.TextureLoader();
  const photoPromises = [];
  const loadTex = (file) => {
    let res; photoPromises.push(new Promise((r) => { res = r; }));
    const texP = loader.load('assets/photos/' + file, () => res(), undefined, () => res());
    texP.encoding = THREE.sRGBEncoding; texP.anisotropy = 8;
    return texP;
  };
  const photoTex = PHOTOS.map((ph) => loadTex(ph.file));
  const mapTex = loadTex(MAP.file);
  window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
  window.__hf.buildReady.photos = Promise.all(photoPromises);

  // ================================================================ THE MAP (stage, always visible)
  // A paper sheet on the board: white backing (7.4 x 10.15) + the range map (7.2 x 9.95).
  // The map is the stage, not a reset item: the camera reveals it (fly-out), it never
  // slides in or out. Pins/tags/stamp/hope dots are separate reset items on top of it.
  {
    const h = flat(MAP.cx, MAP.cz, 0.02);
    const back = make.card(7.4, 10.15, pal.CARD, { depth: 0.02, mat: mat.panel(pal.CARD) }); h.f.add(back);
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(MAP.w, MAP.h), new THREE.MeshStandardMaterial({ map: mapTex, roughness: 0.85, transparent: true, depthWrite: false }));
    sheet.position.set(0, 0, 0.03); sheet.renderOrder = 1; h.f.add(sheet);
    scene.add(h.g);
    Pr.map = { g: h.g };
  }

  // ================================================================ paper items: slide in from the outer edge (0.6 s, eOut + opacity)
  // dir follows the item's side (left items slide from the left, right items from the right).
  // Cards settle with a small tilt and carry a tiny 8 fps stop-motion jitter (paper only);
  // photos settle with a small rotation and never jitter.
  // show(uIn, uOut, t): uIn = entrance progress (0..1), uOut = exit progress (0..1).
  // The exit is fade + lift (rises 0.3 as it fades), NEVER a slide-back: the slide offset
  // depends only on uIn. Persistent items are called with uOut = 0.
  const item = (name, obj, x, z, rot = 0, o = {}) => {
    const h = flat(x, z, o.lift || 0.014); h.f.add(obj); h.f.rotation.z = rot; add(h.g);
    const sh = make.softShadow((o.w || 1) * 1.15, (o.h || 1) * 1.15, 0.32); sh.position.set(0.06, -0.08, -0.008); h.f.add(sh);
    const slide = o.slide == null ? 2.0 : o.slide, dir = x < 0 ? -1 : 1;
    return { g: h.g, inner: h.f, obj, x, z, rot,
      show(uIn, uOut, t) { const kIn = eOut(cl(uIn), 2), kOut = cl(uOut || 0);
        h.g.visible = kIn > 0 && kOut < 1; if (!h.g.visible) return;
        const jk = o.jit ? fx.jit(t, o.jit) * 0.012 * kIn : 0;
        h.g.position.set(x + dir * slide * (1 - kIn) + jk, Y + (o.lift || 0.014) + kOut * 0.3, z);
        h.f.rotation.z = rot - 0.10 * dir * (1 - kIn) + (o.jit ? fx.jit(t, o.jit + 50) * 0.002 * kIn : 0);
        h.f.scale.setScalar(1);
        sh.scale.setScalar(lerp(1.5, 1, kIn));
        setOp(h.f, cl(kIn) * (1 - kOut)); } };
  };
  // pop item: scale pop (fx.popIn) + fade, no slide. show(u, t, t0) where u = P(t, t0, d).
  // Used by pins, stamp, hope dots (entrance only; exits, if any, are handled by the babak
  // via a separate fade - the Vietnam drain uses colour, not opacity, so no conflict).
  const popItem = (obj, x, z, lift = 0.04) => {
    const h = flat(x, z, lift); h.f.add(obj); add(h.g);
    return { g: h.g, inner: h.f,
      show(u, t, t0, d = 0.3) { h.g.visible = u > 0; if (!h.g.visible) return;
        const k = fx.popIn(t, t0, d); h.f.scale.setScalar(Math.max(1e-3, k)); setOp(h.f, cl(u * 1.5)); } };
  };

  // ================================================================ photo prints (thin white border, caption strip below)
  const photoPrint = (i) => {
    const ph = PHOTOS[i], pw = ph.w, phh = ph.h, b = 0.10;
    const W = pw + 2 * b, H = phh + 2 * b;
    const g = new THREE.Group();
    const back = make.card(W, H, pal.CARD, { depth: 0.02, mat: mat.panel(pal.CARD) }); g.add(back);
    const photo = new THREE.Mesh(new THREE.PlaneGeometry(pw, phh), new THREE.MeshStandardMaterial({ map: photoTex[i], roughness: 0.85, transparent: true, depthWrite: false }));
    photo.position.set(0, 0, 0.03); photo.renderOrder = 1; g.add(photo);
    if (ph.caption) {
      const drawCap = (x, t) => { x.clearRect(0, 0, 1024, 128); let px = 72;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = pal.INK;
        const setF = () => { x.font = `700 ${px}px "Courier Prime", monospace`; }; setF();
        while (px > 36 && x.measureText(ph.caption).width > 980) { px -= 4; setF(); }
        x.fillText(ph.caption, 512, 66); if (t) t.needsUpdate = true; };
      const capTex = E.canvasTex(1024, 128, (x) => drawCap(x, null));
      S.onFonts(() => drawCap(capTex.userData.x, capTex));
      const cap = new THREE.Mesh(new THREE.PlaneGeometry(W, 0.325), new THREE.MeshBasicMaterial({ map: capTex, transparent: true, depthWrite: false }));
      cap.position.set(0, -(H / 2 + 0.05 + 0.1625), 0.03); cap.renderOrder = 1; g.add(cap);
    }
    return { g, W, H, photo };
  };
  Pr.item = {};
  PHOTOS.forEach((ph, i) => {
    const pp = photoPrint(i);
    const it = item('pol' + (i + 1), pp.g, at.pol[i][0], at.pol[i][1], at.polRot[i], { w: pp.W, h: pp.H, lift: 0.03, slide: 1.8 });
    it.photo = pp.photo;
    Pr.item['pol' + (i + 1)] = it;
    if (typeof QA !== 'undefined') QA.track3d(pp.photo, { id: 'photo-' + (i + 1), important: () => it.g.visible });
  });

  // ================================================================ editorial cards (editorialCard) + red underlines
  // C1-C3 persistent (lift 0.014); C4-C8 transient (lift 0.06, above the photos, so a
  // transient card never hides under a photo corner). C5 is narrow (w 3.0, on the map).
  Pr.underline = [];
  CARDS.forEach((cd, i) => {
    const w = STORY.at.cardW[i];
    const sc = make.editorialCard(cd.label, cd.main, cd.kw, w, i === 6 ? 1.1 : 1.6);  // FIX ROUND 4: C7 (i 6, 1-line main) was 1.6 with 57% empty white below its text
    // FIX ROUND 3: cards sit ON the map/photos (sheet renderOrder 1); renderOrder 4 on
    // back + face + shadow so no card is ever painted over by the sheet (C5 bug: the map
    // covered "spesies ini hilang selamanya" in still 06). Cards are foreground text.
    sc.g.traverse((n) => { if (n.isMesh) n.renderOrder = 4; });
    const lift = i < 3 ? 0.014 : 0.06;
    const it = item('card' + (i + 1), sc.g, at.card[i][0], at.card[i][1], at.cardRot[i], { w: sc.w, h: sc.h, lift, slide: 2.2, jit: i + 1 });
    const ul = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.07), new THREE.MeshBasicMaterial({ color: C(pal.RED), transparent: true, depthWrite: false }));
    ul.position.set(0, 0, 0.06); ul.renderOrder = 4; ul.visible = false; it.inner.add(ul);
    Pr.underline[i] = { mesh: ul, set(u) { const k = sc.kw; ul.visible = u > 0.001 && !!k; if (!ul.visible) return;
      ul.scale.x = Math.max(1e-3, k.w * u); ul.position.set(k.cx - k.w / 2 + (k.w * u) / 2, k.y, 0.06); ul.material.opacity = cl(u * 2); } };
    Pr.item['card' + (i + 1)] = it;
  });

  // ================================================================ map pins (+ tags) and hope dots
  // A pin is a red disc (r 0.11) + a white ring (r 0.11-0.16) for contrast on the map.
  // The tag is a child of the pin group (local +y = far = -z in world).
  const mkPin = (key, tagText, tagLocal) => {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.11, 0.16, 32), mat.flat(pal.CARD));
    ring.position.z = 0.01; g.add(ring);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.11, 32), mat.flat(pal.RED));
    disc.position.z = 0.02; g.add(disc);
    let tagG = null;
    if (tagText) {
      const tag = make.tag(tagText, { hU: 0.22, dot: null });
      tag.g.position.set(tagLocal[0], tagLocal[1], 0.03); g.add(tag.g); tagG = tag.g;
    }
    // FIX ROUND 3: pins sit ON the map sheet (renderOrder 1); without renderOrder 4 the
    // sheet paints over the disc/ring/tag (the Vietnam disc was invisible in still 04).
    g.traverse((n) => { if (n.isMesh) n.renderOrder = 4; });
    const it = popItem(g, PINS[key][0], PINS[key][1], 0.04);
    it.disc = disc; it.tagG = tagG;
    return it;
  };
  Pr.pins = {
    india: mkPin('india', 'INDIA', [0, 0.41]),
    // FIX ROUND 3b: vietnam tagLocal x 0.67 -> 0.27 (tag absolute 1.9 -> 1.5, story.js
    // PINS.tagVietnam) so the VIETNAM tag clears the right edge at 37.5 (S09); the tag
    // stays clear of the pin (gap 0.12 in z) and stays IN safe=YES at 13.0 + recap.
    vietnam: mkPin('vietnam', 'VIETNAM', [0.27, 0.46]),
    ujung: mkPin('ujung', null, null),
  };
  // Vietnam pin drains (21.04-22.52): red -> grey, tag shrinks (no opacity change,
  // so it never fights the pop-in setOp). The disc material is per-pin (mat.flat
  // returns a new material), so mutating its colour is safe.
  Pr.pins.vietnam.drain = (u) => {
    const k = cl(u), c = new THREE.Color(pal.RED).lerp(new THREE.Color(pal.GREY), k);
    Pr.pins.vietnam.disc.material.color.copy(c);
    if (Pr.pins.vietnam.tagG) Pr.pins.vietnam.tagG.scale.setScalar(1 - 0.3 * k);
  };
  // Green hope dots (3 calves, May 2025): pop + gentle pulse after popping.
  Pr.hope = HOPE.map(([hx, hz]) => {
    const g = new THREE.Group();
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.11, 32), mat.flat(pal.TOP));
    dot.position.z = 0.02; g.add(dot);
    const it = popItem(g, hx, hz, 0.04);
    const baseShow = it.show.bind(it);
    // after the pop (u = 1), a gentle pulse: amplitude ramps in over 0.5 s so there
    // is no scale jump at the pop/pulse handover (pulse = 1 exactly at t0 + 0.3).
    it.show = (u, t, t0, d = 0.3) => { baseShow(u, t, t0, d);
      if (it.g.visible && u >= 1) { const pt = t - t0 - 0.3;
        const pulse = pt > 0 ? 1 + 0.12 * Math.sin(pt * 2 * Math.PI) * Math.min(1, pt / 0.5) : 1;
        it.inner.scale.setScalar(Math.max(1e-3, pulse)); } };
    return it;
  });

  // ================================================================ "2010" stamp (red double border + Courier Prime 700, transparent)
  {
    const W = 408, H = 228;
    const draw = (x) => { x.clearRect(0, 0, W, H); x.strokeStyle = pal.RED; x.fillStyle = pal.RED;
      x.lineWidth = 7; x.strokeRect(8, 8, W - 16, H - 16);
      x.lineWidth = 3; x.strokeRect(20, 20, W - 40, H - 40);
      x.font = '700 92px "Courier Prime", monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('2010', W / 2, H / 2 + 4); };
    const t = E.canvasTex(W, H, (x) => draw(x));
    S.onFonts(() => { draw(t.userData.x); t.needsUpdate = true; });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.95), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
    // FIX ROUND 3: the stamp sits ON the map sheet (renderOrder 1); renderOrder 4 puts it
    // above the sheet (it was invisible in stills 04 and 09).
    m.renderOrder = 4;
    // FIX ROUND 3c: the stamp was BURIED inside the map backing and failed the depth
    // test. Backing: holder y 0.08 + extrude depth 0.02 + bevel 0.008 = top at y 0.108;
    // the stamp holder (lift 0.04) put the mesh at y 0.10, 0.008 BELOW the backing top,
    // so the backing (mat.panel, depthWrite true) occluded it. Proven by probe:
    // lift 0.08 -> stamp renders (0 -> ~9,100 red px at 24.0). Now y 0.14, same as pin tags.
    const it = popItem(m, at.stamp[0], at.stamp[1], 0.08);
    it.inner.rotation.z = -0.14;   // rubber-stamp tilt (-8 deg); the pop scales the holder, not the mesh
    Pr.stamp = it;
  }

  // ================================================================ archive record strip "Adelaide · 1907" + highlighter
  {
    const sc = make.editorialCard('CATATAN ARSIP', 'Adelaide · 1907', '1907', 3.6, 1.1);
    const it = item('record', sc.g, at.record[0], at.record[1], -0.035, { w: sc.w, h: sc.h, lift: 0.06, slide: 2.2, jit: 9 });
    Pr.record = it;
    // red highlighter wash over "1907" (translucent, above the text, wipes left -> right).
    const hi = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.3), new THREE.MeshBasicMaterial({ color: C(pal.RED), transparent: true, opacity: 0.35, depthWrite: false }));
    hi.position.set(0, 0, 0.05); hi.renderOrder = 3; hi.visible = false; it.inner.add(hi);
    Pr.recordHi = { mesh: hi, set(u) { const k = sc.kw; hi.visible = u > 0.001 && !!k; if (!hi.visible) return;
      hi.scale.x = Math.max(1e-3, (k.w + 0.1) * u); hi.position.set(k.cx - (k.w + 0.1) / 2 + ((k.w + 0.1) * u) / 2, k.y, 0.05); } };
  }

  // ================================================================ BIG 0 (giant red "0" on a white card)
  {
    const state = { v: '0' };
    const wdg = make.widget(2.6, 2.6, (x, W, H, PX) => {
      x.clearRect(0, 0, W, H); x.fillStyle = pal.RED; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = `400 ${Math.round(2.0 * PX)}px "DM Serif Display", serif`;
      x.fillText(state.v, W / 2, H / 2 + Math.round(0.05 * PX)); });
    const h = flat(at.big0[0], at.big0[1], 0.06); h.f.add(wdg.g); add(h.g);
    const sh = make.softShadow(2.6 * 1.15, 2.6 * 1.15, 0.32); sh.position.set(0.06, -0.08, -0.008); h.f.add(sh);
    Pr.big0 = { g: h.g, inner: h.f,
      show(uIn, uOut, t, t0) { const kIn = eOut(cl(uIn), 2), kOut = cl(uOut || 0);
        h.g.visible = kIn > 0 && kOut < 1; if (!h.g.visible) return;
        const pop = t0 != null ? fx.popIn(t, t0, 0.33) : kIn;
        h.f.scale.setScalar(Math.max(1e-3, pop));
        h.g.position.set(at.big0[0], Y + 0.06 + kOut * 0.3, at.big0[1]);
        setOp(h.f, cl(kIn) * (1 - kOut)); } };
  }

  // ================================================================ 26-dot panel (beat 7: one dot dies per 0.17 s)
  // Dots die by SCALE only (1 -> 0.05), never opacity: the panel's own setOp (entrance /
  // exit fade) must never fight a per-dot opacity write.
  {
    const g = new THREE.Group();
    const back = make.strip(3.6, 1.1, pal.CARD, 11); back.position.z = -0.04; g.add(back);  // FIX ROUND 4: was 3.0 (beat-7 frame right side empty)
    const dots = [];
    for (let r = 0; r < 2; r++) for (let c = 0; c < 13; c++) {
      const d = new THREE.Mesh(new THREE.CircleGeometry(0.10, 24), mat.flat(pal.RED));
      d.position.set(-1.5 + c * 0.25, 0.175 - r * 0.35, 0.03); g.add(d); dots.push(d);  // FIX ROUND 4: was -1.26 + c * 0.21 (dots fill the wider panel)
    }
    const h = flat(at.dots[0], at.dots[1], 0.05); h.f.add(g); add(h.g);
    const sh = make.softShadow(3.6 * 1.15, 1.1 * 1.15, 0.32); sh.position.set(0.06, -0.08, -0.008); h.f.add(sh);
    Pr.dots = { g: h.g, inner: h.f, n: dots.length,
      show(uIn, uOut, t) { const kIn = eOut(cl(uIn), 2), kOut = cl(uOut || 0);
        h.g.visible = kIn > 0 && kOut < 1; if (!h.g.visible) return;
        h.g.position.set(at.dots[0], Y + 0.05 + kOut * 0.3, at.dots[1]);
        setOp(h.f, cl(kIn) * (1 - kOut)); },
      set(i, u) { const d = dots[i]; if (!d) return; const s = Math.max(0.05, 1 - 0.95 * cl(u)); d.scale.setScalar(s); } };
  }

  // ================================================================ sepertiga bar (beat 7: one segment drops + turns red)
  {
    const g = new THREE.Group();
    const back = make.strip(2.85, 0.5, pal.CARD, 12); back.position.z = -0.04; g.add(back);
    const segs = [];
    for (let i = 0; i < 3; i++) {
      const s = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.35), mat.flat(pal.INK));
      s.position.set(-0.9 + i * 0.9, 0, 0.03); g.add(s); segs.push(s);
    }
    // label above the bar (part of the bar element, shown/hidden with it)
    const lab = E.canvasTex(384, 72, (x) => { x.clearRect(0, 0, 384, 72); x.font = '700 44px "Courier Prime", monospace';
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = pal.INK; x.fillText('YANG TERSISA', 192, 38); });
    S.onFonts(() => { lab.needsUpdate = true; });
    const labM = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.3), new THREE.MeshBasicMaterial({ map: lab, transparent: true, depthWrite: false }));
    labM.position.set(0, 0.55, 0.03); g.add(labM);
    const h = flat(at.bar[0], at.bar[1], 0.05); h.f.add(g); add(h.g);
    const sh = make.softShadow(2.85 * 1.15, 0.5 * 1.15, 0.32); sh.position.set(0.06, -0.08, -0.008); h.f.add(sh);
    Pr.bar = { g: h.g, inner: h.f,
      show(uIn, uOut, t) { const kIn = eOut(cl(uIn), 2), kOut = cl(uOut || 0);
        h.g.visible = kIn > 0 && kOut < 1; if (!h.g.visible) return;
        h.g.position.set(at.bar[0], Y + 0.05 + kOut * 0.3, at.bar[1]);
        setOp(h.f, cl(kIn) * (1 - kOut)); },
      drop(u) { const k = eIO(cl(u)), s0 = segs[0];
        s0.position.y = -0.4 * k;   // local -y = toward the camera (+z in world): the segment falls off the bar
        s0.material.color.copy(new THREE.Color(pal.INK).lerp(new THREE.Color(pal.RED), k));
        s0.material.opacity = 1 - 0.6 * k; } };
  }

  // ================================================================ counter 0 -> 99 -> "<100" (beat 8)
  // A widget whose canvas redraws when the value changes (DM Serif Display number,
  // Courier Prime "EKOR" label). The babak drives it with E.countUp + a "<100" flip.
  {
    const state = { v: '0' };
    const wdg = make.widget(3.2, 1.9, (x, W, H, PX) => {
      x.clearRect(0, 0, W, H);
      x.fillStyle = pal.INK; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = `400 ${Math.round(1.05 * PX)}px "DM Serif Display", serif`;
      x.fillText(state.v, W / 2, H * 0.42);
      x.font = `700 ${Math.round(0.22 * PX)}px "Courier Prime", monospace`;
      x.fillText('EKOR', W / 2, H * 0.82); });
    const h = flat(at.counter[0], at.counter[1], 0.06); h.f.add(wdg.g); add(h.g);
    const sh = make.softShadow(3.2 * 1.15, 1.9 * 1.15, 0.32); sh.position.set(0.06, -0.08, -0.008); h.f.add(sh);
    Pr.counter = { g: h.g, inner: h.f,
      show(uIn, uOut, t) { const kIn = eOut(cl(uIn), 2), kOut = cl(uOut || 0);
        h.g.visible = kIn > 0 && kOut < 1; if (!h.g.visible) return;
        h.g.position.set(at.counter[0], Y + 0.06 + kOut * 0.3, at.counter[1]);
        setOp(h.f, cl(kIn) * (1 - kOut)); },
      set(str) { if (str === state.v) return; state.v = str; wdg.redraw(); } };
  }

  // background layer: desk drifts almost not at all (rate 0.03) so the board stays put
  E.layers({ bg: BGP }, { parallax: 0.3, rates: { bg: 0.1 } });

  // ================================================================ "BADAK JAWA" chip end card (60.2-61.0)
  // INK background, paper text. Storyboard position (x 1.7, z 4.7), right of card 1
  // (overlap 0.37 with card 1's top-right corner; the chip floats at lift 0.24, so it
  // reads as a tag pinned over the corner, the same layering as v1).
  {
    const tag = make.tag('BADAK JAWA', { hU: 0.3, dot: null, bg: pal.INK, color: pal.CARD });
    const h = flat(at.chip[0], at.chip[1], 0.24); h.f.add(tag.g); add(h.g);
    Pr.chip = { g: h.g, show(u) { h.g.visible = u > 0; if (!h.g.visible) return; const k = eOut(cl(u), 3); h.f.scale.setScalar(Math.max(1e-3, k)); setOp(h.g, cl(u * 1.5)); } };
  }

  Pr.reset = () => { RESET.forEach((o) => { o.visible = false; }); };
  return Pr;
};
