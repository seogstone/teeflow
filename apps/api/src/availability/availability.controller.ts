import { Controller, Get, Query, Req } from '@nestjs/common';
import { Request } from 'express';
import { ApiTags } from '@nestjs/swagger';
import { getRequestContext } from '../common/context.js';
import { RbacService } from '../common/rbac.service.js';
import { AvailabilityService } from './availability.service.js';
import { AvailabilityQueryDto } from './dto.js';

@ApiTags('availability')
@Controller('availability')
export class AvailabilityController {
  constructor(
    private readonly availabilityService: AvailabilityService,
    private readonly rbac: RbacService
  ) {}

  @Get()
  async getAvailability(@Req() req: Request, @Query() query: AvailabilityQueryDto) {
    const ctx = getRequestContext(req);
    await this.rbac.assertPermission({ ...ctx, permission: 'bookings.read' });
    return this.availabilityService.getAvailability(ctx, query);
  }
}
