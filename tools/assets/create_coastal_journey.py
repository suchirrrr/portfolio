"""Author the single-road coastal landscape around the existing garage and buildings."""
import argparse
import json
import math
from pathlib import Path
import random
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from create_arrival import root, road_strip, export_asset
from create_sv01 import surface, mesh, bar, uv_sphere, parent_keep_world, aim_camera, area_light
from create_world_expansion import inside, coast_cliff, tree, distance_to_path


def args():
    parser=argparse.ArgumentParser()
    for name in ("layout","source","terrain","garage","vehicle","workshop","university","innovation","review"):
        parser.add_argument("--"+name,required=True)
    parser.add_argument("--views",nargs="*",default=["arrival-day","route-day","route-sunset","route-night"])
    return parser.parse_args(sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else [])


def road_z(points,x):
    for (ax,az),(bx,bz) in zip(points,points[1:]):
        if x<=bx:return az+(bz-az)*max(0,min(1,(x-ax)/(bx-ax)))
    return points[-1][1]


def line_points(points,left,right):
    return [(left,road_z(points,left)),*[point for point in points if left<point[0]<right],(right,road_z(points,right))]


def road_edge_z(points,x,side,half_width):
    edge=[]
    for index,(px,pz) in enumerate(points):
        previous=points[max(0,index-1)];after=points[min(len(points)-1,index+1)]
        dx=after[0]-previous[0];dz=after[1]-previous[1];length=math.hypot(dx,dz) or 1
        edge.append((px-side*dz/length*half_width,pz+side*dx/length*half_width))
    return road_z(edge,x)


def polygon(name,vertices,material,parent):
    return mesh(name,vertices,[(0,1,2),(0,2,3)],material,parent,False)


def author(layout):
    mats={
      "grass":surface("Journey_Coastal_Grass",(.23,.34,.25),0,.98),
      "cliff":surface("Journey_Shore_Stone",(.34,.34,.31),0,.95),
      "asphalt":surface("Journey_Road_Asphalt",(.061,.075,.077),0,.88),
      "shoulder":surface("Journey_Shoulder",(.41,.39,.34),0,.94),
      "curb":surface("Journey_Curb",(.65,.62,.54),0,.93),
      "line":surface("Journey_Road_Marking",(.82,.77,.63),0,.85),
      "bark":surface("Journey_Tree_Bark",(.28,.18,.11),0,.97),
      "leaf":surface("Journey_Forest_Deep",(.13,.28,.19),0,.98),
      "sage":surface("Journey_Forest_Sage",(.26,.38,.28),0,.98),
      "pine":surface("Journey_Cypress",(.10,.22,.18),0,.98),
      "rock":surface("Journey_Roadside_Rock",(.46,.45,.41),0,.96),
      "flower":surface("Journey_Flower",(.84,.58,.37),0,.85),
      "metal":surface("Journey_Lamp_Charcoal",(.10,.12,.13),.25,.72),
      "warm":surface("Journey_Lamp_Amber",(.9,.67,.38),0,.5,emission=(1,.47,.15),strength=1.25),
      "water":surface("Review_Water",(.07,.24,.31),.05,.36),
    }
    land=root("Coastal_Journey_Root")
    outline=layout["terrainOutline"]
    # A single triangulated surface; no previous arrival or oval terrain is exported.
    vertices=[(x,-z,.045) for x,z in outline]
    # The mildly irregular shoreline is x-monotone; the centre fan stays inside it.
    center=(sum(x for x,z in outline)/len(outline),-sum(z for x,z in outline)/len(outline),.045)
    vertices.append(center)
    mesh("Journey_Continuous_Ground",vertices,[(i,(i+1)%len(outline),len(outline)) for i in range(len(outline))],mats["grass"],land,False)
    coast_cliff(outline,mats["cliff"],land)
    road=layout["roadCentreline"];half=layout["roadWidth"]/2
    road_strip("Journey_Shoulder_Continuous",road,0,half+.29,.095,mats["shoulder"],land)
    road_strip("Journey_Road_Asphalt_Continuous",road,0,half,.14,mats["asphalt"],land)
    # Each driveway begins exactly at the road edge and ends at its building threshold.
    for driveway in layout["driveways"]:
        x=driveway["x"];side=driveway["side"];width=layout["drivewayWidth"];end=driveway["endZ"]
        left=x-width/2;right=x+width/2
        edge=[]
        for index,(px,pz) in enumerate(road):
            previous=road[max(0,index-1)];after=road[min(len(road)-1,index+1)]
            dx=after[0]-previous[0];dz=after[1]-previous[1];length=math.hypot(dx,dz) or 1
            edge.append((px-side*dz/length*half,pz+side*dx/length*half))
        near=[(left,road_z(edge,left)),*[point for point in edge if left<point[0]<right],(right,road_z(edge,right))]
        verts=[(px,-pz,.141) for px,pz in near]+[(right,-end,.141),(left,-end,.141)]
        if side>0:verts.reverse()
        mesh("Journey_Driveway_"+driveway["id"],verts,[(0,i,i+1) for i in range(1,len(verts)-1)],mats["asphalt"],land,False)
    # Curbs and edge paint are cut around each driveway, so no junction surfaces overlap.
    for side in (-1,1):
        cutouts=sorted((d["x"]-layout["drivewayWidth"]/2-.12,d["x"]+layout["drivewayWidth"]/2+.12)
            for d in layout["driveways"] if d["side"]==side)
        cursor=road[0][0]
        for left,right in [*cutouts,(road[-1][0],road[-1][0])]:
            if left-cursor>.2:
                section=line_points(road,cursor,left)
                road_strip("Journey_Curb_%s_%.1f"%(side,cursor),section,side*(half+.09),.07,.177,mats["curb"],land)
                road_strip("Journey_Edge_%.1f_%s"%(cursor,side),section,side*(half-.16),.024,.153,mats["line"],land)
            cursor=max(cursor,right)
    for index,x in enumerate(range(-35,35,4)):
        road_strip("Journey_Dash_%02d"%index,line_points(road,x,x+1.8),0,.038,.154,mats["line"],land)
    # Place environmental detail only after screening against road, driveways and buildings.
    rng=random.Random(1056)
    buildings=list(layout["destinationGeometry"].values())
    sites=[]
    for attempt in range(650):
        x=rng.uniform(-41,69);z=rng.uniform(-11.5,11.5)
        if not inside(x,z,outline):continue
        if -35<x<-20 and z<-2:continue  # Keep the approved garage/car arrival frame clear.
        if distance_to_path(x,z,road)<3.7:continue
        if any(abs(x-d["x"])<layout["drivewayWidth"]/2+1.3 and min(road_z(road,d["x"]),d["endZ"])-1<z<max(road_z(road,d["x"]),d["endZ"])+1 for d in layout["driveways"]):continue
        if any(abs(x-b["x"])<b["width"]/2+1.4 and abs(z-b["z"])<b["depth"]/2+1.5 for b in buildings):continue
        if any(math.hypot(x-a,z-b)<1.55 for a,b in sites):continue
        sites.append((x,z))
        if len(sites)>=68:break
    for index,(x,z) in enumerate(sites):
        if index%7==0:
            uv_sphere("Journey_Rock_%02d"%index,(x,-z,.22),(.48,.38,.25),mats["rock"],land,9,6)
        elif index%5==0:
            uv_sphere("Journey_Shrub_%02d"%index,(x,-z,.38),(.8,.68,.52),mats["sage"],land,9,6)
        else:tree("Journey_Tree_%02d"%index,x,z,index%3,mats,land)
    blades=[];faces=[]
    for index in range(1300):
        x=rng.uniform(-42,70);z=rng.uniform(-12,12)
        if not inside(x,z,outline) or distance_to_path(x,z,road)<2.6:continue
        if any(abs(x-b["x"])<b["width"]/2+.8 and abs(z-b["z"])<b["depth"]/2+.8 for b in buildings):continue
        if any(abs(x-d["x"])<layout["drivewayWidth"]/2+.4 and min(road_z(road,d["x"]),d["endZ"])-.5<z<max(road_z(road,d["x"]),d["endZ"])+.5 for d in layout["driveways"]):continue
        start=len(blades);height=rng.uniform(.12,.32)
        blades.extend([(x-.04,-z,.055),(x+.04,-z,.055),(x+rng.uniform(-.1,.1),-z,height)])
        faces.append((start,start+1,start+2))
    mesh("Journey_Grass_Blades",blades,faces,mats["sage"],land,False)
    for index,x in enumerate((-40,-17,-5,8,20,32,44,56,65)):
        z=road_z(road,x)-3.05
        bar("Journey_Streetlamp_%d"%index,[(x,-z,.08),(x,-z,3.2),(x+.48,-z,3.45)],None,.055,mats["metal"],land)
        polygon("Journey_Lamp_Glow_%d"%index,[(x+.25,-z-.25,3.36),(x+.75,-z-.25,3.36),(x+.75,-z+.25,3.36),(x+.25,-z+.25,3.36)],mats["warm"],land)
    return land,mats


def import_placed(path,root_name,old,new,angle=0):
    bpy.ops.import_scene.gltf(filepath=str(Path(path).resolve()))
    obj=bpy.data.objects[root_name]
    pivot=bpy.data.objects.new("REVIEW_ONLY_"+root_name,None);bpy.context.collection.objects.link(pivot)
    obj.parent=pivot
    obj.location=(-old[0],old[1],0)
    pivot.location=(new[0],-new[1],0);pivot.rotation_euler.z=angle


def review(args,layout,mats):
    bpy.ops.mesh.primitive_plane_add(size=220,location=(0,0,-.49))
    bpy.context.object.name="REVIEW_ONLY_Water";bpy.context.object.data.materials.append(mats["water"])
    for path,name,old,new,angle in (
        (args.garage,"Arrival_Garage_Root",(-31,6),(-31,6),0),
        (args.workshop,"Engineering_Workshop_Root",(-5.2,-12.5),(35,6.5),math.pi),
        (args.university,"University_Library_Root",(4.2,12.6),(-9,6.6),0),
        (args.innovation,"Innovation_Lab_Root",(17.5,-3.2),(13,6.9),math.pi),
    ):
        import_placed(path,name,old,new,angle)
    bpy.ops.import_scene.gltf(filepath=str(Path(args.vehicle).resolve()))
    car=bpy.data.objects.get("SV01_Root")
    if car:car.location=(-31,.7,.16);car.rotation_euler.z=-math.pi/2
    scene=bpy.context.scene;scene.render.engine="BLENDER_EEVEE";scene.render.resolution_x=1280;scene.render.resolution_y=720;scene.render.resolution_percentage=100
    scene.render.image_settings.file_format="PNG";scene.view_settings.view_transform="AgX";scene.world.use_nodes=True
    background=scene.world.node_tree.nodes.get("Background")
    sun=area_light("REVIEW_ONLY_Sun",(-18,15,38),6000,18,(1,.87,.67),(0,0,0))
    cool=area_light("REVIEW_ONLY_Sky",(16,-17,30),3500,22,(.55,.72,1),(0,0,0))
    warm=area_light("REVIEW_ONLY_Garage",(-31,-2,5),1300,8,(1,.65,.34),(-31,0,1))
    views={
      "arrival-day":((-22,12,9),(-31,0,1.2),40,"day"),
      "route-day":((13,-65,57),(13,0,0),32,"day"),
      "route-sunset":((13,-65,57),(13,0,0),32,"sunset"),
      "route-night":((13,-65,57),(13,0,0),32,"night"),
    }
    for name in args.views:
        pos,target,lens,phase=views[name]
        scene.camera=aim_camera("REVIEW_ONLY_"+name,pos,target,lens)
        if phase=="night":background.inputs["Color"].default_value=(.05,.07,.18,1);sun.data.energy=750;cool.data.energy=2600;warm.data.energy=1800
        elif phase=="sunset":background.inputs["Color"].default_value=(.3,.18,.24,1);sun.data.energy=2800;cool.data.energy=1800;warm.data.energy=1400
        else:background.inputs["Color"].default_value=(.42,.56,.62,1);sun.data.energy=6000;cool.data.energy=3500;warm.data.energy=1300
        scene.render.filepath=str((Path(args.review)/(name+".png")).resolve());bpy.ops.render.render(write_still=True)
        print("RENDERED="+scene.render.filepath)


def main():
    options=args()
    for name in ("source","terrain","review"):
        path=Path(getattr(options,name)).resolve();(path if name=="review" else path.parent).mkdir(parents=True,exist_ok=True)
    layout=json.loads(Path(options.layout).read_text(encoding="utf-8"))
    bpy.ops.object.select_all(action="SELECT");bpy.ops.object.delete(use_global=False)
    bpy.context.scene.unit_settings.system="METRIC"
    land,mats=author(layout)
    export_asset(land,Path(options.terrain).resolve())
    review(options,layout,mats)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(Path(options.source).resolve()))
    print("COASTAL_JOURNEY_SOURCE="+str(Path(options.source).resolve()))


if __name__=="__main__":main()
