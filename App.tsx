import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import { EngineProvider } from './src/engine/EngineProvider';
import { ProgressProvider } from './src/progress/ProgressProvider';
import { GameScreen } from './src/screens/GameScreen';
import { LessonScreen } from './src/screens/LessonScreen';
import { LessonsScreen } from './src/screens/LessonsScreen';
import { GameConfig, MenuScreen, Route } from './src/screens/MenuScreen';
import { PuzzleScreen } from './src/screens/PuzzleScreen';

type Screen =
  | { name: 'menu' }
  | { name: 'game'; config: GameConfig }
  | { name: 'lessons' }
  | { name: 'lesson'; id: string }
  | { name: 'puzzles'; group: string };

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'menu' });
  const menu = () => setScreen({ name: 'menu' });

  return (
    <EngineProvider>
      <ProgressProvider>
        <StatusBar style="light" />
        <SafeAreaView style={styles.root}>
          {screen.name === 'menu' && (
            <MenuScreen
              onStart={(config) => setScreen({ name: 'game', config })}
              onOpen={(r: Route) => setScreen(r === 'lessons' ? { name: 'lessons' } : { name: 'puzzles', group: r.puzzles })}
            />
          )}
          {screen.name === 'game' && <GameScreen config={screen.config} onExit={menu} />}
          {screen.name === 'lessons' && <LessonsScreen onOpen={(id) => setScreen({ name: 'lesson', id })} onBack={menu} />}
          {screen.name === 'lesson' && <LessonScreen lessonId={screen.id} onExit={() => setScreen({ name: 'lessons' })} />}
          {screen.name === 'puzzles' && <PuzzleScreen groupId={screen.group} onExit={menu} />}
        </SafeAreaView>
      </ProgressProvider>
    </EngineProvider>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: '#262421' } });
