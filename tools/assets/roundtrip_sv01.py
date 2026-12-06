"""Re-import the SV-01 GLB in a clean Blender session and check scale/origins."""

from pathlib import Path
import sys

import bpy
from mathutils import Vector


path = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=str(path))
root = bpy.data.objects["SV01_Root"]
assert root.location.length < .001
for label in ("FL", "FR", "RL", "RR"):
    pivot = bpy.data.objects[f"Steer_{label}"]
    wheel = bpy.data.objects[f"Wheel_{label}"]
    assert wheel.parent == pivot and pivot.parent == root
    assert abs(pivot.matrix_world.translation.z - .43) < .01

points = [obj.matrix_world @ Vector(corner) for obj in bpy.data.objects if obj.type == "MESH" for corner in obj.bound_box]
minimum = [min(point[i] for point in points) for i in range(3)]
maximum = [max(point[i] for point in points) for i in range(3)]
dimensions = [maximum[i]-minimum[i] for i in range(3)]
assert 4.5 < dimensions[1] < 5.3, f"Unexpected length {dimensions[1]}"
assert 1.9 < dimensions[0] < 2.7, f"Unexpected width {dimensions[0]}"
assert 1.05 < dimensions[2] < 1.4, f"Unexpected height {dimensions[2]}"
assert -.05 < minimum[2] < .05, f"Ground clearance/origin incorrect {minimum[2]}"
print(f"SV01_ROUNDTRIP_OK={path}")
print(f"BLENDER_XYZ_METRES={dimensions} MIN_Z={minimum[2]}")
