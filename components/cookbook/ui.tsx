// Shared pieces for the Cookbook's look: an editorial magazine layout on a
// dark, warm charcoal page with bold, vivid food colours.

import Image from "next/image";
import clsx from "clsx";
import { Recipe, Season } from "@/lib/types";

/** Vivid colour for each Mode: solid chips, glows and accents. */
export const MODE_STYLE: Record<Season, { label: string; color: string; ink: string }> = {
  shred: { label: "Shred", color: "#FF6B3D", ink: "#2A0E04" }, // pepper / tangerine
  build: { label: "Build", color: "#FFC531", ink: "#2B1E00" }, // palm-oil saffron
  glow: { label: "Glow", color: "#3DDC97", ink: "#04261A" }, // ugu green
};

export const BREAKFAST_STYLE = { label: "Breakfast", color: "#FF5FA2", ink: "#33041A" }; // zobo pink
export const SMOOTHIE_STYLE = { label: "Smoothies", color: "#8B7CFF", ink: "#140B33" }; // lavender

/** Accent colours cycled through for numbers and highlights. */
export const ACCENTS = ["#FF6B3D", "#FFC531", "#3DDC97", "#FF5FA2", "#8B7CFF", "#2EC4D6"];

/** The dark page the Cookbook sits on, with soft colour glows behind the top. */
export function Paper({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={clsx(
        "relative overflow-hidden -mx-4 -mt-6 sm:mx-0 sm:mt-0 sm:rounded-[28px] bg-[#16120F] text-[#F6EFE4] px-5 sm:px-10 pt-8 pb-14 min-h-[70vh]",
        className
      )}
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] opacity-90"
        aria-hidden
        style={{
          background:
            "radial-gradient(40% 55% at 12% 8%, rgba(255,107,61,0.28), transparent 70%), radial-gradient(38% 50% at 88% 4%, rgba(255,95,162,0.22), transparent 70%), radial-gradient(45% 45% at 55% 38%, rgba(255,197,49,0.12), transparent 70%)",
        }}
      />
      <div className="relative">{children}</div>
    </div>
  );
}

/** Small spaced-out capitals, used for section headings and labels. */
export function Eyebrow({ children, className, color }: { children: React.ReactNode; className?: string; color?: string }) {
  return (
    <p
      className={clsx("text-[11px] font-semibold uppercase tracking-[0.28em]", !color && "text-[#B5A797]", className)}
      style={color ? { color } : undefined}
    >
      {children}
    </p>
  );
}

/** A solid, vivid label chip. */
export function Chip({
  color,
  ink,
  children,
  className,
}: {
  color: string;
  ink: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={clsx("inline-block font-bold uppercase tracking-[0.22em]", className ?? "text-[10px] px-3 py-1.5")}
      style={{ backgroundColor: color, color: ink }}
    >
      {children}
    </span>
  );
}

export function ModeChip({ season, className }: { season: Season; className?: string }) {
  const s = MODE_STYLE[season];
  return (
    <Chip color={s.color} ink={s.ink} className={className}>
      {s.label}
    </Chip>
  );
}

/** Section title between two colourful rules, like a magazine section break. */
export function SectionRule({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4">
      <span className="h-px flex-1" style={{ background: "linear-gradient(90deg, transparent, #FF6B3D 60%, #FFC531)" }} />
      <h2 className="text-[13px] sm:text-sm font-semibold uppercase tracking-[0.32em] text-[#F6EFE4] text-center">
        {children}
      </h2>
      <span className="h-px flex-1" style={{ background: "linear-gradient(90deg, #3DDC97, #FF5FA2 40%, transparent)" }} />
    </div>
  );
}

/** A recipe's photo, or, until it has one, a dark card glowing in its Mode's colour with the dish's emoji. */
export function RecipePhoto({
  recipe,
  sizes,
  priority,
  className,
}: {
  recipe: Recipe;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const color = MODE_STYLE[recipe.seasons[0] ?? "glow"].color;
  const second = MODE_STYLE[recipe.seasons[1] ?? recipe.seasons[0] ?? "glow"].color;
  return (
    <div className={clsx("relative w-full overflow-hidden bg-[#221C18]", className)}>
      {recipe.image ? (
        <Image src={recipe.image} alt={recipe.title} fill priority={priority} sizes={sizes} className="object-cover" />
      ) : (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center gap-3"
          style={{
            background: `radial-gradient(60% 55% at 30% 25%, ${color}55, transparent 70%), radial-gradient(55% 50% at 75% 80%, ${second}40, transparent 70%), #1F1915`,
          }}
          aria-label={`${recipe.title} (photo coming soon)`}
          role="img"
        >
          <span
            className="flex h-[38%] aspect-square items-center justify-center rounded-full"
            style={{ background: "rgba(255,255,255,0.06)", boxShadow: `0 0 0 1px ${color}55, 0 12px 40px ${color}33` }}
          >
            <span className="text-[clamp(28px,5vw,48px)]" aria-hidden>
              {recipe.emoji}
            </span>
          </span>
          <span className="text-[9px] font-semibold uppercase tracking-[0.3em] text-[#F6EFE4]/60">
            Photo coming soon
          </span>
        </div>
      )}
    </div>
  );
}
