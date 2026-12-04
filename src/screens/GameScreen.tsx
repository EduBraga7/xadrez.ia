import React, { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Board } from '../components/Board';
import { EvalBar } from '../components/EvalBar';
import { Game, PromotionPiece, Square } from '../chess/game';
import { useEngine } from '../engine/EngineProvider';
import { LEVELS, levelSearch } from '../engine/levels';
import { Score, parseUciMove } from '../engine/uci';
import { CoachCard } from '../components/CoachCard';
import { nullMoveFen, positionFacts } from '../coach/facts';
import { useCoach } from '../coach/useCoach';
import { newGameId, playedGameInfo } from '../analysis/saved';
import { removeGame, saveGame } from '../analysis/storage';
import { Btn, IconBtn } from '../ui';
import { C, R } from '../theme';
import type { GameConfig } from './MenuScreen';

const PROMO: { p: PromotionPiece; label: string }[] = [
  { p: 'q', label: '♛ Dama' }, { p: 'r', label: '♜ Torre' },
  { p: 'b', label: '♝ Bispo' }, { p: 'n', label: '♞ Cavalo' },
];

function statusText(g: Game): string {
  const s = g.status;
  if (s.kind === 'checkmate') return `Xeque-mate! ${s.winner === 'w' ? 'Brancas' : 'Pretas'} vencem.`;
  if (s.kind === 'draw') {
    const why = { stalemate: 'afogamento', insufficient: 'material insuficiente', repetition: 'repetição', 'fifty-moves': 'regra dos 50 lances' }[s.reason];
    return `Empate por ${why}.`;
  }
  return `${g.turn === 'w' ? 'Brancas' : 'Pretas'} jogam${s.check ? ' — xeque!' : ''}`;
}

const today = () => new Date().toISOString().slice(0, 10).replace(/-/g, '.');

function PlayerBar({ name, sub, color, active }: { name: string; sub?: string; color: 'w' | 'b'; active: boolean }) {
  return (
    <View style={styles.player}>
      <View style={[styles.piece, color === 'w' ? styles.pieceW : styles.pieceB]} />
      <View style={{ flex: 1 }}>
        <Text style={styles.playerName}>{name}</Text>
        {!!sub && <Text style={styles.playerSub}>{sub}</Text>}
      </View>
      {active && <View style={styles.turnDot} />}
    </View>
  );
}

function Pill({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.pill, on && styles.pillOn]}>
      <Text style={[styles.pillText, on && { color: C.text }]}>{on ? '✓ ' : ''}{label}</Text>
    </Pressable>
  );
}

export function GameScreen({ config, onExit }: { config: GameConfig; onExit: () => void }) {
  const { engine } = useEngine();
  const insets = useSafeAreaInsets();
  const vsComputer = config.mode === 'computer';
  const playerColor = config.mode === 'computer' ? config.playerColor : null;
  const level = config.mode === 'computer' ? LEVELS.find((l) => l.id === config.levelId)! : null;

  const game = useMemo(() => new Game(), []);
  const [, rerender] = useReducer((n: number) => n + 1, 0);
  const [selected, setSelected] = useState<Square | null>(null);
  const [pending, setPending] = useState<{ from: Square; to: Square } | null>(null);
  const [flipped, setFlipped] = useState(playerColor === 'b');
  const [hint, setHint] = useState<{ from: Square; to: Square } | null>(null);
  const [hintBusy, setHintBusy] = useState(false);
  const [showThreats, setShowThreats] = useState(false);
  const [showEval, setShowEval] = useState(true);
  const [score, setScore] = useState<Score | null>(null);
  // Muda a cada lance/desfazer; respostas do motor de uma versão antiga são descartadas.
  const version = useRef(0);
  const coach = useCoach();
  const [coachBusy, setCoachBusy] = useState(false);
  const { width } = useWindowDimensions();
  const boardSize = Math.min(width, 520);
  const historyRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  // Identidade da partida salva (muda em "Novo").
  const gameId = useRef(newGameId());
  const saved = useRef(false);

  const over = game.status.kind !== 'playing';
  const humanTurn = !vsComputer || game.turn === playerColor;
  const thinking = vsComputer && !over && !humanTurn;
  const targets = selected && humanTurn ? game.legalTargets(selected) : [];
  const last = game.lastMove;
  const fen = game.fen;
  const opponentMoved = !!last && vsComputer && last.color !== playerColor;

  // Salva a partida no celular a cada lance (e remove se voltou ao início).
  useEffect(() => {
    if (game.history.length === 0) {
      if (saved.current) { saved.current = false; removeGame(gameId.current); }
      return;
    }
    const pgn = game.pgn({
      Event: 'Partida no Xadrez IA', Site: 'Xadrez IA', Date: today(),
      White: playerColor === 'b' ? level!.name : playerColor === 'w' ? 'Você' : 'Brancas',
      Black: playerColor === 'w' ? level!.name : playerColor === 'b' ? 'Você' : 'Pretas',
      Result: game.result,
    });
    const info = playedGameInfo(pgn, gameId.current, playerColor);
    if (info) { saved.current = true; saveGame(info); }
  }, [fen]); // eslint-disable-line react-hooks/exhaustive-deps

  // Lance do computador.
  useEffect(() => {
    if (!vsComputer || !engine || over || humanTurn || !level) return;
    const ver = version.current;
    const { go, opts } = levelSearch(level);
    engine.search(fen, go, opts).then((r) => {
      if (ver !== version.current) return;
      if (r.bestMove) {
        const m = parseUciMove(r.bestMove);
        game.move(m.from as Square, m.to as Square, m.promotion);
      }
      version.current++;
      rerender();
    });
  }, [fen, engine]); // eslint-disable-line react-hooks/exhaustive-deps

  // Avaliação da posição (barra), feita quando é a vez do jogador.
  useEffect(() => {
    if (!vsComputer || !engine || !showEval || over || !humanTurn) return;
    const ver = version.current;
    engine.search(fen, 'depth 10 movetime 400', { 'Skill Level': 20 }).then((r) => {
      if (ver === version.current && r.score) setScore(r.score);
    });
  }, [fen, engine, showEval]); // eslint-disable-line react-hooks/exhaustive-deps

  function invalidate() {
    version.current++;
    setHint(null);
    setSelected(null);
    engine?.stop();
  }

  function afterHumanMove() {
    version.current++;
    coach.clear();
    engine?.stop(); // interrompe avaliação/dica em andamento da posição anterior
    setHint(null);
    setSelected(null);
    rerender();
  }

  function onPressSquare(sq: Square) {
    if (over || !humanTurn) return;
    if (selected && targets.includes(sq)) {
      if (game.isPromotion(selected, sq)) setPending({ from: selected, to: sq });
      else { game.move(selected, sq); afterHumanMove(); }
      return;
    }
    const piece = game.board.flat().find((p) => p && p.square === sq);
    setSelected(piece && piece.color === game.turn ? sq : null);
  }

  function choosePromotion(p: PromotionPiece) {
    if (pending) game.move(pending.from, pending.to, p);
    setPending(null);
    afterHumanMove();
  }

  function undo() {
    invalidate();
    if (vsComputer) {
      // Volta até ser a vez do jogador de novo.
      do { if (!game.undo()) break; } while (game.turn !== playerColor);
    } else game.undo();
    rerender();
  }

  function newGame() {
    invalidate();
    // A partida anterior continua salva; a nova ganha outro id.
    gameId.current = newGameId();
    saved.current = false;
    while (game.undo()) { /* limpa */ }
    setScore(null);
    rerender();
  }

  async function askHint() {
    if (!engine || !humanTurn || over) return;
    const ver = version.current;
    setHintBusy(true);
    const r = await engine.search(fen, 'depth 16 movetime 1200', { 'Skill Level': 20 });
    setHintBusy(false);
    if (ver !== version.current || !r.bestMove) return;
    const m = parseUciMove(r.bestMove);
    setHint({ from: m.from as Square, to: m.to as Square });
    if (r.score) setScore(r.score);
  }

  async function askCoachAbout(question: 'best' | 'threat') {
    if (!engine || !humanTurn || over) return;
    const ver = version.current;
    setCoachBusy(true);
    coach.clear();
    try {
      // "Ameaças": analisa como se o jogador passasse a vez; o melhor lance do adversário é a ameaça.
      const lineFen = question === 'threat' ? nullMoveFen(fen) ?? fen : fen;
      const r = await engine.search(lineFen, 'depth 14 movetime 800', { 'Skill Level': 20 });
      if (ver !== version.current) return;
      await coach.ask(`${fen}:${question}`, positionFacts(fen, game.turn, question, r.pv, r.score, lineFen));
    } finally {
      setCoachBusy(false);
    }
  }

  const sans = game.history.map((m) => m.san);
  const pairs: string[] = [];
  for (let i = 0; i < sans.length; i += 2) pairs.push(`${i / 2 + 1}. ${sans[i]} ${sans[i + 1] ?? ''}`);

  const threatColor = playerColor ?? game.turn;
  const threats = showThreats && !over ? game.threatenedPieces(threatColor) : [];

  // Quem aparece em cima/embaixo depende de o tabuleiro estar girado.
  const bottomColor: 'w' | 'b' = flipped ? 'b' : 'w';
  const topColor: 'w' | 'b' = flipped ? 'w' : 'b';
  const sideName = (c: 'w' | 'b') =>
    vsComputer ? (c === playerColor ? 'Você' : level!.name) : c === 'w' ? 'Brancas' : 'Pretas';
  const sideSub = (c: 'w' | 'b') => (vsComputer && c !== playerColor ? `Computador · ~${level!.approxElo}` : undefined);

  const statusMsg = thinking
    ? `${level!.name} está pensando…`
    : over
      ? statusText(game)
      : opponentMoved
        ? `${level!.name} jogou ${last!.san}${game.status.kind === 'playing' && game.status.check ? ' — xeque!' : ''}`
        : statusText(game);

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <Pressable onPress={onExit} style={styles.back} hitSlop={8}><Text style={styles.backText}>‹</Text></Pressable>
        <Text style={styles.title}>{vsComputer ? 'Contra o computador' : 'Dois jogadores'}</Text>
        <View style={styles.back} />
      </View>

      <ScrollView contentContainerStyle={{ alignItems: 'center', paddingBottom: insets.bottom + 24 }} showsVerticalScrollIndicator={false}>
        <View style={{ width: boardSize, paddingHorizontal: 12 }}>
          <PlayerBar name={sideName(topColor)} sub={sideSub(topColor)} color={topColor} active={!over && game.turn === topColor} />
        </View>
        {vsComputer && showEval && <EvalBar score={score} width={boardSize} />}
        <Board
          board={game.board}
          selected={selected}
          targets={targets}
          lastMove={last ? { from: last.from, to: last.to } : undefined}
          lastMoveBy={opponentMoved ? 'opponent' : 'me'}
          checkSquare={game.checkedKingSquare()}
          hint={hint}
          threats={threats}
          flipped={flipped}
          onPressSquare={onPressSquare}
        />
        <View style={{ width: boardSize, paddingHorizontal: 12 }}>
          <PlayerBar name={sideName(bottomColor)} sub={sideSub(bottomColor)} color={bottomColor} active={!over && game.turn === bottomColor} />
        </View>

        <View style={[styles.status, opponentMoved && !over && styles.statusOpp, over && styles.statusEnd]}>
          <Text style={styles.statusText}>{statusMsg}</Text>
        </View>

        <View style={[styles.actions, { width: boardSize }]}>
          {vsComputer && <IconBtn icon="💡" label={hintBusy ? '…' : 'Dica'} tone="blue" disabled={!humanTurn || over || hintBusy} onPress={askHint} />}
          {vsComputer && <IconBtn icon="🎓" label={coachBusy ? '…' : 'Por quê?'} tone="green" disabled={!humanTurn || over || coachBusy} onPress={() => askCoachAbout('best')} />}
          {vsComputer && <IconBtn icon="⚠️" label="Ameaças?" disabled={!humanTurn || over || coachBusy} onPress={() => askCoachAbout('threat')} />}
          <IconBtn icon="↩️" label="Desfazer" onPress={undo} />
          <IconBtn icon="🔄" label="Girar" onPress={() => setFlipped((f) => !f)} />
          <IconBtn icon="➕" label="Novo" onPress={newGame} />
        </View>

        <CoachCard loading={coach.loading} text={coach.text} error={coach.error} />

        {vsComputer && (
          <View style={styles.pills}>
            <Pill label="Avisar peças ameaçadas" on={showThreats} onPress={() => setShowThreats((v) => !v)} />
            <Pill label="Barra de avaliação" on={showEval} onPress={() => setShowEval((v) => !v)} />
          </View>
        )}

        <View style={[styles.history, { width: boardSize }]}>
          <ScrollView ref={historyRef} horizontal showsHorizontalScrollIndicator={false} onContentSizeChange={() => historyRef.current?.scrollToEnd({ animated: true })} contentContainerStyle={{ gap: 8, paddingHorizontal: 12 }}>
            {pairs.length === 0 ? <Text style={styles.historyEmpty}>Faça o primeiro lance.</Text> : pairs.map((p, i) => <Text key={i} style={styles.historyItem}>{p}</Text>)}
          </ScrollView>
        </View>
      </ScrollView>

      <Modal transparent visible={!!pending} animationType="fade">
        <View style={styles.modalBg}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Promover peão para:</Text>
            {PROMO.map(({ p, label }) => <Btn key={p} label={label} onPress={() => choosePromotion(p)} />)}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingBottom: 6 },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' },
  backText: { color: C.text, fontSize: 26, lineHeight: 28, marginTop: -2 },
  title: { color: C.text, fontSize: 16, fontWeight: '700' },
  player: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  piece: { width: 26, height: 26, borderRadius: 13, borderWidth: 2 },
  pieceW: { backgroundColor: '#f0f0f0', borderColor: '#bbb' },
  pieceB: { backgroundColor: '#2b2b2b', borderColor: '#777' },
  playerName: { color: C.text, fontWeight: '700', fontSize: 15 },
  playerSub: { color: C.muted, fontSize: 12 },
  turnDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.green },
  status: { marginTop: 8, backgroundColor: C.card, paddingVertical: 8, paddingHorizontal: 16, borderRadius: 999 },
  statusOpp: { backgroundColor: '#4a3a1c' },
  statusEnd: { backgroundColor: '#2f4a3a' },
  statusText: { color: C.text, fontWeight: '600', fontSize: 14 },
  actions: { flexDirection: 'row', gap: 6, marginTop: 12, paddingHorizontal: 8 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12, paddingHorizontal: 12, justifyContent: 'center' },
  pill: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 999, backgroundColor: C.card, borderWidth: 1, borderColor: C.line },
  pillOn: { borderColor: C.green },
  pillText: { color: C.muted, fontSize: 12, fontWeight: '600' },
  history: { marginTop: 12 },
  historyItem: { color: C.muted, fontSize: 14, backgroundColor: C.card, paddingVertical: 4, paddingHorizontal: 10, borderRadius: R.sm, overflow: 'hidden' },
  historyEmpty: { color: C.muted, fontSize: 14 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center' },
  modal: { backgroundColor: C.card, padding: 20, borderRadius: R.lg, gap: 10, minWidth: 240 },
  modalTitle: { color: C.text, fontSize: 16, fontWeight: '700', marginBottom: 6 },
});
