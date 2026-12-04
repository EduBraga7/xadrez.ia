import React, { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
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
      setBusy(false); // a sincronização roda quando a sessão aparece (efeito acima)
    } catch {
      setMsg('Sem conexão com o servidor.'); setBusy(false);
    }
  }

  async function google() {
    setBusy(true); setMsg('');
    try {
      // No celular a volta é pelo link xadrez://account; no site, a própria página.
      const callbackURL = Platform.OS === 'web' ? window.location.href : '/account';
      const r = await authClient.signIn.social({ provider: 'google', callbackURL });
      if (r?.error) setMsg(r.error.message ?? 'Não foi possível entrar com o Google.');
    } catch {
      setMsg('Não foi possível abrir o login do Google.');
    } finally { setBusy(false); }
  }

  // Primeira sincronização depois de entrar (com e-mail ou Google).
  const wasIn = useRef<boolean | null>(null);
  useEffect(() => {
    if (isPending) return;
    const now = !!session;
    if (wasIn.current === false && now) sync();
    wasIn.current = now;
  }, [session, isPending]); // eslint-disable-line react-hooks/exhaustive-deps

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
          <Pressable onPress={google} disabled={busy} style={({ pressed }) => [styles.google, (pressed || busy) && { opacity: 0.7 }]}>
            <View style={styles.gMark}><Text style={styles.gLetter}>G</Text></View>
            <Text style={styles.gText}>Entrar com Google</Text>
          </Pressable>
          <Text style={styles.or}>ou com e-mail</Text>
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
  google: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: '#fff', borderRadius: R.md, paddingVertical: 12, marginTop: 6 },
  gMark: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#4285F4', alignItems: 'center', justifyContent: 'center' },
  gLetter: { color: '#4285F4', fontWeight: '900', fontSize: 13, lineHeight: 16 },
  gText: { color: '#1f1f1f', fontWeight: '700', fontSize: 15 },
  or: { color: C.muted, textAlign: 'center', marginTop: 4 },
});
