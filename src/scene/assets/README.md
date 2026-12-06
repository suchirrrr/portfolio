# Studio asset plan

Phase 2 uses only primitive geometry. No third-party models or textures are included.

When a replacement is justified, store optimised GLB files under `models/`, texture files under `textures/`, and environment or lighting assets under `lighting/`. Record each asset's author, source URL, licence, required attribution, and target dimensions in this file before adding it. Prefer authored or explicitly licensed assets; keep source files outside the public runtime bundle.

Potential replacements, in visual priority order:

1. Workstation: monitor housings, keyboard, mouse, desk lamp and ergonomic chair.
2. Architectural shell: wood floor and charcoal wall materials.
3. Bookshelf, books, whiteboard and achievement display.
4. Personal objects on the right-side plinth.

Preserve the scene's approximate unit scale: floor 8.1 by 7 units, wall height 4.4 units and desk height 1.4 units. Keep interactive hit targets separate from decorative model meshes so navigation remains reliable when models change.
