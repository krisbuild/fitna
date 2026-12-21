import { SpiceKey } from "@/lib/types";

const SP = "/images/cookbook/spices";

/** The spice photo library used by every recipe's spice rack. */
export const SPICES: Record<SpiceKey, { name: string; image: string }> = {
  curry: { name: "Curry powder", image: `${SP}/curry.jpg` },
  thyme: { name: "Dried thyme", image: `${SP}/thyme.jpg` },
  "bay-leaves": { name: "Bay leaves", image: `${SP}/bay-leaves.jpg` },
  "stock-cubes": { name: "Stock cubes", image: `${SP}/stock-cubes.jpg` },
  "smoked-paprika": { name: "Smoked paprika", image: `${SP}/smoked-paprika.jpg` },
  "garlic-powder": { name: "Garlic powder", image: `${SP}/garlic-powder.jpg` },
  "ground-ginger": { name: "Ground ginger", image: `${SP}/ground-ginger.jpg` },
  iru: { name: "Iru", image: `${SP}/iru.jpg` },
  ehuru: { name: "Ehuru", image: `${SP}/ehuru.jpg` },
  "ground-crayfish": { name: "Ground crayfish", image: `${SP}/ground-crayfish.jpg` },
  nutmeg: { name: "Nutmeg", image: `${SP}/nutmeg.jpg` },
};
