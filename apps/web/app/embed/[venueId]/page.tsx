export default async function EmbedPage({ params }: { params: Promise<{ venueId: string }> }) {
  const { venueId } = await params;

  return (
    <main className="min-h-screen bg-fairway-900 p-4 text-fairway-50">
      <section className="mx-auto max-w-md rounded-2xl border border-fairway-500/40 bg-fairway-700/30 p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-sand-300">TeeFlow Embedded Booking</p>
        <h1 className="mt-2 text-xl font-semibold">Venue: {venueId}</h1>
        <p className="mt-2 text-sm text-fairway-100/90">
          This hosted embed route is designed for iframe inclusion via window.TeeFlowWidget.init.
        </p>
      </section>
    </main>
  );
}
