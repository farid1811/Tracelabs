import { ServiceItem, ProjectItem, ProcessStage } from "@/types";

export const SITE_CONFIG = {
  name: "TRACE Labs",
  legalName: "TRACE Labs Digital Solutions",
  tagline: "Turn Ideas Into Impact.",
  positioning:
    "We transform business challenges into digital solutions through software engineering, data intelligence, AI, and automation.",
  domain: "https://tracelabs.dev",
  contactEmail: "contact@tracelabs.dev",
  githubUrl: "https://github.com/tracelabs",
  linkedinUrl: "https://linkedin.com/company/trace-labs",
  upworkUrl: "https://www.upwork.com/agencies/trace-labs",
  locale: "en_US",
};

export const NAV_LINKS = [
  { name: "Home", href: "#hero" },
  { name: "Services", href: "#services" },
  { name: "About", href: "#about" },
  { name: "Projects", href: "#projects" },
  { name: "Process", href: "#process" },
  { name: "Contact", href: "#contact" },
];

export const VALUE_PROPOSITIONS = [
  {
    title: "Business-Driven Solutions",
    description:
      "We design digital architectures around your real commercial objectives, operational bottlenecks, and ROI goals—not vanity metrics.",
    icon: "Target",
  },
  {
    title: "Scalable Technology",
    description:
      "Clean code, typed architectures, and maintainable systems built on cloud-native standards ready to scale as your operations expand.",
    icon: "Layers",
  },
  {
    title: "Practical Innovation",
    description:
      "We apply AI, data engineering, and automation where they generate measurable efficiency and strategic advantage, avoiding fleeting hype.",
    icon: "Cpu",
  },
  {
    title: "Collaborative Development",
    description:
      "Direct technical access, transparent milestone tracking, and iterative delivery loops ensure complete alignment from kickoff to launch.",
    icon: "Users",
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: "web-app-dev",
    title: "Web & Application Development",
    badge: "Core Engineering",
    description:
      "Full-stack custom web applications, performant client portals, and resilient SaaS architectures engineered with modern TypeScript and reactive frameworks.",
    capabilities: [
      "Custom SaaS & Web Application Development",
      "Interactive Dashboards & Internal Portals",
      "REST & GraphQL Microservices / APIs",
      "Database Modeling & Cloud Optimization",
      "Headless CMS & High-Speed Marketing Sites",
    ],
    icon: "Code",
  },
  {
    id: "data-bi",
    title: "Data Analytics & Business Intelligence",
    badge: "Data Intelligence",
    description:
      "Transforming fragmented databases and operational spreadsheets into structured pipelines, automated metrics telemetry, and executive decision dashboards.",
    capabilities: [
      "Data Pipeline Design & ETL / ELT Workflows",
      "Executive KPI & Real-Time Performance Dashboards",
      "Time-Series Trend & Operational Analytics",
      "Automated Reporting & Anomaly Detection",
      "Database Health & Query Performance Tuning",
    ],
    icon: "BarChart3",
  },
  {
    id: "ai-solutions",
    title: "AI Solutions & Integration",
    badge: "Cognitive Systems",
    description:
      "Empowering applications with domain-specific AI: intelligent document parsing, Retrieval-Augmented Generation (RAG), and generative workflows.",
    capabilities: [
      "Custom LLM Integration & Orchestration",
      "RAG & Internal Knowledge Base Assistants",
      "Smart Document Processing & Entity Extraction",
      "Predictive Scoring & Recommendation Engines",
      "AI Guardrails, Evaluation & Prompt Architecture",
    ],
    icon: "Sparkles",
  },
  {
    id: "process-automation",
    title: "Business Process Automation",
    badge: "Operational Velocity",
    description:
      "Eliminating manual friction by connecting dispersed software, syncing databases, and deploying event-driven background workers.",
    capabilities: [
      "Cross-Platform Workflow Integrations (APIs & Webhooks)",
      "Automated Order, Inventory & Lead Routing",
      "CRM, ERP, and Billing Synchronization",
      "Custom Middleware & Scheduled Cloud Workers",
      "Error Recovery & Resilient Notification Pipelines",
    ],
    icon: "Workflow",
  },
];

export const FEATURED_PROJECTS: ProjectItem[] = [
  {
    id: "caterflow",
    title: "CaterFlow",
    subtitle: "Adaptive E-Catering Management Application",
    category: "Enterprise Web Application",
    classification: "Client Production",
    description:
      "A tailored e-catering management platform built to streamline menu configurations, order processing, delivery scheduling, and multi-tier client accounts. Replaces disjointed manual order sheets with a cohesive web interface.",
    highlights: [
      "Custom quotation and dynamic tiered package calculator",
      "Real-time kitchen order preparation and delivery scheduling queue",
      "Client self-service portal for recurring corporate event bookings",
      "Responsive operational dashboard optimized for mobile and desktop",
    ],
    technologies: ["Laravel", "PHP", "Blade", "Tailwind CSS", "Alpine.js"],
    demoUrl: "https://caterflow-chi.vercel.app/",
    imageAlt: "CaterFlow E-Catering Management Platform Interface",
  },
  {
    id: "foresight-iq",
    title: "Foresight IQ",
    subtitle: "Predictive Time-Series Forecasting Engine",
    category: "Data Intelligence & Machine Learning",
    classification: "Internal R&D",
    description:
      "An analytical forecasting platform that processes historical transactional streams and operational indicators to forecast demand cycles, inventory replenishment thresholds, and revenue trajectories.",
    highlights: [
      "Automated time-series model evaluation & hyperparameter tuning",
      "Interactive confidence interval visualization and anomaly detection",
      "CSV/Parquet ingestion pipeline with schema validation",
      "REST API integration for downstream ERP and inventory software",
    ],
    technologies: ["Python", "FastAPI", "Pandas", "Scikit-Learn", "React", "Tailwind CSS"],
    imageAlt: "Foresight IQ Time-Series Forecasting Analytics Dashboard",
  },
  {
    id: "trace-labs-platform",
    title: "TRACE Labs Digital Platform",
    subtitle: "High-Performance Agency Architecture",
    category: "Web Engineering & Lead Infrastructure",
    classification: "Showcase Platform",
    description:
      "The flagship digital presence for TRACE Labs. Engineered for sub-second page loads, comprehensive accessibility compliance, type-safe lead processing, and modular scalability.",
    highlights: [
      "Server-rendered Next.js App Router architecture with strict TypeScript",
      "Complete Zod runtime validation and resilient lead capture pipeline",
      "Custom responsive design system utilizing Space Grotesk and Inter",
      "100% semantic HTML, Open Graph optimization, and automated sitemaps",
    ],
    technologies: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Framer Motion", "Resend"],
    demoUrl: "#hero",
    imageAlt: "TRACE Labs Premium Business Landing Page Showcase",
  },
];

export const PROCESS_STAGES: ProcessStage[] = [
  {
    step: "01",
    title: "Discover",
    timeline: "Phase 01",
    description:
      "We dive deep into your operational reality, clarifying business goals, evaluating constraints, and identifying the highest-leverage technological interventions.",
    deliverables: [
      "Technical Scope Document",
      "User Journey & System Mapping",
      "Feasibility & Risk Assessment",
      "Sprint Milestones & Timeline",
    ],
  },
  {
    step: "02",
    title: "Strategize",
    timeline: "Phase 02",
    description:
      "We architect the data models, cloud infrastructure, tech stack, and user experience blueprints before writing a single line of production code.",
    deliverables: [
      "Architecture Blueprint",
      "API & Database Schema Design",
      "Interactive Wireframes / UI Prototypes",
      "Security & Performance Criteria",
    ],
  },
  {
    step: "03",
    title: "Build",
    timeline: "Phase 03",
    description:
      "Sprint-based software development with continuous integration, automated testing, and bi-weekly milestone demonstrations to guarantee complete visibility.",
    deliverables: [
      "Modular, Clean Production Code",
      "Automated Unit & Integration Tests",
      "Staging Environment Previews",
      "Weekly Progress Demonstrations",
    ],
  },
  {
    step: "04",
    title: "Deliver",
    timeline: "Phase 04",
    description:
      "Rigorous quality assurance, performance audits, zero-downtime deployment, and comprehensive documentation handover with post-launch stability support.",
    deliverables: [
      "Production Cloud Deployment",
      "System Documentation & Runbooks",
      "Admin & Team Handover Briefing",
      "Post-Launch Monitoring & Warranty",
    ],
  },
];

export const WHY_CHOOSE_US = [
  {
    title: "Business-Oriented Thinking",
    description:
      "We don't build software in a vacuum. Every technical decision is weighed against commercial viability, operational cost, and direct value to your bottom line.",
    number: "01",
  },
  {
    title: "Practical Technology",
    description:
      "We reject over-engineering and unproven trends. We select battle-tested, maintainable frameworks designed to last and simplify future team onboarding.",
    number: "02",
  },
  {
    title: "Structured Engineering",
    description:
      "Strict typing, clean architecture, defensive error handling, and modular component design ensure your codebase remains robust under real-world loads.",
    number: "03",
  },
  {
    title: "Scalable Architecture",
    description:
      "Cloud-native design patterns allow your application to expand from 100 to 100,000 users without requiring expensive ground-up rewrites.",
    number: "04",
  },
  {
    title: "Transparent Communication",
    description:
      "No corporate jargon or hidden roadmaps. You collaborate directly with senior engineers through clear updates, recorded demos, and real-time boards.",
    number: "05",
  },
  {
    title: "Continuous Improvement",
    description:
      "Launch day is the starting line. We incorporate telemetry, user analytics, and structured feedback to ensure the product compounds in value over time.",
    number: "06",
  },
];
