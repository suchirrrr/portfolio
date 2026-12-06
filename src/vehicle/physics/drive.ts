import { MathUtils } from "three";
import type { DriveInput } from "../controls/useDriveInput";
import { isDriveable, worldLayout } from "../../world/layout.ts";

export type VehicleState = { x: number; z: number; yaw: number; speed: number; steer: number; wheelAngle: number; braking: boolean; reversing: boolean };
export type CollisionBox = { minX: number; maxX: number; minZ: number; maxZ: number };
export const spawnVehicle = (): VehicleState => ({ ...worldLayout.spawn, speed: 0, steer: 0, wheelAngle: 0, braking: false, reversing: false });

export function stepVehicle(state: VehicleState, input: DriveInput, delta: number, obstacles: readonly CollisionBox[] = []): VehicleState {
  const dt = Math.min(delta, 0.05);
  const targetSteer = input.steer * (0.48 - Math.min(Math.abs(state.speed) / 30, 0.26));
  const steer = MathUtils.damp(state.steer, targetSteer, 9, dt);
  let speed = state.speed;
  if (input.throttle > 0) speed += (speed < 0 ? 13 : 6.5) * dt;
  else if (input.throttle < 0) speed -= (speed > 0 ? 14 : 5) * dt;
  else speed = MathUtils.damp(speed, 0, input.handbrake ? 8 : 1.5, dt);
  if (input.handbrake) speed = MathUtils.damp(speed, 0, 7, dt);
  speed = MathUtils.clamp(speed, -4.8, 10.5);
  const yaw = state.yaw + (speed / 2.35) * Math.tan(steer) * dt;
  const x = state.x - Math.sin(yaw) * speed * dt;
  const z = state.z - Math.cos(yaw) * speed * dt;
  const buildingCollision = obstacles.some((box) => x > box.minX && x < box.maxX && z > box.minZ && z < box.maxZ);
  const blocked = !isDriveable(x, z) || buildingCollision;
  return { x: blocked ? state.x : x, z: blocked ? state.z : z, yaw, speed: blocked ? 0 : speed, steer, wheelAngle: state.wheelAngle + speed * dt / 0.41, braking: input.handbrake || (input.throttle < 0 && state.speed > 0.2), reversing: speed < -0.2 };
}
