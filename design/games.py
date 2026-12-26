# Сценки для плиток игр и фигурки наград. Запуск из этой папки (без имён рисует все):
# /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P games.py -- папка [имя ...]
import bpy, math, os, sys
from mathutils import Vector
out, *only = sys.argv[sys.argv.index('--') + 1:]
out = os.path.abspath(out)
NAVY, WHITE, SKY, VIO, DER, DIE, DAS = '#0b3442', '#ffffff', '#4bc1ff', '#b57bf0', '#2f62d8', '#e0566a', '#6f9e2b'

def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]

def mat(h):
    if h in bpy.data.materials: return bpy.data.materials[h]
    m = bpy.data.materials.new(h); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = lin(h); b.inputs['Roughness'].default_value = .42
    return m

def add(data, at=(0, 0, 0), rot=(0, 0, 0), parent=None):
    o = bpy.data.objects.new('o', data); o.location = at; o.rotation_euler = [math.radians(a) for a in rot]; o.parent = parent
    bpy.context.scene.collection.objects.link(o); return o

def shape(pts, h, at=(0, 0, 0), rot=(0, 0, 0), t=.16, parent=None, bevel=.06):
    cu = bpy.data.curves.new('s', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1); sp.use_cyclic_u = True
    for p, q in zip(sp.points, pts): p.co = (*q, 0, 1)
    cu.extrude = t; cu.bevel_depth = bevel; cu.bevel_resolution = 6; cu.materials.append(mat(h))
    return add(cu, at, rot, parent)

def soft(pts, r=.16):
    # острые углы дают шипы на фаске, поэтому скругляем
    res = []
    for i, p in enumerate(pts):
        p, a, b = Vector(p), Vector(pts[i - 1]), Vector(pts[(i + 1) % len(pts)])
        a, b = (p + (q - p) * min(r / (q - p).length, .45) for q in (a, b))
        res += [tuple(a * (1-t)**2 + p * 2*t*(1-t) + b * t*t) for t in [k / 8 for k in range(9)]]
    return res

def rr(w, d, r):
    r = min(r, w / 2 - .01, d / 2 - .01)
    return [(cx + r * math.cos(a), cy + r * math.sin(a))
            for cx, cy, s in ((w/2-r, d/2-r, 0), (-w/2+r, d/2-r, 1), (-w/2+r, -d/2+r, 2), (w/2-r, -d/2+r, 3))
            for a in [math.pi / 2 * (s + i / 16) for i in range(17)]]

def slab(w, d, h, at, rot=(0, 0, 0), text='', ink=WHITE, size=1, r=.28, t=.16, parent=None):
    o = shape(rr(w, d, r), h, at, rot, t, parent)
    if text:
        c = bpy.data.curves.new('t', 'FONT'); c.body = text; c.size = size; c.align_x = 'CENTER'
        c.font = bpy.data.fonts.load('/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf', check_existing=True)
        c.extrude = .04; c.bevel_depth = .025; c.bevel_resolution = 4; c.materials.append(mat(ink))
        k = add(c, parent=o); bpy.context.view_layer.update()
        m = [sum(v[i] for v in k.bound_box) / 8 for i in (0, 1)]
        k.location = (-m[0], -m[1], t + .1)
    return o

def cloze():
    for x, y, w in ((-1.75, .95, 1.5), (1.55, .95, 1.9), (-1.35, -1.05, 2.3), (1.45, -1.05, 2.1)): slab(w, .62, WHITE, (x, y, 0), r=.3, t=.1)
    slab(1.75, 1.75, DER, (-.02, .35, .9), (-14, 16, -10), '?', size=1.6, r=.4, t=.2)

def book(at, rot, h, s=1):
    o = shape(rr(1.7*s, 2.2*s, .16), h, at, rot, .05)
    slab(1.56*s, 2.04*s, WHITE, (.1*s, 0, -.26), r=.06, t=.12, parent=o)
    shape(rr(1.7*s, 2.2*s, .16), h, (0, 0, -.52), (0, 0, 0), .05, o)
    slab(.9*s, .22*s, WHITE, (0, .55*s, .1), r=.1, t=.01, parent=o)

def plural():
    book((-1.85, -.1, 0), (-14, -30, 8), DER, .9)
    book((1.8, .25, -1.2), (-12, -28, -20), DAS); book((1.2, .1, -.3), (-12, -28, -8), VIO); book((.62, -.1, .7), (-12, -28, 4), DIE)

def art():
    slab(1.75, 2.2, DIE, (-1.85, -.02, -.3), (-8, 14, 12), 'die', size=.8, r=.38)
    slab(1.75, 2.2, DAS, (1.85, -.02, -.3), (-8, -14, -12), 'das', size=.8, r=.38)
    slab(1.75, 2.25, DER, (0, .02, .5), (-10, 0, 0), 'der', size=.9, r=.4)

def hear():
    bpy.ops.object.empty_add(); g = bpy.context.object; g.rotation_euler = [math.radians(a) for a in (-12, 26, -8)]
    cu = bpy.data.curves.new('b', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .2; cu.bevel_resolution = 10; cu.materials.append(mat(WHITE))
    pts = [(1.5 * math.cos(a), .15 + 1.6 * math.sin(a)) for a in [math.pi * i / 48 for i in range(49)]]; pts = [(1.5, -.6)] + pts + [(-1.5, -.6)]
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for p, q in zip(sp.points, pts): p.co = (*q, 0, 1)
    add(cu, parent=g)
    for s in (-1, 1):
        o = shape(rr(1.15, 1.6, .5), WHITE, (s * 1.62, -.75, 0), (0, 90, 0), .2, g, .12)
        shape(rr(1.05, 1.5, .48), NAVY, (0, 0, -s * .42), (0, 0, 0), .1, o, .12)

def build():
    for i, (l, y, rot) in enumerate((('H', -.35, (-10, 16, 0)), ('U', -.35, (-10, 16, 0)), ('N', -.35, (-10, 16, 0)), ('D', .55, (-16, 4, -16)))):
        slab(1.16, 1.16, WHITE if i < 3 else DER, (-1.95 + i * 1.3, y, 0), rot, l, NAVY if i < 3 else WHITE, .86, .24, .44)

def bubble(w, d, s):
    p = rr(w, d, .42); x = s * (w / 2 - .85)    # хвостик у нижнего угла
    tail = soft([(x - .32, -d/2), (x + s * .3, -d/2 - .5), (x + .32, -d/2)], .1)[9:18]
    tail = [(x - .32, -d/2), *tail, (x + .32, -d/2)]
    return p[:51] + tail + p[51:]

def phrase():
    a = shape(bubble(3.3, 1.35, -1), WHITE, (-.75, .85, 0), (-8, 14, 4), .16)
    for x, w, h in ((-1.02, .7, DER), (.02, .95, NAVY), (1.03, .7, NAVY)): slab(w, .34, h, (x, 0, .22), r=.16, t=.03, parent=a)
    b = shape(bubble(2.7, 1.2, 1), SKY, (1.1, -.85, .8), (-8, -12, -4), .16)
    for x, w in ((-.55, 1), (.6, .8)): slab(w, .34, WHITE, (x, 0, .22), r=.16, t=.03, parent=b)

def flash():
    b = soft([(.65, 1.75), (-1.15, -.3), (-.12, -.3), (-.6, -1.75), (1.2, .38), (.16, .38)], .22)
    shape(b, WHITE, (0, 0, .3), (-10, 24, -8), .26, bevel=.08)
    for x, y, w in ((-2.05, .75, 1.1), (-2.3, 0, 1.3), (-1.95, -.75, .8)): slab(w, .22, NAVY, (x, y, -.2), r=.1, t=.05)

def piece(sock, knob):
    h, r = 1.1, .38; p = [(-h, -h), (h, -h)]
    arc = lambda x, s: [(x + .2 * abs(s) + r * math.cos(a), r * math.sin(a)) for a in [math.radians(-125 + 250 * i / 32) for i in range(33)]]
    if knob: p += arc(h, 1)
    p += [(h, h), (-h, h)]
    if sock: p += arc(-h, 1)[::-1]
    return p

def match():
    shape(soft(piece(0, 1), .12), DER, (-1.3, .1, .25), (-10, 14, 7), .18, bevel=.05)
    shape(soft(piece(1, 0), .12), DIE, (1.2, -.1, 0), (-10, 14, -5), .18, bevel=.05)

def train():
    slab(1.9, 2.4, DAS, (1.05, .0, -.5), (-8, -10, -18), r=.38); slab(1.9, 2.4, DIE, (-1.05, .0, -.3), (-8, 14, 18), r=.38)
    o = slab(2.1, 2.6, DER, (0, -.1, .3), (-10, 12, 0), r=.42)
    shape(soft([(-.62, .12), (-.4, .36), (-.12, .08), (.46, .68), (.7, .44), (-.12, -.4)], .08), WHITE, (0, -.12, .24), t=.05, parent=o, bevel=.03)

# ---- награды: на сайте лежат в public/aw под id награды (crown это art, watch это fl20, cup это x1000) ----
GOLD = '#ffc040'

def cards(n, label, hues):
    for i in range(n, 0, -1): slab(1.9, 2.4, hues[i], (.34 * i, .16 * i, -.4 * i), (-10, 14, 4 - 9 * i), r=.36)
    slab(2, 2.5, hues[0], (-.3, -.1, .2), (-10, 14, 6), label, size=1.15 if len(label) < 3 else .92, r=.38)
def w10(): cards(1, '10', [DER, WHITE])
def w50(): cards(2, '50', [VIO, WHITE, SKY])
def w100(): cards(3, '100', [DIE, WHITE, SKY, VIO])

def bez(pts, n=14):
    # замкнутый контур из кубических кривых: точка, рычаг, рычаг, точка ...
    res = []
    for i in range(0, len(pts), 3):
        a, b, c, d = (Vector(pts[(i + k) % len(pts)]) for k in range(4))
        res += [tuple(a*(1-t)**3 + b*3*t*(1-t)**2 + c*3*t*t*(1-t) + d*t**3) for t in [k / n for k in range(n)]]
    return res

def flame(label, h, k):
    f = [(0, -1.7), (1.2, -1.7), (1.6, -.8), (1.35, .05), (1.2, .55), (.9, .8), (.75, 1.0), (.65, 1.45), (.3, 1.9), (-.25, 2.1), (-.15, 1.4), (-.5, 1.05), (-.95, .5), (-1.4, 0), (-1.6, -.5), (-1.35, -1.0), (-1.1, -1.5), (-.6, -1.7)]
    o = shape([(x * k, y * k) for x, y in bez(f)], h, (0, -.1, 0), (-8, 20, 0), .22, bevel=.12)
    i = shape([(x * k * .62, (y + .6) * k * .58 - .72 * k) for x, y in bez(f)], WHITE, (0, 0, .36), (0, 0, 0), .06, o, .05)
    slab(.1, .1, WHITE, (0, -.86 * k, .42), text=label, ink=h, size=1.25 * k if len(label) < 2 else .92 * k, r=.04, t=.02, parent=o)
def d3(): flame('3', DIE, .82)
def d7(): flame('7', VIO, .92)
def d30(): flame('30', DER, 1.02)

def start():
    slab(.2, 3.7, WHITE, (-.95, 0, 0), (-6, 14, -6), r=.1, t=.06)
    n = 24; top = [(x / n * 2.5, .16 * math.sin(x / n * 6.28)) for x in range(n + 1)]
    shape([(x, y + .75) for x, y in top] + [(x, y - .75) for x, y in top[::-1]], DER, (-.75, .85, .1), (-6, 14, -6), .08)
    slab(1.7, .5, NAVY, (-1.1, -1.85, 0), (-6, 14, 0), r=.24, t=.3)

def perf():
    p = [((1.95 if i % 2 == 0 else .98) * math.sin(i * math.pi / 5), (1.95 if i % 2 == 0 else .98) * math.cos(i * math.pi / 5)) for i in range(10)]
    shape(soft(p, .42), GOLD, (0, -.1, 0), (-10, 22, 8), .26, bevel=.14)

def c10():
    for i, (h, y) in enumerate(((SKY, -1.25), (VIO, -.1))): slab(2.6 - i * .2, .8, h, (-.15 + i * .1, y - .1, -.2 + i * .2), (-12, 14, 3 - 5 * i), r=.36, t=.22)
    slab(2.7, 1.25, DIE, (.1, 1.0, .7), (-12, 14, -7), '\u00d710', size=1.05, r=.42, t=.24)

def crown():
    p = soft([(-1.6, -1.0), (1.6, -1.0), (1.95, .95), (.95, .05), (0, 1.45), (-.95, .05), (-1.95, .95)], .16)
    o = shape(p, GOLD, (0, 0, 0), (-10, 18, -7), .24, bevel=.1)
    for x, y, h in ((-1.95, 1.05, DER), (0, 1.6, DIE), (1.95, 1.05, DAS)): ball(.3, h, (x, y, 0), o)
    slab(2.9, .36, WHITE, (0, -.66, .32), r=.16, t=.03, parent=o)

def ball(r, h, at, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=48, ring_count=24); o = bpy.context.object
    o.location = at; o.parent = parent; o.data.materials.append(mat(h)); bpy.ops.object.shade_smooth()

def ring(r): return [(r * math.cos(i * math.pi / 48), r * math.sin(i * math.pi / 48)) for i in range(96)]

def watch():
    o = shape(ring(1.5), DER, (0, -.25, 0), (-10, 20, -6), .3, bevel=.1)
    slab(.5, .5, WHITE, (0, 1.78, 0), r=.12, t=.16, parent=o); slab(.9, .34, DER, (0, 2.12, 0), r=.15, t=.2, parent=o)
    shape(ring(1.14), WHITE, (0, 0, .36), t=.04, parent=o, bevel=.03)
    slab(.18, .95, DIE, (.26, .3, .5), (0, 0, -40), r=.08, t=.03, parent=o); shape(ring(.17), NAVY, (0, 0, .56), t=.03, parent=o, bevel=.03)

def cup():
    bpy.ops.object.empty_add(); g = bpy.context.object; g.rotation_euler = (math.radians(14), 0, math.radians(-5))
    prof = [(0, -1.0), (.2, -.95), (.28, -.7), (.75, -.45), (1.15, .1), (1.3, .8), (1.34, 1.5), (1.22, 1.52), (1.12, .9), (.9, .3), (.4, 0), (0, -.08)]
    n = 72; v = [(x * math.cos(a), y, x * math.sin(a)) for a in [2 * math.pi * i / n for i in range(n)] for x, y in prof]; m = len(prof)
    me = bpy.data.meshes.new('cup'); me.from_pydata(v, [], [(i*m+j, i*m+j+1, (i+1)%n*m+j+1, (i+1)%n*m+j) for i in range(n) for j in range(m-1)]); me.materials.append(mat(GOLD))
    for f in me.polygons: f.use_smooth = True
    c = add(me, parent=g); d = c.modifiers.new('s', 'SUBSURF'); d.render_levels = 2
    for s in (-1, 1):
        cu = bpy.data.curves.new('h', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .13; cu.bevel_resolution = 8; cu.materials.append(mat(GOLD))
        pts = [(s * (1.22 + .6 * math.sin(a) - .3 * a / math.pi), .62 + .58 * math.cos(a)) for a in [math.pi * i / 24 for i in range(25)]]
        sp = cu.splines.new('POLY'); sp.points.add(24)
        for p, q in zip(sp.points, pts): p.co = (*q, 0, 1)
        add(cu, parent=g)
    slab(1.5, .34, GOLD, (0, -1.12, 0), r=.15, t=.45, parent=g); slab(2.1, .62, NAVY, (0, -1.62, 0), r=.16, t=.7, parent=g)
    p = [((.42 if i % 2 == 0 else .2) * math.sin(i * math.pi / 5), (.42 if i % 2 == 0 else .2) * math.cos(i * math.pi / 5)) for i in range(10)]
    shape(soft(p, .08), WHITE, (0, .72, 1.27), (-8, 0, 0), .06, g, .03)

def render(name):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    globals()[name]()
    for loc, size, power in (((-3, 5, 7), 4, 560), ((5, -2, 6), 6, 170)):
        l = bpy.data.lights.new('l', 'AREA'); l.size = size; l.energy = power
        add(l, loc).rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
    bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = .55
    cam = bpy.data.cameras.new('c'); cam.lens = 85; sc.camera = add(cam, (0, 0, 14.5))
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y = 720, 540; sc.render.film_transparent = True
    sc.view_settings.view_transform = 'Standard'
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = os.path.join(out, name + '.png')
    bpy.ops.render.render(write_still=True)

for n in only or 'cloze plural art hear build phrase flash match train start w10 w50 w100 d3 d7 d30 perf c10 crown watch cup'.split(): render(n)
