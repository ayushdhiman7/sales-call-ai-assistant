/**
 * Small OpenAI-compatible chat helper used for summaries and the browser voice
 * agent. Prefers the free Gemini tier (via Google's OpenAI-compatible endpoint)
 * and falls back to OpenAI when Gemini fails or only OPENAI_API_KEY is present.
 */

export interface LlmToolCall {
  id: string;
  type: "function";
  function: { name: string; arguments: string };
}

export type LlmMessage =
  | { role: "system" | "user" | "assistant"; content: string }
  | { role: "assistant"; content: string | null; tool_calls: LlmToolCall[] }
  | { role: "tool"; tool_call_id: string; content: string };

export interface LlmResult {
  content: string | null;
  toolCalls: LlmToolCall[];
}

interface Provider {
  name: string;
  baseUrl: string;
  apiKey: string;
  model: string;
}

function providers(): Provider[] {
  const list: Provider[] = [];
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    const baseUrl =
      process.env.GEMINI_BASE_URL ??
      "https://generativelanguage.googleapis.com/v1beta/openai";
    // Prefer env override, then widely available Flash models (404s are common
    // when a project lacks access to a newer model id).
    const models = [
      process.env.GEMINI_MODEL,
      "gemini-2.0-flash",
      "gemini-2.5-flash",
      "gemini-1.5-flash",
    ].filter((m, i, arr): m is string => Boolean(m) && arr.indexOf(m) === i);
    for (const model of models) {
      list.push({ name: "gemini", baseUrl, apiKey: geminiKey, model });
    }
  }
  const openaiKey = process.env.OPENAI_API_KEY;
  if (openaiKey) {
    list.push({
      name: "openai",
      baseUrl: process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1",
      apiKey: openaiKey,
      model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
    });
  }
  return list;
}

export function chatConfigured(): boolean {
  return providers().length > 0;
}

async function callProvider(
  p: Provider,
  options: {
    messages: LlmMessage[];
    tools?: readonly unknown[];
    temperature?: number;
    maxTokens?: number;
  },
): Promise<LlmResult> {
  const body: Record<string, unknown> = {
    model: p.model,
    messages: options.messages,
    temperature: options.temperature ?? 0.4,
  };
  if (options.maxTokens) body.max_tokens = options.maxTokens;
  if (options.tools && options.tools.length > 0) {
    body.tools = options.tools;
    body.tool_choice = "auto";
  }

  const payload = JSON.stringify(body);
  let res: Response | null = null;
  let lastErr = "";
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await new Promise((r) => setTimeout(r, 400 * attempt));
    res = await fetch(`${p.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${p.apiKey}`,
      },
      body: payload,
    });
    if (res.ok) break;
    lastErr = await res.text().catch(() => "");
    if (![429, 500, 502, 503].includes(res.status)) break;
  }
  if (!res || !res.ok) {
    const status = res?.status ?? 0;
    throw new Error(`LLM ${p.name}/${p.model} ${status}: ${lastErr.slice(0, 300)}`);
  }

  const data = (await res.json()) as {
    choices?: {
      message?: {
        content?: string | null;
        tool_calls?: LlmToolCall[];
      };
    }[];
  };
  const message = data.choices?.[0]?.message;
  if (!message) throw new Error("LLM returned no message");
  return {
    content: message.content?.trim() || null,
    toolCalls: message.tool_calls ?? [],
  };
}

export async function chatComplete(options: {
  messages: LlmMessage[];
  tools?: readonly unknown[];
  temperature?: number;
  maxTokens?: number;
}): Promise<LlmResult> {
  const list = providers();
  if (list.length === 0) {
    throw new Error("No LLM key configured (GEMINI_API_KEY or OPENAI_API_KEY)");
  }

  let lastError: unknown;
  for (const p of list) {
    try {
      return await callProvider(p, options);
    } catch (error) {
      lastError = error;
      const msg = error instanceof Error ? error.message : String(error);
      console.warn(`[llm] ${p.name}/${p.model} unavailable — ${msg.slice(0, 120)}`);
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new Error("All LLM providers failed");
}
