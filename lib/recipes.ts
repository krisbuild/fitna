// Helpers for browsing the cookbook: which diets a recipe suits, search, and filters.

import { Recipe } from "@/lib/types";

// Ingredients that make a dish not vegetarian. Matched as whole words.
const MEAT_AND_FISH = [
  "beef", "chicken", "turkey", "goat", "meat", "fish", "mackerel", "tilapia", "catfish",
  "titus", "panla", "stockfish", "prawn", "prawns", "shrimp", "crayfish", "ponmo", "kpomo",
  "gizzard", "gizzards", "liver", "cow", "snail", "snails", "crab", "periwinkle", "tuna",
  "sardine", "sardines", "bone", "bones", "lamb", "ram", "pork", "suya",
];

// Ingredients that make a vegetarian dish not vegan.
const ANIMAL_PRODUCTS = ["egg", "eggs", "milk", "yogurt", "yoghurt", "honey", "butter", "nono", "cream"];

function hasWord(text: string, words: string[]): boolean {
  return words.some((w) => new RegExp(`\\b${w}\\b`, "i").test(text));
}

export interface RecipeDiets {
  vegetarian: boolean;
  vegan: boolean;
}

export function recipeDiets(recipe: Recipe): RecipeDiets {
  // Optional extras ("optional: smoked fish") don't make a dish non-vegetarian.
  const text = recipe.ingredients.filter((i) => !/^\s*optional/i.test(i) && !i.startsWith("## ")).join(" \n ");
  const vegetarian = !hasWord(text, MEAT_AND_FISH);
  // Dairy cheese isn't vegan, but soy cheese (soy wara / tofu) is.
  const dairyCheese = /\bcheese\b/i.test(text.replace(/soy\s+(wara|cheese)[^\n]*/gi, ""));
  // "Honey beans" (oloyin) are a bean, not honey.
  const vegan = vegetarian && !hasWord(text.replace(/honey\s+beans?/gi, "beans"), ANIMAL_PRODUCTS) && !dairyCheese;
  return { vegetarian, vegan };
}

export function totalMinutes(recipe: Recipe): number {
  return recipe.prepMinutes + recipe.cookMinutes;
}

export function matchesSearch(recipe: Recipe, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [recipe.title, recipe.description, recipe.region, ...recipe.ingredients, ...recipe.tags]
    .join(" ")
    .toLowerCase();
  return q.split(/\s+/).every((word) => haystack.includes(word));
}

export type CookbookFilter = "vegetarian" | "vegan" | "breakfast" | "quick" | "high-protein";

export const COOKBOOK_FILTERS: { id: CookbookFilter; label: string }[] = [
  { id: "high-protein", label: "High protein" },
  { id: "quick", label: "30 min or less" },
  { id: "breakfast", label: "Breakfast" },
  { id: "vegetarian", label: "Vegetarian" },
  { id: "vegan", label: "Vegan" },
];

export function matchesFilter(recipe: Recipe, filter: CookbookFilter): boolean {
  switch (filter) {
    case "vegetarian":
      return recipeDiets(recipe).vegetarian;
    case "vegan":
      return recipeDiets(recipe).vegan;
    case "breakfast":
      return recipe.tags.includes("breakfast");
    case "quick":
      return totalMinutes(recipe) <= 30;
    case "high-protein":
      // At least 30g protein, or protein supplying a quarter or more of the calories.
      return recipe.proteinG >= 30 || (recipe.proteinG * 4) / recipe.caloriesPerServing >= 0.25;
  }
}
