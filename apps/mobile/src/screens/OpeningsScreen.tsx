import AsyncStorage from '@react-native-async-storage/async-storage';
import { Chess } from 'chess.js';
import React, { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Board } from '../components/Board';
import { PromotionModal } from '../components/PromotionModal';
import { Game, Square } from '../chess/game';
import { OPENINGS, Opening } from '../openings/repertoire';
import { OpeningStats, isMastered, lineToUci, nextMoves, pickReply, recordRun } from '../openings/trainer';
import { useSettings } from '../settings/SettingsProvider';
import { useBoardInput } from '../useBoardInput';
import { Btn, Card, ColorDot, Icon, ScreenHeader } from '../ui';
import { C, R } from '../theme';

const KEY = 'xadrez.openings.v1';

const sanOf = (fen: string, uci: string) => {
  const c = new Chess(fen);
  return c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san;
};

/** Treino de aberturas: você joga o seu lado da linha e o computador responde pela teoria. */
export function OpeningsScreen({ onBack }: { onBack: () => void }) {
  const [stats, setStats] = useState<OpeningStats>({});
  const [active, setActive] = useState<Opening | null>(null);
  const [run, setRun] = useState(0);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((raw) => raw && setStats(JSON.parse(raw))).catch(() => {});
  }, []);

  function finish(o: Opening, clean: boolean) {
    setStats((cur) => {
      const next = recordRun(cur, o.id, clean);
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }

  if (active) {
    return <Session key={`${active.id}:${run}`} opening={active} onFinish={(clean) => finish(active, clean)} onRestart={() => setRun((n) => n + 1)} onExit={() => setActive(null)} />;
  }
  return <List stats={stats} onPick={setActive} onBack={onBack} />;
}

function List({ stats, onPick, onBack }: { stats: OpeningStats; onPick: (o: Opening) => void; onBack: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={[styles.c, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 24 }]}>
      <ScreenHeader title="Treino de aberturas" onBack={onBack} />
      <Text style={styles.muted}>Você joga o seu lado e o computador responde com a teoria. Errou? O app mostra o lance certo e você tenta de novo. Duas execuções sem erros = dominada ✅.</Text>
      {(['w', 'b'] as const).map((side) => (
        <View key={side} style={{ gap: 8 }}>
          <View style={styles.row2}><ColorDot color={side} /><Text style={styles.sec}>{side === 'w' ? 'Com as brancas' : 'Com as pretas'}</Text></View>
          {OPENINGS.filter((o) => o.side === side).map((o) => (
            <Pressable key={o.id} onPress={() => onPick(o)} style={({ pressed }) => pressed && { opacity: 0.8 }}>
              <Card>
                <View style={styles.row}>
                  <Text style={styles.h}>{o.title}</Text>
                  {isMastered(stats, o) ? <View style={styles.row2}><Icon name="check" size={16} color={C.green} /><Text style={styles.meta}>dominada</Text></View> : <Text style={styles.meta}>{stats[o.id] ? `${stats[o.id].clean} sem erro` : ''}</Text>}
                </View>
                <Text style={styles.text}>{o.summary}</Text>
              </Card>
            </Pressable>
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

function Session({ opening, onFinish, onRestart, onExit }: { opening: Opening; onFinish: (clean: boolean) => void; onRestart: () => void; onExit: () => void }) {
  const insets = useSafeAreaInsets();
  const lines = useMemo(() => opening.lines.map(lineToUci), [opening]);
  const game = useMemo(() => new Game(), []);
  const [msg, setMsg] = useState(opening.side === 'w' ? 'Sua vez: faça o primeiro lance da abertura.' : 'O computador abre. Aguarde…');
  const [done, setDone] = useState(false);
  const [wrongFrom, setWrongFrom] = useState<string | null>(null);
  const [hint, setHint] = useState<{ from: Square; to: Square } | null>(null);
  const [busy, setBusy] = useState(opening.side === 'b'); // pretas: o computador abre
  const [clean, setClean] = useState(false);
  const [, bump] = useReducer((n: number) => n + 1, 0);
  const { feedback } = useSettings();
  const errors = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const finished = useRef(false);

  const played = () => game.history.map((m) => m.lan);
  const userTurn = () => game.turn === opening.side;

  function complete() {
    if (finished.current) return;
    finished.current = true;
    setDone(true);
    setBusy(false);
    feedback(errors.current === 0 ? 'right' : 'end');
    setClean(errors.current === 0);
    onFinish(errors.current === 0);
    setMsg(errors.current === 0 ? 'Linha completa sem erros! 🎉' : `Linha completa, com ${errors.current} erro(s). Repita para fixar.`);
  }

  function opponentReply() {
    timers.current.push(setTimeout(() => {
      const uci = pickReply(nextMoves(lines, played()));
      if (!uci) { complete(); return; }
      game.move(uci.slice(0, 2) as Square, uci.slice(2, 4) as Square, (uci[4] as 'q') ?? 'q');
      bump();
      setBusy(false);
      if (nextMoves(lines, played()).length === 0) complete();
      else setMsg('Sua vez.');
    }, 550));
  }

  useEffect(() => {
    if (opening.side === 'b') opponentReply();
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const input = useBoardInput(game, !done && !busy && userTurn(), (uci) => {
    const before = played().slice(0, -1);
    const expected = nextMoves(lines, before);
    setHint(null);
    if (!expected.includes(uci)) {
      errors.current++;
      feedback('wrong');
      const fen = game.history[game.history.length - 1].before;
      const ex = expected.map((u) => sanOf(fen, u));
      setWrongFrom(uci);
      setMsg(`Fora da teoria. Na linha o lance era ${ex.join(' ou ')}. Tente de novo.`);
      return false;
    }
    setWrongFrom(null);
    if (nextMoves(lines, [...before, uci]).length === 0) { complete(); return true; }
    setMsg('Bom lance!');
    setBusy(true);
    opponentReply();
    return true;
  });

  function showHint() {
    const u = nextMoves(lines, played())[0];
    if (!u) return;
    errors.current++; // dica conta como erro: o objetivo é lembrar sozinho
    setHint({ from: u.slice(0, 2) as Square, to: u.slice(2, 4) as Square });
  }

  const last = game.lastMove;
  const n = Math.ceil(game.history.length / 2) || 1;
  return (
    <View style={[styles.root, { paddingTop: insets.top + 8 }]}>
      <View style={styles.sHeader}>
        <Btn label="‹ Lista" tone="gray" onPress={onExit} />
        <View style={{ flex: 1 }}>
          <View style={styles.row2}><ColorDot color={opening.side} size={10} /><Text style={styles.sMeta}>{opening.side === 'w' ? 'Brancas' : 'Pretas'} · lance {n}</Text></View>
          <Text style={styles.sTitle} numberOfLines={1}>{opening.title}</Text>
        </View>
      </View>
      <Board
        board={game.board}
        selected={input.selected}
        targets={input.targets}
        lastMove={last ? { from: last.from, to: last.to } : undefined}
        lastMoveBy={last && last.color !== opening.side ? 'opponent' : 'me'}
        checkSquare={game.checkedKingSquare()}
        hint={hint}
        flipped={opening.side === 'b'}
        onPressSquare={input.onPressSquare}
      />
      <ScrollView style={styles.box} contentContainerStyle={{ gap: 10, paddingBottom: 16 }}>
        <Text style={[styles.msg, wrongFrom && !done && styles.bad, done && clean && styles.ok]}>{msg}</Text>
        {done && (
          <Card>
            <Text style={styles.h}>Ideias para lembrar</Text>
            {opening.ideas.map((i, k) => <Text key={k} style={styles.text}>• {i}</Text>)}
          </Card>
        )}
      </ScrollView>
      <View style={styles.nav}>
        {done ? (
          <>
            <View style={{ flex: 1 }}><Btn label="↻ Repetir" tone="gray" onPress={onRestart} /></View>
            <View style={{ flex: 1 }}><Btn label="Concluir" onPress={onExit} /></View>
          </>
        ) : (
          <>
            <View style={{ flex: 1 }}><Btn label="Dica" tone="blue" disabled={busy || !userTurn()} onPress={showHint} /></View>
            <View style={{ flex: 1 }}><Btn label="↻ Recomeçar" tone="gray" onPress={onRestart} /></View>
          </>
        )}
      </View>
      <PromotionModal visible={!!input.pending} onChoose={input.choosePromotion} color={game.turn} />
    </View>
  );
}

const styles = StyleSheet.create({
  c: { padding: 16, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  back: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  backText: { color: C.text, fontSize: 30, marginTop: -4 },
  title: { color: C.text, fontSize: 22, fontWeight: '800' },
  sec: { color: C.text, fontSize: 17, fontWeight: '800' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  h: { color: C.text, fontSize: 16, fontWeight: '800', flex: 1 },
  row2: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  meta: { color: C.green, fontSize: 12, fontWeight: '700', borderRadius: R.sm },
  muted: { color: C.muted, lineHeight: 20 },
  text: { color: C.text, lineHeight: 21 },
  root: { flex: 1, backgroundColor: C.bg, alignItems: 'center' },
  sHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, alignSelf: 'stretch', paddingHorizontal: 12, marginBottom: 8 },
  sMeta: { color: C.muted, fontSize: 12 },
  sTitle: { color: C.text, fontSize: 16, fontWeight: '700' },
  box: { alignSelf: 'stretch', paddingHorizontal: 16, marginTop: 10 },
  msg: { color: C.text, fontSize: 16, lineHeight: 23 },
  bad: { color: '#ff9a8a', fontWeight: '700' },
  ok: { color: '#8fd36b', fontWeight: '700' },
  nav: { flexDirection: 'row', gap: 12, padding: 12, alignSelf: 'stretch' },
});
