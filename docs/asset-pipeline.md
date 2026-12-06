# Asset production pipeline

This pipeline is an isolated proof, not a replacement for the current car or island. Blender source files and delivered GLBs are deliberately separate.

## Directories

| Location | Purpose |
| --- | --- |
| `assets/source/blender/{vehicle,buildings,vegetation,roads-terrain,props}` | Editable `.blend` source files |
| `assets/source/textures` | Editable or licensed texture sources |
| `assets/source/lighting` | Authored lighting references/configurations |
| `public/assets/{vehicle,buildings,vegetation,roads-terrain,props,lighting}` | Future reviewed runtime files |
| `src/assets/probes` | Development-only pipeline test assets, imported only by the dev inspector |
| `tools/assets` | Blender creation and independent GLB structure validation scripts |

The development probe is generated from `tools/assets/create_pipeline_probe.py`; its `.blend` file is in `assets/source/blender` and its GLB is in `src/assets/probes`. Production assets should enter `public/assets` only after artistic, technical and licence review.

## Coordinate and naming contract

- One runtime unit is one metre. Author Blender geometry in metres, apply object scale before export, and validate against a known reference dimension.
- The React Three Fiber runtime is Y-up. Blender authors in Z-up; its glTF exporter converts the axes. No extra rotation should be added in the app to compensate.
- The car faces runtime negative Z. Its root sits at ground level midway between axles. Wheels are four separate named nodes: `Wheel_FL`, `Wheel_FR`, `Wheel_RL`, `Wheel_RR`. Wheel origins should be centred on their hubs. Headlight, brake and reverse light meshes/materials must be separately identifiable.
- Static buildings have ground-level origins at their intended placement points. Keep doors, interactive parts and major light-emitting parts named separately.
- Mesh and material names are stable integration contracts. Do not rename them during optimisation without updating the adapter and validation.
- Use glTF-compatible Principled/PBR materials. UV-map textured surfaces, pack required images in Blender, and verify the exported GLB contains its intended images. Keep texture size and alpha use proportionate to screen impact.
- A GLB carries visual geometry; collision volumes, road paths, destination entrances, navigation and lighting state stay in application data. Do not couple gameplay to incidental mesh triangles.

## Rebuild and inspect the proof

Blender 5.3.0 was found at `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`. In PowerShell, from the portfolio directory:

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --factory-startup --python tools\assets\create_pipeline_probe.py -- --source assets\source\blender\pipeline-probe.blend --output src\assets\probes\pipeline-probe.glb
python tools\assets\validate_pipeline_probe.py src\assets\probes\pipeline-probe.glb
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --factory-startup --python tools\assets\roundtrip_probe.py -- src\assets\probes\pipeline-probe.glb
npm run dev
```

Open the local Vite URL with `?view=assets` for the **development-only** React Three Fiber inspection view. Orbit around the model and adjust the arm slider. It reports loaded node and material names, bounds, texture presence and pivot access. `?view=assets` is not a production route. The probe should not appear in the production bundle. This view does not modify the existing island or vehicle.

The original probe comprises a ground-level platform, textured deck, negative-Z front marker and separate movable arm. It uses four named meshes, three PBR materials and one embedded 64×64 image. The Python validator checks GLB 2.0 structure and key conventions without requiring a browser; the round-trip script imports the exported GLB into a clean Blender session. Neither check establishes final browser-rendered appearance; the development viewer still needs a human visual check.

Blender 5.3 prints a deprecation notice for `Material.use_nodes` and may report that it could not write a thumbnail in this restricted environment. Export succeeded despite those messages. Reassess the script when upgrading Blender.

## Production asset review

For every external asset, record the exact creator, asset page, source URL, licence text/version, attribution requirement, use restrictions, modifications and local file path in `src/assets/ASSET_MANIFEST.md` **before** bundling it. Do not treat “free download” as permission for commercial use. Record the same provenance for textures, HDRIs and fonts. The probe itself is original project code and geometry; no external asset was used.

For each authored car or district GLB: inspect the source model; export; validate dimensions, axes and named parts; compare visual appearance in daylight and night; measure GLB/texture sizes, triangle counts, draw calls and load time; test desktop and mobile; and only then replace one procedural component. Retain the old visual behind an isolated adapter until the replacement passes those checks. Optimisation, mesh compression and texture compression can be introduced when real assets provide measurements that justify them.
