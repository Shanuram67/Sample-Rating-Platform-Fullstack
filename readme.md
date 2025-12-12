# Rating Platform — Fullstack Intern Coding Challenge

**Status:** *Editable README (canvas).*
This document is a comprehensive, production-quality README that covers both **PostgreSQL** . It contains folder structure, exact npm scripts, DB setup/migrations/seeding, API docs, role flow, assignment checklist, deployment notes, and screenshot placeholders.

---

## Table of contents

1. Project Overview
2. Tech Stack
3. Folder Structure
4. Environment & npm scripts
5. Database Setup

   * PostgreSQL 
6. Migrations & Seeding
7. API Documentation (complete)
8. Frontend Pages & Component Responsibilities
9. Role Flow Diagrams (ASCII)
10. Assignment Checklist (requirements matrix)
11. Deployment Notes
12. Screenshots / Visuals (placeholders)
13. Troubleshooting & FAQ
14. Contributing & Code Quality

---

## 1 — Project overview

A web application where users (Normal Users) can rate stores (1–5). A single login system is used across three roles:

* **ADMIN** — manage users & stores, view dashboards, filter and sort lists.
* **OWNER** — owner of a store, view ratings and average for their store.
* **USER** — normal user: sign up, browse stores, submit/modify/delete ratings.

Key behaviours:

* Ratings are integers 1..5 and unique per (user, store).
* Role-based authorization controls access to endpoints/UI.
* Optimistic UI updates on create and rating actions.

---

## 2 — Tech stack

* Backend: Node.js + Express
* Database: PostgreSQL (recommended)
* Frontend: Vite + React (JSX) + Tailwind CSS
* Auth: JWT (jsonwebtoken) + bcrypt for password hashing
* Utilities: react-toastify, express-validator

---

## 3 — Folder structure (recommended)

```
rating-platform/
├── backend/
│   ├── package.json
│   ├── app.js                    # Express app (exports app) — your entry file is `app`
│   ├── server.js                 # server starter (listens) OR run with node app.js
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js             # DB connection (pg or )
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── runMigrations.js      # creates tables + seeds default admin


├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── pages/
│       ├── components/
│       └── lib/                  # api wrapper + auth helper

└── README.md (this file)
```

> Note: You said the backend entry file is `app` — ensure `backend/app.js` exists and either `server.js` calls it or `app.js` starts listening.

---

## 4 — Environment & npm scripts

### Environment variables (.env)

Use a `.env` file in `backend/` with these variables (example):

```
PORT=5000
NODE_ENV=development
JWT_SECRET=dev_secret_123456
# For Postgres (recommended):
DATABASE_URL=postgres://username:password@localhost:5432/rating_platform

```

### Backend `package.json` scripts (copy to `backend/package.json`)

```json
{
  "name": "rating-backend",
  "version": "1.0.0",
  "main": "app.js",
  "scripts": {
    "start": "node app.js",
    "dev": "nodemon app.js",
    "migrate": "node src/runMigrations.js",
    "seed": "node src/seed.js",
    "test": "echo \"No tests configured\" && exit 0"
  }
}
```

**Notes:**

* `dev` runs nodemon for live reload while developing.
* `migrate` creates DB tables; `seed` inserts default admin and sample rows.

### Root-level (optional) npm scripts

If you want to run both frontend and backend together from repo root, add a `package.json` at root with:

```json
{
  "scripts": {
    "dev": "concurrently \"cd backend && npm run dev\" \"cd frontend && npm run dev\"",
    "start": "cd backend && npm start"
  }
}
```

(Requires `concurrently` installed globally or as dev dependency.)

### Frontend `package.json` scripts (copy to `frontend/package.json`)

```json
{
  "name": "rating-frontend",
  "version": "1.0.0",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

Set `REACT_APP_API_BASE` in frontend .env if backend runs on non-default host:

```
VITE_API_BASE=http://localhost:5000
```

and in `frontend/src/lib/api.js` set `const base = import.meta.env.VITE_API_BASE || 'http://localhost:5000';`

---

## 5 — Database setup

### PostgreSQL (recommended)

1. Install PostgreSQL (Ubuntu example):

```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
```

2. Create DB & user:

```bash
sudo -u postgres createuser -P rating_user   # set password
sudo -u postgres createdb -O rating_user rating_platform
# or use psql:
psql -U postgres
CREATE DATABASE rating_platform;
CREATE USER rating_user WITH ENCRYPTED PASSWORD 'strongpassword';
GRANT ALL PRIVILEGES ON DATABASE rating_platform TO rating_user;
```

3. Set `DATABASE_URL` in `.env`:

```
DATABASE_URL=postgres://rating_user:strongpassword@localhost:5432/rating_platform
```

4. Use `pg` or an ORM (knex/sequelize/typeorm). If the code uses `pg` directly, update `src/config/db.js` to create a `Pool` and export it.

**Example `db.js` (pg)**

```js
const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
module.exports = pool;
```

> Migration approach: Use `node` script that runs `CREATE TABLE IF NOT EXISTS ...` SQL via the pool (or use Knex migrations). We include a `src/runMigrations.js` for the purpose.



---

## 6 — Migrations & Seeding

### Migration script (node)

`backend/src/runMigrations.js` should:

* connect to DB (pg Pool)
* run `CREATE TABLE IF NOT EXISTS` statements for `users`, `stores`, `ratings`
* optionally insert or update default admin user

Example minimal SQL (portable):

```sql
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  address TEXT,
  role TEXT CHECK (role IN ('ADMIN','USER','OWNER')) NOT NULL DEFAULT 'USER',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS stores (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  address TEXT,
  owner_id INTEGER REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ratings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  store_id INTEGER NOT NULL REFERENCES stores(id),
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, store_id)
);
```

### Seed script (`backend/src/seed.js`)

A simple Node script that:

* creates bcrypt hashes for known passwords
* inserts admin, owner, user rows (INSERT OR IGNORE / ON CONFLICT DO NOTHING)
* inserts a few stores and ratings

Run:

```bash
cd backend
npm run migrate
npm run seed
```

---

## 7 — API Documentation (complete)

All endpoints are prefixed with `/api`. Use header: `Authorization: Bearer <token>` for protected routes.

### Auth

* **POST** `/api/auth/signup` — normal user signup

  * Body: `{ name, email, address, password }`
  * Validations: Name 20-60 chars, Address <= 400, Password 8-16 with uppercase & special char, Email valid
  * Success: `201` with `{ message: 'Created' }`

* **POST** `/api/auth/login` — login (all roles)

  * Body: `{ email, password }`
  * Success: `200` `{ token: '<jwt>', user: { id, name, email, role } }`

* **POST** `/api/auth/change-password` — logged-in users

  * Headers: `Authorization`
  * Body: `{ oldPassword, newPassword }`

### Admin (requires `role=ADMIN`)

* **GET** `/api/admin/dashboard`

  * Returns: `{ total_users, total_stores, total_ratings }`

* **POST** `/api/admin/users`

  * Body: `{ name, email, password, address, role }`
  * Creates user (ADMIN/USER/OWNER)

* **GET** `/api/admin/users` — list users

  * Query: `name,email,address,role,sortBy,sortOrder`
  * Returns array of users: `{ id, name, email, address, role }`

* **GET** `/api/admin/users/:id` — details

* **POST** `/api/admin/stores` — create store

  * Body: `{ name, email, address, owner_id }`

* **GET** `/api/admin/stores` — list stores

  * Query: `name,address,sortBy,sortOrder`
  * Returns: `{ id, name, email, address, avg_rating, rating_count, owner_id }`

### Normal User (role=USER)

* **GET** `/api/stores` — list + search

  * Query: `name,address,sortBy,sortOrder,includeUserRating=true`
  * When `includeUserRating=true` and user authenticated, response includes `user_rating` per store.

* **POST** `/api/stores/:storeId/rating` — submit/modify rating

  * Body: `{ rating }` where `rating` is integer 1..5
  * Returns saved/updated rating row

* **DELETE** `/api/stores/:storeId/rating` — remove user's rating (optional)

### Store Owner (role=OWNER)

* **GET** `/api/owner/my-store/stats` — returns `{ id, name, avg_rating, rating_count }`
* **GET** `/api/owner/my-store/ratings` — returns list of `{ user_id, user_name, email, rating, created_at }`

---

## 8 — Frontend pages & component responsibilities (short)

* **Pages**: Home, Signup, Login, ChangePassword, Stores, OwnerDashboard, AdminDashboard, APIDocs
* **Components**:

  * Header, Footer, ProtectedRoute
  * StoreCard (shows store info, overall rating, user's rating, submit/modify/delete rating)
  * StarRating (visual stars)
  * CreateUserForm, CreateStoreForm (admin modals; optimistic UI)
  * StatCard (Admin stats)
  * APIDocsPage

---

## 9 — Role flow diagrams (ASCII)

**Auth & Role flow**

```
[Login] -> verify creds -> issue JWT (payload {id, role, email})
                 |
                 v
        Client stores token + user info
                 |
   Frontend guards routes based on user.role
 (ADMIN routes) <--> (OWNER routes) <--> (USER routes)
```

**Store Rating flow (USER)**

```
Stores Page -> StoreCard -> user selects rating -> frontend optimistic update -> POST /api/stores/:id/rating -> backend upsert -> respond -> frontend refresh authoritative data
```

---

## 10 — Assignment checklist (matrix)

Mark done/verified in your repo.

### Authentication & Users

* [ ] Single login system for all users
* [ ] Normal user signup
* [ ] Change password
* [ ] Password rules enforcement

### Roles & Access

* [ ] ADMIN, USER, OWNER roles implemented
* [ ] Role-based route protection backend + frontend

### Admin

* [ ] Admin dashboard (totals)
* [ ] Create user & create store UI + backend
* [ ] Users table (Name, Email, Address, Role) with sorting & filters
* [ ] Stores list (Name, Email, Address, Rating)
* [ ] Filters and sorting on lists

### User

* [ ] View stores list
* [ ] Search by name & address
* [ ] Store card shows required fields
* [ ] Submit and modify ratings (1–5)

### Owner

* [ ] Owner dashboard (avg rating, count)
* [ ] Owner can see list of raters for their store

### DB & Backend

* [ ] Proper schema and constraints
* [ ] Unique (user_id, store_id) for ratings
* [ ] Proper HTTP codes & error messages

### Frontend

* [ ] Responsive design (1024px, 991px, 768px)
* [ ] Tailwind CSS used
* [ ] Toast notifications
* [ ] Optimistic UI for create actions

---

## 11 — Deployment notes

* Set `NODE_ENV=production` and strong `JWT_SECRET` before deploying.
* If using PostgreSQL, ensure `DATABASE_URL` is set and private.
* For small deployments, use Heroku, Railway, Fly, or DigitalOcean App Platform.
* Build frontend (`npm run build`), serve static files via nginx or embed under Express static middleware.

**Example production start (backend)**

```
NODE_ENV=production JWT_SECRET=your_prod_secret DATABASE_URL=postgres://... pm2 start app.js --name rating-backend
```

**Serving frontend from backend**

* Build frontend: `cd frontend && npm run build`
* Serve `dist` directory via web server or `express.static` in backend:

```js
app.use(express.static(path.join(__dirname, '..', 'frontend', 'dist')));
app.get('*', (req,res)=> res.sendFile(path.join(__dirname,'..','frontend','dist','index.html')));
```

---

## 12 — Screenshots / visual placeholders

Include screenshots in `docs/screenshots/` and reference them here.

* `docs/screenshots/admin-dashboard.png` — Admin dashboard with stats and tables
* `docs/screenshots/stores-list.png` — Stores page with star ratings
* `docs/screenshots/owner-dashboard.png` — Owner view of ratings

(Place real PNGs in the repo and update this list.)

---

## 13 — Troubleshooting & FAQ

**Common issues**


* `401` or `403` on admin endpoints: token missing or user role not ADMIN. Re-login with admin creds.
* 404 on `/api/stores/demo-1/rating`: demo IDs are non-numeric; either make demo IDs numeric or skip backend call in demo mode.

**Debugging tips**

* Inspect network tab to see request/response for failing endpoints.
* Check backend logs for token verification errors and SQL errors.

---

## 14 — Contributing & code quality

* Follow consistent linting (ESLint + Prettier). Add `npm run lint` scripts.
* Add unit tests for critical controllers (Jest + supertest).
* Use parameterized queries to avoid SQL injection.

---

