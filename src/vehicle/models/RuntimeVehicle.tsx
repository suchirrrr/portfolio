import { Component, Suspense, useEffect, useMemo, useRef, type ErrorInfo, type MutableRefObject, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { Group, Mesh, MeshStandardMaterial } from "three";
import type { VehicleState } from "../physics/drive";
import { VehicleModel } from "./VehicleModel";

type Props = { state: MutableRefObject<VehicleState>; headlightPower: number };
const path = "/assets/vehicle/sv-01.glb";

class VehicleBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(_error: Error, _info: ErrorInfo) { /* Keep driving with the previous model if the GLB fails. */ }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function AuthoredVehicle({ state, headlightPower }: Props) {
  const { scene } = useGLTF(path);
  const body = useRef<Group>(null);
  const { instance, materials } = useMemo(() => {
    const instance = scene.clone(true);
    const materials: MeshStandardMaterial[] = [];
    instance.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      object.castShadow = true;
      object.receiveShadow = true;
      const original = Array.isArray(object.material) ? object.material : [object.material];
      const copies = original.map((material) => material.clone());
      object.material = Array.isArray(object.material) ? copies : copies[0];
      for (const material of copies) if (material instanceof MeshStandardMaterial) materials.push(material);
    });
    return { instance, materials };
  }, [scene]);
  useEffect(() => () => { materials.forEach((material) => material.dispose()); }, [materials]);
  const wheel = useMemo(() => ["FL", "FR", "RL", "RR"].map((id) => instance.getObjectByName(`Wheel_${id}`)), [instance]);
  const steering = useMemo(() => ["FL", "FR"].map((id) => instance.getObjectByName(`Steer_${id}`)), [instance]);
  const lights = useMemo(() => new Map(materials.map((material) => [material.name, material])), [materials]);

  useFrame(() => {
    const current = state.current;
    if (body.current) { body.current.position.set(current.x, .16, current.z); body.current.rotation.y = current.yaw; }
    wheel.forEach((part) => { if (part) part.rotation.x = current.wheelAngle; });
    steering.forEach((part) => { if (part) part.rotation.y = current.steer; });
    const head = lights.get("Light_Head_LED"), tail = lights.get("Light_Tail_LED");
    const brake = lights.get("Light_Brake_LED"), reverse = lights.get("Light_Reverse_LED");
    if (head) head.emissiveIntensity = headlightPower > .2 ? headlightPower * 1.8 : 0;
    if (tail) tail.emissiveIntensity = .35 + headlightPower * .55;
    if (brake) brake.emissiveIntensity = current.braking ? 3 : .05;
    if (reverse) reverse.emissiveIntensity = current.reversing ? 2.4 : 0;
  });
  return <group ref={body}>
    <primitive object={instance} />
    {headlightPower > .2 && <pointLight position={[0, .58, -2.22]} intensity={headlightPower * 1.4} distance={12} decay={2} color="#d3f0ff" />}
  </group>;
}

export function RuntimeVehicle(props: Props) {
  const fallback = <VehicleModel {...props} />;
  return <VehicleBoundary fallback={fallback}><Suspense fallback={fallback}><AuthoredVehicle {...props} /></Suspense></VehicleBoundary>;
}
