# Playable world vertical slice

Run locally from the portfolio directory:

```powershell
npm install
npm run dev
```

Open the URL printed by Vite. Use W/S or Up/Down to accelerate, brake and reverse; A/D or Left/Right to steer; Space for handbrake; R to reset; E near the Project Lab to open Projects; Escape to close a panel. On a narrow touch screen use the on-screen pedals and steering buttons.

The older room remains in `src/scene` and `src/interface/StudioCanvas.tsx` for recovery. The existing legacy portfolio loads only when WebGL is unavailable and the visitor chooses the fallback.

The current car is an original, replaceable procedural prototype. The flat island and vegetation are authored geometry with no external assets. The motion is a planar arcade controller with explicit coastline and building bounds. Rapier was evaluated for rigid bodies and its vehicle controller; this first district has no slopes, jumps or body-to-body contacts, so a small deterministic planar controller avoids a WebAssembly dependency. Reconsider Rapier if future districts add terrain elevation, dynamic obstacles or suspension.

Audio is generated locally with Web Audio oscillators and noise. It starts only when the visitor presses the sound button. Sound is muted by default. The soundscape is intentionally provisional and should be replaced or refined with properly licensed recordings once the visual direction is approved.

Performance controls: the world and legacy portfolio are separate lazy chunks, the high mode caps device pixel ratio at 1.6, low mode caps it at 1 and disables scene shadows, the camera and vehicle update inside the render loop without React frame-by-frame state updates, and the scene uses a compact authored district. Detailed models and textures should be optimised and documented before import.
