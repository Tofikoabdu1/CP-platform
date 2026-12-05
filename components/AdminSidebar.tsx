'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BarChart3,
  Cast,
  QrCode,
  RotateCcw,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { useBootcamp } from '@/lib/bootcamp-store';

interface AdminSidebarProps {
  activeItem: 'sessions' | 'analytics';
}

export function AdminSidebar({ activeItem }: AdminSidebarProps) {
  const router = useRouter();
  const { session, isSheetSynced, logoutAdmin, updateSettings, resetDemoState } =
    useBootcamp();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [rotationInterval, setRotationInterval] = useState<number>(
    session.rotationInterval
  );
  const [location, setLocation] = useState<string>(session.location);
  const [capacity, setCapacity] = useState<number>(session.capacity);

  const openSettings = () => {
    setRotationInterval(session.rotationInterval);
    setLocation(session.location);
    setCapacity(session.capacity);
    setSettingsOpen(true);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      rotationInterval,
      location,
      capacity,
    });
    setSettingsOpen(false);
  };

  const handleExit = () => {
    logoutAdmin();
    router.push('/admin/login');
  };

  return (
    <>
      <aside className="w-full lg:w-64 shrink-0 bg-surface-container border-b lg:border-b-0 lg:border-r border-outline-variant flex flex-col justify-between p-5 lg:min-h-screen">
        <div className="flex flex-col gap-8">
          <Link href="/" className="flex items-center gap-2 w-fit">
            <span className="font-code text-code-md text-primary">&gt;_</span>
            <div>
              <p className="font-title text-title-md text-on-surface">
                CSEC ASTU
              </p>
              <p className="font-code text-label-sm text-on-surface-variant">
                admin-console
              </p>
            </div>
          </Link>

          <nav
            aria-label="Admin navigation"
            className="flex lg:flex-col gap-1 overflow-x-auto"
          >
            <Link
              href="/admin"
              aria-current={activeItem === 'sessions' ? 'page' : undefined}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-[8px] font-label text-label-lg transition-colors whitespace-nowrap ${
                activeItem === 'sessions'
                  ? 'bg-primary-container text-on-primary-container'
                  : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
              }`}
            >
              <QrCode className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              <span>Sessions</span>
            </Link>

            <Link
              href={
                activeItem === 'analytics'
                  ? '#students-table'
                  : '/admin/analytics#students-table'
              }
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-[8px] text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface font-label text-label-lg transition-colors whitespace-nowrap"
            >
              <Users className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              <span>Students</span>
            </Link>

            <Link
              href="/admin/analytics"
              aria-current={activeItem === 'analytics' ? 'page' : undefined}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-[8px] font-label text-label-lg transition-colors whitespace-nowrap ${
                activeItem === 'analytics'
                  ? 'bg-primary-container text-on-primary-container'
                  : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
              }`}
            >
              <BarChart3
                className="w-[18px] h-[18px] shrink-0"
                aria-hidden="true"
              />
              <span>Analytics</span>
            </Link>

            <Link
              href="/admin/projector"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-[8px] text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface font-label text-label-lg transition-colors whitespace-nowrap"
            >
              <Cast className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              <span>Projector</span>
            </Link>

            <button
              type="button"
              onClick={openSettings}
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-[8px] text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface font-label text-label-lg transition-colors whitespace-nowrap text-left cursor-pointer"
            >
              <Settings
                className="w-[18px] h-[18px] shrink-0"
                aria-hidden="true"
              />
              <span>Settings</span>
            </button>
          </nav>
        </div>

        <div className="hidden lg:flex items-center justify-between pt-4 border-t border-outline-variant">
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                session.isActive ? 'bg-primary' : 'bg-outline'
              }`}
              aria-hidden="true"
            />
            <span className="font-code text-code-sm text-on-surface-variant">
              {session.location} {session.isActive ? 'Online' : 'Paused'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleExit}
            className="font-code text-code-sm text-on-surface-variant hover:text-error transition-colors cursor-pointer"
          >
            Exit
          </button>
        </div>
      </aside>

      {/* Interactive Settings Modal */}
      {settingsOpen && (
        <div
          className="fixed inset-0 z-50 bg-surface/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="settings-title"
          onClick={() => setSettingsOpen(false)}
        >
          <div
            className="w-full max-w-md bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant">
              <div>
                <h2
                  id="settings-title"
                  className="font-title text-title-lg text-on-surface"
                >
                  Console Settings
                </h2>
                <p className="font-code text-code-sm text-on-surface-variant">
                  &gt; config --lab-session
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                aria-label="Close settings"
                className="p-1.5 rounded-[8px] text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSettings} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface-variant">
                  Code Rotation Interval
                </span>
                <select
                  value={rotationInterval}
                  onChange={(e) => setRotationInterval(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-[8px] bg-surface-container-low border border-outline-variant text-on-surface font-code text-code-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  <option value={60}>60 seconds (1:00)</option>
                  <option value={120}>120 seconds (2:00)</option>
                  <option value={180}>180 seconds (3:00 — Default)</option>
                  <option value={300}>300 seconds (5:00)</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface-variant">
                  Lab / Room Label
                </span>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-[8px] bg-surface-container-low border border-outline-variant text-on-surface font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface-variant">
                  Cohort Capacity
                </span>
                <input
                  type="number"
                  min={10}
                  max={500}
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-[8px] bg-surface-container-low border border-outline-variant text-on-surface font-code text-code-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none tabular-nums"
                />
              </label>

              <div className="pt-3 border-t border-outline-variant flex items-center justify-between gap-3">
                {!isSheetSynced ? (
                  <button
                    type="button"
                    onClick={() => {
                      resetDemoState();
                      setSettingsOpen(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[8px] bg-surface-container-high border border-outline-variant text-on-surface-variant hover:text-error hover:border-error font-label text-label-md transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reset Data</span>
                  </button>
                ) : (
                  <span className="font-code text-label-sm text-primary">
                    Synced with Google Sheets
                  </span>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSettingsOpen(false)}
                    className="px-4 py-2 rounded-[8px] bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-lg hover:border-outline transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-[8px] bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container transition-colors cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
