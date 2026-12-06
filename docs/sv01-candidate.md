# SV-01 candidate review

This is the original SV-01 candidate review record. The owner subsequently approved its appearance, and an optimized GLB now drives in the local portfolio world; see [arrival district integration](arrival-district.md). It was authored and rendered in Blender 5.3.0 without third-party models, textures, logos or manufacturer marks.

## Rebuild

From the portfolio root in PowerShell:

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --factory-startup --python tools\assets\create_sv01.py -- --source assets\source\blender\vehicle\sv-01-candidate.blend --output src\assets\candidates\sv-01-candidate.glb --review assets\review\sv-01
python tools\assets\validate_sv01.py src\assets\candidates\sv-01-candidate.glb
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --factory-startup --python tools\assets\roundtrip_sv01.py -- src\assets\candidates\sv-01-candidate.glb
npm run dev
```

Append `?view=assets` to Vite's local URL, select **SV-01 candidate**, and use the angle, wheel and light controls. The inspector and candidate are development-only and excluded from the production build.

## Art and construction

The brief's requested low, wide stance is expressed through a longitudinal sculpted body mesh with raised shoulders above the wheels, a compact cabin, satin graphite PBR finish, narrow cyan accents, dark alloy rims, two-stroke front LEDs, red rear sweeps, air channels, skirts, diffuser fins and a rear wing. The main body and cabin are custom cross-section meshes with subdivision. Lighting strips and trim are Bezier curves. Wheels are separate torus-based assemblies with custom spoke faces and hub pivots. The car does not use an external source model or texture.

The current render is **not yet a visually approved production replacement**. The body reads as a sleek concept vehicle but lacks the carefully resolved wheel arches, intakes and surface transitions expected of a premium hypercar. The rear LEDs and diffuser still look somewhat attached rather than integrated. Glass and roof transitions are simplified. The isolated night render shows emissive signatures but does not validate behaviour in the game's world lighting. Those are visual design tasks, not export defects.

## Asset contract and measured export

| Property | Result |
| --- | --- |
| Blender source | `assets/source/blender/vehicle/sv-01-candidate.blend` (165,076 bytes at this review) |
| Development GLB | `src/assets/candidates/sv-01-candidate.glb` (644,844 bytes) |
| Bounds | 2.10 m wide × 4.82 m long × 1.27 m high; bottom approximately -0.007 m from tyre curvature |
| Runtime axes | Y-up, front negative Z; root at ground level between axles |
| GLB content | 28,772 triangles; 100 meshes; 11 materials; 109 named nodes; 0 image textures |
| Wheel contract | `Steer_FL/FR/RL/RR` parents with `Wheel_FL/FR/RL/RR` children; front wheels at runtime Z -1.38 m, rear wheels at +1.43 m; pivot height 0.43 m |
| Light materials | `Light_Head_LED`, `Light_Tail_LED`, `Light_Brake_LED`, `Light_Reverse_LED`; exported emissive factors are present |

Materials include `Body_Satin_Graphite`, `Body_Haunched_Panels`, `Carbon_Dark`, `Glass_Smoked`, `Alloy_Dark_Gunmetal`, `Tyre_Matte_Rubber` and `Accent_Electric_Cyan`. The finish is material-only, so the GLB has no texture dimensions to report. Blender render lights and floor belong to the editable review scene, not the vehicle GLB.

The candidate's provisional browser budget is **under 2 MB and 60,000 triangles**, with a later target of **under roughly 40 mesh draws** for the hero car. It meets the file and triangle limits but **does not meet the draw-call target**: 100 small meshes are expensive when combined with the world. After visual approval, merge static trim by material while preserving the four wheel hierarchies and separate light materials. Benchmark the result on desktop and mobile before integration. Compression is deferred because the uncompressed GLB is under 1 MB; it may add decoder cost for limited gain.

## Review renders

Seven actual Blender EEVEE images at 960 × 640 are in `assets/review/sv-01`: `front-three-quarter.png`, `rear-three-quarter.png`, `side-profile.png`, `top.png`, `gameplay.png`, `daylight.png`, and `night.png`. All were inspected during authoring. Day/night images are isolated studio reviews, not screenshots of the portfolio.

## Validation boundary

The GLB validator checks container structure, named wheel hierarchy, orientation, root extras, PBR and emissive materials, triangle count and file size. A clean Blender re-import checks wheel parents and physical dimensions. TypeScript and Vite build checks verify the development-only viewer compiles and is excluded from the production output. The owner requested no browser control; the React Three Fiber inspector's visual behaviour has not been browser-tested here.
