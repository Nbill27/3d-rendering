// "Bayangan Kabur": Bara and his runaway shadow, night city + dark alley.
// One shot per line, 2 sub-shots per line where the line is long.
import { setThree, T, D, cl, Classic, loadMouth, renderShot, loadFonts, mat, box, sign, direct, captions, world, texturize, life, grade } from '../lib/blocky/index.js'

function dog() {
  const g = new T.Group(), c = '#7a5a3a'
  box(g, 1.0, 0.7, 1.9, c, 0, 0.9, 0); const head = box(g, 0.7, 0.7, 0.7, c, 0, 1.45, 1.05); g.userData.head = head // head handle: the dog lifts it to bark when challenged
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

    // neighbour's fence the shadow jumps in k=3: along the road edge at x=4, z -6..2.
    // Clear of the k=2 shadow run (x=2), the k=11 run (x=-2/+2) and the npc lanes (x=0.6/20.6).
    const fence = new T.Group(); fence.position.set(4, 0, -2); scene.add(fence)
    for (let i = 0; i < 5; i++) box(fence, 0.25, 1.5, 0.25, '#6b4a34', 0, 0.75, -4 + i * 2)
    box(fence, 0.12, 0.18, 8.6, '#8a6f55', 0, 1.25, 0); box(fence, 0.12, 0.18, 8.6, '#8a6f55', 0, 0.45, 0)
    for (let i = 0; i < 17; i++) box(fence, 0.1, 1.1, 0.3, '#a08060', 0, 0.7, -4 + i * 0.5)
    texturize(fence)

    // night market Bara searches in k=5: two stalls + crates + a PASAR sign, on the near pavement
    // at z -34..-37. Clear of parked cars (x>=3.28) and of the npc lanes (npc2 turns at z=-63.2,
    // npc1 runs at x=20.6), so no walker crosses the stalls.
    const market = new T.Group(); scene.add(market)
    const stall = (x, z, awning) => {
      const g = new T.Group(); g.position.set(x, 0, z); market.add(g)
      box(g, 3, 1.4, 1.6, '#a07c56', 0, 0.7, 0)
      for (let k = 0; k < 4; k++) box(g, 0.8, 0.14, 2.2, k % 2 ? '#ffffff' : awning, -1.2 + k * 0.8, 3.2, 0)
      for (const cx of [-1.4, 1.4]) box(g, 0.12, 3.2, 0.12, '#6b4a34', cx, 1.6, 0.8)
      for (let k = 0; k < 5; k++) { const f = new T.Mesh(new T.SphereGeometry(0.3, 10, 8), new T.MeshStandardMaterial({ color: ['#e8392c', '#f2b233', '#7fd68a', '#ff8a3d'][k % 4], roughness: 0.6 })); f.position.set(-1 + k * 0.5, 1.6, 0); g.add(f) }
      return g
    }
    stall(-2, -34, '#d8433b'); stall(-2, -37, '#2f7de8')
    box(market, 1.4, 1.0, 1.4, '#7a5a34', -2.5, 0.5, -35.5); box(market, 1.2, 0.9, 1.2, '#6b4e2e', 0.5, 0.45, -39.5)
    box(market, 0.2, 5.5, 0.2, '#2b2f38', -1.5, 2.75, -36)
    const pasar = sign('PASAR', 3, 0.9, '#2f7de8', '#ffffff'); pasar.position.set(-1.5, 5.5, -36); pasar.rotation.y = Math.PI; market.add(pasar) // small sign high above Bara's head: the 5-wide sign at 4.0 was 6.5 from the camera and blocked Bara's head
    texturize(market)

    // bell tower Bara searches in k=5: stone shaft, open belfry with a gold bell, clock face.
    // At (2,-58), clear of the van at (5.3,-48) and of the npc2 lane (turns at z=-63.2, 2.2 past
    // the base edge at z=-60). Total height about 20.6.
    const tower = new T.Group(); tower.position.set(2, 0, -58); scene.add(tower)
    box(tower, 4, 13, 4, '#8a6a52', 0, 6.5, 0) // shaft
    box(tower, 4.4, 0.8, 4.4, '#6b4a34', 0, 13.4, 0) // belfry floor
    for (const [sx, sz] of [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]]) box(tower, 0.5, 4.5, 0.5, '#8a6a52', sx, 15.6, sz) // belfry posts
    box(tower, 4.6, 0.4, 4.6, '#6b4a34', 0, 18, 0) // belfry roof slab
    const roof = new T.Mesh(new T.ConeGeometry(3.4, 2.4, 4), new T.MeshStandardMaterial({ color: '#5a4a3a', roughness: 0.9 })); roof.position.y = 19.4; roof.rotation.y = Math.PI / 4; tower.add(roof)
    const bell = new T.Mesh(new T.CylinderGeometry(0.35, 1.0, 1.6, 16), new T.MeshStandardMaterial({ color: '#f2c230', roughness: 0.35, metalness: 0.6 })); bell.position.y = 15.8; bell.userData.tex = 'none'; tower.add(bell)
    const clock = new T.Mesh(new T.CylinderGeometry(1.3, 1.3, 0.15, 24), new T.MeshStandardMaterial({ color: '#f4f1e8', roughness: 0.7 })); clock.rotation.x = Math.PI / 2; clock.position.set(0, 10.5, 2.05); clock.userData.tex = 'none'; tower.add(clock)
    box(tower, 0.12, 0.9, 0.06, '#22242c', 0, 10.9, 2.15) // clock hand up
    const hand2 = box(tower, 0.12, 0.7, 0.06, '#22242c', 0.28, 10.6, 2.15); hand2.rotation.z = -0.9 // clock hand diagonal
    box(tower, 1.6, 2.8, 0.2, '#3a2c22', 0, 1.4, 2.05) // door on the street side
    texturize(tower)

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
      show(bara, -2, 0, 6, 0, 'worried'); if (n < 2) talk(bara) // n=2 is a deliberate shadow follow-shot: Bara is out of frame by design, so he does not talk there (else the face check REFUSEs)
      // the shadow stands brave beside Bara until "lepas", THEN runs: the old code passed a raw-based
      // z into d.walk (which adds speed*d.u on top), so he ran from raw 0 and teleported at every cut
      if (n === 0) {
        show(shadow, 2, 0, 8, 0, 'grin') // faces the camera, brave grin
        d.shot('wide', bara, { side: 30 })
      } else if (n === 1) {
        d.walk(shadow, 2, 0, 8, 180, 'grin', 5) // breaks away at "lepas": z 8 -> 4.6
        const mz2 = (bara.root.position.z + shadow.root.position.z) / 2
        d.camFree([0, 4.0, mz2 + 20], [0, 2.8, mz2], 50) // track the Bara/shadow midpoint, pulled back 4: at +16 Bara was huge and cut at the left edge
      } else {
        d.walk(shadow, 2, 0, 4.61, 180, 'grin', 5) // keeps running at "lari": z 4.61 -> -2.7
        const sz2 = shadow.root.position.z
        d.camFree([2, 4.0, sz2 + 15], [2, 2.8, sz2], 50) // follow the running shadow from behind: he must stay visible while "lari" is spoken
      }
    } else if (k === 3) {
      const n = cut('jendela', 'lompat')
      // the dog waits in the yard past the fence, facing the shadow; it only reacts at "tantang" (raw 3.98)
      S.dog.visible = true; S.dog.position.set(9.5, 0, -2); S.dog.rotation.y = D(-90)
      const react = raw > 3.98 ? Math.min(1, (raw - 3.98) / 0.25) : 0
      S.dog.userData.legs.forEach((l, i) => { l.rotation.x = react ? Math.sin(t * 16 + (i % 2) * Math.PI) * 0.7 * react : 0 })
      if (S.dog.userData.head) S.dog.userData.head.rotation.x = -0.45 * react // head up, barking
      S.dog.position.y = react ? Math.abs(Math.sin(t * 8)) * 0.25 * react : 0
      show(bara, -2.5, 0, 4, 0, 'oh'); if (n < 2) talk(bara) // n=2 is a deliberate yard close-up on shadow + dog: Bara is out of frame by design. Bara at x=-2.5, not -1.5: the shadow's run-up starts at (2,0,4.06) and the two arm boxes overlap ~0.1 in x when only 3.5 apart — that grazed CLIP "bara: armL in shadow" at 14.83s in run #6; at 4.5 apart the gap is 0.9, clear.
      if (n === 0) {
        show(shadow, 1.5, 0, -2, 0, 'happy'); shadow.pose({ legL: [Math.sin(t * 10) * 30], legR: [-Math.sin(t * 10) * 30] })
        d.shot('medium', bara, { side: 20 })
      } else if (n === 1) {
        // shadow runs up the street toward the fence; the jump takes over at raw 2.28 (slip),
        // takes off at raw 2.73 and peaks at "lompat" (raw 3.0, 16.56s), clearing the fence top (1.5)
        if (d.u < 1.012) d.walk(shadow, 2, 0, 4.06, 180, 'grin', 5)
        else d.jump(shadow, [2, 0, -1], [7, 0, -2], 2.73, { height: 2.4 })
        d.camFree([1.0, 4.2, 19], [0.5, 2.6, -1], 50)
      } else {
        d.jump(shadow, [2, 0, -1], [7, 0, -2], 2.73, { height: 2.4 })
        // landing flourish, then the point: done() adds up to 0.9 rad of outward shoulder tilt
        // for 0.6s after any landing, and a hanging arm's top corner sweeps into the torso under
        // it (run #6: "shadow: armR in torso" at 17.07s; merely delaying the point to raw 3.90
        // still left the IDLE arms clipping at 17.07, both arms). Arms thrown up-and-out stay
        // clear of the torso through the whole spread; the point starts at raw 3.90, 0.08s
        // before "tantang" (17.54s). (k=10's identical landing never clipped only because the
        // alley floor gives standOn=0.2, which excludes the shadow from the body check.)
        if (raw > 3.90) { shadow.root.rotation.y = D(0); shadow.pose({ armL: [10, 75], armR: [20, 0], head: [0, 15, 0] }) } // after landing, turns to the camera and points at the dog with his left arm: facing the dog (+x) showed only his back
        else if (raw > 3.30) shadow.pose({ armL: [170, 30], armR: [170, 30], head: [0, 15, 0] }) // arms up on landing, held until the spread decays
        d.camFree([5, 5, 18], [5.5, 3.2, -2], 48) // yard shot, pulled back and up, aimed at the jump peak: at [7,2.7,-2] the jumping shadow sat at the far left edge, dark and hard to read
      }
    } else if (k === 4) {
      const n = cut('balik')
      show(bara, 0, 0, 0, 0, n ? 'sad' : 'worried'); talk(bara)
      if (n === 0) d.shot('medium', bara, { side: 0 })
      else d.shot('face', bara, { side: 15 })
    } else if (k === 5) {
      const n = cut('gang', 'pasar', 'menara')
      talk(bara)
      // three real places, hard-cut on the words: the old walkTo ran one street the whole beat
      // AND teleported back to its start at every cut (walkTo restarts when d.u resets)
      if (n === 0) {
        d.walk(bara, -2, 0, 12, 180, 'worried', 4.5) // hurries down the street, panicked: z 12 -> 3.66
        bara.pose({ head: [0, Math.sin(t * 3) * 25, 0] }) // looks around frantically
        d.shot('wide', bara, { side: 40 })
      } else if (n === 1) {
        d.walk(bara, 200, 0, 0, 0, 'worried', 2.4) // in the alley, walking toward the camera: "gang": z 0 -> 1.7 (the old walk away from the camera showed only his back, filling the frame)
        bara.pose({ head: [0, Math.sin(t * 3) * 25, 0] })
        d.camFree([200, 3.8, 10], [200, 2.6, 0], 48)
      } else if (n === 2) {
        d.walk(bara, 0.5, 0, -32.5, 180, 'worried', 2.4) // in the market: "pasar": z -32.5 -> -34.35 (x=0.5, not 1: a world street prop at x=2.4 clipped his path and clearSpot shoved him)
        bara.pose({ head: [0, Math.sin(t * 3) * 25, 0] })
        d.camFree([0, 4.5, -46], [0, 2.5, -34], 50) // pulled back and up: at [0,3.5,-42] the PASAR sign filled the top half and hid Bara's head
      } else {
        // at the bell tower: "menara lonceng, tapi tidak ada."
        if (d.u < 1.0) d.walk(bara, 2, 0, -50, 180, 'worried', 2.4) // walks up to the tower: z -50 -> -52.4
        else if (d.u < 1.22) { show(bara, 2, 0, -52.4, 180, 'oh'); bara.pose({ head: [-22, 0, 0] }) } // looks up at the bell
        else { show(bara, 2, 0, -52.4, 180, 'sad'); bara.pose({ head: [0, Math.sin(t * 4) * 25, 0], armL: [15, 20], armR: [15, 20] }) } // shakes his head: nothing here (armR out must be positive: negative swings the arm INTO the torso and CLIPs)
        d.camFree([2, 3, -30], [2, 7, -58], 48)
      }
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
      show(shadow, 200, 0, -4, 0, 'neutral')
      // two DISTINCT points, eased over 0.25s each: at Bara from "menunjuk", at his own chest from "dadanya".
      // The old code held one static armR [95,0] the whole beat. n=1 is now a two-shot too, so the
      // point at Bara reads with Bara in frame; Bara only steps back in n=2 (the face shot).
      const pb = Math.min(1, Math.max(0, (raw - d.at('menunjuk')) / 0.25))
      const pc = Math.min(1, Math.max(0, (raw - d.at('dadanya')) / 0.25))
      // the chest point must come from the FRONT, but not too far inward: the run #7 end
      // [85,-36] itself clipped — a dense 0.1s sweep proved it: clean at 35.5s (pc=0.80,
      // out=-23 deg) and CLIP "shadow: armR in torso" from 35.6s (pc=1.0, out=-36) through
      // 36.4s, the rest of the beat (run #7: 29 frames, first CLIP 35.53s). Past ~-24..-31 deg
      // inward, the arm box's inner edge crosses the torso's front-right corner while its z is
      // still inside the torso's depth. The new end [85,-15] keeps the hand just outside the
      // torso's right edge, in front of the chest at chest height, with the head nodding down
      // at it; the whole path stays at out >= -15, well clear of the threshold. The [88,28]
      // point at Bara is unchanged (clean in runs #6 and #7).
      const armR = pc > 0 ? [88 + (85 - 88) * pc, 28 + (-15 - 28) * pc] : [88 * pb, 28 * pb]
      const head = pc > 0 ? [20 * pc, -28 * (1 - pc), 0] : [0, -28 * pb, 0]
      shadow.pose({ armR, head })
      show(bara, n === 2 ? 195 : 197, 0, n === 2 ? 4 : 0, 0, 'oh'); if (n === 0) talk(bara) // n=2: Bara steps back out of the face shot, his blue arm intruded bottom-left
      if (n === 0) d.camFree([198.5, 4.6, 13], [199, 4.6, -4], 50) // camFree, same framing as k=6 n=0: the alley-axis two-shot, both faces + mirror top in frame
      else if (n === 1) d.camFree([198.5, 4.6, 13], [199, 4.6, -4], 50) // same two-shot: the point at Bara needs Bara in frame
      else d.shot('medium', shadow, { side: -15 }) // medium, not face: the face shot cropped his arms out of frame so the hand on his chest was invisible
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
      talk(bara)
      show(shadow, 201, 0, -2, 0, 'smile')
      // slow walk done right: a constant start + d.walk's own speed (the old code passed a raw-based
      // z into d.walk, so the body slid at 1.6 while the legs walked at 2.4, and teleported at the cut)
      if (n === 0) {
        show(bara, 197, 0, 2, 0, 'determined')
        bara.pose({ torso: [-8, 0, 0], head: [-10, 0, 0], armL: [6, 12], armR: [6, 12] }) // takes a breath: chest out, chin up (armR out must be positive: negative swings the arm INTO the torso and CLIPs)
        d.shot('medium', bara, { side: 25 })
      } else if (n === 1) {
        d.walk(bara, 197, 0, 2, 0, 'determined', 2.4) // slow walk toward the camera: z 2 -> 5.57
        bara.walk(t * 3.6 * 2.4, 18) // tame the walk swing: the default ±34 deg lifted both feet 0.31 off the floor mid-stride and read as floating
        d.shot('medium', bara, { side: -15 })
      } else {
        d.walk(bara, 197, 0, 5.57, 0, 'determined', 0.8) // slower as he nears the alley mouth: z 5.57 -> 8.45
        bara.walk(t * 3.6 * 0.8, 18)
        d.shot('medium', bara, { side: -15 })
      }
    } else if (k === 10) {
      place = [200, 0, 0]
      const n = cut('tersenyum', 'melompat')
      show(bara, 198, 0, 0, 0, 'happy'); talk(bara)
      // the jump was firing at raw 0.2 (47.66s), 1.6s BEFORE "melompat" (49.32s): retimed so the
      // takeoff is raw 1.58, the peak lands exactly on "melompat" (raw 1.855), and he is back at
      // Bara's feet by "Bara." (raw 3.33). Landing nudged closer to Bara's feet (200.5, 1.3).
      d.jump(shadow, [201, 0, -2], [200.5, null, 1.3], 1.58, { height: 2 })
      if (n === 0) cam([199.5, 4.2, 12], [199.5, 2.9, -1], 50) // alley-axis shot: the 'two' preset put both faces at the extreme edges, half-cropped; the axis camera frames both with room to spare and keeps the jump visible
      else d.camFree([199.4, 4.0, 14.5], [199.4, 2.6, 0.5], 46) // front two-shot, pulled back 2: at 12.5 both outstretched arms were cut at the frame edges
    } else if (k === 11) {
      const n = cut('lari')
      talk(bara)
      // side by side, toward the camera: the old code passed a raw-based z into d.walk (which adds
      // speed*d.u on top), so the bodies crept at 0.5 studs/s while the legs ran at 5, teleported
      // 12 studs at the "lari" cut, and the tracking camera shrank them away. The lamp at (3,18)
      // that dominated the 52s frame is out of shot from the new static camera (27 deg off-axis).
      if (n === 0) {
        d.walk(bara, -2, 0, -12, 0, 'determined', 2.4) // breaks into a brisk walk: z -12 -> -6.08
        d.walk(shadow, 2, 0, -12, 0, 'grin', 2.4)
        const mz11 = (bara.root.position.z + shadow.root.position.z) / 2
        d.camFree([0, 3.2, mz11 + 18], [0, 2.6, mz11], 46) // tracks the pair
      } else {
        d.walk(bara, -2, 0, -6.08, 0, 'happy', 5) // full run side by side at "lari": z -6.08 -> 8.63
        d.walk(shadow, 2, 0, -6.08, 0, 'happy', 5)
        d.camFree([0, 3.5, 24], [0, 2.8, 0], 48) // static: they run at the camera, ground scrolls
      }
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
