import { useEffect, useMemo } from "react";
import { CanvasTexture, PlaneGeometry, SRGBColorSpace } from "three";
import type { JourneyStop } from "./route";
import { routeEnd, routeStart, stops } from "./route";

const roadMiddle = (routeStart + routeEnd) / 2;
const roadLength = routeStart - routeEnd + 38;
const foliage = ["#54755d", "#688568", "#3e685d", "#81936a"];
const random = (n: number) => { const value = Math.sin(n * 127.13 + 13.41) * 43758.5453; return value - Math.floor(value); };

function signTexture(stop: JourneyStop) {
  const canvas = document.createElement("canvas"); canvas.width = 1024; canvas.height = 640;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#172a32"; ctx.fillRect(0, 0, 1024, 640);
  ctx.fillStyle = "#d0a876"; ctx.fillRect(0, 0, 15, 640);
  ctx.fillStyle = "#a8b9ae"; ctx.font = "bold 29px Arial"; ctx.fillText(stop.eyebrow, 62, 84);
  ctx.fillStyle = "#f4efe3"; ctx.font = `bold ${stop.title.length > 19 ? 70 : 88}px Arial`;
  const words = stop.title.split(" "); let lines = [""];
  for (const word of words) { const last = lines.length - 1; if (ctx.measureText(`${lines[last]} ${word}`).width > 880 && lines[last]) lines.push(word); else lines[last] = `${lines[last]} ${word}`.trim(); }
  lines.forEach((line, index) => ctx.fillText(line, 62, 215 + index * 94));
  ctx.fillStyle = "#d2ded3"; ctx.font = "34px Arial";
  const summaryWords = stop.summary.split(" "); let summary = "", y = lines.length > 1 ? 422 : 350;
  for (const word of summaryWords) { const next = `${summary} ${word}`.trim(); if (ctx.measureText(next).width > 870) { ctx.fillText(summary, 62, y); y += 46; summary = word; } else summary = next; }
  ctx.fillText(summary, 62, y);
  ctx.fillStyle = "#d0a876"; ctx.font = "bold 28px Arial"; ctx.fillText("EXPLORE  ↗", 62, 565);
  const texture = new CanvasTexture(canvas); texture.colorSpace = SRGBColorSpace; texture.anisotropy = 4; return texture;
}

function RoadSign({ stop, onVisit }: { stop: JourneyStop; onVisit: (id: string) => void }) {
  const texture = useMemo(() => signTexture(stop), [stop]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <group position={[stop.side * 7.1, 0, stop.z]}>
    <mesh position={[0, 2.6, 0]} castShadow><boxGeometry args={[4.55, 3.08, .18]} /><meshStandardMaterial color="#9b704e" roughness={.65} /></mesh>
    <mesh position={[0, 2.6, .103]} onClick={(event) => { event.stopPropagation(); onVisit(stop.id); }} onPointerOver={() => { document.body.style.cursor = "pointer"; }} onPointerOut={() => { document.body.style.cursor = ""; }}>
      <planeGeometry args={[4.3, 2.76]} /><meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
    {[-1, 1].map((side) => <mesh key={side} position={[side * 1.85, .9, -.04]} castShadow><boxGeometry args={[.13, 1.9, .13]} /><meshStandardMaterial color="#6c513f" /></mesh>)}
    <mesh position={[0, .08, .1]}><boxGeometry args={[4.65, .16, 1.35]} /><meshStandardMaterial color="#b9ad91" roughness={1} /></mesh>
  </group>;
}

function StreetLamp({ x, z, power }: { x: number; z: number; power: number }) {
  return <group position={[x, 0, z]}>
    <mesh position={[0, 2.25, 0]} castShadow><cylinderGeometry args={[.07, .11, 4.5, 8]} /><meshStandardMaterial color="#343e3e" metalness={.5} roughness={.5} /></mesh>
    <mesh position={[.25, 4.5, 0]} castShadow><boxGeometry args={[.58, .1, .16]} /><meshStandardMaterial color="#343e3e" /></mesh>
    <mesh position={[.49, 4.39, 0]}><boxGeometry args={[.37, .06, .22]} /><meshStandardMaterial color="#ffe7b4" emissive="#ffbb69" emissiveIntensity={power * .8} /></mesh>
    {power > .1 && <pointLight position={[.5, 4.2, 0]} color="#ffbe79" intensity={power * 2.2} distance={12} decay={2} />}
  </group>;
}

export function JourneyRoad({ onVisit, lampPower }: { onVisit: (id: string) => void; lampPower: number }) {
  const terrain = useMemo(() => {
    const geometry = new PlaneGeometry(74, roadLength, 24, 80);
    geometry.rotateX(-Math.PI / 2);
    const vertices = geometry.attributes.position;
    for (let i = 0; i < vertices.count; i++) {
      const x = vertices.getX(i), z = vertices.getZ(i);
      const edge = Math.max(0, Math.abs(x) - 6.2);
      vertices.setY(i, -.25 + Math.min(1, edge / 7) * (Math.sin(z * .12 + x * .13) * .45 + Math.sin(z * .041 - x * .19) * .38 + .32));
    }
    geometry.computeVertexNormals(); return geometry;
  }, []);
  useEffect(() => () => terrain.dispose(), [terrain]);
  const vegetation = useMemo(() => Array.from({ length: 96 }, (_, i) => {
    const z = routeStart + 16 - random(i * 7 + 1) * roadLength;
    const side = i % 2 ? -1 : 1;
    const x = side * (10 + random(i * 7 + 2) * 11);
    return { x, z, height: 2.5 + random(i * 7 + 3) * 3, tone: foliage[Math.floor(random(i * 7 + 4) * foliage.length)], tree: i % 4 !== 0 };
  }), []);
  return <group>
    <mesh geometry={terrain} position={[0, 0, roadMiddle]} receiveShadow><meshStandardMaterial color="#68795f" roughness={1} /></mesh>
    <mesh position={[0, -.07, roadMiddle]} receiveShadow><boxGeometry args={[12.3, .16, roadLength]} /><meshStandardMaterial color="#a69b80" roughness={1} /></mesh>
    <mesh position={[0, .035, roadMiddle]} receiveShadow><boxGeometry args={[7.6, .08, roadLength]} /><meshStandardMaterial color="#3c4548" roughness={.96} /></mesh>
    {[-1, 1].map((side) => <group key={side}>
      <mesh position={[side * 3.73, .085, roadMiddle]}><boxGeometry args={[.09, .015, roadLength - 1]} /><meshBasicMaterial color="#e5c898" /></mesh>
      <mesh position={[side * 4.17, .065, roadMiddle]} castShadow><boxGeometry args={[.18, .18, roadLength]} /><meshStandardMaterial color="#bbb4a2" roughness={1} /></mesh>
    </group>)}
    {Array.from({ length: Math.floor(roadLength / 5) }, (_, i) => <mesh key={i} position={[0, .085, routeStart + 18 - i * 5]}><boxGeometry args={[.085, .016, 2.2]} /><meshBasicMaterial color="#e8d7ae" /></mesh>)}
    {stops.map((stop) => <RoadSign key={stop.id} stop={stop} onVisit={onVisit} />)}
    {stops.map((stop, i) => <StreetLamp key={stop.id} x={-stop.side * 5.45} z={stop.z - 4} power={lampPower} />)}
    {vegetation.map(({ x, z, height, tone, tree }, i) => <group key={i} position={[x, 0, z]}>
      {tree ? <><mesh position={[0, height * .32, 0]} castShadow><cylinderGeometry args={[.09, .15, height * .64, 6]} /><meshStandardMaterial color="#765b47" roughness={1} /></mesh><mesh position={[0, height * .74, 0]} castShadow><coneGeometry args={[height * .3, height * .9, 7]} /><meshStandardMaterial color={tone} roughness={1} flatShading /></mesh></> : <mesh position={[0, height * .16, 0]} castShadow><icosahedronGeometry args={[height * .29, 0]} /><meshStandardMaterial color={tone} roughness={1} flatShading /></mesh>}
    </group>)}
    {Array.from({ length: 130 }, (_, i) => { const side = i % 2 ? -1 : 1; const x = side * (5.3 + random(i * 13) * 20); const z = routeStart + 17 - random(i * 17) * roadLength; return <mesh key={i} position={[x, .04, z]} rotation={[0, random(i * 19) * 6, 0]}><coneGeometry args={[.12, .28 + random(i * 23) * .35, 3]} /><meshStandardMaterial color={foliage[i % foliage.length]} roughness={1} flatShading side={2} /></mesh>; })}
  </group>;
}
