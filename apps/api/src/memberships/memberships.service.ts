import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class MembershipsService {
  constructor(private readonly prisma: PrismaService) {}

  async listPlans(context: { tenantId: string; venueId: string }) {
    return this.prisma.membershipPlan.findMany({
      where: {
        tenantId: context.tenantId,
        venueId: context.venueId
      },
      include: { benefits: true }
    });
  }
}
