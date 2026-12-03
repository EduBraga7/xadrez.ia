import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { fetchRecentGames } from '../analysis/chesscom';
import { GameInfo, parseGames } from '../analysis/pgn';
import { addGames, loadGames, loadUser, removeGame, saveUser } from '../analysis/storage';
import { Btn } from '../ui';

export function AnalysisHomeScreen({ onOpen, onBack }: { onOpen: (id: string) => void; onBack: () => void }) {
  const [games, setGames] = useState<GameInfo[]>([]);
  const [pgn, setPgn] = useState('');
  const [user, setUser] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    loadGames().then(setGames);
    loadUser().then((u) => u && setUser(u));
  }, []);

  async function importPgn() {
    const parsed = parseGames(pgn);
    if (!parsed.length) { setMsg('Não encontrei nenhuma partida válida nesse texto.'); return; }
    setGames(await addGames(parsed));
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
      setGames(await addGames(parsed));
      setMsg(`${parsed.length} partida(s) do chess.com importada(s).`);
    } catch (e: any) {
      setMsg(e?.message?.includes('Network') || e?.message?.includes('fetch') ? 'Sem conexão com o chess.com. Use "colar PGN".' : e?.message ?? 'Erro ao buscar partidas.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.c} keyboardShouldPersistTaps="handled">
      <View style={styles.header}><Btn label="‹ Menu" tone="gray" onPress={onBack} /><Text style={styles.title}>Analisar partidas</Text></View>

      <Text style={styles.section}>Do chess.com</Text>
      <TextInput value={user} onChangeText={setUser} placeholder="seu usuário no chess.com" placeholderTextColor="#888" autoCapitalize="none" autoCorrect={false} style={styles.input} />
      <Btn label={busy ? 'Buscando…' : 'Buscar minhas últimas partidas'} tone="blue" disabled={busy || user.trim().length < 2} onPress={importChessCom} />
      {busy && <ActivityIndicator color="#fff" />}

      <Text style={styles.section}>Colar PGN</Text>
      <TextInput value={pgn} onChangeText={setPgn} placeholder="Cole aqui o PGN de uma ou mais partidas" placeholderTextColor="#888" multiline style={[styles.input, { minHeight: 90, textAlignVertical: 'top' }]} />
      <Btn label="Importar PGN" disabled={!pgn.trim()} onPress={importPgn} />
      {!!msg && <Text style={styles.msg}>{msg}</Text>}

      <Text style={styles.section}>Suas partidas ({games.length})</Text>
      {games.length === 0 && <Text style={styles.empty}>Importe uma partida para começar.</Text>}
      {games.map((g) => (
        <Pressable key={g.id} style={styles.card} onPress={() => onOpen(g.id)}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>{g.white} × {g.black}</Text>
            <Text style={styles.cardSub}>{g.result}  ·  {Math.ceil(g.plies / 2)} lances{g.date ? `  ·  ${g.date}` : ''}</Text>
          </View>
          <Pressable onPress={async () => setGames(await removeGame(g.id))} hitSlop={10}><Text style={styles.del}>✕</Text></Pressable>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  c: { padding: 16, paddingTop: 44, gap: 10 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { color: '#fff', fontSize: 22, fontWeight: '800' },
  section: { color: '#bababa', fontWeight: '700', marginTop: 10 },
  input: { backgroundColor: '#3a3835', color: '#fff', borderRadius: 8, padding: 10 },
  msg: { color: '#d0d0d0' },
  empty: { color: '#888' },
  card: { backgroundColor: '#3a3835', padding: 12, borderRadius: 10, flexDirection: 'row', alignItems: 'center' },
  cardTitle: { color: '#fff', fontWeight: '700' },
  cardSub: { color: '#bababa', marginTop: 2 },
  del: { color: '#ff8080', fontSize: 18, padding: 4 },
});
