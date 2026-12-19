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
        className={`min-h-11 w-full rounded-control border ${
          error ? "border-attention/70" : "border-border"
        } bg-surface px-3 text-sm text-ink placeholder:text-muted/75 transition-colors hover:border-primary/50 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:bg-background disabled:text-muted ${className}`}
        {...props}
      />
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
