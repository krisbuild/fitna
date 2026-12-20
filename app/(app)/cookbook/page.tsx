"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { useZuri } from "@/lib/data/context";
import { Profile, Recipe, Season } from "@/lib/types";
import { COOKBOOK } from "@/data/cookbook";
import {
  COOKBOOK_FILTERS,
  CookbookFilter,
  matchesFilter,
  matchesSearch,
  recipeDiets,
  totalMinutes,
} from "@/lib/recipes";
import { BREAKFAST_STYLE, SMOOTHIE_STYLE, Chip, Eyebrow, MODE_STYLE, Paper, RecipePhoto, SectionRule } from "@/components/cookbook/ui";

const MODE_ORDER: Season[] = ["shred", "build", "glow"];

type Shelf = Season | "breakfast" | "smoothie";

const SHELVES: { id: Shelf; label: string; blurb: string }[] = [
  { id: "shred", label: "Shred", blurb: "Lighter plates, protein high" },
  { id: "build", label: "Build", blurb: "Hearty plates for gaining" },
  { id: "glow", label: "Glow", blurb: "Balanced everyday cooking" },
  { id: "breakfast", label: "Breakfast", blurb: "Start the day right" },
  { id: "smoothie", label: "Smoothies", blurb: "Smoothies for healthy weight gain" },
];

const SHELF_STYLE: Record<Shelf, { color: string; ink: string }> = {
  shred: MODE_STYLE.shred,
  build: MODE_STYLE.build,
  glow: MODE_STYLE.glow,
  breakfast: BREAKFAST_STYLE,
  smoothie: SMOOTHIE_STYLE,
};

function inShelf(r: Recipe, shelf: Shelf): boolean {
  if (shelf === "breakfast" || shelf === "smoothie") return r.tags.includes(shelf);
  return r.seasons.includes(shelf);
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
      <h3 className="mt-3.5 font-serif text-[17px] sm:text-[19px] font-semibold leading-snug text-[#F6EFE4] group-hover:text-[#FFC531] transition-colors">
        {recipe.title}
      </h3>
      <p className="mt-1.5 text-[11px] uppercase tracking-[0.16em] text-[#B5A797]">
        {totalMinutes(recipe)} min · {Math.round(recipe.caloriesPerServing)} kcal
        {diets.vegan ? " · Vegan" : diets.vegetarian ? " · Vegetarian" : ""}
      </p>
    </Link>
  );
}

export default function CookbookPage() {
  const { adapter } = useZuri();
  const recipes: Recipe[] = COOKBOOK;
  const [profile, setProfile] = useState<Profile | null>(null);
  const [query, setQuery] = useState("");
  const [shelf, setShelf] = useState<Shelf | "all">("all");
  const [filters, setFilters] = useState<Set<CookbookFilter>>(new Set());

  useEffect(() => {
    if (!adapter) return;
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
      const onShelf = recipes.filter((r) => inShelf(r, s.id));
      out[s.id] = onShelf.find((r) => r.image) ?? onShelf[0];
    }
    return out;
  }, [recipes]);

  const shown = useMemo(() => {
    return recipes
      .filter((r) => shelf === "all" || inShelf(r, shelf))
      .filter((r) => Array.from(filters).every((f) => matchesFilter(r, f)))
      .filter((r) => matchesSearch(r, query))
      // Photos first, then alphabetical.
      .sort((a, b) => Number(Boolean(b.image)) - Number(Boolean(a.image)) || a.title.localeCompare(b.title));
  }, [recipes, shelf, filters, query]);

  const anyFilter = query.trim() !== "" || filters.size > 0 || shelf !== "all";
  const heading =
    shelf === "all"
      ? "All recipes"
      : shelf === "smoothie"
        ? "Smoothie recipes"
        : `${SHELVES.find((s) => s.id === shelf)?.label} recipes`;

  return (
    <Paper>
      {/* Masthead */}
      <header className="text-center max-w-2xl mx-auto">
        <Eyebrow color="#FFC531">The Zuri Cookbook</Eyebrow>
        <h1 className="mt-4 font-serif text-[34px] leading-[1.08] sm:text-[52px] font-semibold tracking-[-0.01em]">
          Nigerian Recipes,{" "}
          <span
            className="bg-clip-text text-transparent"
            style={{ backgroundImage: "linear-gradient(90deg, #FF6B3D, #FFC531 45%, #FF5FA2)" }}
          >
            Made for Your Mode
          </span>
        </h1>
        <p className="mt-4 text-[15px] sm:text-base leading-relaxed text-[#CDBFAF]">
          Home-cooked dishes with the calories, protein and full method, so the food you love fits the
          goal you have. Built one recipe at a time.
        </p>
      </header>

      {recipes.length === 0 ? (
        <section className="mt-12 max-w-md mx-auto">
          <div className="relative overflow-hidden border border-white/[0.09] bg-[#1F1915] px-6 py-10 text-center">
            <div
              aria-hidden
              className="absolute inset-0 opacity-70"
              style={{
                background:
                  "radial-gradient(60% 50% at 20% 0%, rgba(255,107,61,0.28), transparent 70%), radial-gradient(50% 45% at 85% 10%, rgba(255,197,49,0.22), transparent 70%)",
              }}
            />
            <div className="relative">
              <Eyebrow color="#FF6B3D">Recipe No. 1</Eyebrow>
              <p className="mt-4 text-5xl" aria-hidden>🍛</p>
              <h2 className="mt-4 font-serif text-3xl font-semibold">Jollof Rice</h2>
              <p className="mt-3 text-[14px] leading-relaxed text-[#CDBFAF]">
                In the kitchen now. The first recipe in the Zuri Cookbook lands here soon.
              </p>
              <Chip color="#FFC531" ink="#2B1E00" className="mt-6 px-4 py-2 text-[11px] tracking-[0.22em]">
                Coming soon
              </Chip>
            </div>
          </div>
        </section>
      ) : (
      <>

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
                <Chip
                  color={SHELF_STYLE[s.id].color}
                  ink={SHELF_STYLE[s.id].ink}
                  className="absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap px-4 py-2 text-[11px] sm:text-xs tracking-[0.26em] shadow-[0_10px_30px_rgba(0,0,0,0.45)]"
                >
                  {s.label}
                  {profile?.season === s.id ? " · You" : ""}
                </Chip>
              </div>
              <p className="mt-7 text-[12px] text-[#B5A797] group-hover:text-[#F6EFE4] transition-colors">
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
            className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#B5A797]"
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
            className="w-full rounded-full border border-white/[0.12] bg-[#221C18] pl-12 pr-5 py-3.5 text-[15px] text-[#F6EFE4] placeholder:text-[#8E7F72] focus:outline-none focus:ring-2 focus:ring-[#FF6B3D]/40 focus:border-[#FF6B3D]"
          />
        </div>

        <div className="mt-5 flex flex-wrap justify-center gap-2" role="group" aria-label="Filters">
          {(["all", ...MODE_ORDER] as const).map((m) => {
            const active = shelf === m;
            const style = m === "all" ? { color: "#F6EFE4", ink: "#16120F" } : MODE_STYLE[m];
            return (
              <button
                key={m}
                type="button"
                onClick={() => setShelf(m)}
                aria-pressed={active}
                className="rounded-full px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors border"
                style={
                  active
                    ? { backgroundColor: style.color, color: style.ink, borderColor: style.color }
                    : { color: m === "all" ? "#CDBFAF" : style.color, borderColor: "rgba(255,255,255,0.14)" }
                }
              >
                {m === "all" ? "All" : MODE_STYLE[m].label}
              </button>
            );
          })}
          <span className="w-px bg-white/[0.14] mx-1 hidden sm:block" aria-hidden />
          {COOKBOOK_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => toggleFilter(f.id)}
              aria-pressed={filters.has(f.id)}
              className={clsx(
                "rounded-full px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors",
                filters.has(f.id)
                  ? "bg-[#8B7CFF] text-[#120B33] border border-[#8B7CFF]"
                  : "text-[#CDBFAF] border border-white/[0.14] hover:border-white/40"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </section>

      {/* Grid */}
      <section className="mt-12">
        <div className="mb-8">
          <SectionRule>{heading}</SectionRule>
        </div>

        {shown.length === 0 ? (
          <div className="text-center py-10 space-y-4">
            <p className="font-serif text-xl">No recipes match that yet.</p>
            {anyFilter && (
              <button
                type="button"
                className="rounded-full border border-[#FF6B3D] text-[#FF6B3D] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em]"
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
            <p className="text-center text-[11px] uppercase tracking-[0.2em] text-[#B5A797] -mt-4 mb-8">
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
      </>
      )}
    </Paper>
  );
}
