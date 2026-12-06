'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Code2,
  Database,
  Flame,
  MapPin,
  ScanQrCode,
  Terminal,
  Trophy,
  Users,
} from 'lucide-react';
import { CURRICULUM_WEEKS, FAQ_ITEMS } from '@/lib/bootcamp-data';
import { useBootcamp } from '@/lib/bootcamp-store';
import { PublicHeader } from './PublicHeader';
import { PublicFooter } from './PublicFooter';
import { Hero3DBackground } from './Hero3DBackground';

export function LandingView() {
  const { leaderboard, sessionMetrics, problems } = useBootcamp();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const topFive = leaderboard.slice(0, 5);
  const totalStudents = leaderboard.length;
  const totalSessions = sessionMetrics.length;
  const totalSolved = leaderboard.reduce((sum, s) => sum + (s.solved || 0), 0);
  const totalProblems = problems.length;

  const cardMouseX = useMotionValue(0);
  const cardMouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(cardMouseY, [-0.5, 0.5], [6, -6]), {
    stiffness: 180,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(cardMouseX, [-0.5, 0.5], [-7, 7]), {
    stiffness: 180,
    damping: 22,
  });

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    cardMouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    cardMouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleCardPointerLeave = () => {
    cardMouseX.set(0);
    cardMouseY.set(0);
  };

  return (
    <div className="min-h-screen flex flex-col bg-dot-grid">
      <PublicHeader activePage="home" />

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="hero-glow border-b border-outline-variant">
          <Hero3DBackground variant="hero" />
          <div className="relative z-10 max-w-6xl mx-auto px-gutter-lg py-16 md:py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.2, 0, 0, 1] }}
              className="lg:col-span-7 flex flex-col gap-gutter-lg"
            >
              <div className="flex flex-wrap items-center gap-4">
                <Image
                  src="/csec-logo.png"
                  alt="CSEC ASTU"
                  width={108}
                  height={72}
                  priority
                  className="h-16 w-auto object-contain shrink-0 drop-shadow-[0_0_16px_rgba(34,245,122,0.22)]"
                />
                <div className="flex flex-col border-l border-outline-variant pl-4">
                  <span className="font-code text-code-sm md:text-code-md text-primary uppercase tracking-wider">
                    Competitive Programming
                  </span>
                  <span className="font-title text-title-md text-on-surface-variant">
                    Bootcamp Portal
                  </span>
                </div>
              </div>

              <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-surface-container border border-outline-variant">
                <span
                  className="w-2 h-2 rounded-full bg-primary shrink-0"
                  aria-hidden="true"
                />
                <span className="font-code text-code-sm text-on-surface-variant">
                  Adama Science &amp; Technology University • 4-Week Cohort
                </span>
              </div>

              <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
                Think in algorithms.
                <br />
                Compete like a pro
                <span className="font-code text-primary cursor-blink">_</span>
              </h1>

              <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
                A hands-on competitive programming bootcamp by CSEC ASTU,
                training ASTU students from their first algorithm to
                contest-ready problem solving.
              </p>

              <div className="flex flex-wrap items-center gap-gutter-md pt-2">
                <Link
                  href="/check-in"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[8px] bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change ease-out hover:bg-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <ScanQrCode className="w-[18px] h-[18px]" aria-hidden="true" />
                  <span>Check In to Today&apos;s Session</span>
                </Link>

                <a
                  href="#curriculum"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[8px] bg-surface-container-high text-on-surface border border-outline-variant font-label text-label-lg transition-colors duration-state-change ease-out hover:border-secondary hover:text-on-secondary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
                >
                  <span>View Curriculum</span>
                </a>
              </div>
            </motion.div>

            {/* Stylized C++ Code Editor Window */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08, ease: [0.2, 0, 0, 1] }}
              className="lg:col-span-5"
              style={{ perspective: 1100 }}
              onPointerMove={handleCardPointerMove}
              onPointerLeave={handleCardPointerLeave}
            >
              <motion.div
                style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
                className="bg-surface-container/95 backdrop-blur-sm border border-outline-variant rounded-lg overflow-hidden shadow-[0_20px_60px_-15px_rgba(0,0,0,0.7),0_0_32px_-12px_rgba(34,245,122,0.18)] transition-colors duration-200 hover:border-primary/40"
              >
                <div className="px-4 py-3 bg-surface-container-high border-b border-outline-variant flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full bg-outline shrink-0"
                      aria-hidden="true"
                    />
                    <span
                      className="w-2.5 h-2.5 rounded-full bg-outline shrink-0"
                      aria-hidden="true"
                    />
                    <span
                      className="w-2.5 h-2.5 rounded-full bg-outline shrink-0"
                      aria-hidden="true"
                    />
                    <span className="ml-2 font-code text-code-sm text-on-surface-variant truncate">
                      bfs_shortest_path.cpp
                    </span>
                  </div>
                  <span
                    role="status"
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container text-on-primary-container border border-primary font-code text-code-sm shrink-0"
                  >
                    <CheckCircle2
                      className="w-3.5 h-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>ACCEPTED</span>
                  </span>
                </div>

                <pre className="p-5 font-code text-code-sm text-on-surface overflow-x-auto leading-relaxed">
                  <code>
                    <span className="text-on-surface-variant">#include</span>{' '}
                    <span className="text-primary">&lt;bits/stdc++.h&gt;</span>
                    {'\n'}
                    <span className="text-on-surface-variant">
                      using namespace
                    </span>{' '}
                    std;{'\n\n'}
                    <span className="text-on-surface-variant">
                      {'// Time: O(V + E) • EtCPC Practice'}
                    </span>
                    {'\n'}
                    <span className="text-on-surface-variant">int</span> main(){' '}
                    {'{\n'}
                    {'    ios::sync_with_stdio(false);\n'}
                    {'    cin.tie(nullptr);\n\n'}
                    {'    '}
                    <span className="text-on-surface-variant">int</span> n, m;
                    cin &gt;&gt; n &gt;&gt; m;{'\n'}
                    {'    vector<'}
                    <span className="text-on-surface-variant">int</span>
                    {'> dist(n + 1, -1);\n'}
                    {'    queue<'}
                    <span className="text-on-surface-variant">int</span>
                    {'> q;\n'}
                    {'    dist[1] = 0; q.push(1);\n\n'}
                    {'    cout << '}
                    <span className="text-primary">
                      &quot;AC in 14ms\n&quot;
                    </span>
                    {';\n}'}
                  </code>
                </pre>

                <div className="px-5 py-3 bg-surface-container-low border-t border-outline-variant flex items-center justify-between font-code text-code-sm text-on-surface-variant tabular-nums">
                  <span>Runtime: 14 ms</span>
                  <span>Memory: 2.4 MB</span>
                  <span className="text-primary">O(V + E)</span>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Stats Strip */}
        <section className="border-b border-outline-variant bg-surface-container-low">
          <div className="max-w-6xl mx-auto px-gutter-lg py-10 grid grid-cols-2 md:grid-cols-4 gap-gutter-lg">
            <div className="flex flex-col gap-1">
              <span className="font-code text-headline-lg-mobile md:text-headline-lg text-primary tabular-nums">
                {totalStudents}
              </span>
              <span className="font-body text-body-md text-on-surface-variant">
                ASTU students enrolled
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-code text-headline-lg-mobile md:text-headline-lg text-on-surface tabular-nums">
                {totalSessions}
              </span>
              <span className="font-body text-body-md text-on-surface-variant">
                Bootcamp sessions
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-code text-headline-lg-mobile md:text-headline-lg text-on-surface tabular-nums">
                {totalSolved.toLocaleString()}
              </span>
              <span className="font-body text-body-md text-on-surface-variant">
                Judge problems solved
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-code text-headline-lg-mobile md:text-headline-lg text-on-surface tabular-nums">
                {totalProblems}
              </span>
              <span className="font-body text-body-md text-on-surface-variant">
                Practice sheet problems
              </span>
            </div>
          </div>
        </section>

        {/* About Section */}
        <section
          id="about"
          className="max-w-6xl mx-auto px-gutter-lg py-16 md:py-section flex flex-col gap-gutter-xl"
        >
          <div className="flex flex-col gap-gutter-sm max-w-2xl">
            <span className="font-code text-code-sm text-primary">
              &gt; cat about_bootcamp.md
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
              Built by CSEC ASTU for every problem solver on campus
            </h2>
            <p className="font-body text-body-lg text-on-surface-variant text-pretty">
              Whether you are writing your first loop in C++ or targeting a
              medal at the Ethiopian Collegiate Programming Contest (EtCPC), our
              structured track turns theory into speed under pressure.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            <article className="bg-surface-container border border-outline-variant rounded-lg p-6 h-full flex flex-col gap-3">
              <header className="flex items-center justify-between gap-3">
                <Code2 className="w-6 h-6 text-primary" aria-hidden="true" />
                <span className="font-code text-label-sm text-on-surface-variant">
                  01 // FUNDAMENTALS
                </span>
              </header>
              <h3 className="font-title text-title-lg text-on-surface">
                First Algorithm to Contest Ready
              </h3>
              <p className="font-body text-body-md text-on-surface-variant">
                Start with complexity analysis and STL containers, then progress
                systematically into graphs, dynamic programming, and segment
                trees.
              </p>
            </article>

            <article className="bg-surface-container border border-outline-variant rounded-lg p-6 h-full flex flex-col gap-3">
              <header className="flex items-center justify-between gap-3">
                <Users className="w-6 h-6 text-primary" aria-hidden="true" />
                <span className="font-code text-label-sm text-on-surface-variant">
                  02 // ALL LEVELS
                </span>
              </header>
              <h3 className="font-title text-title-lg text-on-surface">
                Open to All ASTU Students
              </h3>
              <p className="font-body text-body-md text-on-surface-variant">
                First-year freshmen and senior CSE/SE majors collaborate in
                peer-mentored pods with weekly live debugging and editorial
                walkthroughs.
              </p>
            </article>

            <article className="bg-surface-container border border-outline-variant rounded-lg p-6 h-full flex flex-col gap-3">
              <header className="flex items-center justify-between gap-3">
                <Trophy className="w-6 h-6 text-primary" aria-hidden="true" />
                <span className="font-code text-label-sm text-on-surface-variant">
                  03 // ICPC &amp; CAREERS
                </span>
              </header>
              <h3 className="font-title text-title-lg text-on-surface">
                EtCPC &amp; Technical Interviews
              </h3>
              <p className="font-body text-body-md text-on-surface-variant">
                Sharpens algorithmic intuition for ICPC-style regional contests
                and global software engineering interviews.
              </p>
            </article>
          </div>
        </section>

        {/* Curriculum Roadmap */}
        <section
          id="curriculum"
          className="border-t border-outline-variant bg-surface-container-low"
        >
          <div className="max-w-6xl mx-auto px-gutter-lg py-16 md:py-section flex flex-col gap-gutter-xl">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <span className="font-code text-code-sm text-primary">
                &gt; ./roadmap --weeks=4
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                4-Week Algorithmic Curriculum
              </h2>
              <p className="font-body text-body-lg text-on-surface-variant">
                Each week pairs a 90-minute interactive lecture with a curated
                6-problem Codeforces mashup.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              {CURRICULUM_WEEKS.map((week) => (
                <div
                  key={week.code}
                  className="bg-surface-container border border-outline-variant rounded-lg p-5 flex items-center justify-between gap-4 hover:border-outline transition-colors duration-state-change"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="font-code text-code-md text-primary tabular-nums shrink-0">
                      {week.code}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-title text-title-md text-on-surface">
                        {week.title}
                      </h3>
                      <p className="font-body text-body-md text-on-surface-variant">
                        {week.topics}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full font-code text-label-sm whitespace-nowrap shrink-0 ${week.level === 'Contest Pro'
                      ? 'bg-primary-container text-on-primary-container'
                      : 'bg-surface-container-high border border-outline-variant text-on-surface-variant'
                      }`}
                  >
                    {week.level}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Weekly Schedule & Leaderboard Preview */}
        <section
          id="schedule"
          className="max-w-6xl mx-auto px-gutter-lg py-16 md:py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl"
        >
          {/* Weekly Schedule */}
          <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-2">
              <span className="font-code text-code-sm text-primary">
                &gt; cron --weekly
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                Weekly Schedule
              </h2>
            </div>

            <div className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-5">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-outline-variant">
                <div>
                  <p className="font-title text-title-md text-on-surface">
                    Saturday Lecture &amp; Practice
                  </p>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Concept walkthrough + guided problem solving
                  </p>
                </div>
                <span className="font-code text-code-sm text-primary tabular-nums whitespace-nowrap">
                  8:00 – 10:00 LT
                </span>
              </div>

              <div className="flex items-start justify-between gap-4 pb-4 border-b border-outline-variant">
                <div>
                  <p className="font-title text-title-md text-on-surface">
                    Sunday Practice &amp; Lab Session
                  </p>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Hands-on coding, live debugging &amp; upsolving
                  </p>
                </div>
                <span className="font-code text-code-sm text-primary tabular-nums whitespace-nowrap">
                  8:00 – 10:00 LT
                </span>
              </div>

              <div className="flex items-center gap-3 text-on-surface-variant">
                <MapPin className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span className="font-body text-body-md">
                  ASTU Main Campus • Block 508, CS Lab 10
                </span>
              </div>
            </div>
          </div>

          {/* Leaderboard Preview */}
          <div
            id="leaderboard"
            className="lg:col-span-7 flex flex-col gap-gutter-lg"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex flex-col gap-2">
                <span className="font-code text-code-sm text-primary">
                  &gt; top --limit=5
                </span>
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                  Top Streak Leaders
                </h2>
              </div>
              <Link
                href="/leaderboard"
                className="inline-flex items-center gap-1 font-label text-label-lg text-primary hover:underline whitespace-nowrap"
              >
                <span>View full leaderboard</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="bg-surface-container border border-outline-variant rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-surface-container-high border-b border-outline-variant">
                    <tr>
                      <th
                        scope="col"
                        className="px-5 py-3 font-label text-label-md text-on-surface-variant"
                      >
                        Rank
                      </th>
                      <th
                        scope="col"
                        className="px-5 py-3 font-label text-label-md text-on-surface-variant"
                      >
                        Name
                      </th>
                      <th
                        scope="col"
                        className="px-5 py-3 font-label text-label-md text-on-surface-variant"
                      >
                        Solved
                      </th>
                      <th
                        scope="col"
                        className="px-5 py-3 font-label text-label-md text-on-surface-variant"
                      >
                        Streak
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {topFive.map((student, index) => {
                      const isFirst = index === 0;
                      const rankLabel = `#${String(index + 1).padStart(2, '0')}`;
                      return (
                        <tr
                          key={student.id}
                          className="hover:bg-surface-container-high transition-colors duration-state-change"
                        >
                          <td
                            className={`px-5 py-3.5 font-code text-code-md tabular-nums ${isFirst ? 'text-primary' : 'text-on-surface'
                              }`}
                          >
                            {rankLabel}
                          </td>
                          <td
                            className={`px-5 py-3.5 font-code text-code-md ${isFirst ? 'text-primary' : 'text-on-surface'
                              }`}
                          >
                            {student.name || student.handle}
                          </td>
                          <td className="px-5 py-3.5 font-code text-code-md text-on-surface tabular-nums">
                            {student.solved}
                          </td>
                          <td className="px-5 py-3.5 font-code text-code-md text-primary tabular-nums">
                            <span className="inline-flex items-center gap-1">
                              <Flame
                                className="w-4 h-4 text-primary fill-primary"
                                aria-hidden="true"
                              />
                              {student.longestStreak}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* Resources Section */}
        <section className="border-t border-outline-variant bg-surface-container-low">
          <div className="max-w-6xl mx-auto px-gutter-lg py-16 md:py-section flex flex-col gap-gutter-xl">
            <div className="flex flex-col gap-2">
              <span className="font-code text-code-sm text-primary">
                &gt; ls /resources
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                Practice &amp; Handbooks
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
              <a
                href="https://codeforces.com"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-surface-container border border-outline-variant rounded-lg p-5 h-full flex flex-col gap-2 hover:border-primary transition-colors duration-state-change"
              >
                <Terminal className="w-6 h-6 text-primary" aria-hidden="true" />
                <h3 className="font-title text-title-md text-on-surface">
                  Codeforces ASTU
                </h3>
                <p className="font-body text-body-md text-on-surface-variant">
                  Official club group for weekly mashups and Div 2/3 ladders.
                </p>
              </a>
              <a
                href="https://cses.fi/problemset/"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-surface-container border border-outline-variant rounded-lg p-5 h-full flex flex-col gap-2 hover:border-primary transition-colors duration-state-change"
              >
                <Database className="w-6 h-6 text-primary" aria-hidden="true" />
                <h3 className="font-title text-title-md text-on-surface">
                  CSES Problem Set
                </h3>
                <p className="font-body text-body-md text-on-surface-variant">
                  300 classic algorithmic tasks covering DP, graphs, and trees.
                </p>
              </a>
              <a
                href="https://cp-algorithms.com"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-surface-container border border-outline-variant rounded-lg p-5 h-full flex flex-col gap-2 hover:border-primary transition-colors duration-state-change"
              >
                <BookOpen className="w-6 h-6 text-primary" aria-hidden="true" />
                <h3 className="font-title text-title-md text-on-surface">
                  CP-Algorithms
                </h3>
                <p className="font-body text-body-md text-on-surface-variant">
                  Reference implementations and complexity proofs in C++.
                </p>
              </a>
              <a
                href="https://icpc.global"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-surface-container border border-outline-variant rounded-lg p-5 h-full flex flex-col gap-2 hover:border-primary transition-colors duration-state-change"
              >
                <Award className="w-6 h-6 text-primary" aria-hidden="true" />
                <h3 className="font-title text-title-md text-on-surface">
                  EtCPC Archive
                </h3>
                <p className="font-body text-body-md text-on-surface-variant">
                  Past Ethiopian Collegiate Programming Contest problem sets.
                </p>
              </a>
            </div>
          </div>
        </section>

        {/* FAQ Accordion */}
        <section
          id="faq"
          className="max-w-4xl mx-auto px-gutter-lg py-16 md:py-section flex flex-col gap-gutter-xl"
        >
          <div className="flex flex-col gap-2">
            <span className="font-code text-code-sm text-primary">
              &gt; man faq
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="flex flex-col gap-gutter-md">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={item.question}
                  className="bg-surface-container border border-outline-variant rounded-lg p-5"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left cursor-pointer font-title text-title-md text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-on-surface-variant shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-primary' : ''
                        }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-3 font-body text-body-md text-on-surface-variant">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <PublicFooter showAdminLink />
    </div>
  );
}
