import type { DriveInput } from "../vehicle/controls/useDriveInput";
import type { VehicleState } from "../vehicle/physics/drive";
import { worldLayout, type Point } from "./layout.ts";

export const guidedRoute: readonly Point[] = worldLayout.roadCentreline;

const lengths = guidedRoute.slice(1).map(([x, z], index) => Math.hypot(x - guidedRoute[index][0], z - guidedRoute[index][1]));
export const guidedRouteLength = lengths.reduce((total, length) => total + length, 0);

export function pointOnRoute(distance: number): Point {
  let remaining = Math.max(0, Math.min(guidedRouteLength, distance));
  for (let i = 0; i < lengths.length; i++) {
    if (remaining <= lengths[i] || i === lengths.length - 1) {
      const t = lengths[i] ? remaining / lengths[i] : 0;
      return [guidedRoute[i][0] + (guidedRoute[i + 1][0] - guidedRoute[i][0]) * t, guidedRoute[i][1] + (guidedRoute[i + 1][1] - guidedRoute[i][1]) * t];
    }
    remaining -= lengths[i];
  }
  return guidedRoute[guidedRoute.length - 1];
}

export function nearestRoutePoint(x: number, z: number) {
  let best = { distance: Infinity, progress: 0 };
  let walked = 0;
  for (let i = 0; i < lengths.length; i++) {
    const [ax, az] = guidedRoute[i], [bx, bz] = guidedRoute[i + 1];
    const dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    const distance = Math.hypot(x - (ax + dx * t), z - (az + dz * t));
    if (distance < best.distance) best = { distance, progress: walked + lengths[i] * t };
    walked += lengths[i];
  }
  return best;
}

export function guidedInput(vehicle: VehicleState, input: DriveInput): DriveInput {
  if (Math.abs(input.steer) > .08 || vehicle.speed < -.1 || input.throttle < 0) return input;
  const closest = nearestRoutePoint(vehicle.x, vehicle.z);
  if (closest.distance > worldLayout.roadWidth / 2 + .3) return input;
  if (closest.progress >= guidedRouteLength - 3.2) return { ...input, throttle: 0, handbrake: true };
  const [x, z] = pointOnRoute(closest.progress + 4.5);
  const desiredYaw = Math.atan2(-(x - vehicle.x), -(z - vehicle.z));
  const error = Math.atan2(Math.sin(desiredYaw - vehicle.yaw), Math.cos(desiredYaw - vehicle.yaw));
  return { ...input, steer: Math.max(-.75, Math.min(.75, error * 1.45)) };
}
