import { Body, Controller, Get, Param, Post, Req } from '@nestjs/common';
import { Request } from 'express';
import { ApiTags } from '@nestjs/swagger';
import { getRequestContext } from '../common/context.js';
import { RbacService } from '../common/rbac.service.js';
import { CreateImportJobDto } from './dto.js';
import { MigrationsService } from './migrations.service.js';

@ApiTags('migrations')
@Controller('migrations')
export class MigrationsController {
  constructor(
    private readonly migrations: MigrationsService,
    private readonly rbac: RbacService
  ) {}

  @Post('import-jobs')
  async createImportJob(@Req() req: Request, @Body() dto: CreateImportJobDto) {
    const ctx = getRequestContext(req);
    await this.rbac.assertPermission({ ...ctx, permission: 'integrations.write' });
    return this.migrations.createImportJob(ctx, dto);
  }

  @Get('import-jobs/:id')
  async getImportJob(@Req() req: Request, @Param('id') id: string) {
    const ctx = getRequestContext(req);
    await this.rbac.assertPermission({ ...ctx, permission: 'integrations.write' });
    return this.migrations.getImportJob(ctx, id);
  }
}
