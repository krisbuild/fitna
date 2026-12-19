import { chat, isAiConfigured } from "@/lib/ai/llm";
import { NextRequest, NextResponse } from "next/server";
import { buildCoachSystemPrompt, getFallbackCoachReply } from "@/lib/ai/coach";
import { Profile } from "@/lib/types";

interface ChatTurn {
  role: "user" | "coach";
  content: string;
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const profile: Profile | undefined = body?.profile;
  const message: string = String(body?.message ?? "");
  const history: ChatTurn[] = Array.isArray(body?.history) ? body.history : [];

  if (!profile || !message.trim()) {
    return NextResponse.json({ error: "Missing profile or message" }, { status: 400 });
  }

  if (isAiConfigured()) {
    try {
      const reply = await callAi(profile, history, message);
      if (reply) return NextResponse.json({ reply, source: "ai" });
    } catch {
      // fall through to canned reply
    }
  }

  return NextResponse.json({
    reply: getFallbackCoachReply(profile, message),
    source: "rule",
  });
}

async function callAi(
  profile: Profile,
  history: ChatTurn[],
  message: string
): Promise<string | null> {
  const reply = await chat({
    system: buildCoachSystemPrompt(profile),
    maxTokens: 512,
    messages: [
      ...history.map((turn) => ({
        role: turn.role === "coach" ? ("assistant" as const) : ("user" as const),
        content: turn.content,
      })),
      { role: "user" as const, content: message },
    ],
  });
  // The chat shows plain text, so drop any markdown emphasis the model adds anyway.
  return reply ? reply.replace(/\*\*|__/g, "").replace(/^#+\s*/gm, "").trim() : null;
}
