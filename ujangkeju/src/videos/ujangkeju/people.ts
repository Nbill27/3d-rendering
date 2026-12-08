// CHARACTERS for UJANGKEJU DAN BAJU KDM: the people of the story, drawn from code.
// Ricks style (wowo 2026-12-07 07:32): big pale heads, thick black ink
// outline, small bodies, thin stickman limbs, minimal faces (two dot eyes,
// a small mouth, eyebrows), mostly still poses with expression and hand
// changes. Design space 600 x 1000, feet at y 975, like bodyFront in
// toon.ts, so a drawing fills ~85 percent of the canvas height and the
// cast.ts BODY billboard (600 x 1000 units, SU 0.00216) carries it at
// scale 1. Roles are story characters, never portraits of real people:
// the janda is a generic beautiful village widow (wowo's "goyounjung"
// is a design cue only, never a likeness or a photo).
// Fill colours stay below the BloomEffect luminance threshold 0.55
// (Trulek batch 4 lesson): pale skin and light blue are kept muted so
// nothing blooms into a glowing blob.
import { Pen } from "./toon";
import { CharPose, CharRole } from "./story";

type P2 = [number, number];

const INK = "#241726";
const SKIN_PALE = "#EFD9BE";
const SKIN_WARM = "#C98A5A";
const SKIN_TAN = "#D9A878";
const SHIRT_KDM = "#7A9AC0";
const SHIRT_KDM_DARK = "#1E2A44";
const PANTS_NAVY = "#2E3440";
const KEBAYA_PINK = "#B85A7A";
const SARONG_DARK = "#3A2A33";
const SHIRT_CHECK = "#8A6E3A";
const SARONG_BROWN = "#5A3A28";
const CAP_BROWN = "#5A4630";
const HAIR_DARK = "#1E1A24";
const HAIR_SHORT = "#20242A";
const EYE = "#141414";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const rad = (d: number) => (d * Math.PI) / 180;

export type RoleCfg = {
  skin: string; shirt: string; pants: string;
  hair: "short" | "long" | "cap"; kebaya?: boolean; check?: boolean;
};
export const ROLES: Record<CharRole, RoleCfg> = {
  // Ujangkeju: light blue KDM shirt (the story prop, "KDM" on the chest),
  // dark navy pants, sandals, short dark hair. Same outfit every shot.
  ujangkeju: { skin: SKIN_TAN, shirt: SHIRT_KDM, pants: PANTS_NAVY, hair: "short" },
  // Janda: long dark hair past the shoulders, soft pink kebaya, dark sarong.
  janda: { skin: SKIN_PALE, shirt: KEBAYA_PINK, pants: SARONG_DARK, hair: "long", kebaya: true },
  // Tetangga: brown cap, checkered shirt, brown sarong, bare feet.
  tetangga: { skin: SKIN_WARM, shirt: SHIRT_CHECK, pants: SARONG_BROWN, hair: "cap", check: true },
};

/** one dark eye with a white glint */
const eye = (p: Pen, x: number, y: number, r = 13) => {
  p.dot(x, y, r, EYE);
  p.dot(x - r * 0.35, y - r * 0.35, Math.round(r * 0.35), "#FFFFFF");
};

/** minimal face: two eyes, eyebrows, small mouth. expr shifts the brows. */
const face = (p: Pen, cx: number, cy: number, expr: "calm" | "raised" | "stern" | "smile" | "sad" | "shout" | "grumpy", lashes = false) => {
  eye(p, cx - 42, cy - 8);
  eye(p, cx + 42, cy - 8);
  if (lashes) {
    // two short lash lines on the outer corners.
    p.line([[cx - 58, cy - 22], [cx - 70, cy - 32]], INK, 6);
    p.line([[cx + 58, cy - 22], [cx + 70, cy - 32]], INK, 6);
  }
  const browY = expr === "raised" ? cy - 52 : expr === "stern" || expr === "grumpy" ? cy - 38 : expr === "sad" ? cy - 50 : cy - 46;
  // stern/grumpy: brows angle down toward the middle (angry).
  // sad: brows angle up toward the middle.
  const inner = expr === "stern" || expr === "grumpy" ? 10 : expr === "sad" ? -8 : 0;
  p.line([[cx - 66, browY - inner], [cx - 20, browY + inner]], INK, 10);
  p.line([[cx + 20, browY + inner], [cx + 66, browY - inner]], INK, 10);
  if (expr === "smile") p.arc(cx, cy + 34, 26, 14, 10, 170, 5);
  else if (expr === "shout") p.ell(cx, cy + 42, 20, 26, "#5A2018", 8);
  else if (expr === "sad") p.arc(cx, cy + 56, 22, 12, 190, 350, 8);
  else p.line([[cx - 18, cy + 36], [cx + 18, cy + 36]], INK, 8);
};

/** big pale head with hair. head centre (300, 210), rx 105, ry 125. */
const head = (p: Pen, cfg: RoleCfg, expr: "calm" | "raised" | "stern" | "smile" | "sad" | "shout" | "grumpy", tilt = 0) => {
  const cx = 300, cy = 210;
  if (cfg.hair === "long") {
    // long hair behind the head, down past the shoulders to y ~500.
    p.poly([[cx - 128, cy - 60], [cx - 132, cy + 240], [cx - 104, cy + 290], [cx + 104, cy + 290], [cx + 132, cy + 240], [cx + 128, cy - 60]], HAIR_DARK, 10);
  }
  p.ell(cx, cy, 105, 125, cfg.skin, 12);
  if (cfg.hair === "short") {
    // short dark hair: a cap on top of the head.
    p.ell(cx, cy - 78, 100, 55, HAIR_SHORT, 8, 180, 360);
  } else if (cfg.hair === "cap") {
    // brown cap with a small brim, grey-streaked hair at the sides.
    p.ell(cx, cy - 92, 104, 44, CAP_BROWN, 10);
    p.ell(cx, cy - 104, 58, 26, CAP_BROWN, 8);
    p.line([[cx - 104, cy - 60], [cx - 96, cy - 20]], "#8A8A8A", 6);
    p.line([[cx + 104, cy - 60], [cx + 96, cy - 20]], "#8A8A8A", 6);
  }
  face(p, cx, cy + tilt, expr, cfg.hair === "long");
  if (cfg.hair === "long") {
    // two front strands framing the face, over the shoulders.
    p.line([[cx - 108, cy - 40], [cx - 116, cy + 180]], HAIR_DARK, 16);
    p.line([[cx + 108, cy - 40], [cx + 116, cy + 180]], HAIR_DARK, 16);
  }
};

/** small torso: shoulders at y 340, waist at y 620. Returns the shoulder points. */
const torso = (p: Pen, cfg: RoleCfg): { l: P2; r: P2 } => {
  const pts: P2[] = [[212, 352], [388, 352], [402, 620], [198, 620]];
  p.poly(pts, cfg.shirt, 12);
  // cel shade: a soft dark crescent on the side away from the light.
  p.shadedFill(pts, cfg.shirt, "#C9C2B2", rad(200), 120);
  if (cfg.check) {
    // checkered shirt: a grid clipped to the torso.
    p.clip(pts, () => {
      for (let x = 212; x <= 402; x += 34) p.line([[x, 352], [x, 620]], "#5A4630", 4);
      for (let y = 352; y <= 620; y += 34) p.line([[198, y], [402, y]], "#5A4630", 4);
    });
  }
  if (cfg.kebaya) {
    // kebaya: a centre placket line and a small collar.
    p.line([[300, 352], [300, 620]], "#8A3A52", 6);
    p.poly([[268, 352], [332, 352], [300, 386]], "#8A3A52", 6);
  }
  return { l: [212, 360], r: [388, 360] };
};

/** the "KDM" chest text on Ujangkeju's shirt, drawn from code. */
const kdmText = (p: Pen) => {
  const g = p.g;
  g.save();
  g.font = "bold 46px sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = SHIRT_KDM_DARK;
  g.fillText("KDM", 300, 470);
  g.restore();
};

/** thin stickman legs. step 0..1: 0 = feet together, 1 = full stride. */
const legs = (p: Pen, cfg: RoleCfg, step: number, lean = 0) => {
  const hip: P2 = [300, 620];
  const s = step * 55;
  const lFoot: P2 = [300 - 42 - s, 975];
  const rFoot: P2 = [300 + 42 + s, 975];
  const lKnee: P2 = [lerp(hip[0], lFoot[0], 0.5) + lean, 800];
  const rKnee: P2 = [lerp(hip[0], rFoot[0], 0.5) + lean, 800];
  p.line([hip, lKnee, lFoot], cfg.pants, 20);
  p.line([hip, rKnee, rFoot], cfg.pants, 20);
  // shoes: small dark ellipses at the feet (sandals for Ujangkeju).
  p.ell(lFoot[0], lFoot[1] - 6, 26, 12, "#20242A", 6);
  p.ell(rFoot[0], rFoot[1] - 6, 26, 12, "#20242A", 6);
};

/** seated legs: knees bent, feet forward (fishing S07, porch S32). */
const legsSeated = (p: Pen, cfg: RoleCfg) => {
  const hip: P2 = [300, 640];
  p.line([hip, [220, 800], [190, 960]], cfg.pants, 20);
  p.line([hip, [380, 800], [410, 960]], cfg.pants, 20);
  p.ell(190, 954, 26, 12, "#20242A", 6);
  p.ell(410, 954, 26, 12, "#20242A", 6);
};

/** kneeling legs: one knee on the ground, one knee up (S23). */
const legsKneel = (p: Pen, cfg: RoleCfg) => {
  const hip: P2 = [300, 620];
  p.line([hip, [240, 800], [220, 960]], cfg.pants, 20);
  p.line([hip, [370, 760], [420, 975]], cfg.pants, 20);
  p.ell(220, 954, 26, 12, "#20242A", 6);
  p.ell(420, 969, 26, 12, "#20242A", 6);
};

/** one thin arm from a shoulder point to a hand point, with a hand dot. */
const arm = (p: Pen, from: P2, to: P2, skin: string, sleeve: string) => {
  const mid: P2 = [lerp(from[0], to[0], 0.55), lerp(from[1], to[1], 0.55)];
  p.line([from, mid, to], sleeve, 20);
  p.dot(to[0], to[1], 14, skin);
};

/** a phone in the hand: dark rounded rectangle with a light screen. */
const phone = (p: Pen, x: number, y: number, w = 54, h = 96) => {
  p.poly([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], "#20242A", 8);
  p.poly([[x - w / 2 + 6, y - h / 2 + 6], [x + w / 2 - 6, y - h / 2 + 6], [x + w / 2 - 6, y + h / 2 - 6], [x - w / 2 + 6, y + h / 2 - 6]], "#2E4A3A", 4);
};

/** a fishing rod in the hands, angled up to the right, with a line. */
const rod = (p: Pen, x: number, y: number) => {
  p.line([[x - 60, y + 60], [x + 120, y - 160]], "#5A4630", 10);
  p.line([[x + 120, y - 160], [x + 150, y + 40]], INK, 3);
};

/** one person: role + pose + phase. Design space 600 x 1000, feet y 975.
 *  phase 0..1 drives walk steps (legs) and the wise-hand raise. */
export const drawPerson = (p: Pen, role: CharRole, pose: CharPose, phase = 0) => {
  const cfg = ROLES[role];
  const step = pose === "walk" || pose === "trudge" ? Math.round(phase * 4) % 2 : 0;
  const lean = pose === "trudge" ? -14 : 0;
  const expr = pose === "ngambek" ? "grumpy" : pose === "shout" ? "shout" : pose === "wise" ? "smile" : pose === "proud" ? "smile" : pose === "trudge" ? "sad" : pose === "peek" ? "raised" : pose === "smile" || pose === "wedding" || pose === "porch" ? "smile" : pose === "hangup" ? "calm" : "calm";
  const seated = pose === "fish" || pose === "porch";
  // legs first (behind the torso), then torso, then head, then arms.
  if (pose === "kneel") legsKneel(p, cfg);
  else if (seated) legsSeated(p, cfg);
  else legs(p, cfg, step, lean);
  const sh = torso(p, cfg);
  if (role === "ujangkeju") kdmText(p);
  head(p, cfg, expr, pose === "tap" ? 16 : pose === "peek" ? -10 : pose === "smile" ? -8 : 0);
  const skin = cfg.skin, sleeve = cfg.shirt;
  switch (pose) {
    case "ngambek": {
      // arms crossed over the chest.
      p.line([sh.l, [360, 470], [420, 450]], sleeve, 20);
      p.dot(420, 450, 14, skin);
      p.line([sh.r, [240, 500], [180, 480]], sleeve, 20);
      p.dot(180, 480, 14, skin);
      break;
    }
    case "phone": {
      // right arm up, phone at the ear.
      phone(p, 452, 250);
      arm(p, sh.r, [430, 300], skin, sleeve);
      arm(p, sh.l, [196, 520], skin, sleeve);
      break;
    }
    case "shout": {
      // right arm up with the finger pointing, phone in the left hand at the ear.
      phone(p, 170, 250);
      arm(p, sh.l, [190, 300], skin, sleeve);
      const elbow: P2 = [430, 280];
      const hand: P2 = [462, 190];
      arm(p, sh.r, elbow, skin, sleeve);
      p.line([elbow, hand], skin, 18);
      p.line([[hand[0], hand[1]], [hand[0], hand[1] - 34]], skin, 10);
      break;
    }
    case "proud": {
      // both thumbs hooked in the shirt, chest out, big smile.
      arm(p, sh.l, [250, 460], skin, sleeve);
      arm(p, sh.r, [350, 460], skin, sleeve);
      break;
    }
    case "fish": {
      // sitting on the bank, both hands on the rod, rod angled to the water.
      rod(p, 330, 560);
      arm(p, sh.l, [270, 560], skin, sleeve);
      arm(p, sh.r, [390, 560], skin, sleeve);
      break;
    }
    case "tap": {
      // head down, both hands holding the phone at chest height.
      phone(p, 300, 520);
      arm(p, sh.l, [250, 520], skin, sleeve);
      arm(p, sh.r, [350, 520], skin, sleeve);
      break;
    }
    case "peek": {
      // leaning in toward the phone, one hand shading the eyes.
      arm(p, sh.r, [430, 300], skin, sleeve);
      p.line([[430, 300], [452, 240]], skin, 14);
      arm(p, sh.l, [196, 520], skin, sleeve);
      break;
    }
    case "wise": {
      // right hand rises palm-out with the wise voice (phase 0 = down, 1 = up).
      const elbow: P2 = [lerp(404, 430, phase), lerp(540, 300, phase)];
      const hand: P2 = [lerp(404, 462, phase), lerp(540, 210, phase)];
      arm(p, sh.r, elbow, skin, sleeve);
      p.line([elbow, hand], skin, 18);
      p.ell(hand[0], hand[1], 18, 22, skin, 6);
      arm(p, sh.l, [196, 520], skin, sleeve);
      break;
    }
    case "hangup": {
      // phone lowering from the ear to the chest, face already bored.
      phone(p, 420, 420);
      arm(p, sh.r, [400, 440], skin, sleeve);
      arm(p, sh.l, [196, 540], skin, sleeve);
      break;
    }
    case "foto": {
      // both hands holding the phone up at eye level, photographing.
      phone(p, 300, 300, 60, 104);
      arm(p, sh.l, [250, 320], skin, sleeve);
      arm(p, sh.r, [350, 320], skin, sleeve);
      break;
    }
    case "pockets": {
      // hands in the pockets, shrug: shoulders up, arms down-in.
      arm(p, sh.l, [250, 600], skin, sleeve);
      arm(p, sh.r, [350, 600], skin, sleeve);
      break;
    }
    case "kneel": {
      // one knee down, right hand out toward the janda.
      arm(p, sh.r, [470, 430], skin, sleeve);
      p.ell(484, 424, 22, 10, skin, 6);
      arm(p, sh.l, [200, 520], skin, sleeve);
      break;
    }
    case "wedding": {
      // standing, one hand out holding the partner's hand.
      arm(p, sh.r, [470, 470], skin, sleeve);
      arm(p, sh.l, [196, 540], skin, sleeve);
      break;
    }
    case "porch": {
      // sitting relaxed on the porch steps, arms resting on the knees.
      arm(p, sh.l, [240, 640], skin, sleeve);
      arm(p, sh.r, [360, 640], skin, sleeve);
      break;
    }
    case "point": {
      // right arm out pointing (at the phone, then at the house in S34).
      arm(p, sh.r, [480, 430], skin, sleeve);
      p.line([[480, 430], [520, 430]], skin, 14);
      arm(p, sh.l, [196, 540], skin, sleeve);
      break;
    }
    case "ask": {
      // right arm out to the side, palm up, inviting.
      arm(p, sh.r, [478, 430], skin, sleeve);
      p.ell(492, 424, 22, 10, skin, 6);
      arm(p, sh.l, [196, 520], skin, sleeve);
      break;
    }
    case "walk":
    case "trudge": {
      // arms swing opposite the legs.
      const sw = step === 0 ? 1 : -1;
      arm(p, sh.l, [200 - 14 * sw, 500], skin, sleeve);
      arm(p, sh.r, [400 + 14 * sw, 500], skin, sleeve);
      break;
    }
    default: {
      // stand / smile / idle: arms relaxed at the sides (janda: hands together).
      if (role === "janda") {
        arm(p, sh.l, [270, 560], skin, sleeve);
        arm(p, sh.r, [330, 560], skin, sleeve);
      } else {
        arm(p, sh.l, [196, 540], skin, sleeve);
        arm(p, sh.r, [404, 540], skin, sleeve);
      }
      break;
    }
  }
};
