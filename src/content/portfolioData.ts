import { Award, GraduationCap, Handshake } from "lucide-react";

export const links = {
  github: "https://github.com/suchirrrr",
  linkedin: "https://www.linkedin.com/in/suchir-ganesh-jaiganesh-95b056291/",
  email: "mailto:suchirganesh18102005@gmail.com",
  resume: "https://drive.google.com/file/d/1uEK7wdGo_tAsxr6_j_uxS5KuAFPVXMHO/view?usp=sharing",
};

export const techStack = [
  "Python",
  "Haskell",
  "Oracle SQL",
  "MongoDB",
  "Java",
  "TypeScript",
  "React",
  "FastAPI",
  "Streamlit",
  "SQLite",
  "RxJS",
  "RAG",
  "OOP",
  "GitHub",
  "Tailwind CSS",
];

export const heroStats = [
  ["7", "featured builds"],
  ["AI + Cloud", "portfolio focus"],
  ["Monash", "computer science"],
];

export const projects = [
  {
    title: "EureGuard",
    kind: "Hackathon project",
    label: "AI Cloud Security & Energy Optimisation Dashboard",
    description:
      "AI-assisted cloud security and energy-optimisation dashboard for construction teams, built for the Hilti track at IMAGINEHACK 2026.",
    tech: ["React", "TypeScript", "FastAPI", "SQLite", "Python", "Ollama"],
    highlights: [
      "Implemented 20+ deterministic scanning rules for simulated cloud security and energy-waste detection.",
      "Reduced repeated alert noise using deduplication for unresolved issues.",
      "Designed a safety-first AI workflow where the LLM explains alerts but never executes actions.",
    ],
    github: "https://github.com/suchirrrr/eureguard",
    demo: "",
    images: ["/projects/eureguard-dashboard.png", "/projects/eureguard-security.png"],
    featured: true,
  },
  {
    title: "Advanced RAG Assistant",
    kind: "Independent AI project",
    label: "Offline Document QA",
    description:
      "Offline document question-answering assistant using RAG, embeddings, semantic search and local AI workflows.",
    tech: ["Python", "Streamlit", "MiniLM", "Embeddings", "Semantic Search"],
    highlights: [
      "Built a complete local RAG pipeline from document upload to semantic retrieval and AI response generation.",
      "Reduced manual document searching by allowing users to query uploaded files directly.",
      "Implemented chunking, embeddings and retrieval workflows for document-grounded answers.",
    ],
    github: "https://github.com/suchirrrr/codeterinity-rag-assistant",
    demo: "",
    image: "/projects/rag-assistant.png",
  },
  {
    title: "Eclipse Nebula",
    kind: "Game project",
    label: "Java Object-Oriented Game",
    description:
      "Java object-oriented text-based game built with UML-driven design, actors, maps, actions, behaviours and interactive mechanics.",
    tech: ["Java", "OOP", "UML", "Software Design"],
    highlights: [
      "Built a modular Java game system using actors, maps, actions, behaviours and interactive mechanics.",
      "Used UML class and sequence diagrams to plan object relationships and game interactions.",
      "Improved extensibility by separating game logic into reusable object-oriented components.",
    ],
    github: "https://github.com/suchirrrr/eclipse-nebula-java-game",
    demo: "",
    image: "/projects/eclipse-title.png",
  },
  {
    title: "Flappy Birb",
    kind: "Game project",
    label: "Functional Reactive Programming Game",
    description:
      "Functional reactive programming browser game inspired by Flappy Bird, built with TypeScript, RxJS and SVG.",
    tech: ["TypeScript", "RxJS", "SVG", "Functional Programming"],
    highlights: [
      "Built a browser-based game using RxJS Observable streams and functional reactive programming.",
      "Implemented core game systems including gravity, collision detection, scoring, lives and restart flow.",
      "Applied event-driven state management to handle real-time gameplay interactions.",
    ],
    github: "https://github.com/suchirrrr/flappy-birb-rxjs",
    demo: "",
    image: "/projects/flappy-birb.png",
  },
  {
    title: "BRM Database",
    kind: "Academic project",
    label: "Relational & Document Databases | FIT2094",
    description:
      "Developed seven Oracle SQL and MongoDB scripts modelling transport quotations, jobs, employees and vehicle servicing, from relational constraints to nested JSON documents.",
    tech: ["Oracle SQL", "MongoDB", "JSON", "Database Design"],
    highlights: [
      "Defined tables and integrity constraints, populated test data and implemented transaction-based updates.",
      "Extended the schema for service management and wrote reports using joins, aggregation and subqueries.",
      "Exported relational customer data as nested JSON and implemented MongoDB queries and updates.",
    ],
    github: "https://github.com/suchirrrr/BRM-Relational-Database-and-MongoDB-Project",
    demo: "",
    image: "/projects/brm-overview.png",
  },
  {
    title: "BNF2Haskell",
    kind: "Academic project",
    label: "Grammar Parser & Code Generator | FIT2102",
    description:
      "Built a modular BNF grammar parser and Haskell code generator using parser combinators, algebraic data types and pure functions, extending a supplied course scaffold.",
    tech: ["Haskell", "Parser Combinators", "TypeScript", "RxJS"],
    highlights: [
      "Separated grammar parsing, validation, code generation and file saving into focused modules.",
      "Added duplicate-rule, undefined-reference and left-recursion checks, plus float, Boolean and identifier macros.",
      "Generated data/newtype declarations and applicative parsers, with a browser interface for inspecting output.",
    ],
    github: "https://github.com/suchirrrr/BNF2Haskell---Grammar-Parser-and-Code-Generator",
    demo: "",
    image: "/projects/haskell-overview.png",
  },
  {
    title: "CareLog",
    kind: "Team academic project · Team lead",
    label: "Patient Records & Appointment Management | FIT1056",
    description:
      "Led a team building a Python and Streamlit healthcare prototype, contributing across patient records, clinical notes, appointments, prescriptions and feedback workflows.",
    tech: ["Python", "Streamlit", "JSON", "pytest", "Role-Based Access"],
    highlights: [
      "Contributed across the interface, application services, domain logic and JSON repositories as team lead.",
      "Implemented separate administrator, doctor, nurse and patient workflows with authentication and access checks.",
      "Included PBKDF2 password hashing, session expiry, audit logging and unit, functional and security edge-case tests.",
    ],
    github: "https://github.com/suchirrrr/carelog",
    demo: "",
    image: "/projects/carelog-admin-patients.png",
  },
];

export const experience = [
  {
    role: "Research Intern",
    org: "Monash IT Student Research (iSR) Scheme 2025",
    dates: "Nov 2025 - Feb 2026", location: "Malaysia",
    copy: "Explored sustainable energy analytics through Python preprocessing, forecasting experiments and open datasets.",
  },
  {
    role: "Founder and Python Tutor", org: "CodeTerinity",
    dates: "May 2025 – Present", location: "Remote",
    copy: "Founded a tutoring initiative and designed personalised one-to-one Python lessons, exercises and learning pathways.",
  },
  {
    role: "Technical Intern",
    org: "Mechmet Engineers",
    dates: "Nov 2024 - Jan 2025", location: "Coimbatore, India",
    copy: "Completed practical Python, Pandas and NumPy tasks in data manipulation and introductory machine learning.",
  },
  {
    role: "Marketing and Strategy Intern",
    org: "The Workstyle Revolution · TeaMWork Programme",
    dates: "Jun 2025 - Jul 2025", location: "Remote",
    copy: "Collaborated internationally on user research, case studies and campaign strategy across technology and education.",
  },
  {
    role: "Head of Industrial Relations", org: "MIND ENGINE Expo 2026",
    dates: "Jan 2026 – Present", location: "Malaysia",
    copy: "Lead industry outreach for collaborations, sponsorships, guest lectures and workshops, including proposal drafting and ongoing partnership coordination.",
  },
  {
    role: "Head of External Liaison", org: "Robogals Monash Malaysia",
    dates: "Aug 2026 – Present", location: "Malaysia",
    copy: "Manage external relationships with industry partners, sponsors, educational institutions and communities to support the organisation’s activities.",
  },
  {
    role: "Head of Industrial Relations", org: "Monash University Malaysia Tech Club (MUMTEC)",
    dates: "Nov 2024 – Present", location: "Malaysia",
    copy: "Build industry partnerships and organise initiatives connecting students with engineering and technology professionals and opportunities.",
  },
  {
    role: "Head of Industrial Relations", org: "Averis x Monash Hackathon 2026",
    dates: "Jul 2026 – Sep 2026", location: "Malaysia",
    copy: "Recruited and onboarded judges and mentors, coordinated stakeholder communication, and hosted the Averis team during the hackathon to support their interactions with participants.",
  },
];

export const leadership = [
  {
    title: "Head of Industrial Relations",
    org: "MUMTEC - Monash University Malaysia Tech Club",
    copy: "Building industry connections through outreach, events, partnerships and professional engagement for student career opportunities.",
    icon: Handshake,
  },
  {
    title: "Head of Industrial Relations",
    org: "MIND ENGINE Expo 2026",
    copy: "Leading company outreach for sponsorships, guest lectures, workshops, booths and student-industry collaboration.",
    icon: Award,
  },
  {
    title: "Student Mentor",
    org: "Monash University Malaysia",
    copy: "Mentored junior students through orientation support, team-building activities and campus guidance.",
    icon: GraduationCap,
  },
];

export const coursework = [
  "Programming Fundamentals",
  "Object-Oriented Design",
  "Programming Paradigms",
  "Data Structures & Algorithms",
  "Introduction to Data Science",
  "Databases",
  "Artificial Intelligence",
];

export const skillGroups = [
  ["Languages", "Python, Java, TypeScript, Haskell, SQL"],
  ["AI & Data", "RAG, embeddings, semantic search, NumPy, Pandas, forecasting, data preprocessing"],
  ["Web & Backend", "React, FastAPI, Streamlit, Oracle SQL, MongoDB, SQLite, Tailwind CSS, Vite"],
  ["Concepts", "Object-Oriented Programming, Functional Programming, Data Structures, Algorithms, Databases"],
];
