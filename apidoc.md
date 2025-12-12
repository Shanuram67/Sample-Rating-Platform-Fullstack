# API Documentation — Rating Platform (Node + Express + SQLite)

Below is the complete API documentation for the backend you asked for. For each endpoint you'll find: HTTP method, URL, authentication requirement, query parameters (if any), request JSON body schema, response examples, validation rules, and common errors.

**Authentication:** All protected endpoints require header:

```
Authorization: Bearer <JWT_TOKEN>
```

JWT payload (example):

```json
{
  "id": 12,
  "email": "user@example.com",
  "role": "USER",   // "ADMIN" | "USER" | "OWNER"
  "iat": 1700000000,
  "exp": 1700086400
}
```

**Common error format**

```json
{
  "message": "Error message here",
  "error": "optional technical message"
}
```

---

# 1. Auth

## 1.1 POST /api/auth/signup

Register a **Normal User**.

**Auth:** None

**Request JSON**

```json
{
  "name": "Full name at least 20 chars",
  "email": "user@example.com",
  "address": "User address (optional, max 400 chars)",
  "password": "PasswordWithOneUppercase&Symbol1"
}
```

**Validation**

* `name`: string, **min 20**, max 60 chars.
* `email`: valid email format.
* `address`: optional, max 400 chars.
* `password`: 8–16 chars, at least one uppercase letter, at least one special character.

**Success (201)**

```json
{
  "message": "User registered successfully",
  "userId": 42
}
```

**Errors**

* `400` — email already registered.
* `422` — validation errors (array of field messages).
* `500` — server/db error.

---

## 1.2 POST /api/auth/login

Authenticate a user (any role) and receive JWT.

**Auth:** None

**Request JSON**

```json
{
  "email": "user@example.com",
  "password": "PasswordWithOneUppercase&Symbol1"
}
```

**Validation**

* `email`: valid email.
* `password`: 8–16 characters (validator enforces format).

**Success (200)**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 12,
    "email": "user@example.com",
    "role": "USER",
    "name": "Full name ..."
  }
}
```

**Errors**

* `400` — Invalid email or password.
* `422` — validation errors.
* `500` — server error.

---

## 1.3 POST /api/auth/change-password

Change password for logged-in user.

**Auth:** Required (any role)

**Request JSON**

```json
{
  "oldPassword": "OldPassword123!",
  "newPassword": "NewPasswordWith@Upper1"
}
```

**Validation**

* `oldPassword`: required.
* `newPassword`: 8–16 chars, at least one uppercase, at least one special char.

**Success (200)**

```json
{
  "message": "Password updated successfully"
}
```

**Errors**

* `400` — Old password incorrect.
* `401` — missing/invalid token.
* `422` — validation errors.
* `500` — server error.

---

# 2. Admin endpoints (role = ADMIN)

> All admin endpoints require `Authorization: Bearer <token>` and the logged-in user must have `role === "ADMIN"`.

---

## 2.1 GET /api/admin/dashboard

Get dashboard stats: totals of users, stores, ratings.

**Auth:** ADMIN

**Query params:** none

**Success (200)**

```json
{
  "total_users": 123,
  "total_stores": 45,
  "total_ratings": 398
}
```

**Errors**

* `401`/`403` — unauthorized/forbidden
* `500` — server error

---

## 2.2 POST /api/admin/users

Create a new user (ADMIN can create ADMIN/USER/OWNER).

**Auth:** ADMIN

**Request JSON**

```json
{
  "name": "User Full Name (20-60 chars)",
  "email": "newuser@example.com",
  "password": "StrongPass1!",
  "address": "Optional address <= 400 chars",
  "role": "OWNER"
}
```

**Validation**

* `role`: must be one of `ADMIN`, `USER`, `OWNER`.
* `name`, `email`, `password`, `address` follow the same rules as signup.

**Success (201)**

```json
{
  "message": "User created",
  "userId": 78
}
```

**Errors**

* `400` — invalid role or bad request
* `422` — validation errors
* `500` — DB error (e.g., duplicate email)

---

## 2.3 GET /api/admin/users

List users (filtering, sorting supported).

**Auth:** ADMIN

**Query parameters**

* `name` — filter by name (partial, case-insensitive)
* `email` — filter by email (partial)
* `address` — filter by address (partial)
* `role` — filter by role (ADMIN|USER|OWNER)
* `sortBy` — `name` | `email` | `address` | `role` (default `name`)
* `sortOrder` — `ASC` | `DESC` (default `ASC`)
* `page` — page number (optional; implement in frontend; backend can support by adding LIMIT/OFFSET)
* `limit` — items per page (optional)

**Success (200)**

```json
[
  {
    "id": 12,
    "name": "Very Long User Name (20+ chars)",
    "email": "user@example.com",
    "address": "Address text ...",
    "role": "USER"
  },
  ...
]
```

**Errors**

* `401`/`403`
* `500` — server error

---

## 2.4 GET /api/admin/users/:id

Get a user's details. If the user is an `OWNER`, also include that owner's average store rating.

**Auth:** ADMIN

**Path parameter**

* `id` — user id

**Success (200)**

* For normal/admin user:

```json
{
  "id": 12,
  "name": "User long name ...",
  "email": "user@example.com",
  "address": "Address ...",
  "role": "USER"
}
```

* For owner:

```json
{
  "id": 21,
  "name": "Store Owner Name ...",
  "email": "owner@example.com",
  "address": "...",
  "role": "OWNER",
  "store_avg_rating": 4.25
}
```

**Errors**

* `404` — user not found
* `401`/`403` — auth/role
* `500` — server error

---

## 2.5 POST /api/admin/stores

Create a new store (admin creates stores and can set an owner).

**Auth:** ADMIN

**Request JSON**

```json
{
  "name": "Store Name",
  "email": "store@example.com",
  "address": "Store address <= 400 chars",
  "owner_id": 21   // optional (user id of owner), or null
}
```

**Validation**

* `name`: string (we recommend applying same name-length rules as user name on frontend if needed).
* `email`: valid email format.
* `address`: <= 400 chars.

**Success (201)**

```json
{
  "message": "Store created",
  "storeId": 55
}
```

**Errors**

* `422` — validation errors
* `500` — DB error

---

## 2.6 GET /api/admin/stores

List stores with aggregated rating, supports filters & sort.

**Auth:** ADMIN

**Query parameters**

* `name`, `email`, `address` — filters (partial)
* `sortBy` — `name` | `email` | `address` (default `name`)
* `sortOrder` — `ASC` | `DESC` (default `ASC`)

**Success (200)**

```json
[
  {
    "id": 55,
    "name": "Store Name",
    "email": "store@example.com",
    "address": "Store address",
    "avg_rating": 4.1,
    "rating_count": 45
  },
  ...
]
```

**Errors**

* `401`/`403`
* `500` — server error

---

# 3. Normal User (role = USER) endpoints

> Require `Authorization: Bearer <token>` and `role === "USER"`.

---

## 3.1 GET /api/stores

List stores for the normal user with their personal rating shown and overall rating.

**Auth:** USER

**Query parameters**

* `name` — filter by store name (partial)
* `address` — filter by store address (partial)
* `sortBy` — `name` | `address` (default `name`)
* `sortOrder` — `ASC` | `DESC` (default `ASC`)
* `page`, `limit` — optional pagination

**Success (200)**

```json
[
  {
    "id": 55,
    "name": "Tasty Snacks Shop",
    "address": "123 Market Road",
    "overall_rating": 3.9,  // average of all ratings (null if no ratings)
    "user_rating": 4        // rating submitted by the current logged-in user (null if not rated yet)
  },
  ...
]
```

**Notes**

* `overall_rating` is `AVG(rating)` across all users for that store.
* `user_rating` is current user's submitted rating (if any).
* Implement sorting and filtering at the DB level for performance.

**Errors**

* `401`/`403`
* `500` — server error

---

## 3.2 POST /api/stores/:storeId/rating

Submit or modify your rating for the store (1–5). This endpoint **upserts**: if user already rated the store, it updates the rating; otherwise inserts a new rating.

**Auth:** USER

**Path parameter**

* `storeId` — integer

**Request JSON**

```json
{
  "rating": 5
}
```

**Validation**

* `rating`: integer between 1 and 5 (inclusive).

**Success**

* Inserted (201)

```json
{
  "message": "Rating submitted"
}
```

* Updated (200)

```json
{
  "message": "Rating updated"
}
```

**Errors**

* `422` — invalid rating
* `404` — store not found (optional check)
* `401`/`403`
* `500` — server error

---

# 4. Store Owner (role = OWNER) endpoints

> Require `Authorization: Bearer <token>` and `role === "OWNER"`.

---

## 4.1 GET /api/owner/my-store/stats

Get the owner's store average rating and rating count. (If owner has multiple stores, you may adapt to return an array per store — current implementation expects single store per owner; adjust per product needs.)

**Auth:** OWNER

**Success (200)**

```json
{
  "id": 55,
  "name": "Tasty Snacks Shop",
  "address": "123 Market Road",
  "avg_rating": 4.125,
  "rating_count": 40
}
```

**Errors**

* `401`/`403`
* `404` — no store found for owner
* `500` — server error

---

## 4.2 GET /api/owner/my-store/ratings

Return list of users who rated this owner's store(s) and their rating details.

**Auth:** OWNER

**Success (200)**

```json
[
  {
    "user_id": 12,
    "user_name": "Very Long User Name ...",
    "email": "user@example.com",
    "address": "user address ...",
    "rating": 5,
    "created_at": "2025-12-01T12:34:56.000Z",
    "updated_at": "2025-12-02T09:00:00.000Z"
  },
  ...
]
```

**Notes**

* Order returned: newest ratings first.
* If owner has multiple stores, this endpoint lists ratings for all stores belonging to the owner (current SQL joins by `owner_id`).

**Errors**

* `401`/`403`
* `500` — server error

---

# 5. Sorting, Filtering, and Pagination — Conventions

* **Filtering**: use query parameters (e.g., `?name=abc&address=xyz`).
* **Sorting**: `sortBy` and `sortOrder` query params. Make sure to white-list allowed `sortBy` fields on backend.
* **Pagination** (recommended): pass `page` and `limit`. Example: `?page=2&limit=20`. If not implemented in backend now, the frontend can request and the backend can be extended to add `LIMIT ? OFFSET ?` on list endpoints.

---

# 6. Recommended Response Patterns & Status Codes

* `200 OK` — successful GET/POST (update) operations that return data or confirmation.
* `201 Created` — resource created (signup, create user, create store, new rating).
* `400 Bad Request` — invalid request semantics (e.g., duplicate email, invalid role).
* `401 Unauthorized` — missing/invalid token.
* `403 Forbidden` — token valid but role lacks permission.
* `404 Not Found` — resource doesn't exist (user/store).
* `422 Unprocessable Entity` — validation errors; response should contain details in an `errors` array (from `express-validator`).
* `500 Internal Server Error` — unexpected error.

Validation error example (422):

```json
{
  "errors": [
    {
      "msg": "Name must be between 20 and 60 characters.",
      "param": "name",
      "location": "body"
    },
    {
      "msg": "Invalid email format.",
      "param": "email",
      "location": "body"
    }
  ]
}
```

---

# 7. Example cURL Requests

### Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"Admin@123!"}'
```

### Create store (admin)

```bash
curl -X POST http://localhost:5000/api/admin/stores \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"name":"New Store","email":"store@example.com","address":"Market area"}'
```

### Submit rating (user)

```bash
curl -X POST http://localhost:5000/api/stores/55/rating \
  -H "Authorization: Bearer <USER_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"rating":5}'
```

---

# 8. Implementation notes & best-practices reminders

* **Passwords**: store `bcrypt` hashes only.
* **JWT**: keep `JWT_SECRET` secure (env var). Shorter expiry for higher security; use refresh tokens if needed.
* **SQL Injection**: use parameterized queries (`db.get`, `db.all` with `?` placeholders) — done in current code.
* **Sorting safety**: whitelist `sortBy` values to prevent SQL injection.
* **Indexes**: add indexes on `users.email`, `stores.name`, `ratings.store_id` for performance if data grows.
* **Pagination**: implement in DB `LIMIT` + `OFFSET` for lists to avoid huge payloads.
* **Rate-limiting**: add rate limiting to protect auth endpoints in production.
* **Logging**: use a logger (winston/pino) in place of console for production.

---

# 9. Quick JSON Schemas (concise)

* **User (response)**

```json
{
  "id": 12,
  "name": "string",
  "email": "string",
  "address": "string",
  "role": "ADMIN|USER|OWNER"
}
```

* **Store (response)**

```json
{
  "id": 55,
  "name": "string",
  "email": "string",
  "address": "string",
  "avg_rating": 4.1,
  "rating_count": 10
}
```

* **Rating (request)**

```json
{
  "rating": 1|2|3|4|5
}
```

---

