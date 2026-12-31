# CivicResolve — Civic Complaint & Ward Tracker

Mobile-first civic complaint web app with a companion **Municipal Officer / Admin Dashboard**, powered by React, TypeScript, Tailwind CSS v4, and Supabase.

## Features
- **Phone OTP & Email Login** — Private contact details; public ward tickets always display `"Ward Resident"`.
- **Municipal Location Hierarchy** — Cascading `Taluk → Municipality → Ward → Area → Street` selector with GPS assist.
- **Ward Transparency Feed** — Browse open complaints in your ward, filter by category, sort by community impact, and upvote (`"I'm affected too"`) instead of filing duplicates.
- **3-Step Complaint Wizard** — Pick category & sub-issue, attach up to 3 photos + live GPS pin, and get smart duplicate detection before submitting.
- **End-to-End Ticket Tracking** — `Submitted → Acknowledged → In Progress → Resolved` timeline with officer notes.
- **Officer & Admin Dashboard** — KPI strip, filters, priority queue, live status & department updates, and Master Data editor for adding Wards and Streets.

## Quick Start

```bash
npm install
npm run dev
```

By default (with no `.env` configured), the app runs smoothly in **local demo mode** backed by `localStorage` so you can test every citizen and officer workflow immediately.

## Connect Live Supabase Backend
1. Create a Supabase project.
2. Run [`supabase/schema.sql`](supabase/schema.sql) in **Supabase Dashboard → SQL Editor** to create tables, triggers, Row-Level Security policies, the `ticket-photos` storage bucket, and seed categories/departments.
3. Copy `.env.example` to `.env` and fill in:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
4. Enable **Email** sign-in in Supabase **Authentication → Providers** (and optionally toggle off **Confirm email** until custom SMTP / OTP verification is configured).
5. Restart `npm run dev`.

## Deploy Frontend Live (GitHub Pages or Vercel)

The Supabase backend stays hosted on Supabase; the Vite frontend builds into static files in `dist/`.

### Option A — GitHub Pages (Automated via GitHub Actions)
This repo includes [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), [`public/404.html`](public/404.html) (for `/admin` route refresh support), and subpath-aware asset paths.

1. Push this project to a GitHub repository (`main` branch). **Do not commit `.env`.**
2. Go to **GitHub → Settings → Secrets and variables → Actions → Variables** (or **Secrets**) and add:
   - `VITE_SUPABASE_URL` — your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY` — your Supabase publishable (`anon`) key
3. Go to **GitHub → Settings → Pages → Source** and choose **GitHub Actions**.
4. Push to `main` (or run the workflow manually from **Actions**). Your live site will be available at `https://<username>.github.io/<repo>/` (and admin portal at `/admin`).
5. Add your live URL to **Supabase → Authentication → URL Configuration → Site URL & Redirect URLs**.

### Option B — Vercel (Connected to GitHub)
This repo includes [`vercel.json`](vercel.json) with SPA rewrites and security headers.

1. Import your GitHub repo in [Vercel](https://vercel.com).
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in **Environment Variables**.
3. Deploy. Every push to `main` updates your live HTTPS URL automatically.
4. Add your live Vercel URL to **Supabase → Authentication → URL Configuration**.
