import Image from "next/image";
import { Recipe } from "@/lib/types";
import { SPICES } from "@/data/cookbook-spices";

/** A row of spice photos with the name and amount under each one. */
export function SpiceRack({ spices }: { spices: NonNullable<Recipe["spices"]> }) {
  if (!spices.length) return null;
  return (
    <div className="mt-8">
      <h3 className="font-serif text-xl font-semibold">Spice rack</h3>
      <div className="mt-4 grid grid-cols-4 sm:grid-cols-7 gap-3">
        {spices.map(({ key, amount }) => {
          const s = SPICES[key];
          return (
            <div key={key} className="text-center">
              <div className="relative aspect-square overflow-hidden rounded-md border border-white/[0.09] bg-[#E9E6E2]">
                <Image src={s.image} alt={s.name} fill sizes="96px" className="object-cover scale-[1.6]" />
              </div>
              <p className="mt-2 text-[12px] leading-tight text-[#EDE3D6]">{s.name}</p>
              <p className="mt-0.5 text-[12px] font-semibold text-[#FFC531]">{amount}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
