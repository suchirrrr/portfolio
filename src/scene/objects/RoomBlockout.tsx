import type { ThreeElements } from "@react-three/fiber";

type BlockProps = {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  metalness?: number;
} & Pick<ThreeElements["mesh"], "rotation">;

export function Block({ position, size, color, metalness = 0, rotation }: BlockProps) {
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={metalness ? 0.58 : 0.86} metalness={metalness} />
    </mesh>
  );
}

export function RoomBlockout() {
  return (
    <group>
      <Block position={[0, -0.14, 0]} size={[8.1, 0.28, 7]} color="#604733" />
      <Block position={[0, 2.2, -3.48]} size={[8.1, 4.4, 0.2]} color="#393c3a" />
      <Block position={[-4, 2.2, 0]} size={[0.2, 4.4, 7]} color="#303433" />
      <Block position={[0, 0.02, 3.43]} size={[8.1, 0.06, 0.12]} color="#382d27" />
      <Block position={[3.95, 0.02, 0]} size={[0.12, 0.06, 7]} color="#382d27" />
      <Block position={[0, 0.04, -3.32]} size={[8.1, 0.08, 0.12]} color="#8a674a" />
    </group>
  );
}
