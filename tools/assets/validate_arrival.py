"""Validate authored arrival GLB containers and report web costs."""
import json
from pathlib import Path
import struct
import sys

for filename in sys.argv[1:]:
    path = Path(filename)
    data = path.read_bytes()
    magic, version, length = struct.unpack_from("<4sII", data)
    assert (magic, version, length) == (b"glTF", 2, len(data)), f"Invalid GLB: {path}"
    chunk_length, chunk_type = struct.unpack_from("<I4s", data, 12)
    assert chunk_type == b"JSON"
    document = json.loads(data[20:20 + chunk_length])
    names = {node.get("name", "") for node in document["nodes"]}
    assert any("Arrival_" in name and "Root" in name for name in names), f"No district root: {path}"
    assert all("pbrMetallicRoughness" in material for material in document["materials"])
    triangles = sum(document["accessors"][primitive["indices"]]["count"] // 3
        for mesh in document["meshes"] for primitive in mesh["primitives"] if "indices" in primitive)
    assert len(data) < 4_000_000 and triangles < 150_000, f"Over asset budget: {path}"
    print(f"ARRIVAL_GLB_OK={path} BYTES={len(data)} TRIANGLES={triangles} MESHES={len(document['meshes'])} MATERIALS={len(document['materials'])} NODES={len(document['nodes'])} IMAGES={len(document.get('images', []))}")
