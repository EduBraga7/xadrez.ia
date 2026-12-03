import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import { EngineProvider } from './src/engine/EngineProvider';
import { GameScreen } from './src/screens/GameScreen';
import { GameConfig, MenuScreen } from './src/screens/MenuScreen';

export default function App() {
  const [config, setConfig] = useState<GameConfig | null>(null);
  return (
    <EngineProvider>
      <StatusBar style="light" />
      <SafeAreaView style={styles.root}>
        {config ? <GameScreen config={config} onExit={() => setConfig(null)} /> : <MenuScreen onStart={setConfig} />}
      </SafeAreaView>
    </EngineProvider>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: '#262421' } });
