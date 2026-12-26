# Логотип: буква Ü, сама буква der, точки die и das. Запуск из этой папки:
# /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P logo.py -- logo.png
import bpy, math, os, sys
from mathutils import Vector
out = os.path.abspath(sys.argv[sys.argv.index('--') + 1])
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
BLUE, RED, GREEN = '#2f62d8', '#e0566a', '#6f9e2b'
def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]
def mat(h):
    if h in bpy.data.materials: return bpy.data.materials[h]
    m = bpy.data.materials.new(h); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = lin(h); b.inputs['Roughness'].default_value = .38; return m
def shape(pts, h, z=0, t=.1, bevel=.06):
    cu = bpy.data.curves.new('s', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1); sp.use_cyclic_u = True
    for p, q in zip(sp.points, pts): p.co = (*q, 0, 1)
    cu.extrude = t; cu.bevel_depth = bevel; cu.bevel_resolution = 8; cu.materials.append(mat(h))
    o = bpy.data.objects.new('s', cu); o.location = (0, 0, z); sc.collection.objects.link(o)
def arc(x, y, r, a, b, n=48): return [(x + r * math.cos(math.radians(a + (b - a) * i / n)), y + r * math.sin(math.radians(a + (b - a) * i / n))) for i in range(n + 1)]
def u(R, T, Y, H): return arc(0, Y, R + T, 180, 360) + arc(R, Y + H, T, 0, 180) + arc(0, Y, R - T, 360, 180) + arc(-R, Y + H, T, 0, 180)
def dot(x, y, r, h, **k): shape(arc(x, y, r, 0, 360)[:-1], h, **k)
shape(u(1.12, .5, -.45, .75), BLUE, t=.22, bevel=.14)
dot(-1.12, 1.65, .42, RED, t=.22, bevel=.14); dot(1.12, 1.65, .42, GREEN, t=.22, bevel=.14)

def area(loc, size, power):
    l = bpy.data.lights.new('l', 'AREA'); l.size = size; l.energy = power
    k = bpy.data.objects.new('l', l); k.location = loc; k.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(k)
area((-3, 5, 7), 4, 520); area((5, -2, 6), 6, 160)
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = .55
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 4.7
k = bpy.data.objects.new('c', cam); k.location = (0, 0, 12); sc.collection.objects.link(k); sc.camera = k
sc.render.engine = 'CYCLES'; sc.cycles.samples = 64; sc.cycles.use_denoising = True
sc.render.resolution_x = sc.render.resolution_y = 768; sc.render.film_transparent = True
sc.view_settings.view_transform = 'Standard'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = out
bpy.ops.render.render(write_still=True)
