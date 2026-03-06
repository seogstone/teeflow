import { Controller, Get, Query, Req } from '@nestjs/common';
import { Request } from 'express';
import { ApiTags } from '@nestjs/swagger';
import { getRequestContext } from '../common/context.js';
import { RbacService } from '../common/rbac.service.js';
import { ReconciliationService } from './reconciliation.service.js';

@ApiTags('reconciliation')
@Controller('reconciliation')
export class ReconciliationController {
  constructor(
    private readonly reconciliation: ReconciliationService,
    private readonly rbac: RbacService
  ) {}

  @Get('daily')
  async daily(@Req() req: Request, @Query('date') date?: string) {
    const ctx = getRequestContext(req);
    await this.rbac.assertPermission({ ...ctx, permission: 'reports.read' });
    return this.reconciliation.daily(ctx, date ?? new Date().toISOString().slice(0, 10));
  }
}
