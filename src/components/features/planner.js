"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CountUp } from "@/components/ui/count-up";
import { EmptyState } from "@/components/ui/empty-state";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useFeeding } from "@/context/feeding-context";
import { calculatePlannerTotals } from "@/lib/portions";

const sessions = [
  { value: "morning", label: "Morning" },
  { value: "afternoon", label: "Afternoon" },
  { value: "evening", label: "Evening" },
];

function formatDate(date) {
  if (!date) return "";
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

function formatQuantity(quantity) {
  return Number(quantity).toLocaleString(undefined, {
    maximumFractionDigits: 2,
  });
}

export function Planner() {
  const { animals, recipes, today, loading, error, refetch } = useFeeding();
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSession, setSelectedSession] = useState("morning");
  const [bufferPercent, setBufferPercent] = useState(0);
  const date = selectedDate || today || "";
  const plan = useMemo(
    () => calculatePlannerTotals(animals, recipes, bufferPercent),
    [animals, bufferPercent, recipes],
  );
  const assignedPlans = plan.recipes.filter((recipe) => recipe.animalCount > 0);
  const unassignedAnimalCount = animals.filter(
    (animal) => !recipes.some((recipe) => recipe.id === animal.recipe_id),
  ).length;

  return (
    <section className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5">
      <div className="no-print grid gap-4 rounded-card border border-border bg-tinted-panel p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(14rem,1.3fr)] sm:items-end sm:p-4">
        <label className="grid gap-2 text-sm font-medium text-ink">
          Feeding date
          <input
            type="date"
            value={date}
            onChange={(event) => setSelectedDate(event.target.value)}
            className="min-h-11 w-full rounded-control border border-border bg-surface px-3 text-sm text-ink transition-colors hover:border-primary/40 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
        </label>

        <Select
          label="Session"
          value={selectedSession}
          onChange={(event) => setSelectedSession(event.target.value)}
        >
          {sessions.map((session) => (
            <option key={session.value} value={session.value}>
              {session.label}
            </option>
          ))}
        </Select>

        <div className="grid gap-1">
          <label
            htmlFor="planner-buffer"
            className="flex min-h-11 items-center justify-between gap-3 text-sm font-medium text-ink"
          >
            <span>Extra buffer</span>
            <span className="tabular-nums">{bufferPercent}%</span>
          </label>
          <input
            id="planner-buffer"
            type="range"
            min="0"
            max="15"
            step="1"
            value={bufferPercent}
            onChange={(event) => setBufferPercent(Number(event.target.value))}
            className="h-11 w-full cursor-pointer accent-primary"
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="no-print flex flex-col gap-3 rounded-card border border-attention/30 bg-attention-tint p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm text-ink">{error}</p>
          <Button variant="secondary" onClick={refetch}>
            Try again
          </Button>
        </div>
      )}

      {loading ? (
        <div className="no-print grid gap-4" aria-label="Loading planner">
          <Card className="grid gap-3 p-5">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-full" />
          </Card>
          <Card className="grid gap-3 p-5">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </Card>
        </div>
      ) : error && animals.length === 0 ? null : animals.length === 0 ? (
        <EmptyState
          className="no-print"
          title="No animals to plan for"
          description="Add animals and assign recipes to calculate kitchen quantities."
          action={
            <Link
              href="/animals"
              className="inline-flex min-h-11 items-center rounded-control border border-border bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-primary/40 hover:bg-tinted-panel"
            >
              Open animals
            </Link>
          }
        />
      ) : recipes.length === 0 || assignedPlans.length === 0 ? (
        <EmptyState
          className="no-print"
          title="No animals assigned to recipes"
          description="Assign a recipe to each animal to calculate what the kitchen needs to prepare."
          action={
            <Link
              href="/animals"
              className="inline-flex min-h-11 items-center rounded-control border border-border bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-primary/40 hover:bg-tinted-panel"
            >
              Assign recipes
            </Link>
          }
        />
      ) : (
        <>
          {unassignedAnimalCount > 0 && (
            <p className="no-print text-sm text-muted">
              {unassignedAnimalCount}{" "}
              {unassignedAnimalCount === 1 ? "animal has" : "animals have"} no
              recipe and are not included.{" "}
              <Link
                href="/animals"
                className="font-medium text-primary underline decoration-border underline-offset-4 hover:decoration-primary"
              >
                Assign recipes
              </Link>
            </p>
          )}

          <section className="kitchen-sheet grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5">
            <header className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between print:flex-row">
              <div>
                <p className="type-label">
                  Kitchen sheet
                </p>
                <h2 className="mt-1 font-serif text-2xl text-ink sm:text-3xl">
                  {sessions.find((session) => session.value === selectedSession)
                    ?.label || "Morning"}{" "}
                  feeding · {formatDate(date)}
                </h2>
                <p className="type-caption mt-2">
                  Includes {bufferPercent}% extra for preparation.
                </p>
              </div>
              <Button
                className="no-print"
                variant="secondary"
                onClick={() => window.print()}
              >
                Print kitchen sheet
              </Button>
            </header>

            <div className="grid gap-3 sm:grid-cols-2">
              <Card className="bg-tinted-panel p-4">
                <p className="type-label">Prepare for this session</p>
                <p className="mt-1 text-3xl font-medium tabular-nums text-ink">
                  <CountUp value={plan.totalMealGrams / 1000} decimals={2} suffix=" kg" />
                </p>
              </Card>
              <Card className="bg-tinted-panel p-4">
                <p className="type-label">Total across the day</p>
                <p className="mt-1 text-3xl font-medium tabular-nums text-ink">
                  <CountUp value={plan.totalDailyGrams / 1000} decimals={2} suffix=" kg" />
                </p>
              </Card>
            </div>

            <div>
              <h3 className="type-section-title mb-3">
                Batch quantities
              </h3>
              <div className="overflow-x-auto rounded-card border border-border bg-surface">
                <table className="w-full min-w-[700px] border-collapse text-left">
                  <thead className="sticky top-0 z-10 border-b border-border bg-tinted-panel">
                    <tr>
                      {[
                        "Recipe",
                        "Animals",
                        "Total to cook",
                        "Ingredient breakdown",
                      ].map((heading) => (
                        <th
                          key={heading}
                          scope="col"
                          className={`px-3 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted ${
                            heading === "Animals" || heading === "Total to cook"
                              ? "text-right"
                              : "text-left"
                          }`}
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {assignedPlans.map((recipe) => (
                      <tr
                        key={recipe.recipeId}
                        className="border-b border-border align-top transition-colors hover:bg-tinted-panel last:border-b-0"
                      >
                        <th
                          scope="row"
                          className="px-3 py-3 text-left text-sm font-medium text-ink"
                        >
                          {recipe.recipeName}
                        </th>
                        <td className="px-3 py-3 text-right text-sm tabular-nums text-muted">
                          <CountUp value={recipe.animalCount} />
                        </td>
                        <td className="px-3 py-3 text-right text-sm font-medium tabular-nums text-ink">
                          <CountUp
                            value={recipe.totalKgToCook}
                            decimals={2}
                            suffix=" kg"
                          />
                        </td>
                        <td className="px-3 py-3">
                          {recipe.ingredientBreakdown.length === 0 ? (
                            <span className="text-sm text-muted">
                              No ingredients recorded
                            </span>
                          ) : (
                            <ul className="grid gap-2">
                              {recipe.ingredientBreakdown.map(
                                (ingredient, index) => (
                                  <li
                                    key={`${recipe.recipeId}-${ingredient.name}-${index}`}
                                    className="flex min-h-8 items-baseline justify-between gap-4 border-b border-border/70 py-1 text-sm last:border-0"
                                  >
                                    <span className="text-ink">
                                      {ingredient.name}
                                    </span>
                                    <span className="shrink-0 text-right tabular-nums text-muted">
                                      {formatQuantity(ingredient.quantity)}{" "}
                                      {ingredient.unit}
                                    </span>
                                  </li>
                                ),
                              )}
                            </ul>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <p className="border-t border-border pt-4 text-xs leading-5 text-muted">
              Ingredient quantities are scaled from each recipe&apos;s amounts
              per 1 kg prepared batch. Confirm portions and ingredients with
              shelter staff before cooking.
            </p>
          </section>
        </>
      )}
    </section>
  );
}
