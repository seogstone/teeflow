import { BadRequestException, Injectable } from '@nestjs/common';
import { BookingStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async getPreset(context: { tenantId: string; venueId: string }, preset: string) {
    const bookings = await this.prisma.booking.findMany({
      where: {
        tenantId: context.tenantId,
        venueId: context.venueId
      }
    });

    const confirmed = bookings.filter((b) => b.status === BookingStatus.confirmed);
    const cancelled = bookings.filter((b) => b.status === BookingStatus.cancelled);
    const revenueMinor = confirmed.reduce((sum, b) => sum + b.priceMinor, 0);
    const vatMinor = Math.round(revenueMinor / 6);

    if (preset === 'daily-operations') {
      return {
        preset,
        totals: {
          bookings: bookings.length,
          confirmed: confirmed.length,
          cancelled: cancelled.length,
          revenueMinor
        }
      };
    }

    if (preset === 'vat-summary') {
      return {
        preset,
        currency: 'GBP',
        grossMinor: revenueMinor,
        vatMinor,
        netMinor: revenueMinor - vatMinor
      };
    }

    if (preset === 'committee-pack') {
      return {
        preset,
        summary: {
          period: new Date().toISOString().slice(0, 10),
          occupancyRateEstimate: confirmed.length ? Math.min(100, Math.round((confirmed.length / (confirmed.length + cancelled.length)) * 100)) : 0,
          revenueMinor,
          noShowRateEstimate: 0
        }
      };
    }

    throw new BadRequestException(`Unknown preset: ${preset}`);
  }
}
