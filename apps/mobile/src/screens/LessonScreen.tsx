import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Board } from '../components/Board';
import { PromotionModal } from '../components/PromotionModal';
import { Game, Square } from '../chess/game';
import { LESSONS, MODULES } from '../lessons/lessons';
import { shuffleQuiz } from '../lessons/quiz';
import { stepFen } from '../lessons/stepFen';
import type { LessonStep } from '../lessons/types';
import { useProgress } from '../progress/ProgressProvider';
import { useSettings } from '../settings/SettingsProvider';
import { useBoardInput } from '../useBoardInput';
import { Btn, Icon } from '../ui';
import { C, R } from '../theme';

const DEMO_MS = 1800;
const hasBoard = (s: LessonStep) => !!(s.fen || s.after || s.demo || s.task);

/** Posição de uma demonstração depois de `ply` lances. */
function demoGame(step: LessonStep, ply: number): Game {
  const g = new Game(stepFen(step));
  step.demo!.moves.slice(0, ply).forEach((u) => g.move(u.slice(0, 2) as Square, u.slice(2, 4) as Square, (u[4] as 'q') ?? 'q'));
  return g;
}

export function LessonScreen({ lessonId, onExit, onNext }: { lessonId: string; onExit: () => void; onNext?: (id: string) => void }) {
  const lesson = LESSONS.find((l) => l.id === lessonId)!;
  const mod = MODULES.find((m) => m.lessons.some((l) => l.id === lessonId))!;
  const nextLesson = LESSONS[LESSONS.findIndex((l) => l.id === lessonId) + 1];
  const insets = useSafeAreaInsets();
  const { finishLesson } = useProgress();
  const { feedback: buzz } = useSettings();
  const [index, setIndex] = useState(0);
  const step = lesson.steps[index];
  const isLast = index === lesson.steps.length - 1;

  const taskGame = useMemo(() => new Game(stepFen(step)), [lessonId, index]); // eslint-disable-line react-hooks/exhaustive-deps
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [solved, setSolved] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [quizDone, setQuizDone] = useState(false);
  const [ply, setPly] = useState(0);
  const [playing, setPlaying] = useState(false);

  const quiz = useMemo(() => (step.quiz ? shuffleQuiz(step.quiz, `${lessonId}#${index}`) : null), [step, lessonId, index]);
  const demo = step.demo;
  const total = demo?.moves.length ?? 0;
  const game = useMemo(() => (demo ? demoGame(step, ply) : taskGame), [demo, ply, taskGame]); // eslint-disable-line react-hooks/exhaustive-deps

  // Reprodução automática da demonstração.
  const running = playing && ply < total;
  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setPly((p) => p + 1), DEMO_MS);
    return () => clearTimeout(t);
  }, [running, ply]);

  const input = useBoardInput(taskGame, !!step.task && !solved && !demo, (uci) => {
    if (step.task!.accept.includes(uci)) {
      setSolved(true);
      buzz('right');
      setFeedback({ ok: true, text: step.task!.success });
      return true;
    }
    buzz('wrong');
    setFeedback({ ok: false, text: `Não foi esse. ${step.task!.hint}` });
    return false; // desfaz o lance errado
  });

  function go(next: number) {
    setFeedback(null);
    setSolved(false);
    setPicked(null);
    setQuizDone(false);
    setPly(0);
    setPlaying(false);
    input.clearSelection();
    setIndex(next);
  }

  function answer(i: number) {
    if (quizDone) return;
    setPicked(i);
    if (i === quiz!.answer) { setQuizDone(true); buzz('right'); } else buzz('wrong');
  }

  const canAdvance = (!step.task || solved) && (!step.quiz || quizDone);
  const last = game.lastMove;
  const caption = demo ? (ply === 0 ? 'Toque em play para ver a jogada.' : demo.notes?.[ply - 1] ?? '') : '';
  const flipped = !!step.flip;
  const pct = (index + 1) / lesson.steps.length;
  const arrows = [
    ...(step.arrows ?? []).map(([from, to]) => ({ from: from as Square, to: to as Square, color: C.blue })),
    ...(demo && last ? [{ from: last.from, to: last.to, color: C.green }] : []),
  ];

  return (
    <View style={[styles.root, { paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <Btn label="‹ Sair" tone="gray" onPress={onExit} />
        <View style={{ flex: 1 }}>
          <Text style={styles.module} numberOfLines={1}>{mod.title}</Text>
          <Text style={styles.title} numberOfLines={1}>{lesson.title}</Text>
        </View>
        <Text style={styles.count}>{index + 1}/{lesson.steps.length}</Text>
      </View>
      <View style={styles.bar}><View style={[styles.barFill, { width: `${pct * 100}%` }]} /></View>

      {hasBoard(step) && (
        <Board
          board={game.board}
          selected={input.selected}
          targets={input.targets}
          lastMove={last ? { from: last.from, to: last.to } : undefined}
          checkSquare={game.checkedKingSquare()}
          threats={step.highlight as Square[] | undefined}
          arrows={arrows}
          flipped={flipped}
          onPressSquare={input.onPressSquare}
        />
      )}

      {demo && (
        <View style={styles.player}>
          <Pressable style={styles.pbtn} disabled={ply === 0} onPress={() => { setPlaying(false); setPly(0); }}><Icon name="first" size={18} /></Pressable>
          <Pressable style={styles.pbtn} disabled={ply === 0} onPress={() => { setPlaying(false); setPly((p) => Math.max(0, p - 1)); }}><Icon name="prev" size={18} /></Pressable>
          <Pressable style={[styles.pbtn, styles.pmain]} onPress={() => { if (ply >= total) { setPly(0); setPlaying(true); } else setPlaying(!running); }}>
            <Icon name={running ? 'pause' : ply >= total ? 'flip' : 'play'} size={20} color={C.bg} />
          </Pressable>
          <Pressable style={styles.pbtn} disabled={ply >= total} onPress={() => { setPlaying(false); setPly((p) => Math.min(total, p + 1)); }}><Icon name="next" size={18} /></Pressable>
          <Text style={styles.pcount}>{ply}/{total}</Text>
        </View>
      )}

      <ScrollView style={styles.textBox} contentContainerStyle={{ gap: 12, paddingBottom: 16 }}>
        <Text style={styles.text}>{step.text}</Text>
        {demo && !!caption && <View style={styles.caption}><Text style={styles.captionText}>{caption}</Text></View>}
        {step.quiz && quiz && (
          <View style={{ gap: 8 }}>
            <Text style={styles.question}>{step.quiz.question}</Text>
            {quiz!.options.map((o, i) => {
              const right = i === quiz!.answer;
              const state = picked === i ? (right ? 'right' : 'wrong') : quizDone && right ? 'right' : 'idle';
              return (
                <Pressable key={i} onPress={() => answer(i)} style={[styles.option, state === 'right' && styles.optRight, state === 'wrong' && styles.optWrong]}>
                  <Text style={styles.optionText}>{o}</Text>
                </Pressable>
              );
            })}
            {picked !== null && !quizDone && <Text style={[styles.feedback, styles.bad]}>Não é essa. Tente de novo!</Text>}
            {quizDone && <Text style={[styles.feedback, styles.ok]}>✓ {step.quiz.explain}</Text>}
          </View>
        )}
        {feedback && <Text style={[styles.feedback, feedback.ok ? styles.ok : styles.bad]}>{feedback.text}</Text>}
      </ScrollView>

      <View style={styles.nav}>
        <View style={{ flex: 1 }}><Btn label="‹ Voltar" tone="gray" disabled={index === 0} onPress={() => go(index - 1)} /></View>
        <View style={{ flex: 1 }}>
          {isLast ? (
            <Btn label="Concluir ✓" disabled={!canAdvance} onPress={() => { finishLesson(lesson.id); if (nextLesson && onNext) onNext(nextLesson.id); else onExit(); }} />
          ) : (
            <Btn label="Próximo ›" disabled={!canAdvance} onPress={() => go(index + 1)} />
          )}
        </View>
      </View>
      <PromotionModal visible={!!input.pending} onChoose={input.choosePromotion} color={taskGame.turn} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg, alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, alignSelf: 'stretch', paddingHorizontal: 12 },
  module: { color: C.muted, fontSize: 12 },
  title: { color: C.text, fontSize: 16, fontWeight: '700' },
  count: { color: C.muted, fontWeight: '700' },
  bar: { alignSelf: 'stretch', height: 4, backgroundColor: C.card2, marginHorizontal: 12, marginVertical: 8, borderRadius: 2 },
  barFill: { height: 4, backgroundColor: C.green, borderRadius: 2 },
  player: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  pbtn: { backgroundColor: C.card2, paddingVertical: 8, paddingHorizontal: 14, borderRadius: R.sm },
  pmain: { backgroundColor: C.green, paddingHorizontal: 22 },
  pglyph: { color: '#fff', fontSize: 16, fontWeight: '800' },
  pcount: { color: C.muted, width: 40, textAlign: 'center' },
  textBox: { alignSelf: 'stretch', paddingHorizontal: 16, marginTop: 10 },
  text: { color: C.text, fontSize: 16, lineHeight: 23 },
  caption: { backgroundColor: C.card, borderLeftWidth: 3, borderLeftColor: C.green, padding: 10, borderRadius: R.sm },
  captionText: { color: C.text, fontSize: 15, lineHeight: 21 },
  question: { color: C.text, fontSize: 17, fontWeight: '800' },
  option: { backgroundColor: C.card, borderRadius: R.md, padding: 13, borderWidth: 1, borderColor: C.line },
  optRight: { backgroundColor: '#2f4a3a', borderColor: C.green },
  optWrong: { backgroundColor: '#4a2f2f', borderColor: C.red },
  optionText: { color: C.text, fontSize: 15 },
  feedback: { fontSize: 15, fontWeight: '700' },
  ok: { color: '#8fd36b' },
  bad: { color: '#ff9a8a' },
  nav: { flexDirection: 'row', gap: 12, padding: 12, alignSelf: 'stretch' },
});
