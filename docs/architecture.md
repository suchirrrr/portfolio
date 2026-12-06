# Architecture

`App.tsx` owns panel, destination, tutorial, sound, time, weather and quality state. `WorldCanvas.tsx` owns WebGL capability checks, error handling and renderer settings. `WorldScene.tsx` runs the vehicle and follow camera without updating React every frame. It reports only meaningful position and proximity changes to the interface.

The island layout lives in `src/world/destinations/registry.ts`. That one registry supplies proximity checks, building collision boxes, fast travel, map markers and destination-specific content. World buildings are separate from `src/vehicle/physics/drive.ts`; the driving controller accepts collision boxes rather than importing rendered meshes. `src/vehicle/models/VehicleModel.tsx` owns only rendering and wheel/light animation.

`src/world/environment` contains local-time palettes, simulated weather, water, stars, lamps and rain/cloud visuals. `src/audio/WorldAudio.ts` owns synthesized sound and its lifecycle. `src/content/portfolioData.ts` is the verified content source used by the 3D panels and text fallback. `src/content/LegacyPortfolio.tsx` is preserved for recovery but no longer loaded by the active application.

The 3D canvas is dynamically imported. The text fallback can load without the Three.js renderer. Strict TypeScript settings remain enabled. There is no backend, account system, tracking service or personal-data collection.
