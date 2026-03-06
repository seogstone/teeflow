# TeeFlow MVP Architecture

## Runtime
- `apps/web`: Next.js app router client for customer, staff, admin, and embed-hosted route.
- `apps/api`: NestJS modular monolith with tenant-scoped services.
- Postgres primary database, Redis reserved for queue/lock/rate-limiting extension.

## Tenant isolation model
- Every business table carries `tenant_id` and `venue_id`.
- API rejects calls missing `x-tenant-id` and `x-venue-id`.
- RBAC checks run per tenant and venue.
- Database policy script in [rls-policy.sql](/Users/orionbot/Documents/Projects/TeeFlow/docs/rls-policy.sql) enforces row-level scope.

## API modules
- Control-ish: `audit`, `integrations`, `migrations`, `reconciliation`.
- Application: `availability`, `bookings`, `payments`, `memberships`, `reports`, `webhooks`.

## Reliability controls in code
- Idempotency records for mutating endpoints.
- Booking overlap protection for active windows.
- Webhook dedupe keyed by provider event ID.
- Booking and payment events persisted for replay and audit.
