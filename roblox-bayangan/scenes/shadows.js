// "Bayangan Kabur": Bara and his runaway shadow, night city + dark alley.
// One shot per line, 2 sub-shots per line where the line is long.
import { setThree, T, D, cl, Classic, loadMouth, renderShot, loadFonts, mat, box, sign, direct, captions, world, texturize, life, grade } from '../lib/blocky/index.js'

function dog() {
  const g = new T.Group(), c = '#7a5a3a'
  box(g, 1.0, 0.7, 1.9, c, 0, 0.9, 0); box(g, 0.7, 0.7, 0.7, c, 0, 1.45, 1.05)
  for (const s of [-1, 1]) box(g, 0.18, 0.28, 0.12, c, s * 0.22, 1.88, 1.05)
  g.userData.legs = [[-0.3, 0.6], [0.3, 0.6], [-0.3, -0.6], [0.3, -0.6]].map(([x, z]) => box(g, 0.22, 0.6, 0.22, c, x, 0.3, z))
  g.userData.carried = true; texturize(g); return g
}

export default {
  async create({ THREE, scene }) {
    setThree(THREE); await loadFonts()
    const w = world({ kind: 'city', theme: 'night', seed: 7 }); scene.add(w.root); scene.fog = w.fog
    w.clear(200, 0, 50)
    const S = { mouth: await loadMouth(), mood: w.mood, look: [0, 0, 0], tone: 'night' }
    // dark alley at x = 200, with a cracked shop mirror at the back
    const al = new T.Group(); al.position.set(200, 0, 0); scene.add(al)
    box(al, 20, 0.2, 18, '#3a3a44', 0, 0.1, 0)
    box(al, 0.5, 12, 18, '#2c2c38', -10, 6, 0); box(al, 0.5, 12, 18, '#2c2c38', 10, 6, 0)
    box(al, 20, 12, 0.5, '#232330', 0, 6, -9)
    const mir = new T.Group(); mir.position.set(0, 0, -8.6); al.add(mir)
    box(mir, 5, 7, 0.3, '#8a6a3a', 0, 4.5, 0)
    const glass = new T.Mesh(new T.PlaneGeometry(4.2, 6.2), new T.MeshStandardMaterial({ color: '#cfe8ff', roughness: 0.15, metalness: 0.4, emissive: '#5a7a99', emissiveIntensity: 0.4 }))
    glass.position.set(0, 4.5, 0.2); mir.add(glass)
    const crackTex = await new T.TextureLoader().loadAsync('/textures/mirror/crack-overlay.png'); crackTex.colorSpace = T.SRGBColorSpace
    const crack = new T.Mesh(new T.PlaneGeometry(4.2, 6.2), new T.MeshBasicMaterial({ map: crackTex, transparent: true, depthWrite: false })); crack.position.set(0, 4.5, 0.3); mir.add(crack)
    const lamp = new T.PointLight('#ffd9a0', 120, 30); lamp.position.set(200, 8, -2); scene.add(lamp)
    const fill = new T.PointLight('#cfe8ff', 90, 25); fill.position.set(200, 6, 8); scene.add(fill)
    const townFill = new T.PointLight('#cfe8ff', 80, 25); townFill.position.set(0, 6, 10); scene.add(townFill)
    texturize(al)
    S.dog = dog(); scene.add(S.dog)
    const C = (o) => { const c = Classic(o); scene.add(c.root); return c }
    S.bara = C({ name: 'bara', skin: '#d3ab88', top: { kind: 'hoodie', color: '#2e4a6b' }, pants: { kind: 'jeans' }, hair: { style: 'messy', color: '#231d1c' }, scale: 0.9, seed: 7 })
    S.shadow = C({ name: 'shadow', skin: '#4a4a5e', top: { kind: 'hoodie', color: '#2a2a38' }, pants: { kind: 'plain', color: '#2a2a38' }, hair: { style: 'messy', color: '#22222a' }, scale: 0.9, seed: 99 })
    S.all = [S.bara, S.shadow]
    S.L = life(w, { people: 3, cars: 0, seed: 7, stage: [[0, 0, 14], [200, 0, 12]] }); scene.add(S.L.root)
    return S
  },
  update(env) {
    const { state: S, globalT: t, index: k, raw, dur } = env
    const d = direct(env, [...S.all, ...S.L.people])
    const { show, cam, at, hop, gest, pop, talk, laugh } = d
    const { bara, shadow } = S
    let u = raw
    const cut = (...ws) => { const n = d.cut(...ws); u = d.u; return n }
    S.dog.visible = false
    S.tone = 'night'
    let place = [0, 0, 0]
    if (k === 0) {
      const n = cut('bayangan', 'kabur')
      show(bara, -2.0, 0, 0, 0, 'worried'); show(shadow, 2.0, 0, 0, 0, 'grin')
      talk(bara)
      if (n === 0) d.shot('wide', bara, { side: -20 })
      else cam([0, 4.2, 16], [0, 2.8, 0], 50)
    } else if (k === 1) {
      const n = cut('bara', 'penakut')
      show(bara, 0, 0, 0, 0, n ? 'scared' : 'worried'); talk(bara); gest(bara)
      if (n === 0) d.shot('medium', bara, { side: 15 })
      else d.shot('face', bara, { side: -10 })
    } else if (k === 2) {
      const n = cut('lepas', 'lari')
      show(bara, -2, 0, 6, 0, 'worried'); talk(bara)
      d.walk(shadow, 2, 0, 10 - raw * 3.2, 180, 'grin', 5)
      if (n === 0) d.shot('wide', bara, { side: 30 })
      else if (n === 1) d.shot('low', shadow, { side: -30 })
      else d.shot('medium', bara, { side: 30 }) // n=2: the shadow has run too far for Bara to stay in the low shot; frame Bara reacting instead
    } else if (k === 3) {
      const n = cut('jendela', 'lompat')
      S.dog.visible = true; S.dog.position.set(1.5, 0, -4); S.dog.rotation.y = D(120)
      S.dog.userData.legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 12 + (i % 2) * Math.PI) * 0.6 })
      show(bara, -1.5, 0, 4, 0, 'oh'); talk(bara)
      show(shadow, 1.5, 0, -2, 0, 'happy'); shadow.pose({ legL: [Math.sin(t * 10) * 30], legR: [-Math.sin(t * 10) * 30] })
      if (n === 0) d.shot('medium', bara, { side: 20 })
      else d.shot('wide', shadow, { side: -20 })
    } else if (k === 4) {
      const n = cut('balik')
      show(bara, 0, 0, 0, 0, n ? 'sad' : 'worried'); talk(bara)
      if (n === 0) d.shot('medium', bara, { side: 0 })
      else d.shot('face', bara, { side: 15 })
    } else if (k === 5) {
      const n = cut('gang', 'pasar', 'menara')
      d.walkTo(bara, [-2, 12], [-2, -10], 'worried', 4.5)
      talk(bara)
      if (n === 0) d.shot('wide', bara, { side: 40 })
      else d.shot('medium', bara, { side: -30 })
    } else if (k === 6) {
      place = [200, 0, 0]
      const n = cut('ujung', 'cermin')
      show(shadow, 200, 0, -4, 0, 'neutral')
      show(bara, 197, 0, 0, 0, 'scared'); if (n === 0) talk(bara)
      if (n === 0) { cam([198.5, 4.5, 12], [198.5, 4.5, -4], 50); } // centred on the Bara/shadow midpoint so Bara's face stays in frame while he talks
      else d.shot('medium', shadow, { side: 10 })
    } else if (k === 7) {
      place = [200, 0, 0]
      const n = cut('arah', 'dadanya')
      show(shadow, 200, 0, -4, 0, 'neutral'); shadow.pose({ armR: [95, 0], head: [0, 0, 0] })
      show(bara, 197, 0, 0, 0, 'oh'); if (n === 0) talk(bara)
      if (n === 0) cam([198.5, 4.2, 12], [198.5, 2.9, -2], 50) // alley-axis two-shot: the 'two' preset is too tight for a 5-unit separation in vertical format, both faces were cut off at the edges
      else d.shot('face', shadow, { side: -15 })
    } else if (k === 8) {
      place = [200, 0, 0]
      const n = cut('sadar', 'keberanian')
      show(bara, 197, 0, 0, 0, n ? 'determined' : 'oh'); talk(bara); gest(bara)
      show(shadow, 201, 0, -2, 0, 'neutral')
      if (n === 0) d.shot('face', bara, { side: 10 })
      else d.shot('medium', bara, { side: -20 })
    } else if (k === 9) {
      place = [200, 0, 0]
      const n = cut('napas', 'depan')
      d.walk(bara, 197, 0, 2 - raw * 0.8, 0, 'determined', 2.4)
      talk(bara)
      show(shadow, 201, 0, -2, 0, 'smile')
      if (n === 0) d.shot('medium', bara, { side: 25 })
      else d.shot('medium', bara, { side: -15 })
    } else if (k === 10) {
      place = [200, 0, 0]
      const n = cut('tersenyum', 'melompat')
      show(bara, 198, 0, 0, 0, 'happy'); talk(bara)
      d.jump(shadow, [201, 0, -2], [198.8, null, 0.5], 0.2, { height: 2 })
      if (n === 0) cam([199.5, 4.2, 12], [199.5, 2.9, -1], 50) // alley-axis shot: the 'two' preset put both faces at the extreme edges, half-cropped; the axis camera frames both with room to spare and keeps the jump visible
      else d.shot('two', bara, { with: shadow, side: 180 })
    } else if (k === 11) {
      const n = cut('lari')
      d.walk(bara, -2.2, 0, 12 - raw * 4.5, 0, 'happy', 5)
      d.walk(shadow, 2.2, 0, 12 - raw * 4.5, 0, 'happy', 5)
      talk(bara)
      if (n === 0) d.shot('wide', bara, { side: 30 })
      else d.shot('medium', bara, { side: -20 })
    } else {
      const n = cut('takut')
      show(bara, -2.0, 0, 0, 0, 'happy'); show(shadow, 2.0, 0, 0, 0, 'happy')
      talk(bara); pop(bara); pop(shadow)
      if (n === 0) d.shot('wide', bara, { side: 0 })
      else cam([0, 4.2, 16], [0, 2.8, 0], 50)
    }
    S.L.step(t); S.mood('night', place); d.done()
  },
  render({ renderer, scene, camera, state }) { renderer.toneMapping = T.NoToneMapping; renderShot(renderer, scene, camera, { dof: state.dof }) },
  overlay(env) { grade(env.ctx, env.W, env.H, { look: env.state.tone ?? 'none' }); captions(env) },
}
