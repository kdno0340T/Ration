"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CountUp } from "@/components/ui/count-up";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { useFeeding } from "@/context/feeding-context";
import { useToast } from "@/context/toast-context";
import {
  feedingSessions as sessions,
  getClosestFeedingSession,
} from "@/lib/feeding-sessions";
import { durations, easing } from "@/lib/motion";

function getStatusLabel(status) {
  if (status === "fed") return "Fed";
  if (status === "skipped") return "Skipped";
  return "Pending";
}

export function FeedingBoard() {
  const {
    animals,
    enclosures,
    recipes,
    todayFeedingLogs,
    getAnimalPortion,
    markFed,
    markSkipped,
    loading,
    error,
    refetch,
  } = useFeeding();
  const { showToast } = useToast();
  const reduceMotion = useReducedMotion();
  const [activeSession, setActiveSession] = useState("morning");
  const [skipAnimalId, setSkipAnimalId] = useState(null);
  const [skipReason, setSkipReason] = useState("");
  const [savingAnimalIds, setSavingAnimalIds] = useState(() => new Set());
  const [savingEnclosureAnimalIds, setSavingEnclosureAnimalIds] = useState(
    () => new Set(),
  );
  const [enclosureToComplete, setEnclosureToComplete] = useState(null);
  const [savingEnclosure, setSavingEnclosure] = useState(false);
  const [recentlyFedAnimalIds, setRecentlyFedAnimalIds] = useState(
    () => new Set(),
  );
  const fedHighlightTimeouts = useRef(new Map());

  useEffect(() => {
    const requestedSession = new URLSearchParams(
      window.location.search,
    ).get("session");
    const timer = window.setTimeout(
      () =>
        setActiveSession(
          sessions.some((session) => session.id === requestedSession)
            ? requestedSession
            : getClosestFeedingSession(),
        ),
      0,
    );
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(
    () => () => {
      fedHighlightTimeouts.current.forEach((timeout) =>
        window.clearTimeout(timeout),
      );
      fedHighlightTimeouts.current.clear();
    },
    [],
  );

  const logsForSession = useMemo(
    () =>
      todayFeedingLogs.filter((log) => log.session === activeSession),
    [activeSession, todayFeedingLogs],
  );
  const fedCount = logsForSession.filter((log) => log.status === "fed").length;
  const skippedCount = logsForSession.filter(
    (log) => log.status === "skipped",
  ).length;
  const completedCount = fedCount + skippedCount;
  const pendingCount = Math.max(animals.length - completedCount, 0);

  const enclosureGroups = useMemo(() => {
    const groups = new Map();
    animals.forEach((animal) => {
      const enclosure = enclosures.find(
        (entry) => entry.id === animal.enclosure_id,
      );
      const groupId = enclosure?.id || "unassigned";
      if (!groups.has(groupId)) {
        groups.set(groupId, {
          id: groupId,
          name: enclosure?.name || "Unassigned enclosure",
          animals: [],
        });
      }

      const log = logsForSession.find(
        (entry) => entry.animal_id === animal.id,
      );
      const recipe = recipes.find((entry) => entry.id === animal.recipe_id);
      groups.get(groupId).animals.push({
        animal,
        log,
        recipe,
        portion: recipe ? getAnimalPortion(animal) : null,
      });
    });

    return [...groups.values()]
      .sort((first, second) => first.name.localeCompare(second.name))
      .map((group) => ({
        ...group,
        animals: group.animals.sort((first, second) => {
          const firstPending = first.log ? 1 : 0;
          const secondPending = second.log ? 1 : 0;
          return (
            firstPending - secondPending ||
            first.animal.name.localeCompare(second.animal.name)
          );
        }),
      }));
  }, [animals, enclosures, getAnimalPortion, logsForSession, recipes]);

  function setAnimalSaving(animalId, isSaving) {
    setSavingAnimalIds((current) => {
      const next = new Set(current);
      if (isSaving) next.add(animalId);
      else next.delete(animalId);
      return next;
    });
  }

  function brieflyHighlightFedRow(animalId) {
    if (reduceMotion) return;
    const currentTimeout = fedHighlightTimeouts.current.get(animalId);
    if (currentTimeout) window.clearTimeout(currentTimeout);

    setRecentlyFedAnimalIds((current) => new Set(current).add(animalId));
    const timeout = window.setTimeout(() => {
      setRecentlyFedAnimalIds((current) => {
        const next = new Set(current);
        next.delete(animalId);
        return next;
      });
      fedHighlightTimeouts.current.delete(animalId);
    }, 150);
    fedHighlightTimeouts.current.set(animalId, timeout);
  }

  async function handleMarkFed(animal, portion) {
    if (!animal.recipe_id || portion === null) {
      showToast("Assign a recipe before marking this animal fed.", "error");
      return;
    }

    setAnimalSaving(animal.id, true);
    try {
      await markFed(animal.id, activeSession);
      brieflyHighlightFedRow(animal.id);
      setSkipAnimalId(null);
      showToast(`${animal.name} marked fed.`);
    } catch (actionError) {
      showToast(
        actionError instanceof Error
          ? actionError.message
          : `Could not mark ${animal.name} fed.`,
        "error",
      );
    } finally {
      setAnimalSaving(animal.id, false);
    }
  }

  async function handleMarkSkipped(animal) {
    setAnimalSaving(animal.id, true);
    try {
      await markSkipped(animal.id, activeSession, skipReason);
      setSkipAnimalId(null);
      setSkipReason("");
      showToast(`${animal.name} marked skipped.`);
    } catch (actionError) {
      showToast(
        actionError instanceof Error
          ? actionError.message
          : `Could not mark ${animal.name} skipped.`,
        "error",
      );
    } finally {
      setAnimalSaving(animal.id, false);
    }
  }

  function openSkipReason(animal, currentLog) {
    setSkipAnimalId(animal.id);
    setSkipReason(currentLog?.skip_reason || "");
  }

  function getPendingFeedableAnimals(group) {
    return group.animals
      .filter(
        ({ animal, log, recipe, portion }) =>
          !log && recipe && portion !== null && portion > 0,
      )
      .map(({ animal }) => animal);
  }

  async function confirmEnclosureFed() {
    if (!enclosureToComplete) return;
    const pendingAnimals = getPendingFeedableAnimals(enclosureToComplete);
    const pendingIds = new Set(pendingAnimals.map((animal) => animal.id));
    setSavingEnclosureAnimalIds(pendingIds);
    setSavingEnclosure(true);

    try {
      const results = await Promise.allSettled(
        pendingAnimals.map((animal) => markFed(animal.id, activeSession)),
      );
      const failedCount = results.filter(
        (result) => result.status === "rejected",
      ).length;
      results.forEach((result, index) => {
        if (result.status === "fulfilled") {
          brieflyHighlightFedRow(pendingAnimals[index].id);
        }
      });

      if (failedCount > 0) {
        const message = `${failedCount} animal${failedCount === 1 ? "" : "s"} could not be marked fed.`;
        showToast(message, "error");
      } else {
        showToast(
          `${pendingAnimals.length} animals in ${enclosureToComplete.name} marked fed.`,
        );
        setEnclosureToComplete(null);
      }
    } finally {
      setSavingEnclosureAnimalIds(new Set());
      setSavingEnclosure(false);
    }
  }

  return (
    <section className="grid gap-5">
      <Card className="grid gap-4 bg-surface p-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="type-label">
              {sessions.find((session) => session.id === activeSession)?.label}{" "}
              session
            </p>
            <p className="mt-1 text-2xl font-medium tabular-nums text-ink">
              <CountUp value={fedCount} /> of {animals.length} fed
            </p>
            {skippedCount > 0 && (
              <p className="mt-1 text-sm text-muted">
                {skippedCount} skipped · {pendingCount} pending
              </p>
            )}
          </div>
          <span className="type-caption tabular-nums">
            {pendingCount} pending
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Feeding session progress"
          aria-valuemin={0}
          aria-valuemax={animals.length || 1}
          aria-valuenow={Math.min(completedCount, animals.length)}
          aria-valuetext={`${fedCount} fed, ${skippedCount} skipped, ${pendingCount} pending`}
          className="h-1.5 overflow-hidden rounded-full bg-border/70"
        >
          <motion.div
            initial={reduceMotion ? false : { width: 0 }}
            animate={{
              width: `${animals.length ? (completedCount / animals.length) * 100 : 0}%`,
            }}
            transition={{
              duration: reduceMotion ? 0 : durations.entrance,
              ease: easing,
            }}
            className="h-full rounded-full bg-fed"
          />
        </div>
      </Card>

      <div role="tablist" aria-label="Feeding session"       className="flex border-b border-border">
        {sessions.map((session) => (
          <button
            key={session.id}
            id={`feeding-tab-${session.id}`}
            type="button"
            role="tab"
            aria-selected={activeSession === session.id}
            aria-controls={`feeding-panel-${session.id}`}
            onClick={() => {
              setActiveSession(session.id);
              setSkipAnimalId(null);
            }}
            className={`relative flex min-h-12 flex-1 items-center justify-center px-3 text-sm font-medium transition-colors ${
              activeSession === session.id
                ? "text-primary"
                : "text-muted hover:text-ink"
            }`}
          >
            {session.label}
            {activeSession === session.id && (
              <motion.span
                layoutId="feeding-session-underline"
                aria-hidden="true"
                className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-primary"
                transition={{
                  duration: reduceMotion ? 0 : durations.micro,
                  ease: easing,
                }}
              />
            )}
          </button>
        ))}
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
        <div className="grid gap-4" aria-label="Loading feeding board">
          {[0, 1, 2].map((item) => (
            <Card key={item} className="grid gap-3 p-5">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </Card>
          ))}
        </div>
      ) : error && animals.length === 0 ? null : animals.length === 0 ? (
        <EmptyState
          title="No animals to feed"
          description="Add animals to the roster before planning a feeding session."
          action={
            <Link
              href="/animals"
              className="inline-flex min-h-11 items-center rounded-control border border-border bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-primary/40 hover:bg-tinted-panel"
            >
              Open animals
            </Link>
          }
        />
      ) : (
        <motion.div
          id={`feeding-panel-${activeSession}`}
          role="tabpanel"
          aria-labelledby={`feeding-tab-${activeSession}`}
          initial={reduceMotion ? false : "hidden"}
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.07 } },
          }}
          className="grid gap-4"
        >
          <AnimatePresence initial={false}>
            {enclosureGroups.map((group) => {
              const pendingFeedable = getPendingFeedableAnimals(group);
              const groupPending = group.animals.filter(
                ({ log }) => !log,
              ).length;

              return (
                <motion.section
                  key={group.id}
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
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={{ duration: reduceMotion ? 0 : durations.micro, ease: easing }}
                >
                  <Card className="overflow-hidden">
                    <header className="flex flex-col gap-2 border-b border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                      <div>
                        <h2 className="font-serif text-xl text-ink">
                          {group.name}
                        </h2>
                        <p className="type-caption mt-1">
                          {groupPending} pending · {group.animals.length}{" "}
                          {group.animals.length === 1 ? "animal" : "animals"}
                        </p>
                      </div>
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={pendingFeedable.length === 0}
                        onClick={() => setEnclosureToComplete(group)}
                      >
                        Mark whole enclosure fed
                      </Button>
                    </header>

                    <motion.ul layout className="divide-y divide-border">
                      <AnimatePresence initial={false}>
                        {group.animals.map(
                          ({ animal, log, recipe, portion }) => {
                            const isSaving =
                              savingAnimalIds.has(animal.id) ||
                              savingEnclosureAnimalIds.has(animal.id);
                            const isEditingSkip = skipAnimalId === animal.id;
                            const canMarkFed =
                              Boolean(recipe) &&
                              portion !== null &&
                              portion > 0;

                            return (
                              <motion.li
                                key={animal.id}
                                layout
                                initial={
                                  reduceMotion
                                    ? { opacity: 0 }
                                    : { opacity: 0, y: 10 }
                                }
                                animate={{ opacity: 1, y: 0 }}
                                exit={
                                  reduceMotion
                                    ? { opacity: 0 }
                                    : { opacity: 0, y: -4 }
                                }
                                transition={{
                                  duration: reduceMotion ? 0 : durations.micro,
                                  ease: easing,
                                }}
                                className={`grid gap-3 p-4 transition-colors duration-150 motion-reduce:transition-none sm:px-5 ${
                                  recentlyFedAnimalIds.has(animal.id)
                                    ? "bg-fed-tint"
                                    : ""
                                }`}
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="min-w-0">
                                    <Link
                                      href={`/animals/${animal.id}`}
                                      className="inline-flex min-h-11 items-center font-medium text-ink underline decoration-border underline-offset-4 transition-colors hover:text-primary hover:decoration-primary"
                                    >
                                      {animal.name}
                                    </Link>
                                    <p className="mt-1 font-mono text-xs text-muted">
                                      {animal.tag}
                                    </p>
                                  </div>
                                  <Badge
                                    dot
                                    variant={
                                      log?.status === "fed"
                                        ? "fed"
                                        : log?.status === "skipped"
                                          ? "attention"
                                          : "pending"
                                    }
                                  >
                                    {getStatusLabel(log?.status)}
                                  </Badge>
                                </div>

                                <div className="grid gap-1 text-sm sm:grid-cols-3 sm:gap-3">
                                  <p className="min-w-0 text-muted">
                                    {recipe ? (
                                      recipe.name
                                    ) : (
                                      <Link
                                        href={`/animals/${animal.id}`}
                                        className="inline-flex min-h-11 items-center font-medium text-primary underline decoration-border underline-offset-4 hover:decoration-primary"
                                      >
                                        Assign a recipe to set a portion
                                      </Link>
                                    )}
                                  </p>
                                  <p className="text-sm tabular-nums text-ink sm:text-right">
                                    {recipe
                                      ? portion === null
                                        ? "Portion not set"
                                        : `${portion} g`
                                      : "Portion not available"}
                                  </p>
                                  {log?.status === "skipped" &&
                                    log.skip_reason && (
                                      <p className="text-muted">
                                        Reason: {log.skip_reason}
                                      </p>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-2 sm:flex">
                                  <Button
                                    size="lg"
                                    className="w-full sm:w-auto"
                                    variant={
                                      log?.status === "fed"
                                        ? "fed"
                                        : "secondary"
                                    }
                                    aria-pressed={log?.status === "fed"}
                                    disabled={isSaving || !canMarkFed}
                                    loading={isSaving && log?.status !== "fed"}
                                    onClick={() =>
                                      handleMarkFed(animal, portion)
                                    }
                                  >
                                    Fed
                                  </Button>
                                  <Button
                                    size="lg"
                                    className="w-full sm:w-auto"
                                    variant={
                                      log?.status === "skipped"
                                        ? "attention"
                                        : "secondary"
                                    }
                                    aria-pressed={log?.status === "skipped"}
                                    disabled={isSaving}
                                    onClick={() =>
                                      openSkipReason(animal, log)
                                    }
                                  >
                                    Skipped
                                  </Button>
                                </div>

                                <AnimatePresence initial={false}>
                                  {isEditingSkip && (
                                    <motion.form
                                      initial={
                                        reduceMotion
                                          ? { opacity: 0 }
                                          : { opacity: 0, y: 6 }
                                      }
                                      animate={{ opacity: 1, y: 0 }}
                                      exit={
                                        reduceMotion
                                          ? { opacity: 0 }
                                          : { opacity: 0, y: -4 }
                                      }
                                      transition={{
                                        duration: reduceMotion ? 0 : durations.micro,
                                        ease: easing,
                                      }}
                                      className="grid gap-3 rounded-card border border-border bg-tinted-panel p-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-end"
                                      onSubmit={(event) => {
                                        event.preventDefault();
                                        void handleMarkSkipped(animal);
                                      }}
                                    >
                                      <Input
                                        label="Reason (optional)"
                                        value={skipReason}
                                        onChange={(event) =>
                                          setSkipReason(
                                            event.target.value.slice(0, 200),
                                          )
                                        }
                                        maxLength={200}
                                        placeholder="For example, not eating"
                                      />
                                      <Button
                                        type="submit"
                                        size="sm"
                                        loading={isSaving}
                                        disabled={isSaving}
                                      >
                                        Save skipped
                                      </Button>
                                      <Button
                                        type="button"
                                        size="sm"
                                        variant="ghost"
                                        disabled={isSaving}
                                        onClick={() => {
                                          setSkipAnimalId(null);
                                          setSkipReason("");
                                        }}
                                      >
                                        Cancel
                                      </Button>
                                    </motion.form>
                                  )}
                                </AnimatePresence>
                              </motion.li>
                            );
                          },
                        )}
                      </AnimatePresence>
                    </motion.ul>
                  </Card>
                </motion.section>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}

      <Modal
        open={Boolean(enclosureToComplete)}
        onClose={() => {
          if (!savingEnclosure) setEnclosureToComplete(null);
        }}
        title="Mark enclosure fed?"
        description={
          enclosureToComplete
            ? `Mark ${getPendingFeedableAnimals(enclosureToComplete).length} pending animals in ${enclosureToComplete.name} as fed for the ${sessions.find((session) => session.id === activeSession)?.label.toLowerCase()} session. Animals without a recipe stay pending.`
            : undefined
        }
      >
        {enclosureToComplete && (
          <div className="flex flex-col-reverse justify-end gap-2 sm:flex-row">
            <Button
              variant="secondary"
              disabled={savingEnclosure}
              onClick={() => setEnclosureToComplete(null)}
            >
              Cancel
            </Button>
            <Button
              loading={savingEnclosure}
              disabled={savingEnclosure}
              onClick={confirmEnclosureFed}
            >
              Mark as fed
            </Button>
          </div>
        )}
      </Modal>
    </section>
  );
}
