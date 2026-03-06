import { IsObject, IsOptional, IsString } from 'class-validator';

export class ConnectIntegrationDto {
  @IsOptional()
  @IsObject()
  config?: Record<string, unknown>;

  @IsOptional()
  @IsString()
  status?: string;
}
