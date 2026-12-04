import Anthropic from '@anthropic-ai/sdk';
import { handleCoach, MessagesClient } from '../src/coach';
import { DEFAULT_GEMINI_MODEL, geminiClient } from '../src/gemini';

// Provedor: Gemini se GEMINI_API_KEY existir (ou COACH_PROVIDER=gemini); senão, Anthropic.
// As chaves vêm das variáveis de ambiente do projeto na Vercel, nunca do código.
const useGemini = process.env.COACH_PROVIDER
  ? process.env.COACH_PROVIDER === 'gemini'
  : !!process.env.GEMINI_API_KEY && !process.env.ANTHROPIC_API_KEY;

let client: MessagesClient | undefined;

function run(request: Request) {
  client ??= useGemini ? geminiClient(process.env.GEMINI_API_KEY ?? '') : (new Anthropic() as unknown as MessagesClient);
  const model = useGemini ? (process.env.COACH_MODEL ?? DEFAULT_GEMINI_MODEL) : process.env.COACH_MODEL;
  return handleCoach(request, { client, token: process.env.COACH_TOKEN, model });
}

export const GET = run;
export const POST = run;
