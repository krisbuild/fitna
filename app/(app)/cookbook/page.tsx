"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import clsx from "clsx";
import { useZuri } from "@/lib/data/context";
import { Profile, Recipe, Season, SEASONS } from "@/lib/types";
import {
  COOKBOOK_FILTERS,
  CookbookFilter,
  matchesFilter,
  matchesSearch,
  recipeDiets,
  totalMinutes,
} from "@/lib/recipes";
import { IconClock } from "@/components/icons";

const MODE_ORDER: Season[] = ["shred", "build", "glow"];

function CookbookCard({ recipe }: { recipe: Recipe }) {
  const main = SEASONS[recipe.seasons[0] ?? "glow"];
  const diets = recipeDiets(recipe);

  return (
    <Link
      href={`/cookbook/${recipe.slug}`}
      className="card overflow-hidden flex flex-col hover:shadow-lift transition-shadow"
    >
      <div className="relative aspect-[4/3] w-full">
        {recipe.image ? (
          <>
            <Image
              src={recipe.image}
              alt={recipe.title}
              fill
              sizes="(min-width: 640px) 33vw, 50vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-night/70 via-transparent to-transparent" />
          </>
        ) : (
          // No photo yet: a coloured card with the dish's emoji, in its Mode's colour.
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{
              background: `radial-gradient(circle at 30% 25%, ${main.color}55, transparent 60%), linear-gradient(160deg, ${main.color}26, rgba(15, 11, 9, 0.9))`,
            }}
          >
            <span className="text-5xl drop-shadow-lg" aria-hidden>
              {recipe.emoji}
            </span>
          </div>
        )}
        <div className="absolute top-2 left-2 flex flex-wrap gap-1">
          {recipe.seasons.map((s) => (
            <span
              key={s}
              className="text-[9px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded-full backdrop-blur-md"
              style={{
                backgroundColor: "rgba(15, 11, 9, 0.78)",
                border: `1px solid ${SEASONS[s].color}`,
                color: SEASONS[s].color,
              }}
            >
              {SEASONS[s].name.replace(" Mode", "")}
            </span>
          ))}
        </div>
      </div>
      <div className="p-3 flex-1 flex flex-col gap-1.5">
        <h3 className="font-display text-sm font-semibold text-cream leading-snug">{recipe.title}</h3>
        <div className="mt-auto flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-cream-soft">
          <span className="inline-flex items-center gap-1">
            <IconClock className="h-3 w-3" />
            {totalMinutes(recipe)} min
          </span>
          <span>{Math.round(recipe.caloriesPerServing)} kcal</span>
          <span>{Math.round(recipe.proteinG)}g protein</span>
          {diets.vegan ? (
            <span className="text-mint">Vegan</span>
          ) : diets.vegetarian ? (
            <span className="text-mint">Vegetarian</span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}

export default function CookbookPage() {
  const { adapter } = useZuri();
  const [recipes, setRecipes] = useState<Recipe[] | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<Season | "all">("all");
  const [filters, setFilters] = useState<Set<CookbookFilter>>(new Set());

  useEffect(() => {
    if (!adapter) return;
    adapter.getRecipes().then(setRecipes);
    adapter.getProfile().then(setProfile);
  }, [adapter]);

  // Start on the user's own Mode once their profile loads.
  useEffect(() => {
    if (profile) setMode(profile.season);
  }, [profile]);

  function toggleFilter(f: CookbookFilter) {
    setFilters((prev) => {
      const next = new Set(prev);
      if (next.has(f)) next.delete(f);
      else next.add(f);
      return next;
    });
  }

  const shown = useMemo(() => {
    if (!recipes) return [];
    return recipes
      .filter((r) => mode === "all" || r.seasons.includes(mode))
      .filter((r) => Array.from(filters).every((f) => matchesFilter(r, f)))
      .filter((r) => matchesSearch(r, query))
      // Photos first, then alphabetical.
      .sort((a, b) => Number(Boolean(b.image)) - Number(Boolean(a.image)) || a.title.localeCompare(b.title));
  }, [recipes, mode, filters, query]);

  const anyFilter = query.trim() !== "" || filters.size > 0 || mode !== "all";

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-cream">Cookbook</h1>
        <p className="text-cream-soft text-sm mt-1">
          Every Zuri recipe{recipes ? ` — ${recipes.length} Nigerian dishes` : ""}, with calories, protein and the
          full method.
        </p>
      </div>

      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search a dish or ingredient"
        className="input-field"
        aria-label="Search recipes"
      />

      <div className="space-y-2.5">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Mode">
          {(["all", ...MODE_ORDER] as const).map((m) => {
            const active = mode === m;
            const info = m === "all" ? null : SEASONS[m];
            return (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                aria-pressed={active}
                className={clsx(
                  "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                  !active && "border-white/[0.15] text-cream-soft"
                )}
                style={
                  active
                    ? info
                      ? { borderColor: info.color, color: info.color, backgroundColor: `${info.color}1F` }
                      : { borderColor: "rgba(243,233,220,0.6)", color: "#f3e9dc", backgroundColor: "rgba(255,255,255,0.06)" }
                    : undefined
                }
              >
                {info ? `${info.emoji} ${info.name.replace(" Mode", "")}` : "All"}
                {info && profile?.season === m ? " · you" : ""}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filters">
          {COOKBOOK_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => toggleFilter(f.id)}
              aria-pressed={filters.has(f.id)}
              className={clsx(
                "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                filters.has(f.id) ? "border-mint bg-mint/[0.15] text-mint" : "border-white/[0.15] text-cream-soft"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {recipes === null ? null : shown.length === 0 ? (
        <div className="card p-6 text-center text-sm text-cream-soft space-y-3">
          <p>No recipes match that yet.</p>
          {anyFilter && (
            <button
              type="button"
              className="btn-ghost !py-2 !px-4 text-sm"
              onClick={() => {
                setQuery("");
                setFilters(new Set());
                setMode("all");
              }}
            >
              Clear search and filters
            </button>
          )}
        </div>
      ) : (
        <>
          <p className="text-xs text-cream-soft">
            {shown.length} {shown.length === 1 ? "recipe" : "recipes"}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {shown.map((r) => (
              <CookbookCard key={r.id} recipe={r} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
