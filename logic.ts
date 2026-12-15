// Logique pure (aucune dépendance React) : testable et réutilisable avec Supabase plus tard.
import {
  addDays,
  AVATAR_COLORS,
  BADGES,
  CHALLENGE_XP,
  daysBetween,
  DEFAULT_WEEK_GOAL,
  isDateKey,
  levelFromXp,
  Program,
  programById,
  unlockedBadge,
  weekStartOf,
  XP_BONUS_ALL,
  XP_PER_EXERCISE,
} from './data';

export const SCHEMA_VERSION = 2;

export type HistoryItem = {
  id: string; // identifiant unique de la séance (empêche les doublons d'XP)
  date: string; // AAAA-MM-JJ
  ts: number;
  programId: string;
  xp: number;
  done: string[]; // ids des exercices faits
  total: number; // nombre d'exercices de la séance
};

export type Settings = { weeklyGoal: number; haptics: boolean; username: string; avatarColor: string };

export type Data = {
  version: number;
  xp: number;
  streak: number;
  longestStreak: number;
  lastWorkoutDate: string | null;
  challengeDate: string | null;
  history: HistoryItem[];
  settings: Settings;
};

export const defaultSettings: Settings = { weeklyGoal: DEFAULT_WEEK_GOAL, haptics: true, username: 'Athlète', avatarColor: AVATAR_COLORS[0] };

export const emptyData = (): Data => ({
  version: SCHEMA_VERSION,
  xp: 0,
  streak: 0,
  longestStreak: 0,
  lastWorkoutDate: null,
  challengeDate: null,
  history: [],
  settings: { ...defaultSettings },
});

export type WorkoutResult = {
  workoutId: string;
  xpGained: number;
  streak: number;
  levelBefore: number;
  levelAfter: number;
  badge: string | null;
  total: number;
  doneCount: number;
  exerciseCount: number;
};

// --- Lecture sûre + migration (v1 -> v2). Ne perd jamais de progression. ---
const num = (v: unknown, d = 0) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : d);

export function migrate(raw: unknown): Data {
  const base = emptyData();
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Record<string, unknown>;

  const history: HistoryItem[] = [];
  const seen = new Set<string>();
  if (Array.isArray(r.history)) {
    r.history.forEach((item, i) => {
      if (!item || typeof item !== 'object') return;
      const h = item as Record<string, unknown>;
      if (!isDateKey(h.date) || typeof h.programId !== 'string') return;
      let id = typeof h.id === 'string' && h.id ? h.id : `legacy-${i}-${h.date}`;
      if (seen.has(id)) id = `${id}-${i}`;
      seen.add(id);
      const prog = programById(h.programId);
      const done = Array.isArray(h.done) ? h.done.filter((x): x is string => typeof x === 'string') : [];
      history.push({
        id,
        date: h.date,
        ts: num(h.ts, Date.UTC(+h.date.slice(0, 4), +h.date.slice(5, 7) - 1, +h.date.slice(8, 10), 12)),
        programId: h.programId,
        xp: num(h.xp),
        done,
        total: num(h.total, prog ? prog.exercises.length : done.length),
      });
    });
  }

  const s = (r.settings && typeof r.settings === 'object' ? r.settings : {}) as Record<string, unknown>;
  const name = typeof s.username === 'string' ? s.username.trim().slice(0, 16) : '';
  const streak = num(r.streak);

  return {
    version: SCHEMA_VERSION,
    xp: num(r.xp),
    streak,
    longestStreak: Math.max(num(r.longestStreak), streak),
    lastWorkoutDate: isDateKey(r.lastWorkoutDate) ? r.lastWorkoutDate : null,
    challengeDate: isDateKey(r.challengeDate) ? r.challengeDate : null,
    history,
    settings: {
      weeklyGoal: Math.min(7, Math.max(1, num(s.weeklyGoal, DEFAULT_WEEK_GOAL))),
      haptics: typeof s.haptics === 'boolean' ? s.haptics : true,
      username: name || defaultSettings.username,
      avatarColor: typeof s.avatarColor === 'string' && AVATAR_COLORS.includes(s.avatarColor) ? s.avatarColor : AVATAR_COLORS[0],
    },
  };
}

// --- Règles ---
export function effectiveStreak(d: Data, today: string) {
  return d.lastWorkoutDate !== null && daysBetween(d.lastWorkoutDate, today) <= 2 ? d.streak : 0;
}

export function applyWorkout(
  d: Data,
  program: Program,
  doneIds: string[],
  workoutId: string,
  today: string,
  now: number,
): { data: Data; result: WorkoutResult | null } {
  if (d.history.some((h) => h.id === workoutId)) return { data: d, result: null }; // déjà enregistrée

  const valid = program.exercises.map((e) => e.id).filter((id) => doneIds.includes(id));
  if (valid.length === 0) return { data: d, result: null };

  const all = valid.length === program.exercises.length;
  const xpGained = valid.length * XP_PER_EXERCISE + (all ? XP_BONUS_ALL : 0);

  // Un jour de repos entre deux séances ne casse pas la série.
  let streak = 1;
  if (d.lastWorkoutDate) {
    const gap = daysBetween(d.lastWorkoutDate, today);
    if (gap <= 0) streak = Math.max(d.streak, 1);
    else if (gap <= 2) streak = d.streak + 1;
  }

  const before = d.history.length;
  const data: Data = {
    ...d,
    xp: d.xp + xpGained,
    streak,
    longestStreak: Math.max(d.longestStreak, streak),
    lastWorkoutDate: today,
    history: [...d.history, { id: workoutId, date: today, ts: now, programId: program.id, xp: xpGained, done: valid, total: program.exercises.length }],
  };
  return {
    data,
    result: {
      workoutId,
      xpGained,
      streak,
      levelBefore: levelFromXp(d.xp),
      levelAfter: levelFromXp(data.xp),
      badge: unlockedBadge(before, before + 1),
      total: before + 1,
      doneCount: valid.length,
      exerciseCount: program.exercises.length,
    },
  };
}

export function applyChallenge(d: Data, today: string): { data: Data; awarded: boolean } {
  if (d.challengeDate === today) return { data: d, awarded: false };
  return { data: { ...d, xp: d.xp + CHALLENGE_XP, challengeDate: today }, awarded: true };
}

// --- Statistiques ---
export const countBetween = (d: Data, from: string, to: string) => d.history.filter((h) => h.date >= from && h.date <= to).length;
export const weekCount = (d: Data, today: string) => countBetween(d, weekStartOf(today), today);
export const monthCount = (d: Data, today: string) => countBetween(d, today.slice(0, 8) + '01', today);
export const unlockedBadges = (total: number) => BADGES.filter((b) => total >= b.at);

export function lastDays(d: Data, today: string, n: number) {
  return Array.from({ length: n }, (_, i) => {
    const key = addDays(today, i - (n - 1));
    return { key, value: d.history.filter((h) => h.date === key).length };
  });
}

export function lastWeeks(d: Data, today: string, n: number) {
  const ws = weekStartOf(today);
  return Array.from({ length: n }, (_, i) => {
    const start = addDays(ws, -7 * (n - 1 - i));
    return { key: start, value: countBetween(d, start, addDays(start, 6)) };
  });
}

export function categoryCounts(d: Data) {
  const out: Record<string, number> = {};
  for (const h of d.history) {
    const t = programById(h.programId)?.type ?? 'Autre';
    out[t] = (out[t] ?? 0) + 1;
  }
  return out;
}
