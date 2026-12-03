/** Cliente mínimo da API pública do chess.com (https://www.chess.com/news/view/published-data-api). */

export type FetchLike = (url: string) => Promise<{ ok: boolean; status: number; json(): Promise<any> }>;

const BASE = 'https://api.chess.com/pub/player';

export function validUsername(u: string): boolean {
  return /^[A-Za-z0-9_-]{2,25}$/.test(u.trim());
}

export const archivesUrl = (user: string) => `${BASE}/${encodeURIComponent(user.trim().toLowerCase())}/games/archives`;

export function parseArchives(json: any): string[] {
  return Array.isArray(json?.archives) ? json.archives.filter((u: unknown) => typeof u === 'string') : [];
}

export function parseMonthGames(json: any): string[] {
  const games = Array.isArray(json?.games) ? json.games : [];
  return games.map((g: any) => g?.pgn).filter((p: unknown): p is string => typeof p === 'string' && p.length > 0);
}

async function getJson(fetchFn: FetchLike, url: string) {
  const r = await fetchFn(url);
  if (r.status === 404) throw new Error('Usuário não encontrado no chess.com.');
  if (!r.ok) throw new Error(`chess.com respondeu com erro ${r.status}.`);
  return r.json();
}

/** Busca as partidas mais recentes (mais novas primeiro), olhando até 3 meses para trás. */
export async function fetchRecentGames(user: string, fetchFn: FetchLike = fetch as any, max = 15): Promise<string[]> {
  if (!validUsername(user)) throw new Error('Nome de usuário inválido.');
  const archives = parseArchives(await getJson(fetchFn, archivesUrl(user)));
  const out: string[] = [];
  for (const url of archives.slice(-3).reverse()) {
    const month = parseMonthGames(await getJson(fetchFn, url)).reverse();
    out.push(...month);
    if (out.length >= max) break;
  }
  return out.slice(0, max);
}
