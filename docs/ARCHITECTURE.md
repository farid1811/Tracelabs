# Architecture & Technical Design Document

## 1. Architectural Philosophy

The **TRACE Labs Website Platform** is built with modern, production-grade web architecture:
- **Static-First Performance:** Uses Next.js 16 App Router with Static Site Generation (SSG) for fast initial response and clean metadata/SEO output.
- **Type-Safe Boundaries:** Strict TypeScript across component props, data models, and Zod schemas shared between client forms and serverless route handlers.
- **Coordinated Motion Stack:** Separates scroll smoothing (**Lenis**), scroll-triggered editorial reveals (**GSAP + ScrollTrigger**), and UI micro-interactions (**Framer Motion**) to avoid animation conflicts.
- **Defensive Error Handling:** Graceful fallback on email dispatch (`RESEND_API_KEY` optional in local/preview modes) with clear user feedback.

---

## 2. Directory Architecture

```
trace-labs-website/
├── public/                     # Static public assets (SVG logos, icons, OG graphics)
│   ├── logo.svg                # White & Orange vector brand emblem
│   ├── og-image.svg            # 1200x630 White & Orange vector open-graph asset
│   └── og-image.png            # Static PNG fallback for crawlers
├── src/
│   ├── app/                    # Next.js App Router root
│   │   ├── api/                # Serverless route handlers
│   │   │   └── contact/
│   │   │       └── route.ts    # POST endpoint for Zod validation, honeypot & Resend
│   │   ├── globals.css         # Tailwind v4 @theme tokens (White & Orange), Lenis & GSAP utilities
│   │   ├── layout.tsx          # Root layout, Google Fonts, JSON-LD schema, SmoothScrollProvider
│   │   ├── page.tsx            # Main landing page assembling all sections
│   │   ├── not-found.tsx       # Branded 404 page
│   │   ├── robots.ts           # Dynamic robots.txt generator
│   │   └── sitemap.ts          # Dynamic XML sitemap generator
│   ├── components/
│   │   ├── layout/             # Global layout components
│   │   │   ├── Navbar.tsx      # Sticky header, scroll-spy pill nav & mobile drawer
│   │   │   └── Footer.tsx      # Global footer with links & privacy modal trigger
│   │   ├── providers/
│   │   │   └── SmoothScrollProvider.tsx # Single centralized Lenis + GSAP ScrollTrigger bridge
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
│   │   └── constants.ts        # Brand copy, navigation, services, projects, process & principles
│   └── types/
│       └── index.ts            # Zod validation schema & TypeScript interfaces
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
- Provides static prerendering for `/`, `/_not-found`, `/robots.txt`, and `/sitemap.xml`, alongside zero-CLS typography via `next/font/google`.

### B. White & Orange Design System (Tailwind CSS v4)
- Uses native `@theme` variables in `src/app/globals.css` built around clean white (`#FFFFFF`), alternating soft warm-gray (`#FAFAFA`), crisp neutral borders (`#E5E7EB`), charcoal text (`#111827` / `#4B5563`), and signature orange accents (`#EA580C`, `#F97316`, `#FFF7ED`).

### C. Motion & Scroll Architecture
- **Lenis (`SmoothScrollProvider`)** provides a single global smooth-scroll instance hooked into `gsap.ticker` and synchronized with `ScrollTrigger.update`, while respecting `prefers-reduced-motion`.
- **GSAP + ScrollTrigger** handles the Hero entrance timeline, `.text-mask` line reveals, section scroll triggers, and desktop process progress bar.
- **Framer Motion** handles interactive button feedback, `layoutId` pill indicators in `Navbar`, `Services`, and `FeaturedProjects`, and the mobile drawer transitions.
