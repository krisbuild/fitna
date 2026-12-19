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
  maxTokens: number;
}

export function isAiConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY);
}

export async function chat({ system, messages, maxTokens }: ChatOptions): Promise<string | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        max_completion_tokens: maxTokens,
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
