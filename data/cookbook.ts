import { Recipe } from "@/lib/types";

// The Cookbook tab's own collection, built one recipe at a time.
// Separate from data/recipes.ts, which feeds Meal Inspo and the AI.
// Only add a recipe here once it has been agreed.

const J = "/images/cookbook/jollof";
const O = "/images/cookbook/ofada";
const Y = "/images/cookbook/yam-egg";
const JP = "/images/cookbook/jollof-pasta";

export const COOKBOOK: Recipe[] = [
  {
    id: "cb-jollof-rice",
    slug: "smoky-party-jollof-rice-grilled-chicken",
    title: "Smoky Party Jollof Rice with Grilled Chicken",
    description:
      "Classic Nigerian party jollof: a deep, smoky tomato and pepper base, long grains that cook up separate and glossy, carrots and peppers steamed on top, and oven-grilled chicken thighs on the side.",
    history:
      "Jollof comes from the Wolof people of Senegal and the Gambia, and takes its name from the old Jolof Empire that ruled there from the 14th to the 16th century. It began as a one-pot dish of rice cooked in a tomato base and spread across West Africa, where Nigeria, Ghana, Sierra Leone and Liberia now each have their own version. Nigerian party jollof is famous for its smoky “party” flavour, from big pots cooked over firewood at owambe celebrations.",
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
      "Roast the vegetables in the oven, for a smoky flavour and less water. Heat the oven to 200°C (180°C fan). Halve the fresh tomatoes and red bell peppers, quarter the onion, and spread them on a foil-lined tray with the whole scotch bonnets. Tuck the garlic and ginger under the peppers so they don't burn. Roast for 25–30 minutes, turning once, until the skins are blistered and charred at the edges and everything is soft. Keep all the tray juices and charred bits.",
      "Blend the pepper base. Put the roasted vegetables and all the tray juices in a blender. Add only a tiny splash of water if needed to get it moving, just enough for a smooth, thick consistency, and blend until completely smooth. Set 2 tbsp aside for the chicken.",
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
  {
    id: "cb-ofada-sauce",
    slug: "ofada-rice-ofada-sauce-assorted-meat",
    title: "Ofada Rice & Ayamase Sauce with Assorted Meat",
    description:
      "Nutty native ofada rice with fiery Ayamase sauce: coarse green peppers and ata rodo with a touch of red, fried in traditionally bleached palm oil with onion and iru, loaded with beef, shaki, cow foot, smoked catfish and boiled eggs.",
    history:
      "Ofada rice is named after Ofada, a farming town in Ogun State in south-west Nigeria. It is a local, unpolished rice that keeps its bran, which makes it nutty, fragrant and a little sticky, and it is a proud Yoruba dish, traditionally wrapped in uma leaves to serve. Ayamase, the stew that goes with it, comes from the same Yoruba kitchens of Lagos and Ogun: green peppers fried in bleached palm oil with iru and assorted meat.",
    seasons: ["build"],
    region: "South West",
    emoji: "🫑",
    image: `${O}/hero.jpg`,
    prepMinutes: 30,
    cookMinutes: 120,
    servings: 5,
    caloriesPerServing: 1030,
    proteinG: 60,
    carbsG: 97,
    fatG: 46,
    ingredients: [
      // Rice
      "2 cups (400g) ofada rice",
      // Assorted meat & fish
      "400g cow foot, cut into pieces",
      "300g shaki (tripe), cleaned and cut into strips",
      "300g beef, cut into chunks",
      "150g smoked catfish",
      "1 onion, sliced, 1 stock cube and salt (for the meat)",
      "5 eggs",
      // Ayamase sauce (mostly green, a little red)
      "5 green bell peppers, deseeded",
      "8–10 green ata rodo",
      "2 red bell peppers (tatashe), deseeded",
      "3–4 scotch bonnets (red ata rodo), to taste",
      "1 onion for blending, plus 1 onion chopped for frying",
      "⅓ cup palm oil",
      "2 tbsp iru (locust beans), rinsed",
      "Optional: 4–5 ehuru (calabash nutmeg) seeds",
      "2 tbsp ground crayfish",
      "1 stock cube and salt, to taste",
      // Dodo (fried plantain)
      "2 ripe plantains (yellow with black spots)",
      "Vegetable oil, for frying, and a pinch of salt",
      "Optional: uma (moimoi) or banana leaves, to serve",
    ],
    steps: [
      // Rice
      "Pick the rice. Spread the ofada thinly in a wide bowl or tray and pick out any small stones, chaff and dark grains.",
      "Wash the rice. Wash it in a bowl of water 4–5 times, rubbing the grains, until the water runs fairly clear.",
      "Parboil. Cover the rice with water, boil for 10 minutes, then drain and rinse. This removes the strong raw smell.",
      "Cook the rice. Return it to the pot with fresh water about 2cm above the rice and a pinch of salt. Cover and cook on medium-low for 30–40 minutes until tender with a slight bite; ofada stays a little firm. Drain any leftover water.",
      // Meat & fish
      "Clean the meats. Scrape and wash the cow foot and shaki well under running water. Wash the beef too; if you prefer, rub it with a handful of salt as you wash, then rinse well.",
      "Cook the cow foot first. It's the toughest. Put it in a pot with the sliced onion, crumbled stock cube, a pinch of salt and water to cover. Boil for 45 minutes.",
      "Add the shaki and beef. Add them to the cow foot, top up with water if needed and simmer for 30–40 minutes more, until everything is tender. Keep the stock.",
      "Prepare the fish. Soak the smoked catfish in hot salted water for 10 minutes to soften and clean it, remove the bones, and break it into chunks.",
      "Boil the eggs. Boil for 10 minutes, cool in cold water, then peel.",
      // Ayamase sauce
      "Blend coarsely. Pulse the green bell peppers, green ata rodo, red bell peppers, scotch bonnets and 1 onion until rough and grainy, not smooth. It should be mostly green with flecks of red; that coarse texture is what makes Ayamase.",
      "Bleach the palm oil. Pour it into a clean, dry pot, cover and heat on medium-low for about 10 minutes, until it changes from deep red to pale and clear. Open the windows and turn on the extractor; it smokes. Never leave it unattended. Turn off the heat and let it cool for 3–5 minutes before adding anything.",
      "Fry the onion. Chop the second onion. Return the pot of bleached oil to medium heat, add the chopped onion first and fry, stirring, for 2–3 minutes until soft and just turning golden.",
      "Add the iru, plus ehuru if using. Add the iru to the onions and fry for 1 minute until fragrant. Optional ehuru: while the oil cools, toast the seeds in a dry pan for 1–2 minutes, crack off the shells and grind, then stir it in with the iru.",
      "Fry the pepper. Add the pepper blend and fry for 15–25 minutes, stirring often, until the water has cooked off, it darkens slightly to a deep olive-green with red flecks and the oil rises to the top.",
      "Season. Add the crayfish, stock cube and salt, plus a splash of the meat stock. Taste and adjust.",
      "Add the meat and fish. Stir in the cow foot, shaki, beef and catfish and simmer for 10 minutes so they soak up the stew.",
      "Add the eggs. Nestle the boiled eggs into the stew and simmer for 2 minutes more.",
      // Serve
      "Fry the plantain. Peel the plantains and cut them into slices about 1cm thick, straight or on the diagonal. Sprinkle with a pinch of salt. Heat about 2cm of vegetable oil in a frying pan on medium heat and fry the slices for 2–3 minutes on each side, until golden with caramelised dark-brown edges. Drain on kitchen paper.",
      "Serve. Lay uma or banana leaves on each plate, add a portion of ofada and spoon the Ayamase over with a mix of meat, fish and an egg. Add a handful of dodo on the side.",
    ],
    tags: ["traditional", "native-rice", "assorted-meat", "high-protein"],
    stepGroups: [
      { title: "Prepare the rice", start: 0 },
      { title: "Cook the assorted meat & fish", start: 4 },
      { title: "Make the Ayamase sauce", start: 9 },
      { title: "Serve", start: 17 },
    ],
    stepImages: {
      0: `${O}/step-1.jpg`,
      3: `${O}/step-2.jpg`,
      6: `${O}/step-3.jpg`,
      7: `${O}/step-4.jpg`,
      9: `${O}/step-5.jpg`,
      10: `${O}/step-6.jpg`,
      11: `${O}/step-onion.jpg`,
      12: `${O}/step-iru.jpg`,
      13: `${O}/step-7.jpg`,
      16: `${O}/step-8.jpg`,
    },
  },
  {
    id: "cb-yam-egg-sauce",
    slug: "boiled-yam-egg-sauce",
    title: "Boiled Yam & Egg Sauce",
    description:
      "A nice Nigerian staple: soft boiled yam with a colourful egg sauce of tomatoes and bell peppers.",
    history:
      "West Africa grows most of the world’s yams, and Nigeria alone grows about two-thirds of them; people here have farmed yams for thousands of years. Yam is so important that Igbo communities celebrate it every year at the New Yam Festival (Iri Ji). Boiled yam with egg sauce is a much-loved Nigerian staple, enjoyed for lunch or dinner in homes across the country.",
    seasons: ["glow"],
    region: "Nationwide",
    emoji: "🍳",
    image: `${Y}/hero.jpg`,
    prepMinutes: 15,
    cookMinutes: 25,
    servings: 4,
    caloriesPerServing: 535,
    proteinG: 14,
    carbsG: 79,
    fatG: 17,
    ingredients: [
      // Yam
      "½ medium tuber white yam (puna), about 1kg",
      "1 tsp salt, and water to cover",
      // Egg sauce
      "6 eggs",
      "4 plum tomatoes (about 300g), diced",
      "1 red bell pepper (tatashe), sliced into thin strips",
      "1 green bell pepper, sliced into thin strips",
      "1 yellow bell pepper, sliced into thin strips",
      "1 orange bell pepper, sliced into thin strips",
      "1–2 scotch bonnets (ata rodo), finely chopped",
      "1 medium onion, diced",
      "3 tbsp vegetable oil",
      "1 stock cube",
      "Salt, to taste",
      "Optional: 2 spring onions, sliced",
    ],
    steps: [
      // Prepare the yam
      "Peel and cut. Cut the yam into 2cm-thick slices, peel off the thick skin, and cut large slices in half.",
      "Wash. Rinse the pieces in cold water to remove the slimy starch.",
      "Boil. Cover with water, add the salt and boil for 15–20 minutes, until a fork slides in easily. Drain.",
      // Egg sauce
      "Chop the vegetables. Dice the tomatoes and onion and finely chop the scotch bonnet. Slice the red, green, yellow and orange bell peppers separately into thin strips and keep them aside.",
      "Whisk the eggs with a pinch of salt.",
      "Fry the onion. Heat the oil and fry the onion for 2 minutes, until soft.",
      "Fry the tomato. Add the tomatoes, scotch bonnet, stock cube and salt. Fry for 8–10 minutes, until the tomatoes break down, the water cooks off and the oil shows.",
      "Add the bell peppers. Stir in the sliced red, green, yellow and orange peppers and fry for 2–3 minutes, so they soften a little but stay bright and slightly crunchy.",
      "Add the eggs. Pour them in, leave for 30 seconds, then gently fold into big soft curds for 2–3 minutes. Don’t overcook them.",
      "Finish with the spring onions, if using.",
      // Serve
      "Serve the yam with the egg sauce spooned over or beside it.",
    ],
    tags: ["staple", "quick", "classic", "vegetarian"],
    stepGroups: [
      { title: "Prepare the yam", start: 0 },
      { title: "Make the egg sauce", start: 3 },
      { title: "Serve", start: 10 },
    ],
    stepImages: {
      0: `${Y}/step-1.jpg`,
      2: `${Y}/step-2.jpg`,
      6: `${Y}/step-3.jpg`,
      7: `${Y}/step-peppers.jpg`,
      8: `${Y}/step-eggs.jpg`,
    },
  },
  {
    id: "cb-jollof-pasta",
    slug: "jollof-pasta-chicken",
    title: "Jollof Pasta with Chicken & Plantain",
    description:
      "A nice Nigerian staple: spaghetti cooked in a rich tomato and pepper base with chicken and colourful bell peppers, served with fried plantain.",
    history:
      "Jollof pasta is a Nigerian home twist on jollof rice: the same tomato and pepper base, cooked with spaghetti instead of rice. Spaghetti became an everyday food in Nigerian homes because it is affordable and quick to cook, and cooks began making it the jollof way. Today it is a much-loved staple, enjoyed for lunch or dinner.",
    seasons: ["build"],
    region: "Nationwide",
    emoji: "🍝",
    image: `${JP}/hero.jpg`,
    prepMinutes: 20,
    cookMinutes: 40,
    servings: 4,
    caloriesPerServing: 920,
    proteinG: 37,
    carbsG: 134,
    fatG: 25,
    ingredients: [
      // Pepper base
      "6 plum tomatoes",
      "2 red bell peppers (tatashe), deseeded",
      "1–2 scotch bonnets (ata rodo), to taste",
      "1 onion, roughly chopped",
      "2 cloves garlic",
      // Chicken
      "300g boneless chicken thighs, cut into bite-size pieces",
      "1 tsp each curry powder and dried thyme, ½ stock cube and a pinch of salt (for the chicken)",
      // Pot
      "500g spaghetti, plus salt for the pasta water",
      "3 tbsp vegetable oil",
      "1 onion, sliced",
      "2 tbsp tomato paste",
      "1 cup (240ml) chicken stock",
      "2 stock cubes",
      "1 tsp curry powder",
      "1 tsp dried thyme",
      "2 bay leaves",
      "Salt, to taste",
      // Vegetables
      "1 green, 1 yellow and 1 orange bell pepper, sliced into thin strips",
      "1 carrot, cut into thin sticks",
      "Optional: 2 spring onions, sliced",
      // Dodo (fried plantain)
      "2 ripe plantains (yellow with black spots)",
      "Vegetable oil, for frying, and a pinch of salt",
    ],
    steps: [
      // Prepare
      "Prep the vegetables. Wash the tomatoes, all the bell peppers and the scotch bonnets. Deseed the red bell peppers and roughly chop one onion for the base.",
      "Optional: oven-grill for a smoky flavour. Heat the oven to 200°C (180°C fan). Halve the tomatoes and red bell peppers and spread them on a foil-lined tray with the chopped onion, garlic and whole scotch bonnets. Grill for 25–30 minutes, turning once, until the skins are blistered and charred at the edges. Keep all the tray juices.",
      "Blend the base. Blend the tomatoes, red bell peppers, scotch bonnets, onion and garlic (fresh or oven-grilled, with any tray juices) until smooth.",
      "Season the chicken with the curry, thyme, ½ stock cube and a pinch of salt.",
      "Slice the vegetables. Slice the bell peppers and carrot into thin strips and keep them aside. Save a small handful of the pepper strips to add fresh at the end.",
      "Boil the spaghetti. Bring a large pot of salted water to the boil, break the spaghetti in half and cook for 8–10 minutes, until just tender. Drain, toss with a few drops of oil so it doesn’t stick, and set aside.",
      // Cook
      "Fry the chicken. Heat the oil and fry the chicken for 6–8 minutes, until golden. Take it out and keep it aside.",
      "Fry the onion. In the same oil, fry the sliced onion for 2 minutes.",
      "Fry the tomato paste. Add the paste and fry for 3–5 minutes, stirring, until it darkens slightly.",
      "Fry the base. Add the blend and fry for 15–20 minutes, stirring often, until the water cooks off and the oil rises.",
      "Season. Add the stock, stock cubes, curry, thyme, bay leaves and salt, and simmer for 5 minutes.",
      "Add the boiled spaghetti. Toss it in the sauce until every strand is coated, then cover and cook on low for 5–7 minutes, stirring now and then, until it soaks up the sauce.",
      "Add the chicken and vegetables. Stir in the chicken, bell pepper strips and carrot, and cook for 3 minutes so they stay bright and slightly crunchy.",
      // Serve
      "Fry the plantain. Peel the plantains and cut them into slices about 1cm thick, straight or on the diagonal. Sprinkle with a pinch of salt. Heat about 2cm of vegetable oil in a frying pan on medium heat and fry the slices for 2–3 minutes on each side, until golden with caramelised dark-brown edges. Drain on kitchen paper.",
      "Serve the jollof pasta topped with the fresh pepper strips you saved and the spring onions, if using, with the dodo on the side.",
    ],
    tags: ["pasta", "staple", "one-pot", "high-protein"],
    stepGroups: [
      { title: "Prepare", start: 0 },
      { title: "Cook", start: 6 },
      { title: "Serve", start: 13 },
    ],
    stepImages: {
      0: `${JP}/step-veg.jpg`,
      2: `${JP}/step-1.jpg`,
      6: `${JP}/step-chicken.jpg`,
      9: `${JP}/step-base.jpg`,
    },
  },
];

export function getCookbookRecipe(slug: string): Recipe | undefined {
  return COOKBOOK.find((r) => r.slug === slug);
}
