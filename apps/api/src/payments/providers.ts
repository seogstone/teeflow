export interface PaymentProviderGateway {
  readonly name: 'stripe' | 'square' | 'gocardless';
  createIntent(input: { amountMinor: number; currency: string; idempotencyKey: string }): Promise<{ externalId: string; status: string }>;
  capture(input: { externalId: string; amountMinor: number }): Promise<{ status: string }>;
  refund(input: { externalId: string; amountMinor: number; idempotencyKey: string }): Promise<{ externalId: string; status: string }>;
  storeCustomerMethod(input: { customerId: string; token: string }): Promise<{ status: string }>;
  handleWebhook(payload: unknown): Promise<{ processed: boolean }>;
}

abstract class BaseMockProvider implements PaymentProviderGateway {
  abstract readonly name: 'stripe' | 'square' | 'gocardless';

  async createIntent(input: { amountMinor: number; currency: string; idempotencyKey: string }) {
    return {
      externalId: `${this.name}_pi_${input.idempotencyKey.slice(0, 10)}`,
      status: 'requires_capture'
    };
  }

  async capture() {
    return { status: 'captured' };
  }

  async refund(input: { externalId: string; amountMinor: number; idempotencyKey: string }) {
    return {
      externalId: `${this.name}_rf_${input.idempotencyKey.slice(0, 10)}`,
      status: 'refunded'
    };
  }

  async storeCustomerMethod() {
    return { status: 'stored' };
  }

  async handleWebhook() {
    return { processed: true };
  }
}

export class StripeProvider extends BaseMockProvider {
  readonly name = 'stripe' as const;
}

export class SquareProvider extends BaseMockProvider {
  readonly name = 'square' as const;
}

export class GoCardlessProvider extends BaseMockProvider {
  readonly name = 'gocardless' as const;
}
