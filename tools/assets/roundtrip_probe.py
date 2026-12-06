"""Re-import the GLB in a clean Blender session to verify exporter interoperability."""

from pathlib import Path
import sys

import bpy
from mathutils import Vector


path = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=str(path))
names = {obj.name for obj in bpy.data.objects}
required = {"PipelineProbe_Root", "Body_Platform", "Textured_Deck", "Front_Marker", "Pivot_Arm", "Movable_Arm"}
assert required <= names, f"Imported GLB is missing {required - names}"
assert bpy.data.objects["Movable_Arm"].parent == bpy.data.objects["Pivot_Arm"]
assert len(bpy.data.images) >= 1, "Embedded image did not re-import"
body = bpy.data.objects["Body_Platform"]
corners = [body.matrix_world @ Vector(corner) for corner in body.bound_box]
extent = [max(c[i] for c in corners) - min(c[i] for c in corners) for i in range(3)]
assert abs(extent[0] - 1.8) < 0.01 and abs(extent[1] - 2.4) < 0.01, f"Incorrect metre scale: {extent}"
assert abs(min(c[2] for c in corners)) < 0.01, "Ground-level body origin convention failed"
print(f"ROUNDTRIP_OK={path}")
print(f"OBJECTS={len(names)} IMAGES={len(bpy.data.images)} BODY_METRES={extent}")
