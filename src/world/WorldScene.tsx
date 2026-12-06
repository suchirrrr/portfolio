import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Color, Fog, MathUtils, Vector3, type AmbientLight, type DirectionalLight } from "three";
import type { StudioDestination } from "../types/studio";
import type { DriveInput } from "../vehicle/controls/useDriveInput";
import { useDriveInput } from "../vehicle/controls/useDriveInput";
import { spawnVehicle, stepVehicle } from "../vehicle/physics/drive";
import { RuntimeVehicle } from "../vehicle/models/RuntimeVehicle";
import { CoastalJourneyWorld } from "./components/CoastalJourneyWorld";
import { Landmarks } from "./destinations/Landmarks";
import { destinationById, destinationColliders, nearestDestination, type Destination, type DestinationId } from "./destinations/registry";
import { environmentFor, type TimePreset } from "./environment/time";
import { weatherAtmosphere, type WeatherPreset } from "./environment/weather";
import { WeatherEffects } from "./environment/WeatherEffects";
import { Celestial } from "./environment/Celestial";
import { WaterSurface } from "./environment/WaterSurface";
import { CoastFoam } from "./environment/CoastFoam";
import { guidedInput } from "./guidedRoute";
import { roadZAt } from "./layout";
import type { RenderQuality } from "../types/graphics";

type Props = { activeSection: StudioDestination | null; activeDestination: DestinationId | null; onVisit: (id: DestinationId) => void; onNearDestination: (value: Destination | null) => void; onSpeed: (value: number) => void; onPosition: (value: { x: number; z: number; yaw: number }) => void; travelRequest: { id: DestinationId; nonce: number } | null; timePreset: TimePreset; weather: WeatherPreset; quality: RenderQuality; touchInput: DriveInput; resetCount: number; introActive: boolean };
const lookAt = new Vector3();
const cameraDestination = new Vector3();
const sunDestination = new Vector3();
const tempColor = new Color();

export function WorldScene({ activeSection, activeDestination, onVisit, onNearDestination, onSpeed, onPosition, travelRequest, timePreset, weather, quality, touchInput, resetCount, introActive }: Props) {
  const { camera, scene, size } = useThree();
  const input = useDriveInput(Boolean(activeSection), touchInput);
  const car = useRef(spawnVehicle());
  const near = useRef<DestinationId | null>(null);
  const report = useRef(0);
  const lastReported = useRef({ x: -31, z: -0.7, yaw: -Math.PI / 2 });
  const timeSample = useRef(0);
  const ambient = useRef<AmbientLight>(null);
  const sun = useRef<DirectionalLight>(null);
  const fog = useRef(new Color());
  const cameraTarget = useRef(new Vector3(-31, 1, 2));
  const lastReset = useRef(resetCount);
  const env = environmentFor(timePreset);
  const environmentTarget = useRef({ light: env, atmosphere: weatherAtmosphere(weather, env.sky, env.fog) });
  const reducedMotion = useRef(window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => { const light = environmentFor(timePreset); environmentTarget.current = { light, atmosphere: weatherAtmosphere(weather, light.sky, light.fog) }; }, [timePreset, weather]);

  useEffect(() => { if (resetCount !== lastReset.current) { car.current = spawnVehicle(); lastReset.current = resetCount; } }, [resetCount]);
  useEffect(() => {
    if (!travelRequest) return;
    const target = destinationById(travelRequest.id);
    car.current = travelRequest.id === "welcome"
      ? spawnVehicle()
      : { ...spawnVehicle(), x: target.x, z: roadZAt(target.x) };
  }, [travelRequest]);
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!activeSection) car.current = stepVehicle(car.current, guidedInput(car.current, input()), dt, destinationColliders);
    const vehicle = car.current;
    const close = nearestDestination(vehicle.x, vehicle.z, 5.8);
    if ((close?.id ?? null) !== near.current) { near.current = close?.id ?? null; onNearDestination(close); }
    report.current += dt;
    if (report.current > 0.18) {
      onSpeed(Math.round(Math.abs(vehicle.speed) * 7));
      if (Math.hypot(vehicle.x - lastReported.current.x, vehicle.z - lastReported.current.z) > .04 || Math.abs(vehicle.yaw - lastReported.current.yaw) > .015) { onPosition({ x: vehicle.x, z: vehicle.z, yaw: vehicle.yaw }); lastReported.current = { x: vehicle.x, z: vehicle.z, yaw: vehicle.yaw }; }
      report.current = 0;
    }

    if (activeDestination || activeSection === "projects") {
      const destination = destinationById(activeDestination ?? "innovation");
      if (destination.id === "welcome") {
        cameraDestination.set(-22.5, 6.4, -5.8);
        lookAt.set(-31, 1.7, 5);
      } else {
        cameraDestination.set(destination.x + 6.5, 7.5, destination.z + 8.5);
        lookAt.set(destination.x, 1.4, destination.z);
      }
    } else if (introActive) {
      cameraDestination.set(size.width < 700 ? -26 : -23, size.width < 700 ? 7.5 : 9, size.width < 700 ? -10 : -11);
      lookAt.set(-31, 1.35, 2.5);
    } else {
      const behind = size.width < 700 ? 14 : 12.5;
      cameraDestination.set(vehicle.x + Math.sin(vehicle.yaw) * behind + 2.4, size.width < 700 ? 10.8 : 9.6, vehicle.z + Math.cos(vehicle.yaw) * behind + 2.6);
      lookAt.set(vehicle.x - Math.sin(vehicle.yaw) * 3.8, 0.35, vehicle.z - Math.cos(vehicle.yaw) * 3.8);
    }
    const easing = reducedMotion.current ? 1 : 1 - Math.exp(-Math.min(4 * dt, 0.25));
    camera.position.lerp(cameraDestination, easing);
    cameraTarget.current.lerp(lookAt, easing);
    camera.lookAt(cameraTarget.current);

    timeSample.current += dt;
    if (timePreset === "auto" && timeSample.current > 30) { const light = environmentFor(timePreset); environmentTarget.current = { light, atmosphere: weatherAtmosphere(weather, light.sky, light.fog) }; timeSample.current = 0; }
    const { light: target, atmosphere } = environmentTarget.current;
    const blend = 1 - Math.exp(-dt * 1.7);
    scene.background = (scene.background instanceof Color ? scene.background : new Color(target.sky)).lerp(atmosphere.sky, blend);
    if (scene.fog instanceof Fog) { scene.fog.color.lerp(atmosphere.fog, blend); scene.fog.near = MathUtils.lerp(scene.fog.near, atmosphere.fogNear, blend); scene.fog.far = MathUtils.lerp(scene.fog.far, atmosphere.fogFar, blend); }
    if (ambient.current) { ambient.current.color.lerp(tempColor.set(target.ambient), blend); ambient.current.intensity = MathUtils.lerp(ambient.current.intensity, target.ambientPower, blend); }
    if (sun.current) { sun.current.color.lerp(tempColor.set(target.sun), blend); sun.current.intensity = MathUtils.lerp(sun.current.intensity, target.sunPower * atmosphere.sunFactor, blend); const targetY = target.phase === "day" ? 20 : target.phase === "night" ? 16 : 8; sun.current.position.lerp(sunDestination.set(vehicle.x - 11,targetY,vehicle.z + 9), blend * .3); sun.current.target.position.set(vehicle.x, 0, vehicle.z); sun.current.target.updateMatrixWorld(); }
  });

  return <>
    <color attach="background" args={[env.sky]} />
    <fog attach="fog" args={[fog.current.set(env.fog), 30, 85]} />
    <ambientLight ref={ambient} color={env.ambient} intensity={env.ambientPower} />
    <directionalLight ref={sun} position={[-11, 20, 9]} color={env.sun} intensity={env.sunPower} castShadow={quality !== "low"} shadow-mapSize={quality === "high" ? [2048, 2048] : [1024,1024]} shadow-camera-left={-48} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} shadow-bias={-0.001} />
    <WaterSurface sky={env.sky} quality={quality} />
    <CoastFoam quality={quality} />
    <CoastalJourneyWorld env={env} quality={quality} onVisit={onVisit} />
    <WeatherEffects weather={weather} quality={quality} car={car} night={env.phase === "night"} />
    <Celestial env={env} quality={quality} />
    <Landmarks onVisit={onVisit} />
    <RuntimeVehicle state={car} headlightPower={env.headlight} />
  </>;
}
