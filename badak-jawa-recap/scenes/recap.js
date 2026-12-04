/* RECAP - Badak Jawa editorial modern + zigzag recap as a STATIC board (separate composition).
 * The 58.0-60.2 wide board, built once and never touched again: 5 photo prints with real verified
 * photos (fully revealed at build), 8 editorial cards from STORY.CARDS (wowo's words only, red
 * underlines drawn full at build), archival board + red route, desk below.
 * NOTHING here is time-gated: no RESET, no reset(), no show()/slide-in, no GSAP set, no E.on
 * visibility write. The only per-frame code is the film-grain DOM repositioning (a DOM style,
 * not 3D visibility) and the kit's own shadow-map refresh. Every item sits exactly where the
 * main composition's settled state puts it (same x/z/rot/lift), so this board IS the board the
 * beats built, finished. The camera (story.js) holds the storyboard recap framing d = 36.
 */
SCENES.push({
  id: 'recap', start: 0, end: 2.2,
  build(E, X) {
    const { S, ST } = X;
    const { THREE, scene, C } = E;
    const { pal, mat, make } = S, { G, at, CARDS, PHOTOS } = ST;
    const Y = G.Y, TAU = Math.PI * 2;
    const grp = (x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); return g; };
    const tex = (w, h, f) => { const t = E.canvasTex(w, h, f); t.anisotropy = 8; return t; };
    // a flat holder: children built facing +Z lie face-up on the board (local +y = far)
    const flat = (x, z, lift = 0.01) => { const g = grp(x, Y + lift, z), f = grp(); f.rotation.x = -Math.PI / 2; g.add(f); return { g, f }; };
    const BGP = [];

    // ================================================================ desk under the board + film grain
    {
      const desk = new THREE.Mesh(new THREE.PlaneGeometry(200, 110), mat.panel(pal.CANVAS2)); desk.rotation.x = -Math.PI / 2; desk.position.set(0, -0.02, -20); desk.receiveShadow = true; scene.add(desk); BGP.push(desk);
      const grain = document.querySelector('#grain');   // film grain, re-positioned every 10th of a second (stepped like film)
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

    // Typed annotations + compass, drawn as flat planes so the text reads upright from the camera.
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
    // Fully revealed at build: photo opacity 1, no fog veil, no slide-in. The recap shows the finished board.
    const photoPrint = (i) => {
      const ph = PHOTOS[i], pw = ph.w, phh = ph.h, b = 0.10;
      const W = pw + 2 * b, H = phh + 2 * b;
      const g = new THREE.Group();
      const back = make.card(W, H, pal.CARD, { depth: 0.02, mat: mat.panel(pal.CARD) }); g.add(back);
      const photoMat = new THREE.MeshStandardMaterial({ map: photoTex[i], roughness: 0.85, transparent: true, depthWrite: false });
      photoMat.opacity = 1;
      const photo = new THREE.Mesh(new THREE.PlaneGeometry(pw, phh), photoMat);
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
    PHOTOS.forEach((ph, i) => {
      const pp = photoPrint(i);
      const h = flat(at.pol[i][0], at.pol[i][1], 0.03); h.f.add(pp.g); h.f.rotation.z = at.polRot[i]; scene.add(h.g);
      const sh = make.softShadow(pp.W * 1.15, pp.H * 1.15, 0.32); sh.position.set(0.06, -0.08, -0.008); h.f.add(sh);
      if (typeof QA !== 'undefined') QA.track3d(pp.photo, { id: 'photo-' + (i + 1), important: () => true });
    });

    // ================================================================ editorial cards (editorialCard) + red underlines, drawn full
    CARDS.forEach((cd, i) => {
      const sc = make.editorialCard(cd.label, cd.main, cd.kw);
      const lift = i === 5 ? 0.08 : i === 6 ? 0.14 : i === 7 ? 0.20 : 0.014;   // cards 6-8 stack below card 5, each floats higher (same as the main composition)
      const h = flat(at.card[i][0], at.card[i][1], lift); h.f.add(sc.g); h.f.rotation.z = at.cardRot[i]; scene.add(h.g);
      const sh = make.softShadow(sc.w * 1.15, sc.h * 1.15, 0.32); sh.position.set(0.06, -0.08, -0.008); h.f.add(sh);
      const ul = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.07), new THREE.MeshBasicMaterial({ color: C(pal.RED), transparent: true, depthWrite: false }));
      ul.position.set(0, 0, 0.06); ul.renderOrder = 4; h.f.add(ul);
      const setUl = () => { const k = sc.kw; ul.visible = !!k; if (!k) return;
        ul.scale.x = Math.max(1e-3, k.w); ul.position.set(k.cx, k.y, 0.06); ul.material.opacity = 1; };
      setUl(); S.onFonts(setUl);   // kw is recomputed when fonts load; re-apply the fully-drawn underline then
    });

    // background layer: desk drifts almost not at all (rate 0.03) so the board stays put
    E.layers({ bg: BGP }, { parallax: 0.3, rates: { bg: 0.1 } });
  },
});
