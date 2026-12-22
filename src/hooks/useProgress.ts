"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Attempt,
  StreakData,
  attemptsArraySchema,
  streakSchema,
} from "@/lib/schemas";
import { getDaysDifference, getLocalDateKey } from "@/lib/utils";
import { useAuth } from "@/components/AuthProvider";

export type { Attempt, StreakData };

const STORAGE_KEY = "tenselab-progress";
const STREAK_KEY = "tenselab-streak";
const MERGED_FLAG_PREFIX = "tenselab-merged-";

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

export function useProgress() {
  const { user } = useAuth();
  const supabase = useMemo(() => createClient(), []);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [streak, setStreak] = useState<StreakData>(EMPTY_STREAK);
  const [todayKey, setTodayKey] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [syncError, setSyncError] = useState<string | null>(null);
  const syncingUserRef = useRef<string | null>(null);

  // Initial load from localStorage
  useEffect(() => {
    queueMicrotask(() => {
      setTodayKey(getLocalDateKey());
      setAttempts(readStoredAttempts());
      setStreak(readStoredStreak());
      setLoading(false);
    });
  }, []);

  // Two-way Supabase sync when signed in
  useEffect(() => {
    if (!supabase || !user || syncingUserRef.current === user.id) return;
    syncingUserRef.current = user.id;

    let cancelled = false;

    const syncFromCloud = async () => {
      try {
        const localAttempts = readStoredAttempts();
        const localStreak = readStoredStreak();

        const [{ data: remoteRows, error: fetchError }, { data: profile }] =
          await Promise.all([
            supabase
              .from("practice_attempts")
              .select("id, mode, question_id, tense_id, is_correct, used_hint, created_at")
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
        }
      } catch {
        if (!cancelled) {
          setSyncError("ไม่สามารถซิงค์ข้อมูลกับคลาวด์ได้ชั่วคราว (บันทึกในเครื่องไว้แล้ว)");
        }
      }
    };

    syncFromCloud();

    return () => {
      cancelled = true;
    };
  }, [supabase, user]);

  const recordAttempt = useCallback(
    (attempt: Omit<Attempt, "id" | "createdAt">) => {
      const next: Attempt = {
        ...attempt,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      };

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
        supabase
          .from("practice_attempts")
          .insert({
            user_id: user.id,
            mode: next.mode,
            question_id: next.questionId,
            tense_id: next.tenseId,
            is_correct: next.isCorrect,
            used_hint: next.usedHint,
            created_at: next.createdAt,
          })
          .then(({ error }) => {
            if (error) {
              setSyncError("บันทึกขึ้นคลาวด์ไม่สำเร็จ แต่บันทึกในเครื่องไว้แล้ว");
            }
          });

        supabase
          .from("user_profiles")
          .upsert(
            {
              user_id: user.id,
              streak_count: updatedStreak.currentStreak,
              last_practiced_date: updatedStreak.lastPracticedDate,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "user_id" },
          )
          .then(() => {
            // Best-effort profile streak sync
          });
      }
    },
    [supabase, user],
  );

  const clearProgress = useCallback(async () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(STREAK_KEY);
    } catch {
      // Ignore storage errors
    }
    setAttempts([]);
    setStreak(EMPTY_STREAK);

    if (supabase && user) {
      const { error } = await supabase
        .from("practice_attempts")
        .delete()
        .eq("user_id", user.id);
      if (error) {
        setSyncError("ล้างข้อมูลบนคลาวด์ไม่สำเร็จ กรุณาตรวจสอบสิทธิ์ฐานข้อมูล");
      }
    }
  }, [supabase, user]);

  // Latest outcome per question: if the user's most recent attempt was wrong, mark for review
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

  return {
    attempts,
    loading,
    syncError,
    streak: {
      current: currentStreak,
      longest: streak.longestStreak,
      lastPracticedDate: streak.lastPracticedDate,
      todayCount,
    },
    wrongQuestionIds,
    recordAttempt,
    clearProgress,
  };
}
