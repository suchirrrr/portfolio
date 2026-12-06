import type { StudioDestination } from "../types/studio";

export type JourneyStop = { id: string; title: string; eyebrow: string; summary: string; z: number; side: -1 | 1; section: StudioDestination | null };

export const stops: readonly JourneyStop[] = [
  { id: "welcome", title: "Welcome", eyebrow: "01 / THE JOURNEY", summary: "Suchir Ganesh Jaiganesh · Software, AI and practical ideas.", z: 8, side: -1, section: "about" },
  { id: "about", title: "About", eyebrow: "02 / THE PERSON", summary: "Computer Science student at Monash University Malaysia.", z: -12, side: 1, section: "about" },
  { id: "experience", title: "Experience & education", eyebrow: "03 / THE PATH", summary: "Research, internships, teaching and student leadership.", z: -32, side: -1, section: "experience" },
  { id: "projects", title: "Projects", eyebrow: "04 / THE WORK", summary: "Seven builds across AI, security, games and databases.", z: -52, side: 1, section: "projects" },
  { id: "skills", title: "Technical skills", eyebrow: "05 / THE TOOLKIT", summary: "Python, TypeScript, React, Haskell, SQL and more.", z: -72, side: -1, section: "skills" },
  { id: "services", title: "Freelance services", eyebrow: "06 / WHAT I CAN BUILD", summary: "Web apps, data workflows and focused prototypes.", z: -92, side: 1, section: "services" },
  { id: "contact", title: "Contact & resume", eyebrow: "07 / LET'S TALK", summary: "Get in touch or view my current resume.", z: -112, side: -1, section: "contact" },
];

export const routeStart = stops[0].z;
export const routeEnd = stops[stops.length - 1].z;
export function nearestStop(z: number): JourneyStop { return stops.reduce((best, stop) => Math.abs(stop.z-z) < Math.abs(best.z-z) ? stop : best); }
export function stopById(id: string): JourneyStop | undefined { return stops.find((stop) => stop.id === id); }
