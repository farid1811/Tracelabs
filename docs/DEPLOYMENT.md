# Vercel Deployment & Production Operations Guide

## 1. Project & Workspace Isolation

> [!IMPORTANT]
> **Workspace Governance Rule:**
> TRACE Labs Website is deployed as its own isolated Vercel project (`trace-labs-website`, ID `prj_xxljlWqNB9dQiYDT01xGDsvVhqcv`).
> Do NOT link to, overwrite, or modify unrelated Vercel projects (such as `farid-portfolio` or `caterflow-chi.vercel.app`).

---

## 2. Live Deployment & Repository Metadata

| Item | Value |
| :--- | :--- |
| **Vercel Project** | `trace-labs-website` (`prj_xxljlWqNB9dQiYDT01xGDsvVhqcv`) |
| **Vercel Team / Scope** | `farid1811s-projects` (`team_4x51q0nyRaH3vBZ4axsna079`) |
| **GitHub Repository** | `https://github.com/farid1811/Tracelabs` |
| **Production Branch** | `master` |
| **Verified Production Commit** | `59b2816` (`chore: prepare TRACE Labs website for production deployment`) |
| **Framework** | Next.js `16.4.6` (App Router + Turbopack) |
| **Node.js Runtime** | `24.x` |
| **Primary Production URL** | `https://trace-labs-website-pi.vercel.app` |
| **Additional Production Aliases** | `https://trace-labs-website-farid1811s-projects.vercel.app`<br>`https://trace-labs-website-git-master-farid1811s-projects.vercel.app` |
| **Immutable Deployment URL** | `https://trace-labs-website-8veiccep0-farid1811s-projects.vercel.app` (`dpl_F55jjRHtc92zpsk3gcz6SYShqzxj`) |
| **Custom Domain Status** | Not yet attached (using `.vercel.app` production domains) |

---

## 3. Build & Security Configuration

- **Framework Preset:** `nextjs` (auto-detected `npm run build` / Next.js output)
- **Vercel Deployment Protection:** `ssoProtection` set to `preview` (preview URLs require Vercel team auth; production `.vercel.app` URL is publicly accessible)
- **Security Headers (`vercel.json`):**
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `X-XSS-Protection: 1; mode=block`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload` (enforced by Vercel HTTPS edge)

---

## 4. Environment Variables

Never commit secrets or `.env.local` to Git. Only variable **names** and purposes are listed below:

| Variable Name | Target(s) | Build / Runtime | Status on Vercel | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `CONTACT_RECEIVER_EMAIL` | Production, Preview, Development | Runtime | **Configured** (`contact@tracelabs.dev`) | Destination inbox for `/api/contact` inquiries |
| `RESEND_API_KEY` | Production, Preview | Runtime | **Pending (Optional Fallback Active)** | Resend API key for sending real transactional emails from `/api/contact` |
| `NEXT_PUBLIC_SITE_URL` | Production, Preview | Build & Runtime | Optional | Public canonical URL override (currently `SITE_CONFIG.domain` defaults to `https://tracelabs.dev`) |

> **Contact Form Safe Mode:** While `RESEND_API_KEY` is unset, `POST /api/contact` validates inputs with Zod, filters spam via the hidden `websiteUrl` honeypot, logs lead payloads to server telemetry, and returns HTTP 200 (`isConfigured: false`) without crashing. Add `RESEND_API_KEY` in Vercel Project Settings -> Environment Variables and redeploy when ready to activate live Resend email delivery.

---

## 5. Deployment Procedure

### Standard Git / Vercel Flow
1. Verify locally before pushing:
   ```bash
   npx tsc --noEmit
   npm run lint
   npm run build
   ```
2. Commit and push changes to `origin master` (`https://github.com/farid1811/Tracelabs`).
3. To ensure automatic deployments on every GitHub push, confirm `farid1811/Tracelabs` is linked under **Vercel Project Settings -> Git**.
4. For preview testing on a feature branch before production, push to a non-production branch or run `vercel deploy`; once verified, promote or deploy to production via `vercel --prod` or Vercel Dashboard.

---

## 6. Custom Domain Setup (Next Step When Ready)

No custom domain has been purchased or attached yet. When a domain (e.g., `tracelabs.dev`) is ready:
1. Open **Vercel Dashboard -> `trace-labs-website` -> Settings -> Domains**.
2. Add your custom domain and follow the exact `A` / `CNAME` DNS records displayed by Vercel for your domain registrar.
3. Wait for Vercel domain verification and automatic TLS/SSL provisioning.
4. Update `SITE_CONFIG.domain` in `src/lib/constants.ts` (or wire `NEXT_PUBLIC_SITE_URL`) if deploying under a domain other than `tracelabs.dev` so `canonical`, `sitemap.xml`, and `robots.txt` match the custom domain.

---

## 7. Rollback Procedure

1. Open **Vercel Dashboard -> `trace-labs-website` -> Deployments**.
2. Locate the last known-good `READY` production deployment (for example `dpl_F55jjRHtc92zpsk3gcz6SYShqzxj`).
3. Click the deployment menu (**...**) -> **Instant Rollback** (or run `vercel rollback <deployment-url>` via Vercel CLI).
4. Note: Rolling back via CLI pauses automatic production domain assignment until a subsequent deployment is promoted (`vercel promote`).

---

## 8. Known Limitations & Maintenance Notes

- **Email Delivery Pending Resend Key:** `/api/contact` currently runs in safe fallback mode until `RESEND_API_KEY` is configured and a sending domain is verified in Resend (`from: "TRACE Labs Inquiries <onboarding@resend.dev>"` in `src/app/api/contact/route.ts` should also be updated to your verified domain sender).
- **SEO Canonical / Sitemap Domain:** `robots.txt` and `sitemap.xml` currently reference `https://tracelabs.dev` from `SITE_CONFIG.domain`. Until that domain is connected, social cards and canonical tags point to `https://tracelabs.dev` while the live site is served on `https://trace-labs-website-pi.vercel.app`.
- **GitHub Visibility:** `https://github.com/farid1811/Tracelabs` is currently public. Switch it to Private in GitHub Repository Settings if source code should remain private.
- **No Separate Preview Run Before First Deploy:** Because a new Vercel project's first deployment automatically targets `production`, deployment `dpl_F55jjRHtc92zpsk3gcz6SYShqzxj` went live directly to production and was then verified end-to-end against the live URL.

---

## 9. Deployment Status Report (Verified November 27, 2026)

- **Build & Deployment State:** `READY` (`dpl_F55jjRHtc92zpsk3gcz6SYShqzxj`, Next.js `16.4.6`, built cleanly in 30s)
- **Live HTTP & Security Headers Check:** `GET /` returned `200 OK` with `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`.
- **Live Route & Asset Checks:** `/robots.txt` (`200`), `/sitemap.xml` (`200`), `/og-image.png` (`200`), `/non-existent-test` (branded `404` *"Out of Orbit"*), `POST /api/contact` with empty JSON (`400` validation response).
- **Live Browser & Motion Checks (`1440x900` & `390x844`):** White & Orange theme verified, 3-line Hero headline verified, Services tabs, Project filters, Privacy Policy modal, Contact client validation, mobile navigation drawer, Lenis/GSAP ScrollTrigger reveals, 0 console errors, 0 horizontal overflow.
