/* RECAP - Rinjani scrapbook recap as a STATIC board (separate composition, fix round 5).
 * The 40.0-42.2 wide board, built once and never touched again: 5 Polaroids with real verified
 * photos (fully developed at build), 6 index cards from STORY.CARDS (wowo's words only, pink
 * underlines drawn full at build), teal clip + pencil as static board anchors, dark wood board.
 * NOTHING here is time-gated: no RESET, no reset(), no show()/develop(), no GSAP set, no E.on
 * visibility write. The only per-frame code is the film-grain DOM repositioning (a DOM style,
 * not 3D visibility) and the kit's own shadow-map refresh. Every item sits exactly where the
 * main composition's settled state puts it (same x/z/rot/lift), so this board IS the board the
 * beats built, finished. The camera (story.js) holds the proven recap framing d = 36.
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
    // Fully developed at build: photo opacity 1, fog veil opacity 0. No develop() step: the recap
    // shows the finished board, and a develop call would be a time-based write.
    const polaroid = (i) => {
      const ph = PHOTOS[i], pw = ph.w, phh = ph.h, b = 0.22, bot = 0.62;
      const W = pw + 2 * b, H = phh + b + bot;
      const g = new THREE.Group();
      const back = make.card(W, H, pal.CARD, { depth: 0.02, mat: mat.panel(pal.CARD) }); g.add(back);
      const photoMat = new THREE.MeshStandardMaterial({ map: photoTex[i], roughness: 0.85, transparent: true, depthWrite: false });
      photoMat.opacity = 1;
      const photo = new THREE.Mesh(new THREE.PlaneGeometry(pw, phh), photoMat);
      photo.position.set(0, (bot - b) / 2, 0.03); photo.renderOrder = 1; g.add(photo);
      // developing fog: kept at opacity 0 (fully developed); the mesh stays so the structure matches the main composition
      const fogMat = new THREE.MeshBasicMaterial({ color: C('#B9C4B8'), transparent: true, opacity: 0, depthWrite: false });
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
      return { g, W, H, photo };
    };
    PHOTOS.forEach((ph, i) => {
      const pol = polaroid(i);
      const h = flat(at.pol[i][0], at.pol[i][1], 0.03); h.f.add(pol.g); h.f.rotation.z = at.polRot[i]; scene.add(h.g);
      const sh = make.softShadow(pol.W * 1.15, pol.H * 1.15, 0.32); sh.position.set(0.06, -0.08, -0.008); h.f.add(sh);
      if (typeof QA !== 'undefined') QA.track3d(pol.photo, { id: 'polaroid-' + (i + 1), important: () => true });
    });

    // ================================================================ index cards (scrapCard) + pink underlines, drawn full
    CARDS.forEach((cd, i) => {
      const sc = make.scrapCard(cd.label, cd.main, cd.kw);
      const lift = i === 5 ? 0.08 : 0.014;   // card 6 stacks on top of card 5, so it floats higher (same as the main composition)
      const h = flat(at.card[i][0], at.card[i][1], lift); h.f.add(sc.g); h.f.rotation.z = at.cardRot[i]; scene.add(h.g);
      const sh = make.softShadow(sc.w * 1.15, sc.h * 1.15, 0.32); sh.position.set(0.06, -0.08, -0.008); h.f.add(sh);
      const ul = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.07), new THREE.MeshBasicMaterial({ color: C(pal.PINK), transparent: true, depthWrite: false }));
      ul.position.set(0, 0, 0.06); ul.renderOrder = 4; h.f.add(ul);
      const setUl = () => { const k = sc.kw; ul.visible = !!k; if (!k) return;
        ul.scale.x = Math.max(1e-3, k.w); ul.position.set(k.cx, k.y, 0.06); ul.material.opacity = 1; };
      setUl(); S.onFonts(setUl);   // kw is recomputed when fonts load; re-apply the fully-drawn underline then
    });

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
  },
});
