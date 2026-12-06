import { SignPlane } from "../components/SignPlane";
import type { environmentFor } from "../environment/time";

export function ProjectLab({ env, onNavigate }: { env: ReturnType<typeof environmentFor>; onNavigate: () => void }) {
  return <group position={[17.5,0,-3.2]} onClick={(event) => { event.stopPropagation(); onNavigate(); }}>
    <mesh position={[0,0.18,0]} receiveShadow><boxGeometry args={[8.4,0.36,6]} /><meshStandardMaterial color="#a9a492" roughness={0.85} /></mesh>
    <mesh position={[0,2,0]} castShadow receiveShadow><boxGeometry args={[6.8,3.7,4.7]} /><meshStandardMaterial color="#293740" metalness={0.2} roughness={0.68} /></mesh>
    <mesh position={[0,3.98,0]} castShadow><boxGeometry args={[7.6,0.33,5.3]} /><meshStandardMaterial color="#bd9b71" roughness={0.72} /></mesh>
    <mesh position={[-2.35,1.78,2.37]}><boxGeometry args={[1.45,2.55,0.08]} /><meshStandardMaterial color="#5b9da9" emissive="#4d91a6" emissiveIntensity={env.window * 0.35} metalness={0.4} roughness={0.25} /></mesh>
    <mesh position={[0,1.78,2.37]}><boxGeometry args={[1.45,2.55,0.08]} /><meshStandardMaterial color="#5b9da9" emissive="#4d91a6" emissiveIntensity={env.window * 0.35} metalness={0.4} roughness={0.25} /></mesh>
    <mesh position={[2.35,1.78,2.37]}><boxGeometry args={[1.45,2.55,0.08]} /><meshStandardMaterial color="#5b9da9" emissive="#4d91a6" emissiveIntensity={env.window * 0.35} metalness={0.4} roughness={0.25} /></mesh>
    <mesh position={[0,3.1,2.42]}><boxGeometry args={[6.2,0.09,0.12]} /><meshStandardMaterial color="#edba75" emissive="#ed9e4c" emissiveIntensity={env.window} /></mesh>
    <SignPlane lines={["INNOVATION LAB", "AI  /  RESEARCH  /  PROJECTS"]} width={4.1} height={1.03} position={[0,4.68,2.22]} />
    <mesh position={[0,0.2,5.4]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[1.45,1.57,48]} /><meshBasicMaterial color="#f4c577" side={2} /></mesh>
    <pointLight position={[0,2.1,2.5]} intensity={env.window * 1.1} distance={7} color="#ffcf8f" />
  </group>;
}
