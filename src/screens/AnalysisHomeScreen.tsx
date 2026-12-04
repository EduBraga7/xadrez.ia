import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fetchRecentGames } from '../analysis/chesscom';
import { GameInfo, parseGames } from '../analysis/pgn';
import { OUTCOME_LABEL, outcome } from '../analysis/saved';
import { addGames, clearGames, loadGames, loadUser, removeGame, saveUser } from '../analysis/storage';
import { Btn } from '../ui';
import { C, R } from '../theme';

const OUT_COLOR = { win: C.green, loss: C.red, draw: C.muted, open: C.amber, unknown: C.muted } as const;

function dateLabel(g: GameInfo): string {
  if (g.savedAt) return new Date(g.savedAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
  return g.date;
}

export function AnalysisHomeScreen({ onOpen, onBack }: { onOpen: (id: string) => void; onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const [games, setGames] = useState<GameInfo[]>([]);
  const [pgn, setPgn] = useState('');
  const [user, setUser] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    loadGames().then(setGames);
    loadUser().then((u) => u && setUser(u));
  }, []);

  async function importPgn() {
    const parsed = parseGames(pgn);
    if (!parsed.length) { setMsg('Não encontrei nenhuma partida válida nesse texto.'); return; }
    setGames(await addGames(parsed.map((g) => ({ ...g, source: 'imported' as const, savedAt: Date.now() }))));
    setPgn('');
    setMsg(`${parsed.length} partida(s) importada(s).`);
  }

  async function importChessCom() {
    setBusy(true); setMsg('');
    try {
      const pgns = await fetchRecentGames(user);
      const parsed = pgns.map((p) => parseGames(p)[0]).filter(Boolean) as GameInfo[];
      if (!parsed.length) { setMsg('Nenhuma partida encontrada nesse usuário.'); return; }
      await saveUser(user.trim());
      setGames(await addGames(parsed.map((g) => ({ ...g, source: 'imported' as const, savedAt: Date.now() }))));
      setMsg(`${parsed.length} partida(s) do chess.com importada(s).`);
    } catch (e: any) {
      setMsg(e?.message?.includes('Network') || e?.message?.includes('fetch') ? 'Sem conexão com o chess.com. Use "colar PGN".' : e?.message ?? 'Erro ao buscar partidas.');
    } finally {
      setBusy(false);
    }
  }

  function confirmDelete(g: GameInfo) {
    Alert.alert('Apagar partida?', `${g.white} × ${g.black}\nIsso também apaga a análise dela.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Apagar', style: 'destructive', onPress: async () => setGames(await removeGame(g.id)) },
    ]);
  }

  function confirmClear() {
    Alert.alert('Apagar todas as partidas?', `${games.length} partida(s) e suas análises serão apagadas. Não dá para desfazer.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Apagar tudo', style: 'destructive', onPress: async () => { await clearGames(); setGames([]); } },
    ]);
  }

  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={[styles.c, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 24 }]} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.back} hitSlop={8}><Text style={styles.backText}>‹</Text></Pressable>
        <Text style={styles.title}>Minhas partidas</Text>
      </View>

      <View style={styles.listHead}>
        <Text style={styles.section}>Salvas no celular ({games.length})</Text>
        {games.length > 0 && <Pressable onPress={confirmClear} hitSlop={8}><Text style={styles.clear}>Apagar todas</Text></Pressable>}
      </View>
      {games.length === 0 && (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>Nenhuma partida ainda</Text>
          <Text style={styles.empty}>As partidas que você jogar contra o computador ficam salvas aqui automaticamente. Você também pode importar do chess.com.</Text>
        </View>
      )}
      {games.map((g) => {
        const o = outcome(g);
        const played = g.source === 'played';
        return (
          <Pressable key={g.id} style={({ pressed }) => [styles.card, pressed && { opacity: 0.8 }]} onPress={() => onOpen(g.id)}>
            <View style={[styles.bar, { backgroundColor: OUT_COLOR[o] }]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle} numberOfLines={1}>{g.white} × {g.black}</Text>
              <Text style={styles.cardSub}>
                {OUTCOME_LABEL[o] ? `${OUTCOME_LABEL[o]} · ` : `${g.result} · `}{Math.ceil(g.plies / 2)} lances · {dateLabel(g)}
              </Text>
            </View>
            <Text style={styles.badge}>{played ? 'Jogada aqui' : 'Importada'}</Text>
            <Pressable onPress={() => confirmDelete(g)} hitSlop={12} style={styles.delBtn}><Text style={styles.del}>🗑</Text></Pressable>
          </Pressable>
        );
      })}

      <Pressable style={styles.toggle} onPress={() => setImporting((v) => !v)}>
        <Text style={styles.toggleText}>{importing ? '▾' : '▸'}  Importar partidas</Text>
      </Pressable>
      {importing && (
        <View style={styles.import}>
          <Text style={styles.section}>Do chess.com</Text>
          <TextInput value={user} onChangeText={setUser} placeholder="seu usuário no chess.com" placeholderTextColor="#888" autoCapitalize="none" autoCorrect={false} style={styles.input} />
          <Btn label={busy ? 'Buscando…' : 'Buscar minhas últimas partidas'} tone="blue" disabled={busy || user.trim().length < 2} onPress={importChessCom} />
          {busy && <ActivityIndicator color="#fff" />}

          <Text style={styles.section}>Colar PGN</Text>
          <TextInput value={pgn} onChangeText={setPgn} placeholder="Cole aqui o PGN de uma ou mais partidas" placeholderTextColor="#888" multiline style={[styles.input, { minHeight: 90, textAlignVertical: 'top' }]} />
          <Btn label="Importar PGN" disabled={!pgn.trim()} onPress={importPgn} />
        </View>
      )}
      {!!msg && <Text style={styles.msg}>{msg}</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  c: { padding: 16, gap: 10 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 6 },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' },
  backText: { color: C.text, fontSize: 26, lineHeight: 28, marginTop: -2 },
  title: { color: C.text, fontSize: 22, fontWeight: '800' },
  listHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  section: { color: C.muted, fontWeight: '700', marginTop: 4 },
  clear: { color: C.red, fontWeight: '700', fontSize: 13 },
  input: { backgroundColor: C.card, color: C.text, borderRadius: R.sm, padding: 12 },
  msg: { color: C.muted },
  emptyBox: { backgroundColor: C.card, borderRadius: R.lg, padding: 18, gap: 6 },
  emptyTitle: { color: C.text, fontWeight: '700', fontSize: 16 },
  empty: { color: C.muted, lineHeight: 20 },
  card: { backgroundColor: C.card, borderRadius: R.md, flexDirection: 'row', alignItems: 'center', gap: 10, paddingRight: 8, overflow: 'hidden' },
  bar: { width: 5, alignSelf: 'stretch' },
  cardTitle: { color: C.text, fontWeight: '700', paddingTop: 12 },
  cardSub: { color: C.muted, marginTop: 2, paddingBottom: 12, fontSize: 13 },
  badge: { color: C.muted, fontSize: 11, backgroundColor: C.card2, paddingVertical: 3, paddingHorizontal: 8, borderRadius: 999, overflow: 'hidden' },
  delBtn: { padding: 6 },
  del: { fontSize: 18 },
  toggle: { marginTop: 14, paddingVertical: 10 },
  toggleText: { color: C.text, fontWeight: '700' },
  import: { gap: 10 },
});
