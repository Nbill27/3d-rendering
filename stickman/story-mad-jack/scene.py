# Mad Jack Churchill, LONG-FORM 16:9 landscape (1920x1080), ~5 min.
# Kit v3 art look adapted: resolution overridden to landscape; vertical FOV
# unchanged so people keep Short-format size, sets dressed wide for 16:9.
# History Rush extras: year-and-place label boards per chapter, two map
# shots, real PD photo frame (IWM H 14597).
from studio import *
from mathutils import Matrix
from studio import _constant
import bpy as _bpy
_bpy.context.scene.render.resolution_x = 1920
_bpy.context.scene.render.resolution_y = 1080

SHORE = V(0, 0, 0)
TOWN = V(1000, 0, 0)
FIELD = V(0, 1000, 0)
CAMP = V(1000, 1000, 0)
RIVER = V(-1000, 0, 0)
MAPS = V(0, -1000, 0)
PHOTO = V(1000, -1000, 0)
Z = 0.06
use_painted(True)
OPTS["toon"] = True
OPTS["house_extras"] = True
OPTS["win_glow"], OPTS["win_col"] = 1.3, "#ffbf70"
use_v3_look(patch=0.1)
ink_comp()
haze(0.3, start=14, depth=130, falloff="LINEAR"); haze_reach(400)
OPTS["paint_drawn"] = 0.5
OPTS["win_dress"] = 2
OPTS["head_warm"] = True; OPTS["ink_grow"] = 11; OPTS["head_shade"] = 0.7
OPTS["paint_cobble"] = "stones"; OPTS["brick_k"] = 1.7
OPTS["art_calm"] = {"brick": (0.62, 0.74), "cobble": (0.66, 0.85, 1.12)}
OPTS["art_swap"] = {"coat_stand": ("coat_stand_b", 0.9), "drum": "drum_b", "dog": "dog_b"}
OPTS["art_blob"] = 0.6; OPTS["art_blob_len"] = 0.95
use_art(sheets={"brick": ("brick_wall", 2.9), "cobble": ("cobble_ground", 1.7)}, round=2)
PAD = 6 / FPS

def _n(w):
    return "".join(ch for ch in w.lower() if ch.isalnum())

def W(i, word, k=1):
    hits = [w for w in T.words if w["line"] == i and w["n"] == _n(word)]
    if len(hits) < k:
        raise KeyError(f"'{word}' #{k} not in line {i}: {[w['w'] for w in T.words if w['line'] == i]}")
    return hits[k - 1]["s"]

def L(i):
    return T.line(i)[0]

def ct(t):
    return round(t * FPS) / FPS

def on_cut(t):
    return ct(t) - 0.005

def window_vis(c, t_on=None, t_off=None, props=()):
    on = on_cut(t_on) - PAD if (t_on is not None and t_on > 0) else None
    off = None if t_off is None else on_cut(t_off) + PAD
    if on is not None:
        c.show(on)
    if off is not None:
        c.hide(off)
    for p in props:
        if p is not None:
            show_at(p, on, off)

def label_board(O, x, y, line1, line2, t_on, t_off, w=7.4, ts=1.15, zoff=0.0):
    parts = [box((w, 0.1, 1.5), O + V(x, y, 0.6 + zoff), M("#2b2620", "planks", scale=0.4), bevel=0.02, name="label_board"),
             box((w + 0.16, 0.12, 0.1), O + V(x, y, 2.07 + zoff), M("#d9ac3c", "gold"), bevel=0.01, name="label_trim"),
             text3d(line1, O + V(x, y - 0.07, 1.72 + zoff), size=0.34 * ts, mat=M("#f4ecd8", emit=0.25), depth=0.008, name="label_l1"),
             text3d(line2, O + V(x, y - 0.07, 1.18 + zoff), size=0.24 * ts, mat=M("#e8c46a", emit=0.2), depth=0.008, name="label_l2")]
    for sx in (-w * 0.38, w * 0.38):
        parts.append(box((0.12, 0.12, 1.4 + zoff), O + V(x + sx, y + 0.05, 0), M("#3b2a1e", "wood"), name="label_post"))
    g = group(parts, "label_board")
    show_at(g, on_cut(t_on) - PAD, on_cut(t_off) + PAD)
    return g

GOLD = M("#d9ac3c", "gold"); PAPER = M("#f2ecdc")
RWOOD = M("#6b4423", "wood", scale=0.3)
MUD = M("#5d4a36", "dirt", scale=1.2)
DARK = M("#2a2c31", "metal", rough=0.4)
STEEL = M("#9aa4ae", "metal", rough=0.3, emit=0.15)
SAND = M("#d9c49a", "sand", scale=1.2)
GRASSM = M("#6a8a4a", "grass", scale=1.2)
WATERM = M("#3a7ca8", "water")
ROCKM = M("#8a8578", "stone", scale=1.0)

def plain_crate(at, s=0.7, rot=0):
    return box((s, s, s * 0.8), at, M("#b98a5a", "planks", scale=0.5), bevel=0.02, rot=(0, 0, rot), name="plain_crate")

# ---- hero props, built from shapes (pack has none of these) ----
def sword(at, tilt=18):
    a = math.radians(tilt)
    dx = math.sin(a)
    parts = [box((0.15, 0.05, 1.3), at + V(dx*0.15, 0, 0.48), STEEL, bevel=0.01, name="sword_blade"),
             ball(0.2, at + V(0, 0, 0.48), GOLD, squash=(1, 0.55, 1), seg=14, name="sword_basket"),
             cyl(0.04, 0.3, at + V(0, 0, 0.16), M("#3b2a1e", "wood"), seg=10, name="sword_grip")]
    return group(parts, "sword")

def bow(at):
    pts = [at + V(0.34 * math.sin(a), 0, 0.85 * math.cos(a)) for a in
           [math.radians(x) for x in (-78, -52, -26, 0, 26, 52, 78)]]
    parts = [tube(pts, 0.028, RWOOD, name="bow_limb"),
             tube([pts[0], pts[-1]], 0.008, M("#e8e0cc"), name="bow_string")]
    return group(parts, "bow")

def pipes(at):
    parts = [ball(0.3, at + V(0, 0, 0.9), M("#7a3a2e", "fabric"), squash=(1.15, 0.8, 0.95), seg=16, name="pipe_bag"),
             cyl(0.045, 1.15, at + V(-0.24, 0, 1.05), RWOOD, seg=10, name="pipe_drone1"),
             cyl(0.045, 0.95, at + V(-0.06, 0, 1.05), RWOOD, seg=10, name="pipe_drone2"),
             cyl(0.04, 0.75, at + V(0.12, 0, 1.05), RWOOD, seg=10, name="pipe_drone3"),
             cyl(0.035, 0.55, at + V(0.34, -0.05, 0.4), RWOOD, seg=10, name="pipe_chanter")]
    for dx, dz in ((-0.24, 2.22), (-0.06, 2.02), (0.12, 1.82)):
        parts.append(ball(0.055, at + V(dx, 0, dz), GOLD, seg=10, name="pipe_top"))
    return group(parts, "bagpipes")

def landing_craft(at, name="craft"):
    parts = [box((3.4, 5.2, 1.15), at + V(0, 0, 0.35), M("#5a6650", "metal", rough=0.6), bevel=0.04, name=name + "_hull"),
             box((3.5, 0.18, 0.5), at + V(0, 2.55, 1.15), M("#4a5544", "metal", rough=0.6), bevel=0.02, name=name + "_stern")]
    return group(parts, name)

def cart(at, name="cart"):
    parts = [box((1.7, 1.05, 0.16), at + V(0, 0, 0.72), M("#b98a5a", "planks", scale=0.4), bevel=0.02, name=name + "_bed"),
             box((1.7, 0.1, 0.42), at + V(0, -0.5, 0.95), RWOOD, bevel=0.01, name=name + "_side"),
             box((1.7, 0.1, 0.42), at + V(0, 0.5, 0.95), RWOOD, bevel=0.01, name=name + "_side2")]
    for sx in (-0.72, 0.72):
        parts.append(ball(0.42, at + V(sx, 0, 0.42), RWOOD, squash=(0.22, 1, 1), seg=18, name=name + "_wheel"))
    for sx in (-0.55, 0.55):
        parts.append(cyl(0.04, 1.3, at + V(sx, -1.05, 0.55), RWOOD, axis="Y", seg=8, name=name + "_shaft"))
    return group(parts, name)

def mortar(at, name="mortar"):
    return group([cyl(0.09, 1.05, at + V(0, 0, 0.42), DARK, seg=14, name=name + "_tube"),
                  box((0.62, 0.62, 0.08), at + V(0, 0, 0.04), DARK, bevel=0.01, name=name + "_base")], name)

def row(O, names, spots, t_on, t_off, expr="neutral", react=()):
    out = []
    for nm, (x, y, fc) in zip(names, spots):
        c = char(nm, O + V(x*0.7, y+0.9, Z), face=fc, expr=expr)
        c.bounce(t_on + 0.3, t_off, amp=0.012, hz=3.2)
        for tt, ex in react:
            c.expr(tt, ex)
        window_vis(c, t_on, t_off)
        out.append(c)
    return out

def jack(O, x, y, t_on, t_off, expr="grin", gesture=None, face=1, walk_to=None, props=(), say=False):
    c = char("jack", O + V(x, y, Z), face=face, expr=expr)
    if walk_to is not None:
        c.walk(t_on, t_off, O + V(walk_to[0], walk_to[1], Z))
    if gesture:
        c.gesture(t_on + 0.15, t_off, gesture)
    if say:
        c.say(t_on, t_off)
    window_vis(c, t_on, t_off, props=props)
    return c

def wide_dress(O, seed=1, ground="grass"):
    scatter(O + V(0, -9, 0), size=(44, 4), n=90, seed=seed)
    art_scatter(("tuft_a", "weed"), O + V(-12, -4, Z), size=(20, 5), n=26, h=(0.18, 0.34), seed=seed + 1)
    art_scatter(("tuft_a", "weed"), O + V(12, -4, Z), size=(20, 5), n=26, h=(0.18, 0.34), seed=seed + 2)
    art_scatter(("tuft_a", "tuft_flowers"), O + V(0, 1, Z), size=(34, 6), n=30, h=(0.16, 0.3), seed=seed + 3)

# ================================================================= SHORE
terrain(SHORE, size=(220, 220), hills=0.3, seed=3)
box((70, 26, 0.06), SHORE + V(0, -4, 0), SAND, bevel=0, name="beach")
box((90, 34, 0.1), SHORE + V(0, 24, -0.04), WATERM, bevel=0, name="sea")
for k in range(9):
    ball(0.55, SHORE + V(-26 + k * 6.5, 8.6 + (k % 2) * 0.8, 0.02), M("#eef4f6", "water"),
         squash=(2.6, 0.7, 0.16), seg=14, name="foam")
landing_craft(SHORE + V(-4.5, 6.2, Z), "craft_a")
landing_craft(SHORE + V(6.5, 8.5, Z), "craft_b")
for (x, y, w, h, sd) in ((-21, 13, 7, 4.2, 21), (-13.5, 15, 6.5, 3.8, 22), (14, 14, 7, 4.4, 23),
                         (21.5, 12.5, 6.5, 3.6, 24), (-27, 11, 6, 3.4, 25), (27.5, 11, 6, 3.8, 26)):
    house(SHORE + V(x, y, 0), w=w, d=4.5, h=h, wall="#c9b48a", roof=PAL["roof_slate"], seed=sd, floors=2)
for x in (-17, -9, 10, 18, -24, 24):
    tree(SHORE + V(x, 10.5, Z), kind="pine", h=6.5, seed=int(abs(x * 2)))
for k in range(6):
    art_card("sandbags", SHORE + V(-20 + k * 8.0, 4.6, Z), w=2.8, billboard=True, depth=0.6)
plain_crate(SHORE + V(-9.5, -5.6, Z), s=0.85, rot=10); plain_crate(SHORE + V(9.8, -5.8, Z), s=0.8, rot=-6)
plain_crate(SHORE + V(11, -4.9, Z), s=0.65, rot=-8)
art_card("sack", SHORE + V(-11, -5.2, Z), h=0.7, billboard=True, depth=0.4)
art_backdrop("far_trees", SHORE, yaw=90, dist=170, width=260, z=-1.0)
mountains(SHORE, n=12, dist=(360, 500), h=(70, 140), seed=5)
toon_clouds(SHORE, seed=6)
wide_dress(SHORE, seed=10)
label_board(SHORE, -4.2, 3.4, "1941", "VAAGSO, NORWAY", L(18), L(21), zoff=1.1)
label_board(SHORE, -4.2, 3.4, "1943", "CATANIA, SICILY", L(26), L(29), zoff=1.1)

# hook + name + no relation (SHORE)
jack(SHORE, -1.2, -3.8, 0.0, L(1), expr="grin", gesture="raise",
     props=[pipes(SHORE + V(-1.85, -3.95, Z)), sword(SHORE + V(-0.45, -3.95, Z + 0.55))])
row(SHORE, ["british_01", "british_02", "british_03", "british_04"],
    [(-4.4, -4.4, 1), (-3.2, -5.4, 1), (2.4, -5.2, -1), (3.8, -4.2, -1)], 0.0, L(1), expr="happy")
jack(SHORE, 0, -2.6, L(1), L(3), expr="grin", gesture="point",
     props=[sword(SHORE + V(0.72, -2.75, Z + 0.55)), bow(SHORE + V(-0.95, -2.7, Z + 0.85))])
row(SHORE, ["british_05", "british_06"], [(-3.4, -4.2, 1), (3.4, -4.2, -1)], L(1), L(3), expr="happy")

# Vaagso chapter
jack(SHORE, -4.5, 3.4, L(18), L(20), expr="determined", gesture="point",
     props=[pipes(SHORE + V(-5.05, 3.25, Z))])
row(SHORE, ["british_01", "british_02", "british_03", "british_04", "british_05", "british_06"],
    [(-7.6, 2.6, 1), (-6.2, 1.8, 1), (-2.6, 2.4, 1), (3.2, 2.2, -1), (5.0, 3.0, -1), (7.0, 2.0, -1)],
    L(18), L(20), expr="determined")
row(SHORE, ["germans_01", "germans_02", "germans_03"],
    [(-9.5, -1.5, 1), (9.5, -1.5, -1), (11.5, -3.0, -1)], L(20), L(21), expr="worried")
jack(SHORE, -3.2, 0.6, L(20), L(21), expr="determined", gesture="point")
jack(SHORE, -2.2, 1.6, L(21), L(22), expr="grin", gesture="raise", walk_to=(-1.2, -1.8),
     props=[pipes(SHORE + V(-2.75, 1.45, Z))])
row(SHORE, ["british_01", "british_02", "british_03", "british_04"],
    [(-5.8, 0.8, 1), (-4.4, -0.4, 1), (2.8, -0.6, -1), (4.6, 0.6, -1)], L(21), L(23), expr="determined")
jack(SHORE, 0, -2.4, L(22), L(24), expr="determined", gesture="fist",
     props=[sword(SHORE + V(0.75, -2.55, Z + 0.75), tilt=32)])
row(SHORE, ["germans_01", "germans_02", "germans_03", "germans_04"],
    [(-6.8, -3.8, 1), (-5.2, -4.8, 1), (5.4, -4.6, -1), (7.0, -3.6, -1)], L(23), L(25), expr="shocked")
jack(SHORE, 0, -2.6, L(24), L(26), expr="grin", gesture="salute",
     props=[sword(SHORE + V(0.72, -2.75, Z + 0.55)), pipes(SHORE + V(-0.62, -2.75, Z))])
# Sicily landing
jack(SHORE, -1.4, 0.8, L(26), L(29), expr="grin", gesture="raise", walk_to=(-0.6, -2.2),
     props=[sword(SHORE + V(-0.65, 0.65, Z + 0.55)), bow(SHORE + V(-2.35, 0.7, Z + 0.85)),
            pipes(SHORE + V(-2.0, 0.6, Z))])
row(SHORE, ["british_01", "british_02", "british_03", "british_04", "british_05", "british_06"],
    [(-6.4, -1.2, 1), (-4.8, -2.6, 1), (-3.2, -3.8, 1), (3.0, -3.6, -1), (4.8, -2.4, -1), (6.6, -1.0, -1)],
    L(26), L(30), expr="happy")
jack(SHORE, 0, -2.6, L(29), L(30), expr="grin", gesture="point",
     props=[sword(SHORE + V(0.72, -2.75, Z + 0.55))])

# ================================================================= TOWN
terrain(TOWN, size=(220, 220), hills=0.3, seed=31)
box((76, 34, 0.06), TOWN + V(0, -2, 0), M("#9a8a72", "cobble", scale=1.0), bevel=0, name="town_square")
for (x, y, w, h, sd, wall) in ((-26, 13, 8, 5.0, 31, "#c9b48a"), (-17, 14.5, 7.5, 4.4, 32, "#d9c7a5"),
                               (-8.5, 13.5, 7, 5.4, 33, "#b8a888"), (0, 15, 8.5, 6.2, 34, "#cbb490"),
                               (9, 13.5, 7, 4.6, 35, "#d9c7a5"), (17.5, 14.5, 7.5, 5.2, 36, "#c9b48a"),
                               (26, 13, 8, 4.4, 37, "#b8a888")):
    house(TOWN + V(x, y, 0), w=w, d=5, h=h, wall=wall, roof=PAL["roof_red"], seed=sd, floors=2)
for x in (-21, -12, 13, 22, -30, 30):
    tree(TOWN + V(x, 9.5, Z), kind="pine", h=6.0, seed=int(abs(x * 3)))
for x in (-14, -6, 6, 14):
    lamp_post(TOWN + V(x, 6.5, Z), lit=False)
plain_crate(TOWN + V(-10.5, -5.8, Z), s=0.9, rot=8); plain_crate(TOWN + V(10.8, -6.0, Z), s=0.8, rot=6)
plain_crate(TOWN + V(12.2, -5.0, Z), s=0.7, rot=-10)
art_card("sack", TOWN + V(-12.2, -5.4, Z), h=0.75, billboard=True, depth=0.4)
art_card("market_stall", TOWN + V(-17, 3.5, Z), h=3.2, billboard=True, depth=0.8)
art_card("market_stall", TOWN + V(17, 3.5, Z), h=3.2, billboard=True, depth=0.8)
art_backdrop("far_town", TOWN, yaw=90, dist=175, width=270, z=-1.0)
mountains(TOWN, n=12, dist=(360, 500), h=(70, 140), seed=32)
toon_clouds(TOWN, seed=33)
wide_dress(TOWN, seed=20)
label_board(TOWN, -4.2, 3.8, "1906", "COLOMBO, CEYLON", L(3), L(5), zoff=1.2)
label_board(TOWN, -4.2, 3.8, "1943", "SALERNO, ITALY", L(30), L(32), zoff=1.2)
label_board(TOWN, -4.2, 3.8, "1948", "PALESTINE", L(75), L(76), zoff=1.2)

# early life
jack(TOWN, 0, -2.6, L(3), L(5), expr="happy", gesture="wave")
row(TOWN, ["crowd_01", "crowd_02", "crowd_03", "crowd_04"],
    [(-5.2, -4.0, 1), (-3.6, -5.0, 1), (3.8, -5.0, -1), (5.4, -4.0, -1)], L(3), L(6), expr="happy")
jack(TOWN, -1.2, -2.6, L(5), L(7), expr="grin", gesture="raise",
     props=[pipes(TOWN + V(-1.75, -2.75, Z))])
row(TOWN, ["british_01", "british_02"], [(2.8, -3.8, -1), (4.6, -4.8, -1)], L(5), L(7), expr="happy")
jack(TOWN, 0, -2.6, L(7), L(8), expr="grin", gesture="raise",
     props=[pipes(TOWN + V(-0.58, -2.75, Z))])
row(TOWN, ["crowd_05", "crowd_06", "crowd_07", "crowd_08"],
    [(-5.6, -4.2, 1), (-3.8, -5.2, 1), (4.0, -5.2, -1), (5.8, -4.2, -1)], L(7), L(9), expr="happy",
    react=[(L(7) + 0.4, "grin")])
jack(TOWN, 0, -2.6, L(8), L(10), expr="determined", gesture="point",
     props=[bow(TOWN + V(-0.95, -2.7, Z + 0.85))])
jack(TOWN, 0, -2.6, L(10), L(12), expr="grin", gesture="fist", say=True,
     props=[sword(TOWN + V(0.72, -2.75, Z + 0.65), tilt=24), bow(TOWN + V(-0.95, -2.7, Z + 0.85)),
            pipes(TOWN + V(-0.6, -2.8, Z))])
# Salerno
jack(TOWN, -1.4, -2.6, L(30), L(32), expr="determined", gesture="point",
     props=[sword(TOWN + V(-0.68, -2.75, Z + 0.55))])
row(TOWN, ["british_01", "british_02", "british_03"],
    [(2.6, -4.0, -1), (4.4, -5.0, -1), (6.2, -4.0, -1)], L(30), L(32), expr="determined")
_corp = char("corporal", TOWN + V(1.5, -3.2, Z), face=-1, expr="determined")
_corp.gesture(L(32) + 0.2, L(33), "point"); window_vis(_corp, L(32), L(36))
jack(TOWN, -1.6, -2.4, L(32), L(33), expr="determined", gesture="point", walk_to=(-0.4, -3.0),
     props=[sword(TOWN + V(-0.88, -2.55, Z + 0.55))])
row(TOWN, ["germans_01", "germans_02", "germans_03", "germans_04", "germans_05", "germans_06"],
    [(-7.2, -3.6, 1), (-5.6, -4.8, 1), (-4.0, -3.6, 1), (4.2, -3.6, -1), (5.8, -4.8, -1), (7.4, -3.6, -1)],
    L(33), L(38), expr="shocked")
_mo = mortar(TOWN + V(3.1, -2.2, Z)); show_at(_mo, on_cut(L(33)) - PAD, on_cut(L(36)) + PAD)
jack(TOWN, 0, -2.6, L(33), L(34), expr="determined", gesture="fist",
     props=[sword(TOWN + V(0.72, -2.75, Z + 0.7), tilt=30)])
jack(TOWN, -3.4, -2.8, L(34), L(38), expr="grin", gesture="point", walk_to=(-2.2, -3.2),
     props=[sword(TOWN + V(-2.68, -2.95, Z + 0.55))])
_ct1 = cart(TOWN + V(3.4, -0.8, Z), "cart_a"); show_at(_ct1, on_cut(L(35)) - PAD, on_cut(L(38)) + PAD)
_ct2 = cart(TOWN + V(7.2, -1.8, Z), "cart_b"); show_at(_ct2, on_cut(L(35)) - PAD, on_cut(L(38)) + PAD)
jack(TOWN, 0, -2.6, L(38), L(39), expr="grin", gesture="salute",
     props=[sword(TOWN + V(0.72, -2.75, Z + 0.55))])
row(TOWN, ["british_01", "british_02", "british_03", "british_04"],
    [(-5.4, -4.2, 1), (-3.8, -5.2, 1), (4.0, -5.2, -1), (5.6, -4.2, -1)], L(38), L(40), expr="happy")
jack(TOWN, -2.6, -2.6, L(39), L(40), expr="worried", gesture="scratch", walk_to=(-1.2, -3.0))
_am = char("american", TOWN + V(3.2, -3.2, Z), face=-1, expr="worried")
_am.gesture(L(40) + 0.2, L(42), "shrug"); window_vis(_am, L(40), L(42))
row(TOWN, ["british_05", "british_06"], [(5.2, -4.4, -1), (6.8, -3.6, -1)], L(40), L(42), expr="worried")
jack(TOWN, -0.6, -2.6, L(40), L(43), expr="grin", gesture="point",
     props=[sword(TOWN + V(0.12, -2.75, Z + 0.55))])
# Palestine + medals + ending town
jack(TOWN, 0, -2.6, L(75), L(76), expr="determined", gesture="point",
     props=[sword(TOWN + V(0.72, -2.75, Z + 0.55))])
row(TOWN, ["british_01", "british_02", "british_03", "british_04"],
    [(-5.4, -4.2, 1), (-3.8, -5.2, 1), (4.0, -5.2, -1), (5.6, -4.2, -1)], L(75), L(76), expr="determined")
jack(TOWN, 0, -2.6, L(80), L(82), expr="happy", gesture="salute",
     props=[sword(TOWN + V(0.72, -2.75, Z + 0.55)), bow(TOWN + V(-0.95, -2.7, Z + 0.85)),
            pipes(TOWN + V(-0.6, -2.8, Z))])
row(TOWN, ["british_01", "british_02", "germans_01", "germans_02"],
    [(-5.6, -4.2, 1), (-3.9, -5.2, 1), (4.1, -5.2, -1), (5.8, -4.2, -1)], L(81), T.dur, expr="happy")
jack(TOWN, 0, -2.6, L(82), T.dur, expr="grin", gesture="raise",
     props=[sword(TOWN + V(0.72, -2.75, Z + 0.7), tilt=26), bow(TOWN + V(-0.95, -2.7, Z + 0.85)),
            pipes(TOWN + V(-0.6, -2.8, Z))])

# ================================================================= FIELD
terrain(FIELD, size=(220, 220), hills=0.45, seed=41)
box((80, 36, 0.06), FIELD + V(0, -2, 0), GRASSM, bevel=0, name="field_ground")
for (x, y, r) in ((-14, 6, 3.2), (12, 8, 3.8), (-24, 10, 4.2), (24, 11, 4.0), (0, 13, 3.4)):
    ball(r, FIELD + V(x, y, -r * 0.72), ROCKM, squash=(1.5, 1, 0.55), seg=18, name="rock_hill")
for x in (-20, -13, -6, 7, 14, 21, -27, 27):
    tree(FIELD + V(x, 9.5, Z), kind="pine", h=7.0, seed=int(abs(x * 2)))
for k in range(7):
    art_card("sandbags", FIELD + V(-21 + k * 7.0, 4.8, Z), w=2.8, billboard=True, depth=0.6)
for (x, y) in ((-9, -5.6), (9.5, -5.8), (-12, -4.6)):
    plain_crate(FIELD + V(x, y, Z), s=0.85, rot=8)
plain_crate(FIELD + V(12, -5.0, Z), s=0.8, rot=-6)
art_backdrop("far_trees", FIELD, yaw=90, dist=175, width=270, z=-1.0)
mountains(FIELD, n=12, dist=(360, 500), h=(80, 150), seed=42)
toon_clouds(FIELD, seed=43)
wide_dress(FIELD, seed=30)
label_board(FIELD, -4.2, 3.4, "1940", "FRANCE, NEAR DUNKIRK", L(12), L(14), zoff=1.2)
label_board(FIELD, -4.2, 3.4, "1944", "BRAC, YUGOSLAVIA", L(45), L(47), zoff=1.2)
label_board(FIELD, -4.2, 3.4, "1945", "TOWARD BURMA", L(70), L(72), zoff=1.2)

# France
jack(FIELD, -1.4, -2.6, L(12), L(14), expr="determined", gesture="point",
     props=[bow(FIELD + V(-2.35, -2.7, Z + 0.85))])
row(FIELD, ["british_01", "british_02", "british_03"],
    [(2.8, -4.2, -1), (4.6, -5.2, -1), (6.4, -4.2, -1)], L(12), L(14), expr="determined")
row(FIELD, ["germans_01", "germans_02"], [(-6.4, -4.4, 1), (-8.2, -3.4, 1)], L(13), L(15), expr="worried")
jack(FIELD, 0, -2.6, L(14), L(16), expr="sad", gesture="shrug")
def lorry(at):
    """1940s military truck from shapes: canvas bed with hoops, cab, disc wheels.
    Every part is in the group so show_at hides the wheels too (loose wheels
    previously stayed visible as black balls in every FIELD shot)."""
    olive = M("#55624c", "metal", rough=0.55); canvas = M("#767a5c", "fabric", rough=0.85)
    dark = M("#23262b", "metal", rough=0.5); glass = M("#bcd6e2", "glass", emit=0.25)
    parts = [box((5.4, 1.35, 0.28), at + V(0, 0, 0.42), dark, bevel=0.02, name="lorry_chassis"),
             box((3.5, 1.75, 0.85), at + V(-0.85, 0, 0.68), olive, bevel=0.03, name="lorry_bed"),
             box((3.5, 1.8, 0.95), at + V(-0.85, 0, 1.5), canvas, bevel=0.06, name="lorry_canvas"),
             box((1.25, 1.65, 1.0), at + V(1.85, 0, 0.62), olive, bevel=0.04, name="lorry_cab"),
             box((1.3, 1.7, 0.12), at + V(1.85, 0, 1.62), M("#47543f", "metal", rough=0.55), bevel=0.03, name="lorry_roof"),
             box((0.75, 1.5, 0.62), at + V(2.75, 0, 0.62), olive, bevel=0.05, name="lorry_bonnet"),
             box((0.08, 1.1, 0.55), at + V(3.14, 0, 0.68), dark, bevel=0.01, name="lorry_grille"),
             box((0.16, 1.7, 0.14), at + V(3.2, 0, 0.42), dark, bevel=0.02, name="lorry_bumper"),
             box((0.04, 1.3, 0.5), at + V(2.49, 0, 1.28), glass, bevel=0.01, name="lorry_windscreen"),
             box((0.72, 0.04, 0.46), at + V(1.85, -0.84, 1.3), glass, bevel=0.01, name="lorry_side_window"),
             box((0.72, 0.04, 0.46), at + V(1.85, 0.84, 1.3), glass, bevel=0.01, name="lorry_side_window2")]
    roof = cyl(0.9, 3.5, at + V(-2.6, 0, 1.98), canvas, axis="X", seg=18, name="lorry_canvas_top")
    roof.scale = (0.42, 1, 1); parts.append(roof)   # local x is world z after the axis rotation: flatten vertically
    for hx in (-2.45, -1.65, -0.85, -0.05, 0.75):   # canvas hoop ribs down the near side
        parts.append(box((0.07, 0.05, 1.0), at + V(hx, -0.92, 1.48), M("#5d6046", "fabric"), bevel=0.01, name="lorry_hoop"))
    for sy in (-0.93, 0.93):                        # bed side planks
        for pz in (0.82, 1.12):
            parts.append(box((3.5, 0.04, 0.09), at + V(-0.85, sy, pz), M("#424d3a", "metal"), bevel=0.01, name="lorry_plank"))
    for wx in (-1.85, 2.15):                        # two axles, disc wheels with hubs, both sides
        for wy in (-0.82, 0.82):
            parts.append(cyl(0.44, 0.26, at + V(wx, wy - 0.13, 0.44), dark, axis="Y", seg=20, name="lorry_wheel"))
            parts.append(cyl(0.19, 0.3, at + V(wx, wy - 0.15, 0.44), M("#8a927c", "metal", rough=0.4), axis="Y", seg=14, name="lorry_hub"))
            parts.append(ball(0.07, at + V(wx, wy + (0.16 if wy > 0 else -0.16), 0.44), STEEL, seg=10, name="lorry_hubcap"))
        parts.append(box((1.05, 1.85, 0.09), at + V(wx, 0, 0.92), olive, bevel=0.03, name="lorry_mudguard"))
    for hy in (-0.62, 0.62):                        # headlights
        parts.append(cyl(0.13, 0.12, at + V(3.12, hy, 1.02), M("#f2e2a8", "glass", emit=0.5), axis="X", seg=12, name="lorry_headlight"))
        parts.append(cyl(0.15, 0.06, at + V(3.06, hy, 1.02), dark, axis="X", seg=12, name="lorry_headlight_rim"))
    parts.append(cyl(0.05, 1.1, at + V(1.15, 0.7, 1.0), dark, seg=8, name="lorry_exhaust"))
    return group(parts, "lorry")

_lorry = lorry(FIELD + V(3.7, -0.55, Z))
show_at(_lorry, on_cut(L(14)) - PAD, on_cut(L(16)) + PAD)
jack(FIELD, 0, -2.6, L(16), L(18), expr="grin", gesture="fist",
     props=[sword(FIELD + V(0.72, -2.75, Z + 0.55)), pipes(FIELD + V(-0.6, -2.8, Z))])
row(FIELD, ["british_01", "british_02", "british_03", "british_04"],
    [(-5.6, -4.2, 1), (-3.9, -5.2, 1), (4.1, -5.2, -1), (5.8, -4.2, -1)], L(16), L(18), expr="happy")
# Yugoslavia
jack(FIELD, -1.6, -2.6, L(43), L(45), expr="determined", gesture="point",
     props=[sword(FIELD + V(-0.88, -2.75, Z + 0.55))])
row(FIELD, ["partisans_01", "partisans_02", "partisans_03", "partisans_04"],
    [(2.4, -4.2, -1), (4.2, -5.2, -1), (6.0, -4.2, -1), (7.8, -5.0, -1)], L(43), L(46), expr="determined")
_pl = char("partisan_lead", FIELD + V(1.2, -3.2, Z), face=-1, expr="determined")
_pl.gesture(L(43) + 0.2, L(45), "point"); window_vis(_pl, L(43), L(47))
jack(FIELD, 0, -2.6, L(45), L(47), expr="determined", gesture="point",
     props=[pipes(FIELD + V(-0.6, -2.8, Z))])
row(FIELD, ["partisans_01", "partisans_02", "partisans_03", "partisans_04", "partisans_05", "partisans_06"],
    [(-8.4, -4.4, 1), (-6.6, -5.4, 1), (-4.8, -4.4, 1), (5.0, -4.4, -1), (6.8, -5.4, -1), (8.6, -4.4, -1)],
    L(46), L(48), expr="worried")
jack(FIELD, 0, -2.6, L(47), L(49), expr="determined", gesture="raise",
     props=[pipes(FIELD + V(-0.58, -2.75, Z))])
row(FIELD, ["british_01", "british_02", "british_03", "british_04", "british_05", "british_06"],
    [(-7.4, -4.2, 1), (-5.7, -5.2, 1), (-4.0, -4.2, 1), (4.2, -4.2, -1), (5.9, -5.2, -1), (7.6, -4.2, -1)],
    L(49), L(51), expr="determined")
jack(FIELD, 0, -2.4, L(49), L(52), expr="determined", gesture="fist",
     props=[sword(FIELD + V(0.72, -2.55, Z + 0.65), tilt=28)])
_mo2 = mortar(FIELD + V(8.8, 1.5, Z)); show_at(_mo2, on_cut(L(50)) - PAD, on_cut(L(52)) + PAD)
_pf = art_card("puff", FIELD + V(6.5, 0.5, Z + 1.6), h=2.4, billboard=True)
if _pf is not None:
    show_at(_pf, on_cut(L(50)) - PAD, on_cut(L(52)) + PAD)
jack(FIELD, 0, -2.6, L(52), L(55), expr="determined", gesture="raise",
     props=[pipes(FIELD + V(-0.58, -2.75, Z))])
row(FIELD, ["germans_01", "germans_02", "germans_03", "germans_04", "germans_05", "germans_06"],
    [(-8.6, -4.4, 1), (-6.8, -5.4, 1), (-5.0, -4.4, 1), (5.2, -4.4, -1), (7.0, -5.4, -1), (8.8, -4.4, -1)],
    L(53), L(56), expr="determined")
jack(FIELD, 0, -2.8, L(55), L(57), expr="dizzy", gesture="cover")
_go = char("german_officer", FIELD + V(2.6, -3.4, Z), face=-1, expr="determined")
_go.gesture(L(55) + 0.2, L(57), "point"); window_vis(_go, L(55), L(57))
# Burma approach + disappointment quote
jack(FIELD, -1.4, -2.6, L(69), L(72), expr="determined", gesture="point", walk_to=(-0.4, -3.0),
     props=[sword(FIELD + V(-0.68, -2.75, Z + 0.55)), bow(FIELD + V(-2.35, -2.7, Z + 0.85))])
row(FIELD, ["british_01", "british_02", "british_03"],
    [(3.0, -4.2, -1), (4.8, -5.2, -1), (6.6, -4.2, -1)], L(70), L(73), expr="happy")
jack(FIELD, 0, -2.6, L(72), L(75), expr="sad", gesture="shrug", say=True)

# ================================================================= CAMP
terrain(CAMP, size=(220, 220), hills=0.3, seed=51)
box((80, 36, 0.06), CAMP + V(0, -2, 0), MUD, bevel=0, name="camp_ground")
for (x, y, w, h, sd) in ((-22, 12, 9, 3.6, 51), (-11, 13.5, 8, 3.2, 52), (0, 14.5, 9, 3.8, 53),
                         (11, 13.5, 8, 3.2, 54), (22, 12, 9, 3.6, 55)):
    house(CAMP + V(x, y, 0), w=w, d=4.5, h=h, wall="#8a7a68", roof=PAL["roof_slate"], seed=sd)
# watchtower
_tw = [box((0.22, 0.22, 6.4), CAMP + V(16.5 + dx, 7.5 + dy, 0), RWOOD, name="tower_leg")
       for dx, dy in ((-1, -1), (1, -1), (-1, 1), (1, 1))]
_tw.append(box((3.0, 3.0, 2.2), CAMP + V(16.5, 7.5, 6.2), M("#6b5a44", "planks", scale=0.4), bevel=0.03, name="tower_cabin"))
_tw.append(cone(2.5, 1.4, CAMP + V(16.5, 7.5, 7.3), M("#4a4038", "tiles"), seg=4, name="tower_roof"))
group(_tw, "watchtower")
for x in range(-26, 27, 4):
    cyl(0.06, 2.6, CAMP + V(x, 5.8, Z), RWOOD, seg=8, name="fence_post")
tube([CAMP + V(x, 5.8, Z + 2.3) for x in range(-26, 27, 2)], 0.02, DARK, name="wire_a")
tube([CAMP + V(x, 5.8, Z + 1.5) for x in range(-26, 27, 2)], 0.02, DARK, name="wire_b")
for x in (-18, -8, 8, 24):
    tree(CAMP + V(x, 9.5, Z), kind="pine", h=6.5, seed=int(abs(x * 2)))
plain_crate(CAMP + V(-10, -5.8, Z), s=0.85, rot=8); plain_crate(CAMP + V(10.5, -6.0, Z), s=0.8, rot=6)
art_backdrop("far_trees", CAMP, yaw=90, dist=175, width=270, z=-1.0)
mountains(CAMP, n=12, dist=(360, 500), h=(80, 160), seed=52)
toon_clouds(CAMP, seed=53)
wide_dress(CAMP, seed=40)
label_board(CAMP, -4.2, 3.2, "1944", "SACHSENHAUSEN", L(57), L(58), zoff=1.6)
label_board(CAMP, -4.2, 3.2, "1945", "TYROL", L(63), L(65), zoff=1.6)

jack(CAMP, 0, -2.6, L(57), L(58), expr="sad", gesture="shrug")
row(CAMP, ["germans_01", "germans_02"], [(-4.6, -4.2, 1), (4.6, -4.2, -1)], L(57), L(59), expr="determined")
# tunnel escape
_hole = ball(0.85, CAMP + V(-3.4, -3.4, 0.02), M("#241c14", "dirt"), squash=(1.3, 1, 0.22), seg=18, name="tunnel_hole")
show_at(_hole, on_cut(L(58)) - PAD, on_cut(L(60)) + PAD)
jack(CAMP, -1.6, -2.6, L(58), L(60), expr="determined", gesture="point", walk_to=(-0.4, -3.0))
_dg = char("dodge", CAMP + V(1.8, -3.4, Z), face=-1, expr="determined")
_dg.gesture(L(59) + 0.2, L(61), "point"); window_vis(_dg, L(59), L(61))
row(CAMP, ["prisoners_01", "prisoners_02", "prisoners_03"],
    [(3.8, -4.6, -1), (5.6, -3.8, -1), (-5.8, -4.4, 1)], L(59), L(61), expr="worried")
jack(CAMP, -2.8, -2.8, L(60), L(62), expr="determined", gesture="point", walk_to=(-1.2, -3.2))
row(CAMP, ["germans_01", "germans_02", "germans_03"],
    [(4.8, -4.2, -1), (6.6, -5.2, -1), (8.4, -4.2, -1)], L(61), L(63), expr="determined")
jack(CAMP, 0, -2.6, L(61), L(63), expr="sad", gesture="cover")
# Tyrol
jack(CAMP, -1.4, -2.6, L(63), L(65), expr="worried", gesture="shrug")
row(CAMP, ["prisoners_01", "prisoners_02", "prisoners_03", "prisoners_04"],
    [(2.2, -4.2, -1), (4.0, -5.2, -1), (5.8, -4.2, -1), (-4.6, -4.6, 1)], L(63), L(67), expr="worried")
row(CAMP, ["germans_04", "germans_05"], [(-7.2, -3.8, 1), (8.6, -3.8, -1)], L(64), L(66), expr="determined")
row(CAMP, ["germans_01", "germans_02", "germans_03"],
    [(-6.8, -4.4, 1), (-5.0, -5.4, 1), (7.6, -4.6, -1)], L(65), L(67), expr="determined")
jack(CAMP, 0, -2.6, L(65), L(67), expr="grin", gesture="raise")
jack(CAMP, -2.8, -2.8, L(67), L(69), expr="grin", gesture="point", walk_to=(-1.0, -3.2),
     props=[sword(CAMP + V(-2.08, -2.95, Z + 0.55))])
_am2 = char("american", CAMP + V(3.4, -3.4, Z), face=-1, expr="happy")
_am2.gesture(L(68) + 0.2, L(69), "wave"); window_vis(_am2, L(68), L(69))

# ================================================================= RIVER
terrain(RIVER, size=(220, 220), hills=0.35, seed=61)
box((84, 22, 0.08), RIVER + V(0, 9, -0.02), M("#63a9cc", "water", emit=0.38), bevel=0, name="river")
box((84, 20, 0.06), RIVER + V(0, -8, 0), M("#e6d2a4", "sand", scale=1.2, emit=0.14), bevel=0, name="river_bank")
for k in range(8):
    ball(0.5, RIVER + V(-24 + k * 6.8, 0.4 + (k % 2) * 0.7, 0.04), M("#f4f9fb", "water", emit=0.35),
         squash=(2.8, 0.7, 0.18), seg=14, name="river_foam")
for k in range(7):   # nearer foam streaks so the foreground band reads as moving water
    ball(0.45, RIVER + V(-21 + k * 7.0, -1.6 + (k % 2) * 0.9, 0.05), M("#eaf4f8", "water", emit=0.3),
         squash=(3.2, 0.6, 0.16), seg=14, name="river_foam_near")
for (x, y, w, h, sd) in ((-22, 17, 7.5, 4.2, 61), (-12, 18.5, 7, 3.8, 62), (13, 18, 7.5, 4.4, 63), (22, 16.5, 7, 3.8, 64)):
    house(RIVER + V(x, y, 0), w=w, d=4.5, h=h, wall="#d9c7a5", roof=PAL["roof_red"], seed=sd, floors=2)
for x in (-17, -7, 8, 18, -27, 27):
    tree(RIVER + V(x, 13.5, Z), kind="pine", h=6.5, seed=int(abs(x * 2)))
# coal ship
_ship = group([box((7.5, 1.9, 1.3), RIVER + V(7.5, 7.5, 0.55), M("#5d6672", "metal", rough=0.6, emit=0.08), bevel=0.05, name="ship_hull"),
               box((2.2, 1.6, 1.5), RIVER + V(5.2, 7.5, 1.7), M("#e8e0cc", "paint"), bevel=0.03, name="ship_cabin"),
               cyl(0.34, 2.4, RIVER + V(8.6, 7.5, 1.9), M("#2a2c31", "metal"), seg=16, name="ship_stack"),
               ball(0.42, RIVER + V(8.6, 7.5, 3.35), M("#f2f2f2", "fabric"), squash=(1, 1, 0.75), seg=14, name="ship_smoke")], "ship")
art_backdrop("far_trees", RIVER, yaw=90, dist=175, width=270, z=-1.0)
mountains(RIVER, n=12, dist=(360, 500), h=(70, 140), seed=62)
toon_clouds(RIVER, seed=63)
wide_dress(RIVER, seed=50)
label_board(RIVER, -6.5, 4.6, "1955", "RIVER SEVERN", L(77), L(79), zoff=1.0)

_board = group([box((0.55, 2.6, 0.09), RIVER + V(0, -2.2, 0.32), M("#c8552e", "paint"), bevel=0.03, name="surfboard")],
               "surfboard")
show_at(_board, on_cut(L(76)) - PAD, on_cut(L(79)) + PAD)
jack(RIVER, -1.8, -3.4, L(76), L(79), expr="grin", gesture="raise", walk_to=(-0.4, -3.8))
row(RIVER, ["crowd_01", "crowd_02", "crowd_03", "crowd_04"],
    [(-6.2, -4.6, 1), (-4.6, -5.6, 1), (4.8, -5.6, -1), (6.4, -4.6, -1)], L(76), L(79), expr="happy",
    react=[(L(77) + 0.4, "grin")])
jack(RIVER, -3.2, -3.0, L(79), L(80), expr="happy", gesture="wave")

# ================================================================= MAPS
terrain(MAPS, size=(160, 160), hills=0.3, seed=71)
box((34, 20, 0.6), MAPS + V(0, 0, 0), M("#8a7a5a", "dirt", scale=1.0), bevel=0, name="map_ground")

def map_board(title, dots, lines, labels, t_on, t_off):
    parts = [box((13.5, 0.15, 6.4), MAPS + V(0, 0.1, 0.1), M("#2e4a5a", "paint", var=0.06), bevel=0.02, name="map_board"),
             box((13.7, 0.2, 0.16), MAPS + V(0, 0.1, 6.55), GOLD, bevel=0.01, name="map_trim"),
             text3d(title, MAPS + V(0, 0.0, 5.95), size=0.42, mat=M("#f4ecd8", emit=0.25), depth=0.008, name="map_title")]
    for sx in (-6.6, 6.6):
        parts.append(box((0.2, 0.2, 3.2), MAPS + V(sx, 0.15, 0.0), M("#3b2a1e", "wood"), name="map_post"))
    for pts, col, r in lines:
        parts.append(tube([MAPS + V(x, 0.0, z) for (x, z) in pts], r, M(col), name="map_line"))
    for (nm, x, z, col, lx) in dots:
        parts.append(ball(0.14, MAPS + V(x, 0.0, z), M(col), seg=12, name="map_dot"))
        parts.append(text3d(nm, MAPS + V(x + lx, 0.0, z - 0.06), size=0.26, mat=M("#f4ecd8"), depth=0.004, name="map_label"))
    for (nm, x, z, col) in labels:
        parts.append(text3d(nm, MAPS + V(x, 0.0, z), size=0.24, mat=M(col), depth=0.004, name="map_text"))
    g = group(parts, "map_card")
    show_at(g, on_cut(t_on) - PAD, on_cut(t_off) + PAD)
    return g

map_board("EUROPE  -  1941",
          [("VAAGSO", -2.2, 4.5, "#d9ac3c", 1.5), ("NORWAY", -0.6, 3.5, "#7ac2e8", 1.4),
           ("BRITAIN", -4.6, 2.2, "#f4ecd8", 1.5), ("FRANCE", -2.6, 1.1, "#f4ecd8", 1.4)],
          [([(-4.6, 2.2), (-3.6, 3.2), (-2.2, 4.5)], "#e88a7a", 0.06),
           ([(-3.4, 5.0), (-2.4, 4.0), (-1.8, 2.8), (-1.2, 1.4)], "#7ac2e8", 0.05)],
          [("COMMANDO RAID", 2.6, 4.6, "#e88a7a"), ("27 DECEMBER", 2.6, 3.9, "#f4ecd8")],
          L(18), L(20))
map_board("ADRIATIC  -  1944",
          [("VIS", -2.6, 2.0, "#7ac2e8", 1.1), ("BRAC", 0.4, 3.4, "#d9ac3c", 1.3),
           ("ITALY", -4.8, 3.6, "#f4ecd8", 1.3), ("YUGOSLAVIA", 2.2, 4.6, "#f4ecd8", 1.9)],
          [([(-2.6, 2.0), (-1.0, 2.8), (0.4, 3.4)], "#e88a7a", 0.06),
           ([(-5.2, 4.8), (-3.8, 3.6), (-2.6, 2.0), (-1.4, 1.0)], "#7ac2e8", 0.05)],
          [("PARTISAN ISLANDS", 2.4, 1.6, "#e8c46a")],
          L(43), L(45))
for x in (-9, 9):
    lamp_post(MAPS + V(x, -3.5, Z), lit=False)
mountains(MAPS, n=10, dist=(340, 470), h=(80, 150), seed=72)
toon_clouds(MAPS, seed=73)
scatter(MAPS + V(0, -7, 0), size=(36, 7), n=200, seed=74)

# ================================================================= PHOTO
def photo_card(path, at, w=7.2):
    import bmesh as _bm
    im = bpy.data.images.load(path)
    h = w * im.size[1] / max(1, im.size[0])
    m = bpy.data.materials.new("mad_jack_photo")
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    tex = m.node_tree.nodes.new("ShaderNodeTexImage"); tex.image = im
    m.node_tree.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    try:
        bsdf.inputs["Roughness"].default_value = 0.9
    except Exception:
        pass
    bm = _bm.new()
    vs = [bm.verts.new((-w / 2, 0, 0)), bm.verts.new((w / 2, 0, 0)),
          bm.verts.new((w / 2, 0, h)), bm.verts.new((-w / 2, 0, h))]
    f = bm.faces.new(vs); uvl = bm.loops.layers.uv.new("UVMap")
    for loop, co in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
        loop[uvl].uv = co
    me = bpy.data.meshes.new("mad_jack_photo"); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new("mad_jack_photo", me)
    bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(m)
    ob.location = at
    return ob, h

terrain(PHOTO, size=(160, 160), hills=0.3, seed=81)
box((44, 24, 0.06), PHOTO + V(0, 0, 0), M("#a8916c", "dirt", scale=1.0, emit=0.1), bevel=0, name="photo_ground")
box((36, 0.4, 11.0), PHOTO + V(0, 3.2, 0), M("#9c9080", "paint", var=0.05, emit=0.16), bevel=0.02, name="photo_wall")
box((36, 0.42, 0.35), PHOTO + V(0, 3.2, 5.4), M("#7d7264", "paint", emit=0.1), bevel=0.02, name="photo_wall_rail")
_photo_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "photo_mad_jack_1941.jpg")
_photo, _ph = photo_card(_photo_path, PHOTO + V(0, 2.95, 1.9), w=7.2)
_frame = [box((7.5, 0.06, 0.14), PHOTO + V(0, 2.93, 1.9 + _ph + 0.08), GOLD, bevel=0.01, name="frame_top"),
          box((7.5, 0.06, 0.14), PHOTO + V(0, 2.93, 1.82), GOLD, bevel=0.01, name="frame_bottom"),
          box((0.14, 0.06, _ph + 0.3), PHOTO + V(-3.68, 2.93, 1.75), GOLD, bevel=0.01, name="frame_l"),
          box((0.14, 0.06, _ph + 0.3), PHOTO + V(3.68, 2.93, 1.75), GOLD, bevel=0.01, name="frame_r"),
          text3d("MAD JACK, SWORD IN HAND, 1941", PHOTO + V(0, 2.93, 1.35), size=0.3, mat=M("#f4ecd8", emit=0.25), depth=0.006, name="photo_cap"),
          text3d("PHOTOGRAPH  -  IWM H 14597  -  PUBLIC DOMAIN", PHOTO + V(0, 2.93, 0.85), size=0.21, mat=M("#e8c46a", emit=0.2), depth=0.006, name="photo_cap2")]
photo_g = group(_frame, "photo_frame")
show_at(_photo, on_cut(L(25)) - PAD, on_cut(L(26)) + PAD)
show_at(photo_g, on_cut(L(25)) - PAD, on_cut(L(26)) + PAD)
for sx in (-1, 1):
    box((0.1, 0.1, 1.0), PHOTO + V(sx * 4.6, -0.8, Z), M("#3a3a3a", "metal"), name="rope_post")
    ball(0.06, PHOTO + V(sx * 4.6, -0.8, 1.05), GOLD, seg=10, name="rope_tip")
tube([PHOTO + V(-4.6, -0.8, 1.0), PHOTO + V(0, -0.8, 0.75), PHOTO + V(4.6, -0.8, 1.0)], 0.025, M("#7a1a20"), name="rope")
jack(PHOTO, -4.4, -1.6, L(25), L(26), expr="grin", gesture="point",
     props=[sword(PHOTO + V(-3.68, -1.75, Z + 0.55))])
light("POINT", PHOTO + V(0, -1.5, 5.5), energy=320, color=(1, 0.9, 0.75), radius=0.3, reach=16)
light("POINT", PHOTO + V(-6, -2.5, 3.5), energy=140, color=(1, 0.92, 0.8), radius=0.3, reach=14)
light("POINT", PHOTO + V(6, -2.5, 3.5), energy=140, color=(1, 0.92, 0.8), radius=0.3, reach=14)
mountains(PHOTO, n=10, dist=(340, 470), h=(80, 150), seed=82)
toon_clouds(PHOTO, seed=83)

# ================================================================= shots (~70, 4-6 s each)
P = lambda o, x, y, z: o + V(x, y, z)
S, I, SD, SM, SG = "story_day", "story_room", "story_late", "story_morning", "story_gold"
SHOTS = [
 (0, 1, SHORE, -0.6, -1.4, 1.9, "wide", 8.6, SM, "hook", "dissolve"),
 (1, 2, SHORE, 0, -2.2, 1.5, "full", 6.4, SM, "name", "cut"),
 (2, 3, SHORE, 0, -2.2, 1.5, "full", 6.0, SM, "no_relation", "dissolve"),
 (3, 4, TOWN, 0, -1.2, 2.0, "wide", 8.8, S, "colombo", "dissolve"),
 (4, 5, TOWN, -0.6, -2.0, 1.6, "full", 7.0, S, "empire_child", "cut"),
 (5, 6, TOWN, -0.4, -2.0, 1.5, "full", 6.6, S, "burma_pipes", "dissolve"),
 (6, 7, TOWN, -0.4, -2.2, 1.5, "full", 6.4, S, "nairobi", "cut"),
 (7, 8, TOWN, 0, -2.2, 1.5, "full", 6.2, S, "piping_contest", "dissolve"),
 (8, 9, TOWN, 0, -2.2, 1.5, "full", 6.2, S, "archery", "cut"),
 (9, 10, TOWN, 0.6, -2.2, 1.5, "full", 6.4, S, "film_archer", "dissolve"),
 (10, 11, TOWN, 0, -2.2, 1.5, "full", 6.2, SD, "old_weapons", "cut"),
 (11, 12, TOWN, 0, -2.2, 1.5, "full", 5.8, SD, "motto", "dissolve"),
 (12, 13, FIELD, -0.4, -1.6, 1.8, "wide", 8.6, S, "france", "dissolve"),
 (13, 14, FIELD, -2.0, -1.8, 1.6, "wide", 8.2, S, "longbow_story", "cut"),
 (14, 15, FIELD, 1.4, -1.8, 1.5, "full", 7.0, S, "crushed_bows", "dissolve"),
 (15, 16, FIELD, 0, -2.2, 1.5, "full", 6.2, S, "never_happened", "cut"),
 (16, 17, FIELD, 0, -2.0, 1.6, "wide", 8.2, SM, "commandos", "dissolve"),
 (17, 18, FIELD, 0.6, -2.0, 1.6, "wide", 8.0, SM, "raiding_force", "cut"),
 (18, 19, MAPS, 0, 0, 3.4, "medium", 10.5, S, "map_europe", "cut"),
 (19, 20, SHORE, -3.4, 1.2, 1.9, "wide", 8.6, SM, "first_craft", "dissolve"),
 (20, 21, SHORE, -1.2, 0.2, 1.8, "wide", 8.4, SM, "vaagso_port", "cut"),
 (21, 22, SHORE, -1.4, -0.6, 1.7, "wide", 8.0, SM, "ramp_pipes", "dissolve"),
 (22, 23, SHORE, 0, -1.6, 1.7, "wide", 8.2, S, "sword_charge", "cut"),
 (23, 24, SHORE, 0, -1.8, 1.7, "wide", 8.6, S, "garrison_overrun", "dissolve"),
 (24, 25, SHORE, 0, -2.2, 1.5, "full", 6.2, S, "military_cross", "cut"),
 (25, 26, PHOTO, 0, 2.95, 3.9, "medium", 12.0, I, "photo", "cut"),
 (26, 27, SHORE, -0.6, -0.8, 1.8, "wide", 8.6, S, "sicily", "dissolve"),
 (27, 29, SHORE, -0.8, -1.2, 1.7, "wide", 8.2, S, "catania_kit", "cut"),
 (29, 30, SHORE, 0, -2.2, 1.5, "full", 6.2, S, "leading", "dissolve"),
 (30, 31, TOWN, -0.4, -1.6, 1.9, "wide", 8.8, S, "salerno_order", "dissolve"),
 (31, 32, TOWN, -0.8, -1.8, 1.7, "wide", 8.4, S, "molina_post", "cut"),
 (32, 33, TOWN, -0.4, -2.2, 1.5, "full", 6.6, SD, "slip_in", "dissolve"),
 (33, 34, TOWN, 0, -1.8, 1.7, "wide", 8.6, SD, "forty_two", "cut"),
 (34, 36, TOWN, 0.6, -2.0, 1.6, "wide", 9.0, SD, "prisoner_column", "dissolve"),
 (36, 38, TOWN, 0.2, -2.0, 1.6, "wide", 8.6, SD, "napoleonic", "cut"),
 (38, 39, TOWN, 0, -2.2, 1.5, "full", 6.2, S, "dso", "dissolve"),
 (39, 40, TOWN, -1.4, -2.2, 1.5, "full", 6.6, SD, "lost_sword", "cut"),
 (40, 41, TOWN, 0.8, -2.0, 1.6, "wide", 8.4, SD, "american_patrol", "dissolve"),
 (41, 43, TOWN, 0.2, -2.0, 1.6, "wide", 8.2, SD, "third_trip", "cut"),
 (43, 44, MAPS, 0, 0, 3.4, "medium", 10.5, S, "map_adriatic", "cut"),
 (44, 45, FIELD, 0, -1.6, 1.8, "wide", 8.8, S, "partisans", "dissolve"),
 (45, 46, FIELD, 0, -1.4, 1.9, "wide", 9.0, S, "brac_order", "cut"),
 (46, 47, FIELD, 0, -1.8, 1.7, "wide", 9.2, S, "motley_army", "dissolve"),
 (47, 48, FIELD, 0, -2.0, 1.6, "wide", 8.4, SD, "wait_morning", "cut"),
 (48, 49, FIELD, 0, -2.0, 1.6, "wide", 8.2, SD, "pipes_signal", "dissolve"),
 (49, 50, FIELD, 0, -1.6, 1.8, "wide", 8.8, S, "objective", "cut"),
 (50, 52, FIELD, 1.6, -1.4, 1.8, "wide", 9.0, S, "mortar", "dissolve"),
 (52, 53, FIELD, 0, -2.0, 1.6, "wide", 8.6, SD, "alone_pipes", "cut"),
 (53, 55, FIELD, 0, -2.0, 1.6, "wide", 8.8, SD, "germans_advance", "dissolve"),
 (55, 56, FIELD, 0.8, -2.2, 1.5, "full", 6.8, SD, "captured", "cut"),
 (56, 57, FIELD, 0.4, -2.2, 1.5, "full", 6.6, SD, "berlin_flight", "dissolve"),
 (57, 58, CAMP, 0, -1.6, 1.9, "wide", 8.8, SD, "sachsenhausen", "cut"),
 (58, 59, CAMP, -1.6, -2.0, 1.6, "wide", 8.4, SD, "tunnel", "dissolve"),
 (59, 60, CAMP, 0.8, -2.0, 1.6, "wide", 8.4, SD, "escape_group", "cut"),
 (60, 61, CAMP, -0.6, -2.0, 1.6, "wide", 8.6, S, "baltic_walk", "dissolve"),
 (61, 62, CAMP, 1.4, -2.0, 1.6, "wide", 8.6, S, "recaptured", "cut"),
 (62, 63, CAMP, 0, -2.2, 1.5, "full", 6.4, S, "freedom_days", "dissolve"),
 (63, 64, CAMP, 0, -1.6, 1.9, "wide", 8.8, SD, "tyrol", "cut"),
 (64, 65, CAMP, 0.6, -1.8, 1.7, "wide", 8.6, SD, "ss_guards", "dissolve"),
 (65, 66, CAMP, 0, -2.0, 1.6, "wide", 8.6, SM, "protected", "cut"),
 (66, 67, CAMP, 0, -2.0, 1.6, "wide", 8.4, SM, "ss_left", "dissolve"),
 (67, 68, CAMP, -0.8, -2.0, 1.6, "wide", 8.4, SM, "walk_verona", "cut"),
 (68, 69, CAMP, 0.6, -2.0, 1.6, "wide", 8.2, SM, "americans_met", "dissolve"),
 (69, 70, FIELD, -0.6, -1.8, 1.7, "wide", 8.6, S, "not_finished", "dissolve"),
 (70, 72, FIELD, -0.4, -1.6, 1.8, "wide", 8.8, S, "burma", "cut"),
 (72, 73, FIELD, 0, -2.2, 1.5, "full", 6.4, SD, "war_ended", "dissolve"),
 (73, 74, FIELD, 0, -2.2, 1.5, "full", 6.2, SD, "disappointed", "cut"),
 (74, 75, FIELD, 0, -2.2, 1.5, "full", 5.8, SD, "yanks_quote", "dissolve"),
 (75, 76, TOWN, 0, -1.8, 1.8, "wide", 8.6, S, "palestine", "dissolve"),
 (76, 77, RIVER, 0, -2.6, 1.6, "wide", 8.8, S, "surfing", "cut"),
 (77, 79, RIVER, -0.4, -2.6, 1.6, "wide", 8.6, S, "severn_bore", "dissolve"),
 (79, 80, RIVER, 1.2, 0.5, 2.0, "wide", 9.2, SG, "thames_ship", "cut"),
 (80, 81, TOWN, 0, -2.0, 1.7, "wide", 8.2, SG, "died_1996", "dissolve"),
 (81, 82, TOWN, 0, -2.0, 1.7, "wide", 8.0, SG, "medals", "cut"),
 (82, 83, TOWN, 0, -1.9, 1.8, "wide", 8.4, SG, "not_costume", "dissolve"),
 (83, 84, TOWN, 0, -1.9, 1.8, "wide", 8.2, SG, "worst_war", "cut"),
 (84, 85, TOWN, 0, -1.8, 1.9, "wide", 8.0, SG, "punchline", "dissolve"),
]
for k, (a, b, O, x, y, z, size, dist, look, name, into) in enumerate(SHOTS):
    t0 = 0.0 if a == 0 else L(a)
    t1 = T.dur if b >= 85 else L(b)
    c = Cam(t0, t1, P(O, x, y, z), size=size, height="chest", yaw=12 if k % 2 == 0 else -12,
            dist=dist*0.55, pitch=-3, screen=(0.5, 0.5), into=into, look=look, name=name)
    if k % 3 == 0:
        c.push(0.12).arc(-8 if k % 2 == 0 else 8)
    elif k % 3 == 1:
        c.arc(8 if k % 2 == 0 else -8)
    else:
        c.push(0.1)

# ink_comp at top draws lines; ink_outlines shells render black in Cycles
