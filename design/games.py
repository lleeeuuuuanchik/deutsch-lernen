# Сценки для плиток игр и фигурки наград. Запуск из этой папки (без имён рисует все):
# /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P games.py -- папка [имя ...]
import bpy, math, os, sys
from mathutils import Vector
out, *only = sys.argv[sys.argv.index('--') + 1:]
out = os.path.abspath(out)
NAVY, WHITE, SKY, VIO, DER, DIE, DAS = '#0b3442', '#f1f4f8', '#4bc1ff', '#b57bf0', '#2f62d8', '#e0566a', '#6f9e2b'

def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]

def mat(h):
    if h in bpy.data.materials: return bpy.data.materials[h]
    m = bpy.data.materials.new(h); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = lin(h); b.inputs['Roughness'].default_value = .36; b.inputs['Coat Weight'].default_value = .6; b.inputs['Coat Roughness'].default_value = .1
    return m

def add(data, at=(0, 0, 0), rot=(0, 0, 0), parent=None):
    o = bpy.data.objects.new('o', data); o.location = at; o.rotation_euler = [math.radians(a) for a in rot]; o.parent = parent
    bpy.context.scene.collection.objects.link(o); return o

def shape(pts, h, at=(0, 0, 0), rot=(0, 0, 0), t=.16, parent=None, bevel=.06):
    cu = bpy.data.curves.new('s', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1); sp.use_cyclic_u = True
    for p, q in zip(sp.points, pts): p.co = (*q, 0, 1)
    p = min(bevel * .8, .07); cu.extrude = max(t - p, .005); cu.bevel_depth = bevel + p; cu.offset = -p; cu.bevel_resolution = 14; cu.materials.append(mat(h))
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
        c.extrude = .04; c.bevel_depth = .025; c.bevel_resolution = 8; c.resolution_u = 32; c.materials.append(mat(ink))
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
    cu = bpy.data.curves.new('b', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .2; cu.bevel_resolution = 16; cu.materials.append(mat(WHITE))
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
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=96, ring_count=48); o = bpy.context.object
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

# ---- обложки наборов: на сайте лежат в public/img/sets, соответствие в COVER в app/game/main.js ----
BROWN, STEEL = '#b5713c', '#8fa6b0'
def group(rot=(-10, 18, -4), at=(0, 0, 0)):
    o = bpy.data.objects.new('g', None); o.rotation_euler = [math.radians(a) for a in rot]; o.location = at
    bpy.context.scene.collection.objects.link(o); return o
def tube(pts, r, h, at=(0, 0, 0), rot=(0, 0, 0), parent=None, closed=False):
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 16; cu.use_fill_caps = True; cu.materials.append(mat(h))
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1); sp.use_cyclic_u = closed
    for q, p in zip(sp.points, pts): q.co = (*p, 1) if len(p) == 3 else (*p, 0, 1)
    return add(cu, at, rot, parent)
def curve(x, y, r, a, b, n=32): return [(x + r * math.cos(math.radians(a + (b - a) * i / n)), y + r * math.sin(math.radians(a + (b - a) * i / n))) for i in range(n + 1)]
def pencil(g, at, rot, s=1):
    o = slab(.5 * s, 2.3 * s, GOLD, at, rot, r=.06, t=.16 * s, parent=g)
    shape(soft([(-.25 * s, 0), (.25 * s, 0), (0, -.62 * s)], .05), '#f3d9b0', (0, -1.17 * s, 0), t=.13 * s, parent=o, bevel=.05)
    shape(soft([(-.1 * s, 0), (.1 * s, 0), (0, -.24 * s)], .03), NAVY, (0, -1.58 * s, .02), t=.1 * s, parent=o, bevel=.05)
    slab(.52 * s, .4 * s, DIE, (0, 1.25 * s, 0), r=.12, t=.17 * s, parent=o)
def person(g, x, y, h, s=1, z=0):
    ball(.52 * s, '#f3c9a5', (x, y + 1.0 * s, z), g)
    shape([(q[0] * s, q[1] * s) for q in curve(0, -.2, .85, 0, 180)] + [(-.85 * s, -.95 * s), (.85 * s, -.95 * s)], h, (x, y - .15 * s, z), t=.2, parent=g, bevel=.12)
def food():
    g = group((-8, 14, 6))
    f = [(0, 1.0), (.5, 1.5), (1.75, 1.35), (1.75, .1), (1.75, -1.0), (.9, -1.85), (.4, -1.75), (.2, -1.7), (-.2, -1.7), (-.4, -1.75), (-.9, -1.85), (-1.75, -1.0), (-1.75, .1), (-1.75, 1.35), (-.5, 1.5)]
    g.scale = (.88,) * 3; g.location.y = -.12; shape(bez(f), DIE, (0, -.1, 0), t=.35, parent=g, bevel=.3); tube([(0, .9), (.04, 1.3), (.16, 1.7)], .09, BROWN, parent=g)
    shape(bez([(0, 0), (.2, .7), (.8, .8), (1.15, .7), (1.05, .2), (.5, -.15)], 20), DAS, (.2, 1.35, .1), (0, 0, 8), t=.06, parent=g)
def bag():
    g = group(); tube(curve(0, 0, .62, 0, 180), .1, BROWN, (0, 1.05, .3), parent=g); tube(curve(0, 0, .62, 0, 180), .1, BROWN, (0, 1.05, -.3), parent=g)
    shape(soft([(-1.25, 1.05), (1.25, 1.05), (1.45, -1.65), (-1.45, -1.65)], .16), GOLD, t=.42, parent=g, bevel=.1)
    tube(curve(0, 0, .5, 200, 340), .1, WHITE, (0, -.05, .56), parent=g)
def house():
    g = group((-6, 24, 0)); slab(2.5, 1.9, WHITE, (0, -.75, 0), r=.12, t=.7, parent=g)
    shape(soft([(-1.75, 0), (1.75, 0), (0, 1.45)], .16), DIE, (0, .3, 0), t=.85, parent=g)
    slab(.7, 1.15, DER, (-.5, -1.1, .74), r=.1, t=.05, parent=g); slab(.75, .7, SKY, (.6, -.6, .74), r=.1, t=.04, parent=g)
def heart():
    f = [(0, -1.6), (.5, -1.05), (1.9, -.2), (1.9, .75), (1.9, 1.75), (.5, 1.95), (0, .95), (-.5, 1.95), (-1.9, 1.75), (-1.9, .75), (-1.9, -.2), (-.5, -1.05)]
    o = shape(bez(f, 24), DIE, (0, -.05, 0), (-10, 18, -5), .22, bevel=.24)
    shape(soft([(-.2, -.62), (.2, -.62), (.2, -.2), (.62, -.2), (.62, .2), (.2, .2), (.2, .62), (-.2, .62), (-.2, .2), (-.62, .2), (-.62, -.2), (-.2, -.2)], .06), WHITE, (0, .3, .5), t=.04, parent=o)
def lights():
    g = group((-8, 24, 0)); slab(1.7, 3.6, NAVY, (0, 0, 0), r=.4, t=.32, parent=g)
    for y, h in ((1.08, DIE), (0, GOLD), (-1.08, DAS)): ball(.46, h, (0, y, .3), g)
def alarm():
    g = group((-8, 18, 0))
    for s in (-1, 1): shape(ring(.55), DIE, (s * 1.02, 1.32, -.05), t=.12, parent=g, bevel=.12); tube([(s * .8, -1.1), (s * 1.1, -1.75)], .14, NAVY, parent=g)
    shape(ring(1.5), SKY, (0, -.1, 0), t=.26, parent=g, bevel=.12); shape(ring(1.18), WHITE, (0, -.1, .36), t=.04, parent=g, bevel=.03)
    tube([(0, -.1), (0, .68)], .08, NAVY, (0, 0, .5), parent=g); tube([(0, -.1), (.5, -.38)], .08, DIE, (0, 0, .52), parent=g)
def shirt():
    p = [(-.55, 1.45), (-1.1, 1.4), (-2.15, .65), (-1.6, -.15), (-1.1, .15), (-1.1, -1.6), (1.1, -1.6), (1.1, .15), (1.6, -.15), (2.15, .65), (1.1, 1.4), (.55, 1.45)]
    o = shape(soft(p + curve(0, 1.45, .55, 0, -180, 10)[1:-1], .14), SKY, (0, .05, 0), (-8, 16, -4), .14, bevel=.1)
    for y in (-.35, -.85): slab(1.95, .24, WHITE, (0, y, .25), r=.08, t=.02, parent=o)
def cloud():
    ball(1.05, GOLD, (.85, .75, -.9))
    for x, y, r in ((-1.15, -.45, .72), (-.3, .1, .95), (.75, -.35, .8)): ball(r, WHITE, (x, y, .3))
    shape(rr(3.2, 1.0, .5), WHITE, (-.2, -.72, .3), t=.3, bevel=.22)
def arrow():
    p = soft([(-1.9, .5), (.15, .5), (.15, 1.35), (1.95, 0), (.15, -1.35), (.15, -.5), (-1.9, -.5)], .2)
    shape(p, DER, (.1, 0, .1), (-10, 20, 12), .26, bevel=.12)
def school():
    g = group((-8, 12, 0)); o = slab(1.0, 3.6, SKY, (.95, 0, -.1), (0, 0, -14), r=.12, t=.1, parent=g)
    for i in range(9): slab(.42 if i % 2 == 0 else .26, .07, WHITE, (-.28 if i % 2 == 0 else -.36, -1.5 + i * .375, .17), r=.03, t=.01, parent=o)
    pencil(g, (-.75, .25, .2), (0, 0, 16), 1.1)
def case():
    g = group((-10, 18, -3)); tube([(-.6, 0), (-.6, .5), (.6, .5), (.6, 0)], .11, NAVY, (0, 1.0, 0), parent=g)
    slab(3.5, 2.3, BROWN, (0, -.2, 0), r=.32, t=.4, parent=g); slab(3.56, .16, '#8d5227', (0, .1, .02), r=.05, t=.46, parent=g); slab(.6, .5, GOLD, (0, .05, .5), r=.1, t=.06, parent=g)
def plane():
    p = [(0, 2.0), (.3, 1.5), (.32, .6), (2.0, -.35), (2.0, -.8), (.32, -.3), (.24, -1.3), (.8, -1.75), (.8, -2.05), (0, -1.8), (-.8, -2.05), (-.8, -1.75), (-.24, -1.3), (-.32, -.3), (-2.0, -.8), (-2.0, -.35), (-.32, .6), (-.3, 1.5)]
    o = shape(soft(p, .16), SKY, (0, 0, 0), (-18, 16, -42), .14, bevel=.12); slab(.36, .4, NAVY, (0, 1.3, .24), r=.12, t=.03, parent=o)
def smile():
    o = shape(ring(1.6), GOLD, (0, 0, 0), (-8, 20, -6), .24, bevel=.24)
    for s in (-1, 1): slab(.3, .52, NAVY, (s * .55, .42, .5), r=.14, t=.03, parent=o)
    tube(curve(0, -.05, .85, 205, 335), .11, NAVY, (0, 0, .5), parent=o)
def mobile():
    o = slab(1.95, 3.6, NAVY, (0, 0, 0), (-8, 24, 6), r=.36, t=.16); slab(1.68, 3.2, SKY, (0, 0, .2), r=.24, t=.02, parent=o)
    slab(1.1, .62, WHITE, (-.18, .6, .32), r=.24, t=.03, parent=o); slab(1.1, .5, DER, (.18, -.2, .32), r=.2, t=.03, parent=o); slab(.6, .12, WHITE, (0, -1.35, .26), r=.05, t=.01, parent=o)
def camera():
    g = group((-10, 20, -4)); slab(1.1, .5, NAVY, (-.2, 1.1, 0), r=.14, t=.3, parent=g); slab(3.5, 2.2, NAVY, (0, -.1, 0), r=.38, t=.4, parent=g); slab(3.52, .6, WHITE, (0, .3, .02), r=.05, t=.42, parent=g)
    for r, z, h in ((.92, .55, WHITE), (.74, .8, NAVY), (.45, .92, SKY)): shape(ring(r), h, (0, -.15, z), t=.12, parent=g)
    slab(.42, .26, DIE, (1.2, 1.05, 0), r=.1, t=.16, parent=g)
def paper(at=(0, 0, 0), rot=(-8, 16, -5), n=4):
    o = slab(2.5, 3.4, WHITE, at, rot, r=.2, t=.06)
    for i in range(n): slab([1.7, 1.7, 1.3, .8][i], .16, STEEL, ([0, 0, -.2, -.45][i], 1.05 - i * .48, .13), r=.07, t=.01, parent=o)
    return o
def amt():
    o = paper(); shape([((.62 if i % 2 else .52) * math.cos(i * math.pi / 16), (.62 if i % 2 else .52) * math.sin(i * math.pi / 16)) for i in range(32)], DIE, (.6, -1.05, .2), t=.05, parent=o, bevel=.05)
    shape(ring(.3), WHITE, (.6, -1.05, .32), t=.01, parent=o, bevel=.02)
def tasks():
    o = paper(n=0); slab(1.1, .42, NAVY, (0, 1.65, .14), r=.14, t=.1, parent=o)
    for i, h in enumerate((DAS, DAS, STEEL)):
        y = .8 - i * .85; slab(.5, .5, h, (-.75, y, .14), r=.14, t=.03, parent=o); slab(1.15, .18, STEEL, (.35, y, .13), r=.07, t=.01, parent=o)
        if i < 2: tube([(-.88, y), (-.78, y - .12), (-.6, y + .13)], .045, WHITE, (0, 0, .24), parent=o)
def links():
    for x, h, r in ((-.85, VIO, (20, 24, 28)), (.85, SKY, (-42, -20, 28))): tube([(q[0], q[1]) for q in curve(.45, 0, .75, -90, 90)] + [(q[0], q[1]) for q in curve(-.45, 0, .75, 90, 270)], .27, h, (x, x * .45, 0), r, closed=True)
def vote():
    g = group((16, 24, 0)); slab(1.3, 1.7, WHITE, (0, 1.05, 0), (0, 0, 6), r=.1, t=.04, parent=g); tube([(-.25, 1.35), (-.05, 1.12), (.32, 1.6)], .07, DAS, (0, 0, .12), parent=g)
    slab(2.9, 2.0, DER, (0, -.7, 0), r=.16, t=.75, parent=g); slab(3.1, .32, SKY, (0, .32, 0), r=.12, t=.85, parent=g)
def leaf():
    f = [(-1.5, -1.5), (-2.1, .4), (-.7, 1.9), (1.7, 1.7), (1.9, -.5), (.5, -2.0)]
    o = shape(bez(f, 30), DAS, (.05, .1, 0), (-10, 18, 0), .14, bevel=.14); tube([(-2.0, -2.0), (-1.4, -1.4), (0, .05), (1.05, 1.05)], .08, '#d8efc0', (0, 0, .28), parent=o)
    for a, b in (((-.7, -.7), (-.75, .35)), ((0, .05), (-.05, 1.0)), ((-.7, -.7), (.3, -.85)), ((0, .05), (.95, -.05))): tube([a, b], .055, '#d8efc0', (0, 0, .28), parent=o)
def grad():
    g = group((6, 8, 0), (0, .3, 0)); shape([(1.15, .2)] + [(1.15 * math.cos(a), -.95 + .35 * math.sin(a)) for a in [-math.pi * i / 24 for i in range(25)]] + [(-1.15, .2)], '#1d4d5e', (0, 0, -.2), t=.4, parent=g, bevel=.08); shape(soft([(-2.2, 0), (0, 1.35), (2.2, 0), (0, -1.35)], .16), NAVY, (0, .1, .45), (-24, 0, 0), .08, g)
    tube([(0, .1), (1.45, -.1), (1.5, -1.25)], .055, GOLD, (0, 0, .72), parent=g); slab(.3, .6, GOLD, (1.5, -1.45, .72), r=.08, t=.06, parent=g); ball(.14, GOLD, (0, .12, .7), g)
def gear():
    p = []
    for i in range(8):
        for a, r in ((-15, 1.35), (-9, 1.85), (9, 1.85), (15, 1.35)): t = math.radians(i * 45 + a); p.append((r * math.cos(t), r * math.sin(t)))
    o = shape(soft(p, .1), VIO, (0, 0, 0), (-10, 22, 6), .3, bevel=.09); shape(ring(.78), WHITE, (0, 0, .36), t=.06, parent=o, bevel=.05); shape(ring(.36), NAVY, (0, 0, .44), t=.06, parent=o, bevel=.04)
def pair():
    g = group((-6, 14, 0)); person(g, .85, .1, SKY, 1.15, -.4); person(g, -.8, -.2, VIO, 1.15, .3)
def family():
    g = group((-6, 14, 0)); person(g, -1.05, .2, DER, 1.1, -.3); person(g, 1.05, .1, DIE, 1.05, -.3); person(g, 0, -.65, GOLD, .75, .6)
def quote():
    o = shape(bubble(3.6, 2.5, -1), VIO, (0, .25, 0), (-8, 16, 3), .22, bevel=.1); slab(.1, .1, VIO, (0, -.05, .24), text='\u201e\u201c', size=2.6, r=.04, t=.02, parent=o)
def box(on):
    g = group((18, 28, 0)); slab(1.9, 1.7, SKY, (-.35 if not on else 0, -.75, 0), r=.18, t=.85, parent=g)
    ball(.62, DIE, (0, .78, 0) if on else (1.45, -.95, .3), g)
def boxon(): box(1)
def boxby(): box(0)
def pin():
    a = curve(0, .55, 1.25, -28, 208, 48); o = shape(a + soft([a[-1], (0, -2.0), a[0]], .14)[9:18], DIE, (0, .05, 0), (-8, 22, 0), .24, bevel=.14); shape(ring(.52), WHITE, (0, .55, .36), t=.04, parent=o, bevel=.05)
def tree():
    slab(.42, 1.6, BROWN, (0, -1.25, 0), r=.1, t=.16)
    for x, y, z, r in ((-.75, .1, 0, .8), (.75, .1, 0, .8), (0, .85, -.1, .95), (0, .1, .45, .8)): ball(r, DAS, (x, y, z))
def paw():
    g = group((-10, 16, -6)); shape(bez([(0, .25), (.7, .3), (1.3, -.6), (1.1, -1.15), (.9, -1.65), (.4, -1.35), (0, -1.35), (-.4, -1.35), (-.9, -1.65), (-1.1, -1.15), (-1.3, -.6), (-.7, .3)], 24), BROWN, t=.2, parent=g, bevel=.2)
    for x, y, a in ((-1.4, .1, 24), (-.55, .95, 8), (.55, .95, -8), (1.4, .1, -24)): shape(rr(.62, .85, .3), BROWN, (x, y, 0), (0, 0, a), .16, g, .16)
def own():
    g = group((0, 0, 0)); book((-.35, 0, 0), (-12, -26, 6), VIO, 1.45); pencil(g, (1.45, .1, .9), (-10, 14, -18), .9)

SIZE = int(os.environ.get('SIZE', 1080))
def gpu(sc):
    p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices()
    for d in p.devices: d.use = True
    sc.cycles.device = 'GPU'

def lathe(pts, h, parent, at=(0, 0, 0)):
    # тело вращения: точки (радиус, высота) снизу вверх
    n, me = 96, bpy.data.meshes.new('l')
    me.from_pydata([(x * math.cos(math.tau * k / n), y, x * math.sin(math.tau * k / n)) for x, y in pts for k in range(n)], [],
                   [(i * n + k, (i + 1) * n + k, (i + 1) * n + (k + 1) % n, i * n + (k + 1) % n) for i in range(len(pts) - 1) for k in range(n)])
    me.materials.append(mat(h)); me.shade_smooth(); return add(me, at, parent=parent)
def rocket():
    g = group((-8, 14, -32)); q = lambda a, b, c: [tuple(Vector(a) * (1-t)**2 + Vector(b) * 2*t*(1-t) + Vector(c) * t*t) for t in [k / 40 for k in range(41)]]
    lathe([(.001, -1.42), (.5, -1.42)] + q((.5, -1.42), (1.3, .2), (.62, 1.35)), WHITE, g)
    lathe(q((.63, 1.35), (.4, 1.85), (.001, 2.15)), DIE, g); lathe([(.001, -1.62), (.42, -1.62), (.52, -1.4), (.5, -1.3)], NAVY, g)
    tube(ring(.36), .1, NAVY, (0, .45, .86), (-4, 0, 0), g, True); ball(.34, SKY, (0, .45, .66), g)
    for x in (-1, 1): shape(soft([(x * .6, -.2), (x * 1.5, -1.2), (x * 1.45, -1.75), (x * .5, -1.2)][::x], .22), DIE, (0, 0, 0), (0, 0, 0), .06, g, .1)
    lathe(q((.001, -2.75), (.52, -2.0), (.34, -1.6)), '#ffb52e', g); lathe(q((.001, -2.35), (.3, -1.9), (.2, -1.6)), '#ffe27a', g, (0, 0, .2))

def render(name):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    globals()[name]()
    for loc, size, power in (((-4, 5.5, 5.5), 3, 590), ((6, -1, 5), 6, 110), ((3, 5, -4), 3, 460)):
        l = bpy.data.lights.new('l', 'AREA'); l.size = size; l.energy = power
        add(l, loc).rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
    bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = .42
    cam = bpy.data.cameras.new('c'); cam.lens = 85; sc.camera = add(cam, (0, 0, 14.5))
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 64; gpu(sc); sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y = SIZE * 4 // 3, SIZE; sc.render.film_transparent = True
    sc.view_settings.view_transform = 'Standard'
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = os.path.join(out, name + '.png')
    bpy.ops.render.render(write_still=True)

for n in only or 'cloze plural art hear build phrase flash match train start w10 w50 w100 d3 d7 d30 perf c10 crown watch cup food bag house heart lights alarm shirt cloud arrow school case plane smile mobile camera amt links vote leaf grad gear pair quote rocket boxon boxby pin tree family paw tasks own'.split(): render(n)
