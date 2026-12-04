import { useCallback, useState } from 'react';
import { CoachError, askCoach, loadConfig } from './client';
import type { GameSummaryFacts, MoveFacts, PositionFacts } from './facts';

export type CoachState = { loading: boolean; text: string | null; error: string | null };

/** Pede uma explicação ao coach. `key` identifica o que foi perguntado (para guardar as respostas). */
export function useCoach() {
  const [state, setState] = useState<CoachState>({ loading: false, text: null, error: null });
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const ask = useCallback(async (key: string, facts: MoveFacts | PositionFacts | GameSummaryFacts) => {
    setState({ loading: true, text: null, error: null });
    try {
      const text = await askCoach(facts, await loadConfig());
      setAnswers((a) => ({ ...a, [key]: text }));
      setState({ loading: false, text, error: null });
    } catch (e) {
      setState({ loading: false, text: null, error: e instanceof CoachError ? e.message : 'Não consegui falar com o coach.' });
    }
  }, []);

  const show = useCallback((text: string) => setState({ loading: false, text, error: null }), []);
  const clear = useCallback(() => setState({ loading: false, text: null, error: null }), []);
  return { ...state, answers, ask, show, clear };
}
