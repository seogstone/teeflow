import { Global, Module } from '@nestjs/common';
import { IdempotencyService } from './idempotency.service.js';
import { AuditService } from './audit.service.js';
import { RbacService } from './rbac.service.js';

@Global()
@Module({
  providers: [IdempotencyService, AuditService, RbacService],
  exports: [IdempotencyService, AuditService, RbacService]
})
export class CommonModule {}
