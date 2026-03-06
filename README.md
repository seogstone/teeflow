# TeeFlow Supercharged MVP Foundation

Implementation scaffold for the merged UK-first SaaS plan: simulator + tee-time bookings, tenant isolation, idempotency, auditability, migration/reconciliation, and integration-ready APIs.

## Repository layout
- `apps/api`: NestJS + Prisma backend (`/v1` API + Swagger)
- `apps/web`: Next.js frontend (customer, staff, admin, widget demo)
- `packages/shared`: shared contracts/types
- `docs`: architecture, RLS policy, pilot SLOs, runbook

## MVP endpoints implemented
- `POST /v1/bookings/hold`
- `POST /v1/bookings`
- `PATCH /v1/bookings/:id`
- `POST /v1/bookings/:id/cancel`
- `POST /v1/bookings/:id/check-in`
- `POST /v1/payments/intents`
- `POST /v1/payments/refunds`
- `POST /v1/payments/dd/mandates`
- `POST /v1/payments/dd/collections`
- `POST /v1/payments/dd/retries`
- `GET /v1/availability`
- `GET /v1/reports/:preset`
- `POST /v1/webhooks/test`
- `POST /v1/webhooks/replay`
- `POST /v1/migrations/import-jobs`
- `GET /v1/migrations/import-jobs/:id`
- `GET /v1/reconciliation/daily`
- `GET /v1/audit/events`
- `POST /v1/integrations/:provider/connect`

## Quick start
1. `docker compose up -d`
2. `cp apps/api/.env.example apps/api/.env`
3. `cp apps/web/.env.example apps/web/.env`
4. `pnpm install`
5. `pnpm prisma:generate`
6. `pnpm prisma:migrate`
7. `pnpm --filter @teeflow/api prisma:seed`
8. Run API: `pnpm dev:api`
9. Run web: `pnpm dev:web`

API docs will be at `http://localhost:4000/docs`.

## Notes
- Tenant headers are required for API calls: `x-tenant-id`, `x-venue-id`, plus role/user headers.
- Mutating endpoints rely on `x-idempotency-key`.
- RLS policy reference: [docs/rls-policy.sql](/Users/orionbot/Documents/Projects/TeeFlow/docs/rls-policy.sql)
- Pilot reliability targets: [docs/pilot-slos.md](/Users/orionbot/Documents/Projects/TeeFlow/docs/pilot-slos.md)
