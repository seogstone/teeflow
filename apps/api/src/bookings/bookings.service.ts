import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { BookingStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuditService } from '../common/audit.service.js';
import { CreateBookingDto, HoldBookingDto, UpdateBookingDto } from './dto.js';

@Injectable()
export class BookingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  private ensureWindow(startAt: string | Date, endAt: string | Date) {
    const start = new Date(startAt);
    const end = new Date(endAt);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start >= end) {
      throw new BadRequestException('Invalid booking window');
    }

    return { start, end };
  }

  private async assertNoOverlap(params: {
    tenantId: string;
    venueId: string;
    resourceId: string;
    startAt: Date;
    endAt: Date;
    bookingIdToExclude?: string;
  }) {
    const activeBooking = await this.prisma.booking.findFirst({
      where: {
        tenantId: params.tenantId,
        venueId: params.venueId,
        resourceId: params.resourceId,
        status: { in: [BookingStatus.confirmed, BookingStatus.held] },
        id: params.bookingIdToExclude ? { not: params.bookingIdToExclude } : undefined,
        startsAt: { lt: params.endAt },
        endsAt: { gt: params.startAt }
      }
    });

    const activeHold = await this.prisma.bookingHold.findFirst({
      where: {
        tenantId: params.tenantId,
        venueId: params.venueId,
        resourceId: params.resourceId,
        expiresAt: { gt: new Date() },
        startsAt: { lt: params.endAt },
        endsAt: { gt: params.startAt }
      }
    });

    if (activeBooking || activeHold) {
      throw new BadRequestException('Requested slot is not available');
    }
  }

  async createHold(context: { tenantId: string; venueId: string; userId?: string }, dto: HoldBookingDto) {
    const { start, end } = this.ensureWindow(dto.startAt, dto.endAt);

    await this.assertNoOverlap({
      tenantId: context.tenantId,
      venueId: context.venueId,
      resourceId: dto.resourceId,
      startAt: start,
      endAt: end
    });

    const hold = await this.prisma.bookingHold.create({
      data: {
        tenantId: context.tenantId,
        venueId: context.venueId,
        resourceId: dto.resourceId,
        memberId: dto.memberId,
        partySize: dto.partySize,
        source: dto.source,
        startsAt: start,
        endsAt: end,
        expiresAt: new Date(Date.now() + 1000 * 60 * (dto.ttlMinutes ?? 10))
      }
    });

    await this.audit.log({
      tenantId: context.tenantId,
      venueId: context.venueId,
      userId: context.userId,
      entityType: 'booking_hold',
      entityId: hold.id,
      action: 'created',
      payload: dto
    });

    return hold;
  }

  async createBooking(context: { tenantId: string; venueId: string; userId?: string }, dto: CreateBookingDto) {
    const { start, end } = this.ensureWindow(dto.startAt, dto.endAt);

    return this.prisma.$transaction(async (tx) => {
      await this.assertNoOverlap({
        tenantId: context.tenantId,
        venueId: context.venueId,
        resourceId: dto.resourceId,
        startAt: start,
        endAt: end
      });

      if (dto.holdId) {
        const hold = await tx.bookingHold.findFirst({
          where: {
            id: dto.holdId,
            tenantId: context.tenantId,
            venueId: context.venueId,
            expiresAt: { gt: new Date() }
          }
        });

        if (!hold) {
          throw new BadRequestException('Hold not found or expired');
        }

        await tx.bookingHold.delete({ where: { id: hold.id } });
      }

      const booking = await tx.booking.create({
        data: {
          tenantId: context.tenantId,
          venueId: context.venueId,
          resourceId: dto.resourceId,
          memberId: dto.memberId,
          source: dto.source,
          status: BookingStatus.confirmed,
          partySize: dto.partySize,
          startsAt: start,
          endsAt: end,
          priceMinor: dto.priceMinor ?? 0,
          currency: 'GBP',
          notes: dto.notes
        }
      });

      await tx.bookingEvent.create({
        data: {
          tenantId: context.tenantId,
          bookingId: booking.id,
          eventType: 'booking.created',
          payload: dto as unknown as Prisma.JsonObject
        }
      });

      await this.audit.log({
        tenantId: context.tenantId,
        venueId: context.venueId,
        userId: context.userId,
        entityType: 'booking',
        entityId: booking.id,
        action: 'created',
        payload: dto
      });

      return booking;
    });
  }

  async updateBooking(
    context: { tenantId: string; venueId: string; userId?: string },
    bookingId: string,
    dto: UpdateBookingDto
  ) {
    const existing = await this.prisma.booking.findFirst({
      where: { id: bookingId, tenantId: context.tenantId, venueId: context.venueId }
    });

    if (!existing) {
      throw new NotFoundException('Booking not found');
    }

    const start = dto.startAt ? new Date(dto.startAt) : existing.startsAt;
    const end = dto.endAt ? new Date(dto.endAt) : existing.endsAt;

    await this.assertNoOverlap({
      tenantId: context.tenantId,
      venueId: context.venueId,
      resourceId: existing.resourceId,
      startAt: start,
      endAt: end,
      bookingIdToExclude: existing.id
    });

    const booking = await this.prisma.booking.update({
      where: { id: existing.id },
      data: {
        startsAt: start,
        endsAt: end,
        partySize: dto.partySize,
        notes: dto.notes
      }
    });

    await this.prisma.bookingEvent.create({
      data: {
        tenantId: context.tenantId,
        bookingId: booking.id,
        eventType: 'booking.updated',
        payload: dto as unknown as Prisma.JsonObject
      }
    });

    await this.audit.log({
      tenantId: context.tenantId,
      venueId: context.venueId,
      userId: context.userId,
      entityType: 'booking',
      entityId: booking.id,
      action: 'updated',
      payload: dto
    });

    return booking;
  }

  async cancelBooking(
    context: { tenantId: string; venueId: string; userId?: string },
    bookingId: string,
    reason?: string
  ) {
    const booking = await this.prisma.booking.findFirst({
      where: { id: bookingId, tenantId: context.tenantId, venueId: context.venueId }
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    const updated = await this.prisma.booking.update({
      where: { id: booking.id },
      data: { status: BookingStatus.cancelled }
    });

    await this.prisma.bookingEvent.create({
      data: {
        tenantId: context.tenantId,
        bookingId: booking.id,
        eventType: 'booking.cancelled',
        payload: { reason }
      }
    });

    await this.audit.log({
      tenantId: context.tenantId,
      venueId: context.venueId,
      userId: context.userId,
      entityType: 'booking',
      entityId: booking.id,
      action: 'cancelled',
      payload: { reason }
    });

    return updated;
  }

  async checkIn(
    context: { tenantId: string; venueId: string; userId?: string },
    bookingId: string,
    notes?: string
  ) {
    const booking = await this.prisma.booking.findFirst({
      where: { id: bookingId, tenantId: context.tenantId, venueId: context.venueId }
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    const checkIn = await this.prisma.checkIn.create({
      data: {
        tenantId: context.tenantId,
        bookingId: booking.id,
        userId: context.userId,
        notes
      }
    });

    await this.prisma.bookingEvent.create({
      data: {
        tenantId: context.tenantId,
        bookingId: booking.id,
        eventType: 'booking.checked_in',
        payload: { checkInId: checkIn.id }
      }
    });

    await this.audit.log({
      tenantId: context.tenantId,
      venueId: context.venueId,
      userId: context.userId,
      entityType: 'booking',
      entityId: booking.id,
      action: 'checked_in',
      payload: { notes }
    });

    return checkIn;
  }
}
