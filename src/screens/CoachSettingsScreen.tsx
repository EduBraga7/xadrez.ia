import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CoachConfig, CoachError, configured, loadConfig, pingCoach, saveConfig } from '../coach/client';
import { Btn } from '../ui';
import { C, R } from '../theme';

export function CoachSettingsScreen({ onBack }: { onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<'gemini' | 'server'>('gemini');
  const [url, setUrl] = useState('');
  const [token, setToken] = useState('');
  const [geminiKey, setGeminiKey] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    loadConfig().then((c) => {
      setUrl(c.url); setToken(c.token); setGeminiKey(c.geminiKey ?? '');
      setMode(c.mode ?? (c.url && c.token ? 'server' : 'gemini'));
    });
  }, []);

  const current = (): CoachConfig => ({ mode, url: url.trim(), token: token.trim(), geminiKey: geminiKey.trim() });

  async function save() {
    await saveConfig(current());
    setMsg('Salvo.');
  }

  async function test() {
    setBusy(true); setMsg('');
    try {
      await pingCoach(current());
      await saveConfig(current());
      setMsg('✅ Conexão ok. Configuração salva.');
    } catch (e) {
      setMsg(`❌ ${e instanceof CoachError ? e.message : 'Falha na conexão.'}`);
    } finally { setBusy(false); }
  }

  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={[styles.c, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 24 }]} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.back} hitSlop={8}><Text style={styles.backText}>‹</Text></Pressable>
        <Text style={styles.title}>Configurar coach</Text>
      </View>

      <View style={styles.seg}>
        {([['gemini', 'Chave do Gemini'], ['server', 'Meu servidor']] as const).map(([m, label]) => (
          <Pressable key={m} onPress={() => { setMode(m); setMsg(''); }} style={[styles.segItem, mode === m && styles.segOn]}>
            <Text style={[styles.segText, mode === m && { color: C.text }]}>{label}</Text>
          </Pressable>
        ))}
      </View>

      {mode === 'gemini' ? (
        <>
          <Text style={styles.help}>
            Crie uma chave grátis em aistudio.google.com e cole abaixo. A chave fica guardada só neste celular e o app fala direto com o Google; nada passa por servidor.
          </Text>
          <Text style={styles.label}>Chave do Gemini</Text>
          <TextInput value={geminiKey} onChangeText={setGeminiKey} placeholder="Cole sua chave aqui" placeholderTextColor="#888" autoCapitalize="none" autoCorrect={false} secureTextEntry style={styles.input} />
        </>
      ) : (
        <>
          <Text style={styles.help}>
            O coach usa um servidor seu (veja server/README.md). Cole o endereço do servidor e o token que você definiu em COACH_TOKEN.
          </Text>
          <Text style={styles.label}>Endereço do servidor</Text>
          <TextInput value={url} onChangeText={setUrl} placeholder="https://seu-projeto.vercel.app" placeholderTextColor="#888" autoCapitalize="none" autoCorrect={false} keyboardType="url" style={styles.input} />
          <Text style={styles.label}>Token</Text>
          <TextInput value={token} onChangeText={setToken} placeholder="COACH_TOKEN" placeholderTextColor="#888" autoCapitalize="none" autoCorrect={false} secureTextEntry style={styles.input} />
        </>
      )}

      <Btn label={busy ? 'Testando…' : 'Testar conexão e salvar'} tone="blue" disabled={busy || !configured(current())} onPress={test} />
      <Btn label="Salvar sem testar" tone="gray" onPress={save} />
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
  seg: { flexDirection: 'row', backgroundColor: C.card, borderRadius: R.md, padding: 3 },
  segItem: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: R.sm },
  segOn: { backgroundColor: C.card2 },
  segText: { color: C.muted, fontWeight: '700' },
  help: { color: C.muted, lineHeight: 20 },
  label: { color: C.muted, fontWeight: '700', marginTop: 6 },
  input: { backgroundColor: C.card, color: C.text, borderRadius: R.sm, padding: 12 },
  msg: { color: C.text, marginTop: 4 },
});
