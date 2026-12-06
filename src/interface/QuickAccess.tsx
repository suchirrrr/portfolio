import type { StudioDestination } from "../types/studio";

const destinations: { id: StudioDestination; label: string }[] = [
  { id: "projects", label: "Projects" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "services", label: "Services" },
  { id: "contact", label: "Contact" },
  { id: "resume", label: "Resume" },
];

type QuickAccessProps = {
  onNavigate: (destination: StudioDestination) => void;
};

export function QuickAccess({ onNavigate }: QuickAccessProps) {
  return (
    <nav className="v2-quick-access" aria-label="Quick access">
      {destinations.map(({ id, label }) => (
        <button key={id} type="button" onClick={() => onNavigate(id)}>{label}</button>
      ))}
    </nav>
  );
}
