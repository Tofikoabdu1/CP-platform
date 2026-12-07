'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Maximize2,
  Pencil,
  Play,
  PlusCircle,
  RefreshCw,
  StopCircle,
  Trash2,
  Users,
} from 'lucide-react';
import { useBootcamp } from '@/lib/bootcamp-store';
import { AdminSidebar } from './AdminSidebar';
import { CountdownRing } from './CountdownRing';
import { SessionQrCode } from './SessionQrCode';
import { MiniCodePlayerButton } from './MiniCodePlayerButton';

export function AdminDashboardView() {
  const {
    session,
    secondsRemaining,
    presentCount,
    feed,
    problems,
    submissions,
    leaderboard,
    startNewSession,
    toggleSessionActive,
    rotateCodeNow,
    addProblem,
    updateProblem,
    deleteProblem,
    rejectSubmission,
  } = useBootcamp();

  const [sessionWeek, setSessionWeek] = useState('WEEK 1');
  const [topicName, setTopicName] = useState('Inputs, Outputs & Lists');
  const [sessionDate, setSessionDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [duration, setDuration] = useState('90 min');
  const [copied, setCopied] = useState(false);
  const [confirmStart, setConfirmStart] = useState(false);
  const [isStartingSession, setIsStartingSession] = useState(false);

  const [probWeek, setProbWeek] = useState('WEEK 1');
  const [probTitle, setProbTitle] = useState('');
  const [probPlatform, setProbPlatform] = useState('Codeforces');
  const [probUrl, setProbUrl] = useState('');
  const [probDifficulty, setProbDifficulty] = useState('Easy');
  const [editingProbId, setEditingProbId] = useState<string | null>(null);
  const [expandedSolversProbId, setExpandedSolversProbId] = useState<
    string | null
  >(null);
  const [deletingProbId, setDeletingProbId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmRejectKey, setConfirmRejectKey] = useState<string | null>(null);
  const [rejectingKey, setRejectingKey] = useState<string | null>(null);
  const [addingProb, setAddingProb] = useState(false);
  const [probFeedback, setProbFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const solversByProblemId = useMemo(() => {
    const nameById = new Map<string, string>();
    for (const st of leaderboard) {
      nameById.set(st.id.toUpperCase(), st.name);
    }

    const map = new Map<
      string,
      Array<{
        studentId: string;
        name: string;
        dateEat: string;
        submissionUrl: string;
      }>
    >();

    for (const sub of submissions) {
      if (!sub.problemId || !sub.studentId) continue;
      let list = map.get(sub.problemId);
      if (!list) {
        list = [];
        map.set(sub.problemId, list);
      }
      if (list.some((item) => item.studentId === sub.studentId)) continue;
      list.push({
        studentId: sub.studentId,
        name: nameById.get(sub.studentId.toUpperCase()) || sub.studentId,
        dateEat: sub.dateEat,
        submissionUrl: sub.submissionUrl,
      });
    }
    return map;
  }, [leaderboard, submissions]);

  const resetProblemForm = () => {
    setEditingProbId(null);
    setProbWeek('WEEK 1');
    setProbTitle('');
    setProbPlatform('Codeforces');
    setProbUrl('');
    setProbDifficulty('Easy');
  };

  const handleEditProblemClick = (p: (typeof problems)[number]) => {
    setEditingProbId(p.id);
    setProbWeek(p.week);
    setProbTitle(p.title);
    setProbPlatform(p.platform);
    setProbUrl(p.url);
    setProbDifficulty(p.difficulty);
    setProbFeedback(null);
  };

  const handleDeleteProblem = async (id: string) => {
    setDeletingProbId(id);
    setProbFeedback(null);
    const res = await deleteProblem(id);
    setDeletingProbId(null);
    setConfirmDeleteId(null);
    if (res.ok) {
      if (editingProbId === id) resetProblemForm();
      setProbFeedback({ ok: true, text: 'Problem deleted from Google Sheets.' });
    } else {
      setProbFeedback({
        ok: false,
        text: res.message || 'Could not delete problem.',
      });
    }
  };

  const handleRejectSubmission = async (
    studentId: string,
    problemId: string
  ) => {
    const key = `${problemId}::${studentId}`;
    setRejectingKey(key);
    setProbFeedback(null);
    const res = await rejectSubmission(studentId, problemId);
    setRejectingKey(null);
    setConfirmRejectKey(null);
    if (res.ok) {
      setProbFeedback({
        ok: true,
        text: `Rejected submission for ${studentId}.`,
      });
    } else {
      setProbFeedback({
        ok: false,
        text: res.message || 'Could not reject submission.',
      });
    }
  };

  const handleAddProblem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!probTitle.trim() || !probUrl.trim() || addingProb) return;
    setAddingProb(true);
    setProbFeedback(null);

    const payload = {
      week: probWeek,
      title: probTitle.trim(),
      platform: probPlatform,
      url: probUrl.trim(),
      difficulty: probDifficulty,
    };

    const res = editingProbId
      ? await updateProblem({ id: editingProbId, ...payload })
      : await addProblem(payload);

    setAddingProb(false);
    if (res.ok) {
      const wasEdit = Boolean(editingProbId);
      resetProblemForm();
      setProbFeedback({
        ok: true,
        text: wasEdit
          ? 'Problem updated in Google Sheets.'
          : 'Problem added to Google Sheets.',
      });
    } else {
      setProbFeedback({
        ok: false,
        text: res.message || 'Could not save problem.',
      });
    }
  };

  const handleStartSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (isStartingSession) return;
    setConfirmStart(true);
  };

  const handleConfirmStartSession = async () => {
    if (isStartingSession) return;
    setIsStartingSession(true);
    await startNewSession({
      weekLabel: sessionWeek,
      topic: topicName,
      dateIso: sessionDate,
      duration,
    });
    setIsStartingSession(false);
    setConfirmStart(false);
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(session.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
  };

  const displayWeekTitle = `${session.weekLabel.replace(
    /^WEEK\s*/i,
    'Week '
  )}: ${session.topic}`;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-dot-grid-subtle">
      <AdminSidebar activeItem="sessions" />

      {/* Main Workspace */}
      <main className="flex-1 p-6 lg:p-8 flex flex-col gap-6 max-w-6xl w-full mx-auto">
        {/* Page Header */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              Session Control
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Start a new attendance window or project the active rotating code.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <MiniCodePlayerButton />
            <Link
              href="/admin/projector"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] bg-surface-container-high text-on-surface border border-outline-variant font-label text-label-lg hover:border-primary transition-colors whitespace-nowrap"
            >
              <Maximize2 className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Launch Projector View</span>
            </Link>
          </div>
        </header>

        {/* Start New Session Panel */}
        <section className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-4">
          <h2 className="font-title text-title-lg text-on-surface">
            Start New Session
          </h2>
          <form
            onSubmit={handleStartSession}
            className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
          >
            <label className="md:col-span-2 flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface-variant">
                Week
              </span>
              <select
                value={sessionWeek}
                onChange={(e) => setSessionWeek(e.target.value)}
                className="w-full px-3 py-2.5 rounded-[8px] bg-surface-container-low border border-outline-variant text-on-surface font-code text-code-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                <option value="WEEK 1">WEEK 1</option>
                <option value="WEEK 2">WEEK 2</option>
                <option value="WEEK 3">WEEK 3</option>
                <option value="WEEK 4">WEEK 4</option>
              </select>
            </label>
            <label className="md:col-span-4 flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface-variant">
                Topic Name
              </span>
              <input
                type="text"
                value={topicName}
                onChange={(e) => setTopicName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-[8px] bg-surface-container-low border border-outline-variant text-on-surface font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>
            <label className="md:col-span-2 flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface-variant">
                Session Date
              </span>
              <input
                type="date"
                value={sessionDate}
                onChange={(e) => setSessionDate(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-[8px] bg-surface-container-low border border-outline-variant text-on-surface font-code text-code-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>
            <label className="md:col-span-2 flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface-variant">
                Duration
              </span>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-[8px] bg-surface-container-low border border-outline-variant text-on-surface font-code text-code-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>
            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={isStartingSession}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[8px] bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container transition-colors disabled:opacity-60 cursor-pointer"
              >
                <Play className="w-[18px] h-[18px] fill-current" aria-hidden="true" />
                <span>{isStartingSession ? 'Starting...' : 'Start'}</span>
              </button>
            </div>
          </form>

          {confirmStart ? (
            <div className="p-4 rounded-[8px] bg-surface-container-low border border-warning/50 flex flex-wrap items-center justify-between gap-3">
              <p className="font-body text-body-md text-on-surface">
                Start{' '}
                <span className="font-code text-primary">
                  {sessionWeek}: {topicName}
                </span>{' '}
                on <span className="font-code">{sessionDate}</span>?
                {session.isActive
                  ? ' This will close the currently active session.'
                  : ''}
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={isStartingSession}
                  onClick={() => setConfirmStart(false)}
                  className="px-3 py-1.5 rounded-[8px] bg-surface-container-high border border-outline-variant text-on-surface-variant hover:text-on-surface font-label text-label-md cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isStartingSession}
                  onClick={handleConfirmStartSession}
                  className="px-3.5 py-1.5 rounded-[8px] bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container disabled:opacity-60 cursor-pointer"
                >
                  {isStartingSession ? 'Creating...' : 'Confirm Start'}
                </button>
              </div>
            </div>
          ) : null}
        </section>

        {/* Active Session + Live Check-In Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Active Session Panel */}
          <section
            className={`lg:col-span-7 bg-surface-container border rounded-lg p-6 flex flex-col gap-6 transition-colors ${
              session.isActive ? 'border-primary' : 'border-outline-variant'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-outline-variant">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                    session.isActive ? 'bg-primary' : 'bg-error'
                  }`}
                  aria-hidden="true"
                />
                <h2 className="font-title text-title-lg text-on-surface truncate">
                  {displayWeekTitle}
                </h2>
              </div>
              <span
                className={`px-3 py-1 rounded-full font-code text-code-sm shrink-0 ${
                  session.isActive
                    ? 'bg-primary-container text-on-primary-container'
                    : 'bg-error-container text-on-error-container'
                }`}
              >
                {session.isActive ? 'ACTIVE' : 'CLOSED'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
              {/* Huge Monospace Code + Countdown */}
              <div className="sm:col-span-7 flex flex-col gap-4">
                <div className="relative bg-surface-container-low border border-outline-variant rounded-md p-5 text-center group">
                  <p className="font-code text-label-sm text-on-surface-variant mb-2">
                    CHECK-IN CODE
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    title="Click to copy check-in code"
                    className={`font-code text-display-lg-mobile md:text-display-lg tracking-widest tabular-nums transition-colors cursor-pointer ${
                      session.isActive
                        ? 'text-primary hover:text-on-primary-container'
                        : 'text-outline line-through'
                    }`}
                  >
                    {session.code}
                  </button>
                  <div className="mt-2 flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="inline-flex items-center gap-1 font-code text-label-sm text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-primary" />
                          <span className="text-primary">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                    <span className="text-outline-variant" aria-hidden="true">
                      •
                    </span>
                    <button
                      type="button"
                      onClick={rotateCodeNow}
                      disabled={!session.isActive}
                      className="inline-flex items-center gap-1 font-code text-label-sm text-on-surface-variant hover:text-primary transition-colors disabled:opacity-40 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Rotate now</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <CountdownRing
                    secondsRemaining={secondsRemaining}
                    totalSeconds={session.rotationInterval}
                    size="sm"
                    isActive={session.isActive}
                  />
                  <div>
                    <p className="font-label text-label-md text-on-surface">
                      {session.isActive
                        ? 'Code rotates automatically'
                        : 'Rotation paused'}
                    </p>
                    <p className="font-body text-body-md text-on-surface-variant tabular-nums">
                      {session.isActive
                        ? `Next rotation in ${secondsRemaining} seconds`
                        : 'Reopen session to accept check-ins'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Inline SVG QR Code */}
              <div className="sm:col-span-5 flex flex-col items-center gap-2">
                <Link
                  href={`/check-in?code=${session.code}`}
                  title="Open Student Check-In with this code pre-filled"
                  className="p-3 rounded-md bg-on-surface hover:scale-[1.02] transition-transform"
                >
                  <SessionQrCode code={session.code} className="w-36 h-36" />
                </Link>
                <span className="font-code text-label-sm text-on-surface-variant">
                  Scan to auto-fill
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-outline-variant flex flex-wrap items-center justify-between gap-3">
              <span className="font-code text-code-sm text-on-surface-variant tabular-nums">
                Started {session.startedAt} • {session.location}
              </span>
              {session.isActive ? (
                <button
                  type="button"
                  onClick={() => toggleSessionActive(false)}
                  className="shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-[8px] bg-error-container text-on-error-container border border-error font-label text-label-lg hover:bg-error hover:text-on-error transition-colors cursor-pointer"
                >
                  <StopCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Close Session</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => toggleSessionActive(true)}
                  className="shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-[8px] bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container transition-colors cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  <span>Reopen Session</span>
                </button>
              )}
            </div>
          </section>

          {/* Live Check-In Feed */}
          <section className="lg:col-span-5 bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-title text-title-lg text-on-surface">
                Live Check-In Feed
              </h2>
              <span
                role="status"
                className="shrink-0 whitespace-nowrap inline-flex items-center justify-center px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-code text-code-sm tabular-nums"
              >
                {presentCount} / {session.capacity} present
              </span>
            </div>

            {feed.length === 0 ? (
              <div className="py-10 px-4 rounded-[8px] bg-surface-container-low border border-outline-variant text-center flex flex-col gap-2">
                <p className="font-code text-code-md text-on-surface">
                  Waiting for check-ins...
                </p>
                <p className="font-body text-body-md text-on-surface-variant">
                  Share code{' '}
                  <span className="font-code text-primary">{session.code}</span>{' '}
                  or click the QR code to test a student submission.
                </p>
              </div>
            ) : (
              <ul className="flex flex-col gap-2.5">
                {feed.slice(0, 6).map((entry, idx) => {
                  const highlight = idx === 0;
                  return (
                    <motion.li
                      key={entry.id}
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className={`p-3.5 rounded-[8px] border flex items-center justify-between gap-3 ${
                        highlight
                          ? 'bg-primary-container border-primary'
                          : 'bg-surface-container-low border-outline-variant'
                      }`}
                    >
                      <div className="min-w-0">
                        <p
                          className={`font-title text-title-md truncate ${
                            highlight
                              ? 'text-on-primary-container'
                              : 'text-on-surface'
                          }`}
                        >
                          {entry.studentName}
                        </p>
                        <p
                          className={`font-code text-code-sm tabular-nums ${
                            highlight
                              ? 'text-on-primary-container'
                              : 'text-on-surface-variant'
                          }`}
                        >
                          {entry.studentId}
                        </p>
                      </div>
                      <span
                        className={`font-code text-code-sm tabular-nums shrink-0 ${
                          highlight
                            ? 'text-on-primary-container'
                            : 'text-on-surface-variant'
                        }`}
                      >
                        {entry.timestamp}
                      </span>
                    </motion.li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        {/* Add Practice Problem to Progress Sheet */}
        <section className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-title text-title-lg text-on-surface">
                Add Practice Problem (Progress Sheet)
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Add LeetCode or Codeforces problems to the student progress
                sheet ({problems.length} active).
              </p>
            </div>
            <Link
              href="/progress"
              className="px-3 py-1.5 rounded-[8px] bg-surface-container-high border border-outline-variant font-code text-code-sm text-on-surface-variant hover:text-primary transition-colors"
            >
              Open /progress
            </Link>
          </div>

          <form
            onSubmit={handleAddProblem}
            className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
          >
            <label className="md:col-span-2 flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface-variant">
                Week
              </span>
              <select
                value={probWeek}
                onChange={(e) => setProbWeek(e.target.value)}
                className="px-3 py-2.5 rounded-[8px] bg-surface-container-low border border-outline-variant text-on-surface font-code text-code-sm focus:border-primary focus:outline-none"
              >
                <option value="WEEK 1">WEEK 1</option>
                <option value="WEEK 2">WEEK 2</option>
                <option value="WEEK 3">WEEK 3</option>
                <option value="WEEK 4">WEEK 4</option>
              </select>
            </label>

            <label className="md:col-span-3 flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface-variant">
                Problem Title
              </span>
              <input
                type="text"
                required
                value={probTitle}
                onChange={(e) => setProbTitle(e.target.value)}
                placeholder="e.g. Valid Anagram"
                className="px-3.5 py-2.5 rounded-[8px] bg-surface-container-low border border-outline-variant text-on-surface font-body text-body-md focus:border-primary focus:outline-none"
              />
            </label>

            <label className="md:col-span-2 flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface-variant">
                Platform
              </span>
              <select
                value={probPlatform}
                onChange={(e) => setProbPlatform(e.target.value)}
                className="px-3 py-2.5 rounded-[8px] bg-surface-container-low border border-outline-variant text-on-surface font-code text-code-sm focus:border-primary focus:outline-none"
              >
                <option value="Codeforces">Codeforces</option>
                <option value="LeetCode">LeetCode</option>
              </select>
            </label>

            <label className="md:col-span-2 flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface-variant">
                Difficulty
              </span>
              <select
                value={probDifficulty}
                onChange={(e) => setProbDifficulty(e.target.value)}
                className="px-3 py-2.5 rounded-[8px] bg-surface-container-low border border-outline-variant text-on-surface font-code text-code-sm focus:border-primary focus:outline-none"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </label>

            <label className="md:col-span-3 flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface-variant">
                Problem URL
              </span>
              <input
                type="url"
                required
                value={probUrl}
                onChange={(e) => setProbUrl(e.target.value)}
                placeholder="https://leetcode.com/problems/..."
                className="px-3.5 py-2.5 rounded-[8px] bg-surface-container-low border border-outline-variant text-on-surface font-code text-code-sm focus:border-primary focus:outline-none"
              />
            </label>

            <div className="md:col-span-12 flex flex-wrap items-center justify-between gap-3">
              {probFeedback ? (
                <p
                  className={`font-code text-code-sm ${
                    probFeedback.ok ? 'text-primary' : 'text-error'
                  }`}
                >
                  {probFeedback.text}
                </p>
              ) : (
                <span />
              )}
              <button
                type="submit"
                disabled={addingProb}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container transition-colors disabled:opacity-60 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" aria-hidden="true" />
                <span>
                  {addingProb
                    ? 'Saving...'
                    : editingProbId
                      ? 'Save Changes'
                      : 'Add Problem'}
                </span>
              </button>
              {editingProbId ? (
                <button
                  type="button"
                  onClick={resetProblemForm}
                  className="px-3.5 py-2.5 rounded-[8px] bg-surface-container-high border border-outline-variant text-on-surface-variant hover:text-on-surface font-label text-label-md cursor-pointer"
                >
                  Cancel Edit
                </button>
              ) : null}
            </div>
          </form>

          {/* Existing Practice Problems List */}
          {problems.length > 0 ? (
            <div className="pt-4 border-t border-outline-variant flex flex-col gap-2.5">
              <span className="font-code text-label-sm text-on-surface-variant uppercase">
                Active Problems ({problems.length})
              </span>
              <ul className="flex flex-col gap-2">
                {problems.map((p) => {
                  const isEditing = editingProbId === p.id;
                  const isConfirmingDel = confirmDeleteId === p.id;
                  const isDeleting = deletingProbId === p.id;
                  const solvers = solversByProblemId.get(p.id) ?? [];
                  const isSolversOpen = expandedSolversProbId === p.id;
                  return (
                    <li
                      key={p.id}
                      className={`p-3.5 rounded-[8px] border flex flex-col gap-3 ${
                        isEditing
                          ? 'bg-primary-container/30 border-primary'
                          : 'bg-surface-container-low border-outline-variant'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                          <span className="px-2 py-0.5 rounded-full bg-surface-container-high border border-outline-variant font-code text-label-sm text-primary shrink-0">
                            {p.week}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-code text-label-sm shrink-0">
                            {p.platform}
                          </span>
                          <span className="font-code text-label-sm text-on-surface-variant shrink-0">
                            {p.difficulty}
                          </span>
                          <a
                            href={p.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-title text-title-md text-on-surface hover:text-primary truncate"
                          >
                            <span className="truncate">{p.title}</span>
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                          </a>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedSolversProbId(
                                isSolversOpen ? null : p.id
                              )
                            }
                            aria-expanded={isSolversOpen}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[6px] border font-code text-label-sm cursor-pointer transition-colors ${
                              isSolversOpen
                                ? 'bg-primary-container text-on-primary-container border-primary'
                                : 'bg-surface-container-high border-outline-variant text-on-surface-variant hover:text-primary hover:border-primary'
                            }`}
                          >
                            <Users className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Solvers ({solvers.length})</span>
                            <ChevronDown
                              className={`w-3.5 h-3.5 transition-transform ${
                                isSolversOpen ? 'rotate-180' : ''
                              }`}
                              aria-hidden="true"
                            />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleEditProblemClick(p)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] bg-surface-container-high border border-outline-variant text-on-surface-variant hover:text-primary hover:border-primary font-code text-label-sm cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>

                          {isConfirmingDel ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={isDeleting}
                                onClick={() => handleDeleteProblem(p.id)}
                                className="px-2.5 py-1.5 rounded-[6px] bg-error text-on-error font-code text-label-sm disabled:opacity-60 cursor-pointer"
                              >
                                {isDeleting ? 'Deleting...' : 'Confirm'}
                              </button>
                              <button
                                type="button"
                                disabled={isDeleting}
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1.5 rounded-[6px] bg-surface-container-high border border-outline-variant text-on-surface-variant font-code text-label-sm cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(p.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] bg-surface-container-high border border-outline-variant text-on-surface-variant hover:text-error hover:border-error font-code text-label-sm cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Delete</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {isSolversOpen ? (
                        <div className="pt-3 border-t border-outline-variant">
                          {solvers.length === 0 ? (
                            <p className="font-code text-code-sm text-on-surface-variant">
                              No verified student submissions for this problem
                              yet.
                            </p>
                          ) : (
                            <ul className="divide-y divide-outline-variant">
                              {solvers.map((s) => {
                                const rejectKey = `${p.id}::${s.studentId}`;
                                const isConfirmingReject =
                                  confirmRejectKey === rejectKey;
                                const isRejecting = rejectingKey === rejectKey;
                                return (
                                  <li
                                    key={`${p.id}-${s.studentId}`}
                                    className="py-2 flex flex-wrap items-center justify-between gap-2 text-sm"
                                  >
                                    <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                                      <span className="font-title text-title-md text-on-surface">
                                        {s.name}
                                      </span>
                                      <span className="font-code text-code-sm text-on-surface-variant tabular-nums">
                                        {s.studentId}
                                      </span>
                                      {s.dateEat ? (
                                        <span className="font-code text-label-sm text-outline">
                                          • {s.dateEat}
                                        </span>
                                      ) : null}
                                    </div>
                                    <div className="flex items-center gap-3 shrink-0">
                                      <a
                                        href={s.submissionUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 font-code text-code-sm text-primary hover:underline"
                                      >
                                        <span>View submission</span>
                                        <ExternalLink className="w-3.5 h-3.5" />
                                      </a>
                                      {isConfirmingReject ? (
                                        <div className="flex items-center gap-1.5">
                                          <button
                                            type="button"
                                            disabled={isRejecting}
                                            onClick={() =>
                                              handleRejectSubmission(
                                                s.studentId,
                                                p.id
                                              )
                                            }
                                            className="px-2 py-1 rounded-[6px] bg-error text-on-error font-code text-label-sm disabled:opacity-60 cursor-pointer"
                                          >
                                            {isRejecting ? 'Rejecting...' : 'Confirm'}
                                          </button>
                                          <button
                                            type="button"
                                            disabled={isRejecting}
                                            onClick={() =>
                                              setConfirmRejectKey(null)
                                            }
                                            className="px-2 py-1 rounded-[6px] bg-surface-container-high border border-outline-variant text-on-surface-variant font-code text-label-sm cursor-pointer"
                                          >
                                            Cancel
                                          </button>
                                        </div>
                                      ) : (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setConfirmRejectKey(rejectKey)
                                          }
                                          className="px-2 py-1 rounded-[6px] bg-surface-container-high border border-outline-variant text-on-surface-variant hover:text-error hover:border-error font-code text-label-sm cursor-pointer"
                                        >
                                          Reject
                                        </button>
                                      )}
                                    </div>
                                  </li>
                                );
                              })}
                            </ul>
                          )}
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}
        </section>
      </main>
    </div>
  );
}
