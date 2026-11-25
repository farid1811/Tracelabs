# Technology Stack Documentation

## 1. Core Framework & Runtime
- **Next.js 16.4.6 (App Router):** The React Framework for the Web. Powers server-side rendering, static generation, file-system routing, and built-in edge/node serverless functions.
- **React 19.3.0 & React DOM:** Powers modular component hierarchy and concurrent hydration.
- **Node.js (v24 runtime compatible, LTS v20+ supported):** JavaScript runtime.

---

## 2. Languages & Compilers
- **TypeScript (v5.x):** Strict type safety enabled across all modules (`strict: true`, `noImplicitAny: true`).
- **Turbopack:** Next.js native rust-based bundler and asset pipeline.

---

## 3. Styling & Design System
- **Tailwind CSS (v4.3.3):** Utility-first CSS framework with native `@theme` CSS variable bindings.
- **Space Grotesk:** Primary heading font via `next/font/google` (`display: swap`).
- **Inter:** Body typography via `next/font/google` (`display: swap`).
- **Lucide React:** Modern, scalable vector icon library.

---

## 4. State Management & Form Handling
- **React Hook Form (v7.x):** High-performance, uncontrolled form state management with minimal re-renders.
- **Zod (v3.x):** TypeScript-first schema declaration and runtime validation library.
- **@hookform/resolvers:** Official bridge connecting Zod schema validation to React Hook Form.

---

## 5. Communications & API Integration
- **Resend SDK (v4.x):** Developer-first email API for delivering formatted HTML project inquiries directly to the agency mailbox.

---

## 6. Hosting & Cloud Infrastructure
- **Vercel Platform:** Edge network deployment, automated HTTPS, serverless function invocation, and custom domain routing.
