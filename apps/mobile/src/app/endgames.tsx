import { useRouter } from 'expo-router';
import React from 'react';
import { EndgamesScreen } from '../screens/EndgamesScreen';

export default function Endgames() {
  const router = useRouter();
  return (
    <EndgamesScreen
      onBack={() => router.back()}
      onStart={(e) => router.push({ pathname: '/game', params: { mode: 'computer', level: String(e.levelId), color: e.playerColor, fen: e.fen, title: e.title } })}
    />
  );
}
