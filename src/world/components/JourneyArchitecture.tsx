import { useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { Mesh, MeshStandardMaterial, type Object3D } from "three";
import type { RenderQuality } from "../../types/graphics";
import type { environmentFor } from "../environment/time";
import type { DestinationId } from "../destinations/registry";

type Props = { env: ReturnType<typeof environmentFor>; quality: RenderQuality; onVisit: (id: DestinationId) => void };
const path = (id: string) => `/assets/buildings/journey/${id}.glb`;

function instance(source: Object3D, quality: RenderQuality) {
  const copy = source.clone(true);
  copy.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    node.castShadow = quality === "high";
    node.receiveShadow = true;
    node.material = Array.isArray(node.material) ? node.material.map((material) => material.clone()) : node.material.clone();
  });
  return copy;
}

export function JourneyArchitecture({ env, quality, onVisit }: Props) {
  const studio = useGLTF(path("studio")).scene;
  const arcade = useGLTF(path("arcade")).scene;
  const business = useGLTF(path("business")).scene;
  const tower = useGLTF(path("tower")).scene;
  const university = useGLTF(path("university")).scene;
  const innovation = useGLTF(path("innovation")).scene;
  const workshop = useGLTF(path("workshop")).scene;
  const cricket = useGLTF(path("cricket")).scene;
  const models = useMemo(() => [studio, arcade, business, tower, university, innovation, workshop, cricket].map((source) => instance(source, quality)), [studio, arcade, business, tower, university, innovation, workshop, cricket, quality]);
  useEffect(() => () => models.forEach((model) => model.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    const materials = Array.isArray(node.material) ? node.material : [node.material];
    materials.forEach((material) => material.dispose());
  })), [models]);
  useEffect(() => models.forEach((model) => model.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    const materials = Array.isArray(node.material) ? node.material : [node.material];
    for (const material of materials) if (material instanceof MeshStandardMaterial && /Amber|Warm_Glass|Cool_Glass/.test(material.name)) material.emissiveIntensity = Math.max(.12, env.window * .8);
  })), [models, env.window]);
  const ids: DestinationId[] = ["studio", "arcade", "business", "tower", "university", "innovation", "workshop", "cricket"];
  return <>{models.map((model, index) => <primitive key={ids[index]} object={model} onClick={(event: { stopPropagation: () => void }) => { event.stopPropagation(); onVisit(ids[index]); }} />)}</>;
}
