import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

export function Btn({ label, onPress, disabled, tone = 'green' }: {
  label: string; onPress: () => void; disabled?: boolean; tone?: 'green' | 'gray' | 'blue';
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[styles.btn, styles[tone], disabled && styles.disabled]}
    >
      <Text style={styles.btnText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 8 },
  green: { backgroundColor: '#5d9948' },
  gray: { backgroundColor: '#4a4743' },
  blue: { backgroundColor: '#3d7ab8' },
  disabled: { opacity: 0.4 },
  btnText: { color: '#fff', fontWeight: '700' },
});
