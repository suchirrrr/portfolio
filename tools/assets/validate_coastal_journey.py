"""Check the authored route, destination spacing and exported road asset."""
import json
import math
from pathlib import Path
import struct

from shapely.geometry import Polygon, box

ROOT = Path(__file__).resolve().parents[2]
layout = json.loads((ROOT / "assets/source/layout/coastal-journey.json").read_text())
road = layout["roadCentreline"]
destinations = layout["destinationGeometry"]
driveways = layout["driveways"]
half = layout["roadWidth"] / 2


def road_z(points, x):
    for (ax, az), (bx, bz) in zip(points, points[1:]):
        if x <= bx:
            return az + (bz - az) * max(0, min(1, (x - ax) / (bx - ax)))
    return points[-1][1]


def edge(side):
    result = []
    for i, (x, z) in enumerate(road):
        previous = road[max(0, i - 1)]
        after = road[min(len(road) - 1, i + 1)]
        dx, dz = after[0] - previous[0], after[1] - previous[1]
        length = math.hypot(dx, dz)
        result.append((x - side * dz / length * half, z + side * dx / length * half))
    return result


assert len(destinations) == len(driveways) == 9
assert all(b[0] > a[0] for a, b in zip(road, road[1:])), "Road must have one forward direction"
assert [d["x"] for d in driveways] == sorted(d["x"] for d in driveways)
assert min(b["x"] - a["x"] for a, b in zip(driveways, driveways[1:])) >= 10.5

for i, a in enumerate(destinations.values()):
    for b in list(destinations.values())[i + 1:]:
        assert math.dist((a["entranceX"], a["entranceZ"]), (b["entranceX"], b["entranceZ"])) > 11.6
        assert not box(a["x"] - a["width"] / 2, a["z"] - a["depth"] / 2, a["x"] + a["width"] / 2, a["z"] + a["depth"] / 2).intersects(
            box(b["x"] - b["width"] / 2, b["z"] - b["depth"] / 2, b["x"] + b["width"] / 2, b["z"] + b["depth"] / 2)
        )

asphalt = Polygon([*edge(-1), *reversed(edge(1))])
assert asphalt.is_valid
for driveway in driveways:
    x = driveway["x"]
    left, right = x - layout["drivewayWidth"] / 2, x + layout["drivewayWidth"] / 2
    boundary = edge(driveway["side"])
    near = [(left, road_z(boundary, left)), *[point for point in boundary if left < point[0] < right], (right, road_z(boundary, right))]
    parcel = Polygon([*near, (right, driveway["endZ"]), (left, driveway["endZ"])])
    assert parcel.is_valid and parcel.area > 0
    overlap = parcel.intersection(asphalt).area
    assert overlap < .0001, f"{driveway['id']} has {overlap:.6f} m² overlapping asphalt"
    building = destinations[driveway["id"]]
    assert (driveway["side"] > 0 and driveway["endZ"] < building["z"] - building["depth"] / 2) or (
        driveway["side"] < 0 and driveway["endZ"] > building["z"] + building["depth"] / 2
    ), f"{driveway['id']} path enters the building"

asset = (ROOT / "public/assets/roads-terrain/coastal-journey.glb").read_bytes()
assert asset[:4] == b"glTF"
size = struct.unpack_from("<I", asset, 12)[0]
document = json.loads(asset[20:20 + size])
names = [node.get("name", "") for node in document["nodes"]]
assert sum("Road_Asphalt_Continuous" in name for name in names) == 1
assert sum("Journey_Driveway_" in name for name in names) == 9
assert not any("arrival_link" in name.lower() or "oval" in name.lower() or "junction" in name.lower() for name in names)
for identifier in destinations:
    if identifier == "welcome":
        continue
    assert (ROOT / f"public/assets/buildings/journey/{identifier}.glb").is_file()
print("Validated one continuous road, nine non-overlapping driveways, separated destinations and all building assets.")
