# SARRE — Handwoven Silk Saree Store

A full-stack e-commerce store for handwoven silk sarees with a **Dark Luxe** design:
near-black backgrounds, glassmorphism cards and violet/cyan neon accents.

## Features

- **Storefront** — hero banner for the new Festive Edit 2026 collection, scrolling
  promo marquee, USP cards, New Arrivals, Shop-by-Category and Most Popular sections.
- **Catalogue** — 12 seeded handwoven sarees (Kanjivaram, Banarasi, Tussar, Soft Silk,
  Organza, Chanderi, Patola) with search and category filtering.
- **Product pages** — like (toggle, per user), share (Web Share / clipboard), comments,
  quantity picker, add-to-cart and related products.
- **Cart & checkout** — persistent local cart with a badge in the navbar, free shipping
  over ₹2,999, and server-side price calculation at checkout (client prices are never trusted).
- **Real authentication** — email + password with bcrypt hashing, JWT sessions in
  httpOnly cookies (jose), protected `/orders` route via middleware.
- **Mobile-required signup** — every customer must provide a valid mobile number
  (10–13 digits) at sign-up; it is validated on the client and re-validated on the server.
- **Admin user details** — the admin account sees a dedicated `/admin` dashboard with
  every customer's name, email, mobile, role, join date, orders and total spend, plus
  order history and store stats. Guests are redirected and non-admins get a 404.
- **No demo accounts** — there are no demo/preview users anywhere; everyone registers
  with their own details and logs in through the normal login form.
- **Order history** — every placed order with items, quantities and totals.

## Tech stack

- Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4
- Prisma 6 + SQLite · bcryptjs · jose

## Project layout

```
src/app/            pages (home, products, product detail, cart, orders, login, register)
src/app/api/        REST API (auth, products, likes, comments, orders, image proxy)
src/components/     Navbar, Footer, ProductCard, Like/AddToCart/Share/Comment components
src/lib/            prisma client, auth helpers, cart utils, formatting
prisma/             schema, seed data (12 sarees) and seed script
db/                 SQLite database lives here at runtime (created by prisma db push)
render.yaml         Render blueprint for one-click deployment
```

## Accounts

There are **no demo accounts**. Every visitor creates their own account via
**Sign up** (name, email, mobile number — required, password) and then logs in
through the normal login form.

The admin user is seeded from `ADMIN_EMAIL` / `ADMIN_PASSWORD` (default
`tanmaykundu439@gmail.com`). The admin logs in through the same normal login
form and, once signed in, can open `/admin` to view customer details, orders
and store statistics. Non-admin users cannot see that page.

## Run locally

```bash
npm install
cp .env.example .env        # then adjust DATABASE_URL / JWT_SECRET
npx prisma db push          # create the SQLite database
npm run seed                # load the 12 sarees + the admin account
npm run dev                 # http://localhost:3000
```

## Deploy to Render

This repo ships with a **Blueprint** (`render.yaml`), so Render can create the whole
service in one click:

1. Push this repository to GitHub (or use the repo it already lives in).
2. In the [Render Dashboard](https://dashboard.render.com) choose **New → Blueprint**
   and pick this repository. Render reads `render.yaml` automatically.
3. Render generates a `JWT_SECRET` for you; no other settings are required.
4. Deploy. The build command runs:
   `npm install && npx prisma generate && npx prisma db push && npm run seed && npm run build`
   and the service starts with `npm run start`.

Manual alternative (no Blueprint): create a **Web Service** with the same build/start
commands and two environment variables:

- `DATABASE_URL` = `file:/opt/render/project/src/db/custom.db`
- `JWT_SECRET` = any long random string

> **Note on SQLite:** Render's free plan has an ephemeral disk, so database resets are
> possible across deploys (fine for a demo store). For production persistence, attach a
> Render Disk (paid) and point `DATABASE_URL` at the mounted path, e.g.
> `file:/var/data/custom.db`, or switch the Prisma datasource to Postgres.
