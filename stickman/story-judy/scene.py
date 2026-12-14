# Judy POW 81A. Kit v3 art look, History Rush extras: labels, map, PD photo IWM HU 43990.
from studio import *
Z = 0.06
SHIP, ISLE, CAMP = V(0, 0, 0), V(1000, 0, 0), V(0, 1000, 0)
MAPS, PHOTO = V(1000, 1000, 0), V(-1000, 1000, 0)
use_painted(True)
OPTS["toon"] = True; OPTS["house_extras"] = True
OPTS["win_glow"], OPTS["win_col"] = 1.3, "#ffbf70"
use_v3_look(patch=0.1); ink_comp()
haze(0.3, start=14, depth=130, falloff="LINEAR"); haze_reach(400)
OPTS["paint_drawn"] = 0.5; OPTS["win_dress"] = 2
OPTS["head_warm"] = True; OPTS["ink_grow"] = 11; OPTS["head_shade"] = 0.7
OPTS["paint_cobble"] = "stones"; OPTS["brick_k"] = 1.7
OPTS["art_calm"] = {"brick": (0.62, 0.74), "cobble": (0.66, 0.85, 1.12)}
OPTS["art_swap"] = {"coat_stand": ("coat_stand_b", 0.9), "drum": "drum_b", "dog": "dog_b"}
OPTS["art_blob"] = 0.6; OPTS["art_blob_len"] = 0.95
use_art(sheets={"brick": ("brick_wall", 2.9), "cobble": ("cobble_ground", 1.7)}, round=2)
PAD = 6 / FPS
def _n(w): return "".join(ch for ch in w.lower() if ch.isalnum())
def W(i, word, k=1):
    hits = [w for w in T.words if w["line"] == i and w["n"] == _n(word)]
    if len(hits) < k: raise KeyError(f"'{word}' #{k} not in line {i}")
    return hits[k - 1]["s"]
def ct(t): return round(t * FPS) / FPS
def on_cut(t): return ct(t) - 0.005
def window_vis(c, t_on=None, t_off=None, props=()):
    on = on_cut(t_on) - PAD if (t_on is not None and t_on > 0) else None
    off = None if t_off is None else on_cut(t_off) + PAD
    if on is not None: c.show(on)
    if off is not None: c.hide(off)
    for p in props:
        if p is not None: show_at(p, on, off)
def label_board(O, x, y, line1, line2, t_on, t_off, w=4.4, ts=1.0, zoff=0.0):
    parts = [box((w, 0.1, 1.5), O + V(x, y, 0.6 + zoff), M("#2b2620", "planks", scale=0.4), bevel=0.02, name="label_board"),
             box((w + 0.16, 0.12, 0.1), O + V(x, y, 2.07 + zoff), M("#d9ac3c", "gold"), bevel=0.01, name="label_trim"),
             text3d(line1, O + V(x, y - 0.07, 1.72 + zoff), size=0.34 * ts, mat=M("#f4ecd8", emit=0.25), depth=0.008, name="label_l1"),
             text3d(line2, O + V(x, y - 0.07, 1.18 + zoff), size=0.24 * ts, mat=M("#e8c46a", emit=0.2), depth=0.008, name="label_l2")]
    for sx in (-w * 0.38, w * 0.38):
        parts.append(box((0.12, 0.12, 1.4 + zoff), O + V(x + sx, y + 0.05, 0), M("#3b2a1e", "wood"), name="label_post"))
    g = group(parts, "label_board"); show_at(g, on_cut(t_on) - PAD, on_cut(t_off) + PAD); return g
GOLD = M("#d9ac3c", "gold"); PAPER = M("#f2ecdc"); RWOOD = M("#6b4423", "wood", scale=0.3)
SAND = M("#e8d29a", "sand", scale=1.0); SEA = M("#3a7ca8", "water"); DARK = M("#2a2c31", "metal", rough=0.4)
HULL = M("#4a5560", "metal", rough=0.5); DECK = M("#8a6a4a", "planks", scale=0.5)
def judy(at, t_on=None, t_off=None, h=0.62, flip=False):
    d = art_card("dog_b", at, h=h, billboard=True, flip=flip)
    if d is not None: show_at(d, (on_cut(t_on) - PAD) if t_on else None, (on_cut(t_off) + PAD) if t_off else None)
    return d
def row(O, names, spots, t_on, t_off, react=()):
    out = []
    for nm, (x, y, fc) in zip(names, spots):
        c = char(nm, O + V(x, y, Z), face=fc, expr="neutral"); c.bounce(t_on + 0.3, t_off, amp=0.012, hz=3.2)
        for tt, ex in react: c.expr(tt, ex)
        window_vis(c, t_on, t_off); out.append(c)
    return out
def palm(O, x, y, s=1.0):
    tube([O + V(x, y, Z), O + V(x + 0.5 * s, y, Z + 2.6 * s), O + V(x + 0.9 * s, y, Z + 3.6 * s)], 0.13 * s, RWOOD, name="palm_trunk")
    for a in range(6):
        ang = a * 1.05
        tube([O + V(x + 0.9 * s, y, Z + 3.6 * s), O + V(x + (0.9 + 1.5 * math.cos(ang)) * s, y + 1.2 * math.sin(ang) * s, Z + 4.1 * s),
              O + V(x + (0.9 + 2.2 * math.cos(ang)) * s, y + 1.8 * math.sin(ang) * s, Z + 3.4 * s)], 0.07 * s, M("#3a7a44", "fabric"), name="palm_leaf")
def crate(at, s=0.7, rot=0): return box((s, s, s * 0.8), at, M("#b98a5a", "planks", scale=0.5), bevel=0.02, rot=(0, 0, rot), name="crate")

# ---------- SHIP set
water(SHIP + V(0, 0, -0.4), size=(400, 300))
box((34, 8.5, 2.5), SHIP + V(0, 0, -2.5), HULL, bevel=0.05, name="hull")
box((34, 9, 0.5), SHIP + V(0, 0, -0.44), DECK, bevel=0.02, name="deck")
box((7, 3, 2.6), SHIP + V(0, 2.5, Z), M("#d8d2c2", "paint"), bevel=0.04, name="superstructure")
for x in (-2.4, -0.8, 0.8, 2.4): box((0.85, 0.08, 0.7), SHIP + V(x, 0.95, Z + 1.7), M("#2a3a4a", "glass" if False else "paint"), bevel=0.01, name="ship_window")
cyl(0.85, 3.2, SHIP + V(4.8, 2.5, Z + 2.4), M("#3a3a3a", "metal"), seg=18, name="funnel")
cyl(0.09, 7.5, SHIP + V(-6.5, 2.5, Z), RWOOD, seg=10, name="mast")
tube([SHIP + V(-6.5, 2.5, Z + 7.2), SHIP + V(-12, 0, Z + 1.2)], 0.025, DARK, name="rigging")
tube([SHIP + V(-6.5, 2.5, Z + 7.2), SHIP + V(2, 1.2, Z + 2.8)], 0.025, DARK, name="rigging2")
for x in (-10, 10): cyl(0.28, 2.2, SHIP + V(x, -2.8, Z + 0.75), DARK, axis="Y", seg=16, name="gun")
crate(SHIP + V(-5.2, -1.8, Z), 0.85, 10); crate(SHIP + V(5.6, -1.8, Z), 0.75, -8); barrel(SHIP + V(6.8, -1.6, Z))
art_card("sack", SHIP + V(-6.4, -1.8, Z), h=0.7, billboard=True, depth=0.4)
mountains(SHIP, n=10, dist=(340, 470), h=(60, 120), seed=5); toon_clouds(SHIP, seed=6)
label_board(SHIP, -4.6, -2.6, "1942", "SINGAPORE", W(1, "You"), W(2, "As"), w=3.6, ts=0.8, zoff=0.4)
# hook in camp (below) + ship people
sailor1 = char("sailor", SHIP + V(-1.5, -1.0, Z), face=1, expr="happy"); sailor1.gesture(W(1, "mascot"), W(2, "As"), "reach"); window_vis(sailor1, W(1, "You"), W(2, "As"))
judy(SHIP + V(0.3, -1.2, Z), W(1, "You"), W(2, "As"), h=0.68)
row(SHIP, ["sailors_01", "sailors_02", "sailors_03"], [(-1.98, -3.4, 1), (1.44, -3.6, -1), (2.12, -2.6, -1)], W(1, "You"), W(2, "As"), react=[(W(1, "Grasshopper"), "happy")])
# sinking
for k, x in enumerate((-3, 0.5, 4)):
    pf = art_card("puff", SHIP + V(x, 2.2, Z + 3.4 + k * 0.4), h=2.0, billboard=True)
    if pf: show_at(pf, on_cut(W(2, "bombs")) - PAD, on_cut(W(3, "Judy")) + PAD)
row(SHIP, ["sailors_01", "sailors_02", "sailors_04", "sailors_05"], [(-1.89, -3.2, 1), (-1.08, -4.2, 1), (1.17, -4.2, -1), (1.98, -3.2, -1)], W(2, "sank"), W(3, "Judy"), react=[(W(2, "sank"), "shocked")])
judy(SHIP + V(0.2, -2.8, Z), W(2, "sank"), W(3, "Judy"), h=0.68)
# prison ship torpedoed (reuse ship set)
for k, x in enumerate((-2, 2.5)):
    pf = art_card("puff", SHIP + V(x, 2.2, Z + 3.2), h=2.3, billboard=True)
    if pf: show_at(pf, on_cut(W(11, "torpedoed")) - PAD, on_cut(W(11, "helped")) + PAD)
row(SHIP, ["prisoners_01", "prisoners_02", "prisoners_03"], [(-1.71, -3.4, 1), (0.18, -4.2, 1), (1.71, -3.4, -1)], W(11, "In"), W(11, "helped"), react=[(W(11, "torpedoed"), "shocked")])
judy(SHIP + V(-1.2, -2.7, Z), W(11, "In"), W(11, "helped"), h=0.68)
# home deck 1945
frank_home = char("frank", SHIP + V(-1.5, -1.0, Z), face=1, expr="grin"); frank_home.gesture(W(13, "sailed"), W(14, "Britain"), "wave"); window_vis(frank_home, W(13, "free"), W(14, "Britain"))
judy(SHIP + V(0.3, -1.2, Z), W(13, "free"), W(14, "Britain"), h=0.68)
row(SHIP, ["sailors_01", "sailors_02"], [(-1.89, -3.4, 1), (1.62, -3.4, -1)], W(13, "free"), W(14, "Britain"), react=[(W(13, "home"), "happy")])

# ---------- ISLAND set
terrain(ISLE, size=(170, 170), hills=0.35, seed=11)
box((52, 34, 0.06), ISLE + V(0, 0, 0), SAND, bevel=0, name="sand")
box((70, 26, 0.06), ISLE + V(0, -22, -0.18), SEA, bevel=0, name="shore_sea")
for x, y, s in ((-11, 5, 1.15), (-7.5, 7.5, 0.9), (8, 6, 1.1), (12, 3, 0.95), (4.5, 9, 0.8)): palm(ISLE, x, y, s)
for x in (-14, -4, 6, 14): tree(ISLE + V(x, 11, Z), kind="pine", h=5.5, seed=int(abs(x * 3)))
ball(1.25, ISLE + V(0.6, -1.8, Z - 0.55), M("#5ab2d8", "water"), squash=(1.5, 1, 0.22), seg=18, name="spring")
ball(0.7, ISLE + V(-0.7, -1.2, Z - 0.5), M("#a8845a", "dirt"), squash=(1.3, 1, 0.4), seg=14, name="dug_sand")
crate(ISLE + V(-5.6, -4.2, Z), 0.8, 14); barrel(ISLE + V(5.8, -4.0, Z))
art_card("sack", ISLE + V(4.6, -4.6, Z), h=0.68, billboard=True, depth=0.4)
art_backdrop("far_trees", ISLE, yaw=90, dist=85.47, width=220, z=-1.0)
mountains(ISLE, n=10, dist=(340, 470), h=(60, 120), seed=12); toon_clouds(ISLE, seed=13)
art_scatter(("tuft_a", "weed"), ISLE + V(0, -3, Z), size=(28, 5), n=26, h=(0.18, 0.34), seed=15)
label_board(ISLE, -2.8, 5.2, "FEBRUARY 1942", "LINGGA ISLANDS", W(3, "swam"), W(4, "On"), w=5.2, ts=0.8, zoff=0.7)
# swim ashore
d_swim = judy(ISLE + V(-2.0, -4.6, Z), W(3, "Judy"), W(4, "On"), h=0.68)
key_move(d_swim, W(3, "swam"), W(4, "On"), to=ISLE + V(-0.6, -3.0, Z), kind="linear")
row(ISLE, ["sailors_01", "sailors_02", "sailors_03"], [(-1.53, -3.6, 1), (1.08, -3.8, -1), (1.80, -2.8, -1)], W(3, "swam"), W(4, "On"), react=[(W(3, "survivors"), "worried")])
# dig spring
d_dig = judy(ISLE + V(-0.9, -2.5, Z), W(4, "On"), W(5, "That"), h=0.72)
# freshwater pool Judy dug: big bright disc in front of her, windowed dig -> alive
_pool = [ball(0.95, ISLE + V(-0.15, -3.15, Z + 0.00), M("#2e9fd8", "water"), squash=(1.55, 1, 0.20), seg=24, name="spring_pool"),
         ball(0.55, ISLE + V(-0.35, -3.25, Z + 0.10), M("#8fd8f2", "water"), squash=(1.5, 1, 0.16), seg=20, name="spring_pool_light"),
         ball(0.42, ISLE + V(-1.25, -3.35, Z - 0.02), M("#a8845a", "dirt"), squash=(1.3, 1, 0.5), seg=14, name="dug_mound")]
for _sx, _sy in ((-0.75, -3.0), (0.25, -3.35), (0.65, -2.95), (-0.2, -2.85)):
    _pool.append(ball(0.07, ISLE + V(_sx, _sy, Z + 0.22), M("#ffffff", emit=0.9), squash=(1.6, 1, 0.35), seg=10, name="spring_sparkle"))
for _p in _pool: show_at(_p, on_cut(W(4, "dug")) - PAD, on_cut(W(6, "Weeks")) + PAD)
row(ISLE, ["sailor", "sailors_04"], [(-1.44, -3.4, 1), (1.35, -3.4, -1)], W(4, "On"), W(5, "That"), react=[(W(4, "dug"), "shocked")])
# water alive
judy(ISLE + V(0.1, -2.7, Z), W(5, "That"), W(6, "Weeks"), h=0.72)
frank_isle = char("frank", ISLE + V(-1.25, -3.0, Z), face=1, expr="happy"); frank_isle.gesture(W(5, "alive"), W(6, "Weeks"), "reach"); window_vis(frank_isle, W(5, "That"), W(6, "Weeks"))
row(ISLE, ["sailors_01", "sailors_02", "sailors_05"], [(0.99, -3.6, -1), (1.75, -2.8, -1), (-1.89, -4.0, 1)], W(5, "That"), W(6, "Weeks"), react=[(W(5, "alive"), "grin")])
# wreckage in sea (torpedo aftermath) on island shore
for k, x in enumerate((-2.6, 0.2, 3.0)):
    bx = crate(ISLE + V(x, -6.4 - (k % 2), Z - 0.15), 0.9, k * 18)
    show_at(bx, on_cut(W(11, "helped")) - PAD, on_cut(W(12, "Recaptured")) + PAD)
judy(ISLE + V(-0.6, -5.0, Z), W(11, "helped"), W(12, "Recaptured"), h=0.68)
row(ISLE, ["prisoners_01", "prisoners_02"], [(-1.44, -5.6, 1), (1.26, -5.8, -1)], W(11, "helped"), W(12, "Recaptured"), react=[(W(11, "wreckage"), "worried")])
# Africa ending backdrop on island set (savanna-ish)
judy(ISLE + V(0.2, -2.7, Z), W(15, "She"), W(16, "A"), h=0.72)
frank_af = char("frank", ISLE + V(-1.25, -3.0, Z), face=1, expr="happy"); frank_af.gesture(W(15, "Africa"), W(16, "A"), "reach"); window_vis(frank_af, W(15, "She"), W(16, "A"))
label_board(ISLE, 2.6, 5.4, "1950", "TANZANIA", W(15, "died"), W(16, "A"), w=4.0, ts=0.9, zoff=0.7)

# ---------- CAMP set
terrain(CAMP, size=(170, 170), hills=0.3, seed=21)
box((48, 32, 0.06), CAMP + V(0, 0, 0), M("#9a8a68", "dirt", scale=1.1), bevel=0, name="camp_ground")
for x in (-13, -6.5, 6.5, 13): house(CAMP + V(x, 10.5, 0), w=5.6, d=4.2, h=3.2, wall="#c9b48a", roof="#7a5a3a", seed=int(abs(x * 2) + 30))
for x in range(-16, 17, 4): cyl(0.06, 2.2, CAMP + V(x, 6.4, Z), RWOOD, seg=8, name="fence_post")
tube([CAMP + V(x, 6.4, Z + 1.9) for x in range(-16, 17, 2)], 0.02, DARK, name="wire1")
tube([CAMP + V(x, 6.4, Z + 1.2) for x in range(-16, 17, 2)], 0.02, DARK, name="wire2")
# watchtower
for dx, dy in ((-0.8, -0.8), (0.8, -0.8), (-0.8, 0.8), (0.8, 0.8)): cyl(0.09, 4.6, CAMP + V(11 + dx, 4.5 + dy, Z), RWOOD, seg=8, name="tower_leg")
box((2.4, 2.4, 1.6), CAMP + V(11, 4.5, Z + 4.6), M("#b98a5a", "planks", scale=0.5), bevel=0.02, name="tower_cab")
cone(1.9, 1.1, CAMP + V(11, 4.5, Z + 6.2), M("#7a5a3a", "fabric"), seg=4, name="tower_roof")
for x in (-15, 15): tree(CAMP + V(x, 8, Z), kind="pine", h=6.0, seed=int(abs(x)))
crate(CAMP + V(-6.2, -4.6, Z), 0.85, 10); crate(CAMP + V(6.4, -4.8, Z), 0.75, -8); barrel(CAMP + V(7.6, -3.8, Z))
art_card("sack", CAMP + V(-7.4, -3.8, Z), h=0.7, billboard=True, depth=0.4)
# railway tracks foreground side
for dy in (-0.55, 0.55): box((26, 0.12, 0.1), CAMP + V(0, -7.6 + dy, Z + 0.12), DARK, bevel=0, name="rail")
for x in range(-12, 13, 2): box((0.5, 1.7, 0.08), CAMP + V(x, -7.6, Z), RWOOD, bevel=0, name="sleeper")
art_backdrop("far_trees", CAMP, yaw=90, dist=85.47, width=220, z=-1.0)
mountains(CAMP, n=10, dist=(340, 470), h=(60, 120), seed=22); toon_clouds(CAMP, seed=23)
art_scatter(("tuft_a", "weed"), CAMP + V(0, -3, Z), size=(30, 5), n=24, h=(0.16, 0.3), seed=25)
label_board(CAMP, -2.6, 4.8, "1942", "MEDAN, SUMATRA", W(7, "At"), W(8, "She"), w=5.0, ts=0.85, zoff=0.9)
label_board(CAMP, 2.8, 4.8, "1946", "DICKIN MEDAL", W(14, "Britain"), W(15, "She"), w=4.8, ts=0.9, zoff=0.9)
# 81A board prop
def pow_board(t_on, t_off, x=2.5):
    parts = [box((2.2, 0.1, 1.35), CAMP + V(x, 1.8, Z + 0.75), PAPER, bevel=0.01, name="pow_paper"),
             text3d("81A", CAMP + V(x, 1.72, Z + 1.25), size=0.52, mat=M("#2b2620"), depth=0.006, name="pow_num"),
             text3d("GLOEGOER MEDAN", CAMP + V(x, 1.72, Z + 0.72), size=0.17, mat=M("#2b2620"), depth=0.006, name="pow_txt"),
             box((0.12, 0.12, 1.5), CAMP + V(x - 0.85, 1.85, Z), RWOOD, name="pow_post"),
             box((0.12, 0.12, 1.5), CAMP + V(x + 0.85, 1.85, Z), RWOOD, name="pow_post2")]
    g = group(parts, "pow_board"); show_at(g, on_cut(t_on) - PAD if t_on else None, on_cut(t_off) + PAD if t_off else None); return g
# hook camp
judy(CAMP + V(0.1, -2.6, Z), None, W(1, "You"), h=0.78)
frank_hook = char("frank", CAMP + V(-1.25, -3.0, Z), face=1, expr="happy"); frank_hook.gesture(0.1, W(0, "prisoner"), "reach"); frank_hook.expr(W(0, "number"), "grin"); window_vis(frank_hook, None, W(1, "You"))
guard_hook = char("guard", CAMP + V(1.35, -3.2, Z), face=-1, expr="neutral"); guard_hook.gesture(W(0, "prisoner"), W(1, "You"), "point"); window_vis(guard_hook, None, W(1, "You"))
pow_board(0.0, W(1, "You"), x=2.0)
# captured
row(CAMP, ["prisoners_01", "prisoners_02", "prisoners_03"], [(-1.80, -3.6, 1), (-0.99, -4.4, 1), (1.62, -4.0, -1)], W(6, "Weeks"), W(7, "At"), react=[(W(6, "captured"), "worried")])
row(CAMP, ["guards_01", "guards_02"], [(0.90, -3.0, -1), (2.25, -3.0, -1)], W(6, "captured"), W(7, "At"))
judy(CAMP + V(0.0, -2.7, Z), W(6, "Weeks"), W(7, "At"), h=0.72)
# registered
guard_reg = char("guard", CAMP + V(1.25, -3.1, Z), face=-1, expr="neutral"); guard_reg.gesture(W(7, "registered"), W(8, "She"), "point"); window_vis(guard_reg, W(7, "At"), W(8, "She"))
judy(CAMP + V(-0.3, -2.7, Z), W(7, "At"), W(9, "There"), h=0.76)
pow_board(W(7, "registered"), W(9, "There"), x=3.2)
row(CAMP, ["prisoners_04", "prisoners_05"], [(-1.71, -3.8, 1), (-1.08, -4.6, 1)], W(8, "She"), W(9, "There"), react=[(W(8, "only"), "shocked")])
# Frank rice
frank_rice = char("frank", CAMP + V(-1.25, -3.0, Z), face=1, expr="happy"); frank_rice.gesture(W(9, "shared"), W(10, "For"), "hold"); window_vis(frank_rice, W(9, "There"), W(10, "For"))
judy(CAMP + V(0.2, -2.7, Z), W(9, "There"), W(11, "In"), h=0.76)
_bowl = ball(0.2, CAMP + V(-0.55, -3.3, Z + 0.1), M("#f2ecdc", "fabric"), squash=(1, 1, 0.45), seg=16, name="rice_bowl")
show_at(_bowl, on_cut(W(9, "shared")) - PAD, on_cut(W(10, "For")) + PAD)
# warn guards
row(CAMP, ["prisoners_01", "prisoners_02", "prisoners_06"], [(-1.80, -3.8, 1), (-1.08, -4.6, 1), (1.53, -4.2, -1)], W(10, "For"), W(11, "In"), react=[(W(10, "warned"), "shocked")])
guard_warn = char("guard", CAMP + V(5.2, -2.6, Z), face=-1, expr="angry"); guard_warn.walk(W(10, "guards"), W(11, "In"), CAMP + V(3.6, -2.8, Z)); window_vis(guard_warn, W(10, "warned"), W(11, "In"))
# recaptured + railway
row(CAMP, ["guards_01", "guards_03"], [(1.08, -3.2, -1), (1.98, -3.6, -1)], W(12, "Recaptured"), W(12, "spent"))
judy(CAMP + V(-0.2, -2.7, Z), W(12, "Recaptured"), W(13, "In"), h=0.74)
row(CAMP, ["prisoners_01", "prisoners_02", "prisoners_03", "prisoners_04"], [(-2.07, -5.6, 1), (-1.17, -6.2, 1), (1.17, -6.2, -1), (2.07, -5.6, -1)], W(12, "spent"), W(13, "In"), react=[(W(12, "railway"), "determined")])
frank_rail = char("frank", CAMP + V(-1.25, -3.2, Z), face=1, expr="determined"); frank_rail.gesture(W(12, "building"), W(13, "In"), "reach"); window_vis(frank_rail, W(12, "spent"), W(13, "In"))
# free walk out
frank_free = char("frank", CAMP + V(-1.25, -3.2, Z), face=1, expr="grin"); frank_free.walk(W(13, "In"), W(13, "free"), CAMP + V(-0.8, -3.0, Z)); window_vis(frank_free, W(13, "In"), W(13, "sailed"))
d_free = judy(CAMP + V(-1.4, -2.6, Z), W(13, "In"), W(13, "sailed"), h=0.76)
key_move(d_free, W(13, "In"), W(13, "free"), to=CAMP + V(0.5, -2.6, Z), kind="linear")
row(CAMP, ["prisoners_05", "prisoners_06"], [(-1.98, -4.2, 1), (1.71, -4.2, -1)], W(13, "In"), W(13, "sailed"), react=[(W(13, "free"), "grin")])
# medal
judy(CAMP + V(0.0, -2.7, Z), W(14, "Britain"), W(15, "She"), h=0.78)
frank_medal = char("frank", CAMP + V(-1.25, -3.0, Z), face=1, expr="grin"); frank_medal.gesture(W(14, "Dickin"), W(15, "She"), "raise"); window_vis(frank_medal, W(14, "Britain"), W(15, "She"))
_medal = cyl(0.17, 0.05, CAMP + V(0.55, -3.1, Z + 0.72), GOLD, axis="Y", seg=24, name="medal")
_ribbon = box((0.16, 0.04, 0.34), CAMP + V(0.55, -3.1, Z + 1.0), M("#7a1a20", "fabric"), bevel=0.01, name="ribbon")
show_at(_medal, on_cut(W(14, "Dickin")) - PAD, on_cut(W(15, "She")) + PAD)
show_at(_ribbon, on_cut(W(14, "Dickin")) - PAD, on_cut(W(15, "She")) + PAD)
# ending
judy(CAMP + V(0.1, -2.6, Z), W(16, "A"), None, h=0.8)
frank_end = char("frank", CAMP + V(-1.25, -3.0, Z), face=1, expr="happy"); frank_end.gesture(W(16, "survived"), T.dur, "reach"); frank_end.expr(W(16, "never"), "grin"); window_vis(frank_end, W(16, "A"), None)
pow_board(W(16, "A"), None, x=3.2)
row(CAMP, ["prisoners_01", "prisoners_02"], [(-1.89, -4.0, 1), (2.07, -4.2, -1)], W(16, "A"), T.dur, react=[(W(16, "survived"), "happy")])

# ---------- MAP Singapore -> Lingga -> Medan
terrain(MAPS, size=(120, 120), hills=0.3, seed=40)
box((22, 15, 0.6), MAPS + V(0, 0, 0), M("#8a7a5a", "dirt", scale=1.0), bevel=0, name="map_ground")
mp = [box((7.6, 0.15, 5.0), MAPS + V(0, 0.1, 0.1), M("#2e4a5a", "paint", var=0.06), bevel=0.02, name="map_board"),
      box((7.8, 0.2, 0.15), MAPS + V(0, 0.1, 5.15), GOLD, bevel=0.01, name="map_trim"),
      text3d("SINGAPORE TO SUMATRA - 1942", MAPS + V(0, 0.02, 4.62), size=0.26, mat=M("#f4ecd8", emit=0.25), depth=0.008, name="map_title")]
for sx in (-4.0, 4.0): mp.append(box((0.18, 0.18, 2.6), MAPS + V(sx, 0.15, 0.0), M("#3b2a1e", "wood"), name="map_post"))
route = [(2.2, 3.9), (1.4, 3.2), (0.4, 2.7), (-0.8, 2.5), (-1.9, 2.9)]
mp.append(tube([MAPS + V(x, 0.0, z) for x, z in route], 0.05, M("#d63a2c"), name="route"))
for nm, x, z, lx in (("SINGAPORE", 2.2, 3.9, 0.35), ("LINGGA", 0.4, 2.7, 0.35), ("MEDAN", -1.9, 2.9, -0.2)):
    mp.append(ball(0.11, MAPS + V(x, 0.0, z), GOLD, seg=12, name="map_dot"))
    mp.append(text3d(nm, MAPS + V(x + lx, 0.0, z - 0.42), size=0.2, mat=M("#f4ecd8"), depth=0.004, name="map_label"))
mp.append(text3d("SUMATRA", MAPS + V(-2.2, 0.0, 1.3), size=0.24, mat=M("#7ac2e8"), depth=0.004, name="map_sum"))
map_g = group(mp, "map_card"); show_at(map_g, on_cut(W(2, "As")) - PAD, on_cut(W(2, "sank")) + PAD)
mountains(MAPS, n=10, dist=(330, 460), h=(80, 150), seed=41); toon_clouds(MAPS, seed=42)

# ---------- PHOTO PD Judy
def photo_card(path, at, w=3.4):
    import bmesh as _bm
    im = bpy.data.images.load(path); h = w * im.size[1] / max(1, im.size[0])
    m = bpy.data.materials.new("judy_photo"); m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]; tex = m.node_tree.nodes.new("ShaderNodeTexImage"); tex.image = im
    m.node_tree.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    bm = _bm.new(); vs = [bm.verts.new((-w/2,0,0)), bm.verts.new((w/2,0,0)), bm.verts.new((w/2,0,h)), bm.verts.new((-w/2,0,h))]
    f = bm.faces.new(vs); uvl = bm.loops.layers.uv.new("UVMap")
    for loop, co in zip(f.loops, ((0,0),(1,0),(1,1),(0,1))): loop[uvl].uv = co
    me = bpy.data.meshes.new("judy_photo"); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new("judy_photo", me); bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(m); ob.location = at; return ob, h
terrain(PHOTO, size=(120, 120), hills=0.3, seed=50)
box((22, 15, 0.06), PHOTO + V(0, 0, 0), M("#8a7a5a", "dirt", scale=1.0), bevel=0, name="photo_ground")
box((13, 0.4, 8.6), PHOTO + V(0, 2.4, 0), M("#6a625a", "paint", var=0.05), bevel=0.02, name="photo_wall")
_pp = os.path.join(os.path.dirname(os.path.abspath(__file__)), "photo_judy.jpg")
_photo, _ph = photo_card(_pp, PHOTO + V(0, 2.15, 1.7), w=3.3)
_frame = [box((3.5, 0.06, 0.12), PHOTO + V(0, 2.13, 1.7 + _ph + 0.06), GOLD, bevel=0.01, name="frame_top"),
          box((3.5, 0.06, 0.12), PHOTO + V(0, 2.13, 1.64), GOLD, bevel=0.01, name="frame_bottom"),
          box((0.12, 0.06, _ph + 0.24), PHOTO + V(-1.71, 2.13, 1.58), GOLD, bevel=0.01, name="frame_l"),
          box((0.12, 0.06, _ph + 0.24), PHOTO + V(1.71, 2.13, 1.58), GOLD, bevel=0.01, name="frame_r"),
          text3d("JUDY ON HMS GRASSHOPPER", PHOTO + V(0, 2.13, 1.28), size=0.2, mat=M("#f4ecd8", emit=0.25), depth=0.006, name="photo_cap"),
          text3d("PHOTOGRAPH - IWM HU 43990 - PUBLIC DOMAIN", PHOTO + V(0, 2.13, 0.9), size=0.14, mat=M("#e8c46a", emit=0.2), depth=0.006, name="photo_cap2")]
photo_g = group(_frame, "photo_frame")
show_at(_photo, on_cut(W(14, "animals")) - PAD, on_cut(W(15, "She")) + PAD)
show_at(photo_g, on_cut(W(14, "animals")) - PAD, on_cut(W(15, "She")) + PAD)
frank_photo = char("frank", PHOTO + V(-3.2, -1.2, Z), face=1, expr="happy"); window_vis(frank_photo, W(14, "animals"), W(15, "She"))
judy(PHOTO + V(3.1, -1.4, Z), W(14, "animals"), W(15, "She"), h=0.72)
light("POINT", PHOTO + V(0, -1.0, 5.0), energy=120, color=(1, 0.9, 0.75), radius=0.3, reach=10)
mountains(PHOTO, n=10, dist=(330, 460), h=(80, 150), seed=51); toon_clouds(PHOTO, seed=52)

# ---------- shots
P = lambda o, x, y, z: o + V(x, y, z)
S, SD, SM, SG, I = "story_day", "story_late", "story_morning", "story_gold", "story_room"
Cam(0.0, W(0, "prisoner"), P(CAMP, 0, -2.6, 1.25), size="full", height="chest", yaw=14, dist=4.7, pitch=-3, screen=(0.5, 0.5), look=SM, name="hook").push(0.15).arc(-10)
Cam(W(0, "prisoner"), W(1, "You"), P(CAMP, 0.6, -2.6, 1.20), size="full", height="chest", yaw=-14, into="cut", look=SM, name="number", dist=3.30)
Cam(W(1, "You"), W(1, "Grasshopper"), P(SHIP, -0.4, -0.6, 1.6), size="full", height="chest", yaw=12, dist=3.74, pitch=-3, look=S, name="mascot").arc(-8)
Cam(W(1, "Grasshopper"), W(2, "As"), P(SHIP, -0.55, -0.8, 1.2), size="full", height="chest", yaw=-12, into="cut", look=S, name="deck", dist=4.1)
Cam(W(2, "As"), W(2, "sank"), P(MAPS, 0, 0, 2.7), size="medium", height="eye", yaw=0, dist=8.6, into="cut", look=S, name="map").push(0.15)
Cam(W(2, "sank"), W(3, "Judy"), P(SHIP, 0, -0.4, 1.8), size="wide", height="chest", yaw=14, dist=4.73, pitch=-3, look=SD, name="sinking").arc(-8)
Cam(W(3, "Judy"), W(3, "swam"), P(ISLE, -1.8, -2.6, 1.25), size="full", height="chest", yaw=-12, into="cut", look=S, name="ashore", dist=3.63)
Cam(W(3, "swam"), W(4, "On"), P(ISLE, -0.4, -2.6, 1.25), size="wide", height="chest", yaw=12, dist=4.40, pitch=-3, look=S, name="survivors").arc(-8)
Cam(W(4, "On"), W(4, "dug"), P(ISLE, -0.2, -2.6, 1.20), size="full", height="chest", yaw=-12, into="cut", look=S, name="no_water", dist=3.41)
Cam(W(4, "dug"), W(5, "That"), P(ISLE, -0.05, -2.7, 0.95), size="full", height="chest", yaw=8, dist=4.5, look=S, name="spring").arc(-8)
Cam(W(5, "That"), W(5, "alive"), P(ISLE, -0.4, -2.6, 1.20), size="full", height="chest", yaw=-14, into="cut", look=S, name="water", dist=3.41)
Cam(W(5, "alive"), W(6, "Weeks"), P(ISLE, 0, -2.6, 1.25), size="wide", height="chest", yaw=10, dist=4.62, pitch=-3, look=SM, name="alive_wide").arc(-8)
Cam(W(6, "Weeks"), W(6, "captured"), P(CAMP, 0, -2.6, 1.25), size="wide", height="chest", yaw=-10, dist=4.51, pitch=-3, look=S, name="sumatra").arc(8)
Cam(W(6, "captured"), W(7, "At"), P(CAMP, 0.4, -2.6, 1.20), size="full", height="chest", yaw=12, into="cut", look=S, name="captured", dist=3.63)
Cam(W(7, "At"), W(7, "registered"), P(CAMP, -0.4, -2.6, 1.25), size="wide", height="chest", yaw=-8, dist=4.73, pitch=-3, look=S, name="medan_label").arc(8)
Cam(W(7, "registered"), W(8, "She"), P(CAMP, 1.2, -2.6, 1.20), size="full", height="chest", yaw=-12, into="cut", look=S, name="registered", dist=3.41)
Cam(W(8, "She"), W(9, "There"), P(CAMP, -0.85, -2.6, 1.25), size="full", height="chest", yaw=10, dist=4.6, look=S, name="only_dog").arc(-8)
Cam(W(9, "There"), W(9, "shared"), P(CAMP, -0.6, -2.6, 1.20), size="full", height="chest", yaw=-12, into="cut", look=SM, name="frank", dist=3.30)
Cam(W(9, "shared"), W(10, "For"), P(CAMP, -0.7, -2.6, 1.00), size="full", height="chest", yaw=12, dist=3.08, look=SM, name="rice").arc(-8)
Cam(W(10, "For"), W(10, "warned"), P(CAMP, -0.4, -2.6, 1.25), size="full", height="chest", yaw=-12, into="cut", look=S, name="warn", dist=3.63)
Cam(W(10, "warned"), W(11, "In"), P(CAMP, 1.4, -2.6, 1.25), size="full", height="chest", yaw=12, dist=3.74, look=SD, name="guards_near").arc(-8)
Cam(W(11, "In"), W(11, "torpedoed"), P(SHIP, 0, -0.4, 1.8), size="wide", height="chest", yaw=-12, dist=5.6, pitch=-3, look=S, name="prison_ship").arc(8)
Cam(W(11, "torpedoed"), W(11, "helped"), P(SHIP, -0.1, -0.4, 2.05), size="full", height="chest", yaw=10, into="cut", look=SD, name="torpedoed", dist=6.4)
Cam(W(11, "helped"), W(12, "Recaptured"), P(ISLE, 0, -2.6, 1.25), size="wide", height="chest", yaw=-10, dist=4.29, pitch=-3, look=S, name="wreckage").arc(8)
Cam(W(12, "Recaptured"), W(12, "spent"), P(CAMP, 0.6, -2.6, 1.25), size="full", height="chest", yaw=12, into="cut", look=S, name="recaptured", dist=3.52)
Cam(W(12, "spent"), W(13, "In"), P(CAMP, 0, -2.6, 1.25), size="wide", height="chest", yaw=-10, dist=4.84, pitch=-4, look=S, name="railway").arc(8)
Cam(W(13, "In"), W(13, "free"), P(CAMP, -0.4, -2.6, 1.25), size="full", height="chest", yaw=12, dist=3.74, look=SM, name="walk_out").arc(-8)
Cam(W(13, "free"), W(14, "Britain"), P(SHIP, -0.4, -0.6, 1.6), size="full", height="chest", yaw=-12, into="cut", look=SM, name="home", dist=3.63)
Cam(W(14, "Britain"), W(14, "animals"), P(CAMP, -0.4, -2.6, 1.25), size="full", height="chest", yaw=12, dist=3.63, pitch=-3, look=S, name="medal_label").arc(-8)
Cam(W(14, "animals"), W(15, "She"), P(PHOTO, 0, 2.15, 3.6), size="medium", height="eye", yaw=0, dist=7.2, into="cut", look=I, name="photo").push(0.1)
Cam(W(15, "She"), W(16, "A"), P(ISLE, -0.4, -2.6, 1.25), size="full", height="chest", yaw=-12, dist=3.74, pitch=-3, look=SG, name="africa").arc(8)
c_end = Cam(W(16, "A"), T.dur, P(CAMP, 0.2, -2.6, 1.25), size="full", height="chest", yaw=14, into="cut", dist=3.0, look=SG, name="punchline")
c_end.move(at=W(16, "A") + 0.05, dur=1.6, pull=0.7, pitch=6, z=1.2)
