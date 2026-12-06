import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, ShaderMaterial } from "three";
import type { RenderQuality } from "../../types/graphics";

const vertex = `
  varying vec3 vWorld;
  uniform float uTime;
  uniform float uMotion;
  void main() {
    vec3 p = position;
    p.z += (sin(p.x * .19 + uTime * .7) + cos(p.y * .24 - uTime * .48)) * .025 * uMotion;
    vec4 world = modelMatrix * vec4(p, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;
const fragment = `
  varying vec3 vWorld;
  uniform float uTime;
  uniform float uMotion;
  uniform vec3 uSky;
  void main() {
    float ripple = sin(vWorld.x * 1.8 + uTime * .9) * sin(vWorld.z * 1.5 - uTime * .65);
    float broad = sin(vWorld.x * .23 + vWorld.z * .31 + uTime * .22);
    float shimmer = max(0.0, ripple) * .065 * uMotion;
    vec3 deep = vec3(.105, .30, .39);
    vec3 shallow = vec3(.28, .51, .56);
    vec3 water = mix(deep, shallow, .38 + broad * .12 + shimmer);
    float distanceFog = smoothstep(30.0, 90.0, distance(vWorld, cameraPosition));
    gl_FragColor = vec4(mix(water, uSky, distanceFog), 1.0);
  }
`;

export function WaterSurface({ sky, quality }: { sky: string; quality: RenderQuality }) {
  const material = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uMotion: { value: quality === "low" ? 0 : 1 }, uSky: { value: new Color(sky) } }), []);
  useEffect(() => { uniforms.uMotion.value = quality === "low" ? 0 : 1; uniforms.uSky.value.set(sky); }, [quality, sky, uniforms]);
  useFrame((state) => { if (material.current && quality !== "low") material.current.uniforms.uTime.value = state.clock.elapsedTime; });
  return <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.48,0]}><planeGeometry args={[200,200,quality === "low" ? 1 : 48,quality === "low" ? 1 : 48]} /><shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} /></mesh>;
}
