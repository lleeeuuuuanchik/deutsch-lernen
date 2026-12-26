# Логотип: веер карточек der/die/das. Запуск из этой папки:
# /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P logo.py -- logo.png
import bpy, math, os, sys
out = os.path.abspath(sys.argv[sys.argv.index('--') + 1])
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]

def mat(name, h):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = lin(h); b.inputs['Roughness'].default_value = .42
    return m

def card(name, h, x, y, z, rot):
    w, d, r = 2.3, 2.9, .5
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
    pts = [(cx + r * math.cos(a), cy + r * math.sin(a))
           for cx, cy, s in ((w/2-r, d/2-r, 0), (-w/2+r, d/2-r, 1), (-w/2+r, -d/2+r, 2), (w/2-r, -d/2+r, 3))
           for a in [math.pi / 2 * (s + i / 16) for i in range(17)]]
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1); sp.use_cyclic_u = True
    for p, q in zip(sp.points, pts): p.co = (*q, 0, 1)
    cu.extrude = .1; cu.bevel_depth = .06; cu.bevel_resolution = 6; cu.materials.append(mat(name, h))
    o = bpy.data.objects.new(name, cu); o.location = (x, y, z); o.rotation_euler = (0, 0, math.radians(rot)); sc.collection.objects.link(o)
    return o

card('das', '#6f9e2b', .72, .02, -.7, -19)
card('die', '#e0566a', -.72, .02, -.35, 19)
front = card('der', '#2f62d8', 0, -.08, 0, 0)

t = bpy.data.curves.new('W', 'FONT'); t.body = 'W'; t.size = 2.05; t.align_x = 'CENTER'; t.align_y = 'CENTER'
t.font = bpy.data.fonts.load('/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf')
t.extrude = .07; t.bevel_depth = .05; t.bevel_resolution = 6; t.offset = .02; t.materials.append(mat('W', '#ffffff'))
o = bpy.data.objects.new('W', t); sc.collection.objects.link(o); bpy.context.view_layer.update()
c = [sum(v[i] for v in o.bound_box) / 8 for i in (0, 1)]
o.location = (-c[0], -.08 - c[1], .27)

def area(loc, size, power):
    l = bpy.data.lights.new('l', 'AREA'); l.size = size; l.energy = power
    k = bpy.data.objects.new('l', l); k.location = loc; k.rotation_euler = (-__import__('mathutils').Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(k)
area((-3, 5, 7), 4, 520); area((5, -2, 6), 6, 160)
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = .55

cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 4.55
k = bpy.data.objects.new('c', cam); k.location = (0, 0, 12); sc.collection.objects.link(k); sc.camera = k
sc.render.engine = 'CYCLES'; sc.cycles.samples = 64; sc.cycles.use_denoising = True
sc.render.resolution_x = sc.render.resolution_y = 768; sc.render.film_transparent = True
sc.view_settings.view_transform = 'Standard'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = out
bpy.ops.render.render(write_still=True)
