import type { Metadata } from 'next';
import Script from 'next/script';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { BootcampProvider } from '@/lib/bootcamp-store';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ||
      (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : process.env.VERCEL_URL
          ? `https://${process.env.VERCEL_URL}`
          : 'http://localhost:3000')
  ),
  title: 'CSEC ASTU Competitive Programming Bootcamp',
  description:
    'Competitive programming bootcamp portal, rotating-code attendance check-in, live projector display, leaderboard, and cohort analytics for CSEC ASTU.',
  openGraph: {
    title: 'CSEC ASTU Competitive Programming Bootcamp',
    description:
      'A hands-on competitive programming bootcamp by CSEC ASTU, training ASTU students from their first algorithm to contest-ready problem solving.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CSEC ASTU Competitive Programming Bootcamp',
    description:
      'A hands-on competitive programming bootcamp by CSEC ASTU, training ASTU students from their first algorithm to contest-ready problem solving.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`dark scroll-smooth ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-surface text-on-surface font-body min-h-screen antialiased selection:bg-primary/30 selection:text-on-surface"
      >
        <BootcampProvider>{children}</BootcampProvider>
        <Script
          src="https://accounts.google.com/gsi/client"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
