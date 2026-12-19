"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useFeeding } from "@/context/feeding-context";
import { useToast } from "@/context/toast-context";

function getInitialValues(enclosure) {
  return {
    name: enclosure?.name ?? "",
    capacity: enclosure ? String(enclosure.capacity) : "",
    notes: enclosure?.notes ?? "",
  };
}

export function EnclosureForm({ enclosure, onSaved, onCancel }) {
  const { enclosures, addEnclosure, updateEnclosure } = useFeeding();
  const { showToast } = useToast();
  const [values, setValues] = useState(() => getInitialValues(enclosure));
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: undefined }));
  }

  function validate() {
    const errors = {};
    if (!values.name.trim()) {
      errors.name = "Enter an enclosure name.";
    } else if (
      enclosures.some(
        (entry) =>
          entry.id !== enclosure?.id &&
          entry.name.trim().toLocaleLowerCase() ===
            values.name.trim().toLocaleLowerCase(),
      )
    ) {
      errors.name = "This enclosure name is already in use.";
    }

    if (
      values.capacity === "" ||
      !Number.isInteger(Number(values.capacity)) ||
      Number(values.capacity) < 1
    ) {
      errors.capacity = "Capacity must be a whole number greater than zero.";
    }
    return errors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const errors = validate();
    setFieldErrors(errors);
    setFormError("");
    if (Object.keys(errors).length > 0) return;

    const enclosureData = {
      name: values.name.trim(),
      capacity: Number(values.capacity),
      notes: values.notes.trim() || null,
    };

    setSubmitting(true);
    try {
      if (enclosure) {
        await updateEnclosure(enclosure.id, enclosureData);
        showToast(`${enclosureData.name} updated.`);
      } else {
        await addEnclosure(enclosureData);
        showToast(`${enclosureData.name} added.`);
      }
      onSaved();
    } catch (saveError) {
      const message =
        saveError instanceof Error
          ? saveError.message
          : "Could not save this enclosure.";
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
      <p className="type-label border-b border-border pb-2">Enclosure details</p>
      <Input
        name="name"
        label="Enclosure name"
        value={values.name}
        onChange={updateField}
        error={fieldErrors.name}
        required
        maxLength={80}
      />
      <Input
        name="capacity"
        label="Animal capacity"
        type="number"
        min="1"
        step="1"
        value={values.capacity}
        onChange={updateField}
        error={fieldErrors.capacity}
        required
      />
      <Textarea
        name="notes"
        label="Notes"
        value={values.notes}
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
          {enclosure ? "Save changes" : "Add enclosure"}
        </Button>
      </div>
    </form>
  );
}
