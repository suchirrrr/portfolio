"""Build a small original Blender-to-GLB pipeline probe. Run with Blender --background --python."""

import argparse
from pathlib import Path
import sys

import bpy


def options():
    args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", required=True)
    parser.add_argument("--output", required=True)
    return parser.parse_args(args)


def material(name, color, metallic=0.0, roughness=0.55, image=None):
    result = bpy.data.materials.new(name)
    result.diffuse_color = (*color, 1)
    result.use_nodes = True
    shader = result.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Roughness"].default_value = roughness
    if image:
        texture = result.node_tree.nodes.new("ShaderNodeTexImage")
        texture.image = image
        result.node_tree.links.new(texture.outputs["Color"], shader.inputs["Base Color"])
    return result


def cube(name, location, scale, surface, parent):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(surface)
    obj.parent = parent
    obj.matrix_parent_inverse = parent.matrix_world.inverted()
    return obj


def make_checker():
    image = bpy.data.images.new("Probe_Checker_Embedded", width=64, height=64, alpha=False)
    pixels = []
    for y in range(64):
        for x in range(64):
            on = ((x // 8) + (y // 8)) % 2 == 0
            pixels.extend((0.15, 0.38, 0.48, 1.0) if on else (0.68, 0.76, 0.70, 1.0))
    image.pixels = pixels
    image.pack()
    return image


def main():
    args = options()
    source = Path(args.source).resolve()
    output = Path(args.output).resolve()
    source.parent.mkdir(parents=True, exist_ok=True)
    output.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)

    root = bpy.data.objects.new("PipelineProbe_Root", None)
    bpy.context.collection.objects.link(root)
    root["units"] = "metres"
    root["forward"] = "-Z in runtime"

    graphite = material("Probe_Graphite_PBR", (0.10, 0.13, 0.16), metallic=0.48, roughness=0.4)
    amber = material("Probe_Amber_PBR", (0.75, 0.34, 0.10), metallic=0.2, roughness=0.32)
    checker = material("Probe_Checker_PBR", (0.5, 0.6, 0.6), roughness=0.78, image=make_checker())

    # Blender is Z-up. Its glTF exporter converts this to runtime Y-up.
    # Root is the ground-level centre; the pointed front is Blender +Y -> runtime -Z.
    cube("Body_Platform", (0, 0, 0.16), (1.8, 2.4, 0.32), graphite, root)
    cube("Textured_Deck", (0, 0, 0.325), (1.45, 1.8, 0.015), checker, root)
    cube("Front_Marker", (0, 1.04, 0.42), (0.52, 0.19, 0.14), amber, root)

    pivot = bpy.data.objects.new("Pivot_Arm", None)
    bpy.context.collection.objects.link(pivot)
    pivot.location = (0, -0.65, 0.42)
    pivot.parent = root
    cube("Movable_Arm", (0, -0.65, 0.77), (0.12, 0.42, 0.7), amber, pivot)

    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(source))
    bpy.ops.export_scene.gltf(filepath=str(output), export_format="GLB", export_yup=True,
                              export_materials="EXPORT", export_extras=True,
                              export_cameras=False, export_lights=False)
    print(f"PROBE_SOURCE={source}")
    print(f"PROBE_GLB={output}")


if __name__ == "__main__":
    main()
