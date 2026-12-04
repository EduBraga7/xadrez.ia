import { Chess } from 'chess.js';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppWidth } from '../useAppWidth';
import { CLASS_LABEL, GameReview, MoveClass, MoveReview, analyzeGame } from '../analysis/analyze';
import { GameInfo, replay } from '../analysis/pgn';
import { loadGames, loadReview, saveReview } from '../analysis/storage';
import { Board } from '../components/Board';
import { EvalBar } from '../components/EvalBar';
import { Game, Square } from '../chess/game';
import { useEngine } from '../engine/EngineProvider';
import { CoachCard } from '../components/CoachCard';
import { moveFacts } from '../coach/facts';
import { useCoach } from '../coach/useCoach';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Btn, IconBtn, ColorDot, ScreenHeader } from '../ui';
import { C } from '../theme';

const COLOR: Record<MoveClass, string> = { best: '#8fd36b', good: '#b5d99c', inaccuracy: '#f0c050', mistake: '#f09040', blunder: '#ee5a4f' };

export function ReviewScreen({ gameId, onBack }: { gameId: string; onBack: () => void }) {
  const { engine, status } = useEngine();
  const { width } = useAppWidth();
  const insets = useSafeAreaInsets();
  const top = { paddingTop: insets.top + 8 };
  const [info, setInfo] = useState<GameInfo | null>(null);
  const [review, setReview] = useState<GameReview | null>(null);
  const [progress, setProgress] = useState<[number, number]>([0, 1]);
  const [error, setError] = useState('');
  const [cur, setCur] = useState(0); // 0 = posição inicial; n = depois do lance n
  const [showBefore, setShowBefore] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const cancelled = useRef(false);
  const coach = useCoach();

  useEffect(() => { loadGames().then((l) => setInfo(l.find((g) => g.id === gameId) ?? null)); }, [gameId]);

  useEffect(() => {
    cancelled.current = false;
    return () => { cancelled.current = true; engine?.stop(); };
  }, [engine]);

  useEffect(() => {
    if (!info) return;
    let alive = true;
    (async () => {
      const cached = await loadReview(info.id);
      if (cached) { if (alive) setReview(cached); return; }
      if (!engine) return;
      try {
        const r = await analyzeGame(
          info.pgn,
          async (fen) => {
            const s = await engine.search(fen, 'depth 12 movetime 350', { 'Skill Level': 20 });
            return { score: s.score, bestMove: s.bestMove };
          },
          (d, t) => alive && setProgress([d, t]),
          () => cancelled.current || !alive,
        );
        if (r && alive) { setReview(r); saveReview(info.id, r); }
      } catch (e: any) { if (alive) setError(String(e?.message ?? e)); }
    })();
    return () => { alive = false; };
  }, [info, engine]);

  const fens = useMemo(() => (info ? replay(info.pgn).fens : []), [info]);
  const move: MoveReview | null = review && cur > 0 ? review.moves[cur - 1] : null;
  const fen = move && showBefore ? move.fenBefore : fens[cur];
  const game = useMemo(() => (fen ? new Game(fen) : null), [fen]);
  const boardSize = Math.min(width, 520);

  if (!info) return <View style={[styles.root, top]}><ScreenHeader title="Partida" onBack={onBack} /><Text style={styles.text}>Partida não encontrada.</Text></View>;

  const header = (
    <ScreenHeader title={`${info.white} × ${info.black}`} onBack={onBack} />
  );

  if (!review) {
    return (
      <View style={[styles.root, top]}>
        {header}
        <Text style={styles.text}>
          {error || (status === 'error' ? 'O motor não carregou.' : status === 'loading' ? 'Carregando o motor…' : `Analisando… posição ${progress[0]} de ${progress[1]}`)}
        </Text>
        <View style={styles.progress}><View style={[styles.progressFill, { width: `${(progress[0] / progress[1]) * 100}%` }]} /></View>
      </View>
    );
  }

  const key = review.moves.filter((m) => m.cls === 'mistake' || m.cls === 'blunder');
  const bestSan = (m: MoveReview) => {
    if (!m.bestUci) return null;
    try { return new Chess(m.fenBefore).move({ from: m.bestUci.slice(0, 2), to: m.bestUci.slice(2, 4), promotion: m.bestUci[4] })?.san ?? null; } catch { return null; }
  };
  const label = (m: MoveReview) => `${Math.ceil(m.ply / 2)}${m.color === 'w' ? '.' : '...'} ${m.san}`;
  const last = move && !showBefore ? { from: move.uci.slice(0, 2) as Square, to: move.uci.slice(2, 4) as Square } : undefined;
  const hint = move && showBefore && move.bestUci ? { from: move.bestUci.slice(0, 2) as Square, to: move.bestUci.slice(2, 4) as Square } : null;
  const patterns = (side: 'w' | 'b') => Object.entries(review.tags[side]).map(([t, n]) => `${t} ×${n}`).join(' · ') || 'nenhum padrão claro';

  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={[styles.scroll, top, { paddingBottom: insets.bottom + 24 }]}>
      {header}
      <View style={styles.summary}>
        {(['w', 'b'] as const).map((s) => (
          <View key={s} style={styles.sideBox}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><ColorDot color={s} /><Text style={styles.sideTitle}>{s === 'w' ? 'Brancas' : 'Pretas'}  {Math.round(review.accuracy[s])}%</Text></View>
            <Text style={styles.small}>
              {review.counts[s].blunder} graves · {review.counts[s].mistake} erros · {review.counts[s].inaccuracy} imprecisões
            </Text>
            <Text style={styles.small}>Padrões: {patterns(s)}</Text>
          </View>
        ))}
      </View>

      {game && <EvalBar score={{ cp: move ? move.cpAfter : 0 }} width={boardSize} />}
      <View style={{ height: 8 }} />
      {game && (
        <Board board={game.board} selected={null} targets={[]} lastMove={last} hint={hint} checkSquare={game.checkedKingSquare()} flipped={flipped} onPressSquare={() => {}} />
      )}

      <View style={styles.nav}>
        <IconBtn icon="first" label="Início" disabled={cur === 0} onPress={() => { setCur(0); setShowBefore(false); coach.clear(); }} />
        <IconBtn icon="prev" label="Anterior" disabled={cur === 0} onPress={() => { setCur(cur - 1); setShowBefore(false); coach.clear(); }} />
        <Text style={styles.ply}>{cur} / {review.moves.length}</Text>
        <IconBtn icon="next" label="Próximo" disabled={cur >= review.moves.length} onPress={() => { setCur(cur + 1); setShowBefore(false); coach.clear(); }} />
        <IconBtn icon="last" label="Fim" disabled={cur >= review.moves.length} onPress={() => { setCur(review.moves.length); setShowBefore(false); coach.clear(); }} />
        <IconBtn icon="flip" label="Girar" onPress={() => setFlipped((f) => !f)} />
      </View>

      {move && (
        <View style={styles.card}>
          <Text style={[styles.cardTitle, { color: COLOR[move.cls] }]}>{label(move)} — {CLASS_LABEL[move.cls]}{move.loss >= 5 ? ` (−${Math.round(move.loss)}% de chance)` : ''}</Text>
          {move.tag && <Text style={styles.text}>Padrão: {move.tag}</Text>}
          <Btn
            label={coach.loading ? 'Coach pensando…' : coach.answers[`${gameId}:${move.ply}`] ? '🎓 Ver explicação de novo' : '🎓 Pedir explicação ao coach'}
            tone="green"
            disabled={coach.loading}
            onPress={() => {
              const key = `${gameId}:${move.ply}`;
              const saved = coach.answers[key];
              if (saved) coach.show(saved); else coach.ask(key, moveFacts(move));
            }}
          />
          <CoachCard loading={coach.loading} text={coach.text} error={coach.error} />
          {move.cls !== 'best' && move.cls !== 'good' && bestSan(move) && (
            <>
              <Text style={styles.text}>O motor preferia {bestSan(move)}.</Text>
              <Btn label={showBefore ? 'Voltar ao lance jogado' : 'Mostrar o melhor lance'} tone="blue" onPress={() => setShowBefore((v) => !v)} />
            </>
          )}
        </View>
      )}

      <Text style={styles.section}>Momentos críticos</Text>
      {key.length === 0 && <Text style={styles.small}>Nenhum erro grave. Boa partida!</Text>}
      {key.map((m) => (
        <Btn key={m.ply} tone="gray" label={`${label(m)}  ·  ${CLASS_LABEL[m.cls]}${m.tag ? ` · ${m.tag}` : ''}`} onPress={() => { setCur(m.ply); setShowBefore(false); coach.clear(); }} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, padding: 16, gap: 12, backgroundColor: C.bg },
  scroll: { padding: 16, gap: 10, alignItems: 'stretch' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { color: C.text, fontSize: 18, fontWeight: '800', flex: 1 },
  text: { color: C.text, fontSize: 15 },
  small: { color: C.muted, fontSize: 13 },
  section: { color: C.muted, fontWeight: '700', marginTop: 8 },
  progress: { height: 8, backgroundColor: C.card, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: 8, backgroundColor: '#5d9948' },
  summary: { gap: 8 },
  sideBox: { backgroundColor: C.card, padding: 10, borderRadius: 8, gap: 2 },
  sideTitle: { color: C.text, fontWeight: '800', fontSize: 16 },
  nav: { flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', marginTop: 8, flexWrap: 'wrap' },
  ply: { color: C.text, minWidth: 60, textAlign: 'center' },
  card: { backgroundColor: C.card, padding: 12, borderRadius: 10, gap: 6 },
  cardTitle: { fontSize: 16, fontWeight: '800' },
});
