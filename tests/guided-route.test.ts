import test from "node:test";
import assert from "node:assert/strict";
import { spawnVehicle, stepVehicle } from "../src/vehicle/physics/drive.ts";
import { guidedInput, guidedRoute, guidedRouteLength, nearestRoutePoint } from "../src/world/guidedRoute.ts";
import { worldLayout } from "../src/world/layout.ts";
import { destinationColliders } from "../src/world/destinations/registry.ts";

const forward = { throttle: 1, steer: 0, handbrake: false };

test("the main journey follows the authored single road", () => {
  assert.deepEqual(guidedRoute[0], worldLayout.roadCentreline[0]);
  assert.deepEqual(guidedRoute[guidedRoute.length - 1], worldLayout.roadCentreline.at(-1));
  assert.ok(guidedRouteLength > 100);
  for (const [x, z] of guidedRoute) assert.ok(nearestRoutePoint(x, z).distance < .01);
});

test("default forward driving follows the route without leaving the main road", () => {
  let vehicle = spawnVehicle(); let maxDistance = 0;
  for (let i = 0; i < 2400; i++) {
    vehicle = stepVehicle(vehicle, guidedInput(vehicle, forward), 1 / 60, destinationColliders);
    maxDistance = Math.max(maxDistance, nearestRoutePoint(vehicle.x, vehicle.z).distance);
  }
  assert.ok(maxDistance < 1.6, `drifted ${maxDistance.toFixed(2)}m from main route`);
  assert.ok(vehicle.x > 60, `only reached x=${vehicle.x.toFixed(2)}`);
  assert.ok(vehicle.speed < .01);
});

test("manual steering and reverse remain under visitor control", () => {
  const vehicle = spawnVehicle();
  assert.deepEqual(guidedInput(vehicle, { ...forward, steer: .6 }), { ...forward, steer: .6 });
  assert.deepEqual(guidedInput(vehicle, { ...forward, throttle: -1 }), { ...forward, throttle: -1 });
});
