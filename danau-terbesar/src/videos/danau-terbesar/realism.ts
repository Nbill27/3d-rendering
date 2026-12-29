// realism.ts
// Terjemahan prompt "bahan + cahaya + kamera" ke three.js (r169, Remotion + R3F).
//
// 01 BAHAN   : noise, dirt, dan variasi roughness di semua material. Tidak ada warna flat.
//              Semua tekstur dibuat prosedural dari kode (canvas), deterministik pakai seed,
//              jadi aman buat render per frame: frame yang sama selalu menghasilkan piksel sama.
// 02 CAHAYA  : three.js itu rasterizer, bukan path tracer. Pantulan cahaya ditiru dengan
//              satu matahari (DirectionalLight + shadow), langit (HemisphereLight), dan
//              satu bounce light lemah dari arah berlawanan berwarna tanah.
// 03 KAMERA  : setinggi mata 1,6 m, lensa 22 mm, menghadap menyusuri jalan.
//
// Pakai: salin file ini ke src/ proyek, lalu import fungsi yang dibutuhkan.

import * as THREE from 'three';

// ---------------------------------------------------------------------------
// Aturan tertulisnya, buat ditempel ke brief / storyboard / prompt agent.
// ---------------------------------------------------------------------------

export const REALISM_RULES_ID = [
  'BAHAN: setiap material wajib punya noise, dirt, dan variasi roughness. Warna flat dilarang.',
  'CAHAYA: satu matahari, langit asli, cahaya memantul. Bayangan lembut, area teduh tidak hitam pekat.',
  'KAMERA: setinggi mata 1,6 m, lensa 22 mm, menghadap menyusuri jalan. Horizon di tengah frame.',
  'GROUNDING: setiap prop wajib punya bayangan kontak, tidak boleh melayang.',
  'TEKSTUR: semua dari kode, seed tetap, tanpa gambar AI, tanpa foto tempel, tanpa GLB.',
].join('\n');

// ---------------------------------------------------------------------------
// Util deterministik
// ---------------------------------------------------------------------------

function hash2(ix: number, iy: number, seed: number): number {
  let h = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >> 13), 1274126177);
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function clamp01(x: number): number {
  return Math.min(1, Math.max(0, x));
}

// Value noise yang bisa di-tile (period membungkus koordinat kisi).
function valueNoise(x: number, y: number, period: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const wrap = (n: number) => ((n % period) + period) % period;
  const a = hash2(wrap(xi), wrap(yi), seed);
  const b = hash2(wrap(xi + 1), wrap(yi), seed);
  const c = hash2(wrap(xi), wrap(yi + 1), seed);
  const d = hash2(wrap(xi + 1), wrap(yi + 1), seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(u: number, v: number, basePeriod: number, seed: number, octaves = 4): number {
  let sum = 0;
  let amp = 0.5;
  let period = Math.max(1, Math.round(basePeriod));
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * valueNoise(u * period, v * period, period, seed + i * 101);
    norm += amp;
    amp *= 0.5;
    period *= 2;
  }
  return sum / norm;
}

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  if (typeof document === 'undefined') {
    throw new Error('realism.ts butuh DOM canvas. Di Remotion ini aman, render jalan di browser.');
  }
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context tidak tersedia.');
  return [canvas, ctx];
}

function toSrgb255(color: THREE.ColorRepresentation): [number, number, number] {
  const c = new THREE.Color(color).convertLinearToSRGB();
  return [clamp01(c.r) * 255, clamp01(c.g) * 255, clamp01(c.b) * 255];
}

// ---------------------------------------------------------------------------
// 01 BAHAN: material realistis prosedural
// ---------------------------------------------------------------------------

export interface RealisticMaterialOptions {
  /** Warna dasar material. */
  color: THREE.ColorRepresentation;
  /** Kekasaran dasar 0..1. Aspal/beton 0.9+, kayu 0.7, cat metal 0.45, kaca 0.15. */
  roughness?: number;
  metalness?: number;
  /** Kekuatan kotoran 0..1. Default 0.45. */
  dirt?: number;
  /** Warna kotorannya. Default coklat abu. */
  dirtColor?: THREE.ColorRepresentation;
  /** Kekuatan variasi terang-gelap noise 0..1. Default 0.55. */
  variation?: number;
  /** Frekuensi noise. Kecil = bercak besar, besar = butiran halus. Default 6. */
  noiseScale?: number;
  /** Pengulangan tekstur [x, y]. Sesuaikan dengan ukuran permukaan dalam meter. */
  repeat?: [number, number];
  /** Seed tetap supaya hasil deterministik antar frame dan antar render. */
  seed?: number;
  /** Kekuatan bump dari noise yang sama. Default 0.6. */
  bumpScale?: number;
  /** Kotoran menebal di bagian bawah permukaan (dinding, tiang). Default false. */
  grimeBottom?: boolean;
  /** Ukuran tekstur. Default 256, cukup buat Shorts. */
  textureSize?: number;
  anisotropy?: number;
}

export function makeRealisticMaterial(opts: RealisticMaterialOptions): THREE.MeshStandardMaterial {
  const {
    color,
    roughness = 0.85,
    metalness = 0,
    dirt = 0.45,
    dirtColor = 0x4a3d2f,
    variation = 0.55,
    noiseScale = 6,
    repeat = [1, 1],
    seed = 1,
    bumpScale = 0.6,
    grimeBottom = false,
    textureSize = 256,
    anisotropy = 8,
  } = opts;

  const size = textureSize;
  const [baseR, baseG, baseB] = toSrgb255(color);
  const [dirtR, dirtG, dirtB] = toSrgb255(dirtColor);

  const [mapCanvas, mapCtx] = makeCanvas(size);
  const [roughCanvas, roughCtx] = makeCanvas(size);
  const [bumpCanvas, bumpCtx] = makeCanvas(size);
  const mapImg = mapCtx.createImageData(size, size);
  const roughImg = roughCtx.createImageData(size, size);
  const bumpImg = bumpCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const i = (y * size + x) * 4;

      const n = fbm(u, v, noiseScale, seed);
      const grain = hash2(x, y, seed + 999);
      const blotch = fbm(u + 0.37, v + 0.61, Math.max(2, noiseScale / 2), seed + 555);

      // Variasi terang-gelap: tidak ada bidang warna polos.
      const shade = 1 - variation * 0.38 + variation * 0.76 * n + (grain - 0.5) * 0.08;

      // Kotoran: bercak besar + (opsional) menebal di bawah.
      let dirtMask = smoothstep(0.52, 0.85, blotch) * dirt;
      if (grimeBottom) dirtMask += smoothstep(0.7, 1, v) * dirt * 0.55;
      dirtMask = clamp01(dirtMask);

      mapImg.data[i] = (baseR * shade) * (1 - dirtMask) + dirtR * dirtMask;
      mapImg.data[i + 1] = (baseG * shade) * (1 - dirtMask) + dirtG * dirtMask;
      mapImg.data[i + 2] = (baseB * shade) * (1 - dirtMask) + dirtB * dirtMask;
      mapImg.data[i + 3] = 255;

      // Roughness ikut bervariasi mengikuti noise dan kotoran.
      const rough = clamp01(roughness + (n - 0.5) * 0.35 + dirtMask * 0.15);
      const roughByte = rough * 255;
      roughImg.data[i] = roughByte;
      roughImg.data[i + 1] = roughByte;
      roughImg.data[i + 2] = roughByte;
      roughImg.data[i + 3] = 255;

      const bumpByte = clamp01(n * 0.85 + grain * 0.15) * 255;
      bumpImg.data[i] = bumpByte;
      bumpImg.data[i + 1] = bumpByte;
      bumpImg.data[i + 2] = bumpByte;
      bumpImg.data[i + 3] = 255;
    }
  }

  mapCtx.putImageData(mapImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);

  const makeTexture = (canvas: HTMLCanvasElement, srgb: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
    tex.anisotropy = anisotropy;
    if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  return new THREE.MeshStandardMaterial({
    map: makeTexture(mapCanvas, true),
    roughnessMap: makeTexture(roughCanvas, false),
    bumpMap: makeTexture(bumpCanvas, false),
    bumpScale,
    roughness: 1, // nilai asli datang dari roughnessMap
    metalness,
    envMapIntensity: 0.6,
  });
}

// Preset bahan yang sering dipakai. Tinggal timpa color/repeat/seed.
export const MATERIAL_PRESETS = {
  asphalt: { color: 0x474a50, roughness: 0.95, dirt: 0.5, noiseScale: 10, seed: 11 },
  concrete: { color: 0x9a968e, roughness: 0.92, dirt: 0.45, noiseScale: 6, seed: 12 },
  wall: { color: 0xcbb59a, roughness: 0.9, dirt: 0.4, noiseScale: 5, seed: 13, grimeBottom: true },
  brick: { color: 0x9c5a44, roughness: 0.9, dirt: 0.5, noiseScale: 8, seed: 14, grimeBottom: true },
  wood: { color: 0x8a6844, roughness: 0.75, dirt: 0.35, noiseScale: 7, seed: 15 },
  foliage: { color: 0x5d8a42, roughness: 0.95, dirt: 0.25, variation: 0.8, noiseScale: 14, seed: 16 },
  paintedMetal: { color: 0x5a6b74, roughness: 0.45, metalness: 0.35, dirt: 0.35, noiseScale: 8, seed: 17 },
  glass: { color: 0x4d6d80, roughness: 0.16, metalness: 0.15, dirt: 0.12, variation: 0.45, noiseScale: 4, seed: 18 },
} satisfies Record<string, RealisticMaterialOptions>;

export function presetMaterial(
  name: keyof typeof MATERIAL_PRESETS,
  overrides: Partial<RealisticMaterialOptions> = {},
): THREE.MeshStandardMaterial {
  return makeRealisticMaterial({ ...MATERIAL_PRESETS[name], ...overrides });
}

// Bayangan kontak palsu di bawah prop, biar tidak melayang.
export function makeContactShadow(radius = 1, opacity = 0.35): THREE.Mesh {
  const size = 128;
  const [canvas, ctx] = makeCanvas(size);
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, `rgba(0,0,0,${opacity})`);
  grad.addColorStop(0.6, `rgba(0,0,0,${opacity * 0.45})`);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.01;
  mesh.renderOrder = 1;
  return mesh;
}

export function enableShadows(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
}

// ---------------------------------------------------------------------------
// 02 CAHAYA: satu matahari, langit asli, cahaya memantul (versi raster)
// ---------------------------------------------------------------------------

export interface SunSkyOptions {
  sunColor?: THREE.ColorRepresentation;
  sunIntensity?: number;
  /** Posisi matahari dalam meter. Miring dari samping biar bentuk terbaca. */
  sunPosition?: [number, number, number];
  skyColor?: THREE.ColorRepresentation;
  groundColor?: THREE.ColorRepresentation;
  /** Kekuatan cahaya langit. Default 0.85. */
  skyIntensity?: number;
  /** Kekuatan cahaya pantulan dari tanah/dinding seberang. Default 0.4. */
  bounceIntensity?: number;
  shadowMapSize?: number;
  /** Setengah lebar area bayangan dalam meter. Sesuaikan dengan ukuran scene. */
  shadowCameraSize?: number;
  fogColor?: THREE.ColorRepresentation;
  fogNear?: number;
  fogFar?: number;
}

export function addSunAndSky(scene: THREE.Scene, opts: SunSkyOptions = {}) {
  const {
    sunColor = 0xfff2dd,
    sunIntensity = 3,
    sunPosition = [18, 26, 10],
    skyColor = 0xbfd9ee,
    groundColor = 0x8a7a63,
    skyIntensity = 0.85,
    bounceIntensity = 0.4,
    shadowMapSize = 2048,
    shadowCameraSize = 32,
    fogColor = 0xcfe0ec,
    fogNear = 45,
    fogFar = 150,
  } = opts;

  // Langit: cahaya dari atas berwarna langit, dari bawah berwarna tanah.
  const sky = new THREE.HemisphereLight(skyColor, groundColor, skyIntensity);
  scene.add(sky);

  // Satu matahari.
  const sun = new THREE.DirectionalLight(sunColor, sunIntensity);
  sun.position.set(sunPosition[0], sunPosition[1], sunPosition[2]);
  sun.castShadow = true;
  sun.shadow.mapSize.set(shadowMapSize, shadowMapSize);
  sun.shadow.camera.left = -shadowCameraSize;
  sun.shadow.camera.right = shadowCameraSize;
  sun.shadow.camera.top = shadowCameraSize;
  sun.shadow.camera.bottom = -shadowCameraSize;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 90;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);
  scene.add(sun.target);

  // Pantulan: cahaya lemah dari arah berlawanan, rendah, berwarna tanah.
  // Ini pengganti bounce path tracing supaya sisi teduh tidak mati hitam.
  const bounce = new THREE.DirectionalLight(groundColor, bounceIntensity);
  bounce.position.set(-sunPosition[0] * 0.7, 4, -sunPosition[2] * 0.7);
  scene.add(bounce);
  scene.add(bounce.target);

  scene.fog = new THREE.Fog(fogColor, fogNear, fogFar);

  return { sun, sky, bounce };
}

// Kubah langit gradasi, dari kode, bukan foto.
export function addSkyDome(
  scene: THREE.Scene,
  topColor: THREE.ColorRepresentation = 0x6fa8d8,
  horizonColor: THREE.ColorRepresentation = 0xdfeaf2,
  radius = 220,
): THREE.Mesh {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      topColor: { value: new THREE.Color(topColor) },
      horizonColor: { value: new THREE.Color(horizonColor) },
    },
    vertexShader: `
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPosition.xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      varying vec3 vWorldPosition;
      void main() {
        float h = normalize(vWorldPosition).y;
        float t = smoothstep(-0.05, 0.55, h);
        gl_FragColor = vec4(mix(horizonColor, topColor, t), 1.0);
      }
    `,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 12), material);
  dome.renderOrder = -1;
  scene.add(dome);
  return dome;
}

// Pengaturan renderer supaya cahaya dan warna berperilaku seperti kamera asli.
export function applyRealisticRenderer(renderer: THREE.WebGLRenderer, exposure = 1.1): void {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  if (typeof window !== 'undefined') {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  }
}

// ---------------------------------------------------------------------------
// 03 KAMERA: setinggi mata 1,6 m, lensa 22 mm, menyusuri jalan
// ---------------------------------------------------------------------------

/**
 * Konversi focal length (mm, full frame) ke FOV vertikal three.js.
 * Landscape: sensor tinggi 24 mm, 22 mm menghasilkan FOV vertikal 57,2 derajat.
 * Portrait 9:16: kamera diputar, sensor tinggi jadi 36 mm, FOV vertikal 78,6 derajat
 * dan FOV horizontal sekitar 49,4 derajat. Lebar, subjek harus dekat kamera.
 */
export function focalLengthToVerticalFov(focalMm: number, aspect: number): number {
  const sensorHeight = aspect < 1 ? 36 : 24;
  return (2 * Math.atan(sensorHeight / (2 * focalMm)) * 180) / Math.PI;
}

export interface EyeLevelCameraOptions {
  aspect: number;
  focalMm?: number;
  eyeHeight?: number;
  position?: [number, number, number];
  /** Titik pandang. Samakan tingginya dengan kamera supaya horizon di tengah. */
  lookAt?: [number, number, number];
  near?: number;
  far?: number;
}

export function createEyeLevelCamera(opts: EyeLevelCameraOptions): THREE.PerspectiveCamera {
  const {
    aspect,
    focalMm = 22,
    eyeHeight = 1.6,
    position = [0, eyeHeight, 14],
    lookAt = [0, eyeHeight, -30],
    near = 0.1,
    far = 320,
  } = opts;
  const camera = new THREE.PerspectiveCamera(
    focalLengthToVerticalFov(focalMm, aspect),
    aspect,
    near,
    far,
  );
  camera.position.set(position[0], position[1], position[2]);
  camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
  return camera;
}
