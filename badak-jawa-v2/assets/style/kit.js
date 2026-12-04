/* Editorial Collage - style kit (TechOver style pack #14).
 *
 * window.STYLE.setup(E, THREE) is called ONCE at the top of E.build. It lights a paper collage on an archival map board
 * with a soft, even copy-stand light (short soft shadows so every cut-out lifts off the page) and returns
 * { pal, mat, make, fx } used by every scene. Scenes never write colours or materials by hand.
 *
 * The look: a documentary explainer made by hand. Solid things are matte photo prints cut out with scissors (a white
 * paper border shows on every cut edge), labels are typed on paper strips, sheets have torn edges, smoke is torn
 * newsprint, the gas is a highlighter-yellow sticker dot. Paper cut-outs move with a slight stop-motion jitter.
 *
 *   pal   colour tokens (hex). pal.GAS (highlighter yellow) is the single accent: the gas, and nothing else.
 *   mat   material factories. Every call returns a NEW material (setOp stores opacity per material).
 *   make  object helpers: photo mounds, morphing bodies, ribbons, newsprint puffs, sticker beads, typed tags, gauges,
 *         torn sheets, ransom-note letters, photo prints, tape.
 *   fx    motion helpers: spring, popIn, tremble, slide, jit (stepped stop-motion jitter, 8 fps).
 *   cine  STYLE.cine: neutral copy-stand light, cool under the ground, warm on the answer.
 *
 * Everything is a pure function of t (seek-safe). No Math.random: use E.rng(seed). All imagery is drawn locally.
 */
(function () {
  const PAL = {
    CANVAS: '#E9E2D0',    // archival board / newsprint (DOM backdrop)
    CANVAS2: '#D9D0BA',
    DOT: '#CFC5AE',
    CARD: '#FBF8F1',      // white paper: tags, strips, photo borders
    CARD2: '#F1EBDD',
    LINE: '#D8CFBC',
    SHEET: '#F3EEE2',     // the torn sheet of Full beats
    TOP: '#8C9A6E',       // grass print on the top of the ground
    INK: '#1C1A17',       // type, outlines, the wordmark
    MUTED: '#6B655B',
    GREY: '#A29C90',      // "not this"
    ASH: '#5E5B56',
    SKY: '#E9E2D0',
    SMOKE: ['#E4DFD4', '#CFC9BD', '#B9B3A7'],
    GREYS: ['#8F8A82', '#A8A398', '#C2BDB2'],
    VOIDC: '#2E2A25',     // chamber wall / conduit (dark print)
    PLUG: '#4A2A1E',      // cooled thick magma plug
    CAGE: '#1C1A17',
    RED: '#C8322A',       // annotation pencil
    TILE: ['#FBF8F1', '#E8D9B5', '#D8D2C4', '#C9BFA6'],   // paper scraps
    ROCK: ['#B59B78', '#9E8463', '#866E52', '#6E5A44', '#584737'],   // strata: sepia photo prints, darker = deeper
    CONE: ['#5F5348', '#6E6052', '#7D6D5D', '#8C7B68', '#9B8A75'],   // volcano: basalt photo strips base → top
    MAGMA: '#E0482A', MAGMA_HI: '#FF7342', MAGMA_LO: '#A5321E',      // runny = HI, thick = LO
    LAVA: '#EC5A2C',
    GLASS: '#CFDAD8',
    SODA: '#7A4A2A',
    CAP: '#C8322A',
    FIRE: ['#D8432A', '#EE8A2A', '#F2C643'],
    GAS: '#FFD60A',       // ACCENT - the gas only (highlighter yellow)
    GAS_HI: '#FFE866',
    SEL: 'rgba(255,214,10,0.18)',
  };

  const R_PX = 4;        // one corner radius for every DOM / canvas component in this style (px at 1080 wide)
  const FONT = '"Courier Prime", monospace';

  /**
   * DOM cursor + drag selection that follow 3D anchors (E.project). Needs a layer #ui in the composition.
   *   ui.cursor(path)   path(t) → null | { x, y, down } in px (use ui.at(vec3) to project). One cursor per film.
   *   ui.select(id, f)  f(t) → null | { x0, y0, x1, y1, a } - a blue rectangle with white handles (a = opacity).
   * Both are drawn in E.post every frame (seek-safe: pure functions of t).
   */
  function makeUI(E) {
    const L = document.getElementById('ui'); if (!L) return { cursor() {}, select() {}, at: () => [0, 0] };
    const cur = document.createElement('div'); cur.className = 'ui-cur'; cur.innerHTML = '<svg viewBox="0 0 28 34" width="44" height="54"><path d="M3 2 L3 27 L9.5 21 L14 31.5 L18.5 29.5 L14.2 19.6 L23 19.6 Z" fill="#0F172A" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/></svg>'; L.appendChild(cur);
    const sels = []; let path = null;
    E.post((t) => {
      const c = path ? path(t) : null; cur.style.opacity = c ? (c.a == null ? 1 : c.a) : 0;
      if (c) cur.style.transform = `translate(${(c.x - 6).toFixed(1)}px, ${(c.y - 4).toFixed(1)}px) scale(${c.down ? 0.86 : 1})`;
      sels.forEach(([el, f]) => { const r = f(t); if (!r || r.a <= 0.003) { el.style.opacity = 0; return; }
        const x = Math.min(r.x0, r.x1), y = Math.min(r.y0, r.y1), w = Math.abs(r.x1 - r.x0), h = Math.abs(r.y1 - r.y0);
        Object.assign(el.style, { opacity: r.a, left: x.toFixed(1) + 'px', top: y.toFixed(1) + 'px', width: w.toFixed(1) + 'px', height: h.toFixed(1) + 'px' }); });
    });
    return {
      at: (v) => E.project(v),
      cursor(p) { path = p; },
      select(id, f) { const el = document.createElement('div'); el.className = 'ui-sel'; el.innerHTML = '<i></i><i></i><i></i><i></i>'; L.insertBefore(el, cur); sels.push([el, f]); return el; },
    };
  }

  window.STYLE = {
    id: 'collage',
    PAL,
    // cinematography defaults (references/cinematography.md): neutral copy-stand light; the style's own key stays on, so the rig is calibrated down
    cine: {
      rig: { gain: 0.5, others: 0.6 },
      light: 'studio', grade: { temp: 0.06, sat: 1.04 },
      fog: { color: '#E9E2D0', near: 3, far: 9, mix: 0.12 },
      gradeDom: '#bg', parallax: { dom: [['#bg', 0.1]] },
      spot: { dimColor: '#2A2F3A', k: 3400, dim: 0.22, warm: 0.3 },
      glide: { drift: 0.01, period: 8 },
      moods: {
        base:     { light: 'studio', grade: { temp: 0.06, sat: 1.1, contrast: 1.04 }, fog: { k: 5000 } },                               // the copy stand
        focus:    { light: { preset: 'cool', ambient: { int: 0.8 } }, grade: { temp: -0.12, sat: 1.14, contrast: 1.05 }, fog: { k: 8500 } },   // under the ground: cool archive, the spot keeps the subject warm
        sheet:    { light: 'studio', grade: { temp: 0.04, sat: 1.02 }, fog: { k: 5200 } },                               // flat torn sheet
        pressure: { light: 'drama', grade: { temp: 0.02, sat: 1.05, contrast: 1.1 }, fog: { k: 5500 } },
        blast:    { light: 'golden', grade: { temp: 0.36, sat: 1.1, contrast: 1.04 }, fog: { k: 3000 } },
        answer:   { light: 'warm', grade: { temp: 0.14, sat: 1.05 }, fog: { k: 3800 } },
      },
      '16x9': { parallax: { dom: [['#bg', 0.14]] } },
    },
    setup(E, THREE) {
      const { scene, renderer, C, ENV, P, eOut, eIO, back, cl, lerp } = E;


      // ------------------------------------------------------------ light: a soft, even copy-stand light from above-left; short soft shadows lift every cut-out
      scene.children.filter((o) => o.isLight).forEach((l) => (l.intensity *= 0.25));
      scene.add(new THREE.HemisphereLight(C('#FFF8EC'), C('#B8AE98'), 0.75));
      const key = new THREE.DirectionalLight(C('#FFF3E2'), 0.95);
      key.position.set(-8, 16, 18); key.target.position.set(4, -1, -2); scene.add(key, key.target);
      key.castShadow = true; key.shadow.mapSize.set(4096, 4096);
      Object.assign(key.shadow.camera, { left: -24, right: 30, top: 20, bottom: -16, near: 1, far: 90 });
      key.shadow.camera.updateProjectionMatrix(); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 6;
      const fill = new THREE.DirectionalLight(C('#E8EEF5'), 0.25); fill.position.set(12, 6, 14); scene.add(fill);
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
      E.on(() => { renderer.shadowMap.needsUpdate = true; });
      scene.fog = new THREE.Fog(C(PAL.CANVAS), 40, 120);
      const DOF = { slices: [[1.9, null, 5], [1.4, 1.9, 2], [0.7, 1.4, 0], [null, 0.7, 4]] };
      E.dof = DOF;

      const lighten = (hex, k) => '#' + new THREE.Color(hex).lerp(new THREE.Color('#ffffff'), k).getHexString();
      const darken = (hex, k) => '#' + new THREE.Color(hex).lerp(new THREE.Color('#000000'), k).getHexString();
      // ------------------------------------------------------------ textures: soft contact shadow, glow
      const softT = E.canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,0.7)'); g.addColorStop(0.6, 'rgba(0,0,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
      const glowT = E.canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
      /** procedural surface (deterministic): base fill, then octaves of soft blotches (lighter + darker), then fine speckle.
       *  o = { base, oct: [[radiusPx, count, alpha], ...], speck: [count, alpha], tint: [light, dark], streak: fn(x, size) } */
      const surf = (seed, size, o) => { const t = E.canvasTex(size, size, (x) => { const r = E.rng(seed); x.fillStyle = o.base; x.fillRect(0, 0, size, size);
        (o.oct || []).forEach(([rad, n, a]) => { for (let i = 0; i < n; i++) { const cx = r() * size, cy = r() * size, rr = rad * (0.5 + r()), lite = r() < 0.5;
          const g = x.createRadialGradient(cx, cy, 0, cx, cy, rr), c = lite ? (o.tint ? o.tint[0] : '255,255,255') : (o.tint ? o.tint[1] : '0,0,0');
          g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g;
          for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) { if (Math.abs(cx + dx - size / 2) > size / 2 + rr || Math.abs(cy + dy - size / 2) > size / 2 + rr) continue; x.save(); x.translate(dx, dy); x.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); x.restore(); } } });
        if (o.streak) o.streak(x, size, r);
        if (o.speck) { const [n, a] = o.speck; for (let i = 0; i < n; i++) { x.fillStyle = r() < 0.5 ? `rgba(255,255,255,${a * r()})` : `rgba(0,0,0,${a * r()})`; const s = 1 + r() * 2.2; x.fillRect(r() * size, r() * size, s, s); } } });
        t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

      const SERIF = "'DM Serif Display', serif";
      // matte photo print: soft tonal mottling + halftone-ish grain (light grey so the print colour multiplies through)
      const photoT = surf(41, 256, { base: '#E4E4E4', oct: [[34, 50, 0.1], [9, 380, 0.07]], speck: [5200, 0.22] }); photoT.repeat.set(0.7, 0.7);
      // white paper: fibre + a few flecks
      const paperT = surf(23, 256, { base: '#F4F4F4', oct: [[14, 160, 0.035]], speck: [1600, 0.1] }); paperT.repeat.set(2, 2);
      // newsprint: columns of tiny grey type lines (smoke and ash are torn newspaper)
      const newsT = E.canvasTex(256, 256, (x) => { const r = E.rng(13); x.fillStyle = '#EDEDED'; x.fillRect(0, 0, 256, 256); x.fillStyle = 'rgba(40,40,40,0.28)';
        for (let col = 0; col < 3; col++) for (let ln = 0; ln < 30; ln++) { const w = 70 - (r() < 0.12 ? 30 * r() : 4 * r()); x.fillRect(8 + col * 84, 6 + ln * 8.4, w, 3); } });
      newsT.wrapS = newsT.wrapT = THREE.RepeatWrapping; newsT.repeat.set(1.5, 1.5);
      // ransom-note scraps for letters: [paper, ink]; one counter keeps the sequence deterministic
      const SCRAPS = [[PAL.CARD, PAL.INK], [PAL.INK, PAL.CARD], ['#E8D9B5', PAL.INK], [PAL.RED, PAL.CARD], ['#D8D2C4', PAL.INK]]; let LETN = 0;

      // ------------------------------------------------------------ materials (new instance per call)

      const mat = {
        /** matte photo print - every solid prop (strata, volcano rings, rocks) */
        ui: (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: C(color), map: photoT, roughness: 0.92, metalness: 0, envMap: ENV, envMapIntensity: 0.15, transparent: true }, o)),
        /** white paper / card: tags, gauge, torn sheet, strips (matte) */
        panel: (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: C(color), map: paperT, roughness: 0.95, metalness: 0, envMap: ENV, envMapIntensity: 0.12, transparent: true }, o)),
        /** the cut edge of every print: the pale paper core shows (the print colour, washed toward white) */
        edge: (color = '#F7F3EA') => new THREE.MeshStandardMaterial({ color: C(lighten(color, 0.45)), map: paperT, roughness: 0.95, metalness: 0, transparent: true }),
        /** hot matter: a saturated print with a little glow (magma, lava) */
        lit: (color, k = 0.35) => new THREE.MeshStandardMaterial({ color: C(color), map: photoT, emissive: C(color), emissiveIntensity: k, roughness: 0.75, metalness: 0, transparent: true }),
        /** the accent: gas. A highlighter-yellow sticker */
        gas: (k = 0.3) => new THREE.MeshStandardMaterial({ color: C(PAL.GAS), emissive: C(PAL.GAS), emissiveIntensity: k, roughness: 0.55, metalness: 0, transparent: true }),
        /** glossy photo paper: the cap, a few pins */
        plastic: (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: C(color), roughness: 0.38, metalness: 0, envMap: ENV, envMapIntensity: 0.5, transparent: true }, o)),
        /** torn newsprint: smoke and ash */
        felt: (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: C(color), map: newsT, roughness: 1, metalness: 0, transparent: true }, o)),
        ink: (op = 0.12) => new THREE.LineBasicMaterial({ color: C(PAL.INK), transparent: true, opacity: op }),
        shadow: (op = 0.5) => new THREE.MeshBasicMaterial({ map: softT, transparent: true, depthWrite: false, opacity: op, polygonOffset: true, polygonOffsetFactor: -2 }),
        halo: (color, op = 0.6) => new THREE.MeshBasicMaterial({ map: glowT, color: C(color), transparent: true, depthWrite: false, opacity: op, blending: THREE.AdditiveBlending }),
        flat: (color, op = 1) => new THREE.MeshBasicMaterial({ color: C(color), transparent: true, opacity: op, depthWrite: false }),
        /** flames cut from a printed photo (userData.hot lets props cool them to grey) */
        fire: (color) => { const m = new THREE.MeshStandardMaterial({ color: C(color), map: photoT, emissive: C(color), emissiveIntensity: 0.3, roughness: 0.85, transparent: true }); m.userData.hot = true; return m; },
      };
      mat.paper = mat.ui;   // props written against the paper API keep working


      // ------------------------------------------------------------ geometry helpers
      const V2 = (x, y) => new THREE.Vector2(x, y);
      const shapeOf = (pts) => { const s = new THREE.Shape(); pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]))); s.closePath(); return s; };
      /** hand-cut wobble: radius jitter as a sum of slow sines (deterministic per seed) */
      const wob = (seed, amp) => { const r = E.rng(seed), a = [r(), r(), r()].map((v) => v * 6.28); return (th) => 1 + amp * (0.55 * Math.sin(3 * th + a[0]) + 0.3 * Math.sin(7 * th + a[1]) + 0.15 * Math.sin(13 * th + a[2])); };
      const extr = (shape, depth, bevel = 0.02) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 24 });
      const EDG = new Map();
      const creases = (m) => m;   // UI is clean: no crease lines
      const shade = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

      const make = {
        lighten, darken, shapeOf, wob,
        /** flat cut-out from a 2D point list (XY plane, facing +Z), thickness = card stock. Two materials: face + lighter cut edge. */
        cutout(pts, color, o = {}) {
          const g = extr(shapeOf(pts), o.depth || 0.06, o.bevel == null ? 0.01 : o.bevel);
          const m = shade(new THREE.Mesh(g, [o.mat || mat.paper(color), mat.edge(color)]));
          if (o.creases !== false) creases(m, 0.16);
          return m;
        },
        /** circle / ellipse cut-out with hand-cut wobble */
        disc(rx, ry, color, o = {}) {
          const w = wob(o.seed || 1, o.wobble == null ? 0 : o.wobble), n = 64, pts = [];
          for (let i = 0; i < n; i++) { const th = i / n * Math.PI * 2; pts.push([Math.cos(th) * rx * w(th), Math.sin(th) * ry * w(th)]); }
          return make.cutout(pts, color, o);
        },
        /** rectangle with the style radius (TOK.R) */
        card(w, h, color, o = {}) { const s = E.rrShape(w, h, Math.min(E.TOK.R, w / 2 - 0.001, h / 2 - 0.001)); const m = shade(new THREE.Mesh(extr(s, o.depth || 0.05, 0.008), [o.mat || mat.paper(color), mat.edge(color)])); if (o.creases !== false) creases(m, 0.14); return m; },
        /**
         * Mound: a smooth turned (lathe) paper hill cut into a few large strata, optionally with a crater notch.
         *   radius(y) → outer radius at height y (0 … H). bands = height fractions of the strata boundaries [0, …, 1].
         *   crater = { r: inner radius at the rim, d: depth } (only on the top band). half: 'back' (z ≤ 0, flat
         *   section face on z = 0), 'front' (z ≥ 0, face towards −z) or 'full'.
         * Each layer is a Group whose origin sits at its base (userData.y0 = rest height) so it can rise, rattle or fly.
         * Every band overhangs the one above by a 2 % lip, which draws the soft paper shadow line between strata.
         */
        mound({ radius, H, bands = [0, 0.34, 0.58, 0.76, 0.88, 1], crater = null, half = 'full', colors = PAL.CONE, segs = 48 }) {
          const g = new THREE.Group(), layers = [], N = bands.length - 1;
          for (let i = 0; i < N; i++) {
            const y0 = bands[i] * H, y1 = bands[i + 1] * H, top = i === N - 1, P = [];
            const K = Math.max(3, Math.round((y1 - y0) / H * 24));
            P.push([radius(y0) * 1.02, 0]);                                         // lip
            for (let k = 0; k <= K; k++) { const y = y0 + (y1 - y0) * k / K; P.push([radius(y), y - y0]); }
            if (top && crater) {                                                      // rim → crater wall → floor
              const rr = crater.r, d = crater.d, h = y1 - y0;
              for (let k = 1; k <= 6; k++) { const u = k / 6; P.push([rr + (rr * 0.55 - rr) * u, h - d * Math.sin(u * Math.PI / 2)]); }
              P.push([0.001, h - d]);
            } else P.push([0.001, y1 - y0]);
            const col = colors[Math.min(colors.length - 1, Math.round(i / Math.max(1, N - 1) * (colors.length - 1)))];
            const lg = new THREE.Group(); lg.position.y = y0; lg.userData.y0 = y0;
            const prof = [new THREE.Vector2(0.001, 0), ...P.map(([x, y]) => new THREE.Vector2(Math.max(0.001, x), y))];
            const ph0 = half === 'back' ? Math.PI / 2 : half === 'front' ? -Math.PI / 2 : 0, phL = half === 'full' ? Math.PI * 2 : Math.PI;
            const skin = shade(new THREE.Mesh(new THREE.LatheGeometry(prof, segs, ph0, phL), mat.paper(col))); lg.add(skin);
            if (half !== 'full') {                                                    // the section face (what the cutaway shows)
              const pts = P.map(([x, y]) => [x, y]).concat(P.slice().reverse().map(([x, y]) => [-x, y]));
              const cap = shade(new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(pts), 24), mat.paper(lighten(col, 0.04))));
              if (half === 'front') cap.rotation.y = Math.PI; cap.position.z = half === 'back' ? 0.002 : -0.002; lg.add(cap);
            }
            g.add(lg); layers.push(lg);
          }
          return { g, layers, th: H / N, bands };
        },
        /**
         * Contour stack: N horizontal paper slices whose radius follows profile(u) (u = 0 base → 1 top).
         * half: 'back' (z ≤ 0), 'front' (z ≥ 0) or 'full'. A 'back' stack shows its layered cut face on the z = 0 plane.
         * Returns { g, layers[] } - every layer is its own mesh so it can fold, fly or tint independently.
         */
        contour({ R, H, n = 9, profile = (u) => 1 - u, colors = PAL.CONE, half = 'full', seed = 3, wobble = 0.035, top = 0 }) {
          const g = new THREE.Group(), layers = [], th = H / n, w = wob(seed, wobble);
          for (let i = 0; i < n; i++) {
            const u = i / n, r = Math.max(top, R * profile(u)), pts = [];
            const a0 = half === 'back' ? 0 : half === 'front' ? Math.PI : 0, a1 = half === 'full' ? Math.PI * 2 : a0 + Math.PI, segs = half === 'full' ? 72 : 40;
            for (let k = 0; k <= segs; k++) { if (half === 'full' && k === segs) break; const a = a0 + (a1 - a0) * k / segs; const rr = r * (half === 'full' ? w(a) : (k === 0 || k === segs ? 1 : w(a))); pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
            const geo = extr(shapeOf(pts), th * 0.94, 0.006); geo.rotateX(-Math.PI / 2);   // footprint y → world −z, extrusion → +y
            const col = colors[Math.min(colors.length - 1, Math.floor(u * colors.length))];
            const m = shade(new THREE.Mesh(geo, [mat.paper(col), mat.edge(col)])); creases(m, 0.18);
            m.position.y = i * th; g.add(m); layers.push(m);
          }
          return { g, layers, th };
        },
        /**
         * Morphing cut-out: geometry is rebuilt from a point list (cached on a quantized key).
         * gen(params) → points (same count every call). set(params, key) rebuilds only when key changes.
         */
        morph(gen, color, o = {}) {
          const face = o.mat || mat.paper(color), side = mat.edge(color), cache = new Map();
          const m = shade(new THREE.Mesh(new THREE.BufferGeometry(), [face, side])); m.userData.face = face; m.userData.side = side;
          m.set = (params, key) => { if (m.userData.k === key) return; m.userData.k = key; let g = cache.get(key); if (!g) { g = extr(shapeOf(gen(params)), o.depth || 0.06, 0.01); cache.set(key, g); if (cache.size > 400) cache.delete(cache.keys().next().value); } m.geometry = g; };
          return m;
        },
        /** flat paper ribbon along a 2D path (XY), drawn on with set(u). For lava, rivers, guide lines. */
        ribbon(path2d, width, color, o = {}) {
          const curve = new THREE.CatmullRomCurve3(path2d.map((p) => new THREE.Vector3(p[0], p[1], 0))), N = 120, pos = [], idx = [];
          for (let i = 0; i <= N; i++) {
            const u = i / N, p = curve.getPointAt(u), tg = curve.getTangentAt(u), nx = -tg.y, ny = tg.x, ww = width * (o.taper ? lerp(1, 0.45, u) : 1) / 2;
            pos.push(p.x + nx * ww, p.y + ny * ww, 0, p.x - nx * ww, p.y - ny * ww, 0);
            if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
          }
          const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
          const uv = []; for (let i = 0; i <= N; i++) uv.push(i / N * 4, 0, i / N * 4, 1); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
          geo.setIndex(idx); geo.computeVertexNormals();
          const m = shade(new THREE.Mesh(geo, o.mat || mat.paper(color, { side: THREE.DoubleSide })));
          m.set = (u) => { geo.setDrawRange(0, Math.floor(cl(u) * N) * 6); m.visible = u > 0.001; };
          return m;
        },

        /** a torn-newsprint cloud: overlapping flat torn scraps, stacked in depth (smoke, ash). Returns { g, discs }. */
        puff(n, r, colors, seed = 9) {
          const g = new THREE.Group(), rr = E.rng(seed), discs = [];
          for (let i = 0; i < n; i++) {
            const a = rr() * Math.PI * 2, d = Math.sqrt(rr()) * r * 0.9, s = r * (0.42 + rr() * 0.4);
            const m = make.disc(s, s * 0.86, colors[i % colors.length], { seed: 40 + i + seed, wobble: 0.09, depth: 0.02, mat: mat.felt(colors[i % colors.length]) });
            m.rotation.z = rr() * 6.28; m.position.set(Math.cos(a) * d, Math.sin(a) * d * 0.7, i * 0.03); m.userData.home = m.position.clone(); m.userData.s = s; g.add(m); discs.push(m);
          }
          return { g, discs };
        },
        /** paper bead (sphere) */
        bead(r, material) { const geo = new THREE.CylinderGeometry(r, r, r * 0.16, 40); geo.rotateX(Math.PI / 2); const m = shade(new THREE.Mesh(geo, material));
          const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.97, r * 0.05, 6, 48), new THREE.MeshBasicMaterial({ color: C(PAL.INK), transparent: true, opacity: 0.55 })); rim.position.z = r * 0.09; m.add(rim); return m; },
        /** soft contact shadow lying in a plane (default XY, facing +Z) */
        softShadow(w, h, op = 0.45) { return new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat.shadow(op)); },
        halo(r, color, op = 0.6) { return new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), mat.halo(color, op)); },

        /**
         * UI chip: a white rounded card with a status dot and the label (Courier Prime), uniform padding from TOK. Faces +Z.
         * Returns { g, card, w, h, set(str) } - g is centred; the card casts a soft shadow on what is behind it.
         */
        tag(text, o = {}) {
          const hU = o.hU || 0.26, wt = o.weight || 600, pad = o.pad || E.TOK.PAD_S * 1.25, PX = 220, color = o.color || PAL.INK, bg = o.bg || PAL.CARD, dot = o.dot === undefined ? PAL.MUTED : o.dot;
          const font = (px) => `${wt} ${px}px ${FONT}`, mc = document.createElement('canvas').getContext('2d');
          mc.font = font(Math.round(hU * PX)); const dW = dot ? hU * 0.95 : 0;
          const tw = Math.max(o.minW || 0, mc.measureText(text).width / PX + dW);
          const w = tw + 2 * pad, h = hU * E.TOK.LINE + 2 * pad;
          const g = new THREE.Group(); const back = make.strip(w, h, bg, Math.round(w * 13)); back.position.z = -0.03; back.position.z = -0.03; g.add(back);
          const tex = E.canvasTex(Math.ceil(w * PX), Math.ceil(h * PX), () => {});
          const draw = (str) => { const { c, x } = tex.userData; x.clearRect(0, 0, c.width, c.height); x.font = font(Math.round(hU * PX));
            if (dot) { x.fillStyle = dot; x.beginPath(); x.arc(pad * PX + hU * PX * 0.3, c.height / 2, hU * PX * 0.22, 0, Math.PI * 2); x.fill(); }
            x.fillStyle = color; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText(str, pad * PX + dW * PX, c.height / 2 + hU * PX * 0.04); tex.needsUpdate = true; };
          draw(text); FONT_REDRAW.push(() => draw(g.userData.str || text));
          const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); face.position.z = 0.062; g.add(face);
          const sh = make.softShadow(w * 1.3, h * 1.7, 0.28); sh.position.set(0.05, -0.12, -0.08); g.add(sh);
          return { g, card: back, w, h, set(str) { if (g.userData.str !== str) { g.userData.str = str; draw(str); } } };
        },
        /**
         * Widget face: a canvas-drawn panel surface (charts, toggles, numbers) on a rounded card. draw(x, W, H) is called
         * with the 2D context in pixels; call face.redraw() after changing state. Returns { g, card, face, w, h, redraw }.
         */
        widget(w, h, draw, o = {}) {
          const PX = 240, g = new THREE.Group(), back = make.card(w, h, o.bg || PAL.CARD, { depth: 0.04, mat: mat.panel(o.bg || PAL.CARD) }); back.position.z = -0.04; g.add(back);
          const tex = E.canvasTex(Math.ceil(w * PX), Math.ceil(h * PX), () => {});
          const redraw = () => { const { c, x } = tex.userData; x.clearRect(0, 0, c.width, c.height); draw(x, c.width, c.height, PX); tex.needsUpdate = true; };
          redraw(); FONT_REDRAW.push(redraw);
          const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); face.position.z = 0.082; g.add(face);
          const sh = make.softShadow(w * 1.3, h * 1.5, 0.3); sh.position.set(0.06, -0.14, -0.1); g.add(sh);
          return { g, card: back, face, w, h, redraw };
        },
        /** one cut-out letter card (canvas alpha, baked soft drop shadow). Faces +Z, origin at baseline-centre. */
        letter(ch, hU, color = PAL.INK, wt = 800) {
          const li = LETN++, PX = 260, px = Math.round(hU * PX), font = `400 ${px}px ${SERIF}`, mc = document.createElement('canvas').getContext('2d'); mc.font = font;
          const w = mc.measureText(ch).width / PX, cw = Math.ceil(w * PX + 70), chh = Math.ceil(px * 1.5);
          const tex = E.canvasTex(cw, chh, () => {});
          const draw = () => { const { c, x } = tex.userData; x.clearRect(0, 0, c.width, c.height); x.font = font; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
            const acc = color === PAL.GAS, sc = acc ? [PAL.INK, PAL.GAS] : SCRAPS[(ch.charCodeAt(0) + li * 3) % SCRAPS.length], rot = (((li * 37) % 7) - 3) * 0.02, tw = w * PX + 22, th = px * 1.0, rr = E.rng(li + 3);
            x.save(); x.translate(c.width / 2, chh * 0.78 - px * 0.36); x.rotate(rot); x.shadowColor = 'rgba(28,26,23,0.3)'; x.shadowBlur = 10; x.shadowOffsetY = 6; x.fillStyle = sc[0]; x.beginPath();
            x.moveTo(-tw / 2 + rr() * 5, -th / 2 + rr() * 5); x.lineTo(tw / 2 - rr() * 5, -th / 2 + rr() * 6); x.lineTo(tw / 2 - rr() * 6, th / 2 - rr() * 5); x.lineTo(-tw / 2 + rr() * 5, th / 2 - rr() * 6); x.closePath(); x.fill(); x.restore();
            x.shadowColor = 'rgba(0,0,0,0)'; x.fillStyle = sc[1]; x.fillText(ch, c.width / 2, chh * 0.78); tex.needsUpdate = true; };
          draw(); FONT_REDRAW.push(draw);
          const geo = new THREE.PlaneGeometry(cw / PX, chh / PX); geo.translate(0, chh * 0.78 / PX - chh / PX / 2, 0);
          const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); m.userData.w = (w * PX + 24) / PX; m.renderOrder = 4;   // always over the sheet (transparent sort order would otherwise depend on the camera) m.renderOrder = 4;   // after the (transparent) sheets: sort order can flip under a drifting camera
          return m;
        },
        /** a big app panel (white rounded card, a soft shadow on its leading edge). Used to slide in a Full beat. */
        sheet(w, h, color = PAL.CARD, seed = 5) {
          const rt = E.rng(seed), tp = [], nn = 90; for (let i = 0; i <= nn; i++) tp.push([-w / 2 + w * i / nn, -h / 2 + (rt() - 0.5) * 0.22]); for (let i = nn; i >= 0; i--) tp.push([-w / 2 + w * i / nn, h / 2 + (rt() - 0.5) * 0.22]);
          const m = make.cutout(tp, color, { depth: 0.04, bevel: 0, mat: mat.panel(color) }); m.castShadow = true; m.receiveShadow = true;
          const sh = make.softShadow(w * 1.02, 1.8, 0.35); sh.position.set(0, h / 2 + 0.3, -0.05); m.add(sh);
          return m;
        },

        /** a procedural photo print with a white border: draw(x, W, H) paints the picture. Faces +Z. */
        photo(w, h, draw, o = {}) {
          const PX = 160, b = o.border == null ? 0.12 : o.border, g = new THREE.Group();
          const back = make.card(w + 2 * b, h + 2 * b, PAL.CARD, { depth: 0.02, mat: mat.panel(PAL.CARD) }); g.add(back);
          const tex = E.canvasTex(Math.ceil(w * PX), Math.ceil(h * PX), (x) => { draw(x, Math.ceil(w * PX), Math.ceil(h * PX)); const r = E.rng(o.seed || 7);
            for (let i = 0; i < 2600; i++) { x.fillStyle = r() < 0.5 ? `rgba(255,250,235,${0.12 * r()})` : `rgba(20,15,10,${0.16 * r()})`; x.fillRect(r() * w * PX, r() * h * PX, 1.6, 1.6); } });
          const face = shade(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, transparent: true }))); face.position.z = 0.03; g.add(face);
          return g;
        },
        /** a strip of translucent masking tape */
        tape(w, h = 0.36, rot = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat.panel('#EDE3C8', { opacity: 0.72 })); m.rotation.z = rot; return m; },
        /** a torn paper strip: rectangle with ragged long edges. Faces +Z. */
        strip(w, h, color, seed = 3, o = {}) { const r = E.rng(seed), pts = [], n = Math.max(8, Math.round(w * 6));
          for (let i = 0; i <= n; i++) pts.push([-w / 2 + w * i / n, -h / 2 + (r() - 0.5) * h * 0.14]);
          for (let i = n; i >= 0; i--) pts.push([-w / 2 + w * i / n, h / 2 + (r() - 0.5) * h * 0.14]);
          return make.cutout(pts, color, Object.assign({ depth: 0.02, bevel: 0, mat: mat.panel(color) }, o)); },
        /**
         * Editorial card (Rinjani v2): white paper strip with torn edges. (1) Courier Prime 700 caps
         * ink label over a thin red pencil rule; (2) DM Serif Display ink main sentence, max 2 lines;
         * (3) the keyword phrase inside the sentence drawn in RED (the red underline itself is NOT
         * baked in: the babak draws it at the mid-beat trigger).
         * Returns { g, w, h, kw } where kw = { cx, y, w } is the keyword rect in card-local world
         * units (centre x, underline y, width), recomputed on every font redraw, or null when the
         * keyword is not found in the sentence. Mirrors the v1 card helper interface.
         */
        editorialCard(label, main, kw, w = 4.2, h = 1.6) {
          const PX = 240, cw = Math.ceil(w * PX), chh = Math.ceil(h * PX), padX = Math.round(0.2 * PX);
          const g = new THREE.Group();
          const back = make.strip(w, h, PAL.CARD, 7); back.position.z = -0.04; g.add(back);
          const tex = E.canvasTex(cw, chh, () => {});
          const out = { g, w, h, kw: null };
          const draw = () => {
            const { c, x } = tex.userData; x.clearRect(0, 0, c.width, c.height);
            // (1) label + red pencil rule
            const labPx = Math.round(0.17 * PX);
            x.font = `700 ${labPx}px ${FONT}`; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
            const labY = Math.round(0.30 * PX), labW = x.measureText(label.toUpperCase()).width;
            x.fillStyle = PAL.INK; x.fillText(label.toUpperCase(), padX, labY);
            x.strokeStyle = PAL.RED; x.lineWidth = 4; x.beginPath(); x.moveTo(padX, labY + Math.round(0.09 * PX)); x.lineTo(padX + labW, labY + Math.round(0.09 * PX)); x.stroke();
            // (2) main sentence, word-wrapped to max 2 lines, keyword words in red
            const words = main.split(' '), kwWords = (kw || '').split(' ');
            const kwAt = words.findIndex((_, i) => kwWords.every((k, j) => words[i + j] === k));
            let size = Math.round(0.32 * PX), lines = null;
            while (size >= Math.round(0.22 * PX)) {
              x.font = `400 ${size}px ${SERIF}`;
              const ls = []; let cur = [];
              words.forEach((wd) => { const trial = cur.concat([wd]).join(' ');
                if (cur.length && x.measureText(trial).width > cw - 2 * padX) { ls.push(cur); cur = [wd]; } else cur.push(wd); });
              if (cur.length) ls.push(cur);
              if (ls.length <= 2) { lines = ls; break; }
              size -= 4;
            }
            if (!lines) { x.font = `400 ${size}px ${SERIF}`; lines = [words]; }
            const lead = Math.round(size * 1.16), base0 = Math.round(0.62 * PX);
            let found = null;
            lines.forEach((ln, li) => {
              const y = base0 + li * lead; let xx = padX;
              ln.forEach((wd, wi) => {
                const wIdx = lines.slice(0, li).reduce((a, l) => a + l.length, 0) + wi;
                const isKw = kwAt >= 0 && wIdx >= kwAt && wIdx < kwAt + kwWords.length;
                const ww = x.measureText(wd).width, sp = x.measureText(' ').width;
                x.fillStyle = isKw ? PAL.RED : PAL.INK; x.fillText(wd, xx, y);
                // a keyword split across two lines underlines only its last-line part
                if (isKw) { if (!found || found.y !== y) found = { x0: xx, x1: xx + ww, y }; else found.x1 = xx + ww; }
                xx += ww + sp;
              });
            });
            out.kw = found ? { cx: ((found.x0 + found.x1) / 2 - cw / 2) / PX, y: (chh / 2 - (found.y + Math.round(0.06 * PX))) / PX, w: (found.x1 - found.x0) / PX } : null;
            tex.needsUpdate = true;
          };
          draw(); FONT_REDRAW.push(draw);
          const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); face.position.z = 0.03; g.add(face);
          const sh = make.softShadow(w * 1.15, h * 1.4, 0.28); sh.position.set(0.05, -0.12, -0.06); g.add(sh);
          return out;
        },
      };

      // canvas text drawn before the style font is ready is redrawn once fonts load (HyperFrames waits on buildReady)
      const FONT_REDRAW = [];
      window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
      window.__hf.buildReady.styleFonts = (document.fonts ? Promise.all(['400', '700'].map((w) => document.fonts.load(`${w} 60px "Courier Prime"`)).concat([document.fonts.load(`400 60px "DM Serif Display"`)])) : Promise.resolve())
        .then(() => FONT_REDRAW.forEach((f) => f()), () => FONT_REDRAW.forEach((f) => f()));
      // belt and braces: E.build only waits for the font, so also redraw on the first frame where the font is available
      let fontsOk = false;
      E.on(() => { if (!fontsOk && document.fonts && document.fonts.check('700 60px "Courier Prime"')) { fontsOk = true; FONT_REDRAW.forEach((f) => f()); } });

      // array-safe opacity (Core E.setOp assumes one material per mesh; cut-outs here use [face, cut edge])
      const setOp = (o, a) => o.traverse((n) => { if (!n.material) return; (Array.isArray(n.material) ? n.material : [n.material]).forEach((m) => { if (m.userData.base == null) m.userData.base = m.opacity; m.opacity = m.userData.base * a; m.visible = a > 0.003; }); });

      // ------------------------------------------------------------ motion in this style's character
      const spring = (u, k = 6, w = 6.4) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-k * u) * Math.cos(w * u));
      const fx = {
        spring,
        /** wrap an object's content in a hinge group: g.userData.fold. Put children into the returned group. */
        folder(g) { const f = new THREE.Group(); g.add(f); g.userData.fold = f; return f; },
        /**
         * Pop-up: the flat silhouette swings up on its hinge (bottom edge, rotation about X) with a damped spring,
         * axis 'x' = rises from a floor, lying backwards (default); '-x' = lying forwards (towards camera);
         * 'y' = swings out from a wall like a door (hinge = the group's origin, so offset content by +w/2).
         * Returns progress u (0 before t0). Duration default 0.6 s (enter 0.25–0.4 s reads as settled; the tail is the paper spring).
         */
        foldUp(g, t, t0, d = 0.6, axis = 'x') {
          const f = g.userData.fold; const u = P(t, t0, d); f.visible = u > 0; if (u <= 0) return 0;
          const h = spring(u), th = (Math.PI / 2) * (1 - h);
          if (axis === 'x') f.rotation.x = -th; else if (axis === '-x') f.rotation.x = th; else f.rotation.y = th;
          return u;
        },
        /** reverse of foldUp: lies down flat and fades (exit 0.2–0.35 s) */
        foldDown(g, t, t0, d = 0.3, axis = 'x') {
          const f = g.userData.fold; const u = eIO(P(t, t0, d)); if (u <= 0) return 0;
          if (axis === 'x') f.rotation.x = -(Math.PI / 2) * u; else if (axis === '-x') f.rotation.x = (Math.PI / 2) * u; else f.rotation.y = (Math.PI / 2) * u;
          setOp(f, 1 - P(u, 0.6, 0.4)); f.visible = u < 1; return u;
        },
        /** scale pop with paper overshoot; returns scalar */
        popIn: (t, t0, d = 0.35, s = 1.6) => Math.max(0.0001, back(P(t, t0, d), s)),
        /** layered tremble for paper (small, decays) - object only, never the camera */
        tremble: (t, t0, d = 0.5, amp = 0.04, f = 31) => { const u = P(t, t0, d); return u <= 0 || u >= 1 ? 0 : amp * Math.sin((t - t0) * f) * (1 - u); },
        /** sheet slide: 0 = parked below frame, 1 = covering. Returns eased progress for in (t0) and out (t1). */
        slide: (t, tIn, tOut, d = 0.38) => eIO(P(t, tIn, d)) - eIO(P(t, tOut, d)),
        /** stop-motion jitter: a value in [-1, 1] held for one 8 fps frame (seeded per object) */
        jit: (t, seed = 1) => { const f = Math.floor(t * 8) + seed * 97; const s = Math.sin(f * 12.9898 + seed * 78.233) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; },
      };

      const onFonts = (f) => FONT_REDRAW.push(f);   // canvas drawings with text: redraw when the style font is ready
      return { pal: PAL, R_PX, FONT, mat, make, fx, setOp, onFonts, ui: makeUI(E), textures: { softT, glowT }, DOF };
    },
  };
})();
