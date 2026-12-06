import { Suspense, useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { Mesh, MeshStandardMaterial } from "three";
import type { RenderQuality } from "../../types/graphics";
import type { environmentFor } from "../environment/time";
import type { DestinationId } from "../destinations/registry";

type Env = ReturnType<typeof environmentFor>;
type Props = { env: Env; quality: RenderQuality; onVisit: (id: DestinationId) => void };
const paths = ["/assets/buildings/arrival-garage.glb", "/assets/roads-terrain/arrival-landscape.glb", "/assets/props/arrival-props.glb"];

function AuthoredDistrict({ env, quality, onVisit }: Props) {
  const garage = useGLTF(paths[0]).scene;
  const landscape = useGLTF(paths[1]).scene;
  const props = useGLTF(paths[2]).scene;
  const assets = useMemo(() => [garage, landscape, props].map((source) => {
    const copy = source.clone(true);
    copy.traverse((node) => {
      if (node instanceof Mesh) {
        node.castShadow = quality === "high"; node.receiveShadow = true;
        node.material = Array.isArray(node.material) ? node.material.map((material) => material.clone()) : node.material.clone();
      }
    });
    return copy;
  }), [garage, landscape, props, quality]);
  useEffect(() => () => {
    for (const asset of assets) asset.traverse((node) => {
      if (!(node instanceof Mesh)) return;
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      materials.forEach((material) => material.dispose());
    });
  }, [assets]);
  useEffect(() => {
    assets[0].traverse((node) => {
      if (!(node instanceof Mesh)) return;
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      for (const material of materials) if (material instanceof MeshStandardMaterial && /Sign|Warm/.test(material.name)) {
        material.emissiveIntensity = /Sign/.test(material.name) ? Math.max(.5, env.window * 2) : Math.max(.2, env.window);
      }
    });
  }, [assets, env.window]);
  return <>
    <primitive object={assets[1]} />
    <primitive object={assets[2]} />
    <primitive object={assets[0]} onClick={(event: { stopPropagation: () => void }) => { event.stopPropagation(); onVisit("welcome"); }} />
    <pointLight position={[-31, 2.7, 3.2]} color="#ffd2a0" intensity={Math.max(.4, env.window * 2)} distance={11} decay={2} />
    {quality !== "low" && <pointLight position={[-27, 3.2, -5.5]} color="#ffbf79" intensity={env.lamp * 1.1} distance={10} decay={2} />}
    {quality === "high" && <pointLight position={[-35, 3.2, -4.1]} color="#ffbf79" intensity={env.lamp * .85} distance={9} decay={2} />}
  </>;
}

export function ArrivalDistrict(props: Props) {
  return <Suspense fallback={null}><AuthoredDistrict {...props} /></Suspense>;
}
