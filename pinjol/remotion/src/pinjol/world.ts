// Pembangun dunia per shot dari library aset v2 (semua aset baru pinjol).
// Deterministik per frame: tidak ada Math.random, gerak dari t dan frame.
import * as THREE from "three";
import * as A from "../../../assets/v2/index";
import type { Shot, PropSlot } from "./shots";

const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: [number, number, number], b: [number, number, number], t: number):
  [number, number, number] => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

function buildProp(p: PropSlot): THREE.Object3D {
  switch (p.kind) {
    case "hp": return A.buildHp(p.screen ?? "apps", p.orangeCase ?? false, 0.34);
    case "sepatu": return A.buildSepatu();
    case "kopiMahal": return A.buildKopiMahal();
    case "gelasKopi": return A.buildGelasKopi();
    case "kalender": return A.buildKalender();
    case "menuKafe": return A.buildMenuKafe();
    case "kuitansi": return A.buildKuitansiStack(p.n ?? 7);
    case "dompet": return A.buildDompetKosong();
    case "uang": return A.buildUangTunai();
    case "motor": return A.buildMotor();
    case "bekasParkir": return A.buildBekasParkir();
    case "sumur": return A.buildSumur();
    case "lubang": return A.buildLubangGali(0.85);
    case "pohon": return A.buildPohon();
    case "pisang": return A.buildPisang();
    case "rumput": return A.buildRumput(p.n ?? 7, 0.9);
    case "lampuGantung": return A.buildLampuGantung();
  }
}

export interface BuiltWorld {
  root: THREE.Group;
  camPos: [number, number, number];
  look: [number, number, number];
}

/** t = progres shot 0..1, frame = frame global untuk gerak halus. */
export function buildWorld(shot: Shot, t: number, frame: number): BuiltWorld {
  const root = new THREE.Group();
  const e = smooth(Math.min(1, Math.max(0, t)));
  const sec = frame / 30;

  const env =
    shot.env === "kamar" ? A.buildKamar() :
    shot.env === "warung" ? A.buildWarung(false) :
    shot.env === "kafe" ? A.buildWarung(true) :
    shot.env === "dapur" ? A.buildDapur() :
    A.buildTeras(shot.tod);
  root.add(env);
  root.add(A.buildSky(shot.tod));
  root.add(A.buildLights(shot.tod));

  // Gerakan lingkungan 1: partikel udara / kunang-kunang selalu hidup.
  const particles = A.buildPartikel(
    shot.tod === "malam" || shot.tod === "senja" ? 110 : 70,
    [7, 3, 7],
    shot.tod === "malam" ? "#FFE98A" : "#FFF3D0",
    shot.tod === "malam" ? 0.045 : 0.03,
  );
  particles.position.set(Math.sin(sec * 0.35) * 0.35, Math.sin(sec * 0.6) * 0.12, 0);
  root.add(particles);

  // Gerakan lingkungan 2: awan berjalan untuk set luar.
  if (shot.env === "teras") {
    const cloud = A.buildAwan(1.15, shot.tod === "malam" ? "#8FA3C8" : "#FFFFFF");
    cloud.position.set(-3.4 + e * 1.6, 5.6, -9);
    root.add(cloud);
    const cloud2 = A.buildAwan(0.8, shot.tod === "malam" ? "#7789AE" : "#FDF6E8");
    cloud2.position.set(3.2 - e * 1.1, 6.4, -11);
    root.add(cloud2);
  }

  // Gerakan lingkungan 3: lampu gantung bergoyang di warung/kafe/dapur.
  if (shot.env === "warung" || shot.env === "kafe" || shot.env === "dapur") {
    const lamp = A.buildLampuGantung(0.65);
    lamp.position.set(0.4, 3.55, 0.4);
    lamp.rotation.z = Math.sin(sec * 1.4) * 0.045;
    root.add(lamp);
  }

  for (const c of shot.chars) {
    const walking = c.pose === "walk" || c.pose === "walkPhone" || c.pose === "leave";
    const mesh = A.characterBillboard(c.id, c.height ?? 1.7, {
      pose: c.pose, expr: c.expr, view: c.view ?? "front",
      brandedShoes: c.brandedShoes, orangeCase: c.orangeCase,
      phase: walking ? (frame % 24) / 24 : 0,
    });
    const x = c.moveX ? lerp(c.moveX[0], c.moveX[1], e) : c.pos[0];
    // Napas/bob halus; jalan tanpa sway badan, kaki dari fase pose.
    const bob = walking ? Math.abs(Math.sin(sec * 6.2)) * 0.035
      : Math.sin(sec * 1.7 + c.pos[0]) * 0.012;
    mesh.position.set(x, c.pos[1] + bob, c.pos[2]);
    root.add(mesh);
  }

  for (const p of shot.props) {
    const obj = buildProp(p);
    const x = p.moveX ? lerp(p.moveX[0], p.moveX[1], e) : p.pos[0];
    let y = p.pos[1];
    if (p.vibrate) y += Math.sin(frame * 2.4) * 0.008;
    if (p.flutter) y += Math.sin(sec * 2.2) * 0.03;
    obj.position.set(x, y, p.pos[2]);
    obj.scale.setScalar(p.scale ?? 1);
    obj.rotation.y = (p.rotY ?? 0) + (p.flutter ? Math.sin(sec * 1.8) * 0.08 : 0);
    if (p.vibrate) obj.rotation.z = Math.sin(frame * 2.4) * 0.012;
    root.add(obj);
  }

  const look = lerp3(shot.lookFrom, shot.lookTo, e);
  let camPos = lerp3(shot.camFrom, shot.camTo, e);
  // Fix diagnostik ronde 1: karakter terlalu kecil di frame. Kamera
  // didekatkan 20 persen ke titik lihat, kecuali shot makro HP.
  if (shot.chars.length > 0) {
    // Fix diagnostik ronde 2: subjek sering kepotong tepi kiri karena
    // offset look. Pusatkan kamera dan titik lihat ke karakter utama.
    const cx = shot.chars[0].moveX
      ? shot.chars[0].moveX[0] + (shot.chars[0].moveX[1] - shot.chars[0].moveX[0]) * e
      : shot.chars[0].pos[0];
    look[0] += (cx - look[0]) * 0.72;
    camPos[0] += (cx - camPos[0]) * 0.5;
    const close = shot.env === "teras" ? 0.38 : 0.2;
    camPos = camPos.map((v, i) => v + (look[i] - v) * close) as [number, number, number];
  }
  return { root, camPos, look };
}
