import { Module } from '@nestjs/common';
import { AuditController } from './audit.controller.js';
import { AuditReadService } from './audit.service.js';

@Module({
  controllers: [AuditController],
  providers: [AuditReadService]
})
export class AuditModule {}
