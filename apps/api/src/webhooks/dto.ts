import { IsObject, IsString, IsUrl } from 'class-validator';

export class TestWebhookDto {
  @IsString()
  externalEventId!: string;

  @IsString()
  eventType!: string;

  @IsObject()
  payload!: Record<string, unknown>;
}

export class ReplayWebhookDto {
  @IsString()
  externalEventId!: string;
}

export class CreateWebhookSubscriptionDto {
  @IsUrl()
  url!: string;
}
