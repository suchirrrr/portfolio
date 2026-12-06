export function StreetLamp({ x, z, intensity, actualLight }: { x: number; z: number; intensity: number; actualLight: boolean }) {
  return <group position={[x,0,z]}>
    <mesh position={[0,1.85,0]} castShadow><cylinderGeometry args={[0.045,0.08,3.7,8]} /><meshStandardMaterial color="#3a4142" metalness={0.55} roughness={0.5} /></mesh>
    <mesh position={[0,3.7,0]}><cylinderGeometry args={[0.38,0.28,0.15,8]} /><meshStandardMaterial color="#414745" metalness={0.4} /></mesh>
    <mesh position={[0,3.58,0]}><sphereGeometry args={[0.19,10,8]} /><meshStandardMaterial color="#f9d8a0" emissive="#ffc16e" emissiveIntensity={intensity} /></mesh>
    {actualLight && <pointLight position={[0,3.5,0]} color="#ffc27b" intensity={intensity * 0.85} distance={8} decay={2} />}
  </group>;
}
