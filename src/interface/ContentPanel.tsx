import { useEffect, useRef } from "react";
import { coursework, experience, leadership, links, projects, skillGroups } from "../content/portfolioData";
import type { StudioDestination } from "../types/studio";
import { destinationById, type DestinationId } from "../world/destinations/registry";

const titles: Record<StudioDestination, string> = {
  projects: "Selected work",
  about: "About Suchir",
  experience: "Experience & education",
  skills: "Technical capabilities",
  services: "What I can build",
  contact: "Contact & resume",
  resume: "Resume",
};

const services = [
  { name: "Web applications", problem: "Turn a workflow or idea into a usable browser interface.", deliverable: "A responsive React and TypeScript application prototype.", evidence: "EureGuard" },
  { name: "Business dashboards", problem: "Make operational data easier to inspect and discuss.", deliverable: "A dashboard prototype with focused views and reporting flows.", evidence: "EureGuard" },
  { name: "Workflow automation", problem: "Reduce repeated manual data work.", deliverable: "A scoped Python script or repeatable data workflow.", evidence: "Research and technical internship work" },
  { name: "Databases and APIs", problem: "Give an application a clear data model and integration path.", deliverable: "Schemas, queries and a small API prototype.", evidence: "BRM Database · EureGuard" },
  { name: "AI and document tools", problem: "Find useful answers in a defined set of documents.", deliverable: "A local RAG proof of concept with retrieval and a user interface.", evidence: "Advanced RAG Assistant" },
];

type ContentPanelProps = {
  section: StudioDestination;
  destinationId?: DestinationId | null;
  onClose: () => void;
};

export function ContentPanel({ section, destinationId, onClose }: ContentPanelProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const destination = destinationId ? destinationById(destinationId) : null;
  const visibleProjects = destination?.projectTitles ? projects.filter((project) => destination.projectTitles?.includes(project.title)) : projects;

  useEffect(() => {
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "Tab") {
        const dialog = closeRef.current?.closest<HTMLElement>("[role=dialog]");
        const focusable = Array.from(dialog?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose, section]);

  return (
    <div className="v2-panel-layer" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <aside className="v2-panel" role="dialog" aria-modal="true" aria-labelledby="v2-panel-title">
        <header className="v2-panel-header">
          <p>Suchir.dev / {section}</p>
          <button type="button" ref={closeRef} onClick={onClose} aria-label="Close panel">×</button>
        </header>
        <div className="v2-panel-body">
          <h2 id="v2-panel-title">{destination?.name ?? titles[section]}</h2>
          {destination && <p className="v2-panel-lead">{destination.note}</p>}
          {destinationId === "cricket" && <p className="v2-panel-lead">Cricket is one of my interests outside software.</p>}
          {section === "projects" && (
            <div className="v2-project-list">
              {visibleProjects.map((project) => {
                const image = "images" in project && project.images ? project.images[0] : project.image;
                const diagram = project.title === "BRM Database" || project.title === "BNF2Haskell";
                return (
                  <article className="v2-project" key={project.title}>
                    <img src={image} alt={diagram ? `${project.title} architecture diagram` : `${project.title} project screenshot`} loading="lazy" />
                    <div>
                      {diagram && <p className="v2-label">Project architecture diagram</p>}
                      <p className="v2-project-kind">{project.kind}</p>
                      <p className="v2-label">{project.label}</p>
                      <h3>{project.title}</h3>
                      <p>{project.description}</p>
                      <p className="v2-detail">{project.tech.join(" · ")}</p>
                      <details><summary>Technical highlights</summary><ul>{project.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul></details>
                      {"images" in project && project.images && project.images.length > 1 && <div className="v2-project-gallery">{project.images.slice(1).map((src) => <img key={src} src={src} alt={`${project.title} additional screenshot`} loading="lazy" />)}</div>}
                      <a href={project.github} target="_blank" rel="noreferrer">View source on GitHub</a>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
          {section === "about" && (
            <div className="v2-prose">
              <p>I'm Suchir Ganesh Jaiganesh, a Computer Science student at Monash University Malaysia. I enjoy building practical software and explaining technical ideas clearly to people.</p>
              <p>My work spans AI document assistants, cloud security tools, databases, interactive software and team projects.</p>
              <h3>Education</h3>
              <p>Bachelor of Computer Science · Monash University Malaysia · Jul 2024 – Present</p>
              <p className="v2-detail">Coursework: {coursework.join(", ")}</p>
              <h3>Leadership and volunteering</h3>
              <p>MUMTEC and MIND ENGINE Expo roles appear in Experience. I have also supported junior students as a Student Mentor at Monash University Malaysia.</p>
            </div>
          )}
          {section === "experience" && (
            <div className="v2-record-list">
              <article><p className="v2-label">Jul 2024 – Present · Malaysia</p><h3>Bachelor of Computer Science</h3><strong>Monash University Malaysia</strong><p>Coursework: {coursework.join(", ")}</p></article>
              {experience.map((item) => (
                <article key={`${item.role}-${item.org}`}>
                  <p className="v2-label">{item.dates} · {item.location}</p>
                  <h3>{item.role}</h3>
                  <strong>{item.org}</strong>
                  <p>{item.copy}</p>
                </article>
              ))}
              {leadership.filter((item) => item.title === "Student Mentor").map((item) => (
                <article key={item.title}>
                  <h3>{item.title}</h3><strong>{item.org}</strong><p>{item.copy}</p>
                </article>
              ))}
            </div>
          )}
          {section === "skills" && (
            <div className="v2-record-list">
              {skillGroups.map(([name, detail]) => <article key={name}><h3>{name}</h3><p>{detail}</p></article>)}
            </div>
          )}
          {section === "services" && (
            <>
              <p className="v2-panel-lead">Areas I can help explore and build, based on the tools and projects in this portfolio.</p>
              <div className="v2-record-list">
                {services.map((item) => <article key={item.name}><h3>{item.name}</h3><p>{item.problem}</p><p><strong>Possible deliverable:</strong> {item.deliverable}</p><p className="v2-detail">Relevant work: {item.evidence}</p></article>)}
              </div>
              <a href={links.email}>Discuss a project by email</a>
            </>
          )}
          {section === "contact" && (
            <div className="v2-prose">
              <p>Have a software idea or an internship opportunity? You can reach me directly.</p>
              <a href={links.email}>Email Suchir</a>
              <a href={links.github} target="_blank" rel="noreferrer">GitHub</a>
              <a href={links.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
              <a href={links.resume} target="_blank" rel="noreferrer">View resume</a>
            </div>
          )}
          {section === "resume" && (
            <div className="v2-prose">
              <p>View my current resume in a new tab.</p>
              <a href={links.resume} target="_blank" rel="noreferrer">View resume</a>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
