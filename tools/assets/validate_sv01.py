"""Check the SV-01 candidate's GLB contract and report web-facing costs."""

import json
from pathlib import Path
import struct
import sys


path = Path(sys.argv[1])
data = path.read_bytes()
magic, version, length = struct.unpack_from("<4sII", data)
assert (magic, version, length) == (b"glTF", 2, len(data)), "Invalid GLB 2.0 container"
chunk_length, chunk_type = struct.unpack_from("<I4s", data, 12)
assert chunk_type == b"JSON"
document = json.loads(data[20:20 + chunk_length])
nodes = {node.get("name"): node for node in document["nodes"]}
root = nodes["SV01_Root"]
assert root.get("extras", {}).get("unit") == "metre"
assert root["extras"].get("runtime_forward") == "-Z"
assert not root.get("translation"), "Root origin moved"
for side in ("FL", "FR", "RL", "RR"):
    wheel = nodes[f"Wheel_{side}"]
    steer = nodes[f"Steer_{side}"]
    assert wheel.get("children"), f"Wheel_{side} is empty"
    assert document["nodes"].index(wheel) in steer.get("children", []), f"Wheel_{side} not under steering pivot"
    z = steer.get("translation", [0, 0, 0])[2]
    assert (z < -1 if side.startswith("F") else z > 1), f"Wrong orientation at {side}"
    assert abs(steer.get("translation", [0, 0, 0])[1] - .43) < .01

materials = {material["name"]: material for material in document["materials"]}
for name in ("Body_Satin_Graphite", "Carbon_Dark", "Glass_Smoked", "Tyre_Matte_Rubber",
             "Alloy_Dark_Gunmetal", "Light_Head_LED", "Light_Tail_LED", "Light_Brake_LED", "Light_Reverse_LED"):
    assert name in materials, f"Missing material {name}"
    assert "pbrMetallicRoughness" in materials[name]
for name in ("Light_Head_LED", "Light_Tail_LED", "Light_Brake_LED", "Light_Reverse_LED"):
    assert max(materials[name].get("emissiveFactor", [0, 0, 0])) > 0, f"Nonemissive {name}"

triangles = sum(document["accessors"][primitive["indices"]]["count"] // 3
                for item in document["meshes"] for primitive in item["primitives"] if "indices" in primitive)
assert triangles < 60000, f"Triangle budget exceeded: {triangles}"
assert len(data) < 2_000_000, f"Size budget exceeded: {len(data)}"
print(f"SV01_GLB_OK={path}")
print(f"BYTES={len(data)} TRIANGLES={triangles} MESHES={len(document['meshes'])} MATERIALS={len(materials)} NODES={len(nodes)} IMAGES={len(document.get('images', []))}")
print("ROOT=GROUND_ORIGIN FORWARD=-Z WHEELS=4 LIGHT_MATERIALS=4")
