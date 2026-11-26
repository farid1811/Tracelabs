import { ServiceItem, ProjectItem, ProcessStage } from "@/types";

export const SITE_CONFIG = {
  name: "TRACE Labs",
  legalName: "TRACE Labs Digital Solutions",
  tagline: "Turn Ideas Into Impact.",
  positioning:
    "We build web software, data tools, practical AI, and workflow automations that solve real problems for your business.",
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
    title: "Built around your business",
    description:
      "We focus on practical outcomes like saving staff hours, cutting manual errors, and helping customers check out faster, not adding features just to pad a spec.",
    icon: "Target",
  },
  {
    title: "Code your team can keep",
    description:
      "We write clean, readable software with straightforward documentation so your own developers can pick it up and extend it later without starting over.",
    icon: "Layers",
  },
  {
    title: "Useful tech, not hype",
    description:
      "We use AI and automation where they clearly save time or clean up a messy workflow, never just because they are trending.",
    icon: "Cpu",
  },
  {
    title: "Direct access to the builders",
    description:
      "You talk straight to the engineers designing and writing your system. Expect regular demos, clear answers, and honest feedback.",
    icon: "Users",
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: "web-app-dev",
    title: "Web & App Development",
    badge: "Web & Apps",
    description:
      "Custom web apps, client portals, and internal tools built to load fast and hold up in daily use.",
    capabilities: [
      "Custom web apps and SaaS products",
      "Client portals and admin dashboards",
      "Fast, well-documented APIs and backends",
      "Database design and cloud hosting setup",
      "Clean marketing sites without heavy templates",
    ],
    icon: "Code",
  },
  {
    id: "data-bi",
    title: "Data Analytics & Dashboards",
    badge: "Data & BI",
    description:
      "Turn scattered spreadsheets and raw database tables into clear reports your team can read in seconds.",
    capabilities: [
      "Automated data pipelines and scheduled reports",
      "Clear KPI dashboards tailored to your team",
      "Sales, demand, and inventory trend tracking",
      "Alerts when important numbers spike or drop",
      "Database cleanup and slow-query fixes",
    ],
    icon: "BarChart3",
  },
  {
    id: "ai-solutions",
    title: "Practical AI Integration",
    badge: "AI Tools",
    description:
      "AI features that handle repetitive reading, sorting, and lookup work, tested carefully so you can rely on the results.",
    capabilities: [
      "Internal assistants connected to your company docs",
      "Document search and question-answering (RAG)",
      "Extracting structured fields from PDFs and forms",
      "Smart tagging, routing, and scoring workflows",
      "Output checks and guardrails for predictable behavior",
    ],
    icon: "Sparkles",
  },
  {
    id: "process-automation",
    title: "Workflow Automation",
    badge: "Automation",
    description:
      "Connect the tools you already use so orders, invoices, and updates move between systems without copy-pasting.",
    capabilities: [
      "Two-way sync between your apps and databases",
      "Automated order, invoice, and lead routing",
      "Stripe, CRM, and accounting integrations",
      "Scheduled background jobs for recurring work",
      "Failure alerts so missed runs get caught quickly",
    ],
    icon: "Workflow",
  },
];

export const FEATURED_PROJECTS: ProjectItem[] = [
  {
    id: "caterflow",
    title: "CaterFlow",
    subtitle: "Online Catering Ordering & Kitchen Dispatch App",
    category: "Web Application",
    classification: "Live Product",
    description:
      "Catering teams often lose hours copying orders from chat messages into spreadsheets. We built CaterFlow so customers can customize menus, see live pricing based on guest count, and send bookings straight to the kitchen schedule.",
    highlights: [
      "Instant menu pricing calculator based on guest count",
      "Kitchen prep board sorted by delivery time",
      "Self-serve booking portal for repeat corporate buyers",
      "Responsive layout for office desktops and kitchen tablets",
    ],
    technologies: ["Laravel", "PHP", "Blade", "Tailwind CSS", "Alpine.js"],
    demoUrl: "https://caterflow-chi.vercel.app/",
    imageAlt: "CaterFlow Catering Ordering and Kitchen Dispatch App",
  },
  {
    id: "foresight-iq",
    title: "Foresight IQ",
    subtitle: "Time-Series Demand Forecasting Prototype",
    category: "Data & Machine Learning",
    classification: "Internal R&D",
    description:
      "Estimating seasonal stock gets tricky when past sales bounce around. We built Foresight IQ in-house to test how forecasting models handle messy order history and display realistic demand ranges.",
    highlights: [
      "Compares multiple forecasting models on past sales data",
      "Charts showing expected demand alongside confidence bands",
      "CSV and order log import with built-in format checks",
      "REST API ready to connect with inventory tools",
    ],
    technologies: ["Python", "FastAPI", "Pandas", "Scikit-Learn", "React", "Tailwind CSS"],
    imageAlt: "Foresight IQ Demand Forecasting Prototype Dashboard",
  },
  {
    id: "trace-labs-platform",
    title: "TRACE Labs Website",
    subtitle: "Our Own Studio Site",
    category: "Studio Platform",
    classification: "Showcase Platform",
    description:
      "We built our own website from scratch instead of buying a generic theme. It loads fast, keeps the markup clean, uses lightweight scroll motion, and routes inquiries straight to our inbox.",
    highlights: [
      "Built with Next.js 16 and strict TypeScript",
      "Smooth scrolling and motion tuned to stay lightweight",
      "Validated contact form with honeypot spam filtering",
      "Tested across mobile, tablet, and desktop screens",
    ],
    technologies: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Framer Motion", "Resend"],
    demoUrl: "#hero",
    imageAlt: "TRACE Labs Studio Website",
  },
];

export const PROCESS_STAGES: ProcessStage[] = [
  {
    step: "01",
    title: "Understand the problem",
    timeline: "Stage 01",
    description:
      "We start by listening. We learn how your team works today, where things slow down, and what you actually need built before suggesting any tech.",
    deliverables: [
      "Plain-English project scope",
      "User flow and feature list",
      "Honest technical feasibility check",
      "Milestone breakdown and timeline",
    ],
  },
  {
    step: "02",
    title: "Pick the right plan",
    timeline: "Stage 02",
    description:
      "Before writing code, we map out the screens, database structure, and tools that fit your budget and timeline.",
    deliverables: [
      "System diagram and data model",
      "Wireframes and early UI layout",
      "API and third-party integration plan",
      "Security and performance targets",
    ],
  },
  {
    step: "03",
    title: "Build and test in weekly steps",
    timeline: "Stage 03",
    description:
      "We work in short sprints and share a working staging link every week or two, so you can click through and give feedback early.",
    deliverables: [
      "Clean, tested source code",
      "Live staging link for hands-on testing",
      "Weekly check-ins and quick video demos",
      "Fast revisions based on your feedback",
    ],
  },
  {
    step: "04",
    title: "Launch and stick around",
    timeline: "Stage 04",
    description:
      "We handle deployment, verify everything live, and stay available afterward to squash edge cases and help your team get comfortable.",
    deliverables: [
      "Smooth production launch",
      "Clear handover docs and setup notes",
      "Live walkthrough for your team",
      "Post-launch bug fixes and support",
    ],
  },
];

export const WHY_CHOOSE_US = [
  {
    title: "Business goals come first",
    description:
      "We don't pick libraries just because they're new. Every feature should save time, cut errors, or support how you run your business.",
    number: "01",
  },
  {
    title: "Simple over over-engineered",
    description:
      "We choose proven, readable frameworks so your future team can maintain the codebase without decoding clever tricks.",
    number: "02",
  },
  {
    title: "Careful code, no shortcuts",
    description:
      "Strict TypeScript, input checks, and proper error handling are baked in from the start, not bolted on at the end.",
    number: "03",
  },
  {
    title: "Ready for real traffic",
    description:
      "We structure your database and APIs cleanly so your software keeps working smoothly as orders, records, and users grow.",
    number: "04",
  },
  {
    title: "Direct communication",
    description:
      "No account managers passing messages along. You talk directly with the engineers planning and writing your software.",
    number: "05",
  },
  {
    title: "Support after launch",
    description:
      "We don't vanish on launch day. We watch early usage, fix unexpected edge cases fast, and help plan what comes next.",
    number: "06",
  },
];
