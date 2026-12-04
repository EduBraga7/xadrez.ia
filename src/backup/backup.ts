/**
 * Backup dos dados do app em um texto JSON (para compartilhar/guardar) e restauração a partir dele.
 * Fica de fora: a chave do coach (segredo) e as análises (grandes; dá para refazer).
 */
export const BACKUP_APP = 'xadrez-ia';
export const BACKUP_VERSION = 1;

/** Chaves do AsyncStorage que entram no backup. */
export const BACKUP_KEYS = [
  'xadrez.progress.v1',
  'xadrez.games.v1',
  'xadrez.openings.v1',
  'xadrez.settings.v1',
  'xadrez.chesscom.user',
] as const;

export type BackupFile = { app: string; version: number; createdAt: string; data: Record<string, string> };

export function buildBackup(entries: Record<string, string | null | undefined>, now = new Date()): string {
  const data: Record<string, string> = {};
  for (const k of BACKUP_KEYS) {
    const v = entries[k];
    if (typeof v === 'string') data[k] = v;
  }
  const file: BackupFile = { app: BACKUP_APP, version: BACKUP_VERSION, createdAt: now.toISOString(), data };
  return JSON.stringify(file);
}

export type ParsedBackup = { ok: true; data: Record<string, string>; createdAt: string } | { ok: false; error: string };

/** Valida um texto de backup. Só aceita as chaves conhecidas e valores que são JSON válido (exceto o usuário do chess.com). */
export function parseBackup(text: string): ParsedBackup {
  let file: unknown;
  try { file = JSON.parse(text.trim()); } catch { return { ok: false, error: 'O texto não é um backup válido (JSON incompleto ou com lixo).' }; }
  const f = file as Partial<BackupFile> | null;
  if (!f || f.app !== BACKUP_APP) return { ok: false, error: 'Esse texto não é um backup do Xadrez IA.' };
  if (typeof f.version !== 'number' || f.version > BACKUP_VERSION) return { ok: false, error: 'Backup de uma versão mais nova do app. Atualize o app e tente de novo.' };
  if (!f.data || typeof f.data !== 'object') return { ok: false, error: 'Backup sem dados.' };
  const data: Record<string, string> = {};
  for (const k of BACKUP_KEYS) {
    const v = (f.data as Record<string, unknown>)[k];
    if (v === undefined) continue;
    if (typeof v !== 'string') return { ok: false, error: `Dado corrompido em ${k}.` };
    if (k !== 'xadrez.chesscom.user') {
      try { JSON.parse(v); } catch { return { ok: false, error: `Dado corrompido em ${k}.` }; }
    }
    data[k] = v;
  }
  if (!Object.keys(data).length) return { ok: false, error: 'O backup não tem nenhum dado do app.' };
  return { ok: true, data, createdAt: typeof f.createdAt === 'string' ? f.createdAt : '' };
}

/** Resumo para mostrar antes de restaurar. */
export function describeBackup(data: Record<string, string>): string {
  const parts: string[] = [];
  try {
    const p = JSON.parse(data['xadrez.progress.v1'] ?? 'null');
    if (p) parts.push(`${p.lessonsDone?.length ?? 0} lição(ões) concluída(s)`, `${Object.keys(p.puzzles ?? {}).length} puzzle(s) treinado(s)`);
  } catch { /* ignora */ }
  try {
    const g = JSON.parse(data['xadrez.games.v1'] ?? 'null');
    if (Array.isArray(g)) parts.push(`${g.length} partida(s)`);
  } catch { /* ignora */ }
  return parts.join(', ') || 'configurações';
}
