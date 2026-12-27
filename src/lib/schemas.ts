import { z } from "zod";

export const attemptSchema = z.object({
  id: z.string().min(1),
  mode: z.enum(["detective", "builder"]),
  questionId: z.string().min(1),
  tenseId: z.string().min(1),
  isCorrect: z.boolean(),
  usedHint: z.boolean(),
  createdAt: z.string().min(1),
});

export const attemptsArraySchema = z.array(attemptSchema);

export const streakSchema = z.object({
  currentStreak: z.number().int().min(0),
  longestStreak: z.number().int().min(0),
  lastPracticedDate: z.string().nullable(),
});

export const authFormSchema = z.object({
  email: z.string().trim().email("กรุณากรอกอีเมลให้ถูกต้อง"),
  password: z
    .string()
    .min(6, "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร")
    .max(128, "รหัสผ่านยาวเกินกำหนด"),
});

export const DAILY_GOAL_OPTIONS = [5, 10, 15, 20] as const;

export const dailyGoalSchema = z.union([
  z.literal(5),
  z.literal(10),
  z.literal(15),
  z.literal(20),
]);

export type Attempt = z.infer<typeof attemptSchema>;
export type StreakData = z.infer<typeof streakSchema>;
export type DailyGoal = z.infer<typeof dailyGoalSchema>;
export type AuthFormValues = z.infer<typeof authFormSchema>;
