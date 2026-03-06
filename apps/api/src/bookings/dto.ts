import { IsDateString, IsInt, IsOptional, IsString, IsUUID, Min } from 'class-validator';

export class HoldBookingDto {
  @IsString()
  resourceId!: string;

  @IsDateString()
  startAt!: string;

  @IsDateString()
  endAt!: string;

  @IsInt()
  @Min(1)
  partySize!: number;

  @IsOptional()
  @IsString()
  memberId?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  ttlMinutes?: number;

  @IsString()
  source!: 'staff' | 'customer' | 'widget';
}

export class CreateBookingDto extends HoldBookingDto {
  @IsOptional()
  @IsString()
  holdId?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  priceMinor?: number;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateBookingDto {
  @IsOptional()
  @IsDateString()
  startAt?: string;

  @IsOptional()
  @IsDateString()
  endAt?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  partySize?: number;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class CancelBookingDto {
  @IsOptional()
  @IsString()
  reason?: string;
}

export class CheckInDto {
  @IsOptional()
  @IsString()
  notes?: string;
}
