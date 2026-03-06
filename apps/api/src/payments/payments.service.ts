import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PaymentProvider } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuditService } from '../common/audit.service.js';
import {
  CreateDirectDebitCollectionDto,
  CreateDirectDebitMandateDto,
  CreatePaymentIntentDto,
  RefundPaymentDto,
  RetryDirectDebitCollectionDto
} from './dto.js';
import {
  GoCardlessProvider,
  PaymentProviderGateway,
  SquareProvider,
  StripeProvider
} from './providers.js';

@Injectable()
export class PaymentsService {
  private readonly providers: Record<string, PaymentProviderGateway>;

  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {
    this.providers = {
      stripe: new StripeProvider(),
      square: new SquareProvider(),
      gocardless: new GoCardlessProvider()
    };
  }

  private getProvider(provider: string) {
    const gateway = this.providers[provider];
    if (!gateway) {
      throw new BadRequestException(`Unsupported provider: ${provider}`);
    }
    return gateway;
  }

  async createIntent(
    context: { tenantId: string; venueId: string; userId?: string },
    dto: CreatePaymentIntentDto,
    idempotencyKey: string
  ) {
    const gateway = this.getProvider(dto.provider);
    if (dto.bookingId) {
      const booking = await this.prisma.booking.findFirst({
        where: {
          id: dto.bookingId,
          tenantId: context.tenantId,
          venueId: context.venueId
        }
      });
      if (!booking) {
        throw new NotFoundException('Booking not found');
      }
    }

    const providerResp = await gateway.createIntent({
      amountMinor: dto.amountMinor,
      currency: 'GBP',
      idempotencyKey
    });

    const intent = await this.prisma.paymentIntent.create({
      data: {
        tenantId: context.tenantId,
        venueId: context.venueId,
        bookingId: dto.bookingId,
        provider: dto.provider as PaymentProvider,
        externalId: providerResp.externalId,
        amountMinor: dto.amountMinor,
        currency: 'GBP',
        status: providerResp.status,
        idempotencyKey
      }
    });

    await this.prisma.paymentTransaction.create({
      data: {
        tenantId: context.tenantId,
        paymentIntentId: intent.id,
        eventType: 'payment_intent.created',
        amountMinor: intent.amountMinor,
        externalId: intent.externalId
      }
    });

    await this.audit.log({
      tenantId: context.tenantId,
      venueId: context.venueId,
      userId: context.userId,
      entityType: 'payment_intent',
      entityId: intent.id,
      action: 'created',
      payload: dto
    });

    return intent;
  }

  async createRefund(
    context: { tenantId: string; venueId: string; userId?: string },
    dto: RefundPaymentDto,
    idempotencyKey: string
  ) {
    const intent = await this.prisma.paymentIntent.findFirst({
      where: {
        id: dto.paymentIntentId,
        tenantId: context.tenantId,
        venueId: context.venueId
      }
    });

    if (!intent || !intent.externalId) {
      throw new NotFoundException('Payment intent not found');
    }

    const gateway = this.getProvider(dto.provider);
    const refundAmount = dto.amountMinor ?? intent.amountMinor;
    const providerResp = await gateway.refund({
      externalId: intent.externalId,
      amountMinor: refundAmount,
      idempotencyKey
    });

    const refund = await this.prisma.refund.create({
      data: {
        tenantId: context.tenantId,
        venueId: context.venueId,
        paymentIntentId: intent.id,
        provider: dto.provider as PaymentProvider,
        amountMinor: refundAmount,
        reason: dto.reason,
        idempotencyKey
      }
    });

    await this.prisma.paymentTransaction.create({
      data: {
        tenantId: context.tenantId,
        paymentIntentId: intent.id,
        eventType: 'payment.refunded',
        amountMinor: refundAmount,
        externalId: providerResp.externalId
      }
    });

    await this.audit.log({
      tenantId: context.tenantId,
      venueId: context.venueId,
      userId: context.userId,
      entityType: 'refund',
      entityId: refund.id,
      action: 'created',
      payload: dto
    });

    return refund;
  }

  async createDirectDebitMandate(
    context: { tenantId: string; venueId: string; userId?: string },
    dto: CreateDirectDebitMandateDto
  ) {
    const mandate = {
      id: `ddm_${context.venueId}_${Date.now()}`,
      provider: 'gocardless',
      customerReference: dto.customerReference,
      scheme: dto.scheme ?? 'bacs',
      status: 'pending_verification'
    };

    await this.audit.log({
      tenantId: context.tenantId,
      venueId: context.venueId,
      userId: context.userId,
      entityType: 'dd_mandate',
      entityId: mandate.id,
      action: 'created',
      payload: mandate
    });

    return mandate;
  }

  async createDirectDebitCollection(
    context: { tenantId: string; venueId: string; userId?: string },
    dto: CreateDirectDebitCollectionDto
  ) {
    const collection = {
      id: `ddc_${context.venueId}_${Date.now()}`,
      mandateId: dto.mandateId,
      amountMinor: dto.amountMinor,
      currency: 'GBP',
      status: 'submitted'
    };

    await this.audit.log({
      tenantId: context.tenantId,
      venueId: context.venueId,
      userId: context.userId,
      entityType: 'dd_collection',
      entityId: collection.id,
      action: 'submitted',
      payload: collection
    });

    return collection;
  }

  async retryDirectDebitCollection(
    context: { tenantId: string; venueId: string; userId?: string },
    dto: RetryDirectDebitCollectionDto
  ) {
    const retry = {
      id: `ddr_${context.venueId}_${Date.now()}`,
      collectionId: dto.collectionId,
      status: 'resubmitted'
    };

    await this.audit.log({
      tenantId: context.tenantId,
      venueId: context.venueId,
      userId: context.userId,
      entityType: 'dd_collection',
      entityId: dto.collectionId,
      action: 'retry_requested',
      payload: retry
    });

    return retry;
  }
}
