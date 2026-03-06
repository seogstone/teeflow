import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { hashPayload } from './hash.js';

@Injectable()
export class IdempotencyService {
  constructor(private readonly prisma: PrismaService) {}

  async withIdempotency<T>(params: {
    tenantId: string;
    venueId: string;
    key: string;
    endpoint: string;
    payload: unknown;
    execute: () => Promise<T>;
  }): Promise<T> {
    const existing = await this.prisma.idempotencyRecord.findUnique({
      where: { tenantId_key: { tenantId: params.tenantId, key: params.key } }
    });

    const requestHash = hashPayload(params.payload);

    if (existing) {
      if (existing.requestHash !== requestHash) {
        throw new ConflictException('Idempotency key reuse with different payload');
      }
      return existing.responseBody as T;
    }

    const response = await params.execute();

    await this.prisma.idempotencyRecord.create({
      data: {
        tenantId: params.tenantId,
        venueId: params.venueId,
        key: params.key,
        endpoint: params.endpoint,
        requestHash,
        responseCode: 200,
        responseBody: response as object
      }
    });

    return response;
  }
}
