import { useRouter } from 'expo-router';
import React from 'react';
import { OpeningsScreen } from '../screens/OpeningsScreen';

export default function Openings() {
  const router = useRouter();
  return <OpeningsScreen onBack={() => router.back()} />;
}
