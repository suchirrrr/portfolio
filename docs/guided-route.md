# Guided coastal route refinement

The approved SV-01, garage, buildings, coastline, weather and sound remain. The active experience uses the same authored world and destination geometry. The central asphalt road is the main journey from the garage to the Innovation Lab. North and south roads are narrower, quieter stone-coloured scenic lanes, so their junctions read as optional turns. They remain drivable.

The route comes from `assets/source/layout/arrival-layout.json`. `src/world/guidedRoute.ts` derives progress and steering guidance from the arrival centreline, central spine and Innovation Lab link. With no steering key held, the car gently follows that route and stops near the lab entrance. Manual steering and reverse leave control with the visitor. Low-profile amber reflectors and the highlighted map show where to go. Quick Access and Text view remain available without driving.

The refined terrain is `public/assets/roads-terrain/guided/expanded-coast.glb` (2,169,720 bytes, 79,921 triangles, 16 meshes). Its editable source is `assets/source/blender/roads/guided-coast.blend`. The previous terrain GLB remains at its original path for recovery. No third-party assets were added.

To regenerate, run `tools/assets/create_world_expansion.py` through Blender with the same arguments documented in [Coastal world expansion](world-expansion.md), adding `--guided-route`. Export to a separate source and terrain path so the prior assets remain available, then run `tools/assets/optimize_arrival.py` and `tools/assets/validate_world_expansion.py`. The `--guided-route` flag leaves the previous authoring mode intact.

Actual Blender review renders: [daylight](../assets/review/guided-route/world-daylight.png) and [scenic route](../assets/review/guided-route/scenic-route.png). They show clearer road hierarchy but also show that the existing branch junction meshes still overlap. The GLB adjustment changes their width and surface colour; it does not remove the side roads or relocate the nine destinations. WebGL, mobile framing and hands-on driving still require visual review because browser control was prohibited.
