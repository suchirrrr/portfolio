import source from "../../assets/source/layout/coastal-journey.json" with { type: "json" };

export type Point = readonly [number, number];
export const worldLayout = {
  ...source,
  roadCentreline: source.roadCentreline.map(([x, z]): Point => [x, z]),
  terrainOutline: source.terrainOutline.map(([x, z]): Point => [x, z]),
};

export function insidePolygon(x: number, z: number, outline: readonly Point[]) {
  let inside = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [xi, zi] = outline[i], [xj, zj] = outline[j];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

export function roadZAt(x: number) {
  const points = worldLayout.roadCentreline;
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, az] = points[i], [bx, bz] = points[i + 1];
    if (x <= bx) return az + (bz - az) * Math.max(0, Math.min(1, (x - ax) / (bx - ax)));
  }
  return points[points.length - 1][1];
}

export function distanceToRoad(x: number, z: number) {
  let closest = Infinity;
  for (let i = 0; i < worldLayout.roadCentreline.length - 1; i++) {
    const [ax, az] = worldLayout.roadCentreline[i], [bx, bz] = worldLayout.roadCentreline[i + 1];
    const dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    closest = Math.min(closest, Math.hypot(x - (ax + t * dx), z - (az + t * dz)));
  }
  return closest;
}

export function isDriveable(x: number, z: number) {
  if (!insidePolygon(x, z, worldLayout.terrainOutline)) return false;
  if (distanceToRoad(x, z) <= worldLayout.roadWidth / 2 + .32) return true;
  return worldLayout.driveways.some((driveway) => {
    const curbZ = roadZAt(driveway.x) + driveway.side * worldLayout.roadWidth / 2;
    const lower = Math.min(curbZ, driveway.endZ) - .18;
    const upper = Math.max(curbZ, driveway.endZ) + .18;
    return Math.abs(x - driveway.x) <= worldLayout.drivewayWidth / 2 + .15 && z >= lower && z <= upper;
  });
}

export function distanceToCoast(x: number, z: number) {
  const outline = worldLayout.terrainOutline;
  let closest = Infinity;
  for (let i = 0; i < outline.length; i++) {
    const [ax, az] = outline[i], [bx, bz] = outline[(i + 1) % outline.length];
    const dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    closest = Math.min(closest, Math.hypot(x - (ax + t * dx), z - (az + t * dz)));
  }
  return closest;
}
