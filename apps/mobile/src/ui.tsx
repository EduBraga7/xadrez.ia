import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { BTN, C, R, SP, T } from './theme';
import type { IconName } from './iconNames';

const ICONS: Record<IconName, number> = {
  trash: require('../assets/icons/trash.png'),
  pause: require('../assets/icons/pause.png'),
  play: require('../assets/icons/play.png'),
  prev: require('../assets/icons/prev.png'),
  next: require('../assets/icons/next.png'),
  last: require('../assets/icons/last.png'),
  first: require('../assets/icons/first.png'),
  alert: require('../assets/icons/alert.png'),
  bolt: require('../assets/icons/bolt.png'),
  book: require('../assets/icons/book.png'),
  bulb: require('../assets/icons/bulb.png'),
  cap: require('../assets/icons/cap.png'),
  check: require('../assets/icons/check.png'),
  chevron: require('../assets/icons/chevron.png'),
  circle: require('../assets/icons/circle.png'),
  clock: require('../assets/icons/clock.png'),
  compass: require('../assets/icons/compass.png'),
  door: require('../assets/icons/door.png'),
  flag: require('../assets/icons/flag.png'),
  flame: require('../assets/icons/flame.png'),
  flip: require('../assets/icons/flip.png'),
  folder: require('../assets/icons/folder.png'),
  plus: require('../assets/icons/plus.png'),
  share: require('../assets/icons/share.png'),
  sliders: require('../assets/icons/sliders.png'),
  spark: require('../assets/icons/spark.png'),
  star: require('../assets/icons/star.png'),
  target: require('../assets/icons/target.png'),
  trophy: require('../assets/icons/trophy.png'),
  undo: require('../assets/icons/undo.png'),
  users: require('../assets/icons/users.png'),
};

/** Ícone de interface (traço único, pintado com `color`). */
export function Icon({ name, size = 22, color = C.text }: { name: IconName; size?: number; color?: string }) {
  return <Image source={ICONS[name]} style={{ width: size, height: size, tintColor: color }} accessible={false} />;
}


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
  icon: IconName; label: string; onPress: () => void; disabled?: boolean; active?: boolean; tone?: 'gray' | 'green' | 'blue';
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.icon, tone === 'green' && styles.iconGreen, tone === 'blue' && styles.iconBlue, active && styles.iconActive, disabled && styles.disabled, pressed && styles.pressed]}
    >
      <Icon name={icon} size={22} color={tone === 'gray' ? C.text : '#fff'} />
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

/** Bolinha de cor da peça (brancas/pretas), no lugar dos símbolos ⚪⚫. */
export function ColorDot({ color, size = 14 }: { color: 'w' | 'b'; size?: number }) {
  return <View style={{ width: size, height: size, borderRadius: size, backgroundColor: color === 'w' ? '#f2f2f0' : '#0f0f0e', borderWidth: 1.5, borderColor: color === 'w' ? '#9a9890' : '#6b6963' }} />;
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
