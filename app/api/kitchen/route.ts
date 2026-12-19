import { chat, isAiConfigured } from "@/lib/ai/llm";
import { NextRequest, NextResponse } from "next/server";
import {
  buildPantrySystemPrompt,
  buildPantryUserPrompt,
  generateRuleBasedMealIdeas,
  PantryRequest,
  parsePantryResponse,
} from "@/lib/ai/pantry";
import { MealIdea, Season } from "@/lib/types";
import { checkMealIdeas, generateChecked } from "@/lib/ai/checks";
import { preferencesFromBody } from "@/lib/ai/preferences";

const VALID_SEASONS: Season[] = ["shred", "build", "glow"];

export async function POST(req: NextRequest) {
  const body = await req.json();

  if (!VALID_SEASONS.includes(body?.season)) {
    return NextResponse.json({ error: "Invalid season" }, { status: 400 });
  }

  const ingredients: string[] = Array.isArray(body?.ingredients)
    ? body.ingredients.map((s: unknown) => String(s).trim()).filter(Boolean)
    : [];
  if (ingredients.length === 0) {
    return NextResponse.json(
      { error: "No ingredients provided" },
      { status: 400 }
    );
  }

  const preferences = preferencesFromBody(body);
  const request: PantryRequest = {
    name: String(body.name ?? "there"),
    season: body.season,
    fuelTarget: Number(body.fuelTarget) || 2000,
    proteinTargetG: Number(body.proteinTargetG) || 100,
    dietPattern: preferences.dietPattern,
    excludedFoods: preferences.excludedFoods,
    ingredients,
    preferences,
  };

  if (isAiConfigured()) {
    try {
      const ideas = await callAi(request);
      if (ideas && ideas.length > 0) {
        return NextResponse.json({ ideas, source: "ai" });
      }
    } catch {
      // fall through to rule-based generator
    }
  }

  const ideas = generateRuleBasedMealIdeas(request);
  return NextResponse.json({ ideas, source: "rule" });
}

async function callAi(request: PantryRequest): Promise<MealIdea[] | null> {
  return generateChecked({
    label: "kitchen",
    firstPrompt: buildPantryUserPrompt(request),
    ask: (messages) =>
      chat({ system: buildPantrySystemPrompt(), maxTokens: 2000, json: true, messages }),
    parse: parsePantryResponse,
    check: (ideas) =>
      checkMealIdeas(
        ideas,
        { season: request.season, fuelTarget: request.fuelTarget, proteinTargetG: request.proteinTargetG },
        request.preferences
      ),
  });
}
