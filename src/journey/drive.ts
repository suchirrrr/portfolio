import type { DriveInput } from "../vehicle/controls/useDriveInput";
import type { VehicleState } from "../vehicle/physics/drive";
import { routeEnd, routeStart } from "./route.ts";

export const journeySpawn = (): VehicleState => ({ x: 0, z: routeStart + 2, yaw: 0, speed: 0, steer: 0, wheelAngle: 0, braking: false, reversing: false });

// The original free-driving controller remains available for the archived island scene.
export function stepJourney(state: VehicleState, input: DriveInput, delta: number): VehicleState {
  const dt = Math.min(Math.max(delta, 0), 0.05);
  let speed = state.speed;
  if (input.throttle > 0) speed += (speed < 0 ? 13 : 7) * dt;
  else if (input.throttle < 0) speed -= (speed > 0 ? 13 : 6) * dt;
  else speed *= Math.exp(-2.3 * dt);
  if (input.handbrake) speed *= Math.exp(-9 * dt);
  speed = Math.max(-5, Math.min(9, speed));
  const nextZ = Math.max(routeEnd - 2, Math.min(routeStart + 3, state.z - speed * dt));
  if (nextZ === state.z && Math.abs(speed) > 0.01) speed = 0;
  return { x: 0, z: nextZ, yaw: 0, speed, steer: 0, wheelAngle: state.wheelAngle + speed * dt / .41, braking: input.handbrake || (input.throttle < 0 && state.speed > .2), reversing: speed < -.2 };
}
