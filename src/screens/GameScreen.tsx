import React, { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { Modal, SafeAreaView, ScrollView, StyleSheet, Switch, Text, View, useWindowDimensions } from 'react-native';
import { Board } from '../components/Board';
import { EvalBar } from '../components/EvalBar';
import { Game, PromotionPiece, Square } from '../chess/game';
import { useEngine } from '../engine/EngineProvider';
import { LEVELS, levelSearch } from '../engine/levels';
import { Score, parseUciMove } from '../engine/uci';
import { CoachCard } from '../components/CoachCard';
import { nullMoveFen, positionFacts } from '../coach/facts';
import { useCoach } from '../coach/useCoach';
import { Btn } from '../ui';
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

export function GameScreen({ config, onExit }: { config: GameConfig; onExit: () => void }) {
  const { engine } = useEngine();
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

  const over = game.status.kind !== 'playing';
  const humanTurn = !vsComputer || game.turn === playerColor;
  const thinking = vsComputer && !over && !humanTurn;
  const targets = selected && humanTurn ? game.legalTargets(selected) : [];
  const last = game.lastMove;
  const fen = game.fen;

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
  const title = vsComputer ? `vs ${level!.name} (~${level!.approxElo})` : 'Dois jogadores';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Btn label="‹ Menu" tone="gray" onPress={onExit} />
        <Text style={styles.title}>{title}</Text>
      </View>
      <Text style={styles.status}>{thinking ? 'Computador pensando…' : statusText(game)}</Text>
      {vsComputer && showEval && <EvalBar score={score} width={boardSize} />}
      <View style={{ height: 8 }} />
      <Board
        board={game.board}
        selected={selected}
        targets={targets}
        lastMove={last ? { from: last.from, to: last.to } : undefined}
        checkSquare={game.checkedKingSquare()}
        hint={hint}
        threats={threats}
        flipped={flipped}
        onPressSquare={onPressSquare}
      />
      <View style={styles.buttons}>
        {vsComputer && <Btn label={hintBusy ? 'Pensando…' : '💡 Dica'} tone="blue" disabled={!humanTurn || over || hintBusy} onPress={askHint} />}
        {vsComputer && <Btn label={coachBusy ? 'Coach…' : '🎓 Por quê?'} tone="green" disabled={!humanTurn || over || coachBusy} onPress={() => askCoachAbout('best')} />}
        {vsComputer && <Btn label="⚠️ Ameaças?" tone="gray" disabled={!humanTurn || over || coachBusy} onPress={() => askCoachAbout('threat')} />}
        <Btn label="Desfazer" tone="gray" onPress={undo} />
        <Btn label="Girar" tone="gray" onPress={() => setFlipped((f) => !f)} />
        <Btn label="Novo" onPress={newGame} />
      </View>
      <CoachCard loading={coach.loading} text={coach.text} error={coach.error} />
      {vsComputer && (
        <View style={styles.switches}>
          <View style={styles.switchRow}><Switch value={showThreats} onValueChange={setShowThreats} /><Text style={styles.switchText}>Avisar peças ameaçadas</Text></View>
          <View style={styles.switchRow}><Switch value={showEval} onValueChange={setShowEval} /><Text style={styles.switchText}>Barra de avaliação</Text></View>
        </View>
      )}
      <ScrollView style={styles.history} contentContainerStyle={styles.historyContent}>
        <Text style={styles.historyText}>{pairs.join('   ') || 'Faça o primeiro lance.'}</Text>
      </ScrollView>

      <Modal transparent visible={!!pending} animationType="fade">
        <View style={styles.modalBg}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Promover peão para:</Text>
            {PROMO.map(({ p, label }) => <Btn key={p} label={label} onPress={() => choosePromotion(p)} />)}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#262421', alignItems: 'center', paddingTop: 36 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, alignSelf: 'stretch', paddingHorizontal: 12, marginBottom: 6 },
  title: { color: '#fff', fontSize: 16, fontWeight: '700' },
  status: { color: '#fff', fontSize: 16, fontWeight: '600', marginBottom: 8 },
  buttons: { flexDirection: 'row', gap: 8, marginTop: 12, flexWrap: 'wrap', justifyContent: 'center' },
  switches: { alignSelf: 'stretch', paddingHorizontal: 16, marginTop: 6 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  switchText: { color: '#d0d0d0' },
  history: { alignSelf: 'stretch', paddingHorizontal: 16, marginTop: 8 },
  historyContent: { paddingBottom: 24 },
  historyText: { color: '#bababa', fontSize: 15, lineHeight: 24 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center' },
  modal: { backgroundColor: '#3a3835', padding: 20, borderRadius: 12, gap: 10, minWidth: 220 },
  modalTitle: { color: '#fff', fontSize: 16, fontWeight: '700', marginBottom: 6 },
});
