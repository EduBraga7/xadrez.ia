import { useRouter } from 'expo-router';
import React from 'react';
import { MistakesScreen } from '../screens/MistakesScreen';

export default function Mistakes() {
  const router = useRouter();
  return (
    <MistakesScreen
      onBack={() => router.back()}
      onOpenLesson={(id) => router.push({ pathname: '/lessons/[id]', params: { id } })}
      onOpenAnalysis={() => router.replace('/analysis')}
    />
  );
}
