# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## ⚠️ CRITICAL RULE

**NEVER commit or push changes without explicit user authorization.**
- Always ask for permission before running `git commit` or `git push`
- Wait for user confirmation before deploying to develop or main branches

## Project Overview

Movie Monsters is a French-only gothic horror cinema blog built with:
- **Next.js 15.4** with App Router
- **Payload CMS 3.69** for content management
- **PostgreSQL** (Supabase) for database
- **Cloudflare R2** for media storage
- **Tailwind CSS** with custom gothic theme
- **pnpm 10** as package manager (`pnpm-lock.yaml` only — never run `npm install`)

Other languages are served client-side by a Google Translate widget (`GoogleTranslate.tsx` in the navigation).

## Development Commands

```bash
# Development
pnpm dev                    # Start dev server (localhost:3000)
pnpm devsafe               # Clean .next and start dev server

# Build & Deploy
pnpm build                 # Production build (NO migrations - manual only)
pnpm start                 # Start production server

# Database Migrations
pnpm payload migrate       # Run pending migrations (manual only, NOT in build)
pnpm payload migrate:status # Check migration status

# Code Quality
pnpm lint                  # Run ESLint
pnpm test                  # Run all tests (integration + e2e)
pnpm test:int              # Vitest integration tests
pnpm test:e2e              # Playwright e2e tests

# Payload
pnpm payload               # Payload CLI
pnpm generate:types        # Generate TypeScript types from Payload schema
pnpm generate:importmap    # Generate import map

# Seeding
pnpm seed                  # Seed database with sample data
```

## Critical Architecture Decisions

### ⚠️ Local dev uses the PRODUCTION database
`.env` points to the production Supabase database. Anything done locally (admin edits, scripts, tests that write) changes production data.
- The Postgres adapter has `push: false`: Payload never auto-syncs the schema in dev. Schema changes go through migrations only.
- Avoid tests or scripts that create/delete data; prefer read-only checks.

### Database Migrations (MANUAL ONLY)
**IMPORTANT**: Migrations are NOT run automatically during build. This is intentional to avoid slow deploys (25+ min).

**Workflow**:
1. Schema changes generate migration files in `src/migrations/`
2. Execute SQL manually in Supabase SQL Editor
3. Register migration in `payload_migrations` table
4. See `MIGRATIONS.md` for detailed workflow

### Content Localization (French only)

Payload localization is configured with a single locale (`fr`, no fallback). Fields such as `title`, `slug`, `excerpt`, `content` are still marked `localized` in the schema (leftover from the former FR/EN setup), so Local API queries pass `locale: 'fr'`.

**Routes**: no locale prefix — `/articles/{slug}`, `/dossiers/{slug}`, `/category/{slug}`, `/books`, `/about`. Old `/fr/*` and `/en/*` URLs are permanently redirected in `next.config.mjs`.

### Drafts & versions (Articles, Dossiers)
`versions.drafts` is enabled (autosave, 50 versions per doc). Publication state is Payload's built-in `_status` ('draft' | 'published'), **not** a custom field.
- Public queries filter `_status: { equals: 'published' }`; preview mode uses `draft: true`.
- ⚠️ `payload.update()` on an article/dossier without `_status: 'published'` (and without `draft: true`) **unpublishes it**. Always pass `_status` in scripts.
- `publishedDate` is set automatically on first publication if empty.
- Scheduled publishing is NOT enabled: it needs a job runner (Vercel cron), and Hobby crons run once a day.

### Auto-generated Fields in Articles & Dossiers

**beforeChange hooks** automatically generate:
1. **Slug**: From title, lowercased, hyphenated, accents removed
2. **Excerpt**: First sentence from Lexical content (max 160 chars)

Both can be manually overridden if needed.

### Lexical Rich Text Custom Blocks

Three custom blocks defined in `src/collections/shared/blocks.ts` (used by articles and dossiers):
1. **ImageBlock**: Single image with caption and width control (full/large/medium/small)
2. **ImageGalleryBlock**: Multiple images with lightbox, 2-4 columns
3. **YouTubeBlock**: Embedded YouTube videos with caption

Rendered via custom converters in `src/components/RichText.tsx`.

### ISR (Incremental Static Regeneration)

All public pages use ISR with 60-second revalidation:
- Homepage, articles, dossiers, categories, books, about pages
- `generateStaticParams()` pre-generates pages for all published slugs
- New content appears within 60 seconds without rebuild

### Media Storage: Cloudflare R2

All uploads stored in Cloudflare R2 (S3-compatible):
- Collection: `media` with auto-generated sizes (thumbnail, card, hero)
- Focal point support for cropping
- Public URL format: `{CLOUDFLARE_R2_PUBLIC_URL}/{prefix}/{filename}`
- Generated sizes are **cropped** (16:10, 16:9). Covers are mostly portrait posters, so pages display the original `url`, not the sizes.
- A size that wasn't generated still exposes a `url` ending in `/null`: check `sizes.<name>.filename` before using it.

### Images: Vercel optimization is DISABLED
`images.unoptimized: true` in `next.config.mjs`: `next/image` serves files straight from R2. The Vercel Image Optimization quota (Hobby plan) was exhausted and returned `402 OPTIMIZED_IMAGE_REQUEST_PAYMENT_REQUIRED`. Don't re-enable it without upgrading the plan.

### SEO
Helpers in `src/lib/seo.tsx` (`SITE_URL`, `postMetadata`, `postJsonLd`, `JsonLd`):
- Site-wide defaults (title template, Open Graph) in `src/app/(frontend)/layout.tsx`
- `generateMetadata` on article, dossier and category routes; articles/dossiers use the Payload "SEO" tab fields (`metaTitle`, `metaDescription`, `metaImage`) with title/excerpt/cover fallback
- schema.org `Article` JSON-LD on articles and dossiers
- `src/app/sitemap.ts` and `src/app/robots.ts`
- `SITE_URL` defaults to `https://movie-monsters.com` (override with `NEXT_PUBLIC_SITE_URL`)

### Public API routes & access control
- `/api/visitor-count`: GET reads, POST increments atomically (raw SQL). Client counts once per browser session.
- `/api/newsletter/subscribe`: validated sign-up with honeypot field (`website`).
- `/api/search`: published articles + dossiers search.
- The `site-stats` global (update) and `newsletter` collection (create) are **admin-only** in Payload access rules; public writes go through the routes above using the Local API.

## Key File Locations

```
src/
├── collections/            # Payload collections
│   ├── Articles.ts         # Articles (auto slug/excerpt, SEO tab)
│   ├── Dossiers.ts         # Long-form thematic dossiers (same structure as articles)
│   ├── Categories.ts       # Categories
│   ├── Books.ts            # Author's books
│   ├── Media.ts            # Uploads (R2 storage, webp)
│   ├── Newsletter.ts       # Subscribers
│   └── shared/blocks.ts    # Lexical custom blocks (image, gallery, youtube)
├── globals/
│   ├── Biography.ts        # Author bio
│   └── SiteStats.ts        # Visitor counter
├── components/
│   ├── Navigation.tsx      # Header + Google Translate widget
│   ├── RichText.tsx        # Lexical renderer with custom blocks
│   └── *Page.tsx           # Page components (HomePage, ArticlePage, DossierPage...)
├── lib/seo.tsx             # SEO helpers (metadata, JSON-LD)
├── app/
│   ├── (frontend)/         # Public site routes (no locale prefix)
│   ├── (payload)/          # Payload admin
│   ├── api/                # search, newsletter, visitor-count, preview
│   ├── sitemap.ts
│   └── robots.ts
├── scripts/                # One-off scripts (seed, compress-media, cleanup-orphans)
└── migrations/             # DB migrations (manual execution only)
```

## Payload Collections Schema

**Collections**:
- `users`: Admin authentication
- `media`: Uploads with R2 storage
- `articles`: Blog posts
- `dossiers`: Long-form dossiers
- `categories`: Article categories
- `books`: Author's books
- `newsletter`: Email subscribers (no email adapter configured: nothing is sent)

**Globals**:
- `biography`: Author bio
- `site-stats`: Visitor counter (single global record)

## Environment Variables Required

```env
# Payload
PAYLOAD_SECRET=
DATABASE_URL=           # PostgreSQL connection string

# Cloudflare R2
CLOUDFLARE_R2_BUCKET=
CLOUDFLARE_R2_ACCESS_KEY_ID=
CLOUDFLARE_R2_SECRET_ACCESS_KEY=
CLOUDFLARE_R2_ENDPOINT=
CLOUDFLARE_R2_PUBLIC_URL=

# Optional: canonical site URL used for SEO (defaults to https://movie-monsters.com)
NEXT_PUBLIC_SITE_URL=
```

## Styling Conventions

- **Tailwind classes** for all styling (no CSS files except globals.css)
- **Gothic theme** with custom colors: `gothic-purple`, `gothic-crimson`, `accent-red`, `accent-purple`
- **Typography**: Neo-gothic titles with font-light, uppercase tracking-wider
- **Prose classes**: `prose prose-invert prose-xl` for article content
- Image size reduction via `prose-img:max-w-4xl prose-img:mx-auto prose-img:w-4/5`

## Testing

- **Vitest** for integration tests (`test:int`)
- **Playwright** for e2e tests (`test:e2e`)
- Test files: `*.test.ts`, `*.spec.ts`

## Deployment (Vercel)

- Builds via `pnpm build` (NO automatic migrations)
- Branches: `develop` (staging) and `main` (production)
- ISR pages regenerate every 60 seconds
- Always verify deployment complete before checking changes in prod
- Changing env vars on Vercel only applies to new deployments: redeploy after updating them
- **Never put secrets in tracked files** (the repo is public). A DB password and `PAYLOAD_SECRET` leaked this way once and had to be rotated.
