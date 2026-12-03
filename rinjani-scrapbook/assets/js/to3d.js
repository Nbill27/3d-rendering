/* TO3D  -  TechOver 3D explainer engine (three.js r144 + GSAP, HyperFrames seek-safe).
   Everything visible is a pure function of time t. Scenes register updaters with E.on(fn(t)).
   Extracted from "AI Cuma Menebak" v3; adds the reference techniques (morph, blur-in words,
   motion blur, draw-on lines, count-up, orbit ring, glow wordmark, dark flip). */
(function () {
  const TO3D = {};
  TO3D.init = function (opt) {
    const RT = document.querySelector('[data-composition-id="main"]');
    const W = +(RT && RT.dataset.width) || 1080, H = +(RT && RT.dataset.height) || 1920, MX = W > H ? 100 : 70, END = opt.duration, tl = opt.timeline;
    const E = { W, H, END, tl };

    // ---------------------------------------------------------------- renderer: GL offscreen → 2D canvas (#out)
    const out = document.getElementById(opt.canvas || 'out'), ctx = out.getContext('2d');
    const glc = document.createElement('canvas'); glc.width = W; glc.height = H;
    const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1); renderer.setSize(W, H, false);
    renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.NoToneMapping; renderer.setClearColor(0x000000, 0);
    const ENV = new THREE.PMREMGenerator(renderer).fromScene(new THREE.RoomEnvironment(), 0.04).texture;
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, W / H, 0.1, 800);
    const hemi = new THREE.HemisphereLight('#ffffff', '#a9b9ff', 0.9); scene.add(hemi);
    const key = new THREE.DirectionalLight('#ffffff', 1.35); key.position.set(-6, 10, 12); scene.add(key);
    const fill = new THREE.DirectionalLight('#d6e2ff', 0.5); fill.position.set(8, -2, 6); scene.add(fill);
    const BASE_LIGHTS = [hemi, key, fill];   // switched off only when E.light / E.lightKeys / E.mood takes over
    Object.assign(E, { THREE, scene, cam, renderer, ENV });

    // ---------------------------------------------------------------- math
    const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const P = (t, a, d) => cl((t - a) / d);
    const eOut = (u, p = 3) => 1 - Math.pow(1 - u, p), eIn = (u, p = 3) => Math.pow(u, p);
    // EASING RULE (user): ease-out faster than ease-in = "fast out, slow in". Every A→B move uses this asymmetric curve
    // (cubic-bezier 0.4,0,0.2,1): it leaves quickly and settles slowly. Symmetric in-out curves are not used.
    function bez(x1, y1, x2, y2) { const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
      const X = (s) => ((ax * s + bx) * s + cx) * s, Y = (s) => ((ay * s + by) * s + cy) * s, dX = (s) => (3 * ax * s + 2 * bx) * s + cx;
      return (u) => { if (u <= 0) return 0; if (u >= 1) return 1; let s = u; for (let i = 0; i < 6; i++) { const d = dX(s); if (Math.abs(d) < 1e-6) break; s -= (X(s) - u) / d; } return Y(Math.min(1, Math.max(0, s))); }; }
    const eIO = bez(0.4, 0, 0.2, 1), EASE_CSS = 'cubic-bezier(0.4,0,0.2,1)';
    const back = (u, s = 1.7) => { if (u <= 0) return 0; if (u >= 1) return 1; const c = s + 1; return 1 + c * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2); };
    const lerp = (a, b, u) => a + (b - a) * u;
    const q = (v, s = 0.02) => Math.round(v / s) * s;
    const blink = (t, a) => Math.floor((t - a) / 0.27) % 2 === 0;
    function rng(seed) { let s = seed | 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    Object.assign(E, { cl, P, eOut, eIn, eIO, back, lerp, q, blink, rng, bez, EASE: eIO, EASE_CSS });

    // ---------------------------------------------------------------- palette & materials (hex → linear: r147 needs it)
    const C = (h) => new THREE.Color(h).convertSRGBToLinear();
    const PAL = { BLUE: '#015BF5', INK: '#09090A', PAPER: '#F9F8F8', LIL: '#B4C6FF', PILLAR: '#97AEF5', GREY: '#9FAACC', MUTED: '#7A86A8',
      PASTEL: ['#FFB8D2', '#B8F0D8', '#FFE5A3', '#D9C8FF', '#FFD1B8', '#B8DFFF', '#C9F2B0'] };
    function phys(color, o = {}) { return new THREE.MeshPhysicalMaterial(Object.assign({ color: C(color), roughness: 0.25, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, envMap: ENV, envMapIntensity: 0.6, transparent: true }, o)); }
    const white = () => phys('#F7F9FF', { roughness: 0.22, emissive: C('#ffffff'), emissiveIntensity: 0.2 });
    const glass = () => phys('#ffffff', { roughness: 0.1, opacity: 0.78, emissive: C('#ffffff'), emissiveIntensity: 0.28 });
    const glow = (color) => phys(color, { emissive: C(color), emissiveIntensity: 0.5 });
    function setOp(o, a) { o.traverse((n) => { if (n.material) [].concat(n.material).forEach((m) => { if (m.userData.base == null) m.userData.base = m.opacity; m.opacity = m.userData.base * a; m.visible = a > 0.003; }); }); }
    // ONE corner radius and ONE padding scale for every component (user rule): never pass ad-hoc radii/paddings
    const TOK = { R: 0.12, PAD: 0.32, PAD_S: 0.16, GAP: 0.16, LINE: 1.3 };
    Object.assign(E, { C, PAL, phys, white, glass, glow, setOp, TOK });

    // ---------------------------------------------------------------- geometry
    function rrShape(w, h, r) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
    const GC = {};
    function rbox(w, h, d, r) {   // rounded glossy box, cached by size (rebuild per height instead of scale.y to keep corners round)
      const k = [w, h, d, r].map((v) => v.toFixed(2)).join('|'); if (GC[k]) return GC[k];
      const b = Math.max(0.004, Math.min(r * 0.6, d * 0.35, w * 0.3, h * 0.3));
      const iw = Math.max(0.01, w - 2 * b), ih = Math.max(0.01, h - 2 * b), ir = Math.max(0.002, Math.min(r, iw / 2 - 0.001, ih / 2 - 0.001));
      const g = new THREE.ExtrudeGeometry(rrShape(iw, ih, ir), { depth: Math.max(0.002, d - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 6, curveSegments: 12 });
      g.center(); return (GC[k] = g);
    }
    function morphBox(mesh, w, h, d, r = TOK.R) {  // one object, many shapes: call every frame with lerped dims (cache keeps it cheap)
      const k = [q(w), q(h), q(d)].join('|'); if (mesh.userData.mk !== k) { mesh.userData.mk = k; mesh.geometry = rbox(q(w), q(h), q(d), Math.min(r, q(h) / 2 - 0.005, q(w) / 2 - 0.005)); }
    }
    const box = (w, h, d) => rbox(w, h, d, TOK.R);   // the only box components should use
    Object.assign(E, { rrShape, rbox, box, morphBox });

    // ---------------------------------------------------------------- text in 3D (canvas textures; 190 px per world unit)
    const PXU = 190, mc = document.createElement('canvas').getContext('2d');
    const font = (px, wt) => `${wt} ${px}px Inter, sans-serif`;
    function textW(str, hU, wt = 600) { mc.font = font(Math.round(hU * PXU), wt); return mc.measureText(str).width / PXU; }
    function textMesh(str, hU, color, wt = 600, align = 'left') {
      const px = Math.round(hU * PXU); mc.font = font(px, wt); const tw = Math.ceil(mc.measureText(str).width); const cw = tw + 16, ch = Math.ceil(px * 1.5);
      const c = document.createElement('canvas'); c.width = cw; c.height = ch; const x = c.getContext('2d'); x.font = font(px, wt); x.fillStyle = color; x.textBaseline = 'middle'; x.fillText(str, 8, ch / 2 + px * 0.04);
      const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8;
      const g = new THREE.PlaneGeometry(cw / PXU, ch / PXU); if (align === 'left') g.translate(cw / PXU / 2 - 8 / PXU, 0, 0);
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.userData.w = tw / PXU; return m;
    }
    function dynText(maxWU, hU, color, wt = 600, align = 'left') {   // redraws only when the string changes (typing, count-up)
      const px = Math.round(hU * PXU); const c = document.createElement('canvas'); c.width = Math.ceil(maxWU * PXU) + 16; c.height = Math.ceil(px * 1.5); const x = c.getContext('2d');
      const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8;
      const g = new THREE.PlaneGeometry(c.width / PXU, c.height / PXU); if (align === 'left') g.translate(c.width / PXU / 2 - 8 / PXU, 0, 0);
      const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
      return { mesh, s: null, set(str) { if (str === this.s) return; this.s = str; x.clearRect(0, 0, c.width, c.height); x.font = font(px, wt); x.fillStyle = color; x.textBaseline = 'middle'; x.textAlign = align === 'left' ? 'left' : 'center'; x.fillText(str, align === 'left' ? 8 : c.width / 2, c.height / 2 + px * 0.04); t.needsUpdate = true; } };
    }
    function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, c); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; t.userData = { c, x }; return t; }
    function typedAt(t, words, per = 0.045) { const o = []; for (const [w, a] of words) { if (t < a) break; o.push(w.slice(0, Math.min(w.length, Math.floor((t - a) / per) + 1))); } return o.join(' '); }
    function countUp(t, a, d, from, to, fmt) { const v = lerp(from, to, eOut(P(t, a, d), 4)); return fmt ? fmt(v) : Math.round(v).toLocaleString('id-ID'); }
    Object.assign(E, { PXU, textW, textMesh, dynText, canvasTex, typedAt, countUp });

    // ---------------------------------------------------------------- components
    function chip(word, hU, bg, fg, d = 0.26) {   // word block; flip side optional
      const w = textW(word, hU) + 2 * TOK.PAD_S, h = hU * TOK.LINE + 2 * TOK.PAD_S; const g = new THREE.Group(); const mat = phys(bg);
      const m = new THREE.Mesh(box(w, h, d), mat); g.add(m);
      const tx = textMesh(word, hU, fg, 600, 'center'); tx.position.z = d / 2 + 0.006; g.add(tx);
      return { g, m, mat, tx, w, h, d, back(str, color = '#ffffff') { const b = textMesh(str, hU * 1.1, color, 800, 'center'); b.rotation.y = Math.PI; b.position.z = -d / 2 - 0.006; g.add(b); return b; } };
    }
    function rowLayout(items, gap = TOK.GAP) { const tot = items.reduce((a, c) => a + c.w, 0) + gap * (items.length - 1); let x = -tot / 2; items.forEach((c) => { c.xt = x + c.w / 2; x += c.w + gap; }); return tot; }
    function plate(word, hU = 0.3) { const g = new THREE.Group(); g.add(new THREE.Mesh(box(textW(word, hU) + 2 * TOK.PAD_S, hU * TOK.LINE + 2 * TOK.PAD_S, 0.12), phys('#ffffff', { emissive: C('#ffffff'), emissiveIntensity: 0.3 }))); const tx = textMesh(word, hU, PAL.INK, 600, 'center'); tx.position.z = 0.066; g.add(tx); return g; }
    function pillar(word, x, floorY, w = 1.3) {   // height = likelihood; label plate in front
      const g = new THREE.Group(); g.position.set(x, floorY, 0); scene.add(g);
      const mat = phys(PAL.PILLAR, { roughness: 0.35, envMapIntensity: 0.35, emissive: C(PAL.BLUE), emissiveIntensity: 0 }); const m = new THREE.Mesh(box(w, 0.2, w), mat); g.add(m);
      const pl = word ? plate(word) : null; if (pl) { pl.position.set(0, 0.34, w / 2 + 0.28); g.add(pl); }
      return { g, m, mat, plate: pl, w, hq: -1, setH(h) { const hq = Math.max(0.06, q(h)); if (hq !== this.hq) { this.hq = hq; this.m.geometry = box(w, hq, w); } this.m.position.y = hq / 2; } };
    }
    E.DOT = 'rgba(120,110,230,0.55)';   // dot-pattern colour for floor + far wall (set before build to restyle)
    const floorT = canvasTex(1024, 700, (x) => {
      x.fillStyle = E.DOT; for (let i = 16; i < 1024; i += 32) for (let j = 16; j < 700; j += 32) { x.beginPath(); x.arc(i, j, 3.2, 0, Math.PI * 2); x.fill(); }
      x.globalCompositeOperation = 'destination-in'; const g = x.createRadialGradient(512, 350, 60, 512, 350, 500); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 1024, 700);
    });
    function floor(y, w = 12, d = 8.2) { const f = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: floorT, transparent: true, depthWrite: false })); f.rotation.x = -Math.PI / 2; f.position.set(0, y - 0.001, -0.4); scene.add(f); return f; }
    function backWall(opacity = 0.35, color) {   // far dot-pattern wall: parallax with every camera move = living background
      const t = canvasTex(64, 64, (x) => { x.fillStyle = color || E.DOT; x.beginPath(); x.arc(32, 32, 7, 0, Math.PI * 2); x.fill(); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(360, 360);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(440, 440), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity, depthWrite: false })); m.position.set(0, -10, -60); scene.add(m); return m;
    }
    function chatBar(o) {   // sized from content: one padding, one row gap
      const PAD = TOK.PAD, ROW = o.row || 0.5, RGAP = TOK.GAP, rows = o.rows || 2, BW = o.width, BH = 2 * PAD + rows * ROW + (rows - 1) * RGAP;
      const g = new THREE.Group(); scene.add(g); const m = new THREE.Mesh(box(BW, BH, 0.35), white()); g.add(m);
      const rowY = (i) => BH / 2 - PAD - ROW / 2 - i * (ROW + RGAP);
      return { g, m, BW, BH, PAD, LX: -BW / 2 + PAD, rowY };
    }
    function caret(h = 0.44) { return new THREE.Mesh(rbox(0.05, h, 0.03, 0.02), glow(PAL.BLUE)); }
    function orb(r = 1.5) {   // AI core: never still  -  call orb.idle(t, t0, boost) every frame
      const g = new THREE.Group(); scene.add(g);
      const shell = new THREE.Mesh(new THREE.SphereGeometry(r, 64, 64), phys('#ffffff', { roughness: 0.05, opacity: 0.42, emissive: C('#dfe8ff'), emissiveIntensity: 0.25, depthWrite: false })); g.add(shell);
      const core = new THREE.Mesh(new THREE.SphereGeometry(r * 0.24, 40, 40), phys(PAL.BLUE, { emissive: C(PAL.BLUE), emissiveIntensity: 0.2 })); g.add(core);
      const rings = [0, 1, 2].map((i) => { const R = r * (0.63 - i * 0.1); const m = new THREE.Mesh(new THREE.TorusGeometry(R, r * 0.02, 16, 120), phys(PAL.BLUE, { emissive: C(PAL.BLUE), emissiveIntensity: 0.25 })); m.rotation.set(i * 1.1, i * 0.7, 0); const sat = new THREE.Mesh(new THREE.SphereGeometry(r * 0.05, 20, 20), phys('#ffffff', { emissive: C('#ffffff'), emissiveIntensity: 0.6 })); m.add(sat); m.userData = { sat, R }; g.add(m); return m; });
      return { g, shell, core, rings, idle(t, t0, boost = 1, lit = 0) {
        const s = t - t0; g.rotation.y = s * 0.35; g.rotation.x = Math.sin(s * 0.9) * 0.12; shell.scale.setScalar(1 + 0.025 * Math.sin(s * 2.4));
        rings.forEach((rg, i) => { const sp = s * (0.9 + 0.45 * i) * boost; rg.material.emissiveIntensity = 0.25 + 0.75 * lit; rg.rotation.set(i * 1.1 + sp * 0.55 * (i % 2 ? 1 : -1), i * 0.7 + sp * 0.8, sp * 0.3); const a = s * (2.4 + i) * boost + i * 2.1; rg.userData.sat.position.set(rg.userData.R * Math.cos(a), rg.userData.R * Math.sin(a), 0); });
        core.material.emissiveIntensity = 0.2 + 0.8 * lit; core.scale.setScalar(1 + 0.05 * Math.sin(s * 6)); return s; } };
    }
    function orbitRing(meshes, R, o = {}) {   // items circle a hero: fast spin (with motion blur window) → settle
      const g = new THREE.Group(); scene.add(g); meshes.forEach((m) => g.add(m));
      return { g, update(t, a, d, turns = 1.5) { const u = eOut(P(t, a, d), 4); meshes.forEach((m, i) => { const ang = i / meshes.length * Math.PI * 2 + u * turns * Math.PI * 2 + (o.drift ? (t - a) * o.drift : 0); m.position.set(R * Math.cos(ang), (o.ry || R) * Math.sin(ang), o.z || 0); }); g.scale.setScalar(Math.max(0.001, back(P(t, a, 0.5), 1.4))); } };
    }
    function drawLine(points, color = PAL.BLUE, radius = 0.035) {   // stroke draw-on: set(u) 0..1
      const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2] || 0))); const segs = 240;
      const geo = new THREE.TubeGeometry(curve, segs, radius, 10, false); const m = new THREE.Mesh(geo, glow(color)); scene.add(m);
      const head = new THREE.Mesh(new THREE.SphereGeometry(radius * 2.4, 20, 20), glow(color)); scene.add(head);
      const per = geo.index.count / segs;
      return { m, head, curve, set(u) { u = cl(u); geo.setDrawRange(0, Math.floor(per * segs * u / 3) * 3); head.position.copy(curve.getPointAt(Math.max(0.0001, u))); head.visible = m.visible && u > 0 && u < 1.001; } };
    }
    function areaFill(points, baseY, color = PAL.BLUE, op = 0.25) {   // fill under a drawn line (same Catmull curve); reveal(u) wipes left→right
      const cv = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], 0))).getPoints(120).map((v) => [v.x, v.y]);
      const s = new THREE.Shape(); s.moveTo(cv[0][0], baseY); cv.forEach((p) => s.lineTo(p[0], p[1])); s.lineTo(points[points.length - 1][0], baseY); s.closePath();
      const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 64), new THREE.MeshBasicMaterial({ color: C(color), transparent: true, opacity: op, depthWrite: false })); scene.add(m);
      const x0 = points[0][0], x1 = points[points.length - 1][0]; const clip = new THREE.Plane(new THREE.Vector3(-1, 0, 0), x0); m.material.clippingPlanes = [clip]; renderer.localClippingEnabled = true;
      return { m, reveal(u) { clip.constant = lerp(x0, x1, cl(u)); } };
    }
    Object.assign(E, { chip, rowLayout, plate, pillar, floor, backWall, chatBar, caret, orb, orbitRing, drawLine, areaFill });

    // ---------------------------------------------------------------- DOM words: blur-in per word at its spoken onset
    let wordSeq = 0;
    function words(layerId, lines) {   // lines: [{y, size, weight, color, align:'left'|'center', x, words:[[text, t], ...], out}]
      const L = document.getElementById(layerId);
      lines.forEach((ln, li) => {
        const d = document.createElement('div'); d.className = 'wline'; d.style.cssText = `position:absolute;top:${ln.y}px;left:${ln.align === 'center' ? 0 : (ln.x || MX)}px;width:${ln.align === 'center' ? W : W - (ln.x || MX) - MX}px;text-align:${ln.align || 'left'};font-size:${ln.size}px;font-weight:${ln.weight || 600};color:${ln.color || PAL.INK};line-height:1.1;letter-spacing:-0.02em;${ln.glow ? 'text-shadow:0 0 28px rgba(255,255,255,.85),0 0 60px rgba(1,91,245,.45);' : ''}`;
        L.appendChild(d);
        ln.words.forEach(([w, t], wi) => {
          const s = document.createElement('span'); s.id = `w${layerId}_${++wordSeq}`; s.textContent = w; s.style.cssText = `display:inline-block;opacity:0;margin-right:0.26em;${w.startsWith('*') ? 'color:' + PAL.BLUE + ';' : ''}`; if (w.startsWith('*')) s.textContent = w.slice(1); d.appendChild(s);
          tl.fromTo('#' + s.id, { opacity: 0, filter: 'blur(14px)', y: 18, scale: 1.08 }, { opacity: 1, filter: 'blur(0px)', y: 0, scale: 1, duration: 0.32, ease: 'power3.out', immediateRender: false }, t);
        });
        if (ln.out) tl.to(d, { opacity: 0, filter: 'blur(10px)', y: -14, duration: 0.25, ease: 'power2.in' }, ln.out);
      });
    }
    E.words = words;

    // ---------------------------------------------------------------- camera: one smooth plate through keys (monotone cubic), with override windows
    // mono(times, rows) → f(t): per-channel monotone cubic Hermite (no overshoot); a segment whose both ends are flat uses eIO.
    function mono(ts, rows, eps = 0) {   // eps: treat |slope| <= eps as flat (glider: float noise from the spherical conversion must not cancel eIO)
      const TAN = rows.map((v, i) => v.map((_, c) => { if (i === 0 || i === rows.length - 1) return 0; let d0 = (rows[i][c] - rows[i - 1][c]) / (ts[i] - ts[i - 1]), d1 = (rows[i + 1][c] - rows[i][c]) / (ts[i + 1] - ts[i]); if (Math.abs(d0) <= eps) d0 = 0; if (Math.abs(d1) <= eps) d1 = 0; if (d0 * d1 <= 0) return 0; const m = (d0 + d1) / 2; return Math.sign(m) * Math.min(Math.abs(m), 3 * Math.min(Math.abs(d0), Math.abs(d1))); }));
      return function (t) { let i = 0; while (i < ts.length - 2 && t >= ts[i + 1]) i++; const t0 = ts[i], t1 = ts[i + 1], h = t1 - t0; let s = cl((t - t0) / h);
        if (TAN[i].every((v) => v === 0) && TAN[i + 1].every((v) => v === 0)) s = eIO(s);
        const h00 = 2 * s * s * s - 3 * s * s + 1, h10 = s * s * s - 2 * s * s + s, h01 = -2 * s * s * s + 3 * s * s, h11 = s * s * s - s * s;
        return rows[i].map((p0, c) => h00 * p0 + h10 * h * TAN[i][c] + h01 * rows[i + 1][c] + h11 * h * TAN[i + 1][c]); };
    }
    const fillNullKeys = (keys, overrides) => keys.forEach((k) => { if (k[1] == null) { const ov = overrides.find((o) => k[0] >= o[0] - 1e-6 && k[0] <= o[1] + 1e-6); const f = ov[2](k[0]); k[1] = f[0]; k[2] = f[1]; } });
    // glider modifiers (opt-in, see E.glide): push-ins on emphasis + a slow elliptical drift so the camera never dead-stops
    function camMods(o, t, pos, tg) {
      let k = 1; (o.push || []).forEach(([tp, amt = 0.1, dur = 0.7, hold = 1.2, rel = 1.0]) => { k *= 1 - amt * (eIO(P(t, tp, dur)) - eIO(P(t, tp + dur + hold, rel))); });
      for (let c = 0; c < 3; c++) pos[c] = tg[c] + (pos[c] - tg[c]) * k;
      const dr = o.drift || 0; if (!dr) return;
      const dx = tg[0] - pos[0], dy = tg[1] - pos[1], dz = tg[2] - pos[2], d = Math.hypot(dx, dy, dz) || 1;
      const f = [dx / d, dy / d, dz / d]; let r = [-f[2], 0, f[0]]; const rl = Math.hypot(r[0], r[2]) || 1; r = [r[0] / rl, 0, r[2] / rl];
      const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
      const ph = 2 * Math.PI * t / (o.period || 7) + (o.phase || 0), A = dr * d, ax = A * Math.cos(ph), ay = 0.55 * A * Math.sin(ph);
      for (let c = 0; c < 3; c++) { const off = r[c] * ax + u[c] * ay; pos[c] += off; tg[c] += off * 0.35; }
    }
    function camSet(pos, tg) { cam.position.set(pos[0], pos[1], pos[2]); cam.lookAt(tg[0], tg[1], tg[2]); cam.updateMatrixWorld(); E.camTarget = new THREE.Vector3(tg[0], tg[1], tg[2]); }
    // E.camera(keys, overrides, opts?)  -  opts (optional, new) = { drift, period, push } from the glider; omit = old behaviour exactly
    E.camera = function (keys, overrides = [], o) {
      fillNullKeys(keys, overrides);
      const f = mono(keys.map((k) => k[0]), keys.map((k) => k[1].concat(k[2])));
      E.camAt = function (t) {
        let v; const ov = overrides.find((w) => t > w[0] && t < w[1]);
        if (ov) { const r = ov[2](t); v = r[0].concat(r[1]); } else v = f(t);
        const pos = v.slice(0, 3), tg = v.slice(3, 6); if (o) camMods(o, t, pos, tg); camSet(pos, tg);
      };
    };
    // E.glide(keys, opts): the glider camera. Same keys as E.camera ([t, pos, target], null = take from override), but
    //   arc:true (default) interpolates around the target (distance, elevation, azimuth) so moves become arcs/cranes
    //   instead of straight cuts through space; drift keeps a slow elliptical float (fraction of distance, default 0.012,
    //   period 7 s) so holds are never dead stops; push:[[t, amount, dur, hold, release]] = push-in on an emphasis word.
    E.glide = function (keys, o = {}) {
      const SC = (window.STYLE && window.STYLE.cine && window.STYLE.cine.glide) || {};
      o = Object.assign({ drift: 0.012, period: 7, arc: true, push: [], overrides: [] }, SC, o);
      const overrides = o.overrides; fillNullKeys(keys, overrides);
      const sph = (p, g) => { const x = p[0] - g[0], y = p[1] - g[1], z = p[2] - g[2], d = Math.max(1e-4, Math.hypot(x, y, z)); return [g[0], g[1], g[2], d, Math.asin(cl(y / d, -1, 1)), Math.atan2(x, z)]; };
      const rows = keys.map((k) => (o.arc ? sph(k[1], k[2]) : k[1].concat(k[2])));
      if (o.arc) for (let i = 1; i < rows.length; i++) { while (rows[i][5] - rows[i - 1][5] > Math.PI) rows[i][5] -= 2 * Math.PI; while (rows[i][5] - rows[i - 1][5] < -Math.PI) rows[i][5] += 2 * Math.PI; }
      const f = mono(keys.map((k) => k[0]), rows, 1e-6);
      E.camAt = function (t) {
        let pos, tg; const ov = overrides.find((w) => t > w[0] && t < w[1]);
        if (ov) { const r = ov[2](t); pos = r[0].slice(); tg = r[1].slice(); }
        else { const v = f(t); tg = v.slice(0, 3); if (o.arc) { const d = Math.max(1e-3, v[3]), e = v[4], a = v[5]; pos = [tg[0] + d * Math.cos(e) * Math.sin(a), tg[1] + d * Math.sin(e), tg[2] + d * Math.cos(e) * Math.cos(a)]; } else pos = v.slice(0, 3).concat(); }
        camMods(o, t, pos, tg); camSet(pos, tg);
      };
    };
    // E.cameraCheck({from,to,fps}) → { ok, issues:[{kind,t0,t1,max}], ... }  -  QA for the glider rules:
    //   'lompat' (teleport: one frame moves > 3× its neighbours, or > 50 % of the distance), 'cepat' (> 2.5 distance/s outside
    //   a motion-blur window  -  warning: add E.motionBlur), 'patah' (velocity discontinuity: acceleration spike vs its
    //   neighbours, value = distance/s²), 'belok' (turn > 25° in one frame while moving > 0.15 distance/s, value = degrees),
    //   'diam' (dead stop: speed < 0.4 % of distance/s for >= 0.5 s  -  a warning, holds should drift). Speeds are normalised
    //   by the camera→target distance, so a close-up and a wide shot are judged alike.
    E.cameraCheck = function (o = {}) {
      if (!E.camAt) return { ok: true, issues: [], note: 'no camera' };
      const a = o.from || 0, b = o.to == null ? END : o.to, fps = o.fps || 30, dt = 1 / fps, S = [];
      for (let t = a; t <= b + 1e-9; t += dt) { E.camAt(t); S.push([cam.position.toArray(), E.camTarget.toArray(), t]); }
      const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], len = (v) => Math.hypot(...v);
      const V = []; for (let i = 1; i < S.length; i++) { const d = Math.max(1e-3, len(sub(S[i][1], S[i][0]))); V.push(sub(S[i][0], S[i - 1][0]).concat(sub(S[i][1], S[i - 1][1])).map((x) => x / d / dt)); }
      const sp = V.map(len), AC = V.map((v, i) => (i ? len(v.map((x, c) => x - V[i - 1][c])) / dt : 0)), raw = [];
      const still = o.still || 0.004, jump = o.jump || 0.5 * fps, fast = o.fast || 2.5, spike = o.spike || 4, acFloor = o.acFloor || 1.2;
      for (let i = 1; i < V.length; i++) {
        const t = S[i][2];
        if (sp[i] > jump || (sp[i] > 1 && sp[i] > 3 * Math.max(sp[i - 2] || 0, sp[i + 2] || 0))) raw.push(['lompat', t, sp[i]]);
        else if (sp[i] > fast && !BLUR.some((w) => t >= w[0] && t < w[1])) raw.push(['cepat', t, sp[i]]);
        const nb = Math.max(AC[i - 2] || 0, AC[i + 2] || 0, 0.05);
        if (AC[i] > acFloor && AC[i] > spike * nb) raw.push(['patah', t, AC[i]]);
        const dot = V[i].reduce((s, x, c) => s + x * V[i - 1][c], 0) / ((sp[i] * sp[i - 1]) || 1);
        if (sp[i] > 0.15 && sp[i - 1] > 0.15 && dot < Math.cos(25 * Math.PI / 180)) raw.push(['belok', t, Math.acos(cl(dot, -1, 1)) * 180 / Math.PI]);
      }
      let s0 = null; for (let i = 0; i <= V.length; i++) { const t = S[Math.min(i + 1, S.length - 1)][2]; if (i < V.length && sp[i] < still) { if (s0 == null) s0 = t; } else if (s0 != null) { if (t - s0 >= (o.minStill || 0.5)) raw.push(['diam', s0, t - s0, t]); s0 = null; } }
      const issues = []; raw.forEach((r) => { if (r[0] === 'diam') { issues.push({ kind: 'diam', t0: +r[1].toFixed(2), t1: +r[3].toFixed(2), max: +r[2].toFixed(2) }); return; }
        const L = issues.filter((x) => x.kind === r[0]).pop(); if (L && r[1] - L.t1 <= 2 * dt + 1e-6) { L.t1 = +r[1].toFixed(2); L.max = Math.max(L.max, +r[2].toFixed(3)); } else issues.push({ kind: r[0], t0: +r[1].toFixed(2), t1: +r[1].toFixed(2), max: +r[2].toFixed(3) }); });
      issues.sort((x, y) => x.t0 - y.t0);
      return { ok: !issues.some((x) => x.kind !== 'diam' && x.kind !== 'cepat'), issues, maxSpeed: +Math.max(...sp).toFixed(3), minSpeed: +Math.min(...sp).toFixed(4), frames: S.length };
    };
    E.fitDist = (worldWidth) => worldWidth / (2 * Math.tan(THREE.MathUtils.degToRad(17.5)) * (W / H)) / ((W - 2 * MX) / W);   // distance that fits a width inside the horizontal safe zone (70 px 9:16, 100 px 16:9)
    E.project = (v3) => { const p = v3.clone().project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };

    // ================================================================ CINE (opt-in): light rig + colour temperature, grade, spotlight,
    // atmospheric depth, parallax. Nothing below changes a frame until one of E.light / E.lightKeys / E.mood / E.grade / E.spot /
    // E.fog / E.parallax / E.layers / E.parallaxDom / E.passBy / E.cine is called, or the loaded style exports STYLE.cine.
    // Every effect is a pure function of t. Changes to lights / positions / colours of objects the scene owns are applied just
    // before rendering and restored right after, so scene updaters never see them.
    const CINE = { on: false, rig: null, light: null, grade: null, gradeDom: [], fog: null, fogBase: null, spots: [], par: [], dom: [], pass: [], haze: [], focus: null, parT0: 0, ref: null, fp: null };
    const SCINE = () => { if (opt.cine === false || !window.STYLE || !window.STYLE.cine) return {}; const c = window.STYLE.cine; return Object.assign({}, c, c[W > H ? '16x9' : '9x16'] || {}); };
    function kelvin(K) {   // black-body colour (sRGB 0..1), Tanner Helland fit: 1900 candle, 2700 tungsten, 3200 golden, 5600 sun, 6500 D65, 9000+ blue sky
      const t = cl(K, 1000, 40000) / 100; let r, g, b;
      if (t <= 66) { r = 255; g = 99.4708025861 * Math.log(t) - 161.1195681661; b = t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307; }
      else { r = 329.698727446 * Math.pow(t - 60, -0.1332047592); g = 288.1221695283 * Math.pow(t - 60, -0.0755148492); b = 255; }
      return [r, g, b].map((v) => cl(v, 0, 255) / 255);
    }
    const lin = (rgb) => { const c = new THREE.Color(rgb[0], rgb[1], rgb[2]).convertSRGBToLinear(); return [c.r, c.g, c.b]; };
    const colLin = (x) => (typeof x === 'number' ? lin(kelvin(x)) : (() => { const c = C(x); return [c.r, c.g, c.b]; })());     // Kelvin number or hex
    const colSRGB = (x) => (typeof x === 'number' ? kelvin(x) : (() => { const c = new THREE.Color(x); return [c.r, c.g, c.b]; })());
    const L3 = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u);
    E.kelvin = (K) => '#' + new THREE.Color(...kelvin(K)).getHexString();   // sRGB hex of a colour temperature (DOM, materials)

    // keyed(keys, resolve, lerp, dur): [[t, value, dur?], ...] → f(t). Before the first key = first value. At each key the
    // look starts moving to the new value and arrives after dur (eIO); overlapping transitions blend continuously.
    function keyed(keys, res, lerpF, dur0) {
      const K = keys.map((k) => [k[0], res(k[1]), k[2] == null ? dur0 : k[2]]).sort((x, y) => x[0] - y[0]);
      return (t) => { let s = K[0][1]; for (let i = 1; i < K.length; i++) { if (t <= K[i][0]) break; s = lerpF(s, K[i][1], eIO(P(t, K[i][0], Math.max(1e-3, K[i][2])))); } return s; };
    }

    // ---------------------------------------------------------------- light rig with colour temperature
    // dir = where the light comes FROM. space 'camera' (default): x right, y up, z towards the viewer, so a rim stays a rim
    // whatever the camera does. space 'world': world axes. k = Kelvin (or color: hex). others = multiplier for lights the
    // style/scene added itself (engine default lights are always switched off while the rig is on).
    const LIGHT = {
      studio: { key: { k: 6000, int: 1.25, dir: [-0.55, 0.75, 0.65] }, fill: { k: 6800, int: 0.45, dir: [0.85, -0.05, 0.55] }, rim: { k: 6500, int: 0.35, dir: [0.45, 0.6, -0.9] }, ambient: { k: 6800, g: 5600, int: 0.8 } },
      warm:   { key: { k: 3700, int: 1.35, dir: [-0.6, 0.7, 0.6] }, fill: { k: 5000, int: 0.42, dir: [0.85, 0, 0.55] }, rim: { k: 3300, int: 0.5, dir: [0.5, 0.55, -0.9] }, ambient: { k: 4300, g: 5200, int: 0.7 } },
      cool:   { key: { k: 7600, int: 1.2, dir: [-0.55, 0.75, 0.6] }, fill: { k: 9500, int: 0.45, dir: [0.85, 0, 0.55] }, rim: { k: 8500, int: 0.4, dir: [0.45, 0.6, -0.9] }, ambient: { k: 9000, g: 6800, int: 0.75 } },
      golden: { key: { k: 3000, int: 1.45, dir: [-0.85, 0.35, 0.45] }, fill: { k: 9500, int: 0.32, dir: [0.85, 0.1, 0.55] }, rim: { k: 2600, int: 0.8, dir: [0.6, 0.45, -0.9] }, ambient: { k: 4200, g: 8200, int: 0.55 } },
      tech:   { key: { k: 9000, int: 1.15, dir: [-0.5, 0.8, 0.55] }, fill: { k: 12000, int: 0.35, dir: [0.85, 0, 0.55] }, rim: { k: 2900, int: 0.9, dir: [0.55, 0.5, -0.9] }, ambient: { k: 11000, g: 7000, int: 0.5 } },
      night:  { key: { k: 11000, int: 0.85, dir: [-0.4, 0.9, 0.4] }, fill: { k: 14000, int: 0.2, dir: [0.85, 0, 0.55] }, rim: { k: 2400, int: 1.0, dir: [-0.6, 0.4, -0.9] }, ambient: { k: 13000, g: 9000, int: 0.32 } },
      drama:  { key: { k: 4300, int: 1.7, dir: [-0.9, 0.55, 0.25] }, fill: { k: 7000, int: 0.1, dir: [0.85, 0, 0.55] }, rim: { k: 7500, int: 1.15, dir: [0.7, 0.5, -0.8] }, ambient: { k: 6500, g: 4500, int: 0.2 } },
    };
    E.LIGHT = LIGHT;
    function resolveLight(p) {
      if (typeof p === 'string') p = { preset: p };
      const name = p.preset || 'studio', base = (SCINE().lights || {})[name] || LIGHT[name] || (console.warn('[cine] unknown light preset', name), LIGHT.studio);
      const RD = SCINE().rig || {}, pick = (k, d) => (p[k] != null ? p[k] : base[k] != null ? base[k] : RD[k] != null ? RD[k] : d), gain = pick('gain', 1);   // STYLE.cine.rig = {gain, others, space}: calibrate the rig to a style's own lights
      const one = (n) => { const q = Object.assign({}, base[n], p[n] || {}); return { c: colLin(q.color || q.k), i: q.int * gain, d: new THREE.Vector3(...q.dir).normalize().toArray() }; };
      const am = Object.assign({}, base.ambient, p.ambient || {});
      return { key: one('key'), fill: one('fill'), rim: one('rim'), amb: { c: colLin(am.color || am.k), g: colLin(am.ground || am.g || am.k), i: am.int * gain },
        others: pick('others', 1), space: pick('space', 'camera'), kAmb: am.color ? 6500 : am.k };
    }
    const lerpL = (a, b, u) => ({ c: L3(a.c, b.c, u), i: lerp(a.i, b.i, u), d: L3(a.d, b.d, u) });
    const lerpLight = (a, b, u) => ({ key: lerpL(a.key, b.key, u), fill: lerpL(a.fill, b.fill, u), rim: lerpL(a.rim, b.rim, u), amb: { c: L3(a.amb.c, b.amb.c, u), g: L3(a.amb.g, b.amb.g, u), i: lerp(a.amb.i, b.amb.i, u) }, others: lerp(a.others, b.others, u), space: b.space, kAmb: lerp(a.kAmb, b.kAmb, u) });
    E.light = (p) => { CINE.on = true; const s = resolveLight(p); CINE.light = () => s; return E; };
    E.lightKeys = (keys, o = {}) => { CINE.on = true; CINE.light = keyed(keys, resolveLight, lerpLight, o.dur == null ? 0.8 : o.dur); return E; };
    function rig() {
      if (CINE.rig) return CINE.rig;
      const R = { amb: new THREE.HemisphereLight(0xffffff, 0xffffff, 0), key: new THREE.DirectionalLight(0xffffff, 0), fill: new THREE.DirectionalLight(0xffffff, 0), rim: new THREE.DirectionalLight(0xffffff, 0) };
      Object.values(R).forEach((l) => { l.userData.cine = 1; scene.add(l); if (l.target) scene.add(l.target); }); return (CINE.rig = R);
    }

    // ---------------------------------------------------------------- grade (warm ↔ cool, exposure, saturation, contrast, lift)
    // An SVG colour matrix applied as a CSS filter to the 3D canvas and to E.gradeDom(...) layers (backdrop). Captions and
    // DOM words are never graded. temp −1 (cold blue) … +1 (hot orange); tint −1 green … +1 magenta.
    const G0 = { temp: 0, tint: 0, exposure: 0, sat: 1, contrast: 1, lift: 0 };
    const GRADE = { neutral: {}, studio: {}, warm: { temp: 0.35, sat: 1.04 }, cool: { temp: -0.35, sat: 0.96 }, golden: { temp: 0.5, sat: 1.08, contrast: 1.04, lift: 0.01 },
      tech: { temp: -0.45, contrast: 1.06, sat: 0.95 }, night: { temp: -0.6, exposure: -0.18, sat: 0.82, contrast: 1.08 }, drama: { contrast: 1.16, sat: 0.9, exposure: -0.06 } };
    E.GRADE = GRADE;
    const resolveGrade = (p) => { const named = (n) => (SCINE().grades || {})[n] || GRADE[n] || {}; return typeof p === 'string' ? Object.assign({}, G0, named(p)) : Object.assign({}, G0, p.preset ? named(p.preset) : {}, p); };
    const lerpGrade = (a, b, u) => { const o = {}; for (const k in G0) o[k] = lerp(a[k], b[k], u); return o; };
    E.grade = (p) => { CINE.on = true; const g = resolveGrade(p); CINE.grade = () => g; return E; };
    E.gradeKeys = (keys, o = {}) => { CINE.on = true; CINE.grade = keyed(keys, resolveGrade, lerpGrade, o.dur == null ? 0.8 : o.dur); return E; };
    E.gradeDom = (...sels) => { CINE.on = true; CINE.gradeDom.push(...sels); return E; };
    let gradeFE = null, gradeStr = '';
    function gradeApply(g) {
      const els = [out]; CINE.gradeDom.forEach((s) => (typeof s === 'string' ? els.push(...document.querySelectorAll(s)) : els.push(s)));
      const neutral = Object.keys(G0).every((k) => Math.abs(g[k] - G0[k]) < 1e-4);
      if (neutral) { els.forEach((el) => { if (el.__cineGrade) { el.style.filter = el.__cineGrade.prev; el.__cineGrade = null; } }); return; }
      if (!gradeFE) {
        const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
        const f = document.createElementNS(NS, 'filter'); f.setAttribute('id', 'to3dGrade'); f.setAttribute('color-interpolation-filters', 'sRGB'); f.setAttribute('x', '0'); f.setAttribute('y', '0'); f.setAttribute('width', '1'); f.setAttribute('height', '1');
        gradeFE = document.createElementNS(NS, 'feColorMatrix'); gradeFE.setAttribute('type', 'matrix'); f.appendChild(gradeFE); svg.appendChild(f); document.body.appendChild(svg);
      }
      const ex = Math.pow(2, g.exposure), G = [ex * (1 + 0.16 * g.temp + 0.04 * g.tint), ex * (1 + 0.03 * g.temp - 0.08 * g.tint), ex * (1 - 0.2 * g.temp + 0.04 * g.tint)];
      const s = g.sat, Lw = [0.2126, 0.7152, 0.0722], k = (1 - g.lift) * g.contrast, off = (1 - g.lift) * 0.5 * (1 - g.contrast) + g.lift, M = [];
      for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) M.push(((1 - s) * Lw[j] + (i === j ? s : 0)) * G[j] * k); M.push(0, off); }
      M.push(0, 0, 0, 1, 0); const str = M.map((v) => v.toFixed(4)).join(' ');
      if (str !== gradeStr) { gradeStr = str; gradeFE.setAttribute('values', str); }
      els.forEach((el) => { if (!el.__cineGrade) { el.__cineGrade = { prev: el.style.filter || '' }; el.style.filter = 'url(#to3dGrade)'; } });
    }

    // ---------------------------------------------------------------- atmospheric depth: fog tied to the focus distance
    // E.fog({ color, k, mix, near, far, abs })  -  color = the backdrop colour (things fade INTO the background); k = Kelvin tint
    // mixed in by mix ('auto' = the ambient temperature of the current light); near/far = multiples of the camera→focus
    // distance (abs:true = world units). E.fog(false) removes fog.
    const FOG0 = { color: '#cdd5e3', k: 'auto', mix: 0.25, near: 1.4, far: 5, abs: false };
    const resolveFog = (p) => { if (p === false) return null; p = Object.assign({}, FOG0, CINE.fogBase || {}, typeof p === 'object' ? p : {}); return { c: colLin(p.color), k: p.k, mix: p.mix, near: p.near, far: p.far, abs: p.abs }; };
    const lerpFog = (a, b, u) => (!a || !b ? (u < 0.5 ? a : b) : { c: L3(a.c, b.c, u), k: typeof a.k === 'number' && typeof b.k === 'number' ? lerp(a.k, b.k, u) : u < 0.5 ? a.k : b.k, mix: lerp(a.mix, b.mix, u), near: lerp(a.near, b.near, u), far: lerp(a.far, b.far, u), abs: b.abs });
    E.fog = (p) => { CINE.on = true; const f = resolveFog(p); CINE.fog = () => f; return E; };
    E.fogKeys = (keys, o = {}) => { CINE.on = true; CINE.fog = keyed(keys, resolveFog, lerpFog, o.dur == null ? 0.8 : o.dur); return E; };
    let fogObj = null;

    // ---------------------------------------------------------------- mood = light + grade (+ fog) per beat, one call
    // E.mood([[t, 'golden'], [t2, {light:'tech', grade:{temp:-0.3}, fog:{k:9000}}, dur?], ...]). A name means the light
    // preset AND the grade preset of that name (or STYLE.cine.moods[name]). Missing parts carry over from the previous key.
    E.mood = function (keys, o = {}) {
      const named = (n) => (SCINE().moods || {})[n] || { light: n, grade: n };
      let pl = null, pg = null, pf = null; const LK = [], GK = [], FK = [];
      keys.forEach(([t, m, d]) => { m = typeof m === 'string' ? named(m) : m; if (m.light != null) pl = m.light; if (m.grade != null) pg = m.grade; if (m.fog != null) pf = m.fog;
        if (pl != null) LK.push([t, pl, d]); if (pg != null) GK.push([t, pg, d]); if (pf != null) FK.push([t, pf, d]); });
      if (LK.length) E.lightKeys(LK, o); if (GK.length) E.gradeKeys(GK, o); if (FK.length) E.fogKeys(FK, o); return E;
    };

    // ---------------------------------------------------------------- spotlight: one focus at a time, glides between targets
    // E.spot(target, { t:[a,b], radius, dim, dimColor, k, int, dimLight, glide, fade, focus, light })
    //   target = Object3D | [x,y,z] | Vector3 | (t) => [x,y,z]. Inside [a,b] a warm spot (k Kelvin) pools light on the target,
    //   the other lights drop by dimLight and a screen vignette (dimColor, cool & dark) closes in around it; the DOF focus
    //   follows it. A spot that starts within `glide` s of the previous one's end GLIDES there (never jumps); overlapping
    //   windows hand over at the later start, so there is never more than one focus.
    let spotL = null;
    E.spot = function (target, o = {}) {
      o = Object.assign({ t: [0, END], radius: 1.2, dim: 0.38, dimColor: '#0a1020', k: 3400, int: 1.1, dimLight: 0.35, glide: 0.45, fade: 0.35, warm: 0.45, focus: true, light: true }, SCINE().spot || {}, o);
      CINE.on = true; CINE.spots.push(Object.assign({}, o, { tg: target, a: o.t[0], b: o.t[1] })); CINE.spots.sort((x, y) => x.a - y.a);
      if (!spotL && o.light) { spotL = new THREE.SpotLight(0xffffff, 0, 0, 0.5, 0.75); spotL.userData.cine = 1; scene.add(spotL, spotL.target); }
      return E;
    };
    function tpos(tg, t) {
      if (tg && tg.isObject3D) { tg.updateWorldMatrix(true, false); return tg.getWorldPosition(new THREE.Vector3()); }
      if (typeof tg === 'function') { const r = tg(t); return r.isVector3 ? r.clone() : new THREE.Vector3(r[0], r[1], r[2]); }
      return tg.isVector3 ? tg.clone() : new THREE.Vector3(tg[0], tg[1], tg[2]);
    }
    function spotAt(t) {
      const SP = CINE.spots;
      for (let i = 0; i < SP.length; i++) {
        const s = SP[i], n = SP[i + 1], p = SP[i - 1], toNext = n && n.a <= s.b + n.glide, end = toNext ? n.a : s.b + s.fade;
        if (t < s.a || t >= end) continue;
        const fromPrev = p && s.a <= p.b + s.glide, w = (fromPrev ? 1 : eIO(P(t, s.a, s.fade))) * (toNext ? 1 : 1 - eIO(P(t, s.b, s.fade)));
        const r = { s, w, pos: tpos(s.tg, t), radius: s.radius, dim: s.dim, k: s.k, int: s.int, warm: s.warm, dc: colSRGB(s.dimColor) };
        if (fromPrev) { const u = eIO(P(t, s.a, s.glide)); if (u < 1) { r.pos = tpos(p.tg, t).lerp(r.pos, u); r.radius = lerp(p.radius, r.radius, u); r.dim = lerp(p.dim, r.dim, u); r.k = lerp(p.k, r.k, u); r.int = lerp(p.int, r.int, u); r.warm = lerp(p.warm, r.warm, u); r.dc = L3(colSRGB(p.dimColor), r.dc, u); } }
        return r;
      }
      return null;
    }
    E.focusOn = (tg) => { CINE.on = true; CINE.focus = tg; return E; };   // DOF focus override (Object3D | vec | fn | null)

    // ---------------------------------------------------------------- parallax + depth layers
    // E.parallax(objs, rate, {mask, t0}): objects move with the camera by `rate` × its displacement since t0 (rate > 0 = reads
    //   farther, < 0 = nearer / passes faster). E.layers({bg, mid, fg}, {parallax, rates, haze, shade}) = depth layering:
    //   parallax per layer + bg hazed toward the fog colour + fg slightly darker. E.parallaxDom([[selector, rate], ...], {max})
    //   shifts DOM layers with the camera (rate 0.1–0.3 = backdrop, > 1 = foreground decor). Captions are refused.
    E.parallax = function (objs, rate, o = {}) {
      if (objs && !Array.isArray(objs) && !objs.isObject3D) return E.layers(objs, Object.assign({ haze: 0, shade: 0 }, rate || {}));
      CINE.on = true; CINE.par.push({ objs: [].concat(objs).flat(3), rate, mask: o.mask || [1, 1, 0.5] }); if (o.t0 != null) CINE.parT0 = o.t0; return E;
    };
    E.layers = function (L, o = {}) {
      const amt = o.parallax == null ? (W > H ? 1 : 0.75) : o.parallax, rates = Object.assign({ bg: 0.3, mid: 0, fg: -0.25 }, o.rates || {});
      ['bg', 'mid', 'fg'].forEach((n) => { const objs = [].concat(L[n] || []).flat(3); if (!objs.length) return; objs.forEach((ob) => (ob.userData.depthLayer = n));
        if (rates[n] * amt) E.parallax(objs, rates[n] * amt, o);
        const hz = o.haze == null ? 0.25 : o.haze, sh = o.shade == null ? 0.12 : o.shade;
        if (n === 'bg' && hz > 0) CINE.haze.push({ objs, k: hz, to: 'fog' }); if (n === 'fg' && sh > 0) CINE.haze.push({ objs, k: sh, to: 'black' }); });
      CINE.on = true; return E;
    };
    E.parallaxDom = function (list, o = {}) {
      CINE.on = true; const max = o.max || 0.05 * Math.max(W, H);
      list.forEach(([sel, rate]) => { if (/cap|caption/i.test(String(sel))) { console.warn('[cine] parallaxDom: captions never move with the camera', sel); return; } CINE.dom.push({ sel, rate, max }); });
      return E;
    };
    // E.passBy(obj, { t:[a,b], depth, from, to, y }): a foreground element crosses the frame close to the lens (camera space,
    // constant speed), blurred by the near DOF slice. depth = fraction of the focus distance; from/to/y = fractions of the half frame.
    E.passBy = function (obj, o = {}) { CINE.on = true; CINE.pass.push(Object.assign({ obj, t: [0, 1], depth: 0.4, from: 1.3, to: -1.3, y: -0.3 }, o)); return E; };
    function camRef() {
      if (CINE.ref) return CINE.ref; if (!E.camAt) return (CINE.ref = cam.position.clone());
      const p = cam.position.clone(), q = cam.quaternion.clone(), tg = E.camTarget; E.camAt(CINE.parT0); CINE.ref = cam.position.clone();
      cam.position.copy(p); cam.quaternion.copy(q); cam.updateMatrixWorld(); E.camTarget = tg; return CINE.ref;
    }

    // ---------------------------------------------------------------- per-frame passes
    function cinePre(t) {
      const undo = [], tgt = E.camTarget || new THREE.Vector3(), sp = CINE.spots.length ? spotAt(t) : null;
      const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1), fwd = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 2).negate();
      // parallax (3D): restored after render
      if (CINE.par.length) { const d = cam.position.clone().sub(camRef());
        CINE.par.forEach((L) => { const off = new THREE.Vector3(d.x * L.mask[0], d.y * L.mask[1], d.z * L.mask[2]).multiplyScalar(L.rate); L.objs.forEach((ob) => { ob.position.add(off); undo.push(() => ob.position.sub(off)); }); }); }
      CINE.fp = CINE.focus ? tpos(CINE.focus, t) : sp && sp.s.focus ? tgt.clone().lerp(sp.pos, sp.w) : tgt.clone();
      const fd = Math.max(0.1, cam.position.distanceTo(CINE.fp)), th = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
      // foreground pass-by (owned objects)
      CINE.pass.forEach((p) => { const on = t >= p.t[0] && t <= p.t[1]; p.obj.visible = on; if (!on) return; const z = fd * p.depth, hh = z * th, hw = hh * cam.aspect, u = P(t, p.t[0], p.t[1] - p.t[0]);
        p.obj.position.copy(cam.position).addScaledVector(fwd, z).addScaledVector(right, lerp(p.from, p.to, u) * hw).addScaledVector(up, p.y * hh); p.obj.quaternion.copy(cam.quaternion); });
      // lights: rig from the light state, everything else scaled (engine defaults off under a rig; spot dims the rest)
      const Ls = CINE.light ? CINE.light(t) : null, dimM = sp ? 1 - sp.s.dimLight * sp.w : 1;
      if (Ls) { const R = rig(), aim = CINE.fp;
        [['key', 1 - 0.5 * (1 - dimM)], ['fill', dimM], ['rim', 1]].forEach(([n, m]) => { const l = R[n], s = Ls[n], v = new THREE.Vector3(...s.d); if (Ls.space === 'camera') v.applyQuaternion(cam.quaternion);
          l.color.setRGB(...s.c); l.intensity = s.i * m; l.position.copy(aim).addScaledVector(v, 30); l.target.position.copy(aim); l.target.updateMatrixWorld(); });
        R.amb.color.setRGB(...Ls.amb.c); R.amb.groundColor.setRGB(...Ls.amb.g); R.amb.intensity = Ls.amb.i * dimM; }
      if (Ls || dimM !== 1) scene.traverse((l) => { if (!l.isLight || l.userData.cine) return; const f = (Ls ? (BASE_LIGHTS.includes(l) ? 0 : Ls.others) : 1) * dimM; if (f === 1) return; const pre = l.intensity; l.intensity = pre * f; undo.push(() => (l.intensity = pre)); });
      if (spotL) { if (sp && sp.s.light && sp.w > 0) { const D = cam.position.distanceTo(sp.pos), toCam = cam.position.clone().sub(sp.pos).normalize();
          spotL.position.copy(sp.pos).addScaledVector(toCam, D * 0.45).addScaledVector(up, D * 0.6); spotL.target.position.copy(sp.pos); spotL.target.updateMatrixWorld();
          spotL.angle = Math.min(1.2, Math.atan(sp.radius * 1.6 / spotL.position.distanceTo(sp.pos))); spotL.color.setRGB(...lin(kelvin(sp.k))); spotL.intensity = sp.int * sp.w; } else spotL.intensity = 0; }
      // fog (atmospheric depth), colour-temperature aware
      if (CINE.fog) { const F = CINE.fog(t);
        if (!F) scene.fog = null;
        else { fogObj = fogObj || new THREE.Fog(0xffffff, 1, 2); scene.fog = fogObj; const k = F.k === 'auto' ? (Ls ? Ls.kAmb : null) : F.k, c = k ? L3(F.c, colLin(k), F.mix) : F.c;
          fogObj.color.setRGB(...c); fogObj.near = F.abs ? F.near : F.near * fd; fogObj.far = F.abs ? F.far : F.far * fd; } }
      // depth layers: bg hazed toward the fog colour, fg darkened (restored after render)
      if (CINE.haze.length) { const seen = new Set(), fogC = scene.fog ? scene.fog.color : null;
        CINE.haze.forEach((h) => { const to = h.to === 'fog' ? fogC : new THREE.Color(0, 0, 0); if (!to) return;
          h.objs.forEach((ob) => ob.traverse((n) => { if (!n.material) return; [].concat(n.material).forEach((m) => { if (!m.color || seen.has(m)) return; seen.add(m); const pre = m.color.clone(); m.color.lerp(to, h.k); undo.push(() => m.color.copy(pre)); }); })); }); }
      return undo;
    }
    function cinePost(T) {
      const sp = CINE.spots.length ? spotAt(T) : null;
      if (sp && sp.dim > 0 && sp.w > 0.001) {   // screen-space pool: dims and cools everything around the focus (captions sit above #out)
        const pc = sp.pos.clone().project(cam);
        if (pc.z < 1) { const [x, y] = E.project(sp.pos), right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), [x2, y2] = E.project(sp.pos.clone().addScaledVector(right, sp.radius));
          const rp = Math.max(40, Math.hypot(x2 - x, y2 - y)), c = sp.dc.map((v) => Math.round(v * 255)).join(','), g = ctx.createRadialGradient(x, y, rp * 0.9, x, y, rp * 2.4 + 0.3 * Math.max(W, H));
          g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(1, `rgba(${c},${(sp.dim * sp.w).toFixed(3)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
          if (sp.warm > 0) {   // warm soft-light pool on the subject: the focus stays warmer than its surroundings even under a cool grade
            const kc = kelvin(sp.k).map((v) => Math.round(v * 255)).join(','), g2 = ctx.createRadialGradient(x, y, 0, x, y, rp * 1.5);
            g2.addColorStop(0, `rgba(${kc},${(sp.warm * sp.w).toFixed(3)})`); g2.addColorStop(0.6, `rgba(${kc},${(sp.warm * sp.w * 0.5).toFixed(3)})`); g2.addColorStop(1, `rgba(${kc},0)`);
            ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H); ctx.restore(); } }
      }
      if (CINE.grade) gradeApply(CINE.grade(T));
      if (CINE.dom.length) {
        const d = cam.position.clone().sub(camRef()), right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
        const fd = Math.max(0.1, cam.position.distanceTo(CINE.fp || E.camTarget || new THREE.Vector3())), pxU = H / (2 * fd * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)));
        const dx = d.dot(right) * pxU, dy = d.dot(up) * pxU, soft = (v, m) => m * Math.tanh(v / m);
        CINE.dom.forEach((L) => { const els = typeof L.sel === 'string' ? document.querySelectorAll(L.sel) : [L.sel]; const sx = soft(-L.rate * dx, L.max), sy = soft(L.rate * dy, L.max);
          els.forEach((el) => (el.style.translate = `${sx.toFixed(2)}px ${sy.toFixed(2)}px`)); });
      }
    }
    // E.cine(params?) applies a cinematography preset object (default: STYLE.cine)  -  light, grade, fog, gradeDom, parallax.dom.
    // The engine calls E.cine(null, {defaults:true}) after the build when STYLE.cine exists: it only fills what the scenes left unset.
    E.cine = function (c, o = {}) {
      c = c || SCINE(); const soft = !!o.defaults;
      if (c.light && !(soft && CINE.light)) E.light(c.light);
      if (c.grade && !(soft && CINE.grade)) E.grade(c.grade);
      if (c.fog != null && !(soft && CINE.fog)) E.fog(c.fog);
      if (c.gradeDom) [].concat(c.gradeDom).forEach((s) => { if (!CINE.gradeDom.includes(s)) CINE.gradeDom.push(s); });
      if (c.parallax && c.parallax.dom && !(soft && CINE.dom.length)) E.parallaxDom(c.parallax.dom, c.parallax);
      return E;
    };
    E.cineAt = (t) => ({ spot: CINE.spots.length ? spotAt(t) : null, light: CINE.light && CINE.light(t), grade: CINE.grade && CINE.grade(t), fog: CINE.fog && CINE.fog(t) });   // debug / QA
    CINE.fogBase = SCINE().fog && typeof SCINE().fog === 'object' ? SCINE().fog : null;

    // ---------------------------------------------------------------- update loop + motion blur windows
    const U = []; E.on = (f) => U.push(f); const POST = []; E.post = (f) => POST.push(f);
    const BLUR = []; E.motionBlur = (a, b, samples = 6, shutter = 0.6 / 30) => BLUR.push([a, b, samples, shutter]);
    let ready = false, lastT = 0;
    // depth of field: three depth slices (far / focus / near) by camera clip planes; out-of-focus slices are blurred.
    // E.dof = { near: 0.7, far: 1.45, blurNear: 7, blurFar: 6 } (multiples of the distance to the camera target); null = off
    E.dof = null; const comp = document.createElement('canvas'); comp.width = W; comp.height = H; const cc = comp.getContext('2d');
    function frame(t) {
      U.forEach((f) => f(t)); E.camAt && E.camAt(t);
      const undo = CINE.on ? cinePre(t) : null, res = draw();
      if (undo) for (let i = undo.length - 1; i >= 0; i--) undo[i]();
      return res;
    }
    function draw() {
      if (!E.dof || !E.camTarget) { renderer.render(scene, cam); return glc; }
      const f = cam.position.distanceTo((CINE.on && CINE.fp) || E.camTarget), n0 = cam.near, f0 = cam.far; cc.clearRect(0, 0, W, H);   // focus = camera target, or the spotlight (auto-focus)
      const SL = E.dof.slices ? E.dof.slices.map(([a, b, bl]) => [a == null ? n0 : f * a, b == null ? f0 : f * b, bl]) : [[f * E.dof.far, f0, E.dof.blurFar], [f * E.dof.near, f * E.dof.far, 0], [n0, f * E.dof.near, E.dof.blurNear]];
      SL.forEach(([a, b, bl]) => {
        cam.near = a; cam.far = b; cam.updateProjectionMatrix(); renderer.render(scene, cam); cc.filter = bl ? `blur(${bl}px)` : 'none'; cc.drawImage(glc, 0, 0); });
      cc.filter = 'none'; cam.near = n0; cam.far = f0; cam.updateProjectionMatrix(); return comp;
    }
    function renderAt(T) {
      lastT = T; if (!ready) return; ctx.clearRect(0, 0, W, H);
      const bw = BLUR.find((b) => T >= b[0] && T < b[1]);
      if (bw) { const [, , K, sh] = bw; for (let i = 0; i < K; i++) { const c = frame(Math.max(0, T - sh * (K - 1 - i) / (K - 1))); ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(c, 0, 0); } ctx.globalAlpha = 1; }
      else { ctx.drawImage(frame(T), 0, 0); }
      if (CINE.on) cinePost(T);
      POST.forEach((f) => f(T));
    }
    E.build = function (fn) {
      window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
      window.__hf.buildReady.scene = Promise.all([...['500', '600', '700', '800'].map((w) => `${w} 40px Inter`), ...(opt.fonts || [])].map((f) => document.fonts ? document.fonts.load(f) : Promise.resolve()))
        .then(() => { fn(E); if (window.STYLE && window.STYLE.cine && opt.cine !== false) E.cine(null, { defaults: true }); ready = true; renderAt(lastT); });
      window.addEventListener('hf-seek', (e) => renderAt(e.detail.time));
      tl.eventCallback('onUpdate', () => renderAt(tl.time()));
    };
    return E;
  };
  window.TO3D = TO3D;
})();
