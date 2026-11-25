# Architecture & Technical Design Document

## 1. Architectural Philosophy

The **TRACE Labs Website Platform** is engineered following modern, production-grade cloud architectural principles:
- **Server-Driven Performance:** Leveraging Next.js 16 App Router for sub-second Initial Server Response and Static Site Generation (SSG).
- **Type-Safe Boundary Design:** Strict TypeScript across component props, data models, and Zod schemas shared symmetrically between client-side forms and serverless route handlers.
- **Defensive Error Handling:** Graceful degradation of third-party integrations (e.g. Resend email dispatch) to prevent unhandled rejections from crashing user experiences.
- **Component Isolation:** Modular separation of concerns into layout components, domain-specific section blocks, UI primitives, and typed configuration constants.

---

## 2. Directory Architecture

```
trace-labs-website/
├── public/                     # Static public assets (SVG logos, icons, favicon)
│   ├── logo.svg                # Vector brand emblem
│   ├── og-image.svg            # 1200x630 vector open-graph asset
│   └── og-image.png            # Static binary fallback for crawlers
├── src/
│   ├── app/                    # Next.js App Router root
│   │   ├── api/                # Serverless route handlers
│   │   │   └── contact/
│   │   │       └── route.ts    # POST endpoint for lead validation & Resend
│   │   ├── globals.css         # Tailwind v4 @theme, custom scrollbar, animations
│   │   ├── layout.tsx          # Root layout, fonts, JSON-LD schema, Navbar/Footer
│   │   ├── page.tsx            # Main landing page assembling all 10 sections
│   │   ├── not-found.tsx       # Custom branded 404 page
│   │   ├── robots.ts           # Dynamic robots.txt generator
│   │   └── sitemap.ts          # Dynamic XML sitemap generator
│   ├── components/
│   │   ├── layout/             # Global layout components
│   │   │   ├── Navbar.tsx      # Sticky header with mobile drawer
│   │   │   └── Footer.tsx      # Global footer with links & modal trigger
│   │   ├── sections/           # Dedicated homepage section components
│   │   │   ├── Hero.tsx
│   │   │   ├── ValueProposition.tsx
│   │   │   ├── Services.tsx
│   │   │   ├── About.tsx
│   │   │   ├── FeaturedProjects.tsx
│   │   │   ├── DevelopmentProcess.tsx
│   │   │   ├── WhyChooseUs.tsx
│   │   │   └── Contact.tsx
│   │   └── ui/                 # Reusable UI primitives
│   │       ├── SectionHeading.tsx
│   │       └── PrivacyPolicyModal.tsx
│   ├── lib/
│   │   └── constants.ts        # Brand data, navigation, services, projects, process
│   └── types/
│       └── index.ts            # Zod validation schema & TypeScript definitions
├── docs/                       # Architecture, setup, QA & portfolio documentation
├── vercel.json                 # Vercel deployment & security headers configuration
└── package.json                # Project dependencies & scripts
```

---

## 3. Data Flow & Lead Ingestion Pipeline

```
[User Browser]
      │
      │ 1. Submits Contact Form
      ▼
[Client: React Hook Form + Zod]
      │
      │ 2. Client-Side Validation & Honeypot Check
      ▼
[POST /api/contact]
      │
      │ 3. Server-Side Zod Validation
      ├───────────────────────┐
      │ (Invalid)             │ (Valid)
      ▼                       ▼
[Return 400 Errors]      [Inspect Honeypot]
                              │
                              ├─ (Spam filled) ──> [Reject 400 / Discard]
                              │
                              ▼ (Legitimate)
                         [Inspect RESEND_API_KEY]
                              │
                    ┌─────────┴─────────┐
                    │                   │
             (Key Present)       (Key Missing)
                    ▼                   ▼
           [Resend API Relay]    [Secure Telemetry Log]
                    │                   │
                    └─────────┬─────────┘
                              │
                              ▼
                     [Return 200 Success]
                              │
                              ▼
                   [Client: Success State]
```

---

## 4. Key Design Decisions

### A. Next.js 16 with Turbopack
- Next.js 16 provides optimized static prerendering, enhanced bundle splitting, and zero runtime layout shift via `next/font/google`.
- Turbopack ensures fast local compilation cycles and consistent build artifacts.

### B. Tailwind CSS v4 Theme Architecture
- Uses the `@theme` directive directly within CSS to provide native CSS variable bindings for color tokens and typography without unnecessary JS runtime overhead.
- Strictly adheres to the `#080F1F` dark navy design system requested for TRACE Labs.

### C. Client vs. Server Component Partitioning
- Static promotional sections (`ValueProposition`, `About`, `DevelopmentProcess`, `WhyChooseUs`) are implemented as lightweight Server Components where possible, minimizing client-side hydration cost.
- Interactive sections (`Navbar`, `FeaturedProjects`, `Contact`, `Footer`) are designated `"use client"` to handle scroll events, filter tabs, modal state, and form submissions.
