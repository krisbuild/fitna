import { Recipe } from "@/lib/types";

// The Cookbook tab's own collection, built one recipe at a time.
// Separate from data/recipes.ts, which feeds Meal Inspo and the AI.
// Only add a recipe here once it has been agreed.

const J = "/images/cookbook/jollof";

export const COOKBOOK: Recipe[] = [
  {
    id: "cb-jollof-rice",
    slug: "smoky-party-jollof-rice-grilled-chicken",
    title: "Smoky Party Jollof Rice with Grilled Chicken",
    description:
      "Classic Nigerian party jollof: a deep, smoky tomato and pepper base, long grains that cook up separate and glossy, carrots and peppers steamed on top, and oven-grilled chicken thighs on the side.",
    seasons: ["glow", "build"],
    region: "Nationwide",
    emoji: "🍛",
    image: `${J}/hero.jpg`,
    prepMinutes: 20,
    cookMinutes: 70,
    servings: 6,
    caloriesPerServing: 740,
    proteinG: 41,
    carbsG: 102,
    fatG: 18,
    ingredients: [
      // Pepper base
      "5 medium plum tomatoes (about 400g)",
      "3 red bell peppers (tatashe), deseeded (about 450g)",
      "1–2 scotch bonnets (ata rodo), to taste",
      "1 medium onion, roughly chopped (for blending)",
      "4 cloves garlic",
      "1 thumb fresh ginger, peeled",
      // Pot
      "3 cups (600g) long-grain parboiled rice",
      "4 tbsp vegetable oil",
      "1 medium onion, thinly sliced",
      "3 tbsp tomato paste",
      "3 cups (720ml) chicken stock, plus up to ½ cup hot water",
      "2 stock cubes",
      "1 tsp curry powder",
      "1 tsp dried thyme",
      "3 bay leaves",
      "½ tsp white pepper",
      "Salt, to taste",
      "2 carrots, diced",
      "1 green and 1 red bell pepper, cut into chunks",
      // Chicken
      "6 skinless chicken thighs (about 900g)",
      "2 tbsp of the blended pepper base (from step 3)",
      "1 tsp each curry powder, dried thyme and smoked paprika",
      "1 tsp garlic powder, ½ tsp salt and 1 tsp oil (for the chicken)",
      "Optional: ½ tsp smoked paprika for the pot, 1 tbsp butter to finish (not counted)",
    ],
    steps: [
      // Prepare
      "Wash the rice. Put it in a large bowl, cover with water, rub the grains between your hands and pour the cloudy water away. Repeat 3–4 times until the water runs almost clear, then drain well in a sieve. This removes excess starch so the grains cook separate, not mushy.",
      "Smoke the vegetables in the oven (optional, for a smoky flavour and less water). Heat the oven to 200°C (180°C fan). Halve the fresh tomatoes and red bell peppers, quarter the onion, and spread them on a foil-lined tray with the whole scotch bonnets. Tuck the garlic and ginger under the peppers so they don't burn. Roast for 25–30 minutes, turning once, until the skins are blistered and charred at the edges and everything is soft. Keep all the tray juices and charred bits.",
      "Blend the pepper base. Put the vegetables (roasted, or fresh if you skipped step 2) and any tray juices in a blender with about ¼ cup of water and blend until completely smooth. Set 2 tbsp aside for the chicken. If you didn't roast, boil the blend uncovered on medium heat for 10–15 minutes until reduced by about a third, so the rice cooks firm, not soggy.",
      // Chicken
      "Season the chicken. Rub the thighs with the 2 tbsp of blend, curry powder, thyme, smoked paprika, garlic powder, salt and 1 tsp oil. Leave to marinate while you start the base, or overnight in the fridge for more flavour.",
      "Grill the chicken. Lay the thighs on a rack over a foil-lined tray and roast at 200°C (180°C fan) for 30–35 minutes, turning once halfway. Finish under the grill for 3–5 minutes until charred at the edges. They're done when the juices run clear (75°C inside). Keep warm.",
      // Base
      "Heat the oil. Set a large heavy-bottomed pot on medium heat, add the 4 tbsp oil and let it get hot for about 1 minute.",
      "Soften the onion. Add the sliced onion and stir for 2–3 minutes until soft and just turning golden at the edges.",
      "Fry the tomato paste. Add it and stir constantly for 3–5 minutes as it darkens from bright red to deep brick red. This takes away the sour, raw tomato taste, so don't rush it.",
      "Add the pepper base. Pour in the blend and stir it into the paste.",
      "Season. Add the curry powder, thyme, bay leaves, white pepper, crumbled stock cubes and smoked paprika (if using). Stir well.",
      "Fry the base down. Cook on medium heat for 10–15 minutes, stirring every few minutes so it doesn't catch. It's ready when it's thick and glossy and a thin layer of oil separates at the edges. This is the most important step for flavour.",
      // Rice
      "Add the stock. Pour in the 3 cups of chicken stock, stir and bring to the boil.",
      "Taste and adjust. The liquid should taste slightly saltier than you want the finished rice, because the rice absorbs the salt. Add salt a little at a time.",
      "Add the rice. Pour in the drained rice and stir once to spread it evenly. The liquid should just cover the rice; if it doesn't, add a little hot water.",
      "Seal the pot. Turn the heat to low. Cover the pot with foil or baking paper, then put the lid on top. This traps the steam that cooks party jollof.",
      "Steam undisturbed for 20 minutes. Don't stir: stirring breaks the grains and makes the rice sticky.",
      "Add the vegetables. Open the pot, scatter the carrots over the top, then the pepper chunks. Re-seal with the foil and lid and steam for 10 more minutes, so they stay bright and a little crunchy.",
      "Check the rice. Taste a few grains from the top. If they're still hard and the pot looks dry, sprinkle ¼ cup hot water over, re-cover and steam 5–10 minutes more. If they're soft with a slight bite, move on.",
      "Fluff. Gently fold the rice from the bottom to the top with a wooden spoon, so the deeper red bottom layer and the vegetables mix through.",
      // Finish
      "Make the party bottom. Add the butter on top if using, re-cover, turn the heat up to medium for 2–3 minutes, then turn it off. The slight toasting at the bottom gives the smoky party flavour. Don't let it burn black.",
      "Rest. Leave the pot covered off the heat for 5 minutes, then remove the bay leaves.",
      "Serve. Plate the jollof with a grilled chicken thigh per person.",
    ],
    tags: ["rice", "party", "classic", "high-protein"],
    stepGroups: [
      { title: "Prepare", start: 0 },
      { title: "Grill the chicken", start: 3 },
      { title: "Build the base", start: 5 },
      { title: "Cook the rice", start: 11 },
      { title: "Finish", start: 19 },
    ],
    stepImages: {
      0: `${J}/step-1.jpg`,
      1: `${J}/step-roast.jpg`,
      2: `${J}/step-2.jpg`,
      7: `${J}/step-4.jpg`,
      10: `${J}/step-5.jpg`,
      13: `${J}/step-6.jpg`,
      14: `${J}/step-7.jpg`,
      18: `${J}/step-8.jpg`,
    },
  },
];

export function getCookbookRecipe(slug: string): Recipe | undefined {
  return COOKBOOK.find((r) => r.slug === slug);
}
