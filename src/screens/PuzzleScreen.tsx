import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { Board } from '../components/Board';
import { PromotionModal } from '../components/PromotionModal';
import { Game, Square } from '../chess/game';
import { PUZZLES, PUZZLE_GROUPS } from '../puzzles';
import { nextPuzzle, dayKey, currentStreak, dueCount } from '../progress/progress';
import { useProgress } from '../progress/ProgressProvider';
import { useBoardInput } from '../useBoardInput';
import { parseUciMove } from '../engine/uci';
import { Btn } from '../ui';

type Status = 'playing' | 'solved' | 'failed';

export function PuzzleScreen({ groupId, onExit }: { groupId: string; onExit: () => void }) {
  const { progress, savePuzzle } = useProgress();
  const group = PUZZLE_GROUPS.find((g) => g.id === groupId) ?? PUZZLE_GROUPS[0];
  const [puzzleId, setPuzzleId] = useState<string | null>(null);
  const puzzle = useMemo(
    () => PUZZLES.find((p) => p.id === puzzleId) ?? nextPuzzle(progress, PUZZLES, dayKey(), group.filter),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [puzzleId],
  );

  const game = useMemo(() => new Game(puzzle?.fen), [puzzle?.id]);
  const idx = useRef(0); // posição na linha de solução
  const mistake = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [status, setStatus] = useState<Status>('playing');
  const [msg, setMsg] = useState<string>('');
  const [hintLevel, setHintLevel] = useState(0);
  const [, force] = useState(0);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Reinicia o estado ao trocar de puzzle.
  useEffect(() => {
    idx.current = 0; mistake.current = false;
    setStatus('playing'); setMsg(''); setHintLevel(0);
    timers.current.forEach(clearTimeout); timers.current = [];
  }, [puzzle?.id]);

  const input = useBoardInput(game, status === 'playing' && !!puzzle && game.turn === puzzle.turn, (uci) => {
    const p = puzzle!;
    const expected = p.solution[idx.current];
    const correct = uci === expected || game.status.kind === 'checkmate' || !!p.accept?.includes(uci);
    if (!correct) {
      if (!mistake.current) { mistake.current = true; savePuzzle(p.id, false); }
      setMsg('Não é esse. Tente de novo!');
      return false;
    }
    setHintLevel(0);
    if (idx.current >= p.solution.length - 1 || game.status.kind === 'checkmate') {
      finish();
    } else {
      setMsg('Bom lance! Continue…');
      const reply = p.solution[idx.current + 1];
      idx.current += 2;
      timers.current.push(setTimeout(() => {
        const m = parseUciMove(reply);
        game.move(m.from as Square, m.to as Square, m.promotion);
        input.rerender();
      }, 450));
    }
    return true;
  });

  function finish() {
    setStatus('solved');
    if (!mistake.current) savePuzzle(puzzle!.id, true);
    setMsg(mistake.current ? 'Resolvido — mas teve erro no caminho. Vai voltar para revisão.' : 'Correto! 🎉');
  }

  function showSolution() {
    if (!puzzle) return;
    if (!mistake.current) { mistake.current = true; savePuzzle(puzzle.id, false); }
    // Joga o restante da solução.
    const g = game;
    let i = idx.current;
    const seq = puzzle.solution.slice(i);
    seq.forEach((u, k) => timers.current.push(setTimeout(() => {
      const m = parseUciMove(u);
      g.move(m.from as Square, m.to as Square, m.promotion);
      input.rerender();
      if (k === seq.length - 1) { setStatus('failed'); setMsg('Essa era a solução. Esse puzzle vai voltar para revisão.'); }
    }, 600 * (k + 1))));
    idx.current = puzzle.solution.length;
  }

  function next() {
    const n = nextPuzzle(progress, PUZZLES, dayKey(), group.filter, puzzle?.id);
    setPuzzleId(n?.id ?? null);
  }

  if (!puzzle) {
    return (
      <SafeAreaView style={styles.root}>
        <Btn label="‹ Menu" tone="gray" onPress={onExit} />
        <Text style={styles.msg}>Nenhum puzzle disponível.</Text>
      </SafeAreaView>
    );
  }

  const expected = puzzle.solution[idx.current];
  const hintSquares: Square[] =
    hintLevel === 0 || !expected || status !== 'playing' ? [] : hintLevel === 1 ? [expected.slice(0, 2) as Square] : [expected.slice(0, 2) as Square, expected.slice(2, 4) as Square];
  const last = game.lastMove;
  const stars = '★'.repeat(puzzle.difficulty) + '☆'.repeat(3 - puzzle.difficulty);
  const today = dayKey();

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <Btn label="‹ Menu" tone="gray" onPress={onExit} />
        <Text style={styles.title}>🔥 {currentStreak(progress, today)}  ·  Revisar: {dueCount(progress, PUZZLES, today)}</Text>
      </View>
      <Text style={styles.theme}>{puzzle.theme}  {stars}</Text>
      <Text style={styles.turn}>{puzzle.turn === 'w' ? 'Brancas' : 'Pretas'} jogam e ganham</Text>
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
            <Btn label={hintLevel === 0 ? '💡 Dica' : '💡 Mais dica'} tone="blue" disabled={hintLevel >= 2} onPress={() => { setHintLevel((h) => h + 1); force((n) => n + 1); }} />
            <Btn label="Ver solução" tone="gray" onPress={showSolution} />
          </>
        ) : (
          <Btn label="Próximo puzzle ›" onPress={next} />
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
