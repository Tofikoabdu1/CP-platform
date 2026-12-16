'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Flame,
  Loader2,
  LogOut,
  Pencil,
  ShieldCheck,
  Trophy,
  Users,
} from 'lucide-react';
import { useBootcamp } from '@/lib/bootcamp-store';
import { PublicHeader } from './PublicHeader';
import { PublicFooter } from './PublicFooter';

interface GoogleAuthState {
  idToken: string;
  email: string;
  name: string;
}

const GOOGLE_CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() || '';
const STUDENT_AUTH_STORAGE_KEY = 'csec_astu_student_auth_v1';

const WEEK_FILTERS = ['ALL', 'WEEK 1', 'WEEK 2', 'WEEK 3', 'WEEK 4'] as const;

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

export function ProgressView() {
  const {
    problems,
    submissions,
    rejectedSubmissions,
    leaderboard,
    submitProblemSolution,
    updateProblemSubmission,
  } = useBootcamp();

  const [auth, setAuth] = useState<GoogleAuthState | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [weekFilter, setWeekFilter] =
    useState<(typeof WEEK_FILTERS)[number]>('ALL');
  const [linksByProblem, setLinksByProblem] = useState<Record<string, string>>(
    {}
  );
  const [editingProblemId, setEditingProblemId] = useState<string | null>(null);
  const [editLinkValue, setEditLinkValue] = useState('');
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [feedbackByProblem, setFeedbackByProblem] = useState<
    Record<string, { ok: boolean; text: string }>
  >({});

  const googleBtnRef = useRef<HTMLDivElement | null>(null);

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
        width: 300,
      });
    };

    tryRender();
  }, [auth]);

  const matchedStudent = useMemo(
    () =>
      auth
        ? leaderboard.find(
            (s) =>
              s.email?.toLowerCase().trim() === auth.email.toLowerCase().trim()
          )
        : undefined,
    [auth, leaderboard]
  );

  const solvedByProblemId = useMemo(() => {
    const map = new Map<string, string>();
    if (!matchedStudent) return map;
    for (const sub of submissions) {
      if (sub.studentId === matchedStudent.id) {
        map.set(sub.problemId, sub.submissionUrl);
      }
    }
    return map;
  }, [matchedStudent, submissions]);

  const rejectedProblemIds = useMemo(() => {
    const set = new Set<string>();
    if (!matchedStudent) return set;
    for (const sub of rejectedSubmissions) {
      if (
        sub.studentId === matchedStudent.id &&
        !solvedByProblemId.has(sub.problemId)
      ) {
        set.add(sub.problemId);
      }
    }
    return set;
  }, [matchedStudent, rejectedSubmissions, solvedByProblemId]);

  const solveCountByProblemId = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const sub of submissions) {
      if (!sub.problemId || !sub.studentId) continue;
      let set = map.get(sub.problemId);
      if (!set) {
        set = new Set<string>();
        map.set(sub.problemId, set);
      }
      set.add(sub.studentId);
    }
    return map;
  }, [submissions]);

  const filteredProblems = useMemo(() => {
    if (weekFilter === 'ALL') return problems;
    return problems.filter(
      (p) => p.week.toUpperCase() === weekFilter.toUpperCase()
    );
  }, [problems, weekFilter]);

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

  const handleSubmitProblem = async (problemId: string) => {
    if (!auth) {
      setFeedbackByProblem((prev) => ({
        ...prev,
        [problemId]: { ok: false, text: 'Please sign in with Google first.' },
      }));
      return;
    }

    const url = (linksByProblem[problemId] || '').trim();
    if (!url) {
      setFeedbackByProblem((prev) => ({
        ...prev,
        [problemId]: {
          ok: false,
          text: 'Paste your Codeforces or LeetCode submission link.',
        },
      }));
      return;
    }

    setSubmittingId(problemId);
    const res = await submitProblemSolution(problemId, url, auth.idToken);
    setSubmittingId(null);

    if (res.ok) {
      setFeedbackByProblem((prev) => ({
        ...prev,
        [problemId]: {
          ok: true,
          text: `Verified! Daily streak: ${res.streak ?? 1} day(s).`,
        },
      }));
      setLinksByProblem((prev) => ({ ...prev, [problemId]: '' }));
    } else {
      setFeedbackByProblem((prev) => ({
        ...prev,
        [problemId]: {
          ok: false,
          text: res.message || 'Submission failed.',
        },
      }));
    }
  };

  const handleSaveEditedLink = async (problemId: string) => {
    if (!auth) return;
    const url = editLinkValue.trim();
    if (!url) {
      setFeedbackByProblem((prev) => ({
        ...prev,
        [problemId]: {
          ok: false,
          text: 'Paste a valid Codeforces or LeetCode submission link.',
        },
      }));
      return;
    }

    setSubmittingId(problemId);
    const res = await updateProblemSubmission(problemId, url, auth.idToken);
    setSubmittingId(null);

    if (res.ok) {
      setEditingProblemId(null);
      setEditLinkValue('');
      setFeedbackByProblem((prev) => ({
        ...prev,
        [problemId]: {
          ok: true,
          text: 'Submission link updated.',
        },
      }));
    } else {
      setFeedbackByProblem((prev) => ({
        ...prev,
        [problemId]: {
          ok: false,
          text: res.message || 'Could not update submission link.',
        },
      }));
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-dot-grid">
      <PublicHeader activePage="progress" />

      <main className="flex-1 max-w-6xl w-full mx-auto px-gutter-lg py-12 flex flex-col gap-8">
        {/* Header */}
        <div className="flex flex-col gap-2">
          <span className="font-code text-code-sm text-primary">
            &gt; progress --sheet=4-weeks
          </span>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Problem Progress Sheet
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant max-w-2xl">
            Solve curated LeetCode and Codeforces problems, paste your
            submission link, and build your daily solving streak. Miss a day and
            your active streak resets.
          </p>
        </div>

        {/* Auth & Student Stats */}
        {auth ? (
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-4"
          >
            <div className="lg:col-span-6 bg-surface-container border border-primary/40 rounded-lg p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <ShieldCheck
                  className="w-6 h-6 text-primary shrink-0"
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-surface-container-high border border-outline-variant text-on-surface-variant hover:text-on-surface font-code text-label-sm shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Switch</span>
              </button>
            </div>

            <div className="lg:col-span-2 bg-surface-container border border-outline-variant rounded-lg p-5 flex flex-col justify-center">
              <span className="font-code text-label-sm text-on-surface-variant">
                DAILY STREAK
              </span>
              <span className="font-code text-headline-md text-primary inline-flex items-center gap-1.5 tabular-nums">
                <Flame className="w-5 h-5 fill-primary" aria-hidden="true" />
                {matchedStudent?.streak ?? 0}d
              </span>
            </div>

            <div className="lg:col-span-2 bg-surface-container border border-outline-variant rounded-lg p-5 flex flex-col justify-center">
              <span className="font-code text-label-sm text-on-surface-variant">
                BEST STREAK
              </span>
              <span className="font-code text-headline-md text-on-surface inline-flex items-center gap-1.5 tabular-nums">
                <Trophy
                  className="w-5 h-5 text-secondary"
                  aria-hidden="true"
                />
                {matchedStudent?.longestStreak ?? 0}d
              </span>
            </div>

            <div className="lg:col-span-2 bg-surface-container border border-outline-variant rounded-lg p-5 flex flex-col justify-center">
              <span className="font-code text-label-sm text-on-surface-variant">
                SOLVED
              </span>
              <span className="font-code text-headline-md text-on-surface tabular-nums">
                {matchedStudent?.solved ?? solvedByProblemId.size} /{' '}
                {problems.length}
              </span>
            </div>
          </motion.section>
        ) : (
          <section className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex flex-col gap-1 text-center sm:text-left">
              <h2 className="font-title text-title-md text-on-surface">
                Sign in to track your progress &amp; streak
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Use your registered Google account to submit Codeforces or
                LeetCode solution links.
              </p>
              {authError ? (
                <p className="font-code text-code-sm text-error">
                  {authError}
                </p>
              ) : null}
            </div>
            {GOOGLE_CLIENT_ID ? (
              <div ref={googleBtnRef} className="min-h-[44px] shrink-0" />
            ) : (
              <span className="font-code text-code-sm text-on-surface-variant">
                Google Sign-In not configured
              </span>
            )}
          </section>
        )}

        {/* Week Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter problems by week"
          className="flex flex-wrap items-center gap-2"
        >
          {WEEK_FILTERS.map((wk) => {
            const active = weekFilter === wk;
            return (
              <button
                key={wk}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setWeekFilter(wk)}
                className={`px-3.5 py-2 rounded-[8px] font-code text-label-md transition-colors cursor-pointer ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {wk}
              </button>
            );
          })}
        </div>

        {/* Problems List */}
        <section className="flex flex-col gap-4">
          {filteredProblems.length === 0 ? (
            <div className="bg-surface-container border border-outline-variant rounded-lg p-8 text-center">
              <p className="font-code text-code-md text-on-surface-variant">
                No problems added for {weekFilter} yet.
              </p>
            </div>
          ) : (
            filteredProblems.map((problem) => {
              const solvedUrl = solvedByProblemId.get(problem.id);
              const isSolved = Boolean(solvedUrl);
              const isRejected = !isSolved && rejectedProblemIds.has(problem.id);
              const isEditing = isSolved && editingProblemId === problem.id;
              const solveCount = solveCountByProblemId.get(problem.id)?.size ?? 0;
              const isBusy = submittingId === problem.id;
              const feedback = feedbackByProblem[problem.id];

              return (
                <article
                  key={problem.id}
                  className={`bg-surface-container border rounded-lg p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors ${
                    isSolved ? 'border-primary/40' : 'border-outline-variant'
                  }`}
                >
                  <div className="flex flex-col gap-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-surface-container-high border border-outline-variant font-code text-label-sm text-primary">
                        {problem.week}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-code text-label-sm">
                        {problem.platform}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-surface-container-low border border-outline-variant font-code text-label-sm text-on-surface-variant">
                        {problem.difficulty}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-container-low border border-outline-variant font-code text-label-sm text-on-surface-variant tabular-nums">
                        <Users className="w-3 h-3 text-primary" aria-hidden="true" />
                        {solveCount} / {leaderboard.length} solved
                      </span>
                    </div>

                    <a
                      href={problem.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 font-title text-title-lg text-on-surface hover:text-primary transition-colors w-fit"
                    >
                      <span>{problem.title}</span>
                      <ExternalLink
                        className="w-4 h-4 shrink-0"
                        aria-hidden="true"
                      />
                    </a>

                    {isRejected ? (
                      <p className="inline-flex items-center gap-1.5 font-code text-code-sm text-error">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          Previous submission was rejected — please resubmit a
                          valid link.
                        </span>
                      </p>
                    ) : null}

                    {feedback ? (
                      <p
                        className={`font-code text-code-sm ${
                          feedback.ok ? 'text-primary' : 'text-error'
                        }`}
                      >
                        {feedback.text}
                      </p>
                    ) : null}
                  </div>

                  {isSolved ? (
                    isEditing ? (
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 lg:w-[460px] shrink-0">
                        <input
                          type="url"
                          value={editLinkValue}
                          onChange={(e) => setEditLinkValue(e.target.value)}
                          placeholder="https://codeforces.com/... or leetcode.com/..."
                          disabled={isBusy}
                          className="flex-1 px-3.5 py-2.5 rounded-[8px] bg-surface-container-low border border-primary/50 text-on-surface font-code text-code-sm placeholder:text-on-surface-variant focus:border-primary focus:outline-none disabled:opacity-50"
                        />
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleSaveEditedLink(problem.id)}
                            className="px-3.5 py-2.5 rounded-[8px] bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            {isBusy ? 'Saving...' : 'Save'}
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => {
                              setEditingProblemId(null);
                              setEditLinkValue('');
                            }}
                            className="px-3 py-2.5 rounded-[8px] bg-surface-container-high border border-outline-variant text-on-surface-variant hover:text-on-surface font-label text-label-md cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-container text-on-primary-container border border-primary font-code text-code-sm">
                          <CheckCircle2
                            className="w-4 h-4 shrink-0"
                            aria-hidden="true"
                          />
                          <span>Solved</span>
                        </span>
                        <a
                          href={solvedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] bg-surface-container-high border border-outline-variant font-code text-code-sm text-on-surface-variant hover:text-on-surface"
                        >
                          <span>Submission</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                        {auth ? (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProblemId(problem.id);
                              setEditLinkValue(solvedUrl || '');
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] bg-surface-container-high border border-outline-variant font-code text-code-sm text-on-surface-variant hover:text-primary hover:border-primary transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Edit Link</span>
                          </button>
                        ) : null}
                      </div>
                    )
                  ) : (
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 lg:w-[440px] shrink-0">
                      <input
                        type="url"
                        value={linksByProblem[problem.id] ?? ''}
                        onChange={(e) =>
                          setLinksByProblem((prev) => ({
                            ...prev,
                            [problem.id]: e.target.value,
                          }))
                        }
                        placeholder="https://codeforces.com/... or leetcode.com/..."
                        disabled={!auth || isBusy}
                        className="flex-1 px-3.5 py-2.5 rounded-[8px] bg-surface-container-low border border-outline-variant text-on-surface font-code text-code-sm placeholder:text-on-surface-variant focus:border-primary focus:outline-none disabled:opacity-50"
                      />
                      <button
                        type="button"
                        disabled={!auth || isBusy}
                        onClick={() => handleSubmitProblem(problem.id)}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-[8px] bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container transition-colors disabled:opacity-50 cursor-pointer shrink-0"
                      >
                        {isBusy ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Saving...</span>
                          </>
                        ) : (
                          <span>Submit</span>
                        )}
                      </button>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
