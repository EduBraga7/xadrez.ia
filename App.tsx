import { StatusBar } from 'expo-status-bar';
import React, { useMemo, useReducer, useState } from 'react';
import { Modal, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Board } from './src/components/Board';
import { Game, PromotionPiece, Square } from './src/chess/game';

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

export default function App() {
  const game = useMemo(() => new Game(), []);
  const [, rerender] = useReducer((n: number) => n + 1, 0);
  const [selected, setSelected] = useState<Square | null>(null);
  const [pending, setPending] = useState<{ from: Square; to: Square } | null>(null);
  const [flipped, setFlipped] = useState(false);

  const over = game.status.kind !== 'playing';
  const targets = selected ? game.legalTargets(selected) : [];
  const last = game.lastMove;

  function onPressSquare(sq: Square) {
    if (over) return;
    if (selected && targets.includes(sq)) {
      if (game.isPromotion(selected, sq)) {
        setPending({ from: selected, to: sq });
      } else {
        game.move(selected, sq);
        setSelected(null);
        rerender();
      }
      return;
    }
    const piece = game.board.flat().find((p) => p && p.square === sq);
    setSelected(piece && piece.color === game.turn ? sq : null);
  }

  function choosePromotion(p: PromotionPiece) {
    if (pending) game.move(pending.from, pending.to, p);
    setPending(null);
    setSelected(null);
    rerender();
  }

  function reset() {
    while (game.undo()) { /* limpa */ }
    setSelected(null);
    rerender();
  }

  const sans = game.history.map((m) => m.san);
  const pairs: string[] = [];
  for (let i = 0; i < sans.length; i += 2) pairs.push(`${i / 2 + 1}. ${sans[i]} ${sans[i + 1] ?? ''}`);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <Text style={styles.status}>{statusText(game)}</Text>
      <Board
        board={game.board}
        selected={selected}
        targets={targets}
        lastMove={last ? { from: last.from, to: last.to } : undefined}
        checkSquare={game.checkedKingSquare()}
        flipped={flipped}
        onPressSquare={onPressSquare}
      />
      <View style={styles.buttons}>
        <Btn label="Desfazer" onPress={() => { game.undo(); setSelected(null); rerender(); }} />
        <Btn label="Girar" onPress={() => setFlipped((f) => !f)} />
        <Btn label="Novo jogo" onPress={reset} />
      </View>
      <ScrollView style={styles.history} contentContainerStyle={styles.historyContent}>
        <Text style={styles.historyText}>{pairs.join('   ') || 'Faça o primeiro lance.'}</Text>
      </ScrollView>

      <Modal transparent visible={!!pending} animationType="fade">
        <View style={styles.modalBg}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Promover peão para:</Text>
            {PROMO.map(({ p, label }) => (
              <Btn key={p} label={label} onPress={() => choosePromotion(p)} />
            ))}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function Btn({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.btn}>
      <Text style={styles.btnText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#262421', alignItems: 'center', paddingTop: 40 },
  status: { color: '#fff', fontSize: 18, fontWeight: '600', marginBottom: 16 },
  buttons: { flexDirection: 'row', gap: 10, marginVertical: 16 },
  btn: { backgroundColor: '#5d9948', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8 },
  btnText: { color: '#fff', fontWeight: '700' },
  history: { alignSelf: 'stretch', paddingHorizontal: 16 },
  historyContent: { paddingBottom: 24 },
  historyText: { color: '#bababa', fontSize: 15, lineHeight: 24 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center' },
  modal: { backgroundColor: '#3a3835', padding: 20, borderRadius: 12, gap: 10, minWidth: 220 },
  modalTitle: { color: '#fff', fontSize: 16, fontWeight: '700', marginBottom: 6 },
});
