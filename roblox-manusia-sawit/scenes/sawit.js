// "Manusia Sawit": palm-tree people, a palm oil factory, a rebellion, and freedom in the forest.
// 22 beats, 6 places: sunny plaza + house (day), night road + factory (night), forest (dawn).
// Built on the Bayangan Kabur engine (same world seed, same caption style, mouths static).
// VO-sync rule: every narrated verb/place lands ON its word time (d.at), verified with stills.
import { setThree, T, D, Classic, loadMouth, renderShot, loadFonts, mat, box, sign, direct, captions, world, texturize, grade, tree } from '../lib/blocky/index.js'

// ---- helpers: every prop from code, no AI images, no GLB ----

// A palm tree: brown trunk, drooping green fronds, red palm fruit.
function palmTree(parent, x, z, s = 1) {
  const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g)
  box(g, 0.9, 5.5, 0.9, '#6b4a34', 0, 2.75, 0)
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2
    const pivot = new T.Group(); pivot.position.set(0, 5.6, 0); pivot.rotation.y = a; g.add(pivot)
    const leaf = new T.Mesh(new T.BoxGeometry(0.5, 0.12, 4.2), mat('#2e9c4a', 0.85))
    leaf.position.set(0, -0.5, 2.0); leaf.rotation.x = 0.55; leaf.castShadow = true; pivot.add(leaf)
  }
  for (const [fx, fy, fz] of [[0, 5.0, 0.6], [-0.5, 4.8, -0.3], [0.5, 4.8, -0.3], [0, 5.2, -0.5]]) {
    const f = new T.Mesh(new T.SphereGeometry(0.42, 12, 10), mat('#d8322c', 0.5))
    f.position.set(fx, fy, fz); f.castShadow = true; g.add(f)
  }
  return g
}

// A pine: trunk + three stacked cones.
function pine(parent, x, z, s = 1) {
  const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g)
  box(g, 0.9, 3, 0.9, '#5d4330', 0, 1.5, 0)
  for (let i = 0; i < 3; i++) {
    const c = new T.Mesh(new T.ConeGeometry(3.4 - i * 0.8, 3.6, 9), mat(['#1f6b44', '#24804f', '#2c9a5c'][i], 0.9))
    c.position.y = 3.6 + i * 2.2; c.castShadow = true; g.add(c)
  }
  return g
}

// A palm hat: green cap, drooping fronds, red fruit on top. Gear origin = head centre.
function palmHat(fruit = '#d8322c') {
  const g = new T.Group()
  const gm = (c, r = 0.66) => new T.MeshStandardMaterial({ color: c, roughness: r })
  const dome = new T.Mesh(new T.SphereGeometry(0.78, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), gm('#2e9c6a', 0.8))
  dome.scale.y = 0.7; dome.position.y = 0.95; dome.castShadow = true; g.add(dome)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    const pivot = new T.Group(); pivot.position.set(0, 1.25, 0); pivot.rotation.y = a; g.add(pivot)
    const leaf = new T.Mesh(new T.BoxGeometry(0.16, 0.05, 1.5), gm('#3fae5a', 0.8))
    leaf.position.set(0, -0.15, 0.75); leaf.rotation.x = 0.7; leaf.castShadow = true; pivot.add(leaf)
  }
  for (const [fx, fy, fz] of [[0, 1.55, 0.15], [-0.22, 1.45, -0.1], [0.22, 1.45, -0.1]]) {
    const f = new T.Mesh(new T.SphereGeometry(0.24, 12, 10), gm(fruit, 0.5))
    f.position.set(fx, fy, fz); f.castShadow = true; g.add(f)
  }
  return g
}

// A palm person: a Classic character with a palm hat on.
function palmPerson(o, fruit) {
  const c = Classic(o)
  const hat = palmHat(fruit); hat.position.y = 0.56; c.parts.head.parent.add(hat)
  return c
}

// A flatbed truck, front toward +z: cab, flatbed loaded with palm fruit at the back.
// Riders stand on the front of the bed (local z -0.5 and -3.0); fruit is at the back (z -4.2..-5.9).
function flatbedTruck() {
  const g = new T.Group()
  const trimM = mat('#22242c', 0.6)
  box(g, 3.4, 0.5, 11, '#22242c', 0, 0.85, 0.2) // chassis
  box(g, 3.6, 2.2, 2.6, '#2e7a55', 0, 2.2, 3.6) // cab body
  box(g, 3.2, 1.1, 0.1, '#16222e', 0, 2.9, 4.95) // windscreen
  box(g, 3.6, 0.8, 2.6, '#2e7a55', 0, 3.6, 3.6) // cab roof
  box(g, 3.5, 0.25, 7.5, '#5d4330', 0, 1.25, -2.2) // flatbed
  box(g, 3.5, 0.9, 0.25, '#5d4330', 0, 1.8, -5.9) // tailgate
  for (let i = 0; i < 8; i++) { // fruit pile at the back of the bed
    const f = new T.Mesh(new T.SphereGeometry(0.42, 10, 8), mat(i % 2 ? '#e8792c' : '#d8322c', 0.55))
    f.position.set(-1.1 + (i % 4) * 0.75, 1.75, -5.5 + Math.floor(i / 4) * 1.1); f.castShadow = true; g.add(f)
  }
  for (let i = 0; i < 3; i++) {
    const f = new T.Mesh(new T.SphereGeometry(0.42, 10, 8), mat('#d8322c', 0.55))
    f.position.set(-0.7 + i * 0.7, 2.35, -5.0); f.castShadow = true; g.add(f)
  }
  for (const [wx, wz] of [[-1.7, 4], [1.7, 4], [-1.7, -2.6], [1.7, -2.6], [-1.7, -4.6], [1.7, -4.6]]) {
    const w = new T.Mesh(new T.CylinderGeometry(0.85, 0.85, 0.6, 18), trimM)
    w.rotation.z = Math.PI / 2; w.position.set(wx, 0.85, wz); w.castShadow = true; g.add(w)
  }
  for (const sx of [-1, 1]) { // headlights
    const hl = new T.Mesh(new T.BoxGeometry(0.7, 0.3, 0.12), new T.MeshStandardMaterial({ color: '#fff8dc', emissive: '#fff2c0', emissiveIntensity: 2 }))
    hl.position.set(sx * 1.2, 1.4, 4.95); g.add(hl)
  }
  const beam = new T.PointLight('#ffe9b0', 90, 30, 1.6); beam.position.set(0, 2, 6); g.add(beam)
  return g
}

// A bench: seat, backrest, legs.
function bench(parent, x, z, ry = 0) {
  const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g)
  box(g, 3.6, 0.25, 1.1, '#a07c56', 0, 1.3, 0)
  box(g, 3.6, 1.0, 0.25, '#a07c56', 0, 2.0, 0.45)
  for (const cx of [-1.5, 1.5]) box(g, 0.25, 1.3, 1.0, '#2b2f38', cx, 0.65, 0)
  return g
}

// Lanes for a crowd run: 12 characters, 3 lanes 5.0 apart, waves 4.0 apart in z.
// FIX R2: 5.0 apart (was 4.0): the 4.0 lanes clipped arms in the run (batch 3: armL in neighbour in k=16/17/19/20/21).
const lanes = (chars, cx, z0, step = -4) => {
  const xs = [cx - 6, cx, cx + 6] // FIX R4: lanes 6 apart (was 5): the arm box diagonal (2.3) + shoulder (1) reaches 3.3, so a 5-apart lane leaves only 0.7 to the neighbour's torso edge and any clearSpot nudge clips; 6 apart leaves 1.7
  return chars.map((c, i) => [c, xs[i % 3], z0 + step * Math.floor(i / 3)])
}

export default {
  async create({ THREE, scene }) {
    setThree(THREE); await loadFonts()
    const w = world({ kind: 'city', theme: 'sunny', seed: 7 }); scene.add(w.root); scene.fog = w.fog
    // clear backdrop hills / trees around the custom sets
    w.clear(0, 55, 45); w.clear(0, 82, 25); w.clear(10, -178, 45); w.clear(200, 0, 30); w.clear(-200, 0, 45)
    w.clearTrees(-5, 25, -190, -140); w.clearTrees(-230, -170, -30, 30)
    const S = { mouth: await loadMouth(), w, tone: 'none' }
    // the sky dome + sun glow, for day/night switching per beat
    w.root.traverse((o) => {
      if (o.isMesh && o.geometry?.type === 'SphereGeometry' && o.geometry.parameters?.radius === 400) S.dome = o
      if (o.isMesh && o.geometry?.type === 'CircleGeometry' && o.geometry.parameters?.radius === 60) S.sunGlow = o
    })

    // ---- plaza (day): fountain, palm trees, benches, flower beds, paths ----
    const plaza = new T.Group(); scene.add(plaza)
    box(plaza, 26, 0.2, 26, '#b9b3aa', 0, -0.09, 55) // paved plaza, top at 0.01
    const basin = new T.Mesh(new T.CylinderGeometry(5, 5.4, 1.2, 28), mat('#8d8780', 0.9)); basin.position.set(0, 0.6, 55); basin.castShadow = true; plaza.add(basin)
    const water = new T.Mesh(new T.CylinderGeometry(4.4, 4.4, 0.2, 28), new T.MeshStandardMaterial({ color: '#4aa8e8', roughness: 0.15 })); water.position.set(0, 1.1, 55); plaza.add(water)
    const col = new T.Mesh(new T.CylinderGeometry(0.8, 1.0, 2.6, 16), mat('#8d8780', 0.9)); col.position.set(0, 2.4, 55); col.castShadow = true; plaza.add(col)
    const bowl = new T.Mesh(new T.CylinderGeometry(1.4, 1.0, 0.5, 20), mat('#8d8780', 0.9)); bowl.position.set(0, 3.9, 55); bowl.castShadow = true; plaza.add(bowl)
    palmTree(plaza, -12, 48, 1.1); palmTree(plaza, 8, 50, 1.0); palmTree(plaza, -13, 62, 1.2); palmTree(plaza, 9, 62, 0.95) // FIX R5: (-9,62) moved to -13: its fronds sat on the k=2 walk path at x -6, clearSpot shoved Sawa 3.2 east and he was cut off at the right edge (t009.67). FIX R1b: (-8,50) blocked Sawa at the garden bed from the south camera
    plaza.add(tree(-18, 50, 1.0)); plaza.add(tree(14, 58, 1.1)) // FIX R6: west tree moved from (-14,56) to (-18,50): it sat directly on the k=3 west camera sightline and filled the frame, hiding Sawa/Nara (t016.17)
    bench(plaza, -6, 58, -Math.PI / 2); bench(plaza, 6, 58, Math.PI / 2) // both face the fountain
    for (const [fx, fz, fc] of [[-4, 52, '#e8392c'], [4, 52, '#f2b233'], [-4, 60, '#ff8fc8'], [4, 60, '#e8392c']]) {
      for (let i = 0; i < 5; i++) { const f = new T.Mesh(new T.SphereGeometry(0.28, 10, 8), mat(fc, 0.6)); f.position.set(fx - 0.6 + (i % 3) * 0.6, 0.35, fz + Math.floor(i / 3) * 0.6); plaza.add(f) }
    }
    box(plaza, 4, 0.5, 2, '#5d4330', -8, 0.25, 52) // garden bed (soil)
    for (let i = 0; i < 6; i++) { const s = new T.Mesh(new T.ConeGeometry(0.3, 0.9, 8), mat('#2e9c4a', 0.8)); s.position.set(-9.5 + i * 0.6, 0.9, 52); plaza.add(s) }
    box(plaza, 4, 0.12, 3, '#f2c230', 6, 0.07, 58) // picnic blanket, sits on the slab // FIX R4: moved to x 6 (was 0): it sat under Sawa/Nara's spots at (-2,58)/(2,58) and clearSpot kept shoving them to z 61.5, next to the camera
    for (const [fx, fz, fc] of [[-1, 57.5, '#e8392c'], [0.5, 58.5, '#f2b233'], [1, 57.6, '#7fd68a']]) { const f = new T.Mesh(new T.SphereGeometry(0.3, 10, 8), mat(fc, 0.55)); f.position.set(fx, 0.45, fz); plaza.add(f) }
    const plazaFill = new T.PointLight('#ffe9c0', 45, 30, 1.6); plazaFill.position.set(0, 7, 60); scene.add(plazaFill)
    texturize(plaza)

    // ---- house (day): walls, pitched roof, door, windows, porch + bench, pots, stepping stones ----
    const house = new T.Group(); house.position.set(0, 0, 82); scene.add(house)
    box(house, 12, 7, 10, '#f3f0c8', 0, 3.5, 0)
    const roof = new T.Mesh(new T.ConeGeometry(0.01, 4.4, 4), mat('#9fd6a0', 0.9)); roof.scale.set(9.4, 1, 7.8); roof.rotation.y = Math.PI / 4; roof.position.y = 9.2; roof.castShadow = true; house.add(roof)
    box(house, 2.4, 4.4, 0.3, '#b8322c', 0, 2.2, -5.05) // door (front faces -z, toward the plaza)
    for (const sx of [-1, 1]) { box(house, 2.6, 2.4, 0.3, '#bfe3ff', sx * 3.6, 4.2, -5.05); box(house, 2.8, 0.2, 0.35, '#f4f1e8', sx * 3.6, 3.0, -5.05) }
    box(house, 12, 0.3, 4.5, '#b9b3aa', 0, -0.14, -7) // porch, top at 0.01
    bench(house, 2, -7.2, 0) // bench on the porch, facing the plaza (-z)
    for (const px of [-4, 5]) { box(house, 1.2, 1.0, 1.2, '#a85a32', px, 0.5, -7); const p = new T.Mesh(new T.SphereGeometry(0.7, 12, 10), mat('#2e9c4a', 0.85)); p.position.set(px, 1.5, -7); house.add(p) }
    for (let i = 0; i < 4; i++) box(house, 1.6, 0.12, 1.2, '#b9b3aa', 0, 0.06, -9.5 - i * 2.2) // stepping stones to the plaza
    texturize(house)

    // ---- night road: the truck drives down the street to the factory ----
    S.truck = flatbedTruck(); S.truck.visible = false; scene.add(S.truck)
    S.nightLamp = new T.PointLight('#ffcf8a', 90, 30, 1.6); S.nightLamp.position.set(1.4, 8.2, -30); S.nightLamp.visible = false; scene.add(S.nightLamp) // street light, night beats only
    // road extension from the street end to the factory gate
    box(scene, 14, 0.2, 32, '#23252e', 10.5, -0.09, -170) // road to the gate, top at 0.01
    // ---- factory exterior (night): hall, smokestacks, sign, gate ----
    const fac = new T.Group(); scene.add(fac)
    box(fac, 26, 12, 16, '#5a5d63', 10, 6, -178) // hall
    box(fac, 26.6, 1, 16.6, '#3a3d44', 10, 12.4, -178) // roof slab
    for (const sx of [2, 18]) { // smokestacks with red/white bands
      const st = new T.Mesh(new T.CylinderGeometry(1.2, 1.5, 20, 16), mat('#8a8e96', 0.85)); st.position.set(sx, 10, -182); st.castShadow = true; fac.add(st)
      const band = new T.Mesh(new T.CylinderGeometry(1.25, 1.25, 1.6, 16), mat('#d8322c', 0.8)); band.position.set(sx, 17, -182); fac.add(band)
    }
    for (let i = 0; i < 5; i++) { const win = new T.Mesh(new T.PlaneGeometry(2.2, 1.6), new T.MeshStandardMaterial({ color: '#ffd98a', emissive: '#ffca6a', emissiveIntensity: 1.2 })); win.position.set(2 + i * 4, 7, -169.9); fac.add(win) }
    const fsign = sign('PABRIK PENGOLAHAN\nSAWIT', 10, 2.6, '#1f232b', '#ffffff'); fsign.position.set(10, 9.5, -169.8); fac.add(fsign)
    for (const gx of [4, 16]) box(fac, 0.8, 6, 0.8, '#2b2f38', gx, 3, -155) // gate posts
    box(fac, 0.4, 4, 0.4, '#2b2f38', 4, 2, -155) // gate fence left (x 0..4 is open road; fence runs x -2..4 and 16..22)
    box(fac, 12, 0.25, 0.4, '#2b2f38', 10, 5.8, -155) // gate top bar
    const facLamp = new T.PointLight('#ffcf8a', 80, 30, 1.6); facLamp.position.set(10, 8, -160); scene.add(facLamp)
    texturize(fac)

    // ---- factory interior (night) at x=200: floor, walls, machines, gate with KELUAR ----
    const fi = new T.Group(); fi.position.set(200, 0, 0); scene.add(fi)
    box(fi, 24, 0.2, 27, '#4a4d5c', 0, -0.09, -4.5) // FIX R2: floor deepened to 27 (was 18, spans z -18..9) so the camera fits inside past the closed door
    box(fi, 24, 10, 0.5, '#3a3d4a', 0, 5, -18) // FIX R2: back wall moved to z -18 (was -9)
    box(fi, 0.5, 10, 27, '#3a3d4a', -12, 5, -4.5); box(fi, 0.5, 10, 27, '#3a3d4a', 12, 5, -4.5) // FIX R2: side walls deepened to 27
    box(fi, 24, 0.3, 27, '#2a2d38', 0, 10, -4.5) // FIX R2: ceiling deepened to 27
    box(fi, 5, 10, 0.5, '#3a3d4a', -9.5, 5, 8); box(fi, 5, 10, 0.5, '#3a3d4a', 9.5, 5, 8) // FIX R2: front wall stubs narrowed, gate is now x -7..7 (14 wide, was 6 wide: the 3 run lanes did not fit through it)
    box(fi, 14.5, 1, 0.6, '#2a2d38', 0, 7.5, 8) // FIX R2: gate lintel widened to 14.5 (was 12.5)
    const ksign = sign('KELUAR', 4, 1, '#2e9c6a', '#ffffff'); ksign.position.set(0, 8.6, 8.3); fi.add(ksign)
    // the gate door: hinged at local x -6, swings outward (+z) when the crowd pushes it
    S.door = new T.Group(); S.door.position.set(-6, 0, 8); fi.add(S.door)
    box(S.door, 11.5, 6.5, 0.25, '#5a4a3a', 5.75, 3.25, 0)
    box(S.door, 0.5, 6.5, 0.3, '#2b2f38', 0.4, 3.25, 0.15)
    // the light at the end of the gate: bright when the door is open
    S.glow = new T.Mesh(new T.PlaneGeometry(11.5, 6.5), new T.MeshBasicMaterial({ color: '#fff2c0' })); S.glow.position.set(0, 3.25, 8.4); S.glow.visible = false; fi.add(S.glow)
    S.doorLight = new T.PointLight('#fff2c0', 80, 32, 1.6); S.doorLight.position.set(0, 7, 13); S.doorLight.visible = false; fi.add(S.doorLight) // FIX R10: moved up to y 7 + intensity 80 (was y 4 / 200, then 100: the light sat at chest height 1.5 in front of the front runner and blew them pure white at t084.86; from y 7 it lights from above, 4.7 from the chest)
    // machines along the back wall + conveyor + fruit crates
    for (const mx of [-7, 7]) {
      box(fi, 4, 6, 2, '#6a6e78', mx, 3, -16) // FIX R2: machines moved to the deepened back wall (was z -7.5)
      box(fi, 1.6, 1.2, 0.4, '#2b2f38', mx, 4.5, -15.4) // control panel
      for (const [bx, bc] of [[-0.5, '#d8322c'], [0, '#f2c230'], [0.5, '#2e9c6a']]) { const b = new T.Mesh(new T.SphereGeometry(0.16, 10, 8), new T.MeshStandardMaterial({ color: bc, emissive: bc, emissiveIntensity: 1 })); b.position.set(mx + bx, 4.9, -15.2); fi.add(b) }
      const pipe = new T.Mesh(new T.CylinderGeometry(0.35, 0.35, 4, 12), mat('#8a8e96', 0.8)); pipe.position.set(mx, 8, -16); fi.add(pipe)
    }
    box(fi, 16, 0.8, 2, '#3a3d4a', 0, 0.41, -14) // FIX R2: conveyor moved to z -14 (was -5), clear of the crowd rows
    for (let i = 0; i < 6; i++) { const f = new T.Mesh(new T.SphereGeometry(0.4, 10, 8), mat(i % 2 ? '#e8792c' : '#d8322c', 0.55)); f.position.set(-6 + i * 2.2, 1.35, -14); fi.add(f) }
    box(fi, 1.6, 1.2, 1.6, '#7a5a34', -10, 0.6, 5); box(fi, 1.4, 1.0, 1.4, '#6b4e2e', 10, 0.5, 5) // crates
    for (const [lx, lz] of [[-9, -4], [9, -4], [-9, -12], [9, -12]]) { // FIX R2: 4 hanging lamps at the corners (was 2 at x +-5, z 0, which hung over the crowd lanes)
      const bulb = new T.Mesh(new T.SphereGeometry(0.3, 12, 10), new T.MeshStandardMaterial({ color: '#ffe9c0', emissive: '#ffd9a0', emissiveIntensity: 1.8 })); bulb.position.set(lx, 7, lz); fi.add(bulb)
      const pl = new T.PointLight('#ffd9a0', 150, 30, 1.6); pl.position.set(lx, 6.5, lz); fi.add(pl) // FIX R2: brighter (was 120, distance 25)
    }
    const faceFill = new T.PointLight('#ffca8a', 100, 18, 1.6); faceFill.position.set(0, 3.2, -2); fi.add(faceFill) // FIX R2: brighter (was 60) and moved to the characters at z -2 (was z 6)
    const backFill = new T.PointLight('#ffca8a', 80, 20, 1.6); backFill.position.set(0, 4, -12); fi.add(backFill) // FIX R2: new back fill so the deepened interior is not pitch black
    texturize(fi)

    // ---- forest (dawn) at x=-200: pines, ball trees, path, huts, smoke in the distance ----
    const fo = new T.Group(); fo.position.set(-200, 0, 0); scene.add(fo)
    box(fo, 5, 0.2, 46, '#8a6f4d', 0, -0.09, 0) // dirt path, top at 0.01
    const pineSpots = [[-14, -18, 1.2], [-12, 8, 1.0], [-15, -8, 1.3], [-14, 18, 0.9], [15, -16, 1.1], [14, 2, 1.2], [14, -6, 1.0], [15, 20, 1.3], [-16, -2, 1.1], [16, 14, 0.9], [-14, -22, 1.2], [7, -24, 1.0], [-18, 14, 1.2], [18, -20, 1.1]] // FIX R11: (-10,-8) moved to -15 and (10,-16) moved to 15: their cone AABBs (8.8 wide) sat ON the west/east run lanes (x -6/+6) and clearSpot shoved the runners backward to one spot (-206.5,-2.5), where palm5/palm8 piled up and clipped (Run #1: t095.63/t096.53-096.70). (12,6) moved to (14,2): its AABB edge (7.92) touched the east lane's swinging arm (7.93). FIX R11b: (-7,-22) moved to -14: its AABB (z -26..-18) sat on the west lane and shoved palm8 north into palm5 (t096.53-096.87, still clipping after the first pine move).
    for (const [px, pz, ps] of pineSpots) pine(fo, px, pz, ps)
    fo.add(tree(-11, -14, 1.1)); fo.add(tree(11, 10, 1.0)); fo.add(tree(-13, 20, 1.2)); fo.add(tree(13, -12, 0.9))
    for (const [hx, hz] of [[-11, -10], [12, 12]]) { // FIX R4: east hut moved out to x 12 (was 8): its west edge (x 5) sat exactly on the east run lane (local x +5) for z 9.5..14.5, so east-lane runners were MOVED 7 studs into the next lane ("palm3: armL in palm4" at t106/108.5/110.5). West hut stays at -10 so it still reads in the k=19 "rumah" shot.
      // FIX R11b: west hut moved to -11 (was -10): its roof panels (6.6 wide) overhung to local x -6.7, 0.25 onto the west run lane (x -6), so clearSpot jogged west-lane runners 0.4 east at z -12.5..-7.5. Now clear by 0.75; still reads in the "rumah" shot.
      const h = new T.Group(); h.position.set(hx, 0, hz); fo.add(h)
      box(h, 6, 3.5, 5, '#8a6f4d', 0, 1.75, 0)
      const r1 = new T.Mesh(new T.BoxGeometry(6.6, 0.25, 3.2), mat('#6b4a34', 0.9)); r1.position.set(0, 4.4, -1.4); r1.rotation.x = 0.6; h.add(r1)
      const r2 = new T.Mesh(new T.BoxGeometry(6.6, 0.25, 3.2), mat('#6b4a34', 0.9)); r2.position.set(0, 4.4, 1.4); r2.rotation.x = -0.6; h.add(r2)
      box(h, 1.6, 2.4, 0.2, '#3a2c22', 0, 1.2, 2.55)
    }
    for (let i = 0; i < 24; i++) { // small plants + flowers along the path
      const px = (i % 2 ? -1 : 1) * (9 + (i % 5) * 1.2), pz = -20 + i * 1.7 // FIX R3: plants moved from x +/-3.5..8.3 to +/-9..13.8 (was on the run lanes at x +/-5: a plant at local (-4.7, 15.7) sat 0.3 from the west lane and clearSpot shoved runners sideways into the next lane, "palmN: armL in palmN+1" at t106/108.5/110.5/111.5)
      const pl = new T.Mesh(new T.ConeGeometry(0.25, 0.9, 6), mat(i % 3 ? '#2e9c4a' : '#e8b25a', 0.8)); pl.position.set(px, 0.45, pz); fo.add(pl)
    }
    // factory smoke far behind the trees (seen in k=18 "asap pabrik makin jauh")
    const sm = new T.Mesh(new T.CylinderGeometry(4.4, 1.8, 13, 16, 1, true), new T.MeshStandardMaterial({ color: '#9aa0a8', roughness: 1, transparent: true, opacity: 0.35, side: T.DoubleSide, depthWrite: false })); sm.position.set(2, 16.5, -42); fo.add(sm) // FIX R5: single tapered column (was 4 stacked spheres: read as a pile of balls, t106.00)
    texturize(fo)

    // ---- characters ----
    const C = (o, fruit) => { const c = palmPerson(o, fruit); scene.add(c.root); return c }
    S.sawa = C({ name: 'sawa', skin: '#d3ab88', top: { kind: 'tee', color: '#e8792c' }, pants: { kind: 'plain', color: '#2e9c6a' }, hair: { style: 'messy', color: '#3a2a1a' }, scale: 1.0, seed: 11 }, '#d8322c')
    S.nara = C({ name: 'nara', skin: '#e8b88a', top: { kind: 'tee', color: '#f28bb0' }, pants: { kind: 'plain', color: '#2e9c6a' }, hair: { style: 'messy', color: '#3a2a1a' }, scale: 0.72, seed: 23 }, '#e8792c')
    const crowdCols = [['#e8792c', '#2e9c6a'], ['#e89a3c', '#3a8a5a'], ['#d86a2c', '#2e9c6a'], ['#e8792c', '#3a8a5a'], ['#e89a3c', '#2e9c6a']]
    S.crowd = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => C({ name: 'palm' + (i + 1), skin: ['#d3ab88', '#c09670', '#e8b88a'][i % 3], top: { kind: 'tee', color: crowdCols[i % 5][0] }, pants: { kind: 'plain', color: crowdCols[i % 5][1] }, hair: { style: 'messy', color: '#3a2a1a' }, scale: 0.9 + (i % 3) * 0.05, seed: 40 + i }, i % 2 ? '#e8792c' : '#d8322c'))
    const G = (name, seed) => { const c = Classic({ name, skin: '#c09670', top: { kind: 'tee', color: '#2a2a38' }, pants: { kind: 'plain', color: '#1c1c22' }, hair: { style: 'messy', color: '#16161c' }, scale: 1.0, seed }); scene.add(c.root); return c }
    S.guard1 = G('guard1', 31); S.guard2 = G('guard2', 32)
    S.crowd[0].riding = true; S.crowd[1].riding = true // the two riders on the truck bed
    S.all = [S.sawa, S.nara, ...S.crowd, S.guard1, S.guard2]
    return S
  },

  update(env) {
    const { state: S, globalT: t, index: k, raw, dur } = env
    const d = direct(env, [...S.all])
    const { show, cam, at, hop, gest, pop, talk } = d
    const { sawa, nara, crowd, guard1, guard2 } = S
    let u = raw
    const cut = (...ws) => { const n = d.cut(...ws); u = d.u; return n }
    S.truck.visible = false
    let place = [0, 0, 55]
    // crowd run helper: global-time positions, no d.walk teleport at cuts
    const runCrowd = (list, tStart, speed, dir, face, amp = 34) => {
      for (const [c, x, z0] of list) {
        const z = z0 + dir * speed * Math.max(0, t - tStart)
        show(c, x, 0, z, dir > 0 ? 0 : 180, face)
        if (t > tStart) c.walk(t * 3.6 * speed, amp) // FIX R11: no walk on the first frame of a run that starts mid-sub-shot (t == tStart): walking with zero displacement is "walks on the spot" (Run #1: t078.00/t082.50/t097.17)
      }
    }
    const runIn = lanes([sawa, nara, ...crowd], 200, 2)
    const runFo = lanes([sawa, nara, ...crowd], -200, -8)
    const runFoBack = lanes([sawa, nara, ...crowd], -200, 12)
    // the truck, driven by global time (beats 8-11 only)
    const truckZ = (tt) => {
      if (tt < 35.27 || tt > 55.36) return null
      if (tt < 39.34) return -38 - (tt - 35.27) / 4.07 * 24
      if (tt < 45.27) return -62 - (tt - 39.42) / 5.85 * 32
      if (tt < 50.32) return -94 - (tt - 45.35) / 4.97 * 35
      return -129 - (tt - 50.40) / 4.96 * 23 // stops at the factory gate (-152), never through the hall wall
    }
    const tz = truckZ(t)
    if (tz !== null) { S.truck.visible = true; S.truck.position.set(10.5, 0, tz); S.truck.rotation.y = Math.PI }
    const riders = (face1, face2) => {
      show(crowd[0], 10.5, 1.38, tz + 0.5, 180, face1); crowd[0].standOn = 1.38
      show(crowd[1], 10.5, 1.38, tz + 3.0, 180, face2); crowd[1].standOn = 1.38
    }

    if (k === 0) {
      // L1 "Di sebuah kota, pohon sawit hidup seperti manusia." plaza wide, walk toward camera
      // FIX R1: Sawa/Nara 4.0 apart (was 3.0) - Sawa's swinging armL clipped Nara's torso
      const n = cut('sawit')
      if (n === 0) {
        d.walk(sawa, -2, 0, 62, 0, 'smile', 2.4)
        d.walk(nara, 2, 0, 62, 0, 'smile', 2.4)
        d.walk(crowd[0], -6, 0, 52, 0, 'happy', 2.4)
        d.walk(crowd[1], 5, 0, 50, 0, 'happy', 2.4)
        d.walk(crowd[2], 0, 0, 48, 0, 'happy', 2.4)
        talk(sawa)
        d.camFree([0, 6, 76], [0, 2, 62], 50) // FIX R5: pulled back to z 76 + raised to y 6 (was (0,4,74): Sawa/Nara cut off at the frame edges, camera too close, t000.76)
      } else {
        d.walk(sawa, -2, 0, 65.8, 0, 'smile', 1.2)
        d.walk(nara, 2, 0, 65.8, 0, 'smile', 1.2)
        talk(sawa)
        d.shot('medium', sawa, { side: 15 })
      }
    } else if (k === 1) {
      // L2 "Namanya Sawa, dia tinggal di rumah kecil bersama anaknya, Nara."
      const n = cut('rumah', 'Nara')
      if (n === 0) {
        show(sawa, -2, 0, 68, 0, 'smile'); talk(sawa); gest(sawa)
        show(nara, 2, 0, 68, 0, 'smile')
        d.shot('medium', sawa, { side: 10 })
      } else if (n === 1) {
        show(sawa, -2, 0, 74.5, 0, 'smile'); talk(sawa)
        show(nara, 2, 0, 74.5, 0, 'smile')
        d.camFree([0, 4, 60], [0, 2.5, 76], 50) // FIX R1b: (0,3.5,88) was behind the house, the frame was a blank cream wall
      } else {
        show(nara, 0, 0, 74.5, 0, 'smile')
        d.shot('medium', nara, { side: -10 })
      }
    } else if (k === 2) {
      // L3 "Setiap pagi mereka jalan di taman, duduk di bangku, hidup seperti manusia biasa."
      // FIX R1: cut at 'duduk' only (was 'jalan','duduk','manusia') - the sit used to start while "jalan" was spoken.
      // The walk heads for the bench (ry 180, toward -z) and lands exactly on the sit spots at the cut.
      const n = cut('duduk', 'manusia')
      if (n === 0) {
        // FIX R11: walk lane x -8 (was -6): the bench at (-6,58) + the fountain Box3 (x -5.4..5.4, z to 60.4) blocked the x -6 lane, clearSpot shoved Sawa back toward Nara (gap 1.4) and his swinging leg clipped her (Run #1: "sawa: legL in nara" t009.93). x -8 is clear of bench (0.5), fountain (1.65) and flowers; the pair steps 2 east onto the bench at the cut.
        d.walk(sawa, -8, 0, 63.5, 180, 'smile', 2.4)
        d.walk(nara, -8, 0, 67.5, 180, 'smile', 3.2)
        // FIX R4: single-file walk: Nara starts 4 behind (was 2) and walks faster (3.2, 8 studs in 2.5s) so the gap only closes 4 to 2;
        // amp 10 (was 20, still clipped at t009.67: the arm box diagonal reaches further than the 0.9 estimate). Same phase per character so legs stay in step.
        sawa.walk(t * 3.6 * 2.4, 10); nara.walk(t * 3.6 * 3.2, 10)
        d.camFree([0, 4.5, 72], [-8, 2.5, 60], 50) // FIX R1b: look-at was (0,58), the walkers at x -6 were 35 deg off-axis
      } else if (n === 1) {
        // sitting on the bench (profile): sole geometry forces per-character root/leg angles
        // Sawa scale 1.0: root -0.58, legs 60 deg -> sole min.y 0.03, butt on the seat (1.42)
        // Nara scale 0.72: root 0, legs 45 deg -> sole min.y 0.17, butt on the seat (1.44)
        show(sawa, -6, -0.58, 57.5, 90, 'happy'); sawa.pose({ legL: [60, 0], legR: [60, 0], armL: [10, 5], armR: [10, 5] }); talk(sawa)
        show(nara, -6, 0, 59.5, 90, 'happy'); nara.pose({ legL: [45, 0], legR: [45, 0], armL: [10, 5], armR: [10, 5] })
        d.camFree([2, 3.2, 70], [-6, 2, 58], 50)
      } else {
        show(sawa, -2, 0, 60, 0, 'smile'); talk(sawa)
        show(nara, 2, 0, 60, 0, 'smile')
        d.camFree([0, 4.5, 72], [0, 2.5, 58], 50)
      }
    } else if (k === 3) {
      // L4 "Sawa bekerja di kebun, Nara bermain dengan teman-temannya di taman kota."
      // FIX R4: Sawa beside the garden bed (was ON it at (-8,52), clearSpot moved him), Nara clear of the blanket (was (-2,58), moved to z 61.5 next to the camera);
      // west camera (-28,5,57) for all three sub-shots (was south cameras at z 66-72, 14 away: Sawa filled the frame and Nara was 53 deg off-axis, out of shot).
      const n = cut('bekerja', 'bermain')
      if (n === 0) {
        show(sawa, -8, 0, 54, 0, 'smile'); talk(sawa)
        show(nara, 4, 0, 62, 0, 'smile')
        d.camFree([-28, 5, 57], [-2, 2.5, 57], 50)
      } else if (n === 1) {
        show(sawa, -8, 0, 54, 0, 'smile'); sawa.pose({ armR: [110, 20], armL: [110, 20], head: [-10, 0, 0] }); talk(sawa)
        show(nara, 4, 0, 62, 0, 'smile')
        d.camFree([-28, 5, 57], [-2, 2.5, 57], 50)
      } else {
        show(sawa, -4, 0, 54, 0, 'smile'); talk(sawa)
        show(nara, 4, 0, 62, 0, 'smile')
        d.camFree([-28, 5, 57], [-2, 2.5, 57], 50)
      }
    } else if (k === 4) {
      // L5 "Mereka tertawa, mereka makan bersama, tidak ada yang berbeda dari manusia lain."
      // FIX R4: 'medium' on Sawa framed him at 84% and cut Nara out entirely (t019.76: a giant torso, face sliced at the edge);
      // two-shot from the south (0,4.5,76), just clear of the house front (z 77), both at (-2,62)/(2,62) clear of the blanket (now at x 6).
      const n = cut('tertawa', 'makan')
      if (n === 0) {
        show(sawa, -2, 0, 62, 0, 'laugh'); talk(sawa)
        show(nara, 2, 0, 62, 0, 'laugh')
        d.camFree([0, 4.5, 76], [0, 2.5, 60], 50)
      } else {
        show(sawa, -2, 0, 62, 0, 'happy'); talk(sawa)
        show(nara, 2, 0, 62, 0, 'happy')
        d.camFree([0, 4.5, 76], [0, 2.5, 60], 50)
      }
    } else if (k === 5) {
      // L6 "Kadang Nara bertanya, kenapa kepala kita ada buahnya? Sawa hanya tersenyum."
      // FIX R4: 'face' on Nara was far too tight (t025.57: her head alone filled the frame, Sawa invisible); 'medium' frames her whole body at 83%.
      // n=2 back to the two-shot (was 'medium' on Sawa alone, Nara 20 deg off-axis, out of frame). Spots (-2,62)/(2,62), clear of the blanket.
      const n = cut('bertanya', 'tersenyum')
      if (n === 0) {
        show(nara, 2, 0, 62, 0, 'oh'); nara.pose({ armR: [60, -15], head: [-10, 0, 0] }) // FIX R11: tilt -15 (was +30): the +30 tilt swung her raised arm across the 4-stud gap into Sawa's hanging armL (Run #1: "sawa: armL in nara" t024.77, 15 frames); -15 tilts it away like n=1's [85,-15], same asking gesture
        show(sawa, -2, 0, 62, 0, 'smile')
        d.shot('medium', nara, { side: -10 })
      } else if (n === 1) {
        show(nara, 2, 0, 62, 0, 'oh'); nara.pose({ armR: [85, -15], head: [15, 0, 0] })
        show(sawa, -2, 0, 62, 0, 'smile')
        d.shot('medium', nara, { side: -10 })
      } else {
        show(sawa, -2, 0, 62, 0, 'smile'); talk(sawa)
        show(nara, 2, 0, 62, 0, 'smile')
        d.camFree([0, 4.5, 76], [0, 2.5, 60], 50)
      }
    } else if (k === 6) {
      // L7 "Sawa selalu bilang pada Nara, kita ini pohon, tapi kita juga manusia." chest point at "pohon"
      // FIX R4: 'medium' on Sawa alone cut Nara out (t033.00: only her fruit at the frame edge, chest point read as a floating box);
      // two-shot so the point reads in context (his hand toward his own chest, Nara beside him). Spots (-2,62)/(2,62).
      const n = cut('pohon')
      if (n === 0) {
        show(sawa, -2, 0, 62, 0, 'smile'); talk(sawa)
        show(nara, 2, 0, 62, 0, 'smile')
        d.camFree([0, 4.5, 76], [0, 2.5, 60], 50)
      } else {
        show(sawa, -2, 0, 62, 0, 'smile'); sawa.pose({ armR: [85, -15], head: [15, 0, 0] }); talk(sawa)
        show(nara, 2, 0, 62, 0, 'smile')
        d.camFree([0, 4.5, 76], [0, 2.5, 60], 50)
      }
    } else if (k === 7) {
      // L8 "Tapi suatu malam, suara truk besar memecah keheningan kota." truck only, night road
      // FIX R4: cameras moved to x 0 (was x 2): they sat 1 from the lamp posts at x 3.0, so a giant dark pole filled the left edge (t036.93) and the truck was cut off.
      place = [5, 0, -20]
      const n = cut('truk', 'kota')
      if (n === 0) {
        riders('worried', 'scared')
        d.camFree([7, 2.5, -10], [10.5, 2, -50], 50) // FIX R6: x 7 (was 0): the lamp post at x 3.0 sat on the sightline to the truck and a giant dark pole filled the frame (t036.93/t038.00); from x 7 the pole is behind the camera
      } else if (n === 1) {
        riders('worried', 'scared')
        d.camFree([7, 3, -30], [10.5, 2, -50], 50) // FIX R6: x 7 (was 0): lamp post at x 3.0 on the sightline (t036.93)
      } else {
        riders('worried', 'scared')
        d.camFree([7, 2, -25], [10.5, 2, -55], 50) // FIX R6: x 7 (was 0): lamp post at x 3.0 on the sightline (t038.00)
      }
    } else if (k === 8) {
      // L9 "Truk itu membawa beberapa manusia sawit pergi, ke arah yang tidak mereka kenal."
      place = [5, 0, -20]
      const n = cut('pergi')
      if (n === 0) {
        riders('scared', 'worried')
        d.camFree([10.5, 3, -110], [10.5, 2, -80], 50) // head-on: the truck approaches, riders face the camera
      } else {
        riders('scared', 'worried')
        d.camFree([7, 3, tz + 38], [10.5, 2, tz], 50) // FIX R11: tracking shot (was static (2,3,-80) look (10.5,2,-95)): the truck was still behind the camera at the sub-shot start, so the frame was empty 42.27-44.44 (Run #1: "nobody is in this shot", 65 frames). Camera stays 38 behind the truck on the clear x 7 lane, riders centred throughout.
      }
    } else if (k === 9) {
      // L10 "Nara bertanya, ayah, ke mana mereka pergi? Sawa tidak bisa menjawab." backs to camera, truck receding
      place = [5, 0, -20]
      const n = cut('bertanya', 'pergi')
      if (n === 0) {
        show(sawa, -1.5, 0, -60, 180, 'worried')
        show(nara, 1.5, 0, -60, 180, 'worried')
        riders('scared', 'worried')
        d.camFree([0, 3.5, -48], [0, 2, -75], 50)
      } else if (n === 1) {
        show(sawa, -1.5, 0, -60, 180, 'worried')
        show(nara, 1.5, 0, -60, 180, 'oh'); nara.pose({ armR: [80, 10], head: [-10, 0, 0] })
        riders('scared', 'worried')
        d.camFree([0, 3.5, -48], [0, 2, -75], 50)
      } else {
        show(sawa, -1.5, 0, -60, 180, 'sad'); sawa.pose({ head: [20, 0, 0] })
        show(nara, 1.5, 0, -60, 180, 'worried')
        riders('scared', 'worried')
        d.camFree([8, 3, -60], [0, 2, -60], 50)
      }
    } else if (k === 10) {
      // L11 "Truk itu menuju pabrik pengolahan sawit, tempat pohon berubah jadi minyak."
      place = [10, 0, -170]
      const n = cut('pabrik', 'minyak')
      if (n === 0) {
        riders('scared', 'worried')
        d.camFree([10.5, 3, tz - 14], [10.5, 2, tz], 50) // FIX R11: head-on tracking (was static (2,4,-135) look (10,3,-160)): the truck was behind the camera at the beat start, frame empty 50.40-51.00 (Run #1, 18 frames). Camera stays 14 ahead of the truck, riders face it.
      } else {
        riders('scared', 'worried')
        d.camFree([5, 5, tz + 20], [10, 4, -165], 50) // FIX R11: camera tracks 20 behind the truck (was static (5,5,-118)): the rider sat 15 deg off-axis at the sub-shot start, just outside the 14.7 deg half-FOV (Run #1: empty 51.00-51.57, 17 frames). Now the rider holds 10.1 deg off-axis, sign stays centred (R4 composition kept).
      }
    } else if (k === 11) {
      // L12 "Di dalam pabrik, Sawa menggenggam tangan Nara erat-erat, dia tidak akan menyerah."
      // FIX R2: whole beat moved into the deepened interior (Sawa/Nara z -2, crowd 2x5 grid z -6/-10), cameras inside at z 6.5.
      // (Was z 4 / crowd z -2/-6 / camera z 12 outside: the camera saw only the closed door, pitch black, and the hand-hold clipped.)
      place = [200, 0, 0]
      const crowdGrid = [[192, -6], [196, -6], [200, -6], [204, -6], [208, -6], [192, -10], [196, -10], [200, -10], [204, -10], [208, -10]]
      const n = cut('menggenggam', 'menyerah')
      if (n === 0) {
        show(sawa, 198, 0, -2, 0, 'determined'); talk(sawa)
        show(nara, 202, 0, -2, 0, 'worried')
        for (let i = 0; i < 5; i++) show(crowd[i], crowdGrid[i][0], 0, crowdGrid[i][1], 0, i % 2 ? 'worried' : 'scared')
        show(crowd[5], 200, 0, -10, 0, 'worried')
        d.camFree([200, 5, 6.5], [200, 2.5, -2], 50) // FIX R4: look-at on Sawa/Nara (was z -4, they sat at the bottom edge) and camera raised to y 5 (less empty floor)
      } else if (n === 1) {
        // hand-hold: inner arms reach toward each other, hands depth-staggered so the boxes do not intersect
        // FIX R2: Sawa armL [35,12], Nara armR [5,12] (was [20,15]/[15,15]): the old reach crossed into Nara's torso (z-gap 0.98 vs 0.93 needed)
        show(sawa, 198, 0, -2, 0, 'determined'); sawa.pose({ armL: [35, 12] }); talk(sawa)
        show(nara, 202, 0, -2, 0, 'worried'); nara.pose({ armR: [5, 12] })
        d.camFree([207, 3.5, 3], [199, 2, -2], 50) // FIX R4: 3/4 view from the southeast (was dead-side at (209,-1): Nara, closer to the camera, occluded Sawa entirely and the joined hands were hidden behind her, t057.50); from the southeast both are offset (Nara 7.1 away, Sawa 10.3) and the hands between them read
      } else {
        show(sawa, 198, 0, -2, 0, 'determined'); talk(sawa)
        show(nara, 202, 0, -2, 0, 'worried')
        d.shot('face', sawa, { side: 10 })
      }
    } else if (k === 12) {
      // L13 "Nara menangis, tapi Sawa memeluknya, kita akan pulang, nak."
      // FIX R2: moved into the deepened interior (Sawa z -4, Nara z -2), camera inside at z 6.5 (was z 4 / camera z 12 outside, pitch black).
      place = [200, 0, 0]
      const n = cut('menangis', 'memeluknya', 'pulang')
      if (n === 0) {
        show(nara, 200, 0, -2, 0, 'cry')
        d.shot('face', nara, { side: -10 })
      } else if (n === 1) {
        // hug: Sawa behind Nara, arms around her sides; Nara's arms raised so they never meet his
        show(sawa, 200, 0, -4, 0, 'determined'); sawa.pose({ armL: [60, 15], armR: [60, 15] })
        show(nara, 200, 0, -2, 0, 'cry'); nara.pose({ armL: [150, 20], armR: [150, 20] })
        d.camFree([200, 3.5, 6.5], [200, 2.5, -3], 50)
      } else {
        show(sawa, 200, 0, -4, 0, 'determined'); sawa.pose({ armL: [60, 15], armR: [60, 15] })
        show(nara, 200, 0, -2, 0, 'happy'); nara.pose({ armL: [150, 20], armR: [150, 20] })
        d.camFree([200, 3.5, 6.5], [200, 2.5, -3], 50)
      }
    } else if (k === 13) {
      // L14 "Di sekeliling mereka, manusia sawit lain menunduk ketakutan, dijaga para penjaga pabrik."
      // FIX R2: crowd respaced to a clean 2x5 grid (rows z -6/-10, 4 apart in x and z; was rows z -2/-6/-8 with -6/-8 only 2 apart, full-body clips),
      // Sawa/Nara z -2, guards at the side walls, camera inside at z 6.5 (was z 12 outside, pitch black + Sawa's face out of frame).
      place = [200, 0, 0]
      const spots = [[192, -6], [196, -6], [200, -6], [204, -6], [208, -6], [192, -10], [196, -10], [200, -10], [204, -10], [208, -10]]
      const n = cut('menunduk', 'pabrik')
      if (n === 0) {
        show(sawa, 198, 0, -2, 0, 'worried'); talk(sawa)
        show(nara, 202, 0, -2, 0, 'scared')
        for (let i = 0; i < 10; i++) show(crowd[i], spots[i][0], 0, spots[i][1], 0, i % 2 ? 'worried' : 'scared')
        show(guard1, 190, 0, -2, 180, 'angry'); show(guard2, 210, 0, -2, 180, 'angry')
        d.camFree([200, 5, 6.5], [200, 2.5, -2], 50) // FIX R4: look-at on Sawa/Nara (was z -6, the crowd filled the frame and Sawa/Nara were sliced at the edges, t067.60); camera y 5
      } else {
        // heads bow 0 to 22 deg over 0.3s from the word "menunduk", then stay bowed
        const bow = n === 1 ? Math.min(22, u / 0.3 * 22) : 22
        show(sawa, 198, 0, -2, 0, 'worried'); sawa.pose({ head: [bow, 0, 0] }); talk(sawa)
        show(nara, 202, 0, -2, 0, 'scared'); nara.pose({ head: [bow, 0, 0] })
        for (let i = 0; i < 10; i++) { show(crowd[i], spots[i][0], 0, spots[i][1], 0, i % 2 ? 'worried' : 'scared'); crowd[i].pose({ head: [bow, 0, 0] }) }
        show(guard1, 190, 0, -2, 180, 'angry'); show(guard2, 210, 0, -2, 180, 'angry')
        d.camFree([200, 5, 6.5], [200, 2.5, -2], 50)
      }
    } else if (k === 14) {
      // L15 "Malam itu, Sawa berbisik pada mereka semua, kita tidak boleh diam di sini."
      // FIX R2: crowd kept on the same clean 2x5 grid as k=13 (behind Sawa, all facing the camera) instead of a second grid at z 0..4
      // in front of him (Nara at (202,4) sat between two crowd members 2 apart and clipped into both; camera z 12 was outside, pitch black).
      place = [200, 0, 0]
      const spots14 = [[192, -6], [196, -6], [200, -6], [204, -6], [208, -6], [192, -10], [196, -10], [200, -10], [204, -10], [208, -10]]
      const n = cut('berbisik')
      if (n === 0) {
        show(sawa, 200, 0, -2, 0, 'determined'); talk(sawa)
        show(nara, 196, 0, -2, 0, 'worried')
        for (let i = 0; i < 10; i++) show(crowd[i], spots14[i][0], 0, spots14[i][1], 0, i % 2 ? 'worried' : 'scared')
        show(guard1, 190, 0, -2, 180, 'angry'); show(guard2, 210, 0, -2, 180, 'angry')
        d.camFree([200, 5, 6.5], [200, 2.5, -2], 50) // FIX R4: look-at on Sawa (was z -4) and camera y 5, same as k=13
      } else {
        // whisper: Sawa's hand cupped near his mouth, the crowd leans in to listen
        show(sawa, 200, 0, -2, 0, 'determined'); sawa.pose({ armR: [100, 20], head: [0, -15, 0] }); talk(sawa)
        show(nara, 196, 0, -2, 0, 'worried'); nara.pose({ head: [-10, 0, 0] })
        for (let i = 0; i < 10; i++) { show(crowd[i], spots14[i][0], 0, spots14[i][1], 0, i % 2 ? 'worried' : 'scared'); crowd[i].pose({ head: [-10, 0, 0] }) }
        show(guard1, 190, 0, -2, 180, 'angry'); show(guard2, 210, 0, -2, 180, 'angry')
        d.camFree([200, 5, 6.5], [200, 2.5, -2], 50)
      }
    } else if (k === 15) {
      // L16 "Lalu semua manusia sawit memberontak bersama, mereka mendorong pintu keluar."
      // FIX R2: crowd on the clean 2x5 grid (was rows z -2/-6/-8, 2 apart, full-body clips when surging);
      // guards at the side walls; camera inside at z 6.5 (was z 12 outside, pitch black).
      // FIX R3: uniform surge +9 for everyone (was crowd +13 / Sawa-Nara +7: the crowd started 4 behind Sawa-Nara and moved 6 faster, so it
      // caught up and PASSED THROUGH them mid-surge, full-body clips at t078.6-079.4 in the R2-4 sweep; with +9/+8 the gap only closes 4 to 3);
      // Sawa-Nara surge +8 to z 6 in n=1 (hands at 7.73 stay short of the closed door at z 7.875), then step to z 7 in n=2;
      // n=2 pose [80,10] to [100,20] raised (the forward arms reached 1.9 into the row 2 ahead, arm clips at t079.60/080.50);
      // guards moved to the door flanks (188,6)/(212,6) arms down in n=1/n=2 (was (190,-2)/(210,-2): the surging back row at z -1 touched them);
      // n=1/n=2 camera to the north (200,4,-14) look (200,2.5,2) (was z 6.5: Sawa-Nara surging to z 6-7 ran INTO the camera, 0.5 away);
      // walk speed back to 5.7 (was 8.2 for the +13 surge).
      place = [200, 0, 0]
      const spots15 = [[192, -6], [196, -6], [200, -6], [204, -6], [208, -6], [192, -10], [196, -10], [200, -10], [204, -10], [208, -10]]
      const surgeK = Math.min(1, Math.max(0, (t - 77.96) / 1.58)) // FIX R11: surge starts at the sub-shot start (was 78.02, the word time): the first 2 frames had walking=true with zero displacement, "palm1..palm10 walk on the spot" (Run #1: t078.00)
      const surgeZ = (z0) => z0 + 9 * surgeK // FIX R3: uniform +9 (was +13)
      const n = cut('memberontak', 'mendorong')
      if (n === 0) {
        show(sawa, 198, 0, -2, 0, 'determined'); talk(sawa)
        show(nara, 202, 0, -2, 0, 'determined')
        for (let i = 0; i < 10; i++) show(crowd[i], spots15[i][0], 0, spots15[i][1], 0, 'determined')
        show(guard1, 190, 0, -2, 180, 'angry'); show(guard2, 210, 0, -2, 180, 'angry')
        d.camFree([200, 5, 6.5], [200, 2.5, -2], 50) // FIX R4: look-at on Sawa/Nara (was z -4) and camera y 5, same as k=13/14
      } else if (n === 1) {
        // the rebellion: the whole crowd rushes the door from the word "memberontak"
        show(sawa, 198, 0, -2 + 8 * surgeK, 0, 'determined'); sawa.pose({ armL: [60, 15], armR: [60, 15] })
        show(nara, 202, 0, -2 + 8 * surgeK, 0, 'determined'); nara.pose({ armL: [60, 15], armR: [60, 15] })
        for (let i = 0; i < 10; i++) { show(crowd[i], spots15[i][0], 0, surgeZ(spots15[i][1]), 0, 'determined'); if (surgeK > 0) crowd[i].walk(t * 3.6 * 5.7) } // FIX R11: no walk while surgeK == 0 (first frame): walking with zero displacement is "walks on the spot"
        show(guard1, 186.5, 0, 6, 180, 'angry'); guard1.pose({ armL: [10, 5], armR: [10, 5] })
        show(guard2, 213.5, 0, 6, 180, 'angry'); guard2.pose({ armL: [10, 5], armR: [10, 5] })
        d.camFree([200, 8, -14], [200, 2.5, 0], 50) // FIX R6: high north (was northeast (208,5,-10): it sat exactly on palm10's lane (208,-10) and one member's hat/frond filled the frame, t078.20; was low north (200,4,-14): the back row sat 4 away and one giant back filled the frame). From y 8 the camera looks down over the pack, no single member fills it.
      } else {
        // pushing the door: arms thrown high, the door swings open (door block below)
        // FIX R5: [120,0] arms up-forward, zero outward tilt (was [170,5]: the 5 deg z-tilt put the arm box diagonal across the neighbour's torso, 5 clips at t079.60/080.50; a[1]=0 keeps the arm in the character's own x-plane, x-reach 2.0 vs 6-apart torso at 3)
        show(sawa, 198, 0, 6.5, 0, 'determined'); sawa.pose({ armL: [120, 0], armR: [120, 0] })
        show(nara, 202, 0, 6.5, 0, 'determined'); nara.pose({ armL: [120, 0], armR: [120, 0] })
        for (let i = 0; i < 10; i++) { show(crowd[i], spots15[i][0], 0, spots15[i][1] + 9, 0, 'determined'); crowd[i].pose({ armL: [120, 0], armR: [120, 0] }) }
        show(guard1, 186.5, 0, 6, 180, 'angry'); guard1.pose({ armL: [10, 5], armR: [10, 5] })
        show(guard2, 213.5, 0, 6, 180, 'angry'); guard2.pose({ armL: [10, 5], armR: [10, 5] })
        d.sfx('break', 'mendorong')
        d.camFree([200, 8, -14], [200, 2.5, 0], 50) // FIX R6: high north (was northeast (208,5,-10): same lane problem as n=1)
      }
    } else if (k === 16) {
      // L17 "Ratusan dari mereka berlari keluar dari pabrik, menuju cahaya di ujung pintu."
      // FIX R2: camera moved to the southwest corner (188,4,-12) for n=0/n=1 (was (200,4,-8): it sat inside the back run wave, 2 from the nearest runners).
      place = [200, 0, 0]
      const n = cut('berlari', 'cahaya')
      if (n === 0) {
        for (const [c, x, z0] of runIn) show(c, x, 0, z0, 0, 'determined')
        d.camFree([188, 5, -18], [202, 3, 6], 50) // FIX R4: pulled back to z -18 and raised to y 5 (was (188,4,-12): the runners' backs filled the frame, t082.50)
      } else if (n === 1) {
        runCrowd(runIn, 82.44, 4, 1, 'determined') // FIX R11: run starts at the sub-shot start (was 82.50, the word time): 1 frame of walking with zero displacement (Run #1: t082.50)
        d.sfx('whoosh', 'berlari')
        d.camFree([188, 5, -18], [202, 3, 6], 50) // backs running toward the bright gate
      } else {
        runCrowd(runIn, 82.44, 4, 1, 'happy')
        d.camFree([200, 5, 26], [200, 2.5, 14], 50) // from outside: they pour out of the lit gate
      }
    } else if (k === 17) {
      // L18 "Para penjaga tidak bisa menghentikan mereka, terlalu banyak yang berlari bersama."
      // FIX R2: guards moved to the gate sides at x 192/208, arms DOWN [10,5] (was x 196/204 with arms raised [90,30]:
      // the raised arms reached into the runners passing the gate and the camera at (188,18) sat 4 from the swung-open door, which filled the frame).
      // FIX R11: guards to (189,11)/(211,11) outside the hall (was (192,8)/(208,8)): they sat INSIDE the front wall stubs (x 188..193/207..212, z 8), clearSpot shoved them to z 6.5, 2 from the run lanes, and the runners' swinging arms clipped them (Run #1: "palm8 in guard1; palm10 in guard2" t086.60-087.03, 14 frames). Now 5 from the outer lanes, clear of stubs (z 1.8), crates, side walls and the open door panel (x 0.83).
      // Camera moved to the east side (216,4,20), clear of the door's swing arc on the west.
      place = [200, 0, 0]
      const n = cut('berlari')
      if (n === 0) {
        show(guard1, 189, 0, 11, 180, 'angry'); guard1.pose({ armL: [10, 5], armR: [10, 5] })
        show(guard2, 211, 0, 11, 180, 'angry'); guard2.pose({ armL: [10, 5], armR: [10, 5] })
        runCrowd(runIn, 82.44, 4, 1, 'happy')
        d.camFree([216, 4, 20], [200, 3, 22], 50) // FIX R7: look-at at the pack midpoint z 22 (was 28: at t088.00 the pack is still at z 12-24, north of the look-at, so the frame was 2/3 empty ground)
      } else {
        show(guard1, 189, 0, 11, 180, 'sad'); guard1.pose({ armL: [10, 5], armR: [10, 5] })
        show(guard2, 211, 0, 11, 180, 'worried'); guard2.pose({ armL: [10, 5], armR: [10, 5] })
        runCrowd(runIn, 82.44, 4, 1, 'happy')
        d.camFree([216, 4, 20], [200, 3, 22], 50) // FIX R7: look-at at the pack midpoint z 22 (was 28: empty ground at t088.00)
      }
    } else if (k === 18) {
      // L19 "Di belakang mereka, asap pabrik makin jauh, dan langit mulai terang." dawn, running away
      place = [-200, 0, 0]
      const n = cut('asap', 'terang')
      if (n === 0) {
        runCrowd(runFoBack, 91.63, 4, -1, 'happy')
        d.camFree([-200, 4, 20], [-200, 2.5, 0], 50)
      } else if (n === 1) {
        // FIX R2: the smoke cutaway now keeps the runners in frame (was a no-characters cutaway, "nobody is in this shot"):
        // wide shot from behind the pack, the runners small ahead and the smoke column far behind them.
        runCrowd(runFoBack, 91.63, 4, -1, 'happy')
        d.camFree([-200, 4, 16], [-200, 3, -25], 50)
      } else {
        runCrowd(runFoBack, 91.63, 4, -1, 'happy')
        d.camFree([-200, 5, 24], [-200, 2.5, -5], 50)
      }
    } else if (k === 19) {
      // L20 "Mereka berlari kembali ke hutan, ke rumah mereka yang sebenarnya." run in, then walk
      place = [-200, 0, 0]
      const runStep = runFo.map(([c, x, z0]) => [c, x, z0 + 1.10]) // FIX R11: run starts where the n=0 walk left them (was +1.25): n=0 covers 2.4*(97.13-96.67) = 1.10 by the n=1 start (97.13, was 97.19: 1 frame of walking with zero displacement, Run #1: t097.17)
      const walkStep = runFo.map(([c, x, z0]) => [c, x, z0 + 6.37]) // walk starts where the run ended
      const n = cut('berlari', 'hutan', 'rumah')
      if (n === 0) {
        runCrowd(runFo, 96.67, 2.4, 1, 'happy', 18)
        d.camFree([-200, 4, 20], [-200, 2.5, -5], 50)
      } else if (n === 1) {
        runCrowd(runStep, 97.13, 4, 1, 'happy')
        d.camFree([-200, 4, 20], [-200, 2.5, -5], 50)
      } else {
        runCrowd(walkStep, 98.47, 2.4, 1, 'happy', 18)
        d.camFree([-200, 6, 32], [-200, 3, -8], 50) // FIX R2: pulled back (was (5,26)) so the west hut reads in frame for "rumah"
      }
    } else if (k === 20) {
      // L21 "Di hutan itu, Sawa dan Nara akhirnya bebas, bersama semua yang mereka sayang." hand in hand
      place = [-200, 0, 0]
      const crowdWalk = runFo.slice(2).map(([c, x, z0]) => [c, x, z0 + 6.37])
      const n = cut('bebas')
      if (n === 0) {
        d.walk(sawa, -204, 0, 5.09, 0, 'happy', 2.4); sawa.pose({ armL: [35, 12] }) // FIX R2: hand-hold pose [35,12] (was [20,10]), same depth-stagger fix as k=11
        d.walk(nara, -200, 0, 5.09, 0, 'happy', 2.4); nara.pose({ armR: [5, 12] }) // FIX R2: [5,12] (was [15,10])
        runCrowd(crowdWalk, 98.47, 2.4, 1, 'happy', 18)
        d.camFree([-200, 5, 35], [-200, 2.5, 8], 50) // FIX R5: pulled back to z 35 (was 30): the side crowd columns were cut off at the frame edges, t106.00
      } else {
        d.walk(sawa, -204, 0, 11.88, 0, 'happy', 2.4); sawa.pose({ armL: [35, 12] })
        d.walk(nara, -200, 0, 11.88, 0, 'happy', 2.4); nara.pose({ armR: [5, 12] })
        runCrowd(crowdWalk, 98.47, 2.4, 1, 'happy', 18)
        d.sfx('ting', 'bebas')
        d.camFree([-200, 5, 35], [-200, 2.5, 8], 50) // FIX R5: pulled back to z 35 (was 30): the side crowd columns were cut off at the frame edges, t106.00
      }
    } else if (k === 21) {
      // L22 "Sejak hari itu, tidak ada lagi pohon sawit yang takut menjadi manusia." slow walk, then wave
      place = [-200, 0, 0]
      const crowdSlow = runFo.slice(2).map(([c, x, z0]) => [c, x, z0 + 27.32])
      crowdSlow[1][1] = -208 // FIX R11: palm2 (west lane) moved 2 west (was -206): he walked into Sawa's waving armR and his own swinging armL reached Sawa's torso (Run #1: "sawa: armR/torso in palm2" t112.87-112.90, 9 frames). Now 4 from Sawa in x, clear of the west hut (z -12.5..-7.5) and plants (nearest 8 in z).
      crowdSlow[1][2] -= 3 // FIX R11c: palm2 delayed 3 north: Batch 2 sweep found "sawa: armR in palm2" still at t113.100 (the -208 x-move fixed t112.87-112.90 but he keeps walking south into the wave and clips in the last 3 frames). Now his end z is ~19.4, 3.9 from Sawa, clear of Sawa's waving armR. He stays in the west lane, clear of the pine at (-214,18) and plants (nearest ~0.5 in x).
      crowdSlow[4][2] -= 3; crowdSlow[7][2] -= 3 // FIX R11d: whole west column (palm5, palm8) delayed 3 too: delaying only palm2 left him 1.0 ahead of palm5 in z, 2 apart in x, and their swinging arms clipped ("palm2: armL/torso in palm5", 58 frames). The column keeps its 4-stud z stagger, just 3 north.
      const n = cut('takut')
      if (n === 0) {
        d.walk(sawa, -204, 0, 19.13, 0, 'happy', 1.2)
        d.walk(nara, -200, 0, 19.13, 0, 'happy', 1.2)
        runCrowd(crowdSlow, 107.20, 1.2, 1, 'happy', 18)
        d.camFree([-200, 5, 32], [-200, 2.5, 10], 50)
      } else {
        show(sawa, -204, 0, 23.33, 0, 'happy'); sawa.pose({ armR: [140, 30] })
        show(nara, -200, 0, 23.33, 0, 'happy')
        runCrowd(crowdSlow, 107.20, 1.2, 1, 'happy', 18)
        d.camFree([-200, 5, 32], [-200, 2.5, 10], 50)
      }
    }

    // ---- lighting + grade per beat ----
    if (k <= 6) {
      S.w.mood('day', place); if (S.sunGlow) S.sunGlow.visible = true; S.nightLamp.visible = false; env.state.tone = 'none'
    } else if (k <= 17) {
      S.w.mood('day', place) // reset to the day baseline, then darken to night
      S.w.sun.color.set('#aebcff'); S.w.sun.intensity = 0.55; S.w.hemi.color.set('#8a9cff'); S.w.hemi.intensity = 0.9 // FIX R5: raised (was 0.75): the truck riders were unreadably dark from behind at t051.52
      S.w.fog.color.set('#1a2248'); if (S.dome) S.dome.material.color.set('#26315e')
      if (S.sunGlow) S.sunGlow.visible = false; S.nightLamp.visible = (k >= 7 && k <= 10); env.state.tone = 'night'
    } else {
      S.w.mood('dusk', place); if (S.sunGlow) S.sunGlow.visible = true; S.nightLamp.visible = false; env.state.tone = 'warm'
    }

    // ---- the gate door: closed until "mendorong" (global 79.60), opens over 1.4s, stays open ----
    const doorT = (t - 79.60) / 1.4
    const doorAngle = doorT <= 0 ? 0 : doorT >= 1 ? -1.75 : -1.75 * doorT
    S.door.rotation.y = doorAngle
    const doorOpen = doorAngle < -0.1
    S.glow.visible = doorOpen; S.doorLight.visible = doorOpen

    d.done()
  },

  render(env) {
    const { renderer, scene, camera, state } = env
    renderer.toneMapping = T.NoToneMapping
    renderShot(renderer, scene, camera, { dof: state.dof })
  },
  overlay(env) {
    grade(env.ctx, env.W, env.H, { look: env.state.tone ?? 'none' })
    captions(env)
  },
}
