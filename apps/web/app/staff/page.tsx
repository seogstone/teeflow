'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '../../components/app-shell';
import { StatCard } from '../../components/stat-card';
import { apiGet, apiPost } from '../../lib/api';

type Report = {
  totals: {
    bookings: number;
    confirmed: number;
    cancelled: number;
    revenueMinor: number;
  };
};

export default function StaffPage() {
  const [report, setReport] = useState<Report | null>(null);
  const [checkInBookingId, setCheckInBookingId] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    apiGet<Report>('/reports/daily-operations').then(setReport).catch((e) => setMessage((e as Error).message));
  }, []);

  async function checkIn() {
    try {
      if (!checkInBookingId) return;
      await apiPost(`/bookings/${checkInBookingId}/check-in`, { notes: 'Front desk check-in' });
      setMessage(`Checked in booking ${checkInBookingId}`);
    } catch (e) {
      setMessage((e as Error).message);
    }
  }

  return (
    <AppShell>
      <section className="grid gap-4 md:grid-cols-3">
        <StatCard
          title="Bookings"
          value={String(report?.totals.bookings ?? 0)}
          caption="Total bookings in current report window"
        />
        <StatCard
          title="Confirmed"
          value={String(report?.totals.confirmed ?? 0)}
          caption="Confirmed sessions queued for service"
        />
        <StatCard
          title="Revenue"
          value={`£${((report?.totals.revenueMinor ?? 0) / 100).toFixed(2)}`}
          caption="Gross booked revenue"
        />
      </section>

      <section className="card mt-5 p-6">
        <h2 className="text-xl font-semibold text-sand-50">Check-in Queue</h2>
        <p className="mt-1 text-sm text-fairway-100/80">Enter booking ID to process an on-arrival check-in.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <input
            className="input max-w-lg"
            value={checkInBookingId}
            onChange={(e) => setCheckInBookingId(e.target.value)}
            placeholder="booking_id"
          />
          <button className="button-primary" onClick={checkIn}>
            Check in
          </button>
        </div>
        {message && <p className="mt-3 text-sm text-sand-100">{message}</p>}
      </section>
    </AppShell>
  );
}
