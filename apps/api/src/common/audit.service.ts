import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async log(params: {
    tenantId: string;
    venueId: string;
    userId?: string;
    entityType: string;
    entityId: string;
    action: string;
    payload?: unknown;
  }) {
    await this.prisma.auditEvent.create({
      data: {
        tenantId: params.tenantId,
        venueId: params.venueId,
        userId: params.userId,
        entityType: params.entityType,
        entityId: params.entityId,
        action: params.action,
        payload: (params.payload as object | undefined) ?? undefined
      }
    });
  }
}
