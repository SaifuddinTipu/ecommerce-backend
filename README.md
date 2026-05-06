# E-commerce Backend

A production-ready RESTful e-commerce API built with NestJS, PostgreSQL, Redis, BullMQ, and Stripe.

## Features

- JWT authentication with refresh token rotation; first registered user becomes admin
- Product catalog with categories, image upload via Cloudinary, and stock management
- Shopping cart with per-user persistence (PostgreSQL)
- Order creation using database transactions with automatic stock decrement
- Stripe payment intents and webhook handling (payment success/failure)
- Email notifications via Nodemailer queued through BullMQ
- Rate limiting with `@nestjs/throttler`
- Swagger/OpenAPI docs at `/api`

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | NestJS 10 |
| Database | PostgreSQL 15 + TypeORM |
| Cache | Redis 7 via `cache-manager-ioredis-yet` |
| Queue | BullMQ + Redis |
| Payments | Stripe |
| Storage | Cloudinary |
| Email | Nodemailer |
| Auth | JWT (access + refresh tokens) |

## Local Development

### Prerequisites
- Docker and Docker Compose
- Node.js 20+

### Setup

```bash
cp .env.example .env
# Fill in Stripe keys, Cloudinary credentials, SMTP settings
docker compose up -d
npm install
npm run start:dev
```

API docs: http://localhost:3001/api

### Environment Variables

```
DB_HOST=localhost
DB_PORT=5433
DB_USER=postgres
DB_PASS=postgres
DB_NAME=ecommerce

REDIS_HOST=localhost
REDIS_PORT=6380

JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=...
SMTP_PASS=...
SMTP_FROM=noreply@example.com
```

## API Endpoints

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | /auth/register | Register user |
| POST | /auth/login | Login, returns access + refresh tokens |
| POST | /auth/refresh | Rotate refresh token |

### Products
| Method | Path | Description |
|--------|------|-------------|
| GET | /products | List with filters (category, price, search, pagination) |
| GET | /products/:id | Get product |
| POST | /products | Create product (admin) |
| PATCH | /products/:id | Update product (admin) |
| DELETE | /products/:id | Soft-delete product (admin) |

### Cart
| Method | Path | Description |
|--------|------|-------------|
| GET | /cart | Get current user cart |
| POST | /cart/items | Add item to cart |
| PATCH | /cart/items/:productId | Update item quantity |
| DELETE | /cart/items/:productId | Remove item |

### Orders
| Method | Path | Description |
|--------|------|-------------|
| POST | /orders | Create order from cart |
| GET | /orders | My orders |
| GET | /orders/:id | Get order |
| GET | /admin/orders | All orders (admin) |
| PATCH | /admin/orders/:id/status | Update order status (admin) |

### Payments
| Method | Path | Description |
|--------|------|-------------|
| POST | /payments/create-intent | Create Stripe PaymentIntent |
| POST | /payments/webhook | Stripe webhook (no auth) |

## Testing

```bash
npm test
```

Tests cover: OrdersService (transaction rollback, stock validation), ProductsService (soft delete, filters).
