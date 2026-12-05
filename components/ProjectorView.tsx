'use client';

import React from 'react';
import Link from 'next/link';
import { Minimize2 } from 'lucide-react';
import { useBootcamp } from '@/lib/bootcamp-store';
import { CountdownRing, formatMmSs } from './CountdownRing';
import { SessionQrCode } from './SessionQrCode';
import { Hero3DBackground } from './Hero3DBackground';
import { MiniCodePlayerButton } from './MiniCodePlayerButton';

export function ProjectorView() {
  const { session, secondsRemaining, presentCount } = useBootcamp();

  return (
    <div className="min-h-screen flex flex-col justify-between bg-dot-grid-projector projector-glow p-8 md:p-12">
      <Hero3DBackground variant="projector" />
      {/* Top Header */}
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="font-code text-headline-md text-primary">&gt;_</span>
          <span className="font-title text-title-lg text-on-surface">
            CSEC ASTU CP Bootcamp
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary-container text-on-secondary-container font-code text-title-md tabular-nums whitespace-nowrap">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                session.isActive ? 'bg-primary' : 'bg-error'
              }`}
              aria-hidden="true"
            />
            {presentCount} / {session.capacity} present
          </span>
          <MiniCodePlayerButton />
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[8px] bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface font-code text-code-sm transition-colors"
          >
            <Minimize2 className="w-4 h-4" aria-hidden="true" />
            <span>Exit</span>
          </Link>
        </div>
      </header>

      {/* Center Lecture-Hall Display */}
      <main className="relative z-10 max-w-5xl w-full mx-auto my-auto py-8 flex flex-col items-center gap-10 text-center">
        <div className="flex flex-col gap-2">
          <span className="font-code text-title-md text-primary uppercase">
            {session.weekLabel} • SESSION #{session.sessionNumber} •{' '}
            {session.location}
          </span>
          <h1 className="font-headline text-headline-lg-mobile md:text-display-lg text-on-surface text-balance">
            {session.topic}
          </h1>
        </div>

        <div className="w-full bg-surface-container border border-outline-variant rounded-xl p-8 md:p-12 grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
          {/* Giant Code */}
          <div className="md:col-span-8 flex flex-col items-center gap-6">
            <span className="font-code text-code-md text-on-surface-variant tracking-widest">
              {session.isActive
                ? 'ENTER THIS CODE ON YOUR PHONE'
                : 'ATTENDANCE WINDOW CLOSED'}
            </span>
            <p
              className={`font-code text-display-xl-mobile md:text-display-xl tracking-widest tabular-nums ${
                session.isActive
                  ? 'text-primary'
                  : 'text-outline line-through'
              }`}
            >
              {session.code}
            </p>

            {/* Countdown Ring */}
            <div className="flex items-center gap-4">
              <CountdownRing
                secondsRemaining={secondsRemaining}
                totalSeconds={session.rotationInterval}
                size="lg"
                isActive={session.isActive}
              />
              <span className="font-body text-title-md text-on-surface-variant tabular-nums">
                {session.isActive
                  ? `Code rotates in ${formatMmSs(secondsRemaining, true)}`
                  : 'Session paused by organizer'}
              </span>
            </div>
          </div>

          {/* Giant QR Code */}
          <div className="md:col-span-4 flex flex-col items-center gap-3">
            <Link
              href={`/check-in?code=${session.code}`}
              title="Open Student Check-In with this code pre-filled"
              className="p-4 rounded-lg bg-on-surface hover:scale-[1.02] transition-transform"
            >
              <SessionQrCode code={session.code} className="w-48 h-48" />
            </Link>
            <span className="font-code text-code-md text-on-surface-variant">
              Scan to check in
            </span>
          </div>
        </div>
      </main>

      <footer className="relative z-10 flex flex-wrap items-center justify-between gap-4 text-on-surface-variant font-code text-code-md">
        <span>Adama Science and Technology University</span>
        <Link
          href="/check-in"
          className="hover:text-primary transition-colors"
        >
          Open /check-in
        </Link>
      </footer>
    </div>
  );
}
