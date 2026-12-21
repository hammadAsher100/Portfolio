"""Bake the body's elliptical entry sheet as three Blender shape keys."""
import bpy
from math import sin, cos, tau, exp
from pathlib import Path
from sys import argv

bpy.ops.wm.read_factory_settings(use_empty=True)
target = Path(argv[argv.index('--') + 1])
assert target.name == 'impact.glb'
segments, levels = 228, 12


def sheet(u, h, key):
    a = tau * u
    x, z = cos(a), sin(a)
    # Strongest momentum at the upper back and hips. Split the lip at narrow jets.
    back = exp(-((x + .60) / .30)**2)
    hips = exp(-((x - .13) / .22)**2)
    corrugation = .45*sin(9*a+sin(3*a))+.31*cos(17*a+.4)+.24*cos(32*a+2)
    jet = max(0, cos(13*a+2*sin(5*a)))**6
    force = .26 + .35*back + .22*hips + .12*abs(z) + .26*corrugation + .19*jet
    lift = h*(1.87*force + .22*sin(5*a+1.7)) + .14*sin(h*4.2)
    fold = sin(47*a+4*h)*.03 + cos(23*a-6*h)*.047
    curl = h*h*(.26+.19*corrugation+.14*jet) + fold*h
    # Quadratic control cage. Each parcel rises under its own launch impulse then falls.
    outward = (.0, .58, 1.29)[key]
    spread = (.04,.93,1.64)[key]
    radius = .16 + outward + spread*curl + .026*sin(9*a+h*4)
    height = (-.032+.05*h, lift, -.04-h*(.52-.4*force))[key]
    height += .03*sin(a*11+h*5)*h
    px = -.08 + x*(.84+radius) + sin(4*a+3*h)*.053*spread
    pz = z*(radius+.11+.12*back) + .045*sin(a*6)
    return (px,-pz,height)


coords = [(i/segments,j/levels) for j in range(levels+1) for i in range(segments+1)]
faces = []
for j in range(levels):
    for i in range(segments):
        k = j*(segments+1)+i
        faces.append((k,k+1,k+segments+2,k+segments+1))
mesh = bpy.data.meshes.new('Displacement')
mesh.from_pydata([sheet(u,h,0) for u,h in coords],[],faces)
uv = mesh.uv_layers.new()
for loop in mesh.loops:
    u,h = coords[loop.vertex_index]
    uv.data[loop.index].uv = (u,1-h)
obj = bpy.data.objects.new('EntrySheet',mesh)
bpy.context.collection.objects.link(obj)
bpy.context.view_layer.objects.active = obj
obj.shape_key_add(name='Contact')
for index,name in enumerate(('Impulse','Breakup'),1):
    control = obj.shape_key_add(name=name)
    for p,(u,h) in zip(control.data,coords):
        p.co = sheet(u,h,index)
bpy.ops.export_scene.gltf(filepath=str(target),export_format='GLB',export_yup=True,
    export_materials='NONE',export_animations=False,export_normals=False,
    export_morph=True,export_morph_normal=False)

