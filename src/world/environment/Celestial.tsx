import { useEffect, useMemo } from "react";
import { BufferGeometry, Float32BufferAttribute } from "three";
import type { environmentFor } from "./time";
import type { RenderQuality } from "../../types/graphics";

export function Celestial({ env, quality }: { env: ReturnType<typeof environmentFor>; quality: RenderQuality }) {
  const geometry = useMemo(() => {
    const positions: number[] = [];
    const count = quality === "low" ? 35 : 90;
    for (let i = 0; i < count; i++) {
      const angle = i * 2.399963229728653;
      const radius = 25 + (i * 17 % 35);
      positions.push(Math.cos(angle) * radius, 16 + (i * 13 % 19), Math.sin(angle) * radius);
    }
    const next = new BufferGeometry(); next.setAttribute("position", new Float32BufferAttribute(positions,3)); return next;
  }, [quality]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const night = env.phase === "night";
  return <>
    {night && <>
      <mesh position={[-26,24,-33]}><sphereGeometry args={[1.8,16,12]} /><meshBasicMaterial color="#d6e7ed" fog={false} /></mesh>
      <points geometry={geometry}><pointsMaterial color="#e5f0ed" size={quality === "low" ? .2 : .28} sizeAttenuation fog={false} /></points>
    </>}
  </>;
}
