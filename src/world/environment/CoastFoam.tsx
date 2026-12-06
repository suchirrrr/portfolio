import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferGeometry, Float32BufferAttribute, ShaderMaterial } from "three";
import type { RenderQuality } from "../../types/graphics";
import { worldLayout, type Point } from "../layout";

const vertex = `
  varying vec2 vUv;
  uniform float uTime;
  void main() {
    vUv = uv;
    vec3 p = position;
    p.y += sin(uv.x * 8.0 - uTime * 1.2) * .012;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;
const fragment = `
  varying vec2 vUv;
  uniform float uTime;
  void main() {
    float pattern = sin(vUv.x * 11.0 - uTime * 1.8 + vUv.y * 7.0);
    float edge = smoothstep(0.0, .22, vUv.y) * (1.0 - smoothstep(.7, 1.0, vUv.y));
    float alpha = (.12 + max(0.0, pattern) * .28) * edge;
    gl_FragColor = vec4(.82, .94, .91, alpha);
  }
`;

function ribbon(outline: readonly Point[]) {
  const geometry = new BufferGeometry();
  const positions: number[] = [], uvs: number[] = [], indices: number[] = [];
  const signed = outline.reduce((sum, [x,z], i) => { const [nx,nz] = outline[(i+1)%outline.length]; return sum + x*nz - nx*z; }, 0);
  let distance = 0;
  for (let i=0;i<outline.length;i++) {
    const [x,z]=outline[i], [nx,nz]=outline[(i+1)%outline.length];
    const dx=nx-x, dz=nz-z, length=Math.hypot(dx,dz) || 1;
    const ox=(signed>0 ? dz : -dz)/length, oz=(signed>0 ? -dx : dx)/length;
    const start=positions.length/3;
    for (const [px,pz,u] of [[x,z,distance],[nx,nz,distance+length]] as const) {
      positions.push(px+ox*.08,-.455,pz+oz*.08, px+ox*.57,-.455,pz+oz*.57);
      uvs.push(u*.12,0,u*.12,1);
    }
    indices.push(start,start+1,start+2,start+1,start+3,start+2);
    distance+=length;
  }
  geometry.setAttribute("position",new Float32BufferAttribute(positions,3));
  geometry.setAttribute("uv",new Float32BufferAttribute(uvs,2));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  return geometry;
}

export function CoastFoam({ quality }: { quality: RenderQuality }) {
  const material = useRef<ShaderMaterial>(null);
  const geometries = useMemo(() => [ribbon(worldLayout.terrainOutline)], []);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  useEffect(() => () => geometries.forEach((geometry) => geometry.dispose()), [geometries]);
  useFrame((state) => { if (material.current) material.current.uniforms.uTime.value = state.clock.elapsedTime; });
  if (quality === "low") return null;
  return <>
    {geometries.map((geometry,index) => <mesh key={index} geometry={geometry} renderOrder={2}><shaderMaterial ref={index === 0 ? material : undefined} uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} transparent depthWrite={false} side={2} /></mesh>)}
  </>;
}
