import { FOODS } from "@/data/foods";
import { RECIPES } from "@/data/recipes";
import { MealScriptItem, Season, SEASONS } from "@/lib/types";
import { describePreferences, MODE_RULES, UserPreferences } from "@/lib/ai/preferences";

export interface MealScriptRequest {
  name: string;
  season: Season;
  fuelTarget: number;
  proteinTargetG: number;
  carbsTargetG: number;
  fatTargetG: number;
  preferences: UserPreferences;
}

const BREAKFAST_BY_SEASON: Record<Season, string> = {
  shred: "pap",
  build: "boiled-eggs",
  glow: "oatmeal",
};

const SNACK_BY_SEASON: Record<Season, string> = {
  shred: "watermelon",
  build: "groundnuts",
  glow: "banana",
};

export function generateRuleBasedMealScript(
  req: Pick<MealScriptRequest, "season">
): MealScriptItem[] {
  const { season } = req;
  const items: MealScriptItem[] = [];

  const breakfast = FOODS.find((f) => f.id === BREAKFAST_BY_SEASON[season]);
  if (breakfast) {
    items.push({
      mealType: "breakfast",
      title: breakfast.name,
      description: `${breakfast.servingLabel}, a straightforward start for ${SEASONS[season].name}.`,
      calories: breakfast.calories,
      proteinG: breakfast.proteinG,
      carbsG: breakfast.carbsG,
      fatG: breakfast.fatG,
    });
  }

  const seasonRecipes = RECIPES.filter((r) => r.seasons.includes(season));
  const lunch = seasonRecipes[0];
  const dinner = seasonRecipes.find((r) => r.id !== lunch?.id) ?? seasonRecipes[0];

  if (lunch) {
    items.push({
      mealType: "lunch",
      title: lunch.title,
      description: lunch.description,
      calories: lunch.caloriesPerServing,
      proteinG: lunch.proteinG,
      carbsG: lunch.carbsG,
      fatG: lunch.fatG,
      recipeSlug: lunch.slug,
    });
  }

  if (dinner) {
    items.push({
      mealType: "dinner",
      title: dinner.title,
      description: dinner.description,
      calories: dinner.caloriesPerServing,
      proteinG: dinner.proteinG,
      carbsG: dinner.carbsG,
      fatG: dinner.fatG,
      recipeSlug: dinner.slug,
    });
  }

  const snack = FOODS.find((f) => f.id === SNACK_BY_SEASON[season]);
  if (snack) {
    items.push({
      mealType: "snack",
      title: snack.name,
      description: `${snack.servingLabel} to bridge the gap.`,
      calories: snack.calories,
      proteinG: snack.proteinG,
      carbsG: snack.carbsG,
      fatG: snack.fatG,
    });
  }

  return items;
}

const SEASON_VOICE: Record<Season, string> = {
  shred: "a structured ~20% calorie deficit, protein held high (~2g/kg) for satiety and to protect lean mass",
  build: "a moderate ~10% calorie surplus with a high protein target (~2.1g/kg) so gains are muscle, not just scale weight",
  glow: "maintenance calories with balanced macros (~1.6g/kg protein), built for consistency, not restriction",
};

export function buildMealScriptSystemPrompt(): string {
  return `You are the meal-planning engine inside Zuri, an AI nutrition coach app built first for Nigerians and Africans. You write a "Meal Script" — a one-day meal plan of real Nigerian/West African dishes (jollof rice, egusi, moi moi, suya, amala, beans, plantain, pepper soup, etc.) that fits the user's Mode and daily targets. Mode names are casual on the surface (Shred, Build, Glow) but the nutrition behind them should hold up to scrutiny from a qualified nutritionist — real deficit/surplus percentages, sound protein targets, no gimmicks.

Rules:
- Use authentic Nigerian/West African dishes and realistic home portions. Put the portion in each description in plain terms (e.g. "1 cup jollof (200g) with a grilled chicken thigh").
- Always return STRICT JSON only, matching this TypeScript type, with no prose before or after:
  { "meals": [ { "mealType": "breakfast"|"lunch"|"dinner"|"snack", "title": string, "description": string (1 sentence, including the portion), "calories": number, "proteinG": number, "carbsG": number, "fatG": number } ] }
- Include exactly 4 meals: breakfast, lunch, dinner, snack.
- Hit the numbers. Before answering, add up the day:
  - total calories within 5% of the Fuel Target;
  - total protein at least 95% of the Protein Target (going a little over is fine);
  - carbs and fat close to their targets.
- Each meal's calories must agree with its macros (protein x4 + carbs x4 + fat x9, within about 10%).
- Follow the Mode's rules and the user's preferences exactly: never include a food they avoid or one their dietary pattern excludes, and work their favourites in where they fit.
- Match the feeding budget: cost-conscious means everyday market staples (beans, eggs, garri, sardines, plantain, seasonal vegetables); a splurge budget can include pricier proteins like prawns, goat meat or fresh fish.
- Keep descriptions warm and specific, never generic diet-app language like "low-cal treat".`;
}

export function buildMealScriptUserPrompt(req: MealScriptRequest): string {
  return `User: ${req.name}
Mode: ${SEASONS[req.season].name} (${SEASON_VOICE[req.season]})
Fuel Target: ${req.fuelTarget} kcal
Protein Target: ${req.proteinTargetG} g
Carbs Target: ${req.carbsTargetG} g
Fat Target: ${req.fatTargetG} g

${describePreferences(req.preferences)}

${MODE_RULES[req.season]}

Write today's Meal Script as strict JSON per the schema.`;
}

export function parseMealScriptResponse(text: string): MealScriptItem[] | null {
  try {
    const jsonStart = text.indexOf("{");
    const jsonEnd = text.lastIndexOf("}");
    if (jsonStart === -1 || jsonEnd === -1) return null;
    const parsed = JSON.parse(text.slice(jsonStart, jsonEnd + 1));
    if (!Array.isArray(parsed.meals)) return null;
    const validTypes = new Set(["breakfast", "lunch", "dinner", "snack"]);
    const meals: MealScriptItem[] = parsed.meals
      .filter((m: any) => validTypes.has(m.mealType))
      .map((m: any) => ({
        mealType: m.mealType,
        title: String(m.title ?? "Untitled meal"),
        description: String(m.description ?? ""),
        calories: Number(m.calories) || 0,
        proteinG: Number(m.proteinG) || 0,
        carbsG: Number(m.carbsG) || 0,
        fatG: Number(m.fatG) || 0,
      }));
    return meals.length > 0 ? meals : null;
  } catch {
    return null;
  }
}
