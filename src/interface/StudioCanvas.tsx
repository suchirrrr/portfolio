import { Component, Suspense, type ErrorInfo, type ReactNode, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { StudioScene } from "../scene/StudioScene";
import type { StudioDestination } from "../types/studio";

type StudioCanvasProps = {
  activeSection: StudioDestination | null;
  onNavigate: (destination: StudioDestination) => void;
  onFallback: () => void;
};

type BoundaryProps = { children: ReactNode; onError: () => void };
type BoundaryState = { failed: boolean };

class SceneBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { failed: false };

  static getDerivedStateFromError(): BoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: Error, _info: ErrorInfo) {
    console.error("3D scene failed:", error);
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export function StudioCanvas({ activeSection, onNavigate, onFallback }: StudioCanvasProps) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(() => !supportsWebGL());

  useEffect(() => {
    if (failed) return;
    const onContextLost = (event: Event) => {
      event.preventDefault();
      setFailed(true);
    };
    const canvas = document.querySelector<HTMLCanvasElement>(".v2-scene canvas");
    canvas?.addEventListener("webglcontextlost", onContextLost);
    return () => canvas?.removeEventListener("webglcontextlost", onContextLost);
  }, [failed, ready]);

  return (
    <div className="v2-scene" aria-label="Interactive 3D workspace">
      {failed ? (
        <div className="v2-scene-message" role="alert">
          <p>3D is unavailable in this browser.</p>
          <button type="button" onClick={onFallback}>Open the portfolio</button>
        </div>
      ) : (
        <SceneBoundary onError={() => setFailed(true)}>
          {!ready && <div className="v2-scene-message" role="status">Preparing workspace…</div>}
          <Suspense fallback={null}>
            <Canvas
              shadows
              dpr={[1, 1.75]}
              camera={{ position: window.innerWidth < 900 ? [13.5, 10.2, 13.5] : [9.2, 7.4, 9.4], fov: 43, near: 0.1, far: 60 }}
              onCreated={() => setReady(true)}
            >
              <StudioScene activeSection={activeSection} onNavigate={onNavigate} />
            </Canvas>
          </Suspense>
        </SceneBoundary>
      )}
    </div>
  );
}
