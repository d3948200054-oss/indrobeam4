# indrobeam4 — REST API with PostgreSQL

An Express + React app with a PostgreSQL backend. Includes full CRUD endpoints, Zod validation, pagination, search, and JWT auth.

## Stack

- Node.js + Express
- PostgreSQL via Drizzle ORM
- React + Vite + Tailwind CSS
- Zod for request validation
- JWT for auth (jsonwebtoken)

## Setup

```bash
npm install
cp .env.example .env
# edit .env: add your PostgreSQL credentials and a JWT_SECRET
npm run db:push
npm run dev
```

## Get a token

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"uid":"u1","email":"test@example.com"}'
```

## API endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | /api/auth/login | — | Get JWT token |
| GET | /api/health | — | Health check |
| GET | /api/items | — | List items (paginated) |
| POST | /api/items | Bearer | Create item |
| PUT | /api/items/:id | Bearer | Replace item |
| PATCH | /api/items/:id | Bearer | Update item |
| DELETE | /api/items/:id | Bearer | Delete item |
| GET | /api/categories | — | List categories |
| POST | /api/categories | Bearer | Create category |
| DELETE | /api/categories/:id | Bearer | Delete category |

## Query parameters for GET /api/items

- `page` — page number (default 1)
- `limit` — items per page, 1–100 (default 10)
- `search` — search name, SKU, description
- `category` — filter by category slug or ID
- `status` — active / draft / archived
- `owner` — all / mine
- `sortBy` — createdAt, name, priceCents, quantity, sku, updatedAt
- `sortOrder` — asc / desc

## Validation errors

```json
{
  "error": "VALIDATION_ERROR",
  "message": "Invalid query parameters.",
  "issues": [{"field": "limit", "message": "Limit cannot exceed 100", "code": "too_big"}]
}
```

## curl examples

```bash
export TOKEN="<token from /api/auth/login>"

# list items
curl "http://localhost:3000/api/items?page=1&limit=5&status=active"

# create
curl -X POST http://localhost:3000/api/items \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"sku":"SNS-001","name":"Sensor","categoryId":1,"priceCents":4950}'

# patch
curl -X PATCH http://localhost:3000/api/items/1 \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"quantity":50}'

# delete
curl -X DELETE http://localhost:3000/api/items/1 -H "Authorization: Bearer $TOKEN"
```

## Database schema

Three tables: `users`, `categories`, `items`. Items have a foreign key to categories and an optional owner foreign key to users.

## Scripts

```bash
npm run dev      # start dev server (port 3000)
npm run build    # build frontend
npm run start    # production
npm run db:push  # push schema to PostgreSQL
```
