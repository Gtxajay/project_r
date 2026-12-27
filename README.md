# Project_R

**Structured academic study materials, unit-wise notes, and exam-track preparation for CSE students.**

Project_R organizes semester coursework by subject, syllabus unit, and examination track (CAT 1, CAT 2, and Semester Examination) so students can spend less time hunting through scattered folders and more time studying.

Live deployment: **[https://studyr.vercel.app](https://studyr.vercel.app)**

---

## Problem & Vision

College study materials are often fragmented across messaging threads, shared drives, and unindexed PDFs—making it hard to know which topics belong to CAT 1, CAT 2, or the full end-semester exam.

**Project_R** provides a single, structured academic hub (starting with the CSE department):
- Every subject follows a consistent **5-unit syllabus structure**.
- Materials, important questions, and curated YouTube resources are mapped directly to **CAT 1**, **CAT 2**, and **Semester** portions.
- Private PDFs are served through short-lived signed URLs rather than permanent public bucket links.

> **Academic Disclaimer:** Important questions on Project_R are team-prepared study predictions based on previous question papers and the current syllabus. They are preparation resources and are not guaranteed to appear in the actual examination.

---

## Features

### Implemented
- **Public Subject Catalog & Discovery** ([`/`](src/app/page.tsx), [`/subjects`](src/app/subjects/page.tsx))
  - Case-insensitive search by subject name, category, or semester (e.g., `Sem 3`), semester filter chips, and a global `Ctrl/Cmd+K` Command Palette ([`CommandPalette.tsx`](src/components/layout/CommandPalette.tsx)) searching published subjects and material titles.
  - ISR caching (`revalidate = 300`) with `<Suspense>` streaming and skeleton loaders.
- **Subject Workspace** ([`/subjects/[subject]`](src/app/subjects/[subject]/page.tsx))
  - 5-unit syllabus overview with derived exam-track coverage:
    - **CAT 1**: Units 1, 2, and first half of Unit 3
    - **CAT 2**: Second half of Unit 3, Units 4, and 5
    - **Semester Exam**: Units 1–5
  - Sticky scroll-spy section navigation, collapsible unit topic lists, diagram/flow notes, `"New"` badges for materials updated within 7 days, and curated YouTube video/playlist cards ([`YoutubeCard.tsx`](src/components/subjects/YoutubeCard.tsx)).
- **Exam-Eve Revision Mode** ([`/subjects/[subject]/revise`](src/app/subjects/[subject]/revise/page.tsx))
  - Distraction-free view scoped to `cat1`, `cat2`, or `semester` with tab switching and a **Print / Save as PDF** stylesheet.
- **Student Tools (No Login Required)**
  - Device-local topic progress checklist with SVG progress ring ([`UnitProgressChecklist.tsx`](src/components/subjects/UnitProgressChecklist.tsx)) and WhatsApp / copy-link sharing ([`ShareSubjectButtons.tsx`](src/components/subjects/ShareSubjectButtons.tsx)).
- **Private PDF Delivery** ([`/materials/[id]/file`](src/app/materials/[id]/file/route.ts))
  - Validates UUIDs and storage paths, checks `publication_status = 'published'`, and redirects (`302`, `Cache-Control: no-store`) to a 120-second Supabase Storage signed URL.
- **Protected Admin Workspace** ([`/admin`](src/app/admin/%28protected%29/page.tsx))
  - Email/password login, password recovery, `proxy.ts` session refresh, server-side `auth.getUser()` + `is_admin()` RPC verification ([`require-admin.ts`](src/lib/auth/require-admin.ts)), and Supabase RLS.
  - Full management for **Subjects** ([`/admin/subjects`](src/app/admin/%28protected%29/subjects/page.tsx)), **Units 1–5** ([`/admin/subjects/[slug]/units`](src/app/admin/%28protected%29/subjects/%5Bslug%5D/units/page.tsx)), **PDF Materials** (upload up to 49 MB with magic-byte validation, draft/direct publish, metadata edit, review status, PDF preview, replace, and delete), and **YouTube Resources** ([`/admin/youtube`](src/app/admin/%28protected%29/youtube/page.tsx)).
- **Report Incorrect Material (API & Database Layer)**
  - Signed public submission endpoint ([`POST /api/reports`](src/app/api/reports/route.ts)) backed by `submit_material_report()` in [`20261218213406_report_incorrect_material.sql`](supabase/migrations/20261218213406_report_incorrect_material.sql) with HMAC verification, one-time nonces, and per-reporter rate limiting.
- **Hardening & Brand**
  - Custom SVG/PNG app icons, web manifest, dynamic Open Graph images, and security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS in production, and `Content-Security-Policy-Report-Only`) in [`next.config.ts`](next.config.ts).

### Planned
- Public **"Report issue"** button inside [`MaterialCard.tsx`](src/components/materials/MaterialCard.tsx) and admin report triage queue at `/admin/reports`.
- Transitioning `Content-Security-Policy-Report-Only` to an enforcing `Content-Security-Policy` header after production console verification.
- Multi-department expansion beyond CSE.

---

## Technology Stack

Project_R uses **Next.js** for both frontend rendering and server-side backend endpoints, paired with **Supabase** for managed PostgreSQL, authentication, and private file storage.

### Frontend
- Next.js 16.5.2 (App Router, Turbopack)
- React 19.3.1
- TypeScript 5
- Tailwind CSS v4 (`@theme inline`)

### Backend
- Next.js Route Handlers (server-side API endpoints)
- Supabase Auth (Email/Password)
- `@supabase/ssr`
- Server-side validation and business logic

### Database & Storage
- Supabase PostgreSQL
- Row Level Security (RLS)
- Private Supabase Storage (`study-materials`)
- `@supabase/supabase-js`

### Development & Deployment
- ESLint 10
- Node.js `node:test`
- Vercel

---

## Architecture

```mermaid
flowchart LR
  Student["Student Browser"] -->|ISR / SSR Pages| NextPublic["Next.js Public Routes<br/>/, /subjects, /subjects/[slug], /revise"]
  Student -->|GET /materials/id/file| PdfRoute["PDF Route Handler<br/>(Published Only)"]
  Student -->|POST /api/reports| ReportApi["Reports API<br/>(HMAC + IP Hash)"]

  Admin["Admin Browser"] -->|Cookie Session| Proxy["src/proxy.ts<br/>(getClaims Session Refresh)"]
  Proxy --> AdminRoutes["Protected /admin & /api/admin/*<br/>(requireAdmin / verifyAdminUser)"]

  NextPublic -->|Publishable Key| SupaPub["Supabase Postgres<br/>(Public Read RLS)"]
  PdfRoute -->|Verify publication_status = 'published'| SupaPub
  PdfRoute -->|120s Signed URL| SupaStorage["Private Storage Bucket<br/>(study-materials)"]
  ReportApi -->|submit_material_report RPC| SupaPub
  AdminRoutes -->|Auth SSR Client + is_admin RPC| SupaAuth["Supabase Auth, Postgres & Storage<br/>(Admin RLS)"]
```

---

## Project Structure

```text
project_r/
├── next.config.ts                 # Turbopack CSS rules & HTTP security headers
├── package.json                   # Scripts & dependencies
├── public/images/team/            # Team portraits used on /about
├── supabase/migrations/           # SQL migration for material_reports & RPC
└── src/
    ├── proxy.ts                   # Next.js 16 session refresh for /admin/*
    ├── app/
    │   ├── page.tsx               # Homepage (Hero, stats, bento, tracks, subjects)
    │   ├── about/page.tsx         # Knowledge Lead & team page
    │   ├── subjects/              # Catalog, [subject] detail, and revise mode
    │   ├── materials/[id]/file/   # Public signed-URL PDF redirect route
    │   ├── api/reports/           # Public HMAC-signed material report endpoint
    │   ├── api/admin/materials/   # Admin material CRUD, publication & PDF preview/replace
    │   └── admin/                 # Auth pages + protected CMS routes
    ├── components/
    │   ├── admin/                 # Admin shell, subject, unit, material & YouTube managers
    │   ├── auth/                  # Login, sign-out & password recovery forms
    │   ├── brand/                 # Project_R Logo component
    │   ├── layout/                # Navbar, CommandPalette, Footer, SiteChrome
    │   ├── materials/             # MaterialCard
    │   ├── subjects/              # SubjectSearch, SubjectCard, YoutubeCard, student tools
    │   └── ui/                    # Reusable Button, Card, Badge, Input, Toast, EmptyState
    ├── data/
    │   ├── subjects.ts            # Single source of truth for EXAM_COVERAGE helpers
    │   └── team.ts                # Knowledge Lead & team metadata
    ├── lib/
    │   ├── admin/                 # Admin server queries (subjects, units, materials, youtube)
    │   ├── auth/                  # verifyAdminUser(), requireAdmin(), safe-redirect
    │   ├── constants/             # IMPORTANT_QUESTIONS_DISCLAIMER
    │   ├── storage/               # Storage path & 49 MB PDF magic-byte validation
    │   ├── subjects/              # Cached public queries & DB-to-UI mappers
    │   ├── supabase/              # Cookie-free server client & SSR/browser auth clients
    │   └── youtube/               # Strict YouTube URL/ID parser & validator
    └── types/                     # database.ts & subject.ts TypeScript definitions
```

---

## Local Development Quickstart

### Prerequisites
- Node.js 20+ and `npm`
- A Supabase project with the Project_R schema, `is_admin()` RPC, and private `study-materials` Storage bucket configured

### Setup

1. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/Gtxajay/project_r.git
   cd project_r
   npm install
   ```

2. Create `.env.local` in the project root with the required environment variables (see below).

3. Run the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

### Available Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint across the repository |
| `npx tsc --noEmit` | Run TypeScript type checking |
| `node --test src/lib/storage/paths.test.mjs` | Run storage path unit tests |

---

## Environment Variables

Configure these in `.env.local` for local development and in your Vercel project settings for deployment:

| Variable | Scope | Description |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Public & Server | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public & Server | Supabase publishable (anon) key; never use a service-role key |
| `REPORT_HMAC_SECRET` | Server-only | 64-character lowercase hex secret matching `private.app_secrets` (`report_hmac_secret`) for `POST /api/reports` |

---

## Deployment

Project_R is deployed on Vercel at **[https://studyr.vercel.app](https://studyr.vercel.app)**.
- Public routes (`/`, `/subjects`, `/about`) use Incremental Static Regeneration (`revalidate = 300`) with on-demand `revalidatePath()` triggered by admin mutations.
- Admin routes (`/admin/*`), admin APIs (`/api/admin/*`), `/api/reports`, and `/materials/[id]/file` remain dynamic (`force-dynamic`) with `Cache-Control: no-store` on sensitive responses.

---

## Current Status & Roadmap

- **Current status**: Core public browsing, exam-track navigation, Revision Mode, private PDF signed-URL delivery, and the protected Admin CMS (Subjects, Units, Materials, YouTube) are implemented and live. The Report Incorrect Material backend (`POST /api/reports` + SQL migration) is implemented; its frontend button and admin triage UI are next.
- **Roadmap**:
  - Wire public report modal UI and `/admin/reports` triage queue.
  - Enforce `Content-Security-Policy` after production report-only verification.
  - Expand subject coverage across additional semesters and departments.

---

## Team & Acknowledgements

- **Raghul — Knowledge Lead, Backend & Frontend Contributor**: Curates and organizes academic materials, maps previous question papers against the current syllabus for CAT 1, CAT 2, and semester preparation, and guides subject structure.
- **Contributors**: Ajay (Backend Developer), Movin (Frontend Developer & Research Contributor), Santhosh Kumar (DBMS Contributor & UI/UX Designer), and Sridhar (Supporter & Frontend Developer) — see [`src/data/team.ts`](src/data/team.ts).
