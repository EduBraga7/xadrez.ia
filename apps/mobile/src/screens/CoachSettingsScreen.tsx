import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CoachConfig, CoachError, configured, loadConfig, pingCoach, saveConfig } from '../coach/client';
import { Btn, ScreenHeader } from '../ui';
import { C, R } from '../theme';

export function CoachSettingsScreen({ onBack }: { onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const [geminiKey, setGeminiKey] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    loadConfig().then((c) => {
      setGeminiKey(c.geminiKey ?? '');
    });
  }, []);

  const current = (): CoachConfig => ({ mode: 'gemini', url: '', token: '', geminiKey: geminiKey.trim() });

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
      <ScreenHeader title="Configurar coach" onBack={onBack} />

      <Text style={styles.help}>
        Crie uma chave grátis em aistudio.google.com e cole abaixo. A chave fica guardada só neste celular e o app fala direto com o Google; nada passa por servidor.
      </Text>
      <Text style={styles.label}>Chave do Gemini</Text>
      <TextInput value={geminiKey} onChangeText={setGeminiKey} placeholder="Cole sua chave aqui" placeholderTextColor="#888" autoCapitalize="none" autoCorrect={false} secureTextEntry style={styles.input} />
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
  help: { color: C.muted, lineHeight: 20 },
  label: { color: C.muted, fontWeight: '700', marginTop: 6 },
  input: { backgroundColor: C.card, color: C.text, borderRadius: R.sm, padding: 12 },
  msg: { color: C.text, marginTop: 4 },
});
