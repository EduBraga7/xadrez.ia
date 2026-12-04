import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { authClient } from '../auth/client';
import { useProgress } from '../progress/ProgressProvider';
import { SyncError, syncNow } from '../sync/sync';
import { Btn, Card, ScreenHeader } from '../ui';
import { C, R } from '../theme';

/** Conta: entrar/criar conta e sincronizar o progresso com a nuvem (mesmos dados do site). */
export function AccountScreen({ onBack }: { onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const { data: session, isPending } = authClient.useSession();
  const { reload } = useProgress();
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  async function sync() {
    setBusy(true); setMsg('Sincronizando…');
    try {
      const r = await syncNow();
      await reload();
      setMsg(`Sincronizado. ${r.games} partida(s) na conta.`);
    } catch (e) {
      setMsg(e instanceof SyncError ? e.message : 'Sem conexão. Tente de novo mais tarde.');
    } finally { setBusy(false); }
  }

  async function submit() {
    setBusy(true); setMsg('');
    try {
      const r = mode === 'in'
        ? await authClient.signIn.email({ email: email.trim(), password })
        : await authClient.signUp.email({ email: email.trim(), password, name: name.trim() || email.trim().split('@')[0] });
      if (r.error) { setMsg(r.error.message ?? 'Não foi possível entrar.'); setBusy(false); return; }
      setPassword('');
      await sync(); // primeira sincronização: envia o que já está neste aparelho
    } catch {
      setMsg('Sem conexão com o servidor.'); setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    await authClient.signOut().catch(() => {});
    setMsg('Você saiu. Os dados continuam neste aparelho.');
    setBusy(false);
  }

  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={[styles.c, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 24 }]} keyboardShouldPersistTaps="handled">
      <ScreenHeader title="Conta" onBack={onBack} />

      {isPending ? <Text style={styles.help}>Carregando…</Text> : session ? (
        <Card>
          <Text style={styles.h}>{session.user.name || session.user.email}</Text>
          <Text style={styles.help}>{session.user.email}</Text>
          <Text style={styles.help}>Seu progresso, partidas e ajustes ficam salvos na conta e aparecem no site e em outros aparelhos.</Text>
          <Btn label={busy ? 'Aguarde…' : 'Sincronizar agora'} tone="blue" disabled={busy} onPress={sync} />
          <Btn label="Sair" tone="gray" disabled={busy} onPress={signOut} />
        </Card>
      ) : (
        <>
          <Text style={styles.help}>
            Crie uma conta para guardar seu progresso na nuvem e usar os mesmos dados no site. O que já está neste aparelho é enviado no primeiro login.
          </Text>
          {mode === 'up' && (
            <>
              <Text style={styles.label}>Nome</Text>
              <TextInput value={name} onChangeText={setName} placeholder="Como quer ser chamado" placeholderTextColor="#888" style={styles.input} />
            </>
          )}
          <Text style={styles.label}>E-mail</Text>
          <TextInput value={email} onChangeText={setEmail} placeholder="voce@exemplo.com" placeholderTextColor="#888" autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" style={styles.input} />
          <Text style={styles.label}>Senha</Text>
          <TextInput value={password} onChangeText={setPassword} placeholder="Mínimo de 8 caracteres" placeholderTextColor="#888" secureTextEntry autoComplete={mode === 'in' ? 'password' : 'new-password'} style={styles.input} />
          <Btn
            label={busy ? 'Aguarde…' : mode === 'in' ? 'Entrar' : 'Criar conta'}
            tone="blue"
            disabled={busy || !email.includes('@') || password.length < 8}
            onPress={submit}
          />
          <Btn label={mode === 'in' ? 'Não tenho conta: criar' : 'Já tenho conta: entrar'} tone="gray" disabled={busy} onPress={() => { setMode(mode === 'in' ? 'up' : 'in'); setMsg(''); }} />
        </>
      )}
      {!!msg && <Text style={styles.msg}>{msg}</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  c: { padding: 16, gap: 10 },
  h: { color: C.text, fontSize: 18, fontWeight: '800' },
  help: { color: C.muted, lineHeight: 20 },
  label: { color: C.muted, fontWeight: '700', marginTop: 6 },
  input: { backgroundColor: C.card, color: C.text, borderRadius: R.sm, padding: 12 },
  msg: { color: C.text, marginTop: 4 },
});
