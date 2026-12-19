// Shared pieces for the Cookbook's light, editorial look: a cream "paper"
// surface, Mode label chips, and recipe photos with an elegant fallback for
// dishes that don't have a photo yet.

import Image from "next/image";
import clsx from "clsx";
import { Recipe, Season } from "@/lib/types";

/** Soft, print-like colours for each Mode's label chip and photo fallback. */
export const MODE_STYLE: Record<Season, { label: string; chip: string; wash: string }> = {
  shred: { label: "Shred", chip: "bg-clay-50 text-clay-600", wash: "#F6DDD2" },
  build: { label: "Build", chip: "bg-gold-50 text-gold-600", wash: "#F3E5C2" },
  glow: { label: "Glow", chip: "bg-forest-50 text-forest-500", wash: "#D9E7DD" },
};

/** The cream page the Cookbook sits on, edge to edge on phones, rounded on wider screens. */
export function Paper({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={clsx(
        "-mx-4 -mt-6 sm:mx-0 sm:mt-0 sm:rounded-[28px] bg-[#FBF7F1] text-[#2B211B] px-5 sm:px-10 pt-8 pb-14 min-h-[70vh]",
        className
      )}
    >
      {children}
    </div>
  );
}

/** Small spaced-out capitals, used for section headings and labels. */
export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={clsx("text-[11px] font-semibold uppercase tracking-[0.28em] text-[#8A7C70]", className)}>
      {children}
    </p>
  );
}

export function ModeChip({ season, className }: { season: Season; className?: string }) {
  const s = MODE_STYLE[season];
  return (
    <span
      className={clsx(
        "inline-block text-[10px] font-bold uppercase tracking-[0.22em] px-3 py-1.5",
        s.chip,
        className
      )}
    >
      {s.label}
    </span>
  );
}

/** A recipe's photo, or, until it has one, a soft colour wash with the dish's emoji. */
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
  const wash = MODE_STYLE[recipe.seasons[0] ?? "glow"].wash;
  return (
    <div className={clsx("relative w-full overflow-hidden bg-[#F1EAE0]", className)}>
      {recipe.image ? (
        <Image src={recipe.image} alt={recipe.title} fill priority={priority} sizes={sizes} className="object-cover" />
      ) : (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center gap-3"
          style={{ background: `radial-gradient(circle at 50% 42%, #FFFFFF 0%, ${wash} 70%)` }}
          aria-label={`${recipe.title} (photo coming soon)`}
          role="img"
        >
          <span className="flex h-[38%] aspect-square items-center justify-center rounded-full bg-white/80 shadow-[0_8px_30px_rgba(43,33,27,0.08)]">
            <span className="text-[clamp(28px,5vw,48px)]" aria-hidden>
              {recipe.emoji}
            </span>
          </span>
          <span className="text-[9px] font-semibold uppercase tracking-[0.3em] text-[#8A7C70]/80">
            Photo coming soon
          </span>
        </div>
      )}
    </div>
  );
}
