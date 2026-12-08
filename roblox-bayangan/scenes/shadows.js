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
    box(al, 20, 0.2, 18, '#565660', 0, 0.1, 0)
    box(al, 0.5, 12, 18, '#3a3a4a', -10, 6, 0); box(al, 0.5, 12, 18, '#3a3a4a', 10, 6, 0)
    box(al, 20, 12, 0.5, '#2e2e3e', 0, 6, -9)
    // alley dressing: crates, wall lamps, hanging bulb (fill the empty dark frame; all clear of character paths)
    box(al, 1.6, 1.2, 1.6, '#7a5a34', -7.5, 0.6, -6.5); box(al, 1.2, 0.9, 1.2, '#6b4e2e', -7.2, 1.65, -6.3)
    box(al, 1.4, 1.0, 1.4, '#7a5a34', 7.5, 0.5, 5.5)
    const lampMat = new T.MeshStandardMaterial({ color: '#ffca8a', emissive: '#ffb060', emissiveIntensity: 1.4 })
    const wl1 = new T.Mesh(new T.BoxGeometry(0.3, 0.8, 0.8), lampMat); wl1.position.set(-9.6, 5.5, -3); al.add(wl1)
    const wl2 = new T.Mesh(new T.BoxGeometry(0.3, 0.8, 0.8), lampMat); wl2.position.set(9.6, 5.5, 3); al.add(wl2)
    const bulbMat = new T.MeshStandardMaterial({ color: '#ffe9c0', emissive: '#ffd9a0', emissiveIntensity: 1.6 })
    const bulb = new T.Mesh(new T.SphereGeometry(0.28, 12, 10), bulbMat); bulb.position.set(0, 6.4, 2); al.add(bulb)
    box(al, 0.05, 1.4, 0.05, '#22222a', 0, 7.2, 2)
    const mir = new T.Group(); mir.position.set(0, 0, -8.6); al.add(mir)
    box(mir, 5, 7, 0.3, '#8a6a3a', 0, 4.5, 0)
    const glass = new T.Mesh(new T.PlaneGeometry(4.2, 6.2), new T.MeshStandardMaterial({ color: '#9fb2c8', roughness: 0.15, metalness: 0.4, emissive: '#2e4a60', emissiveIntensity: 0.12 }))
    glass.position.set(0, 4.5, 0.2); mir.add(glass)
    const crackTex = await new T.TextureLoader().loadAsync('/textures/mirror/crack-overlay.png'); crackTex.colorSpace = T.SRGBColorSpace
    const crack = new T.Mesh(new T.PlaneGeometry(4.2, 6.2), new T.MeshBasicMaterial({ map: crackTex, transparent: true, depthWrite: false })); crack.position.set(0, 4.5, 0.3); mir.add(crack)
    const lamp = new T.PointLight('#ffd9a0', 120, 30); lamp.position.set(200, 8, -2); scene.add(lamp)
    const fill = new T.PointLight('#ffd9a0', 55, 25); fill.position.set(200, 6, 8); scene.add(fill)
    const townFill = new T.PointLight('#ffd9a0', 45, 25); townFill.position.set(0, 6, 10); scene.add(townFill)
    const faceFill = new T.PointLight('#ffca8a', 55, 18, 1.6); faceFill.position.set(199, 3.2, 2.5); scene.add(faceFill)
    const floorLight = new T.PointLight('#ffb060', 70, 18, 1.6); floorLight.position.set(198, 2.0, 4); scene.add(floorLight)
    texturize(al)
    S.dog = dog(); S.dog.scale.setScalar(1.3); scene.add(S.dog)
    const C = (o) => { const c = Classic(o); scene.add(c.root); return c }
    S.bara = C({ name: 'bara', skin: '#d3ab88', top: { kind: 'hoodie', color: '#2e4a6b' }, pants: { kind: 'jeans' }, hair: { style: 'messy', color: '#231d1c' }, scale: 0.9, seed: 7 })
    S.shadow = C({ name: 'shadow', skin: '#5d5d72', top: { kind: 'hoodie', color: '#2a2a38' }, pants: { kind: 'plain', color: '#2a2a38' }, hair: { style: 'messy', color: '#22222a' }, scale: 0.9, seed: 99 })
    S.all = [S.bara, S.shadow]
    S.L = life(w, { people: 3, cars: 0, seed: 7, stage: [[0, 0, 14], [0, 23, 10], [200, 0, 12]] }); scene.add(S.L.root) // [0,23,10] keeps walkers out of the town camera corridor (cameras sit at z 14-29, x ~0): without it the reshuffled lanes put npc2 right in front of the k=2 camera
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
      if (n === 0) d.camFree([0, 4.0, 14.5], [0, 2.8, 0], 50) // midpoint two-shot: the wide preset swung round the left buildings and cut the shadow off at the right edge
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
      const mz2 = (bara.root.position.z + shadow.root.position.z) / 2
      if (n === 0) d.shot('wide', bara, { side: 30 })
      else if (n === 1) d.camFree([0, 4.0, mz2 + 20], [0, 2.8, mz2], 50) // track the Bara/shadow midpoint, pulled back 4: at +16 Bara was huge and cut at the left edge
      else d.shot('medium', bara, { side: 30 }) // n=2: the shadow has run too far for Bara to stay in the low shot; frame Bara reacting instead
    } else if (k === 3) {
      const n = cut('jendela', 'lompat')
      S.dog.visible = true; S.dog.position.set(4.5, 0, -1); S.dog.rotation.y = D(160) // beside the shadow, in camera view: at (1.5,0,-4) it sat directly behind the shadow and the shadow stood inside the dog's head, so clearSpot flung the shadow away
      S.dog.userData.legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 12 + (i % 2) * Math.PI) * 0.6 })
      show(bara, -1.5, 0, 4, 0, 'oh'); talk(bara)
      show(shadow, 1.5, 0, -2, 0, 'happy'); shadow.pose({ legL: [Math.sin(t * 10) * 30], legR: [-Math.sin(t * 10) * 30] })
      if (n === 0) d.shot('medium', bara, { side: 20 })
      else d.camFree([1.0, 4.2, 19], [0.5, 2.6, -1], 50) // Bara + shadow + dog all in frame, pulled back 3 and shifted left: at [1.5,16] Bara's face fell out of the shot (CLIP)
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
      else d.shot('medium', bara, { side: 30 }) // was -30: that camera sat inside the left buildings and camClear swung it
    } else if (k === 6) {
      place = [200, 0, 0]
      const n = cut('ujung', 'cermin')
      show(shadow, 200, 0, -4, 0, 'neutral')
      show(bara, 197, 0, 0, 0, 'scared'); if (n === 0) talk(bara)
      if (n === 0) { d.camFree([198.5, 4.6, 13], [199, 4.6, -4], 50); } // camFree: d.cam's camClear pulled this in to ~8 units and cut the mirror top; pulled back 1 unit so the mirror top and both feet are in frame
      else d.shot('medium', shadow, { side: 10 })
    } else if (k === 7) {
      place = [200, 0, 0]
      const n = cut('arah', 'dadanya')
      show(shadow, 200, 0, -4, 0, 'neutral'); shadow.pose({ armR: [95, 0], head: [0, 0, 0] })
      show(bara, n === 0 ? 197 : 195, 0, n === 0 ? 0 : 4, 0, 'oh'); if (n === 0) talk(bara) // n=1: Bara steps back out of the face shot, his blue arm intruded bottom-left
      if (n === 0) d.camFree([198.5, 4.6, 13], [199, 4.6, -4], 50) // camFree, same framing as k=6 n=0: the alley-axis two-shot, both faces + mirror top in frame
      else d.shot('face', shadow, { side: -15 })
    } else if (k === 8) {
      place = [200, 0, 0]
      const n = cut('sadar', 'keberanian')
      show(bara, 197, 0, 0, 0, n ? 'determined' : 'oh'); talk(bara)
      bara.pose({ armL: [8 + Math.sin(t * 2) * 4, 4], armR: [10 + Math.sin(t * 2 + 1) * 4, 4], head: [4, Math.sin(t * 1.2) * 3, 0] }) // was gest(): arms swung forward 58-84 deg and read as a T-pose; now arms hang near the body with a small sway
      show(shadow, 201, 0, -2, 0, 'neutral')
      if (n === 0) d.shot('face', bara, { side: 10 })
      else d.shot('medium', bara, { side: -20 })
    } else if (k === 9) {
      place = [200, 0, 0]
      const n = cut('napas', 'depan')
      d.walk(bara, 197, 0, 2 - raw * 0.8, 0, 'determined', 2.4)
      bara.walk(t * 3.6 * 2.4, 18) // tame the walk swing: the default ±34 deg lifted both feet 0.31 off the floor mid-stride and read as floating
      talk(bara)
      show(shadow, 201, 0, -2, 0, 'smile')
      if (n === 0) d.shot('medium', bara, { side: 25 })
      else d.shot('medium', bara, { side: -15 })
    } else if (k === 10) {
      place = [200, 0, 0]
      const n = cut('tersenyum', 'melompat')
      show(bara, 198, 0, 0, 0, 'happy'); talk(bara)
      d.jump(shadow, [201, 0, -2], [200.8, null, 1.5], 0.2, { height: 2 }) // landing moved 2.8 units sideways: the old target (198.8, 0.5) put the jump arc straight over Bara's head
      if (n === 0) cam([199.5, 4.2, 12], [199.5, 2.9, -1], 50) // alley-axis shot: the 'two' preset put both faces at the extreme edges, half-cropped; the axis camera frames both with room to spare and keeps the jump visible
      else d.camFree([199.4, 3.6, 12.5], [199.4, 2.6, 0.5], 46) // front two-shot: the 'two' preset at side 180 viewed along the separation axis, so the heads merged
    } else if (k === 11) {
      const n = cut('lari')
      d.walk(bara, -2.2, 0, 12 - raw * 4.5, 0, 'happy', 5)
      d.walk(shadow, 3.2, 0, 9 - raw * 4.5, 0, 'happy', 5) // shadow runs 5.4 units right and 3 behind Bara: the old side-by-side paths overlapped from the camera angle
      talk(bara)
      const mz11 = (bara.root.position.z + shadow.root.position.z) / 2
      d.camFree([0.5, 3.9, mz11 + 19], [0.5, 2.8, mz11], 48) // track the pair midpoint, pulled back 3: at +16 Bara's arm was cut at the left edge
    } else {
      const n = cut('takut')
      show(bara, -2.0, 0, 0, 0, 'happy'); show(shadow, 2.0, 0, 0, 0, 'happy')
      talk(bara); pop(bara); pop(shadow)
      if (n === 0) d.camFree([0, 4.0, 17], [0, 2.8, 0], 50) // midpoint two-shot: the wide preset swung round the left buildings and cut the shadow at the edge
      else cam([0, 4.2, 16], [0, 2.8, 0], 50)
    }
    S.L.step(t); S.mood('night', place); d.done()
  },
  render({ renderer, scene, camera, state }) { renderer.toneMapping = T.NoToneMapping; renderShot(renderer, scene, camera, { dof: state.dof }) },
  overlay(env) { grade(env.ctx, env.W, env.H, { look: env.state.tone ?? 'none' }); captions(env) },
}
