import { IsDateString, IsOptional, IsString } from 'class-validator';

export class AvailabilityQueryDto {
  @IsDateString()
  startAt!: string;

  @IsDateString()
  endAt!: string;

  @IsOptional()
  @IsString()
  resourceType?: 'simulator_bay' | 'tee_time';
}
