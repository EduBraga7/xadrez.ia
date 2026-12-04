import React, { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppWidth } from '../useAppWidth';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Move } from 'chess.js';
import { Board } from '../components/Board';
import { Piece, PIECE_NAME } from '../components/Piece';
import { PromotionModal } from '../components/PromotionModal';
import { EvalBar } from '../components/EvalBar';
import { Game, PieceSymbol, PromotionPiece, Square } from '../chess/game';
import { useEngine } from '../engine/EngineProvider';
import { LEVELS, levelSearch } from '../engine/levels';
import { AdaptiveState, applyResult, levelForRating, loadAdaptive, saveAdaptive } from '../engine/adaptive';
import { analyzeGame } from '../analysis/analyze';
import { Score, parseUciMove } from '../engine/uci';
import { CoachCard } from '../components/CoachCard';
import { gameSummaryFacts, nullMoveFen, positionFacts } from '../coach/facts';
import { useCoach } from '../coach/useCoach';
import { Clocks, addIncrement, findTimeControl, formatClock, initialClocks, tick, timeoutResult } from '../chess/clock';
import { newGameId, playedGameInfo } from '../analysis/saved';
import { removeGame, saveGame, saveReview } from '../analysis/storage';
import { useProgress } from '../progress/ProgressProvider';
import { useSettings } from '../settings/SettingsProvider';
import { Icon, IconBtn } from '../ui';
import { C, R } from '../theme';
import type { GameConfig } from './MenuScreen';

function statusText(g: Game): string {
  const s = g.status;
  if (s.kind === 'checkmate') return `Xeque-mate! ${s.winner === 'w' ? 'Brancas' : 'Pretas'} vencem.`;
  if (s.kind === 'draw') {
    const why = { stalemate: 'afogamento', insufficient: 'material insuficiente', repetition: 'repetição', 'fifty-moves': 'regra dos 50 lances' }[s.reason];
    return `Empate por ${why}.`;
  }
  return `${g.turn === 'w' ? 'Brancas' : 'Pretas'} jogam${s.check ? ' — xeque!' : ''}`;
}

const VALUE: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const PIECE_LOST: Record<PieceSymbol, string> = { p: 'um peão seu', n: 'um cavalo seu', b: 'um bispo seu', r: 'uma torre sua', q: 'a sua dama', k: 'o seu rei' };

/** Peças capturadas por cada lado até o lance `upTo` (contando a partir de 1), da maior para a menor. */
function capturedUpTo(history: Move[], upTo: number): { w: PieceSymbol[]; b: PieceSymbol[]; lead: number } {
  const out = { w: [] as PieceSymbol[], b: [] as PieceSymbol[] };
  for (const m of history.slice(0, upTo)) if (m.captured) out[m.color].push(m.captured);
  const sum = (a: PieceSymbol[]) => a.reduce((n, p) => n + VALUE[p], 0);
  for (const k of ['w', 'b'] as const) out[k].sort((a, b) => VALUE[b] - VALUE[a]);
  return { ...out, lead: sum(out.w) - sum(out.b) }; // >0: brancas na frente
}

const today = () => new Date().toISOString().slice(0, 10).replace(/-/g, '.');

function PlayerBar({ name, sub, color, active, captured, lead, clock }: {
  name: string; sub?: string; color: 'w' | 'b'; active: boolean; captured: PieceSymbol[]; lead: number; clock?: number;
}) {
  // `captured` são peças do adversário (cor oposta) que este jogador já levou.
  const capColor = color === 'w' ? 'b' : 'w';
  return (
    <View style={styles.player}>
      <View style={[styles.piece, color === 'w' ? styles.pieceW : styles.pieceB]} />
      <View style={{ flex: 1 }}>
        <Text style={styles.playerName}>{name}</Text>
        {captured.length > 0 ? (
          <View style={styles.capRow}>
            <View style={styles.capChip}>
              {captured.map((p, i) => <Piece key={i} color={capColor} type={p} size={20} style={i > 0 ? { marginLeft: -7 } : undefined} />)}
            </View>
            {lead > 0 && <Text style={styles.lead}>+{lead}</Text>}
          </View>
        ) : !!sub && <Text style={styles.playerSub}>{sub}</Text>}
      </View>
      {clock !== undefined && (
        <View style={[styles.clock, active && styles.clockOn, clock < 10000 && styles.clockLow]}>
          <Text style={styles.clockText}>{formatClock(clock)}</Text>
        </View>
      )}
      {active && clock === undefined && <View style={styles.turnDot} />}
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
  const adaptive = config.mode === 'computer' && !!config.adaptive;
  // Bot adaptativo: o nível vem do rating salvo (carregado ao abrir a tela).
  const [adaptiveState, setAdaptiveState] = useState<AdaptiveState | null>(null);
  const [ratingChange, setRatingChange] = useState<{ from: number; to: number } | null>(null);
  // O nível fica fixo durante a partida; só muda em "Novo".
  const [adaptiveRating, setAdaptiveRating] = useState<number | null>(null);
  useEffect(() => {
    if (adaptive) loadAdaptive().then((s) => { setAdaptiveState(s); setAdaptiveRating(s.rating); });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const level = config.mode !== 'computer' ? null
    : adaptive ? levelForRating(adaptiveRating ?? 600)
    : LEVELS.find((l) => l.id === config.levelId)!;
  const [summaryBusy, setSummaryBusy] = useState(false);

  const game = useMemo(() => new Game(config.mode === 'computer' ? config.startFen : undefined), []); // eslint-disable-line react-hooks/exhaustive-deps
  const { finishGame } = useProgress();
  const { feedback } = useSettings();
  const prevPlies = useRef(0);
  const tc = config.mode === 'computer' ? findTimeControl(config.timeId) : null;
  const [clocks, setClocks] = useState<Clocks>(() => (tc ? initialClocks(tc) : { w: 0, b: 0 }));
  const [timeout, setTimeoutLoser] = useState<'w' | 'b' | null>(null);
  const lastTick = useRef(0);
  const clocksRef = useRef(clocks);
  const setClocksBoth = (c: Clocks) => { clocksRef.current = c; setClocks(c); };
  const counted = useRef(false);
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
  const { width, height, wide } = useAppWidth();
  // No computador o tabuleiro cresce até caber na altura da janela, com o painel ao lado.
  const boardSize = wide ? Math.max(360, Math.min(680, height - 230, width - 440)) : Math.min(width, 520);
  // No painel lateral os controles ocupam a largura do painel, não a do tabuleiro.
  const panelW = wide ? undefined : boardSize;
  // null = jogo ao vivo; número = revendo a posição após esse lance (0 = início).
  const [viewPly, setViewPly] = useState<number | null>(null);
  const historyRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  // Identidade da partida salva (muda em "Novo").
  const gameId = useRef(newGameId());
  const saved = useRef(false);

  const over = game.status.kind !== 'playing' || !!timeout;
  const humanTurn = !vsComputer || game.turn === playerColor;
  const thinking = vsComputer && !over && !humanTurn;
  const targets = selected && humanTurn ? game.legalTargets(selected) : [];
  const last = game.lastMove;
  const fen = game.fen;
  const hist = game.history;
  const total = hist.length;
  const viewing = viewPly !== null && viewPly < total;
  const shownPly = viewing ? viewPly! : total;
  // Posição mostrada: a atual ou a de um lance anterior (somente leitura).
  const viewFen = viewing ? (shownPly === 0 ? hist[0].before : hist[shownPly - 1].after) : fen;
  const viewGame = useMemo(() => (viewing ? new Game(viewFen) : game), [viewing, viewFen]); // eslint-disable-line react-hooks/exhaustive-deps
  const shownLast = shownPly > 0 ? hist[shownPly - 1] : undefined;
  const opponentMoved = !!last && vsComputer && last.color !== playerColor;
  const shownOpponentMoved = !!shownLast && vsComputer && shownLast.color !== playerColor;
  const caps = capturedUpTo(hist, shownPly);

  // Relógio: só corre depois do 1º lance e para quando a partida acaba. Quem fica sem tempo perde.
  useEffect(() => {
    if (!tc || over || game.history.length < 1) { lastTick.current = Date.now(); return; }
    lastTick.current = Date.now();
    const id = setInterval(() => {
      const now = Date.now();
      const dt = now - lastTick.current;
      lastTick.current = now;
      const turn = game.turn;
      const next = tick(clocksRef.current, turn, dt);
      setClocksBoth(next);
      if (next[turn] === 0) setTimeoutLoser(turn);
    }, 200);
    return () => clearInterval(id);
  }, [fen, over]); // eslint-disable-line react-hooks/exhaustive-deps

  // Acréscimo por lance para quem acabou de jogar.
  const incPlies = useRef(0);
  useEffect(() => {
    const n = game.history.length;
    const m = game.lastMove;
    if (tc && tc.inc > 0 && n > incPlies.current && m) setClocksBoth(addIncrement(clocksRef.current, m.color, tc));
    incPlies.current = n;
  }, [fen]); // eslint-disable-line react-hooks/exhaustive-deps

  // Vibração a cada lance novo (não ao desfazer ou recomeçar).
  useEffect(() => {
    const n = game.history.length;
    const m = game.lastMove;
    if (n > prevPlies.current && m) {
      const st = game.status;
      feedback(st.kind !== 'playing' ? 'end' : st.check ? 'check' : m.captured ? 'capture' : 'move');
    }
    prevPlies.current = n;
  }, [fen]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (timeout) feedback('end'); }, [timeout]); // eslint-disable-line react-hooks/exhaustive-deps

  // Conta a partida terminada contra o computador na meta do dia (uma vez por partida).
  useEffect(() => {
    if (over && vsComputer && !counted.current) {
      counted.current = true;
      finishGame();
      if (adaptive && adaptiveState && game.history.length >= 2) {
        const r = playerResult();
        const next = applyResult(adaptiveState, r === 'win' ? 1 : r === 'draw' ? 0.5 : 0);
        // Acontece uma vez por partida (protegido por `counted`).
        setAdaptiveState(next); // eslint-disable-line react-hooks/set-state-in-effect
        saveAdaptive(next);
        setRatingChange(
{ from: adaptiveState.rating, to: next.rating });
      }
    }
  }, [over]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Resultado do ponto de vista do jogador (só faz sentido com a partida terminada). */
  function playerResult(): 'win' | 'loss' | 'draw' {
    if (timeout) return timeout === playerColor ? 'loss' : 'win';
    const st = game.status;
    if (st.kind === 'checkmate') return st.winner === playerColor ? 'win' : 'loss';
    return 'draw';
  }

  function currentPgn() {
    return game.pgn({
      Event: 'Partida no Xadrez IA', Site: 'Xadrez IA', Date: today(),
      White: playerColor === 'b' ? level!.name : playerColor === 'w' ? 'Você' : 'Brancas',
      Black: playerColor === 'w' ? level!.name : playerColor === 'b' ? 'Você' : 'Pretas',
      Result: timeout ? timeoutResult(timeout) : game.result,
      ...(tc ? { TimeControl: `${tc.base}+${tc.inc}` } : {}),
    });
  }

  // Salva a partida no celular a cada lance (e remove se voltou ao início).
  useEffect(() => {
    if (game.history.length === 0) {
      if (saved.current) { saved.current = false; removeGame(gameId.current); }
      return;
    }
    const pgn = currentPgn();
    const info = playedGameInfo(pgn, gameId.current, playerColor);
    if (info) { saved.current = true; saveGame(info); }
  }, [fen, timeout]); // eslint-disable-line react-hooks/exhaustive-deps

  // Lance do computador.
  useEffect(() => {
    if (!vsComputer || !engine || over || humanTurn || !level) return;
    if (adaptive && adaptiveRating === null) return; // espera o rating carregar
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
  }, [fen, engine, adaptiveRating]); // eslint-disable-line react-hooks/exhaustive-deps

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
    if (viewing || over || !humanTurn) return;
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
    setViewPly(null);
    invalidate();
    if (vsComputer) {
      // Volta até ser a vez do jogador de novo.
      do { if (!game.undo()) break; } while (game.turn !== playerColor);
    } else game.undo();
    rerender();
  }

  function newGame() {
    setViewPly(null);
    invalidate();
    // A partida anterior continua salva; a nova ganha outro id.
    gameId.current = newGameId();
    saved.current = false;
    counted.current = false;
    setTimeoutLoser(null);
    setRatingChange(null);
    if (adaptiveState) setAdaptiveRating(adaptiveState.rating);
    coach.clear();
    if (tc) setClocksBoth(initialClocks(tc));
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

  /** Analisa a partida com o motor e pede ao coach um resumo com os momentos decisivos. */
  async function askSummary() {
    if (!engine || !over || !playerColor) return;
    const ver = version.current;
    setSummaryBusy(true);
    coach.clear();
    try {
      const review = await analyzeGame(
        currentPgn(),
        async (f) => {
          const r = await engine.search(f, 'depth 10 movetime 250', { 'Skill Level': 20 });
          return { score: r.score, bestMove: r.bestMove };
        },
        undefined,
        () => ver !== version.current,
      );
      if (!review || ver !== version.current) return;
      saveReview(gameId.current, review);
      await coach.ask(`${gameId.current}:summary`, gameSummaryFacts(review, playerColor, playerResult(), game.fen));
    } catch {
      coach.show('Não consegui analisar a partida agora.');
    } finally {
      setSummaryBusy(false);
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
  const sideSub = (c: 'w' | 'b') => (vsComputer && c !== playerColor ? (adaptive ? `Nível ${level!.approxElo}` : `Computador · ~${level!.approxElo}`) : undefined);

  const statusMsg = thinking
    ? `${level!.name} está pensando…`
    : over
      ? timeout ? `Tempo esgotado! ${timeout === 'w' ? 'Pretas' : 'Brancas'} vencem.` : statusText(game)
      : opponentMoved
        ? `${level!.name} jogou ${last!.san}${last!.captured ? ` e capturou ${PIECE_LOST[last!.captured]}` : ''}${game.status.kind === 'playing' && game.status.check ? ' — xeque!' : ''}`
        : statusText(game);

  // Tabuleiro (com jogadores e navegação) e painel de controles: empilhados no celular, lado a lado no computador.
  const boardColumn = (
    <>
        <View style={{ width: boardSize, paddingHorizontal: 12 }}>
          <PlayerBar name={sideName(topColor)} sub={sideSub(topColor)} color={topColor} active={!over && !viewing && game.turn === topColor} captured={caps[topColor]} lead={topColor === 'w' ? caps.lead : -caps.lead} clock={tc ? clocks[topColor] : undefined} />
        </View>
        {vsComputer && showEval && <EvalBar score={score} width={boardSize} />}
        <Board
          board={viewGame.board}
          selected={viewing ? null : selected}
          targets={viewing ? [] : targets}
          lastMove={shownLast ? { from: shownLast.from, to: shownLast.to } : undefined}
          lastMoveBy={shownOpponentMoved ? 'opponent' : 'me'}
          checkSquare={viewGame.checkedKingSquare()}
          hint={viewing ? null : hint}
          threats={viewing ? [] : threats}
          flipped={flipped}
          onPressSquare={onPressSquare}
          size={boardSize}
        />
        <View style={{ width: boardSize, paddingHorizontal: 12 }}>
          <PlayerBar name={sideName(bottomColor)} sub={sideSub(bottomColor)} color={bottomColor} active={!over && !viewing && game.turn === bottomColor} captured={caps[bottomColor]} lead={bottomColor === 'w' ? caps.lead : -caps.lead} clock={tc ? clocks[bottomColor] : undefined} />
        </View>

        <View style={[styles.nav, { width: boardSize }]}>
          <Pressable disabled={shownPly === 0} onPress={() => setViewPly(0)} style={[styles.navBtn, shownPly === 0 && styles.navOff]}><Icon name="first" size={18} color={shownPly === 0 ? C.muted : C.text} /></Pressable>
          <Pressable disabled={shownPly === 0} onPress={() => setViewPly(Math.max(0, shownPly - 1))} style={[styles.navBtn, styles.navWide, shownPly === 0 && styles.navOff]}><Icon name="prev" size={18} color={shownPly === 0 ? C.muted : C.text} /><Text style={styles.navText}>Lance anterior</Text></Pressable>
          <Pressable disabled={!viewing} onPress={() => setViewPly(shownPly + 1 >= total ? null : shownPly + 1)} style={[styles.navBtn, !viewing && styles.navOff]}><Icon name="next" size={18} color={!viewing ? C.muted : C.text} /></Pressable>
          <Pressable disabled={!viewing} onPress={() => setViewPly(null)} style={[styles.navBtn, !viewing && styles.navOff]}><Icon name="last" size={18} color={!viewing ? C.muted : C.text} /></Pressable>
        </View>
        {viewing && (
          <Pressable onPress={() => setViewPly(null)} style={styles.banner}>
            <Text style={styles.bannerText}>
              Revendo {shownPly === 0 ? 'o início da partida' : `o lance ${shownPly}: ${shownLast!.san}${shownLast!.captured ? ' (capturou ' + PIECE_NAME[shownLast!.captured] + ')' : ''}`} · toque para voltar ao jogo
            </Text>
          </Pressable>
        )}
    </>
  );
  const panel = (
    <>
        <View style={[styles.status, opponentMoved && !over && styles.statusOpp, over && styles.statusEnd]}>
          <Text style={styles.statusText}>{statusMsg}</Text>
        </View>
        {ratingChange && (
          <Text style={[styles.rating, { color: ratingChange.to >= ratingChange.from ? C.green : C.amber }]}>
            {ratingChange.to > ratingChange.from ? 'O bot ficou mais forte' : ratingChange.to < ratingChange.from ? 'O bot ficou mais fraco' : 'O bot manteve o nível'}: {ratingChange.from} → {ratingChange.to}
          </Text>
        )}
        {vsComputer && over && total >= 4 && (
          <View style={{ width: panelW, paddingHorizontal: 12, marginTop: 10 }}>
            <IconBtn icon="spark" label={summaryBusy ? 'Analisando…' : 'Resumo do coach'} tone="green" disabled={summaryBusy || coach.loading} onPress={askSummary} />
          </View>
        )}

        <View style={[styles.actions, { width: panelW }]}>
          {vsComputer && <IconBtn icon="bulb" label={hintBusy ? '…' : 'Dica'} tone="blue" disabled={!humanTurn || over || hintBusy} onPress={askHint} />}
          {vsComputer && <IconBtn icon="cap" label={coachBusy ? '…' : 'Por quê?'} tone="green" disabled={!humanTurn || over || coachBusy} onPress={() => askCoachAbout('best')} />}
          {vsComputer && <IconBtn icon="alert" label="Ameaças?" disabled={!humanTurn || over || coachBusy} onPress={() => askCoachAbout('threat')} />}
          <IconBtn icon="undo" label="Desfazer" disabled={!!tc || adaptive} onPress={undo} />
          <IconBtn icon="flip" label="Girar" onPress={() => setFlipped((f) => !f)} />
          <IconBtn icon="plus" label="Novo" onPress={newGame} />
        </View>

        <CoachCard loading={coach.loading} text={coach.text} error={coach.error} />

        {vsComputer && (
          <View style={styles.pills}>
            <Pill label="Avisar peças ameaçadas" on={showThreats} onPress={() => setShowThreats((v) => !v)} />
            <Pill label="Barra de avaliação" on={showEval} onPress={() => setShowEval((v) => !v)} />
          </View>
        )}

        <View style={[styles.history, { width: panelW }]}>
          <ScrollView ref={historyRef} horizontal showsHorizontalScrollIndicator={false} onContentSizeChange={() => historyRef.current?.scrollToEnd({ animated: true })} contentContainerStyle={{ gap: 8, paddingHorizontal: 12 }}>
            {total === 0 ? <Text style={styles.historyEmpty}>Faça o primeiro lance.</Text> : pairs.map((_, i) => (
              <View key={i} style={styles.pairBox}>
                <Text style={styles.pairNum}>{i + 1}.</Text>
                {[2 * i, 2 * i + 1].filter((k) => k < total).map((k) => (
                  <Pressable key={k} onPress={() => setViewPly(k + 1 >= total ? null : k + 1)} style={[styles.ply, shownPly === k + 1 && styles.plyOn]}>
                    <Text style={[styles.plyText, shownPly === k + 1 && { color: C.text }]}>{sans[k]}</Text>
                  </Pressable>
                ))}
              </View>
            ))}
          </ScrollView>
        </View>
    </>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <Pressable onPress={onExit} style={styles.back} hitSlop={8}><Text style={styles.backText}>‹</Text></Pressable>
        <Text style={styles.title}>{config.mode === 'computer' && config.title ? config.title : vsComputer ? 'Contra o computador' : 'Dois jogadores'}</Text>
        <View style={styles.back} />
      </View>

      {wide ? (
        <View style={styles.wideRow}>
          <View style={{ alignItems: 'center' }}>{boardColumn}</View>
          <ScrollView style={styles.widePanel} contentContainerStyle={{ alignItems: 'stretch', paddingBottom: insets.bottom + 24 }} showsVerticalScrollIndicator={false}>
            {panel}
          </ScrollView>
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ alignItems: 'center', paddingBottom: insets.bottom + 24 }} showsVerticalScrollIndicator={false}>
          {boardColumn}
          {panel}
        </ScrollView>
      )}

      <PromotionModal visible={!!pending} onChoose={choosePromotion} color={game.turn} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  wideRow: { flex: 1, flexDirection: 'row', gap: 20, paddingHorizontal: 16, justifyContent: 'center' },
  widePanel: { width: 400, flexGrow: 0 },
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
  clock: { backgroundColor: C.card2, paddingVertical: 6, paddingHorizontal: 12, borderRadius: R.sm },
  clockOn: { backgroundColor: C.greenDark },
  clockLow: { backgroundColor: C.red },
  clockText: { color: C.text, fontWeight: '800', fontSize: 18, fontVariant: ['tabular-nums'] },
  turnDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.green },
  status: { marginTop: 8, backgroundColor: C.card, paddingVertical: 8, paddingHorizontal: 16, borderRadius: 999 },
  statusOpp: { backgroundColor: '#4a3a1c' },
  statusEnd: { backgroundColor: '#2f4a3a' },
  statusText: { color: C.text, fontWeight: '600', fontSize: 14 },
  rating: { marginTop: 6, fontWeight: '700', fontSize: 13 },
  actions: { flexDirection: 'row', gap: 6, marginTop: 12, paddingHorizontal: 8 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12, paddingHorizontal: 12, justifyContent: 'center' },
  pill: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 999, backgroundColor: C.card, borderWidth: 1, borderColor: C.line },
  pillOn: { borderColor: C.green },
  pillText: { color: C.muted, fontSize: 12, fontWeight: '600' },
  capRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  capChip: { backgroundColor: '#b9b5ad', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 1, flexDirection: 'row', alignItems: 'center' },
  capText: { fontSize: 16, lineHeight: 22, letterSpacing: 1 },
  capW: { color: '#fff', textShadowColor: '#000', textShadowRadius: 2, textShadowOffset: { width: 0, height: 0 } },
  capB: { color: '#1b1b1b' },
  lead: { color: C.green, fontWeight: '800', fontSize: 13 },
  nav: { flexDirection: 'row', gap: 6, marginTop: 8, paddingHorizontal: 12 },
  navBtn: { backgroundColor: C.card, borderRadius: R.md, paddingVertical: 10, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, borderWidth: 1, borderColor: C.line },
  navWide: { flex: 1 },
  navOff: { opacity: 0.35 },
  navText: { color: C.text, fontWeight: '700', fontSize: 14 },
  banner: { marginTop: 8, backgroundColor: '#3a3320', borderRadius: R.md, paddingVertical: 8, paddingHorizontal: 14, marginHorizontal: 12 },
  bannerText: { color: C.amber, fontWeight: '600', fontSize: 13, textAlign: 'center' },
  pairBox: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  pairNum: { color: C.muted, fontSize: 13 },
  ply: { backgroundColor: C.card, paddingVertical: 4, paddingHorizontal: 9, borderRadius: R.sm },
  plyOn: { backgroundColor: C.greenDark },
  plyText: { color: C.muted, fontSize: 14 },
  history: { marginTop: 12 },
  historyItem: { color: C.muted, fontSize: 14, backgroundColor: C.card, paddingVertical: 4, paddingHorizontal: 10, borderRadius: R.sm, overflow: 'hidden' },
  historyEmpty: { color: C.muted, fontSize: 14 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center' },
  modal: { backgroundColor: C.card, padding: 20, borderRadius: R.lg, gap: 10, minWidth: 240 },
  modalTitle: { color: C.text, fontSize: 16, fontWeight: '700', marginBottom: 6 },
});
