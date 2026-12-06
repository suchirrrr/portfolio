import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferGeometry, Float32BufferAttribute, Group, MeshStandardMaterial } from "three";
import type { VehicleState } from "../physics/drive";

type Ring = { z: number; width: number; base: number; top: number };

// A continuous, low-poly body shell with a sloped bonnet, raised haunches and tapered nose.
function loft(rings: Ring[]) {
  const vertices: number[] = [];
  const indices: number[] = [];
  for (const ring of rings) {
    const { z, width: w, base, top } = ring;
    const section = [
      [-w * .72, base], [-w, base + .12], [-w * .9, top - .09], [-w * .46, top],
      [w * .46, top], [w * .9, top - .09], [w, base + .12], [w * .72, base],
    ];
    for (const [x, y] of section) vertices.push(x, y, z);
  }
  const count = 8;
  for (let ring = 0; ring < rings.length - 1; ring++) {
    for (let side = 0; side < count; side++) {
      const next = (side + 1) % count;
      const a = ring * count + side, b = ring * count + next, c = (ring + 1) * count + side, d = (ring + 1) * count + next;
      indices.push(a, c, b, b, c, d);
    }
  }
  for (let side = 1; side < count - 1; side++) {
    indices.push(0, side, side + 1);
    const end = (rings.length - 1) * count; indices.push(end, end + side + 1, end + side);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices); geometry.computeVertexNormals();
  return geometry;
}

function Wheel({ front, side, spin, steer }: { front: boolean; side: number; spin: MutableRefObject<Group | null>; steer: MutableRefObject<Group | null> }) {
  return <group position={[side * 1.04, 0.44, front ? -1.18 : 1.18]} ref={steer}>
    <group ref={spin}>
      <mesh rotation={[0,0,Math.PI/2]} castShadow><cylinderGeometry args={[.42,.42,.28,24]} /><meshStandardMaterial color="#13181d" roughness={.9} /></mesh>
      <mesh position={[side * .15,0,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.285,.285,.026,20]} /><meshStandardMaterial color="#202a31" metalness={.65} roughness={.38} /></mesh>
      {Array.from({ length: 7 }, (_, i) => { const angle = i * Math.PI * 2 / 7; return <mesh key={i} position={[side * .17, Math.cos(angle) * .14, Math.sin(angle) * .14]} rotation={[angle,0,0]}><boxGeometry args={[.028,.24,.042]} /><meshStandardMaterial color="#7b8c92" metalness={.8} roughness={.27} /></mesh>; })}
      <mesh position={[side * .19,0,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.075,.075,.036,12]} /><meshStandardMaterial color="#42bed1" emissive="#168ca0" emissiveIntensity={.38} /></mesh>
    </group>
  </group>;
}

export function VehicleModel({ state, headlightPower }: { state: MutableRefObject<VehicleState>; headlightPower: number }) {
  const body = useRef<Group>(null);
  const spins = [useRef<Group>(null), useRef<Group>(null), useRef<Group>(null), useRef<Group>(null)];
  const steers = [useRef<Group>(null), useRef<Group>(null), useRef<Group>(null), useRef<Group>(null)];
  const brakeMaterial = useRef<MeshStandardMaterial>(null);
  const reverseMaterial = useRef<MeshStandardMaterial>(null);
  const shell = useMemo(() => loft([
    { z:-1.96,width:.42,base:.34,top:.54 }, { z:-1.58,width:.78,base:.34,top:.68 },
    { z:-.72,width:.98,base:.34,top:.78 }, { z:.05,width:1.04,base:.34,top:.77 },
    { z:.82,width:1.08,base:.34,top:.77 }, { z:1.6,width:.93,base:.34,top:.67 },
    { z:1.92,width:.64,base:.34,top:.52 },
  ]), []);
  const canopy = useMemo(() => loft([
    { z:-.77,width:.54,base:.78,top:.81 }, { z:-.18,width:.67,base:.78,top:1.24 },
    { z:.67,width:.64,base:.78,top:1.3 }, { z:1.15,width:.53,base:.76,top:.84 },
  ]), []);
  useEffect(() => () => { shell.dispose(); canopy.dispose(); }, [shell, canopy]);

  useFrame(() => {
    const current = state.current;
    if (body.current) { body.current.position.set(current.x,0,current.z); body.current.rotation.y = current.yaw; }
    spins.forEach((ref) => { if (ref.current) ref.current.rotation.x = current.wheelAngle; });
    steers.forEach((ref, index) => { if (ref.current && index < 2) ref.current.rotation.y = current.steer; });
    if (brakeMaterial.current) brakeMaterial.current.emissiveIntensity = current.braking ? 3.2 : 1;
    if (reverseMaterial.current) reverseMaterial.current.emissiveIntensity = current.reversing ? 2.4 : 0;
  });

  return <group ref={body}>
    <mesh geometry={shell} castShadow receiveShadow><meshStandardMaterial color="#6f7b83" metalness={.64} roughness={.31} side={2} flatShading /></mesh>
    <mesh geometry={canopy} castShadow><meshStandardMaterial color="#173746" metalness={.45} roughness={.18} side={2} /></mesh>
    <mesh position={[0,.8,-1.2]}><boxGeometry args={[.12,.025,1]} /><meshStandardMaterial color="#9eacb0" metalness={.78} roughness={.22} /></mesh>
    {[-1,1].map((side) => <group key={side} scale={[side,1,1]}>
      <mesh position={[.84,.78,-1.04]} rotation={[0,.12,0]}><boxGeometry args={[.17,.05,1.5]} /><meshStandardMaterial color="#b0b9b9" metalness={.75} roughness={.24} /></mesh>
      <mesh position={[.97,.57,.45]} rotation={[0,-.16,0]}><boxGeometry args={[.025,.22,.83]} /><meshStandardMaterial color="#18242a" metalness={.18} roughness={.55} /></mesh>
      <mesh position={[1,.45,0]}><boxGeometry args={[.04,.06,2.3]} /><meshStandardMaterial color="#44bed2" emissive="#167c92" emissiveIntensity={.55} /></mesh>
      <mesh position={[.64,.63,-1.79]} rotation={[0,-.24,0]}><boxGeometry args={[.4,.085,.06]} /><meshStandardMaterial color="#d4faff" emissive="#a4ecff" emissiveIntensity={headlightPower + .2} /></mesh>
    </group>)}
    <mesh position={[0,.68,1.9]}><boxGeometry args={[1.45,.065,.065]} /><meshStandardMaterial ref={brakeMaterial} color="#ff5556" emissive="#ec202e" emissiveIntensity={1} /></mesh>
    <mesh position={[0,.43,1.89]}><boxGeometry args={[.62,.045,.055]} /><meshStandardMaterial ref={reverseMaterial} color="#d9edf0" emissive="#e5f8ff" emissiveIntensity={0} /></mesh>
    <mesh position={[0,.95,1.5]}><boxGeometry args={[1.8,.06,.32]} /><meshStandardMaterial color="#222a30" metalness={.6} roughness={.34} /></mesh>
    {[-1,1].map((side) => <mesh key={side} position={[side * .69,.85,1.5]}><boxGeometry args={[.065,.2,.065]} /><meshStandardMaterial color="#273139" /></mesh>)}
    <mesh position={[0,.43,-1.86]}><boxGeometry args={[1.05,.09,.06]} /><meshStandardMaterial color="#142029" roughness={.5} /></mesh>
    <Wheel front side={-1} spin={spins[0]} steer={steers[0]} />
    <Wheel front side={1} spin={spins[1]} steer={steers[1]} />
    <Wheel front={false} side={-1} spin={spins[2]} steer={steers[2]} />
    <Wheel front={false} side={1} spin={spins[3]} steer={steers[3]} />
    {headlightPower > .2 && <pointLight position={[0,.7,-1.6]} intensity={headlightPower * 1.3} distance={8} decay={2} color="#cef7ff" />}
  </group>;
}
