import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { PuzzleScreen } from '../../screens/PuzzleScreen';

export default function Puzzles() {
  const router = useRouter();
  const { group } = useLocalSearchParams<{ group: string }>();
  return <PuzzleScreen groupId={group} onExit={() => router.back()} />;
}
