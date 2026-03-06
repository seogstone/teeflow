import Link from 'next/link';
import { ReactNode } from 'react';

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 pb-10 pt-6 md:px-8">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-fairway-100/80">TeeFlow</p>
          <h1 className="text-2xl font-semibold text-sand-50 md:text-3xl">UK-First Booking Command Center</h1>
        </div>
        <nav className="flex items-center gap-2 rounded-xl border border-fairway-700/60 bg-fairway-900/30 p-1">
          <Link className="button-secondary" href="/">
            Customer
          </Link>
          <Link className="button-secondary" href="/staff">
            Staff
          </Link>
          <Link className="button-secondary" href="/admin">
            Admin
          </Link>
          <Link className="button-secondary" href="/widget">
            Widget
          </Link>
        </nav>
      </header>
      {children}
    </main>
  );
}
