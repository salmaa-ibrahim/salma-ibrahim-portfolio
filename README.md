# Salma Ibrahim — Portfolio & Admin CMS

A single-page developer portfolio with a private admin dashboard. All content is stored in Neon PostgreSQL and edited from the dashboard, so no code changes are needed to add a project, skill, certificate or a new CV.

**Status:** Phase 1 (database, API, authentication, file storage) is complete. The public portfolio UI (Phase 2) and the admin UI (Phase 3) are built next. `src/App.jsx` is a temporary backend check page.

## Tech stack
React + Vite (JavaScript/JSX, CSS) · Vercel Functions · Neon PostgreSQL · Vercel Blob · jose (JWT) + bcryptjs · Zod

```
React frontend  →  /api (Vercel Function)  →  Neon PostgreSQL
                                          →  Vercel Blob (images, CV PDF)
```
The browser never talks to Neon or Blob directly. `DATABASE_URL`, `AUTH_SECRET` and `BLOB_READ_WRITE_TOKEN` are server-side only, and none of them use the `VITE_` prefix.

## Local setup
Requires Node 26.x or newer.

1. `npm install`
2. `cp .env.example .env` and fill in the values (see below). For a brand-new Neon database, use its new connection string here; the old database is not changed.
3. `npm run db:setup` creates the tables and seeds the real content from the CV.
4. `ADMIN_EMAIL` and `ADMIN_PASSWORD` (12+ characters) in `.env`, then `npm run admin:create`, then delete `ADMIN_PASSWORD` from `.env`.
5. `npm run dev` starts the API on :3001 and Vite on http://localhost:5173.

## Environment variables
| Name | Purpose |
|---|---|
| `DATABASE_URL` | Neon connection string |
| `AUTH_SECRET` | 32+ random characters (`openssl rand -base64 48`) |
| `APP_URL` | Site URL (SEO, canonical links) |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob token for uploads |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Only for `npm run admin:create` |

## Neon database
1. Create a **new Neon project** and copy its connection string (Connect → pooled connection) into `DATABASE_URL`. This creates a separate database; your old Neon project/database remains untouched.
2. `npm run db:migrate` applies the SQL files in `db/migrations` in order and records them in `schema_migrations`. It is safe to re-run.
3. `npm run db:seed` inserts the initial content. It never overwrites existing data.

Tables: `profiles`, `social_links`, `settings`, `skills`, `experiences`, `education`, `certifications`, `projects`, `project_images`, `project_technologies`, `media`, `resume`, `admin_users`, `login_attempts`. To change the schema later, add `002_*.sql`.

## Admin setup and security
- Single admin account created with `npm run admin:create` (running it again resets the password).
- Login sets an httpOnly, SameSite=Lax, Secure (in production) cookie holding a signed 7-day token. Failed logins are limited to 5 per IP per 15 minutes.
- Every `/api/admin/*` request is verified on the server, including that the admin still exists. Hiding the React route is only a convenience.
- Mutating requests also require an `X-Requested-With` header (CSRF defence in depth).
- All queries are parameterized and all input is validated with Zod. Only `http(s)` links are accepted.
- Uploads accept only JPG, PNG, WebP and PDF, checked by file content, up to 4 MB (Vercel's request limit is 4.5 MB). SVG is rejected on purpose.
- Public endpoints return published content only and are cached for 30 seconds at the edge.

## API overview
Public (GET): `/api/portfolio` (everything for the home page in one request), `/api/profile`, `/api/skills`, `/api/experiences`, `/api/education`, `/api/certifications`, `/api/projects`, `/api/projects/:slug`, `/api/social-links`, `/api/settings`, `/api/resume`, `/api/resume/download` (redirects to the newest CV).

Auth: `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`.

Admin: `/api/admin/{skills,experiences,education,certifications,social-links,projects}` supports `GET`, `POST`, `GET|PATCH|DELETE /:id`, and `POST /reorder` with `{ "ids": [..] }`. Also `/api/admin/profile` (GET, PUT), `/settings` (GET, PUT), `/resume` (GET, POST `{media_id}`, DELETE `/:id`), `/media` (GET, DELETE `/:id`), `/upload?kind=image|pdf` (POST raw file), `/stats`.

Publish/unpublish and "featured" are `PATCH` calls with `is_published` / `is_featured`.

## Scripts
`npm run dev` · `npm run build` · `npm run start` (preview of the production build) · `npm run lint` · `npm run db:migrate` · `npm run db:seed` · `npm run db:setup` · `npm run admin:create`

## Deploy to GitHub and Vercel
1. Push the repository to GitHub. `.env` is git-ignored; never commit secrets.
2. In Vercel: Add New → Project → import the repo (Vite is detected automatically).
3. Storage tab → create a Blob store and connect it to the project (this adds `BLOB_READ_WRITE_TOKEN`).
4. Settings → Environment Variables: add `DATABASE_URL`, `AUTH_SECRET`, `APP_URL`.
5. Deploy. Run `npm run db:setup` and `npm run admin:create` once from your machine against the same `DATABASE_URL`.
6. `vercel.json` rewrites every non-API path to `index.html`, so direct links and refreshes work.

## Content notes
Seed data comes only from the CV, certificates and links provided. Project screenshots, case-study text (challenge, approach, outcome) and the CV PDF are intentionally empty and are filled in from the dashboard. Soft skills from the CV are stored but hidden. Dates are free text (for example "2026") because the CV gives no months.
