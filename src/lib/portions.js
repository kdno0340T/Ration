function toPositiveNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : null;
}

export function getMealPortionGrams(animal, recipe) {
  if (!animal) return null;

  if (
    animal.portion_override_g !== null &&
    animal.portion_override_g !== undefined
  ) {
    const override = toPositiveNumber(animal.portion_override_g);
    return override === null ? null : Math.round(override);
  }

  const weightKg = toPositiveNumber(animal.weight_kg);
  const gramsPerKg = toPositiveNumber(recipe?.grams_per_kg_body_weight);
  const mealsPerDay = toPositiveNumber(recipe?.meals_per_day);
  if (weightKg === null || gramsPerKg === null || mealsPerDay === null) {
    return null;
  }

  return Math.round((weightKg * gramsPerKg) / mealsPerDay);
}

export function getDailyGramsRequired(animal, recipe) {
  const mealsPerDay = toPositiveNumber(recipe?.meals_per_day);
  if (!animal || mealsPerDay === null) return null;

  if (
    animal.portion_override_g !== null &&
    animal.portion_override_g !== undefined
  ) {
    const override = toPositiveNumber(animal.portion_override_g);
    return override === null ? null : override * mealsPerDay;
  }

  const weightKg = toPositiveNumber(animal.weight_kg);
  const gramsPerKg = toPositiveNumber(recipe?.grams_per_kg_body_weight);
  if (weightKg === null || gramsPerKg === null) return null;

  return weightKg * gramsPerKg;
}

export function calculateRecipeTotals(animals, recipes) {
  return recipes.map((recipe) => {
    const assignedAnimals = animals.filter(
      (animal) => animal.recipe_id === recipe.id,
    );
    const totals = assignedAnimals.reduce(
      (result, animal) => {
        const mealGrams = getMealPortionGrams(animal, recipe);
        const dailyGrams = getDailyGramsRequired(animal, recipe);
        return {
          mealGrams: result.mealGrams + (mealGrams ?? 0),
          dailyGrams: result.dailyGrams + (dailyGrams ?? 0),
        };
      },
      { mealGrams: 0, dailyGrams: 0 },
    );

    return {
      recipeId: recipe.id,
      recipeName: recipe.name,
      animalCount: assignedAnimals.length,
      mealGrams: Math.round(totals.mealGrams),
      dailyGrams: Math.round(totals.dailyGrams),
    };
  });
}

function getIngredientPerKg(ingredient) {
  const quantity =
    ingredient.quantity ??
    (ingredient.proportion_pct === undefined
      ? null
      : Number(ingredient.proportion_pct) * 10);
  const parsedQuantity = toPositiveNumber(quantity);

  if (parsedQuantity === null) return null;

  return {
    name: ingredient.name,
    quantity: parsedQuantity,
    unit: ingredient.unit || "g",
  };
}

export function scaleRecipeIngredients(recipe, batchKg) {
  const ingredients = Array.isArray(recipe?.ingredients)
    ? recipe.ingredients
    : [];
  const quantityToCook = Number(batchKg);
  if (!Number.isFinite(quantityToCook) || quantityToCook <= 0) return [];

  return ingredients.flatMap((ingredient) => {
    const baseIngredient = getIngredientPerKg(ingredient);
    if (!baseIngredient) return [];
    return [
      {
        ...baseIngredient,
        quantity: baseIngredient.quantity * quantityToCook,
      },
    ];
  });
}

export function calculatePlannerTotals(animals, recipes, bufferPercent = 0) {
  const buffer = Math.min(Math.max(Number(bufferPercent) || 0, 0), 15);
  const multiplier = 1 + buffer / 100;
  const recipeTotals = calculateRecipeTotals(animals, recipes);

  const recipePlans = recipeTotals.map((totals) => {
    const recipe = recipes.find((entry) => entry.id === totals.recipeId);
    const mealGrams = Math.round(totals.mealGrams * multiplier);
    const dailyGrams = Math.round(totals.dailyGrams * multiplier);
    const totalKgToCook = mealGrams / 1000;

    return {
      ...totals,
      mealGrams,
      dailyGrams,
      totalKgToCook,
      ingredientBreakdown: scaleRecipeIngredients(recipe, totalKgToCook),
    };
  });

  return {
    recipes: recipePlans,
    totalMealGrams: recipePlans.reduce(
      (total, recipe) => total + recipe.mealGrams,
      0,
    ),
    totalDailyGrams: recipePlans.reduce(
      (total, recipe) => total + recipe.dailyGrams,
      0,
    ),
  };
}
