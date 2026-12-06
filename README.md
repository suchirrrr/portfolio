# Suchir.dev — Build Beyond the Screen

An interactive coastal portfolio built around the approved SV-01 and garage arrival district. Visitors follow one clear coastal road, pull into short destination entrances, or open any portfolio section immediately through Quick Access. All seven projects and professional information use the existing verified content source.

## Local setup

Requires Node.js 22 or newer for the built-in TypeScript tests.

```powershell
cd D:\Suchir-GitHub-Projects\portfolio
npm install
npm run dev
```

Open the local URL printed by Vite. For the text version, append `?view=text`.
For the development-only GLB inspection view, append `?view=assets`. The rejected straight-road prototype remains recoverable in development with `?view=road`.

```powershell
npm test
npm run build
```

## Controls

W / Up accelerates; S / Down brakes and reverses; A/D or Left/Right steer; Space applies the handbrake; R resets; E explores a nearby destination; Escape closes a panel. On the main route, the car gently assists steering when no steering key is held. Manual steering allows pulling into a destination. Quick Access opens every section without driving. On narrow screens, a compact Explore sections menu and touch controls replace the desktop navigation and driving instructions.

Sound starts muted and only begins after the Sound button is pressed. Lighting defaults to the visitor's local time. Time, weather and quality controls are in the compact Settings menu. The map highlights the main route and retains a direct return to the garage.

## Editing and operation

- [Architecture](docs/architecture.md)
- [Portfolio content guide](docs/content-editing.md)
- [Asset manifest](src/assets/ASSET_MANIFEST.md)
- [Blender-to-GLB asset pipeline](docs/asset-pipeline.md)
- [SV-01 and coastal garage arrival district](docs/arrival-district.md)
- [Coastal world expansion](docs/world-expansion.md)
- [Coastal journey layout](docs/coastal-journey.md)
- [SV-01 candidate review](docs/sv01-candidate.md)
- [Performance notes](docs/performance.md)
- [Manual testing guide](docs/manual-testing.md)
- [Deployment notes](docs/deployment.md)
- [Development progress](docs/development-progress.md)

The approved coastal world is the default experience. The rejected straight-road prototype remains in `src/journey` and `src/App.tsx` for recovery. The Phase 2 room remains in `src/scene` and `src/interface/StudioCanvas.tsx`. The BRM and BNF2Haskell visuals are labelled architecture diagrams; their actual application screenshots have not yet been supplied.
