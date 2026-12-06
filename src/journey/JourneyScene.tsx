import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Color, Fog, MathUtils, Vector3, type AmbientLight, type DirectionalLight } from "three";
import type { StudioDestination } from "../types/studio";
import type { DriveInput } from "../vehicle/controls/useDriveInput";
import { useDriveInput } from "../vehicle/controls/useDriveInput";
import { RuntimeVehicle } from "../vehicle/models/RuntimeVehicle";
import { environmentFor, type TimePreset } from "../world/environment/time";
import { weatherAtmosphere, type WeatherPreset } from "../world/environment/weather";
import { WeatherEffects } from "../world/environment/WeatherEffects";
import type { RenderQuality } from "../types/graphics";
import { journeySpawn, stepJourney } from "./drive";
import { nearestStop, stopById, type JourneyStop } from "./route";
import { JourneyRoad } from "./JourneyRoad";

type Props = { activeSection: StudioDestination | null; onVisit: (id: string) => void; onNearStop: (stop: JourneyStop) => void; onSpeed: (speed: number) => void; onPosition: (position: { x: number; z: number; yaw: number }) => void; travelRequest: { id: string; nonce: number } | null; timePreset: TimePreset; weather: WeatherPreset; quality: RenderQuality; touchInput: DriveInput; resetCount: number };

export function JourneyScene({ activeSection, onVisit, onNearStop, onSpeed, onPosition, travelRequest, timePreset, weather, quality, touchInput, resetCount }: Props) {
  const { camera, scene, size, gl } = useThree();
  const input = useDriveInput(Boolean(activeSection), touchInput);
  const car = useRef(journeySpawn());
  const lastStop = useRef("");
  const reportTime = useRef(0);
  const clockTime = useRef(0);
  const scrollInput = useRef(0);
  const cameraTarget = useRef(new Vector3(0, 1, 5));
  const destination = useRef(new Vector3());
  const look = useRef(new Vector3());
  const ambient = useRef<AmbientLight>(null);
  const sun = useRef<DirectionalLight>(null);
  const color = useRef(new Color());
  const lastReset = useRef(resetCount);
  const env = environmentFor(timePreset);
  const targetEnvironment = useRef({ light: env, atmosphere: weatherAtmosphere(weather, env.sky, env.fog) });
  const reducedMotion = useRef(window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => { const light = environmentFor(timePreset); targetEnvironment.current = { light, atmosphere: weatherAtmosphere(weather, light.sky, light.fog) }; }, [timePreset, weather]);
  useEffect(() => { if (lastReset.current !== resetCount) { car.current = journeySpawn(); lastReset.current = resetCount; } }, [resetCount]);
  useEffect(() => { if (!travelRequest) return; const stop = stopById(travelRequest.id); if (stop) car.current = { ...journeySpawn(), z: stop.z + 3 }; }, [travelRequest]);
  useEffect(() => {
    const canvas = gl.domElement;
    const onWheel = (event: WheelEvent) => { if (activeSection) return; event.preventDefault(); scrollInput.current = Math.max(-1, Math.min(1, scrollInput.current + Math.sign(event.deltaY) * .5)); };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, [gl, activeSection]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, .05);
    if (!activeSection) {
      const controls = input();
      car.current = stepJourney(car.current, { ...controls, throttle: controls.throttle || (Math.abs(scrollInput.current) > .03 ? scrollInput.current : 0) }, dt);
      scrollInput.current = MathUtils.damp(scrollInput.current, 0, 2.8, dt);
    }
    const vehicle = car.current;
    const nearest = nearestStop(vehicle.z);
    if (nearest.id !== lastStop.current) { lastStop.current = nearest.id; onNearStop(nearest); }
    reportTime.current += dt;
    if (reportTime.current > .16) { onSpeed(Math.round(Math.abs(vehicle.speed) * 7)); onPosition({ x: 0, z: vehicle.z, yaw: 0 }); reportTime.current = 0; }

    // Keep the car and next sign together in frame. Panels remain HTML for comfortable reading.
    const focusZ = activeSection ? nearest.z : Math.abs(nearest.z - vehicle.z) < 8 ? nearest.z : vehicle.z - 5;
    const signX = Math.abs(nearest.z - vehicle.z) < 8 ? nearest.side * 2.3 : 0;
    destination.current.set(size.width < 700 ? 12 : 12.8, size.width < 700 ? 10.5 : 8.5, vehicle.z + (size.width < 700 ? 16 : 14));
    look.current.set(signX, 1.25, focusZ);
    const ease = reducedMotion.current ? 1 : 1 - Math.exp(-dt * 3);
    camera.position.lerp(destination.current, ease);
    cameraTarget.current.lerp(look.current, ease);
    camera.lookAt(cameraTarget.current);

    clockTime.current += dt;
    if (timePreset === "auto" && clockTime.current > 30) { const light = environmentFor(timePreset); targetEnvironment.current = { light, atmosphere: weatherAtmosphere(weather, light.sky, light.fog) }; clockTime.current = 0; }
    const { light, atmosphere } = targetEnvironment.current;
    const blend = 1 - Math.exp(-dt * 1.7);
    scene.background = (scene.background instanceof Color ? scene.background : new Color(light.sky)).lerp(atmosphere.sky, blend);
    if (scene.fog instanceof Fog) { scene.fog.color.lerp(atmosphere.fog, blend); scene.fog.near = MathUtils.lerp(scene.fog.near, atmosphere.fogNear, blend); scene.fog.far = MathUtils.lerp(scene.fog.far, atmosphere.fogFar + 30, blend); }
    if (ambient.current) { ambient.current.color.lerp(color.current.set(light.ambient), blend); ambient.current.intensity = MathUtils.lerp(ambient.current.intensity, light.ambientPower, blend); }
    if (sun.current) { sun.current.color.lerp(color.current.set(light.sun), blend); sun.current.intensity = MathUtils.lerp(sun.current.intensity, light.sunPower * atmosphere.sunFactor, blend); sun.current.position.z = vehicle.z + 10; sun.current.target.position.z = vehicle.z; sun.current.target.updateMatrixWorld(); }
  });

  return <>
    <color attach="background" args={[env.sky]} />
    <fog attach="fog" args={[env.fog, 30, 115]} />
    <ambientLight ref={ambient} color={env.ambient} intensity={env.ambientPower} />
    <directionalLight ref={sun} position={[-14, 22, 10]} color={env.sun} intensity={env.sunPower} castShadow={quality !== "low"} shadow-mapSize={quality === "high" ? [2048, 2048] : [1024, 1024]} shadow-camera-left={-25} shadow-camera-right={25} shadow-camera-top={28} shadow-camera-bottom={-28} shadow-bias={-.001} />
    <JourneyRoad onVisit={onVisit} lampPower={targetEnvironment.current.light.lamp} />
    <WeatherEffects weather={weather} quality={quality} car={car} night={env.phase === "night"} />
    <RuntimeVehicle state={car} headlightPower={env.headlight} />
  </>;
}
