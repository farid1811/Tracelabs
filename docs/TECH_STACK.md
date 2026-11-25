# Technology Stack Documentation

## 1. Core Framework & Runtime
- **Next.js 16.4.6 (App Router):** The React Framework for the Web. Powers server-side rendering, static generation, file-system routing, and built-in edge/node serverless functions.
- **React 19.3.0 & React DOM:** Powers modular component hierarchy and concurrent hydration.
- **Node.js (v24 runtime compatible, LTS v20+ supported):** JavaScript runtime.

---

## 2. Motion & Smooth Scrolling Architecture
- **Lenis (`lenis`):** Centralized smooth scrolling provider synchronized with the GSAP ticker and ScrollTrigger. Provides natural momentum scrolling and respects `prefers-reduced-motion`.
- **GSAP (`gsap` + `gsap/ScrollTrigger`):** Drives cinematic hero sequence, masked headline reveals, asymmetric card scroll-triggers, and process timeline expansion.
- **Motion (`framer-motion`):** Powers micro-interactions, spring buttons, tab indicator layouts (`layoutId`), mobile drawer transitions, and UI feedback.

---

## 3. Languages & Compilers
- **TypeScript (v5.x):** Strict type safety enabled across all modules (`strict: true`, `noImplicitAny: true`).
- **Turbopack:** Next.js native rust-based bundler and asset pipeline.

---

## 4. Styling & Design System
- **Tailwind CSS (v4.3.3):** Utility-first CSS framework with native `@theme` CSS variable bindings.
- **Space Grotesk:** Primary heading font via `next/font/google` (`display: swap`).
- **Inter:** Body typography via `next/font/google` (`display: swap`).
- **Lucide React:** Modern, scalable vector icon library.

---

## 5. State Management & Form Handling
- **React Hook Form (v7.x):** High-performance, uncontrolled form state management with minimal re-renders.
- **Zod (v4.x):** TypeScript-first schema declaration and runtime validation library.
- **@hookform/resolvers:** Official bridge connecting Zod schema validation to React Hook Form.

---

## 6. Communications & API Integration
- **Resend SDK (v6.x):** Developer-first email API for delivering formatted HTML project inquiries directly to the agency mailbox.

---

## 7. Hosting & Cloud Infrastructure
- **Vercel Platform:** Edge network deployment, automated HTTPS, serverless function invocation, and custom domain routing.
