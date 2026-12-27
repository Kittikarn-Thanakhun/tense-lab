export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Shuffle items and ensure the result does not accidentally match `originalOrder`
 * when there are enough elements to produce a different order.
 */
export function shuffleAvoidingOrder<T>(
  items: T[],
  matchesOriginal: (candidate: T[]) => boolean,
): T[] {
  if (items.length <= 1) return [...items];
  let candidate = shuffle(items);
  for (let attempt = 0; attempt < 5 && matchesOriginal(candidate); attempt++) {
    candidate = shuffle(items);
  }
  if (matchesOriginal(candidate)) {
    const copy = [...candidate];
    [copy[0], copy[1]] = [copy[1], copy[0]];
    return copy;
  }
  return candidate;
}

/**
 * FNV-1a 32-bit string hash for deterministic client/SSR seeding.
 */
export function hashStringToSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle<T>(items: T[], seedInput: string): T[] {
  const result = [...items];
  const rand = mulberry32(hashStringToSeed(seedInput));
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Deterministic shuffle that matches between SSR and Client hydration
 * while guaranteeing the result does not accidentally match `matchesOriginal`.
 */
export function seededShuffleAvoidingOrder<T>(
  items: T[],
  seedInput: string,
  matchesOriginal: (candidate: T[]) => boolean,
): T[] {
  if (items.length <= 1) return [...items];
  let candidate = seededShuffle(items, seedInput);
  for (let attempt = 1; attempt <= 5 && matchesOriginal(candidate); attempt++) {
    candidate = seededShuffle(items, `${seedInput}#${attempt}`);
  }
  if (matchesOriginal(candidate)) {
    const copy = [...candidate];
    [copy[0], copy[1]] = [copy[1], copy[0]];
    return copy;
  }
  return candidate;
}

export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export interface SentenceToken {
  text: string;
  kind: "plain" | "target" | "clue";
}

/**
 * Splits a sentence into tokens while highlighting exact word-boundary matches
 * for `targetVerb` and `clueWords` (longest phrases first to support multi-word clues
 * like "every day" or "last Saturday").
 */
export function tokenizeSentence(
  sentence: string,
  targetVerb: string,
  clueWords: string[],
): SentenceToken[] {
  const uniqueClues = Array.from(
    new Set(clueWords.map((w) => w.trim()).filter(Boolean)),
  ).sort((a, b) => b.length - a.length);

  const terms = [
    ...(targetVerb.trim() ? [targetVerb.trim()] : []),
    ...uniqueClues,
  ].sort((a, b) => b.length - a.length);

  if (terms.length === 0) {
    return [{ text: sentence, kind: "plain" }];
  }

  const pattern = terms.map((term) => `\\b${escapeRegExp(term)}\\b`).join("|");
  const regex = new RegExp(`(${pattern})`, "gi");
  const parts = sentence.split(regex);
  const targetLower = targetVerb.trim().toLowerCase();
  const clueSet = new Set(uniqueClues.map((c) => c.toLowerCase()));

  return parts
    .filter((part) => part.length > 0)
    .map((part) => {
      const lower = part.toLowerCase();
      if (lower === targetLower) {
        return { text: part, kind: "target" as const };
      }
      if (clueSet.has(lower)) {
        return { text: part, kind: "clue" as const };
      }
      return { text: part, kind: "plain" as const };
    });
}

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getDaysDifference(fromDateKey: string, toDateKey: string): number {
  const [fy, fm, fd] = fromDateKey.split("-").map(Number);
  const [ty, tm, td] = toDateKey.split("-").map(Number);
  const fromUtc = Date.UTC(fy, fm - 1, fd);
  const toUtc = Date.UTC(ty, tm - 1, td);
  return Math.round((toUtc - fromUtc) / (1000 * 60 * 60 * 24));
}

export function mapAuthErrorToThai(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "อีเมลหรือรหัสผ่านไม่ถูกต้อง";
  }
  if (lower.includes("email not confirmed")) {
    return "กรุณายืนยันอีเมลของคุณก่อนเข้าสู่ระบบ";
  }
  if (lower.includes("user already registered")) {
    return "อีเมลนี้ถูกสมัครใช้งานไปแล้ว";
  }
  if (lower.includes("password should be at least")) {
    return "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร";
  }
  if (lower.includes("rate limit") || lower.includes("too many requests")) {
    return "คุณพยายามหลายครั้งเกินไป กรุณารอสักครู่แล้วลองใหม่";
  }
  return message;
}
