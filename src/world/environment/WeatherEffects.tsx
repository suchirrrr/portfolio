import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferGeometry, Float32BufferAttribute, Group, MathUtils, PointsMaterial, Points, Mesh, MeshBasicMaterial } from "three";
import type { MutableRefObject } from "react";
import type { VehicleState } from "../../vehicle/physics/drive";
import type { WeatherPreset } from "./weather";
import type { RenderQuality } from "../../types/graphics";

function seeded(index: number, salt: number) { const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453; return value - Math.floor(value); }

export function WeatherEffects({ weather, quality, car, night }: { weather: WeatherPreset; quality: RenderQuality; car: MutableRefObject<VehicleState>; night: boolean }) {
  const cloudGroup = useRef<Group>(null);
  const points = useRef<Points>(null);
  const rainMaterial = useRef<PointsMaterial>(null);
  const fireflyMaterial = useRef<PointsMaterial>(null);
  const cloudAmount = useRef(0);
  const rainAmount = useRef(0);
  const geometry = useMemo(() => {
    const count = quality === "low" ? 85 : quality === "medium" ? 150 : 230;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) { positions[i*3] = (seeded(i,1)-.5)*26; positions[i*3+1] = seeded(i,2)*17; positions[i*3+2] = (seeded(i,3)-.5)*26; }
    const next = new BufferGeometry(); next.setAttribute("position", new Float32BufferAttribute(positions,3)); return next;
  }, [quality]);
  const fireflies = useMemo(() => {
    const count = quality === "low" ? 0 : quality === "medium" ? 24 : 48;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const north = i % 2 === 0;
      positions[i*3] = north ? -17 + seeded(i, 8)*31 : -13 + seeded(i, 9)*33;
      positions[i*3+1] = .75 + seeded(i, 10)*1.8;
      positions[i*3+2] = north ? 11.5 + seeded(i, 11)*4 : -16 + seeded(i, 12)*4;
    }
    const next = new BufferGeometry(); next.setAttribute("position", new Float32BufferAttribute(positions,3)); return next;
  }, [quality]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => fireflies.dispose(), [fireflies]);
  useFrame((state, delta) => {
    const dt = Math.min(delta,.05);
    cloudAmount.current = MathUtils.damp(cloudAmount.current, weather === "clear" ? 0 : 1, 1.1, dt);
    rainAmount.current = MathUtils.damp(rainAmount.current, weather === "rain" ? 1 : 0, 1.5, dt);
    if (cloudGroup.current) { cloudGroup.current.position.x = Math.sin(state.clock.elapsedTime * .017) * 2; cloudGroup.current.visible = cloudAmount.current > .01; cloudGroup.current.children.forEach((child) => { if (child instanceof Mesh && child.material instanceof MeshBasicMaterial) child.material.opacity = cloudAmount.current * .37; }); }
    if (rainMaterial.current) rainMaterial.current.opacity = rainAmount.current * .7;
    if (fireflyMaterial.current) fireflyMaterial.current.opacity = MathUtils.damp(fireflyMaterial.current.opacity, night ? .7 : 0, 1.4, dt);
    if (points.current) points.current.position.set(car.current.x,0,car.current.z);
    const positions = geometry.getAttribute("position") as Float32BufferAttribute;
    if (positions && rainAmount.current > .01) {
      for (let i = 0; i < positions.count; i++) { let y = positions.getY(i) - dt * 16; if (y < 0) y += 17; positions.setY(i,y); }
      positions.needsUpdate = true;
    }
    const glowPositions = fireflies.getAttribute("position") as Float32BufferAttribute;
    if (glowPositions && night) {
      for (let i = 0; i < glowPositions.count; i++) glowPositions.setY(i,glowPositions.getY(i) + Math.sin(state.clock.elapsedTime*1.3+i*2.7)*dt*.11);
      glowPositions.needsUpdate = true;
    }
  });
  return <>
    <group ref={cloudGroup} position={[0,15,0]}>
      {[-17,-9,0,10,18].map((x,i) => <mesh key={i} position={[x, i%2 ? 2 : 0, i%2 ? -8 : 7]} scale={[5.5,1.2,2.3]}><sphereGeometry args={[1,10,6]} /><meshBasicMaterial color="#d8e0dd" transparent opacity={0} depthWrite={false} /></mesh>)}
    </group>
    <points position={[car.current.x,0,car.current.z]} geometry={geometry} frustumCulled={false} ref={points}>
      <pointsMaterial ref={rainMaterial} color="#c7deec" size={.11} transparent opacity={0} depthWrite={false} sizeAttenuation />
    </points>
    {quality !== "low" && <points geometry={fireflies}><pointsMaterial ref={fireflyMaterial} color="#ffe5a0" size={.12} transparent opacity={0} depthWrite={false} sizeAttenuation /></points>}
  </>;
}
