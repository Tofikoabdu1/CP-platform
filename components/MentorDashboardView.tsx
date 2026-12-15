'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  ChevronDown,
  Circle,
  ExternalLink,
  Flame,
  LogOut,
  Search,
  Users,
} from 'lucide-react';
import { useBootcamp } from '@/lib/bootcamp-store';

type ViewMode = 'students' | 'questions';
type StudentSort = 'solved' | 'streak' | 'attendance' | 'name';

const WEEK_FILTERS = ['ALL', 'WEEK 1', 'WEEK 2', 'WEEK 3', 'WEEK 4'] as const;

export function MentorDashboardView() {
  const router = useRouter();
  const { leaderboard, problems, submissions, logoutMentor } = useBootcamp();

  const [viewMode, setViewMode] = useState<ViewMode>('students');
  const [searchQuery, setSearchQuery] = useState('');
  const [studentSort, setStudentSort] = useState<StudentSort>('solved');
  const [expandedStudentId, setExpandedStudentId] = useState<string | null>(
    null
  );
  const [weekFilter, setWeekFilter] =
    useState<(typeof WEEK_FILTERS)[number]>('ALL');
  const [expandedProbId, setExpandedProbId] = useState<string | null>(null);

  const problemById = useMemo(() => {
    const map = new Map<string, (typeof problems)[number]>();
    for (const p of problems) {
      map.set(p.id, p);
    }
    return map;
  }, [problems]);

  const submissionsByStudentId = useMemo(() => {
    const map = new Map<
      string,
      Array<{
        problemId: string;
        submissionUrl: string;
        dateEat: string;
      }>
    >();
    for (const sub of submissions) {
      const key = sub.studentId.toUpperCase();
      let list = map.get(key);
      if (!list) {
        list = [];
        map.set(key, list);
      }
      if (list.some((item) => item.problemId === sub.problemId)) continue;
      list.push({
        problemId: sub.problemId,
        submissionUrl: sub.submissionUrl,
        dateEat: sub.dateEat,
      });
    }
    return map;
  }, [submissions]);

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

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = q
      ? leaderboard.filter(
          (s) =>
            s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q)
        )
      : [...leaderboard];

    list.sort((a, b) => {
      if (studentSort === 'name') {
        return a.name.localeCompare(b.name);
      }
      if (studentSort === 'streak') {
        const diff = (b.longestStreak || b.streak) - (a.longestStreak || a.streak);
        return diff !== 0 ? diff : b.solved - a.solved;
      }
      if (studentSort === 'attendance') {
        const diff = b.attendancePct - a.attendancePct;
        return diff !== 0 ? diff : b.solved - a.solved;
      }
      const diff = b.solved - a.solved;
      return diff !== 0 ? diff : a.name.localeCompare(b.name);
    });
    return list;
  }, [leaderboard, searchQuery, studentSort]);

  const filteredProblems = useMemo(() => {
    if (weekFilter === 'ALL') return problems;
    return problems.filter(
      (p) => p.week.toUpperCase() === weekFilter.toUpperCase()
    );
  }, [problems, weekFilter]);

  const avgSolved = useMemo(() => {
    if (leaderboard.length === 0) return '0.0';
    const total = leaderboard.reduce((acc, s) => acc + (s.solved || 0), 0);
    return (total / leaderboard.length).toFixed(1);
  }, [leaderboard]);

  const handleSignOut = () => {
    logoutMentor();
    router.push('/mentor/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-dot-grid-subtle">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-surface/85 backdrop-blur-md border-b border-outline-variant">
        <div className="max-w-6xl mx-auto px-4 sm:px-gutter-lg h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <Image
                src="/csec-logo.png"
                alt="CSEC ASTU"
                width={42}
                height={28}
                className="h-7 w-auto object-contain"
              />
            </Link>
            <span className="font-code text-code-sm text-on-surface-variant hidden sm:inline">
              / mentor-portal
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-code text-label-sm whitespace-nowrap">
              Read-Only
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/leaderboard"
              className="hidden sm:inline-flex px-3 py-1.5 rounded-[8px] bg-surface-container border border-outline-variant font-code text-code-sm text-on-surface-variant hover:text-primary transition-colors"
            >
              Leaderboard
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-surface-container border border-outline-variant text-on-surface-variant hover:text-error hover:border-error font-code text-code-sm transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-gutter-lg py-8 flex flex-col gap-8">
        {/* Title */}
        <div className="flex flex-col gap-1.5">
          <span className="font-code text-code-sm text-primary">
            &gt; mentor --inspect=progress,submissions
          </span>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Student Progress &amp; Submissions
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Inspect every student&apos;s solved problems, submission links,
            streaks, and attendance.
          </p>
        </div>

        {/* Summary KPI Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <article className="bg-surface-container border border-outline-variant rounded-lg p-5 flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface-variant">
              Total Students
            </span>
            <span className="font-code text-headline-lg-mobile text-primary tabular-nums">
              {leaderboard.length}
            </span>
          </article>
          <article className="bg-surface-container border border-outline-variant rounded-lg p-5 flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface-variant">
              Sheet Problems
            </span>
            <span className="font-code text-headline-lg-mobile text-on-surface tabular-nums">
              {problems.length}
            </span>
          </article>
          <article className="bg-surface-container border border-outline-variant rounded-lg p-5 flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface-variant">
              Verified Submissions
            </span>
            <span className="font-code text-headline-lg-mobile text-on-surface tabular-nums">
              {submissions.length}
            </span>
          </article>
          <article className="bg-surface-container border border-outline-variant rounded-lg p-5 flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface-variant">
              Avg Solved / Student
            </span>
            <span className="font-code text-headline-lg-mobile text-on-surface tabular-nums">
              {avgSolved}
            </span>
          </article>
        </section>

        {/* View Mode Switcher */}
        <div
          role="tablist"
          aria-label="Mentor inspection mode"
          className="flex items-center gap-2 border-b border-outline-variant pb-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'students'}
            onClick={() => setViewMode('students')}
            className={`px-4 py-2 rounded-[8px] font-label text-label-md transition-colors cursor-pointer ${
              viewMode === 'students'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface'
            }`}
          >
            By Student ({leaderboard.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'questions'}
            onClick={() => setViewMode('questions')}
            className={`px-4 py-2 rounded-[8px] font-label text-label-md transition-colors cursor-pointer ${
              viewMode === 'questions'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface'
            }`}
          >
            By Question ({problems.length})
          </button>
        </div>

        {viewMode === 'students' ? (
          <section className="flex flex-col gap-4">
            {/* Search & Sort Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="relative flex items-center w-full sm:w-72">
                <Search
                  className="w-4 h-4 text-on-surface-variant absolute left-3 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name or UGR ID..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-[8px] bg-surface-container border border-outline-variant text-on-surface font-code text-code-sm placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
                />
              </label>

              <div className="flex items-center gap-2">
                <span className="font-code text-label-sm text-on-surface-variant">
                  Sort:
                </span>
                <select
                  value={studentSort}
                  onChange={(e) =>
                    setStudentSort(e.target.value as StudentSort)
                  }
                  className="px-3 py-2 rounded-[8px] bg-surface-container border border-outline-variant text-on-surface font-code text-code-sm focus:border-primary focus:outline-none"
                >
                  <option value="solved">Most Solved</option>
                  <option value="streak">Longest Streak</option>
                  <option value="attendance">Attendance %</option>
                  <option value="name">Name (A–Z)</option>
                </select>
              </div>
            </div>

            {/* Students Accordion List */}
            {filteredStudents.length === 0 ? (
              <div className="bg-surface-container border border-outline-variant rounded-lg p-8 text-center">
                <p className="font-code text-code-md text-on-surface-variant">
                  No students match &quot;{searchQuery}&quot;.
                </p>
              </div>
            ) : (
              <ul className="flex flex-col gap-2.5">
                {filteredStudents.map((student) => {
                  const isOpen = expandedStudentId === student.id;
                  const stuSubs =
                    submissionsByStudentId.get(student.id.toUpperCase()) ?? [];
                  const solvedProblemIds = new Set(
                    stuSubs.map((s) => s.problemId)
                  );
                  const unsolvedProblems = problems.filter(
                    (p) => !solvedProblemIds.has(p.id)
                  );

                  return (
                    <li
                      key={student.id}
                      className={`bg-surface-container border rounded-lg overflow-hidden transition-colors ${
                        isOpen ? 'border-primary/50' : 'border-outline-variant'
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() =>
                          setExpandedStudentId(isOpen ? null : student.id)
                        }
                        className="w-full px-5 py-4 flex flex-wrap items-center justify-between gap-4 text-left hover:bg-surface-container-high transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="font-title text-title-md text-on-surface truncate">
                            {student.name}
                          </p>
                          <p className="font-code text-code-sm text-on-surface-variant tabular-nums">
                            {student.id}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-4 sm:gap-6 shrink-0">
                          <div className="text-right">
                            <span className="block font-code text-label-sm text-on-surface-variant">
                              SOLVED
                            </span>
                            <span className="font-code text-code-md text-primary tabular-nums">
                              {student.solved} / {problems.length}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="block font-code text-label-sm text-on-surface-variant">
                              STREAK
                            </span>
                            <span className="font-code text-code-md text-on-surface inline-flex items-center gap-1 tabular-nums">
                              <Flame
                                className="w-3.5 h-3.5 text-primary fill-primary"
                                aria-hidden="true"
                              />
                              {student.longestStreak}d
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="block font-code text-label-sm text-on-surface-variant">
                              ATTENDANCE
                            </span>
                            <span className="font-code text-code-md text-on-surface tabular-nums">
                              {student.attendancePct}%
                            </span>
                          </div>
                          <ChevronDown
                            className={`w-5 h-5 text-on-surface-variant transition-transform ${
                              isOpen ? 'rotate-180 text-primary' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </div>
                      </button>

                      {isOpen ? (
                        <div className="px-5 pb-5 pt-4 border-t border-outline-variant bg-surface-container-low flex flex-col gap-5">
                          {/* Solved Submissions */}
                          <div className="flex flex-col gap-2">
                            <h3 className="font-code text-label-sm text-primary uppercase">
                              Solved Problems ({stuSubs.length})
                            </h3>
                            {stuSubs.length === 0 ? (
                              <p className="font-code text-code-sm text-on-surface-variant">
                                No verified problem submissions yet.
                              </p>
                            ) : (
                              <ul className="divide-y divide-outline-variant border-y border-outline-variant">
                                {stuSubs.map((sub) => {
                                  const prob = problemById.get(sub.problemId);
                                  return (
                                    <li
                                      key={`${student.id}-${sub.problemId}`}
                                      className="py-2.5 flex flex-wrap items-center justify-between gap-3"
                                    >
                                      <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                                        <CheckCircle2
                                          className="w-4 h-4 text-primary shrink-0"
                                          aria-hidden="true"
                                        />
                                        <span className="font-code text-label-sm text-primary shrink-0">
                                          {prob?.week || 'WEEK'}
                                        </span>
                                        <span className="font-title text-title-md text-on-surface truncate">
                                          {prob?.title || sub.problemId}
                                        </span>
                                        {prob ? (
                                          <span className="font-code text-label-sm text-on-surface-variant">
                                            ({prob.platform} • {prob.difficulty})
                                          </span>
                                        ) : null}
                                        {sub.dateEat ? (
                                          <span className="font-code text-label-sm text-outline">
                                            • {sub.dateEat}
                                          </span>
                                        ) : null}
                                      </div>

                                      <a
                                        href={sub.submissionUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 font-code text-code-sm text-primary hover:underline shrink-0"
                                      >
                                        <span>View submission</span>
                                        <ExternalLink className="w-3.5 h-3.5" />
                                      </a>
                                    </li>
                                  );
                                })}
                              </ul>
                            )}
                          </div>

                          {/* Remaining Unsolved Problems */}
                          {unsolvedProblems.length > 0 ? (
                            <div className="flex flex-col gap-2">
                              <h3 className="font-code text-label-sm text-on-surface-variant uppercase">
                                Not Solved Yet ({unsolvedProblems.length})
                              </h3>
                              <ul className="flex flex-wrap gap-2">
                                {unsolvedProblems.map((p) => (
                                  <li key={`${student.id}-unsolved-${p.id}`}>
                                    <a
                                      href={p.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-surface-container border border-outline-variant font-code text-label-sm text-on-surface-variant hover:text-primary hover:border-primary transition-colors"
                                    >
                                      <Circle className="w-3 h-3 shrink-0" />
                                      <span>
                                        {p.week}: {p.title}
                                      </span>
                                    </a>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ) : null}
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        ) : (
          <section className="flex flex-col gap-4">
            {/* Week Filter */}
            <div className="flex flex-wrap items-center gap-2">
              {WEEK_FILTERS.map((wk) => {
                const active = weekFilter === wk;
                return (
                  <button
                    key={wk}
                    type="button"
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

            {/* Problems Accordion */}
            <ul className="flex flex-col gap-2.5">
              {filteredProblems.map((p) => {
                const solvers = solversByProblemId.get(p.id) ?? [];
                const isOpen = expandedProbId === p.id;
                return (
                  <li
                    key={p.id}
                    className={`bg-surface-container border rounded-lg overflow-hidden ${
                      isOpen ? 'border-primary/50' : 'border-outline-variant'
                    }`}
                  >
                    <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                        <span className="px-2 py-0.5 rounded-full bg-surface-container-high border border-outline-variant font-code text-label-sm text-primary shrink-0">
                          {p.week}
                        </span>
                        <span className="font-code text-label-sm text-on-surface-variant">
                          {p.platform} • {p.difficulty}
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

                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setExpandedProbId(isOpen ? null : p.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-surface-container-high border border-outline-variant font-code text-code-sm text-on-surface hover:border-primary hover:text-primary transition-colors cursor-pointer shrink-0"
                      >
                        <Users className="w-4 h-4 text-primary" />
                        <span>
                          {solvers.length} / {leaderboard.length} solved
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>

                    {isOpen ? (
                      <div className="px-5 pb-4 pt-3 border-t border-outline-variant bg-surface-container-low">
                        {solvers.length === 0 ? (
                          <p className="font-code text-code-sm text-on-surface-variant">
                            No verified submissions for this question yet.
                          </p>
                        ) : (
                          <ul className="divide-y divide-outline-variant">
                            {solvers.map((s) => (
                              <li
                                key={`${p.id}-${s.studentId}`}
                                className="py-2 flex flex-wrap items-center justify-between gap-2"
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
                                <a
                                  href={s.submissionUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-code text-code-sm text-primary hover:underline shrink-0"
                                >
                                  <span>View submission</span>
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </main>
    </div>
  );
}
