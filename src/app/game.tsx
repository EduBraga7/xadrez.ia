import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { GameScreen } from '../screens/GameScreen';
import type { GameConfig } from '../screens/MenuScreen';

export default function Game() {
  const router = useRouter();
  const { mode, level, color, fen, title, time, adaptive } = useLocalSearchParams<{ mode: string; level?: string; color?: string; fen?: string; title?: string; time?: string; adaptive?: string }>();
  const config: GameConfig =
    mode === 'computer'
      ? { mode: 'computer', levelId: Number(level) || 2, playerColor: color === 'b' ? 'b' : 'w', startFen: fen || undefined, title: title || undefined, timeId: time || undefined, adaptive: adaptive === '1' }
      : { mode: 'local' };
  return <GameScreen config={config} onExit={() => router.back()} />;
}
