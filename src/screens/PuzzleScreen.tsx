import React, { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
import { Btn, Icon, ScreenHeader } from '../ui';
import { C, R } from '../theme';

type Status = 'playing' | 'solved' | 'failed';

/** Espera o progresso carregar e escolhe o puzzle inicial. */
export function PuzzleScreen({ groupId, onExit, pool }: { groupId: string; onExit: () => void; /** Lista própria de exercícios (ex.: os seus erros). */ pool?: Puzzle[] }) {
  const insets = useSafeAreaInsets();
  const { loaded } = useProgress();
  if (!loaded) return <View style={[styles.root, { paddingTop: insets.top + 8 }]} />;
  return <PuzzleSession groupId={groupId} onExit={onExit} pool={pool ?? PUZZLES} />;
}

function PuzzleSession({ groupId, onExit, pool }: { groupId: string; onExit: () => void; pool: Puzzle[] }) {
  const insets = useSafeAreaInsets();
  const { progress } = useProgress();
  const group = PUZZLE_GROUPS.find((g) => g.id === groupId) ?? PUZZLE_GROUPS[0];
  const [puzzle, setPuzzle] = useState<Puzzle | null>(() => nextPuzzle(progress, pool, dayKey(), group.filter));

  if (!puzzle) {
    return (
      <View style={[styles.root, { paddingTop: insets.top + 8 }]}>
        <Btn label="‹ Menu" tone="gray" onPress={onExit} />
        <Text style={styles.msg}>Nenhum puzzle disponível.</Text>
      </View>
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
  const insets = useSafeAreaInsets();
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
    <View style={[styles.root, { paddingTop: insets.top + 8 }]}>
      <View style={styles.headerWrap}>
        <ScreenHeader
          title="Táticas"
          onBack={onExit}
          right={<View style={styles.badge}><Icon name="flame" size={16} color={C.green} /><Text style={styles.badgeText}>{currentStreak(progress, today)}</Text><Text style={styles.badgeMuted}>· revisar {dueCount(progress, pool, today)}</Text></View>}
        />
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
            <Btn label={hintLevel === 0 ? 'Dica' : 'Mais dica'} tone="blue" disabled={hintLevel >= 2} onPress={() => setHintLevel((h) => h + 1)} />
            <Btn label="Ver solução" tone="gray" onPress={showSolution} />
          </>
        ) : (
          <Btn label="Próximo puzzle ›" onPress={onNext} />
        )}
      </View>
      <PromotionModal visible={!!input.pending} onChoose={input.choosePromotion} color={game.turn} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg, alignItems: 'center' },
  headerWrap: { alignSelf: 'stretch', paddingHorizontal: 16 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.card, paddingVertical: 6, paddingHorizontal: 10, borderRadius: R.md },
  badgeText: { color: C.text, fontWeight: '800' },
  badgeMuted: { color: C.muted, fontSize: 13 },
  theme: { color: C.text, fontSize: 18, fontWeight: '800', marginTop: 10 },
  turn: { color: C.muted, marginBottom: 10 },
  msg: { color: C.text, fontSize: 16, marginTop: 14, paddingHorizontal: 16, textAlign: 'center' },
  ok: { color: '#8fd36b', fontWeight: '700' },
  buttons: { flexDirection: 'row', gap: 10, marginTop: 14 },
});
