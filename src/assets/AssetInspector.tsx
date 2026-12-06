import { Component, Suspense, useEffect, useMemo, useState, type ErrorInfo, type ReactNode } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import { Box3, Mesh, MeshStandardMaterial, Object3D, Vector3 } from "three";
import probeUrl from "./probes/pipeline-probe.glb?url";
import sv01Url from "./candidates/sv-01-candidate.glb?url";
import "./asset-inspector.css";

type Choice = "probe" | "sv01";
type Angle = "front" | "rear" | "side" | "top" | "gameplay";
type Report = { nodes: string[]; materials: string[]; size: string; textured: boolean };
type Controls = { steer: number; spin: number; headlights: boolean; brake: boolean; reverse: boolean; night: boolean };
const poses: Record<Angle, [number, number, number]> = { front: [3.5, 2.7, -5.5], rear: [-3.5, 2.7, 5.5], side: [7, 2.2, 0], top: [0, 7, .01], gameplay: [4.2, 4.4, 5.5] };

class Boundary extends Component<{ children: ReactNode; onError: (value: string) => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error, _info: ErrorInfo) { this.props.onError(error.message); }
  render() { return this.state.failed ? null : this.props.children; }
}

function inspect(scene: Object3D): Report {
  const nodes: string[] = [], materials = new Set<string>();
  let textured = false;
  scene.traverse((object) => {
    if (object.name) nodes.push(object.name);
    if (object instanceof Mesh) for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
      if (material) materials.add(material.name);
      if (material && "map" in material && material.map) textured = true;
    }
  });
  const size = new Box3().setFromObject(scene).getSize(new Vector3());
  return { nodes, materials: [...materials], size: [size.x, size.y, size.z].map((value) => value.toFixed(2)).join(" × "), textured };
}

function Probe({ angle, onInspect }: { angle: number; onInspect: (report: Report) => void }) {
  const { scene } = useGLTF(probeUrl);
  useEffect(() => onInspect(inspect(scene)), [scene, onInspect]);
  useEffect(() => { const pivot = scene.getObjectByName("Pivot_Arm"); if (pivot) pivot.rotation.y = angle * Math.PI / 180; }, [scene, angle]);
  return <primitive object={scene} />;
}

function Candidate({ controls, onInspect }: { controls: Controls; onInspect: (report: Report) => void }) {
  const { scene } = useGLTF(sv01Url);
  const instance = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((object) => { if (object instanceof Mesh) object.material = Array.isArray(object.material) ? object.material.map((item) => item.clone()) : object.material.clone(); });
    return clone;
  }, [scene]);
  useEffect(() => onInspect(inspect(instance)), [instance, onInspect]);
  useEffect(() => {
    for (const id of ["FL", "FR", "RL", "RR"]) {
      const wheel = instance.getObjectByName(`Wheel_${id}`);
      if (wheel) wheel.rotation.x = controls.spin * Math.PI / 180;
      if (id.startsWith("F")) {
        const pivot = instance.getObjectByName(`Steer_${id}`);
        if (pivot) pivot.rotation.y = controls.steer * Math.PI / 180;
      }
    }
    const intensity: Record<string, number> = {
      Light_Head_LED: controls.headlights ? controls.night ? 3 : 1.6 : 0,
      Light_Tail_LED: controls.night ? 1.1 : .35,
      Light_Brake_LED: controls.brake ? 3 : .05,
      Light_Reverse_LED: controls.reverse ? 2.4 : 0,
    };
    instance.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      for (const material of Array.isArray(object.material) ? object.material : [object.material])
        if (material instanceof MeshStandardMaterial && material.name in intensity) material.emissiveIntensity = intensity[material.name];
    });
  }, [instance, controls]);
  return <primitive object={instance} />;
}

function CameraPose({ angle, model }: { angle: Angle; model: Choice }) {
  const { camera } = useThree();
  useEffect(() => {
    const value = model === "probe" ? poses[angle].map((coordinate) => coordinate * .7) : poses[angle];
    camera.position.set(value[0], value[1], value[2]);
    camera.lookAt(0, model === "probe" ? .4 : .58, 0);
    camera.updateProjectionMatrix();
  }, [camera, angle, model]);
  return null;
}

function webGLAvailable() {
  try { const canvas = document.createElement("canvas"); return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl")); }
  catch { return false; }
}

export default function AssetInspector() {
  const [model, setModel] = useState<Choice>("sv01");
  const [angle, setAngle] = useState<Angle>("front");
  const [arm, setArm] = useState(0);
  const [controls, setControls] = useState<Controls>({ steer: 0, spin: 0, headlights: false, brake: false, reverse: false, night: false });
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const [supported] = useState(webGLAvailable);
  const change = (key: keyof Controls, value: number | boolean) => setControls((previous) => ({ ...previous, [key]: value }));
  const selectModel = (value: Choice) => { setModel(value); setReport(null); setError(""); setReady(false); };
  return <main className="asset-inspector">
    <header><div><p>DEVELOPMENT ONLY / ASSET PIPELINE</p><h1>GLB inspection</h1><span>Blender export → React Three Fiber</span></div><a href="/">Return to portfolio</a></header>
    <div className="asset-inspector-layout">
      <div className="asset-inspector-stage">
        {!supported || error ? <div className="asset-inspector-error" role="alert">{error || "WebGL is unavailable. The model cannot be rendered in this browser."}</div> : <>
          {(!ready || !report) && <div className="asset-inspector-loading" role="status">Loading GLB…</div>}
          <Boundary key={model} onError={setError}>
            <Canvas shadows camera={{ position: poses.front, fov: 44 }} onCreated={() => setReady(true)}>
              <color attach="background" args={[controls.night ? "#080e18" : "#182329"]} />
              <ambientLight intensity={controls.night ? .35 : 1.25} />
              <directionalLight position={[-3, 5, 4]} intensity={controls.night ? .6 : 2.4} castShadow shadow-mapSize={[1024, 1024]} />
              {controls.night && <pointLight position={[0, 2, -3]} color="#aedfff" intensity={controls.headlights ? 5 : 0} distance={10} />}
              <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[12, 12]} /><meshStandardMaterial color={controls.night ? "#1d2832" : "#667071"} roughness={.95} /></mesh>
              <gridHelper args={[8, 8, "#b6c0bd", "#82918d"]} position={[0, .012, 0]} />
              <Suspense fallback={null}>{model === "probe" ? <Probe angle={arm} onInspect={setReport} /> : <Candidate controls={controls} onInspect={setReport} />}</Suspense>
              <CameraPose angle={angle} model={model} />
              <OrbitControls key={angle} target={[0, model === "probe" ? .4 : .58, 0]} minDistance={2.3} maxDistance={12} maxPolarAngle={Math.PI / 2.02} />
            </Canvas>
          </Boundary>
        </>}
      </div>
      <aside className="asset-inspector-details">
        <label htmlFor="asset-model">Asset</label><select id="asset-model" value={model} onChange={(event) => selectModel(event.target.value as Choice)}><option value="sv01">SV-01 candidate</option><option value="probe">Pipeline probe</option></select>
        <p>{model === "sv01" ? "Original vehicle candidate. It is not used in the live world." : "Pipeline test with an embedded texture and a moving arm."}</p>
        <label htmlFor="camera-angle">Camera angle</label><select id="camera-angle" value={angle} onChange={(event) => setAngle(event.target.value as Angle)}><option value="front">Front three-quarter</option><option value="rear">Rear three-quarter</option><option value="side">Side profile</option><option value="top">Top</option><option value="gameplay">Gameplay</option></select>
        {model === "probe" ? <><label htmlFor="probe-angle">Arm rotation: {arm}°</label><input id="probe-angle" type="range" min="-90" max="90" value={arm} onChange={(event) => setArm(Number(event.target.value))} disabled={!report} /></> : <>
          <label htmlFor="steer-angle">Front-wheel steering: {controls.steer}°</label><input id="steer-angle" type="range" min="-30" max="30" value={controls.steer} onChange={(event) => change("steer", Number(event.target.value))} />
          <label htmlFor="wheel-spin">Wheel rotation: {controls.spin}°</label><input id="wheel-spin" type="range" min="0" max="360" value={controls.spin} onChange={(event) => change("spin", Number(event.target.value))} />
          <div className="asset-inspector-toggles">{(["headlights", "brake", "reverse", "night"] as const).map((key) => <label key={key}><input type="checkbox" checked={controls[key]} onChange={(event) => change(key, event.target.checked)} />{key === "night" ? "Night illumination" : key === "brake" ? "Brake lights" : key === "reverse" ? "Reverse lights" : "Headlights"}</label>)}</div>
        </>}
        <dl><dt>GLB</dt><dd>{model === "sv01" ? sv01Url : probeUrl}</dd><dt>Dimensions, metres</dt><dd>{report?.size ?? "Loading…"}</dd><dt>Texture</dt><dd>{report ? report.textured ? "Detected" : "None; PBR materials only" : "Loading…"}</dd><dt>Moving nodes</dt><dd>{report ? model === "probe" ? report.nodes.includes("Pivot_Arm") ? "Arm found" : "Missing" : ["FL", "FR", "RL", "RR"].every((id) => report.nodes.includes(`Wheel_${id}`)) ? "Four wheels found" : "Missing wheel" : "Loading…"}</dd></dl>
        <h3>Named nodes</h3><ul>{report?.nodes.map((name) => <li key={name}>{name}</li>) ?? <li>Loading…</li>}</ul>
        <h3>Materials</h3><ul>{report?.materials.map((name) => <li key={name}>{name}</li>) ?? <li>Loading…</li>}</ul>
      </aside>
    </div>
  </main>;
}
