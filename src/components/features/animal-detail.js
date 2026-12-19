"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { PortionAdvisor } from "@/components/features/portion-advisor";
import { useFeeding } from "@/context/feeding-context";
import { api } from "@/lib/api";

function formatDate(date) {
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

export function AnimalDetail({ animalId }) {
  const {
    animals,
    enclosures,
    recipes,
    getAnimalPortion,
    loading: rosterLoading,
    error: rosterError,
    refetch,
  } = useFeeding();
  const [feedingLogs, setFeedingLogs] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState(null);
  const animal = animals.find((entry) => entry.id === animalId);
  const animalExists = Boolean(animal);
  const recipe = recipes.find((entry) => entry.id === animal?.recipe_id);
  const enclosure = enclosures.find(
    (entry) => entry.id === animal?.enclosure_id,
  );
  const portion = animal ? getAnimalPortion(animal) : null;

  const loadHistory = useCallback(async () => {
    if (!animal) return;
    setHistoryLoading(true);
    setHistoryError(null);
    try {
      const logs = await api.feedingLogs.list({ animalId });
      setFeedingLogs(logs);
    } catch (requestError) {
      setHistoryError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load feeding history.",
      );
    } finally {
      setHistoryLoading(false);
    }
  }, [animal, animalId]);

  useEffect(() => {
    if (rosterLoading || !animalExists) return undefined;

    let active = true;

    api.feedingLogs
      .list({ animalId })
      .then((logs) => {
        if (active) setFeedingLogs(logs);
      })
      .catch((requestError) => {
        if (active) {
          setHistoryError(
            requestError instanceof Error
              ? requestError.message
              : "Could not load feeding history.",
          );
        }
      })
      .finally(() => {
        if (active) setHistoryLoading(false);
      });

    return () => {
      active = false;
    };
  }, [animalExists, animalId, rosterLoading]);

  const sortedLogs = useMemo(
    () =>
      [...feedingLogs].sort(
        (first, second) =>
          second.date.localeCompare(first.date) ||
          second.session.localeCompare(first.session),
      ),
    [feedingLogs],
  );

  if (rosterLoading) {
    return (
      <div className="grid gap-4">
        <Skeleton className="h-7 w-28" />
        <Card className="grid gap-3 p-5">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-64" />
          <Skeleton className="h-4 w-44" />
        </Card>
        <Card className="grid gap-3 p-5">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-4 w-full" />
        </Card>
      </div>
    );
  }

  if (rosterError && !animal) {
    return (
      <section className="grid gap-4" role="alert">
        <p className="text-sm text-ink">{rosterError}</p>
        <Button variant="secondary" onClick={refetch} className="w-fit">
          Try again
        </Button>
      </section>
    );
  }

  if (!animal) {
    return (
      <EmptyState
        title="Animal not found"
        description="This animal is not in the current roster. It may have been removed or the link may be incorrect."
        action={
          <Link
            href="/animals"
            className="inline-flex min-h-11 items-center gap-2 rounded-control border border-border bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-primary/40 hover:bg-tinted-panel"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Back to animals
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid gap-7">
      <Link
        href="/animals"
        className="inline-flex min-h-11 w-fit items-center gap-2 rounded-control text-sm font-medium text-muted transition-colors hover:text-primary"
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        Back to animals
      </Link>

      <Card className="grid gap-6 p-5 sm:p-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-mono text-xs text-muted">{animal.tag}</p>
            <h2 className="type-page-title mt-1">{animal.name}</h2>
          </div>
          <Badge
            dot
            variant={
              animal.condition === "recovering" ||
              animal.condition === "post_surgery"
                ? "attention"
                : animal.condition === "healthy"
                  ? "fed"
                  : "neutral"
            }
          >
            {animal.condition.replace("_", " ")}
          </Badge>
        </div>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-4 border-t border-border pt-4 sm:grid-cols-3">
          <div>
            <dt className="type-label">Species</dt>
            <dd className="mt-1 text-sm text-ink">{animal.species}</dd>
          </div>
          <div>
            <dt className="type-label">Age</dt>
            <dd className="mt-1 text-sm tabular-nums text-ink">{animal.age_months} months</dd>
          </div>
          <div>
            <dt className="type-label">Weight</dt>
            <dd className="mt-1 text-sm tabular-nums text-ink">{animal.weight_kg} kg</dd>
          </div>
          <div>
            <dt className="type-label">Enclosure</dt>
            <dd className="mt-1 text-sm text-ink">
              {enclosure?.name || "Unassigned"}
            </dd>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <dt className="type-label">Dietary notes</dt>
            <dd className="mt-1 text-sm text-ink">
              {animal.dietary_notes || "None recorded"}
            </dd>
          </div>
        </dl>
      </Card>

      <section className="grid gap-3">
        <h2 className="type-section-title">Feeding plan</h2>
        <Card className="bg-tinted-panel p-4">
          {recipe ? (
            <dl className="grid gap-4 sm:grid-cols-3">
              <div>
                <dt className="type-label">Assigned recipe</dt>
                <dd className="mt-1 text-sm font-medium text-ink">
                  {recipe.name}
                </dd>
              </div>
              <div>
                <dt className="type-label">Meals per day</dt>
                <dd className="mt-1 text-sm tabular-nums text-ink">
                  {recipe.meals_per_day}
                </dd>
              </div>
              <div>
                <dt className="type-label">Per-meal portion</dt>
                <dd className="mt-1 text-sm tabular-nums text-ink">
                  {portion === null ? "Not set" : `${portion} g`}
                  {animal.portion_override_g !== null &&
                  animal.portion_override_g !== undefined ? (
                    <span className="type-caption ml-1.5">manual</span>
                  ) : null}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-muted">
              No recipe is assigned to this animal.
            </p>
          )}
        </Card>
      </section>

      <PortionAdvisor
        animal={animal}
        currentRecipe={recipe}
        currentPortion={portion}
      />

      <section className="grid gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="type-section-title">Feeding history</h2>
          {!historyLoading && !historyError && (
            <span className="type-caption tabular-nums">
              {feedingLogs.length} {feedingLogs.length === 1 ? "entry" : "entries"}
            </span>
          )}
        </div>

        {historyLoading ? (
          <Card className="grid gap-3 p-5">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </Card>
        ) : historyError ? (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-card border border-attention/30 bg-attention-tint p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="text-sm text-ink">{historyError}</p>
            <Button variant="secondary" onClick={loadHistory}>
              Try again
            </Button>
          </div>
        ) : sortedLogs.length === 0 ? (
          <EmptyState
            title="No feeding history"
            description="Feeding records for this animal will appear here."
          />
        ) : (
          <ul className="grid gap-2">
            {sortedLogs.map((log) => (
              <li key={log.id}>
                <Card className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <div>
                    <p className="text-sm font-medium capitalize text-ink">
                      {log.session}
                    </p>
                    <p className="type-caption mt-1">
                      {formatDate(log.date)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm tabular-nums text-muted">
                      {log.portion_g} g
                    </span>
                    <Badge
                      dot
                      variant={log.status === "fed" ? "fed" : "attention"}
                    >
                      {log.status === "fed" ? "Fed" : "Skipped"}
                    </Badge>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
