import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Award,
  BrainCircuit,
  CloudCog,
  Code2,
  GraduationCap,
  Github,
  Handshake,
  Linkedin,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { links, techStack, heroStats, projects, experience, leadership, coursework, skillGroups } from "./portfolioData";

function App() {
  return (
    <main className="min-h-screen overflow-hidden bg-ink text-slate-100">
      <div className="fixed inset-0 -z-10 bg-grid" />
      <div className="glow glow-one" />
      <div className="glow glow-two" />
      <Navbar />
      <Hero />
      <TechMarquee />
      <Projects />
      <Experience />
      <EducationLeadership />
      <Skills />
      <About />
      <Contact />
      <Footer />
    </main>
  );
}

function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-ink/72 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
        <a href="#top" className="font-display text-lg font-semibold tracking-wide">
          Suchir<span className="text-sky-300">.dev</span>
        </a>
        <div className="hidden items-center gap-7 text-sm text-slate-300 md:flex">
          <a href="#projects">Projects</a>
          <a href="#experience">Experience</a>
          <a href="#skills">Skills</a>
          <a href="#contact">Contact</a>
        </div>
        <a className="icon-link" href={links.github} target="_blank" rel="noreferrer" aria-label="GitHub">
          <Github size={18} />
        </a>
      </nav>
    </header>
  );
}

function Hero() {
  const pinnedProjects = projects.slice(0, 4);

  return (
    <section id="top" className="hero-section mx-auto grid min-h-[88vh] max-w-7xl items-center gap-8 px-5 py-12 md:grid-cols-[0.84fr_1.16fr] lg:grid-cols-[0.9fr_1.1fr]">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-100">
          <Sparkles size={16} />
          Software portfolio / AI systems / Monash CS
        </div>
        <h1 className="hero-title font-display text-5xl font-bold leading-[0.95] text-white md:text-5xl lg:text-7xl">
          Suchir builds systems.
        </h1>
        <p className="mt-5 max-w-2xl font-display text-2xl font-semibold leading-tight text-cyan-100 md:text-2xl lg:text-4xl">
          AI tools, security dashboards, data systems and practical software.
        </p>
        <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 lg:text-lg lg:leading-8">
          I am Suchir Ganesh Jaiganesh, a Computer Science student at Monash University Malaysia building real projects across RAG, cloud security, databases, games and software engineering.
        </p>
        <div className="mt-7 grid max-w-2xl gap-3 sm:grid-cols-3 md:grid-cols-1 lg:grid-cols-3">
          {heroStats.map(([value, label]) => (
            <div className="metric-tile" key={label}>
              <p>{value}</p>
              <span>{label}</span>
            </div>
          ))}
        </div>
        <div className="mt-7 flex flex-wrap gap-3">
          <a className="primary-button" href="#projects">View Projects</a>
          <a className="secondary-button" href={links.resume} target="_blank" rel="noreferrer">
            <ArrowUpRight size={18} />
            View Resume
          </a>
          <a className="secondary-button" href={links.github} target="_blank" rel="noreferrer">
            <Github size={18} />
            GitHub
          </a>
          <a className="secondary-button" href={links.linkedin} target="_blank" rel="noreferrer">
            <Linkedin size={18} />
            LinkedIn
          </a>
        </div>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.7 }}
        className="lab-window"
      >
        <div className="lab-topbar">
          <div className="flex gap-2">
            <span />
            <span />
            <span />
          </div>
          <p>suchir.dev / project-lab</p>
        </div>
        <div className="lab-command">
          <span>suchir@portfolio</span>
          <p>showcase --best-builds --proof-first</p>
        </div>
        <div className="lab-grid">
          {pinnedProjects.map((project, index) => {
            const image = "images" in project && project.images ? project.images[0] : project.image;

            return (
              <a className="lab-project" href={project.github} target="_blank" rel="noreferrer" key={project.title}>
                <img src={image} alt={`${project.title} preview`} />
                <div>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <strong>{project.title}</strong>
                  <p>{project.tech.slice(0, 3).join(" / ")}</p>
                </div>
              </a>
            );
          })}
        </div>
        <div className="lab-footer">
          <div>
            <span>Current focus</span>
            <p>RAG · Cloud security · Full-stack software</p>
          </div>
          <div>
            <span>Signal</span>
            <p>Projects first, resume one click away</p>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

function TechMarquee() {
  const items = [...techStack, ...techStack];
  return (
    <section className="border-y border-white/10 bg-white/[0.025] py-5">
      <div className="flex animate-marquee gap-3 whitespace-nowrap">
        {items.map((tech, index) => (
          <span key={`${tech}-${index}`} className="tech-pill">
            {tech}
          </span>
        ))}
      </div>
    </section>
  );
}

function Projects() {
  return (
    <section id="projects" className="mx-auto max-w-7xl px-5 py-24">
      <SectionHeading
        eyebrow="Featured Projects"
        title="Practical systems, not just portfolio tiles."
        copy="Seven projects across AI, cloud security, healthcare software, databases, language tools and interactive games."
      />
      <div className="mt-12 grid gap-6">
        {projects.map((project, index) => (
          <ProjectCard key={project.title} project={project} index={index} />
        ))}
      </div>
    </section>
  );
}

function ProjectCard({ project, index }: { project: (typeof projects)[number]; index: number }) {
  return (
    <motion.article
      whileHover={{ y: -6, rotateX: 1, rotateY: -1 }}
      className={project.featured ? "project-card featured-project" : "project-card md:grid-cols-[0.95fr_1.05fr]"}
    >
      <div className="flex h-full flex-col justify-between gap-7">
        <div>
          <div className="project-kicker">
            <span>{String(index + 1).padStart(2, "0")}</span>
            <p>{project.label}</p>
          </div>
          <h3 className="mt-4 font-display text-3xl font-bold text-white md:text-4xl">{project.title}</h3>
          <p className="mt-4 max-w-3xl leading-7 text-slate-300">{project.description}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {project.tech.map((tech) => (
            <span className="mini-pill" key={tech}>{tech}</span>
          ))}
        </div>
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">Technical Highlights</p>
          <ul className="space-y-3 text-sm text-slate-300">
          {project.highlights.map((item) => (
            <li key={item} className="flex gap-3">
              <ShieldCheck className="mt-0.5 shrink-0 text-cyan-300" size={17} />
              <span>{item}</span>
            </li>
          ))}
          </ul>
        </div>
        <div className="flex flex-wrap gap-3">
          <a className="secondary-button" href={project.github} target="_blank" rel="noreferrer">
            <Github size={18} />
            GitHub
          </a>
          {project.demo ? (
            <a className="secondary-button" href={project.demo} target="_blank" rel="noreferrer">
              <ArrowUpRight size={18} />
              Live Demo
            </a>
          ) : null}
        </div>
      </div>
      <ProjectVisual project={project} />
    </motion.article>
  );
}

function ProjectVisual({ project }: { project: (typeof projects)[number] }) {
  if ("images" in project && project.images) {
    return (
      <div className="screenshot-stack">
        {project.images.map((image, index) => (
          <img key={image} src={image} alt={`${project.title} screenshot ${index + 1}`} />
        ))}
      </div>
    );
  }

  return (
    <div className="image-visual">
      <img src={project.image} alt={`${project.title} project visual`} />
    </div>
  );
}

function Experience() {
  return (
    <section id="experience" className="mx-auto max-w-6xl px-5 py-20">
      <SectionHeading eyebrow="Experience" title="Internships, research and venture work." />
      <div className="relative mt-12 space-y-6 before:absolute before:left-4 before:top-2 before:h-full before:w-px before:bg-gradient-to-b before:from-sky-300 before:via-fuchsia-400 before:to-transparent md:before:left-1/2">
        {experience.map((item, index) => (
          <motion.div
            key={item.org}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            className={`relative grid gap-5 pl-12 md:grid-cols-2 md:gap-12 md:pl-0 ${index % 2 ? "md:[&>div]:col-start-2" : ""}`}
          >
            <span className="absolute left-2 top-3 h-4 w-4 rounded-full border border-cyan-200 bg-ink shadow-[0_0_24px_rgba(34,211,238,0.8)] md:left-1/2 md:-translate-x-1/2" />
            <div className="glass-panel">
              <p className="text-sm uppercase tracking-[0.2em] text-sky-300">{item.role}</p>
              <h3 className="mt-2 font-display text-xl font-semibold text-white">{item.org}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">{item.dates} · {item.location}</p>
              <p className="mt-3 leading-7 text-slate-300">{item.copy}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function EducationLeadership() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20">
      <SectionHeading
        eyebrow="Education & Leadership"
        title="Education and campus leadership."
        copy="Computer science coursework plus selected roles in industry outreach, events and student mentorship."
      />
      <div className="mt-10 grid gap-6 lg:grid-cols-[0.82fr_1.18fr]">
        <div className="glass-panel spotlight-panel">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-300/25 bg-cyan-300/10 text-cyan-200">
            <GraduationCap />
          </div>
          <p className="text-sm uppercase tracking-[0.22em] text-cyan-300">Education</p>
          <h3 className="mt-3 font-display text-2xl font-semibold text-white">Bachelor of Computer Science</h3>
          <p className="mt-2 text-slate-300">Monash University Malaysia | Jul 2024 - Present</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {coursework.map((item) => (
              <span className="mini-pill" key={item}>{item}</span>
            ))}
          </div>
        </div>
        <div className="grid gap-4">
          {leadership.map((item) => {
            const Icon = item.icon;
            return (
              <div className="leadership-card" key={item.title}>
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sky-300/20 bg-sky-300/10 text-sky-200">
                  <Icon size={21} />
                </div>
                <div>
                  <p className="font-display text-xl font-semibold text-white">{item.title}</p>
                  <p className="mt-1 text-sm text-cyan-200">{item.org}</p>
                  <p className="mt-3 leading-7 text-slate-300">{item.copy}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Skills() {
  return (
    <section id="skills" className="mx-auto max-w-7xl px-5 py-20">
      <SectionHeading eyebrow="Skills" title="Tools and concepts behind the builds." />
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {skillGroups.map(([title, copy]) => (
          <div className="glass-panel" key={title}>
            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-sky-300/20 bg-sky-300/10 text-sky-200">
              {title === "AI & Data" ? <BrainCircuit /> : title === "Web & Backend" ? <CloudCog /> : <Code2 />}
            </div>
            <h3 className="font-display text-2xl font-semibold text-white">{title}</h3>
            <p className="mt-3 leading-7 text-slate-300">{copy}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function About() {
  return (
    <section className="mx-auto grid max-w-7xl gap-8 px-5 py-20 lg:grid-cols-[1fr_0.8fr]">
      <div>
        <SectionHeading eyebrow="About" title="Building practical software with AI close to the problem." />
        <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-300">
          I'm a Computer Science student at Monash University Malaysia interested in building practical systems that combine AI, software engineering and real-world problem solving.
        </p>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-300">
          My current focus areas include RAG applications, cloud security tools, data-driven systems, object-oriented design and interactive web projects.
        </p>
      </div>
      <div className="glass-panel">
        <p className="text-sm uppercase tracking-[0.22em] text-cyan-300">Currently building</p>
        <div className="mt-6 grid gap-3">
          {["AI portfolio projects", "RAG-based document assistants", "Cloud/security dashboards", "Full-stack web applications"].map((item) => (
            <div key={item} className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-slate-200">
              {item}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section id="contact" className="mx-auto max-w-5xl px-5 py-24 text-center">
      <div className="rounded-[2rem] border border-white/10 bg-white/[0.055] px-6 py-14 shadow-glow backdrop-blur-xl md:px-14">
        <p className="text-sm uppercase tracking-[0.24em] text-sky-300">Contact</p>
        <h2 className="mt-4 font-display text-4xl font-bold text-white md:text-6xl">Let's build something interesting.</h2>
        <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-300">
          I'm open to software engineering, AI, data and research internship opportunities.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <a className="primary-button" href={links.email}>
            <Mail size={18} />
            Email Me
          </a>
          <a className="secondary-button" href={links.github} target="_blank" rel="noreferrer">
            <Github size={18} />
            GitHub
          </a>
          <a className="secondary-button" href={links.linkedin} target="_blank" rel="noreferrer">
            <Linkedin size={18} />
            LinkedIn
          </a>
          <a className="secondary-button" href={links.resume} target="_blank" rel="noreferrer">
            <ArrowUpRight size={18} />
            View Resume
          </a>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-white/10 px-5 py-8 text-center text-sm text-slate-500">
      <p>Suchir.dev - AI Systems & Software Portfolio</p>
    </footer>
  );
}

function SectionHeading({ eyebrow, title, copy }: { eyebrow: string; title: string; copy?: string }) {
  return (
    <div>
      <p className="text-sm font-medium uppercase tracking-[0.24em] text-cyan-300">{eyebrow}</p>
      <h2 className="mt-3 max-w-4xl font-display text-3xl font-bold text-white md:text-5xl">{title}</h2>
      {copy ? <p className="mt-5 max-w-3xl leading-7 text-slate-300">{copy}</p> : null}
    </div>
  );
}

export default App;
