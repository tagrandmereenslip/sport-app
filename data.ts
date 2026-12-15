// Règles du jeu + contenu. Tout ce qui est "réglable" est ici.

export const XP_PER_EXERCISE = 10;
export const XP_BONUS_ALL = 20; // bonus si tous les exercices sont faits
export const CHALLENGE_XP = 15;
export const DEFAULT_WEEK_GOAL = 4; // séances par semaine (réglable)
export const XP_PER_LEVEL = 250;

export type Exercise = { id: string; name: string; detail: string };
export type Program = {
  id: string;
  type: 'Muscu' | 'Cardio';
  title: string; // "\n" = retour à la ligne
  minutes: number;
  muscles: string[];
  exercises: Exercise[];
};

export const programs: Program[] = [
  {
    id: 'upper',
    type: 'Muscu',
    title: 'Haut du corps\nPecs & Triceps',
    minutes: 45,
    muscles: ['Pecs', 'Triceps', 'Épaules'],
    exercises: [
      { id: 'u1', name: 'Développé couché', detail: '4 × 8-10' },
      { id: 'u2', name: 'Développé incliné haltères', detail: '3 × 10' },
      { id: 'u3', name: 'Dips ou pompes', detail: '3 × 10-12' },
      { id: 'u4', name: 'Élévations latérales', detail: '3 × 12-15' },
      { id: 'u5', name: 'Extensions triceps à la poulie', detail: '3 × 12' },
      { id: 'u6', name: 'Gainage', detail: '3 × 45 s' },
    ],
  },
  {
    id: 'lower',
    type: 'Muscu',
    title: 'Bas du corps\nJambes & Fessiers',
    minutes: 50,
    muscles: ['Quadriceps', 'Fessiers', 'Ischios'],
    exercises: [
      { id: 'l1', name: 'Squat', detail: '4 × 8' },
      { id: 'l2', name: 'Presse à cuisses', detail: '3 × 10' },
      { id: 'l3', name: 'Fentes marchées', detail: '3 × 12 par jambe' },
      { id: 'l4', name: 'Soulevé de terre roumain', detail: '3 × 10' },
      { id: 'l5', name: 'Leg curl', detail: '3 × 12' },
      { id: 'l6', name: 'Mollets debout', detail: '4 × 15' },
    ],
  },
  {
    id: 'cardio',
    type: 'Cardio',
    title: 'Cardio\nIntervalles 30 min',
    minutes: 30,
    muscles: ['Cœur', 'Jambes', 'Souffle'],
    exercises: [
      { id: 'c1', name: 'Échauffement', detail: '5 min, allure facile' },
      { id: 'c2', name: 'Intervalles ×6', detail: '1 min rapide + 1 min facile' },
      { id: 'c3', name: 'Allure modérée', detail: '8 min' },
      { id: 'c4', name: 'Retour au calme', detail: '5 min' },
      { id: 'c5', name: 'Étirements', detail: '5 min' },
    ],
  },
];

export const maxXp = (p: Program) => p.exercises.length * XP_PER_EXERCISE + XP_BONUS_ALL;
export const levelFromXp = (xp: number) => Math.floor(xp / XP_PER_LEVEL) + 1;

export const BADGES = [
  { at: 1, name: 'Première séance' },
  { at: 5, name: '5 séances' },
  { at: 10, name: '10 séances' },
  { at: 25, name: '25 séances' },
  { at: 50, name: '50 séances' },
  { at: 100, name: 'Centurion · 100 séances' },
];

export function nextBadge(total: number) {
  const b = BADGES.find((x) => total < x.at);
  if (!b) return { name: 'Tous les badges débloqués', progress: 1 };
  return { name: b.name, progress: total / b.at };
}

export function unlockedBadge(before: number, after: number) {
  return BADGES.find((b) => before < b.at && after >= b.at)?.name ?? null;
}

// --- Dates (jour local, format AAAA-MM-JJ) ---
const pad = (n: number) => String(n).padStart(2, '0');

export function dateKey(d: Date = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function daysBetween(a: string, b: string) {
  const [ya, ma, da] = a.split('-').map(Number);
  const [yb, mb, db] = b.split('-').map(Number);
  return Math.round((Date.UTC(yb, mb - 1, db) - Date.UTC(ya, ma - 1, da)) / 86400000);
}

export const isDateKey = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);

export function parseKey(k: string) {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(k: string, n: number) {
  const d = parseKey(k);
  d.setDate(d.getDate() + n);
  return dateKey(d);
}

// Lundi de la semaine qui contient la date k
export function weekStartOf(k: string) {
  const d = parseKey(k);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return dateKey(d);
}

export const monthStartOf = (k: string) => k.slice(0, 8) + '01';

export const programById = (id: string) => programs.find((p) => p.id === id);

export const AVATAR_COLORS = ['#5FB82A', '#F0A257', '#6DBCE6', '#C77DDB', '#E5706E'];

const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
export const monthName = (m: number) => MONTHS[m];
export const formatDate = (k: string) => `${k.slice(8, 10)}/${k.slice(5, 7)}/${k.slice(0, 4)}`;
