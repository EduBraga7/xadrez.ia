import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, Share, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { describeBackup, parseBackup } from '../backup/backup';
import { exportBackup, restoreBackup } from '../backup/storage';
import { useSettings } from '../settings/SettingsProvider';
import { BOARD_THEMES, ThemeId } from '../settings/settings';
import { Btn, Card, ScreenHeader, Icon } from '../ui';
import { C, R } from '../theme';

export function PrefsScreen({ onBack, onOpenCoach, onOpenAccount }: { onBack: () => void; onOpenCoach: () => void; onOpenAccount: () => void }) {
  const insets = useSafeAreaInsets();
  const { settings, update, feedback } = useSettings();
  const [text, setText] = useState('');
  const [msg, setMsg] = useState('');

  async function doExport() {
    try {
      const json = await exportBackup();
      await Share.share({ title: 'Backup do Xadrez IA', message: json });
    } catch (e: any) {
      setMsg(`Não consegui compartilhar o backup: ${e?.message ?? 'erro desconhecido'}`);
    }
  }

  function doRestore() {
    const r = parseBackup(text);
    if (!r.ok) { setMsg(r.error); return; }
    const when = r.createdAt ? ` de ${new Date(r.createdAt).toLocaleDateString('pt-BR')}` : '';
    Alert.alert('Restaurar backup?', `Backup${when}: ${describeBackup(r.data)}.\n\nIsso SUBSTITUI o progresso e as partidas atuais deste aparelho.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Restaurar', style: 'destructive',
        onPress: async () => {
          try {
            await restoreBackup(r.data);
            setText('');
            setMsg('Backup restaurado! Feche o app por completo e abra de novo para carregar os dados.');
          } catch (e: any) { setMsg(`Falha ao restaurar: ${e?.message ?? 'erro desconhecido'}`); }
        },
      },
    ]);
  }

  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={[styles.c, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 24 }]} keyboardShouldPersistTaps="handled">
      <ScreenHeader title="Ajustes" onBack={onBack} />

      <Pressable onPress={onOpenAccount}>
        <Card>
          <View style={styles.row}><Icon name="users" size={20} color={C.green} /><Text style={[styles.h, { flex: 1 }]}>Conta e sincronização</Text><Icon name="chevron" size={20} color={C.muted} /></View>
          <Text style={styles.muted}>Guarde seu progresso na nuvem e use no site.</Text>
        </Card>
      </Pressable>

      <Card>
        <Text style={styles.h}>Aparência do tabuleiro</Text>
        <View style={styles.themes}>
          {(Object.keys(BOARD_THEMES) as ThemeId[]).map((id) => {
            const t = BOARD_THEMES[id];
            const on = settings.theme === id;
            return (
              <Pressable key={id} onPress={() => update({ theme: id })} style={[styles.theme, on && styles.themeOn]}>
                <View style={styles.swatch}>
                  <View style={[styles.sq, { backgroundColor: t.light }]} /><View style={[styles.sq, { backgroundColor: t.dark }]} />
                  <View style={[styles.sq, { backgroundColor: t.dark }]} /><View style={[styles.sq, { backgroundColor: t.light }]} />
                </View>
                <Text style={[styles.themeName, on && { color: C.text }]}>{t.label}</Text>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Mostrar coordenadas (a–h, 1–8)</Text>
          <Switch value={settings.coordinates} onValueChange={(v) => update({ coordinates: v })} trackColor={{ true: C.greenDark }} thumbColor={settings.coordinates ? C.green : '#aaa'} />
        </View>
      </Card>

      <Card>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.h}>Vibração</Text>
            <Text style={styles.muted}>Um toque curto a cada lance, mais forte em captura, xeque e fim de jogo.</Text>
          </View>
          <Switch value={settings.vibration} onValueChange={(v) => { update({ vibration: v }); if (v) feedback('check'); }} trackColor={{ true: C.greenDark }} thumbColor={settings.vibration ? C.green : '#aaa'} />
        </View>
      </Card>

      <Card>
        <Text style={styles.h}>Backup</Text>
        <Text style={styles.muted}>
          Seu progresso e suas partidas ficam só neste aparelho. Exporte de vez em quando e guarde o texto (WhatsApp, e-mail, Drive…).
          Não inclui a chave do coach nem as análises (dá para refazer).
        </Text>
        <Btn label="Exportar backup" tone="blue" onPress={doExport} />
        <Text style={[styles.muted, { marginTop: 4 }]}>Para restaurar, cole abaixo o texto do backup:</Text>
        <TextInput
          style={styles.input}
          multiline
          value={text}
          onChangeText={(t) => { setText(t); setMsg(''); }}
          placeholder='{"app":"xadrez-ia",…}'
          placeholderTextColor={C.muted}
          autoCapitalize="none"
          autoCorrect={false}
        />
        <Btn label="Restaurar backup" tone="gray" disabled={!text.trim()} onPress={doRestore} />
        {!!msg && <Text style={styles.msg}>{msg}</Text>}
      </Card>

      <Pressable onPress={onOpenCoach}>
        <Card>
          <View style={styles.row}><Icon name="spark" size={20} color={C.green} /><Text style={[styles.h, { flex: 1 }]}>Coach de IA</Text><Icon name="chevron" size={20} color={C.muted} /></View>
          <Text style={styles.muted}>Configurar a sua chave do Gemini.</Text>
        </Card>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  c: { padding: 16, gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  back: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  backText: { color: C.text, fontSize: 30, marginTop: -4 },
  title: { color: C.text, fontSize: 22, fontWeight: '800' },
  h: { color: C.text, fontSize: 16, fontWeight: '800' },
  muted: { color: C.muted, lineHeight: 20 },
  label: { color: C.text, flex: 1, fontSize: 15 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  themes: { flexDirection: 'row', gap: 8 },
  theme: { flex: 1, alignItems: 'center', gap: 6, padding: 8, borderRadius: R.md, backgroundColor: C.card2, borderWidth: 2, borderColor: 'transparent' },
  themeOn: { borderColor: C.green },
  swatch: { width: 44, height: 44, flexDirection: 'row', flexWrap: 'wrap', borderRadius: 6, overflow: 'hidden' },
  sq: { width: 22, height: 22 },
  themeName: { color: C.muted, fontSize: 12, fontWeight: '700' },
  input: { backgroundColor: C.card2, color: C.text, borderRadius: R.md, padding: 10, minHeight: 80, maxHeight: 160, textAlignVertical: 'top' },
  msg: { color: C.amber, lineHeight: 20 },
});
