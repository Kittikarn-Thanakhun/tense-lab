"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Attempt,
  DailyGoal,
  StreakData,
  attemptsArraySchema,
  dailyGoalSchema,
  streakSchema,
} from "@/lib/schemas";
import { getDaysDifference, getLocalDateKey } from "@/lib/utils";
import { useAuth } from "@/components/AuthProvider";
import { tenses } from "@/data/tenses";
import { TenseId } from "@/types/grammar";

export type SyncStatus = "guest" | "syncing" | "synced" | "error";

const STORAGE_KEY = "tenselab-progress";
const STREAK_KEY = "tenselab-streak";
const DAILY_GOAL_KEY = "tenselab-daily-goal";
const MERGED_FLAG_PREFIX = "tenselab-merged-";
const DEFAULT_DAILY_GOAL: DailyGoal = 10;

const EMPTY_STREAK: StreakData = {
  currentStreak: 0,
  longestStreak: 0,
  lastPracticedDate: null,
};

function readStoredAttempts(): Attempt[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    const result = attemptsArraySchema.safeParse(parsed);
    return result.success ? result.data : [];
  } catch {
    return [];
  }
}

function readStoredStreak(): StreakData {
  try {
    const raw = localStorage.getItem(STREAK_KEY);
    if (!raw) return EMPTY_STREAK;
    const parsed = JSON.parse(raw);
    const result = streakSchema.safeParse(parsed);
    return result.success ? result.data : EMPTY_STREAK;
  } catch {
    return EMPTY_STREAK;
  }
}

function readStoredDailyGoal(): DailyGoal {
  try {
    const raw = localStorage.getItem(DAILY_GOAL_KEY);
    if (!raw) return DEFAULT_DAILY_GOAL;
    const parsed = Number(raw);
    const result = dailyGoalSchema.safeParse(parsed);
    return result.success ? result.data : DEFAULT_DAILY_GOAL;
  } catch {
    return DEFAULT_DAILY_GOAL;
  }
}

function computeEffectiveStreak(streak: StreakData): number {
  if (!streak.lastPracticedDate || streak.currentStreak === 0) return 0;
  const diff = getDaysDifference(streak.lastPracticedDate, getLocalDateKey());
  return diff <= 1 ? streak.currentStreak : 0;
}

function advanceStreak(prev: StreakData): StreakData {
  const today = getLocalDateKey();
  if (!prev.lastPracticedDate) {
    return {
      currentStreak: 1,
      longestStreak: Math.max(1, prev.longestStreak),
      lastPracticedDate: today,
    };
  }
  const diff = getDaysDifference(prev.lastPracticedDate, today);
  if (diff <= 0) {
    return {
      ...prev,
      currentStreak: Math.max(1, prev.currentStreak),
      longestStreak: Math.max(prev.longestStreak, prev.currentStreak, 1),
    };
  }
  if (diff === 1) {
    const nextCurrent = prev.currentStreak + 1;
    return {
      currentStreak: nextCurrent,
      longestStreak: Math.max(nextCurrent, prev.longestStreak),
      lastPracticedDate: today,
    };
  }
  return {
    currentStreak: 1,
    longestStreak: Math.max(1, prev.longestStreak),
    lastPracticedDate: today,
  };
}

function attemptKey(item: {
  mode: string;
  questionId: string;
  createdAt: string;
}) {
  return `${item.mode}:${item.questionId}:${item.createdAt.slice(0, 19)}`;
}

export interface WeakestTenseInfo {
  tenseId: TenseId;
  accuracy: number;
  count: number;
}

export interface ProgressContextValue {
  attempts: Attempt[];
  loading: boolean;
  syncStatus: SyncStatus;
  syncError: string | null;
  dailyGoal: DailyGoal;
  setDailyGoal: (goal: DailyGoal) => void;
  dailyGoalProgress: {
    todayCount: number;
    goal: DailyGoal;
    pct: number;
    completed: boolean;
  };
  streak: {
    current: number;
    longest: number;
    lastPracticedDate: string | null;
    todayCount: number;
  };
  wrongQuestionIds: {
    detective: string[];
    builder: string[];
  };
  weakestTense: WeakestTenseInfo | null;
  recordAttempt: (attempt: Omit<Attempt, "id" | "createdAt">) => void;
  clearProgress: () => Promise<void>;
}

const ProgressContext = createContext<ProgressContextValue>({
  attempts: [],
  loading: true,
  syncStatus: "guest",
  syncError: null,
  dailyGoal: DEFAULT_DAILY_GOAL,
  setDailyGoal: () => {},
  dailyGoalProgress: {
    todayCount: 0,
    goal: DEFAULT_DAILY_GOAL,
    pct: 0,
    completed: false,
  },
  streak: {
    current: 0,
    longest: 0,
    lastPracticedDate: null,
    todayCount: 0,
  },
  wrongQuestionIds: {
    detective: [],
    builder: [],
  },
  weakestTense: null,
  recordAttempt: () => {},
  clearProgress: async () => {},
});

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const supabase = useMemo(() => createClient(), []);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [streak, setStreak] = useState<StreakData>(EMPTY_STREAK);
  const [dailyGoal, setDailyGoalState] =
    useState<DailyGoal>(DEFAULT_DAILY_GOAL);
  const [todayKey, setTodayKey] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("guest");
  const [syncError, setSyncError] = useState<string | null>(null);
  const syncingUserRef = useRef<string | null>(null);

  // Initial load from localStorage + cross-tab storage sync
  useEffect(() => {
    queueMicrotask(() => {
      setTodayKey(getLocalDateKey());
      setAttempts(readStoredAttempts());
      setStreak(readStoredStreak());
      setDailyGoalState(readStoredDailyGoal());
      setLoading(false);
    });

    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setAttempts(readStoredAttempts());
      } else if (event.key === STREAK_KEY) {
        setStreak(readStoredStreak());
      } else if (event.key === DAILY_GOAL_KEY) {
        setDailyGoalState(readStoredDailyGoal());
      }
    };

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Reset syncStatus when signing out
  useEffect(() => {
    if (!supabase || !user) {
      syncingUserRef.current = null;
      queueMicrotask(() => {
        setSyncStatus("guest");
        setSyncError(null);
      });
    }
  }, [supabase, user]);

  // Single two-way Supabase sync when signed in
  useEffect(() => {
    if (!supabase || !user || syncingUserRef.current === user.id) return;
    syncingUserRef.current = user.id;

    let cancelled = false;

    const syncFromCloud = async () => {
      if (!cancelled) {
        setSyncStatus("syncing");
      }
      try {
        const localAttempts = readStoredAttempts();
        const localStreak = readStoredStreak();

        const [{ data: remoteRows, error: fetchError }, { data: profile }] =
          await Promise.all([
            supabase
              .from("practice_attempts")
              .select(
                "id, mode, question_id, tense_id, is_correct, used_hint, created_at",
              )
              .eq("user_id", user.id)
              .order("created_at", { ascending: true }),
            supabase
              .from("user_profiles")
              .select("streak_count, last_practiced_date")
              .eq("user_id", user.id)
              .maybeSingle(),
          ]);

        if (fetchError) throw fetchError;
        if (cancelled) return;

        const remoteAttempts: Attempt[] = (remoteRows ?? []).map((row) => ({
          id: row.id,
          mode: row.mode as "detective" | "builder",
          questionId: row.question_id,
          tenseId: row.tense_id,
          isCorrect: row.is_correct,
          usedHint: row.used_hint,
          createdAt: row.created_at,
        }));

        const remoteKeys = new Set(remoteAttempts.map(attemptKey));
        const mergeFlagKey = `${MERGED_FLAG_PREFIX}${user.id}`;
        const hasMergedBefore = localStorage.getItem(mergeFlagKey) === "1";

        let merged = [...remoteAttempts];

        if (!hasMergedBefore && localAttempts.length > 0) {
          const toUpload = localAttempts.filter(
            (item) => !remoteKeys.has(attemptKey(item)),
          );
          if (toUpload.length > 0) {
            const { error: uploadError } = await supabase
              .from("practice_attempts")
              .insert(
                toUpload.map((item) => ({
                  user_id: user.id,
                  mode: item.mode,
                  question_id: item.questionId,
                  tense_id: item.tenseId,
                  is_correct: item.isCorrect,
                  used_hint: item.usedHint,
                  created_at: item.createdAt,
                })),
              );
            if (!uploadError) {
              merged = [...merged, ...toUpload];
            }
          }
          localStorage.setItem(mergeFlagKey, "1");
        } else if (localAttempts.length > 0 && remoteAttempts.length === 0) {
          merged = localAttempts;
        }

        merged.sort(
          (a, b) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
        );

        const remoteStreak: StreakData = profile
          ? {
              currentStreak: profile.streak_count ?? 0,
              longestStreak: Math.max(
                profile.streak_count ?? 0,
                localStreak.longestStreak,
              ),
              lastPracticedDate: profile.last_practiced_date ?? null,
            }
          : localStreak;

        const bestStreak: StreakData =
          computeEffectiveStreak(localStreak) >=
          computeEffectiveStreak(remoteStreak)
            ? {
                ...localStreak,
                longestStreak: Math.max(
                  localStreak.longestStreak,
                  remoteStreak.longestStreak,
                ),
              }
            : remoteStreak;

        if (!cancelled) {
          setAttempts(merged);
          setStreak(bestStreak);
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
            localStorage.setItem(STREAK_KEY, JSON.stringify(bestStreak));
          } catch {
            // Ignore storage errors
          }
          setSyncError(null);
          setSyncStatus("synced");
        }
      } catch {
        if (!cancelled) {
          setSyncError(
            "ไม่สามารถซิงค์ข้อมูลกับคลาวด์ได้ชั่วคราว (บันทึกในเครื่องไว้แล้ว)",
          );
          setSyncStatus("error");
        }
      }
    };

    syncFromCloud();

    return () => {
      cancelled = true;
    };
  }, [supabase, user]);

  const setDailyGoal = useCallback((goal: DailyGoal) => {
    const parsed = dailyGoalSchema.safeParse(goal);
    if (!parsed.success) return;
    setDailyGoalState(parsed.data);
    try {
      localStorage.setItem(DAILY_GOAL_KEY, String(parsed.data));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const recordAttempt = useCallback(
    (attempt: Omit<Attempt, "id" | "createdAt">) => {
      const next: Attempt = {
        ...attempt,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      };

      setTodayKey(getLocalDateKey());

      setAttempts((current) => {
        const updated = [...current, next];
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        } catch {
          // Ignore storage errors
        }
        return updated;
      });

      const updatedStreak = advanceStreak(readStoredStreak());
      setStreak(updatedStreak);
      try {
        localStorage.setItem(STREAK_KEY, JSON.stringify(updatedStreak));
      } catch {
        // Ignore storage errors
      }

      if (supabase && user) {
        setSyncStatus("syncing");
        Promise.all([
          supabase.from("practice_attempts").insert({
            user_id: user.id,
            mode: next.mode,
            question_id: next.questionId,
            tense_id: next.tenseId,
            is_correct: next.isCorrect,
            used_hint: next.usedHint,
            created_at: next.createdAt,
          }),
          supabase.from("user_profiles").upsert(
            {
              user_id: user.id,
              streak_count: updatedStreak.currentStreak,
              last_practiced_date: updatedStreak.lastPracticedDate,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "user_id" },
          ),
        ])
          .then(([{ error: attemptError }]) => {
            if (attemptError) {
              setSyncError("บันทึกขึ้นคลาวด์ไม่สำเร็จ แต่บันทึกในเครื่องไว้แล้ว");
              setSyncStatus("error");
            } else {
              setSyncError(null);
              setSyncStatus("synced");
            }
          })
          .catch(() => {
            setSyncError("บันทึกขึ้นคลาวด์ไม่สำเร็จ แต่บันทึกในเครื่องไว้แล้ว");
            setSyncStatus("error");
          });
      }
    },
    [supabase, user],
  );

  const clearProgress = useCallback(async () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(STREAK_KEY);
      if (user) {
        localStorage.removeItem(`${MERGED_FLAG_PREFIX}${user.id}`);
      }
    } catch {
      // Ignore storage errors
    }
    setAttempts([]);
    setStreak(EMPTY_STREAK);

    if (supabase && user) {
      setSyncStatus("syncing");
      const [{ error: deleteError }, { error: profileError }] =
        await Promise.all([
          supabase.from("practice_attempts").delete().eq("user_id", user.id),
          supabase.from("user_profiles").upsert(
            {
              user_id: user.id,
              streak_count: 0,
              last_practiced_date: null,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "user_id" },
          ),
        ]);

      if (deleteError || profileError) {
        setSyncError("ล้างข้อมูลบนคลาวด์ไม่สำเร็จ กรุณาตรวจสอบสิทธิ์ฐานข้อมูล");
        setSyncStatus("error");
      } else {
        setSyncError(null);
        setSyncStatus("synced");
      }
    }
  }, [supabase, user]);

  const wrongQuestionIds = useMemo(() => {
    const latestDetective = new Map<string, boolean>();
    const latestBuilder = new Map<string, boolean>();
    for (const item of attempts) {
      if (item.mode === "detective") {
        latestDetective.set(item.questionId, item.isCorrect);
      } else {
        latestBuilder.set(item.questionId, item.isCorrect);
      }
    }
    return {
      detective: Array.from(latestDetective.entries())
        .filter(([, ok]) => !ok)
        .map(([id]) => id),
      builder: Array.from(latestBuilder.entries())
        .filter(([, ok]) => !ok)
        .map(([id]) => id),
    };
  }, [attempts]);

  const weakestTense = useMemo<WeakestTenseInfo | null>(() => {
    if (attempts.length === 0) return null;
    const allStats = tenses.map((tense) => {
      const items = attempts.filter((a) => a.tenseId === tense.id);
      if (items.length === 0) {
        return { tenseId: tense.id, accuracy: 0, count: 0 };
      }
      const ok = items.filter((a) => a.isCorrect).length;
      return {
        tenseId: tense.id,
        accuracy: Math.round((ok / items.length) * 100),
        count: items.length,
      };
    });

    // 1. Prioritize any practiced tense below 80% accuracy
    const needsWork = allStats
      .filter((s) => s.count > 0 && s.accuracy < 80)
      .sort((a, b) => a.accuracy - b.accuracy || b.count - a.count);
    if (needsWork.length > 0) return needsWork[0];

    // 2. Otherwise suggest an unpracticed tense (prioritizing Present Perfect for V2 vs V3 mastery)
    const unpracticed = allStats.filter((s) => s.count === 0);
    if (unpracticed.length > 0) {
      return (
        unpracticed.find((s) => s.tenseId === "present-perfect") ??
        unpracticed[0]
      );
    }

    // 3. All tenses practiced at >= 80%: suggest the lowest-accuracy one to keep sharp
    allStats.sort((a, b) => a.accuracy - b.accuracy || a.count - b.count);
    return allStats[0];
  }, [attempts]);

  const currentStreak =
    todayKey && streak.lastPracticedDate && streak.currentStreak > 0
      ? getDaysDifference(streak.lastPracticedDate, todayKey) <= 1
        ? streak.currentStreak
        : 0
      : 0;

  const todayCount = useMemo(
    () =>
      todayKey
        ? attempts.filter(
            (item) => getLocalDateKey(new Date(item.createdAt)) === todayKey,
          ).length
        : 0,
    [attempts, todayKey],
  );

  const dailyGoalProgress = useMemo(() => {
    const pct = Math.min(100, Math.round((todayCount / dailyGoal) * 100));
    return {
      todayCount,
      goal: dailyGoal,
      pct,
      completed: todayCount >= dailyGoal,
    };
  }, [todayCount, dailyGoal]);

  const value = useMemo<ProgressContextValue>(
    () => ({
      attempts,
      loading,
      syncStatus,
      syncError,
      dailyGoal,
      setDailyGoal,
      dailyGoalProgress,
      streak: {
        current: currentStreak,
        longest: streak.longestStreak,
        lastPracticedDate: streak.lastPracticedDate,
        todayCount,
      },
      wrongQuestionIds,
      weakestTense,
      recordAttempt,
      clearProgress,
    }),
    [
      attempts,
      loading,
      syncStatus,
      syncError,
      dailyGoal,
      setDailyGoal,
      dailyGoalProgress,
      currentStreak,
      streak.longestStreak,
      streak.lastPracticedDate,
      todayCount,
      wrongQuestionIds,
      weakestTense,
      recordAttempt,
      clearProgress,
    ],
  );

  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgressContext() {
  return useContext(ProgressContext);
}
