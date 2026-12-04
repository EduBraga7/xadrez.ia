import type { MessagesClient } from '../src/coach';
import { handleCoach } from '../src/coach';
import { DEFAULT_GEMINI_MODEL, geminiClient } from '../src/gemini';

// Provedor: Gemini se COACH_PROVIDER=gemini (ou se só GEMINI_API_KEY existir); senão, Anthropic.
// As chaves vêm das variáveis de ambiente do projeto na Vercel, nunca do código.
const useGemini = process.env.COACH_PROVIDER
  ? process.env.COACH_PROVIDER === 'gemini'
  : !!process.env.GEMINI_API_KEY && !process.env.ANTHROPIC_API_KEY;

let client: MessagesClient | undefined;

async function getClient(): Promise<MessagesClient> {
  if (client) return client;
  if (useGemini) return (client = geminiClient(process.env.GEMINI_API_KEY ?? ''));
  // Import dinâmico: o SDK da Anthropic só é carregado se esse provedor for usado.
  const { default: Anthropic } = await import('@anthropic-ai/sdk');
  return (client = new Anthropic() as unknown as MessagesClient);
}

async function run(request: Request): Promise<Response> {
  try {
    const model = useGemini ? (process.env.COACH_MODEL ?? DEFAULT_GEMINI_MODEL) : process.env.COACH_MODEL;
    return await handleCoach(request, { client: await getClient(), token: process.env.COACH_TOKEN, model });
  } catch (e: any) {
    console.error('coach: falha inesperada', e?.name, e?.message);
    return new Response(JSON.stringify({ error: 'Falha interna no servidor do coach.' }), {
      status: 500, headers: { 'content-type': 'application/json; charset=utf-8' },
    });
  }
}

export const GET = run;
export const POST = run;
