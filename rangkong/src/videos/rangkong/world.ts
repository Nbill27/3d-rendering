// The Rangkong rainforest as one three.js scene: a tropical morning forest
// (layered painted canopy panoramas, a big fig tree with red fruits, damp
// leaf-litter floor, seedlings, morning mist + sun shafts + golden motes),
// a damaged clearing for shot 8 (dead trees, stumps, brown earth, smoke),
// and a dark cloth + carved casque set for shot 5. All from code
// (canvas-painted textures, cylinders, spheres). NO GLB props anywhere,
// NO pasted photo, NO AI image. update(id, f, camera) poses everything for
// shot `id` at frame f (pure function of id + f). Deterministic seeded
// layout (seed 20261207). The bird is a 2D canvas card (bird.ts) on a
// camera-facing sprite: perched on the fig branch (S1, S2, S4, S6, S9),
// flying (S3, S7, S10, S11), carved (S5 second half).
// WORLDFIX 2026-12-07 (12 world gaps, QA_BATCH2_GITHUB_V3.md): visible sun
// shafts + denser dust, thinned canopy crest, deepened horizon, forest-floor
// detail (fallen leaves, roots, ferns), shaped coloured figs, leafy S08
// foreground occlusion, moss/ferns/lianas on trunks, feet contact shadows,
// detailed S05 crate + cloth, deterministic wind sway (canopy, foreground
// leaves, sunlight drift). Bird, cameras, frame table untouched.
// Fixed landmarks (STORYBOARD.md): fig tree trunk (-1.5, 0, -8.5), perch
// branch y 2.9 with the bird body centre at (0, 3.57, -6.2), head centre
// (0, 4.17, -6.2), dead branch (0.5, 2.4, -13), carving set (0, 1.6, -3.2).
import * as THREE from "three";
import { ctex, rng, cloudHD, canopyPanorama, groundForestTex, groundRuinTex, barkTex, leafTex, deadWoodTex, mistTex, shaftTex, clothTex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { QuarksMotes } from "./quarks";
import { NOINK } from "./ink";
import { birdTexture, birdSize, flapPhase, blinkAt, BirdPose } from "./bird";
import { FPS, SHOTS, camAt, SEED, fly3, fly7, fly10, fly11, fade11, clamp01, Phase } from "./story";

const PERCH_BODY: [number, number, number] = [0, 3.57, -6.2];
const PERCH_HEAD: [number, number, number] = [0, 4.17, -6.2];
const RUIN_BIRD: [number, number, number] = [0.5, 3.64, -13]; // PERCHFIX: was 3.09, feet then sat at ~2.41, ~0.55 m BELOW the dead branch (y ~2.96 at bird x); centre 3.64 puts feet (centre - 0.68) on the branch
const CARVE_POS: [number, number, number] = [0, 1.6, -3.2];

/** Gaussian bump: 1 at f = c, ~0.37 at c +/- s, ~0 at c +/- 3s. Micro-loop beats (RETENSI 7 Des 2026). */
const gauss = (f: number, c: number, s: number) => Math.exp(-(((f - c) / s) ** 2));

const cylBetween = (a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number, mat: THREE.Material) => {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 10), mat);
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
};

export class World {
  root = new THREE.Group();
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#d8e4c8", 28, 220);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private clouds: THREE.Mesh[] = [];
  private cloudBase: { x: number; y: number; z: number; w: number; h: number; op: number }[] = [];
  private mistSprites: THREE.Sprite[] = [];
  private mistBase: { x: number; y: number; z: number; ph: number; sc: number; op: number }[] = [];
  private smokeSprites: THREE.Sprite[] = [];
  private shafts: THREE.Mesh[] = [];
  private shaftBase: number[] = [];
  private swayBlobs: { m: THREE.Mesh; bx: number; by: number; bz: number; ph: number }[] = [];
  private vineGroups: { g: THREE.Group; ph: number }[] = [];
  private fgBase: number[] = [];
  private feetShadow: THREE.Mesh;
  private forestDressing: THREE.Group;
  private flashShaft: THREE.Mesh;
  private flashGlint: THREE.Sprite;
  private fgLeaves: THREE.Mesh[] = [];
  private birdSprite: THREE.Sprite;
  private birdMat: THREE.SpriteMaterial;
  private tailSprite: THREE.Sprite;
  private tailMat: THREE.SpriteMaterial;
  private feetSprite: THREE.Sprite;
  private feetMat: THREE.SpriteMaterial;
  private mossGroup: THREE.Group;
  private ruinLeaves: THREE.Group;
  private ruinLeafBase: { m: THREE.Mesh; rz: number; ph: number }[] = [];
  private carveSprite: THREE.Sprite;
  private carveMat: THREE.SpriteMaterial;
  private headSprite: THREE.Sprite;
  private headMat: THREE.SpriteMaterial;
  private figFall: THREE.Mesh;
  private seeds: THREE.Mesh[] = [];
  private motes: QuarksMotes | null = null;
  private cloth: THREE.Mesh;
  private tradeBox: THREE.Group;
  private ruinGroup: THREE.Group;
  private perchBranch: THREE.Mesh;
  private perchFigGroup: THREE.Group;
  private perchDressing: THREE.Group;
  private floorDetail: THREE.Group;
  private rosettes: THREE.Mesh[] = [];
  private lastPhase: Phase | "" = "";

  constructor() {
    const R = this.root;
    // ---- sky + light ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    const discTex = () => ctex("sunDiscRangkong", 128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    const haloTex = () => ctex("sunHaloRangkong", 256, 256, (g) => {
      const im = g.createImageData(256, 256);
      for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
        const u = Math.hypot(x - 127.5, y - 127.5) / 128;
        const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
        const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
      }
      g.putImageData(im, 0, 0);
    });
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(2.4, 2.1, 1.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 0.9, 0.7), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#a8c8e0", "#5a6a44", 1.0);
    this.sun = new THREE.DirectionalLight("#ffe6a8", 2.4);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.left = -25; this.sun.shadow.camera.right = 25;
    this.sun.shadow.camera.top = 25; this.sun.shadow.camera.bottom = -25;
    this.sun.shadow.camera.near = 1; this.sun.shadow.camera.far = 80;
    this.sun.shadow.bias = -0.0003; this.sun.shadow.normalBias = 0.02;
    this.fill = new THREE.DirectionalLight("#7a94b8", 0.35);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);

    // ---- clouds ----
    const cloudPal = LOOK.morning.cloud;
    for (let i = 0; i < 12; i++) {
      const ring = i % 2, a = (i / 12) * Math.PI * 2 + 0.4 + ring * 0.2, d = ring === 0 ? 260 + (i % 4) * 30 : 380 + (i % 4) * 40;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cloudHD(i, cloudPal), color: new THREE.Color(1, 1, 1), transparent: true, depthWrite: false, fog: false, opacity: 0.5 + (i % 5) * 0.07 }));
      const w = 90 + ((i * 37) % 4) * 30 + (i % 3) * 10;
      const h = w * (0.3 + (i % 4) * 0.06);
      m.position.set(Math.cos(a) * d, 70 + (i % 5) * 22 + (i % 3) * 8, Math.sin(a) * d);
      m.scale.set(w, h, 1);
      m.rotation.z = ((i * 13) % 7 - 3) * 0.015;
      m.layers.set(NOINK);
      this.clouds.push(m); this.cloudBase.push({ x: m.position.x, y: m.position.y, z: m.position.z, w, h, op: 0.5 + (i % 5) * 0.07 }); R.add(m);
    }

    // ---- canopy panoramas (painted, transparent above the crest) ----
    const pano = (key: string, r: number, h: number, far: boolean, dim: number) => {
      const tex = canopyPanorama(key, far, dim);
      const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(r, r, h, 64, 1, true),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.BackSide, depthWrite: false, fog: false }),
      );
      mesh.position.y = h / 2;
      mesh.layers.set(NOINK);
      mesh.renderOrder = -0.5;
      R.add(mesh);
      return mesh;
    };
    pano("canopyNear", 30, 26, false, 0);
    pano("canopyFar", 70, 40, true, 0);

    // ---- ground ----
    const groundMat = new THREE.MeshLambertMaterial({ map: groundForestTex() });
    groundMat.map!.repeat.set(4, 4);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(90, 48), groundMat);
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
    R.add(ground);
    const ruinMat = new THREE.MeshLambertMaterial({ map: groundRuinTex() });
    ruinMat.map!.repeat.set(3, 3);
    const ruinGround = new THREE.Mesh(new THREE.CircleGeometry(17, 32), ruinMat);
    ruinGround.rotation.x = -Math.PI / 2; ruinGround.position.set(0, 0.02, -14); ruinGround.receiveShadow = true;
    R.add(ruinGround);

    // ---- hero fig tree + background trees ----
    const barkMat = new THREE.MeshLambertMaterial({ map: barkTex(), emissive: "#241a10", emissiveIntensity: 0.5 });
    // PERCHFIX bark diagnosis: the perch branch read as a flat grey pole
    // because its front face (normal toward the camera) gets almost no warm
    // sun (az 55) and is lit mainly by the blue-grey hemisphere sky
    // (#a8c8e0), which desaturates the brown bark texture to grey. The
    // perch + dressing branches get their own warm material: a warm
    // emissive lift (independent of the sky light) + a warm tint, texture
    // kept. The hero trunk and background trees keep the shared barkMat.
    const perchBarkMat = new THREE.MeshLambertMaterial({ map: barkTex(), color: "#e8b070", emissive: "#4a2410", emissiveIntensity: 0.7 });
    const leafMat = new THREE.MeshLambertMaterial({ map: leafTex(), emissive: "#24361c", emissiveIntensity: 0.7 });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 7.5, 12), barkMat);
    trunk.position.set(-1.5, 3.75, -8.5); trunk.castShadow = true; trunk.receiveShadow = true;
    R.add(trunk);
    // Perch branch: from the trunk to the bird's feet (y 2.88 at the bird,
    // x 0). FIX 4: in wide flight shots (S3, S7, S10, S11) this branch read
    // as a grey stick floating in mid-air, so it is hidden there and only
    // shown in the perched shots (S1, S2, S4, S6, S9).
    // S08BRANCH: end extended along the SAME line (direction (2.5, -0.13,
    // 2.9) from the trunk) from (1.0, 2.82, -5.6) to (2.0, 2.77, -4.44):
    // the old end was a visible rounded cut end hanging mid-air in S06
    // (px ~1039, 1258) and S09 (px ~767, 1553); the new end projects
    // off-frame right in ALL perched shots (S01 px 1944, S04 px 3103,
    // S06 px 1860, S09 px 1610, S02 px 2195), so no cut end shows. The
    // branch line through the bird is unchanged (collinear), so the perch
    // point, feet and tail are untouched; moss stays interpolated along
    // the original portion below.
    // WORLDFIX (left-cap nit, #9 QA): the old start (-1.5, 2.95, -8.5) sat
    // at the trunk centre, so where the branch exited the trunk's curved
    // face it read as a round cap floating on the trunk in S01/S02/S04/S06.
    // The branch now starts 1.6 m further back ALONG THE SAME LINE
    // (-2.55, 3.0, -9.71), behind the trunk's left edge and off the left
    // frame edge in every perched shot: the branch enters from off-frame,
    // the perch point, feet and tail are untouched (collinear extension).
    this.perchBranch = cylBetween(new THREE.Vector3(-2.55, 3.0, -9.71), new THREE.Vector3(2.0, 2.77, -4.44), 0.14, 0.09, perchBarkMat);
    R.add(this.perchBranch);
    // PERCHFIX moss: yellow-green moss patches on TOP of the perch branch
    // (sheet Bertengger: warm brown branch with moss), flattened blobs
    // along the branch line, toggled with the branch (perched shots only).
    // Moss is Basic (unlit) so it stays yellow-green under the blue sky light.
    this.mossGroup = new THREE.Group();
    const mossMat = new THREE.MeshBasicMaterial({ color: "#6a8a2a" });
    const mossMat2 = new THREE.MeshBasicMaterial({ color: "#7a9a30" });
    const mossR = rng(SEED + 83);
    for (let i = 0; i < 9; i++) {
      const t = 0.08 + (i / 8) * 0.84 + (mossR() - 0.5) * 0.04;
      const mx = -1.5 + 2.5 * t, my = 2.95 - 0.13 * t, mz = -8.5 + 2.9 * t;
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), i % 2 === 0 ? mossMat : mossMat2);
      m.position.set(mx, my + 0.12, mz);
      // FIX ROUND 2: was 0.16-0.26 m wide, read as giant lily-pad discs
      // on the branch; now 0.07-0.11 m, a moss patch, not a disc.
      m.scale.set(0.07 + mossR() * 0.04, 0.025, 0.06);
      this.mossGroup.add(m);
    }
    R.add(this.mossGroup);
    // FIX 4 (S1/S9 grey band): a low fig branch with red fruit in the
    // mid-ground, visible only in the perched medium shots (S1, S4, S6, S9).
    // FIX 4b: the two leaf blobs added with it rendered as giant flat
    // grey-green slabs that filled the lower right of S1/S9, worse than
    // the grey band they were meant to fix, so the blobs are deleted; the
    // branch is lowered to y ~1.8 so it sits below the subtitle line.
    this.perchDressing = new THREE.Group();
    // WORLDFIX (left-cap nit, same as the perch branch): the low branch
    // also started at the trunk centre and showed a round cap on the trunk
    // face in S01; it now starts 1.4 m further back along the same line
    // (-2.8, 1.9, -9.03) and enters from off-frame left.
    this.perchDressing.add(cylBetween(new THREE.Vector3(-2.8, 1.9, -9.03), new THREE.Vector3(2.4, 1.7, -6.9), 0.09, 0.06, perchBarkMat));
    // PERCHFIX: a few moss patches on the dressing branch too.
    for (let i = 0; i < 4; i++) {
      const t = 0.15 + i * 0.22;
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), i % 2 === 0 ? mossMat : mossMat2);
      m.position.set(-1.5 + 3.9 * t, 1.85 - 0.15 * t + 0.08, -8.5 + 1.6 * t);
      m.scale.set(0.05, 0.02, 0.04);
      this.perchDressing.add(m);
    }
    const dressFig = new THREE.MeshBasicMaterial({ color: "#D84830" });
    const dressFigGeo = new THREE.SphereGeometry(1, 10, 8);
    const dressFigs = new THREE.InstancedMesh(dressFigGeo, dressFig, 6);
    const dm = new THREE.Matrix4();
    const dressPos: [number, number, number][] = [[-0.5, 1.91, -8.1], [0.45, 1.88, -7.7], [1.4, 1.84, -7.3], [-0.2, 1.9, -8.0], [0.75, 1.86, -7.5], [2.1, 1.81, -7.1]];
    dressPos.forEach((p, i) => { dm.makeScale(0.06, 0.06, 0.06); dm.setPosition(p[0], p[1], p[2]); dressFigs.setMatrixAt(i, dm); });
    this.perchDressing.add(dressFigs);
    R.add(this.perchDressing);
    // FIX 4 (S9 lower half + S1 band): bigger leaf litter clusters, fallen
    // twigs and ground figs on the mid-ground floor (z -6.5..-10.5), so the
    // lower frame has texture instead of flat grey ground. Behind the S5
    // cloth (hidden there), below the S8 frame, out of the S2 frame.
    this.floorDetail = new THREE.Group();
    const fd = rng(SEED + 71);
    for (let i = 0; i < 10; i++) {
      const x = -4 + fd() * 8, z = -6.5 - fd() * 4;
      for (let j = 0; j < 3; j++) {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.32 + fd() * 0.18, 10, 8), leafMat);
        leaf.position.set(x + (fd() - 0.5) * 0.5, 0.1 + fd() * 0.08, z + (fd() - 0.5) * 0.5);
        leaf.scale.y = 0.32;
        this.floorDetail.add(leaf);
      }
    }
    for (let i = 0; i < 4; i++) {
      const x = -3.5 + fd() * 7, z = -7 - fd() * 3;
      this.floorDetail.add(cylBetween(new THREE.Vector3(x, 0.06, z), new THREE.Vector3(x + 0.8 + fd() * 0.6, 0.06, z + (fd() - 0.5) * 0.6), 0.035, 0.025, barkMat));
    }
    const groundFigGeo = new THREE.SphereGeometry(1, 10, 8);
    const groundFigs = new THREE.InstancedMesh(groundFigGeo, dressFig, 5);
    for (let i = 0; i < 5; i++) {
      dm.makeScale(0.06, 0.06, 0.06);
      dm.setPosition(-3.5 + fd() * 7, 0.05, -7 - fd() * 3);
      groundFigs.setMatrixAt(i, dm);
    }
    this.floorDetail.add(groundFigs);
    R.add(this.floorDetail);
    // WORLDFIX (gap 5: empty brown/grey ground in S07/S09/S10/S11; gap 9:
    // no moss, ferns or lianas anywhere): forest-floor dressing over the
    // hero clearing. Fallen leaves (warm, flat, Basic so they read in any
    // light), root ridges radiating from the hero trunk, fern clusters,
    // hanging lianas, moss on the hero trunk. All from code, seeded.
    // Hidden in S05 (cloth set) and S08 (damaged land has its own floor).
    this.forestDressing = new THREE.Group();
    const leafCols = ["#8a6a30", "#a87830", "#6a5a28", "#b8863a", "#7a5a20"];
    const leafMats = leafCols.map((c) => new THREE.MeshBasicMaterial({ color: c }));
    const leafGeo = new THREE.SphereGeometry(1, 8, 6);
    const fl = rng(SEED + 113);
    for (let i = 0; i < 46; i++) {
      const leaf = new THREE.Mesh(leafGeo, leafMats[i % leafMats.length]);
      leaf.position.set(-8 + fl() * 16, 0.04 + fl() * 0.04, -3 - fl() * 9.5);
      leaf.scale.set(0.15 + fl() * 0.2, 0.03 + fl() * 0.02, 0.1 + fl() * 0.12);
      leaf.rotation.y = fl() * Math.PI;
      this.forestDressing.add(leaf);
    }
    // Root ridges from the hero trunk base (-1.5, 0, -8.5).
    const rootTips: [number, number][] = [[-3.4, -7.0], [-0.1, -6.8], [-3.1, -9.9], [0.2, -10.0], [-1.6, -6.5]];
    for (const [rx, rz] of rootTips) {
      this.forestDressing.add(cylBetween(new THREE.Vector3(-1.5, 0.08, -8.5), new THREE.Vector3(rx, 0.06, rz), 0.1, 0.03, barkMat));
    }
    // Fern clusters: low flat fronds radiating from a centre point.
    const fernSpots: [number, number][] = [[-2.9, -7.0], [0.6, -9.9], [-4.6, -6.2], [3.2, -7.6]];
    const fr2 = rng(SEED + 127);
    for (const [fx, fz] of fernSpots) {
      for (let j = 0; j < 6; j++) {
        const a = (j / 6) * Math.PI * 2 + fr2() * 0.5;
        const frond = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), leafMat);
        frond.position.set(fx + Math.cos(a) * 0.22, 0.14, fz + Math.sin(a) * 0.22);
        frond.scale.set(0.5, 0.045, 0.13);
        frond.rotation.y = -a;
        frond.rotation.x = -0.35;
        this.forestDressing.add(frond);
      }
    }
    // Hanging lianas from the canopy (2 segments with a slight sag, plus
    // small leaves along them), anchored near the hero tree.
    // WORLDFIX ROUND 2: the old vines (Lambert #5a6a30, r 0.035) rendered
    // near-black in the shade and read as hanging strings with knots
    // (S03/S07/S10/S11). Now thicker (r 0.06) and Basic bright green so
    // they read as vines in any light, with bigger leaflets.
    const vineMat = new THREE.MeshBasicMaterial({ color: "#5a7a30" });
    const vineSpots: [number, number, number][] = [[-3.4, 8.6, -7.6], [-0.4, 8.8, -8.9], [4.4, 8.4, -7.8], [5.0, 8.6, -9.2]];
    // WORLDFIX ROUND 3: the rightmost vine was at x 3.6 and crossed the
    // S11 bird's face at f1673 (a green line through the eye). Moved to
    // x 5.0, out of the bird's screen path in S11.
    // V2 POLISH FIX 1: the x 2.2 vine crossed the bird's face and bill in
    // v1 (S11 f1673, and S10 f1530, both confirmed on video frames): once
    // the bird flies past the vine plane (z -7.8) the vine draws OVER it,
    // and the bird's head sweeps through the vine's screen x (78-81%) at
    // f1620-1700 in S11. Moved to x 4.4 (proj_rangkong.py): it now
    // projects off-frame right in S11 at every frame (min 102.5% at
    // f1799, clear of the bill tip), clear of the bird in S03/S07/S10
    // (behind the bird there, so correctly occluded), and off-frame in
    // the perched shots. The vine is kept, not deleted, so the forest
    // keeps its density; it still hangs from the canopy mass at that x.
    // V2 POLISH FIX 4: each vine is a Group anchored at its top point so
    // it can pendulum-sway in update(). Children are positioned relative
    // to the anchor, so world positions are identical to the old code.
    for (const [vx, vy, vz] of vineSpots) {
      const vg = new THREE.Group();
      vg.position.set(vx, vy, vz);
      const bottom = vy - 3.8 - (vx % 1) * 0.6;
      const mid = new THREE.Vector3(0.28, (bottom - vy) / 2, 0.1);
      vg.add(cylBetween(new THREE.Vector3(0, 0, 0), mid, 0.06, 0.045, vineMat));
      vg.add(cylBetween(mid, new THREE.Vector3(0.12, bottom - vy, 0.05), 0.045, 0.03, vineMat));
      for (let j = 0; j < 3; j++) {
        const lv = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), mossMat);
        const lt = 0.25 + j * 0.3;
        lv.position.set(0.28 * lt + (j % 2 ? 0.1 : -0.08), -(vy - bottom) * lt, 0.1 * lt);
        lv.scale.set(0.16, 0.04, 0.1);
        lv.rotation.y = j * 1.1;
        vg.add(lv);
      }
      this.forestDressing.add(vg);
      // FIX 4 ATTEMPT 2: phase step 0.24 (was 1.9). With 1.9 the visible
      // S09 vine sat near a sine peak at both QA pair frames, so its
      // swing read as 6-12 px. Step 0.24 puts every vine near opposite
      // swing extremes at f1230/f1380. Phases only matter in S08/S09
      // (vineK gates the rotation), so other shots are unaffected.
      this.vineGroups.push({ g: vg, ph: this.vineGroups.length * 0.24 });
    }
    // Moss patches on the hero trunk's camera-facing side.
    // WORLDFIX ROUND 3: round 2 shrank the discs but a single flattened
    // sphere still reads as a perfect green disc on the trunk (the
    // left-trunk columns in S07/S10). Now each patch is a LUMPY cluster
    // of 3 small overlapping ellipsoids, tilted and offset along the
    // trunk surface, so no perfect disc silhouette remains.
    const trunkMossMat = new THREE.MeshBasicMaterial({ color: "#55701f" });
    const tm = rng(SEED + 131);
    for (let i = 0; i < 6; i++) {
      const a = -0.9 + (i / 5) * 1.8 + (tm() - 0.5) * 0.3;
      const my = 1.6 + i * 0.75 + tm() * 0.3;
      const bx = -1.5 + 0.55 * Math.sin(a), bz = -8.5 + 0.55 * Math.cos(a);
      const tx = Math.cos(a), tz = -Math.sin(a); // tangent along the trunk face
      for (let k = 0; k < 3; k++) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), (i + k) % 2 === 0 ? trunkMossMat : mossMat2);
        const off = (tm() - 0.5) * 0.14, dy = (tm() - 0.5) * 0.1;
        m.position.set(bx + tx * off, my + dy, bz + tz * off);
        m.scale.set(0.06 + tm() * 0.05, 0.05 + tm() * 0.03, 0.04);
        m.rotation.set(0, a, (tm() - 0.5) * 0.8);
        this.forestDressing.add(m);
      }
    }
    R.add(this.forestDressing);
    // Canopy blobs over the hero tree.
    // WORLDFIX (gap 3): shrunk ~20% more and recorded for wind sway (below).
    const blob = (x: number, y: number, z: number, sx: number, sy: number, sz: number) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), leafMat);
      m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; m.receiveShadow = true;
      this.swayBlobs.push({ m, bx: x, by: y, bz: z, ph: this.swayBlobs.length * 1.7 });
      R.add(m);
      return m;
    };
    // FIX 3: the big blob used to fill the top 40% of wide shots as a flat
    // dark ceiling; smaller and higher now. FIX 4: shrunk ~20% more and
    // raised, because S3/S11 still showed a dark blob ceiling over the
    // top third; the painted panorama behind now carries the canopy.
    // WORLDFIX: shrunk ~20% AGAIN (S10 ~35%, S11 ~40% canopy was still
    // too much ceiling); the raised crest in paint.ts carries the canopy.
    blob(-1.2, 9.3, -8.5, 2.4, 1.2, 2.2); blob(-4.2, 7.7, -7.5, 2.2, 1.2, 2.1); blob(2.2, 8.1, -9.0, 2.3, 1.3, 2.2);
    blob(-0.8, 10.2, -9.5, 1.7, 0.95, 1.6); blob(-2.6, 6.9, -7.0, 1.7, 1.0, 1.6);
    // Background trees (seeded ring, r 12-28).
    const tr = rng(SEED + 11);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + tr() * 0.4, d = 12 + tr() * 16;
      const x = Math.cos(a) * d, z = Math.sin(a) * d - 6;
      if (Math.abs(x) < 4 && z > -12) continue; // keep the hero clearing open
      const h = 7 + tr() * 6;
      const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.5, h, 10), barkMat);
      t2.position.set(x, h / 2, z); t2.castShadow = true; t2.receiveShadow = true;
      R.add(t2);
      // WORLDFIX: background blobs shrunk ~15% with the hero blobs (gap 3).
      blob(x, h + 0.8, z, 2.2 + tr() * 1.3, 1.3 + tr() * 0.7, 2.2 + tr() * 1.2);
    }
    // Red fig fruits: clusters on the hero branches + a few on the canopy.
    // FIX 4b: Lambert + fog shaded these 2-3 cm fruits to near-black dots
    // that read as flies/dirt on the frame; Basic red + bigger radius so
    // they read as red fruit at a glance.
    // FIX 4c: the branch figs (cluster 0) used to float in mid-air at
    // y 3.0-3.5, so in S1/S9 they read as red balls floating beside the
    // bird and in S7 they sat on the bird's head. Now they sit ON the perch
    // branch (interpolated along it) and hide with the branch in flight
    // shots; the canopy figs stay visible in every shot.
    const figMat = new THREE.MeshBasicMaterial({ color: "#ffffff" });
    const fr = rng(SEED + 23);
    const figGeo = new THREE.SphereGeometry(1, 10, 8);
    const perchFigs = new THREE.InstancedMesh(figGeo, figMat, 16);
    const canopyFigs = new THREE.InstancedMesh(figGeo, figMat, 30);
    const m4 = new THREE.Matrix4();
    // WORLDFIX (gap 6): figs are SHAPED fruit now, not small red dots.
    // WORLDFIX ROUND 2: round 1 went too far (0.075-0.10 m, half-buried
    // in the branch so only a flat cap showed): the figs read as giant
    // fruit slices / pepperoni on the branch (S01/S04/S06/S09) and as
    // polka dots on the canopy blobs (S03/S07/S10/S11). Now smaller
    // (perch 0.055-0.07, canopy 0.06-0.08), rounder (scale y 0.9), REDS
    // ONLY (amber/orange read as mango/egg), and RAISED to sit ON the
    // branch (centre +0.15 above the centreline, so ~70% of the fruit
    // shows above the wood) instead of half-buried in it.
    // The S06 fig in the bill is drawn in bird.ts (perchFig pose) and is
    // NOT touched: it stays on its leafy twig ahead of the bill tip.
    const figCols = ["#D84830", "#C03020", "#B82E20", "#E05038"].map((c) => new THREE.Color(c));
    let pi = 0, ci = 0;
    for (let i = 0; i < 46; i++) {
      const cluster = i % 3;
      const s = cluster === 0 ? 0.055 + fr() * 0.015 : 0.06 + fr() * 0.02;
      m4.makeScale(s, s * 0.9, s);
      const col = figCols[Math.floor(fr() * figCols.length) % figCols.length];
      if (cluster === 0) {
        // On the perch branch (-1.5, 2.95, -8.5) -> (1.0, 2.82, -5.6),
        // sitting ON the branch top (centreline + 0.15), not buried in it.
        const t = fr();
        m4.setPosition(-1.5 + 2.5 * t, 2.95 - 0.13 * t + 0.15, -8.5 + 2.9 * t);
        perchFigs.setMatrixAt(pi, m4);
        perchFigs.setColorAt(pi, col);
        pi++;
      } else {
        const cx = cluster === 1 ? -1.6 + fr() * 1.2 : 1.6 + fr() * 1.2;
        const cy = 6.2 + fr() * 1.6;
        const cz = -7.6 + fr() * 1.6;
        m4.setPosition(cx, cy, cz);
        canopyFigs.setMatrixAt(ci, m4);
        canopyFigs.setColorAt(ci, col);
        ci++;
      }
    }
    if (perchFigs.instanceColor) perchFigs.instanceColor.needsUpdate = true;
    if (canopyFigs.instanceColor) canopyFigs.instanceColor.needsUpdate = true;
    perchFigs.castShadow = true;
    canopyFigs.castShadow = true;
    this.perchFigGroup = new THREE.Group();
    this.perchFigGroup.add(perchFigs);
    R.add(this.perchFigGroup);
    R.add(canopyFigs);
    // Ground-cover leaf rosettes on the forest floor (S7). FIX 3: these were
    // thin stems with a green ball on top and read as lollipops scattered
    // across every wide shot; now low flat leaf clusters, no stem.
    const sr = rng(SEED + 31);
    for (let i = 0; i < 22; i++) {
      const x = -7 + sr() * 14, z = -7.5 + sr() * 5.5;
      for (let j = 0; j < 3; j++) {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.2 + sr() * 0.12, 10, 8), leafMat);
        leaf.position.set(x + (sr() - 0.5) * 0.3, 0.08 + sr() * 0.08, z + (sr() - 0.5) * 0.3);
        leaf.scale.y = 0.32;
        this.rosettes.push(leaf);
        R.add(leaf);
      }
    }

    // ---- damaged clearing (S8): dead trees, stumps, fallen log ----
    this.ruinGroup = new THREE.Group();
    const deadMat = new THREE.MeshLambertMaterial({ map: deadWoodTex() });
    const dr = rng(SEED + 47);
    for (let i = 0; i < 5; i++) {
      const x = -6 + dr() * 12, z = -11 - dr() * 7;
      // FIX 3b: a dead tree near the camera axis stood 3 m from the S8 camera
      // and filled the right third as a dark wall, occluding the bird's bill;
      // push near-centre trees deeper so the bird stays clear.
      const zz = (Math.abs(x - 0.5) < 2.5 && z > -14) ? z - 5 : z;
      const h = 5 + dr() * 4;
      const t3 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.34, h, 9), deadMat);
      t3.position.set(x, h / 2, zz); t3.rotation.z = (dr() - 0.5) * 0.12; t3.castShadow = true;
      this.ruinGroup.add(t3);
      // PERCHFIX: the i<3 side branches are REMOVED. One of them crossed
      // the bird's body in S08 as a bare grey pole; the brief wants
      // foreground occlusion by LEAVES, not a bare pole (see ruinLeaves).
    }
    for (let i = 0; i < 4; i++) {
      const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.6, 12), deadMat);
      stump.position.set(-5 + dr() * 10, 0.3, -11.5 - dr() * 5); stump.castShadow = true;
      this.ruinGroup.add(stump);
    }
    const log = cylBetween(new THREE.Vector3(-3.5, 0.35, -12.5), new THREE.Vector3(1.5, 0.3, -15.5), 0.3, 0.24, deadMat);
    this.ruinGroup.add(log);
    // Dead perch branch for the small lonely bird.
    // S08BRANCH: was ONE straight bar (1.6, 3.4, -13.6) to (-0.9, 2.4,
    // -12.6) whose right end hung mid-air at px ~865, 825 with a visible
    // rounded cut end, attached to nothing: it read as a flying stick.
    // Now two segments with a gentle bend. Segment 1 stays EXACTLY on
    // the original line (joint (0.9, 3.12, -13.32) is on it, taper matched
    // to the original 0.06 to 0.089) so the perch point is unchanged:
    // branch y ~2.96 at bird x 0.5, feet stay on top. Segment 2 rises
    // slightly steeper (dy/dx 0.43 vs 0.40) and runs off the right frame
    // edge: the new end (3.0, 4.02, -14.16) projects to px ~1219, 653 at
    // f1149, past the right-edge dead trunk, so NO cut end is visible
    // anywhere in S08. Two tiny broken twig stubs sprout from segment 2
    // so it reads as a real branch, not a bar.
    this.ruinGroup.add(cylBetween(new THREE.Vector3(-0.9, 2.4, -12.6), new THREE.Vector3(0.9, 3.12, -13.32), 0.06, 0.089, deadMat));
    this.ruinGroup.add(cylBetween(new THREE.Vector3(0.9, 3.12, -13.32), new THREE.Vector3(3.0, 4.02, -14.16), 0.089, 0.05, deadMat));
    this.ruinGroup.add(cylBetween(new THREE.Vector3(1.5, 3.38, -13.56), new THREE.Vector3(1.62, 3.72, -13.62), 0.03, 0.012, deadMat));
    this.ruinGroup.add(cylBetween(new THREE.Vector3(1.9, 3.55, -13.72), new THREE.Vector3(1.78, 3.28, -13.78), 0.025, 0.01, deadMat));
    R.add(this.ruinGroup);
    // PERCHFIX S08 foreground LEAVES: a leafy twig cluster at the
    // bottom-left frame edge, near the S08 camera (z ~-10.5, between camera
    // z -8 and bird z -13), visible ONLY in S08. At that depth the visible
    // width is ~1.6 m, so x ~-0.3 and y ~1.5 sit at the bottom-left corner
    // without covering the bird (bird centre x 0.5, y 3.64).
    this.ruinLeaves = new THREE.Group();
    // FIX ROUND 2: the first position (x -1.0..0.2, y 1.0..1.7) was
    // OUT of frame (left of the left edge and below the bottom edge at
    // that depth); the leaves never appeared. Repositioned to the actual
    // bottom-left corner at z -10.5: visible half-width ~0.84 m, half
    // height ~1.5 m, frame centre at that depth ~(0.5, 3.24), so the
    // corner is x ~-0.3, y ~1.9.
    // WORLDFIX (gap 8): the first leafy corner (6 small round blobs) read
    // as green cabbages and barely registered as occlusion. Now 9 leaves,
    // bigger (0.14-0.19 m), FLATTENED and elongated like real leaves with
    // varied tilt, on a twig that runs further into the frame from the left
    // edge, so the corner reads as leafy foreground the bird peeks past.
    // The bird (centre x 0.5, y 3.64) stays clear: the leaves sit low
    // (y 1.6-2.35) and left (x -0.75..0.45), never over the bird.
    this.ruinLeaves.add(cylBetween(new THREE.Vector3(-0.75, 1.6, -10.9), new THREE.Vector3(0.45, 2.35, -10.1), 0.04, 0.025, deadMat));
    const rl = rng(SEED + 97);
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      const lx = -0.75 + 1.2 * t + (rl() - 0.5) * 0.22, ly = 1.6 + 0.75 * t + (rl() - 0.5) * 0.22, lz = -10.9 + 0.8 * t;
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.14 + rl() * 0.05, 10, 8), leafMat);
      leaf.position.set(lx, ly, lz);
      leaf.scale.set(1.15, 0.35, 0.7);
      leaf.rotation.y = rl() * Math.PI;
      leaf.rotation.z = (rl() - 0.5) * 0.8;
      this.ruinLeaves.add(leaf);
      // V2 POLISH FIX 4: record the base tilt so update() can flutter it.
      this.ruinLeafBase.push({ m: leaf, rz: leaf.rotation.z, ph: i * 1.3 });
    }
    R.add(this.ruinLeaves);

    // ---- mist sprites (morning) ----
    // WORLDFIX (gap 4 + gap 7): the old mist (10 puffs, 7-16 m wide,
    // opacity 0.2-0.38, y 1.2-4.4) stacked into the pale cream band across
    // the middle of S01/S08 and washed S09 pale grey. Now smaller (5-11 m),
    // lower (y 0.9-3.0, below the bird), fainter (0.10-0.20), and dimmed
    // further per phase in update() (dark 0.45x, tense 0.7x, ruin 0.6x).
    const mistT = mistTex();
    const mr = rng(SEED + 59);
    for (let i = 0; i < 10; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: mistT, transparent: true, depthWrite: false, opacity: 0.16, fog: false }));
      const sc = 5 + mr() * 6;
      sp.scale.set(sc, sc * 0.42, 1);
      sp.position.set(-9 + mr() * 18, 0.9 + mr() * 2.1, -4 - mr() * 10);
      sp.layers.set(NOINK);
      this.mistSprites.push(sp);
      this.mistBase.push({ x: sp.position.x, y: sp.position.y, z: sp.position.z, ph: mr() * 6.28, sc, op: 0.10 + mr() * 0.10 });
      R.add(sp);
    }
    // ---- smoke sprites (S8, grey, rising) ----
    for (let i = 0; i < 3; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: mistT, color: new THREE.Color(0.55, 0.55, 0.52), transparent: true, depthWrite: false, opacity: 0.32, fog: false }));
      sp.scale.set(4 + i, 2.4 + i * 0.6, 1);
      sp.position.set(-3 + i * 3, 1.5, -13 - i);
      sp.layers.set(NOINK);
      this.smokeSprites.push(sp);
      R.add(sp);
    }
    // ---- sun shafts (additive planes from the canopy) ----
    // WORLDFIX (gap 1): the old 4 shafts (opacity 0.18-0.25, 1.6-3.1 m
    // wide) read as a faint wash, never as shafts. Now 7 shafts, wider
    // (2.2-3.0 m), taller (10 m, from the canopy to the floor), brighter
    // (base opacity 0.42-0.50), spread across the clearing (x -4.2..4.6)
    // so the wide shots (S03/S07/S10/S11) get shafts too, not just the
    // perched mediums. Slant matches the morning sun (az 55, el 38) and
    // the light01 reference: near-vertical beams, bright at the canopy,
    // fading toward the floor (shaftTex). Opacity breathes in update();
    // in S01 the shafts ramp in with the pull-back (see update) so the f0
    // close-up keeps its dark-green background for the retention hook.
    // WORLDFIX ROUND 2: round 1's shafts (centre alpha 0.55, base 0.30)
    // still read as a wash, never as beams, and all 6 fell outside the
    // S01 close-up frame. Now centre alpha 0.85 (paint.ts shaftTex),
    // base 0.42-0.50, slightly narrower, PLUS a central shaft at x 0.3
    // so the perched mediums get a beam behind the bird.
    const shaftT = shaftTex();
    const shaftCfg: { x: number; w: number; z: number; tilt: number }[] = [
      { x: -4.2, w: 2.6, z: -6.2, tilt: 0.28 }, { x: -2.6, w: 2.2, z: -7.6, tilt: 0.34 },
      { x: -1.0, w: 3.0, z: -6.2, tilt: 0.3 }, { x: 0.3, w: 3.0, z: -7.0, tilt: 0.36 },
      { x: 1.6, w: 2.4, z: -7.6, tilt: 0.4 }, { x: 3.2, w: 2.6, z: -6.2, tilt: 0.26 },
      { x: 4.6, w: 2.0, z: -7.6, tilt: 0.32 },
    ];
    for (let i = 0; i < shaftCfg.length; i++) {
      const cfg = shaftCfg[i];
      const p = new THREE.Mesh(new THREE.PlaneGeometry(cfg.w, 10), new THREE.MeshBasicMaterial({ map: shaftT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.3, fog: false, side: THREE.DoubleSide }));
      p.position.set(cfg.x, 5.0, cfg.z);
      p.rotation.z = cfg.tilt; p.rotation.y = 0.3 * (i % 2 ? 1 : -1);
      p.layers.set(NOINK);
      this.shafts.push(p);
      this.shaftBase.push(0.5 + (i % 3) * 0.04);
      R.add(p);
    }
    // RETENSI 7 Des 2026, S03 micro-loop (f450): a sunbeam flash the bird
    // flies through, callback to the f0 close-up. A dedicated shaft at the
    // bird's f450 position (fly3(450) = (4.56, 4.08, -4.86); shaft centre
    // (4.56, 4.5, -5.6), just behind the bird's path so the bird flies in
    // front of it) + a warm radial glint sprite that rides the bird's head
    // (head canvas (920,395) on the 1500x900 fly canvas, sprite 3.4x2.04
    // scaled 1.2x -> head offset +0.46 m along camera-right, +0.15 m up).
    // Both additive, one beat only (update: Gaussian envelope centred
    // f450, sigma 8 f, roughly f440-465), never a permanent lighting
    // change. The glint has depthTest false so it composites over the
    // casque like a flare instead of z-fighting the bird sprite's
    // written depth. S03 camera (flyWideA/B) untouched.
    // FIX ROUND 1: the first flash (shaft 2.2 m, glint 1.1 m) did not read:
    // at f450 the bird's head is at screen x ~96% (the close pass puts
    // it at the right frame edge, pre-existing camera/path), so a small
    // flare bled off-frame. Now wider/brighter (shaft 3.2 m, glint 2.2 m)
    // so the flare spills visibly into the frame from the edge.
    this.flashShaft = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 9), new THREE.MeshBasicMaterial({ map: shaftT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, fog: false, side: THREE.DoubleSide }));
    this.flashShaft.position.set(4.56, 4.5, -5.6);
    this.flashShaft.rotation.z = 0.32; this.flashShaft.rotation.y = -0.3;
    this.flashShaft.layers.set(NOINK);
    this.flashShaft.visible = false;
    R.add(this.flashShaft);
    const glintT = ctex("casqueGlintRangkong", 128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, "rgba(255,255,255,1)");
      gr.addColorStop(0.4, "rgba(255,240,200,0.55)");
      gr.addColorStop(1, "rgba(255,240,200,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    this.flashGlint = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintT, color: new THREE.Color(1.0, 0.85, 0.6), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false, opacity: 0 }));
    this.flashGlint.scale.set(2.2, 2.2, 1);
    this.flashGlint.renderOrder = 3;
    this.flashGlint.layers.set(NOINK);
    this.flashGlint.frustumCulled = false;
    this.flashGlint.visible = false;
    R.add(this.flashGlint);
    // ---- foreground leaves (frame edges, blurred by DOF on close-ups) ----
    const leafM = new THREE.MeshBasicMaterial({ map: leafTex(), transparent: true, opacity: 0.95, side: THREE.DoubleSide });
    const fg1 = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 3), leafM);
    fg1.position.set(-4.6, 2.2, -0.6); fg1.rotation.set(0.2, 0.7, 0.4); fg1.layers.set(NOINK);
    const fg2 = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.6), leafM);
    fg2.position.set(4.8, 5.2, -1.2); fg2.rotation.set(-0.2, -0.6, -0.5); fg2.layers.set(NOINK);
    this.fgLeaves.push(fg1, fg2);
    this.fgBase.push(0.4, -0.5);
    R.add(fg1, fg2);

    // ---- carving set (S5 only) ----
    // FIX 3b: the cloth was a Lambert plane whose front face points away from
    // the carve sun, so the two-tone shade branch rendered it as a black
    // void (85% of the frame). A backdrop cloth must read as cloth: unlit
    // MeshBasicMaterial shows the maroon weave as painted.
    // FIX 4: the cloth was 7.5 x 4.6 and left a green canopy strip at the
    // top and bare floor + a stray rosette at the bottom. Now 8.5 x 5.4,
    // tilted so the bottom drapes toward the camera: the maroon cloth fills
    // the whole S5 frame and the carving sits on it.
    this.cloth = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 5.4), new THREE.MeshBasicMaterial({ map: clothTex() }));
    this.cloth.position.set(0, 1.75, -3.9);
    this.cloth.rotation.x = -0.15;
    this.cloth.receiveShadow = true;
    R.add(this.cloth);
    // FIX 4: the old trade box was 1.1 m wide and Lambert-shaded to near
    // black, so it read as a black void box in the corner. Now a small
    // warm wooden crate (Basic material, never black), bottom-right corner.
    // WORLDFIX (gap 11): the plain cube is now a DETAILED crate: planked
    // lid (3 slats), front battens, darker edge trim, so it reads as a
    // trade crate at a glance instead of a plain cube.
    this.tradeBox = new THREE.Group();
    const crateWood = new THREE.MeshBasicMaterial({ color: "#8a6238" });
    const crateWood2 = new THREE.MeshBasicMaterial({ color: "#7a5230" });
    const crateDark = new THREE.MeshBasicMaterial({ color: "#6a4a28" });
    const crateBase = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.35, 0.45), crateWood);
    this.tradeBox.add(crateBase);
    for (let i = -1; i <= 1; i++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.035, 0.13), crateWood2);
      slat.position.set(0, 0.19, i * 0.15);
      this.tradeBox.add(slat);
    }
    for (const bx of [-0.2, 0.2]) {
      const batten = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.37, 0.02), crateDark);
      batten.position.set(bx, 0, 0.23);
      this.tradeBox.add(batten);
    }
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.04, 0.47), crateDark);
    trim.position.set(0, -0.16, 0);
    this.tradeBox.add(trim);
    this.tradeBox.position.set(1.05, 0.18, -3.3); this.tradeBox.rotation.y = 0.4; this.tradeBox.castShadow = true;
    R.add(this.tradeBox);
    // S08FIX 2026-12-07 (wowo spotted it in S08): the character sprites
    // MUST write depth. The InkPass composites world silhouette lines as a
    // 2D overlay and suppresses them only where the MAIN depth buffer has
    // something nearer than the world (mask shader: zm < zc * 0.985 - 0.03).
    // With depthWrite: false the bird never lands in the main depth buffer,
    // so the guard cannot see it and trunk silhouette lines behind the bird
    // paint straight OVER the bird (S08 worst: two dead-trunk edges slice
    // the head and body; S01/S02/S03/S04/S06/S07/S09/S10/S11 the same, one
    // fig-trunk edge each). alphaTest 0.1: only the opaque pixels write
    // depth, the transparent sprite corners do not (a plain depthWrite
    // would erase legitimate ink around the bird and occlude mist behind
    // its transparent parts). 0.1, not 0.5, so the S11 opacity fade still
    // fades instead of popping out at 50%. The sprites stay on NOINK, so
    // they never generate ink lines themselves; noInkFallback keeps them
    // there (isSprite) even with depthWrite on. ink.ts is NOT touched.
    this.carveMat = new THREE.SpriteMaterial({ map: birdTexture("carve"), transparent: true, depthWrite: true, alphaTest: 0.1 });
    this.carveSprite = new THREE.Sprite(this.carveMat);
    // FIX 4: was 2.2 x 1.86; the drawn carving only filled ~58% of the frame
    // width. Now 2.75 x 2.32 so the carving reads ~70% wide on the cloth.
    this.carveSprite.scale.set(2.75, 2.32, 1);
    this.carveSprite.position.set(...CARVE_POS);
    this.carveSprite.renderOrder = 2;
    this.carveSprite.layers.set(NOINK);
    R.add(this.carveSprite);
    // ---- bird sprite (perch / fly / head share one sprite) ----
    // S08FIX: depthWrite + alphaTest so the bird lands in the main depth
    // buffer and the InkPass guard suppresses trunk lines over it (see the
    // carveMat note above).
    this.birdMat = new THREE.SpriteMaterial({ map: birdTexture("perch"), transparent: true, depthWrite: true, alphaTest: 0.1 });
    this.birdSprite = new THREE.Sprite(this.birdMat);
    this.birdSprite.scale.set(...birdSize("perch"), 1);
    this.birdSprite.position.set(...PERCH_BODY);
    this.birdSprite.renderOrder = 2;
    this.birdSprite.layers.set(NOINK);
    R.add(this.birdSprite);
    // ---- tail sprite (perched tail, BEHIND the branch; see bird.ts) ----
    this.tailMat = new THREE.SpriteMaterial({ map: birdTexture("perchTail"), transparent: true, depthWrite: true, alphaTest: 0.1 }); // S08FIX: same as birdMat
    this.tailSprite = new THREE.Sprite(this.tailMat);
    this.tailSprite.scale.set(...birdSize("perch"), 1);
    this.tailSprite.position.set(...PERCH_BODY);
    this.tailSprite.renderOrder = 2;
    this.tailSprite.layers.set(NOINK);
    R.add(this.tailSprite);
    // ---- feet sprite (perched feet, ON TOP of the branch; see bird.ts) ----
    // FEETFIX V2: the round-1 split (legs sprite BEHIND the branch + toes
    // sprite in front, toes hanging down the branch face) is deleted: it
    // read as piercing the wood. One feet sprite now carries the whole
    // foot (leg stub + toes splayed along the top edge + contact shadow)
    // at the body position/scale/rotation, in front of the branch.
    // renderOrder 1.5, below the body sprite (2): the feet render first
    // and the body covers any foot part overlapping the body silhouette
    // (leg tops, toe roots), so the feet emerge from under the body and
    // sit on the branch top edge instead of painting over the belly.
    this.feetMat = new THREE.SpriteMaterial({ map: birdTexture("perchFeet"), transparent: true, depthWrite: true, alphaTest: 0.1 }); // S08FIX: same as birdMat
    this.feetSprite = new THREE.Sprite(this.feetMat);
    this.feetSprite.scale.set(...birdSize("perch"), 1);
    this.feetSprite.position.set(...PERCH_BODY);
    this.feetSprite.renderOrder = 1.5;
    this.feetSprite.layers.set(NOINK);
    R.add(this.feetSprite);
    // WORLDFIX (gap 10): the feet-fix V2 contact shadow drawn inside the
    // feet canvas is subtle; a WORLD contact shadow strengthens it so the
    // feet read as resting ON the branch. A flat dark ellipse lying on the
    // branch top directly under the feet (positioned per shot in update():
    // fig branch (0, 2.99, -6.76) for S01/S04/S06/S09, dead branch
    // (0.5, 3.03, -13.16) for S08), long axis along the branch. The feet
    // geometry and the bird are NOT touched; this only darkens the wood
    // under the toes. renderOrder 1.4: above the branch, below the feet.
    this.feetShadow = new THREE.Mesh(
      new THREE.SphereGeometry(1, 20, 12),
      new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0.45, depthWrite: false }),
    );
    this.feetShadow.scale.set(0.42, 0.025, 0.2);
    this.feetShadow.renderOrder = 1.4;
    this.feetShadow.visible = false;
    R.add(this.feetShadow);
    // ---- head sprite (S2 close-up + S5 first half, scaled up) ----
    this.headMat = new THREE.SpriteMaterial({ map: birdTexture("head"), transparent: true, depthWrite: true, alphaTest: 0.1 }); // S08FIX: same as birdMat
    this.headSprite = new THREE.Sprite(this.headMat);
    this.headSprite.scale.set(...birdSize("head"), 1);
    this.headSprite.position.set(...PERCH_HEAD);
    this.headSprite.renderOrder = 2;
    this.headSprite.layers.set(NOINK);
    R.add(this.headSprite);
    // ---- falling fig (S6, deterministic scripted fall, no physics engine) ----
    this.figFall = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshLambertMaterial({ color: "#C83A2A" }));
    this.figFall.castShadow = true;
    R.add(this.figFall);
    // ---- falling seeds (S7, deterministic scripted falls) ----
    const seedMat = new THREE.MeshLambertMaterial({ color: "#E8DCC0" });
    for (let i = 0; i < 5; i++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), seedMat);
      R.add(s);
      this.seeds.push(s);
    }
  }

  private applyLight(p: LightPreset, phase: Phase) {
    // Sky stops (untone = pre-invert the Neutral tone map, like Ijen).
    const look = LOOK[phase];
    const stops = look.sky.c.map((c) => untone(c));
    this.skyMat.uniforms.c0.value.copy(stops[0]);
    this.skyMat.uniforms.c1.value.copy(stops[1]);
    this.skyMat.uniforms.c2.value.copy(stops[2]);
    this.skyMat.uniforms.c3.value.copy(stops[3]);
    this.skyMat.uniforms.c4.value.copy(stops[4]);
    this.skyMat.uniforms.e.value.set(
      THREE.MathUtils.degToRad(look.sky.e[1]), THREE.MathUtils.degToRad(look.sky.e[2]),
      THREE.MathUtils.degToRad(look.sky.e[3]), THREE.MathUtils.degToRad(look.sky.e[4]),
    );
    // Fog + lights (fog colour pre-inverted for the Neutral tone map, like Ijen).
    untone(p.fog, this.fog.color); this.fog.near = p.fogNear; this.fog.far = p.fogFar;
    this.hemi.color.set(p.sky); this.hemi.groundColor.set(p.ground); this.hemi.intensity = p.hemiI;
    this.sun.color.set(p.sunCol); this.sun.intensity = p.sunI;
    this.fill.intensity = 0.35;
    // Two-tone uniforms (shade.ts).
    TONE.uLitCol.value.set(p.lit[0], p.lit[1], p.lit[2]);
    TONE.uShadeCol.value.set(p.shade[0], p.shade[1], p.shade[2]);
    TONE.uShadeLift.value.set(p.lift[0], p.lift[1], p.lift[2]);
    TONE.uLambert.value = p.lambert; TONE.uSideK.value = p.sideK; TONE.uTerm.value = p.term;
    TONE.uBounce.value.set(look.bounce[0], look.bounce[1], look.bounce[2]);
    TONE.uSat.value = look.sat;
    CHAR.uCharTint.value.set(p.charTint[0], p.charTint[1], p.charTint[2]);
    CHAR.uCharShade.value = p.charShade; CHAR.uGrad.value = p.charGrad;
    CHAR.uBodyGrad.value = p.bodyGrad;
    CHAR.uSideTint.value.set(p.sideTint[0], p.sideTint[1], p.sideTint[2]);
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 {
    const t = f / FPS;
    const shot = SHOTS[id - 1];
    const phase = shot.light;
    const preset = LIGHTS[phase];
    if (this.lastPhase !== phase) {
      this.applyLight(preset, phase);
      this.lastPhase = phase;
      scene.fog = this.fog;
    }
    // ---- camera (story.ts): position + look + fov + roll every frame ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    this.sky.position.copy(cam.position);
    // Camera-relative sun: az degrees from the camera forward axis, el elevation.
    // WORLDFIX (gap 12, sunlight shift): the sun wanders subtly with the
    // wind (deterministic sin of t: ~1.5 deg azimuth, ~0.8 deg elevation)
    // so the light feels alive; far too small to move any still framing.
    const fwd = new THREE.Vector3(c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]).normalize();
    const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
    const az = ((preset.az + 1.5 * Math.sin(t * 0.04)) * Math.PI) / 180, el = ((preset.el + 0.8 * Math.sin(t * 0.03 + 1)) * Math.PI) / 180;
    const sunDir = new THREE.Vector3()
      .addScaledVector(fwd, Math.cos(el) * Math.cos(az))
      .addScaledVector(right, Math.cos(el) * Math.sin(az))
      .add(new THREE.Vector3(0, Math.sin(el), 0)).normalize();
    this.sun.position.copy(new THREE.Vector3(...c.look)).addScaledVector(sunDir, 40);
    this.sun.target.position.set(...c.look);
    // WORLDFIX (gap 12): sunlight breathes very gently with the wind.
    this.sun.intensity = preset.sunI * (1 + 0.03 * Math.sin(t * 0.35));
    this.fill.position.set(c.pos[0] + 6, c.pos[1] + 4, c.pos[2] + 8);
    this.fill.target.position.set(...c.look);
    // Sun disc + halo sit in the sun direction, far away, camera-relative
    // (angular sizes like Ijen: disc 1.7 deg, halo 24 deg).
    const sunPos = new THREE.Vector3(...c.pos).addScaledVector(sunDir, 900);
    this.sunDisc.position.copy(sunPos); this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7)));
    this.sunHalo.position.copy(sunPos); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
    const discVisible = phase !== "carve";
    this.sunDisc.visible = discVisible; this.sunHalo.visible = discVisible;
    // Clouds drift slowly.
    for (let i = 0; i < this.clouds.length; i++) {
      const b = this.cloudBase[i];
      this.clouds[i].position.x = b.x + Math.sin(t * 0.02 + i) * 6;
      (this.clouds[i].material as THREE.MeshBasicMaterial).opacity = b.op * (phase === "carve" ? 0.35 : 1);
    }
    // Mist drifts; smoke rises in the ruin shot.
    // WORLDFIX (gap 7): mist is dimmed per phase so S09 keeps its forest
    // depth instead of washing pale grey (dark 0.45x, tense 0.7x, ruin 0.6x).
    const mistK = phase === "dark" ? 0.45 : phase === "tense" ? 0.7 : phase === "ruin" ? 0.6 : 1;
    const mistOn = phase !== "carve";
    for (let i = 0; i < this.mistSprites.length; i++) {
      const b = this.mistBase[i];
      const sp = this.mistSprites[i];
      sp.position.x = b.x + Math.sin(t * 0.08 + b.ph) * 1.6;
      (sp.material as THREE.SpriteMaterial).opacity = b.op * (mistOn ? 1 : 0) * mistK * (0.85 + 0.15 * Math.sin(t * 0.5 + b.ph));
      sp.visible = mistOn;
    }
    for (let i = 0; i < this.smokeSprites.length; i++) {
      const sp = this.smokeSprites[i];
      sp.visible = id === 8;
      if (id === 8) {
        const cyc = ((t * 0.25 + i * 0.33) % 1);
        sp.position.y = 1.2 + cyc * 3.5;
        (sp.material as THREE.SpriteMaterial).opacity = 0.34 * (1 - cyc * 0.6);
      }
    }
    // Sun shafts breathe gently (morning shots only).
    // WORLDFIX (gap 1): brighter base opacity from shaftBase, and in S01
    // the shafts ramp in with the pull-back (smoothstep over f5-60) so
    // the f0 extreme close-up keeps its dark-green background: the
    // retention hook contrast (red-orange casque vs dark green) is never
    // washed by a shaft. WORLDFIX ROUND 2: ramp starts at f5, full by
    // f60 (was f10-150): in round 1 the beams only arrived at f171,
    // after the pull-back. By the f85 mid still the shafts are at 100%.
    const shaftOn = phase === "morning";
    const shaftU = clamp01((f - 5) / 55);
    const shaftK = id === 1 ? shaftU * shaftU * (3 - 2 * shaftU) : 1;
    for (let i = 0; i < this.shafts.length; i++) {
      this.shafts[i].visible = shaftOn;
      if (shaftOn) (this.shafts[i].material as THREE.MeshBasicMaterial).opacity = this.shaftBase[i] * (0.85 + 0.15 * Math.sin(t * 0.6 + i * 1.3)) * shaftK;
    }
    // WORLDFIX (gap 12): the world moves. Canopy blobs sway a few cm with
    // the wind and foreground leaves rock gently; everything is a pure
    // sin of t with seeded phases, so the same frame renders identically
    // twice (verified by the determinism check, see QA_WORLD_FIX_LOCAL.md).
    // The perch branch never sways (the feet are locked to it) and no
    // camera moves: only foliage and light move.
    // V2 POLISH FIX 4: the perched shots (S08/S09) read as frozen
    // vegetation in v1 (dust and light move, leaves do not). In S08/S09
    // the canopy sway is 5x (30 cm x, 20 cm y), the hanging vines
    // pendulum-sway around their top anchors, and in S08 the foreground
    // ruin leaves flutter on their twig. All of it is world-space motion
    // (rotations and translations of world objects, seeded phases, pure
    // sins of t), never camera-relative; the perch branch and the bird
    // are untouched. Other shots keep the old amplitudes, so they render
    // bit-identical to v1.
    // FIX 4 ATTEMPT 2: attempt 1 (2.5x canopy, 0.035 rad vines, 0.03 m
    // twig) failed QA because at the sampled pair frames the sines sat
    // near turning points, so the new motion contributed only 6-12 px.
    // Amplitude alone does not fix that: the phases are now aligned so
    // the pair frames straddle the steep part of each sine. The vine
    // phase step is 0.24 (set where the vines are built), which puts the
    // visible S09 vine near opposite swing extremes at f1230/f1380
    // (theta +0.076 to -0.076 rad). The S08 twig sines carry phase
    // offsets (+1.6 x, +2.13 y) for the same reason at f1080/f1220.
    const swayAmp = id === 8 || id === 9 ? 5 : 1;
    for (const b of this.swayBlobs) {
      b.m.position.x = b.bx + Math.sin(t * 0.45 + b.ph) * 0.06 * swayAmp;
      b.m.position.y = b.by + Math.sin(t * 0.6 + b.ph * 1.7) * 0.04 * swayAmp;
    }
    const vineK = id === 8 || id === 9 ? 1 : 0;
    for (const v of this.vineGroups) {
      v.g.rotation.z = vineK * 0.08 * Math.sin(t * 0.5 + v.ph);
    }
    const rlK = id === 8 ? 1 : 0;
    this.ruinLeaves.position.x = rlK * 0.08 * Math.sin(t * 0.45 + 1.6);
    this.ruinLeaves.position.y = rlK * 0.05 * Math.sin(t * 0.6 + 2.13);
    for (const l of this.ruinLeafBase) {
      l.m.rotation.z = l.rz + rlK * 0.20 * Math.sin(t * 0.6 + l.ph);
    }
    for (let i = 0; i < this.fgLeaves.length; i++) {
      this.fgLeaves[i].rotation.z = this.fgBase[i] + Math.sin(t * 0.5 + i * 1.3) * 0.02;
    }
    // Golden motes (three.quarks, deterministic): morning forest shots only.
    // WORLDFIX ROUND 2: the emitter sat too close to the camera
    // (0, 3.5, -6): a mote drifting past the lens read as a big soft
    // yellow blob (S03/S10). Now deeper in the shaft volume (0, 4.0, -7.5).
    const motesOn = phase === "morning" || phase === "dark";
    if (motesOn) {
      if (!this.motes) this.motes = new QuarksMotes(this.root);
      this.motes.update(f, shot.a, 0, 4.0, -7.5);
      this.motes.setVisible(true);
    } else if (this.motes) {
      this.motes.setVisible(false);
    }
    // Carving set visible only in shot 5; the ruin set only in shot 8.
    // FIX 3: the ruin set used to be visible in EVERY shot, so dead branches
    // and stumps left stray grey sticks in S6/S7/S10/S11.
    this.cloth.visible = id === 5;
    this.ruinGroup.visible = id === 8;
    this.tradeBox.visible = id === 5;
    // WORLDFIX: forest-floor dressing (fallen leaves, roots, ferns,
    // lianas, trunk moss) shows in every forest shot, hidden on the S05
    // cloth set and in the S08 damaged clearing.
    this.forestDressing.visible = id !== 5 && id !== 8;
    // FIX 4: perch branch only in perched shots (it floated grey in flight
    // wides); low fig branch dressing only in perched medium shots; ground
    // rosettes hidden in S5 (one peeked out at the cloth edge).
    this.perchBranch.visible = [1, 2, 4, 6, 9].includes(id);
    this.mossGroup.visible = [1, 2, 4, 6, 9].includes(id);
    this.ruinLeaves.visible = id === 8;
    this.perchFigGroup.visible = [1, 2, 4, 6, 9].includes(id);
    this.perchDressing.visible = [1, 4, 6, 9].includes(id);
    for (const m of this.rosettes) m.visible = id !== 5;
    // RETENSI 7 Des 2026, S07 micro-loop (f900) FIX ROUND 1: the foreground
    // leaf plane fg1 covers the left ~75% of the S07 view at the shot start
    // and the bird (screen ~43%, 49% at f900) flies BEHIND it, so the f900
    // head-turn beat is invisible and the bird is hidden for the first
    // ~1.5 s of the shot (pre-existing: camera and bird path untouched).
    // Hide both foreground leaves for S07 f896-949, while the bird is
    // behind fg1 (it clears the plane around f950; at f950 fg1 projects
    // fully off-frame left, so its return is invisible, no pop). Other
    // shots untouched; S07 mid f984 is unaffected (the leaves are
    // off-frame there already).
    const fgOn = !(id === 7 && f < 950);
    for (const m of this.fgLeaves) m.visible = fgOn;
    // ---- the bird, per shot ----
    const bird = this.birdSprite, head = this.headSprite, carve = this.carveSprite, tail = this.tailSprite, feet = this.feetSprite;
    bird.visible = false; head.visible = false; carve.visible = false; tail.visible = false; feet.visible = false;
    this.flashShaft.visible = false; this.flashGlint.visible = false;
    this.figFall.visible = false;
    for (const s of this.seeds) s.visible = false;
    let target: THREE.Vector3 = new THREE.Vector3(...c.look);
    const setBird = (pose: BirdPose, pos: [number, number, number], rot = 0, sc = 1) => {
      bird.visible = true;
      bird.material.map = birdTexture(pose);
      const [w, h] = birdSize(pose);
      bird.scale.set(w * sc, h * sc, 1);
      bird.position.set(pos[0], pos[1], pos[2]);
      (bird.material as THREE.SpriteMaterial).rotation = rot;
      bird.material.needsUpdate = true;
    };
    // PERCHFIX tail: place the tail sprite on the camera-to-body-centre
    // ray, `behind` metres behind the body, scaled by dTail/dBody (times
    // the bird scale) so it maps to the screen exactly like the body
    // canvas. The branch (closer than the tail) occludes the tail where
    // they cross; the body sprite (in front) occludes the tail base.
    const setPerchTail = (pos: [number, number, number], rot = 0, sc = 1, behind = 1.4) => {
      const body = new THREE.Vector3(pos[0], pos[1], pos[2]);
      const dir = body.clone().sub(cam.position).normalize();
      const dBody = body.distanceTo(cam.position);
      const dTail = dBody + behind;
      tail.visible = true;
      tail.material.map = birdTexture("perchTail");
      const [w, h] = birdSize("perch");
      const k = (dTail / dBody) * sc;
      tail.scale.set(w * k, h * k, 1);
      tail.position.copy(body).addScaledVector(dir, behind);
      (tail.material as THREE.SpriteMaterial).rotation = rot;
      tail.material.needsUpdate = true;
    };
    // FEETFIX V2: the whole foot lives on ONE sprite in front of the
    // branch, at the body position/scale/rotation (see bird.ts). The
    // round-1 setPerchLegs (legs on their own sprite behind the branch)
    // is deleted with the split layering. The feet pose carries the
    // per-shot ankle heights (branch top edge at each foot).
    const setPerchFeet = (pose: BirdPose, pos: [number, number, number], rot = 0, sc = 1) => {
      feet.visible = true;
      feet.material.map = birdTexture(pose);
      const [w, h] = birdSize(pose);
      feet.scale.set(w * sc, h * sc, 1);
      feet.position.set(pos[0], pos[1], pos[2]);
      (feet.material as THREE.SpriteMaterial).rotation = rot;
      feet.material.needsUpdate = true;
    };
    if (id === 1) {
      // RETENSI fix round 2: the f0 extreme close-up uses the TRUE
      // three-quarter head (perch34, bird turned toward the camera, eye at
      // the camera). The approved medium-wide end framing keeps the profile
      // perch pose at f171 (bit-identical to the old one), so the pose swaps
      // at f171, one frame before the S02 hard cut: a single frame of
      // profile head right before the cut, imperceptible in motion at
      // 30 fps. Blink frames f130-133 use perch34Blink.
      const blink1 = blinkAt(f, 1);
      const pose1 = f < 171 ? (blink1 ? "perch34Blink" : "perch34") : (blink1 ? "perchBlink" : "perch");
      setBird(pose1, PERCH_BODY, 0.03 * Math.sin(t * 0.5));
      setPerchTail(PERCH_BODY, 0.03 * Math.sin(t * 0.5), 1, 1.4);
      setPerchFeet("perchFeet", PERCH_BODY, 0.03 * Math.sin(t * 0.5));
      target = new THREE.Vector3(...PERCH_BODY);
    } else if (id === 2) {
      head.visible = true;
      head.material.map = birdTexture(blinkAt(f, 2) ? "headNeckBlink" : "headNeck");
      // S02NECK (wowo 2026-12-07 15:15: "ini kepala doang kurang leher"):
      // the close-up now carries its golden neck (headNeck texture, canvas
      // 900x1500). Sprite (2.2, 3.667) centred at y 3.44, so the head maps
      // to the identical world position as before (head centre (-0.13,
      // 4.21, -6.2), chin ~59%) and the canvas bottom (world y 1.61)
      // projects below the frame bottom at every frame of S02
      // (proj_rangkong.py: neck bottom y 108-112%). PROFILE head kept:
      // S01 ends in profile at f171 by design, S02 match-cuts on it.
      head.scale.set(2.2, 3.6667, 1);
      head.position.set(0, 3.44, -6.2);
      head.material.needsUpdate = true;
      target = new THREE.Vector3(...PERCH_HEAD);
    } else if (id === 3) {
      const p = fly3(f);
      // FIX 4: 1.2x scale so the hero flight shot reads big in frame.
      setBird(("fly" + flapPhase(f)) as BirdPose, p, 0, 1.2);
      // RETENSI 7 Des 2026, micro-loop f450: sunbeam flash on the casque,
      // callback to the f0 close-up. Gaussian envelope centred f450
      // (sigma 8 f): visible roughly f440-465, peak at f450, one beat only.
      const flash = gauss(f, 450, 8);
      if (flash > 0.02) {
        this.flashShaft.visible = true;
        (this.flashShaft.material as THREE.MeshBasicMaterial).opacity = 0.7 * flash;
        this.flashGlint.visible = true;
        this.flashGlint.position.set(p[0], p[1], p[2]).addScaledVector(right, 0.46).add(new THREE.Vector3(0, 0.15, 0));
        // V2 POLISH FIX 2: the glint draws OVER the bird (depthTest false,
        // renderOrder 3), so at the old 0.75 peak it washed the casque,
        // eye and bill out for ~10 frames (v1 f449). Capped at 0.35: the
        // bird stays readable at the f450 peak while the pulse still reads
        // (f440/f460 are below the cap, so the rise and fall are
        // unchanged). The shaft is untouched: it sits behind the bird and
        // renders before the bird sprite, so it never covers the bird.
        (this.flashGlint.material as THREE.SpriteMaterial).opacity = Math.min(0.75 * flash, 0.35);
      }
      target = new THREE.Vector3(p[0], p[1], p[2]);
    } else if (id === 4) {
      setBird("perchAlert", PERCH_BODY, 0.02 * Math.sin(t * 2.2));
      setPerchTail(PERCH_BODY, 0.02 * Math.sin(t * 2.2), 1, 1.4);
      setPerchFeet("perchAlertFeet", PERCH_BODY, 0.02 * Math.sin(t * 2.2));
      target = new THREE.Vector3(...PERCH_HEAD);
    } else if (id === 5) {
      if (f < 695) {
        // First half: the real casque close-up (head card scaled up).
        head.visible = true;
        head.material.map = birdTexture("head");
        head.scale.set(3.0, 3.0, 1);
        head.position.set(...CARVE_POS);
        head.material.needsUpdate = true;
        target = new THREE.Vector3(...CARVE_POS);
      } else {
        carve.visible = true;
        target = new THREE.Vector3(...CARVE_POS);
      }
    } else if (id === 6) {
      setBird("perchFig", PERCH_BODY);
      setPerchTail(PERCH_BODY, 0, 1, 1.4);
      setPerchFeet("perchFigFeet", PERCH_BODY, 0);
      target = new THREE.Vector3(...PERCH_BODY);
      // One fig falls from the branch (deterministic scripted fall).
      const fallT = clamp01((f - 800) / 42);
      if (fallT > 0 && fallT < 1) {
        this.figFall.visible = true;
        this.figFall.position.set(0.3 + fallT * 0.4, 3.2 - 3.1 * fallT * fallT, -6.0);
      }
    } else if (id === 7) {
      const p = fly7(f);
      // RETENSI fix round 2: TRUE head turn (not just the bank). During the
      // beat window the flight sprite uses the three-quarter head (fly34_*,
      // same flap phase), so the head turns toward the camera while the body
      // banks ~7 deg, then the profile head returns and the bird continues
      // flying. Window = bank envelope live (gauss > 0.15, f892-908): a
      // quantised pose swap like the project's 4-frame blinks, so the turn
      // reads as a quick glance at the camera. Camera (flyLowA/B) untouched.
      const bank = 0.12 * gauss(f, 900, 6);
      const turnOn = gauss(f, 900, 6) > 0.15;
      const phase7 = flapPhase(f);
      setBird((turnOn ? "fly34_" + phase7 : "fly" + phase7) as BirdPose, p, bank);
      target = new THREE.Vector3(p[0], p[1], p[2]);
      // Seeds drop from the bill and fall to the forest floor.
      for (let i = 0; i < this.seeds.length; i++) {
        const lt = clamp01((f - (896 + i * 22)) / 34);
        if (lt > 0 && lt < 1) {
          const s = this.seeds[i];
          s.visible = true;
          s.position.set(p[0] + 1.1 - lt * 0.4, p[1] - 0.4 - 2.2 * lt * lt, p[2] + 0.3);
        }
      }
    } else if (id === 8) {
      setBird("perchBow", RUIN_BIRD);
      // PERCHFIX: tail only 0.5 m behind here (dead branch is only ~0.16 m
      // behind the bird, so 0.5 m is enough for the branch to occlude it).
      setPerchTail(RUIN_BIRD, 0, 1, 0.5);
      setPerchFeet("perchBowFeet", RUIN_BIRD, 0);
      target = new THREE.Vector3(...RUIN_BIRD);
    } else if (id === 9) {
      // PERCHFIX reframe: bird 0.9x for S09 only.
      setBird(blinkAt(f, 9) ? "perchBlink" : "perch", PERCH_BODY, 0, 0.9);
      setPerchTail(PERCH_BODY, 0, 0.9, 1.4);
      setPerchFeet("perchFeet9", PERCH_BODY, 0, 0.9);
      target = new THREE.Vector3(...PERCH_HEAD);
    } else if (id === 10) {
      const p = fly10(f);
      setBird(("fly" + flapPhase(f)) as BirdPose, p);
      target = new THREE.Vector3(p[0], p[1], p[2]);
    } else if (id === 11) {
      const p = fly11(f);
      // BIRDFIX 2026-12-07: lateral bow +1.9 m at mid-shot (same technique
      // as the fly3/fly7 bows in story.ts) so the bird clears the fig trunk
      // (x -1.5, z -8.5), which bisected the bird at the f1673 still. Zero
      // at the shot ends, so the entry, the exit and the closing beat are
      // unchanged. Applied here (not in story.ts) because story.ts is LOCKED.
      const u11 = clamp01((f - 1547) / 252);
      p[0] += 1.9 * Math.sin(u11 * Math.PI);
      // BIRDFIX: scale 2.55x -> 2.2x. At 2.55x the bird is so wide that no
      // bow can clear the fig trunk without pushing the bill tip out of the
      // frame; at 2.2x the bow clears the trunk with the bill tip at ~90%
      // of frame width, and the mid bird is still ~22% of frame height
      // (bar 20%). Perspective still shrinks it away (it fades out
      // f1720-1760), so the closing beat survives.
      setBird(("fly" + flapPhase(f)) as BirdPose, p, 0, 2.2);
      (bird.material as THREE.SpriteMaterial).opacity = fade11(f);
      bird.visible = fade11(f) > 0.02;
      target = new THREE.Vector3(p[0], p[1], p[2]);
    }
    // Restore full opacity for the next shot (S11 fades the shared material).
    if (id !== 11) (bird.material as THREE.SpriteMaterial).opacity = 1;
    // WORLDFIX (gap 10): world contact shadow under the perched feet.
    // Fig branch: the branch top at the bird's x is (0, 2.99, -6.76);
    // dead branch (S08): (0.5, 3.03, -13.16). Long axis along the branch.
    // S02 has no visible feet (head close-up), so no shadow there.
    const perchShadow = [1, 4, 6, 9].includes(id);
    const ruinShadow = id === 8;
    this.feetShadow.visible = perchShadow || ruinShadow;
    if (ruinShadow) {
      this.feetShadow.position.set(0.5, 3.03, -13.16);
      this.feetShadow.scale.set(0.36, 0.025, 0.18);
      this.feetShadow.rotation.y = 0.38;
    } else if (perchShadow) {
      this.feetShadow.position.set(0, 2.99, -6.76);
      this.feetShadow.scale.set(id === 9 ? 0.38 : 0.42, 0.025, id === 9 ? 0.18 : 0.2);
      this.feetShadow.rotation.y = -0.86;
    }
    return target;
  }
}
