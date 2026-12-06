import { destinations, type DestinationId } from "../world/destinations/registry";
import { roadZAt, worldLayout } from "../world/layout";
import { guidedRoute, guidedRouteLength, nearestRoutePoint } from "../world/guidedRoute";

export function MiniMap({ position, location, onTravel }: { position: { x: number; z: number; yaw: number }; location: string; onTravel: (id: DestinationId) => void }) {
  const { originX, originY, scale, width, height } = worldLayout.minimap;
  const mapX = (x: number) => originX + x * scale;
  const mapY = (z: number) => originY + z * scale;
  const coastline = worldLayout.terrainOutline.map(([x, z]) => `${mapX(x)},${mapY(z)}`).join(" ");
  const road = worldLayout.roadCentreline.map(([x, z]) => `${mapX(x)},${mapY(z)}`).join(" ");
  const mainRoute = guidedRoute.map(([x, z]) => `${mapX(x)},${mapY(z)}`).join(" ");
  const progress = Math.round(nearestRoutePoint(position.x, position.z).progress / guidedRouteLength * 100);
  return <aside className="v3-minimap" aria-label="Island map">
    <div className="v3-minimap-header"><span>COASTAL ROUTE</span><strong>{location}</strong></div>
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Vehicle near ${location}`}>
      <polygon points={coastline} fill="#4e7665" stroke="#d8b277" strokeWidth="1" />
      <polyline points={road} fill="none" stroke="#b8ada0" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={road} fill="none" stroke="#263743" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      {worldLayout.driveways.map((driveway) => <line key={driveway.id} x1={mapX(driveway.x)} y1={mapY(roadZAt(driveway.x))} x2={mapX(driveway.x)} y2={mapY(driveway.endZ)} stroke="#b8ada0" strokeWidth="3.5" />)}
      <polyline points={mainRoute} fill="none" stroke="#dfb574" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      {destinations.map((item) => <circle key={item.id} cx={mapX(item.x)} cy={mapY(item.z)} r="2.3" fill="#f0bd7b" />)}
      <g transform={`translate(${mapX(position.x)} ${mapY(position.z)}) rotate(${-position.yaw * 180 / Math.PI})`}><path d="M 0 -5 L 3.8 4 L 0 2 L -3.8 4 Z" fill="#91e9f3" stroke="#12313d" strokeWidth=".6" /></g>
    </svg>
    <div className="v3-route-progress"><span>FOLLOW THE AMBER LINE</span><strong>{progress}%</strong></div>
    <button type="button" className="v3-route-start" onClick={() => onTravel("welcome")}>Return to garage ↖</button>
  </aside>;
}
