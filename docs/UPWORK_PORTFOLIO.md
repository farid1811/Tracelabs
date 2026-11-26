# Upwork Portfolio Case Study: TRACE Labs Digital Studio Website

## Project Overview

- **Title:** TRACE Labs — Digital Studio Website & Lead Generation Platform
- **Role:** Full-Stack Web Developer & UI/UX Designer
- **Client / Context:** In-House Digital Studio (TRACE Labs)
- **Primary Deliverable:** Custom Landing Page, Interactive Service Showcase & Validated Lead Pipeline
- **Tech Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, GSAP, Framer Motion, Lenis, React Hook Form, Zod, Resend, Vercel

---

## 1. Project Background & Challenge

TRACE Labs needed a modern, honest studio website to present its services in web & app development, data analytics & dashboards, practical AI integration, and workflow automation.

The main objectives were:
1. **Clear Brand Positioning:** Communicate capabilities directly to founders, small businesses, and growing teams in plain English without corporate buzzwords.
2. **Reliable Inbound Lead Flow:** Build a type-safe project inquiry form with client/server validation, honeypot spam protection, and email dispatch via Resend.
3. **Custom Engineering Over Templates:** Avoid generic agency templates and unverified vanity metrics in favor of clean typography, interactive service breakdowns, and verified project demos.

---

## 2. Technical Architecture & Implementation

### A. Next.js 16 App Router & Static Generation
- Built for fast page loads using Static Site Generation (SSG) with `next/font/google` (`Space Grotesk` + `Inter`).
- Static prerendering for `/`, `/_not-found`, `/sitemap.xml`, and `/robots.txt`.

### B. Clean White & Orange Design System
- Built around a crisp white (`#FFFFFF`) and warm off-white (`#FAFAFA`) palette, subtle `#E5E7EB` hairline borders, `#111827` charcoal typography, and `#EA580C` / `#F97316` orange accents.
- Coordinated motion architecture pairing **Lenis** smooth scrolling, **GSAP ScrollTrigger** section reveals, and **Framer Motion** interactive controls.

### C. End-to-End Type-Safe Lead Pipeline
- Multi-field project inquiry form built with **React Hook Form** and **Zod**.
- Shared validation rules run on both the client form and the `/api/contact` serverless route handler.
- Includes a hidden honeypot field (`websiteUrl`) for spam filtering and **Resend** HTML email delivery with safe fallback logging when no API key is configured.

### D. Featured Work Showcase
- **CaterFlow (`Live Product`):** Online catering ordering and kitchen dispatch app built with Laravel, PHP, Blade, Tailwind CSS, and Alpine.js (`https://caterflow-chi.vercel.app/`).
- **Foresight IQ (`In-House R&D`):** Time-series demand forecasting prototype built with Python, FastAPI, Pandas, Scikit-Learn, and React.
- **TRACE Labs Website (`Studio Site`):** The custom Next.js studio platform itself.

---

## 3. Key Deliverables & Verification

- **10 Modular Sections:** Navbar, Hero, Principles, Interactive Services, About, Selected Projects, 4-Stage Process, Why Us, Contact Form, and Footer with Privacy Policy modal.
- **Clean TypeScript & Lint Checks:** Passed `tsc --noEmit`, `npm run lint`, and `npm run build` with zero errors or warnings.
- **Vercel Ready:** Configured with security headers (`vercel.json`) and isolated environment configuration.

---

## 4. Skills Demonstrated for Upwork Clients

- **Full-Stack Next.js 16 & React 19 Architecture**
- **Custom UI/UX & Tailwind CSS v4 Design Systems**
- **GSAP, Framer Motion & Lenis Motion Engineering**
- **TypeScript & Defensive Zod API Validation**
- **Technical SEO, Accessibility & Web Performance**
