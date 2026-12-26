"""Fit the pocketed scan in Blender's Z-up coordinates, retaining the original UVs."""
import bpy
import sys
from collections import defaultdict
from math import copysign
from pathlib import Path

source, target = map(Path, sys.argv[sys.argv.index("--") + 1:])
assert source.resolve() != target.resolve() and not target.exists()
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(source))
body, = [obj for obj in bpy.data.objects if obj.type == 'MESH' and obj.vertex_groups]
mesh = body.data
assert len(mesh.vertices) == 12567 and len(mesh.polygons) == 17579
assert len(body.vertex_groups) == 41
body.name = 'Hammad_Fitted'
groups = body.vertex_groups
weights = []
neighbors = [set() for v in mesh.vertices]
for edge in mesh.edges:
    a, b = edge.vertices
    neighbors[a].add(b)
    neighbors[b].add(a)


def smooth(t):
    t = max(0, min(1, t))
    return t*t*(3-2*t)


for v in mesh.vertices:
    x, y, h = v.co
    row = defaultdict(float)
    sleeve = 0
    for g in v.groups:
        name = groups[g.group].name
        if any(part in name for part in ('arm', 'Hand', 'Clavicle')):
            # Keep the fused pockets fixed to the torso when the free sleeves rise.
            sleeve += g.weight
            upper = smooth((h-.48)/.16)
            row['Spine01'] += g.weight*(1-upper)
            row['Spine02'] += g.weight*upper
        elif any(part in name for part in ('Calf', 'Foot', 'Toe')):
            row[name[:2]+'Thigh'] += g.weight
        else:
            row[name] += g.weight
    weights.append(row)
    if h < .268:
        center = .032 if x > -.042 else -.116
        taper = smooth((.268-h)/.067)
        v.co = (center+(x-center)*(1-.60*taper), y*(1-.58*taper), h+.026*taper)
    elif .24 < h < .782:
        side = x-(h-.72)*.106
        fade = smooth((h-.24)/.08)*smooth((.782-h)/.08)
        excess = max(0, abs(side)-.117-.013*smooth((.64-h)/.27))
        v.co.x -= copysign(fade*(excess*.89+.011*sleeve),side)
        v.co.y *= 1-.27*sleeve*fade

for i,v in enumerate(mesh.vertices):
    row = weights[i].copy()
    if neighbors[i] and (.24 < v.co.z < .41 or .55 < v.co.z < .81):
        for j in neighbors[i]:
            for name, w in weights[j].items():
                row[name] += .6*w/len(neighbors[i])
    for index in [g.group for g in v.groups]:
        groups[index].remove([i])
    top = sorted(row.items(),key=lambda pair:-pair[1])[:4]
    total = sum(w for _,w in top)
    assert total > 0
    for name,w in top:
        if w > 0:
            groups[name].add([i],w/total,'REPLACE')

bpy.context.view_layer.objects.active = body
if mesh.has_custom_normals:
    bpy.ops.mesh.customdata_custom_splitnormals_clear()
for face in mesh.polygons:
    face.use_smooth = True
material = body.data.materials[0]
shader = next(node for node in material.node_tree.nodes if node.type == 'BSDF_PRINCIPLED')
shader.inputs['Roughness'].default_value = .84
shader.inputs['Metallic'].default_value = 0
bpy.ops.object.select_all(action='DESELECT')
body.select_set(True)
body.find_armature().select_set(True)
sys.dont_write_bytecode = True
sys.path.insert(0,str(Path(__file__).parent))
import tailor
tailor.build()
bpy.ops.export_scene.gltf(filepath=str(target),use_selection=True,export_animations=False,
                          export_format='GLB',export_image_format='AUTO',export_yup=True)
assert target.is_file()
