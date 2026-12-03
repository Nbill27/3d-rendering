/* PROPS - "Danau Toba 74.000 Tahun" (TechOver Editorial Collage v3).
 * Adapted from the gunung berapi TechOver board: same cork board in a manila folder
 * on the kraft desk; exhibits are photo prints, newspaper clippings and typed tags,
 * joined by red string. Everything lies flat on the board (items face up; "up" on a
 * print = far, -z). Paper moves with the kit's 8 fps stop-motion jitter.
 * NEW vs preseden: volcano mound (3D hero, whole + collapsed), caldera contour,
 * rising water disc, Samosir island pop-up, 1.000X bars, 3 answer chips,
 * Sumatra locator map, lake map, world ash-route map (land filled, no empty oval).
 * NO real photos/footage: every image is drawn locally on canvas (style lock).
 *
 * Interface (what the babak-*.js touch):
 *   P.reset()                     every frame: hides the pieces in RESET (babaks re-show them; seek-safe)
 *   P.cover {g, set(u)}           folder cover: 0 = closed over the board, 1 = open (flipped to the left)
 *   P.item[name] {g, inner, show(u, t)}   pinned exhibits
 *   P.string[name] {set(u, slack)}  red string between two pins
 *   P.dots[i] {m, set(x, z, r, op, lift)}  GAS highlighter dots (the only yellow = hot matter)
 *   P.stamp[name] {set(u, t)}     rubber-stamp marks: manusia, bukan
 *   P.moundWhole, P.moundCollapsed, P.water, P.island, P.bars, P.chips,
 *   P.rocks, P.pool, P.lens, P.needle, P.scraps, P.circle, P.mark, P.route, P.roof
 */
window.PROPS = function (E, S, STORY) {
  const { THREE, scene, C, P, eOut, eIO, back, lerp, cl } = E, { setOp } = S;
  const { pal, mat, make, fx } = S, { G, at } = STORY, L = STORY.layout(E);
  const RESET = [], add = (o, parent) => { (parent || scene).add(o); RESET.push(o); return o; };
  const grp = (x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); return g; };
  const Pr = { L }, Y = G.Y, TAU = Math.PI * 2, SERIF = '"DM Serif Display", serif';
  const tex = (w, h, f) => { const t = E.canvasTex(w, h, f); t.anisotropy = 8; return t; };
  // a flat holder: children built facing +Z lie face-up on the board (local +y = far)
  const flat = (x, z, lift = 0.01) => { const g = grp(x, Y + lift, z), f = grp(); f.rotation.x = -Math.PI / 2; g.add(f); return { g, f }; };

  // ================================================================ desk (kraft), loose prints around the board, film grain
  const BGP = [];
  {
    const rd = E.rng(29);
    const km = mat.panel('#CDBB98'); const kt = km.map.clone(); kt.needsUpdate = true; kt.repeat.set(30, 16); km.map = kt;
    const desk = new THREE.Mesh(new THREE.PlaneGeometry(200, 110), km); desk.rotation.x = -Math.PI / 2; desk.position.set(0, -0.02, -20); desk.receiveShadow = true; scene.add(desk);
    const loose = [[-9.5, -7, 0.2, 2.4, 1.8], [9.2, -5.5, -0.15, 2.0, 2.6], [8.8, 5.2, 0.1, 2.6, 1.9], [-9.8, 6.5, -0.12, 1.9, 2.4], [0.5, -11.4, 0.06, 3.0, 2.0]];
    loose.forEach(([x, z, r, w, h], i) => { const p = make.photo(w, h, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#D9CDB2'); g.addColorStop(1, '#7A6A52'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(40,32,24,0.55)'; c.beginPath(); c.moveTo(0, H * 0.8); c.lineTo(W * (0.3 + 0.1 * i % 0.3), H * (0.35 + 0.05 * i)); c.lineTo(W * 0.62, H * 0.75); c.lineTo(W, H * 0.7); c.lineTo(W, H); c.lineTo(0, H); c.fill(); }, { seed: 50 + i });
      const h0 = flat(x, z, -0.05); h0.f.add(p); h0.f.rotation.z = r; const tp = make.tape(0.9, 0.3, 0.3 * (rd() - 0.5)); tp.position.set(0, h / 2, 0.05); p.add(tp); scene.add(h0.g); BGP.push(h0.g); });
    const grain = document.querySelector('#grain');   // film grain, re-positioned every 3rd frame (stepped like film, cheaper to encode)
    E.on((t) => { if (!grain) return; const f = Math.floor(t * 10); grain.style.backgroundPosition = `${(f * 137) % 540}px ${(f * 263) % 960}px`; });
  }

  // ================================================================ cork board + folder cover
  {
    const cork = tex(1100, 1500, (x) => { const r = E.rng(3); x.fillStyle = '#B98A55'; x.fillRect(0, 0, 1100, 1500); for (let i = 0; i < 26000; i++) { const v = r(); x.fillStyle = v < 0.5 ? `rgba(90,55,25,${0.25 * r()})` : `rgba(240,205,150,${0.22 * r()})`; x.fillRect(r() * 1100, r() * 1500, 2 + r() * 3, 2 + r() * 3); }
      x.strokeStyle = '#6E4A2A'; x.lineWidth = 26; x.strokeRect(13, 13, 1074, 1474); });
    const wood = mat.panel('#6E4A2A');
    const b = new THREE.Mesh(new THREE.BoxGeometry(G.BW, 0.06, G.BD), [wood, wood, new THREE.MeshStandardMaterial({ map: cork, roughness: 0.95 }), wood, wood, wood]); b.position.y = 0.03; b.receiveShadow = true; scene.add(b);
    const back = tex(1100, 1500, (x) => { x.fillStyle = '#E2C68E'; x.fillRect(0, 0, 1100, 1500); const r = E.rng(8); for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(120,90,40,${0.08 * r()})`; x.fillRect(r() * 1100, r() * 1500, 2, 2); } });
    const front = tex(1100, 1500, (x) => { x.fillStyle = '#D9B97A'; x.fillRect(0, 0, 1100, 1500); const r = E.rng(9); for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(110,80,30,${0.1 * r()})`; x.fillRect(r() * 1100, r() * 1500, 2, 2); }
      x.save(); x.translate(300, 300); x.rotate(-0.08); x.strokeStyle = '#B2241C'; x.lineWidth = 12; x.strokeRect(-210, -70, 420, 140); x.fillStyle = '#B2241C'; x.font = `700 92px "Courier Prime"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CASE FILE', 0, 6); x.restore();
      x.fillStyle = '#1C1A17'; x.font = `700 40px "Courier Prime"`; x.textAlign = 'left'; x.fillText('No. 0740', 700, 210); x.fillText('SUBJECT: DANAU TOBA', 600, 270);
      x.strokeStyle = 'rgba(28,26,23,0.4)'; x.lineWidth = 3; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(600, 330 + i * 56); x.lineTo(1020, 330 + i * 56); x.stroke(); } });
    const fm = new THREE.MeshStandardMaterial({ map: front, roughness: 0.92 }), bm = new THREE.MeshStandardMaterial({ map: back, roughness: 0.92 }), em = mat.panel('#C9A868');
    const pv = grp(-G.BW / 2 - 0.15, 0.38, 0); scene.add(pv);
    const cv = new THREE.Mesh(new THREE.BoxGeometry(G.BW + 0.3, 0.03, G.BD + 0.3), [em, em, fm, bm, em, em]); cv.position.x = (G.BW + 0.3) / 2; cv.castShadow = true; cv.receiveShadow = true; pv.add(cv);
    const tab = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 2.6), em); tab.position.set(G.BW + 0.55, 0, -4.6); pv.add(tab);
    Pr.cover = { g: pv, set(u) { pv.rotation.z = Math.PI * cl(u); } };
  }

  // ================================================================ pins + red string
  const pinM = mat.plastic(pal.RED), pinHead = (c) => { const g = new THREE.Group(); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 6), mat.plastic('#BFBFBF')); s.position.y = 0.08; g.add(s);
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.1, 18), mat.plastic(c || pal.RED)); h.position.y = 0.17; h.castShadow = true; g.add(h); const k = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), mat.plastic(c || pal.RED)); k.position.y = 0.25; k.castShadow = true; g.add(k); return g; };
  Pr.pinHead = pinHead;
  const strM = () => new THREE.MeshStandardMaterial({ color: C('#B3221B'), roughness: 0.7, side: THREE.DoubleSide, transparent: true });
  const string = (a, b, wav = 0.05) => {
    const g = grp(0, Y + 0.12, 0); g.rotation.x = -Math.PI / 2; add(g);
    const path = (s) => { const n = 9, pts = []; for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(a[0], b[0], u), z = lerp(a[1], b[1], u), dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
      const off = (wav + s * 0.32) * Math.sin(Math.PI * u) * (1 + s * 0.6 * Math.sin(u * TAU * 1.5)); pts.push([x - dz / l * off, -(z + dx / l * off)]); } return pts; };
    const taut = make.ribbon(path(0), 0.04, '#B3221B', { mat: strM() }), sl = make.ribbon(path(1), 0.04, '#B3221B', { mat: strM() }); g.add(taut, sl);
    const pa = pinHead(), pb = pinHead(); add(pa); add(pb); pa.position.set(a[0], Y, a[1]); pb.position.set(b[0], Y, b[1]);
    return { g, set(u, s = 0, pinB = 1) { g.visible = u > 0.001; pa.visible = u > 0.001; pb.visible = u > 0.98 && pinB > 0.5; taut.set(s > 0.5 ? 0 : u); sl.set(s > 0.5 ? u : 0); if (s > 0.5) setOp(sl, 1 - 0.55 * cl((s - 0.5) * 2)); } };
  };

  // ================================================================ paper items: dropped onto the board and pinned (stop-motion jitter while moving)
  const item = (name, obj, x, z, rot = 0, o = {}) => {
    const h = flat(x, z, o.lift || 0.014); h.f.add(obj); h.f.rotation.z = rot; add(h.g);
    const pins = (o.pins || [[0, (o.h || 1) / 2 - 0.12]]).map(([px, py]) => { const p = pinHead(o.pinC); p.rotation.x = Math.PI / 2; p.position.set(px, py, 0.02); h.f.add(p); return p; });
    const sh = make.softShadow((o.w || 1) * 1.15, (o.h || 1) * 1.15, 0.32); sh.position.set(0.06, -0.08, -0.008); h.f.add(sh);
    const seed = name.length * 7 + Math.round(x * 3);
    return { g: h.g, inner: h.f, obj, pins, x, z, rot,
      show(u, t, out = 0) { h.g.visible = u > 0 && out < 1; if (!h.g.visible) return; const k = eOut(cl(u * 1.25), 2), j = u < 1 ? fx.jit(t, seed) * 0.03 * (1 - u) : 0;
        h.g.position.set(x + 0.4 * (1 - k) + j, Y + (o.lift || 0.014) + 0.9 * (1 - k), z - 0.3 * (1 - k)); h.f.rotation.z = rot + 0.25 * (1 - k) + j;
        h.f.scale.setScalar(1 + 0.08 * (1 - k)); pins.forEach((p) => { const pu = P(u, 0.8, 0.2); p.visible = pu > 0; p.position.z = 0.02 + 0.5 * (1 - eOut(pu, 3)); }); sh.scale.setScalar(lerp(1.5, 1, k));
        const oo = eIO(cl(out)); h.g.position.y += 0.6 * oo; if (oo > 0 || h.f.userData.faded) { setOp(h.f, 1 - oo); h.f.userData.faded = oo > 0; } } };
  };
  const tagItem = (name, text, dot, x, z, o = {}) => { const t = make.tag(text, Object.assign({ hU: 0.24, dot }, o)); const it = item(name, t.g, x, z, o.rot || 0, { w: t.w, h: t.h, pins: [[-t.w / 2 + 0.14, t.h / 2 - 0.12]] }); it.tag = t; QA.track3d(t.card, { id: 'tag-' + name, important: () => it.g.visible }); return it; };
  const sep = (top, bot) => (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(0, 0, W, H); };
  const D = {
    // aerial caldera print: blue lake + island + cliffs + thin smoke (drawn, not a photo)
    caldera: (c, W, H) => { sep('#C9D6DE', '#7FA3B5')(c, W, H);
      c.fillStyle = '#5E7A52'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, H * 0.72); c.quadraticCurveTo(W * 0.3, H * 0.55, W * 0.5, H * 0.62); c.quadraticCurveTo(W * 0.75, H * 0.55, W, H * 0.7); c.lineTo(W, H); c.fill();
      c.fillStyle = '#3E7CA6'; c.beginPath(); c.ellipse(W * 0.5, H * 0.62, W * 0.34, H * 0.16, 0, 0, TAU); c.fill();
      c.fillStyle = '#6E9A6E'; c.beginPath(); c.ellipse(W * 0.5, H * 0.60, W * 0.09, H * 0.045, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(236,240,235,0.8)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(W * (0.42 + i * 0.04), H * (0.16 + 0.01 * i), W * 0.05, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(28,26,23,0.7)'; c.font = `700 ${Math.round(H * 0.055)}px "Courier Prime"`; c.textAlign = 'left'; c.fillText('DANAU TOBA DARI ATAS', W * 0.05, H * 0.94); },
    // the whole mountain before the blast (for the before/after pair)
    before: (c, W, H) => { sep('#E1D5BA', '#9C8A6A')(c, W, H); c.fillStyle = '#4E4236'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, H * 0.86); c.lineTo(W * 0.42, H * 0.30); c.lineTo(W * 0.58, H * 0.30); c.lineTo(W, H * 0.88); c.lineTo(W, H); c.fill();
      c.fillStyle = 'rgba(236,240,235,0.9)'; c.beginPath(); c.moveTo(W * 0.42, H * 0.30); c.lineTo(W * 0.5, H * 0.22); c.lineTo(W * 0.58, H * 0.30); c.fill();
      c.fillStyle = 'rgba(28,26,23,0.7)'; c.font = `700 ${Math.round(H * 0.07)}px "Courier Prime"`; c.fillText('SEBELUM', W * 0.05, H * 0.14); },
    // the caldera with the lake after the collapse
    after: (c, W, H) => { sep('#DCCFB4', '#8E7C60')(c, W, H); c.fillStyle = '#3E342B'; c.beginPath(); c.moveTo(0, H); c.lineTo(W * 0.08, H * 0.78); c.lineTo(W * 0.3, H * 0.5); c.lineTo(W * 0.7, H * 0.5); c.lineTo(W * 0.92, H * 0.78); c.lineTo(W, H); c.fill();
      c.fillStyle = '#3E7CA6'; c.beginPath(); c.ellipse(W * 0.5, H * 0.56, W * 0.32, H * 0.09, 0, 0, TAU); c.fill();
      c.fillStyle = '#6E9A6E'; c.beginPath(); c.ellipse(W * 0.5, H * 0.55, W * 0.08, H * 0.03, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(28,26,23,0.7)'; c.font = `700 ${Math.round(H * 0.07)}px "Courier Prime"`; c.fillText('SESUDAH', W * 0.05, H * 0.14); },
    // ash column print
    ash: (c, W, H) => { sep('#D8C9AC', '#7E6C52')(c, W, H); for (let i = 0; i < 40; i++) { const a = i * 2.39, r = W * 0.05 + i * W * 0.007; c.fillStyle = `rgba(${70 + i},${62 + i},${56 + i},0.55)`; c.beginPath(); c.arc(W * 0.5 + Math.cos(a) * r * 0.9, H * 0.42 - i * H * 0.008 + Math.sin(a) * r * 0.5, W * 0.06 + i * W * 0.003, 0, TAU); c.fill(); }
      c.fillStyle = '#3A3028'; c.beginPath(); c.moveTo(0, H); c.lineTo(W * 0.4, H * 0.55); c.lineTo(W * 0.6, H * 0.55); c.lineTo(W, H); c.fill();
      c.fillStyle = 'rgba(28,26,23,0.7)'; c.font = `700 ${Math.round(H * 0.06)}px "Courier Prime"`; c.fillText('KOLOM ABU', W * 0.05, H * 0.94); },
    // caldera cross-section: mountain, magma chamber, collapsing roof, lake on top
    clip: (c, W, H) => { c.fillStyle = '#EEE8DA'; c.fillRect(0, 0, W, H); const gy = H * 0.42; c.fillStyle = '#DCD3BF'; c.fillRect(0, 0, W, gy);
      const B = ['#B59B78', '#9E8463', '#866E52', '#6E5A44']; B.forEach((col, i) => { c.fillStyle = col; c.fillRect(0, gy + i * (H - gy) / 4, W, (H - gy) / 4 + 1); });
      c.fillStyle = '#5F5348'; c.beginPath(); c.moveTo(W * 0.06, gy); c.lineTo(W * 0.4, H * 0.12); c.lineTo(W * 0.6, H * 0.12); c.lineTo(W * 0.94, gy); c.fill();
      c.fillStyle = '#2E2A25'; c.fillRect(W * 0.46, H * 0.12, W * 0.08, H * 0.69 - H * 0.12); c.beginPath(); c.ellipse(W * 0.5, H * 0.81, W * 0.36, H * 0.09, 0, 0, TAU); c.fill();
      c.fillStyle = '#E0482A'; c.beginPath(); c.ellipse(W * 0.5, H * 0.81, W * 0.30, H * 0.06, 0, 0, TAU); c.fill();
      c.fillStyle = '#3E7CA6'; c.beginPath(); c.ellipse(W * 0.5, H * 0.30, W * 0.34, H * 0.05, 0, 0, TAU); c.fill();
      c.strokeStyle = '#C8322A'; c.setLineDash([10, 7]); c.lineWidth = 4; c.beginPath(); c.moveTo(W * 0.08, H * 0.55); c.lineTo(W * 0.92, H * 0.55); c.stroke(); c.setLineDash([]);
      c.fillStyle = 'rgba(28,26,23,0.8)'; c.font = `700 ${Math.round(H * 0.035)}px "Courier Prime"`; c.textAlign = 'left'; c.fillText('FIG. 1  PENAMPANG KALDERA', W * 0.05, H * 0.05); c.fillText('GROUND', W * 0.68, gy + H * 0.055); c.fillText('KAMAR MAGMA', W * 0.05, H * 0.72); c.fillText('DANAU', W * 0.05, H * 0.28); },
    // schematic Sumatra locator: filled land, red Toba dot, dashed route
    mapSumatra: (c, W, H) => { c.fillStyle = '#EDE3C8'; c.fillRect(0, 0, W, H); c.fillStyle = '#C9BFA6'; c.fillRect(0, 0, W, H * 0.08);
      c.fillStyle = '#5F5348';
      c.save(); c.translate(W * 0.5, H * 0.52); c.rotate(-0.5); c.beginPath(); c.ellipse(0, 0, W * 0.16, H * 0.38, 0, 0, TAU); c.fill(); c.restore();
      c.fillStyle = '#5F5348'; c.beginPath(); c.ellipse(W * 0.82, H * 0.62, W * 0.05, H * 0.09, 0, 0, TAU); c.fill();
      c.fillStyle = '#C8322A'; c.beginPath(); c.arc(W * 0.52, H * 0.42, W * 0.028, 0, TAU); c.fill();
      c.strokeStyle = '#C8322A'; c.lineWidth = 3; c.beginPath(); c.arc(W * 0.52, H * 0.42, W * 0.06, 0, TAU); c.stroke();
      c.fillStyle = 'rgba(28,26,23,0.85)'; c.font = `700 ${Math.round(H * 0.06)}px "Courier Prime"`; c.textAlign = 'left'; c.fillText('SUMATRA', W * 0.05, H * 0.18); c.fillText('DANAU TOBA', W * 0.62, H * 0.40);
      c.font = `700 ${Math.round(H * 0.05)}px "Courier Prime"`; c.fillText('FIG. 2  SUMATRA', W * 0.05, H * 0.06); },
    // lake map with Samosir: filled blue lake, island, cliffs, thin smoke
    lakeMap: (c, W, H) => { sep('#C9D6DE', '#8FA9B8')(c, W, H);
      c.fillStyle = '#5E7A52'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, H * 0.68); c.quadraticCurveTo(W * 0.35, H * 0.5, W * 0.5, H * 0.58); c.quadraticCurveTo(W * 0.7, H * 0.5, W, H * 0.66); c.lineTo(W, H); c.fill();
      c.fillStyle = '#3E7CA6'; c.beginPath(); c.ellipse(W * 0.5, H * 0.58, W * 0.36, H * 0.17, 0, 0, TAU); c.fill();
      c.fillStyle = '#6E9A6E'; c.beginPath(); c.ellipse(W * 0.5, H * 0.56, W * 0.10, H * 0.05, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(28,26,23,0.8)'; c.font = `700 ${Math.round(H * 0.06)}px "Courier Prime"`; c.textAlign = 'left'; c.fillText('DANAU TOBA', W * 0.05, H * 0.12); c.fillText('SAMOSIR', W * 0.70, H * 0.14);
      c.font = `700 ${Math.round(H * 0.05)}px "Courier Prime"`; c.fillText('FIG. 3  PETA DANAU', W * 0.05, H * 0.06); },
    // world ash-route map: India as a peninsula triangle, Sumatra as a thin
    // sliver, no third landmass, no dashed route in the texture (the 3D
    // ribbon draws it progressively); labels clear of the route.
    worldMap: (c, W, H) => { c.fillStyle = '#EDE3C8'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#5F5348';
      c.beginPath(); c.moveTo(W * 0.18, H * 0.16); c.lineTo(W * 0.42, H * 0.16); c.lineTo(W * 0.30, H * 0.44); c.closePath(); c.fill();
      c.beginPath(); c.ellipse(W * 0.62, H * 0.62, W * 0.09, H * 0.22, -0.5, 0, TAU); c.fill();
      c.fillStyle = '#7FA3B5'; c.beginPath(); c.ellipse(W * 0.5, H * 0.55, W * 0.18, H * 0.10, 0, 0, TAU); c.fill();
      c.fillStyle = '#C8322A'; c.beginPath(); c.arc(W * 0.62, H * 0.62, W * 0.02, 0, TAU); c.fill(); c.beginPath(); c.arc(W * 0.30, H * 0.30, W * 0.02, 0, TAU); c.fill();
      c.fillStyle = 'rgba(28,26,23,0.85)'; c.font = `700 ${Math.round(H * 0.055)}px "Courier Prime"`; c.textAlign = 'left'; c.fillText('INDIA', W * 0.08, H * 0.55); c.fillText('SUMATRA', W * 0.55, H * 0.88);
      c.font = `700 ${Math.round(H * 0.05)}px "Courier Prime"`; c.fillText('FIG. 4  RUTE ABU', W * 0.05, H * 0.92); },
    // 3-step strip: eruption, collapse, filled with water
    steps: (c, W, H) => { c.fillStyle = '#1C1A17'; c.fillRect(0, 0, W, H); const fh = H / 4.2, fw = W * 0.74;
      for (let i = 0; i < 3; i++) { const y0 = H - (i + 1) * fh - H * 0.05, x0 = (W - fw) / 2; const g = c.createLinearGradient(0, y0, 0, y0 + fh * 0.9); g.addColorStop(0, '#DCD0B6'); g.addColorStop(1, '#8A7A60'); c.fillStyle = g; c.fillRect(x0, y0, fw, fh * 0.9);
        c.fillStyle = '#5F5348'; c.beginPath(); c.moveTo(x0, y0 + fh * 0.6); c.lineTo(x0 + fw * 0.45, y0 + fh * 0.12); c.lineTo(x0 + fw * 0.55, y0 + fh * 0.12); c.lineTo(x0 + fw, y0 + fh * 0.6); c.lineTo(x0 + fw, y0 + fh * 0.9); c.lineTo(x0, y0 + fh * 0.9); c.fill();
        if (i === 2) { c.fillStyle = '#3E7CA6'; c.fillRect(x0, y0 + fh * 0.45, fw, fh * 0.45); }
        c.fillStyle = '#E0482A'; c.fillRect(x0 + fw * 0.46, y0 + fh * 0.14, fw * 0.08, fh * (0.3 + i * 0.2));
        c.fillStyle = '#EDE3C8'; c.font = `700 ${Math.round(fh * 0.22)}px "Courier Prime"`; c.fillText(['1', '2', '3'][i], W * 0.05, y0 + fh * 0.5); } },
    // depth gauge: KEDALAMAN, LO/HI
    gauge: (c, W, H) => { c.fillStyle = '#EEE8DA'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1C1A17'; c.lineWidth = W * 0.02; c.beginPath(); c.arc(W / 2, H * 0.6, W * 0.38, Math.PI, TAU); c.stroke();
      for (let i = 0; i <= 8; i++) { const a = Math.PI + i / 8 * Math.PI; c.beginPath(); c.moveTo(W / 2 + Math.cos(a) * W * 0.3, H * 0.6 + Math.sin(a) * W * 0.3); c.lineTo(W / 2 + Math.cos(a) * W * 0.36, H * 0.6 + Math.sin(a) * W * 0.36); c.stroke(); }
      c.fillStyle = '#1C1A17'; c.font = `700 ${Math.round(H * 0.085)}px "Courier Prime"`; c.textAlign = 'center'; c.fillText('KEDALAMAN', W / 2, H * 0.86); c.fillText('0', W * 0.18, H * 0.7); c.fillText('505 M', W * 0.80, H * 0.7); },
  };
  Pr.item = {};
  { const f = (pts, col) => make.cutout(pts, col, { depth: 0.03, bevel: 0, mat: mat.panel(col) }), fl = (w, h) => { const p = []; for (let i = 0; i < 40; i++) { const th = i / 40 * TAU, y = -Math.cos(th) * h / 2, k = y > 0 ? Math.pow(1 - y / (h / 2), 0.75) : 1; p.push([Math.sin(th) * w / 2 * k, y + h * 0.1]); } return p; };
    const g = new THREE.Group(), parts = [[1.0, 1.3, pal.FIRE[0]], [0.7, 0.9, pal.FIRE[1]], [0.4, 0.5, pal.FIRE[2]]].map(([w, h, c], i) => { const m = f(fl(w, h), c); m.position.set(0, -0.2 + (1.3 - h) * 0.3, 0.035 * i); g.add(m); return m; });
    Pr.item.flame = item('flame', g, at.flame[0], at.flame[1], 0.04, { w: 1.1, h: 1.4, pins: [[0, -0.55]] }); Pr.flameParts = parts; }
  Pr.item.caseTag = tagItem('caseTag', 'CASE: DANAU TOBA', pal.RED, at.caseTag[0], at.caseTag[1], { hU: 0.2 });
  const ph = (name, w, h, draw, rot, o = {}) => { const p = make.photo(w, h, draw, { seed: name.length }); const it = item(name, p, ...(o.xz || at[name]).slice(0, 2), rot, Object.assign({ w: w + 0.24, h: h + 0.24, pins: [[0, h / 2]] }, o)); QA.track3d(p.children[0], { id: 'print-' + name, important: () => it.g.visible }); return it; };
  Pr.item.caldera = ph('caldera', 2.6, 1.9, D.caldera, -0.03, { xz: [0, -4.6] });
  Pr.item.question = tagItem('question', 'KENAPA DANAU INI BISA SEBESAR ITU?', null, at.question[0], at.question[1], { hU: 0.14 });
  Pr.item.clip = ph('clip', at.clip[2], at.clip[3], D.clip, 0.02, { pinC: '#E8D9B5' });
  Pr.item.magmaTag = tagItem('magmaTag', '2.800 KM KUBIK', pal.MAGMA, at.magmaTag[0], at.magmaTag[1]);
  Pr.item.mapSumatra = ph('mapSumatra', at.mapSumatra[2], at.mapSumatra[3], D.mapSumatra, 0.03);
  Pr.item.lakeMap = ph('lakeMap', at.lakeMap[2], at.lakeMap[3], D.lakeMap, -0.04);
  Pr.item.worldMap = ph('worldMap', at.worldMap[2], at.worldMap[3], D.worldMap, 0.04);
  Pr.item.microLoop1 = tagItem('microLoop1', 'BUKAN LETUSANNYA', pal.RED, at.microLoop1[0], at.microLoop1[1], { hU: 0.2 });
  Pr.item.microLoop2 = tagItem('microLoop2', 'LANGKAH KETIGA?', pal.RED, at.microLoop2[0], at.microLoop2[1], { hU: 0.2 });
  Pr.item.gauge = ph('gauge', at.gauge[2], at.gauge[3], D.gauge, 0.04);

  // ================================================================ the 3D hero: volcano mound (whole + collapsed), water, Samosir island
  const moundGeo = (crater) => ({ radius: (y) => 2.2 * (1 - (y / 2.6) * 0.72), H: 2.6, bands: [0, 0.34, 0.58, 0.76, 0.88, 1], crater, half: 'full', colors: pal.CONE, segs: 48 });
  {
    const whole = make.mound(moundGeo(null)), collapsed = make.mound(moundGeo({ r: 0.55, d: 0.6 }));
    const mg = grp(at.mound[0], Y, at.mound[1]); mg.add(whole.g, collapsed.g); add(mg);
    whole.g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    collapsed.g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    Pr.moundWhole = { g: whole.g, set(u) { whole.g.visible = u > 0.001; setOp(whole.g, u); } };
    Pr.moundCollapsed = { g: collapsed.g, set(u) { collapsed.g.visible = u > 0.001; setOp(collapsed.g, u); } };
    // rising water disc inside the collapsed crater (blue, translucent, lit from the mood)
    const wdisc = make.disc(1.5, 1.5, '#3E7CA6', { depth: 0.04, mat: mat.lit('#3E7CA6', 0.12) });
    wdisc.rotation.x = -Math.PI / 2; const wg = grp(at.mound[0], Y + 1.1, at.mound[1]); wg.add(wdisc); add(wg);
    Pr.water = { g: wg, set(u, lift) { wg.visible = u > 0.001; const s = Math.max(1e-3, u); wdisc.scale.set(s, s, 1); wg.position.y = Y + 1.1 + (lift || 0) * 0.9; setOp(wg, u); } };
    // Samosir island: small pop-up mound on the lake map
    const isl = make.mound({ radius: (y) => 0.6 * (1 - (y / 0.5) * 0.6), H: 0.5, bands: [0, 0.5, 1], crater: null, half: 'full', colors: ['#6E9A6E', '#8C9A6E'], segs: 32 });
    const ig = grp(at.lakeMap[0], Y, at.lakeMap[1]); ig.add(isl.g); add(ig);
    Pr.island = { g: ig, set(u) { ig.visible = u > 0.001; const k = eOut(cl(u), 2); ig.scale.setScalar(Math.max(1e-3, k)); ig.position.y = Y + 0.3 * (1 - k); } };
  }
  // 1.000X comparison bars (St. Helens short grey vs Toba tall magma red)
  {
    const bg = grp(at.bars[0], Y, at.bars[1]); add(bg);
    const mkBar = (x, h, col, lit) => { const m = make.card(0.55, h, col, { depth: 0.08, mat: lit ? mat.lit(col, 0.3) : mat.paper(col) }); m.position.set(x, h / 2, 0); bg.add(m); return m; };
    const b1 = mkBar(-0.55, 0.5, pal.GREY), b2 = mkBar(0.55, 2.0, pal.MAGMA, true);
    // labels ride on the bar tops as flags facing the camera. The old flat
    // tags sat at y=-0.35 in this unrotated group, i.e. UNDER the board, so
    // they were never visible. Flags also dodge the width problem (tags are
    // ~2 units wide, the bars only 1.1 apart, so flat tags would overlap).
    // hU 0.13 + ride offset 0.30 keep both flags inside the portrait frame
    // (measured: frame top ~y2.5, left ~x-4.1 at the 18s camera).
    const t1 = make.tag('ST. HELENS 1X', { hU: 0.13, dot: pal.GREY }); t1.g.position.set(-0.55, 0.8, 0.06); bg.add(t1.g);
    const t2 = make.tag('TOBA 1.000X', { hU: 0.13, dot: pal.MAGMA }); t2.g.position.set(0.55, 2.3, 0.06); bg.add(t2.g);
    Pr.bars = { g: bg, set(u1, u2) { bg.visible = u1 > 0.001 || u2 > 0.001; const s1 = Math.max(1e-3, eOut(cl(u1), 2)), s2 = Math.max(1e-3, back(cl(u2), 1.4)); b1.scale.y = s1; b1.position.y = 0.5 * (1 - s1); b2.scale.y = s2; b2.position.y = 2.0 * (1 - s2) * 0.5; t1.g.visible = u1 > 0.5; t2.g.visible = u2 > 0.5; t1.g.position.y = 0.5 * s1 + 0.30; t2.g.position.y = 2.0 * s2 + 0.30; } };
  }
  // 3 answer chips
  {
    Pr.chips = [at.chip1, at.chip2, at.chip3].map(([x, z], i) => {
      const t = make.tag(['LETUSAN RAKSASA', 'KAWAH RUNTUH', 'AIR MENGISINYA'][i], { hU: 0.22, dot: i === 2 ? '#3E7CA6' : pal.MAGMA });
      const g = grp(x, Y + 0.1, z); g.add(t.g); add(g); return { g, tag: t, set(u) { g.visible = u > 0.001; const k = fx.popIn(1, 0, 0.35) * 0 + eOut(cl(u), 2); g.scale.setScalar(Math.max(1e-3, k)); setOp(g, cl(u * 2)); } };
    });
  }
  // magma roof: the layer that falls when "atapnya ambruk"
  {
    const roof = make.cutout([[-1.1, 0.12], [1.1, 0.12], [1.0, -0.12], [-1.0, -0.12]], '#6E5A44', { depth: 0.05, bevel: 0, mat: mat.panel('#6E5A44') });
    const rg = grp(at.clip[0], Y + 0.4, at.clip[1] - 0.4); rg.add(roof); add(rg);
    Pr.roof = { g: rg, set(u) { rg.visible = u > 0.001 && u < 0.999; const k = eIO(cl(u)); rg.position.y = Y + 0.4 - 0.35 * k; rg.rotation.z = 0.15 * k; setOp(rg, 1 - P(k, 0.8, 0.2)); } };
  }

  // ================================================================ the story pieces on the clipping
  { // rock scraps on the chamber -> curl into the red pool
    const rr = E.rng(5), g = grp(at.pool[0], Y + 0.05, at.pool[1]); add(g);
    const RK = [[-0.5, 0.05], [-0.2, -0.08], [0.15, 0.06], [0.45, -0.04], [0.0, 0.1]].map(([x, z], i) => { const pts = []; for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; pts.push([Math.cos(a) * 0.16 * (0.7 + 0.5 * rr()), Math.sin(a) * 0.12 * (0.7 + 0.5 * rr())]); }
      const m = make.cutout(pts, pal.GREYS[i % 3], { depth: 0.03, bevel: 0, mat: mat.panel(pal.GREYS[i % 3]) }); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.02 * i, z); g.add(m); return m; });
    Pr.rocks = { g, set(u, t) { g.visible = u < 1; RK.forEach((m, i) => { const k = eIO(cl(u * 1.3 - i * 0.07)); m.scale.set(1 - 0.5 * k, 1 - 0.5 * k, 1); m.rotation.z = k * 2.4 * (i % 2 ? 1 : -1); m.material[0].color.copy(C(pal.GREYS[i % 3])).lerp(C(pal.MAGMA), k); m.position.x = lerp([-0.5, -0.2, 0.15, 0.45, 0][i], 0, k * 0.6) + fx.jit(t, i) * 0.02 * (u > 0 && u < 1); setOp(m, 1 - P(u, 0.85, 0.15)); }); } };
    const pool = make.disc(1.05, 0.26, pal.MAGMA, { depth: 0.03, mat: mat.lit(pal.MAGMA, 0.35) }); const h = flat(at.pool[0], at.pool[1], 0.05); h.f.add(pool); add(h.g);
    Pr.pool = { g: h.g, set(u, t) { h.g.visible = u > 0.01; const j = fx.jit(t, 9) * 0.015; pool.scale.set(Math.max(1e-3, u) * (1 + j), Math.max(1e-3, u), 1); } };
  }
  Pr.dots = []; for (let i = 0; i < 20; i++) { const m = make.bead(1, mat.gas(0.35)); m.rotation.x = -Math.PI / 2; add(m); Pr.dots.push({ m, set(x, z, r, op = 1, lift = 0) { m.visible = r > 0.003 && op > 0.01; m.position.set(x, Y + 0.09 + lift, z); m.scale.setScalar(Math.max(1e-3, r)); setOp(m, op); } }); }
  Pr.DR = 0.11;
  { // magnifying glass
    const g = grp(); add(g); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.06, 12, 48), mat.plastic('#2B2724')); ring.rotation.x = Math.PI / 2; g.add(ring);
    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.6, 40), new THREE.MeshStandardMaterial({ color: C('#EAF4F4'), transparent: true, opacity: 0.16, roughness: 0.05 })); glass.rotation.x = -Math.PI / 2; g.add(glass);
    const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.7, 14), mat.plastic('#5A3A22')); hd.rotation.z = Math.PI / 2; hd.position.set(1.2, 0, 0.0); hd.rotation.y = -0.5; hd.position.set(0.93, 0, 0.44); g.add(hd);
    const sh = make.softShadow(1.6, 1.6, 0.25); sh.rotation.x = -Math.PI / 2; sh.position.set(0.15, -0.55, 0.1); g.add(sh);
    Pr.lens = { g, set(x, z, h) { g.visible = true; g.position.set(x, Y + 0.1 + h, z); } };
  }
  { // depth gauge needle
    const [gx, gz, gw, gh] = at.gauge, ng = grp(gx, Y + 0.075, gz + gh * 0.1); add(ng); const nd = new THREE.Mesh(new THREE.PlaneGeometry(0.035, gw * 0.34), mat.flat(pal.INK, 1)); nd.rotation.x = -Math.PI / 2; nd.position.z = -gw * 0.17; const piv = grp(); piv.add(nd); ng.add(piv);
    Pr.needle = { g: ng, set(a) { piv.rotation.y = -a; } };
  }
  { // torn newsprint scraps (burst on "meledak" and "ambruk")
    const rd = E.rng(19); Pr.scraps = []; for (let i = 0; i < 9; i++) { const s = make.strip(0.5 + rd() * 0.5, 0.24 + rd() * 0.12, i % 3 ? '#E8E2D2' : '#D8D2C4', 30 + i); const g = grp(); g.add(s); add(g); Pr.scraps.push({ g, s, a: i / 9 * TAU + rd() * 0.4, r: 1.6 + rd() * 1.6, h: 1.2 + rd() * 1.2, sp: (rd() - 0.5) * 8 }); }
  }
  { // rubber stamps (red ink, slammed)
    const stamp = (text, w, h, rot) => { const t = tex(Math.round(w * 200), Math.round(h * 200), (x) => { const W = x.canvas.width, H = x.canvas.height; x.strokeStyle = '#B2241C'; x.lineWidth = H * 0.08; x.strokeRect(H * 0.06, H * 0.06, W - H * 0.12, H - H * 0.12);
        x.fillStyle = '#B2241C'; x.font = `700 ${Math.min(Math.round(H * 0.5), Math.floor((W - H * 0.24) / (text.length * 0.68)))}px "Courier Prime"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, W / 2, H * 0.54); const r = E.rng(text.length); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(0,0,0,${0.5 * r()})`; x.fillRect(r() * W, r() * H, 3, 3); } });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.renderOrder = 3; const g = grp(); g.add(m); m.rotation.set(-Math.PI / 2, 0, rot); add(g);
      QA.track3d(m, { id: 'stamp-' + text.toLowerCase().replace(/\s/g, '-'), important: () => g.visible });
      return { g, m, set(x, z, u) { g.visible = u > 0; if (!g.visible) return; const k = cl(u / 0.35); g.position.set(x, Y + 0.16 + 0.6 * (1 - k), z); g.scale.setScalar(lerp(1.5, 1, eOut(k, 2))); m.material.opacity = cl(k * 1.5) * 0.92; } }; };
    Pr.stamp = { manusia: stamp('MANUSIA BERTAHAN', 2.1, 0.44, -0.06), bukan: stamp('BUKAN DANAU BIASA', 2.1, 0.44, 0.08) };
  }
  { // red pen circle around Samosir on the lake map
    const pts = []; for (let i = 0; i <= 40; i++) { const a = -0.6 + i / 40 * (TAU + 0.5); pts.push([Math.cos(a) * 0.36 * (1 + 0.04 * Math.sin(a * 3)), Math.sin(a) * 0.3]); }
    const g = grp(at.hero[0], Y + 0.13, at.hero[1]); g.rotation.x = -Math.PI / 2; add(g); const m = make.ribbon(pts, 0.05, pal.RED, { mat: mat.flat(pal.RED, 0.95) }); g.add(m);
    Pr.circle = { g, set(u) { g.visible = u > 0.001; m.set(u); } };
  }
  { // ash route ribbon on the world map (drawn progressively)
    const g = grp(at.worldMap[0], Y + 0.13, at.worldMap[1]); g.rotation.x = -Math.PI / 2; add(g);
    const m = make.ribbon([[-0.9, 0.5], [-0.3, 0.1], [0.5, -0.35], [0.9, -0.6]], 0.06, pal.RED, { mat: mat.flat(pal.RED, 0.95) }); g.add(m);
    Pr.route = { g, set(u) { g.visible = u > 0.001; m.set(u); } };
  }
  { // rain: thin blue strips falling onto the crater (looped by time, faded by u)
    const g = grp(at.clip[0], Y, at.clip[1]); add(g); const strips = [];
    for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 0.5), mat.flat('#3E7CA6', 0.75)); m.position.set(-1.3 + i * 0.2, 0.8, 0); g.add(m); strips.push(m); }
    Pr.rain = { g, set(u, t) { g.visible = u > 0.001; strips.forEach((m, i) => { const ph = (t * 1.6 + i * 0.37) % 1; m.position.y = 1.5 - ph * 1.4; m.material.opacity = 0.75 * u * (ph < 0.9 ? 1 : 0); }); } };
  }
  { // red X crossing out "HAMPIR PUNAH?" (two ribbons drawn in sequence)
    const g = grp(at.hampir[0], Y + 0.13, at.hampir[1]); g.rotation.x = -Math.PI / 2; add(g);
    const m1 = make.ribbon([[-0.9, 0.5], [0.9, -0.5]], 0.06, pal.RED, { mat: mat.flat(pal.RED, 0.95) }); g.add(m1);
    const m2 = make.ribbon([[-0.9, -0.5], [0.9, 0.5]], 0.06, pal.RED, { mat: mat.flat(pal.RED, 0.95) }); g.add(m2);
    Pr.crossX = { g, set(u) { g.visible = u > 0.001; m1.set(cl(u * 2)); m2.set(cl(u * 2 - 1)); } };
  }
  Pr.string = {
    s1: string([0, -7.6], [0, -5.6]), s2: string([1.8, -3.4], [2.6, -3.0]), s3: string([0.05, 3.3], [0.0, 3.7]),
    s4: string([-2.2, 1.25], [-2.6, -0.6]), s5: string([0.9, 3.4], [2.6, 2.85]), s6: string([-0.9, 3.7], [-2.6, 5.6]),
    s7: string([0.9, 3.7], [3.04, 6.28]), s8: string([-3.6, 6.4], [0, 7.05]), s9: string([-1.6, 8.6], [0, 8.2]), s10: string([1.6, 8.6], [2.9, 8.2]),
  };

  // ================================================================ wordmark INFOIN (ransom letters, the dot is the O)
  {
    const HU = L.markH, word = ['I', 'N', 'F', 'O', 'I', 'N'], gap = HU * 0.04;
    const ring = make.letter('O', HU, pal.GAS, 800), og = grp(); og.add(ring); og.rotation.x = -Math.PI / 2; add(og);
    const meshes = word.map((ch) => (ch === 'O' ? null : make.letter(ch, HU, pal.INK, 800))), ws = word.map((ch, i) => (ch === 'O' ? ring.userData.w : meshes[i].userData.w));
    const tot = ws.reduce((a, b) => a + b, 0) + gap * (word.length - 1); let cx = -tot / 2; const xs = ws.map((w) => { const c = cx + w / 2; cx += w + gap; return c; });
    const CY = 0.38 + 0.035, mg = grp(0, CY, HU * 0.36); mg.rotation.x = -Math.PI / 2; add(mg); const tiles = [];
    meshes.forEach((m, i) => { if (!m) return; const lg = grp(xs[i], 0, 0); lg.add(m); mg.add(lg); tiles.push([lg, i]); });
    Pr.mark = { g: mg, oPos() { return [xs[3], CY, HU * 0.36 - HU * 0.36 * 0.98]; }, HU,
      ring(u) { og.visible = u > 0.001; og.position.set(xs[3], CY + 0.004, HU * 0.36); ring.material.opacity = u; og.scale.setScalar(lerp(0.7, 1, eOut(u, 2))); },
      set(t, t0) { mg.visible = t >= t0; if (!mg.visible) return; tiles.forEach(([lg, i]) => { const u = P(t, t0 + i * 0.06, 0.32), k = eOut(u, 3); lg.scale.setScalar(Math.max(1e-3, lerp(1.4, 1, k))); lg.position.z = 0.3 * (1 - k); lg.rotation.z = 0.2 * (1 - k) * (i % 2 ? 1 : -1); setOp(lg, cl(u * 3)); }); } };
    QA.track3d(mg, { id: 'wordmark', important: () => mg.visible });
  }

  // ================================================================ depth: loose prints in the background layer, a torn strip past the lens on the pull-out
  E.layers({ bg: BGP });
  { const s = make.strip(0.9, 0.22, '#E8E2D2', 61); scene.add(s); E.passBy(s, { t: [58.2, 58.6], depth: 0.4, from: -1.4, to: 1.5, y: 0.5 }); }

  { // torn CTA sheet that slides over the board for the closing question
    const sh = make.sheet(7.2, 2.6, pal.SHEET, 11); const h = flat(0, 2.2, 0.2); h.f.add(sh); add(h.g);
    const tag = make.tag('KAMU PERNAH', { hU: 0.22 }); const tg = grp(0, Y + 0.37, 1.6); tg.rotation.x = -Math.PI / 2; tg.add(tag.g); add(tg);
    const tag2 = make.tag('KE DANAU TOBA?', { hU: 0.22 }); const tg2 = grp(0, Y + 0.37, 2.5); tg2.rotation.x = -Math.PI / 2; tg2.add(tag2.g); add(tg2);
    Pr.ctaSheet = { g: h.g, set(u) { const k = eIO(cl(u)); h.g.visible = u > 0.001; h.g.position.set(0, Y + 0.2 + 3.2 * (1 - k), 2.2); tg.visible = u > 0.6; tg2.visible = u > 0.6; } };
  }

  Pr.reset = () => { RESET.forEach((o) => { o.visible = false; }); };
  return Pr;
};
