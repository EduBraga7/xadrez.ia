import { Alert, Platform, Share } from 'react-native';

/** Pede confirmação. No navegador o Alert do React Native não faz nada, então usa window.confirm. */
export function confirmAction(title: string, message: string, okLabel: string, onOk: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) onOk();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancelar', style: 'cancel' },
    { text: okLabel, style: 'destructive', onPress: onOk },
  ]);
}

/** Compartilha um texto. No navegador sem compartilhamento nativo, copia para a área de transferência. */
export async function shareText(title: string, message: string): Promise<'shared' | 'copied'> {
  if (Platform.OS === 'web') {
    const nav = navigator as Navigator & { share?: (d: { title: string; text: string }) => Promise<void> };
    if (nav.share) { await nav.share({ title, text: message }); return 'shared'; }
    await navigator.clipboard.writeText(message);
    return 'copied';
  }
  await Share.share({ title, message });
  return 'shared';
}
