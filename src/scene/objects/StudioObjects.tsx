import type { ReactNode } from "react";
import { Block } from "./RoomBlockout";
import type { StudioDestination } from "../../types/studio";

type InteractiveProps = {
  destination: StudioDestination;
  onNavigate: (destination: StudioDestination) => void;
  children: ReactNode;
};

function Interactive({ destination, onNavigate, children }: InteractiveProps) {
  return (
    <group
      onPointerOver={(event) => { event.stopPropagation(); document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { document.body.style.cursor = ""; }}
      onClick={(event) => { event.stopPropagation(); onNavigate(destination); }}
    >
      {children}
    </group>
  );
}

function Monitor({ x, destination, onNavigate }: { x: number; destination: StudioDestination; onNavigate: InteractiveProps["onNavigate"] }) {
  return (
    <Interactive destination={destination} onNavigate={onNavigate}>
      <Block position={[x, 2.02, -0.45]} size={[1.38, 0.84, 0.1]} color="#181d20" />
      <Block position={[x, 2.02, -0.385]} size={[1.25, 0.7, 0.015]} color={destination === "projects" ? "#718d91" : "#546f77"} metalness={0.12} />
      <Block position={[x, 1.52, -0.45]} size={[0.09, 0.18, 0.09]} color="#23272a" metalness={0.3} />
      <Block position={[x, 1.43, -0.45]} size={[0.48, 0.04, 0.28]} color="#23272a" metalness={0.3} />
    </Interactive>
  );
}

export function StudioObjects({ onNavigate }: { onNavigate: InteractiveProps["onNavigate"] }) {
  return (
    <group>
      <group position={[-0.8, 0, -1.1]}>
        <Block position={[0, 1.36, 0]} size={[3.8, 0.14, 1.8]} color="#775137" />
        {[-1.65, 1.65].flatMap((x) => [-0.68, 0.68].map((z) => (
          <Block key={`${x}-${z}`} position={[x, 0.66, z]} size={[0.12, 1.32, 0.12]} color="#292c2b" metalness={0.25} />
        )))}
        <Monitor x={-0.78} destination="projects" onNavigate={onNavigate} />
        <Monitor x={0.78} destination="resume" onNavigate={onNavigate} />
        <Block position={[-0.25, 1.45, 0.43]} size={[1.05, 0.045, 0.34]} color="#272a29" />
        <Block position={[0.65, 1.45, 0.4]} size={[0.17, 0.04, 0.28]} color="#282a29" />
        <Interactive destination="contact" onNavigate={onNavigate}>
          <Block position={[-1.55, 1.56, -0.55]} size={[0.32, 0.08, 0.32]} color="#2a2b29" />
          <Block position={[-1.55, 1.88, -0.55]} size={[0.045, 0.58, 0.045]} color="#c0a178" metalness={0.35} />
          <Block position={[-1.42, 2.15, -0.55]} size={[0.34, 0.12, 0.32]} color="#c0a178" metalness={0.25} />
          <pointLight position={[-1.42, 2.03, -0.4]} color="#f0bb7c" intensity={3.5} distance={3.5} />
        </Interactive>
      </group>

      <group position={[-0.8, 0, 1.22]}>
        <Block position={[0, 0.88, 0]} size={[0.85, 0.16, 0.74]} color="#303334" />
        <Block position={[0, 1.43, -0.36]} size={[0.86, 1.14, 0.17]} color="#343a3a" rotation={[-0.12, 0, 0]} />
        <Block position={[0, 0.42, 0]} size={[0.1, 0.7, 0.1]} color="#242727" metalness={0.3} />
        <Block position={[0, 0.1, 0]} size={[0.8, 0.08, 0.8]} color="#242727" metalness={0.3} />
      </group>

      <Interactive destination="skills" onNavigate={onNavigate}>
        <group position={[2.85, 0, -2.55]}>
          <Block position={[0, 1.55, 0]} size={[1.45, 3.1, 0.52]} color="#5c402f" />
          {[0.5, 1.45, 2.4].map((y) => <Block key={y} position={[0, y, 0.3]} size={[1.35, 0.09, 0.58]} color="#916746" />)}
          {[-0.48, -0.2, 0.08, 0.36].map((x, index) => (
            <Block key={x} position={[x, 1.84, 0.28]} size={[0.16, 0.7 + index * 0.05, 0.28]} color={index % 2 ? "#91816b" : "#36484a"} />
          ))}
        </group>
      </Interactive>

      <Interactive destination="services" onNavigate={onNavigate}>
        <group position={[1.2, 2.75, -3.31]}>
          <Block position={[0, 0, 0]} size={[1.7, 1.06, 0.08]} color="#aa9f88" />
          <Block position={[0, 0, 0.055]} size={[1.55, 0.9, 0.015]} color="#ddd8c9" />
          <Block position={[-0.2, 0.15, 0.07]} size={[0.95, 0.025, 0.018]} color="#806c5d" />
          <Block position={[-0.4, -0.14, 0.07]} size={[0.55, 0.025, 0.018]} color="#806c5d" />
        </group>
      </Interactive>

      <Interactive destination="experience" onNavigate={onNavigate}>
        <group position={[-2.9, 2.55, -3.32]}>
          <Block position={[0, 0, 0]} size={[1.08, 1.32, 0.08]} color="#97714b" />
          <Block position={[0, 0, 0.06]} size={[0.9, 1.14, 0.02]} color="#d5c9ac" />
          <Block position={[0, 0.18, 0.08]} size={[0.55, 0.06, 0.02]} color="#8b7159" />
          <Block position={[0, -0.08, 0.08]} size={[0.66, 0.04, 0.02]} color="#8b7159" />
        </group>
      </Interactive>

      <Interactive destination="about" onNavigate={onNavigate}>
        <group position={[2.45, 0, 1.55]}>
          <Block position={[0, 0.48, 0]} size={[0.85, 0.96, 0.85]} color="#47423b" />
          <mesh position={[0, 1.18, 0]} castShadow>
            <icosahedronGeometry args={[0.3, 1]} />
            <meshStandardMaterial color="#a77c58" roughness={0.72} />
          </mesh>
        </group>
      </Interactive>
    </group>
  );
}
