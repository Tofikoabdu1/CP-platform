'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';

interface PublicHeaderProps {
  activePage?: 'home' | 'leaderboard' | 'progress';
}

export function PublicHeader({ activePage = 'home' }: PublicHeaderProps) {
  const isHome = activePage === 'home';
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { label: 'About', href: isHome ? '#about' : '/#about', active: false },
    {
      label: 'Curriculum',
      href: isHome ? '#curriculum' : '/#curriculum',
      active: false,
    },
    {
      label: 'Schedule',
      href: isHome ? '#schedule' : '/#schedule',
      active: false,
    },
    {
      label: 'Leaderboard',
      href: isHome ? '#leaderboard' : '/leaderboard',
      active: activePage === 'leaderboard',
    },
    {
      label: 'Progress',
      href: '/progress',
      active: activePage === 'progress',
    },
    { label: 'FAQ', href: isHome ? '#faq' : '/#faq', active: false },
  ];

  return (
    <header className="sticky top-0 z-40 bg-surface/80 backdrop-blur-md border-b border-outline-variant">
      <div className="max-w-6xl mx-auto px-4 sm:px-gutter-lg h-16 flex items-center justify-between gap-gutter-sm sm:gap-gutter-md">
        <Link
          href={isHome ? '#top' : '/'}
          className="flex items-center gap-gutter-sm shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
        >
          <span className="font-code text-code-md text-primary">&gt;_</span>
          <span className="font-code text-code-sm sm:text-code-md text-on-surface whitespace-nowrap">
            csec/cp-bootcamp
          </span>
          <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full bg-surface-container-high border border-outline-variant font-code text-label-sm text-on-surface-variant whitespace-nowrap">
            CSEC ASTU
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-gutter-lg"
        >
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              aria-current={item.active ? 'page' : undefined}
              className={`font-label text-label-lg transition-colors duration-state-change whitespace-nowrap ${
                item.active
                  ? 'text-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/check-in"
            className="inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-[8px] bg-primary text-on-primary font-label text-label-md sm:text-label-lg transition-colors duration-state-change ease-out hover:bg-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap"
          >
            <span
              className="w-2 h-2 rounded-full bg-on-primary"
              aria-hidden="true"
            />
            <span>Check In</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-[8px] bg-surface-container border border-outline-variant text-on-surface hover:border-primary/50 transition-colors cursor-pointer"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen ? (
        <nav
          id="mobile-nav-menu"
          aria-label="Mobile navigation"
          className="md:hidden border-t border-outline-variant bg-surface-container/95 backdrop-blur-md px-4 py-3 flex flex-col gap-1"
        >
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              aria-current={item.active ? 'page' : undefined}
              className={`px-3 py-2.5 rounded-[8px] font-label text-label-lg transition-colors ${
                item.active
                  ? 'bg-primary-container text-on-primary-container'
                  : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
