# Salma Ibrahim Portfolio — Clean Setup

This package is a clean copy of the portfolio project, ready to connect to a **new Neon database**, a **new GitHub repository**, and a **new Vercel project**.

Your old Neon database is not touched by this setup. Keep the old connection string somewhere safe if you still need the old data.

## 1. Before you start

- Install Node.js 26.x.
- Create a NEW Neon project/database.
- Keep the old Neon project/database unchanged.

## 2. Local project setup

Open this folder in VS Code, then run:

```bash
npm install
```

Copy `.env.example` to `.env` and fill in:

```text
DATABASE_URL=YOUR_NEW_NEON_CONNECTION_STRING
AUTH_SECRET=YOUR_NEW_RANDOM_SECRET_32_PLUS_CHARACTERS
APP_URL=http://localhost:5173
BLOB_READ_WRITE_TOKEN=
ADMIN_EMAIL=YOUR_ADMIN_EMAIL
ADMIN_PASSWORD=YOUR_ADMIN_PASSWORD_12_PLUS_CHARACTERS
```

Never commit `.env`.

## 3. Create the new database structure and seed content

Run:

```bash
npm run db:setup
```

This applies the migrations and inserts the initial portfolio content into the NEW Neon database.

## 4. Create the admin account

Run:

```bash
npm run admin:create
```

Then remove `ADMIN_PASSWORD` from `.env`.

## 5. Test locally

Run:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

Test the Admin login before deploying.

## 6. GitHub

Create a brand-new empty GitHub repository. Do not add a README, `.gitignore`, or license during repository creation.

Then from this project folder:

```bash
git init
git add .
git commit -m "Initial portfolio setup"
git branch -M main
git remote add origin YOUR_NEW_GITHUB_REPOSITORY_URL
git push -u origin main
```

## 7. Vercel

Import the NEW GitHub repository into a NEW Vercel project.

Set Node.js to **26.x**.

Add these Production environment variables:

- `DATABASE_URL` = the NEW Neon connection string
- `AUTH_SECRET` = the same new secret used locally
- `APP_URL` = the NEW Vercel URL
- `BLOB_READ_WRITE_TOKEN` = the token from the Vercel Blob store if uploads are needed

Do not upload `.env` to GitHub or Vercel.

After saving the Production variables, redeploy.

## 8. Important database rule

The NEW Vercel project must use the NEW Neon connection string. The old Neon database remains separate and untouched.

## 9. If you later need to update the schema

Add a new SQL migration under `db/migrations/` and run:

```bash
npm run db:migrate
```

Do not delete old migration files from a database that already has them recorded in `schema_migrations`.
