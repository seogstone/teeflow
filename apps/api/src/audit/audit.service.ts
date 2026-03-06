import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AuditReadService {
  constructor(private readonly prisma: PrismaService) {}

  async list(context: { tenantId: string; venueId: string }, limit = 100) {
    return this.prisma.auditEvent.findMany({
      where: {
        tenantId: context.tenantId,
        venueId: context.venueId
      },
      orderBy: { createdAt: 'desc' },
      take: Math.min(limit, 500)
    });
  }
}
