# BlueDot

A full-stack lab / research-group website built with Next.js 16 (App Router), React 19, Tailwind CSS v4, Supabase, and Cloudflare R2. Every piece of public content is edited from a glassmorphic admin dashboard — no hardcoded data, no redeploys needed.

---

## Features

### Public site
- **Home** — hero, featured projects, latest news, achievements, CTAs.
- **Team** (`/team`) — public directory with individual CV-style profiles, avatars, bios, education, interests, skills, and a full set of social links (GitHub, LinkedIn, Facebook, X, YouTube, Google Scholar, ORCID, Telegram, WhatsApp, website, email).
- **Projects** (`/projects`) — active / completed / archived sections, a dedicated "Featured" row, per-project detail pages with Markdown descriptions, team members, tags, timeline, links, and an auto-rendered GitHub README preview.
- **Events** (`/events`) — upcoming and past timeline, images, Markdown details.
- **News** (`/news`) — Markdown posts with categories (announcement / achievement / release / opportunity / update) plus a filterable "In the press" section for external article links.
- **Media** (`/media`) — photo gallery and YouTube / Facebook video embeds with categories.
- **About** (`/about`) — mission, values, achievements.
- **Contact** (`/contact`) — public form that writes to the admin inbox.
- **SEO** — dynamic metadata, OpenGraph tags, sitemap, and robots.txt, all driven by the content in Supabase and the feature-flag state (disabled pages are excluded from the sitemap).
- **Design** — dark-mode first, glassmorphism, neon accents, Framer Motion reveals.

### Auth & roles
- **Two roles**: `admin` and `member`, stored in `public.user_roles`.
- **Admin login** → lands on `/admin` with full CRUD.
- **Member login** → lands on `/account` (member portal).
- **First-login password reset** — admins can flag an account as `must_change_password`; the user is forced through `/account/password?forced=1` before they can see anything else.
- **Admin-only onboarding** — public sign-up is disabled; admins create member logins and optionally issue a temporary password.
- Powered by Supabase Auth (bcrypt password hashing, HTTP-only session cookies, middleware-enforced route protection).

### Member portal (`/account`)
- **Profile editor** — each member can edit only the fields allowed by the admin (e.g., `bio`, `photo_url`, `skills`, social links). The UI renders dynamically based on the permission set.
- **Per-member overrides** — admins can override the global allowed-fields list on a single member (inherit vs custom).
- **Password** — authenticated re-login + new password, clears the `must_change_password` flag.

### Admin dashboard (`/admin`)
- **Dashboard** — count tiles (members, projects, events, news, news links, media, unread messages), recent contact messages, and quick **Visibility controls** (one-tap toggles for every toggleable page and feature block).
- **Members** — full CRUD, public / private toggle, CV profile, auto-credential issuance, reset password, remove login, per-member editable-field overrides.
- **Projects** — full CRUD, featured toggle, status, tags, team members, links (GitHub, demo, docs), cover image upload.
- **Events** — full CRUD with banner images and Markdown descriptions.
- **News posts** — Markdown editor, categories, publish / draft, cover images.
- **News links** — curated external press mentions with per-link visibility switch.
- **Media** — image uploader and video embeds with categories.
- **Contact messages** — inbox with read / unread / delete.
- **Settings** — hero, about, contact, achievements, branding (logo, site name), dynamic navbar (add / remove / reorder / visibility), member-permission defaults, and **Features & pages** (master visibility toggles for every public page and feature block).
- **Feature flags** — toggled pages are hidden from the navbar, footer, and sitemap, and return 404 when visited directly.

### Storage
- **Supabase** — primary database for all content, auth, and role assignments.
- **Cloudflare R2** — object storage for every image upload (avatars, covers, banners, media gallery), served via a custom public domain.

---

## Environment variables

Create a `.env.local` at the project root and fill in the values.

```bash
# ─────────────────────────────────────────────────────────────
# Supabase (auth + database) — auto-populated by the integration.
# Get from: Supabase Dashboard → Project → Settings → API
# ─────────────────────────────────────────────────────────────
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>

# Server-only. Required for admin ops (creating member accounts,
# resetting passwords, assigning roles). NEVER expose to the client.
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>

# Public site URL. Used by /sitemap.ts, /robots.ts, and OG tags.
NEXT_PUBLIC_SITE_URL=https://bluedot.example.com

# ─────────────────────────────────────────────────────────────
# Cloudflare R2 (media uploads)
# Cloudflare Dashboard → R2 → Manage R2 API Tokens
# ─────────────────────────────────────────────────────────────
R2_ACCOUNT_ID=<your-cf-account-id>
R2_ACCESS_KEY_ID=<your-r2-access-key-id>
R2_SECRET_ACCESS_KEY=<your-r2-secret-access-key>
R2_BUCKET=bluedot-media
# The bucket's public endpoint (Cloudflare custom domain or r2.dev URL).
R2_PUBLIC_BASE_URL=https://media.bluedot.example.com

# ─────────────────────────────────────────────────────────────
# Optional — GitHub API (README previews on project detail pages).
# Without this the app falls back to the unauthenticated 60 req/hr limit.
# Create a fine-grained PAT with "Public repositories (read-only)".
# ─────────────────────────────────────────────────────────────
GITHUB_TOKEN=<your-github-personal-access-token>
```

**Rules**
- `NEXT_PUBLIC_*` variables are exposed to the browser; everything else is server-side only.
- On Vercel, add these under **Project → Settings → Environment Variables**. The Supabase integration auto-fills its three keys; only R2 and GitHub need manual entry.
- `SUPABASE_SERVICE_ROLE_KEY` must never be committed or mirrored into a `NEXT_PUBLIC_` variable — it bypasses Row-Level Security.

---

## Getting started

```bash
# 1. Install dependencies
pnpm install   # or npm / yarn / bun

# 2. Configure env vars (see above)
cp .env.example .env.local

# 3. Run migrations
# All SQL lives in scripts/*.sql. Run them in order in the Supabase SQL
# editor, or via the Supabase CLI (`supabase db push`).

# 4. Start the dev server
pnpm dev
# → http://localhost:3000
```

---

## How to access the admin dashboard

### 1. Bootstrap an admin user (first time only)

In the Supabase dashboard:

1. Go to **Authentication → Users → Add user** and create a user with an email and password.
2. Open **Table editor → `user_roles`** and insert a row:
   - `user_id` — paste the auth user's ID from step 1.
   - `role` — set to `admin`.

> The initial migration (`bluedot_v5_member_auth`) auto-promotes any auth users that already existed when the migration ran to admins, so if you're upgrading an earlier deployment you don't need to do this manually.

### 2. Sign in

1. Visit **`/auth/login`** on your site.
2. Enter the admin email + password.
3. You'll be redirected to **`/admin`** automatically.

If the account is flagged `must_change_password`, you'll be forced through `/account/password?forced=1` before you can continue.

### 3. Create additional users

From **`/admin/members`**:

- **+ New member** — create the member profile, flip "Create login" on, supply an email + a temp password, and tick "Require password change on next sign-in."
- The new user logs in at `/auth/login`, is forced to set a new password, then lands on `/account` where they can edit the fields you've allowed.
- To promote a member to admin, edit their row in `user_roles` in Supabase (set `role = 'admin'`).

### 4. Route map

| Role           | Entry URL               | Landing page                              |
| -------------- | ----------------------- | ----------------------------------------- |
| Anonymous      | `/auth/login`           | —                                         |
| Admin          | `/auth/login`           | `/admin`                                  |
| Member         | `/auth/login`           | `/account` (or `/account/password?forced=1`) |
| Visiting `/admin` unauthenticated | any | Redirected to `/auth/login?next=/admin`   |
| Member visiting `/admin`          | any | 404 (admin-only layout)                   |

### 5. Sign out

Click the account menu in the admin or member shell, then **Sign out**. This clears the Supabase session cookie and returns you to the login page.

---

## Tech stack

- **Next.js 16** (App Router, Server Actions, React Server Components)
- **React 19**
- **Tailwind CSS v4** + shadcn/ui primitives
- **Supabase** (Auth + Postgres)
- **Cloudflare R2** (S3-compatible object storage)
- **Framer Motion** (animations)
- **react-markdown** + `remark-gfm` (rich text rendering)
- **zod**, **react-hook-form** (validation)

---

## Project structure

```
app/
  (public)/         → all public pages (team, projects, events, news, media, about, contact)
  account/          → member portal (profile, password)
  admin/            → admin dashboard (members, projects, events, news, news-links, media, messages, settings)
  auth/             → login / sign-up
  api/              → route handlers (after-login router, uploads, etc.)
components/
  admin/            → admin-only UI (forms, shells, editors, feature toggles)
  account/          → member-portal UI
  ui/               → shadcn/ui primitives
lib/
  supabase/         → server, browser, and service-role clients
  auth.ts           → requireAdmin / requireMember helpers
  features.ts       → toggleable pages + feature-flag catalog
  permissions.ts    → member editable-field helpers
  queries.ts        → typed data fetchers
  r2.ts             → Cloudflare R2 upload helpers
scripts/            → ordered SQL migrations
```
