// Closed-form physics for HyperFrames: every function is a pure function of t (seek-safe, no state).
// Units: scene units and seconds. g defaults to a "miniature" gravity that reads right on camera.
(function () {
  const G = 9.0;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

  // Drop from height h at t0 (v0 = 0), bounce on y = 0 with restitution e. Returns {y, vy, landed, impact, sinceHit, hits}.
  // impact = speed of the most recent hit (0..), sinceHit = seconds since it (for squash / dust).
  function fall(t, t0, h, e = 0.32, g = G, maxB = 4) {
    let dt = t - t0; if (dt <= 0) return { y: h, vy: 0, landed: false, impact: 0, sinceHit: 1e9, hits: 0 };
    let tf = Math.sqrt(2 * h / g);                         // first contact
    if (dt < tf) return { y: h - 0.5 * g * dt * dt, vy: -g * dt, landed: false, impact: 0, sinceHit: 1e9, hits: 0 };
    dt -= tf; let v = g * tf, hits = 1, lastImpact = v;
    for (let b = 0; b < maxB; b++) {
      const vu = v * e; if (vu < 0.15) break;              // rest
      const tb = 2 * vu / g;                               // airtime of this hop
      if (dt < tb) return { y: vu * dt - 0.5 * g * dt * dt, vy: vu - g * dt, landed: true, impact: lastImpact, sinceHit: dt, hits };
      dt -= tb; v = vu; hits++; lastImpact = vu;
    }
    return { y: 0, vy: 0, landed: true, impact: lastImpact, sinceHit: dt, hits };
  }

  // Squash & stretch from an impact: volume-preserving, decays fast. Returns [sx, sy].
  function squash(impact, since, k = 0.06, decay = 0.09) {
    const a = cl(impact * k, 0, 0.35) * Math.exp(-since / decay) * Math.cos(since * 38);
    return [1 + a * 0.5, 1 - a];
  }

  // Damped harmonic motion (spring / pendulum). Underdamped for zeta < 1. x(0) = x0, x'(0) = v0.
  function damped(t, t0, x0, v0, w, zeta) {
    const dt = t - t0; if (dt <= 0) return x0;
    if (zeta >= 1) { const a = x0, b = v0 + w * x0; return (a + b * dt) * Math.exp(-w * dt); }
    const wd = w * Math.sqrt(1 - zeta * zeta), env = Math.exp(-zeta * w * dt);
    return env * (x0 * Math.cos(wd * dt) + (v0 + zeta * w * x0) / wd * Math.sin(wd * dt));
  }
  // Spring from a to b starting at t0 (overshoots, settles). w ~ stiffness (rad/s), zeta ~ damping.
  const spring = (t, t0, a, b, w = 14, zeta = 0.38, v0 = 0) => b + damped(t, t0, a - b, v0, w, zeta);
  // Pendulum of string length L (natural w = sqrt(g/L)), released at angle th0 (rad) with angular speed om0.
  const pendulum = (t, t0, th0, L = 0.5, zeta = 0.08, om0 = 0) => damped(t, t0, th0, om0, Math.sqrt(G / L), zeta);

  // Ballistic throw: leaves p0 at t0, lands on p1 after T seconds under gravity (y up). Returns [x,y,z] and velocity.
  function ballistic(t, t0, p0, p1, T, g = G) {
    const u = cl(t - t0, 0, T);
    const v0 = [(p1[0] - p0[0]) / T, (p1[1] - p0[1]) / T + 0.5 * g * T, (p1[2] - p0[2]) / T];
    return { p: [p0[0] + v0[0] * u, p0[1] + v0[1] * u - 0.5 * g * u * u, p0[2] + v0[2] * u], v: [v0[0], v0[1] - g * u, v0[2]], done: t - t0 >= T, started: t >= t0 };
  }

  // Slide with kinetic friction after landing: start speed v (units/s), decel mu*g. Returns distance travelled.
  function slide(t, t0, v, mu = 0.6, g = G) { const dt = t - t0; if (dt <= 0) return 0; const a = mu * g, ts = v / a; const u = Math.min(dt, ts); return v * u - 0.5 * a * u * u; }

  // Hinged lid/page falling open under gravity: angle goes 0 -> target (rad, |target| <= PI), accelerating as torque grows,
  // then slaps down with a damped bounce. kick = initial angular speed from the hand.
  function hingeFall(t, t0, target, kick = 6.6, g = G, len = 0.5, e = 0.25) {
    const dt = t - t0; if (dt <= 0) return 0;
    const s = Math.sign(target), A = Math.abs(target);
    // integrate theta'' = (g/len)*sin(theta) (falls away from vertical) with a coarse closed loop (pure: fixed steps from t0)
    const h = 1 / 240; let th = 0.0001, om = kick, tt = 0, hits = 0;
    const n = Math.min(4000, Math.ceil(dt / h));
    for (let i = 0; i < n; i++) {
      const acc = -(g / len) * Math.cos(th);   // gravity closes it below vertical, throws it open past vertical
      om += acc * h; th += om * h; tt += h;
      if (th >= A) { th = A - (th - A); om = -om * e; hits++; if (Math.abs(om) < 0.3) { th = A; om = 0; } }
    }
    return s * Math.min(th, A);
  }

  // Orientation along a velocity with banking from lateral acceleration (for paper planes, flying cards).
  function bank(v, a, k = 0.12) { const sp = Math.hypot(v[0], v[2]) || 1e-6; const lat = (v[0] * a[2] - v[2] * a[0]) / sp; return Math.max(-1.1, Math.min(1.1, -lat * k)); }


  // Page hanging from a top ring flipped over the top: phi 0 = hanging in front, PI = straight up-over, target ~ PI+0.3 = resting behind.
  // Pendulum torque -(g/L) sin(phi); a hand kick > 2*sqrt(g/L) sends it over; it then falls behind and taps the stand with a small bounce.
  function swingOver(t, t0, target, kick = 10.6, L = 0.5, e = 0.2, g = G) {
    const dt = t - t0; if (dt <= 0) return 0;
    const h = 1 / 240; let ph = 0, om = kick; const n = Math.min(4000, Math.ceil(dt / h));
    for (let i = 0; i < n; i++) { om += -(g / L) * Math.sin(ph) * h - 0.25 * om * h; ph += om * h;
      if (ph >= target) { ph = target - (ph - target); om = -Math.abs(om) * e; if (Math.abs(om) < 0.25) { ph = target; om = 0; } } }
    return ph;
  }
  // Hanging object dropped on a string/cord: free fall of h until taut, then elastic bounce + pendulum swing.
  // Returns {dy, th, taut}: dy = vertical offset from rest (0 when settled), th = swing angle (rad).
  function hang(t, t0, h = 1.2, kick = 1.0, L = 0.45, k = 15, zeta = 0.24, g = G) {
    const dt = t - t0; if (dt <= 0) return { dy: h, th: 0, taut: false };
    const tt = Math.sqrt(2 * h / g); if (dt < tt) return { dy: h - 0.5 * g * dt * dt, th: 0.05 * Math.sin(dt * 9), taut: false };
    const v = g * tt; return { dy: damped(t, t0 + tt, 0, -v * 0.55, k, zeta), th: damped(t, t0 + tt, 0, kick, Math.sqrt(g / L), 0.09), taut: true };
  }
  // Pulled away upwards by the string from t1 (accelerating). Returns upward offset.
  const yank = (t, t1, a = 16, v0 = 0.8) => (t <= t1 ? 0 : v0 * (t - t1) + 0.5 * a * (t - t1) * (t - t1));
  window.PHYS = { G, fall, squash, damped, spring, pendulum, ballistic, slide, hingeFall, bank, swingOver, hang, yank };
})();
