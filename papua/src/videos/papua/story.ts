// PAPUA SELATAN — "API DI PAPUA SELATAN" (60 s, 1800 f @ 30 fps, 1080x1920).
// Shot plan for the Remotion + three.js rebuild (cartoon 3D world, 2D characters, all from code).
//
// VO GAP FLAG (do not change the audio — the ElevenLabs Riri Rida mix is approved and locked):
// VO01 (0.00 s) is a gentle statement, NOT a 3-second hook, and the open loop ("diduga dibakar",
// VO02 at 5.56 s) is only answered at VO07/VO08 (40.88 s / 49.96 s). Compensated visually:
// a striking opening aerial dive (shot 1) and a spreading-fire escalation that keeps the loop alive
// (shots 3-9: small flame -> wall of fire -> smoke -> charred land) until the answer lands.
//
// Camera grammar (from cartoon_3d_short, per the user spec): every move is a smootherstep glide,
// every hold creeps push-in (never a static hold >= 4 f), framing changes ONLY via hard cut,
// one narrative beat = one cut, NO cross-dissolves, NO random shake. Wind blows +x (screen right)
// in every shot; fire spreads right.
//
// Facts (locked, FACT_CHECK.md): Merauke, Papua Selatan, to 8 Nov 2026: 427 hotspots, 830 ha burned
// (BNPB via ANTARA 9 Nov 2026); indication of land clearing by burning (unverified);
// Polres Merauke still investigating (per 10 Nov 2026); NO company/individual names.
export const FPS = 30;
export const TOTAL = 1800;
export const SEED = 20261108;
export const D0 = 0; // ground plane y
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
/** reference camera ease: symmetric smootherstep (attack = release) */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };

// ---------------- VO segments (audio/cues.md — approved Riri Rida mix, same text) ----------------
export type VoSeg = { id: string; a: number; text: string };
export const VO: VoSeg[] = [
  { id: "VO01", a: 0.0, text: "Di Papua Selatan, hutan dan alam menjadi bagian dari kehidupan masyarakat." },
  { id: "VO02", a: 5.56, text: "Namun, di sejumlah wilayah, lahan diduga dibuka dengan cara dibakar." },
  { id: "VO03", a: 11.68, text: "Hingga 8 November 2026, BNPB mencatat 427 titik panas di Papua Selatan." },
  { id: "VO04", a: 20.44, text: "Api yang awalnya tampak kecil dapat meluas dan meninggalkan kerusakan yang jauh lebih besar." },
  { id: "VO05", a: 27.04, text: "Yang terdampak bukan hanya pepohonan. Asap juga mengancam kesehatan masyarakat di sekitarnya." },
  { id: "VO06", a: 33.96, text: "Di tengah kondisi itu, masyarakat dan petugas berjuang agar api tidak semakin meluas." },
  { id: "VO07", a: 40.88, text: "BNPB menemukan indikasi lahan dibuka dengan cara dibakar. Sumber dan kesengajaan tiap titik api masih harus dibuktikan." },
  { id: "VO08", a: 49.96, text: "Jangan biarkan api menghapus ruang hidup. Cegah pembakaran lahan, usut dugaan berdasarkan bukti." },
];

// ---------------- fire model (world space, metres; wind +x, fire spreads right) ----------------
export const FIRE_ORIGIN: V3 = [8, 0, 6]; // the small flame of shot 3
export const FIRE_MAX_X = 63; // leading edge when the fire is fully spread (end of shot 9)
/** 0 = no fire yet, 1 = fully spread. Flame appears f180, spreads through f810, then STAYS spread:
 *  the old decay (to 0.55 after f1019) made the front RETREAT and the charred ground SHRINK, so
 *  shots 14-16 read as green savanna with the fire still burning instead of scorched land. */
export const fireU = (f: number) => (f < 180 ? 0 : f < 810 ? smooth((f - 180) / 630) : 1);
/** leading-edge x of the fire front at frame f (monotonic: the front never retreats) */
export const fireFrontX = (f: number) => FIRE_ORIGIN[0] + (FIRE_MAX_X - FIRE_ORIGIN[0]) * fireU(f);
/** charred ground extends from the origin to this x at frame f (monotonic: burned land never un-burns) */
export const charEndX = (f: number) => FIRE_ORIGIN[0] + (FIRE_MAX_X - FIRE_ORIGIN[0]) * Math.max(0, fireU(f) - 0.08);
/** flame intensity: full while the fire burns (shots 3-12), beaten back through shot 13 (the hose
 *  shot), OUT from the charred phase (shot 14+). Only cooling embers remain after that. */
export const flameU = (f: number) => (f < 180 ? 0 : f < 1113 ? 1 : f < 1227 ? 1 - (f - 1113) / 114 : 0);
/** smoke density: full while the fire burns, thinning to wisps in the charred phase, a last thread in hope */
export const smokeU = (f: number) => (f < 180 ? 0 : f < 1227 ? 1 : f < 1499 ? 0.35 : 0.15);

// ---------------- shots ----------------
export type Phase = "morning" | "fire" | "smoke" | "charred" | "hope";
export type ShotDef = {
  id: number; a: number; b: number; light: Phase; vo: string; beat: string;
  chars: string; moves: string[]; text?: string;
};
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 90, light: "morning", vo: "VO01", beat: "Aerial dive over green savanna + wetland, then low close-up by the water: villager strolls toward camera with a bucket, reeds + puddle behind",
    chars: "CHAR_WARGA_1 (bucket, strolls by the wetland)", moves: ["camera aerial dive + glide", "villager strolls toward camera", "clouds drift +x", "birds fly +x", "grass sway", "water shimmer"] },
  { id: 2, a: 90, b: 180, light: "morning", vo: "VO01", beat: "Low glide through grass, villager walks frame-right, village behind",
    chars: "CHAR_WARGA_1 (bucket)", moves: ["camera low tracking glide", "villager walk cycle (R foot, L foot)", "grass sway + foreground pass", "birds", "clouds drift"] },
  { id: 3, a: 180, b: 270, light: "fire", vo: "VO02", beat: "Villager stops, points at a small flame starting in dry grass",
    chars: "CHAR_WARGA_1 (point)", moves: ["camera push-in", "villager stops + points (pose snap)", "flame flicker starts", "grass sway", "smoke wisp rises"] },
  { id: 4, a: 270, b: 360, light: "fire", vo: "VO02", beat: "Close-up: small fire spreading right; villager worried (expression snap), full body in frame",
    chars: "CHAR_WARGA_1 (worried)", moves: ["camera cut fire CU -> full-body medium", "fire spreads +x", "embers drift +x", "face expression snap (neutral -> worried)", "smoke drifts +x"] },
  { id: 5, a: 360, b: 450, light: "fire", vo: "VO03", beat: "Aerial pullback over burning savanna + on-screen figures",
    chars: "—", moves: ["camera aerial pullback", "fire wall advances +x", "smoke columns rise + drift +x", "embers rise", "grass sway"],
    text: "427 TITIK PANAS / 830 HEKTARE" },
  { id: 6, a: 450, b: 540, light: "fire", vo: "VO03", beat: "Tracking the fire wall from the front side: villager flees toward camera, flame wall behind him",
    chars: "CHAR_WARGA_1 (runs ahead of the fire, bucket)", moves: ["camera tracking glide with the front", "villager runs toward camera ahead of the front", "flame wall flickers + licks +x behind him", "embers stream +x", "smoke billows", "charred ground grows"] },
  { id: 7, a: 540, b: 614, light: "fire", vo: "VO03", beat: "Smoke columns thicken, villager at the burn edge points back at the fire, birds leave",
    chars: "CHAR_WARGA_2 (points at the smoke)", moves: ["camera push-in on the watcher", "villager points at the fire (pose snap)", "smoke columns grow + drift +x", "birds fly away +x", "fire glow pulses", "ash drifts +x"] },
  { id: 8, a: 614, b: 705, light: "fire", vo: "VO04", beat: "Fire front advances: tight low shot, villager flees toward camera, charred trunks + embers at the burn edge",
    chars: "CHAR_WARGA_1 (runs ahead of the fire, bucket)", moves: ["camera low tracking with the front", "villager runs toward camera ahead of the front", "fire front advances +x", "hero trees char as the front passes", "embers + ash +x", "smoke over camera"] },
  { id: 9, a: 705, b: 812, light: "fire", vo: "VO04", beat: "Wide: scale of the burn, charred ground behind the front, runner at the fire line",
    chars: "CHAR_WARGA_1 (runs at the front)", moves: ["camera slow crane up", "runner flees at the front", "fire front at full spread", "smoke sheet drifts +x", "ash falls", "charred trunks stand"] },
  { id: 10, a: 812, b: 906, light: "smoke", vo: "VO05", beat: "Settlement in smoke: mother closes the window, child beside her",
    chars: "CHAR_IBU, CHAR_ANAK", moves: ["camera dolly toward house", "mother closes window (arm snap)", "smoke drifts past house", "cloth / curtain sway", "ash drifts +x"] },
  { id: 11, a: 906, b: 1019, light: "smoke", vo: "VO05", beat: "Close-up: child covers nose with white cloth, mother holds his hand",
    chars: "CHAR_IBU, CHAR_ANAK", moves: ["camera push-in to faces", "child raises cloth (arm snap)", "mother reaches for hand", "smoke drifts behind", "eyes blink + worried snap"] },
  { id: 12, a: 1019, b: 1113, light: "smoke", vo: "VO06", beat: "Officer + villagers advance with hose and bucket toward the fire",
    chars: "CHAR_PETUGAS, CHAR_WARGA_1, CHAR_WARGA_2", moves: ["camera tracking with the crew", "walk cycles (R, L)", "hose drags behind", "smoke parts", "embers glow ahead"] },
  { id: 13, a: 1113, b: 1227, light: "smoke", vo: "VO06", beat: "Water sprays onto embers, steam rises, fire beaten back",
    chars: "CHAR_PETUGAS, CHAR_WARGA_2", moves: ["camera push-in on spray", "water arc shimmers", "steam billows up", "embers dim + hiss", "officer braces (lean)"] },
  { id: 14, a: 1227, b: 1321, light: "charred", vo: "VO07", beat: "Aerial pullback over blackened land, thin smoke wisps",
    chars: "—", moves: ["camera aerial pullback", "smoke wisps drift +x", "ash drifts +x", "charred trunks sway slightly", "cold light"] },
  { id: 15, a: 1321, b: 1411, light: "charred", vo: "VO07", beat: "Ground level: charred trunks, ash, one fallen branch",
    chars: "—", moves: ["camera slow tracking", "ash drifts +x", "smoke wisp curls", "light dims", "embers pulse faintly"] },
  { id: 16, a: 1411, b: 1499, light: "charred", vo: "VO07", beat: "Embers cooling in the grey light, last smoke thread",
    chars: "—", moves: ["camera slow push-in on embers", "ember glow pulses", "smoke thread rises + drifts +x", "ash settles", "cold haze"] },
  { id: 17, a: 1499, b: 1620, light: "hope", vo: "VO08", beat: "Close-up: one small green sprout in the ash, warm shaft of light",
    chars: "—", moves: ["camera push-in to sprout", "sprout sways gently", "warm light shaft brightens", "ash drifts +x", "haze lifts"] },
  { id: 18, a: 1620, b: 1710, light: "hope", vo: "VO08", beat: "Crane up from the sprout: green returning at the burn edge",
    chars: "—", moves: ["camera crane up", "green edge sways", "clouds drift +x", "light warms", "birds return (distant)"] },
  { id: 19, a: 1710, b: 1800, light: "hope", vo: "VO08", beat: "Wide hopeful sky over the savanna, closing text, fade to black",
    chars: "—", moves: ["camera slow drift + push-in", "clouds drift +x", "birds fly +x", "grass sway", "light holds warm"],
    text: "CEGAH PEMBAKARAN LAHAN — USUT BERDASARKAN BUKTI" },
];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

// ---------------- camera ----------------
// Grammar (cartoon_3d_short): every move is a symmetric smootherstep glide of 18-40 f; a reframe bigger than
// about half a frame width or 40 % zoom is a hard cut on its key frame. Holds push in (dolly toward the look
// point or a fov zoom): 0.15-0.35 %/f. Rolls of 4-5 deg max, only on emphasis. No hand-held float.
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const T = (f: number) => f / FPS;
/** push-in factor since f0: the subject grows ~rate per frame */
const pushK = (f: number, f0: number, rate: number) => Math.exp(-rate * Math.max(0, f - f0));
/** dolly push: camera slides toward the look point by factor k */
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });

// villager walk lane (shot 2): x from -10 to -4 over f90-179, z = 2
export const wargaX = (f: number) => -10 + 6 * smooth((f - 90) / 89);
// villager stroll by the wetland (shot 1, second half): x from -13 to -11.1 over f20-64, z = 7
export const wetlandX = (f: number) => -13 + (Math.max(20, f) - 20) * 0.043;

// ---- framings (f -> camera); each pushes in from the frame its key starts ----
// shot 1: aerial dive over the savanna + wetland (opening hook image)
const S1a = (f: number) => dolly([2, 30, -42], [0, 0, 12], pushK(f, 0, 0.002), { fov: 56 });
const S1b = (f: number) => dolly([wetlandX(f) + 4, 1.7, 4], [wetlandX(f) + 0.2, 1.0, 7], pushK(f, 30, 0.002), { fov: 42 }); // round 8: camera EAST of the villager looking WEST — he strolls toward camera at ~41% (was 25% from the west, with a near-zone canopy filling the top-right); puddle + relocated tree line behind him
// shot 2: low glide through the grass, following the villager walking +x
const S2a = (f: number) => { const x = wargaX(f); return dolly([x - 3.8, 1.15, -2.2], [x + 1.2, 1.1, 2], pushK(f, 90, 0.002), { fov: 46 }); };
const S2b = (f: number) => { const x = wargaX(f); return dolly([x - 2.0, 1.0, -1.1], [x + 0.3, 1.1, 2], pushK(f, 115, 0.0025), { fov: 44 }); }; // closer + centred (round 2): walker ~40% of frame height, was 33-36% and at the right edge
// shot 3: villager stops at (-2, 0, 2) and points at the flame (8, 0, 6): medium 3/4
const S3a = (f: number) => dolly([-3, 1.5, -1.5], [4, 1, 4.5], pushK(f, 180, 0.0025), { fov: 42 }); // two-shot: villager (2,0,3) right, flame (8,0,6) left
const S3b = (f: number) => dolly([-2, 1.4, -1], [4, 1, 4.5], pushK(f, 205, 0.002), { fov: 40 }); // two-shot: villager right, flame left
// shot 4: fire CU, then cut to the villager's worried face CU
const S4a = (f: number) => dolly([4.2, 0.9, 0.8], [8, 0.5, 6], pushK(f, 270, 0.002), { fov: 36 });
const S4b = (f: number) => dolly([-4.2, 1.6, -2.0], [-2, 1.0, 2], pushK(f, 315, 0.0025), { fov: 38 }); // full-body medium (fix pass): feet + head both in frame, was a face CU with feet cut off
// shot 5: aerial pullback over the burning savanna
const S5a = (f: number) => dolly([6, 16, -16], [18, 0, 8], pushK(f, 360, 0.002), { fov: 56 });
const S5b = (f: number) => dolly([8, 18, -18], [15, 0, 8], pushK(f, 385, 0.0015), { fov: 56 }); // centred on the burn (round 3): the old look (26,0,10) put the fire + char patch at the right edge
// shot 6: tracking the fire wall from the FRONT side (round 8) — the old west-side cameras looked
// ALONG the fire line, so the wall was edge-on (one flame at a time, cut off at the right edge) and
// the runner/flames were ~30 deg apart in a 26 deg portrait frame. From the east, looking west,
// the runner (between camera and flames) is centred at ~44% and the wall fills the background.
const S6a = (f: number) => { const x = fireFrontX(f); return dolly([x + 5, 1.9, -3.5], [x - 1, 1.0, 3.5], pushK(f, 450, 0.002), { fov: 46 }); };
const S6b = (f: number) => { const x = fireFrontX(f); return dolly([x + 6, 1.6, -2.2], [x + 0.5, 1.0, 4], pushK(f, 475, 0.002), { fov: 44 }); }; // runner centred ~44%, flame wall behind him, both fully in frame (round 9: look +0.5/+4 — the wall now spans the frame width instead of bunching at the right edge)
// shot 7: slow rise over smoke columns
const S7a = (f: number) => { const x = fireFrontX(f); return dolly([x - 12, 2.2, -6], [x + 1, 1.2, 3], pushK(f, 540, 0.0018), { fov: 48 }); }; // pulled back (round 4): same one-flame-fills-frame problem as S06
const S7b = (f: number) => { const x = fireFrontX(f); return dolly([x - 9, 1.6, -4], [x + 1, 1.0, 3], pushK(f, 557, 0.0015), { fov: 44 }); }; // watcher foreground-left, flames + smoke columns centre
// shot 8: same front-side geometry as shot 6 (round 8) — tighter + lower: runner ~49%, hero charred
// trunks at the flame band in frame, charred ground + embers in the midground behind his feet
const S8a = (f: number) => { const x = fireFrontX(f); return dolly([x + 5.5, 1.6, -3], [x + 0.5, 1.0, 3.5], pushK(f, 614, 0.002), { fov: 44 }); };
const S8b = (f: number) => { const x = fireFrontX(f); return dolly([x + 4, 1.3, -1.8], [x - 1.5, 0.9, 3.5], pushK(f, 640, 0.002), { fov: 42 }); }; // runner ~49% centred, flame wall + charred trunks behind him (round 9: look -1.5 — the charred ground now enters the left edge behind the flames)
// shot 9: crane up over the full burn
const S9a = (f: number) => dolly([14, 14, -20], [52, 0, 8], pushK(f, 705, 0.0018), { fov: 54 }); // crane: charred ground + front in frame, foreground cluster at the bottom
const S9b = (f: number) => dolly([24, 26, -26], [60, 0, 8], pushK(f, 738, 0.0015), { fov: 56 }); // aim AT the front (x ~62) so the fire wall is in frame, not just char (fix pass)
// shot 10: dolly toward the stilt house (-32, 0, -8)
const S10a = (f: number) => dolly([-38.5, 2.4, -17], [-33, 1.5, -10.5], pushK(f, 812, 0.002), { fov: 46 }); // wide: house + smoke + family small
const S10b = (f: number) => dolly([-34.9, 1.8, -13.5], [-33.6, 1.45, -11.2], pushK(f, 839, 0.0025), { fov: 52 }); // round 5: fov 52 (was 48) — at 48 the 2.74 m frame could not hold both the feet (y 0) and the shutter top (y 2.91); at 52 the mother is ~40%
// shot 11: push-in to mother + child faces at the house
// Batch 3 fix: the old B framing (fov 34, look on the child) cut the mother off at the right edge
// and the child's feet at the bottom. Widened to fov 42, look on the midpoint between them,
// camera pulled back ~1 m so both faces AND feet are in frame.
const S11a = (f: number) => dolly([-37.2, 2.0, -15.2], [-33.5, 1.2, -11.3], pushK(f, 906, 0.002), { fov: 44 });
const S11b = (f: number) => dolly([-36.8, 1.9, -14.6], [-33.6, 1.15, -11.15], pushK(f, 912, 0.0025), { fov: 42 });
// shot 12: tracking with the fire crew advancing +x from the village
// Batch 3 fix: the old cameras looked NE along the crew's path, so the three walkers occluded each
// other in single file (only 1 visible, officer hidden, no hose) and the crew was ~25% tall. The new
// cameras stand SOUTH of the crew looking NORTH: the crew spreads across the frame (officer left,
// warga2 right), all three visible at ~40% with the hose. Look tracks the crew midpoint (crewX - 0.9).
export const crewX = (f: number) => -18 + 14 * smooth((f - 1019) / 93);
const S12a = (f: number) => { const x = crewX(f); return dolly([x - 4.4, 1.7, -7], [x - 0.9, 1.4, 2], pushK(f, 1019, 0.002), { fov: 44 }); };
const S12b = (f: number) => { const x = crewX(f); return dolly([x - 3.9, 1.5, -6.2], [x - 0.9, 1.3, 2], pushK(f, 1024, 0.002), { fov: 42 }); };
// shot 13: push-in on the hose spray at the ember line (front held ~x 30)
// Batch 3 fix: the old look (30, 0.7, 4) put the officer at the right edge and warga2 off-frame right
// (both are WEST of it). Look now on their midpoint (28.8, 0.9, 4.5), camera pulled back, so both
// sprayers are in frame with the water arc between them and the embers.
// Round 2: the round-1 still showed the embers OFF-frame left (their bearing is 15° left of the old look,
// outside the 24° horizontal fov) and warga2 cut off at the right edge — the three points (warga2,
// officer, embers) span 29° of bearing from the old camera. Pulled 5 m further back south-west so the
// span is ~15° and all three fit: warga2 right edge, officer centre-right, embers left.
const S13a = (f: number) => dolly([20, 2.2, -7], [28, 1.0, 3], pushK(f, 1113, 0.002), { fov: 46 });
const S13b = (f: number) => dolly([21, 1.8, -6], [27.9, 0.9, 2.5], pushK(f, 1120, 0.0025), { fov: 42 });
// shot 14: aerial pullback over charred land
// Batch 3 fix: the old high wide (y 26, look (36,0,10)) showed mostly GREEN savanna with a small char
// strip at the edge. Lower + closer, aimed at the char centre (33,0,6), so the grey-black ash fills the frame.
// Round 2: the round-1 still still had ~35% green across the top (the far side of the 20 m strip) and
// ~20% green at the bottom — lowered again (y 6/9, was 9/14) so the grazing angle stretches the 36 m
// char strip across most of the frame height.
const S14a = (f: number) => dolly([22, 6, -12], [31, 0, 7], pushK(f, 1227, 0.0018), { fov: 52 });
const S14b = (f: number) => dolly([28, 9, -14], [33, 0, 6], pushK(f, 1232, 0.0015), { fov: 52 });
// shot 15: ground-level tracking through charred trunks
// Batch 3 fix: the old cameras stood south of the char strip (z -4..-2.5), so the bottom 40% was green
// grass. The cameras now stand ON the widened char (z -2..-0.5) looking at the fallen branch + charred
// trunks, so the foreground is ash, not grass.
// Round 2: the round-1 still still had a GREEN tree line + green grass band across the top 40% — the
// camera looked NE across the strip (20 m) at the unburned savanna beyond it. Now it looks EAST, down
// the long axis of the 36 m strip, so ash fills the frame and the green is only a thin band at the far end.
// Round 3: raised + tilted down (camera y 2.0/1.8, look y 0.3/0.2 — was 1.3/1.1 and 0.8/0.7) so the
// ash fills ~60% of the frame instead of 45% and the green tree wall sits higher/smaller.
const S15a = (f: number) => dolly([16, 2.0, 2], [34, 0.3, 4], pushK(f, 1321, 0.002), { fov: 44 });
const S15b = (f: number) => dolly([20, 1.8, 3], [38, 0.2, 5], pushK(f, 1326, 0.002), { fov: 42 });
// shot 16: slow push-in on cooling embers
// Round 3: tilted down (look y 0.15/0.1, was 0.4/0.35; camera y 1.2/1.0, was 1.6/1.3) so the ash fills
// ~70% instead of 60% and the last smoke thread + sprout sit against ash, not green grass.
const S16a = (f: number) => dolly([30, 1.2, 0], [36, 0.15, 6], pushK(f, 1411, 0.002), { fov: 40 });
const S16b = (f: number) => dolly([32, 1.0, 1.5], [36, 0.1, 6], pushK(f, 1455, 0.0025), { fov: 36 });
// shot 17: push-in to the sprout in the ash (sprout at (34, 0, 4))
// Batch 3 fix: closer + narrower (fov 32/30, was 38/34) — the rebuilt sprout now fills ~30% of the frame.
// Round 2: the round-1 still had the sprout TOO big — the two leaves (0.45 m span) filled 82% of the
// frame width at 1.84 m and the right leaf was cut off. Pulled back to ~3.2-4.1 m so the sprout spans
// ~45% of the frame width with margins, and the grey ash + warm beam read around it.
const S17a = (f: number) => dolly([31.8, 0.9, 0.6], [34, 0.3, 4], pushK(f, 1499, 0.002), { fov: 34 });
const S17b = (f: number) => dolly([32.6, 0.8, 1.2], [34, 0.3, 4], pushK(f, 1506, 0.0025), { fov: 32 });
// shot 18: crane up from the sprout
// Batch 3 fix: the old B framing looked at (30,0,6) — 4 m west of the sprout — so the sprout drifted to
// the left edge (east is screen-left when looking north). Both framings now look AT the sprout (34,0,4);
// the crane rises less (y 4, was 12) so the sprout stays big and centred while the burn edge + green open up around it.
// Round 2: the round-1 still had the sprout at ~9% of frame height (6.6 m away, fov 44) — centred but
// tiny. B is now 3.1 m away (y 2.2, fov 40) so the sprout is ~22% tall and the glow halo reads around it.
const S18a = (f: number) => dolly([32, 2, 0], [34, 0.3, 4], pushK(f, 1620, 0.0018), { fov: 40 });
const S18b = (f: number) => dolly([32.8, 2.2, 2.0], [34, 0.2, 4], pushK(f, 1625, 0.0015), { fov: 40 });
// shot 19: wide hopeful sky over the savanna
// Batch 3 fix: tilted up (look y 2.5, camera y 6-7, was look 1 / camera 8-10) so the upper sky + the
// denser cloud ring fill the top 30% instead of flat beige.
const S19a = (f: number) => dolly([0, 6, -20], [10, 2.5, 10], pushK(f, 1710, 0.0015), { fov: 54 });
const S19b = (f: number) => dolly([-2, 7, -22], [8, 2.5, 10], pushK(f, 1715, 0.0015), { fov: 54 });

const CAMS: Record<number, Key[]> = {
  // round-2 rule: a glide key starts 20 f BEFORE the mid-shot still frame (dur 20), so the still
  // shows the intended second framing — the old keys started AT the still frame, so every still
  // showed the FIRST half's camera instead (S01 aerial, S07 wide, S10 wide, ...). Shot 4 keeps its hard cut.
  1: [{ f: 0, s: S1a }, { f: 30, dur: 15, s: S1b }],
  2: [{ f: 90, s: S2a }, { f: 115, dur: 20, s: S2b }],
  3: [{ f: 180, s: S3a }, { f: 205, dur: 20, s: S3b }],
  4: [{ f: 270, s: S4a }, { f: 315, cut: true, s: S4b }],
  5: [{ f: 360, s: S5a }, { f: 385, dur: 20, s: S5b }],
  6: [{ f: 450, s: S6a }, { f: 475, dur: 20, s: S6b }],
  7: [{ f: 540, s: S7a }, { f: 557, dur: 20, s: S7b }],
  8: [{ f: 614, s: S8a }, { f: 640, dur: 20, s: S8b }],
  9: [{ f: 705, s: S9a }, { f: 738, dur: 20, s: S9b }],
  10: [{ f: 812, s: S10a }, { f: 839, dur: 20, s: S10b }],
  11: [{ f: 906, s: S11a }, { f: 912, dur: 50, s: S11b }],
  12: [{ f: 1019, s: S12a }, { f: 1024, dur: 42, s: S12b }],
  13: [{ f: 1113, s: S13a }, { f: 1120, dur: 50, s: S13b }],
  14: [{ f: 1227, s: S14a }, { f: 1232, dur: 42, s: S14b }],
  15: [{ f: 1321, s: S15a }, { f: 1326, dur: 40, s: S15b }],
  16: [{ f: 1411, s: S16a }, { f: 1417, dur: 38, s: S16b }],
  17: [{ f: 1499, s: S17a }, { f: 1506, dur: 54, s: S17b }],
  18: [{ f: 1620, s: S18a }, { f: 1625, dur: 40, s: S18b }],
  19: [{ f: 1710, s: S19a }, { f: 1715, dur: 40, s: S19b }],
  // Batch 3: the shots 11-19 "b" keys above were written starting AT the mid-shot frame, so a
  // mid-shot still would have shown the FIRST framing. They now start at (mid - dur) so each
  // glide completes exactly at the mid-shot still frame — the same round-2 rule as shots 1-10.
};
export const camAt = (id: number, f: number): Cam => run(CAMS[id], f);
/** frame at which the current key's move has finished (for picking billboard views per key, not per frame) */
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

// ---------------- lens: depth of field ----------------
/** cInf = blur-disc radius in px at 1080x1920 for things at infinity; 0 = all sharp.
 *  DOF on close-ups only (shots 3, 4, 10, 11, 13, 16, 17); wides/aerials stay sharp. */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 0 },
  { f: 180, cInf: 10, focus: () => [2, 1.2, 3] }, // villager pointing
  { f: 270, cInf: 14, focus: () => [8, 0.5, 6] }, // fire CU
  { f: 315, cInf: 12, focus: () => [-2, 1.45, 2] }, // worried face CU
  { f: 360, cInf: 0 },
  { f: 812, cInf: 10, focus: () => [-33.4, 1.3, -11.3] }, // mother at the window
  { f: 906, cInf: 12, focus: () => [-33.3, 1.2, -11.3] }, // child face
  { f: 1019, cInf: 0 },
  { f: 1113, cInf: 10, focus: () => [30, 0.7, 4] }, // hose spray / embers
  { f: 1227, cInf: 0 },
  { f: 1411, cInf: 8, focus: () => [36, 0.35, 6] }, // cooling embers
  { f: 1499, cInf: 12, focus: () => [34, 0.25, 4] }, // sprout
  { f: 1620, cInf: 0 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};
export { T };
