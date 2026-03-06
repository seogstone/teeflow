import { Controller, Get, Req } from '@nestjs/common';
import { Request } from 'express';
import { ApiTags } from '@nestjs/swagger';
import { getRequestContext } from '../common/context.js';
import { RbacService } from '../common/rbac.service.js';
import { MembershipsService } from './memberships.service.js';

@ApiTags('memberships')
@Controller('memberships')
export class MembershipsController {
  constructor(
    private readonly memberships: MembershipsService,
    private readonly rbac: RbacService
  ) {}

  @Get('plans')
  async listPlans(@Req() req: Request) {
    const ctx = getRequestContext(req);
    await this.rbac.assertPermission({ ...ctx, permission: 'bookings.read' });
    return this.memberships.listPlans(ctx);
  }
}
