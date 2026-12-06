# Performance notes

The 3D world is lazy-loaded. The text portfolio is a small separate chunk. Low, medium, high and auto quality modes adjust device pixel ratio, shadows and rain particle count. Auto selects low on narrow or very high pixel-density screens, medium on typical mid-sized screens and high on larger standard-density screens.

Trees use three instanced meshes for trunks and two crown layers. Water is a small original shader; low mode disables wave motion. Vehicle and camera transforms update in the render loop, while the HUD receives speed and position updates at about five times per second and skips unchanged positions. GPU textures and custom geometries are disposed on unmount. The older Phase 2 room is not in the active build.

The remaining Three.js/R3F world chunk is large and triggers Vite's 500 kB warning. No FPS or memory measurements have been made because browser testing was not authorised for this phase. Before deploying, test actual devices in day, night and rain modes, watch GPU memory and frame time, and tune shadow/particle settings based on measured results.
