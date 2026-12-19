"use client";

import { useId } from "react";

export function Select({
  id,
  label,
  hint,
  error,
  className = "",
  children,
  ...props
}) {
  const generatedId = useId();
  const selectId = id || generatedId;
  const messageId = `${selectId}-message`;
  const message = error || hint;

  return (
    <div className="grid gap-2">
      {label && (
        <label htmlFor={selectId} className="type-label">
          {label}
        </label>
      )}
      <select
        id={selectId}
        aria-invalid={Boolean(error)}
        aria-describedby={message ? messageId : undefined}
        className={`min-h-11 w-full rounded-control border border-border bg-surface px-3 text-sm text-ink transition-colors hover:border-primary/50 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:bg-background disabled:text-muted ${className}`}
        {...props}
      >
        {children}
      </select>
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
