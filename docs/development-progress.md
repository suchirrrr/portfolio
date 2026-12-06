# Beyond the Screen development progress

The working branch is `portfolio-v2`. All Phase 1–3 changes were uncommitted when this effort began and remain preserved. The production branch, deployment and Vercel configuration are untouched.

| Phase | Status | Notes |
| --- | --- | --- |
| 4 Art direction | Implemented; visual review pending | Original lofted SV-01 shell and canopy, wheel spokes, brake/reverse light states, instanced vegetation, animated water, shoreline details and route props. A higher-detail authored model and visual tuning remain. |
| 5 World expansion | Implemented; visual review pending | Nine destinations around a compact loop with paved spurs, signs and context panels. Road geometry and spacing need hands-on play testing. |
| 6 Environment and sound | Partially implemented | Local-time and manual lighting, moon/stars, simulated clear/cloudy/rain/fog, clouds, rain, wet-road material, synthesized motor/road/wind/water/day/night/rain sounds. Spatial audio and more natural bird/insect recordings are not implemented. |
| 7 Branding and storytelling | Implemented; visual review pending | Suchir.dev identity, compact HUD, intro collapse, minimap, location label and direct travel. |
| 8 Portfolio content | Implemented; owner fact check pending | All seven projects remain. Category panels show relevant subsets, services cite existing work, text fallback uses shared data. Resume uses the owner's Drive URL; “Present” dates need owner review. |
| 9 Gameplay and discovery | Partially implemented | Driving, reset, destination proximity, direct travel and cricket-ball Easter egg. Props are not fully collidable or physically movable. |
| 10 Engineering and accessibility | Partially verified | Strict TypeScript build, five deterministic tests, text fallback, focus handling, reduced motion, touch controls, adaptive quality, lazy 3D chunk. No browser/device FPS or mobile accessibility audit this phase. |
| 11 Production readiness | Partially implemented | SEO metadata, SVG preview/favicon, README and operational guides. Deployment and social preview remain unverified; no publication. |

## Checks

- Final `npm run build` passed on 6 December 2026 with TypeScript checks and Vite output. `npm test`: five tests pass. `git diff --check` found no whitespace errors; Git only warned that five tracked files will be converted from LF to CRLF when it next touches them. The working branch is still `portfolio-v2` with uncommitted changes. Browser visual testing is intentionally deferred because the owner requested no browser takeover without permission.
- The 3D renderer is loaded on demand. Removing Three.js from the time helper reduced the first-load JavaScript chunk from about 936 kB to about 181 kB before gzip; the world remains a separate about 925 kB chunk.

## Decisions

- The SV-01 remains an original procedural model. No external mesh was added because an appropriate high-quality model with verified licence, separate wheels, usable scale and matching identity was not established. Its production visual quality is unconfirmed.
- Vehicle physics remains a planar arcade controller while the drivable road remains flat. The model is separate from movement and collision logic.
- Post-processing was not added. Bloom and ambient occlusion would increase cost, and the present scene has not had a permitted visual/performance review to justify them.
- The owner-supplied Drive URL is used for Resume. A local `public/resume.pdf` exists but its currency is unconfirmed and it is not linked.

## Asset production foundation — 6 December 2026

- Blender 5.3.0 was verified at `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`; background Python scripting and GLB export succeeded.
- Added separated Blender source and future runtime asset directories, a reproducible original probe script, a GLB structure validator, a Blender round-trip importer, and a development-only React Three Fiber inspection route (`?view=assets`). The probe is not used by the existing world or vehicle.
- The exported 8,196-byte GLB has six named nodes, four meshes, three PBR materials, one embedded image and a named movable pivot. Round-trip import verified the body is 1.8 × 2.4 metres and rests at ground level. The front marker is on runtime negative Z.
- `npm run build` passes and excludes the inspector and probe from production output. The five existing tests pass. A browser render of the inspection route remains unverified: a local HTTP request was disallowed by the execution environment, and the owner requested no browser control without permission.

## SV-01 candidate — 6 December 2026

- Authored an original Blender source model and reproducible GLB export, with separate wheel/steering pivots and four named light materials. Seven actual Blender review renders were inspected and revised. At this stage the candidate awaited owner approval and had not replaced the live vehicle; approval and integration followed below.
- Final GLB: 644,844 bytes, 28,772 triangles, 100 meshes, 11 materials, no texture images. Clean Blender round-trip: 2.10 × 4.82 × 1.27 metres. The draw-call count and several visible surface/details remain art and performance work before production integration.
- The development-only inspector now supports candidate camera angles, wheel and steering movement, light toggles, and day/night illumination. Browser operation remains unverified because no browser control was authorised.

## Approved SV-01 and arrival district — 6 December 2026

- The owner approved the SV-01 candidate. Its optimized GLB is integrated into the existing driving scene with independent steering, wheel rotation, and head/tail/brake/reverse lighting. The prior procedural vehicle remains a fallback.
- Authored a coastal garage district in Blender with a workshop facade and interior, Suchir.dev sign, irregular shoreline, curved road, paving, road markings, guardrails, overlook, lamps, and varied planting. The five actual Blender review views are in `assets/review/arrival`.
- Moved the spawn and Welcome interaction to the garage. The shared arrival layout now drives Blender authoring, runtime boundaries, destination coordinates, and the minimap. The other destinations and portfolio content remain available.
- Build and automated checks are described in `docs/arrival-district.md`. Browser behaviour remains unverified at the owner's request.

## Coastal world expansion — 6 December 2026

- Replaced the visible central oval with an irregular Blender-authored coastline and a road spine branching to a forest route and a south-coast overlook. The shared layout now defines both shore polygons, terrain rises, road paths, all nine destination positions and minimap geometry.
- Authored three more destination GLBs for the engineering workshop, university library and innovation lab. The other five destinations remain accessible through their existing landmarks and Quick Access.
- Added shoreline foam, instanced swaying grass, night fireflies, coast-sensitive water ambience, adjusted night lighting, a revised arrival camera and compact Settings panel. Garage interior details were expanded and its static meshes optimized.
- Validation results and review images are documented in `docs/world-expansion.md`. The owner prohibited browser control, so live WebGL presentation and mobile interaction still need hands-on review.
