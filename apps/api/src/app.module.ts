import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module.js';
import { HealthModule } from './health/health.module.js';
import { BookingsModule } from './bookings/bookings.module.js';
import { PaymentsModule } from './payments/payments.module.js';
import { AvailabilityModule } from './availability/availability.module.js';
import { ReportsModule } from './reports/reports.module.js';
import { WebhooksModule } from './webhooks/webhooks.module.js';
import { AuditModule } from './audit/audit.module.js';
import { MigrationsModule } from './migrations/migrations.module.js';
import { ReconciliationModule } from './reconciliation/reconciliation.module.js';
import { IntegrationsModule } from './integrations/integrations.module.js';
import { MembershipsModule } from './memberships/memberships.module.js';
import { CommonModule } from './common/common.module.js';

@Module({
  imports: [
    CommonModule,
    PrismaModule,
    HealthModule,
    BookingsModule,
    PaymentsModule,
    AvailabilityModule,
    ReportsModule,
    WebhooksModule,
    AuditModule,
    MigrationsModule,
    ReconciliationModule,
    IntegrationsModule,
    MembershipsModule
  ]
})
export class AppModule {}
