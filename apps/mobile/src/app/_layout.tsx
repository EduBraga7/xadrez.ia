import { Stack, usePathname } from 'expo-router';
import { Platform, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { C } from '../theme';
import { EngineProvider } from '../engine/EngineProvider';
import { ProgressProvider } from '../progress/ProgressProvider';
import { SettingsProvider } from '../settings/SettingsProvider';
import { WEB_COLUMN_WIDTH, WEB_MAX_WIDTH } from '../useAppWidth';

/** Telas com layout próprio de computador; as demais ficam numa coluna central. */
const WIDE_ROUTES = ['/', '/game'];

// Na web, o fundo da página acompanha o tema escuro (fora da coluna central do app).
if (Platform.OS === 'web' && typeof document !== 'undefined') document.body.style.backgroundColor = C.bg;

export default function RootLayout() {
  const path = usePathname();
  const maxWidth = WIDE_ROUTES.includes(path) ? WEB_MAX_WIDTH : WEB_COLUMN_WIDTH;
  // O motor e o progresso ficam no layout raiz: carregam uma vez e valem para todas as telas.
  return (
    <EngineProvider>
      <ProgressProvider>
        <SettingsProvider>
          <StatusBar style="light" />
          {/* Na web, o conteúdo fica centralizado; jogo e menu usam a largura toda (até WEB_MAX_WIDTH). */}
          <View style={Platform.OS === 'web' ? { flex: 1, width: '100%', maxWidth, alignSelf: 'center' } : { flex: 1 }}>
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }} />
          </View>
        </SettingsProvider>
      </ProgressProvider>
    </EngineProvider>
  );
}
