# Christmas Truce 1914. Kit v3 art look, History Rush extras:
# year-and-place label boards, a drawn map shot, a real PD photo frame (IWM Q 50719).
from studio import *
from mathutils import Matrix
from studio import _constant

FRONT, MAPS, PHOTO = V(0, 0, 0), V(1000, 1000, 0), V(-1000, 1000, 0)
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

def label_board(O, x, y, line1, line2, t_on, t_off, w=4.4, ts=1.0, zoff=0.0):
    parts = [box((w, 0.1, 1.5), O + V(x, y, 0.6 + zoff), M("#2b2620", "planks", scale=0.4), bevel=0.02, name="label_board"),
             box((w + 0.16, 0.12, 0.1), O + V(x, y, 2.07 + zoff), M("#d9ac3c", "gold"), bevel=0.01, name="label_trim"),
             text3d(line1, O + V(x, y - 0.07, 1.72 + zoff), size=0.34 * ts, mat=M("#f4ecd8", emit=0.25), depth=0.008, name="label_l1"),
             text3d(line2, O + V(x, y - 0.07, 1.18 + zoff), size=0.24 * ts, mat=M("#e8c46a", emit=0.2), depth=0.008, name="label_l2")]
    for sx in (-w * 0.38, w * 0.38):
        parts.append(box((0.12, 0.12, 1.4 + zoff), O + V(x + sx, y + 0.05, 0), M("#3b2a1e", "wood"), name="label_post"))
    g = group(parts, "label_board")
    show_at(g, on_cut(t_on) - PAD, on_cut(t_off) + PAD)
    return g

BRICK = M("#a26150", "brick", scale=0.9, key="wall_brick_red_v3")
STONE = M("#b9ab92", "stone", scale=1.4, key="wall_stone")
SLATE = M("#4b5262", "brick", scale=0.45, color2="#3a404c")
GOLD = M("#d9ac3c", "gold"); PAPER = M("#f2ecdc")
RWOOD = M("#6b4423", "wood", scale=0.3)
CANVAS = M("#e8dcc0", "fabric"); MUD = M("#5d4a36", "dirt", scale=1.2)
SNOW = M("#e9eff4", "snow", scale=1.0)
PINE = M("#2e5a3c", "fabric"); PINE2 = M("#3a6e4a", "fabric")
CANDLE = M("#ffca6a", "glow", emit=2.2)
DARK = M("#2a2c31", "metal", rough=0.4)

def plain_crate(at, s=0.7, rot=0):
    return box((s, s, s * 0.8), at, M("#b98a5a", "planks", scale=0.5), bevel=0.02, rot=(0, 0, rot), name="plain_crate")

def xmas_tree(at, s=1.0, candles=True, name="xmas"):
    parts = [cyl(0.09 * s, 0.7 * s, at + V(0, 0, Z), RWOOD, seg=10, name=name + "_trunk")]
    for dz, rr in ((0.55, 0.95), (1.15, 0.75), (1.7, 0.52), (2.2, 0.32)):
        parts.append(cone(rr * s, 0.95 * s, at + V(0, 0, (Z + dz) * s), PINE if dz < 1.5 else PINE2, seg=18, name=name + "_cone"))
    parts.append(ball(0.11 * s, at + V(0, 0, Z + 2.78 * s), GOLD, seg=10, name=name + "_star"))
    if candles:
        for k in range(10):
            a = k * 2.4
            rr = (0.82 - (k % 3) * 0.2) * s
            zz = Z + (0.85 + (k % 4) * 0.42) * s
            parts.append(ball(0.055 * s, at + V(math.cos(a) * rr, math.sin(a) * rr - 0.12 * s, zz), CANDLE, seg=8, name=name + "_candle"))
    return group(parts, name, at=at)

def cross(at, s=1.0, name="cross"):
    return group([box((0.09, 0.09, 1.05 * s), at + V(0, 0, Z), RWOOD, bevel=0.01, name=name + "_v"),
                  box((0.55 * s, 0.09, 0.09), at + V(0, 0, Z + 0.72 * s), RWOOD, bevel=0.01, name=name + "_h")], name, at=at)

def soldier_row(O, names, spots, t_on, t_off, react=(), musket=False):
    out = []
    for nm, (x, y, fc) in zip(names, spots):
        c = char(nm, O + V(x, y, Z), face=fc, expr="neutral")
        if musket:
            c.carry("musket", side="l", lean=20.0)
        c.bounce(t_on + 0.3, t_off, amp=0.012, hz=3.2)
        for tt, ex in react:
            c.expr(tt, ex)
        window_vis(c, t_on, t_off)
        out.append(c)
    return out

# ================================================================= FRONT: no man's land, snow
terrain(FRONT, size=(170, 170), hills=0.35, seed=3)
box((46, 30, 0.06), FRONT + V(0, 0, 0), SNOW, bevel=0, name="snow_ground")
for (x, y, r) in ((-6, -1, 1.6), (5.5, 3.5, 1.9), (-2, 5.5, 1.3), (8, -3, 1.4), (-9.5, 3, 1.5)):
    ball(r, FRONT + V(x, y, Z - r * 0.82), MUD, squash=(1, 1, 0.35), seg=18, name="crater")
for (x, y) in ((-4, -4.5), (3, -5), (7, 0.5), (-8, 0)):
    ball(0.9, FRONT + V(x, y, Z - 0.72), M("#7a94a8", "water"), squash=(1.4, 1, 0.18), seg=16, name="puddle")
# German parapet (back) + British parapet (front corners)
for k in range(8):
    art_card("sandbags", FRONT + V(-14 + k * 4.0, 8.2, Z), w=2.8, billboard=True, depth=0.6)
for x in (-13, -9.5, 9.5, 13):
    art_card("sandbags", FRONT + V(x, -7.6, Z), w=2.6, billboard=True, depth=0.6)
for x in (-16, -11, 11, 16):
    box((3.2, 0.18, 1.1), FRONT + V(x, 9.6, Z), RWOOD, bevel=0.02, name="trench_boards")
# ruined houses + broken trees behind German line
house(FRONT + V(-19, 13, 0), w=6.5, d=4.5, h=4.0, wall="#c9b48a", roof=PAL["roof_slate"], seed=21, floors=2)
house(FRONT + V(19, 13, 0), w=6.5, d=4.5, h=3.6, wall="#d9c7a5", roof=PAL["roof_red"], seed=22)
house(FRONT + V(0, 16, 0), w=7, d=4.5, h=4.4, wall="#b8a888", roof=PAL["roof_slate"], seed=23, floors=2)
for x in (-15, -8, 8, 15):
    tree(FRONT + V(x, 11.5, Z), kind="pine", h=6.0, seed=int(abs(x * 2)))
for x in (-12, 12.5):
    cyl(0.14, 3.4, FRONT + V(x, 5.5, Z), M("#4a3a2a", "wood"), seg=8, name="broken_tree")
    tube([FRONT + V(x, 5.5, Z + 2.6), FRONT + V(x + 1.0, 5.5, Z + 3.4)], 0.06, M("#4a3a2a", "wood"), name="broken_branch")
# barbed wire stakes mid-field
for x in range(-14, 15, 4):
    cyl(0.05, 1.0, FRONT + V(x, 6.2, Z), RWOOD, seg=8, name="wire_stake")
tube([FRONT + V(x, 6.2, Z + 0.85) for x in range(-14, 15, 2)], 0.018, DARK, name="wire_top")
tube([FRONT + V(x, 6.2, Z + 0.5) for x in range(-14, 15, 2)], 0.018, DARK, name="wire_low")
plain_crate(FRONT + V(-7.6, -5.4, Z), s=0.8, rot=12); barrel(FRONT + V(7.8, -5.6, Z))
plain_crate(FRONT + V(8.8, -4.8, Z), s=0.65, rot=-8)
art_card("sack", FRONT + V(-6.4, -5.8, Z), h=0.7, billboard=True, depth=0.4)
art_backdrop("far_trees", FRONT, yaw=90, dist=155, width=220, z=-1.0)
mountains(FRONT, n=12, dist=(340, 470), h=(70, 140), seed=5)
toon_clouds(FRONT, seed=6)
scatter(FRONT + V(0, -9, 0), size=(44, 5), n=200, seed=14)
art_scatter(("tuft_a", "weed"), FRONT + V(0, -5, Z), size=(26, 4), n=22, h=(0.18, 0.32), seed=34)
art_scatter(("tuft_a", "weed"), FRONT + V(0, 0.5, Z), size=(30, 6), n=26, h=(0.16, 0.3), seed=35)
for (x, y, r) in ((-3.5, -0.5, 1.1), (2.5, 1.2, 1.2), (6.5, -1.5, 1.0), (-7.5, 1.5, 1.2)):
    ball(r, FRONT + V(x, y, Z - r * 0.86), MUD, squash=(1.3, 1, 0.3), seg=16, name="mud_patch")

# hero Christmas tree with candles on German parapet (motif, hook + ending)
hero_tree = xmas_tree(FRONT + V(-1.9, 7.4, Z), s=1.55, name="hero_tree")
for x in (-7.5, 7.5):
    xmas_tree(FRONT + V(x, 7.9, Z), s=0.8, name="side_tree")
label_board(FRONT, -0.6, 6.0, "1914", "NEAR YPRES, BELGIUM", W(1, "You"), W(1, "December"), w=4.4, ts=0.9, zoff=0.8)
label_board(FRONT, 2.6, 7.0, "CHRISTMAS EVE", "24 DECEMBER 1914", W(5, "But"), W(5, "candles"), w=3.8, ts=0.82, zoff=0.9)
label_board(FRONT, -3.3, 6.0, "CHRISTMAS DAY", "25 DECEMBER 1914", W(8, "On"), W(8, "shook"), w=4.8, ts=0.82)
label_board(FRONT, 3.3, 6.0, "1915", "NO SECOND TRUCE", W(15, "Next"), W(16, "Then"), w=4.6, ts=0.9)

# hook: brit + german handshake centre, tree behind
brit_hook = char("brit", FRONT + V(-1.1, -2.6, Z), face=1, expr="happy")
brit_hook.gesture(0.1, W(0, "Christmas"), "reach"); brit_hook.expr(W(0, "met"), "grin")
window_vis(brit_hook, None, W(1, "You"))
ger_hook = char("german", FRONT + V(1.1, -2.6, Z), face=-1, expr="happy")
ger_hook.gesture(0.1, W(0, "Christmas"), "reach"); ger_hook.expr(W(0, "met"), "grin")
window_vis(ger_hook, None, W(1, "You"))
soldier_row(FRONT, ["british_01", "british_02", "germans_01", "germans_02"],
            [(-4.6, -3.6, 1), (-3.2, -4.6, 1), (3.4, -4.6, -1), (4.8, -3.6, -1)],
            0.0, W(1, "You"), react=[(W(0, "Christmas"), "happy")])

# setup wide: both rows in trenches, label
soldier_row(FRONT, ["british_03", "british_04", "british_05", "british_06"],
            [(-6.5, -4.2, 1), (-4.8, -5.2, 1), (-3.1, -4.2, 1), (-1.6, -5.2, 1)],
            W(1, "You"), W(2, "Rain"), react=[(W(1, "frozen"), "worried")])
soldier_row(FRONT, ["germans_03", "germans_04", "germans_05", "germans_06"],
            [(1.8, -5.2, -1), (3.4, -4.2, -1), (5.0, -5.2, -1), (6.7, -4.2, -1)],
            W(1, "You"), W(2, "Rain"), react=[(W(1, "frozen"), "worried")], musket=True)

# flooded trench + unburied crosses
brit_rain = char("brit", FRONT + V(-1.8, -3.2, Z), face=1, expr="sad")
brit_rain.gesture(W(2, "Rain"), W(3, "The"), "shrug"); brit_rain.expr(W(2, "dead"), "worried")
window_vis(brit_rain, W(2, "Rain"), W(3, "The"))
scout_rain = char("scout_b", FRONT + V(0.2, -4.0, Z), face=1, expr="worried")
window_vis(scout_rain, W(2, "Rain"), W(3, "The"))
for k, x in enumerate((2.2, 3.3, 4.4)):
    _cx = cross(FRONT + V(x, -2.4 - (k % 2) * 0.6, Z), s=1.3)
    show_at(_cx, on_cut(W(2, "Rain")) - PAD, on_cut(W(3, "The")) + PAD)
plain_crate(FRONT + V(-4.2, -4.4, Z), s=0.8, rot=10)
art_card("sack", FRONT + V(-3.4, -3.6, Z), h=0.65, billboard=True, depth=0.4)

# pope refused + officer quote (HQ corner)
officer = char("officer", FRONT + V(-0.4, -3.0, Z), face=1, expr="angry")
officer.gesture(W(3, "refused"), W(5, "But"), "fist"); officer.expr(W(4, "talking"), "angry")
officer.say(W(4, "No"), W(5, "But"))
window_vis(officer, W(3, "The"), W(5, "But"))
brit_hq = char("brit", FRONT + V(1.6, -3.8, Z), face=-1, expr="worried")
brit_hq.expr(W(4, "enemy"), "sad")
window_vis(brit_hq, W(3, "The"), W(5, "But"))
box((1.5, 0.12, 1.05), FRONT + V(-3.1, -0.4, Z + 0.75), PAPER, bevel=0.01, name="order_paper")
box((1.6, 0.1, 0.12), FRONT + V(-3.1, -0.4, Z + 1.32), RWOOD, bevel=0.01, name="paper_top")
text3d("ORDERS", FRONT + V(-3.1, -0.5, Z + 1.0), size=0.24, mat=M("#2b2620"), depth=0.005, name="orders_text")
for _nm in ("order_paper", "paper_top", "orders_text"):
    show_at(bpy.data.objects[_nm], on_cut(W(3, "The")) - PAD, on_cut(W(5, "But")) + PAD)

# Christmas Eve trees + singing
soldier_row(FRONT, ["germans_01", "germans_02", "germans_03", "germans_04"],
            [(-4.8, 4.6, 1), (-3.0, 5.4, 1), (3.2, 5.4, -1), (5.0, 4.6, -1)],
            W(5, "But"), W(7, "Scouts"), react=[(W(6, "sang"), "happy")])
ger_sing = char("german", FRONT + V(-1.4, -2.8, Z), face=1, expr="happy")
ger_sing.gesture(W(6, "sang"), W(7, "Scouts"), "wave"); ger_sing.gag(W(6, "Silent"), W(7, "Scouts"), "notes")
window_vis(ger_sing, W(6, "Then"), W(7, "Scouts"))
brit_sing = char("brit", FRONT + V(1.6, -3.4, Z), face=-1, expr="happy")
brit_sing.gesture(W(6, "answered"), W(7, "Scouts"), "wave"); brit_sing.gag(W(6, "carols"), W(7, "Scouts"), "notes")
window_vis(brit_sing, W(6, "British"), W(7, "Scouts"))
soldier_row(FRONT, ["british_01", "british_02", "british_03"],
            [(-5.2, -4.4, 1), (-3.6, -5.2, 1), (4.6, -4.6, -1)],
            W(6, "British"), W(7, "Scouts"), react=[(W(6, "carols"), "happy")])

# scouts meet + agree
scout_b1 = char("scout_b", FRONT + V(-3.4, -3.0, Z), face=1, expr="worried")
scout_b1.walk(W(7, "Scouts"), W(7, "agreed"), FRONT + V(-0.9, -3.0, Z))
scout_b1.expr(W(7, "agreed"), "happy"); scout_b1.gesture(W(7, "agreed"), W(8, "On"), "reach")
window_vis(scout_b1, W(7, "Scouts"), W(8, "On"))
scout_g1 = char("scout_g", FRONT + V(3.4, -3.0, Z), face=-1, expr="worried")
scout_g1.walk(W(7, "Scouts"), W(7, "agreed"), FRONT + V(0.9, -3.0, Z))
scout_g1.expr(W(7, "agreed"), "happy"); scout_g1.gesture(W(7, "agreed"), W(8, "On"), "reach")
window_vis(scout_g1, W(7, "Scouts"), W(8, "On"))

# Christmas morning climb out + handshake groups
for k in range(4):
    c = char(f"british_0{k + 1}", FRONT + V(-6.5 + k * 1.7, -5.4, Z), face=1, expr="happy")
    c.walk(W(8, "On"), W(9, "They"), FRONT + V(-4.6 + k * 1.6, -3.4 - (k % 2), Z))
    window_vis(c, W(8, "On"), W(9, "They"))
for k in range(4):
    c = char(f"germans_0{k + 1}", FRONT + V(6.5 - k * 1.7, 4.8, Z), face=-1, expr="happy")
    c.walk(W(8, "On"), W(9, "They"), FRONT + V(4.6 - k * 1.6, -3.4 - (k % 2), Z))
    window_vis(c, W(8, "On"), W(9, "They"))
brit_morn = char("brit", FRONT + V(-1.1, -2.6, Z), face=1, expr="grin")
brit_morn.gesture(W(8, "shook"), W(9, "They"), "reach")
window_vis(brit_morn, W(8, "On"), W(9, "They"))
ger_morn = char("german", FRONT + V(1.1, -2.6, Z), face=-1, expr="grin")
ger_morn.gesture(W(8, "shook"), W(9, "They"), "reach")
window_vis(ger_morn, W(8, "On"), W(9, "They"))

# swap gifts + family photographs
brit_swap = char("brit", FRONT + V(-1.3, -2.8, Z), face=1, expr="happy")
brit_swap.gesture(W(9, "swapped"), W(10, "One"), "reach")
window_vis(brit_swap, W(9, "They"), W(10, "One"))
ger_swap = char("german", FRONT + V(1.3, -2.8, Z), face=-1, expr="happy")
ger_swap.gesture(W(9, "buttons"), W(10, "One"), "hold")
window_vis(ger_swap, W(9, "They"), W(10, "One"))
_swap_props = [plain_crate(FRONT + V(0, -4.3, Z), s=0.85, rot=6),
               art_card("sack", FRONT + V(-2.6, -4.2, Z), h=0.68, billboard=True, depth=0.4),
               art_card("sack", FRONT + V(2.6, -4.2, Z), h=0.68, billboard=True, depth=0.4, flip=True)]
for _o in _swap_props:
    if _o is not None:
        show_at(_o, on_cut(W(9, "They")) - PAD, on_cut(W(10, "One")) + PAD)
_fp = box((0.55, 0.05, 0.7), FRONT + V(0.55, -3.5, Z + 0.95), PAPER, bevel=0.01, rot=(0, 0, -8), name="family_photo")
show_at(_fp, on_cut(W(9, "They")) - PAD, on_cut(W(10, "One")) + PAD)
soldier_row(FRONT, ["british_05", "germans_05", "british_06", "germans_06"],
            [(-4.4, -4.0, 1), (4.4, -4.0, -1), (-3.0, -5.2, 1), (3.0, -5.2, -1)],
            W(9, "They"), W(10, "One"), react=[(W(9, "photographs"), "happy")])

# haircut in the open
ger_cut = char("german", FRONT + V(0.4, -3.0, Z), face=-1, expr="happy")
window_vis(ger_cut, W(10, "One"), W(11, "In"))
brit_cut = char("brit", FRONT + V(-0.9, -3.2, Z), face=1, expr="grin")
brit_cut.gesture(W(10, "cut"), W(11, "In"), "reach")
window_vis(brit_cut, W(10, "One"), W(11, "In"))
_hc = plain_crate(FRONT + V(0.4, -4.1, Z), s=0.62, rot=4)
show_at(_hc, on_cut(W(10, "One")) - PAD, on_cut(W(11, "In")) + PAD)
soldier_row(FRONT, ["british_07", "germans_07"],
            [(-3.4, -4.2, 1), (3.4, -4.2, -1)],
            W(10, "One"), W(11, "In"), react=[(W(10, "hair"), "grin")])

# football kickabout
_bp = [ball(0.34, FRONT + V(-1.6, -3.6, Z + 0.34), M("#f2ecdc", "fabric"), seg=20, name="football")]
for dx, dy in ((-0.2, -0.2), (0.22, 0.1), (0.0, 0.26)):
    _bp.append(ball(0.12, FRONT + V(-1.6 + dx, -3.6 + dy - 0.18, Z + 0.42), M("#2b2620", "fabric"), seg=10, name="ball_patch"))
ball_ob = group(_bp, "football_g", at=FRONT + V(-1.6, -3.6, Z + 0.34))
key_move(ball_ob, W(11, "kicked"), W(12, "Together"), to=FRONT + V(1.8, -3.2, Z + 0.5), kind="inout")
show_at(ball_ob, on_cut(W(11, "In")) - PAD, on_cut(W(12, "Together")) + PAD)
for k in range(3):
    c = char(f"british_0{k + 1}", FRONT + V(-4.2 + k * 1.9, -4.4, Z), face=1, expr="grin")
    c.bounce(W(11, "kicked"), W(12, "Together"), amp=0.05, hz=2.6)
    window_vis(c, W(11, "In"), W(12, "Together"))
for k in range(3):
    c = char(f"germans_0{k + 1}", FRONT + V(4.2 - k * 1.9, -4.4, Z), face=-1, expr="grin")
    c.bounce(W(11, "kicked"), W(12, "Together"), amp=0.05, hz=2.6)
    window_vis(c, W(11, "In"), W(12, "Together"))

# burial together: crosses row, bowed heads
for k, x in enumerate((-1.8, -0.6, 0.6, 1.8, 3.0)):
    _bx = cross(FRONT + V(x, 0.5, Z), s=1.55)
    show_at(_bx, on_cut(W(12, "Together")) - PAD, on_cut(W(13, "It")) + PAD)
brit_bury = char("brit", FRONT + V(-1.5, -2.4, Z), face=1, expr="sad")
brit_bury.tilt(W(12, "buried"), W(13, "It"), 12)
window_vis(brit_bury, W(12, "Together"), W(13, "It"))
ger_bury = char("german", FRONT + V(1.5, -2.4, Z), face=-1, expr="sad")
ger_bury.tilt(W(12, "buried"), W(13, "It"), 12)
window_vis(ger_bury, W(12, "Together"), W(13, "It"))
soldier_row(FRONT, ["british_04", "germans_04", "british_08", "germans_08"],
            [(-4.2, -3.6, 1), (4.2, -3.6, -1), (-2.9, -4.8, 1), (2.9, -4.8, -1)],
            W(12, "Together"), W(13, "It"), react=[(W(12, "buried"), "sad")])

# fighting elsewhere: distant smoke, officer watches
for k, x in enumerate((-11, 11, 14)):
    _pf = art_card("puff", FRONT + V(x, 10.5, Z + 2.2 + k * 0.5), h=2.2, billboard=True)
    if _pf is not None:
        show_at(_pf, on_cut(W(13, "other")) - PAD, on_cut(W(14, "By")) + PAD)
officer_far = char("officer", FRONT + V(-1.6, -3.2, Z), face=1, expr="angry")
officer_far.gesture(W(13, "fighting"), W(14, "By"), "point")
window_vis(officer_far, W(13, "other"), W(14, "By"))
soldier_row(FRONT, ["germans_02", "germans_03"],
            [(2.2, -4.2, -1), (3.8, -3.4, -1)],
            W(13, "other"), W(14, "By"), react=[(W(13, "never"), "worried")], musket=True)

# Boxing Day: walk back apart + orders banned
for k in range(3):
    c = char(f"british_0{k + 2}", FRONT + V(-1.5 - k * 1.2, -3.2, Z), face=-1, expr="sad")
    c.walk(W(14, "By"), W(15, "Next"), FRONT + V(-2.8 - k * 0.6, -4.2, Z))
    window_vis(c, W(14, "By"), W(15, "Next"))
for k in range(3):
    c = char(f"germans_0{k + 2}", FRONT + V(1.5 + k * 1.2, -3.2, Z), face=1, expr="sad")
    c.walk(W(14, "By"), W(15, "Next"), FRONT + V(2.8 + k * 0.6, 2.6, Z))
    window_vis(c, W(14, "By"), W(15, "Next"))
officer_ban = char("officer", FRONT + V(0, -4.6, Z), face=1, expr="angry")
officer_ban.gesture(W(14, "orders"), W(15, "Next"), "fist")
window_vis(officer_ban, W(14, "orders"), W(15, "Next"))

# next Christmas: guns firing, no repeat
_cannons = []
for x in (-8, 8):
    _cannons.append(cyl(0.26, 2.4, FRONT + V(x, 5.2, Z + 0.7), DARK, axis="Y", seg=18, name="cannon"))
    _cannons.append(ball(0.5, FRONT + V(x - 0.8, 6.0, Z + 0.5), RWOOD, squash=(0.25, 1, 1), seg=16, name="cannon_wheel"))
    _cannons.append(ball(0.5, FRONT + V(x + 0.8, 6.0, Z + 0.5), RWOOD, squash=(0.25, 1, 1), seg=16, name="cannon_wheel2"))
    _cannons.append(art_card("puff", FRONT + V(x, 3.6, Z + 1.1), h=1.5, billboard=True))
for _o in _cannons:
    if _o is not None:
        show_at(_o, on_cut(W(15, "Next")) - PAD, on_cut(W(16, "Then")) + PAD)
soldier_row(FRONT, ["germans_05", "germans_06", "germans_07", "germans_08"],
            [(-4.6, -3.8, 1), (-2.8, -4.8, 1), (2.8, -4.8, -1), (4.6, -3.8, -1)],
            W(15, "Next"), W(16, "Then"), react=[(W(15, "firing"), "determined")], musket=True)
officer_1915 = char("officer", FRONT + V(0, -3.2, Z), face=1, expr="determined")
officer_1915.gesture(W(15, "commanders"), W(16, "Then"), "point")
window_vis(officer_1915, W(15, "Next"), W(16, "Then"))

# walk back, war goes on
brit_back = char("brit", FRONT + V(-1.2, -2.8, Z), face=-1, expr="sad")
brit_back.walk(W(16, "Then"), W(17, "For"), FRONT + V(-2.6, -4.2, Z))
window_vis(brit_back, W(16, "Then"), W(17, "For"))
ger_back = char("german", FRONT + V(1.2, -2.8, Z), face=1, expr="sad")
ger_back.walk(W(16, "Then"), W(17, "For"), FRONT + V(3.2, 2.4, Z))
window_vis(ger_back, W(16, "Then"), W(17, "For"))
soldier_row(FRONT, ["british_01", "germans_01"],
            [(-4.0, -4.2, -1), (4.6, 2.2, 1)],
            W(16, "Then"), W(17, "For"), react=[(W(16, "war"), "sad")])

# ending golden: handshake + hero tree motif
brit_end = char("brit", FRONT + V(-1.1, -2.6, Z), face=1, expr="happy")
brit_end.gesture(W(17, "chose"), T.dur, "reach"); brit_end.expr(W(17, "peace"), "grin")
window_vis(brit_end, W(17, "For"), None)
ger_end = char("german", FRONT + V(1.1, -2.6, Z), face=-1, expr="happy")
ger_end.gesture(W(17, "chose"), T.dur, "reach"); ger_end.expr(W(17, "peace"), "grin")
window_vis(ger_end, W(17, "For"), None)
soldier_row(FRONT, ["british_02", "british_03", "germans_02", "germans_03"],
            [(-3.9, -3.8, 1), (-2.7, -4.8, 1), (2.8, -4.8, -1), (4.0, -3.8, -1)],
            W(17, "For"), T.dur, react=[(W(17, "peace"), "happy")])

# ================================================================= MAPS: Western Front, Ypres
terrain(MAPS, size=(120, 120), hills=0.3, seed=40)
box((22, 15, 0.6), MAPS + V(0, 0, 0), M("#8a7a5a", "dirt", scale=1.0), bevel=0, name="map_ground")
map_parts = [box((7.6, 0.15, 5.0), MAPS + V(0, 0.1, 0.1), M("#2e4a5a", "paint", var=0.06), bevel=0.02, name="map_board"),
             box((7.8, 0.2, 0.15), MAPS + V(0, 0.1, 5.15), GOLD, bevel=0.01, name="map_trim"),
             text3d("WESTERN FRONT  -  1914", MAPS + V(0, 0.02, 4.62), size=0.3, mat=M("#f4ecd8", emit=0.25), depth=0.008, name="map_title")]
for sx in (-4.0, 4.0):
    map_parts.append(box((0.18, 0.18, 2.6), MAPS + V(sx, 0.15, 0.0), M("#3b2a1e", "wood"), name="map_post"))
# coastline + front line trench zigzag
coast = [(-2.8, 4.1), (-2.2, 3.5), (-1.8, 2.8), (-2.0, 2.0), (-1.6, 1.2), (-1.9, 0.6)]
map_parts.append(tube([MAPS + V(x, 0.0, z) for (x, z) in coast], 0.045, M("#7ac2e8"), name="coast"))
front_line = [(-1.5, 4.0), (-0.9, 3.55), (-1.25, 3.1), (-0.6, 2.65), (-0.95, 2.2), (-0.35, 1.75), (-0.7, 1.3), (-0.1, 0.85)]
map_parts.append(tube([MAPS + V(x, 0.0, z) for (x, z) in front_line], 0.055, M("#d63a2c"), name="front_line"))
map_parts.append(tube([MAPS + V(x + 0.45, 0.0, z) for (x, z) in front_line], 0.04, M("#e8c46a"), name="german_line"))
for (nm, x, z, col, lx) in (("YPRES", -1.05, 3.55, "#d9ac3c", 1.15), ("BELGIUM", -2.5, 2.2, "#7ac2e8", 0.95), ("FRANCE", -1.7, 0.95, "#f4ecd8", 0.55)):
    map_parts.append(ball(0.1, MAPS + V(x, 0.0, z), M(col), seg=12, name="map_dot"))
    map_parts.append(text3d(nm, MAPS + V(x + lx, 0.0, z - 0.05), size=0.19, mat=M("#f4ecd8"), depth=0.004, name="map_label"))
map_parts.append(text3d("BRITISH LINE", MAPS + V(-1.95, 0.0, 3.05), size=0.16, mat=M("#e88a7a"), depth=0.004, name="map_bl"))
map_parts.append(text3d("GERMAN LINE", MAPS + V(0.75, 0.0, 2.35), size=0.16, mat=M("#e8c46a"), depth=0.004, name="map_gl"))
map_parts.append(text3d("NO MAN'S LAND", MAPS + V(0.9, 0.0, 3.85), size=0.16, mat=M("#f4ecd8"), depth=0.004, name="map_nml"))
map_g = group(map_parts, "map_card")
show_at(map_g, on_cut(W(1, "December")) - PAD, on_cut(W(2, "Rain")) + PAD)
for x in (-6, 6):
    lamp_post(MAPS + V(x, -3, Z), lit=False)
mountains(MAPS, n=10, dist=(330, 460), h=(80, 150), seed=41)
toon_clouds(MAPS, seed=42)
scatter(MAPS + V(0, -6, 0), size=(24, 6), n=160, seed=43)

# ================================================================= PHOTO: real PD photo frame
def photo_card(path, at, w=4.2):
    import bmesh as _bm
    im = bpy.data.images.load(path)
    h = w * im.size[1] / max(1, im.size[0])
    m = bpy.data.materials.new("truce_photo")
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
    me = bpy.data.meshes.new("truce_photo"); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new("truce_photo", me)
    bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(m)
    ob.location = at
    return ob, h

terrain(PHOTO, size=(120, 120), hills=0.3, seed=50)
box((22, 15, 0.06), PHOTO + V(0, 0, 0), M("#8a7a5a", "dirt", scale=1.0), bevel=0, name="photo_ground")
box((13, 0.4, 7.0), PHOTO + V(0, 2.4, 0), M("#3a3632", "paint", var=0.05), bevel=0.02, name="photo_wall")
_photo_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "photo_truce_1914.jpg")
_photo, _ph = photo_card(_photo_path, PHOTO + V(0, 2.15, 1.55), w=4.4)
_frame = [box((4.6, 0.06, 0.12), PHOTO + V(0, 2.13, 1.55 + _ph + 0.06), GOLD, bevel=0.01, name="frame_top"),
          box((4.6, 0.06, 0.12), PHOTO + V(0, 2.13, 1.49), GOLD, bevel=0.01, name="frame_bottom"),
          box((0.12, 0.06, _ph + 0.24), PHOTO + V(-2.26, 2.13, 1.43), GOLD, bevel=0.01, name="frame_l"),
          box((0.12, 0.06, _ph + 0.24), PHOTO + V(2.26, 2.13, 1.43), GOLD, bevel=0.01, name="frame_r"),
          text3d("ENEMIES MEET, CHRISTMAS 1914", PHOTO + V(0, 2.13, 1.12), size=0.2, mat=M("#f4ecd8", emit=0.25), depth=0.006, name="photo_cap"),
          text3d("PHOTOGRAPH  -  IWM Q 50719  -  PUBLIC DOMAIN", PHOTO + V(0, 2.13, 0.72), size=0.145, mat=M("#e8c46a", emit=0.2), depth=0.006, name="photo_cap2")]
photo_g = group(_frame, "photo_frame")
show_at(_photo, on_cut(W(13, "It")) - PAD, on_cut(W(13, "other")) + PAD)
show_at(photo_g, on_cut(W(13, "It")) - PAD, on_cut(W(13, "other")) + PAD)
for sx in (-1, 1):
    box((0.1, 0.1, 1.0), PHOTO + V(sx * 3.0, -0.6, Z), M("#3a3a3a", "metal"), name="rope_post")
    ball(0.06, PHOTO + V(sx * 3.0, -0.6, 1.05), GOLD, seg=10, name="rope_tip")
tube([PHOTO + V(-3.0, -0.6, 1.0), PHOTO + V(0, -0.6, 0.75), PHOTO + V(3.0, -0.6, 1.0)], 0.025, M("#7a1a20"), name="rope")
brit_photo = char("brit", PHOTO + V(-3.6, -1.2, Z), face=1, expr="happy")
window_vis(brit_photo, W(13, "It"), W(13, "other"))
ger_photo = char("german", PHOTO + V(3.6, -1.2, Z), face=-1, expr="happy")
window_vis(ger_photo, W(13, "It"), W(13, "other"))
light("POINT", PHOTO + V(0, -1.0, 4.5), energy=120, color=(1, 0.9, 0.75), radius=0.3, reach=10)
mountains(PHOTO, n=10, dist=(330, 460), h=(80, 150), seed=51)
toon_clouds(PHOTO, seed=52)

# ================================================================= shots
P = lambda o, x, y, z: o + V(x, y, z)
S, I, SD = "story_day", "story_room", "story_late"
SM, SG, SN = "story_morning", "story_gold", "story_night"

c01 = Cam(0.0, W(0, "Christmas"), P(FRONT, 0, -1.2, 1.9), size="full", height="chest", yaw=14, dist=6.6, pitch=-3, screen=(0.5, 0.5), look=SM, name="hook").push(0.15).arc(-10)
c02 = Cam(W(0, "Christmas"), W(1, "You"), P(FRONT, 0, -2.6, 1.1), size="full", height="chest", yaw=-14, into="cut", look=SM, name="meet", dist=5.6)
c03 = Cam(W(1, "You"), W(1, "December"), P(FRONT, 0, -1.4, 1.9), size="set", yaw=-8, dist=8.6, pitch=-2, look=S, name="ypres_label")
c03.move(dur=1.4, x=0.8, y=-1.2, push=0.35, shape="tail")
c04 = Cam(W(1, "December"), W(2, "Rain"), P(MAPS, 0, 0, 2.7), size="medium", height="eye", yaw=0, dist=8.8, into="cut", look=S, name="map").push(0.15)
c05 = Cam(W(2, "Rain"), W(2, "dead"), P(FRONT, -0.8, -2.4, 1.2), size="full", height="chest", yaw=12, dist=6.2, pitch=-3, look=S, name="flooded").arc(-8)
c06 = Cam(W(2, "dead"), W(3, "The"), P(FRONT, 0.2, -2.6, 1.3), size="full", height="chest", yaw=-10, into="cut", look=S, name="unburied", dist=6.2)
c07 = Cam(W(3, "The"), W(3, "governments"), P(FRONT, -1.2, -2.2, 1.5), size="full", height="chest", yaw=14, dist=6.4, look=SD, name="pope_refused").arc(-8)
c08 = Cam(W(3, "governments"), W(5, "But"), officer, size="mcu", height="chest", yaw=-12, into="cut", look=SD, name="officer_quote", dist=3.4)
c08.snap(push=0.2, dur=0.8)
c09 = Cam(W(5, "But"), W(5, "candles"), P(FRONT, -0.4, 3.0, 2.2), size="full", height="chest", yaw=-10, dist=5.8, pitch=-2, look=SD, name="eve_trees").arc(8)
c10 = Cam(W(5, "candles"), W(6, "Then"), P(FRONT, 0, 3.4, 2.4), size="full", height="chest", yaw=12, into="cut", look=SD, name="candles_close", dist=6.4)
c11 = Cam(W(6, "Then"), W(6, "British"), P(FRONT, -0.6, -1.8, 1.4), size="full", height="chest", yaw=14, dist=6.2, look=SD, name="silent_night").arc(-8)
c12 = Cam(W(6, "British"), W(7, "Scouts"), P(FRONT, 0.6, -2.2, 1.3), size="full", height="chest", yaw=-14, into="cut", look=SD, name="carols_answer", dist=6.2)
c13 = Cam(W(7, "Scouts"), W(7, "agreed"), P(FRONT, 0, -2.0, 1.3), size="wide", height="chest", yaw=10, dist=7.2, look=SM, name="scouts_meet").arc(-8)
c14 = Cam(W(7, "agreed"), W(8, "On"), P(FRONT, 0, -3.0, 1.1), size="full", height="chest", yaw=-12, into="cut", look=SM, name="agree", dist=5.4)
c15 = Cam(W(8, "On"), W(8, "shook"), P(FRONT, 0, -0.6, 2.0), size="wide", height="chest", yaw=14, dist=8.4, pitch=-3, look=S, name="climb_out").arc(-10)
c16 = Cam(W(8, "shook"), W(9, "They"), P(FRONT, 0, -2.6, 1.1), size="full", height="chest", yaw=-14, into="cut", look=S, name="handshake", dist=5.8)
c17 = Cam(W(9, "They"), W(9, "buttons"), P(FRONT, 0, -2.4, 1.2), size="full", height="chest", yaw=12, dist=6.0, look=S, name="swap").arc(-8)
c18 = Cam(W(9, "buttons"), W(10, "One"), P(FRONT, 0.4, -2.8, 1.1), size="full", height="chest", yaw=-12, into="cut", look=S, name="photographs", dist=5.6)
c19 = Cam(W(10, "One"), W(11, "In"), P(FRONT, -0.2, -3.0, 1.15), size="full", height="chest", yaw=14, dist=5.6, look=S, name="haircut").arc(-8)
c20 = Cam(W(11, "In"), W(11, "football"), P(FRONT, 0, -2.2, 1.4), size="wide", height="chest", yaw=-12, dist=7.4, look=S, name="kickabout").arc(10)
c21 = Cam(W(11, "football"), W(12, "Together"), P(FRONT, 0.6, -3.0, 1.1), size="full", height="chest", yaw=12, into="cut", look=S, name="kick", dist=6.4)
c22 = Cam(W(12, "Together"), W(12, "buried"), P(FRONT, 0, -1.0, 1.9), size="wide", height="chest", yaw=-10, dist=6.8, pitch=-2, look=SD, name="burial").arc(8)
c23 = Cam(W(12, "buried"), W(13, "It"), P(FRONT, 0, -2.6, 1.3), size="full", height="chest", yaw=8, into="cut", look=SD, name="bowed", dist=5.0)
c24 = Cam(W(13, "It"), W(13, "other"), P(PHOTO, 0, 2.15, 2.9), size="medium", height="eye", yaw=0, dist=6.4, into="cut", look=I, name="photo").push(0.1)
c25 = Cam(W(13, "other"), W(14, "By"), P(FRONT, 0.2, -2.0, 1.6), size="full", height="chest", yaw=-10, dist=6.8, look=SD, name="fighting_elsewhere").arc(8)
c26 = Cam(W(14, "By"), W(14, "orders"), P(FRONT, 0, -2.2, 1.8), size="wide", height="chest", yaw=8, dist=6.8, look=SD, name="boxing_day").arc(-8)
c27 = Cam(W(14, "orders"), W(15, "Next"), officer_ban, size="mcu", height="chest", yaw=-12, into="cut", look=SD, name="banned", dist=3.6)
c28 = Cam(W(15, "Next"), W(16, "Then"), P(FRONT, 0, -1.2, 1.9), size="wide", height="chest", yaw=14, dist=8.2, pitch=-3, look=S, name="guns_1915").arc(-8)
c29 = Cam(W(16, "Then"), W(17, "For"), P(FRONT, -0.3, -2.2, 1.7), size="wide", height="chest", yaw=-8, dist=6.8, look=SD, name="walk_back").arc(8)
c30 = Cam(W(17, "For"), T.dur, P(FRONT, 0, -1.4, 2.0), size="full", height="chest", yaw=14, into="cut", dist=6.2, look=SG, name="punchline")
c30.move(at=W(17, "For") + 0.05, dur=1.6, pull=0.7, pitch=6, z=1.2)

# ink_comp at top draws lines; ink_outlines shells render black in Cycles
