import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { dateKey, levelFromXp, Program, programs } from './data';
import {
  applyChallenge,
  applyWorkout,
  Data,
  effectiveStreak,
  emptyData,
  migrate,
  monthCount,
  SCHEMA_VERSION,
  Settings,
  weekCount,
  WorkoutResult,
} from './logic';

// Toute la persistance passe par ici : changer de stockage (SQLite, Supabase) = modifier ce fichier.
const KEY = 'sportapp:v1'; // même clé que les versions précédentes : la progression existante est conservée
const BACKUP_KEY = 'sportapp:backup-before-v2';

type Ctx = {
  hydrated: boolean;
  data: Data;
  settings: Settings;
  xp: number;
  level: number;
  streak: number; // 0 si la série est cassée
  longestStreak: number;
  totalSessions: number;
  weekDone: number;
  monthDone: number;
  program: Program; // séance du jour (rotation automatique)
  challengeDone: boolean;
  finishWorkout: (program: Program, doneIds: string[], workoutId: string) => WorkoutResult | null;
  completeChallenge: () => boolean;
  updateSettings: (patch: Partial<Settings>) => void;
  exportJson: () => string;
  reset: () => void;
};

const AppContext = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data>(emptyData);
  const [hydrated, setHydrated] = useState(false);
  const ref = useRef<Data>(data); // dernière version, pour éviter les doubles clics

  const commit = (next: Data) => {
    ref.current = next;
    setData(next);
  };

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) {
          let parsed: unknown = null;
          try {
            parsed = JSON.parse(raw);
          } catch {
            await AsyncStorage.setItem(KEY + ':corrupt', raw); // on garde la copie illisible, on ne l'efface pas
          }
          const version = parsed && typeof parsed === 'object' ? (parsed as { version?: unknown }).version : undefined;
          if (version !== SCHEMA_VERSION) await AsyncStorage.setItem(BACKUP_KEY, raw); // sauvegarde avant migration
          commit(migrate(parsed));
        }
      } catch {
        // stockage illisible : on démarre vide sans écraser (la sauvegarde n'est écrite qu'après hydratation)
      } finally {
        setHydrated(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (hydrated) AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {});
  }, [data, hydrated]);

  const today = dateKey();

  const value = useMemo<Ctx>(
    () => ({
      hydrated,
      data,
      settings: data.settings,
      xp: data.xp,
      level: levelFromXp(data.xp),
      streak: effectiveStreak(data, today),
      longestStreak: data.longestStreak,
      totalSessions: data.history.length,
      weekDone: weekCount(data, today),
      monthDone: monthCount(data, today),
      program: programs[data.history.length % programs.length],
      challengeDone: data.challengeDate === today,
      finishWorkout: (program, doneIds, workoutId) => {
        const { data: next, result } = applyWorkout(ref.current, program, doneIds, workoutId, dateKey(), Date.now());
        if (result) commit(next);
        return result;
      },
      completeChallenge: () => {
        const { data: next, awarded } = applyChallenge(ref.current, dateKey());
        if (awarded) commit(next);
        return awarded;
      },
      updateSettings: (patch) => {
        const merged = migrate({ ...ref.current, settings: { ...ref.current.settings, ...patch } });
        commit({ ...ref.current, settings: merged.settings });
      },
      exportJson: () => JSON.stringify(ref.current, null, 2),
      reset: () => commit({ ...emptyData(), settings: ref.current.settings }),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data, hydrated, today],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp doit être utilisé dans <AppProvider>');
  return ctx;
}
