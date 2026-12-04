import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { C } from '../theme';
import { EngineProvider } from '../engine/EngineProvider';
import { ProgressProvider } from '../progress/ProgressProvider';
import { SettingsProvider } from '../settings/SettingsProvider';

export default function RootLayout() {
  // O motor e o progresso ficam no layout raiz: carregam uma vez e valem para todas as telas.
  return (
    <EngineProvider>
      <ProgressProvider>
        <SettingsProvider>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }} />
        </SettingsProvider>
      </ProgressProvider>
    </EngineProvider>
  );
}
