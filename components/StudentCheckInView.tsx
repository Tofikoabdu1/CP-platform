'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'motion/react';
import { ArrowLeft, CheckCircle2, Loader2, LogOut, ShieldCheck } from 'lucide-react';
import { useBootcamp } from '@/lib/bootcamp-store';

interface GoogleAuthState {
  idToken: string;
  email: string;
  name: string;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: {
            client_id: string;
            callback: (res: { credential?: string }) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: Record<string, unknown>
          ) => void;
          disableAutoSelect: () => void;
        };
      };
    };
  }
}

const GOOGLE_CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() || '';
const STUDENT_AUTH_STORAGE_KEY = 'csec_astu_student_auth_v1';

function decodeJwtPayload(token: string): { email?: string; name?: string } | null {
  try {
    const part = token.split('.')[1];
    if (!part) return null;
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(json) as { email?: string; name?: string };
  } catch {
    return null;
  }
}

export function StudentCheckInView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { session, leaderboard, submitCheckIn } = useBootcamp();

  const [studentId, setStudentId] = useState('UGR/25412/14');
  const [auth, setAuth] = useState<GoogleAuthState | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [editedChars, setEditedChars] = useState<string[] | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const googleBtnRef = useRef<HTMLDivElement | null>(null);

  // Restore Google Sign-In session from sessionStorage
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const raw = window.sessionStorage.getItem(STUDENT_AUTH_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as GoogleAuthState;
          if (parsed.idToken && parsed.email) {
            setAuth(parsed);
          }
        }
      } catch {
        // Ignore storage errors
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Render Google Sign-In button when not signed in
  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || auth) return;

    let attempts = 0;
    const tryRender = () => {
      const gsi = window.google?.accounts?.id;
      const container = googleBtnRef.current;
      if (!gsi || !container) {
        attempts += 1;
        if (attempts < 25) {
          window.setTimeout(tryRender, 200);
        }
        return;
      }

      gsi.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (response) => {
          const token = response.credential;
          if (!token) {
            setAuthError('Google sign-in did not return a credential.');
            return;
          }
          const payload = decodeJwtPayload(token);
          if (!payload?.email) {
            setAuthError('Could not read email from Google account.');
            return;
          }
          const nextAuth: GoogleAuthState = {
            idToken: token,
            email: payload.email.toLowerCase().trim(),
            name: payload.name || payload.email,
          };
          setAuth(nextAuth);
          setAuthError(null);
          try {
            window.sessionStorage.setItem(
              STUDENT_AUTH_STORAGE_KEY,
              JSON.stringify(nextAuth)
            );
          } catch {
            // Ignore
          }
        },
      });

      container.innerHTML = '';
      gsi.renderButton(container, {
        theme: 'filled_black',
        size: 'large',
        shape: 'pill',
        text: 'signin_with',
        width: 320,
      });
    };

    tryRender();
  }, [auth]);

  const matchedStudent = auth
    ? leaderboard.find(
        (s) => s.email?.toLowerCase().trim() === auth.email.toLowerCase().trim()
      )
    : undefined;

  const handleSignOut = () => {
    setAuth(null);
    setAuthError(null);
    try {
      window.sessionStorage.removeItem(STUDENT_AUTH_STORAGE_KEY);
      window.google?.accounts?.id?.disableAutoSelect();
    } catch {
      // Ignore
    }
  };

  // Support QR auto-fill via ?code=XXXXXX, falling back to active session code until user edits
  const queryCode = searchParams.get('code');
  const derivedChars = (() => {
    if (queryCode) {
      const cleaned = queryCode
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .slice(0, 6);
      if (cleaned.length > 0) {
        return Array.from({ length: 6 }, (_, i) => cleaned[i] ?? '');
      }
    }
    return Array.from({ length: 6 }, (_, i) => session.code[i] ?? '');
  })();

  const chars = editedChars ?? derivedChars;

  const handleCharChange = (index: number, rawValue: string) => {
    const cleaned = rawValue.toUpperCase().replace(/[^A-Z0-9]/g, '');

    if (cleaned.length > 1) {
      // Handle multi-character paste into a single box
      const next = [...chars];
      for (let i = 0; i < cleaned.length && index + i < 6; i++) {
        next[index + i] = cleaned[i];
      }
      setEditedChars(next);
      const focusIdx = Math.min(5, index + cleaned.length);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...chars];
    next[index] = cleaned;
    setEditedChars(next);
    if (cleaned && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === 'Backspace' && !chars[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    const pasted = e.clipboardData
      .getData('text')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = Array.from({ length: 6 }, (_, i) => pasted[i] ?? '');
    setEditedChars(next);
    inputRefs.current[Math.min(5, pasted.length)]?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (GOOGLE_CLIENT_ID && !auth) {
      setAuthError('Please sign in with Google before checking in.');
      return;
    }

    const activeId = matchedStudent?.id || auth?.email || studentId;
    if (!activeId.trim()) return;

    const code = chars.join('');
    setIsSubmitting(true);

    const verdict = await submitCheckIn(activeId, code, auth?.idToken);
    const params = new URLSearchParams({
      verdict: verdict.type,
      name: verdict.studentName,
      id: verdict.studentId,
      time: verdict.timestamp,
      streak: String(verdict.streak),
      week: verdict.weekLabel,
    });
    if (verdict.message) {
      params.set('message', verdict.message);
    }
    router.push(`/check-in/states?${params.toString()}`);
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-dot-grid center-glow px-4 py-6">
      {/* Top Mini Bar */}
      <header className="max-w-md w-full mx-auto flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-on-surface-variant hover:text-on-surface transition-colors"
        >
          <ArrowLeft className="w-[18px] h-[18px]" aria-hidden="true" />
          <span className="font-code text-code-sm">csec/cp-bootcamp</span>
        </Link>

        {session.isActive ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-code text-label-sm">
            <span
              className="w-1.5 h-1.5 rounded-full bg-primary"
              aria-hidden="true"
            />
            LIVE
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-error-container text-on-error-container font-code text-label-sm">
            <span
              className="w-1.5 h-1.5 rounded-full bg-error"
              aria-hidden="true"
            />
            CLOSED
          </span>
        )}
      </header>

      {/* Focused Check-In Card */}
      <main className="max-w-md w-full mx-auto my-auto py-8">
        <motion.article
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.2, 0, 0, 1] }}
          className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-6"
        >
          {/* Session Metadata */}
          <div className="flex flex-col gap-2 pb-4 border-b border-outline-variant">
            <div className="flex items-center justify-between gap-2">
              <span className="font-code text-code-sm text-primary">
                {session.weekLabel} • SESSION #{session.sessionNumber}
              </span>
              <span className="font-code text-code-sm text-on-surface-variant tabular-nums">
                {session.dateLabel}
              </span>
            </div>
            <p className="font-title text-title-md text-on-surface">
              {session.topic} — {session.location}
            </p>
          </div>

          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg-mobile text-on-surface">
              Check in to today&apos;s session
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Verify your attendance before the code rotates.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {/* Student Authentication */}
            {GOOGLE_CLIENT_ID ? (
              <div className="flex flex-col gap-2">
                <span className="font-label text-label-md text-on-surface">
                  Student Account
                </span>
                {auth ? (
                  <div className="px-4 py-3 rounded-[8px] bg-surface-container-low border border-primary/40 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <ShieldCheck
                        className="w-5 h-5 text-primary shrink-0"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="font-title text-title-md text-on-surface truncate">
                          {matchedStudent?.name || auth.name}
                        </p>
                        <p className="font-code text-code-sm text-on-surface-variant truncate">
                          {matchedStudent
                            ? `${matchedStudent.id} • ${auth.email}`
                            : auth.email}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] bg-surface-container-high border border-outline-variant text-on-surface-variant hover:text-on-surface font-code text-label-sm shrink-0 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Switch</span>
                    </button>
                  </div>
                ) : (
                  <div className="p-4 rounded-[8px] bg-surface-container-low border border-outline-variant flex flex-col items-center gap-3 text-center">
                    <p className="font-body text-body-md text-on-surface-variant">
                      Sign in with your registered Google account to verify your
                      identity.
                    </p>
                    <div ref={googleBtnRef} className="min-h-[44px]" />
                    {authError ? (
                      <p className="font-code text-code-sm text-error">
                        {authError}
                      </p>
                    ) : null}
                  </div>
                )}
              </div>
            ) : (
              <label className="flex flex-col gap-2">
                <span className="font-label text-label-md text-on-surface">
                  Student ID
                </span>
                <input
                  type="text"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="UGR/25412/14"
                  required
                  disabled={isSubmitting}
                  className="w-full px-4 py-3 rounded-[8px] bg-surface-container-low border border-outline-variant text-on-surface font-code text-code-md placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none disabled:opacity-60"
                />
              </label>
            )}

            {/* 6-Character Segmented Code Input */}
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md text-on-surface">
                Session Code
              </span>
              <div
                className="grid grid-cols-6 gap-2"
                role="group"
                aria-label="6-character session code"
                onPaste={handlePaste}
              >
                {chars.map((char, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      inputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="text"
                    autoCapitalize="characters"
                    maxLength={6}
                    value={char}
                    disabled={isSubmitting}
                    onChange={(e) => handleCharChange(idx, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(idx, e)}
                    onFocus={(e) => e.currentTarget.select()}
                    aria-label={`Code character ${idx + 1}`}
                    className={`w-full h-14 text-center rounded-[8px] bg-surface-container-low border font-code text-code-lg uppercase focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors disabled:opacity-60 ${
                      char
                        ? 'border-primary text-primary'
                        : 'border-outline-variant text-on-surface'
                    }`}
                  />
                ))}
              </div>
              <p className="font-body text-body-md text-on-surface-variant">
                Enter the code shown on the projector.
              </p>
            </div>

            <button
              type="submit"
              disabled={
                isSubmitting ||
                chars.join('').length < 6 ||
                (Boolean(GOOGLE_CLIENT_ID) && !auth)
              }
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-[8px] bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change ease-out hover:bg-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2
                    className="w-[18px] h-[18px] animate-spin"
                    aria-hidden="true"
                  />
                  <span className="font-code text-code-md">
                    Running tests...
                  </span>
                </>
              ) : (
                <>
                  <CheckCircle2
                    className="w-[18px] h-[18px]"
                    aria-hidden="true"
                  />
                  <span>Submit Attendance</span>
                </>
              )}
            </button>
          </form>
        </motion.article>
      </main>

      <footer className="max-w-md w-full mx-auto flex flex-col items-center gap-2 text-center">
        <p className="font-code text-code-sm text-on-surface-variant">
          &gt; CSEC ASTU • Block 508, {session.location}
        </p>
        <Link
          href="/check-in/states"
          className="font-code text-label-sm text-outline hover:text-on-surface-variant transition-colors"
        >
          View all verdict states
        </Link>
      </footer>
    </div>
  );
}
