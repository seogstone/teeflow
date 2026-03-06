import { Controller, Get, Param, Req } from '@nestjs/common';
import { Request } from 'express';
import { ApiTags } from '@nestjs/swagger';
import { getRequestContext } from '../common/context.js';
import { RbacService } from '../common/rbac.service.js';
import { ReportsService } from './reports.service.js';

@ApiTags('reports')
@Controller('reports')
export class ReportsController {
  constructor(
    private readonly reports: ReportsService,
    private readonly rbac: RbacService
  ) {}

  @Get(':preset')
  async getPreset(@Req() req: Request, @Param('preset') preset: string) {
    const ctx = getRequestContext(req);
    await this.rbac.assertPermission({ ...ctx, permission: 'reports.read' });
    return this.reports.getPreset(ctx, preset);
  }
}
