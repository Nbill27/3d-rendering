/* PROPS - Rinjani scrapbook (REVISI 2, 43 detik).
 * A dark wood board as the fixed stage; 5 Polaroids with real verified photos (developing effect);
 * 6 index cards from STORY.CARDS (wowo's words only); teal clip + pencil as static board anchors;
 * "RINJANI" chip end card. Everything lies flat on the board (items face up; "up" = far, -z).
 * Paper moves SMOOTHLY: item() drops with eOut and settles, NO stop-motion jitter anywhere.
 *
 * Interface (what the babak-*.js touch):
 *   P.reset()                       every frame: hides the pieces in RESET (babaks re-show them; seek-safe)
 *   P.item.pol1..5 {g, show(u, t), develop(v)}   Polaroids: show drops them in, develop fades photo 0->1 + fog 1->0
 *   P.item.card1..6 {g, show(u, t)}              index cards (card 6 stacks on top of card 5)
 *   P.underline[i] {set(u)}         pink highlighter underline under beat i's keyword (drawn at T.ul[i])
 *   P.chip {g, show(u)}             "RINJANI" end card (42.2-43.0)
 */
window.PROPS = function (E, S, STORY) {
  const { THREE, scene, C, P, eOut, eIO, lerp, cl } = E, { setOp } = S;
  const { pal, mat, make } = S, { G, at, CARDS, PHOTOS } = STORY, L = STORY.layout(E);
  const RESET = [], add = (o, parent) => { (parent || scene).add(o); RESET.push(o); return o; };
  const grp = (x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); return g; };
  const Pr = { L }, Y = G.Y, TAU = Math.PI * 2;
  const tex = (w, h, f) => { const t = E.canvasTex(w, h, f); t.anisotropy = 8; return t; };
  // a flat holder: children built facing +Z lie face-up on the board (local +y = far)
  const flat = (x, z, lift = 0.01) => { const g = grp(x, Y + lift, z), f = grp(); f.rotation.x = -Math.PI / 2; g.add(f); return { g, f }; };

  // ================================================================ desk under the board + film grain
  const BGP = [];
  {
    const desk = new THREE.Mesh(new THREE.PlaneGeometry(200, 110), mat.panel('#2E1F14')); desk.rotation.x = -Math.PI / 2; desk.position.set(0, -0.02, -20); desk.receiveShadow = true; scene.add(desk); BGP.push(desk);
    const grain = document.querySelector('#grain');   // film grain, re-positioned every 10th of a second (stepped like film)
    E.on((t) => { if (!grain) return; const f = Math.floor(t * 10); grain.style.backgroundPosition = `${(f * 137) % 540}px ${(f * 263) % 960}px`; });
  }

  // ================================================================ dark wood board (procedural grain, deterministic)
  {
    const wood = tex(1100, 1500, (x) => { const r = E.rng(11); x.fillStyle = '#4A3220'; x.fillRect(0, 0, 1100, 1500);
      for (let i = 0; i < 140; i++) { const y0 = r() * 1500; x.strokeStyle = r() < 0.5 ? `rgba(30,18,8,${0.10 + 0.18 * r()})` : `rgba(150,105,60,${0.08 + 0.14 * r()})`; x.lineWidth = 1 + r() * 5; x.beginPath(); x.moveTo(0, y0);
        for (let px = 0; px <= 1100; px += 110) x.lineTo(px, y0 + Math.sin(px * 0.01 + i) * 6 + (r() - 0.5) * 4); x.stroke(); }
      for (let i = 0; i < 7; i++) { const kx = r() * 1100, ky = r() * 1500; for (let rr = 18; rr > 0; rr -= 3) { x.strokeStyle = `rgba(35,20,10,${0.10 + 0.02 * rr})`; x.beginPath(); x.ellipse(kx, ky, rr * 1.6, rr, 0.2, 0, TAU); x.stroke(); } }
      for (let i = 0; i < 9000; i++) { x.fillStyle = r() < 0.5 ? `rgba(20,12,6,${0.12 * r()})` : `rgba(190,140,90,${0.10 * r()})`; x.fillRect(r() * 1100, r() * 1500, 2, 2); }
      x.strokeStyle = '#2E1F14'; x.lineWidth = 22; x.strokeRect(11, 11, 1078, 1478); });
    const side = mat.panel('#3A2718');
    const b = new THREE.Mesh(new THREE.BoxGeometry(G.BW, 0.06, G.BD), [side, side, new THREE.MeshStandardMaterial({ map: wood, roughness: 0.9 }), side, side, side]);
    b.position.y = 0.03; b.receiveShadow = true; scene.add(b);
  }

  // ================================================================ pins (kept for the kit pattern; Polaroids use tape, not pins)
  const pinHead = (c) => { const g = new THREE.Group(); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 6), mat.plastic('#BFBFBF')); s.position.y = 0.08; g.add(s);
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.1, 18), mat.plastic(c || pal.RED)); h.position.y = 0.17; h.castShadow = true; g.add(h); const k = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), mat.plastic(c || pal.RED)); k.position.y = 0.25; k.castShadow = true; g.add(k); return g; };
  Pr.pinHead = pinHead;

  // ================================================================ paper items: dropped onto the board (smooth eOut, NO jitter)
  const item = (name, obj, x, z, rot = 0, o = {}) => {
    const h = flat(x, z, o.lift || 0.014); h.f.add(obj); h.f.rotation.z = rot; add(h.g);
    const pins = (o.pins || [[0, (o.h || 1) / 2 - 0.12]]).map(([px, py]) => { const p = pinHead(o.pinC); p.rotation.x = Math.PI / 2; p.position.set(px, py, 0.02); h.f.add(p); return p; });
    const sh = make.softShadow((o.w || 1) * 1.15, (o.h || 1) * 1.15, 0.32); sh.position.set(0.06, -0.08, -0.008); h.f.add(sh);
    return { g: h.g, inner: h.f, obj, pins, x, z, rot,
      show(u, t, out = 0) { h.g.visible = u > 0 && out < 1; if (!h.g.visible) return; const k = eOut(cl(u * 1.25), 2);
        h.g.position.set(x + 0.4 * (1 - k), Y + (o.lift || 0.014) + 0.9 * (1 - k), z - 0.3 * (1 - k)); h.f.rotation.z = rot + 0.25 * (1 - k);
        h.f.scale.setScalar(1 + 0.08 * (1 - k)); pins.forEach((p) => { const pu = P(u, 0.8, 0.2); p.visible = pu > 0; p.position.z = 0.02 + 0.5 * (1 - eOut(pu, 3)); }); sh.scale.setScalar(lerp(1.5, 1, k));
        const oo = eIO(cl(out)); h.g.position.y += 0.6 * oo; if (oo > 0 || h.f.userData.faded) { setOp(h.f, 1 - oo); h.f.userData.faded = oo > 0; } } };
  };

  // ================================================================ real photos: loaded eagerly, HyperFrames waits on them
  const loader = new THREE.TextureLoader();
  const photoPromises = [];
  const photoTex = PHOTOS.map((ph) => {
    let res; photoPromises.push(new Promise((r) => { res = r; }));
    const texP = loader.load('assets/photos/' + ph.file, () => res(), undefined, () => res());
    texP.encoding = THREE.sRGBEncoding; texP.anisotropy = 8;
    if (ph.cropBottom) { texP.repeat.y = 1 - ph.cropBottom; texP.offset.y = ph.cropBottom; }
    return texP;
  });
  window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
  window.__hf.buildReady.photos = Promise.all(photoPromises);

  // ================================================================ Polaroids (white card + real photo + tape + handwritten caption)
  const polaroid = (i) => {
    const ph = PHOTOS[i], pw = ph.w, phh = ph.h, b = 0.22, bot = 0.62;
    const W = pw + 2 * b, H = phh + b + bot;
    const g = new THREE.Group();
    const back = make.card(W, H, pal.CARD, { depth: 0.02, mat: mat.panel(pal.CARD) }); g.add(back);
    const photoMat = new THREE.MeshStandardMaterial({ map: photoTex[i], roughness: 0.85, transparent: true, depthWrite: false });
    photoMat.opacity = 0;
    const photo = new THREE.Mesh(new THREE.PlaneGeometry(pw, phh), photoMat);
    photo.position.set(0, (bot - b) / 2, 0.03); photo.renderOrder = 1; g.add(photo);
    // developing fog: pale grey-green veil over the photo, fading out as the photo fades in
    const fogMat = new THREE.MeshBasicMaterial({ color: C('#B9C4B8'), transparent: true, opacity: 1, depthWrite: false });
    const fog = new THREE.Mesh(new THREE.PlaneGeometry(pw, phh), fogMat);
    fog.position.set(0, (bot - b) / 2, 0.045); fog.renderOrder = 2; g.add(fog);
    const tp = make.tape(0.9, 0.32, (i % 2 ? 0.06 : -0.05)); tp.position.set(0, H / 2 - 0.05, 0.05); g.add(tp);
    if (ph.caption) {
      const drawCap = (x, t) => { x.clearRect(0, 0, 1024, 128); let px = 84;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = pal.INK;
        const setF = () => { x.font = `700 ${px}px "Caveat", cursive`; }; setF();
        while (px > 40 && x.measureText(ph.caption).width > 980) { px -= 4; setF(); }
        x.fillText(ph.caption, 512, 66); if (t) t.needsUpdate = true; };
      const capTex = E.canvasTex(1024, 128, (x) => drawCap(x, null));
      S.onFonts(() => drawCap(capTex.userData.x, capTex));
      const cap = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.325), new THREE.MeshBasicMaterial({ map: capTex, transparent: true, depthWrite: false }));
      cap.position.set(0, -H / 2 + bot / 2, 0.03); cap.renderOrder = 1; g.add(cap);
    }
    return { g, W, H, photoMat, fogMat, photo };
  };
  Pr.item = {};
  PHOTOS.forEach((ph, i) => {
    const pol = polaroid(i);
    const it = item('pol' + (i + 1), pol.g, at.pol[i][0], at.pol[i][1], at.polRot[i], { w: pol.W, h: pol.H, pins: [], lift: 0.03 });
    it.develop = (v) => { const vv = cl(v); pol.photoMat.opacity = vv; pol.fogMat.opacity = 1 - vv; };
    it.photo = pol.photo;
    Pr.item['pol' + (i + 1)] = it;
    if (typeof QA !== 'undefined') QA.track3d(pol.photo, { id: 'polaroid-' + (i + 1), important: () => it.g.visible });
  });

  // ================================================================ index cards (scrapCard) + pink underlines
  Pr.underline = [];
  CARDS.forEach((cd, i) => {
    const sc = make.scrapCard(cd.label, cd.main, cd.kw);
    const lift = i === 5 ? 0.08 : 0.014;   // card 6 stacks on top of card 5, so it floats higher; batch-1: 0.05 left the extruded backs interpenetrating card 5 by 0.004, 0.08 separates the slabs cleanly (card 6 bottom 0.14 > card 5 top 0.114)
    const it = item('card' + (i + 1), sc.g, at.card[i][0], at.card[i][1], at.cardRot[i], { w: sc.w, h: sc.h, pins: [], lift });
    const ul = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.07), new THREE.MeshBasicMaterial({ color: C(pal.PINK), transparent: true, depthWrite: false }));
    ul.position.set(0, 0, 0.06); ul.renderOrder = 4; ul.visible = false; it.inner.add(ul);
    Pr.underline[i] = { mesh: ul, set(u) { const k = sc.kw; ul.visible = u > 0.001 && !!k; if (!ul.visible) return;
      ul.scale.x = Math.max(1e-3, k.w * u); ul.position.set(k.cx - k.w / 2 + (k.w * u) / 2, k.y, 0.06); ul.material.opacity = cl(u * 2); } };
    Pr.item['card' + (i + 1)] = it;
  });

  // ================================================================ FIX ROUND 4 (2026-12-04): RECAP BOARD, a separate static scene.
  // Diagnostic run #4 proved the failure spans the whole 40.0-42.2 window regardless of camera
  // distance (41.0 at d~35 and 42.0 at d~29 both empty), so the fix changes the MECHANISM, not the
  // camera: a second, independent set of the 5 Polaroids + 6 cards, built from the same verified
  // assets, that is NEVER in RESET and NEVER touched by reset() or the babak show() calls (exactly
  // like the clip + pencil, which provably render inside the window). The duplicates sit 0.015
  // above their originals (about 1 px at the recap framing, invisible) so they render on top with
  // no z-fighting, and their photos are fully developed at build. Visibility is driven by the
  // GSAP root timeline (the runtime's canonical seek path, outside frame()), NOT by the per-frame
  // E.on reset/show dance that the three failed fix rounds kept re-tuning: the recap shows
  // 40.0-42.2 and is hidden everywhere else. No E.on backup on purpose: a per-frame visibility
  // write inside the window is exactly the mechanism under suspicion, so it must not be allowed
  // to overwrite the timeline's value. The closing chip (42.2-43.0) is NOT duplicated; it already
  // renders correctly (batch-3 still 08, 7.5).
  const RECAP_A = STORY.T.recap, RECAP_B = STORY.T.chip, RECAP_LIFT = 0.015;   // 40.0-42.2: the recap window (spot window)
  const recap = new THREE.Group(); scene.add(recap);
  const recapItem = (obj, x, z, rot, o = {}) => {
    const h = flat(x, z, o.lift || 0.014); h.f.add(obj); h.f.rotation.z = rot; recap.add(h.g);
    const sh = make.softShadow((o.w || 1) * 1.15, (o.h || 1) * 1.15, 0.32); sh.position.set(0.06, -0.08, -0.008); h.f.add(sh);
    return { g: h.g, inner: h.f };
  };
  PHOTOS.forEach((ph, i) => {
    const pol = polaroid(i);
    pol.photoMat.opacity = 1; pol.fogMat.opacity = 0;   // fully developed at build: the recap shows the finished board
    recapItem(pol.g, at.pol[i][0], at.pol[i][1], at.polRot[i], { w: pol.W, h: pol.H, lift: 0.03 + RECAP_LIFT });
  });
  CARDS.forEach((cd, i) => {
    const sc = make.scrapCard(cd.label, cd.main, cd.kw);
    const lift = (i === 5 ? 0.08 : 0.014) + RECAP_LIFT;
    const it = recapItem(sc.g, at.card[i][0], at.card[i][1], at.cardRot[i], { w: sc.w, h: sc.h, lift });
    const ul = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.07), new THREE.MeshBasicMaterial({ color: C(pal.PINK), transparent: true, depthWrite: false }));
    ul.position.set(0, 0, 0.06); ul.renderOrder = 4; it.inner.add(ul);
    const setUl = () => { const k = sc.kw; ul.visible = !!k; if (!k) return;
      ul.scale.x = Math.max(1e-3, k.w); ul.position.set(k.cx, k.y, 0.06); ul.material.opacity = 1; };
    setUl(); S.onFonts(setUl);   // kw is recomputed when fonts load; re-apply the fully-drawn underline then
  });
  recap.visible = false;
  // Re-show window on the GSAP root timeline (window.__timelines.main, the object the HyperFrames
  // runtime seeks with totalTime). Zero-duration sets: a forward seek past 40.0 shows the recap, a
  // forward seek past 42.2 hides it again, a backward seek reverts to the recorded start value.
  const rootTl = window.__timelines && window.__timelines.main;
  if (rootTl && typeof rootTl.set === 'function') {
    rootTl.set(recap, { visible: true }, RECAP_A);
    rootTl.set(recap, { visible: false }, RECAP_B);
  }
  Pr.recap = recap;

  // ================================================================ teal paper clip + teal pencil (static board anchors)
  {
    const clipMat = mat.plastic(pal.TEAL);
    const cg = new THREE.Group();
    const outer = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.035, 10, 40), clipMat); outer.scale.set(1, 1.7, 1); outer.castShadow = true; cg.add(outer);
    const inner = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.03, 10, 32), clipMat); inner.scale.set(1, 1.5, 1); inner.position.set(0, 0.12, 0); inner.castShadow = true; cg.add(inner);
    const ch = flat(at.clip[0], at.clip[1], 0.03); ch.f.add(cg); ch.f.rotation.z = 0.3; scene.add(ch.g); BGP.push(ch.g);
    const pg = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.4, 16), mat.plastic(pal.TEAL)); body.position.y = 0.1; body.castShadow = true; pg.add(body);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.4, 16), mat.panel('#D9B98A')); tip.position.y = 1.5; tip.castShadow = true; pg.add(tip);
    const lead = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.14, 12), mat.panel('#2E2A25')); lead.position.y = 1.74; pg.add(lead);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.12, 16), mat.plastic('#BFBFBF')); band.position.y = -1.16; pg.add(band);
    const eraser = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.22, 16), mat.plastic(pal.BRICK)); eraser.position.y = -1.32; eraser.castShadow = true; pg.add(eraser);
    const ph = flat(at.pencil[0], at.pencil[1], 0.09); ph.f.add(pg); ph.f.rotation.z = 0.12; scene.add(ph.g); BGP.push(ph.g);
  }
  // background layer: desk + anchors drift almost not at all (rate 0.03) so the anchors stay put
  E.layers({ bg: BGP }, { parallax: 0.3, rates: { bg: 0.1 } });

  // ================================================================ "RINJANI" chip end card (42.2-43.0)
  {
    const tag = make.tag('RINJANI', { hU: 0.3, dot: null, bg: pal.TEAL, color: '#FBF8F1' });
    const h = flat(0.85, -7.65, 0.24); h.f.add(tag.g); add(h.g);   // batch-1: x = 1.1 put the chip at the right frame edge once the camera recentered on the column (x = -1.4); x = 0.85 keeps it fully in frame at the final key (d = 19) while staying clear of Polaroid 1's caption (right edge x = -0.1)
    Pr.chip = { g: h.g, show(u) { h.g.visible = u > 0; if (!h.g.visible) return; const k = eOut(cl(u), 3); h.f.scale.setScalar(Math.max(1e-3, k)); setOp(h.g, cl(u * 1.5)); } };
  }

  Pr.reset = () => { RESET.forEach((o) => { o.visible = false; }); };
  return Pr;
};
