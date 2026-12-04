import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { LessonScreen } from '../../screens/LessonScreen';

export default function Lesson() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <LessonScreen
      key={id}
      lessonId={id}
      onExit={() => router.back()}
      onNext={(next) => router.replace({ pathname: '/lessons/[id]', params: { id: next } })}
    />
  );
}
