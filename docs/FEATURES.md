# TRACE Labs Website — Features & Specifications

## Section-by-Section Feature Breakdown

### Section 01: Navbar
- **Brand Identity:** Crisp White & Orange TRACE Labs vector emblem and `Digital Studio` sub-label.
- **Sticky Header:** Applies clean white backdrop blur and subtle border upon scrolling past 20px.
- **Scroll Spy:** Detects the visible section and animates the active navigation pill (`Home`, `Services`, `About`, `Projects`, `Process`, `Contact`).
- **Desktop CTA:** Direct `Let's Talk` button scrolling smoothly to `#contact`.
- **Mobile Drawer:** Slide-out menu with body scroll-lock and keyboard accessibility.

### Section 02: Hero
- **Human-Centered Messaging:** Masked 3-line display headline (*"Have an idea? / Let's build / something real."*) paired with plain-English studio positioning.
- **Interactive Studio Card (`SYS://ARCH.RUNBOOK`):** Clean White & Orange summary panel showing stack latency, strict TypeScript coverage, runtime stack, and execution flow.
- **Capability Band:** Quick overview strip for `Web & Software`, `Data & BI`, `Practical AI`, and `Automation`.

### Section 03: Principles (`03 // PRINCIPLES`)
- **Four Core Values:** *Built around your business*, *Code your team can keep*, *Useful tech, not hype*, and *Direct access to the builders*.
- **No Fake Claims:** Zero fabricated metrics, fake client logos, or inflated numbers.

### Section 04: Services (`01 // SERVICES`)
- **Four Interactive Service Modules:**
  1. `Web & App Development`
  2. `Data Analytics & Dashboards`
  3. `Practical AI Integration`
  4. `Workflow Automation`
- **Interactive Overview Panel:** Selecting any service updates the architecture diagram, deliverables checklist, and `Discuss This Service` CTA (which scrolls to `#contact` and pre-selects that service).

### Section 05: About (`04 // ABOUT US`)
- **Studio Narrative:** *"A small studio by choice"* — explains working directly with the engineers planning and building the product without agency layers.
- **Three Commitments:** *Built to last*, *Honest advice first*, and *Automation where it helps*.

### Section 06: Selected Projects (`02 // WORK`)
- **Projects:**
  - **CaterFlow (`Live Product`):** Online Catering Ordering & Kitchen Dispatch App (*Laravel, PHP, Blade, Tailwind CSS, Alpine.js* — `https://caterflow-chi.vercel.app/`).
  - **Foresight IQ (`In-House R&D`):** Time-Series Demand Forecasting Prototype (*Python, FastAPI, Pandas, Scikit-Learn, React*).
  - **TRACE Labs Website (`Studio Site`):** Custom Next.js 16 studio platform (*Next.js, React, TypeScript, Tailwind CSS, Framer Motion, Resend*).
- **Category Filter Tabs:** Toggle between `All Projects`, `Live Product`, `In-House R&D`, and `Studio Site`.

### Section 07: Process (`05 // PROCESS`)
- **Four-Stage Flow:** *Understand the problem*, *Pick the right plan*, *Build and test in weekly steps*, and *Launch and stick around*.
- **Deliverables List:** Plain-English deliverables listed under `What you get` for each stage.

### Section 08: Why Us (`06 // WHY US`)
- **Six Working Standards:** *Business goals come first*, *Simple over over-engineered*, *Careful code, no shortcuts*, *Ready for real traffic*, *Direct communication*, and *Support after launch*.

### Section 09: Contact (`07 // CONTACT`)
- **Form Fields:** Full Name, Email Address, Company Name (optional), Project Budget (optional), Service selection, and Project Description.
- **Spam Protection:** Hidden honeypot field (`websiteUrl`) that silently catches automated spam submissions.
- **Validation:** React Hook Form + Zod validation on both client and `/api/contact`.
- **Resend Integration:** Sends White & Orange HTML emails via Resend, with safe telemetry logging when `RESEND_API_KEY` is omitted.

### Section 10: Footer & Legal
- **Direct Contact:** Verified `contact@tracelabs.dev` link and `Start a Conversation` action.
- **Social Profiles:** Links to GitHub, LinkedIn, and Upwork.
- **Privacy Policy Modal:** Plain-English modal explaining collection, usage, security, third-party services, and user rights.
