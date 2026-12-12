# MCP Mall — Shopping Mall Directory Website

A full-stack website for a shopping mall: a public directory of tenants, events,
and promotions, plus a simple admin CMS to manage them.

- **Frontend:** Next.js (Pages Router) + Tailwind CSS
- **Backend:** Node.js + Express (REST API)
- **Database:** MySQL

## Project structure

```
mcp-mall/
├── database/
│   └── schema.sql            # Tables + seed data
├── backend/
│   ├── server.js              # Express entry point
│   ├── config/db.js           # MySQL connection pool
│   ├── middleware/            # auth (JWT) + upload (multer)
│   ├── controllers/           # Business logic per resource
│   ├── routes/                # Express routers per resource
│   ├── scripts/hash-password.js
│   └── uploads/                # Uploaded tenant/event images (served statically)
└── frontend/
    ├── pages/                  # Routes (Home, Tenants, Tenant detail, Events, Food, Contact, Admin)
    ├── components/             # Navbar, Footer, Hero, cards, filters, DirectoryBoard, ThemeToggle
    ├── lib/api.js               # Fetch helper for the backend API
    └── styles/globals.css       # Design tokens, fonts, base styles
```

## Features implemented

- **Home** — hero, featured tenants, latest promotions, upcoming events, CTAs
- **Tenant Directory** — grid layout, search, category filter, pagination
- **Tenant Detail** — logo, description, category, floor/unit, hours, live promotions
- **Events & Promotions** — upcoming events and active tenant/mall-wide promotions
- **Food & Dining** — filtered tenant list for the Food & Beverage category with ratings
- **Contact & Location** — embedded Google Map, address, phone/WhatsApp, contact form
- **Admin CMS** — JWT-protected login, add/edit/delete tenants and events, image upload
- **Bonus** — dark mode toggle, responsive design, SEO meta tags, debounced search

## Prerequisites

- Node.js 18+
- MySQL 8+ (or a compatible MySQL-as-a-service)

## 1. Set up the database

```bash
mysql -u root -p < database/schema.sql
```

This creates the `mcp_mall` database, all tables, and seed data (categories,
sample tenants, promotions, and events).

If you already have an MCP Mall database, apply the image-gallery column update:

```bash
mysql -u root -p < database/migrations/20261212-multiple-gallery-images.sql
```

Then generate a real password hash for the admin account:

```bash
cd backend
npm install
node scripts/hash-password.js "YourChosenPassword"
```

Copy the printed hash and update the seed row, e.g.:

```sql
UPDATE admin_users
SET password_hash = 'PASTE_HASH_HERE'
WHERE email = 'admin@mcpmall.com';
```

## 2. Run the backend

```bash
cd backend
cp .env.example .env      # then edit DB_* values and JWT_SECRET
npm install
npm run dev                # nodemon, restarts on change
# or: npm start
```

The API runs at `http://localhost:5000`. Check `http://localhost:5000/api/health`.

## 3. Run the frontend

```bash
cd frontend
cp .env.local.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:5000/api
npm install
npm run dev
```

The site runs at `http://localhost:3000`.

## 4. Log in to the admin panel

Go to `http://localhost:3000/admin/login` and sign in with the email/password
you set up in step 1. From there you can add, edit, and delete tenants and
events, and upload logo/cover/banner images.

## API reference (summary)

| Method | Endpoint                  | Description                          | Auth |
|--------|----------------------------|---------------------------------------|------|
| GET    | /api/tenants                | List tenants (search, category, page) | No   |
| GET    | /api/tenants/:slug          | Tenant detail + active promotions     | No   |
| POST   | /api/tenants                 | Create tenant                         | Yes  |
| PUT    | /api/tenants/:id             | Update tenant                         | Yes  |
| DELETE | /api/tenants/:id             | Delete tenant                         | Yes  |
| GET    | /api/categories              | List categories with tenant counts    | No   |
| GET    | /api/events                  | List events (`?upcoming=true`)        | No   |
| GET    | /api/events/:slug            | Event detail                          | No   |
| POST/PUT/DELETE | /api/events/...      | Manage events                         | Yes  |
| GET    | /api/promotions               | List promotions (`?active=true`)      | No   |
| POST/DELETE | /api/promotions/...       | Manage promotions                     | Yes  |
| POST   | /api/contact                  | Submit contact form                   | No   |
| GET    | /api/contact                   | View submissions                      | Yes  |
| POST   | /api/auth/login                | Admin login → JWT                    | No   |
| POST   | /api/upload                    | Upload an image → returns URL         | Yes  |

Protected routes expect `Authorization: Bearer <token>` (token returned by
`/api/auth/login`, stored in `localStorage` by the admin panel).

## Design notes

- Palette: warm ivory background, deep maroon-red accent, gold for
  promotions/ratings — chosen to feel upscale and mall-like rather than a
  generic SaaS template.
- Typography: Fraunces (display) + Inter (body) + IBM Plex Mono (floor/unit
  labels, timestamps), loaded via Google Fonts in `globals.css`.
- Signature element: the `DirectoryBoard` component on the homepage, styled
  like the illuminated floor-directory signage found at real mall entrances.

## Notes on production readiness

This is a complete, working scaffold, but before a real production launch you
should also:

- Add input validation (e.g. `zod`/`joi`) on all backend routes
- Add rate limiting on `/api/auth/login` and `/api/contact`
- Move uploaded images to object storage (S3, GCS, etc.) instead of local disk
- Add automated tests and CI
- Add HTTPS/reverse proxy (e.g. Nginx) in front of both services
- Consider Next.js `generateMetadata`/sitemap for stronger SEO
