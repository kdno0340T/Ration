"use client";

import { useRef, useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useFeeding } from "@/context/feeding-context";
import { useToast } from "@/context/toast-context";

const units = ["g", "kg", "ml", "l", "pcs"];

function getIngredientValues(ingredients) {
  if (!Array.isArray(ingredients) || ingredients.length === 0) {
    return [{ key: "ingredient-0", name: "", quantity: "", unit: "g" }];
  }

  return ingredients.map((ingredient, index) => ({
    key: `ingredient-${index}`,
    name: ingredient.name ?? "",
    quantity:
      ingredient.quantity === undefined &&
      ingredient.proportion_pct !== undefined
        ? String(Number(ingredient.proportion_pct) * 10)
        : ingredient.quantity === undefined
          ? ""
          : String(ingredient.quantity),
    unit: ingredient.unit || "g",
  }));
}

function getInitialValues(recipe) {
  return {
    name: recipe?.name ?? "",
    description: recipe?.description ?? "",
    grams_per_kg_body_weight: recipe
      ? String(recipe.grams_per_kg_body_weight)
      : "",
    meals_per_day: recipe ? String(recipe.meals_per_day) : "2",
    ingredients: getIngredientValues(recipe?.ingredients),
  };
}

export function RecipeForm({ recipe, onSaved, onCancel }) {
  const { recipes, addRecipe, updateRecipe } = useFeeding();
  const { showToast } = useToast();
  const [values, setValues] = useState(() => getInitialValues(recipe));
  const [fieldErrors, setFieldErrors] = useState({});
  const [ingredientErrors, setIngredientErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const nextIngredientKey = useRef(values.ingredients.length);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: undefined }));
  }

  function updateIngredient(index, field, value) {
    setValues((current) => ({
      ...current,
      ingredients: current.ingredients.map((ingredient, rowIndex) =>
        rowIndex === index ? { ...ingredient, [field]: value } : ingredient,
      ),
    }));
    setIngredientErrors((current) => ({
      ...current,
      [`${index}-${field}`]: undefined,
    }));
  }

  function addIngredient() {
    const key = `ingredient-${nextIngredientKey.current}`;
    nextIngredientKey.current += 1;
    setValues((current) => ({
      ...current,
      ingredients: [
        ...current.ingredients,
        { key, name: "", quantity: "", unit: "g" },
      ],
    }));
  }

  function removeIngredient(index) {
    setValues((current) => ({
      ...current,
      ingredients: current.ingredients.filter(
        (_, rowIndex) => rowIndex !== index,
      ),
    }));
    setIngredientErrors({});
  }

  function validate() {
    const errors = {};
    if (!values.name.trim()) errors.name = "Enter a recipe name.";
    else if (
      recipes.some(
        (entry) =>
          entry.id !== recipe?.id &&
          entry.name.trim().toLocaleLowerCase() ===
            values.name.trim().toLocaleLowerCase(),
      )
    ) {
      errors.name = "This recipe name is already in use.";
    }

    if (
      values.grams_per_kg_body_weight === "" ||
      !Number.isFinite(Number(values.grams_per_kg_body_weight)) ||
      Number(values.grams_per_kg_body_weight) <= 0
    ) {
      errors.grams_per_kg_body_weight =
        "Enter daily grams per kg greater than zero.";
    }

    if (
      !Number.isInteger(Number(values.meals_per_day)) ||
      Number(values.meals_per_day) < 1 ||
      Number(values.meals_per_day) > 6
    ) {
      errors.meals_per_day = "Enter between 1 and 6 meals per day.";
    }

    const errorsByIngredient = {};
    if (values.ingredients.length === 0) {
      errorsByIngredient.list = "Add at least one ingredient.";
    }
    values.ingredients.forEach((ingredient, index) => {
      if (!ingredient.name.trim()) {
        errorsByIngredient[`${index}-name`] = "Enter an ingredient name.";
      }
      if (
        ingredient.quantity === "" ||
        !Number.isFinite(Number(ingredient.quantity)) ||
        Number(ingredient.quantity) <= 0
      ) {
        errorsByIngredient[`${index}-quantity`] =
          "Enter a quantity greater than zero.";
      }
      if (!ingredient.unit.trim()) {
        errorsByIngredient[`${index}-unit`] = "Choose a unit.";
      }
    });

    return { errors, ingredientErrors: errorsByIngredient };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const { errors, ingredientErrors: errorsByIngredient } = validate();
    setFieldErrors(errors);
    setIngredientErrors(errorsByIngredient);
    setFormError("");
    if (
      Object.keys(errors).length > 0 ||
      Object.keys(errorsByIngredient).length > 0
    ) return;

    const recipeData = {
      name: values.name.trim(),
      description: values.description.trim() || null,
      grams_per_kg_body_weight: Number(values.grams_per_kg_body_weight),
      meals_per_day: Number(values.meals_per_day),
      ingredients: values.ingredients.map(({ name, quantity, unit }) => ({
        name: name.trim(),
        quantity: Number(quantity),
        unit: unit.trim(),
      })),
    };

    setSubmitting(true);
    try {
      if (recipe) {
        await updateRecipe(recipe.id, recipeData);
        showToast(`${recipeData.name} updated.`);
      } else {
        await addRecipe(recipeData);
        showToast(`${recipeData.name} added.`);
      }
      onSaved();
    } catch (saveError) {
      const message =
        saveError instanceof Error
          ? saveError.message
          : "Could not save this recipe.";
      if (message.toLocaleLowerCase().includes("already exists")) {
        setFieldErrors((current) => ({ ...current, name: message }));
      } else {
        setFormError(message);
      }
      showToast(message, "error");
    } finally {
      setSubmitting(false);
    }
  }

  const hasIngredientErrors = values.ingredients.some((_, index) =>
    ["name", "quantity", "unit"].some(
      (field) => ingredientErrors[`${index}-${field}`],
    ),
  );

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-5">
      {formError && (
        <p
          role="alert"
          className="rounded-control border border-attention/30 bg-attention-tint px-3 py-2 text-sm text-ink"
        >
          {formError}
        </p>
      )}

      <p className="type-label border-b border-border pb-2">Recipe details</p>
      <Input
        name="name"
        label="Recipe name"
        value={values.name}
        onChange={updateField}
        error={fieldErrors.name}
        required
        maxLength={100}
      />
      <Textarea
        name="description"
        label="Description"
        value={values.description}
        onChange={updateField}
        rows={2}
        maxLength={2000}
      />
      <p className="type-label border-t border-border pt-3">Daily feeding</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          name="grams_per_kg_body_weight"
          label="Daily grams per kg body weight"
          type="number"
          min="0.01"
          step="0.01"
          value={values.grams_per_kg_body_weight}
          onChange={updateField}
          error={fieldErrors.grams_per_kg_body_weight}
          required
        />
        <Input
          name="meals_per_day"
          label="Meals per day"
          type="number"
          min="1"
          max="6"
          step="1"
          value={values.meals_per_day}
          onChange={updateField}
          error={fieldErrors.meals_per_day}
          required
        />
      </div>

      <section className="grid gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="type-label">
              Ingredients per 1 kg prepared batch
            </h3>
            <p className="mt-1 text-xs leading-5 text-muted">
              The planner scales these amounts to the quantity being prepared.
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={addIngredient}
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
            Add ingredient
          </Button>
        </div>

        {ingredientErrors.list && (
          <p role="alert" className="text-sm text-ink">
            {ingredientErrors.list}
          </p>
        )}

        <div className="grid gap-3">
          {values.ingredients.map((ingredient, index) => (
            <div
              key={ingredient.key}
              className="grid items-start gap-3 rounded-card border border-border bg-tinted-panel p-3 sm:grid-cols-[minmax(0,1fr)_8rem_6rem_2.75rem]"
            >
              <Input
                label={`Ingredient ${index + 1}`}
                value={ingredient.name}
                onChange={(event) =>
                  updateIngredient(index, "name", event.target.value)
                }
                error={ingredientErrors[`${index}-name`]}
                maxLength={100}
              />
              <Input
                label="Quantity"
                type="number"
                min="0.01"
                step="0.01"
                value={ingredient.quantity}
                onChange={(event) =>
                  updateIngredient(index, "quantity", event.target.value)
                }
                error={ingredientErrors[`${index}-quantity`]}
              />
              <Select
                label="Unit"
                value={ingredient.unit}
                onChange={(event) =>
                  updateIngredient(index, "unit", event.target.value)
                }
                error={ingredientErrors[`${index}-unit`]}
              >
                {units.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </Select>
              <Button
                type="button"
                variant="ghost"
                aria-label={`Remove ingredient ${index + 1}`}
                onClick={() => removeIngredient(index)}
                className="mt-6 min-h-11 min-w-11 px-2"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
        {hasIngredientErrors && (
          <p className="sr-only" aria-live="polite">
            Fix the ingredient errors before saving.
          </p>
        )}
      </section>

      <div className="flex flex-col-reverse justify-end gap-2 sm:flex-row">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </Button>
        <Button type="submit" loading={submitting} disabled={submitting}>
          {recipe ? "Save changes" : "Add recipe"}
        </Button>
      </div>
    </form>
  );
}
