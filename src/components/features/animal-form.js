"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useFeeding } from "@/context/feeding-context";
import { useToast } from "@/context/toast-context";
import { usePortionAdvice } from "@/hooks/use-portion-advice";

const conditions = [
  ["healthy", "Healthy"],
  ["recovering", "Recovering"],
  ["post_surgery", "Post-surgery"],
  ["puppy", "Puppy"],
  ["senior", "Senior"],
];

function getInitialValues(animal) {
  return {
    tag: animal?.tag ?? "",
    name: animal?.name ?? "",
    species: animal?.species ?? "",
    age_months: animal ? String(animal.age_months) : "",
    weight_kg: animal ? String(animal.weight_kg) : "",
    condition: animal?.condition ?? "healthy",
    enclosure_id: animal?.enclosure_id ?? "",
    recipe_id: animal?.recipe_id ?? "",
    portion_override_g:
      animal?.portion_override_g === null ||
      animal?.portion_override_g === undefined
        ? ""
        : String(animal.portion_override_g),
    dietary_notes: animal?.dietary_notes ?? "",
  };
}

export function AnimalForm({ animal, onSaved, onCancel }) {
  const { addAnimal, updateAnimal, animals, enclosures, recipes } = useFeeding();
  const { showToast } = useToast();
  const {
    advice,
    loading: adviceLoading,
    error: adviceError,
    takingLong,
    suggest,
  } = usePortionAdvice(animal?.id);
  const [values, setValues] = useState(() => getInitialValues(animal));
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function suggestPlan() {
    const suggestion = await suggest();
    if (!suggestion) return;
    const suggestedRecipe = recipes.find(
      (recipe) => recipe.id === suggestion.recommended_recipe_id,
    );
    if (!suggestedRecipe) {
      showToast(
        "That recipe is no longer available. Reload the page before using the suggestion.",
        "error",
      );
      return;
    }

    setValues((current) => ({
      ...current,
      recipe_id: suggestion.recommended_recipe_id,
      portion_override_g: String(suggestion.portion_per_meal_g),
    }));
    setFieldErrors((current) => ({
      ...current,
      recipe_id: undefined,
      portion_override_g: undefined,
    }));
    showToast("Suggestion filled in. Review it before saving.");
  }

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: undefined }));
  }

  function validate() {
    const errors = {};
    if (!values.tag.trim()) errors.tag = "Enter an animal tag.";
    else if (
      animals.some(
        (entry) =>
          entry.id !== animal?.id &&
          entry.tag.trim().toLocaleLowerCase() ===
            values.tag.trim().toLocaleLowerCase(),
      )
    ) {
      errors.tag = "This animal tag is already in use.";
    }
    if (!values.name.trim()) errors.name = "Enter an animal name.";
    if (!values.species.trim()) errors.species = "Enter a species.";
    if (
      values.age_months === "" ||
      !Number.isInteger(Number(values.age_months)) ||
      Number(values.age_months) < 0
    ) {
      errors.age_months = "Enter age in whole months.";
    }
    if (!Number.isFinite(Number(values.weight_kg)) || Number(values.weight_kg) <= 0) {
      errors.weight_kg = "Enter a weight greater than zero.";
    }
    if (
      values.enclosure_id &&
      !enclosures.some((entry) => entry.id === values.enclosure_id)
    ) {
      errors.enclosure_id = "Choose a valid enclosure.";
    }
    if (
      values.portion_override_g !== "" &&
      (!Number.isInteger(Number(values.portion_override_g)) ||
        Number(values.portion_override_g) < 1)
    ) {
      errors.portion_override_g = "Enter a whole-gram portion greater than zero.";
    }
    return errors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const errors = validate();
    setFieldErrors(errors);
    setFormError("");
    if (Object.keys(errors).length > 0) return;

    const animalData = {
      tag: values.tag.trim(),
      name: values.name.trim(),
      species: values.species.trim(),
      age_months: Number(values.age_months),
      weight_kg: Number(values.weight_kg),
      condition: values.condition,
      enclosure_id: values.enclosure_id || null,
      recipe_id: values.recipe_id || null,
      portion_override_g:
        values.portion_override_g === ""
          ? null
          : Number(values.portion_override_g),
      dietary_notes: values.dietary_notes.trim() || null,
    };

    setSubmitting(true);
    try {
      if (animal) {
        await updateAnimal(animal.id, animalData);
        showToast(`${animalData.name} updated.`);
      } else {
        await addAnimal(animalData);
        showToast(`${animalData.name} added.`);
      }
      onSaved();
    } catch (saveError) {
      const message =
        saveError instanceof Error ? saveError.message : "Could not save animal.";
      const lowerMessage = message.toLocaleLowerCase();
      if (lowerMessage.includes("already exists")) {
        setFieldErrors((current) => ({ ...current, tag: message }));
      } else if (lowerMessage.includes("related record")) {
        setFieldErrors((current) => ({ ...current, enclosure_id: message }));
      } else {
        setFormError(message);
      }
      showToast(message, "error");
    } finally {
      setSubmitting(false);
    }
  }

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

      <div className="grid gap-4 sm:grid-cols-2">
        <p className="type-label border-b border-border pb-2 sm:col-span-2">Animal profile</p>
        <Input
          name="tag"
          label="Animal tag"
          value={values.tag}
          onChange={updateField}
          onBlur={() => {
            if (!values.tag.trim()) return;
            const duplicate = animals.some(
              (entry) =>
                entry.id !== animal?.id &&
                entry.tag.trim().toLocaleLowerCase() ===
                  values.tag.trim().toLocaleLowerCase(),
            );
            setFieldErrors((current) => ({
              ...current,
              tag: duplicate ? "This animal tag is already in use." : undefined,
            }));
          }}
          error={fieldErrors.tag}
          required
          maxLength={40}
        />
        <Input
          name="name"
          label="Name"
          value={values.name}
          onChange={updateField}
          error={fieldErrors.name}
          required
          maxLength={100}
        />
        <Input
          name="species"
          label="Species"
          value={values.species}
          onChange={updateField}
          error={fieldErrors.species}
          required
          maxLength={60}
        />
        <Select
          name="condition"
          label="Condition"
          value={values.condition}
          onChange={updateField}
        >
          {conditions.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
        <Input
          name="age_months"
          label="Age (months)"
          type="number"
          min="0"
          step="1"
          value={values.age_months}
          onChange={updateField}
          error={fieldErrors.age_months}
          required
        />
        <Input
          name="weight_kg"
          label="Weight (kg)"
          type="number"
          min="0.01"
          step="0.01"
          value={values.weight_kg}
          onChange={updateField}
          error={fieldErrors.weight_kg}
          required
        />
        <Select
          name="enclosure_id"
          label="Enclosure"
          value={values.enclosure_id}
          onChange={updateField}
          error={fieldErrors.enclosure_id}
        >
          <option value="">No enclosure assigned</option>
          {enclosures.map((enclosure) => (
            <option key={enclosure.id} value={enclosure.id}>
              {enclosure.name}
            </option>
          ))}
        </Select>
        {animal && (
          <div className="grid gap-3 rounded-card border border-border bg-tinted-panel p-3 sm:col-span-2">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium text-ink">
                  Portion advisor
                </p>
                <p className="mt-1 text-xs leading-5 text-muted">
                  Uses the saved profile; unsaved profile changes are not included.
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                loading={adviceLoading}
                disabled={adviceLoading || submitting}
                onClick={() => void suggestPlan()}
                className="shrink-0"
              >
                Suggest
              </Button>
            </div>

            {adviceLoading && (
              <div role="status" aria-live="polite" className="grid gap-2">
                <p className="text-xs text-muted">
                  Checking the saved profile and available recipes.
                </p>
                <Skeleton className="h-4 w-40" />
                {takingLong && (
                  <p className="text-xs text-muted">
                    This is taking longer than usual. You can keep waiting.
                  </p>
                )}
              </div>
            )}

            {adviceError && (
              <p role="alert" className="text-sm text-ink">
                {adviceError}
              </p>
            )}

            {advice && !adviceLoading && (
              <div className="grid gap-2 border-t border-border pt-3">
                <p className="text-sm font-medium text-ink">
                  {recipes.find(
                    (recipe) =>
                      recipe.id === advice.recommended_recipe_id,
                  )?.name || "Suggested recipe"}{" "}
                  · {advice.portion_per_meal_g} g per meal
                </p>
                <p className="text-xs text-muted">
                  Fields are filled in; changes are not saved until you save the
                  animal.
                </p>
                <p className="text-sm leading-5 text-muted">
                  {advice.reasoning}
                </p>
                {advice.cautions.length > 0 && (
                  <ul className="grid gap-1">
                    {advice.cautions.map((caution, index) => (
                      <li
                        key={`${index}-${caution}`}
                        className="text-xs leading-5 text-muted"
                      >
                        {caution}
                      </li>
                    ))}
                  </ul>
                )}
                <p className="text-xs leading-5 text-muted">
                  Suggested by AI from the animal&apos;s profile. Confirm with
                  the shelter vet for any medical condition.
                </p>
              </div>
            )}
          </div>
        )}
        <p className="type-label border-t border-border pt-3 sm:col-span-2">Feeding plan</p>
        <Select
          name="recipe_id"
          label="Meal recipe"
          value={values.recipe_id}
          onChange={updateField}
        >
          <option value="">No recipe assigned</option>
          {recipes.map((recipe) => (
            <option key={recipe.id} value={recipe.id}>
              {recipe.name}
            </option>
          ))}
        </Select>
        <Input
          name="portion_override_g"
          label="Portion override (g per meal)"
          type="number"
          min="1"
          step="1"
          value={values.portion_override_g}
          onChange={updateField}
          error={fieldErrors.portion_override_g}
          hint="Leave blank to use the recipe and body weight."
        />
      </div>

      <Textarea
        name="dietary_notes"
        label="Dietary notes"
        value={values.dietary_notes}
        onChange={updateField}
        rows={3}
        maxLength={2000}
      />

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
          {animal ? "Save changes" : "Add animal"}
        </Button>
      </div>
    </form>
  );
}
