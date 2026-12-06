"""Author and render the original SV-01 candidate in Blender 5.3.

Blender coordinates: X across, +Y forward, Z up. glTF export converts this to
runtime Y-up and -Z forward. The root stays at ground level between axles.
"""

import argparse
import math
from pathlib import Path
import sys

import bpy
from mathutils import Vector


def arguments():
    values = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", required=True)
    parser.add_argument("--output", required=True)
    parser.add_argument("--review", required=True)
    return parser.parse_args(values)


def clear():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)


def surface(name, color, metallic=0, roughness=.55, emission=None, strength=0, alpha=1):
    item = bpy.data.materials.new(name)
    item.diffuse_color = (*color, alpha)
    item.use_nodes = True
    shader = item.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, alpha)
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Alpha"].default_value = alpha
    if emission:
        shader.inputs["Emission Color"].default_value = (*emission, 1)
        shader.inputs["Emission Strength"].default_value = strength
    if alpha < 1:
        item.surface_render_method = "DITHERED"
    return item


def parent_keep_world(obj, parent):
    bpy.context.view_layer.update()
    original = obj.matrix_world.copy()
    obj.parent = parent
    obj.matrix_world = original
    bpy.context.view_layer.update()


def mesh(name, vertices, faces, material, parent, smooth=True):
    data = bpy.data.meshes.new(name + "_mesh")
    data.from_pydata(vertices, [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    data.materials.append(material)
    parent_keep_world(obj, parent)
    for polygon in data.polygons:
        polygon.use_smooth = smooth
    return obj


def bevel(obj, width=.02, segments=2):
    modifier = obj.modifiers.new("Soft manufactured edges", "BEVEL")
    modifier.width = width
    modifier.segments = segments
    modifier.affect = "EDGES"
    return obj


def uv_sphere(name, location, scale, material, parent, segments=16, rings=8):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(material)
    parent_keep_world(obj, parent)
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    return obj


def bar(name, start, end, radius, material, parent, bevel_resolution=3):
    curve = bpy.data.curves.new(name + "_curve", "CURVE")
    curve.dimensions = "3D"
    curve.resolution_u = 16
    curve.bevel_depth = radius
    curve.bevel_resolution = bevel_resolution
    spline = curve.splines.new("BEZIER")
    spline.bezier_points.add(len(start) - 1)
    for point, coords in zip(spline.bezier_points, start):
        point.co = coords
        point.handle_left_type = "AUTO"
        point.handle_right_type = "AUTO"
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    curve.materials.append(material)
    parent_keep_world(obj, parent)
    return obj


def panel(name, points, material, parent, thickness=.006):
    obj = mesh(name, points, [tuple(range(len(points)))], material, parent, smooth=False)
    solid = obj.modifiers.new("Panel thickness", "SOLIDIFY")
    solid.thickness = thickness
    return obj


def loft(name, stations, material, parent):
    # Each hand-shaped station: longitudinal Y, half-width, lower, shoulder, upper.
    vertices = []
    for y, width, low, shoulder, crown in stations:
        profile = [
            (-width*.76, low), (-width, low+.14), (-width*1.02, shoulder-.12),
            (-width*.91, shoulder), (-width*.53, crown-.035), (-width*.18, crown),
            (width*.18, crown), (width*.53, crown-.035), (width*.91, shoulder),
            (width*1.02, shoulder-.12), (width, low+.14), (width*.76, low),
        ]
        vertices.extend((x, y, z) for x, z in profile)
    count = 12
    faces = []
    for row in range(len(stations)-1):
        for side in range(count):
            a = row*count+side
            b = row*count+(side+1)%count
            c = (row+1)*count+(side+1)%count
            d = (row+1)*count+side
            faces.append((a,b,c,d))
    faces.extend([tuple(reversed(range(count))), tuple((len(stations)-1)*count+i for i in range(count))])
    obj = mesh(name, vertices, faces, material, parent)
    sub = obj.modifiers.new("Continuous sculpted shell", "SUBSURF")
    sub.levels = 1
    sub.render_levels = 1
    return obj


def wheel(label, x, y, root, rubber, alloy, carbon, cyan):
    steer = bpy.data.objects.new("Steer_"+label, None)
    bpy.context.collection.objects.link(steer)
    steer.location = (x,y,.43)
    parent_keep_world(steer, root)
    spin = bpy.data.objects.new("Wheel_"+label, None)
    bpy.context.collection.objects.link(spin)
    spin.location = (x,y,.43)
    parent_keep_world(spin, steer)
    sign = -1 if x < 0 else 1
    # Torus geometry is authored around the wheel's X axis, with a real hollow rim.
    def torus(name, major, minor, offset, material, segments=36):
        bpy.ops.mesh.primitive_torus_add(major_segments=segments, minor_segments=8,
            location=(x+sign*offset,y,.43), rotation=(0,math.pi/2,0),
            major_radius=major, minor_radius=minor)
        obj = bpy.context.object
        obj.name = name+"_"+label
        obj.data.materials.append(material)
        parent_keep_world(obj, spin)
        for polygon in obj.data.polygons: polygon.use_smooth = True
    torus("Tyre", .35, .087, 0, rubber)
    torus("Rim", .265, .028, .105, alloy)
    torus("Rim_Inner", .205, .012, .12, carbon)
    torus("Rim_Cyan_Pinstripe", .287, .004, .145, cyan)
    # Seven swept alloy blades, each a tapered custom quad, not stacked boxes.
    for i in range(7):
        angle = i*math.tau/7
        a0, a1 = angle-.095, angle+.095
        b0, b1 = angle+.08, angle+.24
        points = [(x+sign*.155, y+math.cos(t)*r, .43+math.sin(t)*r)
                  for r,t in [(.075,a0),(.23,b0),(.23,b1),(.075,a1)]]
        panel("Spoke_%s_%02d"%(label,i),points,alloy,spin,.012)
    uv_sphere("Hub_"+label,(x+sign*.165,y,.43),(.035,.07,.07),carbon,spin,12,6)


def build_car():
    root = bpy.data.objects.new("SV01_Root", None)
    bpy.context.collection.objects.link(root)
    root["vehicle"] = "SV-01 original concept"
    root["unit"] = "metre"
    root["runtime_forward"] = "-Z"
    root["runtime_up"] = "+Y"
    graphite = surface("Body_Satin_Graphite",(.029,.036,.044),.58,.38)
    graphite_light = surface("Body_Haunched_Panels",(.052,.064,.075),.55,.34)
    carbon = surface("Carbon_Dark",(.008,.012,.016),.23,.67)
    glass = surface("Glass_Smoked",(.006,.012,.018),0,.38)
    alloy = surface("Alloy_Dark_Gunmetal",(.19,.22,.24),.8,.3)
    rubber = surface("Tyre_Matte_Rubber",(.012,.014,.016),0,.92)
    cyan = surface("Accent_Electric_Cyan",(.0,.39,.51),.28,.38,emission=(0,.32,.48),strength=.18)
    head = surface("Light_Head_LED",(.38,.8,1),.1,.23,emission=(.32,.72,1),strength=.9)
    tail = surface("Light_Tail_LED",(.48,.01,.025),.1,.25,emission=(.9,.005,.025),strength=.5)
    brake = surface("Light_Brake_LED",(.5,.008,.018),.1,.25,emission=(1,.006,.015),strength=.08)
    reverse = surface("Light_Reverse_LED",(.7,.82,.88),.1,.28,emission=(.5,.76,.9),strength=.02)

    stations = [
        (-2.37,.58,.23,.47,.50),(-2.30,.75,.20,.56,.59),(-2.10,.89,.18,.72,.69),
        (-1.72,.99,.18,.91,.75),(-1.27,1.0,.19,.88,.75),(-.75,.94,.21,.67,.72),
        (0,.92,.20,.64,.68),(.75,.96,.19,.70,.68),(1.33,1.0,.18,.89,.70),
        (1.73,1.0,.18,.87,.67),(2.11,.86,.19,.65,.58),(2.34,.64,.23,.45,.49),
        (2.40,.52,.25,.40,.44),
    ]
    loft("Body_Sculpted_Shell",stations,graphite,root)
    # Sculpted shoulder surfaces separate the wide haunches from the central hood.
    for sign, side in [(-1,"L"),(1,"R")]:
        # Inset, swept intake channel along the door and rear quarter.
        panel("Side_Air_Channel_"+side,
              [(sign*.963,-.91,.43),(sign*.955,-.52,.40),(sign*.925,.40,.47),
               (sign*.982,.53,.58),(sign*1.006,-.42,.58),(sign*1.008,-.9,.63)],carbon,root,.015)
        bar("Channel_Lip_"+side,
            [(sign*1.01,-.91,.63),(sign*1.02,-.45,.62),(sign*.98,.47,.59)],None,.009,cyan,root)
        panel("Side_Skirt_"+side,
              [(sign*.98,-.93,.20),(sign*.98,.94,.20),(sign*1.01,.86,.13),
               (sign*1.015,-.88,.13)],carbon,root,.025)
        bar("Side_Skirt_Accent_"+side,
            [(sign*1.015,-.86,.19),(sign*1.02,.15,.19),(sign*.99,.86,.20)],None,.005,cyan,root)
        # Eye-shaped front aperture, with an original two-stroke LED signature.
        panel("Front_Intake_"+side,
              [(sign*.29,2.377,.29),(sign*.77,2.26,.30),(sign*.88,2.17,.50),
               (sign*.50,2.38,.51)],carbon,root,.018)
        bar("Headlight_Upper_"+side,
            [(sign*.44,2.348,.605),(sign*.68,2.29,.637),(sign*.87,2.13,.675)],None,.018,head,root)
        bar("Headlight_Lower_"+side,
            [(sign*.49,2.36,.56),(sign*.67,2.30,.55),(sign*.82,2.20,.61)],None,.009,head,root)
        panel("Front_Splitter_"+side,
              [(sign*.12,2.34,.21),(sign*.75,2.24,.19),(sign*.82,2.18,.15),
               (sign*.22,2.39,.15)],carbon,root,.02)

        # The cabin's glass is assigned to its continuous surface below.
        bar("Window_Sill_"+side,
            [(sign*.58,-.85,.79),(sign*.72,-.31,.78),(sign*.72,.43,.78),(sign*.58,.94,.79)],None,.013,carbon,root)
        bar("Window_Brow_"+side,
            [(sign*.55,-.83,.82),(sign*.69,-.38,1.19),(sign*.67,.36,1.19),(sign*.55,.93,.83)],None,.012,graphite_light,root)
        # Aerodynamic mirror on a swept stalk.
        bar("Mirror_Stalk_"+side,[(sign*.66,.54,.79),(sign*.89,.78,.83)],None,.018,carbon,root)
        uv_sphere("Mirror_Cap_"+side,(sign*.91,.80,.84),(.13,.19,.08),graphite_light,root)

        # Rear vent, diffuser fins and paired red light sweeps.
        panel("Rear_Vent_"+side,
              [(sign*.28,-2.38,.34),(sign*.86,-2.23,.34),
               (sign*.87,-2.25,.53),(sign*.35,-2.39,.54)],carbon,root,.014)
        bar("Tail_Sweep_"+side,
            [(sign*.12,-2.393,.49),(sign*.50,-2.35,.55),(sign*.73,-2.18,.64)],None,.017,tail,root)
        bar("Brake_Segment_"+side,
            [(sign*.21,-2.399,.45),(sign*.56,-2.35,.51)],None,.012,brake,root)
        bar("Reverse_Segment_"+side,
            [(sign*.46,-2.397,.39),(sign*.63,-2.34,.40)],None,.011,reverse,root)
        for i in range(3):
            x = sign*(.31+i*.21)
            panel("Diffuser_Fin_%s_%d"%(side,i),
                  [(x,-2.39,.14),(x,-2.25,.13),(x,-1.84,.23),(x,-1.84,.18)],carbon,root,.025)

    # Compact cabin: smooth roof volume, broad curved windscreen, tapered rear glass.
    cabin_stations = [(-1.03,.43,.79,.85,.87),(-.78,.56,.78,1.00,1.06),
                      (-.44,.67,.78,1.17,1.21),(.25,.67,.78,1.19,1.23),
                      (.52,.62,.78,1.09,1.16),(1.06,.48,.77,.83,.86)]
    cabin = loft("Cabin_Roof",cabin_stations,graphite_light,root)
    cabin.data.materials.append(glass)
    # Paint glass directly on the shared cabin topology, avoiding overlapping panes.
    for row in range(len(cabin_stations)-1):
        for side in range(12):
            if (row in (0,4) and 2 <= side <= 9) or (row in (1,2,3) and side in (2,3,8,9)):
                cabin.data.polygons[row*12+side].material_index = 1
    bar("Roof_Spine",[(0,-.31,1.251),(0,.1,1.259)],None,.008,carbon,root)
    # Rear wing: curved aerofoil surface, narrow leading edge, twin shaped supports.
    panel("Rear_Wing_Aerofoil",[(-.96,-2.04,1.06),(.96,-2.04,1.06),
          (.88,-1.78,1.11),(-.88,-1.78,1.11)],carbon,root,.052)
    bar("Rear_Wing_Trailing_Edge",[(-.94,-2.045,1.07),(0,-2.057,1.09),(.94,-2.045,1.07)],None,.014,graphite_light,root)
    for side in (-1,1):
        bar("Wing_Support_%s"%("L" if side<0 else "R"),
            [(side*.68,-1.72,.77),(side*.72,-1.88,.94),(side*.74,-1.91,1.07)],None,.025,carbon,root)
    # A recessed nose and rear central spine make the car legible from top view.
    bar("Hood_Centre_Spine",[(0,.93,.70),(0,1.63,.72),(0,2.30,.46)],None,.009,graphite_light,root)
    panel("Front_Central_Aperture",[(-.34,2.406,.27),(.34,2.406,.27),
          (.28,2.406,.40),(-.28,2.406,.40)],carbon,root,.008)
    panel("Rear_Engine_Deck",[(-.40,-1.89,.79),(.40,-1.89,.79),
          (.50,-1.15,.77),(-.50,-1.15,.77)],carbon,root,.008)
    for i in range(4):
        y = -1.74+i*.15
        bar("Engine_Vent_%d"%i,[(-.32,y,.80),(.32,y,.80)],None,.008,alloy,root)

    for label,x,y in [("FL",-.85,1.38),("FR",.85,1.38),("RL",-.85,-1.43),("RR",.85,-1.43)]:
        wheel(label,x,y,root,rubber,alloy,carbon,cyan)
    return root, {"head":head,"tail":tail,"brake":brake,"reverse":reverse}


def aim_camera(name, location, target, lens=50):
    camera_data = bpy.data.cameras.new(name)
    camera = bpy.data.objects.new(name,camera_data)
    bpy.context.collection.objects.link(camera)
    camera.location = location
    direction = Vector(target)-camera.location
    camera.rotation_euler = direction.to_track_quat("-Z","Y").to_euler()
    camera_data.lens = lens
    bpy.context.scene.camera = camera
    return camera


def area_light(name,location,power,size,color,target=(0,0,.45)):
    data = bpy.data.lights.new(name,"AREA")
    data.energy = power
    data.shape = "DISK"
    data.size = size
    data.color = color
    obj = bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = (Vector(target)-obj.location).to_track_quat("-Z","Y").to_euler()
    return obj


def review_scene(root, light_materials, review):
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = 960
    scene.render.resolution_y = 640
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.film_transparent = False
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.resolution_percentage = 100
    scene.world.color = (.10,.13,.16)
    scene.view_settings.view_transform = "AgX"
    scene.render.film_transparent = False
    scene.render.image_settings.color_depth = "8"
    scene.render.filepath = str(review/"front-three-quarter.png")

    stage = surface("Review_Ground",(.24,.29,.30),0,.86)
    bpy.ops.mesh.primitive_plane_add(size=200)
    ground = bpy.context.object
    ground.name = "REVIEW_ONLY_Ground"
    ground.data.materials.append(stage)
    ground.location.z = -.015
    key = area_light("REVIEW_ONLY_Key",(2.8,4.5,7),850,5,(.84,.93,1))
    fill = area_light("REVIEW_ONLY_Fill",(-4,-2,4),540,4,(.5,.72,1))
    rim = area_light("REVIEW_ONLY_Rim",(0,-4,5),620,3,(1,.75,.5))
    cameras = [
        ("front-three-quarter",(4.6,6.3,3.2),(0,0,.54),50,False),
        ("rear-three-quarter",(-4.9,-6.0,3.0),(0,0,.55),50,False),
        ("side-profile",(8.9,0,2.0),(0,0,.54),50,False),
        ("top",(0,0,10.2),(0,0,.3),44,False),
        ("gameplay",(5.2,-6.5,5.6),(0,0,.5),43,False),
        ("daylight",(4.3,5.7,3.0),(0,0,.5),48,False),
        ("night",(4.3,5.7,2.7),(0,0,.5),48,True),
    ]
    for name, location, target, lens, night in cameras:
        scene.camera = aim_camera("REVIEW_ONLY_Camera_"+name,location,target,lens)
        scene.render.filepath = str(review/(name+".png"))
        if night:
            scene.world.color=(.012,.018,.032)
            key.data.energy=110
            fill.data.energy=80
            rim.data.energy=330
            for part in ("head","tail"): light_materials[part].node_tree.nodes.get("Principled BSDF").inputs["Emission Strength"].default_value=2.5
            light_materials["brake"].node_tree.nodes.get("Principled BSDF").inputs["Emission Strength"].default_value=.7
        else:
            scene.world.color=(.10,.13,.16)
            key.data.energy=850
            fill.data.energy=540
            rim.data.energy=620
            light_materials["head"].node_tree.nodes.get("Principled BSDF").inputs["Emission Strength"].default_value=.9
            light_materials["tail"].node_tree.nodes.get("Principled BSDF").inputs["Emission Strength"].default_value=.5
            light_materials["brake"].node_tree.nodes.get("Principled BSDF").inputs["Emission Strength"].default_value=.08
        bpy.ops.render.render(write_still=True)
        print("RENDERED="+scene.render.filepath)
    scene.world.color=(.10,.13,.16)
    key.data.energy=850
    fill.data.energy=540
    rim.data.energy=620
    scene.camera=bpy.data.objects["REVIEW_ONLY_Camera_front-three-quarter"]


def main():
    args = arguments()
    source, output, review = (Path(value).resolve() for value in (args.source,args.output,args.review))
    for path in (source.parent,output.parent,review): path.mkdir(parents=True,exist_ok=True)
    clear()
    bpy.context.scene.unit_settings.system = "METRIC"
    bpy.context.scene.unit_settings.scale_length = 1.0
    root, lights = build_car()
    bpy.ops.object.select_all(action="DESELECT")
    root.select_set(True)
    for child in root.children_recursive: child.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(output),export_format="GLB",export_yup=True,
        use_selection=True,export_materials="EXPORT",export_extras=True,
        export_cameras=False,export_lights=False,export_apply=True)
    review_scene(root,lights,review)
    # Keep the editable source in the same daylight material state as the exported GLB.
    lights["head"].node_tree.nodes.get("Principled BSDF").inputs["Emission Strength"].default_value=.9
    lights["tail"].node_tree.nodes.get("Principled BSDF").inputs["Emission Strength"].default_value=.5
    lights["brake"].node_tree.nodes.get("Principled BSDF").inputs["Emission Strength"].default_value=.08
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(source))
    print("SV01_SOURCE="+str(source))
    print("SV01_GLB="+str(output))


if __name__ == "__main__":
    main()
