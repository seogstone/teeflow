import { Body, Controller, Headers, Post, Req } from '@nestjs/common';
import { Request } from 'express';
import { ApiTags } from '@nestjs/swagger';
import { getRequestContext } from '../common/context.js';
import { IdempotencyService } from '../common/idempotency.service.js';
import { RbacService } from '../common/rbac.service.js';
import {
  CreateDirectDebitCollectionDto,
  CreateDirectDebitMandateDto,
  CreatePaymentIntentDto,
  RefundPaymentDto,
  RetryDirectDebitCollectionDto
} from './dto.js';
import { PaymentsService } from './payments.service.js';

@ApiTags('payments')
@Controller('payments')
export class PaymentsController {
  constructor(
    private readonly payments: PaymentsService,
    private readonly idempotency: IdempotencyService,
    private readonly rbac: RbacService
  ) {}

  @Post('intents')
  async createIntent(
    @Req() req: Request,
    @Body() dto: CreatePaymentIntentDto,
    @Headers('x-idempotency-key') key: string
  ) {
    const ctx = getRequestContext(req);
    await this.rbac.assertPermission({ ...ctx, permission: 'payments.write' });

    return this.idempotency.withIdempotency({
      tenantId: ctx.tenantId,
      venueId: ctx.venueId,
      key,
      endpoint: 'POST /payments/intents',
      payload: dto,
      execute: () => this.payments.createIntent(ctx, dto, key)
    });
  }

  @Post('refunds')
  async createRefund(
    @Req() req: Request,
    @Body() dto: RefundPaymentDto,
    @Headers('x-idempotency-key') key: string
  ) {
    const ctx = getRequestContext(req);
    await this.rbac.assertPermission({ ...ctx, permission: 'payments.write' });

    return this.idempotency.withIdempotency({
      tenantId: ctx.tenantId,
      venueId: ctx.venueId,
      key,
      endpoint: 'POST /payments/refunds',
      payload: dto,
      execute: () => this.payments.createRefund(ctx, dto, key)
    });
  }

  @Post('dd/mandates')
  async createDirectDebitMandate(@Req() req: Request, @Body() dto: CreateDirectDebitMandateDto) {
    const ctx = getRequestContext(req);
    await this.rbac.assertPermission({ ...ctx, permission: 'payments.write' });
    return this.payments.createDirectDebitMandate(ctx, dto);
  }

  @Post('dd/collections')
  async createDirectDebitCollection(@Req() req: Request, @Body() dto: CreateDirectDebitCollectionDto) {
    const ctx = getRequestContext(req);
    await this.rbac.assertPermission({ ...ctx, permission: 'payments.write' });
    return this.payments.createDirectDebitCollection(ctx, dto);
  }

  @Post('dd/retries')
  async retryDirectDebitCollection(@Req() req: Request, @Body() dto: RetryDirectDebitCollectionDto) {
    const ctx = getRequestContext(req);
    await this.rbac.assertPermission({ ...ctx, permission: 'payments.write' });
    return this.payments.retryDirectDebitCollection(ctx, dto);
  }
}
