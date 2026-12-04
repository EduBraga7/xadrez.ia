import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { C, R } from './theme';

export function Btn({ label, onPress, disabled, tone = 'green' }: {
  label: string; onPress: () => void; disabled?: boolean; tone?: 'green' | 'gray' | 'blue' | 'red';
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.btn, styles[tone], disabled && styles.disabled, pressed && styles.pressed]}
    >
      <Text style={styles.btnText}>{label}</Text>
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

export function Card({ children, style }: { children: React.ReactNode; style?: object }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  btn: { paddingVertical: 13, paddingHorizontal: 16, borderRadius: R.md, alignItems: 'center' },
  green: { backgroundColor: C.green },
  gray: { backgroundColor: C.card2 },
  blue: { backgroundColor: C.blue },
  red: { backgroundColor: C.red },
  disabled: { opacity: 0.4 },
  pressed: { opacity: 0.8 },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  icon: { flex: 1, backgroundColor: C.card, borderRadius: R.md, paddingVertical: 8, alignItems: 'center', gap: 2, borderWidth: 1, borderColor: C.line },
  iconGreen: { backgroundColor: '#2f4a3a', borderColor: '#3f6a50' },
  iconBlue: { backgroundColor: '#2b3f55', borderColor: '#3b5a7a' },
  iconActive: { borderColor: C.green },
  iconGlyph: { fontSize: 20 },
  iconLabel: { color: C.muted, fontSize: 11, fontWeight: '600' },
  card: { backgroundColor: C.card, borderRadius: R.lg, padding: 14, gap: 10 },
});
