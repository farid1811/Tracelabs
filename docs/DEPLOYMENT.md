# Vercel Deployment & Production Operations Guide

## 1. Scope & Isolation Notice

> [!IMPORTANT]
> **Workspace Governance Rule:**
> TRACE Labs Website must be deployed as a **distinct, isolated Vercel project** (`trace-labs-website`).
> Do NOT link to or overwrite existing Vercel projects such as CaterFlow (`caterflow-chi.vercel.app`).

---

## 2. Vercel Configuration Overview

A `vercel.json` file is committed to the repository root specifying:
- **Framework:** `nextjs`
- **Security Headers:**
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `X-XSS-Protection: 1; mode=block`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`

---

## 3. Deployment Methods

### Option A: Via Vercel Dashboard (Recommended)

1. Push the code to a private GitHub repository (`tracelabs/trace-labs-website`).
2. Log into the [Vercel Dashboard](https://vercel.com/dashboard).
3. Click **Add New...** > **Project**.
4. Import `trace-labs-website`.
5. In **Build & Development Settings**, confirm:
   - Framework Preset: `Next.js`
   - Root Directory: `./` (or `trace-labs-website` if in a monorepo)
6. In **Environment Variables**, add:
   - `RESEND_API_KEY`: Your live API key from [Resend](https://resend.com/api-keys).
   - `CONTACT_RECEIVER_EMAIL`: `contact@tracelabs.dev` (or your preferred inbox).
   - `NEXT_PUBLIC_SITE_URL`: `https://tracelabs.dev`
7. Click **Deploy**.

---

### Option B: Via Vercel CLI

```bash
# Ensure you are in the trace-labs-website directory
cd trace-labs-website

# Link to a NEW Vercel project (do not link to caterflow)
vercel link

# Add environment variables
vercel env add RESEND_API_KEY production
vercel env add CONTACT_RECEIVER_EMAIL production
vercel env add NEXT_PUBLIC_SITE_URL production

# Deploy to production
vercel --prod
```

---

## 4. Post-Deployment Verification Checklist

1. [ ] Homepage renders with the clean White (`#FFFFFF`) & Orange (`#EA580C`) design system and 3-line Hero headline.
2. [ ] Navigation links scroll smoothly to each section anchor via Lenis.
3. [ ] Mobile drawer menu opens and closes cleanly on touch devices.
4. [ ] Services interactive selector updates the architecture schematic and pre-fills the contact form.
5. [ ] Project filter tabs toggle between All Projects, Live Product, In-House R&D, and Studio Site.
6. [ ] Contact form validates inputs properly and dispatches email via Resend.
7. [ ] `/robots.txt` and `/sitemap.xml` return valid HTTP 200 responses.
8. [ ] Social sharing preview renders with title, description, and White & Orange branding.
