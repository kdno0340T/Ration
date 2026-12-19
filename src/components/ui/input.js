"use client";

import { useId } from "react";

export function Input({
  id,
  label,
  hint,
  error,
  className = "",
  ...props
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const messageId = `${inputId}-message`;
  const message = error || hint;

  return (
    <div className="grid gap-2">
      {label && (
        <label htmlFor={inputId} className="type-label">
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={message ? messageId : undefined}
        className={`min-h-11 w-full rounded-control border border-border bg-surface px-3 text-sm text-ink placeholder:text-muted/75 transition-colors hover:border-primary/50 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:bg-background disabled:text-muted ${className}`}
        {...props}
      />
      {message && (
        <p
          id={messageId}
          className={`text-sm ${error ? "text-accent" : "text-muted"}`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
