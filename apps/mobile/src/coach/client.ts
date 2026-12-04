import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_GEMINI_MODEL, geminiClient } from './core/gemini';
import { SYSTEM_PROMPT, buildUserPrompt } from './core/prompt';
import { parseFacts } from './core/validate';
import type { GameSummaryFacts, MoveFacts, PositionFacts } from './facts';

/**
 * Padrão ('server'): o coach passa pela nossa API, que guarda a chave do Gemini na Vercel e
 * só responde a quem está logado. Opcional ('gemini'): a pessoa usa a própria chave, direto com o Google.
 */
export type CoachConfig = { url: string; token: string; mode?: 'server' | 'gemini'; geminiKey?: string; geminiModel?: string };

const KEY = 'xadrez.coach.config.v1';

/** Com chave própria salva, usa o Gemini direto; senão, o coach do servidor (precisa de conta). */
export async function loadConfig(): Promise<CoachConfig> {
  const { API_URL } = await import('../auth/client');
  let saved: Partial<CoachConfig> = {};
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) saved = JSON.parse(raw);
  } catch { /* usa o padrão */ }
  const geminiKey = (saved.geminiKey ?? '').trim();
  return geminiKey
    ? { url: '', token: '', mode: 'gemini', geminiKey, geminiModel: saved.geminiModel }
    : { url: API_URL, token: '', mode: 'server' };
}

export const saveConfig = (c: CoachConfig) => AsyncStorage.setItem(KEY, JSON.stringify(c)).catch(() => {});

export class CoachError extends Error {}

/** Cookie da sessão (no celular ele fica no SecureStore; na web o navegador envia sozinho). */
async function sessionHeaders(): Promise<Record<string, string>> {
  try {
    const { authClient } = await import('../auth/client');
    const cookie = (authClient as any).getCookie?.();
    return cookie ? { cookie } : {};
  } catch { return {}; }
}

export type FetchLike = (url: string, init: { method: string; headers: Record<string, string>; body?: string; credentials?: 'include' }) => Promise<{ ok: boolean; status: number; json(): Promise<any> }>;

export const configured = (c: CoachConfig) =>
  c.mode === 'gemini' ? (c.geminiKey ?? '').trim().length >= 20 : /^https?:\/\//.test(c.url);

/** Normaliza "meu-app.vercel.app" ou "https://meu-app.vercel.app/" para a URL completa da função. */
export function endpoint(url: string): string {
  const u = url.trim().replace(/\/+$/, '');
  return /\/api\/coach$/.test(u) ? u : `${u}/api/coach`;
}

async function call(cfg: CoachConfig, method: 'GET' | 'POST', body: unknown, fetchFn: FetchLike) {
  if (!configured(cfg)) throw new CoachError('O coach ainda não está configurado. Abra Configurar coach no menu.');
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (cfg.token) headers['x-coach-token'] = cfg.token;
  if (!cfg.token) Object.assign(headers, await sessionHeaders());
  let r;
  try {
    r = await fetchFn(endpoint(cfg.url), {
      method,
      headers,
      credentials: 'include',
      body: method === 'POST' ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new CoachError('Sem conexão com o coach. Verifique a internet.');
  }
  const data = await r.json().catch(() => ({}));
  if (r.status === 401) throw new CoachError(cfg.token ? 'Token do coach incorreto.' : 'Entre na sua conta (Ajustes → Conta) para usar o coach.');
  if (r.status === 429) throw new CoachError('Muitas perguntas seguidas. Espere um minuto.');
  if (!r.ok) throw new CoachError(data?.error ?? `O coach respondeu com erro ${r.status}.`);
  return data;
}

const GEMINI_MODELS_URL = 'https://generativelanguage.googleapis.com/v1beta/models?pageSize=1';

function geminiError(status: number): CoachError {
  if (status === 400 || status === 401 || status === 403) return new CoachError('Chave do Gemini inválida ou sem permissão. Confira em Configurar coach.');
  if (status === 429) return new CoachError('Limite do plano gratuito do Gemini atingido. Espere um pouco e tente de novo.');
  return new CoachError(`O Gemini respondeu com erro ${status}.`);
}

async function pingGemini(cfg: CoachConfig, fetchFn: FetchLike) {
  if (!configured(cfg)) throw new CoachError('Cole a chave do Gemini em Configurar coach.');
  let r;
  try {
    // Listar modelos não gasta cota de geração; serve só para validar a chave.
    r = await fetchFn(GEMINI_MODELS_URL, { method: 'GET', headers: { 'x-goog-api-key': (cfg.geminiKey ?? '').trim() } });
  } catch {
    throw new CoachError('Sem conexão com o Gemini. Verifique a internet.');
  }
  if (!r.ok) throw geminiError(r.status);
}

async function askGemini(facts: MoveFacts | PositionFacts | GameSummaryFacts, cfg: CoachConfig, fetchFn: FetchLike): Promise<string> {
  if (!configured(cfg)) throw new CoachError('Cole a chave do Gemini em Configurar coach.');
  const parsed = parseFacts(facts);
  if (!parsed.ok) throw new CoachError('Não consegui montar a pergunta para o coach.');
  let res: any;
  try {
    res = await geminiClient((cfg.geminiKey ?? '').trim(), fetchFn as any).beta.messages.create({
      model: cfg.geminiModel || DEFAULT_GEMINI_MODEL,
      max_tokens: 2000, // inclui o raciocínio do modelo; a resposta em si é curta
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: buildUserPrompt(parsed.facts) }],
    });
  } catch (e: any) {
    if (typeof e?.status === 'number') throw geminiError(e.status);
    throw new CoachError('Sem conexão com o Gemini. Verifique a internet.');
  }
  const text = res.stop_reason === 'refusal' ? '' : (res.content as { text?: string }[]).map((b) => b.text ?? '').join('\n').trim();
  if (!text) throw new CoachError('O coach não pôde responder a essa posição.');
  return text;
}

/** Testa a conexão sem gastar cota de geração (servidor: GET; Gemini: lista de modelos). */
export async function pingCoach(cfg: CoachConfig, fetchFn: FetchLike = fetch as unknown as FetchLike): Promise<void> {
  if (cfg.mode === 'gemini') return pingGemini(cfg, fetchFn);
  await call(cfg, 'GET', undefined, fetchFn);
}

export async function askCoach(facts: MoveFacts | PositionFacts | GameSummaryFacts, cfg: CoachConfig, fetchFn: FetchLike = fetch as unknown as FetchLike): Promise<string> {
  if (cfg.mode === 'gemini') return askGemini(facts, cfg, fetchFn);
  const data = await call(cfg, 'POST', facts, fetchFn);
  if (data.refused || !data.text) throw new CoachError('O coach não pôde responder a essa posição.');
  return String(data.text);
}
