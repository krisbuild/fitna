"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { useZuri } from "@/lib/data/context";
import { Profile, Recipe, Season } from "@/lib/types";
import {
  COOKBOOK_FILTERS,
  CookbookFilter,
  matchesFilter,
  matchesSearch,
  recipeDiets,
  totalMinutes,
} from "@/lib/recipes";
import { Eyebrow, MODE_STYLE, Paper, RecipePhoto } from "@/components/cookbook/ui";

const MODE_ORDER: Season[] = ["shred", "build", "glow"];

type Shelf = Season | "breakfast";

const SHELVES: { id: Shelf; label: string; blurb: string }[] = [
  { id: "shred", label: "Shred", blurb: "Lighter plates, protein high" },
  { id: "build", label: "Build", blurb: "Hearty plates for gaining" },
  { id: "glow", label: "Glow", blurb: "Balanced everyday cooking" },
  { id: "breakfast", label: "Breakfast", blurb: "Start the day right" },
];

const SHELF_CHIP: Record<Shelf, string> = {
  shred: MODE_STYLE.shred.chip,
  build: MODE_STYLE.build.chip,
  glow: MODE_STYLE.glow.chip,
  breakfast: "bg-[#F3E8F0] text-[#8C4A72]",
};

function inShelf(r: Recipe, shelf: Shelf): boolean {
  return shelf === "breakfast" ? r.tags.includes("breakfast") : r.seasons.includes(shelf);
}

function RecipeTile({ recipe }: { recipe: Recipe }) {
  const diets = recipeDiets(recipe);
  return (
    <Link href={`/cookbook/${recipe.slug}`} className="group block text-center">
      <RecipePhoto
        recipe={recipe}
        sizes="(min-width: 1024px) 280px, (min-width: 640px) 33vw, 50vw"
        className="aspect-[4/5] transition-transform duration-300 group-hover:scale-[1.015]"
      />
      <h3 className="mt-3.5 font-serif text-[17px] sm:text-[19px] font-semibold leading-snug text-[#2B211B] group-hover:text-clay-600 transition-colors">
        {recipe.title}
      </h3>
      <p className="mt-1.5 text-[11px] uppercase tracking-[0.16em] text-[#8A7C70]">
        {totalMinutes(recipe)} min · {Math.round(recipe.caloriesPerServing)} kcal
        {diets.vegan ? " · Vegan" : diets.vegetarian ? " · Vegetarian" : ""}
      </p>
    </Link>
  );
}

export default function CookbookPage() {
  const { adapter } = useZuri();
  const [recipes, setRecipes] = useState<Recipe[] | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [query, setQuery] = useState("");
  const [shelf, setShelf] = useState<Shelf | "all">("all");
  const [filters, setFilters] = useState<Set<CookbookFilter>>(new Set());

  useEffect(() => {
    if (!adapter) return;
    adapter.getRecipes().then(setRecipes);
    adapter.getProfile().then(setProfile);
  }, [adapter]);

  function toggleFilter(f: CookbookFilter) {
    setFilters((prev) => {
      const next = new Set(prev);
      if (next.has(f)) next.delete(f);
      else next.add(f);
      return next;
    });
  }

  function openShelf(s: Shelf) {
    setShelf(s);
    document.getElementById("recipes")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Cover photo for each shelf: the first photographed recipe on it.
  const covers = useMemo(() => {
    const out = {} as Record<Shelf, Recipe | undefined>;
    for (const s of SHELVES) {
      const onShelf = (recipes ?? []).filter((r) => inShelf(r, s.id));
      out[s.id] = onShelf.find((r) => r.image) ?? onShelf[0];
    }
    return out;
  }, [recipes]);

  const shown = useMemo(() => {
    if (!recipes) return [];
    return recipes
      .filter((r) => shelf === "all" || inShelf(r, shelf))
      .filter((r) => Array.from(filters).every((f) => matchesFilter(r, f)))
      .filter((r) => matchesSearch(r, query))
      // Photos first, then alphabetical.
      .sort((a, b) => Number(Boolean(b.image)) - Number(Boolean(a.image)) || a.title.localeCompare(b.title));
  }, [recipes, shelf, filters, query]);

  const anyFilter = query.trim() !== "" || filters.size > 0 || shelf !== "all";
  const heading =
    shelf === "all" ? "All recipes" : `${SHELVES.find((s) => s.id === shelf)?.label} recipes`;

  return (
    <Paper>
      {/* Masthead */}
      <header className="text-center max-w-2xl mx-auto">
        <Eyebrow>The Zuri Cookbook</Eyebrow>
        <h1 className="mt-4 font-serif text-[34px] leading-[1.08] sm:text-[52px] font-semibold tracking-[-0.01em]">
          Nigerian Recipes, Made for Your Mode
        </h1>
        <p className="mt-4 text-[15px] sm:text-base leading-relaxed text-[#6B5D52]">
          {recipes ? `${recipes.length} home-cooked dishes` : "Home-cooked dishes"} with the calories, protein
          and full method, so the food you love fits the goal you have.
        </p>
      </header>

      {/* Shelves */}
      <section className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6">
        {SHELVES.map((s) => {
          const cover = covers[s.id];
          return (
            <button key={s.id} type="button" onClick={() => openShelf(s.id)} className="group text-center">
              <div className="relative">
                {cover && (
                  <RecipePhoto recipe={cover} sizes="(min-width: 640px) 360px, 50vw" className="aspect-[4/5]" />
                )}
                <span
                  className={clsx(
                    "absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap px-4 py-2 text-[11px] sm:text-xs font-bold uppercase tracking-[0.26em] shadow-sm",
                    SHELF_CHIP[s.id]
                  )}
                >
                  {s.label}
                  {profile?.season === s.id ? " · You" : ""}
                </span>
              </div>
              <p className="mt-7 text-[12px] text-[#8A7C70] group-hover:text-[#2B211B] transition-colors">
                {s.blurb}
              </p>
            </button>
          );
        })}
      </section>

      {/* Search + filters */}
      <section id="recipes" className="mt-14 scroll-mt-24">
        <div className="relative max-w-xl mx-auto">
          <svg
            className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8A7C70]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a dish or ingredient"
            aria-label="Search recipes"
            className="w-full rounded-full border border-[#E7DCCD] bg-white pl-12 pr-5 py-3.5 text-[15px] text-[#2B211B] placeholder:text-[#A89A8D] focus:outline-none focus:ring-2 focus:ring-clay-300/40 focus:border-clay-300"
          />
        </div>

        <div className="mt-5 flex flex-wrap justify-center gap-2" role="group" aria-label="Filters">
          {(["all", ...MODE_ORDER] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setShelf(m)}
              aria-pressed={shelf === m}
              className={clsx(
                "rounded-full px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors",
                shelf === m ? "bg-[#2B211B] text-[#FBF7F1]" : "bg-white text-[#6B5D52] border border-[#E7DCCD] hover:border-[#2B211B]/40"
              )}
            >
              {m === "all" ? "All" : MODE_STYLE[m].label}
            </button>
          ))}
          <span className="w-px bg-[#E7DCCD] mx-1 hidden sm:block" aria-hidden />
          {COOKBOOK_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => toggleFilter(f.id)}
              aria-pressed={filters.has(f.id)}
              className={clsx(
                "rounded-full px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors",
                filters.has(f.id)
                  ? "bg-forest-500 text-white"
                  : "bg-white text-[#6B5D52] border border-[#E7DCCD] hover:border-[#2B211B]/40"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </section>

      {/* Grid */}
      <section className="mt-12">
        <div className="flex items-center gap-4 mb-8">
          <span className="h-px flex-1 bg-[#E7DCCD]" />
          <h2 className="text-[13px] sm:text-sm font-semibold uppercase tracking-[0.32em] text-[#2B211B]">
            {heading}
          </h2>
          <span className="h-px flex-1 bg-[#E7DCCD]" />
        </div>

        {recipes === null ? null : shown.length === 0 ? (
          <div className="text-center py-10 space-y-4">
            <p className="font-serif text-xl">No recipes match that yet.</p>
            {anyFilter && (
              <button
                type="button"
                className="rounded-full border border-[#2B211B] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em]"
                onClick={() => {
                  setQuery("");
                  setFilters(new Set());
                  setShelf("all");
                }}
              >
                Clear search and filters
              </button>
            )}
          </div>
        ) : (
          <>
            <p className="text-center text-[11px] uppercase tracking-[0.2em] text-[#8A7C70] -mt-4 mb-8">
              {shown.length} {shown.length === 1 ? "recipe" : "recipes"}
            </p>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-10 sm:gap-x-6">
              {shown.map((r) => (
                <RecipeTile key={r.id} recipe={r} />
              ))}
            </div>
          </>
        )}
      </section>
    </Paper>
  );
}
