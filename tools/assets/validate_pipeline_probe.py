"""Inspect the exported GLB container and required probe structure without browser tooling."""

import argparse
import json
from pathlib import Path
import struct


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("glb")
    args = parser.parse_args()
    path = Path(args.glb)
    data = path.read_bytes()
    magic, version, length = struct.unpack_from("<4sII", data)
    assert magic == b"glTF" and version == 2 and length == len(data), "Invalid GLB header"
    chunk_length, chunk_type = struct.unpack_from("<I4s", data, 12)
    assert chunk_type == b"JSON", "Missing GLB JSON chunk"
    document = json.loads(data[20:20 + chunk_length])
    names = {node.get("name") for node in document.get("nodes", [])}
    required = {"PipelineProbe_Root", "Body_Platform", "Textured_Deck", "Front_Marker", "Pivot_Arm", "Movable_Arm"}
    assert required <= names, f"Missing nodes: {required - names}"
    assert len(document.get("meshes", [])) >= 4, "Expected multiple mesh objects"
    assert len(document.get("materials", [])) >= 3, "Expected physical materials"
    assert document.get("images") and document.get("textures"), "Expected embedded texture"
    assert all("uri" not in image for image in document["images"]), "Texture is not embedded"
    root = next(node for node in document["nodes"] if node.get("name") == "PipelineProbe_Root")
    assert root.get("extras", {}).get("units") == "metres", "Missing unit convention"
    pivot = next(node for node in document["nodes"] if node.get("name") == "Pivot_Arm")
    assert pivot.get("children"), "Movable component is not parented to pivot"
    front = next(node for node in document["nodes"] if node.get("name") == "Front_Marker")
    assert front.get("translation", [0, 0, 0])[2] < -0.9, "Front does not face runtime -Z"
    assert front.get("translation", [0, 0, 0])[1] > 0, "Runtime Y-up conversion failed"
    assert all(value.get("pbrMetallicRoughness") for value in document["materials"]), "PBR material missing"
    print(f"Valid GLB 2.0: {path} ({len(data):,} bytes)")
    print(f"Nodes: {len(names)}; meshes: {len(document['meshes'])}; materials: {len(document['materials'])}; embedded images: {len(document['images'])}")
    print("Required names, PBR materials, texture and movable component: OK")


if __name__ == "__main__":
    main()
