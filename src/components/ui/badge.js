const variants = {
  neutral: { text: "text-muted", dot: "bg-muted" },
  primary: { text: "text-primary", dot: "bg-primary" },
  accent: { text: "text-accent", dot: "bg-accent" },
  outline: { text: "text-muted", dot: "bg-border" },
};

export function Badge({
  children,
  variant = "neutral",
  dot = false,
  className = "",
}) {
  const colors = variants[variant] || variants.neutral;

  return (
    <span
      className={`inline-flex min-h-6 items-center text-xs font-medium ${
        dot
          ? `gap-1.5 px-0 py-0 ${colors.text}`
          : `rounded-full border border-border bg-background px-2.5 py-1 ${colors.text}`
      } ${className}`}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={`h-1.5 w-1.5 shrink-0 rounded-full ${colors.dot}`}
        />
      )}
      {children}
    </span>
  );
}
