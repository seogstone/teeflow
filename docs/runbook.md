# TeeFlow Runbook (MVP)

## 1. Local bootstrap
1. `docker compose up -d`
2. `cp apps/api/.env.example apps/api/.env`
3. `cp apps/web/.env.example apps/web/.env`
4. `pnpm install`
5. `pnpm prisma:generate`
6. `pnpm prisma:migrate`
7. `pnpm --filter @teeflow/api prisma:seed`
8. `pnpm dev:api` and `pnpm dev:web`

## 2. Header requirements for API testing
- `x-tenant-id`
- `x-venue-id`
- `x-role` (`admin` bypasses permission checks)
- `x-idempotency-key` on mutating endpoints

## 3. Incident response quick steps
- Booking failures: inspect `booking_event` and `idempotency_record` rows.
- Duplicate webhook concerns: check `webhook_event_log` by `externalEventId`.
- Revenue mismatch: call `/v1/reconciliation/daily` and inspect `reconciliation_result`.
