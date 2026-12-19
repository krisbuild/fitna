// What every AI prompt needs to know about the user beyond their targets:
// their onboarding answers, and the hard rules of their Mode.

import { FOODS } from "@/data/foods";
import {
  BUDGET_STYLES,
  BudgetStyle,
  DIET_PATTERNS,
  DietPattern,
  Profile,
  Season,
} from "@/lib/types";

export interface UserPreferences {
  dietPattern: DietPattern;
  excludedFoods: string[];
  favoriteFoods: string[];
  budgetStyle: BudgetStyle | null;
  worksOut: boolean;
  workoutDaysPerWeek: number | null;
}

/** Reads preferences from an untrusted request body (a Profile or a subset of one). */
export function preferencesFromBody(body: any): UserPreferences {
  const strings = (v: unknown): string[] =>
    Array.isArray(v) ? v.map((s) => String(s).trim()).filter(Boolean).slice(0, 30) : [];

  const dietPattern: DietPattern = DIET_PATTERNS.some((d) => d.id === body?.dietPattern)
    ? body.dietPattern
    : "none";
  const budgetStyle: BudgetStyle | null = BUDGET_STYLES.some((b) => b.id === body?.budgetStyle)
    ? body.budgetStyle
    : null;
  const favoriteFoods = strings(body?.favoriteFoodIds)
    .map((id) => FOODS.find((f) => f.id === id)?.name)
    .filter((n): n is string => Boolean(n));
  const days = Number(body?.workoutDaysPerWeek);

  return {
    dietPattern,
    excludedFoods: strings(body?.excludedFoods),
    favoriteFoods,
    budgetStyle,
    worksOut: Boolean(body?.worksOut),
    workoutDaysPerWeek: Number.isFinite(days) && days > 0 ? days : null,
  };
}

export function preferencesFromProfile(profile: Profile): UserPreferences {
  return preferencesFromBody(profile);
}

/** Lines describing the user's preferences, for the user/system prompt. */
export function describePreferences(p: UserPreferences): string {
  const diet = DIET_PATTERNS.find((d) => d.id === p.dietPattern);
  const budget = p.budgetStyle ? BUDGET_STYLES.find((b) => b.id === p.budgetStyle) : null;
  const lines = [
    `Dietary pattern: ${diet ? `${diet.label} (${diet.description})` : "No restrictions"}`,
    `Never use: ${p.excludedFoods.length ? p.excludedFoods.join(", ") : "nothing specified"}`,
    `Favourite foods (work these in where they fit): ${p.favoriteFoods.length ? p.favoriteFoods.join(", ") : "none given"}`,
    `Feeding budget: ${budget ? `${budget.label} (${budget.description})` : "not given"}`,
    `Training: ${
      p.worksOut
        ? `works out${p.workoutDaysPerWeek ? ` about ${p.workoutDaysPerWeek} days a week` : ""}`
        : "doesn't currently work out"
    }`,
  ];
  return lines.join("\n");
}

/** Hard cooking and portion rules per Mode, shared by every prompt. */
export const MODE_RULES: Record<Season, string> = {
  shred: `Shred Mode rules:
- Nothing deep-fried or pan-fried in oil: no fried plantain (dodo), fried yam, akara, puff-puff, chin chin, fried fish or fried meat. Grill, boil, steam, roast, bake, air-fry or use a light stew instead.
- Keep palm oil and groundnut oil to about a tablespoon per dish.
- Every meal carries a solid protein source (fish, chicken, turkey, eggs, beans, moi moi, lean beef, tofu/beans for plant-based eaters).
- Swallows (eba, amala, fufu, pounded yam) and rice are fine in measured portions, paired with a protein-heavy soup or stew.`,
  build: `Build Mode rules:
- Hearty portions with a strong protein source at every meal; carbs are welcome around training.
- Fried foods are allowed occasionally, but keep most cooking to stews, grills and boils.
- Calorie-dense additions (groundnuts, avocado, extra swallow, plantain) are good tools for hitting the surplus.`,
  glow: `Glow Mode rules:
- Balanced plates: a protein, a carb and vegetables at main meals.
- Fried foods are fine occasionally but not daily; favour stews, grills and boils.
- Prioritise consistency and variety over restriction.`,
};
