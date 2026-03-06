import { Injectable, NotFoundException } from '@nestjs/common';
import { ImportStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuditService } from '../common/audit.service.js';
import { CreateImportJobDto } from './dto.js';

@Injectable()
export class MigrationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  async createImportJob(
    context: { tenantId: string; venueId: string; userId?: string },
    dto: CreateImportJobDto
  ) {
    const validRows = dto.rows.filter((row) => Object.keys(row).length > 0);
    const invalidRows = dto.rows.length - validRows.length;

    const job = await this.prisma.importJob.create({
      data: {
        tenantId: context.tenantId,
        venueId: context.venueId,
        sourceType: dto.sourceType,
        status: invalidRows ? ImportStatus.validating : ImportStatus.imported,
        summary: {
          totalRows: dto.rows.length,
          validRows: validRows.length,
          invalidRows,
          mapping: dto.mapping ?? {}
        } as Prisma.InputJsonValue,
        errors: invalidRows ? ({ message: 'Some rows failed validation' } as Prisma.InputJsonValue) : undefined
      }
    });

    await this.audit.log({
      tenantId: context.tenantId,
      venueId: context.venueId,
      userId: context.userId,
      entityType: 'import_job',
      entityId: job.id,
      action: 'created',
      payload: dto
    });

    return job;
  }

  async getImportJob(context: { tenantId: string; venueId: string }, jobId: string) {
    const job = await this.prisma.importJob.findFirst({
      where: {
        id: jobId,
        tenantId: context.tenantId,
        venueId: context.venueId
      }
    });

    if (!job) {
      throw new NotFoundException('Import job not found');
    }

    return job;
  }
}
