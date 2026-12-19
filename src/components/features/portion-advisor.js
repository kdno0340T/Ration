"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useFeeding } from "@/context/feeding-context";
import { useToast } from "@/context/toast-context";
import { usePortionAdvice } from "@/hooks/use-portion-advice";
import { durations, easing } from "@/lib/motion";

export function PortionAdvisor({ animal, currentRecipe, currentPortion }) {
  const { recipes, updateAnimal } = useFeeding();
  const { showToast } = useToast();
  const reduceMotion = useReducedMotion();
  const {
    advice,
    loading,
    error,
    takingLong,
    suggest,
    dismiss,
  } = usePortionAdvice(animal.id);
  const [saving, setSaving] = useState(false);
  const recommendedRecipe = recipes.find(
    (recipe) => recipe.id === advice?.recommended_recipe_id,
  );

  async function applySuggestion() {
    if (!advice || !recommendedRecipe) return;
    setSaving(true);
    try {
      await updateAnimal(animal.id, {
        recipe_id: advice.recommended_recipe_id,
        portion_override_g: advice.portion_per_meal_g,
      });
      showToast(`${animal.name}'s feeding plan updated.`);
      dismiss();
    } catch (saveError) {
      showToast(
        saveError instanceof Error
          ? saveError.message
          : "Could not update this feeding plan.",
        "error",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="grid gap-3" aria-labelledby="portion-advisor-title">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="portion-advisor-title" className="type-section-title">
          Portion advisor
        </h2>
        <span className="type-label">AI-assisted</span>
      </div>
      <Card className="grid gap-4 border-border bg-surface p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-sm leading-6 text-muted">
            Get a cautious starting portion using this animal&apos;s saved
            profile and the available recipes.
          </p>
          {!advice && !loading && (
            <Button onClick={() => void suggest()} className="shrink-0">
              Suggest portion
            </Button>
          )}
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-control border border-attention/30 bg-attention-tint px-3 py-2 text-sm text-ink"
          >
            {error}
          </p>
        )}

        {loading && (
          <div
            role="status"
            aria-live="polite"
            className="grid gap-3 border-t border-border pt-4"
          >
            <p className="text-sm text-muted">
              Checking this profile against the available recipes.
            </p>
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            {takingLong && (
              <p className="text-sm text-muted">
                This is taking longer than usual. You can keep waiting.
              </p>
            )}
          </div>
        )}

        <AnimatePresence initial={false}>
          {!loading && advice && (
            <motion.div
              key="portion-advice"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: reduceMotion ? 0 : durations.entrance, ease: easing }}
              className="grid gap-4 border-t border-border pt-4"
            >
              <div>
                <p className="type-label">
                  Suggested recipe
                </p>
                <h3 className="type-section-title mt-1">
                  {recommendedRecipe?.name || "Recipe no longer available"}
                </h3>
              </div>

              <dl className="grid grid-cols-2 gap-3 rounded-control border border-border bg-tinted-panel p-3 sm:max-w-md">
                <div>
                  <dt className="type-label">Per meal</dt>
                  <dd className="mt-1 text-lg font-medium tabular-nums text-ink">
                    {advice.portion_per_meal_g} g
                  </dd>
                </div>
                <div>
                  <dt className="type-label">Meals per day</dt>
                  <dd className="mt-1 text-lg font-medium tabular-nums text-ink">
                    {advice.meals_per_day}
                  </dd>
                </div>
              </dl>

              <p className="text-sm leading-6 text-ink">{advice.reasoning}</p>

              {advice.cautions.length > 0 && (
                <div className="grid gap-2">
                  <h4 className="text-xs font-medium uppercase tracking-wide text-muted">
                    Cautions
                  </h4>
                  <ul className="grid gap-1.5">
                    {advice.cautions.map((caution, index) => (
                      <li
                        key={`${index}-${caution}`}
                        className="text-sm leading-5 text-muted"
                      >
                        {caution}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="rounded-control border border-border px-3 py-2.5">
                <p className="text-xs font-medium text-muted">
                  Current setting
                </p>
                <p className="mt-1 text-sm text-ink">
                  {currentRecipe ? (
                    <>
                      {currentRecipe.name} ·{" "}
                      {currentPortion === null
                        ? "portion not set"
                        : `${currentPortion} g per meal`}
                      {animal.portion_override_g !== null &&
                        animal.portion_override_g !== undefined &&
                        " · manual"}
                    </>
                  ) : currentPortion !== null ? (
                    `No recipe assigned · ${currentPortion} g per meal · manual`
                  ) : (
                    "No recipe or portion assigned"
                  )}
                </p>
              </div>

              <p className="text-xs leading-5 text-muted">
                Suggested by AI from the animal&apos;s profile. Confirm with
                the shelter vet for any medical condition.
              </p>

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap">
                <Button
                  onClick={() => void applySuggestion()}
                  loading={saving}
                  disabled={saving || !recommendedRecipe}
                >
                  Apply to plan
                </Button>
                <Button
                  variant="ghost"
                  onClick={dismiss}
                  disabled={saving}
                >
                  Dismiss
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => void suggest({ refresh: true })}
                  disabled={saving}
                >
                  Refresh suggestion
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!loading && !advice && error && (
          <Button
            variant="secondary"
            className="w-fit"
            onClick={() => void suggest()}
          >
            Try again
          </Button>
        )}
      </Card>
    </section>
  );
}
