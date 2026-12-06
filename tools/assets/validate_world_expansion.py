"""Validate the four authored GLBs for the central coastal world."""
import json
from pathlib import Path
import struct
import sys

expected = {
  "expanded-coast.glb": ("Expanded_Coast_Root", "Coastal_Road_Asphalt"),
  "engineering-workshop.glb": ("Engineering_Workshop_Root", "Workshop_Brushed_Steel"),
  "university-library.glb": ("University_Library_Root", "University_Limestone"),
  "innovation-lab.glb": ("Innovation_Lab_Root", "Innovation_Cool_Emissive"),
}
for filename in sys.argv[1:]:
    path=Path(filename);data=path.read_bytes()
    magic,version,length=struct.unpack_from("<4sII",data)
    assert (magic,version,length)==(b"glTF",2,len(data)),f"Invalid GLB: {path}"
    chunk_length,chunk_type=struct.unpack_from("<I4s",data,12)
    assert chunk_type==b"JSON"
    document=json.loads(data[20:20+chunk_length])
    root,required_material=expected[path.name]
    names={node.get("name") for node in document["nodes"]}
    materials={material["name"] for material in document["materials"]}
    assert root in names and required_material in materials,f"Missing contract node/material: {path}"
    assert all("pbrMetallicRoughness" in material for material in document["materials"])
    triangles=sum(document["accessors"][primitive["indices"]]["count"]//3
        for mesh in document["meshes"] for primitive in mesh["primitives"] if "indices" in primitive)
    assert len(data)<8_000_000 and triangles<250_000,f"Budget exceeded: {path}"
    print(f"WORLD_GLB_OK={path} BYTES={len(data)} TRIANGLES={triangles} MESHES={len(document['meshes'])} MATERIALS={len(materials)} NODES={len(names)} IMAGES={len(document.get('images',[]))}")
