# Wallet & Transaction Management System

A secure Wallet & Transaction Management backend for a FinTech platform. It manages users, wallets, transactions, authentication, CSV imports, logging, and high-volume request processing while guaranteeing data consistency and non-negative balances.

## Tech Stack

- Node.js (LTS 20+)
- Express.js
- MySQL (raw SQL via `mysql2`, no ORM)
- Redis (via `ioredis`, used for distributed rate limiting)
- JWT authentication
- bcrypt password hashing
- Winston logging
- Multer + `csv-parse` for streamed CSV imports

## Project Structure

```
src
├── config          MySQL pool, transaction helper, env config
├── controllers     HTTP layer (request/response only)
├── services        Business logic
├── repositories    Raw parameterized SQL
├── middleware      Auth, validation, rate limiting, logging, errors, upload
├── routes          Route definitions
├── validators      Joi request schemas
├── models          Row-to-response mappers
├── utils           JWT, password, response, error helpers
├── redis           Redis client
├── logger          Winston logger
├── imports         Streaming CSV import with chunk processing
├── tests           Jest unit tests
├── app.js          Express app wiring
└── server.js       HTTP server bootstrap and graceful shutdown
```

## Setup

### 1. Prerequisites

- Node.js 20+
- MySQL 8+
- Redis 6+

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

```bash
cp .env.example .env
```

Update the `.env` values for your MySQL and Redis instances and set a strong `JWT_SECRET`.

### 4. Create the database schema

```bash
mysql -u root -p < sql/schema.sql
```

This creates the `wallet_system` database, all tables, constraints, and a seed admin user:

- Email: `admin@wallet.local`
- Password: `Admin@12345`

### 5. Run the server

```bash
npm run dev     # development (nodemon)
npm start       # production
```

Server starts on `http://localhost:3000`. Health check: `GET /api/health`.

### 6. Run tests

```bash
npm test
```

## API Reference

All responses follow a consistent envelope:

```json
{ "success": true, "message": "...", "data": { } }
{ "success": false, "message": "...", "errors": [ ] }
```

Base path: `/api`

### Authentication

| Method | Endpoint         | Auth | Description                         |
| ------ | ---------------- | ---- | ----------------------------------- |
| POST   | `/auth/register` | No   | Register a user and create a wallet |
| POST   | `/auth/login`    | No   | Login and receive a JWT             |

Register body:

```json
{ "name": "Jane Doe", "email": "jane@example.com", "password": "Str0ng@Pass", "currency": "INR" }
```

Login body:

```json
{ "email": "jane@example.com", "password": "Str0ng@Pass" }
```

### Wallet (Bearer token required)

| Method | Endpoint           | Description                    |
| ------ | ------------------ | ----------------------------- |
| GET    | `/wallet`          | Get the authenticated wallet  |
| POST   | `/wallet/deposit`  | Deposit funds                 |
| POST   | `/wallet/withdraw` | Withdraw funds                |
| POST   | `/wallet/transfer` | Transfer funds to another user |

Deposit / Withdraw body:

```json
{ "amount": 500.00, "reference": "dep-0001" }
```

Transfer body:

```json
{ "recipientUserId": 2, "amount": 100.00, "reference": "trf-0001" }
```

`reference` is a client-supplied idempotency key. Reusing a reference returns `409 Conflict` and prevents duplicate transactions.

### Transactions (Bearer token required)

| Method | Endpoint         | Description                        |
| ------ | ---------------- | ---------------------------------- |
| GET    | `/transactions`  | Paginated, filterable history      |

Query params: `type`, `dateFrom` (ISO), `dateTo` (ISO), `sort` (`asc`/`desc`), `page`, `limit`.

### Admin (Bearer token + admin role required)

| Method | Endpoint                          | Description                    |
| ------ | --------------------------------- | ------------------------------ |
| GET    | `/admin/users`                    | List users (paginated)         |
| GET    | `/admin/wallets`                  | List wallets (paginated)       |
| GET    | `/admin/transactions`             | List transactions (filterable) |
| POST   | `/admin/transactions/bulk-upload` | Stream a CSV of transactions   |

Bulk upload is `multipart/form-data` with a `file` field pointing at a CSV whose header is:

```
reference,wallet_id,type,amount,status
```

See `sample-transactions.csv`.

## Rate Limiting

Enforced with `rate-limiter-flexible` backed by Redis, returning `429 Too Many Requests` with a `Retry-After` header when exceeded:

- Login: 5 requests / minute / IP
- Transfer: 20 requests / minute / user
- Public (all `/api` routes): 100 requests / minute / IP

## Design Decisions

### Race condition handling & non-negative balance

Every financial operation runs inside a single MySQL transaction. The affected wallet row is locked with `SELECT ... FOR UPDATE`, so concurrent operations on the same wallet serialize at the row level. The balance is re-read under the lock, validated, and updated before commit. Transfers lock both wallets in a deterministic order (by wallet id) to avoid deadlocks. A `CHECK (balance >= 0)` constraint is the final database-level safeguard.

### Duplicate transaction prevention

Each transaction carries a unique `reference`. The `UNIQUE` constraint means a retried request with the same reference fails with `ER_DUP_ENTRY`, which the service maps to `409 Conflict`. Bulk imports use `INSERT IGNORE`, making re-imports idempotent.

### Ledger

Every financial operation writes a ledger entry (`debit`/`credit`) capturing the amount and the resulting balance, giving a complete audit trail. A transfer produces two transactions and two ledger entries within one atomic database transaction.

### High concurrency & non-blocking architecture

A pooled, promise-based MySQL driver and fully async I/O keep the event loop free. Row-level locking scopes contention to individual wallets, so unrelated wallets process in parallel. Redis-backed rate limiting works across multiple horizontally scaled instances.

### File streaming, chunk processing & memory optimization

CSV imports are read as a stream and parsed incrementally. Records are accumulated into fixed-size chunks (`IMPORT_CHUNK_SIZE`) and batch-inserted, applying natural backpressure so even large files never load fully into memory.

### Soft delete / archive strategy

`users`, `wallets`, and `transactions` carry a `deleted_at` column. All reads filter `deleted_at IS NULL`, so records are archived rather than physically removed, preventing accidental data loss.

### Security

- `helmet` for secure HTTP headers
- `cors` with a configurable origin
- JWT authentication with role-based admin authorization
- bcrypt password hashing (12 rounds) with a strong-password policy
- Parameterized queries throughout for SQL injection protection
- Joi validation on every request
- Rate limiting and request throttling

### Logging & monitoring

Winston writes structured request, error, and response-time logs to `logs/`. Each request logs method, path, status, response time, IP, and user id.

### Error handling

A centralized error middleware converts operational `ApiError`s into consistent JSON responses with correct HTTP status codes and logs unexpected failures.

## Deliverables

- Source code (`src/`)
- SQL script (`sql/schema.sql`)
- README (this file)
- Postman collection (`postman/wallet-system.postman_collection.json`)
