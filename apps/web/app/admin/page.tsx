'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '../../components/app-shell';
import { apiGet, apiPost } from '../../lib/api';

export default function AdminPage() {
  const [audit, setAudit] = useState<unknown[]>([]);
  const [status, setStatus] = useState('');

  useEffect(() => {
    apiGet<unknown[]>('/audit/events?limit=30').then(setAudit).catch((e) => setStatus((e as Error).message));
  }, []);

  async function connectXero() {
    try {
      const result = await apiPost('/integrations/xero/connect', {
        status: 'connected',
        config: { tenantRef: 'demo-xero-org' }
      });
      setStatus(`Connected integration: ${(result as { provider?: string }).provider ?? 'xero'}`);
    } catch (e) {
      setStatus((e as Error).message);
    }
  }

  return (
    <AppShell>
      <section className="grid gap-4 md:grid-cols-2">
        <article className="card p-6">
          <p className="text-xs uppercase tracking-[0.2em] text-fairway-300">Governance</p>
          <h2 className="mt-2 text-xl font-semibold">Tenant controls and integrations</h2>
          <p className="mt-2 text-sm text-fairway-100/80">
            Configure policy-safe connectors and verify audit history for compliance-ready operations.
          </p>
          <div className="mt-4 flex gap-3">
            <button className="button-primary" onClick={connectXero}>
              Connect Xero
            </button>
            <button className="button-secondary" onClick={() => apiGet('/reconciliation/daily').then((r) => setStatus(JSON.stringify(r)))}>
              Run reconciliation
            </button>
          </div>
          {status && <p className="mt-4 text-sm text-sand-100">{status}</p>}
        </article>

        <article className="card p-6">
          <p className="text-xs uppercase tracking-[0.2em] text-fairway-300">Audit stream</p>
          <pre className="mt-4 max-h-[26rem] overflow-auto rounded-xl bg-charcoal/50 p-3 text-xs text-fairway-100">
            {JSON.stringify(audit, null, 2)}
          </pre>
        </article>
      </section>
    </AppShell>
  );
}
