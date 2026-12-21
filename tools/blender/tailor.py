"""Build the missing surfaces in bind space. One side is mirrored at runtime."""
import bpy
from math import cos, sin, tau

def part(name, color, roughness, rings, segments=20, folds=0, count=1):
    # Rings from bottom to top. Optional offsets allow the volume to follow joints.
    points, faces = [], []
    for j, (y, rx, rz, *offset) in enumerate(rings):
        cx, cz = offset or (0, 0)
        for i in range(segments):
            a = tau * i / segments
            crease = sin(a * 3 + y * 57) * .5 + sin(a * 7 - y * 23) * .3 + cos(a * 2 + y * 132) * .2
            scale = 1 + folds * crease
            x, z = cx + rx * cos(a) * scale, cz + rz * sin(a) * scale
            height = y + folds * min(rx, rz) * (sin(a * 2 - j * .54) + .42 * cos(a * 4 + j))
            points.append((x, -z, height))
            if j:
                k = (j - 1) * segments + i
                m = (j - 1) * segments + (i + 1) % segments
                faces.append((k, k + segments, m + segments, m))
    faces += [list(range(segments)), list(reversed(range(len(points)-segments, len(points))))]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(points, [], faces)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    mat = bpy.data.materials.get(color)
    if not mat:
        mat = bpy.data.materials.new(color)
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get('Principled BSDF')
        bsdf.inputs['Base Color'].default_value = [pow(v/255, 2.2) for v in bytes.fromhex(color)] + [1]
        bsdf.inputs['Roughness'].default_value = roughness
    mesh.materials.append(mat)
    if count:
        sub = obj.modifiers.new('Smooth transitions', 'SUBSURF')
        sub.levels = count
        bpy.ops.object.modifier_apply(modifier=sub.name)
    for face in obj.data.polygons:
        face.use_smooth = True


def fabric(name, color, profile):
    part(name, color, .89, [(y, r, r * depth) for y,r,depth in profile], 16, .089)


def build():
    fabric('Sleeve', '171B28', [
        (-.39,.028,1),(-.383,.045,1),(-.372,.048,1),(-.363,.04,1),(-.35,.053,.98),
        (-.336,.042,1),(-.312,.052,.95),(-.281,.049,1),(-.248,.058,.97),
        (-.227,.05,1.05),(-.214,.06,1),(-.197,.051,1),(-.182,.061,1),
        (-.168,.052,1),(-.146,.058,1),(-.089,.057,1.1),(-.04,.065,1.11),
        (0,.065,1.12),(.034,.055,1),(.055,.025,1),(.058,.008,1)])
    fabric('Cuff','0E1220',[(-.409,.025,1),(-.405,.031,1),(-.381,.033,1),(-.378,.034,1)])
    fabric('Denim','161E33',[
        (-.253,.035,1),(-.244,.041,1),(-.233,.052,1),(-.222,.041,1),(-.212,.053,1),
        (-.201,.045,1),(-.193,.048,1),(-.18,.041,1),(-.157,.049,1.12),(-.124,.051,1.16),
        (-.095,.055,1.14),(-.07,.055,1.1),(-.043,.062,1.1),(-.023,.056,1.1),
        (-.014,.064,1),(.002,.059,1.12),(.025,.066,1.07),(.048,.061,1.07),
        (.068,.066,1.05),(.093,.066,1.1),(.12,.072,1),(.166,.074,1.05),
        (.185,.076,1.03),(.203,.074,1.04),(.217,.066,1),(.24,.058,1),(.253,.033,1)])
    skin = 'B47C65'
    part('Palm',skin,.63,[
        (-.055,.022,.008),(-.051,.029,.012),(-.04,.03,.013),
        (-.03,.026,.015),(-.019,.023,.016),(-.01,.02,.016),(.009,.018,.017),(.015,.018,.016)])
    part('Thumb',skin,.63,[
        (-.05,.004,.004,-.043,.017),(-.047,.007,.007,-.042,.017),
        (-.036,.008,.008,-.035,.015),(-.032,.007,.008,-.032,.014),
        (-.026,.01,.009,-.026,.012),(-.018,.012,.01,-.018,.007),(-.007,.009,.008,-.012,.005)],12)
    for i, length in enumerate([.051,.056,.052,.043]):
        part('Digit'+str(i),skin,.6,[
            (-length*t,r,r*.95,0,.009*t*t) for t,r in
            [(1,.002),(.95,.005),(.79,.0054),(.7,.0059),(.62,.0052),(.48,.006),
             (.4,.0066),(.33,.006),(.09,.007),(-.08,.0074),(-.16,.004)]],10)
    # The toe box rolls up in front of the heel. The midsole projects beyond the upper.
    part('Trainer','181D2A',.62,[
        (-.066,.043,.09,0,.05),(-.058,.046,.096,0,.052),(-.042,.046,.095,0,.052),
        (-.026,.043,.079,0,.039),(-.013,.037,.063,0,.02),(.005,.037,.052,0,.006),
        (.02,.042,.047,0,.002),(.03,.036,.041,0,.002)],24)
    part('Midsole','B3BCC2',.77,[
        (-.08,.046,.094,0,.052),(-.078,.049,.099,0,.053),
        (-.065,.049,.101,0,.053),(-.058,.047,.1,0,.053)],24)
    part('Rubber','272833',.85,[
        (-.086,.044,.094,0,.05),(-.083,.048,.099,0,.052),(-.078,.049,.099,0,.052)],24)
    for i in range(5):
        y,z = -.006-.005*i,.078+.009*i
        part('Lace'+str(i),'66718A',.82,[(y+dy,r,.003,0,z) for dy,r in
             [(-.004,.021),(0,.028),(.004,.021)]],10,0,0)

