import {
  Body,
  Controller,
  Param,
  Patch,
  Post,
  Req,
  Headers
} from '@nestjs/common';
import { Request } from 'express';
import { ApiTags } from '@nestjs/swagger';
import { getRequestContext } from '../common/context.js';
import { IdempotencyService } from '../common/idempotency.service.js';
import { RbacService } from '../common/rbac.service.js';
import { BookingsService } from './bookings.service.js';
import {
  CancelBookingDto,
  CheckInDto,
  CreateBookingDto,
  HoldBookingDto,
  UpdateBookingDto
} from './dto.js';

@ApiTags('bookings')
@Controller('bookings')
export class BookingsController {
  constructor(
    private readonly bookingsService: BookingsService,
    private readonly idempotency: IdempotencyService,
    private readonly rbac: RbacService
  ) {}

  @Post('hold')
  async hold(
    @Req() req: Request,
    @Body() dto: HoldBookingDto,
    @Headers('x-idempotency-key') key?: string
  ) {
    const ctx = getRequestContext(req);
    await this.rbac.assertPermission({ ...ctx, permission: 'bookings.write' });

    return this.idempotency.withIdempotency({
      tenantId: ctx.tenantId,
      venueId: ctx.venueId,
      key: key ?? `hold:${ctx.tenantId}:${Date.now()}`,
      endpoint: 'POST /bookings/hold',
      payload: dto,
      execute: () => this.bookingsService.createHold(ctx, dto)
    });
  }

  @Post()
  async create(
    @Req() req: Request,
    @Body() dto: CreateBookingDto,
    @Headers('x-idempotency-key') key: string
  ) {
    const ctx = getRequestContext(req);
    await this.rbac.assertPermission({ ...ctx, permission: 'bookings.write' });

    return this.idempotency.withIdempotency({
      tenantId: ctx.tenantId,
      venueId: ctx.venueId,
      key,
      endpoint: 'POST /bookings',
      payload: dto,
      execute: () => this.bookingsService.createBooking(ctx, dto)
    });
  }

  @Patch(':id')
  async update(
    @Req() req: Request,
    @Param('id') bookingId: string,
    @Body() dto: UpdateBookingDto,
    @Headers('x-idempotency-key') key: string
  ) {
    const ctx = getRequestContext(req);
    await this.rbac.assertPermission({ ...ctx, permission: 'bookings.write' });

    return this.idempotency.withIdempotency({
      tenantId: ctx.tenantId,
      venueId: ctx.venueId,
      key,
      endpoint: 'PATCH /bookings/:id',
      payload: { bookingId, ...dto },
      execute: () => this.bookingsService.updateBooking(ctx, bookingId, dto)
    });
  }

  @Post(':id/cancel')
  async cancel(
    @Req() req: Request,
    @Param('id') bookingId: string,
    @Body() dto: CancelBookingDto,
    @Headers('x-idempotency-key') key: string
  ) {
    const ctx = getRequestContext(req);
    await this.rbac.assertPermission({ ...ctx, permission: 'bookings.write' });

    return this.idempotency.withIdempotency({
      tenantId: ctx.tenantId,
      venueId: ctx.venueId,
      key,
      endpoint: 'POST /bookings/:id/cancel',
      payload: { bookingId, ...dto },
      execute: () => this.bookingsService.cancelBooking(ctx, bookingId, dto.reason)
    });
  }

  @Post(':id/check-in')
  async checkIn(
    @Req() req: Request,
    @Param('id') bookingId: string,
    @Body() dto: CheckInDto,
    @Headers('x-idempotency-key') key: string
  ) {
    const ctx = getRequestContext(req);
    await this.rbac.assertPermission({ ...ctx, permission: 'bookings.write' });

    return this.idempotency.withIdempotency({
      tenantId: ctx.tenantId,
      venueId: ctx.venueId,
      key,
      endpoint: 'POST /bookings/:id/check-in',
      payload: { bookingId, ...dto },
      execute: () => this.bookingsService.checkIn(ctx, bookingId, dto.notes)
    });
  }
}
