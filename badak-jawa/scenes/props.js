/* PROPS - Badak Jawa, Yang Terakhir (INFOIN AJA Shorts, 61 detik).
 * An archival board as the fixed stage; 5 photo prints with real verified photos (slide-in reveal);
 * 8 editorial cards from STORY.CARDS (wowo's words only); a red dashed route spine as the board
 * anchor; "BADAK JAWA" chip end card. Everything lies flat on the board (items face up; "up" = far, -z).
 * Paper slides in from the outer edge with eOut and settles; cards carry a tiny 8 fps stop-motion
 * jitter (paper only, never the photos, never the camera).
 * Board is LONGER than Rinjani v2 (BD 30, not 26): cards 6-8 stack below card 5.
 * The board texture grid is drawn square for BD 30 (horizontal lines every 27 px, not 55).
 *
 * Interface (what the babak-*.js touch):
 *   P.reset()                       every frame: hides the pieces in RESET (babaks re-show them; seek-safe)
 *   P.item.pol1..5 {g, show(u, t)}   photo prints: show slides them in from their side (0.6 s)
 *   P.item.card1..8 {g, show(u, t)}  editorial cards (cards 6-8 stacked below card 5, lifts 0.08/0.14/0.20)
 *   P.underline[i] {set(u)}         red pencil underline under beat i's keyword (drawn at T.ul[i])
 *   P.chip {g, show(u)}             "BADAK JAWA" end card (60.2-61.0)
 */
window.PROPS = function (E, S, STORY) {
  const { THREE, scene, C, eOut, eIO, lerp, cl } = E, { setOp, fx } = S;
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
    const desk = new THREE.Mesh(new THREE.PlaneGeometry(200, 110), mat.panel(pal.CANVAS2)); desk.rotation.x = -Math.PI / 2; desk.position.set(0, -0.02, -20); desk.receiveShadow = true; scene.add(desk); BGP.push(desk);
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

  // Typed annotations + compass, drawn as flat planes so the text reads upright from the camera
  // (a box-top texture would risk flipping them). They sit in the board margins, clear of all items.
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
  anno('FIG. 1 · BADAK JAWA · UJUNG KULON', 5.4, 0.42, -2.6, -13.5, 64);
  anno('NOT TO SCALE', 2.2, 0.4, 4.0, 12.55, 64);
  {
    const t = E.canvasTex(216, 216, (x) => { x.clearRect(0, 0, 216, 216); x.strokeStyle = pal.INK; x.fillStyle = pal.INK;
      x.lineWidth = 5; x.beginPath(); x.arc(108, 108, 92, 0, TAU); x.stroke();
      x.lineWidth = 3; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; x.beginPath(); x.moveTo(108 + Math.cos(a) * 78, 108 + Math.sin(a) * 78); x.lineTo(108 + Math.cos(a) * 92, 108 + Math.sin(a) * 92); x.stroke(); }
      x.beginPath(); x.moveTo(108, 34); x.lineTo(126, 118); x.lineTo(108, 104); x.lineTo(90, 118); x.closePath(); x.fill();
      x.font = '700 44px "Courier Prime", monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('N', 108, 168); });
    S.onFonts(() => { t.needsUpdate = true; });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
    const hh = flat(4.7, -13.5, 0.02); m.position.z = 0.01; hh.f.add(m); scene.add(hh.g);
  }

  // ================================================================ red dashed route spine + connectors + dots
  // Spine x = 0, z -9.6..14.0, drawn as 3D lines above the board (not texture) so the position is
  // exact. Connectors run from the spine to each photo centre; a red dot (r 0.09) sits on the
  // spine at each pair's photo z. The spine passes between the left and right columns, so it
  // stays visible along the whole board; connectors dive under the photo prints.
  {
    const route = flat(0, 0, 0.02);
    const mkLine = (pts) => {
      const geo = new THREE.BufferGeometry().setFromPoints(pts.map(([px, py]) => new THREE.Vector3(px, py, 0.015)));
      const line = new THREE.Line(geo, new THREE.LineDashedMaterial({ color: C(pal.RED), dashSize: 0.18, gapSize: 0.12, transparent: true }));
      line.computeLineDistances(); route.f.add(line); return line;
    };
    mkLine([[0, 9.6], [0, -14.0]]);
    PHOTOS.forEach((ph, i) => { const pz = at.pol[i][1], px = at.pol[i][0];
      mkLine([[0, -pz], [px, -pz]]);
      const dot = new THREE.Mesh(new THREE.CircleGeometry(0.09, 24), mat.flat(pal.RED));
      dot.position.set(0, -pz, 0.015); route.f.add(dot);
    });
    scene.add(route.g);
  }

  // ================================================================ paper items: slide in from the outer edge (0.6 s, eOut + opacity)
  // dir follows the item's side (left items slide from the left, right items from the right).
  // Cards settle with a small tilt and carry a tiny 8 fps stop-motion jitter (paper only);
  // photos settle with a small rotation and never jitter.
  const item = (name, obj, x, z, rot = 0, o = {}) => {
    const h = flat(x, z, o.lift || 0.014); h.f.add(obj); h.f.rotation.z = rot; add(h.g);
    const sh = make.softShadow((o.w || 1) * 1.15, (o.h || 1) * 1.15, 0.32); sh.position.set(0.06, -0.08, -0.008); h.f.add(sh);
    const slide = o.slide == null ? 2.0 : o.slide, dir = x < 0 ? -1 : 1;
    return { g: h.g, inner: h.f, obj, x, z, rot,
      show(u, t) { h.g.visible = u > 0; if (!h.g.visible) return; const k = eOut(cl(u), 2);
        const jk = o.jit ? fx.jit(t, o.jit) * 0.012 * k : 0;
        h.g.position.set(x + dir * slide * (1 - k) + jk, Y + (o.lift || 0.014), z);
        h.f.rotation.z = rot - 0.10 * dir * (1 - k) + (o.jit ? fx.jit(t, o.jit + 50) * 0.002 * k : 0);
        h.f.scale.setScalar(1);
        sh.scale.setScalar(lerp(1.5, 1, k));
        setOp(h.f, cl(k)); } };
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
  Pr.underline = [];
  CARDS.forEach((cd, i) => {
    const sc = make.editorialCard(cd.label, cd.main, cd.kw);
    const lift = i === 5 ? 0.08 : i === 6 ? 0.14 : i === 7 ? 0.20 : 0.014;   // cards 6-8 stack below card 5, each floats higher so the pile reads
    const it = item('card' + (i + 1), sc.g, at.card[i][0], at.card[i][1], at.cardRot[i], { w: sc.w, h: sc.h, lift, slide: 2.2, jit: i + 1 });
    const ul = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.07), new THREE.MeshBasicMaterial({ color: C(pal.RED), transparent: true, depthWrite: false }));
    ul.position.set(0, 0, 0.06); ul.renderOrder = 4; ul.visible = false; it.inner.add(ul);
    Pr.underline[i] = { mesh: ul, set(u) { const k = sc.kw; ul.visible = u > 0.001 && !!k; if (!ul.visible) return;
      ul.scale.x = Math.max(1e-3, k.w * u); ul.position.set(k.cx - k.w / 2 + (k.w * u) / 2, k.y, 0.06); ul.material.opacity = cl(u * 2); } };
    Pr.item['card' + (i + 1)] = it;
  });

  // background layer: desk drifts almost not at all (rate 0.03) so the board stays put
  E.layers({ bg: BGP }, { parallax: 0.3, rates: { bg: 0.1 } });

  // ================================================================ "BADAK JAWA" chip end card (60.2-61.0)
  // INK background, paper text. Storyboard position (x -0.5, z -7.65), right of card 1.
  // QA FIX (projection QA 2026-12-04): x was -0.15, the same as Rinjani v2's RINJANI chip, but
  // the text is longer (10 chars vs 7, tag ~2.34 wide), so the chip text sat 31 px past the safe
  // band at the 60.6 close (d 19.5). -0.5 puts the chip text ~25 px inside safe. Plan-view overlap
  // with photo 1's bottom-right corner is 0.85 x 0.45 (the chip floats at lift 0.24, so it reads
  // as a tag pinned over the corner, the same layering as Rinjani v1's chip over the Polaroid).
  {
    const tag = make.tag('BADAK JAWA', { hU: 0.3, dot: null, bg: pal.INK, color: pal.CARD });
    const h = flat(-0.5, -7.65, 0.24); h.f.add(tag.g); add(h.g);
    Pr.chip = { g: h.g, show(u) { h.g.visible = u > 0; if (!h.g.visible) return; const k = eOut(cl(u), 3); h.f.scale.setScalar(Math.max(1e-3, k)); setOp(h.g, cl(u * 1.5)); } };
  }

  Pr.reset = () => { RESET.forEach((o) => { o.visible = false; }); };
  return Pr;
};
