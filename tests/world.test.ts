import test from "node:test";
import assert from "node:assert/strict";
import { spawnVehicle, stepVehicle } from "../src/vehicle/physics/drive.ts";
import { destinationById, destinationColliders, destinations, nearestDestination } from "../src/world/destinations/registry.ts";
import { environmentFor, localTimePhase } from "../src/world/environment/time.ts";
import { weatherAtmosphere } from "../src/world/environment/weather.ts";
import { distanceToCoast, isDriveable, roadZAt, worldLayout } from "../src/world/layout.ts";

const idle = { throttle: 0, steer: 0, handbrake: false };
const atHour = (hour: number) => new Date(2026, 11, 6, hour, 0, 0);

test("vehicle accelerates, brakes, reverses and resets", () => {
  let state = spawnVehicle();
  for (let i = 0; i < 60; i++) state = stepVehicle(state, { ...idle, throttle: 1 }, 1 / 60);
  assert.ok(state.speed > 0);
  const moving = state.speed;
  for (let i = 0; i < 30; i++) state = stepVehicle(state, { ...idle, throttle: -1 }, 1 / 60);
  assert.ok(state.speed < moving);
  for (let i = 0; i < 120; i++) state = stepVehicle(state, { ...idle, throttle: -1 }, 1 / 60);
  assert.ok(state.speed < 0);
  assert.equal(state.reversing, true);
  assert.deepEqual(spawnVehicle(), { ...worldLayout.spawn, speed: 0, steer: 0, wheelAngle: 0, braking: false, reversing: false });
});

test("building and coastline bounds stop the car", () => {
  const building = destinationById("innovation");
  const start = { ...spawnVehicle(), x: building.x, z: building.z, yaw: -Math.PI / 2, speed: 4 };
  const intoBuilding = stepVehicle(start, idle, .05, destinationColliders);
  assert.equal(intoBuilding.x, start.x);
  assert.equal(intoBuilding.speed, 0);
  const coast = stepVehicle({ ...spawnVehicle(), x: 71.9, z: 0, yaw: -Math.PI / 2, speed: 4 }, idle, .05, destinationColliders);
  assert.equal(coast.x, 71.9);
});

test("single arrival road spans the world and garage stays outside the driving lane", () => {
  assert.ok(isDriveable(worldLayout.spawn.x, worldLayout.spawn.z));
  for (const [x, z] of worldLayout.roadCentreline) assert.ok(isDriveable(x, z), `road point ${x}, ${z} is on land`);
  const welcome = destinationById("welcome");
  assert.ok(welcome.z - welcome.depth / 2 > worldLayout.spawn.z);
  assert.ok(nearestDestination(welcome.entranceX, welcome.entranceZ)?.id === "welcome");
});

test("one road, nine short driveways and destination entrances share the new coastline", () => {
  const road = worldLayout.roadCentreline;
  for (const [x, z] of road) assert.ok(isDriveable(x, z), `road point ${x}, ${z} stays on land`);
  for (let i=1;i<road.length;i++) for (const t of [.25,.5,.75]) {
    const x=road[i-1][0]+(road[i][0]-road[i-1][0])*t;
    const z=road[i-1][1]+(road[i][1]-road[i-1][1])*t;
    assert.ok(isDriveable(x,z),`road segment ${i} stays on drivable terrain`);
  }
  assert.equal(worldLayout.driveways.length, 9);
  assert.equal(isDriveable(25.5, -9), false);
  assert.equal(isDriveable(0, 0), true);
  assert.equal(destinations.length, 9);
  const [shoreX, shoreZ] = worldLayout.terrainOutline[0];
  assert.equal(distanceToCoast(shoreX, shoreZ), 0);
  assert.ok(distanceToCoast(0,0) > 5);
});

test("destination proximity and project mapping are stable", () => {
  const lab = destinationById("innovation");
  assert.equal(nearestDestination(lab.entranceX, lab.entranceZ)?.id, "innovation");
  assert.equal(lab.section, "projects");
  assert.equal(lab.projectTitles, undefined);
  assert.equal(nearestDestination(0, 0, 1), null);
  for (let i = 0; i < destinations.length; i++) for (let j = i + 1; j < destinations.length; j++) {
    const a = destinations[i], b = destinations[j];
    assert.ok(Math.hypot(a.entranceX - b.entranceX, a.entranceZ - b.entranceZ) > 11.6, `${a.id} and ${b.id} cannot share the E prompt`);
  }
  for (const destination of destinations) {
    assert.ok(isDriveable(destination.entranceX, destination.entranceZ), `${destination.id} entrance is on driveable land`);
    assert.ok(!destinationColliders.some((box) => destination.entranceX > box.minX && destination.entranceX < box.maxX && destination.entranceZ > box.minZ && destination.entranceZ < box.maxZ), `${destination.id} fast travel does not spawn inside a building`);
    const parked = destination.id === "welcome" ? spawnVehicle() : { ...spawnVehicle(), x: destination.x, z: roadZAt(destination.x) };
    const moving = stepVehicle(parked, { ...idle, throttle: 1 }, 1 / 60, destinationColliders);
    assert.ok(moving.x > parked.x, `${destination.id} return position can drive forward`);
  }
});

test("local-time phases and manual overrides are deterministic", () => {
  assert.equal(localTimePhase(atHour(2)).from, "night");
  assert.equal(localTimePhase(atHour(9)).from, "day");
  assert.equal(localTimePhase(atHour(17)).to, "sunset");
  assert.equal(environmentFor("night").phase, "night");
  assert.ok(environmentFor("night").lamp > environmentFor("day").lamp);
});

test("fog weather reduces view distance", () => {
  const clear = weatherAtmosphere("clear", "#86afbf", "#bdd0c8");
  const fog = weatherAtmosphere("fog", "#86afbf", "#bdd0c8");
  assert.ok(fog.fogFar < clear.fogFar);
});
