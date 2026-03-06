# Pilot SLO Baseline

## Service-level objectives
- Booking API availability: 99.9% monthly
- Booking confirmation p95 latency: < 800ms (excluding provider auth)
- Payment intent success rate: >= 97%
- Webhook processing lag p95: < 60s
- Double-booking incidents: 0

## Recovery objectives
- RPO <= 15 minutes
- RTO <= 2 hours

## Operational checks
- Synthetic booking checks every 5 minutes
- Payment provider health alerting
- Queue backlog alert when webhook lag > 45 seconds
- Weekly restore drill in staging
