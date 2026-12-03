import { useRouter } from 'expo-router';
import React from 'react';
import { LessonsScreen } from '../../screens/LessonsScreen';

export default function Lessons() {
  const router = useRouter();
  return (
    <LessonsScreen
      onOpen={(id) => router.push({ pathname: '/lessons/[id]', params: { id } })}
      onBack={() => router.back()}
    />
  );
}
