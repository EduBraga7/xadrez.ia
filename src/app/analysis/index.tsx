import { useRouter } from 'expo-router';
import React from 'react';
import { AnalysisHomeScreen } from '../../screens/AnalysisHomeScreen';

export default function AnalysisHome() {
  const router = useRouter();
  return <AnalysisHomeScreen onOpen={(id) => router.push({ pathname: '/analysis/[id]', params: { id } })} onBack={() => router.back()} />;
}
