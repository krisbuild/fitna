import { chat, isAiConfigured } from "@/lib/ai/llm";
import { NextRequest, NextResponse } from "next/server";
import {
  buildMealScriptSystemPrompt,
  buildMealScriptUserPrompt,
  generateRuleBasedMealScript,
  MealScriptRequest,
  parseMealScriptResponse,
} from "@/lib/ai/meal-script";
import { MealScriptItem, Season } from "@/lib/types";

const VALID_SEASONS: Season[] = ["shred", "build", "glow"];

export async function POST(req: NextRequest) {
  const body = await req.json();

  if (!VALID_SEASONS.includes(body?.season)) {
    return NextResponse.json({ error: "Invalid season" }, { status: 400 });
  }

  const request: MealScriptRequest = {
    name: String(body.name ?? "there"),
    season: body.season,
    fuelTarget: Number(body.fuelTarget) || 2000,
    proteinTargetG: Number(body.proteinTargetG) || 100,
    carbsTargetG: Number(body.carbsTargetG) || 200,
    fatTargetG: Number(body.fatTargetG) || 60,
  };

  if (isAiConfigured()) {
    try {
      const meals = await callAi(request);
      if (meals) {
        return NextResponse.json({ meals, source: "ai" });
      }
    } catch {
      // fall through to rule-based generator
    }
  }

  const meals = generateRuleBasedMealScript(request);
  return NextResponse.json({ meals, source: "rule" });
}

async function callAi(request: MealScriptRequest): Promise<MealScriptItem[] | null> {
  const text = await chat({
    system: buildMealScriptSystemPrompt(),
    maxTokens: 1024,
    messages: [{ role: "user", content: buildMealScriptUserPrompt(request) }],
  });
  return text ? parseMealScriptResponse(text) : null;
}
