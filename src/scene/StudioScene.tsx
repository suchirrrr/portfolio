import { useEffect, useRef } from "react";
import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { Vector3 } from "three";
import { RoomBlockout } from "./objects/RoomBlockout";
import { StudioObjects } from "./objects/StudioObjects";
import type { StudioDestination } from "../types/studio";

type StudioSceneProps = {
  activeSection: StudioDestination | null;
  onNavigate: (destination: StudioDestination) => void;
};

const homeTarget = new Vector3(0, 1.4, 0);
const monitorPosition = new Vector3(2.5, 3.1, 3.8);
const monitorTarget = new Vector3(-1.5, 1.95, -1.55);

export function StudioScene({ activeSection, onNavigate }: StudioSceneProps) {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const homePosition = size.width < 900 ? new Vector3(13.5, 10.2, 13.5) : new Vector3(9.2, 7.4, 9.4);
  const controlsRef = useRef<React.ElementRef<typeof OrbitControls>>(null);
  const movement = useRef<{ position: Vector3; target: Vector3 } | null>(null);
  const previousView = useRef<{ position: Vector3; target: Vector3 } | null>(null);
  const wasProjects = useRef(false);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    if (activeSection === "projects" && !wasProjects.current) {
      previousView.current = { position: camera.position.clone(), target: controls.target.clone() };
      movement.current = { position: monitorPosition, target: monitorTarget };
      wasProjects.current = true;
    } else if (activeSection !== "projects" && wasProjects.current) {
      movement.current = previousView.current ?? { position: homePosition, target: homeTarget };
      wasProjects.current = false;
    }
  }, [activeSection, camera]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    const destination = movement.current;
    if (!controls || !destination) return;
    const easing = 1 - Math.exp(-4 * delta);
    camera.position.lerp(destination.position, easing);
    controls.target.lerp(destination.target, easing);
    controls.update();
    if (camera.position.distanceTo(destination.position) < 0.025 && controls.target.distanceTo(destination.target) < 0.025) {
      movement.current = null;
    }
  });

  return (
    <>
      <color attach="background" args={["#171b1b"]} />
      <ambientLight intensity={0.8} color="#dfd9cc" />
      <directionalLight position={[2, 8, 5]} intensity={2.5} color="#f5dbb4" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-7} />
      <pointLight position={[-2, 3.6, 1]} color="#e9b981" intensity={3} distance={8} />
      <pointLight position={[-1, 2.2, -1.1]} color="#7193a5" intensity={1.4} distance={3} />
      <RoomBlockout />
      <StudioObjects onNavigate={onNavigate} />
      <OrbitControls
        ref={controlsRef}
        makeDefault
        target={[0, 1.4, 0]}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={5.5}
        maxDistance={26}
        minPolarAngle={0.48}
        maxPolarAngle={1.35}
        minAzimuthAngle={-0.15}
        maxAzimuthAngle={1.65}
        onStart={() => { movement.current = null; }}
      />
    </>
  );
}
