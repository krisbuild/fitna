# Idea: Recipe scaler ("I'm cooking 5 cups of rice")

Status: idea only, not built yet. Saved for later.

## What it does

The cook tells the app what they're making and how much of the main
ingredient they have. The app then works out how much of everything else
to use.

Example:

> "I'm making Jollof with 5 cups of rice."

The app replies with:

- every other ingredient, scaled: oil, tomatoes, red bell peppers,
  scotch bonnets, onions, stock, seasoning, chicken, etc.
- roughly how many people it feeds, and portion size per person
- calories and protein per portion, recalculated for the new size
- cooking-time notes that change with size (bigger pot, longer cook,
  more stirring)

## Notes for when we build it

- It should work from any Cookbook recipe (Jollof, Ofada, and the rest).
- The cook can pick what to scale by: cups of rice, number of people,
  or how much meat they have.
- Today each ingredient is stored as plain text
  ("2 cups (400g) ofada rice"). To scale properly, each ingredient
  needs a number, a unit and a name stored separately, plus which
  ingredient is the "main" one.
- Some things don't scale in a straight line (salt, stock cubes,
  water for rice, spices). Those need gentler rules and a "taste and
  adjust" reminder.
- Show results in kitchen units people actually use in Nigeria:
  cups, derica / mudu (paint bucket) for rice, tablespoons, "medium
  onion", grams for meat.
- Could later feed a shopping list ("buy this much for Sunday").
