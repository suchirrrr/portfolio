import { useEffect, useMemo, useRef } from "react";
import { Shape, Path, Color, Object3D, type InstancedMesh } from "three";
import { SignPlane } from "./SignPlane";
import { StreetLamp } from "../environment/StreetLamp";
import { WaterSurface } from "../environment/WaterSurface";
import { destinations } from "../destinations/registry";
import type { WeatherPreset } from "../environment/weather";
import type { RenderQuality } from "../../types/graphics";
import type { environmentFor } from "../environment/time";

type Env = ReturnType<typeof environmentFor>;
const treePositions: [number, number, number][] = [
  [-19, -10, 1], [-17, -12, 0.8], [-11, -12, 1], [-5, -12, 0.85], [2, -12, 1.1], [8, -12, 0.9], [12, -11, 0.8],
  [-19, 10, 1.1], [-16, 12, 0.8], [-9, 12, 0.95], [-2, 12, 1.1], [5, 12, 0.8], [11, 10.5, 1],
  [-19, -5.5, 0.9], [-19, 6, 1], [-5.5, 0, 0.75], [1, -0.3, 1], [6, 0, 0.8], [4, 3.2, 0.85], [-6, 3.1, 0.75],
];
const bushPositions: [number, number][] = [[-13,-12],[-7,-11],[0,-13],[9,-11],[-18,8],[-12,11],[-4,12],[3,11],[10,10],[-6,-2],[7,2],[-2,3],[-20,1],[13,6]];
const lampPositions: [number, number][] = [[0,10.7],[9,7.8],[14,0],[9,-7.8],[0,-10.7],[-9,-7.8],[-14,0],[-9,7.8]];
const rockPositions: [number, number, number][] = [[-20,-11,.8],[-14,-13,.7],[-3,-13,.9],[11,-12,.7],[19,8,.8],[-20,9,.9],[-12,13,.7],[12,11,.8]];

function ovalRing(outerX: number, outerZ: number, innerX: number, innerZ: number) {
  const shape = new Shape(); shape.absellipse(0, 0, outerX, outerZ, 0, Math.PI * 2, false, 0);
  const hole = new Path(); hole.absellipse(0, 0, innerX, innerZ, 0, Math.PI * 2, true, 0); shape.holes.push(hole);
  return shape;
}

function Forest({ quality }: { quality: RenderQuality }) {
  const trunks = useRef<InstancedMesh>(null);
  const crowns = useRef<InstancedMesh>(null);
  const crownDetails = useRef<InstancedMesh>(null);
  useEffect(() => {
    const dummy = new Object3D();
    treePositions.forEach(([x,z,scale], i) => {
      const jitter = Math.sin(i * 19.91) * .22;
      const variation = scale * (1 + Math.sin(i * 6.37) * .07);
      dummy.position.set(x + jitter, 1.05 * variation, z - jitter); dummy.scale.set(variation, variation, variation); dummy.updateMatrix(); trunks.current?.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x + jitter, 2.45 * variation, z - jitter); dummy.scale.set(variation * 1.15, variation * (i % 4 === 0 ? 1.38 : 1.05), variation * 1.05); dummy.updateMatrix(); crowns.current?.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x + jitter + .4 * variation, 2.1 * variation, z - jitter + .18 * variation); dummy.scale.set(variation * .72, variation * .68, variation * .67); dummy.updateMatrix(); crownDetails.current?.setMatrixAt(i, dummy.matrix);
      crowns.current?.setColorAt(i, new Color(i % 3 === 0 ? "#4c715f" : i % 3 === 1 ? "#31594d" : "#718c6a"));
      crownDetails.current?.setColorAt(i, new Color(i % 2 ? "#60836a" : "#416956"));
    });
    [trunks, crowns, crownDetails].forEach((ref) => { if (ref.current) { ref.current.instanceMatrix.needsUpdate = true; if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true; } });
  }, []);
  return <>
    <instancedMesh ref={trunks} args={[undefined, undefined, treePositions.length]} castShadow={quality === "high"}><cylinderGeometry args={[.12,.2,2.1,7]} /><meshStandardMaterial color="#725b42" roughness={1} /></instancedMesh>
    <instancedMesh ref={crowns} args={[undefined, undefined, treePositions.length]} castShadow={quality === "high"}><icosahedronGeometry args={[1,1]} /><meshStandardMaterial color="white" roughness={1} flatShading /></instancedMesh>
    <instancedMesh ref={crownDetails} args={[undefined, undefined, treePositions.length]} castShadow={quality === "high"}><icosahedronGeometry args={[1,1]} /><meshStandardMaterial color="white" roughness={1} flatShading /></instancedMesh>
  </>;
}

export function Island({ env, quality, weather }: { env: Env; quality: RenderQuality; weather: WeatherPreset }) {
  const road = useMemo(() => ovalRing(14.9, 9.9, 10.4, 5.4), []);
  const shoulder = useMemo(() => ovalRing(15.5, 10.5, 9.8, 4.8), []);
  return <>
    <WaterSurface sky={env.sky} quality={quality} />
    <mesh receiveShadow position={[0, -0.2, 0]} scale={[23, 0.48, 16]}><cylinderGeometry args={[1, 1.03, 1, 64]} /><meshStandardMaterial color="#827661" roughness={1} /></mesh>
    <mesh receiveShadow position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[23, 16, 1]}><circleGeometry args={[1, 64]} /><meshStandardMaterial color="#66866b" roughness={1} /></mesh>
    <mesh receiveShadow position={[0, 0.065, 0]} rotation={[-Math.PI / 2, 0, 0]}><shapeGeometry args={[shoulder]} /><meshStandardMaterial color="#b3a995" roughness={1} side={2} /></mesh>
    <mesh receiveShadow position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}><shapeGeometry args={[road]} /><meshStandardMaterial color={weather === "rain" ? "#253b46" : "#303b40"} roughness={weather === "rain" ? .42 : .95} metalness={weather === "rain" ? .22 : 0} side={2} /></mesh>
    <mesh receiveShadow position={[16.8, 0.085, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[5.8, 3.4]} /><meshStandardMaterial color="#303b40" roughness={0.95} /></mesh>
    {destinations.filter((item) => item.id !== "innovation" && item.id !== "welcome").map((item) => {
      const angle = Math.atan2(item.entranceZ / 7.65, item.entranceX / 12.65);
      const roadX = 12.65 * Math.cos(angle), roadZ = 7.65 * Math.sin(angle);
      const dx = item.entranceX - roadX, dz = item.entranceZ - roadZ;
      const length = Math.hypot(dx,dz) + 1;
      return <mesh key={`spur-${item.id}`} receiveShadow position={[(item.entranceX + roadX)/2,.087,(item.entranceZ + roadZ)/2]} rotation={[0,Math.atan2(dx,dz),0]}><boxGeometry args={[1.55,.018,length]} /><meshStandardMaterial color="#38474a" roughness={.88} /></mesh>;
    })}
    {Array.from({ length: 56 }, (_, i) => { const angle = i / 56 * Math.PI * 2; return <mesh key={i} position={[12.65 * Math.cos(angle), 0.092, 7.65 * Math.sin(angle)]} rotation={[0, -angle, 0]}><boxGeometry args={[0.08, 0.012, 0.82]} /><meshBasicMaterial color="#d3c9a7" /></mesh>; })}
    <mesh position={[0, 0.12, 0]} receiveShadow><cylinderGeometry args={[3.9, 4.2, 0.2, 12]} /><meshStandardMaterial color="#a79b7e" roughness={1} /></mesh>
    <mesh position={[0, 0.25, 0]} receiveShadow><cylinderGeometry args={[2.65, 2.9, 0.18, 12]} /><meshStandardMaterial color="#667d70" roughness={1} /></mesh>
    <mesh position={[0,0.63,0]} castShadow><cylinderGeometry args={[1.05,1.35,0.7,12]} /><meshStandardMaterial color="#233d4a" metalness={0.22} roughness={0.55} /></mesh>
    <mesh position={[0,2.32,0]} rotation={[0,0.3,0]} castShadow><torusGeometry args={[1.28,0.17,10,48]} /><meshStandardMaterial color="#e8b77a" metalness={0.65} roughness={0.28} emissive="#c68442" emissiveIntensity={env.window * 0.35} /></mesh>
    <mesh position={[0,2.32,0]} rotation={[0,Math.PI/2,0.35]} castShadow><torusGeometry args={[0.78,0.08,8,48]} /><meshStandardMaterial color="#b8d2d5" metalness={0.65} roughness={0.25} /></mesh>
    <SignPlane lines={["S.", "CREATE  /  EXPLORE"]} width={1.25} height={0.7} position={[0,0.94,1.04]} />
    <Forest quality={quality} />
    {bushPositions.map(([x,z], i) => <mesh key={i} position={[x, 0.38, z]} scale={[0.7, 0.48, 0.65]} castShadow={quality === "high"}><icosahedronGeometry args={[1, 0]} /><meshStandardMaterial color={i % 2 ? "#466a56" : "#76916a"} flatShading /></mesh>)}
    {rockPositions.map(([x,z,s], i) => <mesh key={i} position={[x, 0.26, z]} scale={[s, s * 0.55, s * 0.7]} castShadow><dodecahedronGeometry args={[1, 0]} /><meshStandardMaterial color={i % 2 ? "#8d8b7e" : "#a7a496"} flatShading roughness={1} /></mesh>)}
    {Array.from({length:28},(_,i) => { const angle=i/28*Math.PI*2; const x=21.8*Math.cos(angle), z=15*Math.sin(angle); return <mesh key={`shore-${i}`} position={[x,.11,z]} rotation={[0,angle,0]} scale={[.55+(i%3)*.15,.22,.35]}><dodecahedronGeometry args={[1,0]} /><meshStandardMaterial color={i%2 ? "#b1ac91" : "#8d998f"} flatShading roughness={1} /></mesh>; })}
    {Array.from({length:42},(_,i) => { const group=Math.floor(i/7); const local=i%7; const x=[-12,-8,-2,5,9,13][group]+Math.sin(i*7.1)*.28; const z=[-12,12,-12,12,-12,10][group]+Math.cos(i*5.3)*.35; return <mesh key={`flower-${i}`} position={[x,.25,z]}><sphereGeometry args={[.08,6,5]} /><meshStandardMaterial color={i%3===0 ? "#e9a17d" : i%3===1 ? "#e8d2a1" : "#c7a9b9"} emissive="#6a4a37" emissiveIntensity={.1} /></mesh>; })}
    {lampPositions.map(([x,z], i) => <StreetLamp key={i} x={x} z={z} intensity={env.lamp} actualLight={quality === "high" && (i === 0 || i === 3 || i === 6)} />)}
    {[[-2.5,3.8],[2.5,-3.8]].map(([x,z],i) => <group key={`bench-${i}`} position={[x,0,z]} rotation={[0,i ? Math.PI : 0,0]}><mesh position={[0,.52,0]} castShadow><boxGeometry args={[1.5,.13,.43]} /><meshStandardMaterial color="#9c7655" roughness={.8} /></mesh><mesh position={[0,.91,-.19]} castShadow><boxGeometry args={[1.5,.65,.12]} /><meshStandardMaterial color="#9c7655" roughness={.8} /></mesh>{[-.6,.6].map((leg) => <mesh key={leg} position={[leg,.26,0]}><boxGeometry args={[.08,.52,.4]} /><meshStandardMaterial color="#3c4545" /></mesh>)}</group>)}
    <SignPlane lines={["PROJECT LAB", "DRIVE EAST  /  PRESS E"]} width={2.4} height={0.7} position={[11.2, 1.6, -4.1]} rotation={[0, -Math.PI / 3, 0]} />
    <mesh position={[11.2, 0.8, -4.1]}><cylinderGeometry args={[0.08,0.08,1.6,8]} /><meshStandardMaterial color="#36404a" /></mesh>
    <SignPlane lines={["ARCADE  →", "UNIVERSITY  ↑"]} width={2.2} height={.62} position={[7.8,1.65,8.4]} rotation={[0,-.35,0]} />
    <mesh position={[7.8,.82,8.4]}><cylinderGeometry args={[.07,.07,1.64,8]} /><meshStandardMaterial color="#414c4b" /></mesh>
    <SignPlane lines={["WORKSHOP  ←", "CRICKET  →"]} width={2.3} height={.62} position={[-.5,1.65,-10.6]} rotation={[0,Math.PI,0]} />
    <mesh position={[-.5,.82,-10.6]}><cylinderGeometry args={[.07,.07,1.64,8]} /><meshStandardMaterial color="#414c4b" /></mesh>
  </>;
}
