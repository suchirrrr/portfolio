import type { StudioDestination } from "../../types/studio";
import { worldLayout } from "../layout.ts";

export type DestinationId = "welcome" | "innovation" | "workshop" | "university" | "arcade" | "business" | "studio" | "cricket" | "tower";
export type Destination = {
  id: DestinationId; name: string; x: number; z: number; entranceX: number; entranceZ: number;
  section: StudioDestination; projectTitles?: readonly string[]; note: string;
  width: number; depth: number;
};

export const destinations: readonly Destination[] = [
  { id: "welcome", name: "Welcome Garage", ...worldLayout.destinationGeometry.welcome, section: "about", note: "Start at the coastal garage and get to know Suchir." },
  { id: "innovation", name: "Innovation Lab", ...worldLayout.destinationGeometry.innovation, section: "projects", note: "Explore all seven projects across AI, games, databases and software design." },
  { id: "workshop", name: "Engineering Workshop", ...worldLayout.destinationGeometry.workshop, section: "skills", projectTitles: ["BRM Database", "BNF2Haskell", "CareLog"], note: "Technical skills and the engineering projects behind them." },
  { id: "university", name: "University District", ...worldLayout.destinationGeometry.university, section: "experience", note: "Education, research and campus leadership." },
  { id: "arcade", name: "Arcade", ...worldLayout.destinationGeometry.arcade, section: "projects", projectTitles: ["Eclipse Nebula", "Flappy Birb"], note: "Games and playful experiments." },
  { id: "business", name: "Business Centre", ...worldLayout.destinationGeometry.business, section: "services", note: "Practical software services and enquiries." },
  { id: "studio", name: "Personal Studio", ...worldLayout.destinationGeometry.studio, section: "about", note: "Experience, interests and working style." },
  { id: "cricket", name: "Cricket Ground", ...worldLayout.destinationGeometry.cricket, section: "about", note: "A little space for cricket." },
  { id: "tower", name: "Communication Tower", ...worldLayout.destinationGeometry.tower, section: "contact", note: "Get in touch or view the current resume." },
] as const;

export const destinationById = (id: DestinationId) => destinations.find((destination) => destination.id === id)!;
export const destinationColliders = destinations.filter((destination) => destination.id !== "cricket").map((destination) => ({
  minX: destination.x - destination.width / 2 - (destination.id === "welcome" ? 0 : worldLayout.collisionPadding),
  maxX: destination.x + destination.width / 2 + (destination.id === "welcome" ? 0 : worldLayout.collisionPadding),
  minZ: destination.z - destination.depth / 2 - (destination.id === "welcome" ? 0 : worldLayout.collisionPadding),
  maxZ: destination.z + destination.depth / 2 + (destination.id === "welcome" ? 0 : worldLayout.collisionPadding),
}));

export function nearestDestination(x: number, z: number, radius = 3.7) {
  let nearest: Destination | null = null;
  let distance = radius;
  for (const destination of destinations) {
    const next = Math.hypot(x - destination.entranceX, z - destination.entranceZ);
    if (next < distance) { nearest = destination; distance = next; }
  }
  return nearest;
}
