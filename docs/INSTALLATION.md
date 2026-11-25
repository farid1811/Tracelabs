# Installation & Local Setup Guide

This guide describes how to clone, install, configure, and run the **TRACE Labs** website locally for development and testing.

---

## 1. Prerequisites

Verify that you have the following installed on your system:
- **Node.js:** `v20.x` or later (tested on `v24.18.1`). Verify with: `node -v`
- **npm:** `v10.x` or later (tested on `11.16.0`). Verify with: `npm -v`
- **Git:** Verify with: `git --version`

---

## 2. Clone & Install Dependencies

```bash
# Navigate to your workspace directory
cd /path/to/workspace

# Clone the repository
git clone https://github.com/tracelabs/trace-labs-website.git
cd trace-labs-website

# Install all npm dependencies
npm install
```

---

## 3. Configure Environment Variables

Create your local environment file:

```bash
cp .env.example .env.local
```

Open `.env.local` in your preferred editor:

```env
# Resend API Key (Optional for local development)
# If omitted, inquiries are logged to server console in safe mode
RESEND_API_KEY=re_your_api_key_here

# Destination mailbox where inquiries are dispatched
CONTACT_RECEIVER_EMAIL=contact@tracelabs.dev

# Public domain canonical URL
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

---

## 4. Run Development Server

```bash
npm run dev
```

The application will start on [http://localhost:3000](http://localhost:3000).

---

## 5. Build for Production

To test the production build locally:

```bash
# 1. Compile and bundle
npm run build

# 2. Start the production server
npm run start
```
