export function StatCard({ title, value, caption }: { title: string; value: string; caption: string }) {
  return (
    <article className="card p-4">
      <p className="text-xs uppercase tracking-[0.16em] text-fairway-300">{title}</p>
      <p className="mt-2 text-2xl font-semibold text-sand-50">{value}</p>
      <p className="mt-1 text-xs text-fairway-100/80">{caption}</p>
    </article>
  );
}
