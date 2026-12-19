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
        className={`min-h-11 w-full rounded-control border ${
          error ? "border-attention/70" : "border-border"
        } bg-surface px-3 text-sm text-ink transition-colors hover:border-primary/50 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:bg-background disabled:text-muted ${className}`}
        {...props}
      >
        {children}
      </select>
      {message && (
        <p
          id={messageId}
          className={`flex items-baseline gap-2 text-sm ${
            error ? "text-ink" : "text-muted"
          }`}
        >
          {error && (
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-attention"
            />
          )}
          {message}
        </p>
      )}
    </div>
  );
}
