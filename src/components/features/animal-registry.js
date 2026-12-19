"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { AnimalForm } from "@/components/features/animal-form";
import { useFeeding } from "@/context/feeding-context";
import { useToast } from "@/context/toast-context";
import { useAnimalFilters } from "@/hooks/use-animal-filters";
import { durations, easing } from "@/lib/motion";

const conditions = [
  ["healthy", "Healthy"],
  ["recovering", "Recovering"],
  ["post_surgery", "Post-surgery"],
  ["puppy", "Puppy"],
  ["senior", "Senior"],
];

function getConditionLabel(condition) {
  return conditions.find(([value]) => value === condition)?.[1] || condition;
}

function getConditionVariant(condition) {
  if (condition === "recovering" || condition === "post_surgery") {
    return "attention";
  }
  if (condition === "healthy") return "fed";
  return "neutral";
}

export function AnimalRegistry() {
  const {
    animals,
    enclosures,
    recipes,
    getAnimalPortion,
    loading,
    error,
    refetch,
    deleteAnimal,
  } = useFeeding();
  const {
    filters,
    filteredAnimals,
    speciesOptions,
    hasFilters,
    updateFilter,
    clearFilters,
  } = useAnimalFilters(animals);
  const { showToast } = useToast();
  const reduceMotion = useReducedMotion();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedAnimal, setSelectedAnimal] = useState(null);
  const [animalToDelete, setAnimalToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  function openCreateForm() {
    setSelectedAnimal(null);
    setModalOpen(true);
  }

  function openEditForm(animal) {
    setSelectedAnimal(animal);
    setModalOpen(true);
  }

  async function confirmDelete() {
    if (!animalToDelete) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteAnimal(animalToDelete.id);
      showToast(`${animalToDelete.name} removed from the roster.`);
      setAnimalToDelete(null);
    } catch (deleteFailure) {
      const message =
        deleteFailure instanceof Error
          ? deleteFailure.message
          : "Could not remove this animal.";
      setDeleteError(message);
      showToast(message, "error");
    } finally {
      setDeleting(false);
    }
  }

  function closeForm() {
    setModalOpen(false);
    setSelectedAnimal(null);
  }

  function getAnimalDetails(animal) {
    const enclosure = enclosures.find(
      (entry) => entry.id === animal.enclosure_id,
    );
    const recipe = recipes.find((entry) => entry.id === animal.recipe_id);
    const portion = getAnimalPortion(animal);
    return { enclosure, recipe, portion };
  }

  return (
    <section className="grid gap-5">
      <PageHeader
        title="Animals"
        description="Records for animals in care, including dietary needs."
        eyebrow="Shelter records"
        actions={<Button onClick={openCreateForm}>Add animal</Button>}
      />

      <div className="grid gap-3 rounded-card border border-border bg-tinted-panel p-3 sm:grid-cols-2 sm:p-4 xl:grid-cols-4">
        <Input
          label="Search"
          type="search"
          placeholder="Name or tag"
          value={filters.search}
          onChange={(event) => updateFilter("search", event.target.value)}
        />
        <Select
          label="Species"
          value={filters.species}
          onChange={(event) => updateFilter("species", event.target.value)}
        >
          <option value="">All species</option>
          {speciesOptions.map((species) => (
            <option key={species} value={species}>
              {species}
            </option>
          ))}
        </Select>
        <Select
          label="Condition"
          value={filters.condition}
          onChange={(event) => updateFilter("condition", event.target.value)}
        >
          <option value="">All conditions</option>
          {conditions.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
        <Select
          label="Enclosure"
          value={filters.enclosureId}
          onChange={(event) => updateFilter("enclosureId", event.target.value)}
        >
          <option value="">All enclosures</option>
          {enclosures.map((enclosure) => (
            <option key={enclosure.id} value={enclosure.id}>
              {enclosure.name}
            </option>
          ))}
        </Select>
        <Select
          label="Recipe"
          value={filters.recipeId}
          onChange={(event) => updateFilter("recipeId", event.target.value)}
        >
          <option value="">All recipes</option>
          {recipes.map((recipe) => (
            <option key={recipe.id} value={recipe.id}>
              {recipe.name}
            </option>
          ))}
        </Select>
        <Select
          label="Sort by"
          value={filters.sortBy}
          onChange={(event) => updateFilter("sortBy", event.target.value)}
        >
          <option value="name">Name</option>
          <option value="weight">Weight</option>
          <option value="condition">Condition</option>
        </Select>
      </div>

      <div className="flex min-h-11 flex-wrap items-center justify-between gap-2">
        <p className="type-caption" aria-live="polite">
          Showing {filteredAnimals.length} of {animals.length} animals
        </p>
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="px-3"
          >
            Clear filters
          </Button>
        )}
      </div>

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
        <div className="grid gap-3" aria-label="Loading animals">
          {[0, 1, 2].map((item) => (
            <Card key={item} className="grid gap-3 p-5">
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-4 w-56" />
            </Card>
          ))}
        </div>
      ) : error && animals.length === 0 ? null : filteredAnimals.length === 0 ? (
        <EmptyState
          title={animals.length === 0 ? "No animals recorded" : "No animals match these filters"}
          description={
            animals.length === 0
              ? "Add an animal to keep its feeding details and enclosure in one place."
              : "Change a search or filter, or clear all filters to see the full roster."
          }
          action={
            animals.length === 0 ? (
              <Button onClick={openCreateForm}>Add animal</Button>
            ) : hasFilters ? (
              <Button variant="secondary" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="hidden max-h-[calc(100vh-16rem)] overflow-auto rounded-card border border-border bg-surface lg:block">
            <table className="w-full min-w-[920px] border-collapse text-left">
              <thead className="sticky top-0 z-10 border-b border-border bg-tinted-panel">
                <tr>
                  {[
                    "Tag",
                    "Name",
                    "Species",
                    "Weight",
                    "Condition",
                    "Enclosure",
                    "Assigned recipe",
                    "Per-meal portion",
                    "Actions",
                  ].map((heading) => (
                    <th
                      key={heading}
                      scope="col"
                      className={`px-3 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted ${
                        heading === "Weight" || heading === "Per-meal portion"
                          ? "text-right"
                          : "text-left"
                      }`}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <motion.tbody
                initial={reduceMotion ? false : "hidden"}
                animate="visible"
                variants={{
                  hidden: {},
                  visible: { transition: { staggerChildren: 0.06 } },
                }}
              >
                <AnimatePresence initial={false}>
                  {filteredAnimals.map((animal) => {
                    const { enclosure, recipe, portion } =
                      getAnimalDetails(animal);
                    return (
                      <motion.tr
                        key={animal.id}
                        layout
                        variants={{
                          hidden: { opacity: 0, y: 12 },
                          visible: {
                            opacity: 1,
                            y: 0,
                            transition: {
                              duration: reduceMotion ? 0 : durations.entrance,
                              ease: easing,
                            },
                          },
                        }}
                        exit={
                          reduceMotion
                            ? { opacity: 0 }
                            : { opacity: 0, y: -4 }
                        }
                        transition={{ duration: reduceMotion ? 0 : durations.micro, ease: easing }}
                        className="border-b border-border transition-colors hover:bg-tinted-panel last:border-b-0"
                      >
                        <td className="px-3 py-2 font-mono text-xs text-muted">
                          {animal.tag}
                        </td>
                        <td className="px-3 py-2 text-sm font-medium">
                          <Link
                            href={`/animals/${animal.id}`}
                            className="inline-flex min-h-11 items-center rounded-sm text-ink underline decoration-border underline-offset-4 transition-colors hover:text-primary hover:decoration-primary"
                          >
                            {animal.name}
                          </Link>
                        </td>
                        <td className="px-3 py-2 text-sm text-muted">
                          {animal.species}
                        </td>
                        <td className="px-3 py-2 text-right text-sm tabular-nums text-muted">
                          {Number(animal.weight_kg).toFixed(1)} kg
                        </td>
                        <td className="px-3 py-2">
                          <Badge dot variant={getConditionVariant(animal.condition)}>
                            {getConditionLabel(animal.condition)}
                          </Badge>
                        </td>
                        <td className="px-3 py-2 text-sm text-muted">
                          {enclosure?.name || "Unassigned"}
                        </td>
                        <td className="px-3 py-2 text-sm text-muted">
                          {recipe?.name || "Unassigned"}
                        </td>
                        <td className="px-3 py-2 text-right text-sm tabular-nums text-ink">
                          {portion === null ? (
                            <span className="text-muted">Not set</span>
                          ) : (
                            <span>
                              {portion} g
                              {animal.portion_override_g !== null &&
                              animal.portion_override_g !== undefined ? (
                                <span className="type-caption ml-1.5">
                                  manual
                                </span>
                              ) : null}
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-1.5">
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEditForm(animal)}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setDeleteError("");
                                setAnimalToDelete(animal);
                              }}
                            >
                              Remove
                            </Button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </motion.tbody>
            </table>
          </div>

          <motion.ul
            initial={reduceMotion ? false : "hidden"}
            animate="visible"
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.07 } },
            }}
            className="grid gap-3 lg:hidden"
          >
            <AnimatePresence initial={false}>
              {filteredAnimals.map((animal) => {
                const { enclosure, recipe, portion } = getAnimalDetails(animal);
                return (
                  <motion.li
                    key={animal.id}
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
                    <Card className="grid gap-3 p-4 transition-colors hover:border-primary/25">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link
                            href={`/animals/${animal.id}`}
                            className="inline-flex min-h-11 items-center text-lg font-medium text-ink underline decoration-border underline-offset-4 hover:text-primary"
                          >
                            {animal.name}
                          </Link>
                          <p className="mt-1 font-mono text-xs text-muted">
                            {animal.tag}
                          </p>
                        </div>
                        <Badge dot variant={getConditionVariant(animal.condition)}>
                          {getConditionLabel(animal.condition)}
                        </Badge>
                      </div>
                      <dl className="grid grid-cols-2 gap-x-3 gap-y-3 text-sm">
                        <div>
                          <dt className="text-xs text-muted">Species</dt>
                          <dd className="mt-1 text-ink">{animal.species}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-muted">Weight</dt>
                          <dd className="mt-1 text-ink">
                            {Number(animal.weight_kg).toFixed(1)} kg
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-muted">Enclosure</dt>
                          <dd className="mt-1 text-ink">
                            {enclosure?.name || "Unassigned"}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-muted">Recipe</dt>
                          <dd className="mt-1 text-ink">
                            {recipe?.name || "Unassigned"}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-muted">Per-meal portion</dt>
                          <dd className="mt-1 text-ink">
                            {portion === null ? "Not set" : `${portion} g`}
                            {animal.portion_override_g !== null &&
                            animal.portion_override_g !== undefined ? (
                              <span className="type-caption ml-1">
                                manual
                              </span>
                            ) : null}
                          </dd>
                        </div>
                      </dl>
                      <div className="flex gap-2 border-t border-border pt-3">
                        <Button
                          variant="secondary"
                          onClick={() => openEditForm(animal)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          onClick={() => {
                            setDeleteError("");
                            setAnimalToDelete(animal);
                          }}
                        >
                          Remove
                        </Button>
                      </div>
                    </Card>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </motion.ul>
        </>
      )}

      <Modal
        open={modalOpen}
        onClose={closeForm}
        title={selectedAnimal ? "Edit animal" : "Add animal"}
        description="Record animal details and assign a meal recipe."
      >
        {modalOpen && (
          <AnimalForm
            key={selectedAnimal?.id || "new-animal"}
            animal={selectedAnimal}
            onSaved={closeForm}
            onCancel={closeForm}
          />
        )}
      </Modal>

      <Modal
        open={Boolean(animalToDelete)}
        onClose={() => {
          if (!deleting) setAnimalToDelete(null);
        }}
        title="Remove animal?"
        description={
          animalToDelete
            ? `This removes ${animalToDelete.name} from the animal roster. Animals with feeding history cannot be removed, and their record will be kept.`
            : undefined
        }
      >
        {animalToDelete && (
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
                onClick={() => setAnimalToDelete(null)}
                disabled={deleting}
              >
                Keep animal
              </Button>
              <Button
                variant="primary"
                onClick={confirmDelete}
                loading={deleting}
                disabled={deleting}
              >
                Remove animal
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
