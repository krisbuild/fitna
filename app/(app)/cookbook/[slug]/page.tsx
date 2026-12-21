"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import clsx from "clsx";
import { useZuri } from "@/lib/data/context";
import { Recipe, SEASONS } from "@/lib/types";
import { todayDateString } from "@/lib/nutrition";
import { recipeDiets, totalMinutes } from "@/lib/recipes";
import { COOKBOOK, getCookbookRecipe } from "@/data/cookbook";
import { IngredientsPanel } from "@/components/cookbook/IngredientsPanel";
import { SpiceRack } from "@/components/cookbook/SpiceRack";
import { ACCENTS, Eyebrow, MODE_STYLE, ModeChip, Paper, RecipePhoto, SectionRule } from "@/components/cookbook/ui";

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="text-center px-2">
      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B5A797]">{label}</p>
      <p className="mt-1.5 font-serif text-lg font-semibold" style={{ color: color ?? "#F6EFE4" }}>
        {value}
      </p>
    </div>
  );
}

export default function RecipeDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { adapter } = useZuri();
  const router = useRouter();
  const recipe: Recipe | null = getCookbookRecipe(slug) ?? null;
  const all = COOKBOOK;
  const [logging, setLogging] = useState(false);

  // "You might also like": other recipes sharing a Mode, photographed ones first.
  const related = useMemo(() => {
    if (!recipe) return [];
    return all
      .filter((r) => r.id !== recipe.id && r.seasons.some((s) => recipe.seasons.includes(s)))
      .sort((a, b) => Number(Boolean(b.image)) - Number(Boolean(a.image)))
      .slice(0, 3);
  }, [all, recipe]);

  async function logThisMeal() {
    if (!adapter || !recipe) return;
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
        <nav className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B5A797] print:hidden">
          <Link href="/cookbook" className="hover:text-[#FFC531]">
            Cookbook
          </Link>
          {firstMode && (
            <>
              <span className="mx-2">/</span>
              <span style={{ color: MODE_STYLE[firstMode].color }}>{MODE_STYLE[firstMode].label}</span>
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
          <p className="mt-4 text-[15px] sm:text-base leading-relaxed text-[#CDBFAF]">{recipe.description}</p>
          <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-[#B5A797]">
            {recipe.region}
            {diets.vegan ? " · Vegan" : diets.vegetarian ? " · Vegetarian" : ""}
          </p>
          <div className="mt-6 flex justify-center gap-3 print:hidden">
            <a
              href="#recipe-card"
              className="rounded-full bg-[#FF6B3D] px-5 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#2A0E04] hover:bg-[#FFC531] transition-colors"
            >
              Jump to recipe ↓
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-full border border-white/25 px-5 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#F6EFE4] hover:border-white transition-colors"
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

        {/* A little history */}
        {recipe.history && (
          <aside className="mt-8 mx-5 sm:mx-0 border-l-2 border-[#FFC531] bg-white/[0.03] px-5 py-5">
            <Eyebrow color="#FFC531">A little history</Eyebrow>
            <p className="mt-3 font-serif text-[15px] sm:text-base leading-relaxed text-[#E4D8C8] italic">
              {recipe.history}
            </p>
          </aside>
        )}

        {/* Recipe card */}
        <section
          id="recipe-card"
          className="relative mt-10 scroll-mt-24 border border-white/[0.09] bg-[#1F1915] px-5 py-8 sm:px-10 sm:py-10 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.7)] print:bg-white print:text-black"
        >
          <div className="text-center">
            <Eyebrow color="#FFC531">Recipe</Eyebrow>
            <h2 className="mt-3 font-serif text-[26px] sm:text-3xl font-semibold leading-tight">{recipe.title}</h2>
          </div>

          <div className="mt-7 grid grid-cols-4 divide-x divide-white/[0.09] border-y border-white/[0.09] py-4">
            <Stat label="Prep" value={`${recipe.prepMinutes}m`} color={ACCENTS[0]} />
            <Stat label="Cook" value={`${recipe.cookMinutes}m`} color={ACCENTS[1]} />
            <Stat label="Total" value={`${totalMinutes(recipe)}m`} color={ACCENTS[2]} />
            <Stat label="Serves" value={String(recipe.servings)} color={ACCENTS[3]} />
          </div>

          {recipe.spices && <SpiceRack spices={recipe.spices} />}

          <IngredientsPanel ingredients={recipe.ingredients} servings={recipe.servings} />

          <div className="mt-9">
            <h3 className="font-serif text-xl font-semibold">Method</h3>
            <ol className="mt-5 space-y-6">
              {recipe.steps.map((step, i) => {
                const group = recipe.stepGroups?.find((g) => g.start === i);
                const groupIndex = group ? recipe.stepGroups!.indexOf(group) : -1;
                const photo = recipe.stepImages?.[i];
                return (
                  <li key={i}>
                    {group && (
                      <p
                        className={clsx(
                          "text-[11px] font-bold uppercase tracking-[0.26em] mb-4",
                          groupIndex > 0 && "pt-4 border-t border-white/[0.08]"
                        )}
                        style={{ color: ACCENTS[groupIndex % ACCENTS.length] }}
                      >
                        Stage {groupIndex + 1} · {group.title}
                      </p>
                    )}
                    <div className="flex gap-4">
                      <span
                        className="font-serif text-[28px] leading-none font-semibold w-7 shrink-0 text-right"
                        style={{ color: ACCENTS[i % ACCENTS.length] }}
                      >
                        {i + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[15px] leading-relaxed text-[#EDE3D6] pt-1">{step}</p>
                        {photo && (
                          <div className="relative mt-4 aspect-[4/5] w-full max-w-sm overflow-hidden bg-[#221C18]">
                            <Image
                              src={photo}
                              alt={`Step ${i + 1}`}
                              fill
                              sizes="(min-width: 640px) 384px, 80vw"
                              className="object-cover"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="mt-10 bg-[#2A221D] border border-white/[0.06] px-5 py-6">
            <h3 className="text-center text-[11px] font-semibold uppercase tracking-[0.26em] text-[#B5A797]">
              Nutrition per serving
            </h3>
            <div className="mt-4 grid grid-cols-4 divide-x divide-white/[0.09]">
              <Stat label="Kcal" value={String(Math.round(recipe.caloriesPerServing))} color={ACCENTS[0]} />
              <Stat label="Protein" value={`${recipe.proteinG}g`} color={ACCENTS[2]} />
              <Stat label="Carbs" value={`${recipe.carbsG}g`} color={ACCENTS[1]} />
              <Stat label="Fat" value={`${recipe.fatG}g`} color={ACCENTS[3]} />
            </div>
            {recipe.moreNutrition && recipe.moreNutrition.length > 0 && (
              <ul className="mt-5 border-t border-white/[0.08] pt-2">
                {recipe.moreNutrition.map((n) => (
                  <li
                    key={n.label}
                    className={`flex justify-between border-b border-white/[0.05] py-1.5 text-[13px] ${
                      n.indent ? "pl-4 text-[#9A8B7D]" : "text-[#E4D8C8]"
                    }`}
                  >
                    <span>{n.label}</span>
                    <span className="tabular-nums">{n.value}</span>
                  </li>
                ))}
              </ul>
            )}
            {recipe.ingredientBreakdown && recipe.ingredientBreakdown.length > 0 && (
              <div className="mt-6">
                <h4 className="text-center text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B5A797]">
                  What each ingredient adds
                </h4>
                <ul className="mt-2">
                  <li className="flex border-b border-white/[0.08] py-1 text-[10px] uppercase tracking-[0.14em] text-[#9A8B7D]">
                    <span className="flex-1">Ingredient</span>
                    <span className="w-14 text-right">Kcal</span>
                    <span className="w-16 text-right">Protein</span>
                  </li>
                  {recipe.ingredientBreakdown.map((b) => (
                    <li key={b.item} className="flex border-b border-white/[0.05] py-1.5 text-[13px] text-[#E4D8C8]">
                      <span className="flex-1 pr-2">{b.item}</span>
                      <span className="w-14 text-right tabular-nums text-[#E9A27A]">{b.kcal}</span>
                      <span className="w-16 text-right tabular-nums">{b.proteinG}g</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="mt-4 text-center text-[11px] text-[#B5A797]">
              Good for {recipe.seasons.map((s) => SEASONS[s].name).join(", ")}.
            </p>
          </div>

          <button
            type="button"
            onClick={logThisMeal}
            disabled={logging}
            className="mt-8 w-full rounded-full py-4 text-[12px] font-bold uppercase tracking-[0.22em] text-[#2A0E04] transition-[filter] hover:brightness-110 disabled:opacity-60 print:hidden" style={{ background: "linear-gradient(90deg, #FF6B3D, #FFC531)" }}
          >
            {logging ? "Adding to your Plate…" : "Log this to today's Plate"}
          </button>
        </section>

        {/* You might also like */}
        {related.length > 0 && (
          <section className="mt-16 print:hidden">
            <div className="mb-8">
              <SectionRule>You might also like</SectionRule>
            </div>
            <div className="grid grid-cols-3 gap-3 sm:gap-5">
              {related.map((r) => (
                <Link key={r.id} href={`/cookbook/${r.slug}`} className="group block text-center">
                  <RecipePhoto recipe={r} sizes="(min-width: 640px) 220px, 33vw" className="aspect-[4/5]" />
                  <p className="mt-2.5 font-serif text-[14px] sm:text-base font-semibold leading-snug group-hover:text-[#FFC531]">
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
