import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { CoachError, configured, loadConfig, pingCoach, saveConfig } from '../coach/client';
import { Btn } from '../ui';

export function CoachSettingsScreen({ onBack }: { onBack: () => void }) {
  const [url, setUrl] = useState('');
  const [token, setToken] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { loadConfig().then((c) => { setUrl(c.url); setToken(c.token); }); }, []);

  async function save() {
    await saveConfig({ url: url.trim(), token: token.trim() });
    setMsg('Salvo.');
  }

  async function test() {
    setBusy(true); setMsg('');
    const cfg = { url: url.trim(), token: token.trim() };
    try {
      await pingCoach(cfg);
      await saveConfig(cfg);
      setMsg('✅ Conexão ok. Configuração salva.');
    } catch (e) {
      setMsg(`❌ ${e instanceof CoachError ? e.message : 'Falha na conexão.'}`);
    } finally { setBusy(false); }
  }

  return (
    <ScrollView contentContainerStyle={styles.c} keyboardShouldPersistTaps="handled">
      <View style={styles.header}><Btn label="‹ Menu" tone="gray" onPress={onBack} /><Text style={styles.title}>Configurar coach</Text></View>
      <Text style={styles.help}>
        O coach usa um servidor seu (veja server/README.md). Cole aqui o endereço do servidor e o token que você definiu em COACH_TOKEN.
      </Text>
      <Text style={styles.label}>Endereço do servidor</Text>
      <TextInput value={url} onChangeText={setUrl} placeholder="https://seu-projeto.vercel.app" placeholderTextColor="#888" autoCapitalize="none" autoCorrect={false} keyboardType="url" style={styles.input} />
      <Text style={styles.label}>Token</Text>
      <TextInput value={token} onChangeText={setToken} placeholder="COACH_TOKEN" placeholderTextColor="#888" autoCapitalize="none" autoCorrect={false} secureTextEntry style={styles.input} />
      <Btn label={busy ? 'Testando…' : 'Testar conexão e salvar'} tone="blue" disabled={busy || !configured({ url, token })} onPress={test} />
      <Btn label="Salvar sem testar" tone="gray" onPress={save} />
      {!!msg && <Text style={styles.msg}>{msg}</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  c: { padding: 16, paddingTop: 44, gap: 10 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { color: '#fff', fontSize: 22, fontWeight: '800' },
  help: { color: '#bababa', lineHeight: 20 },
  label: { color: '#bababa', fontWeight: '700', marginTop: 6 },
  input: { backgroundColor: '#3a3835', color: '#fff', borderRadius: 8, padding: 10 },
  msg: { color: '#fff', marginTop: 4 },
});
