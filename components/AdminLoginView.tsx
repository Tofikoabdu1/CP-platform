'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { ArrowLeft, Lock, ShieldCheck, Terminal } from 'lucide-react';
import { useBootcamp } from '@/lib/bootcamp-store';

export function AdminLoginView() {
  const router = useRouter();
  const { authenticateAdmin } = useBootcamp();
  const [passphrase, setPassphrase] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const ok = authenticateAdmin(passphrase);
    if (ok) {
      router.push('/admin');
    } else {
      setError('Access denied — invalid organizer passphrase.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-dot-grid auth-glow px-6 py-8">
      <header className="max-w-md w-full mx-auto flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-on-surface-variant hover:text-on-surface transition-colors"
        >
          <ArrowLeft className="w-[18px] h-[18px]" aria-hidden="true" />
          <span className="font-code text-code-sm">csec/cp-bootcamp</span>
        </Link>
        <span className="font-code text-code-sm text-secondary">
          organizer-auth
        </span>
      </header>

      <main className="max-w-md w-full mx-auto my-auto">
        <motion.article
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.2, 0, 0, 1] }}
          className="bg-surface-container border border-outline-variant rounded-lg p-8 flex flex-col gap-6"
        >
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck
                className="w-6 h-6 text-primary shrink-0"
                aria-hidden="true"
              />
              <h1 className="font-code text-headline-md text-on-surface">
                &gt; sudo csec-admin
              </h1>
            </div>
            <p className="font-body text-body-md text-on-surface-variant">
              Authenticate to manage attendance sessions, projector codes, and
              cohort analytics.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <label className="flex flex-col gap-2">
              <span className="font-label text-label-md text-on-surface">
                Organizer Passphrase
              </span>
              <div className="relative flex items-center">
                <Lock
                  className="w-[18px] h-[18px] absolute left-3.5 text-on-surface-variant pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="password"
                  placeholder="••••••••••••"
                  value={passphrase}
                  onChange={(e) => {
                    setPassphrase(e.target.value);
                    if (error) setError(null);
                  }}
                  autoComplete="current-password"
                  required
                  className={`w-full pl-11 pr-4 py-3 rounded-[8px] bg-surface-container-low border text-on-surface font-code text-code-md placeholder:text-on-surface-variant focus:ring-1 focus:outline-none ${
                    error
                      ? 'border-error focus:border-error focus:ring-error'
                      : 'border-outline-variant focus:border-primary focus:ring-primary'
                  }`}
                />
              </div>
              {error ? (
                <span
                  role="alert"
                  className="font-code text-code-sm text-error"
                >
                  {error}
                </span>
              ) : (
                <span className="font-body text-body-md text-on-surface-variant">
                  Authorized CSEC ASTU competitive programming leads only
                </span>
              )}
            </label>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[8px] bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change ease-out hover:bg-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              <Terminal className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Authenticate Session</span>
            </button>
          </form>
        </motion.article>
      </main>

      <footer className="max-w-md w-full mx-auto text-center">
        <p className="font-code text-code-sm text-on-surface-variant">
          CSEC ASTU Admin Console • v2.4
        </p>
      </footer>
    </div>
  );
}
