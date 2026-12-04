import { auth } from '@/lib/server/auth';
// Mesmo código do coach que o app usa (fonte única em apps/mobile).
import { DEFAULT_GEMINI_MODEL, geminiClient } from '../../../../mobile/src/coach/core/gemini';
import { SYSTEM_PROMPT, buildUserPrompt } from '../../../../mobile/src/coach/core/prompt';
import { parseFacts } from '../../../../mobile/src/coach/core/validate';

/**
 * Coach de IA com a chave do Gemini guardada na Vercel (GEMINI_API_KEY), nunca no app.
 * Só responde a quem está logado (cookie ou Bearer da sessão), para a chave não virar uso livre.
 */
export const runtime = 'nodejs';

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return json(401, { error: 'Entre na sua conta para usar o coach.' });
  return json(200, { ok: !!process.env.GEMINI_API_KEY });
}

export async function POST(request: Request) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return json(503, { error: 'O coach não está configurado no servidor.' });
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return json(401, { error: 'Entre na sua conta para usar o coach.' });

  const parsed = parseFacts(await request.json().catch(() => null));
  if (!parsed.ok) return json(400, { error: parsed.error });
  try {
    const res = await geminiClient(key).beta.messages.create({
      model: process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
      max_tokens: 2000,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: buildUserPrompt(parsed.facts) }],
    });
    if (res.stop_reason === 'refusal') return json(200, { refused: true });
    const text = (res.content as { text?: string }[]).map((b) => b.text ?? '').join('\n').trim();
    return json(200, { text });
  } catch (e: unknown) {
    if ((e as { status?: number })?.status === 429) return json(429, { error: 'Muitas perguntas seguidas. Espere um minuto.' });
    return json(502, { error: 'O coach está indisponível agora.' });
  }
}
