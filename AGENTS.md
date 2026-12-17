<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project_R Rules

- **Domain & Integrity**: Project_R is a college-specific academic study-material platform (CSE department first) organizing subject-wise materials, CAT 1/CAT 2 important questions, semester exam prep, unit-wise notes, YouTube resources, and PDFs. Never imply guaranteed exam-question prediction. Never invent real notes, PDFs, exam questions, or video links; leave unlinked `href` values `undefined` and mark sample unit content with `isSample: true`.
- **Stack & Dependencies**: Next.js App Router, TypeScript, React, Tailwind CSS v4 (`@theme inline` in `src/app/globals.css`), and ESLint only. Do not add new dependencies or edit `package.json`, lockfiles, or config files unless unavoidable (and explain why).
- **Out of Scope**: No Supabase, auth, admin, uploads, database, payments, or third-party integrations. No git commits or pushes.
- **Architecture & Standards**:
  - Server Components by default; Client Components (`"use client"`) only for real interactivity.
  - Use async `params` / `searchParams` where applicable in Next.js App Router pages.
  - Strict TypeScript with no `any`.
  - Semantic HTML and accessible-by-default UI.
  - Keep types in `src/types/` and subject/exam data in `src/data/subjects.ts` as the single source of truth; derive exam coverage once rather than duplicating per subject.
  - Use design tokens defined in `src/app/globals.css` rather than scattered hex values.
- **Verification**: Never claim a check passed unless you actually ran it after the final edit.
