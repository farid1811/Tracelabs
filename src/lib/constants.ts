import {
  BusinessProblem,
  ServiceCategory,
  SolutionDomain,
  ProcessStage,
  DifferentiatorItem,
} from "@/types";

export const SITE_CONFIG = {
  name: "TRACE Labs",
  legalName: "TRACE Labs Digital Solutions",
  identity: "Digital Solutions Company",
  tagline: "Turning Business Challenges Into Digital Solutions.",
  philosophy: "Understand the Problem. Engineer the Solution. Create the Impact.",
  positioning:
    "An integrated digital solutions partner helping businesses solve operational and technological challenges through software engineering, data intelligence, AI solutions, and business process automation.",
  shortPositioning:
    "We help businesses build smarter operations through software engineering, data intelligence, AI solutions, and process automation.",
  domain: process.env.NEXT_PUBLIC_SITE_URL || "https://trace-labs-website-pi.vercel.app",
  contactEmail: "contact@tracelabs.dev",
  githubUrl: "https://github.com/tracelabs",
  linkedinUrl: "https://linkedin.com/company/trace-labs",
  upworkUrl: "https://www.upwork.com/agencies/trace-labs",
  locale: "en_US",
};

export const NAV_LINKS = [
  { name: "Aplikasi Kasir", href: "/" },
  { name: "Harga", href: "/#harga" },
  { name: "Studio", href: "/studio" },
  { name: "Services", href: "/services" },
  { name: "Solutions", href: "/solutions" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export const BUSINESS_PROBLEMS: BusinessProblem[] = [
  {
    number: "01",
    title: "Disconnected Operations",
    description:
      "Business processes and software tools often evolve separately across departments, creating silos, duplicate data entry, and coordination delays.",
    impact: "Teams spend time bridging gaps manually instead of serving customers or improving operations.",
    icon: "Layers",
  },
  {
    number: "02",
    title: "Fragmented Data",
    description:
      "Critical operational records sit scattered across spreadsheets, billing tools, and isolated databases—making timely analysis and monitoring difficult.",
    impact: "Decision-makers lack a single, reliable view of sales, finance, inventory, or service performance.",
    icon: "Database",
  },
  {
    number: "03",
    title: "Inefficient Workflows",
    description:
      "Repetitive manual steps—copying reports, routing approvals, updating records, and answering routine inquiries—consume valuable team hours.",
    impact: "Operational bottlenecks increase error rates and limit a business's ability to scale smoothly.",
    icon: "Workflow",
  },
];

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: "software-web",
    slug: "software-web-development",
    number: "01",
    title: "Software & Web Development",
    shortTitle: "Software & Web",
    shortDescription:
      "Dependable corporate websites, custom web applications, management systems, and APIs built for daily operational use.",
    overview:
      "We design and engineer web platforms and custom business software tailored to how your organization operates—from public-facing web presence to internal management systems and backend integrations.",
    businessBenefit:
      "Replace rigid templates and manual tracking with structured, maintainable software built around your exact workflows.",
    services: [
      "Corporate Website Development",
      "Landing Page Development",
      "Custom Web Applications",
      "E-Commerce Development",
      "Business Management Systems",
      "API Development & Integration",
      "Website Maintenance",
    ],
    problemsAddressed: [
      "Outdated or slow company websites that fail to communicate credibility",
      "Off-the-shelf software that does not match real operational workflows",
      "Manual order, inventory, or client management spread across spreadsheets",
      "Isolated applications that cannot exchange data reliably",
    ],
    deliverables: [
      "Responsive frontend and accessible user interface",
      "Structured backend APIs and relational database design",
      "Role-based admin panels or internal operations portals",
      "Deployment setup, technical documentation, and maintenance readiness",
    ],
    useCases: [
      {
        title: "Internal Operations Portal",
        scenario:
          "A growing service business replaces scattered order spreadsheets with a centralized web portal for intake, scheduling, and status tracking.",
      },
      {
        title: "Customer-Facing Web & Commerce Platform",
        scenario:
          "A B2B supplier launches a structured corporate site with catalog inquiry flows and custom API integration into its billing system.",
      },
    ],
    icon: "Code2",
  },
  {
    id: "data-analytics",
    slug: "data-analytics-bi",
    number: "02",
    title: "Data Analytics & Business Intelligence",
    shortTitle: "Data & BI",
    shortDescription:
      "Structured data cleaning, interactive BI dashboards, KPI monitoring, and automated reporting for clear decision-making.",
    overview:
      "We help organizations turn raw, fragmented operational records into clean datasets, executive dashboards, and scheduled analytical reports that clarify performance.",
    businessBenefit:
      "Eliminate manual spreadsheet consolidation and give leadership clear visibility into sales, financial, and operational metrics.",
    services: [
      "Data Cleaning",
      "Business Data Analysis",
      "Interactive BI Dashboards",
      "KPI Monitoring",
      "Sales Analytics",
      "Financial Analytics",
      "Forecasting & Predictive Analytics",
      "Automated Reporting",
    ],
    problemsAddressed: [
      "Inconsistent, duplicate, or unstandardized records across spreadsheets and tools",
      "Hours spent assembling weekly sales or financial summaries by hand",
      "Lack of visibility into margin, demand trends, or operational bottlenecks",
      "Reactive decision-making due to delayed reporting cycles",
    ],
    deliverables: [
      "Data cleaning pipelines and standardized schemas",
      "Interactive KPI and executive BI dashboards",
      "Sales, financial, and demand-forecasting analytical models",
      "Scheduled automated reporting workflows",
    ],
    useCases: [
      {
        title: "Unified Sales & Margin Dashboard",
        scenario:
          "A multi-channel distributor consolidates POS, invoice, and inventory exports into an interactive dashboard tracking weekly revenue and stock movement.",
      },
      {
        title: "Automated Financial & KPI Reporting",
        scenario:
          "A finance and operations team automates monthly variance summaries and cash-flow indicators instead of compiling manual sheets.",
      },
    ],
    icon: "BarChart3",
  },
  {
    id: "ai-solutions",
    slug: "ai-solutions-agents",
    number: "03",
    title: "AI Solutions & AI Agent Development",
    shortTitle: "AI & Agents",
    shortDescription:
      "Practical AI assistants, document processing, knowledge retrieval, and agentic workflows with human accountability.",
    overview:
      "We engineer focused AI capabilities—grounded in your business documents, rules, and operational systems—to reduce repetitive reading, triage, and information lookup.",
    businessBenefit:
      "Accelerate customer support, document handling, and internal knowledge access while keeping outputs structured and reviewable.",
    services: [
      "AI Chatbot Development",
      "AI Customer Support",
      "AI Agent Development",
      "AI Document Processing",
      "AI Knowledge Assistant",
      "Generative AI Integration",
      "Custom AI Solutions",
    ],
    problemsAddressed: [
      "Support teams answering the same product or policy questions repeatedly",
      "Manual extraction of fields from invoices, PDFs, forms, and applications",
      "Employees struggling to locate information across SOPs and internal docs",
      "Unstructured AI experiments that lack guardrails or business integration",
    ],
    deliverables: [
      "Domain-grounded knowledge assistant or customer support chatbot",
      "Structured document parsing and extraction pipelines",
      "Task-oriented AI agent workflows integrated with existing APIs",
      "Validation rules, fallback paths, and human-in-the-loop review controls",
    ],
    useCases: [
      {
        title: "Internal SOP & Knowledge Assistant",
        scenario:
          "Operations and onboarding staff query company procedures, technical specs, and policy documents through a grounded assistant with source citations.",
      },
      {
        title: "AI Document Intake & Triage",
        scenario:
          "An administrative team extracts structured data from incoming PDFs and purchase orders before routing records for human approval.",
      },
    ],
    icon: "Bot",
  },
  {
    id: "process-automation",
    slug: "business-process-automation",
    number: "04",
    title: "Business Process & Automation",
    shortTitle: "Automation",
    shortDescription:
      "End-to-end workflow automation, WhatsApp and Google Workspace orchestration, n8n pipelines, and system synchronization.",
    overview:
      "We connect the applications your team already relies on—messaging channels, workspaces, CRMs, and databases—so information moves reliably without manual copy-pasting.",
    businessBenefit:
      "Reduce repetitive manual work, eliminate transcription errors, and keep teams synchronized across everyday business tools.",
    services: [
      "Workflow Automation",
      "Business Process Automation",
      "WhatsApp Automation",
      "Google Workspace Automation",
      "API & Application Integration",
      "Data Synchronization",
      "Automated Reporting",
      "n8n Workflow Development",
    ],
    problemsAddressed: [
      "Staff manually copying data between WhatsApp, Sheets, email, and CRMs",
      "Delayed lead follow-up, order confirmation, or invoice notifications",
      "Data drift between separate business applications",
      "Brittle manual checklists for recurring daily or weekly processes",
    ],
    deliverables: [
      "Custom n8n or API-driven workflow automations",
      "Google Workspace (Sheets, Drive, Gmail) and WhatsApp business workflows",
      "Bidirectional data synchronization with error handling and alerts",
      "Workflow runbooks and operational monitoring logs",
    ],
    useCases: [
      {
        title: "Lead Intake & Workspace Orchestration",
        scenario:
          "Incoming inquiries from web forms and WhatsApp automatically create structured records in Google Sheets/CRM and notify the assigned team member.",
      },
      {
        title: "Automated Order-to-Report Sync",
        scenario:
          "Completed transactions trigger invoice generation, inventory updates, and end-of-day summary dispatches via n8n workflows.",
      },
    ],
    icon: "Workflow",
  },
  {
    id: "digital-consulting",
    slug: "digital-consulting-systems",
    number: "05",
    title: "Digital Consulting & Business Systems",
    shortTitle: "Consulting",
    shortDescription:
      "Digital transformation roadmaps, workflow mapping, SOP documentation, and practical system architecture planning.",
    overview:
      "Before committing budget to software development, we analyze how your business actually operates—mapping bottlenecks, clarifying requirements, and designing a practical technology blueprint.",
    businessBenefit:
      "Avoid overbuilding or buying mismatched tools by aligning system architecture with clear operational priorities.",
    services: [
      "Digital Transformation Consulting",
      "Business Process Analysis",
      "System Requirements Analysis",
      "Business Workflow Design",
      "SOP & Documentation Development",
      "System Architecture Planning",
      "Technology Assessment",
    ],
    problemsAddressed: [
      "Unclear technical scope before starting a software or automation initiative",
      "Undocumented operational procedures that depend on key individuals",
      "Tool sprawl and overlapping software subscriptions",
      "Difficulty evaluating whether to adopt off-the-shelf tools or build custom systems",
    ],
    deliverables: [
      "Current-state workflow and bottleneck assessment",
      "System requirements specification and architecture blueprint",
      "Standard Operating Procedures (SOPs) and operational documentation",
      "Phased implementation roadmap prioritized by operational impact",
    ],
    useCases: [
      {
        title: "Pre-Build System Blueprint & Technology Audit",
        scenario:
          "A growing company evaluates its existing spreadsheets, accounting tools, and manual workflows to define a phased digitization plan before development.",
      },
      {
        title: "SOP & Workflow Standardization",
        scenario:
          "An operations manager formalizes repeatable cross-team procedures and system handoffs ahead of automating routine steps.",
      },
    ],
    icon: "Compass",
  },
  {
    id: "saas-development",
    slug: "saas-product-development",
    number: "06",
    title: "SaaS & Digital Product Development",
    shortTitle: "SaaS & Products",
    shortDescription:
      "From product prototyping and MVPs to multi-tenant SaaS architecture, subscription billing, and ongoing maintenance.",
    overview:
      "We help founders and organizations take digital product concepts from structured prototypes to scalable, subscription-ready SaaS applications with clean modular architecture.",
    businessBenefit:
      "Validate product assumptions quickly with a focused MVP while establishing an architecture that supports multi-tenant growth.",
    services: [
      "SaaS Development",
      "MVP Development",
      "Product Prototyping",
      "SaaS Architecture Design",
      "Multi-Tenant System Development",
      "Subscription System Integration",
      "Product Maintenance",
    ],
    problemsAddressed: [
      "Turning a validated operational solution or business concept into a market-ready product",
      "Prototypes that cannot scale cleanly to multiple customer organizations",
      "Complex authentication, role separation, and subscription billing setup",
      "Lack of structured technical stewardship after initial product launch",
    ],
    deliverables: [
      "Interactive product prototype or focused MVP release",
      "Multi-tenant data isolation and role-based access architecture",
      "Subscription billing, onboarding, and account management flows",
      "Maintainable codebase prepared for iterative feature releases",
    ],
    useCases: [
      {
        title: "Focused B2B MVP Launch",
        scenario:
          "A domain specialist translates an industry workflow into a lean web-based SaaS MVP to onboard early pilot organizations.",
      },
      {
        title: "Multi-Tenant Platform Architecture",
        scenario:
          "A product team structures workspace isolation, user roles, and recurring billing into a cohesive digital platform.",
      },
    ],
    icon: "Boxes",
  },
];

export const SOLUTION_DOMAINS: SolutionDomain[] = [
  {
    id: "operations-digitization",
    number: "01",
    title: "Business Operations Digitization",
    businessNeed: "Replace paper trails, chat-based tracking, and ad-hoc spreadsheets with structured systems.",
    summary:
      "Many growing businesses run core operations across messaging threads and disconnected files. We combine workflow analysis, custom software, and structured databases into one cohesive operating environment.",
    involvedCapabilities: [
      "Digital Consulting & Business Systems",
      "Software & Web Development",
      "Business Process & Automation",
    ],
    architectureSteps: [
      {
        step: "01",
        capability: "Process Analysis & SOP Mapping",
        detail: "Document existing handoffs, approvals, and operational bottlenecks.",
      },
      {
        step: "02",
        capability: "Custom Operations Application",
        detail: "Build a clean web portal tailored to intake, tracking, and role permissions.",
      },
      {
        step: "03",
        capability: "Automated Notifications & Sync",
        detail: "Connect status updates to email, WhatsApp, or workspace tools automatically.",
      },
    ],
    illustrativeUseCase: {
      label: "Illustrative Use Case — Multi-Department Request & Fulfillment Tracking",
      problem:
        "Orders and internal service requests arrive via chat and email, causing missed updates and manual status follow-ups.",
      approach: [
        "Map standard intake-to-delivery workflow and required fields.",
        "Develop a centralized web management system with clear status stages.",
        "Automate customer/team notifications and daily summary logs.",
      ],
      outcome: "Teams gain a shared source of truth with traceable accountability from request to completion.",
    },
    icon: "Building2",
  },
  {
    id: "data-driven-decisions",
    number: "02",
    title: "Data-Driven Decision Making",
    businessNeed: "Unify scattered sales, inventory, and financial records into clear, actionable intelligence.",
    summary:
      "When operational data lives in separate tools, leadership spends days reconciling numbers instead of acting on them. We integrate data engineering, analytics, and automated reporting into one reliable decision layer.",
    involvedCapabilities: [
      "Business Process & Automation",
      "Data Analytics & Business Intelligence",
      "AI Solutions & AI Agent Development",
    ],
    architectureSteps: [
      {
        step: "01",
        capability: "Data Integration & Cleaning",
        detail: "Standardize sales, inventory, and financial exports into a unified schema.",
      },
      {
        step: "02",
        capability: "Interactive BI Dashboard & KPIs",
        detail: "Surface revenue, margin, stock turnover, and forecasting views in real time.",
      },
      {
        step: "03",
        capability: "Automated Reporting & AI Insights",
        detail: "Schedule executive summaries and highlight anomalies where appropriate.",
      },
    ],
    illustrativeUseCase: {
      label: "Illustrative Use Case — Unified Sales, Inventory & Financial Visibility",
      problem:
        "A company maintains disconnected sales records, inventory sheets, and financial reports across separate tools.",
      approach: [
        "Data integration across sales, inventory, and accounting sources.",
        "Data cleaning and normalization to resolve mismatched SKUs and dates.",
        "Interactive business intelligence dashboard for daily KPI monitoring.",
        "Automated weekly reporting delivered to decision-makers.",
        "AI-assisted business insights to flag unusual shifts, where appropriate.",
      ],
      outcome: "Leadership monitors performance from one consistent view without manual spreadsheet reconciliation.",
    },
    icon: "LineChart",
  },
  {
    id: "intelligent-automation",
    number: "03",
    title: "Intelligent Workflow Automation",
    businessNeed: "Eliminate repetitive manual tasks across messaging, workspaces, and operational tools.",
    summary:
      "Manual copy-pasting between forms, spreadsheets, chat channels, and accounting tools wastes hours and introduces errors. We design resilient workflow pipelines with clear validation and monitoring.",
    involvedCapabilities: [
      "Digital Consulting & Business Systems",
      "Business Process & Automation",
      "Software & Web Development",
    ],
    architectureSteps: [
      {
        step: "01",
        capability: "Workflow Design & Trigger Definition",
        detail: "Identify repetitive tasks, edge cases, and exception-handling rules.",
      },
      {
        step: "02",
        capability: "n8n & API Orchestration",
        detail: "Connect Google Workspace, WhatsApp, CRMs, and internal APIs reliably.",
      },
      {
        step: "03",
        capability: "Monitoring & Error Alerting",
        detail: "Log execution runs and surface failures immediately for quick resolution.",
      },
    ],
    illustrativeUseCase: {
      label: "Illustrative Use Case — Automated Inquiry-to-Workspace Pipeline",
      problem:
        "Staff manually copy client inquiries from WhatsApp and web forms into Google Sheets, calendar events, and follow-up emails.",
      approach: [
        "Standardize required intake fields across channels.",
        "Build n8n orchestration connecting WhatsApp, Google Workspace, and email.",
        "Add duplicate checks, automated confirmations, and failure alerts.",
      ],
      outcome: "Routine routing runs consistently in the background, freeing staff for higher-value client work.",
    },
    icon: "Repeat",
  },
  {
    id: "ai-business-assistance",
    number: "04",
    title: "AI-Powered Business Assistance",
    businessNeed: "Make internal knowledge, document handling, and routine support faster without losing control.",
    summary:
      "AI creates operational value when grounded in verified company data and paired with clear boundaries. We build focused assistants and document pipelines designed for practical reliability.",
    involvedCapabilities: [
      "AI Solutions & AI Agent Development",
      "Data Analytics & Business Intelligence",
      "Business Process & Automation",
    ],
    architectureSteps: [
      {
        step: "01",
        capability: "Knowledge & Document Structuring",
        detail: "Prepare SOPs, catalogs, and document templates for accurate retrieval.",
      },
      {
        step: "02",
        capability: "Grounded AI Assistant or Extraction",
        detail: "Implement RAG Q&A, customer support triage, or structured PDF parsing.",
      },
      {
        step: "03",
        capability: "Validation & Human Review",
        detail: "Route outputs into business workflows with clear confidence and approval checks.",
      },
    ],
    illustrativeUseCase: {
      label: "Illustrative Use Case — Document Processing & Internal Knowledge Assistant",
      problem:
        "Teams spend significant time reading incoming PDFs and searching scattered policy documents to answer routine questions.",
      approach: [
        "Index approved SOPs and reference documents into a grounded knowledge assistant.",
        "Extract structured fields from incoming documents into draft system records.",
        "Require human confirmation before finalizing sensitive updates.",
      ],
      outcome: "Faster information lookup and document intake while keeping humans accountable for final decisions.",
    },
    icon: "Sparkles",
  },
  {
    id: "integrated-business-systems",
    number: "05",
    title: "Integrated Business Systems",
    businessNeed: "Bridge separate software tools into a unified, synchronized technology environment.",
    summary:
      "Off-the-shelf tools rarely talk to each other out of the box. We design API layers, middleware, and unified portals that tie existing systems together without forcing a complete rebuild.",
    involvedCapabilities: [
      "Digital Consulting & Business Systems",
      "Software & Web Development",
      "Business Process & Automation",
    ],
    architectureSteps: [
      {
        step: "01",
        capability: "System Architecture Assessment",
        detail: "Audit current applications, data ownership, and integration points.",
      },
      {
        step: "02",
        capability: "Custom API & Sync Layer",
        detail: "Build documented APIs, webhooks, and scheduled data synchronization.",
      },
      {
        step: "03",
        capability: "Unified Operational View",
        detail: "Expose combined records cleanly across portals and reporting dashboards.",
      },
    ],
    illustrativeUseCase: {
      label: "Illustrative Use Case — Connecting E-Commerce, Inventory & Accounting",
      problem:
        "Online orders, warehouse stock levels, and invoicing systems operate independently, causing stock discrepancies.",
      approach: [
        "Define canonical product and order identifiers across platforms.",
        "Implement API middleware to sync orders, stock adjustments, and invoice statuses.",
        "Provide an operational health log for sync events.",
      ],
      outcome: "Consistent operational state across storefronts, fulfillment, and finance without manual re-entry.",
    },
    icon: "Network",
  },
  {
    id: "digital-product-development",
    number: "06",
    title: "Digital Product Development",
    businessNeed: "Design, validate, and engineer scalable SaaS applications and new digital offerings.",
    summary:
      "Whether launching a new commercial SaaS platform or productizing an internal capability, we combine system architecture, UX design, full-stack engineering, and subscription infrastructure.",
    involvedCapabilities: [
      "Digital Consulting & Business Systems",
      "SaaS & Digital Product Development",
      "Software & Web Development",
    ],
    architectureSteps: [
      {
        step: "01",
        capability: "Requirements & Product Prototyping",
        detail: "Clarify core user journeys, multi-tenant boundaries, and MVP scope.",
      },
      {
        step: "02",
        capability: "Scalable SaaS Engineering",
        detail: "Develop multi-tenant architecture, auth, permissions, and billing integration.",
      },
      {
        step: "03",
        capability: "Validation & Iterative Maintenance",
        detail: "Launch in controlled stages, monitor stability, and refine with real usage.",
      },
    ],
    illustrativeUseCase: {
      label: "Illustrative Use Case — B2B SaaS MVP from Concept to Launch",
      problem:
        "A business wants to turn an industry-specific workflow into a multi-tenant web product without over-engineering early versions.",
      approach: [
        "Define essential MVP features and multi-tenant data model.",
        "Build interactive UI, role-based workspaces, and subscription billing.",
        "Establish clean documentation and deployment pipelines for ongoing iteration.",
      ],
      outcome: "A production-ready digital product foundation built for early adopters and future scaling.",
    },
    icon: "Rocket",
  },
];

export const HOW_WE_WORK_STAGES: ProcessStage[] = [
  {
    step: "01",
    title: "Discovery & Process Analysis",
    description:
      "Understand business challenges, existing workflows, operational bottlenecks, and practical requirements before proposing technology.",
    focus: [
      "Stakeholder & workflow mapping",
      "Problem & root-cause definition",
      "Scope & feasibility alignment",
    ],
  },
  {
    step: "02",
    title: "Solution Architecture",
    description:
      "Design an appropriate, modular technology approach based on actual operational needs, existing systems, and maintainability.",
    focus: [
      "System & data architecture",
      "Integration & automation plan",
      "Clear phased milestones",
    ],
  },
  {
    step: "03",
    title: "Development & Validation",
    description:
      "Build and test the solution iteratively in a practical environment, validating functionality, edge cases, and usability.",
    focus: [
      "Clean, typed engineering",
      "Staging previews & verification",
      "Structured testing & feedback",
    ],
  },
  {
    step: "04",
    title: "Integration & Enablement",
    description:
      "Integrate the solution into your operations, deliver clear documentation, and help your team adopt and use it effectively.",
    focus: [
      "Production integration",
      "SOPs & technical handover",
      "Team enablement & ongoing support",
    ],
  },
];

export const WHY_TRACE_LABS: DifferentiatorItem[] = [
  {
    number: "01",
    title: "Problem-First Approach",
    description:
      "We start by understanding your operational challenge and business context—never forcing a trend or unnecessary complexity where a simpler solution works better.",
  },
  {
    number: "02",
    title: "Integrated Technology Capabilities",
    description:
      "Software engineering, data analytics, AI solutions, and workflow automation are designed to work together as one coherent system rather than isolated silos.",
  },
  {
    number: "03",
    title: "Modular Solution Architecture",
    description:
      "Systems are structured cleanly in modular layers so your business can start with high-priority needs and expand capabilities over time without costly rewrites.",
  },
  {
    number: "04",
    title: "AI-Assisted Efficiency with Human Accountability",
    description:
      "Where AI is applied, it augments human decision-making and reduces repetitive work while preserving clear validation, governance, and human oversight.",
  },
  {
    number: "05",
    title: "Scalable Implementation",
    description:
      "Clean data models, documented APIs, and disciplined engineering practices ensure your digital systems remain reliable as volume and team usage grow.",
  },
  {
    number: "06",
    title: "Practical Business-Oriented Solutions",
    description:
      "Every technical choice is evaluated against operational clarity, maintainability, and real utility for the people running the business day to day.",
  },
];

export const ABOUT_BELIEFS = [
  {
    title: "Clarity Before Code",
    description:
      "Most failed software projects start with unclear requirements, not bad code. Taking time to map real workflows saves months of rework.",
  },
  {
    title: "Systems Should Fit the Business",
    description:
      "Technology should adapt to how your business creates value—reducing friction for teams rather than adding new layers of manual administration.",
  },
  {
    title: "Maintainability Is Non-Negotiable",
    description:
      "Readable codebases, clean schemas, and straightforward documentation ensure your organization retains ownership and flexibility long-term.",
  },
  {
    title: "Measured, Honest Engineering",
    description:
      "We communicate realistic scope, trade-offs, and limitations clearly—recommending off-the-shelf or phased approaches whenever they serve you better.",
  },
];

export const CONTACT_SERVICE_OPTIONS = [
  "Software & Web Development",
  "Data Analytics & Business Intelligence",
  "AI Solutions & AI Agent Development",
  "Business Process & Automation",
  "Digital Consulting & Business Systems",
  "SaaS & Digital Product Development",
  "Integrated Multi-Service Solution",
  "General Consultation / Not Sure Yet",
];

export const CONTACT_TIMELINE_OPTIONS = [
  "Immediate (Within 2–4 weeks)",
  "Near-term (1–3 months)",
  "Planned (3–6 months)",
  "Exploratory / Flexible",
];

export const CONTACT_BUDGET_OPTIONS = [
  "Under $5,000",
  "$5,000 – $15,000",
  "$15,000 – $35,000",
  "$35,000+",
  "To be scoped together",
];
