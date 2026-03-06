import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuditService } from '../common/audit.service.js';
import { ConnectIntegrationDto } from './dto.js';

@Injectable()
export class IntegrationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  async connect(
    context: { tenantId: string; venueId: string; userId?: string },
    provider: string,
    dto: ConnectIntegrationDto
  ) {
    const integration = await this.prisma.integrationConnection.upsert({
      where: {
        tenantId_venueId_provider: {
          tenantId: context.tenantId,
          venueId: context.venueId,
          provider
        }
      },
      update: {
        status: dto.status ?? 'connected',
        config: (dto.config ?? {}) as Prisma.InputJsonValue,
        connectedAt: new Date()
      },
      create: {
        tenantId: context.tenantId,
        venueId: context.venueId,
        provider,
        status: dto.status ?? 'connected',
        config: (dto.config ?? {}) as Prisma.InputJsonValue
      }
    });

    await this.audit.log({
      tenantId: context.tenantId,
      venueId: context.venueId,
      userId: context.userId,
      entityType: 'integration_connection',
      entityId: integration.id,
      action: 'connected',
      payload: { provider, ...dto }
    });

    return integration;
  }
}
