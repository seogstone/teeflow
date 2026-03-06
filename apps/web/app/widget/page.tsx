'use client';

import { AppShell } from '../../components/app-shell';
import { useEffect } from 'react';

export default function WidgetPage() {
  useEffect(() => {
    const script = document.createElement('script');
    script.src = '/teeflow-widget.js';
    script.onload = () => {
      const widget = (window as Window & { TeeFlowWidget?: { init: (config: unknown) => void } }).TeeFlowWidget;
      widget?.init({
        venueId: 'venue_demo',
        apiKey: 'pk_demo',
        locale: 'en-GB',
        theme: { primary: '#4f7e5f', accent: '#c7a667', radius: '14px' }
      });
    };
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  return (
    <AppShell>
      <section className="card p-6">
        <p className="text-xs uppercase tracking-[0.2em] text-fairway-300">Embeddable Widget Contract</p>
        <code className="mt-3 block text-sm text-sand-100">
          window.TeeFlowWidget.init({`{ venueId, apiKey, locale, theme, onBooked, onError, onCancel }`})
        </code>
        <div id="teeflow-widget-container" className="mt-5 rounded-xl border border-fairway-600/70 p-2" />
      </section>
    </AppShell>
  );
}
