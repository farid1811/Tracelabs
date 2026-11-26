# TRACE Labs — Digital Studio Landing Page & Portfolio Platform

> **Turn Ideas Into Impact.**  
> *We build web software, data tools, practical AI, and workflow automations that solve real problems for your business.*

[![Next.js 16](https://img.shields.io/badge/Next.js-16.4.6-000000?style=flat&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![React Hook Form](https://img.shields.io/badge/React_Hook_Form-v7-EC5990?style=flat&logo=reacthookform&logoColor=white)](https://react-hook-form.com/)
[![Zod](https://img.shields.io/badge/Zod-Validation-3E67B1?style=flat&logo=zod&logoColor=white)](https://zod.dev/)
[![Resend](https://img.shields.io/badge/Resend-Email_API-000000?style=flat&logo=resend&logoColor=white)](https://resend.com/)

---

## 1. Executive Summary

**TRACE Labs** is a digital studio working with founders, small businesses, and growing teams to build custom web software, data dashboards, practical AI tools, and workflow automation.

This repository contains the official TRACE Labs website, built for business lead generation and as a live engineering portfolio showcase using Next.js App Router, TypeScript, Tailwind CSS v4, GSAP, Framer Motion, Lenis, React Hook Form, Zod, and Resend.

---

## 2. Brand & Design System (White & Orange)

### Visual Identity
- **Primary Canvas:** `#FFFFFF` (Crisp White)
- **Secondary Alternating Surface:** `#FAFAFA` (Soft Warm Off-White)
- **Tinted Accent Surface:** `#FFF7ED` / `#FFEDD5` (Soft Orange Tint)
- **Borders:** `#E5E7EB` (Subtle Neutral Hairline) & `#FED7AA` (Accent Border)
- **Primary Orange Accent:** `#EA580C` (Vibrant Orange) / `#C2410C` (Hover & Deep Orange)
- **Highlight Orange:** `#F97316`
- **Primary Text:** `#111827` (High-Contrast Charcoal)
- **Secondary Text:** `#4B5563` / `#6B7280` (Readable Slate Gray)

### Typography
- **Headings:** `Space Grotesk` (via `next/font/google`)
- **Body:** `Inter` (via `next/font/google`)

---

## 3. Implemented Sections

1. **Header & Navbar:** Sticky glass header on scroll, TRACE Labs emblem, scroll-spy pill navigation (`Home`, `Services`, `About`, `Projects`, `Process`, `Contact`), `Let's Talk` CTA, and accessible mobile drawer.
2. **Hero Section:** Masked 3-line display headline (*"Have an idea? / Let's build / something real."*), concise positioning, `Start a Project` & `See Our Work` CTAs, interactive `SYS://ARCH.RUNBOOK` overview card, and 4-column capability footer band.
3. **Principles (`03 // PRINCIPLES`):** Four practical principles (*Built around your business*, *Code your team can keep*, *Useful tech, not hype*, *Direct access to the builders*).
4. **Services (`01 // SERVICES`):** Interactive discipline selector and detail view for four core services (*Web & App Development*, *Data Analytics & Dashboards*, *Practical AI Integration*, *Workflow Automation*) with architecture schematics and direct pre-filled inquiry actions.
5. **About (`04 // ABOUT US`):** Clear studio positioning (*"A small studio by choice"*) and three engineering commitments (*Built to last*, *Honest advice first*, *Automation where it helps*).
6. **Selected Projects (`02 // WORK`):** Filterable showcase (`All Projects`, `Live Product`, `In-House R&D`, `Studio Site`) featuring:
   - **CaterFlow:** Online Catering Ordering & Kitchen Dispatch App (*Laravel, PHP, Blade, Tailwind CSS, Alpine.js* — [Live Demo](https://caterflow-chi.vercel.app/))
   - **Foresight IQ:** Time-Series Demand Forecasting Prototype (*Python, FastAPI, Pandas, Scikit-Learn, React*)
   - **TRACE Labs Website:** Custom Next.js 16 studio website (*Next.js, React, TypeScript, Tailwind CSS, Framer Motion, Resend*)
7. **Process (`05 // PROCESS`):** Four-stage delivery flow (*Understand the problem*, *Pick the right plan*, *Build and test in weekly steps*, *Launch and stick around*) with scroll-linked progress line and clear deliverables.
8. **Why Us (`06 // WHY US`):** Six-cell studio standard grid highlighting direct communication, simple architecture, careful typing, and post-launch support.
9. **Contact (`07 // CONTACT`):** React Hook Form + Zod validated form with anti-spam honeypot, budget & service selection, accessible error/success feedback, and Resend email dispatch.
10. **Footer & Legal:** Global availability badge, verified links (GitHub, LinkedIn, Upwork), plain-English Privacy Policy modal, and smooth back-to-top button.

---

## 4. Quick Start & Installation

### Prerequisites
- Node.js `v20.x` or later (tested on `v24.18.1`)
- npm `10.x` or later

### Installation Steps

```bash
# Clone the repository
git clone https://github.com/tracelabs/trace-labs-website.git
cd trace-labs-website

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env.local

# Start development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) in your browser.

---

## 5. Environment Variables

Create `.env.local` in the project root:

```env
# Resend API Key for dispatching email inquiries
RESEND_API_KEY=re_your_api_key_here

# Destination email for lead routing
CONTACT_RECEIVER_EMAIL=contact@tracelabs.dev

# Canonical base URL
NEXT_PUBLIC_SITE_URL=https://tracelabs.dev
```

*Note: If `RESEND_API_KEY` is not provided, `/api/contact` runs in safe mode, logging leads to server telemetry while keeping the form functional.*

---

## 6. Testing & Quality Assurance

```bash
# Run TypeScript compilation check
npx tsc --noEmit

# Run ESLint code quality audit
npm run lint

# Build optimized production bundle
npm run build

# Start production server
npm run start
```

---

## 7. Documentation Index

- [Architecture & Design Decisions](docs/ARCHITECTURE.md)
- [Technology Stack Reference](docs/TECH_STACK.md)
- [Installation & Local Setup](docs/INSTALLATION.md)
- [Vercel Deployment Guide](docs/DEPLOYMENT.md)
- [Features & Specifications](docs/FEATURES.md)
- [QA Verification & Test Report](docs/QA_REPORT.md)
- [Upwork Portfolio Case Study](docs/UPWORK_PORTFOLIO.md)

---

## 8. License

Copyright &copy; 2026 TRACE Labs Digital Solutions. All rights reserved.
