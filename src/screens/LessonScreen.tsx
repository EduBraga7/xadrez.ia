import React, { useMemo, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Board } from '../components/Board';
import { PromotionModal } from '../components/PromotionModal';
import { Game, Square } from '../chess/game';
import { LESSONS } from '../lessons/lessons';
import { useProgress } from '../progress/ProgressProvider';
import { useBoardInput } from '../useBoardInput';
import { Btn } from '../ui';

export function LessonScreen({ lessonId, onExit }: { lessonId: string; onExit: () => void }) {
  const lesson = LESSONS.find((l) => l.id === lessonId)!;
  const { finishLesson } = useProgress();
  const [index, setIndex] = useState(0);
  const step = lesson.steps[index];
  const isLast = index === lesson.steps.length - 1;

  // Um Game novo por passo (chave = lição+passo).
  const game = useMemo(() => new Game(step.fen), [lessonId, index]); // eslint-disable-line react-hooks/exhaustive-deps
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [solved, setSolved] = useState(false);
  const [flipped] = useState(false);

  const input = useBoardInput(game, !!step.task && !solved, (uci) => {
    if (step.task!.accept.includes(uci)) {
      setSolved(true);
      setFeedback({ ok: true, text: step.task!.success });
      return true;
    }
    setFeedback({ ok: false, text: `Não foi esse. ${step.task!.hint}` });
    return false; // desfaz o lance errado
  });

  function go(next: number) {
    setFeedback(null);
    setSolved(false);
    input.clearSelection();
    setIndex(next);
  }

  const canAdvance = !step.task || solved;
  const last = game.lastMove;

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <Btn label="‹ Lições" tone="gray" onPress={onExit} />
        <Text style={styles.title} numberOfLines={1}>{lesson.title}</Text>
      </View>
      <Text style={styles.progress}>Passo {index + 1} de {lesson.steps.length}</Text>
      <Board
        board={game.board}
        selected={input.selected}
        targets={input.targets}
        lastMove={last ? { from: last.from, to: last.to } : undefined}
        checkSquare={game.checkedKingSquare()}
        threats={step.highlight as Square[] | undefined}
        flipped={flipped}
        onPressSquare={input.onPressSquare}
      />
      <ScrollView style={styles.textBox} contentContainerStyle={{ gap: 10, paddingBottom: 16 }}>
        <Text style={styles.text}>{step.text}</Text>
        {feedback && <Text style={[styles.feedback, feedback.ok ? styles.ok : styles.bad]}>{feedback.text}</Text>}
      </ScrollView>
      <View style={styles.nav}>
        <Btn label="‹ Voltar" tone="gray" disabled={index === 0} onPress={() => go(index - 1)} />
        {isLast ? (
          <Btn label="Concluir ✓" disabled={!canAdvance} onPress={() => { finishLesson(lesson.id); onExit(); }} />
        ) : (
          <Btn label="Próximo ›" disabled={!canAdvance} onPress={() => go(index + 1)} />
        )}
      </View>
      <PromotionModal visible={!!input.pending} onChoose={input.choosePromotion} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#262421', alignItems: 'center', paddingTop: 36 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, alignSelf: 'stretch', paddingHorizontal: 12 },
  title: { color: '#fff', fontSize: 16, fontWeight: '700', flex: 1 },
  progress: { color: '#bababa', marginVertical: 8 },
  textBox: { alignSelf: 'stretch', paddingHorizontal: 16, marginTop: 10 },
  text: { color: '#fff', fontSize: 16, lineHeight: 23 },
  feedback: { fontSize: 15, fontWeight: '700' },
  ok: { color: '#8fd36b' },
  bad: { color: '#ff9a8a' },
  nav: { flexDirection: 'row', gap: 12, padding: 12 },
});
