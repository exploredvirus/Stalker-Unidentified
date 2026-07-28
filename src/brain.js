import { parseAddress } from './wakeWord.js';
import { respond } from './personality.js';

const SYSTEM_PROMPT =
  'You are a warm, low-key companion living inside a Chromebook. The user is called virus. ' +
  'Keep replies to one or two spoken sentences, conversational, never corporate.';

export class Brain {
  constructor({ llm = null, historyLimit = 12 } = {}) {
    this.llm = llm;
    this.historyLimit = historyLimit;
    this.history = [];
  }

  remember(role, content) {
    this.history.push({ role, content });
    if (this.history.length > this.historyLimit) {
      this.history = this.history.slice(-this.historyLimit);
    }
  }

  /**
   * Turns a raw transcript into a spoken reply, or null when not addressed.
   */
  async handle(transcript, { requireName = true, seed } = {}) {
    const address = parseAddress(transcript);
    if (requireName && !address) return null;

    const body = address ? address.body : transcript;
    const greetedOnly = address ? address.greetedOnly : false;

    let reply;
    if (this.llm && !greetedOnly && body) {
      try {
        reply = await this.llm({
          system: SYSTEM_PROMPT,
          history: [...this.history],
          message: body,
        });
      } catch {
        reply = null;
      }
    }
    if (!reply) reply = respond(body, { seed, greetedOnly });

    this.remember('user', body);
    this.remember('assistant', reply);
    return reply;
  }
}

export function createOpenAiLlm({ apiKey, model = 'gpt-4o-mini', fetchImpl = globalThis.fetch }) {
  return async ({ system, history, message }) => {
    const response = await fetchImpl('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'system', content: system }, ...history, { role: 'user', content: message }],
        max_tokens: 120,
      }),
    });
    if (!response.ok) throw new Error(`LLM request failed: ${response.status}`);
    const data = await response.json();
    return data?.choices?.[0]?.message?.content?.trim() ?? null;
  };
}

export { SYSTEM_PROMPT };
