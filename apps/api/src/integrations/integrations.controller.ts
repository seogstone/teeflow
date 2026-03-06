import { Body, Controller, Param, Post, Req } from '@nestjs/common';
import { Request } from 'express';
import { ApiTags } from '@nestjs/swagger';
import { getRequestContext } from '../common/context.js';
import { RbacService } from '../common/rbac.service.js';
import { ConnectIntegrationDto } from './dto.js';
import { IntegrationsService } from './integrations.service.js';

@ApiTags('integrations')
@Controller('integrations')
export class IntegrationsController {
  constructor(
    private readonly integrations: IntegrationsService,
    private readonly rbac: RbacService
  ) {}

  @Post(':provider/connect')
  async connect(
    @Req() req: Request,
    @Param('provider') provider: string,
    @Body() dto: ConnectIntegrationDto
  ) {
    const ctx = getRequestContext(req);
    await this.rbac.assertPermission({ ...ctx, permission: 'integrations.write' });
    return this.integrations.connect(ctx, provider, dto);
  }
}
