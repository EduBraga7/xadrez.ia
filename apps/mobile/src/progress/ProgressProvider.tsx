import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Progress, bumpDaily, completeLesson, dayKey, emptyProgress, recordPuzzle, touchStreak } from './progress';

const KEY = 'xadrez.progress.v1';

type Ctx = {
  progress: Progress;
  loaded: boolean;
  finishLesson: (id: string) => void;
  savePuzzle: (id: string, success: boolean) => void;
  /** Registra uma partida terminada (meta diária e sequência). */
  finishGame: () => void;
  /** Relê do armazenamento (depois de uma sincronização). */
  reload: () => Promise<void>;
};

const ProgressContext = createContext<Ctx>({
  progress: emptyProgress(), loaded: false, finishLesson: () => {}, savePuzzle: () => {}, finishGame: () => {}, reload: async () => {},
});

export const useProgress = () => useContext(ProgressContext);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<Progress>(emptyProgress());
  const [loaded, setLoaded] = useState(false);
  const ref = useRef(progress);

  const reload = useCallback(() => AsyncStorage.getItem(KEY)
    .then((raw) => {
      if (raw) {
        const p = { ...emptyProgress(), ...JSON.parse(raw) } as Progress;
        ref.current = p;
        setProgress(p);
      }
    })
    .catch(() => {}) // dados corrompidos: começa do zero
    .finally(() => setLoaded(true)), []);

  useEffect(() => { reload(); }, [reload]);

  const update = useCallback((fn: (p: Progress) => Progress) => {
    const next = fn(ref.current);
    ref.current = next;
    setProgress(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const finishLesson = useCallback((id: string) => update((p) => bumpDaily(touchStreak(completeLesson(p, id), dayKey()), 'lessons', dayKey())), [update]);
  const finishGame = useCallback(() => update((p) => bumpDaily(touchStreak(p, dayKey()), 'games', dayKey())), [update]);
  const savePuzzle = useCallback((id: string, success: boolean) => update((p) => recordPuzzle(p, id, success, dayKey())), [update]);

  return <ProgressContext.Provider value={{ progress, loaded, finishLesson, savePuzzle, finishGame, reload }}>{children}</ProgressContext.Provider>;
}
