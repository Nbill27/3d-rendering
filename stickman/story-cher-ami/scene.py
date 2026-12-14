# Cher Ami Lost Battalion. Kit v3 art look, History Rush extras: labels, map, PD photo US Signal Corps.
from studio import *
Z = 0.06
FOREST, LOFT = V(0, 0, 0), V(1000, 0, 0)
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
DARK = M("#2a2c31", "metal", rough=0.4)
def bird(at, t_on=None, t_off=None, h=0.55, name="pigeon_stand", flip=False):
    d = art_card(name, at, h=h, billboard=True, flip=flip)
    if d is not None: show_at(d, (on_cut(t_on) - PAD) if t_on else None, (on_cut(t_off) + PAD) if t_off else None)
    return d
def row(O, names, spots, t_on, t_off, react=()):
    out = []
    for nm, (x, y, fc) in zip(names, spots):
        c = char(nm, O + V(x, y, Z), face=fc, expr="neutral"); c.bounce(t_on + 0.3, t_off, amp=0.012, hz=3.2)
        for tt, ex in react: c.expr(tt, ex)
        window_vis(c, t_on, t_off); out.append(c)
    return out
def crate(at, s=0.7, rot=0): return box((s, s, s * 0.8), at, M("#b98a5a", "planks", scale=0.5), bevel=0.02, rot=(0, 0, rot), name="crate")
def capsule(at, t_on, t_off):
    c = cyl(0.07, 0.34, at, M("#c8ccd2", "metal"), axis="Y", seg=14, name="capsule")
    show_at(c, on_cut(t_on) - PAD if t_on else None, on_cut(t_off) + PAD if t_off else None); return c

# ---------- FOREST ravine set
terrain(FOREST, size=(170, 170), hills=0.4, seed=31)
box((52, 34, 0.06), FOREST + V(0, 0, 0), M("#6a6a4a", "dirt", scale=1.1), bevel=0, name="forest_ground")
for x, y, h in ((-13, 6, 7), (-9, 9, 8), (-5, 7, 6.5), (5, 8, 7.5), (9, 6, 6.5), (13, 9, 8), (-15, 2, 6), (15, 3, 6)):
    tree(FOREST + V(x, y, Z), kind="pine", h=h, seed=int(abs(x * 3 + y)))
# trench sandbags + broken trunks
for x in range(-7, 8, 2):
    ball(0.55, FOREST + V(x, 1.6, Z + 0.15), M("#8a7a5a", "fabric"), squash=(1.4, 1, 0.7), seg=12, name="sandbag")
    ball(0.5, FOREST + V(x + 0.7, 1.7, Z + 0.62), M("#7a6a4e", "fabric"), squash=(1.4, 1, 0.7), seg=12, name="sandbag2")
for x in (-6, 3, 7): cyl(0.14, 2.4, FOREST + V(x, 3.2, Z), RWOOD, seg=8, name="broken_trunk")
crate(FOREST + V(-5.8, -4.4, Z), 0.85, 10); crate(FOREST + V(6.0, -4.6, Z), 0.75, -8); barrel(FOREST + V(7.2, -3.8, Z))
art_card("sack", FOREST + V(-7.0, -3.8, Z), h=0.7, billboard=True, depth=0.4)
art_backdrop("far_trees", FOREST, yaw=90, dist=85.47, width=220, z=-1.0)
mountains(FOREST, n=10, dist=(340, 470), h=(60, 120), seed=32); toon_clouds(FOREST, seed=33)
art_scatter(("tuft_a", "weed"), FOREST + V(0, -3, Z), size=(30, 5), n=26, h=(0.16, 0.32), seed=35)
label_board(FOREST, -1.2, 4.6, "OCTOBER 1918", "ARGONNE, FRANCE", W(2, "That"), W(3, "German"), w=5.4, ts=0.85, zoff=2.7)
label_board(FOREST, 3.4, 4.6, "1918", "CROIX DE GUERRE", W(14, "France"), W(15, "He"), w=5.0, ts=0.9, zoff=1.5)
# hook: handler releases, bird flies, whittlesey watches
wh_hook = char("whittlesey", FOREST + V(-1.3, -3.0, Z), face=1, expr="worried"); wh_hook.gesture(0.1, W(0, "message"), "point"); wh_hook.expr(W(0, "ruined"), "determined"); window_vis(wh_hook, None, W(1, "You"))
ha_hook = char("handler", FOREST + V(1.25, -3.2, Z), face=-1, expr="worried"); ha_hook.gesture(0.1, W(0, "gunfire"), "raise"); window_vis(ha_hook, None, W(1, "You"))
b_hook = bird(FOREST + V(-0.2, -2.6, Z + 1.5), None, W(1, "You"), h=0.85, name="bird_fly_b")
key_move(b_hook, 0.0, W(1, "You"), to=FOREST + V(1.6, -2.2, Z + 2.6), kind="linear")
capsule(FOREST + V(0.35, -2.85, Z + 1.75), 0.0, W(1, "You"))
# trapped men
row(FOREST, ["doughboys_01", "doughboys_02", "doughboys_03", "doughboys_04"], [(-1.98, -3.6, 1), (-1.08, -4.4, 1), (1.08, -4.4, -1), (1.98, -3.6, -1)], W(2, "That"), W(3, "German"), react=[(W(2, "trapped"), "worried")])
wh2 = char("whittlesey", FOREST + V(0, -2.9, Z), face=1, expr="determined"); wh2.gesture(W(2, "trapped"), W(3, "German"), "point"); window_vis(wh2, W(2, "That"), W(3, "German"))
# surrounded germans distant
row(FOREST, ["germans_01", "germans_02"], [(-2.2, 0.2, 1), (2.2, 0.2, -1)], W(3, "German"), W(4, "Runners"))
wh3 = char("whittlesey", FOREST + V(-0.6, -3.0, Z), face=1, expr="worried"); wh3.gesture(W(3, "surrounded"), W(4, "Runners"), "shrug"); window_vis(wh3, W(3, "German"), W(4, "Runners"))
row(FOREST, ["doughboys_05", "doughboys_06"], [(0.9, -3.8, -1), (1.8, -3.4, -1)], W(3, "German"), W(4, "Runners"), react=[(W(3, "surrounded"), "shocked")])
# pigeons only link: basket
ha2 = char("handler", FOREST + V(-1.2, -3.0, Z), face=1, expr="determined"); ha2.gesture(W(4, "pigeons"), W(5, "Then"), "hold"); window_vis(ha2, W(4, "Runners"), W(5, "Then"))
_basket_crate = crate(FOREST + V(0.1, -3.3, Z), 0.8, 6)
show_at(_basket_crate, on_cut(W(4, "pigeons")) - PAD, on_cut(W(5, "Then")) + PAD)
show_at(_basket_crate, on_cut(W(14, "France")) - PAD, on_cut(W(15, "He")) + PAD)
bird(FOREST + V(0.1, -3.1, Z + 0.62), W(4, "pigeons"), W(5, "Then"), h=0.5, name="pigeon_look")
bird(FOREST + V(1.1, -2.8, Z), W(4, "Runners"), W(5, "Then"), h=0.48, name="pigeon_peck")
row(FOREST, ["doughboys_01", "doughboys_02"], [(-2.0, -4.0, 1), (2.0, -4.0, -1)], W(4, "Runners"), W(5, "Then"), react=[(W(4, "only"), "worried")])
# artillery shelling puffs
for k, x in enumerate((-3.2, 0.2, 3.4)):
    pf = art_card("puff", FOREST + V(x, 1.2, Z + 1.6 + k * 0.3), h=2.2, billboard=True)
    if pf: show_at(pf, on_cut(W(5, "shelling")) - PAD, on_cut(W(6, "Whittlesey")) + PAD)
row(FOREST, ["doughboys_01", "doughboys_02", "doughboys_03"], [(-1.8, -3.6, 1), (0, -4.4, 1), (1.8, -3.6, -1)], W(5, "Then"), W(6, "Whittlesey"), react=[(W(5, "shelling"), "shocked")])
wh4 = char("whittlesey", FOREST + V(-0.7, -2.9, Z), face=1, expr="shocked"); wh4.expr(W(5, "shelling"), "angry"); window_vis(wh4, W(5, "Then"), W(6, "Whittlesey"))
# note writing board
_note = [box((1.7, 0.08, 1.15), FOREST + V(1.15, -2.2, Z + 0.8), PAPER, bevel=0.01, name="note_paper"),
         text3d("276.4", FOREST + V(1.42, -2.28, Z + 1.15), size=0.3, mat=M("#2b2620"), depth=0.006, name="note_num"),
         text3d("STOP IT", FOREST + V(1.42, -2.28, Z + 0.72), size=0.22, mat=M("#2b2620"), depth=0.006, name="note_txt")]
note_g = group(_note, "note_board"); show_at(note_g, on_cut(W(6, "Whittlesey")) - PAD, on_cut(W(7, "The")) + PAD)
wh5 = char("whittlesey", FOREST + V(-0.9, -3.0, Z), face=1, expr="determined"); wh5.gesture(W(6, "wrote"), W(7, "The"), "point"); window_vis(wh5, W(6, "Whittlesey"), W(7, "The"))
ha3 = char("handler", FOREST + V(0.5, -3.3, Z), face=1, expr="worried"); ha3.gesture(W(6, "begged"), W(7, "The"), "hold"); window_vis(ha3, W(6, "Whittlesey"), W(7, "The"))
bird(FOREST + V(0.5, -3.0, Z + 0.95), W(6, "Whittlesey"), W(7, "The"), h=0.5, name="pigeon_stand")
# release
ha4 = char("handler", FOREST + V(-1.2, -3.0, Z), face=1, expr="determined"); ha4.gesture(W(7, "released"), W(8, "Legend"), "raise"); window_vis(ha4, W(7, "The"), W(8, "Legend"))
wh6 = char("whittlesey", FOREST + V(1.3, -3.2, Z), face=-1, expr="worried"); wh6.gesture(W(7, "released"), W(8, "Legend"), "point"); window_vis(wh6, W(7, "The"), W(8, "Legend"))
b_rel = bird(FOREST + V(-0.4, -2.7, Z + 1.1), W(7, "The"), W(8, "Legend"), h=0.8, name="bird_fly_a")
key_move(b_rel, W(7, "released"), W(8, "Legend"), to=FOREST + V(1.4, -2.3, Z + 3.0), kind="linear")
capsule(FOREST + V(0.2, -2.95, Z + 1.5), W(7, "The"), W(8, "Legend"))
# legend shot in flight
b_leg = bird(FOREST + V(-1.6, -2.4, Z + 2.2), W(8, "Legend"), W(9, "His"), h=0.95, name="bird_fly_c")
key_move(b_leg, W(8, "Legend"), W(9, "His"), to=FOREST + V(1.2, -2.2, Z + 2.7), kind="linear")
pf = art_card("puff", FOREST + V(0.4, -1.8, Z + 2.4), h=1.3, billboard=True)
if pf: show_at(pf, on_cut(W(8, "shot")) - PAD, on_cut(W(9, "His")) + PAD)
row(FOREST, ["doughboys_01", "doughboys_02"], [(-1.7, -3.8, 1), (1.7, -3.8, -1)], W(8, "Legend"), W(9, "His"), react=[(W(8, "shot"), "shocked")])
# capsule hung on, bird low
bird(FOREST + V(0.0, -2.7, Z + 0.55), W(9, "His"), W(10, "He"), h=0.85, name="bird_fly_d")
capsule(FOREST + V(0.55, -3.0, Z + 0.75), W(9, "His"), W(10, "He"))
ha5 = char("handler", FOREST + V(-1.3, -3.1, Z), face=1, expr="shocked"); ha5.gesture(W(9, "capsule"), W(10, "He"), "reach"); window_vis(ha5, W(9, "His"), W(10, "He"))
wh7 = char("whittlesey", FOREST + V(1.4, -3.3, Z), face=-1, expr="worried"); window_vis(wh7, W(9, "His"), W(10, "He"))
# rescuers reach
row(FOREST, ["doughboys_03", "doughboys_04", "doughboys_05"], [(-1.9, -3.8, 1), (0, -4.4, 1), (1.9, -3.8, -1)], W(12, "But"), W(13, "Days"), react=[(W(12, "exact"), "happy")])
wh8 = char("whittlesey", FOREST + V(-0.7, -2.9, Z), face=1, expr="happy"); wh8.gesture(W(12, "rescuers"), W(13, "Days"), "wave"); window_vis(wh8, W(12, "But"), W(13, "Days"))
bird(FOREST + V(1.0, -2.7, Z), W(12, "But"), W(13, "Days"), h=0.52, name="pigeon_stand")
# walk out
for i, nm in enumerate(["doughboys_01", "doughboys_02", "doughboys_03", "doughboys_04"]):
    c = char(nm, FOREST + V(-2.4 + i * 0.35, -4.7 + i * 0.62, Z), face=1, expr="determined")
    c.walk(W(13, "Days"), W(14, "France"), FOREST + V(1.3 + i * 0.35, -4.4 + i * 0.62, Z)); window_vis(c, W(13, "Days"), W(14, "France"))
wh9 = char("whittlesey", FOREST + V(-1.4, -2.9, Z), face=1, expr="determined")
wh9.walk(W(13, "Days"), W(14, "France"), FOREST + V(0.8, -2.9, Z)); window_vis(wh9, W(13, "Days"), W(14, "France"))
bird(FOREST + V(2.4, -2.6, Z), W(13, "Days"), W(14, "France"), h=0.52, name="pigeon_walk")
# medal
bird(FOREST + V(0.0, -2.7, Z + 0.4), W(14, "France"), W(15, "He"), h=0.8, name="pigeon_stand")
wh10 = char("whittlesey", FOREST + V(-1.3, -3.0, Z), face=1, expr="grin"); wh10.gesture(W(14, "Croix"), W(15, "He"), "salute"); window_vis(wh10, W(14, "France"), W(15, "He"))
_medal = cyl(0.17, 0.05, FOREST + V(0.6, -3.0, Z + 0.85), GOLD, axis="Y", seg=24, name="medal")
_ribbon = box((0.16, 0.04, 0.34), FOREST + V(0.6, -3.0, Z + 1.13), M("#7a1a20", "fabric"), bevel=0.01, name="ribbon")
show_at(_medal, on_cut(W(14, "Croix")) - PAD, on_cut(W(15, "He")) + PAD)
show_at(_ribbon, on_cut(W(14, "Croix")) - PAD, on_cut(W(15, "He")) + PAD)
row(FOREST, ["doughboys_01", "doughboys_02"], [(-2.0, -4.0, 1), (2.0, -4.0, -1)], W(14, "France"), W(15, "He"), react=[(W(14, "Croix"), "grin")])
# ending gold
wh_end = char("whittlesey", FOREST + V(-1.3, -3.0, Z), face=1, expr="happy"); wh_end.gesture(W(17, "But"), T.dur, "point"); wh_end.expr(W(17, "never"), "grin"); window_vis(wh_end, W(17, "But"), None)
b_end = bird(FOREST + V(-0.4, -2.6, Z + 1.3), W(17, "But"), None, h=0.9, name="bird_fly_b")
key_move(b_end, W(17, "But"), T.dur, to=FOREST + V(1.8, -2.2, Z + 2.8), kind="linear")
row(FOREST, ["doughboys_01", "doughboys_02"], [(-2.0, -4.0, 1), (2.1, -4.0, -1)], W(17, "But"), T.dur, react=[(W(17, "home"), "happy")])

# ---------- LOFT HQ set
terrain(LOFT, size=(170, 170), hills=0.3, seed=41)
box((48, 32, 0.06), LOFT + V(0, 0, 0), M("#8a7a5a", "dirt", scale=1.1), bevel=0, name="loft_ground")
house(LOFT + V(-7, 9, 0), w=6.5, d=4.5, h=3.6, wall="#c9b48a", roof="#6a4a32", seed=42)
house(LOFT + V(7, 9.5, 0), w=5.8, d=4.2, h=3.2, wall="#b8a888", roof="#7a5a3a", seed=43)
# pigeon loft coop on posts
for dx in (-1.6, 1.6): cyl(0.09, 2.2, LOFT + V(dx, 2.8, Z), RWOOD, seg=8, name="coop_leg")
box((4.2, 1.6, 1.8), LOFT + V(0, 2.8, Z + 2.2), M("#b98a5a", "planks", scale=0.5), bevel=0.02, name="coop")
cone(2.8, 1.0, LOFT + V(0, 2.8, Z + 4.0), M("#7a5a3a", "fabric"), seg=4, name="coop_roof")
for x in (-1.4, -0.5, 0.5, 1.4): box((0.55, 0.08, 0.55), LOFT + V(x, 1.95, Z + 2.9), DARK, bevel=0.01, name="coop_hole")
for x in (-14, 14): tree(LOFT + V(x, 7, Z), kind="pine", h=6.0, seed=int(abs(x)))
crate(LOFT + V(-5.8, -4.4, Z), 0.85, 10); barrel(LOFT + V(6.2, -4.2, Z))
art_backdrop("far_trees", LOFT, yaw=90, dist=85.47, width=220, z=-1.0)
mountains(LOFT, n=10, dist=(340, 470), h=(60, 120), seed=44); toon_clouds(LOFT, seed=45)
art_scatter(("tuft_a", "weed", "pigeon_peck"), LOFT + V(0, -3, Z), size=(28, 5), n=22, h=(0.16, 0.34), seed=46)
label_board(LOFT, 0.0, 4.8, "1918", "SIGNAL CORPS, FRANCE", W(1, "You"), W(2, "That"), w=5.6, ts=0.8, zoff=4.9)
# intro loft pigeons
ha_loft = char("handler", LOFT + V(-1.3, -3.0, Z), face=1, expr="happy"); ha_loft.gesture(W(1, "homing"), W(2, "That"), "reach"); window_vis(ha_loft, W(1, "You"), W(2, "That"))
bird(LOFT + V(0.1, -2.7, Z + 0.5), W(1, "You"), W(2, "That"), h=0.72, name="pigeon_stand")
bird(LOFT + V(1.2, -2.9, Z), W(1, "You"), W(2, "That"), h=0.5, name="pigeon_peck")
bird(LOFT + V(-0.9, -2.5, Z + 3.1), W(1, "You"), W(2, "That"), h=0.45, name="pigeon_look")
row(LOFT, ["doughboys_01", "doughboys_02"], [(-1.85, -4.2, 1), (1.85, -4.2, -1)], W(1, "You"), W(2, "That"), react=[(W(1, "France"), "happy")])
# arrival home, shelling stopped
b_arr = bird(LOFT + V(-1.8, -2.4, Z + 2.4), W(11, "The"), W(12, "But"), h=0.9, name="bird_fly_a")
key_move(b_arr, W(11, "The"), W(12, "But"), to=LOFT + V(0.2, -2.6, Z + 1.0), kind="linear")
capsule(LOFT + V(0.6, -2.95, Z + 1.2), W(11, "arrived"), W(12, "But"))
ha_arr = char("handler", LOFT + V(-1.2, -3.1, Z), face=1, expr="shocked"); ha_arr.gesture(W(11, "arrived"), W(12, "But"), "reach"); ha_arr.expr(W(11, "arrived"), "happy"); window_vis(ha_arr, W(11, "The"), W(12, "But"))
row(LOFT, ["doughboys_03", "doughboys_04"], [(1.5, -3.8, -1), (2.3, -3.3, -1)], W(11, "The"), W(12, "But"), react=[(W(11, "stopped"), "happy")])

# ---------- MAP Argonne to Rampont loft
terrain(MAPS, size=(120, 120), hills=0.3, seed=50)
box((22, 15, 0.6), MAPS + V(0, 0, 0), M("#8a7a5a", "dirt", scale=1.0), bevel=0, name="map_ground")
mp = [box((7.6, 0.15, 5.0), MAPS + V(0, 0.1, 0.1), M("#2e4a5a", "paint", var=0.06), bevel=0.02, name="map_board"),
      box((7.8, 0.2, 0.15), MAPS + V(0, 0.1, 5.15), GOLD, bevel=0.01, name="map_trim"),
      text3d("ARGONNE TO THE LOFT - 1918", MAPS + V(0, 0.02, 4.62), size=0.26, mat=M("#f4ecd8", emit=0.25), depth=0.008, name="map_title")]
for sx in (-4.0, 4.0): mp.append(box((0.18, 0.18, 2.6), MAPS + V(sx, 0.15, 0.0), M("#3b2a1e", "wood"), name="map_post"))
route = [(-2.3, 3.8), (-1.4, 3.1), (-0.3, 2.6), (0.9, 2.4), (2.2, 2.8)]
mp.append(tube([MAPS + V(x, 0.0, z) for x, z in route], 0.05, M("#d63a2c"), name="route"))
for nm, x, z, lx in (("LOST BATTALION", -2.3, 3.8, 0.5), ("25 MILES", 0.0, 2.5, 0.2), ("LOFT", 2.2, 2.8, 0.1)):
    mp.append(ball(0.11, MAPS + V(x, 0.0, z), GOLD, seg=12, name="map_dot"))
    mp.append(text3d(nm, MAPS + V(x + lx, 0.0, z - 0.45), size=0.2, mat=M("#f4ecd8"), depth=0.004, name="map_label"))
mp.append(text3d("FRANCE", MAPS + V(-2.2, 0.0, 1.2), size=0.24, mat=M("#7ac2e8"), depth=0.004, name="map_fr"))
map_g = group(mp, "map_card"); show_at(map_g, on_cut(W(10, "He")) - PAD, on_cut(W(11, "The")) + PAD)
mountains(MAPS, n=10, dist=(330, 460), h=(80, 150), seed=51); toon_clouds(MAPS, seed=52)

# ---------- PHOTO PD Cher Ami + Smithsonian
def photo_card(path, at, w=3.4):
    import bmesh as _bm
    im = bpy.data.images.load(path); h = w * im.size[1] / max(1, im.size[0])
    m = bpy.data.materials.new("cher_photo"); m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]; tex = m.node_tree.nodes.new("ShaderNodeTexImage"); tex.image = im
    m.node_tree.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    bm = _bm.new(); vs = [bm.verts.new((-w/2,0,0)), bm.verts.new((w/2,0,0)), bm.verts.new((w/2,0,h)), bm.verts.new((-w/2,0,h))]
    f = bm.faces.new(vs); uvl = bm.loops.layers.uv.new("UVMap")
    for loop, co in zip(f.loops, ((0,0),(1,0),(1,1),(0,1))): loop[uvl].uv = co
    me = bpy.data.meshes.new("cher_photo"); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new("cher_photo", me); bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(m); ob.location = at; return ob, h
terrain(PHOTO, size=(120, 120), hills=0.3, seed=60)
box((22, 15, 0.06), PHOTO + V(0, 0, 0), M("#8a7a5a", "dirt", scale=1.0), bevel=0, name="photo_ground")
box((13, 0.4, 8.6), PHOTO + V(0, 2.4, 0), M("#6a625a", "paint", var=0.05), bevel=0.02, name="photo_wall")
_pp = os.path.join(os.path.dirname(os.path.abspath(__file__)), "photo_cher_ami.jpg")
_photo, _ph = photo_card(_pp, PHOTO + V(0, 2.15, 1.7), w=2.9)
_frame = [box((3.1, 0.06, 0.12), PHOTO + V(0, 2.13, 1.7 + _ph + 0.06), GOLD, bevel=0.01, name="frame_top"),
          box((3.1, 0.06, 0.12), PHOTO + V(0, 2.13, 1.64), GOLD, bevel=0.01, name="frame_bottom"),
          box((0.12, 0.06, _ph + 0.24), PHOTO + V(-1.51, 2.13, 1.58), GOLD, bevel=0.01, name="frame_l"),
          box((0.12, 0.06, _ph + 0.24), PHOTO + V(1.51, 2.13, 1.58), GOLD, bevel=0.01, name="frame_r"),
          text3d("CHER AMI - SIGNAL CORPS PHOTO", PHOTO + V(0, 2.13, 1.28), size=0.19, mat=M("#f4ecd8", emit=0.25), depth=0.006, name="photo_cap"),
          text3d("SMITHSONIAN - PUBLIC DOMAIN", PHOTO + V(0, 2.13, 0.9), size=0.15, mat=M("#e8c46a", emit=0.2), depth=0.006, name="photo_cap2")]
photo_g = group(_frame, "photo_frame")
show_at(_photo, on_cut(W(15, "He")) - PAD, on_cut(W(17, "But")) + PAD)
show_at(photo_g, on_cut(W(15, "He")) - PAD, on_cut(W(17, "But")) + PAD)
wh_photo = char("whittlesey", PHOTO + V(-3.0, -1.2, Z), face=1, expr="happy"); window_vis(wh_photo, W(15, "He"), W(17, "But"))
bird(PHOTO + V(2.9, -1.4, Z), W(15, "He"), W(17, "But"), h=0.6, name="pigeon_stand")
light("POINT", PHOTO + V(0, -1.0, 5.0), energy=120, color=(1, 0.9, 0.75), radius=0.3, reach=10)
mountains(PHOTO, n=10, dist=(330, 460), h=(80, 150), seed=61); toon_clouds(PHOTO, seed=62)

# ---------- shots
P = lambda o, x, y, z: o + V(x, y, z)
S, SD, SM, SG, I = "story_day", "story_late", "story_morning", "story_gold", "story_room"
Cam(0.0, W(0, "message"), P(FOREST, 0, -2.6, 1.45), size="full", height="chest", yaw=14, dist=4.7, pitch=-3, screen=(0.5, 0.5), look=SM, name="hook").push(0.15).arc(-10)
Cam(W(0, "message"), W(1, "You"), P(FOREST, 0.1, -2.6, 1.5), size="full", height="chest", yaw=-14, into="cut", look=SM, name="ruined_leg", dist=4.3)
Cam(W(1, "You"), W(1, "France"), P(LOFT, -0.7, -0.6, 2.1), size="full", height="chest", yaw=8, dist=6.4, pitch=-3, look=S, name="signal_corps").arc(-8)
Cam(W(1, "France"), W(2, "That"), P(LOFT, -0.3, -0.8, 1.9), size="full", height="chest", yaw=-12, into="cut", look=S, name="loft", dist=5.7)
Cam(W(2, "That"), W(2, "trapped"), P(FOREST, -0.3, -2.6, 1.45), size="wide", height="chest", yaw=-8, dist=6.4, pitch=-3, look=S, name="argonne_label").arc(8)
Cam(W(2, "trapped"), W(3, "German"), P(FOREST, 0, -2.6, 1.25), size="full", height="chest", yaw=12, into="cut", look=S, name="trapped", dist=4.2)
Cam(W(3, "German"), W(3, "surrounded"), P(FOREST, -0.3, -1.4, 1.5), size="wide", height="chest", yaw=-10, dist=5.9, pitch=-3, look=S, name="germans").arc(8)
Cam(W(3, "surrounded"), W(4, "Runners"), P(FOREST, -0.2, -2.6, 1.25), size="full", height="chest", yaw=12, into="cut", look=S, name="surrounded", dist=4.0)
Cam(W(4, "Runners"), W(4, "pigeons"), P(FOREST, -0.1, -2.6, 1.2), size="full", height="chest", yaw=-12, dist=4.4, look=S, name="no_runners").arc(8)
Cam(W(4, "pigeons"), W(5, "Then"), P(FOREST, 0.0, -2.7, 1.05), size="full", height="chest", yaw=10, into="cut", look=S, name="basket", dist=4.2)
Cam(W(5, "Then"), W(5, "shelling"), P(FOREST, 0, -2.2, 1.6), size="wide", height="chest", yaw=-10, dist=5.0, pitch=-3, look=SD, name="artillery").arc(8)
Cam(W(5, "shelling"), W(6, "Whittlesey"), P(FOREST, 0, -2.6, 1.35), size="full", height="chest", yaw=12, into="cut", look=SD, name="shelling", dist=4.2)
Cam(W(6, "Whittlesey"), W(6, "begged"), P(FOREST, 0.5, -2.6, 1.25), size="full", height="chest", yaw=-12, dist=4.7, look=S, name="note").arc(8)
Cam(W(6, "begged"), W(7, "The"), P(FOREST, 0.6, -2.6, 1.2), size="full", height="chest", yaw=10, into="cut", look=S, name="begged", dist=4.3)
Cam(W(7, "The"), W(7, "released"), P(FOREST, -0.2, -2.6, 1.4), size="full", height="chest", yaw=-12, dist=4.0, look=S, name="tied").arc(8)
Cam(W(7, "released"), W(8, "Legend"), P(FOREST, 0.3, -2.4, 1.9), size="full", height="chest", yaw=12, into="cut", look=SM, name="release", dist=4.2)
Cam(W(8, "Legend"), W(8, "shot"), P(FOREST, -0.3, -2.4, 2.2), size="full", height="chest", yaw=-10, dist=4.4, look=S, name="legend").arc(8)
Cam(W(8, "shot"), W(9, "His"), P(FOREST, 0.5, -2.3, 2.3), size="full", height="chest", yaw=12, into="cut", look=SD, name="shot", dist=4.0)
Cam(W(9, "His"), W(9, "capsule"), P(FOREST, -0.3, -2.6, 1.15), size="full", height="chest", yaw=-12, dist=4.5, look=S, name="severed").arc(8)
Cam(W(9, "capsule"), W(10, "He"), P(FOREST, 0.3, -2.6, 1.05), size="full", height="chest", yaw=10, into="cut", look=S, name="capsule", dist=4.0)
Cam(W(10, "He"), W(11, "The"), P(MAPS, 0, 0, 2.7), size="medium", height="eye", yaw=0, dist=8.6, into="cut", look=S, name="map").push(0.15)
Cam(W(11, "The"), W(11, "arrived"), P(LOFT, -0.2, -0.8, 1.8), size="wide", height="chest", yaw=6, dist=6.3, pitch=-3, look=SM, name="arrival").arc(-8)
Cam(W(11, "arrived"), W(12, "But"), P(LOFT, 0, -2.6, 1.3), size="full", height="chest", yaw=-12, into="cut", look=SM, name="arrived", dist=3.8)
Cam(W(12, "But"), W(13, "Days"), P(FOREST, 0, -2.6, 1.3), size="wide", height="chest", yaw=10, dist=4.8, pitch=-3, look=S, name="rescuers").arc(-8)
Cam(W(13, "Days"), W(13, "walked"), P(FOREST, -0.3, -2.8, 1.3), size="wide", height="chest", yaw=-10, dist=5.6, pitch=-3, look=SM, name="walk_out").arc(8)
Cam(W(13, "walked"), W(14, "France"), P(FOREST, 0.6, -2.8, 1.3), size="full", height="chest", yaw=12, into="cut", look=SM, name="walked", dist=4.8)
Cam(W(14, "France"), W(15, "He"), P(FOREST, 0.2, -2.6, 1.45), size="full", height="chest", yaw=-12, dist=4.7, pitch=-3, look=S, name="medal").arc(8)
Cam(W(15, "He"), W(16, "Historians"), P(PHOTO, 0, 2.15, 3.5), size="medium", height="eye", yaw=0, dist=7.4, into="cut", look=I, name="photo").push(0.1)
Cam(W(16, "Historians"), W(17, "But"), P(PHOTO, 0.4, 2.15, 3.3), size="medium", height="eye", yaw=-14, into="cut", look=I, name="debate", dist=6.6)
c_end = Cam(W(17, "But"), T.dur, P(FOREST, 0.2, -2.6, 1.5), size="full", height="chest", yaw=14, into="cut", dist=3.6, look=SG, name="punchline")
c_end.move(at=W(17, "But") + 0.05, dur=1.6, pull=0.7, pitch=6, z=1.2)
