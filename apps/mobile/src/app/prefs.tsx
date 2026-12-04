import { useRouter } from 'expo-router';
import React from 'react';
import { PrefsScreen } from '../screens/PrefsScreen';

export default function Prefs() {
  const router = useRouter();
  return <PrefsScreen onBack={() => router.back()} onOpenCoach={() => router.push('/settings')} onOpenAccount={() => router.push('/account')} />;
}
