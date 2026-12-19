"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { CountUp } from "@/components/ui/count-up";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { useFeeding } from "@/context/feeding-context";
import { durations, easing } from "@/lib/motion";

const sessionLabels = {
  morning: "Morning",
  afternoon: "Afternoon",
  evening: "Evening",
};

function formatToday(date) {
  if (!date) return "";
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

function StatCard({ label, children, href, detail }) {
  const content = (
    <Card
      className={`grid content-between gap-2 border-border bg-background/70 p-4 ${
        href
          ? "transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-soft"
          : ""
      }`}
    >
      <p className="type-label">{label}</p>
      <div>
        <div className="type-value">{children}</div>
        {detail && <p className="type-caption mt-1.5">{detail}</p>}
      </div>
    </Card>
  );

  return href ? (
    <Link
      href={href}
      className="block rounded-card focus-visible:outline-offset-4"
    >
      {content}
    </Link>
  ) : (
    content
  );
}

function ProgressBar({
  label,
  value,
  total,
  accent = false,
  reduceMotion = false,
}) {
  const safeTotal = Math.max(total, 1);
  const width = `${total ? Math.min((value / total) * 100, 100) : 0}%`;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeTotal}
      aria-valuenow={Math.min(value, safeTotal)}
      aria-valuetext={`${value} of ${total}`}
      className="h-1.5 overflow-hidden rounded-full bg-border/70"
    >
      <motion.div
        initial={reduceMotion ? false : { width: 0 }}
        animate={{ width }}
        transition={{
          duration: reduceMotion ? 0 : durations.entrance,
          ease: easing,
        }}
        className={`h-full rounded-full ${
          accent ? "bg-accent" : "bg-primary"
        }`}
      />
    </div>
  );
}

function Panel({ title, href, children }) {
  return (
    <Card className="grid min-w-0 content-start gap-3 bg-background/60 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
        <h2 className="type-section-title">{title}</h2>
        {href && (
          <Link
            href={href}
            className="inline-flex min-h-11 shrink-0 items-center rounded-control px-2 text-sm font-medium text-primary underline decoration-border underline-offset-4 transition-colors hover:decoration-primary"
          >
            View
          </Link>
        )}
      </div>
      {children}
    </Card>
  );
}

function TodayProgress({ sessions, animalCount, reduceMotion }) {
  const fedMeals = sessions.reduce((total, session) => total + session.fed, 0);
  const skippedMeals = sessions.reduce(
    (total, session) => total + session.skipped,
    0,
  );
  const pendingMeals = sessions.reduce(
    (total, session) => total + session.pending,
    0,
  );
  const totalMeals = animalCount * sessions.length;

  return (
    <Card className="grid gap-4 border-primary/15 bg-surface p-4 sm:grid-cols-[minmax(12rem,0.7fr)_minmax(0,1.3fr)] sm:items-center sm:p-5">
      <div>
        <p className="type-label">Today</p>
        <p className="mt-2 flex items-baseline gap-2">
          <span className="font-serif text-4xl leading-none tabular-nums text-ink">
            <CountUp value={fedMeals} />
          </span>
          <span className="text-sm tabular-nums text-muted">
            / {totalMeals} meals fed
          </span>
        </p>
        <p className="type-caption mt-2">
          {pendingMeals} pending · {skippedMeals} skipped across all sessions
        </p>
      </div>

      <div className="grid gap-3 border-t border-border pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
        <div className="grid grid-cols-3 gap-3">
          {sessions.map((session) => (
            <div className="grid gap-1" key={session.session}>
              <p className="type-label normal-case tracking-normal">
                {sessionLabels[session.session]}
              </p>
              <p className="text-xs tabular-nums text-muted">
                {session.fed} / {animalCount}
              </p>
            </div>
          ))}
        </div>
        <div className="flex h-2 overflow-hidden rounded-full bg-border/70">
          {sessions.map((session) => {
            const label = sessionLabels[session.session];
            const safeTotal = Math.max(animalCount, 1);
            const width = `${
              animalCount
                ? Math.min((session.fed / animalCount) * 100, 100)
                : 0
            }%`;

            return (
              <div
                key={session.session}
                role="progressbar"
                aria-label={`${label} meals fed`}
                aria-valuemin={0}
                aria-valuemax={safeTotal}
                aria-valuenow={Math.min(session.fed, safeTotal)}
                aria-valuetext={`${session.fed} of ${animalCount} meals fed`}
                className="h-full flex-1 border-r border-surface last:border-0"
              >
                <motion.div
                  initial={reduceMotion ? false : { width: 0 }}
                  animate={{ width }}
                  transition={{
                    duration: reduceMotion ? 0 : durations.entrance,
                    ease: easing,
                  }}
                  className="h-full rounded-r-full bg-primary"
                />
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div className="grid gap-4" aria-label="Loading dashboard">
      <Card className="grid gap-4 p-5 sm:grid-cols-2">
        <Skeleton className="h-16 w-40" />
        <Skeleton className="h-12 w-full" />
      </Card>
      <div className="grid grid-cols-3 gap-3">
        {[0, 1, 2].map((item) => (
          <Card key={item} className="grid gap-3 bg-background/70 p-4">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-7 w-12" />
          </Card>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {[0, 1, 2, 3].map((item) => (
          <Card key={item} className="grid gap-4 p-5">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-5/6" />
          </Card>
        ))}
      </div>
    </div>
  );
}

export function Dashboard() {
  const {
    animals,
    enclosures,
    recipes,
    todayFeedingLogs,
    todayTotals,
    loading,
    error,
    refetch,
    today,
  } = useFeeding();
  const reduceMotion = useReducedMotion();
  const animalIds = new Set(animals.map((animal) => animal.id));
  const recipeIds = new Set(recipes.map((recipe) => recipe.id));
  const skippedLogs = todayFeedingLogs.filter(
    (log) => log.status === "skipped" && animalIds.has(log.animal_id),
  );
  const skippedAnimalIds = new Set(
    skippedLogs.map((log) => log.animal_id),
  );
  const animalsWithoutRecipe = animals.filter(
    (animal) => !animal.recipe_id || !recipeIds.has(animal.recipe_id),
  );
  const animalById = new Map(animals.map((animal) => [animal.id, animal]));
  const enclosuresWithOccupancy = enclosures.map((enclosure) => {
    const occupancy = animals.filter(
      (animal) => animal.enclosure_id === enclosure.id,
    ).length;
    const ratio =
      Number(enclosure.capacity) > 0
        ? occupancy / Number(enclosure.capacity)
        : 0;
    return {
      ...enclosure,
      occupancy,
      ratio,
      nearCapacity: ratio > 0.9,
    };
  });
  const nearCapacityEnclosures = enclosuresWithOccupancy.filter(
    (enclosure) => enclosure.nearCapacity,
  );
  const recipeTotals = todayTotals.totalGramsRequiredPerRecipe.filter(
    (recipe) => recipe.animalCount > 0,
  );
  const totalDailyGrams = recipeTotals.reduce(
    (total, recipe) => total + recipe.totalGrams,
    0,
  );
  const hasData =
    animals.length > 0 || recipes.length > 0 || enclosures.length > 0;
  const feedSessionHref = (session) =>
    `/feeding?session=${encodeURIComponent(session)}`;

  return (
    <section className="grid gap-5">
      <PageHeader
        title="Dashboard"
        description="Today's feeding and shelter workload."
        eyebrow="Daily operations"
        meta={formatToday(today)}
        actions={
          <Link
            href="/feeding"
            className="inline-flex min-h-11 items-center rounded-control border border-primary bg-primary px-4 text-sm font-medium text-surface transition-colors hover:bg-primary/90 focus-visible:outline-offset-2"
          >
            Open feeding
          </Link>
        }
      />

      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-card border border-accent/30 bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm text-accent">{error}</p>
          <button
            type="button"
            onClick={refetch}
            className="inline-flex min-h-11 w-fit items-center rounded-control border border-border px-4 text-sm font-medium text-ink transition-colors hover:border-primary/40 hover:bg-primary/5 focus-visible:outline-offset-2"
          >
            Try again
          </button>
        </div>
      )}

      {loading ? (
        <DashboardSkeleton />
      ) : error && !hasData ? (
        <EmptyState
          title="Dashboard data is unavailable"
          description="Check the connection and try loading the shelter records again."
          action={
            <button
              type="button"
              onClick={refetch}
              className="inline-flex min-h-11 items-center rounded-control border border-border px-4 text-sm font-medium text-ink transition-colors hover:border-primary/40 hover:bg-primary/5 focus-visible:outline-offset-2"
            >
              Try again
            </button>
          }
        />
      ) : (
        <>
          <TodayProgress
            sessions={todayTotals.sessions}
            animalCount={animals.length}
            reduceMotion={reduceMotion}
          />

          <motion.div
            initial={reduceMotion ? false : "hidden"}
            animate="visible"
            variants={{
              hidden: {},
              visible: {
                transition: { staggerChildren: reduceMotion ? 0 : 0.07 },
              },
            }}
            className="grid grid-cols-1 gap-3 sm:grid-cols-3"
          >
            {[
              {
                label: "Animals in care",
                value: animals.length,
                detail: "Current roster",
              },
              {
                label: "Skipped today",
                value: skippedAnimalIds.size,
                detail: "Animals with a skipped entry",
                href: "/feeding",
              },
              {
                label: "No recipe",
                value: animalsWithoutRecipe.length,
                detail: "Need a meal assignment",
                href: "/animals",
              },
            ].map((stat) => (
              <motion.div
                key={stat.label}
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
              >
                <StatCard
                  label={stat.label}
                  detail={stat.detail}
                  href={stat.href}
                >
                  {typeof stat.value === "number" ? (
                    <CountUp value={stat.value} />
                  ) : (
                    stat.value
                  )}
                </StatCard>
              </motion.div>
            ))}
          </motion.div>

          {!animals.length && !enclosures.length && !recipes.length ? (
            <EmptyState
              title="No shelter records yet"
              description="Add animals, enclosures, and recipes to see today's feeding work here."
              action={
                <Link
                  href="/animals"
                  className="inline-flex min-h-11 items-center rounded-control border border-border bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-primary/40 hover:bg-primary/5"
                >
                  Open animals
                </Link>
              }
            />
          ) : (
            <div className="grid min-w-0 gap-4 lg:grid-cols-2">
              <Panel title="Today's feeding" href="/feeding">
                {animals.length === 0 ? (
                  <p className="text-sm text-muted">
                    Add animals before recording meals.
                  </p>
                ) : (
                  <ul className="grid gap-4">
                    {todayTotals.sessions.map((session) => {
                      const sessionLogs = todayFeedingLogs.filter(
                        (log) => log.session === session.session,
                      );
                      const fed = sessionLogs.filter(
                        (log) =>
                          log.status === "fed" &&
                          animalIds.has(log.animal_id),
                      ).length;
                      return (
                        <li key={session.session}>
                          <Link
                            href={feedSessionHref(session.session)}
                            className="grid min-h-11 gap-2 rounded-control focus-visible:outline-offset-2"
                          >
                            <span className="flex items-center justify-between gap-3 text-sm">
                              <span className="font-medium text-ink">
                                {sessionLabels[session.session]}
                              </span>
                              <span className="tabular-nums text-muted">
                                <CountUp value={fed} /> of {animals.length} fed
                              </span>
                            </span>
                            <ProgressBar
                              label={`${sessionLabels[session.session]} feeding progress`}
                              value={fed}
                              total={animals.length}
                              reduceMotion={reduceMotion}
                            />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </Panel>

              <Panel title="Kitchen today" href="/planner">
                {recipeTotals.length === 0 ? (
                  <p className="text-sm text-muted">
                    No recipe batches to prepare. Assign recipes to animals to
                    calculate amounts.
                  </p>
                ) : (
                  <>
                    <ul className="grid gap-3">
                      {recipeTotals.map((recipe) => (
                        <li
                          key={recipe.recipeId}
                          className="flex min-h-11 items-center justify-between gap-4"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-ink">
                              {recipe.recipeName}
                            </p>
                            <p className="mt-1 text-xs text-muted">
                              {recipe.animalCount}{" "}
                              {recipe.animalCount === 1 ? "animal" : "animals"}
                            </p>
                          </div>
                          <p className="shrink-0 text-sm font-medium tabular-nums text-ink">
                            <CountUp
                              value={recipe.totalGrams / 1000}
                              decimals={2}
                              suffix=" kg"
                            />
                          </p>
                        </li>
                      ))}
                    </ul>
                    <div className="flex items-center justify-between gap-3 border-t border-border pt-3 text-sm">
                      <span className="font-medium text-ink">Daily total</span>
                      <span className="font-medium tabular-nums text-ink">
                        <CountUp
                          value={totalDailyGrams / 1000}
                          decimals={2}
                          suffix=" kg"
                        />
                      </span>
                    </div>
                  </>
                )}
              </Panel>

              <Panel title="Enclosure occupancy" href="/enclosures">
                {enclosuresWithOccupancy.length === 0 ? (
                  <p className="text-sm text-muted">
                    No enclosures recorded.
                  </p>
                ) : (
                  <ul className="grid gap-4">
                    {enclosuresWithOccupancy.map((enclosure) => (
                      <li key={enclosure.id}>
                        <Link
                          href="/enclosures"
                          className="grid min-h-11 gap-2 rounded-control focus-visible:outline-offset-2"
                        >
                          <span className="flex items-center justify-between gap-3 text-sm">
                            <span className="min-w-0 truncate font-medium text-ink">
                              {enclosure.name}
                            </span>
                            <span className="shrink-0 tabular-nums text-muted">
                              {enclosure.occupancy} / {enclosure.capacity}
                            </span>
                          </span>
                          <ProgressBar
                            label={`${enclosure.name} capacity`}
                            value={enclosure.occupancy}
                            total={Number(enclosure.capacity)}
                            accent={enclosure.nearCapacity}
                            reduceMotion={reduceMotion}
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>

              <Panel title="Needs attention">
                {animalsWithoutRecipe.length === 0 &&
                skippedLogs.length === 0 &&
                nearCapacityEnclosures.length === 0 ? (
                  <p className="text-sm text-muted">
                    Nothing needs attention right now.
                  </p>
                ) : (
                  <div className="grid gap-4">
                    {animalsWithoutRecipe.length > 0 && (
                      <section className="grid gap-2">
                        <h3 className="text-xs font-medium uppercase tracking-wide text-muted">
                          No recipe assigned
                        </h3>
                        <ul className="grid gap-1">
                          {animalsWithoutRecipe.map((animal) => (
                            <li key={animal.id}>
                              <Link
                                href={`/animals/${animal.id}`}
                                className="flex min-h-11 items-center justify-between gap-3 rounded-control text-sm focus-visible:outline-offset-2"
                              >
                                <span className="font-medium text-ink">
                                  {animal.name}
                                </span>
                                <span className="text-xs text-muted">
                                  {animal.tag}
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </section>
                    )}

                    {skippedLogs.length > 0 && (
                      <section className="grid gap-2">
                        <h3 className="text-xs font-medium uppercase tracking-wide text-muted">
                          Skipped today
                        </h3>
                        <ul className="grid gap-2">
                          {skippedLogs.map((log) => {
                            const animal = animalById.get(log.animal_id);
                            if (!animal) return null;
                            return (
                              <li
                                key={log.id}
                                className="grid gap-1 rounded-control bg-background px-3 py-2"
                              >
                                <Link
                                  href={`/animals/${animal.id}`}
                                  className="flex min-h-11 items-center justify-between gap-3 rounded-control text-sm focus-visible:outline-offset-2"
                                >
                                  <span className="font-medium text-ink">
                                    {animal.name}
                                  </span>
                                  <span className="text-xs capitalize text-muted">
                                    {sessionLabels[log.session] || log.session}
                                  </span>
                                </Link>
                                <p className="text-xs leading-5 text-muted">
                                  {log.skip_reason || "No reason recorded."}
                                </p>
                              </li>
                            );
                          })}
                        </ul>
                      </section>
                    )}

                    {nearCapacityEnclosures.length > 0 && (
                      <section className="grid gap-2">
                        <h3 className="text-xs font-medium uppercase tracking-wide text-muted">
                          Near capacity
                        </h3>
                        <ul className="grid gap-1">
                          {nearCapacityEnclosures.map((enclosure) => (
                            <li key={enclosure.id}>
                              <Link
                                href="/enclosures"
                                className="flex min-h-11 items-center justify-between gap-3 rounded-control text-sm focus-visible:outline-offset-2"
                              >
                                <span className="font-medium text-ink">
                                  {enclosure.name}
                                </span>
                                <span className="shrink-0 text-muted">
                                  {enclosure.occupancy} / {enclosure.capacity}
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </section>
                    )}
                  </div>
                )}
              </Panel>
            </div>
          )}
        </>
      )}
    </section>
  );
}
