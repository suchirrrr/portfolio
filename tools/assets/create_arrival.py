"""Author the coastal garage district from the shared layout and render review views."""
import argparse
import json
import math
from pathlib import Path
import random
import sys

import bpy
from mathutils import Vector
sys.path.insert(0,str(Path(__file__).resolve().parent))
from create_sv01 import surface, mesh, panel, bar, uv_sphere, parent_keep_world, aim_camera, area_light


def args():
    values = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    for name in ("layout", "source", "garage", "landscape", "props", "vehicle", "review"):
        parser.add_argument("--" + name, required=True)
    parser.add_argument("--views",nargs="*",default=["daylight","sunset","night","gameplay","spawn"])
    return parser.parse_args(values)


def box(name, location, dimensions, material, parent, edge=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(material)
    parent_keep_world(obj, parent)
    if edge:
        modifier = obj.modifiers.new("Soft edged fabrication", "BEVEL")
        modifier.width = edge
        modifier.segments = 2
        modifier.affect = "EDGES"
    return obj


def polygon(name, outline, height, material, parent):
    vertices = [(x,-z,height) for x,z in outline]
    center = (sum(p[0] for p in vertices)/len(vertices),sum(p[1] for p in vertices)/len(vertices),height)
    vertices.append(center)
    faces = [(i,(i+1)%len(outline),len(outline)) for i in range(len(outline))]
    return mesh(name,vertices,faces,material,parent,False)


def root(name):
    obj = bpy.data.objects.new(name,None)
    bpy.context.collection.objects.link(obj)
    return obj


def curve_points(points, steps=8):
    result=[]
    for i in range(len(points)-1):
        p0=points[max(0,i-1)]; p1=points[i]; p2=points[i+1]; p3=points[min(len(points)-1,i+2)]
        for s in range(steps):
            t=s/steps
            def calc(axis):
                a,b,c,d=(p[axis] for p in (p0,p1,p2,p3))
                return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t)
            result.append((calc(0),calc(1)))
    result.append(tuple(points[-1]))
    return result


def road_strip(name, points, offset, half_width, height, material, parent):
    vertices=[]
    for i,(x,z) in enumerate(points):
        previous=points[max(0,i-1)]; after=points[min(len(points)-1,i+1)]
        dx=after[0]-previous[0]; dz=after[1]-previous[1]
        length=math.hypot(dx,dz) or 1
        nx=-dz/length; nz=dx/length
        for side in (-1,1):
            vertices.append((x+nx*(offset+side*half_width),-(z+nz*(offset+side*half_width)),height))
    faces=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(points)-1)]
    return mesh(name,vertices,faces,material,parent,False)


def sign(name, origin, width, height, material, parent):
    glyphs={
      "S":["01111","10000","10000","01110","00001","00001","11110"],
      "U":["10001","10001","10001","10001","10001","10001","01110"],
      "C":["01111","10000","10000","10000","10000","10000","01111"],
      "H":["10001","10001","10001","11111","10001","10001","10001"],
      "I":["11111","00100","00100","00100","00100","00100","11111"],
      "R":["11110","10001","10001","11110","10100","10010","10001"],
      ".":["00000","00000","00000","00000","00000","00110","00110"],
      "D":["11100","10010","10001","10001","10001","10010","11100"],
      "E":["11111","10000","10000","11110","10000","10000","11111"],
      "V":["10001","10001","10001","10001","10001","01010","00100"],
    }
    letters="SUCHIR.DEV"
    cell=min(width/(len(letters)*6),height/7)
    vertices=[];faces=[]
    total=(len(letters)*6-1)*cell
    for index,char in enumerate(letters):
        for row,pattern in enumerate(glyphs[char]):
            for col,on in enumerate(pattern):
                if on!="1": continue
                # The facade faces positive Blender Y; camera-right is negative X.
                x=origin[0]+total/2-(index*6+col)*cell
                y=origin[1]
                z=origin[2]+height/2-(row+.5)*cell
                sx=cell*.77/2;sy=.022;sz=cell*.77/2
                start=len(vertices)
                vertices.extend([(x-sx,y-sy,z-sz),(x+sx,y-sy,z-sz),(x+sx,y+sy,z-sz),(x-sx,y+sy,z-sz),
                                 (x-sx,y-sy,z+sz),(x+sx,y-sy,z+sz),(x+sx,y+sy,z+sz),(x-sx,y+sy,z+sz)])
                faces.extend(tuple(start+i for i in face) for face in ((0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)))
    return mesh(name,vertices,faces,material,parent,False)


def trees_and_planting(land, foliage, foliage_light, bark, grass, flowers, rock):
    rng=random.Random(1056)
    tree_sites=[(-40,-6),(-39,-3),(-40,2),(-38,5),(-36,9),(-33,10),(-27,10),
                (-24,8),(-22,5),(-35,-10),(-29,-10),(-25,-8),(-41,7),(-23,-8),(-20,4),(-38,-9)]
    for index,(x,z) in enumerate(tree_sites):
        if index%3==0:
            # Wind-swept coastal pine: irregular crown tiers and angled trunk.
            bar("Pine_Trunk_%02d"%index,[(x,-z,.05),(x+.12,-z-.08,1.1),(x+.35,-z-.12,2.5)],None,.12,bark,land)
            for tier in range(3):
                uv_sphere("Pine_Crown_%02d_%d"%(index,tier),(x+.30+tier*.08,-z-.10,1.75+tier*.45),
                          (1.05-tier*.19,.62-tier*.09,.55-tier*.06),foliage,land,12,8)
        elif index%3==1:
            bar("Broadleaf_Trunk_%02d"%index,[(x,-z,.05),(x,-z,1.4),(x+.08,-z,2.5)],None,.12,bark,land)
            for j in range(5):
                a=j*math.tau/5
                uv_sphere("Broadleaf_Crown_%02d_%d"%(index,j),
                          (x+math.cos(a)*.65,-z+math.sin(a)*.55,2.8+(j%2)*.25),
                          (.85,.78,.72),foliage_light if j%2 else foliage,land,12,8)
        else:
            # Narrow coastal cypress adds a distinct vertical silhouette.
            bar("Cypress_Trunk_%02d"%index,[(x,-z,.05),(x,-z,2.8)],None,.11,bark,land)
            for tier in range(4):
                bpy.ops.mesh.primitive_cone_add(vertices=9,radius1=.73-tier*.13,radius2=.1,
                    depth=1.05,location=(x,-z,1.25+tier*.55))
                obj=bpy.context.object;obj.name="Cypress_Crown_%02d_%d"%(index,tier)
                obj.data.materials.append(foliage_light if tier%2 else foliage)
                parent_keep_world(obj,land)
    # Seeded clumps, not a regular grid. Keep the road and garage entrance clear.
    for i in range(120):
        x=rng.uniform(-41,-20); z=rng.choice([rng.uniform(-10,-5),rng.uniform(5,10)])
        if -37<x<-25 and 3<z<9: continue
        scale=rng.uniform(.38,.72)
        uv_sphere("Shrub_%03d"%i,(x,-z,.2),(.55*scale,.48*scale,.45*scale),
                  foliage_light if i%3 else foliage,land,8,5)
    for i in range(280):
        x=rng.uniform(-41,-21); z=rng.choice([rng.uniform(-10,-4),rng.uniform(5,10)])
        if -37<x<-25 and 3<z<9: continue
        bar("Grass_%03d"%i,[(x,-z,.08),(x+rng.uniform(-.15,.15),-z,.36+rng.random()*.22)],None,.015,
            foliage_light if i%4==0 else grass,land,1)
    for i in range(70):
        x=rng.uniform(-40,-23); z=rng.choice([rng.uniform(-10,-5),rng.uniform(7,10)])
        uv_sphere("Flower_%02d"%i,(x,-z,.27),(.045,.045,.045),flowers,land,6,4)
    for i in range(18):
        x=rng.uniform(-42,-20); z=rng.choice([rng.uniform(-11,-7),rng.uniform(8,11)])
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=rng.uniform(.2,.7),location=(x,-z,.21))
        obj=bpy.context.object; obj.name="Shore_Rock_%02d"%i
        obj.scale=(1.3,rng.uniform(.6,1.5),.5); obj.data.materials.append(rock)
        parent_keep_world(obj,land)


def build(layout):
    welcome=layout["destinationGeometry"]["welcome"]
    assert (welcome["x"],welcome["z"],welcome["width"],welcome["depth"])==(-31,6,10,6), "Garage art must be repositioned with the shared layout"
    garage=root("Arrival_Garage_Root")
    land=root("Arrival_Landscape_Root")
    props=root("Arrival_Props_Root")
    concrete=surface("Garage_Charcoal_Concrete",(.105,.12,.125),0,.78)
    light_concrete=surface("Garage_Cool_Stone",(.29,.32,.31),0,.9)
    walnut=surface("Garage_Warm_Timber",(.23,.12,.06),0,.7)
    bronze=surface("Garage_Brushed_Bronze",(.28,.19,.10),.6,.4)
    black=surface("Garage_Dark_Metal",(.018,.025,.028),.45,.57)
    tool_red=surface("Workshop_Tool_Cabinet_Red",(.42,.075,.055),.35,.4)
    glass=surface("Workshop_Glass",(.045,.10,.13),.25,.22,alpha=.26)
    floor=surface("Paving_Warm_Stone",(.36,.35,.30),0,.92)
    road=surface("Coastal_Asphalt",(.052,.067,.071),0,.95)
    line=surface("Road_Marking_Ivory",(.73,.69,.54),0,.88)
    grass=surface("Coastal_Grass",(.18,.28,.17),0,1)
    grass_light=surface("Grass_Highlight",(.31,.39,.22),0,1)
    foliage=surface("Tree_Deep_Green",(.105,.22,.16),0,.95)
    foliage_light=surface("Tree_Sage_Green",(.25,.37,.23),0,.95)
    bark=surface("Tree_Warm_Bark",(.20,.13,.08),0,1)
    rock=surface("Coast_Rock",(.34,.36,.34),0,.9)
    flower=surface("Flower_Warm_Amber",(.81,.43,.16),0,.9)
    sign_mat=surface("Sign_SUCHIR_DEV_Emissive",(.58,.77,.78),.2,.42,emission=(.35,.72,.86),strength=1.1)
    warm=surface("Garage_Interior_Warm_Emissive",(.9,.55,.23),0,.52,emission=(1,.47,.13),strength=.7)
    water=surface("Review_Water",(.07,.24,.31),.05,.36)

    polygon("Coast_Terrain_Authored",layout["terrainOutline"],.05,grass,land)
    # Undulating ground bands near shore form a layered coastline without raising the drivable road.
    for i in range(3):
        polygon("Shore_Ground_Band_%d"%i,
            [[-43+i*.6,-11+i*.3],[-36,-12+i*.4],[-27,-10+i*.3],[-23,-7+i*.2],[-31,-7+i*.5],[-42,-7+i*.3]],
            .055+i*.006,grass_light if i==1 else grass,land)
    centres=curve_points(layout["roadCentreline"])
    road_strip("Road_Asphalt_Curved",centres,0,layout["roadWidth"]/2,.13,road,land)
    for side in (-1,1):
        road_strip("Road_Shoulder_%s"%side,centres,side*(layout["roadWidth"]/2+.19),.19,.145,floor,land)
        road_strip("Road_Curb_%s"%side,centres,side*(layout["roadWidth"]/2+.04),.055,.19,light_concrete,land)
        road_strip("Road_Edge_Line_%s"%side,centres,side*1.47,.025,.151,line,land)
    for i in range(5,len(centres)-4,7):
        a=centres[i]; b=centres[i+2]
        road_strip("Road_Centre_Dash_%02d"%i,[a,b],0,.045,.155,line,land)
    box("Garage_Spawn_Apron",(-31,0,.09),(11,6,.14),floor,land,.06)
    for i in range(9):
        x=-36+i*1.25
        bar("Apron_Joint_%02d"%i,[(x,-2.7,.167),(x,2.7,.167)],None,.009,light_concrete,land,1)
    # Garage spans X -36..-26, runtime Z +3..+9. Front faces the spawn apron.
    box("Garage_Foundation",(-31,-6,.18),(10.6,6.6,.36),light_concrete,garage,.06)
    box("Garage_Back_Wall",(-31,-9.08,1.85),(10.3,.24,3.4),concrete,garage,.05)
    for x in (-36.0,-28.25,-26.0):
        box("Facade_Pier_%s"%x,(x,-3.04,1.93),(.35,.45,3.65),concrete,garage,.06)
    box("Facade_Lintel",(-31,-3.02,3.42),(10.5,.54,.66),concrete,garage,.06)
    for x in (-36,-26): box("Garage_Side_Wall_%s"%x,(x,-6.07,1.8),(.30,6.2,3.3),concrete,garage,.04)
    # Distinctive asymmetric roof and projecting roadside canopy.
    mesh("Garage_Sawtooth_Roof",
        [(-36.5,-9.6,3.65),(-25.5,-9.6,4.05),(-25.5,-2.4,4.55),(-36.5,-2.4,3.9),
         (-36.5,-9.6,3.95),(-25.5,-9.6,4.35),(-25.5,-2.4,4.85),(-36.5,-2.4,4.2)],
        [(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],bronze,garage,False)
    box("Cantilever_Canopy",(-31,-2.5,3.91),(11.6,1.5,.20),black,garage,.05)
    # Glazed workshop bay and separately composed office window.
    box("Bay_Glass",(-32.35,-2.87,1.70),(6.85,.07,2.56),glass,garage,.01)
    box("Office_Glass",(-27.12,-2.88,1.85),(1.68,.07,2.23),glass,garage,.01)
    for x in (-35.5,-32.35,-29.2,-27.9,-26.3):
        box("Window_Mullion_%s"%x,(x,-2.79,1.75),(.07,.12,2.7),black,garage,.015)
    for z in (.55,2.85): box("Window_Rail_%s"%z,(-31,-2.77,z),(9.7,.12,.07),black,garage,.01)
    # Visible workshop interior under warm task lighting.
    box("Workshop_Back_Wall",(-32.4,-8.67,1.6),(6.7,.15,2.8),walnut,garage)
    box("Workshop_Floor",(-32.35,-6,.39),(7.1,5.4,.09),light_concrete,garage)
    for x in (-34.8,-31.2):
        box("Vehicle_Lift_Column_%s"%x,(x,-6.2,1.35),(.22,.36,2.5),black,garage,.03)
        box("Vehicle_Lift_Arm_%s"%x,(x,-5.7,.65),(1.2,1.1,.11),bronze,garage,.025)
    for i in range(4):
        box("Tool_Cabinet_%d"%i,(-35+i*1.5,-8.3,.83),(1.18,.6,1.14),tool_red,garage,.04)
        bar("Cabinet_Handle_%d"%i,[(-35+i*1.5-.25,-7.98,1.04),(-35+i*1.5+.25,-7.98,1.04)],None,.018,bronze,garage)
    # Workshop storage, service tools and automotive accessories behind the glazing.
    box("Workshop_Pegboard",(-33.1,-8.56,2.12),(2.7,.08,1.02),black,garage,.02)
    for i in range(7):
        x=-34.25+i*.34
        bar("Pegboard_Tool_%02d"%i,[(x,-8.47,2.43),(x,-8.47,1.87-(i%3)*.08)],None,.019,bronze,garage,5)
    box("Service_Workbench",(-34.1,-6.85,.87),(2.25,.66,.14),walnut,garage,.03)
    for i in range(3):
        box("Workbench_Storage_%d"%i,(-34.8+i*.7,-6.85,.49),(.56,.54,.58),black,garage,.025)
    box("Tyre_Rack_Shelf",(-28.1,-7.53,.46),(1.75,.72,.13),bronze,garage,.02)
    for i in range(3):
        bpy.ops.mesh.primitive_torus_add(major_radius=.29,minor_radius=.10,
            location=(-28.7+i*.56,-7.5,.94),rotation=(math.pi/2,0,0))
        obj=bpy.context.object;obj.name="Workshop_Spare_Tyre_%d"%i
        obj.data.materials.append(black);parent_keep_world(obj,garage)
    for i in range(2):
        box("Workshop_Oil_Drum_%d"%i,(-27.1,-7.9+i*.75,.51),(.44,.44,.82),tool_red,garage,.08)
    for x in (-34,-31,-28):
        bar("Workshop_Ceiling_Light_%s"%x,[(x,-7.5,3.3),(x,-4.6,3.3)],None,.055,warm,garage)
    # Warm timber rhythm creates character from the roadway view.
    for i in range(9):
        box("Timber_Fin_%02d"%i,(-28.1+i*.22,-2.69,2.65),(.075,.18,1.7),walnut,garage,.012)
    box("Sign_Carrier",(-31,-2.69,3.38),(8.5,.11,.5),black,garage,.05)
    sign("SUCHIR_DEV_Architectural_Sign",(-31,-2.61,3.38),7.5,.48,sign_mat,garage)
    box("Address_Plaque",(-27.25,-2.62,.52),(1.25,.06,.25),bronze,garage,.03)

    trees_and_planting(land,foliage,foliage_light,bark,grass_light,flower,rock)
    # Waterfront deck, guardrail, bench and two restrained street lamps.
    box("Overlook_Deck",(-38,7,.30),(6.0,3.4,.22),walnut,props,.05)
    for x in (-40.8,-39.5,-38.2,-36.9,-35.6):
        bar("Overlook_Rail_Post_%s"%x,[(x,8.6,.35),(x,8.6,1.35)],None,.04,black,props)
    bar("Overlook_Handrail",[(-40.9,8.6,1.35),(-38,8.6,1.35),(-35.5,8.6,1.35)],None,.05,bronze,props)
    box("Overlook_Bench_Seat",(-38,6.5,.62),(2.3,.55,.12),walnut,props,.03)
    box("Overlook_Bench_Back",(-38,6.85,.99),(2.3,.10,.7),walnut,props,.03)
    for i,(x,y) in enumerate([(-26,4.0),(-35,4.1)]):
        bar("Road_Lamp_Stem_%d"%i,[(x,y,.10),(x,y,3.3),(x+.6,y,3.5)],None,.06,black,props)
        box("Road_Lamp_Hood_%d"%i,(x+.62,y,3.42),(.7,.42,.12),bronze,props,.025)
        box("Road_Lamp_Glow_%d"%i,(x+.62,y,3.34),(.56,.3,.025),warm,props,.01)
    for i in range(7):
        x=-32+i*2.4
        bar("Coastal_Guardrail_Post_%d"%i,[(x,5.25,.18),(x,5.25,.96)],None,.04,black,props)
    bar("Coastal_Guardrail",[(-32,5.25,.96),(-25,5.45,.96),(-18,4.9,.96)],None,.045,bronze,props)
    return (garage,land,props),{"warm":warm,"sign":sign_mat,"water":water}


def export_asset(root_obj, output):
    bpy.ops.object.select_all(action="DESELECT")
    root_obj.select_set(True)
    for child in root_obj.children_recursive: child.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(output),export_format="GLB",export_yup=True,
        use_selection=True,export_materials="EXPORT",export_extras=True,
        export_cameras=False,export_lights=False)


def render_review(review,vehicle,materials,selected_views):
    scene=bpy.context.scene
    scene.render.engine="BLENDER_EEVEE"
    scene.render.resolution_x=1280;scene.render.resolution_y=720
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format="PNG"
    scene.view_settings.view_transform="AgX"
    scene.world.use_nodes=True
    background=scene.world.node_tree.nodes.get("Background")
    bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.48))
    bpy.context.object.name="REVIEW_ONLY_Water"
    bpy.context.object.data.materials.append(materials["water"])
    bpy.ops.import_scene.gltf(filepath=str(vehicle))
    car=bpy.data.objects["SV01_Root"]
    car.location=(-31,.7,.16)
    car.rotation_euler.z=-math.pi/2
    key=area_light("REVIEW_ONLY_Sun",(-22,10,18),3600,9,(1,.89,.68),(-31,0,0))
    fill=area_light("REVIEW_ONLY_Sky",(-39,-5,11),1900,11,(.56,.75,1),(-31,0,0))
    garage_glow=area_light("REVIEW_ONLY_GarageGlow",(-31,-3.2,2.8),1050,6,(1,.64,.30),(-32,-5,1.5))
    coast_fill=area_light("REVIEW_ONLY_CoastalNightFill",(-35,5,10),0,12,(.34,.48,1),(-31,0,0))
    lamp_glow=area_light("REVIEW_ONLY_StreetGlow",(-26,4,4),0,5,(1,.55,.24),(-27,0,0))
    views=[
      ("daylight",(-16,18,11),(-30,-1,1.4),38,"day"),
      ("sunset",(-17,19,9),(-30,-1,1.4),38,"sunset"),
      ("night",(-16,18,10),(-30,-1,1.4),38,"night"),
      ("gameplay",(-35,27,20),(-29,0,1),35,"day"),
      ("spawn",(-23,12,6),(-31,-1.5,1.3),40,"day"),
    ]
    for name,pos,target,lens,phase in views:
        if name not in selected_views: continue
        scene.camera=aim_camera("REVIEW_ONLY_Camera_"+name,pos,target,lens)
        scene.render.filepath=str(review/(name+".png"))
        if phase=="night":
            background.inputs["Color"].default_value=(.04,.065,.15,1);background.inputs["Strength"].default_value=.7
            key.data.energy=260;fill.data.energy=650;garage_glow.data.energy=2200;coast_fill.data.energy=1500;lamp_glow.data.energy=700
            materials["sign"].node_tree.nodes.get("Principled BSDF").inputs["Emission Strength"].default_value=3.2
        elif phase=="sunset":
            background.inputs["Color"].default_value=(.33,.18,.25,1);background.inputs["Strength"].default_value=.7
            key.data.energy=1700;fill.data.energy=800;garage_glow.data.energy=1100;coast_fill.data.energy=220;lamp_glow.data.energy=280
            materials["sign"].node_tree.nodes.get("Principled BSDF").inputs["Emission Strength"].default_value=2
        else:
            background.inputs["Color"].default_value=(.43,.57,.63,1);background.inputs["Strength"].default_value=.85
            key.data.energy=3600;fill.data.energy=1900;garage_glow.data.energy=1050;coast_fill.data.energy=0;lamp_glow.data.energy=0
            materials["sign"].node_tree.nodes.get("Principled BSDF").inputs["Emission Strength"].default_value=1.1
        bpy.ops.render.render(write_still=True)
        print("RENDERED="+scene.render.filepath)
    scene.camera=bpy.data.objects.get("REVIEW_ONLY_Camera_daylight",scene.camera)


def main():
    values=args()
    layout=json.loads(Path(values.layout).read_text(encoding="utf-8"))
    paths={name:Path(getattr(values,name)).resolve() for name in ("source","garage","landscape","props","vehicle","review")}
    for name,path in paths.items():
        (path if name=="review" else path.parent).mkdir(parents=True,exist_ok=True)
    bpy.ops.object.select_all(action="SELECT");bpy.ops.object.delete(use_global=False)
    bpy.context.scene.unit_settings.system="METRIC"
    roots,materials=build(layout)
    for root_obj,name in zip(roots,("garage","landscape","props")):
        export_asset(root_obj,paths[name])
    render_review(paths["review"],paths["vehicle"],materials,values.views)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(paths["source"]))
    print("ARRIVAL_SOURCE="+str(paths["source"]))


if __name__=="__main__":main()
