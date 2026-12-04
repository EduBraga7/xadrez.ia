import AsyncStorage from '@react-native-async-storage/async-storage';
import { BACKUP_KEYS, buildBackup } from './backup';

export async function exportBackup(): Promise<string> {
  const pairs = await AsyncStorage.multiGet([...BACKUP_KEYS]);
  return buildBackup(Object.fromEntries(pairs));
}

/** Substitui os dados atuais pelos do backup (chaves ausentes no backup são apagadas). As análises salvas antigas são removidas. */
export async function restoreBackup(data: Record<string, string>): Promise<void> {
  const all = await AsyncStorage.getAllKeys();
  const reviews = all.filter((k) => k.startsWith('xadrez.review.v1.'));
  if (reviews.length) await AsyncStorage.multiRemove(reviews);
  const missing = BACKUP_KEYS.filter((k) => !(k in data));
  if (missing.length) await AsyncStorage.multiRemove([...missing]);
  await AsyncStorage.multiSet(Object.entries(data));
}
