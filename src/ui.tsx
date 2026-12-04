import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { BTN, C, R, SP, T } from './theme';

export function Btn({ label, onPress, disabled, tone = 'green' }: {
  label: string; onPress: () => void; disabled?: boolean; tone?: 'green' | 'gray' | 'blue' | 'red';
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.btn, styles[tone], disabled && styles.disabled, pressed && styles.pressed]}
    >
      <Text style={[styles.btnText, tone === 'green' && { color: BTN.onGreen }]}>{label}</Text>
    </Pressable>
  );
}

/** Botão pequeno e quadrado: ícone em cima, rótulo embaixo. */
export function IconBtn({ icon, label, onPress, disabled, active, tone = 'gray' }: {
  icon: string; label: string; onPress: () => void; disabled?: boolean; active?: boolean; tone?: 'gray' | 'green' | 'blue';
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.icon, tone === 'green' && styles.iconGreen, tone === 'blue' && styles.iconBlue, active && styles.iconActive, disabled && styles.disabled, pressed && styles.pressed]}
    >
      <Text style={styles.iconGlyph}>{icon}</Text>
      <Text style={styles.iconLabel} numberOfLines={1}>{label}</Text>
    </Pressable>
  );
}

/** Cabeçalho padrão das telas: seta de voltar (área de toque de 44 dp) + título. */
export function ScreenHeader({ title, onBack, right }: { title: string; onBack: () => void; right?: React.ReactNode }) {
  return (
    <View style={styles.header}>
      <Pressable onPress={onBack} style={styles.back} hitSlop={8} accessibilityRole="button" accessibilityLabel="Voltar">
        <Text style={styles.backText}>‹</Text>
      </Pressable>
      <Text style={styles.headerTitle} numberOfLines={1} accessibilityRole="header">{title}</Text>
      {right}
    </View>
  );
}

/** Marca do app (ícone arredondado). */
export function LogoTile({ size = 56 }: { size?: number }) {
  return <Image source={require('../assets/logo-tile.png')} style={{ width: size, height: size }} accessibilityLabel="Xadrez IA" />;
}

export function Card({ children, style }: { children: React.ReactNode; style?: object }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  btn: { minHeight: 48, paddingVertical: 12, paddingHorizontal: 16, borderRadius: R.md, alignItems: 'center', justifyContent: 'center' },
  green: { backgroundColor: C.green },
  gray: { backgroundColor: C.card2 },
  blue: { backgroundColor: BTN.blue },
  red: { backgroundColor: BTN.red },
  disabled: { opacity: 0.4 },
  pressed: { opacity: 0.8 },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  icon: { flex: 1, backgroundColor: C.card, borderRadius: R.md, paddingVertical: 8, alignItems: 'center', gap: 2, borderWidth: 1, borderColor: C.line },
  iconGreen: { backgroundColor: '#2f4a3a', borderColor: '#3f6a50' },
  iconBlue: { backgroundColor: '#2b3f55', borderColor: '#3b5a7a' },
  iconActive: { borderColor: C.green },
  iconGlyph: { fontSize: 20 },
  iconLabel: { color: C.muted, fontSize: 11, fontWeight: '600' },
  header: { flexDirection: 'row', alignItems: 'center', gap: SP.sm, minHeight: 44 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginLeft: -SP.sm },
  backText: { color: C.text, fontSize: 34, lineHeight: 38, marginTop: -4 },
  headerTitle: { ...T.title, color: C.text, flex: 1 },
  card: { backgroundColor: C.card, borderRadius: R.lg, padding: 14, gap: 10 },
});
