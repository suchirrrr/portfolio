import test from "node:test";
import assert from "node:assert/strict";
import { journeySpawn, stepJourney } from "../src/journey/drive.ts";
import { nearestStop, routeEnd, routeStart, stops } from "../src/journey/route.ts";

const idle = { throttle: 0, steer: 0, handbrake: false };

test("seven portfolio stops stay ordered on one straight route", () => {
  assert.deepEqual(stops.map((stop) => stop.id), ["welcome", "about", "experience", "projects", "skills", "services", "contact"]);
  assert.ok(stops.every((stop, index) => index === 0 || stop.z < stops[index - 1].z));
  assert.ok(stops.every((stop, index) => index === 0 || stop.side !== stops[index - 1].side));
  assert.ok(stops.every((stop) => nearestStop(stop.z).id === stop.id));
});

test("forward and reverse travel cannot leave the straight road", () => {
  let car = journeySpawn();
  for (let i = 0; i < 2500; i++) car = stepJourney(car, { ...idle, throttle: 1, steer: 1 }, 1 / 60);
  assert.equal(car.z, routeEnd - 2); assert.equal(car.x, 0); assert.equal(car.yaw, 0);
  for (let i = 0; i < 3000; i++) car = stepJourney(car, { ...idle, throttle: -1, steer: -1 }, 1 / 60);
  assert.equal(car.z, routeStart + 3); assert.equal(car.x, 0);
});
