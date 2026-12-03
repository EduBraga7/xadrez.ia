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
            : { pathname: '/game', params: { mode: 'computer', level: String(c.levelId), color: c.playerColor } },
        )
      }
      onOpen={(r) => {
        if (r === 'lessons') router.push('/lessons');
        else if (r === 'analysis') router.push('/analysis');
        else if (r === 'settings') router.push('/settings');
        else router.push({ pathname: '/puzzles/[group]', params: { group: r.puzzles } });
      }}
    />
  );
}
