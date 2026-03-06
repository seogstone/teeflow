import { BadRequestException, Injectable } from '@nestjs/common';
import { BookingStatus, ResourceType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { AvailabilityQueryDto } from './dto.js';

@Injectable()
export class AvailabilityService {
  constructor(private readonly prisma: PrismaService) {}

  async getAvailability(
    context: { tenantId: string; venueId: string },
    query: AvailabilityQueryDto
  ) {
    const startAt = new Date(query.startAt);
    const endAt = new Date(query.endAt);
    if (startAt >= endAt) {
      throw new BadRequestException('Invalid availability window');
    }

    const resources = await this.prisma.resource.findMany({
      where: {
        tenantId: context.tenantId,
        venueId: context.venueId,
        type: query.resourceType as ResourceType | undefined,
        isActive: true
      }
    });

    const bookings = await this.prisma.booking.findMany({
      where: {
        tenantId: context.tenantId,
        venueId: context.venueId,
        status: { in: [BookingStatus.confirmed, BookingStatus.held] },
        startsAt: { lt: endAt },
        endsAt: { gt: startAt }
      },
      select: {
        id: true,
        resourceId: true,
        startsAt: true,
        endsAt: true,
        status: true
      }
    });

    return {
      window: { startAt, endAt },
      resources,
      bookings
    };
  }
}
