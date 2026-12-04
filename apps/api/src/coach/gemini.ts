// Cópia de apps/mobile/src/coach/core/gemini.ts (a função da Vercel precisa de imports com .js). Mantenha as duas iguais.
/** Só o que usamos do cliente de mensagens; igual ao tipo de coach.ts (compatível por estrutura). */
export interface MessagesClient {
  beta: { messages: { create(params: any): Promise<any> } };
}

export const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';

type Fetch = (url: string, init: { method: string; headers: Record<string, string>; body: string }) => Promise<{
  ok: boolean; status: number; json(): Promise<any>;
}>;

/**
 * Adaptador: expõe a API do Gemini com o mesmo formato mínimo que `handleCoach`
 * já usa (`beta.messages.create`), devolvendo uma resposta no formato da Anthropic.
 * A chave vai no cabeçalho (não na URL) para não aparecer em logs.
 */
export function geminiClient(apiKey: string, fetchImpl: Fetch = fetch as unknown as Fetch): MessagesClient {
  return {
    beta: {
      messages: {
        async create(p: { model: string; max_tokens: number; system: string; messages: { content: string }[] }) {
          const res = await fetchImpl(
            `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(p.model)}:generateContent`,
            {
              method: 'POST',
              headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
              body: JSON.stringify({
                systemInstruction: { parts: [{ text: p.system }] },
                contents: p.messages.map((m) => ({ role: 'user', parts: [{ text: m.content }] })),
                generationConfig: { maxOutputTokens: p.max_tokens },
              }),
            },
          );
          if (!res.ok) throw Object.assign(new Error('gemini'), { status: res.status });
          const data = await res.json();
          const cand = data?.candidates?.[0];
          const blocked = !!data?.promptFeedback?.blockReason || cand?.finishReason === 'SAFETY';
          const parts: { text?: string; thought?: boolean }[] = cand?.content?.parts ?? [];
          return {
            stop_reason: blocked ? 'refusal' : 'end_turn',
            content: parts.filter((x) => x.text && !x.thought).map((x) => ({ type: 'text', text: x.text })),
          };
        },
      },
    },
  };
}
