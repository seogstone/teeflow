import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuditService } from '../common/audit.service.js';
import { ReplayWebhookDto, TestWebhookDto } from './dto.js';

@Injectable()
export class WebhooksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  async testEvent(context: { tenantId: string; venueId: string; userId?: string }, dto: TestWebhookDto) {
    const existing = await this.prisma.webhookEventLog.findUnique({
      where: {
        tenantId_externalEventId: {
          tenantId: context.tenantId,
          externalEventId: dto.externalEventId
        }
      }
    });

    if (existing) {
      return {
        deduped: true,
        eventId: existing.id,
        status: existing.status
      };
    }

    const event = await this.prisma.webhookEventLog.create({
      data: {
        tenantId: context.tenantId,
        venueId: context.venueId,
        eventType: dto.eventType,
        externalEventId: dto.externalEventId,
        payload: dto.payload as Prisma.InputJsonValue,
        status: 'processed'
      }
    });

    await this.audit.log({
      tenantId: context.tenantId,
      venueId: context.venueId,
      userId: context.userId,
      entityType: 'webhook_event',
      entityId: event.id,
      action: 'processed',
      payload: dto
    });

    return {
      deduped: false,
      eventId: event.id,
      status: event.status
    };
  }

  async replayEvent(context: { tenantId: string; venueId: string; userId?: string }, dto: ReplayWebhookDto) {
    const event = await this.prisma.webhookEventLog.findUnique({
      where: {
        tenantId_externalEventId: {
          tenantId: context.tenantId,
          externalEventId: dto.externalEventId
        }
      }
    });

    if (!event) {
      throw new BadRequestException('Webhook event not found');
    }

    const replayed = await this.prisma.webhookEventLog.create({
      data: {
        tenantId: context.tenantId,
        venueId: context.venueId,
        eventType: `${event.eventType}.replay`,
        externalEventId: `${event.externalEventId}:replay:${Date.now()}`,
        payload: event.payload as Prisma.InputJsonValue,
        status: 'processed'
      }
    });

    await this.audit.log({
      tenantId: context.tenantId,
      venueId: context.venueId,
      userId: context.userId,
      entityType: 'webhook_event',
      entityId: replayed.id,
      action: 'replayed',
      payload: dto
    });

    return replayed;
  }
}
