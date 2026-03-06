import { IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreatePaymentIntentDto {
  @IsString()
  @IsIn(['stripe', 'square'])
  provider!: 'stripe' | 'square';

  @IsInt()
  @Min(1)
  amountMinor!: number;

  @IsOptional()
  @IsString()
  bookingId?: string;
}

export class RefundPaymentDto {
  @IsString()
  paymentIntentId!: string;

  @IsString()
  @IsIn(['stripe', 'square'])
  provider!: 'stripe' | 'square';

  @IsOptional()
  @IsInt()
  @Min(1)
  amountMinor?: number;

  @IsOptional()
  @IsString()
  reason?: string;
}

export class CreateDirectDebitMandateDto {
  @IsString()
  customerReference!: string;

  @IsOptional()
  @IsString()
  scheme?: 'bacs';
}

export class CreateDirectDebitCollectionDto {
  @IsString()
  mandateId!: string;

  @IsInt()
  @Min(1)
  amountMinor!: number;
}

export class RetryDirectDebitCollectionDto {
  @IsString()
  collectionId!: string;
}
