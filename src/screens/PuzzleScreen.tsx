import React, { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { Board } from '../components/Board';
import { PromotionModal } from '../components/PromotionModal';
import { Game, Square } from '../chess/game';
import { parseUciMove } from '../engine/uci';
import { PUZZLES, PUZZLE_GROUPS } from '../puzzles';
import type { Puzzle } from '../puzzles/types';
import { currentStreak, dayKey, dueCount, nextPuzzle } from '../progress/progress';
import { useProgress } from '../progress/ProgressProvider';
import { useSettings } from '../settings/SettingsProvider';
import { useBoardInput } from '../useBoardInput';
import { Btn } from '../ui';

type Status = 'playing' | 'solved' | 'failed';

/** Espera o progresso carregar e escolhe o puzzle inicial. */
export function PuzzleScreen({ groupId, onExit, pool }: { groupId: string; onExit: () => void; /** Lista própria de exercícios (ex.: os seus erros). */ pool?: Puzzle[] }) {
  const { loaded } = useProgress();
  if (!loaded) return <SafeAreaView style={styles.root} />;
  return <PuzzleSession groupId={groupId} onExit={onExit} pool={pool ?? PUZZLES} />;
}

function PuzzleSession({ groupId, onExit, pool }: { groupId: string; onExit: () => void; pool: Puzzle[] }) {
  const { progress } = useProgress();
  const group = PUZZLE_GROUPS.find((g) => g.id === groupId) ?? PUZZLE_GROUPS[0];
  const [puzzle, setPuzzle] = useState<Puzzle | null>(() => nextPuzzle(progress, pool, dayKey(), group.filter));

  if (!puzzle) {
    return (
      <SafeAreaView style={styles.root}>
        <Btn label="‹ Menu" tone="gray" onPress={onExit} />
        <Text style={styles.msg}>Nenhum puzzle disponível.</Text>
      </SafeAreaView>
    );
  }
  return (
    <PuzzleBoard
      key={puzzle.id}
      puzzle={puzzle}
      pool={pool}
      onExit={onExit}
      onNext={() => setPuzzle(nextPuzzle(progress, pool, dayKey(), group.filter, puzzle.id))}
    />
  );
}

/** Uma tentativa de puzzle. Trocar de puzzle remonta o componente (key), zerando todo o estado. */
function PuzzleBoard({ puzzle, pool, onExit, onNext }: { puzzle: Puzzle; pool: Puzzle[]; onExit: () => void; onNext: () => void }) {
  const { progress, savePuzzle } = useProgress();
  const { feedback } = useSettings();
  const game = useMemo(() => new Game(puzzle.fen), [puzzle.fen]);
  const [, rerender] = useReducer((n: number) => n + 1, 0);
  const [solIdx, setSolIdx] = useState(0); // posição na linha de solução
  const [status, setStatus] = useState<Status>('playing');
  const [msg, setMsg] = useState('');
  const [hintLevel, setHintLevel] = useState(0);
  const mistake = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, []);

  function markMistake() {
    if (!mistake.current) { mistake.current = true; savePuzzle(puzzle.id, false); }
  }

  function playLater(uci: string, delay: number, after?: () => void) {
    timers.current.push(setTimeout(() => {
      const m = parseUciMove(uci);
      game.move(m.from as Square, m.to as Square, m.promotion);
      rerender();
      after?.();
    }, delay));
  }

  const input = useBoardInput(game, status === 'playing' && game.turn === puzzle.turn, (uci) => {
    const correct = uci === puzzle.solution[solIdx] || game.status.kind === 'checkmate' || !!puzzle.accept?.includes(uci);
    if (!correct) {
      feedback('wrong');
      markMistake();
      setMsg('Não é esse. Tente de novo!');
      return false;
    }
    setHintLevel(0);
    if (solIdx >= puzzle.solution.length - 1 || game.status.kind === 'checkmate') {
      setStatus('solved');
      feedback('right');
      if (!mistake.current) savePuzzle(puzzle.id, true);
      setMsg(mistake.current ? 'Resolvido — mas teve erro no caminho. Vai voltar para revisão.' : 'Correto! 🎉');
    } else {
      setMsg('Bom lance! Continue…');
      playLater(puzzle.solution[solIdx + 1], 450);
      setSolIdx(solIdx + 2);
    }
    return true;
  });

  function showSolution() {
    markMistake();
    const seq = puzzle.solution.slice(solIdx);
    seq.forEach((u, k) => playLater(u, 600 * (k + 1), k === seq.length - 1 ? () => {
      setStatus('failed');
      setMsg('Essa era a solução. Esse puzzle vai voltar para revisão.');
    } : undefined));
    setSolIdx(puzzle.solution.length);
  }

  const expected = puzzle.solution[solIdx];
  const hintSquares: Square[] =
    hintLevel === 0 || !expected || status !== 'playing' ? [] : hintLevel === 1 ? [expected.slice(0, 2) as Square] : [expected.slice(0, 2) as Square, expected.slice(2, 4) as Square];
  const last = game.lastMove;
  const stars = '★'.repeat(puzzle.difficulty) + '☆'.repeat(3 - puzzle.difficulty);
  const today = dayKey();

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <Btn label="‹ Menu" tone="gray" onPress={onExit} />
        <Text style={styles.title}>🔥 {currentStreak(progress, today)}  ·  Revisar: {dueCount(progress, pool, today)}</Text>
      </View>
      <Text style={styles.theme}>{puzzle.theme}  {stars}</Text>
      <Text style={styles.turn}>{puzzle.note ?? `${puzzle.turn === 'w' ? 'Brancas' : 'Pretas'} jogam e ganham`}</Text>
      <Board
        board={game.board}
        selected={input.selected}
        targets={input.targets}
        lastMove={last ? { from: last.from, to: last.to } : undefined}
        checkSquare={game.checkedKingSquare()}
        hint={hintSquares.length ? { from: hintSquares[0], to: hintSquares[hintSquares.length - 1] } : null}
        flipped={puzzle.turn === 'b'}
        onPressSquare={input.onPressSquare}
      />
      <Text style={[styles.msg, status === 'solved' && styles.ok]}>{msg || 'Encontre o melhor lance.'}</Text>
      <View style={styles.buttons}>
        {status === 'playing' ? (
          <>
            <Btn label={hintLevel === 0 ? '💡 Dica' : '💡 Mais dica'} tone="blue" disabled={hintLevel >= 2} onPress={() => setHintLevel((h) => h + 1)} />
            <Btn label="Ver solução" tone="gray" onPress={showSolution} />
          </>
        ) : (
          <Btn label="Próximo puzzle ›" onPress={onNext} />
        )}
      </View>
      <PromotionModal visible={!!input.pending} onChoose={input.choosePromotion} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#262421', alignItems: 'center', paddingTop: 36 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, alignSelf: 'stretch', paddingHorizontal: 12 },
  title: { color: '#fff', fontSize: 15, fontWeight: '700' },
  theme: { color: '#fff', fontSize: 18, fontWeight: '800', marginTop: 10 },
  turn: { color: '#bababa', marginBottom: 10 },
  msg: { color: '#fff', fontSize: 16, marginTop: 14, paddingHorizontal: 16, textAlign: 'center' },
  ok: { color: '#8fd36b', fontWeight: '700' },
  buttons: { flexDirection: 'row', gap: 10, marginTop: 14 },
});
