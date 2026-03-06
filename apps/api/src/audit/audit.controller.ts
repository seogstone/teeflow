import { Controller, Get, Query, Req } from '@nestjs/common';
import { Request } from 'express';
import { ApiTags } from '@nestjs/swagger';
import { getRequestContext } from '../common/context.js';
import { RbacService } from '../common/rbac.service.js';
import { AuditReadService } from './audit.service.js';

@ApiTags('audit')
@Controller('audit')
export class AuditController {
  constructor(
    private readonly audit: AuditReadService,
    private readonly rbac: RbacService
  ) {}

  @Get('events')
  async list(@Req() req: Request, @Query('limit') limit?: string) {
    const ctx = getRequestContext(req);
    await this.rbac.assertPermission({ ...ctx, permission: 'audit.read' });
    return this.audit.list(ctx, Number(limit ?? 100));
  }
}
