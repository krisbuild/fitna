// Checks an AI answer against the user's targets and Mode before it reaches
// them. Each check returns plain-language problems; the routes send these back
// to the model once and ask for a corrected answer.

import { MealIdea, MealScriptItem, Season } from "@/lib/types";
import { UserPreferences } from "@/lib/ai/preferences";

// Matches frying, but not "never fried", "instead of fried", "stir-fry" or "air-fried".
function mentionsFrying(text: string): boolean {
  const cleaned = text
    .toLowerCase()
    .replace(/air[- ]?fr\w*/g, "")
    .replace(/stir[- ]?fr\w*/g, "")
    .replace(/\b(not|never|no|instead of|rather than|without|skip(?:ping)?(?: the)?|swap(?:ped)?|over)\s+(?:deep[- ]?|pan[- ]?)?fr(?:ied|y|ying)\b/g, "");
  return /\b(?:deep[- ]?|pan[- ]?)?(?:fried|fry|frying)\b|\bdodo\b|\bakara\b|puff[- ]?puff|chin[- ]?chin/.test(cleaned);
}

function mentionsAny(text: string, foods: string[]): string[] {
  const lower = text.toLowerCase();
  return foods.filter((f) => {
    const escaped = f.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`\\b${escaped}\\b`).test(lower);
  });
}

// Calories should roughly agree with protein/carbs/fat (4/4/9 kcal per gram).
function macrosDisagree(calories: number, p: number, c: number, f: number): boolean {
  const fromMacros = p * 4 + c * 4 + f * 9;
  return calories > 0 && Math.abs(fromMacros - calories) / calories > 0.15;
}

export interface MealScriptTargets {
  season: Season;
  fuelTarget: number;
  proteinTargetG: number;
}

export function checkMealScript(
  meals: MealScriptItem[],
  t: MealScriptTargets,
  prefs: UserPreferences
): string[] {
  const problems: string[] = [];
  const types = meals.map((m) => m.mealType).sort().join(",");
  if (types !== "breakfast,dinner,lunch,snack") {
    problems.push("Return exactly 4 meals: one breakfast, one lunch, one dinner and one snack.");
  }

  const kcal = meals.reduce((s, m) => s + m.calories, 0);
  const protein = meals.reduce((s, m) => s + m.proteinG, 0);
  if (Math.abs(kcal - t.fuelTarget) / t.fuelTarget > 0.07) {
    problems.push(
      `The day totals ${Math.round(kcal)} kcal; it must land between ${Math.round(t.fuelTarget * 0.95)} and ${Math.round(t.fuelTarget * 1.05)} kcal. Adjust portions.`
    );
  }
  if (protein < t.proteinTargetG * 0.9) {
    problems.push(
      `The day has only ${Math.round(protein)}g protein; it must reach at least ${Math.round(t.proteinTargetG * 0.95)}g. Add or enlarge protein portions (fish, chicken, eggs, beans, moi moi) without blowing the calorie target.`
    );
  }

  for (const m of meals) {
    const text = `${m.title} ${m.description}`;
    if (t.season === "shred" && mentionsFrying(text)) {
      problems.push(`"${m.title}" is fried, which Shred Mode doesn't allow. Swap it for a grilled, boiled, steamed or roasted option.`);
    }
    const banned = mentionsAny(text, prefs.excludedFoods);
    if (banned.length) {
      problems.push(`"${m.title}" uses ${banned.join(", ")}, which the user never eats. Replace it.`);
    }
    if (macrosDisagree(m.calories, m.proteinG, m.carbsG, m.fatG)) {
      problems.push(`"${m.title}" lists ${m.calories} kcal, which doesn't match its protein/carbs/fat. Make the numbers consistent.`);
    }
  }
  return problems;
}

export function checkMealIdeas(
  ideas: MealIdea[],
  t: MealScriptTargets,
  prefs: UserPreferences
): string[] {
  const problems: string[] = [];
  // A main meal should be about a third of the day; plant-based protein is harder to pack in.
  const minProtein = Math.round(t.proteinTargetG * (prefs.dietPattern === "vegan" ? 0.2 : 0.25));
  const minKcal = Math.round(t.fuelTarget * 0.25);
  const maxKcal = Math.round(t.fuelTarget * 0.45);

  for (const i of ideas) {
    const text = `${i.title} ${i.description} ${i.ingredients.join(" ")} ${i.steps.join(" ")}`;
    const snackSized = /snack|small|light bite/i.test(i.description) && i.caloriesPerServing < minKcal;
    if (!snackSized && (i.caloriesPerServing < minKcal || i.caloriesPerServing > maxKcal)) {
      problems.push(`"${i.title}" is ${i.caloriesPerServing} kcal per serving; a main meal should be ${minKcal}-${maxKcal} kcal. Adjust the portion.`);
    }
    if (!snackSized && i.proteinG < minProtein) {
      problems.push(`"${i.title}" has only ${i.proteinG}g protein per serving; aim for at least ${minProtein}g.`);
    }
    if (t.season === "shred" && mentionsFrying(text)) {
      problems.push(`"${i.title}" involves frying, which Shred Mode doesn't allow. Rework the method to grill, boil, steam, roast or stew.`);
    }
    const banned = mentionsAny(text, prefs.excludedFoods);
    if (banned.length) {
      problems.push(`"${i.title}" uses ${banned.join(", ")}, which the user never eats. Replace it.`);
    }
    if (macrosDisagree(i.caloriesPerServing, i.proteinG, i.carbsG, i.fatG)) {
      problems.push(`"${i.title}" lists ${i.caloriesPerServing} kcal, which doesn't match its protein/carbs/fat. Make the numbers consistent.`);
    }
  }
  return problems;
}

/**
 * Asks the model once, checks the answer, and if it has problems asks once more
 * with those problems spelled out. Returns whichever attempt had fewer problems.
 */
export async function generateChecked<T>(opts: {
  ask: (history: { role: "user" | "assistant"; content: string }[]) => Promise<string | null>;
  firstPrompt: string;
  parse: (text: string) => T | null;
  check: (value: T) => string[];
  label: string;
}): Promise<T | null> {
  const history: { role: "user" | "assistant"; content: string }[] = [
    { role: "user", content: opts.firstPrompt },
  ];
  let best: { value: T; problems: string[] } | null = null;

  for (let attempt = 1; attempt <= 2; attempt++) {
    const text = await opts.ask(history);
    const value = text ? opts.parse(text) : null;
    if (!text || !value) continue;

    const problems = opts.check(value);
    if (!best || problems.length < best.problems.length) best = { value, problems };
    if (problems.length === 0) break;

    console.warn(`[ai] ${opts.label} attempt ${attempt} problems:`, problems);
    history.push(
      { role: "assistant", content: text },
      {
        role: "user",
        content: `That doesn't meet the requirements yet:\n- ${problems.join("\n- ")}\n\nReturn the full corrected answer as strict JSON in the same schema.`,
      }
    );
  }
  return best?.value ?? null;
}
