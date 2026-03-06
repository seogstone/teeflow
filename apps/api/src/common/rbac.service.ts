import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class RbacService {
  constructor(private readonly prisma: PrismaService) {}

  async assertPermission(params: {
    tenantId: string;
    venueId: string;
    userId?: string;
    roleKey?: string;
    permission: string;
  }) {
    if (!params.userId && !params.roleKey) {
      throw new ForbiddenException('Missing user or role context');
    }

    if (params.roleKey === 'admin') {
      return;
    }

    if (params.roleKey) {
      const role = await this.prisma.role.findUnique({
        where: { tenantId_key: { tenantId: params.tenantId, key: params.roleKey } },
        include: { permissions: true }
      });

      if (!role?.permissions.some((p) => p.key === params.permission)) {
        throw new ForbiddenException(`Role ${params.roleKey} lacks ${params.permission}`);
      }
      return;
    }

    const assignment = await this.prisma.userVenueRole.findFirst({
      where: {
        tenantId: params.tenantId,
        venueId: params.venueId,
        userId: params.userId
      },
      include: { role: { include: { permissions: true } } }
    });

    if (!assignment || !assignment.role.permissions.some((p) => p.key === params.permission)) {
      throw new ForbiddenException(`Permission denied for ${params.permission}`);
    }
  }
}
