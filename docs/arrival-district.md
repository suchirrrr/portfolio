# SV-01 and coastal garage arrival district

This document records the arrival-district phase. The subsequent [coastal world expansion](world-expansion.md) replaces the central oval terrain and road while preserving this garage.

The approved SV-01 now drives in the local V2 world. Its editable candidate remains at `assets/source/blender/vehicle/sv-01-candidate.blend`; the production GLB is `public/assets/vehicle/sv-01.glb`. The prior procedural React car remains the loading and error fallback. Steering pivots, four wheel nodes, and head, tail, brake, and reverse emissive materials remain individually accessible in the optimized GLB.

The arrival district is original work authored by `tools/assets/create_arrival.py` in Blender 5.3. Its editable source is `assets/source/blender/buildings/arrival-district.blend`. Runtime GLBs are separated into `public/assets/buildings/arrival-garage.glb`, `public/assets/roads-terrain/arrival-landscape.glb`, and `public/assets/props/arrival-props.glb`. The sign uses custom solid pixel lettering generated in the script. No downloaded model, texture, logo, or external font is incorporated; all geometry and materials were generated locally. There are no external asset licenses to track in this district.

The single layout source, `assets/source/layout/arrival-layout.json`, defines the garage and spawn, road centreline, terrain outline, and world geometry. Blender uses it to author the curved road and terrain; driving bounds, the destination registry, and minimap use it at runtime. The old Welcome building was removed and its About interaction moved to the garage. The remaining destination concepts stayed accessible during the transition.

## Runtime asset budget

| Asset | Bytes | Triangles | Meshes | Materials |
| --- | ---: | ---: | ---: | ---: |
| Approved SV-01 | 683,588 | 28,772 | 26 | 11 |
| Garage, with workshop details | 549,888 | 11,136 | 9 | 9 |
| Optimized landscape and road | 1,881,844 | 67,658 | 11 | 11 |
| Overlook and roadside props | 147,560 | 6,484 | 23 | 4 |

The static landscape was reduced to 11 meshes by grouping geometry by material. This reduces draw calls but also reduces per-object culling. Each asset uses material colours and contains no image textures. The original vehicle candidate was 100 meshes; the approved runtime version is 26, with moving pivots preserved.

## Rebuild the assets

Run from the portfolio directory in PowerShell:

Rebuild the approved runtime car from the retained candidate when its source changes:

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --factory-startup --python tools\assets\create_sv01.py -- --source assets\source\blender\vehicle\sv-01-candidate.blend --output src\assets\candidates\sv-01-candidate.glb --review assets\review\sv-01
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --factory-startup --python tools\assets\optimize_sv01.py -- src\assets\candidates\sv-01-candidate.glb public\assets\vehicle\sv-01.glb
```

Build the district and verify it:

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --factory-startup --python tools\assets\create_arrival.py -- --layout assets\source\layout\arrival-layout.json --source assets\source\blender\buildings\arrival-district.blend --garage public\assets\buildings\arrival-garage.glb --landscape public\assets\roads-terrain\arrival-landscape.glb --props public\assets\props\arrival-props.glb --vehicle public\assets\vehicle\sv-01.glb --review assets\review\arrival
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --factory-startup --python tools\assets\optimize_arrival.py -- public\assets\roads-terrain\arrival-landscape.glb public\assets\roads-terrain\arrival-landscape-optimized.glb
Move-Item -LiteralPath public\assets\roads-terrain\arrival-landscape-optimized.glb -Destination public\assets\roads-terrain\arrival-landscape.glb -Force
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --factory-startup --python tools\assets\optimize_arrival.py -- public\assets\buildings\arrival-garage.glb public\assets\buildings\arrival-garage-optimized.glb
Move-Item -LiteralPath public\assets\buildings\arrival-garage-optimized.glb -Destination public\assets\buildings\arrival-garage.glb -Force
python tools\assets\validate_arrival.py public\assets\buildings\arrival-garage.glb public\assets\roads-terrain\arrival-landscape.glb public\assets\props\arrival-props.glb
python tools\assets\validate_sv01.py public\assets\vehicle\sv-01.glb
npm test
npm run build
npm run dev
```

Open the local URL printed by Vite to inspect the world yourself. The five Blender review images are in `assets/review/arrival`: daylight, sunset, night, elevated gameplay, and vehicle spawn. They are Blender renders, not screenshots of the React app.

The new opening camera frames the garage and car, then eases to the existing driving view after moving or choosing “Let's drive.” Quick Access and Text view remain available immediately. Automatic local-time lighting, manual presets, weather, sound, project panels, and mobile controls use the preserved systems.

## Current limits

- The old oval destination district remains visible east of the garage. Its art has not yet been replaced by the new coastal direction.
- Collision is based on the vehicle's centre and destination boxes, so tight edge and nose clearance still need runtime driving review.
- The garage sign, glass, shadows, and lighting have been checked in Blender. The browser/WebGL appearance, camera framing on different screens, and performance have not been checked because browser control was expressly disallowed.
- The district uses authored low-poly geometry and material colours rather than external textures. Richer vegetation, interior detail, and surface variation remain potential art refinements after owner review.
