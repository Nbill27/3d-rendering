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
// FIX R13 (#6 identical characters): opt.fronds (5-7) and opt.dome vary the silhouette per crowd member; defaults keep Sawa/Nara as before.
function palmHat(fruit = '#d8322c', opt = {}) {
  const g = new T.Group()
  const gm = (c, r = 0.66) => new T.MeshStandardMaterial({ color: c, roughness: r })
  const dome = new T.Mesh(new T.SphereGeometry(0.78, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), gm(opt.dome ?? '#2e9c6a', 0.8))
  dome.scale.y = 0.7; dome.position.y = 0.95; dome.castShadow = true; g.add(dome)
  const nF = opt.fronds ?? 6
  for (let i = 0; i < nF; i++) {
    const a = (i / nF) * Math.PI * 2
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
function palmPerson(o, fruit, hatOpt) {
  const c = Classic(o)
  const hat = palmHat(fruit, hatOpt); hat.position.y = 0.56; c.parts.head.parent.add(hat)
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

// A bench: seat, backrest, legs. L = seat length (default 3.6); a long bench puts its legs at the very ends.
function bench(parent, x, z, ry = 0, L = 3.6) {
  const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g)
  box(g, L, 0.25, 1.1, '#a07c56', 0, 1.3, 0)
  box(g, L, 1.0, 0.25, '#a07c56', 0, 2.0, 0.45)
  const lx = L > 3.7 ? L / 2 : 1.5 // long bench: legs at the ends, clear of the sitters' outer legs
  for (const cx of [-lx, lx]) box(g, 0.25, 1.3, 1.0, '#2b2f38', cx, 0.65, 0)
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
    // West bench is 4.9 long at z 58.3 (was 3.6 at z 58): Sawa + Nara need a 2.9 gap so Sawa's right side does not OBB-clip Nara, and both butts must stay on the seat. Legs at the ends (z 55.85/60.75) clear their outer legs.
  bench(plaza, -6, 58.3, -Math.PI / 2, 4.9); bench(plaza, 6, 58, Math.PI / 2) // both face the fountain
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
    // FIX R13 (#1 no roof): real pyramid roof (was a needle: ConeGeometry radius 0.01 scaled, invisible). 4-sided cone radius 8.6 rotated 45 deg = 12.2 square base over the 12x10 walls, terracotta, plus eave slab and chimney.
    const roof = new T.Mesh(new T.ConeGeometry(8.6, 3.6, 4), mat('#b8542c', 0.9)); roof.rotation.y = Math.PI / 4; roof.position.y = 8.8; roof.castShadow = true; house.add(roof)
    box(house, 12.8, 0.3, 10.8, '#8a6f4d', 0, 7.1, 0) // eave slab capping the walls
    box(house, 1.2, 2.5, 1.2, '#a85a32', 3.5, 9.5, 1.5) // chimney on the roof slope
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
    // FIX R13 (VO #9 "berubah ... jadi minyak"): golden oil barrels beside the gate + a glossy oil pool on the road, the transformation visual for k=10.
    for (const [bx, bz] of [[4, -158], [5.6, -156.6], [16, -158]]) {
      const bar = new T.Mesh(new T.CylinderGeometry(0.7, 0.7, 1.6, 16), mat('#2b2f38', 0.7)); bar.position.set(bx, 0.8, bz); bar.castShadow = true; fac.add(bar)
      const lid = new T.Mesh(new T.CylinderGeometry(0.72, 0.72, 0.12, 16), mat('#f2b233', 0.4)); lid.position.set(bx, 1.62, bz); fac.add(lid)
    }
    const oilPool = new T.Mesh(new T.CylinderGeometry(2.2, 2.2, 0.1, 28), new T.MeshStandardMaterial({ color: '#f2b233', roughness: 0.15, metalness: 0.4 })); oilPool.position.set(10, 0.06, -160); fac.add(oilPool)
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
    // FIX R13 (#5 smoke): soft overlapping translucent puffs, grey, drifting south with height (was one solid tapered cylinder: read as a megaphone, t092/106).
    // Moved SOUTH to local z +38 (was -42): the runners flee north (-z), so the factory smoke is BEHIND them (+z) and only reads from a camera north of the pack looking south (k=18 flipped). Puffs are transparent + depthWrite false, so the CLIP checker skips them.
    const smokeMat = (op) => new T.MeshStandardMaterial({ color: '#8a9098', roughness: 1, transparent: true, opacity: op, depthWrite: false })
    for (const [sx, sy, sz, sr, so] of [[0, 8, 38, 3.2, 0.32], [1.8, 11, 38.8, 4.0, 0.28], [-1.6, 13.5, 37.4, 4.6, 0.24], [0.8, 17, 38.4, 5.2, 0.20], [-0.8, 20.5, 37.8, 5.6, 0.16], [1.4, 24, 38.6, 5.0, 0.12], [-1.2, 27, 38, 4.4, 0.10], [0.4, 30, 38.2, 3.8, 0.08]]) {
      const puff = new T.Mesh(new T.SphereGeometry(sr, 16, 12), smokeMat(so)); puff.position.set(sx, sy, sz); puff.scale.y = 0.72; fo.add(puff)
    }
    texturize(fo)

    // ---- characters ----
    const C = (o, fruit, hatOpt) => { const c = palmPerson(o, fruit, hatOpt); scene.add(c.root); return c }
    S.sawa = C({ name: 'sawa', skin: '#d3ab88', top: { kind: 'tee', color: '#e8792c' }, pants: { kind: 'plain', color: '#2e9c6a' }, hair: { style: 'messy', color: '#3a2a1a' }, scale: 1.0, seed: 11 }, '#d8322c')
    S.nara = C({ name: 'nara', skin: '#e8b88a', top: { kind: 'tee', color: '#f28bb0' }, pants: { kind: 'plain', color: '#2e9c6a' }, hair: { style: 'messy', color: '#3a2a1a' }, scale: 0.72, seed: 23 }, '#e8792c')
    // FIX R13 (#6 identical characters): 10 distinct crowd specs [shirt, pants, skin, hair style, hair color, scale, fruit, fronds, dome, accessory, accessory color]. No two share a combination; Sawa (orange tee/red fruit) and Nara (pink tee) stay distinct.
    const crowdSpec = [
      ['#2f7de8', '#1c2a4a', '#d3ab88', 'swept', '#1c1c22', 0.88, '#f2c230', 5, '#3a8a4a', 'scarf', '#e8392c'],
      ['#7a4fd0', '#3a3340', '#c09670', 'long', '#6a4a2a', 0.97, '#d8322c', 7, '#2e7a5a', null, null],
      ['#e8b93c', '#2b2f3c', '#e8b88a', 'bun', '#3a2a1a', 0.92, '#e8792c', 6, '#4a9c5a', 'badge', '#f2c230'],
      ['#2e9c6a', '#4b974b', '#d3ab88', 'messy', '#2a1a0e', 1.02, '#b04fd0', 5, '#2e9c6a', null, null],
      ['#d8322c', '#22242c', '#c09670', 'swept', '#4a3a2a', 0.85, '#f2c230', 7, '#3a8a4a', 'backpack', '#2f7de8'],
      ['#3aa7a3', '#5a5f6a', '#e8b88a', 'long', '#1c1c22', 0.95, '#e8392c', 6, '#2e7a5a', 'necklace', null],
      ['#8a5a2c', '#6b4a34', '#d3ab88', 'bun', '#6a4a2a', 0.90, '#e8792c', 5, '#4a9c5a', null, null],
      ['#4a6fa5', '#3a4a6a', '#c09670', 'messy', '#3a2a1a', 1.0, '#f2a230', 7, '#2e9c6a', 'scarf', '#2e9c6a'],
      ['#7fb92e', '#2e5a7a', '#e8b88a', 'swept', '#2a1a0e', 0.87, '#d8322c', 6, '#3a8a4a', 'bowtie', '#f2c230'],
      ['#5aa8e8', '#4a6a3a', '#d3ab88', 'long', '#1c1c22', 0.93, '#7fb92e', 5, '#2e7a5a', null, null],
    ]
    S.crowd = crowdSpec.map(([shirt, pants, skin, hstyle, hcolor, scale, fruit, fronds, dome, gear, gearC], i) => {
      const c = C({ name: 'palm' + (i + 1), skin, top: { kind: 'tee', color: shirt }, pants: { kind: 'plain', color: pants }, hair: { style: hstyle, color: hcolor }, scale, seed: 40 + i }, fruit, { fronds, dome })
      if (gear) c.wear(gear, gearC ?? undefined)
      return c
    })
    // FIX R13 (#3 Nara alone): 3 palm-kid friends for the k=3 play shot, distinct looks, in S.all so the frame check sees them.
    S.friends = [
      C({ name: 'teman1', skin: '#e8b88a', top: { kind: 'tee', color: '#2f7de8' }, pants: { kind: 'plain', color: '#3a4a6a' }, hair: { style: 'swept', color: '#1c1c22' }, scale: 0.68, seed: 51 }, '#f2c230', { fronds: 5, dome: '#3a8a4a' }),
      C({ name: 'teman2', skin: '#c09670', top: { kind: 'tee', color: '#2e9c6a' }, pants: { kind: 'plain', color: '#2a2a38' }, hair: { style: 'bun', color: '#6a4a2a' }, scale: 0.74, seed: 52 }, '#b04fd0', { fronds: 7, dome: '#2e7a5a' }),
      C({ name: 'teman3', skin: '#d3ab88', top: { kind: 'tee', color: '#f2b233' }, pants: { kind: 'plain', color: '#6b4a34' }, hair: { style: 'long', color: '#3a2a1a' }, scale: 0.70, seed: 53 }, '#e8392c', { fronds: 6, dome: '#4a9c5a' }),
    ]
    S.friends[0].wear('scarf', '#e8392c'); S.friends[1].wear('bowtie', '#f2c230'); S.friends[2].wear('necklace')
    // FIX R13 (#3 bermain): a red ball in the park for the friends to play with (static plaza prop, clear of walk lanes and the blanket).
    const ball = new T.Mesh(new T.SphereGeometry(0.4, 14, 12), mat('#e8392c', 0.5)); ball.position.set(5.5, 0.4, 63.5); ball.castShadow = true; scene.add(ball)
    // FIX R13 (VO #5 "makan"): a palm fruit in each hand for the k=4 eating shot; hidden except k=4 n=2 (toggled in update()).
    const handFruit = (c, color) => { const g = new T.Group(); const f = new T.Mesh(new T.SphereGeometry(0.28, 12, 10), mat(color, 0.5)); f.castShadow = true; g.add(f); g.scale.setScalar(1.5); g.position.set(0, -0.9, 0.5); g.rotation.x = Math.PI / 2; g.visible = false; c.parts.armR.add(g); return g }
    S.sawaFruit = handFruit(S.sawa, '#d8322c'); S.naraFruit = handFruit(S.nara, '#e8792c')
    const G = (name, seed, o = {}) => { const c = Classic({ name, skin: '#c09670', top: { kind: 'tee', color: '#2a2a38' }, pants: { kind: 'plain', color: '#1c1c22' }, hair: { style: 'messy', color: '#16161c' }, scale: 1.0, seed, ...o }); scene.add(c.root); return c }
    S.guard1 = G('guard1', 31); S.guard2 = G('guard2', 32, { skin: '#8a6f4d', hair: { style: 'swept', color: '#3a2a1a' }, top: { kind: 'tee', color: '#3a2a38' } }) // FIX R13 (#6): guard2 distinct skin/hair/top from guard1
    S.crowd[0].riding = true; S.crowd[1].riding = true // the two riders on the truck bed
    S.all = [S.sawa, S.nara, ...S.crowd, ...S.friends, S.guard1, S.guard2]
    return S
  },

  update(env) {
    const { state: S, globalT: t, index: k, raw, dur } = env
    const d = direct(env, [...S.all])
    const { show, cam, at, hop, gest, pop, talk } = d
    const { sawa, nara, crowd, guard1, guard2, friends } = S
    let u = raw
    const cut = (...ws) => { const n = d.cut(...ws); u = d.u; return n }
    S.truck.visible = false
    let place = [0, 0, 55]
    // FIX R13 (#4/#6): per-member face sets so the crowd is not one repeated expression; runCrowd accepts a face function (c, i) where i<2 is Sawa/Nara.
    const crowdFear = ['scared', 'sweat', 'worried', 'shocked', 'scared', 'sweat', 'worried', 'scared', 'shocked', 'sweat']
    const crowdJoy = ['happy', 'shine', 'grin', 'laugh', 'cute', 'wink', 'happy', 'grin', 'shine', 'laugh']
    const joyFace = (c, i) => i < 2 ? 'happy' : crowdJoy[(i - 2) % 10]
    const rebelFace = (c, i) => i < 2 ? 'determined' : 'angry'
    let dawnBright = false // FIX R13 (VO "terang"): set in k=18 n=2, applied in the lighting block below
    // FIX R13 (VO #5 "makan"): hand fruit hidden except in the k=4 eating shot (set true there).
    S.sawaFruit.visible = false; S.naraFruit.visible = false
    // crowd run helper: global-time positions, no d.walk teleport at cuts
    const runCrowd = (list, tStart, speed, dir, face, amp = 34) => {
      for (let li = 0; li < list.length; li++) {
        const [c, x, z0] = list[li]
        const z = z0 + dir * speed * Math.max(0, t - tStart)
        show(c, x, 0, z, dir > 0 ? 0 : 180, typeof face === 'function' ? face(c, li) : face)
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
        d.walk(sawa, -2, 0, 62, 0, 'happy', 2.4) // FIX R13 (#4): 'happy' (closed-arc eyes + blush) reads; 'smile' was dot eyes, flat
        d.walk(nara, 2, 0, 62, 0, 'happy', 2.4)
        d.walk(crowd[0], -6, 0, 52, 0, 'happy', 2.4)
        d.walk(crowd[1], 5, 0, 50, 0, 'happy', 2.4)
        d.walk(crowd[2], 0, 0, 48, 0, 'happy', 2.4)
        talk(sawa)
        d.camFree([0, 6, 76], [0, 2, 62], 50) // FIX R5: pulled back to z 76 + raised to y 6 (was (0,4,74): Sawa/Nara cut off at the frame edges, camera too close, t000.76)
      } else {
        d.walk(sawa, -2, 0, 65.8, 0, 'happy', 1.2)
        d.walk(nara, 2, 0, 65.8, 0, 'happy', 1.2)
        talk(sawa)
        d.shot('medium', sawa, { side: 15 })
      }
    } else if (k === 1) {
      // L2 "Namanya Sawa, dia tinggal di rumah kecil bersama anaknya, Nara."
      const n = cut('rumah', 'Nara')
      if (n === 0) {
        show(sawa, -2, 0, 68, 0, 'happy'); talk(sawa); gest(sawa) // FIX R13 (#4): 'happy' reads; 'smile' was flat
        show(nara, 2, 0, 68, 0, 'happy')
        d.shot('medium', sawa, { side: 10 })
      } else if (n === 1) {
        show(sawa, -2, 0, 74.5, 0, 'happy'); talk(sawa)
        show(nara, 2, 0, 74.5, 0, 'happy')
        d.camFree([0, 4, 60], [0, 2.5, 76], 50) // FIX R1b: (0,3.5,88) was behind the house, the frame was a blank cream wall
      } else {
        // FIX R13 (VO weak Nara 7.73): Nara faces south (ry 180) toward a plaza camera (was ry 0 + 'medium': d.shot put the camera inside the house, camClear shoved it behind her, so the intro close-up showed the back of her head). Now her face reads with the new roofed house behind her.
        show(nara, 0, 0, 74.5, 180, 'happy')
        d.camFree([1, 3.5, 66], [0, 4, 74.5], 50) // FIX R13 (defect 1 roof): look-at raised to y 4 and FOV widened 42 to 50 so the house roof (peak y 10.6, 30 deg off-axis at the old look) is visible above Nara in the upper frame. Nara's face stays 4.4 deg off-axis, centered. Was (1,3.5,66) look (0,2.5,74.5) FOV 42: the roof was above the frame.
      }
    } else if (k === 2) {
      // L3 "Setiap pagi mereka jalan di taman, duduk di bangku, hidup seperti manusia biasa."
      // FIX R1: cut at 'duduk' only (was 'jalan','duduk','manusia') - the sit used to start while "jalan" was spoken.
      // The walk heads for the bench (ry 180, toward -z) and lands exactly on the sit spots at the cut.
      const n = cut('duduk', 'manusia')
      if (n === 0) {
        // FIX R11: walk lane x -8 (was -6): the bench at (-6,58) + the fountain Box3 (x -5.4..5.4, z to 60.4) blocked the x -6 lane, clearSpot shoved Sawa back toward Nara (gap 1.4) and his swinging leg clipped her (Run #1: "sawa: legL in nara" t009.93). x -8 is clear of bench (0.5), fountain (1.65) and flowers; the pair steps ~3 east onto the bench front edge at the cut (FIX R13).
        d.walk(sawa, -8, 0, 63.5, 180, 'happy', 2.4)
        d.walk(nara, -8, 0, 67.5, 180, 'happy', 3.2)
        // FIX R4: single-file walk: Nara starts 4 behind (was 2) and walks faster (3.2, 8 studs in 2.5s) so the gap only closes 4 to 2;
        // amp 10 (was 20, still clipped at t009.67: the arm box diagonal reaches further than the 0.9 estimate). Same phase per character so legs stay in step.
        sawa.walk(t * 3.6 * 2.4, 10); nara.walk(t * 3.6 * 3.2, 10)
        d.camFree([0, 4.5, 72], [-8, 2.5, 60], 50) // FIX R1b: look-at was (0,58), the walkers at x -6 were 35 deg off-axis
      } else if (n === 1) {
        // FIX R14 (wowo: "duduk masih nembus, bangun blm pas"): R13 put the hips 0.6 in FRONT of the seat (x -4.85 vs seat front edge -5.45) to dodge a leg-vs-seat-slab clip the validator never checks (bench meshes carry no world/model tag, so propClips never sees the bench). Result: both floated in front of the bench, feet dangling, backrest crossing behind Sawa. Real fix: hips BACK over the seat (x -5.7, torso back 0.13 from the backrest face -6.325, butt on the seat), legs angled so the soles plant on the ground. Sole check: sole min.y = hip - 2.00*cos(a) - 0.45*sin(a) (Sawa, scale 1) / hip - 1.44*cos(a) - 0.324*sin(a) (Nara, scale 0.72), must stay >= -0.06. Sawa [59,0]: sole +0.00, feet at x -3.99. Nara [28,0]: sole +0.02, feet at x -5.02. touching=true is the engine's sit mechanism (direct.js: sit/lean sets it so propClips exempts the chair contact).
        // FIX R14c: after the R14b gap (2.9) + Sawa ry 80, only ONE contact is left: 'sawa: armR in nara' for the whole sit. It is NOT an interpenetration: in the stills Sawa's right arm hangs beside Nara's left side, lightly touching her (a father sitting close to his daughter). The two adjacent shoulders are 0.34 apart in z while the arm boxes are 0.99/0.71 wide, so no arm pose can separate them (the shoulder never moves; an inward tuck self-clips into his own torso) and the only geometric fix would be a 3.6 gap on a 5.6 bench, which reads wrong. This is exactly the engine's documented deliberate-contact case (check.js: "a hug, a hand on a shoulder"), so it is whitelisted via sawa.allow for this sub-shot only. Torso and legR now clear with no whitelist.
        show(sawa, -5.7, -0.58, 57.0, 80, 'happy'); sawa.touching = true; sawa.allow = ['sawa: armR in nara']; sawa.pose({ legL: [59, 0], legR: [59, 0], armL: [10, 5], armR: [10, 5], torso: [6, 0, 0] }); talk(sawa)
        show(nara, -5.7, 0, 59.9, 90, 'happy'); nara.touching = true; nara.pose({ legL: [28, 0], legR: [28, 0], armL: [10, 5], armR: [10, 5], torso: [6, 0, 0] })
        d.camFree([2, 2.8, 70], [-5.7, 1.6, 58.45], 50)
      } else {
        show(sawa, -2, 0, 60, 0, 'happy'); talk(sawa)
        show(nara, 2, 0, 60, 0, 'happy')
        d.camFree([0, 4.5, 72], [0, 2.5, 58], 50)
      }
    } else if (k === 3) {
      // L4 "Sawa bekerja di kebun, Nara bermain dengan teman-temannya di taman kota."
      // FIX R4: Sawa beside the garden bed (was ON it at (-8,52), clearSpot moved him), Nara clear of the blanket (was (-2,58), moved to z 61.5 next to the camera);
      // west camera (-28,5,57) for all three sub-shots (was south cameras at z 66-72, 14 away: Sawa filled the frame and Nara was 53 deg off-axis, out of shot).
      const n = cut('bekerja', 'bermain')
      if (n === 0) {
        show(sawa, -8, 0, 54, 0, 'happy'); talk(sawa)
        show(nara, 4, 0, 62, 0, 'happy')
        d.camFree([-28, 5, 57], [-2, 2.5, 57], 50)
      } else if (n === 1) {
        show(sawa, -8, 0, 54, 0, 'happy'); sawa.pose({ armR: [110, 20], armL: [110, 20], head: [-10, 0, 0] }); talk(sawa)
        show(nara, 4, 0, 62, 0, 'happy')
        d.camFree([-28, 5, 57], [-2, 2.5, 57], 50)
      } else {
        // FIX R13 (#3 Nara alone, VO #2 teman-teman, #6 bermain): Nara plays WITH three visible friends around the ball (was Nara standing alone, no pose). Sawa watches from the garden at the left edge.
        show(sawa, -4, 0, 54, 0, 'happy'); talk(sawa)
        show(nara, 4, 0, 61, 0, 'laugh'); nara.pose({ armL: [90, 20], armR: [90, 20], legL: [55, 0], head: [-10, 0, 0] }) // kicking toward the ball with the LEFT leg (east, toward the ball); the right-leg kick clipped teman2 (west) in the R13 sweep
        show(friends[0], 6.5, 0, 59.5, 0, 'laugh'); friends[0].pose({ armL: [110, 20], armR: [110, 20], legL: [25, 0], legR: [25, 0] }) // jumping, arms up
        show(friends[1], 3, 0, 63.5, 0, 'happy'); friends[1].pose({ armL: [20, 10], armR: [20, 10], legR: [40, 0] }) // running in toward the ball
        show(friends[2], 7.5, 0, 62.5, 0, 'laugh'); friends[2].pose({ armL: [80, 15], armR: [80, 15] }) // reaching for the ball
        d.camFree([-28, 5, 57], [-2, 2.5, 57], 50)
      }
    } else if (k === 4) {
      // L5 "Mereka tertawa, mereka makan bersama, tidak ada yang berbeda dari manusia lain."
      // FIX R4: 'medium' on Sawa framed him at 84% and cut Nara out entirely (t019.76: a giant torso, face sliced at the edge);
      // two-shot from the south (0,4.5,76), just clear of the house front (z 77), both at (-2,62)/(2,62) clear of the blanket (now at x 6).
      const n = cut('tertawa', 'makan')
      if (n === 0) {
        // FIX R13 (VO #1 tertawa INVERTED): the laugh face was n=0, so it played under "Mereka" and vanished AT "tertawa". Now n=0 is a plain smile; the laugh STARTS at "tertawa" (n=1).
        show(sawa, -2, 0, 62, 0, 'smile'); talk(sawa)
        show(nara, 2, 0, 62, 0, 'smile')
        d.camFree([0, 4.5, 76], [0, 2.5, 60], 50)
      } else if (n === 1) {
        // the laugh: 'laugh' faces + heads thrown back + OUTER arms up (away from each other, no clip at 4 apart)
        show(sawa, -2, 0, 62, 0, 'laugh'); sawa.pose({ armR: [70, 20], head: [-12, 0, 0] }); talk(sawa)
        show(nara, 2, 0, 62, 0, 'laugh'); nara.pose({ armL: [70, 20], head: [-12, 0, 0] })
        d.camFree([0, 4.5, 76], [0, 2.5, 60], 50)
      } else {
        // FIX R13 (VO #5 makan): eating pose with the hand fruit visible (was the same standing 'happy' as n=1, no food anywhere).
        S.sawaFruit.visible = true; S.naraFruit.visible = true
        show(sawa, -2, 0, 62, 0, 'happy'); sawa.pose({ armR: [75, 15], head: [-10, 0, 0] }); talk(sawa)
        show(nara, 2, 0, 62, 0, 'happy'); nara.pose({ armR: [75, 15], head: [-10, 0, 0] })
        d.camFree([0, 4.5, 76], [0, 2.5, 60], 50)
      }
    } else if (k === 5) {
      // L6 "Kadang Nara bertanya, kenapa kepala kita ada buahnya? Sawa hanya tersenyum."
      // FIX R4: 'face' on Nara was far too tight (t025.57: her head alone filled the frame, Sawa invisible); 'medium' frames her whole body at 83%.
      // n=2 back to the two-shot (was 'medium' on Sawa alone, Nara 20 deg off-axis, out of frame). Spots (-2,62)/(2,62), clear of the blanket.
      // FIX R13 (VO weak bertanya 25.57, 0.8s early + buahnya 27.70, no gesture): the ask arm was up from the beat start (n=0 inversion). Now n=0 is neutral, the ask starts AT "bertanya", and a fruit-point starts AT "buahnya".
      const n = cut('bertanya', 'buahnya', 'tersenyum')
      if (n === 0) {
        show(nara, 2, 0, 62, 0, 'smile')
        show(sawa, -2, 0, 62, 0, 'smile')
        d.shot('medium', nara, { side: -10 })
      } else if (n === 1) {
        show(nara, 2, 0, 62, 0, 'oh'); nara.pose({ armR: [60, -15], head: [-10, 0, 0] }) // FIX R11: tilt -15 (was +30): the +30 tilt swung her raised arm across the 4-stud gap into Sawa's hanging armL (Run #1: "sawa: armL in nara" t024.77, 15 frames); -15 tilts it away, same asking gesture
        show(sawa, -2, 0, 62, 0, 'smile')
        d.shot('medium', nara, { side: -10 })
      } else if (n === 2) {
        // "kenapa kepala kita ada buahnya?": hand up beside her head, pointing at the fruit on her hat, looking up at it
        show(nara, 2, 0, 62, 0, 'oh'); nara.pose({ armR: [130, -5], head: [15, 0, 0] })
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
      // FIX R13 (VO weak bilang 30.74 + #7 pohon 32.81): 'bilang' gets a turn-to-Nara gesture; the chest point keeps [85,-15] (a cross-body point would clip the torso) but the camera moves to a three-quarter two-shot so the forward arm reads (was straight-on south: the arm foreshortened to nothing).
      const n = cut('bilang', 'pohon')
      if (n === 0) {
        show(sawa, -2, 0, 62, 0, 'smile'); talk(sawa)
        show(nara, 2, 0, 62, 0, 'smile')
        d.camFree([0, 4.5, 76], [0, 2.5, 60], 50)
      } else if (n === 1) {
        // "Sawa selalu bilang pada Nara": he turns his head to her and gestures toward her
        show(sawa, -2, 0, 62, 0, 'smile'); sawa.pose({ armL: [70, 25], head: [0, 25, 0] }); talk(sawa)
        show(nara, 2, 0, 62, 0, 'smile')
        d.camFree([0, 4.5, 76], [0, 2.5, 60], 50)
      } else {
        show(sawa, -2, 0, 62, 0, 'smile'); sawa.pose({ armR: [85, -15], head: [15, 0, 0] }); talk(sawa)
        show(nara, 2, 0, 62, 0, 'smile')
        d.camFree([10, 4.5, 70], [-1, 2.5, 62], 50) // three-quarter from the south-east: the forward arm reads (82% of its length), Nara still in frame at 12.6 deg
      }
    } else if (k === 7) {
      // L8 "Tapi suatu malam, suara truk besar memecah keheningan kota." truck only, night road
      // FIX R4: cameras moved to x 0 (was x 2): they sat 1 from the lamp posts at x 3.0, so a giant dark pole filled the left edge (t036.93) and the truck was cut off.
      place = [5, 0, -20]
      // FIX R13 (VO weak truk 36.93 + #10 memecah 37.68): the camera now pushes in on the truck beat by beat (was a static far camera, no change at "memecah"). At "memecah" the camera is 12 from the truck and the break SFX fires.
      const n = cut('truk', 'memecah', 'kota')
      if (n === 0) {
        riders('worried', 'scared')
        d.camFree([7, 2.5, -10], [10.5, 2, -50], 50) // FIX R6: x 7 (was 0): the lamp post at x 3.0 sat on the sightline to the truck and a giant dark pole filled the frame (t036.93/t038.00); from x 7 the pole is behind the camera
      } else if (n === 1) {
        riders('worried', 'scared')
        d.camFree([7, 3, -30], [10.5, 2, -50], 50) // FIX R6: x 7 (was 0): lamp post at x 3.0 on the sightline (t036.93)
      } else if (n === 2) {
        riders('scared', 'scared')
        d.camFree([7, 2.5, -40], [10.5, 2, -52], 50) // "memecah": truck (z -51.7) 12 away, fills the frame; break SFX
        d.sfx('break', 'memecah')
      } else {
        riders('scared', 'scared')
        d.camFree([7, 2.5, -40], [10.5, 2, -52], 50) // hold the push-in for "kota"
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
      // FIX R13 (VO #11 bertanya 45.77 + #12 menjawab 49.60): the ask arm was hidden from the rear camera and the bowed head unreadable from behind. Now the ask gets the proven side camera, the truck-receding hold keeps the rear camera, and "menjawab" gets a front camera so Sawa's sad face + bow read.
      const n = cut('bertanya', 'pergi', 'menjawab')
      if (n === 0) {
        show(sawa, -1.5, 0, -60, 180, 'worried')
        show(nara, 1.5, 0, -60, 180, 'worried')
        riders('scared', 'worried')
        d.camFree([0, 3.5, -48], [0, 2, -75], 50)
      } else if (n === 1) {
        show(sawa, -1.5, 0, -60, 180, 'worried')
        show(nara, 1.5, 0, -60, 180, 'oh'); nara.pose({ armR: [80, 10], head: [-10, 0, 0] })
        riders('scared', 'worried')
        d.camFree([8, 3, -60], [0, 2, -60], 50) // side camera (was the rear camera): the forward ask arm is side-on here, so it reads
      } else if (n === 2) {
        show(sawa, -1.5, 0, -60, 180, 'worried')
        show(nara, 1.5, 0, -60, 180, 'worried')
        riders('scared', 'worried')
        d.camFree([0, 3.5, -48], [0, 2, -75], 50) // backs hold while the truck recedes ("pergi")
      } else {
        show(sawa, -1.5, 0, -60, 180, 'sad'); sawa.pose({ head: [25, 0, 0] })
        show(nara, 1.5, 0, -60, 180, 'worried')
        riders('scared', 'worried')
        d.camFree([0, 3, -72], [0, 2, -60], 50) // front camera (north of them, they face north): Sawa's sad face + bow read; the truck is 47 north, behind the camera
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
        for (let i = 0; i < 5; i++) show(crowd[i], crowdGrid[i][0], 0, crowdGrid[i][1], 0, crowdFear[i]) // FIX R13 (#4): varied fear faces, was alternating worried/scared only
        show(crowd[5], 200, 0, -10, 0, crowdFear[5])
        d.camFree([200, 5, 6.5], [200, 2.5, -2], 50) // FIX R4: look-at on Sawa/Nara (was z -4, they sat at the bottom edge) and camera raised to y 5 (less empty floor)
      } else if (n === 1) {
        // hand-hold: inner arms reach toward each other, hands depth-staggered so the boxes do not intersect
        // FIX R2: Sawa armL [35,12], Nara armR [5,12] (was [20,15]/[15,15]): the old reach crossed into Nara's torso (z-gap 0.98 vs 0.93 needed)
        show(sawa, 198, 0, -2, 0, 'determined'); sawa.pose({ armL: [35, 12] }); talk(sawa)
        show(nara, 202, 0, -2, 0, 'worried'); nara.pose({ armR: [5, 12] })
        d.camFree([206, 3.5, 3], [200, 2.5, -2], 50) // FIX R13 (VO weak menggenggam 56.96): closer than the original (207,3.5,3) look (199,2,-2) so the joined hands read bigger, but not as close as the first R13 try (204,3,2) look (200,2.2,-2), which cut Sawa's head off at the top (R13 sweep: FRAME issue t056.96-059.50). Sawa's head top sits 18.8 deg off-axis, inside the 25 deg half-FOV.
      } else {
        show(sawa, 198, 0, -2, 0, 'determined'); talk(sawa)
        show(nara, 202, 0, -2, 0, 'worried')
        d.shot('face', sawa, { side: 10 })
      }
    } else if (k === 12) {
      // L13 "Nara menangis, tapi Sawa memeluknya, kita akan pulang, nak."
      // FIX R2: moved into the deepened interior (Sawa z -4, Nara z -2), camera inside at z 6.5 (was z 4 / camera z 12 outside, pitch black).
      place = [200, 0, 0]
      // FIX R13 (VO weak memeluknya 62.65, 1.3s early + #13 pulang 64.09, no change): the hug was n=1, so it played from "menangis" and the else branch made "memeluknya" and "pulang" identical. Now the hug STARTS at "memeluknya" and "pulang" is a new shot.
      const n = cut('menangis', 'memeluknya', 'pulang')
      if (n === 0) {
        // before the cry: Nara crying alone, Sawa beside her reaching toward her (he has not hugged her yet)
        show(sawa, 198, 0, -2, 0, 'worried'); sawa.pose({ armL: [35, 12] })
        show(nara, 202, 0, -2, 0, 'tear')
        d.camFree([200, 3.5, 6.5], [200, 2.5, -2], 50)
      } else if (n === 1) {
        // "menangis": the crying face close-up ('tear' reads as crying; 'cry' was a blue star burst)
        show(nara, 200, 0, -2, 0, 'tear')
        d.shot('face', nara, { side: -10 })
      } else if (n === 2) {
        // hug: Sawa behind Nara, arms around her sides; Nara's arms raised so they never meet his
        show(sawa, 200, 0, -4, 0, 'determined'); sawa.pose({ armL: [60, 15], armR: [60, 15] })
        show(nara, 200, 0, -2, 0, 'tear'); nara.pose({ armL: [150, 20], armR: [150, 20] })
        d.camFree([200, 3.5, 6.5], [200, 2.5, -3], 50)
      } else {
        // "pulang": the hug is over, they stand side by side holding hands, smiling (a new shot, not the hug held)
        show(sawa, 198, 0, 0, 0, 'smile'); sawa.pose({ armL: [35, 12] }); talk(sawa)
        show(nara, 202, 0, 0, 0, 'happy'); nara.pose({ armR: [5, 12] })
        d.camFree([207, 4.5, 5], [200, 2.5, -1], 50) // FIX R13: southeast 3/4 view, pulled back and up (was (206,4,4): Sawa sat 13.1 deg off-axis, his head at the left edge, cut in the re-sweep t064.09). From here Sawa is 11.1 deg off-axis (in frame with margin) and Nara is centered. Straight-on (200,4,6.5) does not work: only 6.5 from the pair, both outside the 14.7 deg half-FOV.
      }
    } else if (k === 13) {
      // L14 "Di sekeliling mereka, manusia sawit lain menunduk ketakutan, dijaga para penjaga pabrik."
      // FIX R2: crowd respaced to a clean 2x5 grid (rows z -6/-10, 4 apart in x and z; was rows z -2/-6/-8 with -6/-8 only 2 apart, full-body clips),
      // Sawa/Nara z -2, guards at the side walls, camera inside at z 6.5 (was z 12 outside, pitch black + Sawa's face out of frame).
      place = [200, 0, 0]
      const spots = [[192, -6], [196, -6], [200, -6], [204, -6], [208, -6], [192, -10], [196, -10], [200, -10], [204, -10], [208, -10]]
      const n = cut('menunduk', 'pabrik')
      // FIX R13 (VO #3 dijaga 68.76 + penjaga 69.49): the guards were at (190,-2)/(210,-2), ~10 studs sideways, outside the ~14.7 deg half-FOV. Now they stand at the back wall (197,-16.5)/(203,-16.5), facing the camera, visible through the crowd gaps in both sub-shots; they stay upright while everyone else bows.
      if (n === 0) {
        show(sawa, 198, 0, -2, 0, 'worried'); talk(sawa)
        show(nara, 202, 0, -2, 0, 'scared')
        for (let i = 0; i < 10; i++) show(crowd[i], spots[i][0], 0, spots[i][1], 0, crowdFear[i]) // FIX R13 (#4): varied fear faces
        show(guard1, 197, 0, -16.5, 0, 'angry'); show(guard2, 203, 0, -16.5, 0, 'angry') // 1.0 from the machines at (193,-16)/(207,-16), 0.5 from the conveyor (z -15..-13), clear of the back wall (z -18)
        d.camFree([200, 5, 6.5], [200, 2.5, -2], 50) // FIX R4: look-at on Sawa/Nara (was z -6, the crowd filled the frame and Sawa/Nara were sliced at the edges, t067.60); camera y 5
      } else {
        // heads bow 0 to 22 deg over 0.3s from the word "menunduk", then stay bowed
        const bow = n === 1 ? Math.min(22, u / 0.3 * 22) : 22
        show(sawa, 198, 0, -2, 0, 'worried'); sawa.pose({ head: [bow, 0, 0] }); talk(sawa)
        show(nara, 202, 0, -2, 0, 'scared'); nara.pose({ head: [bow, 0, 0] })
        for (let i = 0; i < 10; i++) { show(crowd[i], spots[i][0], 0, spots[i][1], 0, crowdFear[i]); crowd[i].pose({ head: [bow, 0, 0] }) }
        show(guard1, 197, 0, -16.5, 0, 'angry'); show(guard2, 203, 0, -16.5, 0, 'angry')
        d.camFree([200, 7.5, 6.5], [200, 2, -6], 60) // FIX R13 (VO #3): high-wide so the guards read above/behind the bowing crowd (was (200,5,6.5) look (200,2.5,-2), the guards were hidden behind the crowd)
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
        for (let i = 0; i < 10; i++) show(crowd[i], spots14[i][0], 0, spots14[i][1], 0, crowdFear[i]) // FIX R13 (#4): varied fear faces
        show(guard1, 197, 0, -16.5, 0, 'angry'); show(guard2, 203, 0, -16.5, 0, 'angry') // FIX R13: guards in frame at the back wall, as in k=13
        d.camFree([200, 5, 6.5], [200, 2.5, -2], 50) // FIX R4: look-at on Sawa (was z -4) and camera y 5, same as k=13
      } else {
        // FIX R13 (VO #8 berbisik 71.86): the old armR [100,20] pointed straight at the front camera and foreshortened to nothing. Now the hand is raised UP beside his face (armR [170,-20], vertical so it reads from the front; the -20 tilt keeps it clear of his head by 0.19) and his head leans in toward Nara; the crowd leans in to listen.
        show(sawa, 200, 0, -2, 0, 'determined'); sawa.pose({ armR: [170, -20], head: [10, -15, 0] }); talk(sawa)
        show(nara, 196, 0, -2, 0, 'worried'); nara.pose({ head: [-10, 0, 0] })
        for (let i = 0; i < 10; i++) { show(crowd[i], spots14[i][0], 0, spots14[i][1], 0, crowdFear[i]); crowd[i].pose({ head: [-10, 0, 0] }) }
        show(guard1, 197, 0, -16.5, 0, 'angry'); show(guard2, 203, 0, -16.5, 0, 'angry')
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
        for (let i = 0; i < 10; i++) show(crowd[i], spots15[i][0], 0, spots15[i][1], 0, rebelFace(crowd[i], i)) // FIX R13 (#4): crowd 'angry', Sawa/Nara 'determined'
        show(guard1, 197, 0, -16.5, 0, 'angry'); show(guard2, 203, 0, -16.5, 0, 'angry') // FIX R13: guards at the back wall, continuity with k=13/14 (was (190,-2)/(210,-2))
        d.camFree([200, 5, 6.5], [200, 2.5, -2], 50) // FIX R4: look-at on Sawa/Nara (was z -4) and camera y 5, same as k=13/14
      } else if (n === 1) {
        // the rebellion: the whole crowd rushes the door from the word "memberontak"
        show(sawa, 198, 0, -2 + 8 * surgeK, 0, 'determined'); sawa.pose({ armL: [100, 15], armR: [100, 15] }) // FIX R13 (VO weak memberontak 78.02): arms raised [100,15] (was [60,15], down-forward, 15% visible from the high north camera; [100,15] is 52% visible)
        show(nara, 202, 0, -2 + 8 * surgeK, 0, 'determined'); nara.pose({ armL: [100, 15], armR: [100, 15] })
        for (let i = 0; i < 10; i++) { show(crowd[i], spots15[i][0], 0, surgeZ(spots15[i][1]), 0, rebelFace(crowd[i], i)); if (surgeK > 0) crowd[i].walk(t * 3.6 * 5.7) } // FIX R11: no walk while surgeK == 0 (first frame): walking with zero displacement is "walks on the spot"
        show(guard1, 186.5, 0, 6, 180, 'angry'); guard1.pose({ armL: [10, 5], armR: [10, 5] })
        show(guard2, 213.5, 0, 6, 180, 'angry'); guard2.pose({ armL: [10, 5], armR: [10, 5] })
        d.camFree([200, 8, -14], [200, 2.5, 0], 50) // FIX R6: high north (was northeast (208,5,-10): it sat exactly on palm10's lane (208,-10) and one member's hat/frond filled the frame, t078.20; was low north (200,4,-14): the back row sat 4 away and one giant back filled the frame). From y 8 the camera looks down over the pack, no single member fills it.
      } else {
        // pushing the door: arms thrown high, the door swings open (door block below)
        // FIX R5: [120,0] arms up-forward, zero outward tilt (was [170,5]: the 5 deg z-tilt put the arm box diagonal across the neighbour's torso, 5 clips at t079.60/080.50; a[1]=0 keeps the arm in the character's own x-plane, x-reach 2.0 vs 6-apart torso at 3)
        show(sawa, 198, 0, 6.5, 0, 'determined'); sawa.pose({ armL: [120, 0], armR: [120, 0] })
        show(nara, 202, 0, 6.5, 0, 'determined'); nara.pose({ armL: [120, 0], armR: [120, 0] })
        for (let i = 0; i < 10; i++) { show(crowd[i], spots15[i][0], 0, spots15[i][1] + 9, 0, rebelFace(crowd[i], i)); crowd[i].pose({ armL: [120, 0], armR: [120, 0] }) }
        show(guard1, 186.5, 0, 6, 180, 'angry'); guard1.pose({ armL: [10, 5], armR: [10, 5] })
        show(guard2, 213.5, 0, 6, 180, 'angry'); guard2.pose({ armL: [10, 5], armR: [10, 5] })
        d.sfx('break', 'mendorong')
        d.camFree([200, 8, -14], [200, 3, 5], 50) // FIX R13 (VO weak mendorong 79.60): look-at on the door (was (200,2.5,0)): the opening door + glow are dead-centre, above the crowd
      }
    } else if (k === 16) {
      // L17 "Ratusan dari mereka berlari keluar dari pabrik, menuju cahaya di ujung pintu."
      // FIX R2: camera moved to the southwest corner (188,4,-12) for n=0/n=1 (was (200,4,-8): it sat inside the back run wave, 2 from the nearest runners).
      place = [200, 0, 0]
      const n = cut('berlari', 'cahaya')
      if (n === 0) {
        runIn.forEach(([c, x, z0], i) => show(c, x, 0, z0, 0, rebelFace(c, i))) // FIX R13 (#4): crowd 'angry', Sawa/Nara 'determined'
        d.camFree([188, 5, -18], [202, 3, 6], 50) // FIX R4: pulled back to z -18 and raised to y 5 (was (188,4,-12): the runners' backs filled the frame, t082.50)
      } else if (n === 1) {
        runCrowd(runIn, 82.44, 4, 1, rebelFace) // FIX R13 (#4)
        d.sfx('whoosh', 'berlari')
        d.camFree([188, 5, -18], [202, 3, 6], 50) // backs running toward the bright gate
      } else {
        runCrowd(runIn, 82.44, 4, 1, joyFace) // FIX R13 (#4): out of the gate, the crowd breaks into varied joy
        d.camFree([200, 5, 26], [200, 2.5, 14], 50) // from outside: they pour out of the lit gate
      }
    } else if (k === 17) {
      // L18 "Para penjaga tidak bisa menghentikan mereka, terlalu banyak yang berlari bersama."
      // FIX R2: guards moved to the gate sides at x 192/208, arms DOWN [10,5] (was x 196/204 with arms raised [90,30]:
      // the raised arms reached into the runners passing the gate and the camera at (188,18) sat 4 from the swung-open door, which filled the frame).
      // FIX R11: guards to (189,11)/(211,11) outside the hall (was (192,8)/(208,8)): they sat INSIDE the front wall stubs (x 188..193/207..212, z 8), clearSpot shoved them to z 6.5, 2 from the run lanes, and the runners' swinging arms clipped them (Run #1: "palm8 in guard1; palm10 in guard2" t086.60-087.03, 14 frames). Now 5 from the outer lanes, clear of stubs (z 1.8), crates, side walls and the open door panel (x 0.83).
      // Camera moved to the east side (216,4,20), clear of the door's swing arc on the west.
      place = [200, 0, 0]
      // FIX R13 (VO #4 penjaga 86.95 + menghentikan 88.10): the guards were at (189,11)/(211,11), out of frame, arms down, no blocking. Now they stand west of the run lane facing the runners, arms spread in a barrier (outer arms out, inner arms down: a symmetric spread would clip, the guards are 6 apart and each arm reaches 1.85 toward the other), leaning in.
      // FIX R14d (Run #3 chunk 15: 1 frame "palm5: legL in palm8" t087.13): west lane z-gap was 4.0; the runners' legs reach 1.94 each way, leaving 0.12, and palm8's armR grazes the hall stub (x 188..193, z 8) so a clearSpot nudge closes it for a frame. palm8 (list index 9, last in the west lane) runs 2 further back: gap 6.0 leaves 2.12. Nobody behind him in the lane; guards and camera untouched (the R13 blocking stands at x 190, the runners stay in lane x 194).
      const runIn18 = runIn.map(([c, x, z0], i) => i === 9 ? [c, x, z0 - 2] : [c, x, z0])
      const n = cut('berlari')
      if (n === 0) {
        show(guard1, 190, 0, 17, 90, 'angry'); guard1.pose({ armL: [20, 80], armR: [10, 5], torso: [12, 0, 0] })
        show(guard2, 190, 0, 23, 90, 'angry'); guard2.pose({ armL: [10, 5], armR: [20, 80], torso: [12, 0, 0] }) // FIX R13: armR out was -80, which pose() negates to +80 inward, clipping the torso (R13 sweep t086.60-087.00). Positive +80 negates to outward spread.
        runCrowd(runIn18, 82.44, 4, 1, joyFace) // FIX R13 (#4): varied joy faces
        d.camFree([216, 4, 20], [200, 3, 22], 50) // FIX R7: look-at at the pack midpoint z 22 (was 28: at t088.00 the pack is still at z 12-24, north of the look-at, so the frame was 2/3 empty ground)
      } else {
        show(guard1, 190, 0, 17, 90, 'sad'); guard1.pose({ armL: [20, 80], armR: [10, 5], torso: [12, 0, 0] })
        show(guard2, 190, 0, 23, 90, 'worried'); guard2.pose({ armL: [10, 5], armR: [20, 80], torso: [12, 0, 0] }) // FIX R13: same sign fix as the n=0 guard2 above
        runCrowd(runIn18, 82.44, 4, 1, joyFace)
        d.camFree([216, 4, 20], [200, 3, 22], 50) // FIX R7: look-at at the pack midpoint z 22 (was 28: empty ground at t088.00)
      }
    } else if (k === 18) {
      // L19 "Di belakang mereka, asap pabrik makin jauh, dan langit mulai terang." dawn, running away
      place = [-200, 0, 0]
      // FIX R13 (#5a asap pabrik): the old cameras were SOUTH of the pack looking north, so the smoke (south, behind the runners) could never be seen. Now all three cameras are NORTH looking south: the runners run toward the camera with the smoke column behind them (south), getting smaller as they run away from it.
      const n = cut('asap', 'terang')
      if (n === 0) {
        runCrowd(runFoBack, 91.63, 4, -1, joyFace) // FIX R13 (#4): varied joy faces
        d.camFree([-200, 4, -28], [-200, 2.5, 10], 50) // north camera: runners (z 12..-8) ahead, smoke (z 38) behind them
      } else if (n === 1) {
        runCrowd(runFoBack, 91.63, 4, -1, joyFace)
        d.camFree([-200, 4, -26], [-200, 6, 25], 50) // smoke cutaway: runners in the lower frame, the smoke column in the upper frame
      } else {
        runCrowd(runFoBack, 91.63, 4, -1, joyFace)
        d.camFree([-200, 5, -32], [-200, 3, 15], 50)
        dawnBright = true // FIX R13 (VO weak terang 96.00): the sky brightens from here (applied in the lighting block below)
      }
    } else if (k === 19) {
      // L20 "Mereka berlari kembali ke hutan, ke rumah mereka yang sebenarnya." run in, then walk
      place = [-200, 0, 0]
      // FIX R13 (VO weak berlari 97.19, 0.52s early + hutan 98.47 + rumah 99.16): n=0 was a 2.4-speed walk that read as a jog, so the running started before the word "berlari". Now n=0 is a slow 1.2 walk; the run starts AT "berlari". Offsets recomputed for continuity (runStep +0.55 = 1.2*0.46; walkStep +5.81 = run end 5.65 + 2.4*0.064 back-extrapolation to the walk tStart, same method as the original +6.37).
      const runStep = runFo.map(([c, x, z0]) => [c, x, z0 + 0.55])
      const walkStep = runFo.map(([c, x, z0]) => [c, x, z0 + 5.81])
      const n = cut('berlari', 'hutan', 'rumah')
      if (n === 0) {
        runCrowd(runFo, 96.67, 1.2, 1, joyFace, 18) // FIX R13 (#4): varied joy faces; slow walk, clearly not running yet
        d.camFree([-200, 4, 20], [-200, 2.5, -5], 50)
      } else if (n === 1) {
        runCrowd(runStep, 97.13, 4, 1, joyFace)
        d.camFree([-200, 4, 20], [-200, 2.5, -5], 50)
      } else if (n === 2) {
        runCrowd(walkStep, 98.47, 2.4, 1, joyFace, 18)
        d.camFree([-200, 8, 38], [-200, 2, -10], 50) // "hutan": wide forest shot (was the hut camera for both "hutan" and "rumah")
      } else {
        runCrowd(walkStep, 98.47, 2.4, 1, joyFace, 18)
        d.camFree([-200, 5, 30], [-208, 2.5, -8], 50) // "rumah": the west hut (-211,-10) centred (was the same camera as "hutan", the hut sat at the frame edge)
      }
    } else if (k === 20) {
      // L21 "Di hutan itu, Sawa dan Nara akhirnya bebas, bersama semua yang mereka sayang." hand in hand
      place = [-200, 0, 0]
      const crowdWalk = runFo.slice(2).map(([c, x, z0]) => [c, x, z0 + 5.81]) // FIX R13: same offset as k=19 walkStep (was +6.37), continuity
      const n = cut('bebas')
      if (n === 0) {
        d.walk(sawa, -204, 0, 5.09, 0, 'happy', 2.4); sawa.pose({ armL: [35, 12] }) // FIX R2: hand-hold pose [35,12] (was [20,10]), same depth-stagger fix as k=11
        d.walk(nara, -200, 0, 5.09, 0, 'happy', 2.4); nara.pose({ armR: [5, 12] }) // FIX R2: [5,12] (was [15,10])
        runCrowd(crowdWalk, 98.47, 2.4, 1, joyFace, 18) // FIX R13 (#4): varied joy faces
        d.camFree([-200, 5, 35], [-200, 2.5, 8], 50) // FIX R5: pulled back to z 35 (was 30): the side crowd columns were cut off at the frame edges, t106.00
      } else {
        // FIX R13 (VO weak bebas 104.10): the outer arms rise wide in freedom (up-out, so they read from the south camera; a forward-up arm would foreshorten). The inner arms keep the hand-hold.
        d.walk(sawa, -204, 0, 11.88, 0, 'happy', 2.4); sawa.pose({ armL: [35, 12], armR: [150, 35] }) // FIX R13: armR out was -35, which pose() negates to +35 inward, clipping the torso (R13 sweep t104.10-107.00). Positive +35 negates to outward spread, up and out to the west, clear of the head.
        d.walk(nara, -200, 0, 11.88, 0, 'happy', 2.4); nara.pose({ armR: [5, 12], armL: [150, 45] }) // FIX R13: armL out was -45, which for the left arm (no negation) is inward, clipping the torso (R13 sweep t104.10-107.00). Positive +45 is outward, up and out to the east, clear of the head.
        runCrowd(crowdWalk, 98.47, 2.4, 1, joyFace, 18)
        d.sfx('ting', 'bebas')
        d.camFree([-200, 6, 38], [-200, 2.5, 6], 50) // FIX R13: pulled back so the raised arms stay in frame
      }
    } else if (k === 21) {
      // L22 "Sejak hari itu, tidak ada lagi pohon sawit yang takut menjadi manusia." slow walk, then wave
      place = [-200, 0, 0]
      const crowdSlow = runFo.slice(2).map(([c, x, z0]) => [c, x, z0 + 26.76]) // FIX R13: same walk as k=20 (was +27.32), continuity with the new +5.81 offset
      crowdSlow[1][1] = -208 // FIX R11: palm2 (west lane) moved 2 west (was -206): he walked into Sawa's waving armR and his own swinging armL reached Sawa's torso (Run #1: "sawa: armR/torso in palm2" t112.87-112.90, 9 frames). Now 4 from Sawa in x, clear of the west hut (z -12.5..-7.5) and plants (nearest 8 in z).
      crowdSlow[1][2] -= 3 // FIX R11c: palm2 delayed 3 north: Batch 2 sweep found "sawa: armR in palm2" still at t113.100 (the -208 x-move fixed t112.87-112.90 but he keeps walking south into the wave and clips in the last 3 frames). Now his end z is ~19.4, 3.9 from Sawa, clear of Sawa's waving armR. He stays in the west lane, clear of the pine at (-214,18) and plants (nearest ~0.5 in x).
      crowdSlow[4][2] -= 3; crowdSlow[7][2] -= 3 // FIX R11d: whole west column (palm5, palm8) delayed 3 too: delaying only palm2 left him 1.0 ahead of palm5 in z, 2 apart in x, and their swinging arms clipped ("palm2: armL/torso in palm5", 58 frames). The column keeps its 4-stud z stagger, just 3 north.
      const n = cut('takut')
      if (n === 0) {
        d.walk(sawa, -204, 0, 19.13, 0, 'happy', 1.2)
        d.walk(nara, -200, 0, 19.13, 0, 'happy', 1.2)
        runCrowd(crowdSlow, 107.20, 1.2, 1, joyFace, 18) // FIX R13 (#4): varied joy faces
        d.camFree([-200, 5, 32], [-200, 2.5, 10], 50)
      } else {
        // FIX R13 (VO #14 takut 110.88): the old wave armR [140,30] was hidden behind Nara, who stood directly in front of Sawa. Now the wave is higher and on the west side ([160,5], hand above his head) and Nara steps 1.5 east, so the wave reads.
        show(sawa, -204, 0, 23.33, 0, 'happy'); sawa.pose({ armR: [160, 5] })
        show(nara, -198.5, 0, 23.33, 0, 'happy')
        runCrowd(crowdSlow, 107.20, 1.2, 1, joyFace, 18)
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
      if (dawnBright) { S.w.sun.intensity = 1.6; S.w.hemi.intensity = 1.3; if (S.dome) S.dome.material.color.set('#ffe9d0'); S.w.fog.color.set('#f8dcc8') } // FIX R13 (VO weak terang 96.00): the sky brightens from k=18 n=2 ("langit mulai terang")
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
