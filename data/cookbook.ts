import { Recipe } from "@/lib/types";

// The Cookbook tab's own collection, built one recipe at a time.
// Separate from data/recipes.ts, which feeds Meal Inspo and the AI.
// Only add a recipe here once it has been agreed.
export const COOKBOOK: Recipe[] = [];

export function getCookbookRecipe(slug: string): Recipe | undefined {
  return COOKBOOK.find((r) => r.slug === slug);
}
