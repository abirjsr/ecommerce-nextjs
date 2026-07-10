# Ecommerce NestJS API

A standalone [NestJS](https://nestjs.com/) REST API for the ecommerce Next.js storefront.
It is seeded from the same `Product.json` / `Posts.json` data the frontend already uses, so
it works immediately with no external database. All state is kept **in memory** (data resets
on restart) which makes it trivial to run and easy to swap for a real database later.

## Getting started

```bash
cd backend
cp .env.example .env      # adjust JWT_SECRET / CORS_ORIGIN
npm install
npm run start:dev
```

- API base URL: `http://localhost:4000/api`
- Swagger docs: `http://localhost:4000/api/docs`

### Environment variables

| Variable         | Default                              | Description                                  |
| ---------------- | ------------------------------------ | -------------------------------------------- |
| `PORT`           | `4000`                               | Port the server listens on                   |
| `CORS_ORIGIN`    | `http://localhost:3000`              | Allowed origin(s), comma separated, or `*`   |
| `JWT_SECRET`     | `change-me-to-a-long-random-string`  | Secret used to sign JWTs                      |
| `JWT_EXPIRES_IN` | `7d`                                 | Access token lifetime                        |

## Authentication

Email + password auth with hashed passwords (bcrypt) and JWT access tokens.
Send the token as `Authorization: Bearer <accessToken>` on protected routes.

| Method | Endpoint             | Auth | Description                       |
| ------ | -------------------- | ---- | --------------------------------- |
| POST   | `/api/auth/register` | No   | Create an account, returns token  |
| POST   | `/api/auth/login`    | No   | Log in, returns token             |
| GET    | `/api/auth/me`       | Yes  | Current authenticated user        |

## Endpoints

### Products (`/api/products`)

| Method | Endpoint                    | Auth | Description                              |
| ------ | --------------------------- | ---- | ---------------------------------------- |
| GET    | `/api/products`             | No   | List with search/filter/sort/pagination |
| GET    | `/api/products/:id`         | No   | Get one product by id                    |
| GET    | `/api/products/slug/:slug`  | No   | Get one product by slug                  |
| POST   | `/api/products`             | Yes  | Create a product                         |
| PATCH  | `/api/products/:id`         | Yes  | Update a product                         |
| DELETE | `/api/products/:id`         | Yes  | Delete a product                         |

Query params for the list endpoint: `search`, `category`, `minPrice`, `maxPrice`,
`sortBy` (`price|title|id`), `order` (`asc|desc`), `page`, `limit`.

### Categories (`/api/categories`)

| Method | Endpoint          | Auth | Description                            |
| ------ | ----------------- | ---- | -------------------------------------- |
| GET    | `/api/categories` | No   | Categories derived from products + counts |

### Blog (`/api/blog`)

| Method | Endpoint                | Auth | Description                    |
| ------ | ----------------------- | ---- | ------------------------------ |
| GET    | `/api/blog`             | No   | List posts (optional `?category=`) |
| GET    | `/api/blog/:id`         | No   | Get one post by id             |
| GET    | `/api/blog/slug/:slug`  | No   | Get one post by slug           |
| POST   | `/api/blog`             | Yes  | Create a post                  |
| PATCH  | `/api/blog/:id`         | Yes  | Update a post                  |
| DELETE | `/api/blog/:id`         | Yes  | Delete a post                  |

### Cart (`/api/cart`) — all require auth

| Method | Endpoint                       | Description              |
| ------ | ------------------------------ | ------------------------ |
| GET    | `/api/cart`                    | Get current user's cart  |
| POST   | `/api/cart/items`              | Add item `{productId, quantity}` |
| PATCH  | `/api/cart/items/:productId`   | Set item quantity        |
| DELETE | `/api/cart/items/:productId`   | Remove item              |
| DELETE | `/api/cart`                    | Clear cart               |

### Orders (`/api/orders`) — all require auth

| Method | Endpoint                   | Description                                   |
| ------ | -------------------------- | --------------------------------------------- |
| POST   | `/api/orders`              | Checkout current cart into an order           |
| GET    | `/api/orders`              | List the current user's orders                |
| GET    | `/api/orders/:id`          | Get one order                                 |
| PATCH  | `/api/orders/:id/status`   | Update order status                           |

## Example flow

```bash
# Register (returns { accessToken, user })
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane","email":"jane@example.com","password":"secret123"}'

# Add to cart
curl -X POST http://localhost:4000/api/cart/items \
  -H "Authorization: Bearer <TOKEN>" -H "Content-Type: application/json" \
  -d '{"productId":1,"quantity":2}'

# Checkout
curl -X POST http://localhost:4000/api/orders \
  -H "Authorization: Bearer <TOKEN>" -H "Content-Type: application/json" \
  -d '{"shippingAddress":{"fullName":"Jane","addressLine1":"123 St","city":"SF","state":"CA","postalCode":"94103","country":"USA","email":"jane@example.com"}}'
```

## Project structure

```
backend/src
├── main.ts                 # bootstrap, CORS, validation, Swagger
├── app.module.ts           # root module
├── data/                   # seed JSON (products, posts)
├── common/utils/           # slugify helper
├── products/               # products CRUD + filtering
├── categories/             # categories derived from products
├── blog/                   # blog posts CRUD
├── users/                  # in-memory user store
├── auth/                   # JWT auth, guard, strategy, decorator
├── cart/                   # per-user cart
└── orders/                 # checkout + order history
```

## Swapping to a real database

The services encapsulate all data access behind simple methods (`findAll`, `findOne`,
`create`, etc.). To move to a real database (e.g. Neon + Prisma or TypeORM), replace the
in-memory arrays/maps in each `*.service.ts` with repository/ORM calls — the controllers,
DTOs, and routes stay the same.
