import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Mesh } from "three";
import { destinationById, type DestinationId } from "./registry";

function CricketGround() {
  const ball = useRef<Mesh>(null);
  const flight = useRef(-1);
  useFrame((_, delta) => {
    if (flight.current < 0 || !ball.current) return;
    flight.current += delta;
    const t = flight.current;
    ball.current.position.set(Math.min(t * 2, 3), .35 + Math.sin(Math.min(t, 1.7) / 1.7 * Math.PI) * 1.5, -Math.min(t * 1.5, 2));
    if (t > 2) { flight.current = -1; ball.current.position.set(0, .35, 0); }
  });
  return <>
    <mesh position={[0, .11, 0]} scale={[2.2, 1, 1.5]} receiveShadow><cylinderGeometry args={[1, 1, .22, 32]} /><meshStandardMaterial color="#577b59" roughness={1} /></mesh>
    <mesh position={[0, .25, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[.65, 2.05]} /><meshStandardMaterial color="#c2b58f" roughness={1} /></mesh>
    {[-.85, .85].map((z) => [-.12, 0, .12].map((x) => <mesh key={`${x}-${z}`} position={[x, .55, z]}><cylinderGeometry args={[.025, .025, .72, 5]} /><meshStandardMaterial color="#ead9b7" /></mesh>))}
    <mesh ref={ball} position={[0, .35, 0]} onClick={(event) => { event.stopPropagation(); flight.current = 0; }}><sphereGeometry args={[.16, 10, 8]} /><meshStandardMaterial color="#c9594b" roughness={.72} /></mesh>
  </>;
}

export function Landmarks({ onVisit }: { onVisit: (id: DestinationId) => void }) {
  const cricket = destinationById("cricket");
  return <group position={[cricket.x, 0, cricket.z]} onClick={(event) => { event.stopPropagation(); onVisit("cricket"); }}><CricketGround /></group>;
}
