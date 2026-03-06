'use client';

import { useMemo, useState } from 'react';
import { AppShell } from '../components/app-shell';
import { apiGet, apiPost } from '../lib/api';

type AvailabilityResponse = {
  resources: Array<{ id: string; name: string; type: string }>;
  bookings: Array<{ resourceId: string; startsAt: string; endsAt: string }>;
};

export default function CustomerPortalPage() {
  const [startAt, setStartAt] = useState('2026-03-06T10:00:00.000Z');
  const [endAt, setEndAt] = useState('2026-03-06T11:00:00.000Z');
  const [resourceId, setResourceId] = useState('resource_bay_1');
  const [partySize, setPartySize] = useState(2);
  const [availability, setAvailability] = useState<AvailabilityResponse | null>(null);
  const [lastBookingId, setLastBookingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const stepLabel = useMemo(() => {
    if (!availability) return 'Step 1: Check availability';
    if (!lastBookingId) return 'Step 2: Confirm booking';
    return 'Step 3: Booked';
  }, [availability, lastBookingId]);

  async function checkAvailability() {
    try {
      setError(null);
      const data = await apiGet<AvailabilityResponse>(`/availability?startAt=${encodeURIComponent(startAt)}&endAt=${encodeURIComponent(endAt)}`);
      setAvailability(data);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function confirmBooking() {
    try {
      setError(null);
      const hold = await apiPost<{ id: string }>('/bookings/hold', {
        resourceId,
        startAt,
        endAt,
        source: 'customer',
        partySize
      });

      const booking = await apiPost<{ id: string }>('/bookings', {
        holdId: hold.id,
        resourceId,
        startAt,
        endAt,
        source: 'customer',
        partySize,
        priceMinor: 4800
      });

      setLastBookingId(booking.id);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <AppShell>
      <section className="grid gap-4 md:grid-cols-[1.2fr_1fr]">
        <article className="card p-6">
          <p className="text-xs uppercase tracking-[0.2em] text-sand-300">{stepLabel}</p>
          <h2 className="mt-2 text-2xl font-semibold text-sand-50">Book a simulator bay or tee-time slot</h2>
          <p className="mt-2 text-sm text-fairway-100/90">Designed for a three-step flow: check, confirm, done.</p>

          <div className="mt-6 grid gap-3">
            <label className="text-xs text-fairway-100">
              Resource ID
              <input className="input mt-1" value={resourceId} onChange={(e) => setResourceId(e.target.value)} />
            </label>
            <label className="text-xs text-fairway-100">
              Start time (ISO)
              <input className="input mt-1" value={startAt} onChange={(e) => setStartAt(e.target.value)} />
            </label>
            <label className="text-xs text-fairway-100">
              End time (ISO)
              <input className="input mt-1" value={endAt} onChange={(e) => setEndAt(e.target.value)} />
            </label>
            <label className="text-xs text-fairway-100">
              Party size
              <input
                className="input mt-1"
                type="number"
                min={1}
                value={partySize}
                onChange={(e) => setPartySize(Number(e.target.value))}
              />
            </label>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button className="button-secondary" onClick={checkAvailability}>
              Check availability
            </button>
            <button className="button-primary" onClick={confirmBooking}>
              Confirm booking
            </button>
          </div>

          {lastBookingId && <p className="mt-4 text-sm text-sand-100">Booking confirmed: {lastBookingId}</p>}
          {error && <p className="mt-4 text-sm text-red-300">{error}</p>}
        </article>

        <article className="card p-6">
          <p className="text-xs uppercase tracking-[0.2em] text-fairway-300">Live availability snapshot</p>
          <pre className="mt-4 max-h-[28rem] overflow-auto rounded-xl bg-charcoal/50 p-3 text-xs text-fairway-100">
            {JSON.stringify(availability, null, 2)}
          </pre>
        </article>
      </section>
    </AppShell>
  );
}
