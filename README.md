# TRACE Labs — Premium Business Landing Page & Agency Platform

> **Turn Ideas Into Impact.**  
> *We transform business challenges into digital solutions through software engineering, data intelligence, AI, and automation.*

[![Next.js 16](https://img.shields.io/badge/Next.js-16.4.6-000000?style=flat&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![React Hook Form](https://img.shields.io/badge/React_Hook_Form-v7-EC5990?style=flat&logo=reacthookform&logoColor=white)](https://react-hook-form.com/)
[![Zod](https://img.shields.io/badge/Zod-Validation-3E67B1?style=flat&logo=zod&logoColor=white)](https://zod.dev/)
[![Resend](https://img.shields.io/badge/Resend-Email_API-000000?style=flat&logo=resend&logoColor=white)](https://resend.com/)

---

## 1. Executive Summary

**TRACE Labs** is a specialized digital solutions studio catering to startups, SMEs, fast-moving entrepreneurs, and international organizations seeking high-velocity digital execution.

This repository houses the modern, high-performance web platform engineered to serve as both the primary business lead generation engine for TRACE Labs and an authoritative Upwork portfolio demonstration of senior full-stack development, UI/UX design, and defensive software architecture.

---

## 2. Brand & Design System

### Visual Identity
- **Primary Background:** `#080F1F` (Deep Slate Navy)
- **Secondary Surface:** `#101C32` (Deep Navy Layer)
- **Card Background:** `#0C172E` (Frosted Bordered Surface)
- **Primary Accent:** `#2563EB` (Electric Blue)
- **Highlight Color:** `#60A5FA` (Luminous Sky Blue)
- **Primary Text:** `#F8FAFC` (Clean High-Contrast White)
- **Secondary Text:** `#94A3B8` (Muted Slate)

### Typography
- **Headings:** `Space Grotesk` (via `next/font/google` with zero layout shift)
- **Body:** `Inter` (via `next/font/google` optimized for readability)

---

## 3. Implemented Sections

1. **Header & Navbar:** Responsive navigation with brand emblem, sticky blur header on scroll, active section indicator, desktop CTA, and an accessible mobile slide-out drawer.
2. **Hero Section:** High-contrast headline (*"Build Smarter. Create Impact. Scale Beyond."*), authentic positioning copy, dual CTAs (*Start a Project* & *Explore Our Work*), and an interactive technology console visualization.
3. **Value Proposition:** 4 grounded principles (*Business-Driven Solutions*, *Scalable Technology*, *Practical Innovation*, *Collaborative Development*), avoiding vanity metrics and fabricated stats.
4. **Services Grid:** 4 comprehensive capability modules (*Web & Application Development*, *Data Analytics & BI*, *AI Solutions & Integration*, *Business Process Automation*) with checklists and interactive inquiry pre-fill actions.
5. **About Section:** Transparent, honest narrative positioning TRACE Labs as an agile technical studio building bespoke software while advancing proprietary product lines.
6. **Featured Projects:** Verified case studies featuring:
   - **CaterFlow:** Adaptive E-Catering Management Application (*Laravel, PHP, Blade, Tailwind CSS, Alpine.js* — [Live Demo](https://caterflow-chi.vercel.app/))
   - **Foresight IQ:** Predictive Time-Series Forecasting Platform (*Python, FastAPI, Scikit-Learn, React*)
   - **TRACE Labs Platform:** Next.js App Router Agency Architecture (*Next.js 16, TypeScript, Tailwind, Resend*)
7. **Development Process:** 4-stage agile lifecycle (*01 Discover, 02 Strategize, 03 Build, 04 Deliver*) with responsive connected progress line and deliverable breakdowns.
8. **Why Choose Us:** 6 commercial and engineering pillars detailing structured typing, zero over-engineering, transparent client access, and post-launch enhancement.
9. **Contact & Lead Pipeline:** Full React Hook Form + Zod validated form with anti-spam honeypot, accessible error states, loading feedback, and Resend email dispatch integration.
10. **Footer & Legal:** Brand identity, contact SLA notice, verified social links (GitHub, LinkedIn, Upwork), accessible Privacy Policy modal, and back-to-top interaction.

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

*Note: If `RESEND_API_KEY` is not provided, the contact API runs in safe mode, logging leads to server telemetry while keeping the application fully functional and buildable.*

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

Copyright &copy; 2026 TRACE Labs. All rights reserved.
