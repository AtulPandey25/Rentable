# Rentable

A vehicle-rental marketplace built as a set of independent **Node.js microservices**.

- **Agencies** list their cars, bikes and other vehicles.
- **Customers** find vehicles near them, book a time slot, and pay online.
- **Agency staff** run deliveries, returns and cancellations, and refunds are handled automatically.

Each service owns its own PostgreSQL database and talks to the others over HTTP, with service-to-service authentication.

---

## Architecture

```
                        Browser (JWT in an HttpOnly cookie)
            ┌──────────────┬───────────────┬───────────────┐
            ▼              ▼               ▼               ▼
      Auth_Service   Agency_Service  Booking_Service  Payment_Service ◀── Razorpay webhooks
        :4000           :4001     ◀──────:4002 ◀────────▶ :4003 ───────▶ Razorpay API
          │               │                │   internal API   │
       auth_db        agency_db        booking_db         payment_db
```

| Service | Port | Responsibility |
|---|---|---|
| **Auth_Service** | 4000 | Accounts, login, JWT access tokens + rotating refresh tokens, roles (customer / agent / admin) |
| **Agency_Service** | 4001 | Agencies, staff membership, vehicles, images, public catalog with location search |
| **Booking_Service** | 4002 | Quotes, reservations with a payment hold, delivery/return workflow, cancellations |
| **Payment_Service** | 4003 | Razorpay orders, webhook processing, booking confirmation, refunds, reconciliation |

**How the services trust each other**
- **Users:** a JWT (HS256) in an HttpOnly `token` cookie. Every service verifies it locally with the shared secret, so no call to Auth is needed per request.
- **Service to service:** `/internal/*` routes require an `x-internal-key` header, compared in constant time.
- **Razorpay to Payment:** webhooks are verified with an HMAC-SHA256 signature over the raw request body.

---

## Tech stack

- **Runtime:** Node.js, Express 5, ES modules
- **Database:** PostgreSQL on [Neon](https://neon.tech), Prisma 7 (`@prisma/adapter-neon`), PostGIS, `btree_gist`
- **Cache:** Redis (optional cache in Booking, rate limiting in Auth)
- **Payments:** Razorpay (orders, checkout, webhooks, refunds)
- **Media and maps:** Cloudinary (signed direct uploads), OpenCage (geocoding)
- **Jobs:** `node-cron`
- **Planned:** Kafka (event-driven notifications), Docker, Kubernetes, GitHub Actions, React frontend

---

## Features

### Auth_Service
- Sign up and log in; passwords hashed with bcrypt.
- Short-lived access token (15 min) + refresh token (7 days), with **rotation and reuse detection**.
- Uniform login errors and constant-time checks, so responses don't reveal which emails exist.
- Rate limiting on sensitive routes.
- Admins create agent (staff) accounts; new agents must change their password at first login.

### Agency_Service
- Admins create agencies, suspend or reactivate them, and manage staff membership. Every agency always keeps at least one member.
- Agents manage their agency's vehicles: rates per hour, day, week or month, status, and images.
- **Signed direct-to-Cloudinary uploads:** the server checks ownership and signs the upload, and image bytes never pass through the API.
- Agency addresses are **geocoded** (OpenCage) into a PostGIS `geography` point.
- **Public catalog:** nearest agencies and vehicles within a radius, filtered by type, price and seats, sorted by distance or price.

### Booking_Service
- **Quotes:** price for a time window (whole IST hours). The price uses the cheapest combination of the agency's rates and is capped at the next larger package.
- **Reservations:** a new booking holds the vehicle for **15 minutes** while the customer pays (`PENDING_PAYMENT`).
- **Double-booking is impossible:**
  - a PostgreSQL **exclusion constraint** (`EXCLUDE USING gist` on vehicle + time range) rejects overlapping bookings, even when they arrive at the same instant;
  - a per-customer advisory lock enforces the limit of **2 unpaid holds**.
- Expired holds are released lazily at booking time, plus by an hourly job.
- **Delivery workflow** for agency staff: out for delivery → delivered → return requested → out for collection → returned (with an abort-trip option). Pickup bookings follow a shorter path.
- **Cancellations:**
  - a customer can cancel an unpaid hold, or a paid booking before it leaves, for a **90% refund**;
  - an agency can cancel before delivery, for a **100% refund**.
- Every status change is a single **conditional update**, so concurrent actions can't both succeed.

### Payment_Service
- **Orders:** the amount always comes from Booking, never from the browser. Creating an order extends the hold once, and an existing order is reused.
- **Webhooks are the source of truth:** signature check, an idempotent event log, and a `503` while Booking is unavailable so that Razorpay retries.
- **Late payments are rescued:** if the hold expired but the slot is still free, the booking is confirmed anyway; otherwise the customer is refunded in full automatically.
- **Refunds:** recorded first and then sent, with **one refund per payment** enforced by the database.
- **Hourly reconciliation:** confirms captured payments that were never confirmed, sends refunds that were never sent, and recovers lost webhooks by asking Razorpay directly.
- Card and UPI details are never stored; Razorpay Checkout collects them.

---

## Running locally

### Prerequisites
- **Node.js 20.19+** (developed on Node 24)
- A **PostgreSQL** server with the `postgis` and `btree_gist` extensions available. A free Neon project works well. Create one database per service: `auth_db`, `agency_db`, `booking_db`, `payment_db`.
- **Redis** (for Auth's rate limiter; optional for Booking)
- Accounts for **Cloudinary** and **OpenCage** (Agency), and **Razorpay** in test mode (Payment)

### Setup (repeat for each service)
```bash
cd Auth_Service            # then Agency_Service, Booking_Service, Payment_Service
npm install
cp .env.example .env       # fill in the values (see below)
npx prisma migrate deploy  # create the tables
npx prisma generate        # build the Prisma client
npm run dev
```

### Environment variables
Each service has a `.env.example` listing everything it needs. Important rules:
- **`JWT_SECRET`** must be **identical** in all services.
- **`INTERNAL_API_KEY`** must be **identical** in Booking and Payment (generate one with `openssl rand -hex 32`).
- `DATABASE_URL` is the pooled connection string (used by the app). `DATABASE_URL_UNPOOLED` is the direct one (used by migrations).
- `CLIENT_ORIGIN` is the frontend URL allowed by CORS (e.g. `http://localhost:5173`).
- Service URLs: `AGENCY_SERVICE_URL=http://localhost:4001`, `PAYMENT_SERVICE_URL=http://localhost:4003`, `BOOKING_SERVICE_URL=http://localhost:4002`.

### Razorpay webhooks in development
Razorpay must be able to reach your machine:
1. Run `ngrok http 4003`.
2. In the Razorpay dashboard (test mode), add a webhook with the URL `https://<your-ngrok-domain>/payments/webhook`, the secret = `RAZORPAY_WEBHOOK_SECRET`, and the events `payment.captured`, `payment.failed`, `refund.processed`, `refund.failed`.
3. Enable **automatic capture**.

Test card: `4111 1111 1111 1111`. Test UPI: `success@razorpay`.

---

## API overview

<details>
<summary><b>Auth_Service</b> (:4000)</summary>

| Method | Route | Access |
|---|---|---|
| POST | `/auth/signin` | Public: create a customer account |
| POST | `/auth/login` | Public |
| POST | `/auth/refresh` | Refresh cookie |
| POST | `/auth/logout` | Public |
| GET | `/auth/me` | Logged in |
| POST | `/auth/change-password` | Logged in |
| PATCH | `/auth/me` | Logged in: update name and mobile number |
| POST | `/auth/forgot-password` | Public: sends a reset link (same reply whether the email exists or not) |
| POST | `/auth/reset-password` | Public: one-time token from the link + new password |
| POST | `/auth/admin/agents` | Admin |
</details>

<details>
<summary><b>Agency_Service</b> (:4001)</summary>

| Method | Route | Access |
|---|---|---|
| POST, GET | `/agencies` | Admin |
| GET, PATCH | `/agencies/:id`, `PATCH /agencies/:id/status` | Admin |
| POST, GET, DELETE | `/agencies/:id/members[/:userId]` | Admin |
| GET | `/agencies/me` | Agent |
| POST, PUT, DELETE | `/agencies/me/image[/signature]` | Agent |
| POST, GET, PATCH | `/vehicles`, `/vehicles/:id`, `/vehicles/:id/status` | Agent |
| POST, DELETE | `/vehicles/:id/images[/signature]`, `/vehicles/:id/images/:imageId` | Agent |
| GET, PATCH | `/admin/vehicles`, `/admin/vehicles/:id/block` / `unblock` | Admin |
| GET | `/catalog/agencies`, `/catalog/vehicles`, `/catalog/vehicles/:id` | Public |
</details>

<details>
<summary><b>Booking_Service</b> (:4002)</summary>

| Method | Route | Access |
|---|---|---|
| POST | `/bookings/quote` | Customer |
| POST | `/bookings` | Customer: create a booking (15-minute hold) |
| GET | `/bookings/me`, `/bookings/:id` | Customer |
| PATCH | `/bookings/:id/cancel`, `/bookings/:id/return` | Customer |
| GET | `/agency/bookings`, `/agency/bookings/:id` | Agency staff |
| PATCH | `/agency/bookings/:id/out-for-delivery` · `abort-delivery` · `delivered` · `out-for-collection` · `returned` · `cancel` | Agency staff |
| GET, POST | `/internal/bookings/:id`, `/:id/extend-hold`, `/:id/confirm` | Internal (Payment) |
</details>

<details>
<summary><b>Payment_Service</b> (:4003)</summary>

| Method | Route | Access |
|---|---|---|
| POST | `/payments/orders` | Customer: create or reuse a Razorpay order |
| GET | `/payments/:bookingId` | Customer: payment and refund status |
| POST | `/payments/webhook` | Razorpay (signed) |
| POST | `/internal/payments/refunds` | Internal (Booking) |
</details>

---

## Project status

| Area | Status |
|---|---|
| Auth, Agency | Implemented and tested |
| Booking, Payment | Implemented; end-to-end testing with real Razorpay test payments in progress |
| Notifications (Kafka, email) | Planned |
| Live delivery tracking | Planned |
| Frontend (React + Vite) | Planned |
| Docker, CI/CD, Kubernetes | Planned |

---

## Repository layout

```
Auth_Service/      Agency_Service/      Booking_Service/      Payment_Service/      Frontend/ (planned)
  ├── prisma/        schema + migrations (including hand-written SQL constraints)
  └── src/
      ├── controller/   route/   middlewares/   services/   jobs/   utils/   db/
      ├── app.js        Express app and startup
      └── server.js     environment checks + entry point
```
