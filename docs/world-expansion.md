# Coastal world expansion

This is an incremental extension of the approved SV-01 and garage district on `portfolio-v2`. The car, driving controller, weather, audio, destination interactions, content panels, Quick Access, mobile controls, and accessible Text view remain. Nothing in this change is deployed.

## Layout and assets

`assets/source/layout/arrival-layout.json` is the shared geometry source. It now contains an irregular central coastline, a through road, separate south-coast and north-forest routes, destination links, terrain rises, spawn, entrances, and minimap scale. The driving bounds and minimap consume the same data as Blender's road and terrain authoring. Steep hill centres are excluded from the drivable area.

The original central oval terrain and oval road are no longer rendered. The approved garage district remains on the west coast. Four new Blender GLBs form the next authored area:

| Runtime asset | Identity |
| --- | --- |
| `public/assets/roads-terrain/expanded-coast.glb` | Sculpted shore edge, branched roads, woodland, grass, rocks, overlooks and roadside props |
| `public/assets/buildings/engineering-workshop.glb` | Industrial sawtooth roof, roll-up service bay, storage and compressor |
| `public/assets/buildings/university-library.glb` | Limestone colonnade, copper roof, reading wing and entrance terrace |
| `public/assets/buildings/innovation-lab.glb` | Stepped technical pavilion, glazed bays, walnut fins and illuminated displays |

The editable source is `assets/source/blender/buildings/coastal-world-expansion.blend`; `tools/assets/create_world_expansion.py` reproducibly exports the GLBs and seven review renders. The workshop, university and innovation building interactions now use these assets. The other five destination concepts still use their existing landmarks and remain reachable by driving, fast travel and Quick Access. Their architecture is the next asset-production pass.

| Asset | Bytes | Triangles | Meshes | Materials |
| --- | ---: | ---: | ---: | ---: |
| Expanded coast and roads | 2,185,576 | 80,289 | 15 | 15 |
| Engineering workshop | 54,844 | 1,202 | 24 | 6 |
| University library | 74,640 | 2,720 | 18 | 5 |
| Innovation lab | 40,000 | 300 | 25 | 7 |

Material-based joining reduces the terrain to 15 meshes. This lowers draw calls, though a whole material group may render when any part of it is visible. The four GLBs total about 2.36 MB and contain no texture images. Medium and high quality add animated shoreline foam, instanced grass and night fireflies; low quality omits them.

All new models, materials and lettering are authored locally. No external assets, fonts, textures or sound files were added, so there is no third-party asset provenance to record for this pass.

## Environment and interface

- The existing water shader remains animated; a lightweight shoreline ribbon adds moving foam on medium and high quality.
- Small instanced grass tufts sway near the forest edges. Fireflies appear on medium and high quality at night, while the existing moving clouds, rain and fog remain.
- Night lighting has a cooler blue-violet fill and warmer architectural windows. Local-time and manual presets are preserved.
- Water ambience responds to the car's distance from the coast. Audio remains opt-in and starts muted.
- The first camera angle now aligns more closely with the approved garage spawn view. The headline fades after driving starts. Weather, light, quality and audio controls sit in an expandable Settings menu.

## Rebuild and preview

From the portfolio directory in PowerShell:

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --factory-startup --python tools\assets\create_world_expansion.py -- --layout assets\source\layout\arrival-layout.json --source assets\source\blender\buildings\coastal-world-expansion.blend --terrain public\assets\roads-terrain\expanded-coast.glb --workshop public\assets\buildings\engineering-workshop.glb --university public\assets\buildings\university-library.glb --innovation public\assets\buildings\innovation-lab.glb --garage public\assets\buildings\arrival-garage.glb --arrival_landscape public\assets\roads-terrain\arrival-landscape.glb --arrival_props public\assets\props\arrival-props.glb --vehicle public\assets\vehicle\sv-01.glb --review assets\review\world-expansion
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --factory-startup --python tools\assets\optimize_arrival.py -- public\assets\roads-terrain\expanded-coast.glb public\assets\roads-terrain\expanded-coast-optimized.glb
Move-Item -LiteralPath public\assets\roads-terrain\expanded-coast-optimized.glb -Destination public\assets\roads-terrain\expanded-coast.glb -Force
python tools\assets\validate_world_expansion.py public\assets\roads-terrain\expanded-coast.glb public\assets\buildings\engineering-workshop.glb public\assets\buildings\university-library.glb public\assets\buildings\innovation-lab.glb
npm test
npm run build
npm run dev
```

Open Vite's printed local URL for visual review. The five images in `assets/review/world-expansion` are actual Blender renders, not screenshots of WebGL. Browser control was expressly prohibited, so live driving, camera occlusion, mobile framing, lights, foam and performance remain to be checked by hand before calling this production-ready.

## Remaining art work

The coastline and road network have replaced the central oval, but five destinations still use their earlier procedural landmarks. Road junction surfacing, terrain transitions, forest density, and distinct architecture for those destinations merit further art production. The drivable boundary is two shoreline polygons with hill exclusions; it does not yet model guardrail contact, tyre-by-tyre elevation or every terrain feature. No bridge was added because the new routes do not cross an inlet yet.
