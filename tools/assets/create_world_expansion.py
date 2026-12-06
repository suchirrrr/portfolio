"""Author the winding central coast and three destination buildings in Blender."""
import argparse
import json
import math
from pathlib import Path
import random
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from create_arrival import box, polygon, root, curve_points, road_strip, export_asset, sign
from create_sv01 import surface, mesh, bar, uv_sphere, parent_keep_world, aim_camera, area_light


def arguments():
    parser = argparse.ArgumentParser()
    for name in ("layout", "source", "terrain", "workshop", "university", "innovation", "garage", "arrival_landscape", "arrival_props", "vehicle", "review"):
        parser.add_argument("--" + name, required=True)
    parser.add_argument("--views",nargs="*",default=["world-daylight","world-sunset","world-night","scenic-route","innovation-lab","university-library","engineering-workshop"])
    parser.add_argument("--guided-route",action="store_true",help="Give the central road visual priority while retaining scenic side lanes")
    return parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])


def global_box(name, x, z, elevation, size, material, parent, edge=0):
    return box(name, (x, -z, elevation), size, material, parent, edge)


def distance_to_path(x, z, points):
    best = 1e9
    for (ax, az), (bx, bz) in zip(points, points[1:]):
        dx, dz = bx - ax, bz - az
        t = max(0, min(1, ((x-ax)*dx + (z-az)*dz) / (dx*dx + dz*dz or 1)))
        best = min(best, math.hypot(x - (ax+t*dx), z - (az+t*dz)))
    return best


def inside(x, z, outline):
    result = False
    for i in range(len(outline)):
        x1,z1=outline[i-1];x2,z2=outline[i]
        if (z1>z)!=(z2>z) and x<(x2-x1)*(z-z1)/(z2-z1)+x1:result=not result
    return result


def sculpted_mound(name, x, z, rx, rz, rise, material, parent):
    vertices=[(x,-z,.05+rise)]
    for radius in (.35,.7,1):
        for i in range(18):
            a=i*math.tau/18
            vertices.append((x+math.cos(a)*rx*radius,-(z+math.sin(a)*rz*radius),.05+rise*(1-radius*radius)))
    faces=[]
    for i in range(18):faces.append((0,1+i,1+(i+1)%18))
    for ring in range(2):
        start=1+ring*18;end=start+18
        for i in range(18):faces.append((start+i,end+i,end+(i+1)%18,start+(i+1)%18))
    return mesh(name,vertices,faces,material,parent,False)


def coast_cliff(outline, material, parent):
    vertices=[]
    for i,(x,z) in enumerate(outline):
        depth=-.37-.1*math.sin(i*3.7)
        vertices.extend([(x,-z,.06),(x,-z,depth)])
    faces=[(2*i,2*((i+1)%len(outline)),2*((i+1)%len(outline))+1,2*i+1) for i in range(len(outline))]
    mesh("Sculpted_Shore_Cliff",vertices,faces,material,parent,False)


def tree(name, x, z, variant, mats, parent):
    rng=random.Random(name)
    lean=rng.uniform(-.22,.22)
    height=rng.uniform(2.4,3.9)
    bar(name+"_Bark",[(x,-z,.03),(x+lean*.4,-z,height*.52),(x+lean,-z,height*.82)],None,.10,mats["bark"],parent,6)
    if variant==0:
        for tier in range(3):
            bpy.ops.mesh.primitive_cone_add(vertices=9,radius1=.86-tier*.16,radius2=.08,depth=1.22,
                location=(x+lean,-z,height*.45+tier*.53))
            obj=bpy.context.object;obj.name=name+"_Cypress_%d"%tier
            obj.data.materials.append(mats["pine"] if tier%2 else mats["leaf"])
            parent_keep_world(obj,parent)
    elif variant==1:
        for i in range(5):
            a=i*math.tau/5
            uv_sphere(name+"_Canopy_%d"%i,(x+lean+math.cos(a)*.65,-z+math.sin(a)*.56,height*.82+(i%2)*.18),
                (.8,.68,.62),mats["leaf"] if i%2 else mats["sage"],parent,10,6)
    else:
        for tier in range(4):
            uv_sphere(name+"_Pine_Tier_%d"%tier,(x+lean,-z,height*.44+tier*.42),
                (1.12-tier*.18,.53-tier*.07,.49-tier*.05),mats["pine"] if tier%2 else mats["leaf"],parent,10,6)


def terrain_asset(layout, mats, guided=False):
    land=root("Expanded_Coast_Root")
    outline=layout["mainTerrainOutline"]
    polygon("Winding_Coast_Ground",outline,.045,mats["grass"],land)
    coast_cliff(outline,mats["cliff"],land)
    # A shallow crest and two forested slopes sit outside the drivable lanes.
    for rise in layout["terrainRises"]:
        sculpted_mound(rise["name"],rise["x"],rise["z"],rise["radiusX"],rise["radiusZ"],rise["height"],mats["sage"],land)
    roads=layout["roadSegments"]
    for name,route in roads.items():
        points=curve_points(route,7) if len(route)>2 else route
        scenic=guided and name not in ("centralSpine","innovationLink")
        width=(1.42 if scenic else layout["roadWidth"]/2) if "Link" not in name else 1.28
        road_strip(name+"_Shoulder",points,0,width+.23,.105,mats["paving"],land)
        road_strip(name+"_Asphalt",points,0,width,.13,mats["scenic"] if scenic else mats["asphalt"],land)
        if "Link" not in name and not scenic:
            # Stop painted edges before junctions so they do not cross each other.
            edge_points=points[4:-4] if len(points)>12 else points
            for side in (-1,1):
                road_strip(name+"_Edge_%s"%side,edge_points,side*(width-.16),.025,.151,mats["line"],land)
        if "Link" not in name and not scenic:
            for i in range(6,len(points)-3,9):
                road_strip(name+"_Dash_%d"%i,points[i:i+3],0,.04,.154,mats["line"],land)
    # Forest placement is seeded, screened against roads and destination footprints.
    rng=random.Random(2102)
    paths=[curve_points(route,4) if len(route)>2 else route for route in roads.values()]
    arrival=curve_points(layout["roadCentreline"],4)
    buildings=list(layout["destinationGeometry"].values())
    sites=[]
    for candidate in range(420):
        x=rng.uniform(-21.5,23);z=rng.uniform(-17,17)
        if not inside(x,z,outline):continue
        if min(distance_to_path(x,z,path) for path in [*paths,arrival])<2.7:continue
        if any(abs(x-d["x"])<d["width"]/2+2.2 and abs(z-d["z"])<d["depth"]/2+2.2 for d in buildings):continue
        if any(math.hypot(x-a,z-b)<1.25 for a,b in sites):continue
        sites.append((x,z))
        if len(sites)>=54:break
    for i,(x,z) in enumerate(sites):tree("Coastal_Tree_%02d"%i,x,z,i%3,mats,land)
    # Grass blades share one mesh/material rather than hundreds of draw calls.
    blades=[];faces=[];flower_vertices=[];flower_faces=[]
    for i in range(850):
        x=rng.uniform(-21.5,23);z=rng.uniform(-17.5,17.5)
        if not inside(x,z,outline) or min(distance_to_path(x,z,path) for path in paths)<2.15:continue
        if any(abs(x-d["x"])<d["width"]/2+.8 and abs(z-d["z"])<d["depth"]/2+.8 for d in buildings):continue
        height=rng.uniform(.15,.42); lean=rng.uniform(-.14,.14); start=len(blades)
        blades.extend([(x-.035,-z,.07),(x+.035,-z,.07),(x+lean,-z,height)])
        faces.append((start,start+1,start+2))
        if i%10==0:
            start=len(flower_vertices)
            flower_vertices.extend([(x-.045,-z,.33),(x+.045,-z,.33),(x,-z,.42)])
            flower_faces.append((start,start+1,start+2))
    mesh("Meadow_Grass_Blades",blades,faces,mats["blade"],land,False)
    mesh("Coastal_Flowers",flower_vertices,flower_faces,mats["flower"],land,False)
    for i in range(36):
        x=rng.uniform(-22,23);z=rng.choice([rng.uniform(-17,-11),rng.uniform(12,17)])
        if not inside(x,z,outline):continue
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=rng.uniform(.2,.55),location=(x,-z,.14))
        obj=bpy.context.object;obj.name="Shore_Boulder_%02d"%i
        obj.scale=(1.25,rng.uniform(.7,1.3),.55)
        obj.data.materials.append(mats["rock"]);parent_keep_world(obj,land)
    # Two lookouts use restrained timber and steel rather than adding destinations.
    for i,(x,z) in enumerate(((20,10),(-17,-11))):
        global_box("Scenic_Overlook_Deck_%d"%i,x,z,.19,(3.6,2.4,.24),mats["walnut"],land,.05)
        for side in (-1,1):
            bar("Overlook_Rail_%d_%s"%(i,side),[(x-1.7,-(z+side*1.15),.95),(x+1.7,-(z+side*1.15),.95)],None,.04,mats["metal"],land)
        global_box("Overlook_Bench_%d"%i,x,z,.52,(1.8,.5,.13),mats["walnut"],land,.025)
    global_box("South_Coast_Pullout",19,-10.5,.135,(4.2,2.7,.018),mats["asphalt"],land,.05)
    for x in (18.1,19.9):bar("Pullout_Bay_Line_%s"%x,[(x,9.3,.15),(x,11.7,.15)],None,.022,mats["line"],land,4)
    for i,(x,z) in enumerate(((13,-10),(17,8),(-14,-13),(-9,13))):
        bar("Coastal_Streetlight_%d"%i,[(x,-z,.1),(x,-z,3.2),(x+.42,-z,3.45)],None,.06,mats["metal"],land)
        global_box("Streetlight_Emitter_%d"%i,x+.42,z,3.38,(.55,.3,.07),mats["warm"],land,.015)
    return land


def workshop_asset(layout,mats):
    d=layout["destinationGeometry"]["workshop"];x=d["x"];z=d["z"]
    building=root("Engineering_Workshop_Root")
    global_box("Workshop_Plinth",x,z,.16,(4.5,3.55,.3),mats["paving"],building,.04)
    global_box("Workshop_Body",x,z,1.65,(4,3,2.8),mats["metal"],building,.07)
    # An asymmetric sawtooth roof makes the small industrial building legible at distance.
    mesh("Workshop_Sawtooth_Roof",[(x-2.3,-(z-1.8),3.0),(x+2.3,-(z-1.8),3.0),
        (x+2.3,-(z+1.8),3.65),(x-2.3,-(z+1.8),3.65)],[(0,1,2,3)],mats["bronze"],building,False)
    global_box("Workshop_Rollup_Bay",x,z+1.53,1.4,(2.35,.09,2.15),mats["steel"],building,.02)
    for i in range(8):global_box("Shutter_Rib_%d"%i,x,z+1.6,.48+i*.25,(2.25,.08,.025),mats["paving"],building)
    for side in (-1,1):
        global_box("Workshop_Sidelight_%s"%side,x+side*1.45,z+1.57,1.65,(.48,.06,1.3),mats["warmglass"],building,.01)
    for i in range(5):
        global_box("Workshop_Corrugation_%d"%i,x-1.75+i*.86,z-1.52,1.95,(.07,.05,2.1),mats["bronze"],building)
    global_box("Workshop_Tool_Crate",x-3.0,z-.9,.48,(.85,.8,.9),mats["red"],building,.04)
    global_box("Workshop_Compressor",x+2.8,z-.8,.6,(.7,.7,1.1),mats["steel"],building,.08)
    for i in range(3):bar("Exhaust_Pipe_%d"%i,[(x+2.1,-(z-1+i*.5),.5),(x+2.1,-(z-1+i*.5),2.6)],None,.045,mats["bronze"],building)
    return building


def university_asset(layout,mats):
    d=layout["destinationGeometry"]["university"];x=d["x"];z=d["z"]
    building=root("University_Library_Root")
    global_box("Library_Terrace",x,z,.15,(5.7,4.6,.28),mats["paving"],building,.04)
    global_box("Library_Main_Hall",x,z,1.9,(3.8,2.8,3.45),mats["limestone"],building,.04)
    # Pitched copper roof and a secondary reading-room volume.
    mesh("Library_Pitched_Roof",[(x-2.1,-(z-1.65),3.65),(x+2.1,-(z-1.65),3.65),
        (x+2.1,-z,4.65),(x-2.1,-z,4.65),(x-2.1,-(z+1.65),3.65),(x+2.1,-(z+1.65),3.65)],
        [(0,1,2,3),(3,2,5,4)],mats["bronze"],building,False)
    for i in range(4):
        column_x=x-1.48+i*.98
        bar("Library_Colonnade_%d"%i,[(column_x,-(z-1.57),.25),(column_x,-(z-1.57),3.05)],None,.12,mats["limestone"],building,8)
        global_box("Library_Lantern_%d"%i,column_x,z-1.69,2.07,(.42,.08,.65),mats["warmglass"],building,.02)
    for i in range(3):global_box("Library_Entry_Step_%d"%i,x,z-2.4-i*.25,.1+i*.08,(2.2,.45,.18),mats["limestone"],building,.02)
    global_box("Library_Reading_Wing",x+2.65,z+.35,1.15,(1.5,2.25,2.05),mats["walnut"],building,.05)
    for i in range(3):global_box("Reading_Wing_Window_%d"%i,x+3.43,z-.4+i*.72,1.45,(.06,.42,1.05),mats["warmglass"],building,.015)
    return building


def innovation_asset(layout,mats):
    d=layout["destinationGeometry"]["innovation"];x=d["x"];z=d["z"]
    building=root("Innovation_Lab_Root")
    global_box("Lab_Terrace",x,z,.15,(8.2,6.2,.28),mats["paving"],building,.06)
    global_box("Lab_Charcoal_Core",x,z,1.9,(6.8,4.75,3.55),mats["metal"],building,.09)
    # Three stepped volumes and a cantilevered roof frame create a distinct skyline.
    for i,(offset,width,height) in enumerate(((-2.4,1.75,3.5),(0,2.4,4.15),(2.4,1.75,3.5))):
        global_box("Lab_Glazed_Bay_%d"%i,x+offset,z+2.43,height/2,(width,.09,height*.78),mats["coolglass"],building,.02)
        global_box("Lab_Bronze_Crown_%d"%i,x+offset,z,3.52+i%2*.28,(width+.12,5.1,.19),mats["bronze"],building,.03)
    for i in range(7):
        global_box("Lab_Facade_Fin_%d"%i,x-3.05+i*1.02,z+2.53,2.1,(.07,.24,2.9),mats["walnut"],building,.015)
    global_box("Lab_Entry_Portal",x,z+2.57,1.23,(1.4,.16,2.15),mats["steel"],building,.03)
    global_box("Lab_Cool_Emissive_Strip",x,z+2.66,3.28,(6.4,.08,.08),mats["cool"],building)
    for i in range(4):
        global_box("Lab_Interior_Desk_%d"%i,x-2.3+i*1.5,z-.6,.76,(1.05,.55,.12),mats["walnut"],building,.02)
        global_box("Lab_Interior_Display_%d"%i,x-2.3+i*1.5,z-.5,1.15,(.45,.06,.55),mats["cool"],building,.01)
    return building


def review_render(args,roots,mats):
    scene=bpy.context.scene
    scene.render.engine="BLENDER_EEVEE"
    scene.render.resolution_x=1280;scene.render.resolution_y=720;scene.render.resolution_percentage=100
    scene.render.image_settings.file_format="PNG";scene.view_settings.view_transform="AgX"
    scene.world.use_nodes=True
    background=scene.world.node_tree.nodes.get("Background")
    bpy.ops.mesh.primitive_plane_add(size=180,location=(0,0,-.48))
    bpy.context.object.name="REVIEW_ONLY_Water";bpy.context.object.data.materials.append(mats["water"])
    for path in (args.garage,args.arrival_landscape,args.arrival_props,args.vehicle):
        bpy.ops.import_scene.gltf(filepath=str(Path(path).resolve()))
    car=bpy.data.objects.get("SV01_Root")
    if car:car.location=(-31,.7,.16);car.rotation_euler.z=-math.pi/2
    sun=area_light("REVIEW_ONLY_Sun",(-22,15,38),6000,18,(1,.87,.67),(0,0,0))
    cool=area_light("REVIEW_ONLY_Sky",(13,-19,30),3500,22,(.55,.72,1),(0,0,0))
    warm=area_light("REVIEW_ONLY_Garage",(-31,-2,5),1200,8,(1,.65,.34),(-31,0,1))
    views=[("world-daylight",(-17,-44,36),(0,0,0),36,"day"),
           ("world-sunset",(-19,-43,30),(0,0,0),36,"sunset"),
           ("world-night",(-18,-42,31),(0,0,0),36,"night"),
           ("scenic-route",(24,24,27),(0,0,0),38,"day"),
           ("innovation-lab",(23,-11,7.5),(17.5,3.2,1.8),38,"day"),
           ("university-library",(10,-4,7.5),(4.2,-12.6,1.7),38,"day"),
           ("engineering-workshop",(-11,3,7.5),(-5.2,12.5,1.5),38,"day")]
    for name,pos,target,lens,phase in views:
        if name not in args.views:continue
        scene.camera=aim_camera("REVIEW_ONLY_"+name,pos,target,lens)
        if phase=="night":
            background.inputs["Color"].default_value=(.055,.075,.20,1);background.inputs["Strength"].default_value=.95
            sun.data.energy=780;cool.data.energy=2900;warm.data.energy=1700
        elif phase=="sunset":
            background.inputs["Color"].default_value=(.32,.19,.25,1);background.inputs["Strength"].default_value=.72
            sun.data.energy=2900;cool.data.energy=1850;warm.data.energy=1350
        else:
            background.inputs["Color"].default_value=(.44,.58,.64,1);background.inputs["Strength"].default_value=.9
            sun.data.energy=6000;cool.data.energy=3500;warm.data.energy=1200
        scene.render.filepath=str((Path(args.review)/f"{name}.png").resolve())
        bpy.ops.render.render(write_still=True)
        print("RENDERED="+scene.render.filepath)


def main():
    args=arguments()
    for key in ("source","terrain","workshop","university","innovation"):
        Path(getattr(args,key)).resolve().parent.mkdir(parents=True,exist_ok=True)
    Path(args.review).resolve().mkdir(parents=True,exist_ok=True)
    layout=json.loads(Path(args.layout).read_text(encoding="utf-8"))
    bpy.ops.object.select_all(action="SELECT");bpy.ops.object.delete(use_global=False)
    bpy.context.scene.unit_settings.system="METRIC"
    mats={
      "grass":surface("Coast_Meadow_Deep",(.19,.30,.19),0,.98),
      "sage":surface("Coast_Meadow_Sage",(.28,.38,.25),0,.98),
      "blade":surface("Coast_Grass_Blades",(.27,.42,.27),0,1),
      "cliff":surface("Shore_Weathered_Stone",(.31,.32,.29),0,.95),
      "rock":surface("Shore_Rock",(.42,.43,.40),0,.94),
      "flower":surface("Meadow_Flower_Amber",(.93,.56,.29),0,.83),
      "bark":surface("Forest_Warm_Bark",(.24,.16,.10),0,.95),
      "leaf":surface("Forest_Deep_Green",(.12,.26,.18),0,.95),
      "pine":surface("Forest_Cypress",(.09,.20,.17),0,.97),
      "asphalt":surface("Coastal_Road_Asphalt",(.055,.07,.075),0,.85),
      "scenic":surface("Scenic_Lane_Stone",(.17,.19,.17),0,.93),
      "paving":surface("Coastal_Paving_Stone",(.38,.36,.31),0,.91),
      "line":surface("Road_Markings_Ivory",(.78,.73,.61),0,.85),
      "walnut":surface("Architectural_Walnut",(.25,.15,.09),0,.72),
      "bronze":surface("Architectural_Bronze",(.38,.27,.16),.5,.46),
      "metal":surface("Architectural_Charcoal",(.055,.075,.08),.2,.72),
      "steel":surface("Workshop_Brushed_Steel",(.32,.37,.38),.55,.48),
      "red":surface("Workshop_Cabinet_Red",(.44,.08,.06),.25,.51),
      "limestone":surface("University_Limestone",(.72,.68,.56),0,.88),
      "glass":surface("Architectural_Smoked_Glass",(.08,.18,.22),.2,.27,alpha=.38),
      "warmglass":surface("Architectural_Warm_Glass_Emissive",(.52,.37,.23),.1,.31,emission=(1,.46,.14),strength=.55),
      "coolglass":surface("Innovation_Cool_Glass_Emissive",(.13,.27,.33),.15,.29,emission=(.13,.44,.65),strength=.45),
      "cool":surface("Innovation_Cool_Emissive",(.28,.58,.65),.2,.35,emission=(.13,.52,.72),strength=1.3),
      "warm":surface("Street_Warm_Emissive",(.89,.56,.28),0,.5,emission=(1,.4,.12),strength=1.2),
      "water":surface("Review_Water",(.07,.24,.31),.05,.36),
    }
    roots=[terrain_asset(layout,mats,args.guided_route),workshop_asset(layout,mats),university_asset(layout,mats),innovation_asset(layout,mats)]
    for root_obj,key in zip(roots,("terrain","workshop","university","innovation")):
        export_asset(root_obj,Path(getattr(args,key)).resolve())
    review_render(args,roots,mats)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(Path(args.source).resolve()))
    print("WORLD_SOURCE="+str(Path(args.source).resolve()))


if __name__=="__main__":main()
