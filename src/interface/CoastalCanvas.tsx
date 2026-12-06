import { Component, Suspense, type ErrorInfo, type ReactNode, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { WorldScene } from "../world/WorldScene";
import type { StudioDestination } from "../types/studio";
import type { TimePreset } from "../world/environment/time";
import type { DriveInput } from "../vehicle/controls/useDriveInput";
import type { Destination, DestinationId } from "../world/destinations/registry";
import type { WeatherPreset } from "../world/environment/weather";
import { resolveQuality, type QualityChoice } from "../types/graphics";

type Props = { activeSection: StudioDestination | null; activeDestination: DestinationId | null; onVisit: (id: DestinationId) => void; onFallback: () => void; onNearDestination: (value: Destination | null) => void; onSpeed: (value: number) => void; onPosition: (value: { x: number; z: number; yaw: number }) => void; travelRequest: { id: DestinationId; nonce: number } | null; timePreset: TimePreset; weather: WeatherPreset; quality: QualityChoice; touchInput: DriveInput; resetCount: number; introActive: boolean };
class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> { state = { failed: false }; static getDerivedStateFromError() { return { failed: true }; } componentDidCatch(error: Error, _info: ErrorInfo) { console.error("Island scene failed:", error); this.props.onError(); } render() { return this.state.failed ? null : this.props.children; } }
function supportsWebGL() { try { const canvas = document.createElement("canvas"); return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl")); } catch { return false; } }
export function CoastalCanvas(props: Props) {
  const [failed, setFailed] = useState(() => !supportsWebGL()); const [ready, setReady] = useState(false); const [width, setWidth] = useState(window.innerWidth); const resolvedQuality = resolveQuality(props.quality, width, window.devicePixelRatio);
  useEffect(() => { const onResize = () => setWidth(window.innerWidth); window.addEventListener("resize", onResize); return () => window.removeEventListener("resize", onResize); }, []);
  useEffect(() => { if (failed || !ready) return; const canvas = document.querySelector<HTMLCanvasElement>(".v3-scene canvas"); const onLost = (event: Event) => { event.preventDefault(); setFailed(true); }; canvas?.addEventListener("webglcontextlost", onLost); return () => canvas?.removeEventListener("webglcontextlost", onLost); }, [failed, ready]);
  return <div className="v3-scene" aria-label="Previous technology island">
    {failed ? <div className="v3-error" role="alert"><h1>3D is unavailable here</h1><button onClick={props.onFallback}>Open text portfolio</button></div> : <SceneBoundary onError={() => setFailed(true)}>
      {!ready && <div className="v3-loading" role="status">Preparing the island…</div>}
      <Suspense fallback={null}><Canvas shadows={resolvedQuality !== "low"} dpr={resolvedQuality === "low" ? [1, 1] : resolvedQuality === "medium" ? [1, 1.3] : [1, 1.6]} camera={{ position: [-23, 9, -11], fov: 48, near: .1, far: 115 }} onCreated={() => setReady(true)} gl={{ antialias: resolvedQuality !== "low", powerPreference: resolvedQuality === "high" ? "high-performance" : "low-power" }}><WorldScene {...props} quality={resolvedQuality} /></Canvas></Suspense>
    </SceneBoundary>}
  </div>;
}
