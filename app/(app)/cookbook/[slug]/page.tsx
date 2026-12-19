"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import clsx from "clsx";
import { useZuri } from "@/lib/data/context";
import { Recipe, SEASONS } from "@/lib/types";
import { todayDateString } from "@/lib/nutrition";
import { recipeDiets, totalMinutes } from "@/lib/recipes";
import { Eyebrow, MODE_STYLE, ModeChip, Paper, RecipePhoto } from "@/components/cookbook/ui";

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center px-2">
      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8A7C70]">{label}</p>
      <p className="mt-1.5 font-serif text-lg font-semibold text-[#2B211B]">{value}</p>
    </div>
  );
}

export default function RecipeDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { adapter } = useZuri();
  const router = useRouter();
  const [recipe, setRecipe] = useState<Recipe | null | "loading">("loading");
  const [all, setAll] = useState<Recipe[]>([]);
  const [logging, setLogging] = useState(false);
  const [done, setDone] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (!adapter) return;
    adapter.getRecipeBySlug(slug).then((r) => setRecipe(r ?? null));
    adapter.getRecipes().then(setAll);
    setDone(new Set());
  }, [adapter, slug]);

  // "You might also like": other recipes sharing a Mode, photographed ones first.
  const related = useMemo(() => {
    if (recipe === "loading" || !recipe) return [];
    return all
      .filter((r) => r.id !== recipe.id && r.seasons.some((s) => recipe.seasons.includes(s)))
      .sort((a, b) => Number(Boolean(b.image)) - Number(Boolean(a.image)))
      .slice(0, 3);
  }, [all, recipe]);

  async function logThisMeal() {
    if (!adapter || recipe === "loading" || !recipe) return;
    setLogging(true);
    const h = new Date().getHours();
    const mealType = h < 11 ? "breakfast" : h < 16 ? "lunch" : h < 21 ? "dinner" : "snack";
    await adapter.addFoodLog({
      foodId: null,
      name: recipe.title,
      servingLabel: "1 serving",
      quantity: 1,
      mealType,
      calories: recipe.caloriesPerServing,
      proteinG: recipe.proteinG,
      carbsG: recipe.carbsG,
      fatG: recipe.fatG,
      plateDate: todayDateString(),
    });
    router.push("/dashboard");
  }

  function toggleDone(i: number) {
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  }

  if (recipe === "loading") return null;
  if (!recipe)
    return (
      <Paper className="text-center">
        <p className="font-serif text-2xl">Recipe not found.</p>
        <Link href="/cookbook" className="mt-4 inline-block text-sm underline underline-offset-4">
          Back to the Cookbook
        </Link>
      </Paper>
    );

  const diets = recipeDiets(recipe);
  const firstMode = recipe.seasons[0];

  return (
    <Paper className="print:bg-white">
      <article className="max-w-2xl mx-auto">
        {/* Breadcrumb */}
        <nav className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A7C70] print:hidden">
          <Link href="/cookbook" className="hover:text-[#2B211B]">
            Cookbook
          </Link>
          {firstMode && (
            <>
              <span className="mx-2">/</span>
              <span>{MODE_STYLE[firstMode].label}</span>
            </>
          )}
        </nav>

        {/* Title block */}
        <header className="mt-6 text-center">
          <div className="flex justify-center flex-wrap gap-2">
            {recipe.seasons.map((s) => (
              <ModeChip key={s} season={s} />
            ))}
          </div>
          <h1 className="mt-5 font-serif text-[34px] sm:text-[46px] leading-[1.08] font-semibold tracking-[-0.01em]">
            {recipe.title}
          </h1>
          <p className="mt-4 text-[15px] sm:text-base leading-relaxed text-[#6B5D52]">{recipe.description}</p>
          <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-[#8A7C70]">
            {recipe.region}
            {diets.vegan ? " · Vegan" : diets.vegetarian ? " · Vegetarian" : ""}
          </p>
          <div className="mt-6 flex justify-center gap-3 print:hidden">
            <a
              href="#recipe-card"
              className="rounded-full bg-[#2B211B] px-5 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#FBF7F1] hover:bg-clay-600 transition-colors"
            >
              Jump to recipe ↓
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-full border border-[#2B211B]/25 px-5 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#2B211B] hover:border-[#2B211B] transition-colors"
            >
              Print
            </button>
          </div>
        </header>

        {/* Hero photo */}
        <RecipePhoto
          recipe={recipe}
          priority
          sizes="(min-width: 768px) 672px, 100vw"
          className="mt-8 aspect-[4/3] sm:rounded-sm print:hidden"
        />

        {/* Recipe card */}
        <section
          id="recipe-card"
          className="mt-10 scroll-mt-24 border border-[#E7DCCD] bg-white px-5 py-8 sm:px-10 sm:py-10 shadow-[0_20px_60px_-30px_rgba(43,33,27,0.25)]"
        >
          <div className="text-center">
            <Eyebrow>Recipe</Eyebrow>
            <h2 className="mt-3 font-serif text-[26px] sm:text-3xl font-semibold leading-tight">{recipe.title}</h2>
          </div>

          <div className="mt-7 grid grid-cols-4 divide-x divide-[#EFE6DA] border-y border-[#EFE6DA] py-4">
            <Stat label="Prep" value={`${recipe.prepMinutes}m`} />
            <Stat label="Cook" value={`${recipe.cookMinutes}m`} />
            <Stat label="Total" value={`${totalMinutes(recipe)}m`} />
            <Stat label="Serves" value={String(recipe.servings)} />
          </div>

          <div className="mt-9">
            <h3 className="font-serif text-xl font-semibold">Ingredients</h3>
            <p className="mt-1 text-[12px] text-[#8A7C70] print:hidden">Tap an ingredient to tick it off.</p>
            <ul className="mt-4 divide-y divide-[#F1E9DE]">
              {recipe.ingredients.map((ing, i) => (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => toggleDone(i)}
                    aria-pressed={done.has(i)}
                    className="flex w-full items-start gap-3.5 py-3 text-left"
                  >
                    <span
                      className={clsx(
                        "mt-0.5 h-[18px] w-[18px] shrink-0 rounded-full border-[1.5px] flex items-center justify-center transition-colors",
                        done.has(i) ? "border-forest-500 bg-forest-500" : "border-[#CDBFAF]"
                      )}
                      aria-hidden
                    >
                      {done.has(i) && (
                        <svg viewBox="0 0 12 12" className="h-2.5 w-2.5 text-white" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="m2.5 6.5 2.2 2.2 4.8-5" />
                        </svg>
                      )}
                    </span>
                    <span
                      className={clsx(
                        "text-[15px] leading-relaxed",
                        done.has(i) ? "text-[#A89A8D] line-through" : "text-[#3B2F27]"
                      )}
                    >
                      {ing}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-9">
            <h3 className="font-serif text-xl font-semibold">Method</h3>
            <ol className="mt-5 space-y-6">
              {recipe.steps.map((step, i) => (
                <li key={i} className="flex gap-4">
                  <span className="font-serif text-[28px] leading-none font-semibold text-clay-500 w-7 shrink-0 text-right">
                    {i + 1}
                  </span>
                  <p className="text-[15px] leading-relaxed text-[#3B2F27] pt-1">{step}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-10 bg-[#FBF7F1] px-5 py-6">
            <h3 className="text-center text-[11px] font-semibold uppercase tracking-[0.26em] text-[#8A7C70]">
              Nutrition per serving
            </h3>
            <div className="mt-4 grid grid-cols-4 divide-x divide-[#EAE0D3]">
              <Stat label="Kcal" value={String(Math.round(recipe.caloriesPerServing))} />
              <Stat label="Protein" value={`${recipe.proteinG}g`} />
              <Stat label="Carbs" value={`${recipe.carbsG}g`} />
              <Stat label="Fat" value={`${recipe.fatG}g`} />
            </div>
            <p className="mt-4 text-center text-[11px] text-[#8A7C70]">
              Good for {recipe.seasons.map((s) => SEASONS[s].name).join(", ")}.
            </p>
          </div>

          <button
            type="button"
            onClick={logThisMeal}
            disabled={logging}
            className="mt-8 w-full rounded-full bg-clay-500 py-4 text-[12px] font-bold uppercase tracking-[0.22em] text-white hover:bg-clay-600 transition-colors disabled:opacity-60 print:hidden"
          >
            {logging ? "Adding to your Plate…" : "Log this to today's Plate"}
          </button>
        </section>

        {/* You might also like */}
        {related.length > 0 && (
          <section className="mt-16 print:hidden">
            <div className="flex items-center gap-4 mb-8">
              <span className="h-px flex-1 bg-[#E7DCCD]" />
              <h2 className="text-[13px] font-semibold uppercase tracking-[0.32em]">You might also like</h2>
              <span className="h-px flex-1 bg-[#E7DCCD]" />
            </div>
            <div className="grid grid-cols-3 gap-3 sm:gap-5">
              {related.map((r) => (
                <Link key={r.id} href={`/cookbook/${r.slug}`} className="group block text-center">
                  <RecipePhoto recipe={r} sizes="(min-width: 640px) 220px, 33vw" className="aspect-[4/5]" />
                  <p className="mt-2.5 font-serif text-[14px] sm:text-base font-semibold leading-snug group-hover:text-clay-600">
                    {r.title}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </Paper>
  );
}
