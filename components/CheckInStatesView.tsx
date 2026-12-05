'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Flame,
  Loader2,
  XCircle,
} from 'lucide-react';

export function CheckInStatesView() {
  const searchParams = useSearchParams();
  const activeVerdict = searchParams.get('verdict'); // accepted | wrong | duplicate | null
  const [showAllStates, setShowAllStates] = useState(!activeVerdict);

  const studentName = searchParams.get('name') || 'Dawit Mekonnen';
  const studentId = searchParams.get('id') || 'UGR/25412/14';
  const timestamp = searchParams.get('time') || '14:04:18';
  const streak = searchParams.get('streak') || '7';
  const weekLabel = (searchParams.get('week') || 'Week 06').replace(
    /^WEEK\s*/i,
    'Week '
  );
  const wrongMessage =
    searchParams.get('message') ||
    'Invalid or expired code — check the projector and try again.';

  const renderAccepted = showAllStates || activeVerdict === 'accepted';
  const renderWrong = showAllStates || activeVerdict === 'wrong';
  const renderDuplicate = showAllStates || activeVerdict === 'duplicate';
  const renderLoading = showAllStates;

  return (
    <div className="min-h-screen bg-dot-grid px-4 py-6">
      <header className="max-w-md w-full mx-auto flex items-center justify-between mb-6">
        <Link
          href="/check-in"
          className="inline-flex items-center gap-2 text-on-surface-variant hover:text-on-surface transition-colors"
        >
          <ArrowLeft className="w-[18px] h-[18px]" aria-hidden="true" />
          <span className="font-code text-code-sm">Back to Check-In</span>
        </Link>
        {activeVerdict ? (
          <button
            type="button"
            onClick={() => setShowAllStates((prev) => !prev)}
            className="font-code text-code-sm text-primary hover:underline cursor-pointer"
          >
            {showAllStates ? 'Focus Verdict' : 'All Verdict States'}
          </button>
        ) : (
          <span className="font-code text-code-sm text-on-surface-variant">
            Verdict States
          </span>
        )}
      </header>

      <main className="max-w-md w-full mx-auto flex flex-col gap-6">
        {/* State 1: ACCEPTED */}
        {renderAccepted && (
          <motion.article
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="bg-surface-container border border-primary rounded-lg p-6 flex flex-col items-center text-center gap-4"
          >
            <span
              role="status"
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-container text-on-primary-container border border-primary font-code text-code-md"
            >
              <CheckCircle2 className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>ACCEPTED</span>
            </span>

            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-headline-md text-on-surface">
                {studentName}
              </h1>
              <p className="font-code text-code-sm text-on-surface-variant tabular-nums">
                {studentId} • Checked in at {timestamp} EAT
              </p>
            </div>

            <div className="w-full py-3 px-4 rounded-[8px] bg-surface-container-low border border-outline-variant flex items-center justify-center gap-2">
              <Flame
                className="w-[18px] h-[18px] text-warning fill-warning"
                aria-hidden="true"
              />
              <span className="font-code text-code-md text-primary tabular-nums">
                {streak}-session streak
              </span>
            </div>

            {!showAllStates && (
              <div className="w-full flex items-center gap-3 pt-1">
                <Link
                  href="/leaderboard"
                  className="flex-1 inline-flex items-center justify-center px-4 py-2.5 rounded-[8px] bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-lg hover:border-primary transition-colors"
                >
                  View Leaderboard
                </Link>
                <Link
                  href="/"
                  className="flex-1 inline-flex items-center justify-center px-4 py-2.5 rounded-[8px] bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container transition-colors"
                >
                  Done
                </Link>
              </div>
            )}
          </motion.article>
        )}

        {/* State 2: WRONG ANSWER */}
        {renderWrong && (
          <motion.article
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              duration: 0.3,
              delay: showAllStates ? 0.05 : 0,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="bg-surface-container border border-error rounded-lg p-6 flex flex-col items-center text-center gap-4"
          >
            <span
              role="status"
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-error-container text-on-error-container border border-error font-code text-code-md"
            >
              <XCircle className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>WRONG ANSWER</span>
            </span>

            <p className="font-body text-body-md text-on-surface">
              {wrongMessage}
            </p>

            <Link
              href="/check-in"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[8px] bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-lg hover:border-error transition-colors"
            >
              <span>Re-enter Code</span>
            </Link>
          </motion.article>
        )}

        {/* State 3: ALREADY CHECKED IN */}
        {renderDuplicate && (
          <motion.article
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              duration: 0.3,
              delay: showAllStates ? 0.1 : 0,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="bg-surface-container border border-warning rounded-lg p-6 flex flex-col items-center text-center gap-4"
          >
            <span
              role="status"
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-warning-container text-on-warning-container border border-warning font-code text-code-md"
            >
              <Clock className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>ALREADY RECORDED</span>
            </span>

            <div className="flex flex-col gap-1">
              <p className="font-body text-body-md text-on-surface">
                Your attendance for {weekLabel} is already logged.
              </p>
              <p className="font-code text-code-sm text-on-surface-variant tabular-nums">
                Original check-in:{' '}
                {activeVerdict === 'duplicate' ? timestamp : '14:01:09'} EAT
              </p>
            </div>

            {!showAllStates && (
              <Link
                href="/leaderboard"
                className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-[8px] bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-lg hover:border-warning transition-colors"
              >
                View Leaderboard
              </Link>
            )}
          </motion.article>
        )}

        {/* State 4: LOADING */}
        {renderLoading && (
          <motion.article
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              duration: 0.3,
              delay: 0.15,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="bg-surface-container border border-outline-variant rounded-lg p-6 flex items-center justify-center gap-3"
          >
            <Loader2
              className="w-6 h-6 text-primary animate-spin"
              aria-hidden="true"
            />
            <span className="font-code text-code-md text-on-surface">
              Running tests...
            </span>
          </motion.article>
        )}
      </main>
    </div>
  );
}
