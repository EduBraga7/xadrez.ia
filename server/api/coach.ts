import Anthropic from '@anthropic-ai/sdk';
import { handleCoach } from '../src/coach';

// A chave é lida de ANTHROPIC_API_KEY (variável de ambiente do projeto na Vercel).
let client: Anthropic | undefined;

function run(request: Request) {
  client ??= new Anthropic();
  return handleCoach(request, { client, token: process.env.COACH_TOKEN, model: process.env.COACH_MODEL });
}

export const GET = run;
export const POST = run;
