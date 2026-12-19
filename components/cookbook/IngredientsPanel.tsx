"use client";

import { useState } from "react";
import { ACCENTS } from "@/components/cookbook/ui";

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
    new RegExp(`^((?:\\d+(?:\\.\\d+)?|[½⅓⅔¼¾])(?:\\s*[–-]\\s*(?:\\d+|[½⅓⅔¼¾]))?(?:\\s*(?:${UNITS})\\b)?)\\s*(?:\\(([^)]*)\\))?\\s*`, "i")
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
  const [copied, setCopied] = useState(false);

  async function copyList() {
    try {
      await navigator.clipboard.writeText(
        ingredients.map((i) => (isHeading(i) ? `\n${headingText(i)}` : `• ${i}`)).join("\n").trim()
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard not available */
    }
  }

  return (
    <div className="relative mt-9 overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-br from-[#2A1F19] via-[#221A16] to-[#1B1512] p-4 sm:p-6 print:border-0 print:bg-none print:p-0">
      {/* soft colour blobs */}
      <div aria-hidden className="pointer-events-none absolute -top-16 -right-10 h-44 w-44 rounded-full bg-[#FF5FA2]/20 blur-3xl print:hidden" />
      <div aria-hidden className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-[#FFC531]/15 blur-3xl print:hidden" />

      <div className="relative flex flex-wrap items-end justify-between gap-x-3 gap-y-3">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-[#FFC531]">The lineup</p>
          <h3 className="mt-1 font-serif text-[26px] font-semibold leading-none">Ingredients</h3>
        </div>
        <div className="flex shrink-0 gap-1.5">
          <span className="rounded-full bg-[#FFC531]/15 px-3 py-1 text-[11px] font-medium text-[#FFC531]">
            {ingredients.filter((i) => !isHeading(i)).length} items
          </span>
          <span className="rounded-full border border-white/15 px-3 py-1 text-[11px] font-medium text-[#CDBFAF]">
            Serves {servings}
          </span>
        </div>
      </div>

      <ul className="relative mt-5 grid gap-2.5">
        {ingredients.map((raw, i) => {
          if (isHeading(raw)) {
            return (
              <li key={i} className={i === 0 ? "mt-0" : "mt-3"}>
                <p className="flex items-center gap-3 text-[10.5px] font-medium uppercase tracking-[0.22em] text-[#FFC531]">
                  {headingText(raw)}
                  <span aria-hidden className="h-px flex-1 bg-white/10" />
                </p>
              </li>
            );
          }
          const ing = parseIngredient(raw);
          const color = ACCENTS[i % ACCENTS.length];
          return (
            <li
              key={i}
              className="flex items-center gap-3.5 rounded-2xl border border-white/[0.07] bg-white/[0.035] p-2.5 pr-4 backdrop-blur-sm"
            >
              <div
                className="flex h-[48px] w-[70px] shrink-0 flex-col items-center justify-center rounded-xl px-1.5 text-center leading-none"
                style={{ backgroundColor: `${color}1F`, color }}
              >
                {ing.qty ? (
                  <span className="text-[13.5px] font-medium whitespace-nowrap">{ing.qty}</span>
                ) : (
                  <span className="text-[15px]">✦</span>
                )}
                {ing.qtyNote && (
                  <span className="mt-1 text-[10px] opacity-75 whitespace-nowrap">{ing.qtyNote}</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-normal leading-snug text-[#EDE3D6]">
                  {ing.name}
                  {ing.optional && (
                    <span className="ml-2 inline-block translate-y-[-1px] rounded-full bg-[#FF5FA2]/12 px-2 py-0.5 align-middle text-[9.5px] font-medium uppercase tracking-[0.12em] text-[#FF8DBD]">
                      optional
                    </span>
                  )}
                </p>
                {ing.note && <p className="mt-0.5 text-[12.5px] leading-snug text-[#B5A797]">{ing.note}</p>}
              </div>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={copyList}
        className="relative mt-4 w-full rounded-full border border-white/15 bg-white/[0.04] py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#CDBFAF] transition-colors hover:border-[#FFC531] hover:text-[#FFC531] print:hidden"
      >
        {copied ? "Copied ✓" : "Copy shopping list"}
      </button>
    </div>
  );
}
