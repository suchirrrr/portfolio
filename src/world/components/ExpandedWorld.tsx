import { Suspense, useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { Mesh, MeshStandardMaterial, type Object3D } from "three";
import type { RenderQuality } from "../../types/graphics";
import type { environmentFor } from "../environment/time";
import type { DestinationId } from "../destinations/registry";

type Props = { env: ReturnType<typeof environmentFor>; quality: RenderQuality; onVisit: (id: DestinationId) => void };
const assets = {
  terrain: "/assets/roads-terrain/guided/expanded-coast.glb",
  workshop: "/assets/buildings/engineering-workshop.glb",
  university: "/assets/buildings/university-library.glb",
  innovation: "/assets/buildings/innovation-lab.glb",
};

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

function AuthoredWorld({ env, quality, onVisit }: Props) {
  const terrain = useGLTF(assets.terrain).scene;
  const workshop = useGLTF(assets.workshop).scene;
  const university = useGLTF(assets.university).scene;
  const innovation = useGLTF(assets.innovation).scene;
  const objects = useMemo(() => [terrain, workshop, university, innovation].map((source) => instance(source, quality)), [terrain, workshop, university, innovation, quality]);
  useEffect(() => () => objects.forEach((object) => object.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    const materials = Array.isArray(node.material) ? node.material : [node.material];
    materials.forEach((material) => material.dispose());
  })), [objects]);
  useEffect(() => {
    for (const object of objects) object.traverse((node) => {
      if (!(node instanceof Mesh)) return;
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      for (const material of materials) if (material instanceof MeshStandardMaterial && /Emissive|Glass/.test(material.name)) {
        material.emissiveIntensity = /Warm/.test(material.name) ? Math.max(.15, env.window * 1.2) : Math.max(.15, env.window * .75);
      }
    });
  }, [objects, env.window]);
  return <>
    <primitive object={objects[0]} />
    <primitive object={objects[1]} onClick={(event: { stopPropagation: () => void }) => { event.stopPropagation(); onVisit("workshop"); }} />
    <primitive object={objects[2]} onClick={(event: { stopPropagation: () => void }) => { event.stopPropagation(); onVisit("university"); }} />
    <primitive object={objects[3]} onClick={(event: { stopPropagation: () => void }) => { event.stopPropagation(); onVisit("innovation"); }} />
    {quality === "high" && <>
      <pointLight position={[13,3.4,-10]} color="#ffc17d" intensity={env.lamp * .7} distance={9} decay={2} />
      <pointLight position={[17,3.4,8]} color="#ffc17d" intensity={env.lamp * .7} distance={9} decay={2} />
      <pointLight position={[17.5,2.5,-.5]} color="#88c7e7" intensity={env.window * .55} distance={9} decay={2} />
    </>}
  </>;
}

export function ExpandedWorld(props: Props) {
  return <Suspense fallback={null}><AuthoredWorld {...props} /></Suspense>;
}
