'use client';

import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Search } from 'lucide-react';
import { useBootcamp } from '@/lib/bootcamp-store';
import { AdminSidebar } from './AdminSidebar';

type RosterSortKey =
  | 'name'
  | 'id'
  | 'solved'
  | 'attendancePct'
  | 'streak'
  | 'status';

const SORT_LABELS: Record<RosterSortKey, string> = {
  name: 'Student',
  id: 'ID',
  solved: 'Solved',
  attendancePct: 'Attendance %',
  streak: 'Streak',
  status: 'Status',
};

export function AnalyticsView() {
  const {
    roster,
    problems,
    totalCheckIns,
    sessionMetrics,
    weeklyTrend,
    heatmapCells,
  } = useBootcamp();
  const [sortKey, setSortKey] = useState<RosterSortKey>('attendancePct');
  const [sortAsc, setSortAsc] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredBar, setHoveredBar] = useState<string | null>(null);
  const [hoveredPoint, setHoveredPoint] = useState<string | null>(null);
  const [hoveredCellIdx, setHoveredCellIdx] = useState<number | null>(null);

  const sortedRoster = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const copy = q
      ? roster.filter(
          (s) =>
            s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q)
        )
      : [...roster];
    const statusOrder = { Active: 0, 'At risk': 1, Inactive: 2 };
    copy.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'name') cmp = a.name.localeCompare(b.name);
      else if (sortKey === 'id') cmp = a.id.localeCompare(b.id);
      else if (sortKey === 'solved') cmp = a.solved - b.solved;
      else if (sortKey === 'attendancePct')
        cmp = a.attendancePct - b.attendancePct;
      else if (sortKey === 'streak') cmp = a.streak - b.streak;
      else if (sortKey === 'status')
        cmp = statusOrder[a.status] - statusOrder[b.status];
      return sortAsc ? cmp : -cmp;
    });
    return copy;
  }, [roster, searchQuery, sortAsc, sortKey]);

  const handleSort = (key: RosterSortKey) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(key === 'name' || key === 'id');
    }
  };

  const avgAttendance = useMemo(() => {
    if (roster.length === 0) return '0.0';
    const sum = roster.reduce((acc, s) => acc + (s.attendancePct || 0), 0);
    return (sum / roster.length).toFixed(1);
  }, [roster]);

  const fivePlusStreaks = useMemo(
    () => roster.filter((s) => (s.longestStreak || s.streak) >= 5).length,
    [roster]
  );

  const atRiskCount = useMemo(
    () =>
      roster.filter((s) => s.status === 'At risk' || s.attendancePct < 60)
        .length,
    [roster]
  );

  const activeBarObj = sessionMetrics.find((b) => b.code === hoveredBar);
  const activePointObj = weeklyTrend.find((p) => p.week === hoveredPoint);
  const activeCellObj =
    hoveredCellIdx !== null ? heatmapCells[hoveredCellIdx] : null;

  const trendSummary = useMemo(() => {
    if (weeklyTrend.length === 0) return 'No sessions yet';
    const last = weeklyTrend[weeklyTrend.length - 1];
    if (weeklyTrend.length === 1) return `${last.week}: ${last.rate}%`;
    const prev = weeklyTrend[weeklyTrend.length - 2];
    const diff = last.rate - prev.rate;
    const sign = diff >= 0 ? '+' : '';
    return `${sign}${diff}% vs ${prev.week}`;
  }, [weeklyTrend]);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-dot-grid-subtle">
      <AdminSidebar activeItem="analytics" />

      {/* Main Analytics Workspace */}
      <main className="flex-1 p-6 lg:p-8 flex flex-col gap-6 max-w-6xl w-full mx-auto">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              Cohort Attendance Analytics
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Track session retention, weekly trends, and student participation
              health.
            </p>
          </div>
          <span className="px-3 py-1.5 rounded-[8px] bg-surface-container border border-outline-variant font-code text-code-sm text-on-surface-variant">
            4-Week Cohort • Weeks 01–04
          </span>
        </header>

        {/* KPI Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <article className="bg-surface-container border border-outline-variant rounded-lg p-5 flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface-variant">
              Avg Attendance Rate
            </span>
            <span className="font-code text-headline-lg-mobile text-primary tabular-nums">
              {avgAttendance}%
            </span>
          </article>
          <article className="bg-surface-container border border-outline-variant rounded-lg p-5 flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface-variant">
              Total Check-Ins
            </span>
            <span className="font-code text-headline-lg-mobile text-on-surface tabular-nums">
              {totalCheckIns.toLocaleString()}
            </span>
          </article>
          <article className="bg-surface-container border border-outline-variant rounded-lg p-5 flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface-variant">
              5+ Day Streaks
            </span>
            <span className="font-code text-headline-lg-mobile text-on-surface tabular-nums">
              {fivePlusStreaks}
            </span>
          </article>
          <article className="bg-surface-container border border-outline-variant rounded-lg p-5 flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface-variant">
              At-Risk Students
            </span>
            <span className="font-code text-headline-lg-mobile text-warning tabular-nums">
              {atRiskCount}
            </span>
          </article>
        </section>

        {/* Bar Chart + Line Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Attendance Rate per Session (Bar Chart) */}
          <article className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-title text-title-lg text-on-surface">
                Attendance Rate per Session
              </h2>
              <span className="font-code text-code-sm text-on-surface-variant tabular-nums truncate">
                {activeBarObj
                  ? `${activeBarObj.code}: ${activeBarObj.present}/${activeBarObj.capacity} • ${activeBarObj.topic}`
                  : `${sessionMetrics.length} session(s)`}
              </span>
            </div>
            <div className="h-44 flex items-end justify-between gap-3 pt-4">
              {sessionMetrics.map((bar) => {
                const isPrimary = bar.highlight === 'primary';
                const isContainer = bar.highlight === 'container';
                return (
                  <button
                    key={bar.code}
                    type="button"
                    onMouseEnter={() => setHoveredBar(bar.code)}
                    onMouseLeave={() => setHoveredBar(null)}
                    onFocus={() => setHoveredBar(bar.code)}
                    onBlur={() => setHoveredBar(null)}
                    aria-label={`${bar.code} ${bar.topic}: ${bar.rate}% (${bar.present} of ${bar.capacity})`}
                    className="flex-1 flex flex-col items-center gap-2 h-full justify-end group focus-visible:outline-none cursor-pointer"
                  >
                    <span
                      className={`font-code text-label-sm tabular-nums transition-colors ${
                        isPrimary || hoveredBar === bar.code
                          ? 'text-primary'
                          : 'text-on-surface-variant'
                      }`}
                    >
                      {bar.rate}%
                    </span>
                    <div
                      style={{ height: `${Math.max(8, bar.rate)}%` }}
                      className={`w-full rounded-t transition-opacity ${
                        isPrimary
                          ? 'bg-primary'
                          : isContainer
                          ? 'bg-primary-container border border-primary group-hover:bg-primary/40'
                          : 'bg-surface-container-high border border-outline-variant group-hover:border-primary'
                      }`}
                    />
                    <span
                      className={`font-code text-label-sm transition-colors ${
                        isPrimary || hoveredBar === bar.code
                          ? 'text-primary'
                          : 'text-on-surface-variant'
                      }`}
                    >
                      {bar.code}
                    </span>
                  </button>
                );
              })}
            </div>
          </article>

          {/* Attendance Trend Over Weeks (Line Chart) */}
          <article className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-title text-title-lg text-on-surface">
                Weekly Attendance Trend
              </h2>
              <span className="font-code text-code-sm text-primary tabular-nums">
                {activePointObj
                  ? `${activePointObj.week}: ${activePointObj.rate}% avg`
                  : trendSummary}
              </span>
            </div>
            <svg
              viewBox="0 0 400 160"
              className="w-full h-44"
              role="img"
              aria-label="Weekly attendance trend line chart"
            >
              <line
                x1="20"
                y1="30"
                x2="380"
                y2="30"
                stroke="#262636"
                strokeDasharray="4 4"
              />
              <line
                x1="20"
                y1="80"
                x2="380"
                y2="80"
                stroke="#262636"
                strokeDasharray="4 4"
              />
              <line
                x1="20"
                y1="130"
                x2="380"
                y2="130"
                stroke="#262636"
                strokeDasharray="4 4"
              />
              <polyline
                fill="none"
                stroke="#22F57A"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={weeklyTrend.map((p) => `${p.x},${p.y}`).join(' ')}
              />
              {weeklyTrend.map((point, idx) => {
                const isLast = idx === weeklyTrend.length - 1;
                const isHovered = hoveredPoint === point.week;
                return (
                  <g
                    key={point.week}
                    onMouseEnter={() => setHoveredPoint(point.week)}
                    onMouseLeave={() => setHoveredPoint(null)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r={14}
                      fill="transparent"
                    />
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r={isHovered ? 6.5 : isLast ? 5.5 : 4}
                      fill="#22F57A"
                    />
                  </g>
                );
              })}
            </svg>
          </article>
        </div>

        {/* GitHub-Style Contribution Heatmap */}
        <article className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-title text-title-lg text-on-surface">
                Cohort Attendance Heatmap
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                {activeCellObj
                  ? `${activeCellObj.date} • ${activeCellObj.checkIns} check-ins & submissions`
                  : 'Daily check-ins and problem-solving intensity across the past 36 days.'}
              </p>
            </div>
            <div className="flex items-center gap-2 font-code text-label-sm text-on-surface-variant">
              <span>Less</span>
              <span className="w-3.5 h-3.5 rounded-sm bg-surface-container-high" />
              <span className="w-3.5 h-3.5 rounded-sm bg-primary-container" />
              <span className="w-3.5 h-3.5 rounded-sm bg-primary" />
              <span>More</span>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-1.5 overflow-x-auto py-1">
            {heatmapCells.map((cell, idx) => (
              <div
                key={cell.date}
                onMouseEnter={() => setHoveredCellIdx(idx)}
                onMouseLeave={() => setHoveredCellIdx(null)}
                title={`${cell.date}: ${cell.checkIns} check-ins`}
                className={`h-5 rounded-sm transition-transform hover:scale-105 cursor-pointer ${
                  cell.intensity === 2
                    ? 'bg-primary'
                    : cell.intensity === 1
                    ? 'bg-primary-container'
                    : 'bg-surface-container-high'
                }`}
              />
            ))}
          </div>
        </article>

        {/* Sortable Students Table */}
        <section
          id="students-table"
          className="bg-surface-container border border-outline-variant rounded-lg overflow-hidden"
        >
          <div className="p-5 border-b border-outline-variant flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-col gap-0.5">
              <h2 className="font-title text-title-lg text-on-surface">
                Student Attendance &amp; Progress Roster
              </h2>
              <span className="font-code text-code-sm text-on-surface-variant">
                Sorted by {SORT_LABELS[sortKey]} • {sortedRoster.length} shown
              </span>
            </div>
            <label className="relative flex items-center">
              <Search
                className="w-4 h-4 text-on-surface-variant absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student or ID..."
                className="pl-9 pr-3 py-2 rounded-[8px] bg-surface-container-low border border-outline-variant text-on-surface font-code text-code-sm placeholder:text-on-surface-variant focus:border-primary focus:outline-none w-60"
              />
            </label>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-high border-b border-outline-variant">
                <tr>
                  {(
                    [
                      'name',
                      'id',
                      'solved',
                      'attendancePct',
                      'streak',
                      'status',
                    ] as RosterSortKey[]
                  ).map((key) => (
                    <th
                      key={key}
                      scope="col"
                      className="px-5 py-3.5 font-label text-label-md text-on-surface-variant"
                    >
                      <button
                        type="button"
                        onClick={() => handleSort(key)}
                        className={`inline-flex items-center gap-1.5 hover:text-on-surface transition-colors cursor-pointer ${
                          sortKey === key ? 'text-on-surface' : ''
                        }`}
                      >
                        <span>{SORT_LABELS[key]}</span>
                        <ArrowUpDown className="w-3.5 h-3.5 opacity-60" />
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {sortedRoster.map((student) => {
                  const pctColor =
                    student.status === 'Active'
                      ? 'text-on-surface'
                      : student.status === 'At risk'
                      ? 'text-warning'
                      : 'text-error';
                  const streakColor =
                    student.status === 'Active'
                      ? 'text-primary'
                      : 'text-on-surface-variant';
                  const badgeClass =
                    student.status === 'Active'
                      ? 'bg-primary-container text-on-primary-container'
                      : student.status === 'At risk'
                      ? 'bg-warning-container text-on-warning-container'
                      : 'bg-error-container text-on-error-container';

                  return (
                    <tr
                      key={student.id}
                      className="hover:bg-surface-container-high transition-colors"
                    >
                      <td className="px-5 py-4 font-title text-title-md text-on-surface">
                        {student.name}
                      </td>
                      <td className="px-5 py-4 font-code text-code-sm text-on-surface-variant tabular-nums">
                        {student.id}
                      </td>
                      <td className="px-5 py-4 font-code text-code-md text-primary tabular-nums whitespace-nowrap">
                        {student.solved} / {problems.length}
                      </td>
                      <td
                        className={`px-5 py-4 font-code text-code-md tabular-nums ${pctColor}`}
                      >
                        {student.attendancePct}%
                      </td>
                      <td
                        className={`px-5 py-4 font-code text-code-md tabular-nums ${streakColor}`}
                      >
                        {student.streak}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`px-2.5 py-1 rounded-full font-code text-label-sm whitespace-nowrap ${badgeClass}`}
                        >
                          {student.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
