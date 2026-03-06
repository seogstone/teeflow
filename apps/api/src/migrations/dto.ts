import { IsArray, IsObject, IsOptional, IsString } from 'class-validator';

export class CreateImportJobDto {
  @IsString()
  sourceType!: string;

  @IsArray()
  rows!: Record<string, unknown>[];

  @IsOptional()
  @IsObject()
  mapping?: Record<string, string>;
}
