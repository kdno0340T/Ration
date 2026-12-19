"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { EnclosureForm } from "@/components/features/enclosure-form";
import { useFeeding } from "@/context/feeding-context";
import { useToast } from "@/context/toast-context";
import { durations, easing } from "@/lib/motion";

export function EnclosureGrid() {
  const {
    enclosures,
    animals,
    loading,
    error,
    refetch,
    deleteEnclosure,
  } = useFeeding();
  const { showToast } = useToast();
  const reduceMotion = useReducedMotion();
  const [formOpen, setFormOpen] = useState(false);
  const [selectedEnclosure, setSelectedEnclosure] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [enclosureToDelete, setEnclosureToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  function openCreateForm() {
    setSelectedEnclosure(null);
    setFormOpen(true);
  }

  function openEditForm(enclosure) {
    setSelectedEnclosure(enclosure);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setSelectedEnclosure(null);
  }

  async function confirmDelete() {
    if (!enclosureToDelete) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteEnclosure(enclosureToDelete.id);
      showToast(`${enclosureToDelete.name} removed.`);
      setEnclosureToDelete(null);
    } catch (deleteFailure) {
      const message =
        deleteFailure instanceof Error
          ? deleteFailure.message
          : "Could not remove this enclosure.";
      setDeleteError(message);
      showToast(message, "error");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="grid gap-5">
      <PageHeader
        title="Enclosures"
        description="Manage the spaces where animals are housed."
        eyebrow="Shelter records"
        actions={<Button onClick={openCreateForm}>Add enclosure</Button>}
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
              <Skeleton className="h-2 w-full" />
            </Card>
          ))}
        </div>
      ) : error && enclosures.length === 0 ? null : enclosures.length === 0 ? (
        <EmptyState
          title="No enclosures recorded"
          description="Add an enclosure to track its capacity and the animals housed there."
          action={<Button onClick={openCreateForm}>Add enclosure</Button>}
        />
      ) : (
        <motion.ul
          initial={reduceMotion ? false : "hidden"}
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.08 } },
          }}
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          <AnimatePresence initial={false}>
            {enclosures.map((enclosure) => {
              const residents = animals.filter(
                (animal) => animal.enclosure_id === enclosure.id,
              );
              const occupancy = residents.length;
              const ratio =
                Number(enclosure.capacity) > 0
                  ? occupancy / Number(enclosure.capacity)
                  : 0;
              const isOverCapacity = occupancy > Number(enclosure.capacity);
              const isNearCapacity = ratio > 0.9;
              const expanded = expandedId === enclosure.id;

              return (
                <motion.li
                  key={enclosure.id}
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
                  <Card className="h-full overflow-hidden transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-soft motion-reduce:hover:translate-y-0">
                    <div className="grid gap-3 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <button
                            type="button"
                            aria-expanded={expanded}
                            aria-controls={`enclosure-residents-${enclosure.id}`}
                            onClick={() =>
                              setExpandedId(expanded ? null : enclosure.id)
                            }
                            className="min-h-11 rounded-sm text-left font-serif text-xl text-ink transition-colors hover:text-primary"
                          >
                            {enclosure.name}
                          </button>
                          <p className="type-caption mt-1">
                            {enclosure.notes || "No notes recorded"}
                          </p>
                        </div>
                        {isOverCapacity && (
                          <Badge variant="attention">Over capacity</Badge>
                        )}
                      </div>

                      <div className="grid gap-2">
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <span className="text-muted">Occupancy</span>
                          <span
                            className={
                              isOverCapacity
                                ? "text-right font-medium tabular-nums text-attention"
                                : "text-right tabular-nums text-ink"
                            }
                          >
                            {occupancy} / {enclosure.capacity}
                            {isOverCapacity
                              ? ` · ${occupancy - enclosure.capacity} over capacity`
                              : ""}
                          </span>
                        </div>
                        <div
                          role="progressbar"
                          aria-label={`${enclosure.name} occupancy`}
                          aria-valuemin={0}
                          aria-valuemax={Number(enclosure.capacity)}
                          aria-valuenow={Math.min(
                            occupancy,
                            Number(enclosure.capacity),
                          )}
                          aria-valuetext={`${occupancy} of ${enclosure.capacity} spaces occupied`}
                          className="h-1.5 overflow-hidden rounded-full bg-border/70"
                        >
                          <motion.div
                            initial={reduceMotion ? false : { width: 0 }}
                            animate={{ width: `${Math.min(ratio * 100, 100)}%` }}
                            transition={{
                              duration: reduceMotion ? 0 : durations.entrance,
                              ease: easing,
                            }}
                            className={`h-full rounded-full ${
                              isNearCapacity ? "bg-attention" : "bg-primary"
                            }`}
                          />
                        </div>
                        {isNearCapacity && !isOverCapacity && (
                          <p className="text-xs text-attention">
                            Near capacity
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2 border-t border-border pt-3">
                        <Button
                          variant="secondary"
                          onClick={() => openEditForm(enclosure)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          disabled={occupancy > 0}
                          aria-describedby={
                            occupancy > 0
                              ? `enclosure-delete-note-${enclosure.id}`
                              : undefined
                          }
                          onClick={() => {
                            setDeleteError("");
                            setEnclosureToDelete(enclosure);
                          }}
                        >
                          Remove
                        </Button>
                      </div>
                      {occupancy > 0 && (
                        <p
                          id={`enclosure-delete-note-${enclosure.id}`}
                          className="text-xs text-muted"
                        >
                          Move {occupancy === 1 ? "this animal" : "all animals"}{" "}
                          before removing the enclosure.
                        </p>
                      )}
                    </div>

                    <AnimatePresence initial={false}>
                      {expanded && (
                        <motion.div
                          id={`enclosure-residents-${enclosure.id}`}
                          initial={
                            reduceMotion
                              ? { opacity: 0 }
                              : { opacity: 0, height: 0 }
                          }
                          animate={{ opacity: 1, height: "auto" }}
                          exit={
                            reduceMotion
                              ? { opacity: 0 }
                              : { opacity: 0, height: 0 }
                          }
                          transition={{
                            duration: reduceMotion ? 0 : durations.micro,
                            ease: easing,
                          }}
                          className="overflow-hidden border-t border-border bg-tinted-panel px-5 py-4"
                        >
                          <h3 className="text-xs font-medium uppercase tracking-wide text-muted">
                            Animals housed here
                          </h3>
                          {residents.length === 0 ? (
                            <p className="mt-3 text-sm text-muted">
                              No animals assigned.
                            </p>
                          ) : (
                            <ul className="mt-2 divide-y divide-border">
                              {residents.map((animal) => (
                                <li key={animal.id}>
                                  <Link
                                    href={`/animals/${animal.id}`}
                                    className="flex min-h-11 items-center justify-between gap-3 text-sm text-ink transition-colors hover:text-primary"
                                  >
                                    <span>{animal.name}</span>
                                    <span className="text-xs text-muted">
                                      {animal.tag}
                                    </span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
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
        title={selectedEnclosure ? "Edit enclosure" : "Add enclosure"}
        description="Set a name, capacity, and any useful notes."
      >
        {formOpen && (
          <EnclosureForm
            key={selectedEnclosure?.id || "new-enclosure"}
            enclosure={selectedEnclosure}
            onSaved={closeForm}
            onCancel={closeForm}
          />
        )}
      </Modal>

      <Modal
        open={Boolean(enclosureToDelete)}
        onClose={() => {
          if (!deleting) setEnclosureToDelete(null);
        }}
        title="Remove enclosure?"
        description={
          enclosureToDelete
            ? `This removes ${enclosureToDelete.name} from the enclosure list. This action cannot be undone.`
            : undefined
        }
      >
        {enclosureToDelete && (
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
                onClick={() => setEnclosureToDelete(null)}
                disabled={deleting}
              >
                Keep enclosure
              </Button>
              <Button
                onClick={confirmDelete}
                loading={deleting}
                disabled={deleting}
              >
                Remove enclosure
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
