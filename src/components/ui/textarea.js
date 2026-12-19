"use client";

import { useId } from "react";

export function Textarea({
  id,
  label,
  hint,
  error,
  className = "",
  ...props
}) {
  const generatedId = useId();
  const textareaId = id || generatedId;
  const messageId = `${textareaId}-message`;
  const message = error || hint;

  return (
    <div className="grid gap-2">
      {label && (
        <label htmlFor={textareaId} className="type-label">
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        aria-invalid={Boolean(error)}
        aria-describedby={message ? messageId : undefined}
        className={`min-h-28 w-full resize-y rounded-control border ${
          error ? "border-attention/70" : "border-border"
        } bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-muted/75 transition-colors hover:border-primary/50 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:bg-background disabled:text-muted ${className}`}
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
