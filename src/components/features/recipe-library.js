"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { RecipeForm } from "@/components/features/recipe-form";
import { useFeeding } from "@/context/feeding-context";
import { useToast } from "@/context/toast-context";
import { durations, easing } from "@/lib/motion";

function getIngredientRows(ingredients) {
  if (!Array.isArray(ingredients)) return [];
  return ingredients.map((ingredient) => ({
    name: ingredient.name,
    quantity:
      ingredient.quantity === undefined &&
      ingredient.proportion_pct !== undefined
        ? Number(ingredient.proportion_pct) * 10
        : ingredient.quantity,
    unit: ingredient.unit || "g",
  }));
}

export function RecipeLibrary() {
  const { recipes, animals, loading, error, refetch, deleteRecipe } =
    useFeeding();
  const { showToast } = useToast();
  const reduceMotion = useReducedMotion();
  const [formOpen, setFormOpen] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [recipeToDelete, setRecipeToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  function openCreateForm() {
    setSelectedRecipe(null);
    setFormOpen(true);
  }

  function openEditForm(recipe) {
    setSelectedRecipe(recipe);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setSelectedRecipe(null);
  }

  async function confirmDelete() {
    if (!recipeToDelete) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteRecipe(recipeToDelete.id);
      showToast(`${recipeToDelete.name} deleted.`);
      setRecipeToDelete(null);
    } catch (deleteFailure) {
      const message =
        deleteFailure instanceof Error
          ? deleteFailure.message
          : "Could not delete this recipe.";
      setDeleteError(message);
      showToast(message, "error");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="grid gap-5">
      <PageHeader
        title="Recipes"
        description="Manage meals, ingredients, and portion guidance."
        eyebrow="Food preparation"
        actions={<Button onClick={openCreateForm}>Add recipe</Button>}
      />

      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-card border border-attention/30 bg-attention-tint p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm text-ink">{error}</p>
          <Button variant="secondary" onClick={refetch}>
            Try again
          </Button>
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <Card key={item} className="grid gap-3 p-4">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </Card>
          ))}
        </div>
      ) : error && recipes.length === 0 ? null : recipes.length === 0 ? (
        <EmptyState
          title="No recipes recorded"
          description="Add a recipe to set portions and the ingredients needed for each batch."
          action={<Button onClick={openCreateForm}>Add recipe</Button>}
        />
      ) : (
        <motion.ul
          initial={reduceMotion ? false : "hidden"}
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.075 } },
          }}
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          <AnimatePresence initial={false}>
            {recipes.map((recipe) => {
              const animalCount = animals.filter(
                (animal) => animal.recipe_id === recipe.id,
              ).length;
              const ingredients = getIngredientRows(recipe.ingredients);

              return (
                <motion.li
                  key={recipe.id}
                  layout
                  variants={{
                    hidden: { opacity: 0, y: 14 },
                    visible: {
                      opacity: 1,
                      y: 0,
                      transition: {
                        duration: reduceMotion ? 0 : durations.entrance,
                        ease: easing,
                      },
                    },
                  }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={{ duration: reduceMotion ? 0 : durations.micro, ease: easing }}
                >
                  <Card className="flex h-full flex-col p-4 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-soft motion-reduce:hover:translate-y-0">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="type-section-title">
                          {recipe.name}
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-muted">
                          {recipe.description || "No description recorded."}
                        </p>
                      </div>
                      <Badge variant="neutral">
                        {animalCount}{" "}
                        {animalCount === 1 ? "animal" : "animals"}
                      </Badge>
                    </div>

                    <dl className="mt-4 grid grid-cols-2 gap-3 border-y border-border bg-tinted-panel px-3 py-3">
                      <div>
                        <dt className="type-label leading-5">
                          Daily grams per kg body weight
                        </dt>
                        <dd className="mt-1.5 text-lg font-medium tabular-nums text-ink">
                          {recipe.grams_per_kg_body_weight} g/kg
                        </dd>
                      </div>
                      <div>
                        <dt className="type-label leading-5">
                          Meals per day
                        </dt>
                        <dd className="mt-1.5 text-lg font-medium tabular-nums text-ink">
                          {recipe.meals_per_day}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-4 flex-1">
                      <h3 className="type-label">
                        Ingredients per 1 kg batch
                      </h3>
                      {ingredients.length === 0 ? (
                        <p className="mt-2 text-sm text-muted">
                          No ingredients recorded.
                        </p>
                      ) : (
                        <ul className="mt-2 divide-y divide-border">
                          {ingredients.map((ingredient, index) => (
                            <li
                              key={`${recipe.id}-${ingredient.name}-${index}`}
                              className="flex min-h-9 items-center justify-between gap-3 py-1 text-sm"
                            >
                              <span className="text-ink">
                                {ingredient.name}
                              </span>
                              <span className="shrink-0 text-right tabular-nums text-muted">
                                {ingredient.quantity} {ingredient.unit}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4">
                      <Button
                        variant="secondary"
                        onClick={() => openEditForm(recipe)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        disabled={animalCount > 0}
                        aria-describedby={
                          animalCount > 0
                            ? `recipe-delete-note-${recipe.id}`
                            : undefined
                        }
                        onClick={() => {
                          setDeleteError("");
                          setRecipeToDelete(recipe);
                        }}
                      >
                        Delete
                      </Button>
                    </div>
                    {animalCount > 0 && (
                      <p
                        id={`recipe-delete-note-${recipe.id}`}
                        className="mt-2 text-xs text-muted"
                      >
                        Unassign this recipe from {animalCount === 1 ? "the animal" : "all assigned animals"}{" "}
                        before deleting it.
                      </p>
                    )}
                  </Card>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </motion.ul>
      )}

      <Modal
        open={formOpen}
        onClose={closeForm}
        title={selectedRecipe ? "Edit recipe" : "Add recipe"}
        description="Set the daily portion guidance and ingredients per kilogram of prepared food."
      >
        {formOpen && (
          <RecipeForm
            key={selectedRecipe?.id || "new-recipe"}
            recipe={selectedRecipe}
            onSaved={closeForm}
            onCancel={closeForm}
          />
        )}
      </Modal>

      <Modal
        open={Boolean(recipeToDelete)}
        onClose={() => {
          if (!deleting) setRecipeToDelete(null);
        }}
        title="Delete recipe?"
        description={
          recipeToDelete
            ? `This removes ${recipeToDelete.name} from the recipe list. This action cannot be undone.`
            : undefined
        }
      >
        {recipeToDelete && (
          <div className="grid gap-4">
            {deleteError && (
              <p
                role="alert"
                className="rounded-control border border-attention/30 bg-attention-tint px-3 py-2 text-sm text-ink"
              >
                {deleteError}
              </p>
            )}
            <div className="flex flex-col-reverse justify-end gap-2 sm:flex-row">
              <Button
                variant="secondary"
                onClick={() => setRecipeToDelete(null)}
                disabled={deleting}
              >
                Keep recipe
              </Button>
              <Button
                onClick={confirmDelete}
                loading={deleting}
                disabled={deleting}
              >
                Delete recipe
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
