export interface CurriculumWeek {
  code: string;
  title: string;
  topics: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Contest Pro';
}

export interface StudentRecord {
  id: string;
  name: string;
  email?: string;
  handle: string;
  solved: number;
  attendancePct: number;
  streak: number;
  longestStreak: number;
  badge: string;
  status: 'Active' | 'At risk' | 'Inactive';
}

/**
 * Computes a unified bootcamp leaderboard score combining:
 * - Attendance consistency (1 pt per %)
 * - Longest attendance streak (10 pts per consecutive session)
 * - Mashup problems solved (5 pts per problem)
 */
export function computeLeaderboardScore(student: StudentRecord): number {
  const attendance = Number(student.attendancePct) || 0;
  const streak = Number(student.longestStreak || student.streak) || 0;
  const solved = Number(student.solved) || 0;
  return Math.round(attendance + streak * 10 + solved * 5);
}

/**
 * Sorts students descending by leaderboard score with deterministic tie-breakers.
 */
export function sortLeaderboard(students: StudentRecord[]): StudentRecord[] {
  return [...students].sort((a, b) => {
    const scoreDiff = computeLeaderboardScore(b) - computeLeaderboardScore(a);
    if (scoreDiff !== 0) return scoreDiff;

    const solvedDiff = b.solved - a.solved;
    if (solvedDiff !== 0) return solvedDiff;

    const attDiff = b.attendancePct - a.attendancePct;
    if (attDiff !== 0) return attDiff;

    const streakDiff = b.longestStreak - a.longestStreak;
    if (streakDiff !== 0) return streakDiff;

    return (a.name || a.handle).localeCompare(b.name || b.handle);
  });
}

export interface CheckInEntry {
  id: string;
  studentId: string;
  studentName: string;
  timestamp: string; // e.g. "14:04:18"
  sessionId: string;
  isNew?: boolean;
}

export interface ProblemRecord {
  id: string;
  week: string;
  title: string;
  platform: string;
  url: string;
  difficulty: string;
  createdAt?: string;
}

export interface SubmissionRecord {
  studentId: string;
  problemId: string;
  submissionUrl: string;
  dateEat: string;
  status: string;
}

export const INITIAL_PROBLEMS: ProblemRecord[] = [
  {
    id: 'p-w1-01',
    week: 'WEEK 1',
    title: 'Watermelon',
    platform: 'Codeforces',
    url: 'https://codeforces.com/problemset/problem/4/A',
    difficulty: 'Easy',
  },
  {
    id: 'p-w2-01',
    week: 'WEEK 2',
    title: 'Valid Palindrome',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/valid-palindrome/',
    difficulty: 'Easy',
  },
  {
    id: 'p-w3-01',
    week: 'WEEK 3',
    title: 'Two Sum',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/two-sum/',
    difficulty: 'Easy',
  },
  {
    id: 'p-w4-01',
    week: 'WEEK 4',
    title: 'Container With Most Water',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/container-with-most-water/',
    difficulty: 'Medium',
  },
];

export interface SessionState {
  id: string;
  weekLabel: string;
  sessionNumber: number;
  topic: string;
  dateLabel: string;
  dateIso: string;
  duration: string;
  location: string;
  startedAt: string;
  code: string;
  isActive: boolean;
  capacity: number;
  basePresentCount: number;
  rotationInterval: number; // seconds
}

export interface SessionBarMetric {
  code: string;
  topic: string;
  rate: number;
  present: number;
  capacity: number;
  highlight?: 'primary' | 'container' | 'muted';
}

export interface WeeklyTrendPoint {
  week: string;
  rate: number;
  x: number;
  y: number;
}

export interface HeatmapCell {
  date: string;
  intensity: 0 | 1 | 2; // 0 = high surface, 1 = primary-container, 2 = primary
  checkIns: number;
}

export const CURRICULUM_WEEKS: CurriculumWeek[] = [
  {
    code: 'W01',
    title: 'Inputs, Outputs & Lists',
    topics: 'Standard I/O, formatting, loops, and list operations',
    level: 'Beginner',
  },
  {
    code: 'W02',
    title: 'Strings & Grids',
    topics: 'String manipulation, parsing, and 2D grid traversal',
    level: 'Beginner',
  },
  {
    code: 'W03',
    title: 'Sets & Dictionaries',
    topics: 'Hash sets, frequency maps, fast lookups, and deduplication',
    level: 'Intermediate',
  },
  {
    code: 'W04',
    title: 'Two Pointers',
    topics: 'Opposite-ends pointers, same-direction scans, and sliding windows',
    level: 'Intermediate',
  },
];

export const INITIAL_LEADERBOARD_STUDENTS: StudentRecord[] = [
  {
    id: 'UGR/23104/13',
    name: 'Abebe Kebede',
    handle: 'abebe_dp',
    solved: 142,
    attendancePct: 98,
    streak: 12,
    longestStreak: 12,
    badge: 'EtCPC Finalist',
    status: 'Active',
  },
  {
    id: 'UGR/25412/14',
    name: 'Dawit Mekonnen',
    handle: 'dawit_graphs',
    solved: 129,
    attendancePct: 96,
    streak: 7,
    longestStreak: 11,
    badge: 'Graph Master',
    status: 'Active',
  },
  {
    id: 'UGR/24891/14',
    name: 'Tigist Hailu',
    handle: 'tigist_ac',
    solved: 118,
    attendancePct: 94,
    streak: 10,
    longestStreak: 10,
    badge: '10-Streak',
    status: 'Active',
  },
  {
    id: 'UGR/24118/14',
    name: 'Bekele Girma',
    handle: 'bekele_stl',
    solved: 104,
    attendancePct: 91,
    streak: 9,
    longestStreak: 9,
    badge: 'Binary Search Pro',
    status: 'Active',
  },
  {
    id: 'UGR/26019/15',
    name: 'Hana Tadesse',
    handle: 'hana_binary',
    solved: 91,
    attendancePct: 88,
    streak: 8,
    longestStreak: 8,
    badge: 'Clean Code',
    status: 'Active',
  },
  {
    id: 'UGR/26308/15',
    name: 'Samuel Tesfaye',
    handle: 'samuel_cpp',
    solved: 74,
    attendancePct: 82,
    streak: 5,
    longestStreak: 5,
    badge: 'Rising Star',
    status: 'Active',
  },
];

export const INITIAL_ANALYTICS_ROSTER: StudentRecord[] = [
  {
    id: 'UGR/23104/13',
    name: 'Abebe Kebede',
    handle: 'abebe_dp',
    solved: 142,
    attendancePct: 98,
    streak: 12,
    longestStreak: 12,
    badge: 'EtCPC Finalist',
    status: 'Active',
  },
  {
    id: 'UGR/25412/14',
    name: 'Dawit Mekonnen',
    handle: 'dawit_graphs',
    solved: 129,
    attendancePct: 92,
    streak: 7,
    longestStreak: 11,
    badge: 'Graph Master',
    status: 'Active',
  },
  {
    id: 'UGR/26308/15',
    name: 'Samuel Tesfaye',
    handle: 'samuel_cpp',
    solved: 58,
    attendancePct: 64,
    streak: 1,
    longestStreak: 5,
    badge: 'Rising Star',
    status: 'At risk',
  },
  {
    id: 'UGR/24552/14',
    name: 'Meron Alemu',
    handle: 'meron_algo',
    solved: 24,
    attendancePct: 33,
    streak: 0,
    longestStreak: 2,
    badge: 'Cohort Member',
    status: 'Inactive',
  },
];

export const INITIAL_CHECK_IN_FEED: CheckInEntry[] = [
  {
    id: 'seed-1',
    studentId: 'UGR/25412/14',
    studentName: 'Dawit Mekonnen',
    timestamp: '14:04:18',
    sessionId: 'S12',
    isNew: true,
  },
  {
    id: 'seed-2',
    studentId: 'UGR/24891/14',
    studentName: 'Tigist Hailu',
    timestamp: '14:03:54',
    sessionId: 'S12',
  },
  {
    id: 'seed-3',
    studentId: 'UGR/23104/13',
    studentName: 'Abebe Kebede',
    timestamp: '14:03:12',
    sessionId: 'S12',
  },
  {
    id: 'seed-4',
    studentId: 'UGR/26019/15',
    studentName: 'Hana Tadesse',
    timestamp: '14:02:40',
    sessionId: 'S12',
  },
  {
    id: 'seed-5',
    studentId: 'UGR/24118/14',
    studentName: 'Bekele Girma',
    timestamp: '14:01:55',
    sessionId: 'S12',
  },
];

export const INITIAL_SESSION: SessionState = {
  id: 'S12',
  weekLabel: 'WEEK 06',
  sessionNumber: 12,
  topic: 'Graph Traversal (BFS & DFS)',
  dateLabel: 'Dec 5, 2026',
  dateIso: '2026-12-05',
  duration: '90 min',
  location: 'Lab 10',
  startedAt: '14:00 EAT',
  code: '7K9M2X',
  isActive: true,
  capacity: 60,
  basePresentCount: 42,
  rotationInterval: 180,
};

export const SESSION_BAR_METRICS: SessionBarMetric[] = [
  {
    code: 'S07',
    topic: 'Sorting & Greedy',
    rate: 92,
    present: 55,
    capacity: 60,
    highlight: 'container',
  },
  {
    code: 'S08',
    topic: 'Greedy Mashup #4',
    rate: 88,
    present: 53,
    capacity: 60,
    highlight: 'container',
  },
  {
    code: 'S09',
    topic: 'Recursion & Backtracking',
    rate: 81,
    present: 49,
    capacity: 60,
    highlight: 'muted',
  },
  {
    code: 'S10',
    topic: 'Bitmask Subsets Lab',
    rate: 85,
    present: 51,
    capacity: 60,
    highlight: 'container',
  },
  {
    code: 'S11',
    topic: 'Intro to Graphs',
    rate: 79,
    present: 47,
    capacity: 60,
    highlight: 'muted',
  },
  {
    code: 'S12',
    topic: 'Graph Traversal (BFS & DFS)',
    rate: 86,
    present: 52,
    capacity: 60,
    highlight: 'primary',
  },
];

export const WEEKLY_TREND_POINTS: WeeklyTrendPoint[] = [
  { week: 'W01', rate: 88, x: 30, y: 45 },
  { week: 'W02', rate: 85, x: 100, y: 52 },
  { week: 'W03', rate: 78, x: 170, y: 68 },
  { week: 'W04', rate: 83, x: 240, y: 56 },
  { week: 'W05', rate: 80, x: 310, y: 64 },
  { week: 'W06', rate: 84.2, x: 370, y: 40 },
];

// Matches the exact 3x12 grid pattern from Analytics.html
const HEATMAP_PATTERN: Array<0 | 1 | 2> = [
  2, 1, 2, 0, 2, 2, 1, 2, 2, 1, 2, 2,
  1, 2, 1, 2, 0, 1, 2, 1, 2, 2, 1, 2,
  2, 2, 0, 1, 2, 2, 1, 2, 1, 2, 2, 2,
];

export const HEATMAP_CELLS: HeatmapCell[] = HEATMAP_PATTERN.map(
  (intensity, idx) => {
    const startDate = new Date(2026, 9, 26); // Oct 26, 2026
    const cellDate = new Date(startDate.getTime() + idx * 86400000);
    const label = cellDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
    const checkIns =
      intensity === 0 ? 12 + (idx % 6) : intensity === 1 ? 31 + (idx % 9) : 48 + (idx % 11);
    return { date: label, intensity, checkIns };
  }
);

export const FAQ_ITEMS = [
  {
    question: 'How do attendance rules and certificates work?',
    answer:
      'Students check in during each lab session using the 6-character rotating code shown on the projector. Maintaining 80%+ attendance and solving at least 3 problems per week qualifies you for the CSEC ASTU Bootcamp Certificate and EtCPC team selection.',
    defaultOpen: true,
  },
  {
    question: 'What are the prerequisites to join?',
    answer:
      'Basic familiarity with variables, loops, arrays, and functions in any language. First-year ASTU students who have completed Intro to Programming are ready for Week 1.',
    defaultOpen: false,
  },
  {
    question: 'Which programming languages are allowed?',
    answer:
      'Lectures and editorials use C++20 for STL speed and ICPC compatibility, but you are welcome to submit in Python 3 or Java on Codeforces and CSES.',
    defaultOpen: false,
  },
];

export const CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

export function generateSessionCode(): string {
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  }
  return code;
}

export function formatEatTime(date: Date = new Date()): string {
  return date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export function formatDateLabel(dateIso: string): string {
  const parts = dateIso.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return 'Dec 5, 2026';
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
