import { Suspense, useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { Mesh, MeshStandardMaterial, type Object3D } from "three";
import type { RenderQuality } from "../../types/graphics";
import type { environmentFor } from "../environment/time";
import { destinationById, type DestinationId } from "../destinations/registry";
import { JourneyArchitecture } from "./JourneyArchitecture";

type Env = ReturnType<typeof environmentFor>;
type Props = { env: Env; quality: RenderQuality; onVisit: (id: DestinationId) => void };

function cloneModel(source: Object3D, quality: RenderQuality, building: boolean) {
  const copy = source.clone(true);
  copy.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    node.castShadow = building && quality === "high";
    node.receiveShadow = true;
    node.material = Array.isArray(node.material) ? node.material.map((material) => material.clone()) : node.material.clone();
  });
  return copy;
}

function AuthoredWorld({ env, quality, onVisit }: Props) {
  const paths = [
    "/assets/roads-terrain/coastal-journey.glb",
    "/assets/buildings/arrival-garage.glb",
    "/assets/buildings/university-library.glb",
    "/assets/buildings/innovation-lab.glb",
    "/assets/buildings/engineering-workshop.glb",
  ];
  const terrain = useGLTF(paths[0]).scene;
  const garage = useGLTF(paths[1]).scene;
  const university = useGLTF(paths[2]).scene;
  const innovation = useGLTF(paths[3]).scene;
  const workshop = useGLTF(paths[4]).scene;
  const objects = useMemo(() => [terrain, garage, university, innovation, workshop].map((source, index) => cloneModel(source, quality, index > 0)), [terrain, garage, university, innovation, workshop, quality]);
  useEffect(() => () => objects.forEach((object) => object.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    const materials = Array.isArray(node.material) ? node.material : [node.material];
    materials.forEach((material) => material.dispose());
  })), [objects]);
  useEffect(() => {
    objects.slice(1).forEach((object) => object.traverse((node) => {
      if (!(node instanceof Mesh)) return;
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      for (const material of materials) if (material instanceof MeshStandardMaterial && /Sign|Warm|Glass|Cool/.test(material.name)) {
        material.emissiveIntensity = /Sign/.test(material.name) ? Math.max(.45, env.window * 1.7) : Math.max(.1, env.window * .9);
      }
    }));
  }, [objects, env.window]);
  const placement = [
    { id: "welcome" as const, model: objects[1], old: [-31, 6], yaw: 0 },
    { id: "university" as const, model: objects[2], old: [4.2, 12.6], yaw: 0 },
    { id: "innovation" as const, model: objects[3], old: [17.5, -3.2], yaw: Math.PI },
    { id: "workshop" as const, model: objects[4], old: [-5.2, -12.5], yaw: Math.PI },
  ];
  return <>
    <primitive object={objects[0]} />
    {placement.map(({ id, model, old, yaw }) => {
      const destination = destinationById(id);
      return <group key={id} position={[destination.x, 0, destination.z]} rotation={[0, yaw, 0]} onClick={(event) => { event.stopPropagation(); onVisit(id); }}>
        <primitive object={model} position={[-old[0], 0, -old[1]]} />
      </group>;
    })}
    <JourneyArchitecture env={env} quality={quality} onVisit={onVisit} />
    <pointLight position={[-31, 2.7, 3.2]} color="#ffd2a0" intensity={Math.max(.35, env.window * 2)} distance={11} decay={2} />
    {quality !== "low" && <pointLight position={[-25, 3.2, -4.8]} color="#ffbf79" intensity={env.lamp * 1.1} distance={11} decay={2} />}
    {quality === "high" && <><pointLight position={[-1, 2.9, -3.5]} color="#8fc7de" intensity={env.window * .7} distance={9} decay={2} /><pointLight position={[9, 3, 3.6]} color="#ffc17d" intensity={env.window * .6} distance={9} decay={2} /></>}
  </>;
}

export function CoastalJourneyWorld(props: Props) { return <Suspense fallback={null}><AuthoredWorld {...props} /></Suspense>; }
