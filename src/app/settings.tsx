import { useRouter } from 'expo-router';
import React from 'react';
import { CoachSettingsScreen } from '../screens/CoachSettingsScreen';

export default function Settings() {
  const router = useRouter();
  return <CoachSettingsScreen onBack={() => router.back()} />;
}
