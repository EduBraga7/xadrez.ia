import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { ReviewScreen } from '../../screens/ReviewScreen';

export default function Review() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ReviewScreen gameId={id} onBack={() => router.back()} />;
}
