import { timingSafeEqual } from 'node:crypto';
import { SYSTEM_PROMPT, buildUserPrompt } from './prompt';
import { parseFacts } from './validate';

/** Só o que usamos do SDK; facilita injetar um falso nos testes. */
export interface MessagesClient {
  beta: { messages: { create(params: any): Promise<any> } };
}

export type Deps = {
  client: MessagesClient;
  /** Segredo compartilhado com o app (cabeçalho x-coach-token). */
  token?: string;
  model?: string;
  now?: () => number;
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });

function tokenOk(given: string | null, expected: string): boolean {
  if (!given) return false;
  const a = Buffer.from(given), b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

// Limite simples por IP (melhor esforço: vale por instância da função).
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 20;
const hits = new Map<string, number[]>();
export function resetRateLimit() { hits.clear(); }

function limited(ip: string, now: number): boolean {
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}

export async function handleCoach(req: Request, deps: Deps): Promise<Response> {
  if (!deps.token) return json(500, { error: 'Servidor sem COACH_TOKEN configurado.' });
  if (!tokenOk(req.headers.get('x-coach-token'), deps.token)) return json(401, { error: 'Token inválido.' });

  // GET = teste de conexão do app (não gasta a API).
  if (req.method === 'GET') return json(200, { ok: true });
  if (req.method !== 'POST') return json(405, { error: 'Use POST.' });

  const ip = (req.headers.get('x-forwarded-for') ?? 'local').split(',')[0].trim();
  if (limited(ip, (deps.now ?? Date.now)())) return json(429, { error: 'Muitas perguntas seguidas. Espere um minuto.' });

  let body: unknown;
  try { body = await req.json(); } catch { return json(400, { error: 'JSON inválido.' }); }
  const parsed = parseFacts(body);
  if (!parsed.ok) return json(400, { error: parsed.error });

  try {
    const res = await deps.client.beta.messages.create({
      model: deps.model ?? 'claude-opus-5-5',
      max_tokens: 2000, // inclui o raciocínio do modelo; a resposta em si é curta
      // Se um filtro de segurança recusar, a API repete o pedido em outro modelo.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low' },
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: buildUserPrompt(parsed.facts) }],
    });
    if (res.stop_reason === 'refusal') return json(200, { text: null, refused: true });
    const text = (res.content as { type: string; text?: string }[])
      .filter((b) => b.type === 'text' && b.text)
      .map((b) => b.text)
      .join('\n')
      .trim();
    if (!text) return json(502, { error: 'O coach não devolveu texto.' });
    return json(200, { text });
  } catch (e: any) {
    const status = typeof e?.status === 'number' ? e.status : 0;
    if (status === 429) return json(503, { error: 'O coach está sobrecarregado. Tente de novo em instantes.' });
    return json(502, { error: 'Falha ao falar com o Claude.' });
  }
}
