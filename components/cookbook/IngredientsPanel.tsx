"use client";


const UNITS =
  "cups?|tbsp|tsp|g|kg|ml|l|litres?|thumbs?|cloves?|handfuls?|pinch(?:es)?|bunch(?:es)?|cans?|tins?";

interface ParsedIngredient {
  optional: boolean;
  qty: string | null;
  qtyNote: string | null;
  name: string;
  note: string | null;
}

/**
 * Splits "3 cups (600g) long-grain rice, washed" into a quantity ("3 cups"),
 * its note ("600g"), a name ("long-grain rice") and a prep note ("washed").
 */
function parseIngredient(raw: string): ParsedIngredient {
  let text = raw.trim();
  let optional = false;
  const opt = text.match(/^optional:\s*/i);
  if (opt) {
    optional = true;
    text = text.slice(opt[0].length);
  }

  let qty: string | null = null;
  let qtyNote: string | null = null;
  const q = text.match(
    new RegExp(`^((?:\\d+(?:\\.\\d+)?[½⅓⅔¼¾]?|[½⅓⅔¼¾])(?:\\s*[–-]\\s*(?:\\d+|[½⅓⅔¼¾]))?(?:\\s*(?:${UNITS})\\b)?)\\s*(?:\\(([^)]*)\\))?\\s*`, "i")
  );
  if (q) {
    qty = q[1].trim();
    qtyNote = q[2] ? q[2].trim() : null;
    text = text.slice(q[0].length);
  }

  let name = text;
  let note: string | null = null;
  const comma = text.indexOf(",");
  if (comma > 0) {
    name = text.slice(0, comma).trim();
    note = text.slice(comma + 1).trim();
  }
  name = name.charAt(0).toUpperCase() + name.slice(1);
  return { optional, qty, qtyNote, name, note };
}

/** Entries written as "## Name" are section headings, not ingredients. */
export function isHeading(raw: string) {
  return raw.startsWith("## ");
}

function headingText(raw: string) {
  return raw.slice(3).trim();
}

export function IngredientsPanel({ ingredients, servings }: { ingredients: string[]; servings: number }) {
  return (
    <div className="mt-9 rounded-2xl border border-white/10 bg-white/[0.025] px-4 py-4 sm:px-5">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-serif text-xl font-semibold">Ingredients</h3>
        <span className="text-[11px] text-[#B5A797]">Serves {servings}</span>
      </div>

      <ul className="mt-2">
        {ingredients.map((raw, i) => {
          if (isHeading(raw)) {
            return (
              <li key={i} className="pt-3 pb-1 text-[10px] uppercase tracking-[0.2em] text-[#FFC531]/80">
                {headingText(raw)}
              </li>
            );
          }
          const ing = parseIngredient(raw);
          return (
            <li key={i} className="flex gap-3 border-b border-white/[0.05] py-1.5 text-[13.5px] leading-snug last:border-0">
              <span className="w-[64px] shrink-0 text-[#E9A27A]">{ing.qty ?? ""}</span>
              <span className="min-w-0 flex-1 text-[#E4D8C8]">
                {ing.name}
                {ing.qtyNote && <span className="text-[#9A8B7D]"> ({ing.qtyNote})</span>}
                {ing.note && <span className="text-[#9A8B7D]">, {ing.note}</span>}
                {ing.optional && <span className="text-[#9A8B7D]"> · optional</span>}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
