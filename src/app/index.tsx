import { useRouter } from 'expo-router';
import React from 'react';
import { MenuScreen } from '../screens/MenuScreen';

export default function Index() {
  const router = useRouter();
  return (
    <MenuScreen
      onStart={(c) =>
        router.push(
          c.mode === 'local'
            ? { pathname: '/game', params: { mode: 'local' } }
            : { pathname: '/game', params: { mode: 'computer', level: String(c.levelId), color: c.playerColor, time: c.timeId ?? 'none', ...(c.adaptive ? { adaptive: '1' } : {}) } },
        )
      }
      onOpen={(r) => {
        if (typeof r === 'object' && 'lesson' in r) router.push({ pathname: '/lessons/[id]', params: { id: r.lesson } });
        else if (r === 'lessons') router.push('/lessons');
        else if (r === 'analysis') router.push('/analysis');
        else if (r === 'settings') router.push('/settings');
        else if (r === 'prefs') router.push('/prefs');
        else if (r === 'mistakes') router.push('/mistakes');
        else if (r === 'endgames') router.push('/endgames');
        else if (r === 'openings') router.push('/openings');
        else if (typeof r === 'object' && 'puzzles' in r) router.push({ pathname: '/puzzles/[group]', params: { group: r.puzzles } });
      }}
    />
  );
}
