'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { ArrowLeft, Lock, ShieldCheck, Users } from 'lucide-react';
import { useBootcamp } from '@/lib/bootcamp-store';

export function MentorLoginView() {
  const router = useRouter();
  const { authenticateMentor } = useBootcamp();
  const [passphrase, setPassphrase] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const ok = authenticateMentor(passphrase);
    if (ok) {
      router.push('/mentor');
    } else {
      setError('Access denied — invalid mentor passphrase.');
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
        <span className="font-code text-code-sm text-primary">
          mentor-auth
        </span>
      </header>

      <main className="max-w-md w-full mx-auto my-auto">
        <motion.article
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.2, 0, 0, 1] }}
          className="bg-surface-container border border-outline-variant rounded-lg p-7 flex flex-col gap-6"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[8px] bg-primary-container border border-primary/50 flex items-center justify-center shrink-0">
              <Users
                className="w-5 h-5 text-on-primary-container"
                aria-hidden="true"
              />
            </div>
            <div>
              <h1 className="font-headline text-headline-md text-on-surface">
                Mentor Console
              </h1>
              <p className="font-code text-code-sm text-on-surface-variant">
                Read-only student progress &amp; submissions
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <label className="flex flex-col gap-2">
              <span className="font-label text-label-md text-on-surface">
                Mentor Passphrase
              </span>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="password"
                  value={passphrase}
                  onChange={(e) => setPassphrase(e.target.value)}
                  placeholder="Enter shared mentor passphrase"
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-[8px] bg-surface-container-low border border-outline-variant text-on-surface font-code text-code-md placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>
            </label>

            {error && (
              <p
                role="alert"
                className="px-3.5 py-2.5 rounded-[8px] bg-error-container text-on-error-container font-code text-code-sm"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-[8px] bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change ease-out hover:bg-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              <ShieldCheck className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Sign In to Mentor Portal</span>
            </button>
          </form>
        </motion.article>
      </main>

      <footer className="max-w-md w-full mx-auto text-center">
        <p className="font-code text-code-sm text-on-surface-variant">
          CSEC ASTU Competitive Programming • Read-only mentor access
        </p>
      </footer>
    </div>
  );
}
