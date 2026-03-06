import { Body, Controller, Post, Req } from '@nestjs/common';
import { Request } from 'express';
import { ApiTags } from '@nestjs/swagger';
import { getRequestContext } from '../common/context.js';
import { RbacService } from '../common/rbac.service.js';
import { ReplayWebhookDto, TestWebhookDto } from './dto.js';
import { WebhooksService } from './webhooks.service.js';

@ApiTags('webhooks')
@Controller('webhooks')
export class WebhooksController {
  constructor(
    private readonly webhooks: WebhooksService,
    private readonly rbac: RbacService
  ) {}

  @Post('test')
  async testEvent(@Req() req: Request, @Body() dto: TestWebhookDto) {
    const ctx = getRequestContext(req);
    await this.rbac.assertPermission({ ...ctx, permission: 'integrations.write' });
    return this.webhooks.testEvent(ctx, dto);
  }

  @Post('replay')
  async replayEvent(@Req() req: Request, @Body() dto: ReplayWebhookDto) {
    const ctx = getRequestContext(req);
    await this.rbac.assertPermission({ ...ctx, permission: 'integrations.write' });
    return this.webhooks.replayEvent(ctx, dto);
  }
}
