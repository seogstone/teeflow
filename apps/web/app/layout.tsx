import type { Metadata } from 'next';
import { Space_Grotesk, Fraunces } from 'next/font/google';
import './globals.css';

const bodyFont = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-body'
});

const headingFont = Fraunces({
  subsets: ['latin'],
  variable: '--font-heading'
});

export const metadata: Metadata = {
  title: 'TeeFlow',
  description: 'Simulator and tee-time booking platform'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB">
      <body className={`${bodyFont.variable} ${headingFont.variable} font-[var(--font-body)]`}>{children}</body>
    </html>
  );
}
