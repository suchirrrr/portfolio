"""Refine existing destination architecture and author the four smaller portfolio buildings."""
import argparse
import json
import math
from pathlib import Path
import sys

import bpy

sys.path.insert(0,str(Path(__file__).resolve().parent))
from create_arrival import root, box, export_asset
from create_sv01 import surface, mesh, bar, uv_sphere, parent_keep_world, aim_camera, area_light


def arguments():
    parser=argparse.ArgumentParser()
    for name in ("layout","source","output","review","terrain","garage","vehicle","workshop","university","innovation"):
        parser.add_argument("--"+name,required=True)
    parser.add_argument("--views",nargs="*",default=["destinations-west","destinations-east","destinations-night"])
    return parser.parse_args(sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else [])


def building_box(name,x,z,height,size,material,parent,edge=.035):
    return box(name,(x,-z,height),size,material,parent,edge)


def cylinder(name,x,z,height,radius,depth,material,parent,vertices=12):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices,radius=radius,depth=depth,location=(x,-z,height))
    obj=bpy.context.object;obj.name=name;obj.data.materials.append(material);parent_keep_world(obj,parent)
    return obj


def lettering(name,label,x,z,height,side,size,material,parent):
    curve=bpy.data.curves.new(name,"FONT");curve.body=label;curve.align_x="CENTER";curve.align_y="CENTER";curve.size=size;curve.extrude=.004
    obj=bpy.data.objects.new(name,curve);bpy.context.collection.objects.link(obj)
    obj.location=(x,-z+(.105 if side>0 else -.105),height)
    obj.rotation_euler=(math.pi/2,0,math.pi if side>0 else 0)
    bpy.ops.object.select_all(action="DESELECT");obj.select_set(True);bpy.context.view_layer.objects.active=obj;bpy.ops.object.convert(target="MESH")
    obj=bpy.context.object;obj.data.materials.append(material);parent_keep_world(obj,parent)


def monument(root_obj,d,side,title,subtitle,mats):
    # Face the driver's approach (+X travel) while staying beside the entrance.
    x=d["x"]+d["width"]/2+1.35
    z=4.05 if side>0 else -4.05
    sign_root=bpy.data.objects.new("Sign_%s_Facing_Approach"%title,None)
    bpy.context.collection.objects.link(sign_root)
    sign_root.location=(x,-z,0)
    parent_keep_world(sign_root,root_obj)
    building_box("Sign_%s_Board"%title,x,z,2.25,(3.75,.18,1.05),mats["sign"],sign_root,.055)
    building_box("Sign_%s_Bronze_Rail"%title,x,z,2.8,(3.87,.22,.095),mats["bronze"],sign_root,.02)
    for offset in (-1.52,1.52):building_box("Sign_%s_Post_%s"%(title,offset),x+offset,z,1.0,(.11,.15,2.0),mats["metal"],sign_root,.02)
    lettering("Sign_%s_Title"%title,title.upper(),x,z,2.39,side,.23 if len(title)>17 else .29,mats["ivory"],sign_root)
    lettering("Sign_%s_Subtitle"%title,subtitle.upper(),x,z,2.01,side,.145,mats["amber"],sign_root)
    sign_root.rotation_euler.z=side*math.pi/2


def studio(d,m):
    x,z=d["x"],d["z"];r=root("Journey_Studio_Root")
    building_box("Studio_Stone_Plinth",x,z,.17,(5.3,4,.3),m["stone"],r)
    building_box("Studio_Timber_Core",x,z,1.75,(4.6,3.2,3.2),m["walnut"],r,.07)
    building_box("Studio_Offset_Roof",x-.18,z-.2,3.48,(5.3,3.85,.28),m["metal"],r,.06)
    for i in range(5):building_box("Studio_Facade_Slat_%d"%i,x-1.75+i*.35,z+1.66,1.95,(.09,.12,2.0),m["bronze"],r,.01)
    building_box("Studio_Picture_Window",x+.8,z+1.67,1.82,(1.6,.08,1.55),m["glass"],r,.03)
    building_box("Studio_Window_Glow",x+.8,z+1.61,1.82,(1.43,.025,1.38),m["warmglass"],r)
    building_box("Studio_Entry_Canopy",x-.75,z+2.05,2.76,(1.8,.9,.15),m["bronze"],r,.04)
    building_box("Studio_Door",x-.75,z+1.72,1.1,(1.05,.1,2.0),m["metal"],r)
    return r


def arcade(d,m):
    x,z=d["x"],d["z"];r=root("Journey_Arcade_Root")
    building_box("Arcade_Limestone_Base",x,z,.15,(4.6,3.6,.28),m["stone"],r)
    building_box("Arcade_Dark_Core",x,z,1.7,(4.1,3.25,3.1),m["purple"],r,.08)
    building_box("Arcade_Canted_Roof",x,z-.15,3.38,(4.75,3.65,.3),m["bronze"],r,.06)
    for side in (-1,1):
        building_box("Arcade_Light_Fin_%s"%side,x+side*1.8,z+1.67,1.8,(.12,.16,2.7),m["amber"],r,.015)
        building_box("Arcade_Display_%s"%side,x+side*1.15,z+1.68,1.86,(.82,.08,1.45),m["coolglass"],r,.02)
    building_box("Arcade_Entry",x,z+1.72,1.05,(1.0,.12,1.9),m["glass"],r,.03)
    building_box("Arcade_Marquee",x,z+1.91,3.02,(3.7,.45,.22),m["bronze"],r,.04)
    return r


def business(d,m):
    x,z=d["x"],d["z"];r=root("Journey_Business_Root")
    building_box("Business_Stone_Podium",x,z,.23,(4.65,3.9,.4),m["stone"],r)
    building_box("Business_Charcoal_Core",x,z,2.35,(4.05,3.25,4.2),m["metal"],r,.07)
    building_box("Business_Stepped_Crown",x-.2,z-.18,4.58,(4.45,3.55,.38),m["bronze"],r,.06)
    for floor in (1.25,2.5,3.75):
        for offset in (-1.2,0,1.2):building_box("Business_Glazing_%s_%s"%(floor,offset),x+offset,z+1.7,floor,(.85,.08,.88),m["glass"],r,.02)
        building_box("Business_Sunshade_%s"%floor,x,z+1.78,floor+.52,(3.7,.22,.09),m["bronze"],r)
    building_box("Business_Portico",x,z+2.05,2.23,(2.2,.9,.18),m["walnut"],r,.04)
    return r


def tower(d,m):
    x,z=d["x"],d["z"];r=root("Journey_Tower_Root")
    building_box("Tower_Limestone_Base",x,z,.2,(4.2,3.8,.37),m["stone"],r)
    building_box("Tower_Communication_Pavilion",x,z,1.5,(3.5,3.15,2.6),m["metal"],r,.08)
    for offset in (-1.12,0,1.12):building_box("Tower_Glass_Bay_%s"%offset,x+offset,z-1.64,1.55,(.75,.08,1.6),m["glass"],r,.02)
    building_box("Tower_Entry_Canopy",x,z-1.95,2.48,(2.2,.8,.16),m["bronze"],r,.03)
    building_box("Tower_Roof_Deck",x,z,2.92,(3.9,3.5,.24),m["stone"],r,.04)
    cylinder("Tower_Mast_Base",x,z,4.25,.23,2.6,m["metal"],r)
    cylinder("Tower_Mast_Needle",x,z,6.45,.075,2.1,m["bronze"],r)
    for h in (3.6,4.25,4.9):building_box("Tower_Mast_Crossbar_%s"%h,x,z,h,(1.45,.11,.1),m["metal"],r)
    uv_sphere("Tower_Warm_Beacon",(x,-z,7.55),(.17,.17,.17),m["amber"],r,12,8)
    return r


def existing_accents(id,d,m):
    x,z=d["x"],d["z"];side=1 if z>0 else -1;r=root("Journey_%s_Accents_Root"%id.title())
    face=z-side*(d["depth"]/2+.16)
    if id=="university":
        building_box("University_Copper_Canopy",x,face-side*.32,2.75,(2.55,.85,.16),m["bronze"],r,.035)
        for offset in (-1.45,1.45):building_box("University_Entry_Lantern_%s"%offset,x+offset,face,1.8,(.16,.15,.8),m["amber"],r,.02)
    elif id=="innovation":
        building_box("Lab_Entrance_Canopy",x,face-side*.37,2.85,(3.3,.95,.16),m["bronze"],r,.035)
        for offset in (-2.45,2.45):building_box("Lab_Exterior_Light_%s"%offset,x+offset,face,2.15,(.09,.1,1.5),m["coolglass"],r,.015)
    elif id=="workshop":
        building_box("Workshop_Steel_Canopy",x,face-side*.38,2.7,(2.8,.95,.18),m["bronze"],r,.035)
        for offset in (-1.25,1.25):building_box("Workshop_Entry_Sconce_%s"%offset,x+offset,face,1.85,(.16,.13,.65),m["amber"],r,.02)
    return r


def author(layout):
    m={
      "stone":surface("Journey_Destination_Limestone",(.61,.60,.53),0,.88),
      "walnut":surface("Journey_Destination_Walnut",(.24,.15,.10),0,.77),
      "metal":surface("Journey_Destination_Charcoal",(.08,.11,.12),.25,.62),
      "bronze":surface("Journey_Destination_Bronze",(.43,.30,.18),.55,.48),
      "purple":surface("Journey_Arcade_Charcoal_Plum",(.18,.15,.23),.1,.69),
      "glass":surface("Journey_Destination_Smoked_Glass",(.10,.23,.27),.3,.29),
      "warmglass":surface("Journey_Studio_Warm_Glass",(.5,.34,.2),.1,.3,emission=(1,.48,.16),strength=.8),
      "coolglass":surface("Journey_Lab_Cool_Glass",(.17,.38,.46),.2,.32,emission=(.15,.55,.72),strength=.7),
      "amber":surface("Journey_Destination_Amber_Light",(.92,.62,.31),0,.45,emission=(1,.42,.1),strength=.9),
      "ivory":surface("Journey_Destination_Sign_Letter",(.9,.89,.77),0,.73,emission=(.4,.34,.23),strength=.2),
      "sign":surface("Journey_Destination_Sign_Board",(.08,.14,.16),.15,.67),
    }
    geometry=layout["destinationGeometry"]
    roots={
      "studio":studio(geometry["studio"],m),
      "arcade":arcade(geometry["arcade"],m),
      "business":business(geometry["business"],m),
      "tower":tower(geometry["tower"],m),
      "university":existing_accents("university",geometry["university"],m),
      "innovation":existing_accents("innovation",geometry["innovation"],m),
      "workshop":existing_accents("workshop",geometry["workshop"],m),
      "cricket":root("Journey_Cricket_Sign_Root"),
    }
    labels={
      "studio":("PERSONAL STUDIO","ABOUT"),"arcade":("ARCADE","GAMES"),"business":("BUSINESS CENTRE","SERVICES"),"tower":("CONTACT TOWER","CONTACT + RESUME"),
      "university":("UNIVERSITY","EXPERIENCE + EDUCATION"),"innovation":("INNOVATION LAB","SEVEN PROJECTS"),"workshop":("ENGINEERING WORKSHOP","TECHNICAL SKILLS"),"cricket":("CRICKET GROUND","PERSONAL INTEREST"),
    }
    for id,r in roots.items():
        side=next(d["side"] for d in layout["driveways"] if d["id"]==id)
        monument(r,geometry[id],side,*labels[id],m)
    return roots


def place_old(path,name,old,new,angle):
    bpy.ops.import_scene.gltf(filepath=str(Path(path).resolve()))
    obj=bpy.data.objects[name];pivot=bpy.data.objects.new("REVIEW_"+name,None);bpy.context.collection.objects.link(pivot)
    obj.parent=pivot;obj.location=(-old[0],old[1],0);pivot.location=(new[0],-new[1],0);pivot.rotation_euler.z=angle


def render(options,layout):
    bpy.ops.import_scene.gltf(filepath=str(Path(options.terrain).resolve()))
    for path,name,old,new,angle in (
      (options.garage,"Arrival_Garage_Root",(-31,6),(-31,6),0),
      (options.university,"University_Library_Root",(4.2,12.6),(-9,6.6),0),
      (options.innovation,"Innovation_Lab_Root",(17.5,-3.2),(13,6.9),math.pi),
      (options.workshop,"Engineering_Workshop_Root",(-5.2,-12.5),(35,6.5),math.pi),
    ):place_old(path,name,old,new,angle)
    bpy.ops.import_scene.gltf(filepath=str(Path(options.vehicle).resolve()))
    car=bpy.data.objects.get("SV01_Root")
    if car:car.location=(-31,.7,.16);car.rotation_euler.z=-math.pi/2
    scene=bpy.context.scene;scene.render.engine="BLENDER_EEVEE";scene.render.resolution_x=1280;scene.render.resolution_y=720;scene.render.resolution_percentage=100
    scene.render.image_settings.file_format="PNG";scene.view_settings.view_transform="AgX";scene.world.use_nodes=True
    background=scene.world.node_tree.nodes.get("Background")
    sun=area_light("REVIEW_Sun",(12,14,38),5800,22,(1,.87,.67),(13,0,0))
    cool=area_light("REVIEW_Sky",(36,-19,30),3200,24,(.55,.72,1),(13,0,0))
    views={"destinations-west":((-2,25,22),(-4,0,1.2),34,"day"),"destinations-east":((38,27,22),(38,0,1.2),34,"day"),"destinations-night":((38,27,22),(38,0,1.2),34,"night"),"approach-sign":((49,2.2,5),(59,-3,2.3),38,"day")}
    for name in options.views:
        pos,target,lens,phase=views[name];scene.camera=aim_camera("REVIEW_"+name,pos,target,lens)
        if phase=="night":background.inputs["Color"].default_value=(.05,.07,.18,1);sun.data.energy=800;cool.data.energy=2600
        else:background.inputs["Color"].default_value=(.42,.56,.62,1);sun.data.energy=5800;cool.data.energy=3200
        scene.render.filepath=str((Path(options.review)/(name+".png")).resolve());bpy.ops.render.render(write_still=True);print("RENDERED="+scene.render.filepath)


def main():
    options=arguments()
    for name in ("source","output","review"):
        path=Path(getattr(options,name)).resolve();(path if name in ("output","review") else path.parent).mkdir(parents=True,exist_ok=True)
    layout=json.loads(Path(options.layout).read_text(encoding="utf-8"))
    bpy.ops.object.select_all(action="SELECT");bpy.ops.object.delete(use_global=False);bpy.context.scene.unit_settings.system="METRIC"
    roots=author(layout)
    for id,r in roots.items():export_asset(r,Path(options.output).resolve()/(id+".glb"))
    render(options,layout)
    bpy.context.preferences.filepaths.save_version=0;bpy.ops.wm.save_as_mainfile(filepath=str(Path(options.source).resolve()))
    print("DESTINATION_SOURCE="+str(Path(options.source).resolve()))


if __name__=="__main__":main()
