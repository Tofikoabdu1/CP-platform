'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpDown, Flame } from 'lucide-react';
import { computeLeaderboardScore } from '@/lib/bootcamp-data';
import { useBootcamp } from '@/lib/bootcamp-store';
import { PublicHeader } from './PublicHeader';
import { PublicFooter } from './PublicFooter';

type SortField =
  | 'rank'
  | 'name'
  | 'score'
  | 'solved'
  | 'attendancePct'
  | 'longestStreak';

export function LeaderboardView() {
  const { leaderboard } = useBootcamp();
  const [sortField, setSortField] = useState<SortField>('rank');
  const [sortAsc, setSortAsc] = useState(false);

  const rankedList = useMemo(
    () =>
      leaderboard.map((s, idx) => ({
        ...s,
        rank: idx + 1,
        score: computeLeaderboardScore(s),
      })),
    [leaderboard]
  );

  const first = rankedList[0];
  const second = rankedList[1];
  const third = rankedList[2];

  const sortedRows = useMemo(() => {
    const copy = [...rankedList];
    copy.sort((a, b) => {
      if (sortField === 'rank') {
        return sortAsc ? b.rank - a.rank : a.rank - b.rank;
      }
      if (sortField === 'name') {
        return sortAsc
          ? a.name.localeCompare(b.name)
          : b.name.localeCompare(a.name);
      }
      const diff = a[sortField] - b[sortField];
      return sortAsc ? diff : -diff;
    });
    return copy;
  }, [rankedList, sortAsc, sortField]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(field === 'name');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-dot-grid">
      <PublicHeader activePage="leaderboard" />

      <main className="flex-1 max-w-6xl w-full mx-auto px-gutter-lg py-12 flex flex-col gap-10">
        <div className="flex flex-col gap-2">
          <span className="font-code text-code-sm text-primary">
            &gt; leaderboard --cohort=fall-2026
          </span>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Bootcamp Standings
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant">
            Ranked by attendance consistency, longest streak, and solved mashup
            problems.
          </p>
          <span className="inline-flex self-start items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-container/70 border border-primary/50 font-code text-code-sm text-on-primary-container shadow-[0_0_18px_-6px_rgba(34,245,122,0.35)]">
            <span className="text-primary font-bold">score =</span>
            <span>attendance% + (streak × 10) + (solved × 5)</span>
          </span>
        </div>

        {/* Top 3 Podium Layout */}
        {first && second && third && (
          <section
            aria-label="Top 3 Podium"
            className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end"
          >
            {/* 2nd Place */}
            <motion.article
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: 0.06 }}
              className="order-2 md:order-1 bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-code text-headline-md text-on-surface-variant tabular-nums">
                  #02
                </span>
                <span className="px-2.5 py-1 rounded-full bg-surface-container-high border border-outline-variant text-on-surface-variant font-code text-label-sm">
                  {second.badge}
                </span>
              </div>
              <div>
                <h2 className="font-code text-title-lg text-on-surface">
                  {second.name || second.handle}
                </h2>
                <p className="font-body text-body-md text-on-surface-variant">
                  {second.id} • {second.solved} solved
                </p>
              </div>
              <div className="pt-3 border-t border-outline-variant flex items-center justify-between font-code text-code-sm tabular-nums">
                <span className="text-on-surface">
                  {second.score} pts • {second.attendancePct}%
                </span>
                <span className="text-primary inline-flex items-center gap-1">
                  <Flame
                    className="w-4 h-4 text-primary fill-primary"
                    aria-hidden="true"
                  />
                  {second.longestStreak}
                </span>
              </div>
            </motion.article>

            {/* 1st Place (Highlighted Center) */}
            <motion.article
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28 }}
              className="order-1 md:order-2 bg-surface-container border border-primary rounded-lg p-7 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-code text-headline-lg-mobile text-primary tabular-nums">
                  #01
                </span>
                <span className="px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-code text-label-sm">
                  {first.badge}
                </span>
              </div>
              <div>
                <h2 className="font-code text-headline-md text-primary">
                  {first.name || first.handle}
                </h2>
                <p className="font-body text-body-md text-on-surface-variant">
                  {first.id} • {first.solved} solved
                </p>
              </div>
              <div className="pt-3 border-t border-outline-variant flex items-center justify-between font-code text-code-md tabular-nums">
                <span className="text-on-surface">
                  {first.score} pts • {first.attendancePct}%
                </span>
                <span className="text-primary inline-flex items-center gap-1">
                  <Flame
                    className="w-[18px] h-[18px] text-primary fill-primary"
                    aria-hidden="true"
                  />
                  {first.longestStreak}
                </span>
              </div>
            </motion.article>

            {/* 3rd Place */}
            <motion.article
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: 0.12 }}
              className="order-3 bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-code text-headline-md text-on-surface-variant tabular-nums">
                  #03
                </span>
                <span className="px-2.5 py-1 rounded-full bg-surface-container-high border border-outline-variant text-on-surface-variant font-code text-label-sm">
                  {third.badge}
                </span>
              </div>
              <div>
                <h2 className="font-code text-title-lg text-on-surface">
                  {third.name || third.handle}
                </h2>
                <p className="font-body text-body-md text-on-surface-variant">
                  {third.id} • {third.solved} solved
                </p>
              </div>
              <div className="pt-3 border-t border-outline-variant flex items-center justify-between font-code text-code-sm tabular-nums">
                <span className="text-on-surface">
                  {third.score} pts • {third.attendancePct}%
                </span>
                <span className="text-primary inline-flex items-center gap-1">
                  <Flame
                    className="w-4 h-4 text-primary fill-primary"
                    aria-hidden="true"
                  />
                  {third.longestStreak}
                </span>
              </div>
            </motion.article>
          </section>
        )}

        {/* Full Ranked Table */}
        <section className="bg-surface-container border border-outline-variant rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-high border-b border-outline-variant">
                <tr>
                  <th
                    scope="col"
                    className="px-5 py-3.5 font-label text-label-md text-on-surface-variant"
                  >
                    <button
                      type="button"
                      onClick={() => handleSort('rank')}
                      className="inline-flex items-center gap-1.5 hover:text-on-surface transition-colors cursor-pointer"
                    >
                      <span>Rank</span>
                      <ArrowUpDown className="w-3.5 h-3.5 opacity-60" />
                    </button>
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3.5 font-label text-label-md text-on-surface-variant"
                  >
                    <button
                      type="button"
                      onClick={() => handleSort('name')}
                      className="inline-flex items-center gap-1.5 hover:text-on-surface transition-colors cursor-pointer"
                    >
                      <span>Name</span>
                      <ArrowUpDown className="w-3.5 h-3.5 opacity-60" />
                    </button>
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3.5 font-label text-label-md text-on-surface-variant"
                  >
                    <button
                      type="button"
                      onClick={() => handleSort('score')}
                      className="inline-flex items-center gap-1.5 hover:text-on-surface transition-colors cursor-pointer"
                    >
                      <span>Score</span>
                      <ArrowUpDown className="w-3.5 h-3.5 opacity-60" />
                    </button>
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3.5 font-label text-label-md text-on-surface-variant"
                  >
                    <button
                      type="button"
                      onClick={() => handleSort('solved')}
                      className="inline-flex items-center gap-1.5 hover:text-on-surface transition-colors cursor-pointer"
                    >
                      <span>Solved</span>
                      <ArrowUpDown className="w-3.5 h-3.5 opacity-60" />
                    </button>
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3.5 font-label text-label-md text-on-surface-variant"
                  >
                    <button
                      type="button"
                      onClick={() => handleSort('attendancePct')}
                      className="inline-flex items-center gap-1.5 hover:text-on-surface transition-colors cursor-pointer"
                    >
                      <span>Attendance %</span>
                      <ArrowUpDown className="w-3.5 h-3.5 opacity-60" />
                    </button>
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3.5 font-label text-label-md text-on-surface-variant"
                  >
                    <button
                      type="button"
                      onClick={() => handleSort('longestStreak')}
                      className="inline-flex items-center gap-1.5 hover:text-on-surface transition-colors cursor-pointer"
                    >
                      <span>Longest Streak</span>
                      <ArrowUpDown className="w-3.5 h-3.5 opacity-60" />
                    </button>
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3.5 font-label text-label-md text-on-surface-variant"
                  >
                    Badges
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {sortedRows.map((student) => {
                  const isFirst = student.rank === 1;
                  return (
                    <tr
                      key={student.id}
                      className="hover:bg-surface-container-high transition-colors"
                    >
                      <td
                        className={`px-5 py-4 font-code text-code-md tabular-nums ${
                          isFirst ? 'text-primary' : 'text-on-surface'
                        }`}
                      >
                        #{String(student.rank).padStart(2, '0')}
                      </td>
                      <td
                        className={`px-5 py-4 font-code text-code-md ${
                          isFirst ? 'text-primary' : 'text-on-surface'
                        }`}
                      >
                        {student.name || student.handle}
                      </td>
                      <td className="px-5 py-4 font-code text-code-md text-on-surface tabular-nums">
                        {student.score} pts
                      </td>
                      <td className="px-5 py-4 font-code text-code-md text-primary tabular-nums">
                        {student.solved}
                      </td>
                      <td className="px-5 py-4 font-code text-code-md text-on-surface tabular-nums">
                        {student.attendancePct}%
                      </td>
                      <td className="px-5 py-4 font-code text-code-md text-primary tabular-nums whitespace-nowrap">
                        {student.longestStreak} sessions
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`px-2.5 py-1 rounded-full font-code text-label-sm whitespace-nowrap ${
                            isFirst
                              ? 'bg-primary-container text-on-primary-container'
                              : 'bg-surface-container-high border border-outline-variant text-on-surface-variant'
                          }`}
                        >
                          {student.badge}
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

      <PublicFooter showAdminLink={false} />
    </div>
  );
}
