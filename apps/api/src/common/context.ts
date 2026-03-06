import { BadRequestException } from '@nestjs/common';
import { Request } from 'express';

export interface RequestContext {
  tenantId: string;
  venueId: string;
  userId?: string;
  roleKey?: string;
}

export function getRequestContext(req: Request): RequestContext {
  const tenantId = req.header('x-tenant-id');
  const venueId = req.header('x-venue-id');
  const userId = req.header('x-user-id') ?? undefined;
  const roleKey = req.header('x-role') ?? undefined;

  if (!tenantId || !venueId) {
    throw new BadRequestException('Missing x-tenant-id or x-venue-id header');
  }

  return { tenantId, venueId, userId, roleKey };
}
