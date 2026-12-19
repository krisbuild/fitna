// Shared OpenAI chat helper used by every AI route (Meal Script, Kitchen, Coach).
// Returns null when no key is configured or the call fails, so each route can
// fall back to its built-in rule-based generator.

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface ChatOptions {
  system: string;
  messages: ChatMessage[];
  /** Tokens for the visible answer. Reasoning models get extra room on top. */
  maxTokens: number;
  /** Ask the model for a single JSON object (Meal Script, Kitchen). */
  json?: boolean;
}

export const DEFAULT_MODEL = "gpt-5.4-mini";

export function isAiConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY);
}

// gpt-5.x and o-series models think before answering; that thinking counts
// against max_completion_tokens, so they need a larger budget.
function isReasoningModel(model: string): boolean {
  return /^(gpt-5|o\d)/.test(model);
}

export async function chat({ system, messages, maxTokens, json }: ChatOptions): Promise<string | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.OPENAI_MODEL || DEFAULT_MODEL;
  const reasoning = isReasoningModel(model);

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        max_completion_tokens: reasoning ? maxTokens + 4000 : maxTokens,
        ...(reasoning
          ? { reasoning_effort: process.env.OPENAI_REASONING_EFFORT || "low" }
          : {}),
        ...(json ? { response_format: { type: "json_object" } } : {}),
        messages: [{ role: "system", content: system }, ...messages],
      }),
    });

    if (!res.ok) {
      console.error(`[ai] OpenAI request failed: ${res.status} ${await res.text()}`);
      return null;
    }

    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    return typeof text === "string" && text.trim() ? text : null;
  } catch (err) {
    console.error("[ai] OpenAI request error:", err);
    return null;
  }
}
