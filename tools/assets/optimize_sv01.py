"""Merge static GLB fragments by parent/material without changing the authored source."""
import sys
from pathlib import Path
import bpy

source, target = (Path(value).resolve() for value in sys.argv[sys.argv.index("--") + 1:][:2])
target.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=str(source))
root = bpy.data.objects["SV01_Root"]
groups = {}
for obj in list(bpy.data.objects):
    if obj.type != "MESH" or not obj.parent or not obj.data.materials:
        continue
    key = (obj.parent.name, tuple(material.name for material in obj.data.materials))
    groups.setdefault(key, []).append(obj)
for (parent_name, materials), members in groups.items():
    if len(members) < 2:
        continue
    bpy.ops.object.select_all(action="DESELECT")
    for obj in members:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = members[0]
    bpy.ops.object.join()
    members[0].name = f"{parent_name}_{materials[0]}_Merged"
bpy.ops.object.select_all(action="DESELECT")
root.select_set(True)
for child in root.children_recursive:
    child.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(target), export_format="GLB", export_yup=True,
    use_selection=True, export_materials="EXPORT", export_extras=True,
    export_cameras=False, export_lights=False)
print(f"OPTIMIZED_SV01={target}")
