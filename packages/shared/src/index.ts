export type ResourceType = 'simulator_bay' | 'tee_time';
export type BookingStatus = 'held' | 'confirmed' | 'cancelled' | 'no_show' | 'completed';
export type PaymentProviderType = 'stripe' | 'square';

export interface BookingWindow {
  startAt: string;
  endAt: string;
}

export interface BookingInput extends BookingWindow {
  venueId: string;
  resourceId: string;
  memberId?: string;
  partySize: number;
  source: 'staff' | 'customer' | 'widget';
}

export interface HoldBookingInput extends BookingInput {
  ttlMinutes?: number;
}

export interface PaymentIntentInput {
  venueId: string;
  provider: PaymentProviderType;
  amountMinor: number;
  currency: 'GBP';
  bookingId?: string;
  idempotencyKey: string;
}

export interface RefundInput {
  venueId: string;
  provider: PaymentProviderType;
  paymentIntentId: string;
  amountMinor?: number;
  reason?: string;
  idempotencyKey: string;
}

export interface WidgetInitOptions {
  venueId: string;
  apiKey: string;
  locale?: 'en-GB';
  theme?: {
    primary?: string;
    accent?: string;
    radius?: string;
  };
  onBooked?: (bookingId: string) => void;
  onError?: (message: string) => void;
  onCancel?: () => void;
}

export type ReportPreset = 'daily-operations' | 'vat-summary' | 'committee-pack';
