'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  CheckInEntry,
  HEATMAP_CELLS,
  HeatmapCell,
  INITIAL_ANALYTICS_ROSTER,
  INITIAL_CHECK_IN_FEED,
  INITIAL_LEADERBOARD_STUDENTS,
  INITIAL_PROBLEMS,
  INITIAL_SESSION,
  ProblemRecord,
  SESSION_BAR_METRICS,
  SessionBarMetric,
  SessionState,
  StudentRecord,
  SubmissionRecord,
  WEEKLY_TREND_POINTS,
  WeeklyTrendPoint,
  formatDateLabel,
  formatEatTime,
  generateSessionCode,
  sortLeaderboard,
} from './bootcamp-data';

export type CheckInVerdictType = 'accepted' | 'wrong' | 'duplicate';

export interface CheckInVerdictResult {
  type: CheckInVerdictType;
  studentName: string;
  studentId: string;
  timestamp: string;
  streak: number;
  weekLabel: string;
  message?: string;
}

interface PersistedState {
  session: SessionState;
  feed: CheckInEntry[];
  leaderboard: StudentRecord[];
  roster: StudentRecord[];
  problems: ProblemRecord[];
  submissions: SubmissionRecord[];
  /** Student IDs submitted during the active interactive session */
  submittedIds: Record<string, string>; // studentId -> original timestamp
  extraCheckIns: number;
  isAdminAuthed: boolean;
  isMentorAuthed: boolean;
}

interface BootcampContextValue {
  session: SessionState;
  secondsRemaining: number;
  presentCount: number;
  totalCheckIns: number;
  feed: CheckInEntry[];
  leaderboard: StudentRecord[];
  roster: StudentRecord[];
  problems: ProblemRecord[];
  submissions: SubmissionRecord[];
  rejectedSubmissions: SubmissionRecord[];
  sessionMetrics: SessionBarMetric[];
  weeklyTrend: WeeklyTrendPoint[];
  heatmapCells: HeatmapCell[];
  isAdminAuthed: boolean;
  isMentorAuthed: boolean;
  isHydrated: boolean;
  lastVerdict: CheckInVerdictResult | null;
  authenticateAdmin: (passphrase: string) => boolean;
  logoutAdmin: () => void;
  authenticateMentor: (passphrase: string) => boolean;
  logoutMentor: () => void;
  startNewSession: (input: {
    weekLabel?: string;
    topic: string;
    dateIso: string;
    duration: string;
  }) => Promise<void>;
  toggleSessionActive: (active?: boolean) => void;
  rotateCodeNow: () => void;
  updateSettings: (settings: {
    rotationInterval: number;
    location: string;
    capacity: number;
  }) => void;
  submitCheckIn: (
    studentId: string,
    code: string,
    idToken?: string
  ) => Promise<CheckInVerdictResult>;
  submitProblemSolution: (
    problemId: string,
    submissionUrl: string,
    idToken: string
  ) => Promise<{ ok: boolean; message?: string; streak?: number }>;
  updateProblemSubmission: (
    problemId: string,
    submissionUrl: string,
    idToken: string
  ) => Promise<{ ok: boolean; message?: string }>;
  addProblem: (input: {
    week: string;
    title: string;
    platform: string;
    url: string;
    difficulty: string;
  }) => Promise<{ ok: boolean; message?: string }>;
  updateProblem: (input: {
    id: string;
    week: string;
    title: string;
    platform: string;
    url: string;
    difficulty: string;
  }) => Promise<{ ok: boolean; message?: string }>;
  deleteProblem: (id: string) => Promise<{ ok: boolean; message?: string }>;
  rejectSubmission: (
    studentId: string,
    problemId: string
  ) => Promise<{ ok: boolean; message?: string }>;
  refreshFromSheet: () => Promise<void>;
  isSheetSynced: boolean;
  resetDemoState: () => void;
}

const STORAGE_KEY = 'csec_astu_bootcamp_state_v1';
const ADMIN_PASSPHRASE =
  process.env.NEXT_PUBLIC_ADMIN_PASSPHRASE?.trim() || 'csec-astu-2026';
const MENTOR_PASSPHRASE =
  process.env.NEXT_PUBLIC_MENTOR_PASSPHRASE?.trim() || 'csec-mentor-2026';
const APPS_SCRIPT_URL =
  process.env.NEXT_PUBLIC_APPS_SCRIPT_URL?.trim() || '';

const DEFAULT_PERSISTED: PersistedState = {
  session: INITIAL_SESSION,
  feed: INITIAL_CHECK_IN_FEED,
  leaderboard: sortLeaderboard(INITIAL_LEADERBOARD_STUDENTS),
  roster: INITIAL_ANALYTICS_ROSTER,
  problems: INITIAL_PROBLEMS,
  submissions: [],
  submittedIds: {},
  extraCheckIns: 0,
  isAdminAuthed: false,
  isMentorAuthed: false,
};

const BootcampContext = createContext<BootcampContextValue | null>(null);

export function BootcampProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(DEFAULT_PERSISTED);
  // Start at 165s (2:45) to match Stitch design identically on initial render
  const [secondsRemaining, setSecondsRemaining] = useState<number>(165);
  const [lastVerdict, setLastVerdict] = useState<CheckInVerdictResult | null>(
    null
  );
  const [isSheetSynced, setIsSheetSynced] = useState(false);
  const [sheetTotalCheckIns, setSheetTotalCheckIns] = useState<number | null>(
    null
  );
  const [sessionMetrics, setSessionMetrics] =
    useState<SessionBarMetric[]>(SESSION_BAR_METRICS);
  const [weeklyTrend, setWeeklyTrend] =
    useState<WeeklyTrendPoint[]>(WEEKLY_TREND_POINTS);
  const [heatmapCells, setHeatmapCells] =
    useState<HeatmapCell[]>(HEATMAP_CELLS);
  const [rejectedSubmissions, setRejectedSubmissions] = useState<
    SubmissionRecord[]
  >([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const hydratedRef = useRef(false);

  const postToSheet = useCallback(async (payload: Record<string, unknown>) => {
    if (!APPS_SCRIPT_URL) return null;
    const res = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });
    return res.json();
  }, []);

  const refreshFromSheet = useCallback(async () => {
    if (!APPS_SCRIPT_URL) return;
    try {
      const res = await fetch(APPS_SCRIPT_URL, { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as {
        ok?: boolean;
        students?: StudentRecord[];
        session?: Partial<SessionState> | null;
        feed?: CheckInEntry[];
        problems?: ProblemRecord[];
        submissions?: SubmissionRecord[];
        rejectedSubmissions?: SubmissionRecord[];
        totalCheckIns?: number;
        sessionMetrics?: SessionBarMetric[];
        dailyActivity?: Record<string, number>;
      };
      if (!data.ok) return;

      if (Array.isArray(data.rejectedSubmissions)) {
        setRejectedSubmissions(data.rejectedSubmissions);
      }

      if (typeof data.totalCheckIns === 'number') {
        setSheetTotalCheckIns(data.totalCheckIns);
      } else if (Array.isArray(data.feed)) {
        setSheetTotalCheckIns(data.feed.length);
      }

      if (Array.isArray(data.sessionMetrics) && data.sessionMetrics.length > 0) {
        setSessionMetrics(data.sessionMetrics);
        const count = data.sessionMetrics.length;
        setWeeklyTrend(
          data.sessionMetrics.map((m, idx) => ({
            week: m.code,
            rate: m.rate,
            x: count === 1 ? 200 : Math.round(30 + (idx / (count - 1)) * 340),
            y: Math.round(130 - (Math.min(100, Math.max(0, m.rate)) / 100) * 100),
          }))
        );
      }

      if (data.dailyActivity || Array.isArray(data.submissions)) {
        const counts: Record<string, number> = { ...(data.dailyActivity || {}) };
        if (!data.dailyActivity && Array.isArray(data.submissions)) {
          for (const sub of data.submissions) {
            if (sub.dateEat) {
              counts[sub.dateEat] = (counts[sub.dateEat] || 0) + 1;
            }
          }
        }
        const cells: HeatmapCell[] = [];
        const now = new Date();
        for (let i = 35; i >= 0; i--) {
          const d = new Date(now.getTime() - i * 86400000);
          const iso = d.toISOString().slice(0, 10);
          const label = d.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
          });
          const c = counts[iso] || 0;
          cells.push({
            date: label,
            checkIns: c,
            intensity: c >= 5 ? 2 : c >= 1 ? 1 : 0,
          });
        }
        setHeatmapCells(cells);
      }

      setState((prev) => {
        const nextStudents =
          Array.isArray(data.students) && data.students.length > 0
            ? sortLeaderboard(data.students)
            : prev.leaderboard;
        const nextFeed = Array.isArray(data.feed) ? data.feed : prev.feed;
        const nextProblems = Array.isArray(data.problems)
          ? data.problems
          : prev.problems;
        const nextSubmissions = Array.isArray(data.submissions)
          ? data.submissions
          : prev.submissions;
        const nextSubmittedIds: Record<string, string> = {};
        for (const item of nextFeed) {
          if (item.studentId) {
            nextSubmittedIds[item.studentId.toUpperCase()] = item.timestamp;
          }
        }
        return {
          ...prev,
          leaderboard: nextStudents,
          roster: nextStudents,
          feed: nextFeed,
          problems: nextProblems,
          submissions: nextSubmissions,
          submittedIds: nextSubmittedIds,
          session: data.session
            ? {
                ...prev.session,
                ...data.session,
                startedAt: data.session.startedAt ?? prev.session.startedAt,
              }
            : prev.session,
        };
      });
      setIsSheetSynced(true);
    } catch {
      // Keep existing state if offline/unreachable
    }
  }, []);

  // Hydrate from localStorage on client mount
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          setState((prev) => ({
            session: parsed.session ?? prev.session,
            feed: parsed.feed ?? prev.feed,
            leaderboard: parsed.leaderboard
              ? sortLeaderboard(parsed.leaderboard)
              : prev.leaderboard,
            roster: parsed.roster ?? prev.roster,
            problems: parsed.problems ?? prev.problems,
            submissions: parsed.submissions ?? prev.submissions,
            submittedIds: parsed.submittedIds ?? prev.submittedIds,
            extraCheckIns:
              typeof parsed.extraCheckIns === 'number'
                ? parsed.extraCheckIns
                : prev.extraCheckIns,
            isAdminAuthed: Boolean(parsed.isAdminAuthed),
            isMentorAuthed: Boolean(parsed.isMentorAuthed),
          }));
        }
      } catch {
        // Ignore storage errors
      } finally {
        hydratedRef.current = true;
        setIsHydrated(true);
      }
    });

    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as PersistedState;
          setState(parsed);
        } catch {
          // Ignore malformed event
        }
      }
    };
    window.addEventListener('storage', handleStorage);

    if (APPS_SCRIPT_URL) {
      const initialFetch = window.setTimeout(() => {
        if (!cancelled) {
          void refreshFromSheet();
        }
      }, 0);
      const poll = window.setInterval(() => {
        if (document.visibilityState === 'visible') {
          void refreshFromSheet();
        }
      }, 8000);
      return () => {
        cancelled = true;
        window.removeEventListener('storage', handleStorage);
        window.clearTimeout(initialFetch);
        window.clearInterval(poll);
      };
    }

    return () => {
      cancelled = true;
      window.removeEventListener('storage', handleStorage);
    };
  }, [refreshFromSheet]);

  // Persist changes to localStorage
  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  // Live 1-second countdown timer that rotates the session code automatically
  const isActive = state.session.isActive;
  const rotationInterval = state.session.rotationInterval;

  useEffect(() => {
    if (!isActive) return;
    const canAutoRotate = !APPS_SCRIPT_URL || state.isAdminAuthed;
    const timer = window.setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          if (canAutoRotate) {
            const nextCode = generateSessionCode();
            setState((curr) => ({
              ...curr,
              session: {
                ...curr.session,
                code: nextCode,
              },
            }));
            if (APPS_SCRIPT_URL && state.isAdminAuthed) {
              void postToSheet({
                action: 'updateCode',
                code: nextCode,
                passphrase: ADMIN_PASSPHRASE,
              });
            }
          }
          return rotationInterval;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isActive, rotationInterval, state.isAdminAuthed, postToSheet]);

  const authenticateAdmin = useCallback((passphrase: string) => {
    const normalized = passphrase.trim();
    if (normalized.length > 0 && normalized === ADMIN_PASSPHRASE) {
      setState((curr) => ({ ...curr, isAdminAuthed: true }));
      return true;
    }
    return false;
  }, []);

  const logoutAdmin = useCallback(() => {
    setState((curr) => ({ ...curr, isAdminAuthed: false }));
  }, []);

  const authenticateMentor = useCallback((passphrase: string) => {
    const normalized = passphrase.trim();
    if (normalized.length > 0 && normalized === MENTOR_PASSPHRASE) {
      setState((curr) => ({ ...curr, isMentorAuthed: true }));
      return true;
    }
    return false;
  }, []);

  const logoutMentor = useCallback(() => {
    setState((curr) => ({ ...curr, isMentorAuthed: false }));
  }, []);

  const startNewSession = useCallback(
    async (input: {
      weekLabel?: string;
      topic: string;
      dateIso: string;
      duration: string;
    }) => {
      const trimmedTopic = input.topic.trim() || 'New Bootcamp Session';
      // Extract optional "Week XX: " prefix cleanly
      const weekMatch = trimmedTopic.match(/^week\s*0?(\d+)\s*[:\-–]\s*(.+)$/i);
      const nextWeekLabel = input.weekLabel
        ? input.weekLabel.trim().toUpperCase()
        : weekMatch
          ? `WEEK ${Number(weekMatch[1])}`
          : `WEEK ${Math.min(4, Math.ceil((state.session.sessionNumber + 1) / 2))}`;
      const cleanTopic = weekMatch ? weekMatch[2].trim() : trimmedTopic;
      const nextNum = state.session.sessionNumber + 1;
      const now = new Date();
      const startedAt = `${now.toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })} EAT`;
      const dateIso = input.dateIso || state.session.dateIso;
      const dateLabel = formatDateLabel(dateIso);
      const duration = input.duration.trim() || '90 min';
      const nextCode = generateSessionCode();

      setState((curr) => ({
        ...curr,
        session: {
          ...curr.session,
          id: `S${nextNum}`,
          weekLabel: nextWeekLabel,
          sessionNumber: nextNum,
          topic: cleanTopic,
          dateIso,
          dateLabel,
          duration,
          startedAt,
          code: nextCode,
          isActive: true,
          basePresentCount: 0,
        },
        feed: [],
        submittedIds: {},
      }));
      setSecondsRemaining(state.session.rotationInterval);

      if (APPS_SCRIPT_URL) {
        try {
          await postToSheet({
            action: 'startSession',
            passphrase: ADMIN_PASSPHRASE,
            weekLabel: nextWeekLabel,
            topic: cleanTopic,
            dateLabel,
            dateIso,
            duration,
            location: state.session.location,
            capacity: state.session.capacity,
            rotationInterval: state.session.rotationInterval,
            code: nextCode,
          });
          await refreshFromSheet();
        } catch {
          // Keep optimistic state if offline
        }
      }
    },
    [
      state.session.capacity,
      state.session.dateIso,
      state.session.location,
      state.session.rotationInterval,
      state.session.sessionNumber,
      postToSheet,
      refreshFromSheet,
    ]
  );

  const toggleSessionActive = useCallback(
    (active?: boolean) => {
      setState((curr) => {
        const nextActive =
          typeof active === 'boolean' ? active : !curr.session.isActive;
        if (APPS_SCRIPT_URL) {
          void postToSheet({
            action: 'toggleActive',
            isActive: nextActive,
            passphrase: ADMIN_PASSPHRASE,
          });
        }
        return {
          ...curr,
          session: {
            ...curr.session,
            isActive: nextActive,
          },
        };
      });
    },
    [postToSheet]
  );

  const rotateCodeNow = useCallback(() => {
    const nextCode = generateSessionCode();
    setState((curr) => ({
      ...curr,
      session: {
        ...curr.session,
        code: nextCode,
      },
    }));
    setSecondsRemaining(state.session.rotationInterval);
    if (APPS_SCRIPT_URL) {
      void postToSheet({
        action: 'updateCode',
        code: nextCode,
        passphrase: ADMIN_PASSPHRASE,
      });
    }
  }, [state.session.rotationInterval, postToSheet]);

  const updateSettings = useCallback(
    (settings: {
      rotationInterval: number;
      location: string;
      capacity: number;
    }) => {
      setState((curr) => ({
        ...curr,
        session: {
          ...curr.session,
          rotationInterval: settings.rotationInterval,
          location: settings.location.trim() || 'Lab 10',
          capacity: Math.max(10, settings.capacity),
        },
      }));
      setSecondsRemaining((prev) => Math.min(prev, settings.rotationInterval));
    },
    []
  );

  const submitCheckIn = useCallback(
    async (
      rawStudentId: string,
      rawCode: string,
      idToken?: string
    ): Promise<CheckInVerdictResult> => {
      const normalizedId = rawStudentId.trim().toUpperCase();
      const normalizedCode = rawCode.trim().toUpperCase();
      const nowTime = formatEatTime();

      if (APPS_SCRIPT_URL && idToken) {
        try {
          const res = (await postToSheet({
            action: 'checkin',
            idToken,
            code: normalizedCode,
          })) as {
            ok?: boolean;
            type?: string;
            studentName?: string;
            studentId?: string;
            timestamp?: string;
            streak?: number;
            weekLabel?: string;
            message?: string;
          } | null;

          if (res) {
            const verdictType: CheckInVerdictType =
              res.type === 'accepted'
                ? 'accepted'
                : res.type === 'duplicate'
                  ? 'duplicate'
                  : 'wrong';

            const result: CheckInVerdictResult = {
              type: verdictType,
              studentName: res.studentName || 'ASTU Student',
              studentId: res.studentId || normalizedId,
              timestamp: res.timestamp || nowTime,
              streak: typeof res.streak === 'number' ? res.streak : 0,
              weekLabel: res.weekLabel || state.session.weekLabel,
              message: res.message,
            };
            setLastVerdict(result);
            if (verdictType === 'accepted') {
              void refreshFromSheet();
            }
            return result;
          }
        } catch {
          const result: CheckInVerdictResult = {
            type: 'wrong',
            studentName: 'ASTU Student',
            studentId: normalizedId,
            timestamp: nowTime,
            streak: 0,
            weekLabel: state.session.weekLabel,
            message: 'Could not reach Google Sheets. Please try again.',
          };
          setLastVerdict(result);
          return result;
        }
      }

      const knownStudent =
        state.leaderboard.find((s) => s.id.toUpperCase() === normalizedId) ??
        state.roster.find((s) => s.id.toUpperCase() === normalizedId);

      const displayName = knownStudent
        ? knownStudent.name
        : `ASTU Student (${normalizedId.slice(-5)})`;

      // Validate active session & code
      if (!state.session.isActive || normalizedCode !== state.session.code) {
        const result: CheckInVerdictResult = {
          type: 'wrong',
          studentName: displayName,
          studentId: normalizedId,
          timestamp: nowTime,
          streak: knownStudent?.streak ?? 0,
          weekLabel: state.session.weekLabel,
          message: state.session.isActive
            ? 'Invalid or expired code — check the projector and try again.'
            : 'This attendance window is currently closed. Ask an organizer to reopen it.',
        };
        setLastVerdict(result);
        return result;
      }

      // Check duplicate check-in during this session
      const existingTimestamp = state.submittedIds[normalizedId];
      if (existingTimestamp) {
        const result: CheckInVerdictResult = {
          type: 'duplicate',
          studentName: displayName,
          studentId: normalizedId,
          timestamp: existingTimestamp,
          streak: knownStudent?.streak ?? 1,
          weekLabel: state.session.weekLabel,
        };
        setLastVerdict(result);
        return result;
      }

      // ACCEPTED verdict
      const isDefaultDawit =
        normalizedId === 'UGR/25412/14' && state.session.id === 'S12';
      const nextStreak = isDefaultDawit
        ? 7
        : (knownStudent?.streak ?? 0) + 1;

      const newEntry: CheckInEntry = {
        id: `ci-${Date.now()}`,
        studentId: normalizedId,
        studentName: displayName,
        timestamp: nowTime,
        sessionId: state.session.id,
        isNew: true,
      };

      setState((curr) => {
        const cleanedFeed = curr.feed
          .filter((item) => item.studentId.toUpperCase() !== normalizedId)
          .map((item) => ({ ...item, isNew: false }));

        const updatedLeaderboard = sortLeaderboard(
          curr.leaderboard.map((s) =>
            s.id.toUpperCase() === normalizedId
              ? {
                  ...s,
                  streak: nextStreak,
                  longestStreak: Math.max(s.longestStreak, nextStreak),
                  attendancePct: Math.min(
                    100,
                    s.attendancePct + (isDefaultDawit ? 0 : 1)
                  ),
                }
              : s
          )
        );

        const updatedRoster = curr.roster.map((s) =>
          s.id.toUpperCase() === normalizedId
            ? {
                ...s,
                streak: nextStreak,
                longestStreak: Math.max(s.longestStreak, nextStreak),
                attendancePct: Math.min(100, s.attendancePct + (isDefaultDawit ? 0 : 1)),
                status: 'Active' as const,
              }
            : s
        );

        return {
          ...curr,
          feed: [newEntry, ...cleanedFeed].slice(0, 12),
          leaderboard: updatedLeaderboard,
          roster: updatedRoster,
          submittedIds: {
            ...curr.submittedIds,
            [normalizedId]: nowTime,
          },
          extraCheckIns: curr.extraCheckIns + (isDefaultDawit ? 0 : 1),
        };
      });

      const result: CheckInVerdictResult = {
        type: 'accepted',
        studentName: displayName,
        studentId: normalizedId,
        timestamp: nowTime,
        streak: nextStreak,
        weekLabel: state.session.weekLabel,
      };
      setLastVerdict(result);
      return result;
    },
    [
      state.leaderboard,
      state.roster,
      state.session,
      state.submittedIds,
      postToSheet,
      refreshFromSheet,
    ]
  );

  const submitProblemSolution = useCallback(
    async (
      problemId: string,
      submissionUrl: string,
      idToken: string
    ): Promise<{ ok: boolean; message?: string; streak?: number }> => {
      if (!APPS_SCRIPT_URL) {
        return { ok: false, message: 'Google Sheets URL is not configured.' };
      }
      try {
        const res = (await postToSheet({
          action: 'submitProblem',
          idToken,
          problemId,
          submissionUrl: submissionUrl.trim(),
        })) as { ok?: boolean; message?: string; streak?: number } | null;

        if (res?.ok) {
          void refreshFromSheet();
          return { ok: true, streak: res.streak };
        }
        return {
          ok: false,
          message: res?.message || 'Could not submit solution.',
        };
      } catch {
        return {
          ok: false,
          message: 'Could not reach Google Sheets. Please try again.',
        };
      }
    },
    [postToSheet, refreshFromSheet]
  );

  const updateProblemSubmission = useCallback(
    async (
      problemId: string,
      submissionUrl: string,
      idToken: string
    ): Promise<{ ok: boolean; message?: string }> => {
      if (!APPS_SCRIPT_URL) {
        return { ok: false, message: 'Google Sheets URL is not configured.' };
      }
      try {
        const res = (await postToSheet({
          action: 'updateSubmission',
          idToken,
          problemId,
          submissionUrl: submissionUrl.trim(),
        })) as { ok?: boolean; message?: string } | null;

        if (res?.ok) {
          await refreshFromSheet();
          return { ok: true };
        }
        return {
          ok: false,
          message: res?.message || 'Could not update submission link.',
        };
      } catch {
        return {
          ok: false,
          message: 'Could not reach Google Sheets. Please try again.',
        };
      }
    },
    [postToSheet, refreshFromSheet]
  );

  const addProblem = useCallback(
    async (input: {
      week: string;
      title: string;
      platform: string;
      url: string;
      difficulty: string;
    }): Promise<{ ok: boolean; message?: string }> => {
      if (!APPS_SCRIPT_URL) {
        const localProblem: ProblemRecord = {
          id: `p-${Date.now().toString(36)}`,
          ...input,
        };
        setState((curr) => ({
          ...curr,
          problems: [...curr.problems, localProblem],
        }));
        return { ok: true };
      }
      try {
        const res = (await postToSheet({
          action: 'addProblem',
          passphrase: ADMIN_PASSPHRASE,
          ...input,
        })) as { ok?: boolean; message?: string; problem?: ProblemRecord } | null;

        if (res?.ok) {
          void refreshFromSheet();
          return { ok: true };
        }
        return {
          ok: false,
          message: res?.message || 'Could not add problem.',
        };
      } catch {
        return {
          ok: false,
          message: 'Could not reach Google Sheets. Please try again.',
        };
      }
    },
    [postToSheet, refreshFromSheet]
  );

  const updateProblem = useCallback(
    async (input: {
      id: string;
      week: string;
      title: string;
      platform: string;
      url: string;
      difficulty: string;
    }): Promise<{ ok: boolean; message?: string }> => {
      if (!APPS_SCRIPT_URL) {
        setState((curr) => ({
          ...curr,
          problems: curr.problems.map((p) =>
            p.id === input.id ? { ...p, ...input } : p
          ),
        }));
        return { ok: true };
      }
      try {
        const res = (await postToSheet({
          action: 'updateProblem',
          passphrase: ADMIN_PASSPHRASE,
          ...input,
        })) as { ok?: boolean; message?: string } | null;

        if (res?.ok) {
          await refreshFromSheet();
          return { ok: true };
        }
        return {
          ok: false,
          message: res?.message || 'Could not update problem.',
        };
      } catch {
        return {
          ok: false,
          message: 'Could not reach Google Sheets. Please try again.',
        };
      }
    },
    [postToSheet, refreshFromSheet]
  );

  const deleteProblem = useCallback(
    async (id: string): Promise<{ ok: boolean; message?: string }> => {
      if (!APPS_SCRIPT_URL) {
        setState((curr) => ({
          ...curr,
          problems: curr.problems.filter((p) => p.id !== id),
        }));
        return { ok: true };
      }
      try {
        const res = (await postToSheet({
          action: 'deleteProblem',
          passphrase: ADMIN_PASSPHRASE,
          id,
        })) as { ok?: boolean; message?: string } | null;

        if (res?.ok) {
          await refreshFromSheet();
          return { ok: true };
        }
        return {
          ok: false,
          message: res?.message || 'Could not delete problem.',
        };
      } catch {
        return {
          ok: false,
          message: 'Could not reach Google Sheets. Please try again.',
        };
      }
    },
    [postToSheet, refreshFromSheet]
  );

  const rejectSubmission = useCallback(
    async (
      studentId: string,
      problemId: string
    ): Promise<{ ok: boolean; message?: string }> => {
      if (!APPS_SCRIPT_URL) {
        setState((curr) => ({
          ...curr,
          submissions: curr.submissions.filter(
            (sub) =>
              !(sub.studentId === studentId && sub.problemId === problemId)
          ),
        }));
        return { ok: true };
      }
      try {
        const res = (await postToSheet({
          action: 'rejectSubmission',
          passphrase: ADMIN_PASSPHRASE,
          studentId,
          problemId,
        })) as { ok?: boolean; message?: string } | null;

        if (res?.ok) {
          await refreshFromSheet();
          return { ok: true };
        }
        return {
          ok: false,
          message: res?.message || 'Could not reject submission.',
        };
      } catch {
        return {
          ok: false,
          message: 'Could not reach Google Sheets. Please try again.',
        };
      }
    },
    [postToSheet, refreshFromSheet]
  );

  const resetDemoState = useCallback(() => {
    setState(DEFAULT_PERSISTED);
    setSecondsRemaining(165);
    setLastVerdict(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const presentCount = useMemo(() => {
    if (state.session.id === 'S12') {
      const nonSeedCount = Object.keys(state.submittedIds).filter(
        (id) => id !== 'UGR/25412/14'
      ).length;
      return Math.min(
        state.session.capacity,
        state.session.basePresentCount + nonSeedCount
      );
    }
    return Math.min(state.session.capacity, state.feed.length);
  }, [
    state.feed.length,
    state.session.basePresentCount,
    state.session.capacity,
    state.session.id,
    state.submittedIds,
  ]);

  const totalCheckIns = isSheetSynced
    ? (sheetTotalCheckIns ?? state.feed.length)
    : 1140 + state.extraCheckIns;

  const value = useMemo<BootcampContextValue>(
    () => ({
      session: state.session,
      secondsRemaining,
      presentCount,
      totalCheckIns,
      feed: state.feed,
      leaderboard: state.leaderboard,
      roster: state.roster,
      problems: state.problems,
      submissions: state.submissions,
      rejectedSubmissions,
      sessionMetrics,
      weeklyTrend,
      heatmapCells,
      isAdminAuthed: state.isAdminAuthed,
      isMentorAuthed: state.isMentorAuthed,
      isHydrated,
      lastVerdict,
      authenticateAdmin,
      logoutAdmin,
      authenticateMentor,
      logoutMentor,
      startNewSession,
      toggleSessionActive,
      rotateCodeNow,
      updateSettings,
      submitCheckIn,
      submitProblemSolution,
      updateProblemSubmission,
      addProblem,
      updateProblem,
      deleteProblem,
      rejectSubmission,
      refreshFromSheet,
      isSheetSynced,
      resetDemoState,
    }),
    [
      state.session,
      secondsRemaining,
      presentCount,
      totalCheckIns,
      state.feed,
      state.leaderboard,
      state.roster,
      state.problems,
      state.submissions,
      rejectedSubmissions,
      sessionMetrics,
      weeklyTrend,
      heatmapCells,
      state.isAdminAuthed,
      state.isMentorAuthed,
      isHydrated,
      lastVerdict,
      authenticateAdmin,
      logoutAdmin,
      authenticateMentor,
      logoutMentor,
      startNewSession,
      toggleSessionActive,
      rotateCodeNow,
      updateSettings,
      submitCheckIn,
      submitProblemSolution,
      updateProblemSubmission,
      addProblem,
      updateProblem,
      deleteProblem,
      rejectSubmission,
      refreshFromSheet,
      isSheetSynced,
      resetDemoState,
    ]
  );

  return (
    <BootcampContext.Provider value={value}>
      {children}
    </BootcampContext.Provider>
  );
}

export function useBootcamp() {
  const ctx = useContext(BootcampContext);
  if (!ctx) {
    throw new Error('useBootcamp must be used inside BootcampProvider');
  }
  return ctx;
}
