"""Merge static district meshes by asset root and material for fewer draw calls."""
import sys
from pathlib import Path
import bpy

source, target = (Path(value).resolve() for value in sys.argv[sys.argv.index("--") + 1:][:2])
target.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=str(source))
roots = [obj for obj in bpy.data.objects if obj.parent is None and obj.type == "EMPTY"]
assert len(roots) == 1, f"Expected one asset root: {[obj.name for obj in roots]}"
root = roots[0]
groups = {}
for obj in list(root.children_recursive):
    if obj.type != "MESH" or not obj.data.materials:
        continue
    key = tuple(material.name for material in obj.data.materials)
    groups.setdefault(key, []).append(obj)
for materials, members in groups.items():
    if len(members) < 2:
        continue
    bpy.ops.object.select_all(action="DESELECT")
    for obj in members:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = members[0]
    bpy.ops.object.join()
    members[0].name = f"{root.name}_{materials[0]}_Merged"
bpy.ops.object.select_all(action="DESELECT")
root.select_set(True)
for child in root.children_recursive:
    child.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(target), export_format="GLB", export_yup=True,
    use_selection=True, export_materials="EXPORT", export_extras=True,
    export_cameras=False, export_lights=False)
print(f"OPTIMIZED_ARRIVAL={target}")
