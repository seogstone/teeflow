import { Injectable } from '@nestjs/common';
import { ReconciliationStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class ReconciliationService {
  constructor(private readonly prisma: PrismaService) {}

  async daily(context: { tenantId: string; venueId: string }, date: string) {
    const periodDate = new Date(date);
    const next = new Date(periodDate);
    next.setDate(next.getDate() + 1);

    const bookings = await this.prisma.booking.findMany({
      where: {
        tenantId: context.tenantId,
        venueId: context.venueId,
        startsAt: { gte: periodDate, lt: next }
      }
    });

    const payments = await this.prisma.paymentIntent.findMany({
      where: {
        tenantId: context.tenantId,
        venueId: context.venueId,
        createdAt: { gte: periodDate, lt: next }
      }
    });

    const totalRevenueMinor = bookings.reduce((sum, booking) => sum + booking.priceMinor, 0);
    const paymentMinor = payments.reduce((sum, payment) => sum + payment.amountMinor, 0);
    const mismatch = totalRevenueMinor - paymentMinor;

    const result = await this.prisma.reconciliationResult.upsert({
      where: {
        tenantId_venueId_periodDate: {
          tenantId: context.tenantId,
          venueId: context.venueId,
          periodDate
        }
      },
      update: {
        status: mismatch === 0 ? ReconciliationStatus.clean : ReconciliationStatus.mismatch,
        totalBookings: bookings.length,
        totalRevenueMinor,
        mismatches: mismatch === 0 ? [] : [{ field: 'revenue_vs_payments', diffMinor: mismatch }]
      },
      create: {
        tenantId: context.tenantId,
        venueId: context.venueId,
        periodDate,
        status: mismatch === 0 ? ReconciliationStatus.clean : ReconciliationStatus.mismatch,
        totalBookings: bookings.length,
        totalRevenueMinor,
        mismatches: mismatch === 0 ? [] : [{ field: 'revenue_vs_payments', diffMinor: mismatch }]
      }
    });

    return result;
  }
}
